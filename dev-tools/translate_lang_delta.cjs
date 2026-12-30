#!/usr/bin/env node
'use strict';

// =============================================================================
// dev-tools/translate_lang_delta.cjs
//
// Delta-only, shard-aware Gemini translation runner for AlloFlow language packs.
//   - Translates ONLY keys missing/empty in lang/<slug>.js + lang/stem/<slug>.p*.js
//     (never overwrites existing reviewed translations).
//   - Uses compact numeric JSON IDs ("0", "1", ...) over the wire so keys with
//     dots never collide and input/output token counts drop ~30-40%.
//   - Sends API key via x-goog-api-key header (never in URL, never logged).
//   - Validates {placeholder} sets and ‹dnt:N› masks before accepting any key.
//   - Writes back via dev-tools/i18n/lang_pack_io.cjs writeSplitLangPack(..., { mirror: true }).
//
// Usage (run locally with your own key — never paste keys into chat):
//   $env:GEMINI_API_KEY = "..."
//   node dev-tools/translate_lang_delta.cjs --lang=spanish_castilian --scope=sel --dry-run
//   node dev-tools/translate_lang_delta.cjs --lang=spanish_castilian --scope=sel --model=gemini-3.8-flash --thinking=low
//   node dev-tools/translate_lang_delta.cjs --lang=spanish_castilian,french,arabic,chinese_simplified,somali --scope=sel
//   node dev-tools/translate_lang_delta.cjs --lang=spanish_castilian --scope=stem --tools=beehive,optics --limit=100
//   node dev-tools/translate_lang_delta.cjs --key-file="$HOME\Desktop\gemini_key.txt" --lang=spanish_castilian --scope=sel
//
// Batch (50% discount) workflow:
//   node dev-tools/translate_lang_delta.cjs --lang=spanish_castilian --scope=stem --export-batch=dev-tools/.translate-cache/es_stem.jsonl
//   node dev-tools/translate_lang_delta.cjs --lang=spanish_castilian --scope=stem --import-batch=dev-tools/.translate-cache/es_stem_out.jsonl
//
// Flags:
//   --lang=<slug[,slug...]>     One or more slugs from LANGUAGE_CODES (or "all", "tier1", "tier2")
//   --scope=sel|main|stem|all   Which subtree delta to translate (default: sel)
//   --tools=a,b,c               Optional stem.<tool> filter when --scope=stem|all
//   --limit=N                   Translate at most N missing keys per language (great for A/B tests)
//   --model=<id>                Gemini model ID (default: gemini-3.8-flash)
//   --thinking=minimal|low|medium|high  Thinking level (default: low; note 3.8-flash supports low|medium|high)
//   --chunk-size=N              Keys per request (default: 100)
//   --concurrency=N             Parallel requests (default: 4)
//   --provider=aistudio|vertex  API backend (default: aistudio; vertex uses GCP credits via dev-tools/vertex_gemini_tts.cjs)
//   --vertex-location=<loc>     Vertex AI location (default: global)
//   --vertex-sa=<path>          Optional explicit path to GCP service account JSON
//   --key-file=<path>           Read API key from a local file (AI Studio or Vertex AI Express Mode; supports raw key or GEMINI_API_KEY=... line)
//   --resume                    Reuse cached chunk translations in dev-tools/.translate-cache/
//   --export-batch=<file.jsonl> Write Batch API JSONL instead of calling generateContent
//   --import-batch=<file.jsonl> Merge Batch API JSONL output back into pack shards
//   --dry-run                   Compute exact deltas, token/cost estimates, and mask/unmask checks (no API calls, no writes)
//   --verbose                   Print sample drift/rejection details
// =============================================================================

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {
  ROOT,
  readFullLangPack,
  writeSplitLangPack,
  getSharedStemSpec,
  readShardIndex,
} = require('./i18n/lang_pack_io.cjs');
const { LANGUAGE_CODES, isMainUiKey } = require('./i18n/main_ui_i18n_manifest.cjs');

const LANG_DIR = path.join(ROOT, 'lang');
const CACHE_DIR = path.join(__dirname, '.translate-cache');
const UI_STRINGS_PATH = path.join(ROOT, 'ui_strings.js');
const GLOSSARY_PATH = path.join(ROOT, 'translation_glossary.js');

const TIER1 = ['spanish_latin_america', 'spanish_castilian', 'haitian_creole', 'somali', 'arabic'];
const TIER2 = [...TIER1, 'portuguese_brazil', 'french', 'vietnamese', 'chinese_simplified', 'russian'];

// Pricing per 1M tokens (USD) from current Gemini API pricing docs (Dec 2026).
const PRICING = {
  'gemini-3.8-flash': { std: [0.75, 3.75], batch: [0.375, 1.875], note: 'through Dec 31, 2026; doubles Jan 1, 2027' },
  'gemini-3.1-flash-lite': { std: [0.25, 1.50], batch: [0.125, 0.75], note: 'high-volume translation tier' },
  'gemini-3.6-flash': { std: [1.50, 7.50], batch: [0.75, 3.75], note: 'reference pricing' },
};

const argv = process.argv.slice(2);
function arg(name, fallback) {
  const prefix = '--' + name + '=';
  const hit = argv.find((a) => a.startsWith(prefix));
  if (hit) return hit.slice(prefix.length);
  return argv.includes('--' + name) ? true : fallback;
}

const LANG_ARG = arg('lang', null);
const SCOPE = String(arg('scope', 'sel')).toLowerCase();
const TOOLS_ARG = arg('tools', null);
const LIMIT = arg('limit', null) ? parseInt(arg('limit', '0'), 10) : 0;
const MODEL = String(arg('model', 'gemini-3.8-flash'));
const THINKING = String(arg('thinking', MODEL.includes('lite') ? 'minimal' : 'low')).toLowerCase();
const CHUNK_SIZE = Math.max(1, parseInt(arg('chunk-size', '100'), 10) || 100);
const CONCURRENCY = Math.max(1, Math.min(32, parseInt(arg('concurrency', '4'), 10) || 4));
const SPEND_LEDGER = arg('spend-ledger', null);
const MAX_USD = arg('max-usd', null) ? parseFloat(arg('max-usd', '0')) : 0;
const PROVIDER = String(arg('provider', 'aistudio')).toLowerCase();
const VERTEX_LOCATION = String(arg('vertex-location', 'global'));
const VERTEX_SA_PATH = arg('vertex-sa', '') === true ? '' : String(arg('vertex-sa', ''));
const KEY_FILE = arg('key-file', null);
const RESUME = !!arg('resume', false);
const DRY_RUN = !!arg('dry-run', false);
const EXPORT_BATCH = arg('export-batch', null);
const IMPORT_BATCH = arg('import-batch', null);
const VERBOSE = !!arg('verbose', false);

const ALLOWED_SCOPES = new Set(['sel', 'main', 'stem', 'all']);
if (!ALLOWED_SCOPES.has(SCOPE)) {
  console.error('ERROR: --scope must be one of sel, main, stem, all');
  process.exit(1);
}
if (!LANG_ARG) {
  console.error('ERROR: Missing --lang=<slug[,slug...]|all|tier1|tier2>');
  process.exit(1);
}

if (!['aistudio', 'vertex'].includes(PROVIDER)) {
  console.error('ERROR: --provider must be aistudio or vertex');
  process.exit(1);
}

// Guard thinking levels verified against docs (gemini-3.8-flash rejects "minimal").
if (MODEL === 'gemini-3.8-flash' && THINKING === 'minimal') {
  console.error('ERROR: gemini-3.8-flash supports thinking levels: low, medium, high (not minimal). Pass --thinking=low.');
  process.exit(1);
}

let _vertexHelper = null;
let _vertexSa = null;
let _vertexUseApiKey = false;
function initAuth() {
  if (DRY_RUN || EXPORT_BATCH || IMPORT_BATCH) return '';
  if (PROVIDER === 'vertex') {
    if (KEY_FILE || process.env.VERTEX_API_KEY) {
      const key = KEY_FILE ? loadApiKey() : String(process.env.VERTEX_API_KEY).trim();
      _vertexUseApiKey = true;
      console.log('Vertex AI API-key auth ready (Express Mode endpoint, v1beta1; key contents never logged)');
      return key;
    }
    _vertexHelper = require('./vertex_gemini_tts.cjs');
    _vertexSa = _vertexHelper.loadServiceAccount(VERTEX_SA_PATH || undefined);
    console.log('Vertex AI auth ready: project=' + _vertexSa.projectId + ' location=' + VERTEX_LOCATION + ' (key contents never logged)');
    return 'vertex';
  }
  return loadApiKey();
}

function loadApiKey() {
  if (DRY_RUN || EXPORT_BATCH || IMPORT_BATCH) return '';
  if (KEY_FILE) {
    if (KEY_FILE === true || !fs.existsSync(String(KEY_FILE))) {
      console.error('ERROR: --key-file path does not exist.');
      process.exit(1);
    }
    const raw = fs.readFileSync(String(KEY_FILE), 'utf8').replace(/^\uFEFF/, '');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const m = trimmed.match(/^(?:export\s+)?(?:GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*(.+)$/);
      const val = (m ? m[1] : trimmed).trim().replace(/^['"]|['"]$/g, '');
      if (val) return val;
    }
    console.error('ERROR: --key-file was empty.');
    process.exit(1);
  }
  const envKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  if (!envKey) {
    console.error('ERROR: No API key found. Set $env:GEMINI_API_KEY or pass --key-file=<path> (or use --dry-run / --export-batch).');
    process.exit(1);
  }
  return envKey.trim();
}

function loadJsObject(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const cleaned = raw.replace(/^\s*\/\/.*$/gm, '').trim();
  try { return JSON.parse(cleaned); } catch (_) {}
  return new Function('return ' + cleaned)();
}

function resolveSlugs(spec) {
  const all = Object.keys(LANGUAGE_CODES);
  if (spec === 'all') return all;
  if (spec === 'tier1') return TIER1.filter((s) => all.includes(s));
  if (spec === 'tier2') return TIER2.filter((s) => all.includes(s));
  const list = String(spec).split(',').map((s) => s.trim()).filter(Boolean);
  for (const slug of list) {
    if (!fs.existsSync(path.join(LANG_DIR, slug + '.js'))) {
      console.error('ERROR: Unknown pack slug (missing lang/' + slug + '.js): ' + slug);
      process.exit(1);
    }
  }
  return list;
}

function humanLanguageName(slug) {
  return slug.split('_').map((w) => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
}

function getAt(obj, parts) {
  let cur = obj;
  for (const p of parts) {
    if (!cur || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, p)) return undefined;
    cur = cur[p];
  }
  return cur;
}

function setAt(obj, parts, val) {
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (p === '__proto__' || p === 'constructor' || p === 'prototype') return;
    if (!cur[p] || typeof cur[p] !== 'object' || Array.isArray(cur[p])) cur[p] = {};
    cur = cur[p];
  }
  const last = parts[parts.length - 1];
  if (last === '__proto__' || last === 'constructor' || last === 'prototype') return;
  cur[last] = val;
}

function collectEntries(obj, parts, out) {
  for (const [k, v] of Object.entries(obj || {})) {
    const next = [...parts, k];
    if (v && typeof v === 'object' && !Array.isArray(v)) collectEntries(v, next, out);
    else if (typeof v === 'string' && v.trim()) out.push({ parts: next, value: v });
  }
}

function shouldInclude(parts, toolFilter) {
  const top = parts[0];
  if (SCOPE === 'sel') return top === 'sel';
  if (SCOPE === 'stem') {
    if (top !== 'stem') return false;
    if (toolFilter && (!parts[1] || !toolFilter.has(parts[1]))) return false;
    return true;
  }
  if (SCOPE === 'main') return isMainUiKey(parts.join('.'));
  if (toolFilter && top === 'stem' && (!parts[1] || !toolFilter.has(parts[1]))) return false;
  return true;
}

// Placeholder extractor matching dev-tools/check_main_ui_pack_parity.cjs
function placeholders(str) {
  return [...new Set(
    [...String(str).replace(/\\u\{[0-9a-fA-F]+\}/g, '').matchAll(/\{[^{}]+\}/g)].map((m) => m[0])
  )].sort();
}

// DNT masking (mirrors dev-tools/build_language_pack.cjs)
const DNT_REGEX_PATTERNS = [
  /\{[^{}]+\}/g,
  /\d+(?:\.\d+)?(?:MB|KB|GB|cm|mm|km|kg|°C|°F|fps|Hz|ms|nm|μm|AU|ly)\b/g,
  /\bv\d+(?:\.\d+)?\b/g,
  /#[A-Fa-f0-9]{3,8}\b/g,
  /https?:\/\/[^\s\)\]]+/g,
];
function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function createMasker(glossary) {
  const dntTerms = ((glossary && glossary.DO_NOT_TRANSLATE) || []).slice().sort((a, b) => b.length - a.length);
  return function maskChunk(entries) {
    const tokens = [];
    const maskedObj = {};
    entries.forEach((entry, idx) => {
      let s = entry.value;
      for (const re of DNT_REGEX_PATTERNS) {
        s = s.replace(re, (m) => {
          const id = tokens.length;
          tokens.push(m);
          return '‹dnt:' + id + '›';
        });
      }
      for (const term of dntTerms) {
        const re = new RegExp('\\b' + escapeRe(term) + '\\b', 'g');
        s = s.replace(re, (m) => {
          const id = tokens.length;
          tokens.push(m);
          return '‹dnt:' + id + '›';
        });
      }
      maskedObj[String(idx)] = s;
    });
    return { maskedObj, tokens };
  };
}

function unmaskOne(str, tokens) {
  return String(str).replace(/‹dnt:(\d+)›/g, (m, id) => {
    const tok = tokens[parseInt(id, 10)];
    return tok !== undefined ? tok : m;
  });
}

function buildGlossaryPreamble(glossary, langName) {
  if (!glossary || !glossary.DOMAIN_GLOSSARY) return '';
  const lines = [];
  for (const group of Object.values(glossary.DOMAIN_GLOSSARY)) {
    for (const [term, desc] of Object.entries(group || {})) {
      lines.push('  - "' + term + '" — ' + desc);
    }
  }
  if (!lines.length) return '';
  return 'DOMAIN GLOSSARY — translate these English terms consistently into standard ' + langName + ' K-12 education terminology:\n' + lines.join('\n') + '\n';
}

function buildPrompt(langName, maskedObj, glossaryPreamble) {
  return [
    'You are an expert UI and accessibility translator for AlloFlow, a K-12 UDL, SEL, RTI, IEP, and interactive STEM web app. Your audience is teachers, school psychologists, families, and students.',
    '',
    'Translate every JSON value into natural, accurate ' + langName + '. Use inclusive, age-appropriate, learner-friendly phrasing (short imperatives for buttons, clear screen-reader-friendly sentences for aria-labels).',
    '',
    'STRICT RULES:',
    '1. Return ONLY a valid JSON object with the exact same numeric string keys ("0", "1", ...). Do not drop, add, or reorder keys.',
    '2. Preserve every ‹dnt:N› token EXACTLY as written — do not translate, alter, or drop it.',
    '3. Preserve all {placeholder} tokens verbatim if any appear outside ‹dnt:N›.',
    '4. Preserve markdown formatting (**bold**, `code`, bullets, \\n line breaks), punctuation style appropriate to ' + langName + ', and numbers/units.',
    '5. Keep button/label text concise and natural.',
    '6. Output raw JSON only — no prose, no code fences.',
    '',
    glossaryPreamble,
    'INPUT JSON:',
    JSON.stringify(maskedObj),
  ].filter(Boolean).join('\n');
}

function buildRequestBody(prompt) {
  const genCfg = { responseMimeType: 'application/json', maxOutputTokens: 65536 };
  if (THINKING && ['minimal', 'low', 'medium', 'high'].includes(THINKING)) {
    genCfg.thinkingConfig = { thinkingLevel: THINKING };
  }
  return {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: genCfg,
  };
}

function safeJsonParse(s) {
  if (typeof s !== 'string') return null;
  const cleaned = s.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  try { return JSON.parse(cleaned); } catch (_) { return null; }
}

function extractResponseText(body) {
  const parts = body && body.candidates && body.candidates[0] && body.candidates[0].content && body.candidates[0].content.parts;
  if (!Array.isArray(parts)) return '';
  for (const part of parts) {
    if (part && !part.thought && typeof part.text === 'string') return part.text;
  }
  return (parts[0] && typeof parts[0].text === 'string') ? parts[0].text : '';
}

async function callGemini(bodyObj, apiKey, attempt = 1) {
  let url;
  let headers;
  if (PROVIDER === 'vertex' && _vertexUseApiKey) {
    url = 'https://aiplatform.googleapis.com/v1beta1/publishers/google/models/' + encodeURIComponent(MODEL) + ':generateContent';
    headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
  } else if (PROVIDER === 'vertex') {
    const token = await _vertexHelper.getAccessToken(_vertexSa);
    url = _vertexHelper.buildVertexEndpoint(_vertexSa.projectId, VERTEX_LOCATION, MODEL, 'v1beta1');
    headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token };
  } else {
    url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(MODEL) + ':generateContent';
    headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
  }
  const resp = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(bodyObj),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    if ((resp.status === 429 || resp.status >= 500) && attempt < 5) {
      const wait = Math.min(20000, 1500 * Math.pow(2, attempt - 1));
      console.log('  [retry ' + attempt + '] HTTP ' + resp.status + ', waiting ' + wait + 'ms...');
      await new Promise((r) => setTimeout(r, wait));
      return callGemini(bodyObj, apiKey, attempt + 1);
    }
    throw new Error('HTTP ' + resp.status + ': ' + JSON.stringify(data).slice(0, 260));
  }
  const finishReason = (data && data.candidates && data.candidates[0] && data.candidates[0].finishReason) || '';
  const usage = (data && data.usageMetadata) || null;
  return { text: extractResponseText(data), finishReason, usage };
}

function calcUsd(inTok, outTok, thinkTok, model) {
  const p = PRICING[model];
  if (!p) return 0;
  return (inTok / 1e6) * p.std[0] + ((outTok + thinkTok) / 1e6) * p.std[1];
}

function readLedger() {
  if (!SPEND_LEDGER || SPEND_LEDGER === true || !fs.existsSync(String(SPEND_LEDGER))) {
    return { totalUsd: 0, runs: [] };
  }
  try { return JSON.parse(fs.readFileSync(String(SPEND_LEDGER), 'utf8')); } catch (_) { return { totalUsd: 0, runs: [] }; }
}

function writeLedger(ledger) {
  if (!SPEND_LEDGER || SPEND_LEDGER === true) return;
  fs.mkdirSync(path.dirname(path.resolve(String(SPEND_LEDGER))), { recursive: true });
  fs.writeFileSync(path.resolve(String(SPEND_LEDGER)), JSON.stringify(ledger, null, 2) + '\n', 'utf8');
}

function estimateCost(missingCount, srcChars, chunkCount, glossaryChars, model) {
  const srcTok = Math.round(srcChars / 4);
  const preambleTok = chunkCount * Math.round((glossaryChars + 900) / 4);
  const overhead = missingCount * 6 + preambleTok; // compact numeric keys + JSON punctuation + prompt/glossary per chunk
  const inTok = srcTok + overhead;
  const outTok = Math.round(srcTok * 1.25) + missingCount * 3;
  const p = PRICING[model];
  if (!p) return { inTok, outTok, stdUsd: null, batchUsd: null };
  return {
    inTok,
    outTok,
    stdUsd: (inTok / 1e6) * p.std[0] + (outTok / 1e6) * p.std[1],
    batchUsd: (inTok / 1e6) * p.batch[0] + (outTok / 1e6) * p.batch[1],
    note: p.note,
  };
}

function extractDntIds(str) {
  return [...String(str).matchAll(/‹dnt:(\d+)›/g)].map((m) => m[1]).sort().join(',');
}

function validateAndCollect(chunkEntries, parsed, tokens, maskedObj) {
  const accepted = [];
  let rejectedPlaceholder = 0;
  let rejectedDnt = 0;
  let rejectedMissing = 0;
  chunkEntries.forEach((entry, idx) => {
    const rawVal = parsed && Object.prototype.hasOwnProperty.call(parsed, String(idx)) ? parsed[String(idx)] : undefined;
    if (typeof rawVal !== 'string' || !rawVal.trim()) { rejectedMissing++; return; }
    if (maskedObj && Object.prototype.hasOwnProperty.call(maskedObj, String(idx))) {
      const expDnt = extractDntIds(maskedObj[String(idx)]);
      const actDnt = extractDntIds(rawVal);
      if (expDnt !== actDnt) {
        rejectedDnt++;
        if (VERBOSE && rejectedDnt <= 3) {
          console.log('  [dnt-drift] ' + entry.parts.join('.') + ' expected=[' + expDnt + '] got=[' + actDnt + ']');
        }
        return;
      }
    }
    const unmasked = unmaskOne(rawVal, tokens);
    if (/‹\s*dnt\s*:\s*\d+\s*›/i.test(unmasked)) {
      rejectedDnt++;
      if (VERBOSE && rejectedDnt <= 3) console.log('  [dnt-leak] ' + entry.parts.join('.'));
      return;
    }
    const expPh = placeholders(entry.value).join(',');
    const actPh = placeholders(unmasked).join(',');
    if (expPh !== actPh) {
      rejectedPlaceholder++;
      if (VERBOSE && rejectedPlaceholder <= 3) {
        console.log('  [ph-drift] ' + entry.parts.join('.') + ' expected=[' + expPh + '] got=[' + actPh + ']');
      }
      return;
    }
    accepted.push({ parts: entry.parts, value: unmasked });
  });
  return { accepted, rejectedPlaceholder, rejectedDnt, rejectedMissing };
}

function chunkArray(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function processLanguage(slug, allUiEntries, glossary, maskChunk, sharedStemSpec, shardIndex, apiKey) {
  const langName = humanLanguageName(slug);
  const fullPack = readFullLangPack(slug, { langDir: LANG_DIR });
  const missing = [];
  for (const e of allUiEntries) {
    const existing = getAt(fullPack, e.parts);
    if (typeof existing !== 'string' || !existing.trim()) missing.push(e);
  }
  const selected = LIMIT > 0 ? missing.slice(0, LIMIT) : missing;
  const srcChars = selected.reduce((s, e) => s + e.value.length, 0);
  const chunks = chunkArray(selected, CHUNK_SIZE);
  const glossaryPreamble = buildGlossaryPreamble(glossary, langName);
  const est = estimateCost(selected.length, srcChars, chunks.length, glossaryPreamble.length, MODEL);

  console.log('\n=== ' + slug + ' (' + langName + ') | scope=' + SCOPE + ' | missing=' + missing.length + ' | selected=' + selected.length + ' | chunks=' + chunks.length + ' ===');
  console.log('  Est tokens (excl. thinking): ~' + est.inTok.toLocaleString() + ' in / ~' + est.outTok.toLocaleString() + ' out'
    + (est.stdUsd != null ? (' | ' + MODEL + ': ~$' + est.stdUsd.toFixed(3) + ' std / ~$' + est.batchUsd.toFixed(3) + ' batch (' + est.note + ')') : ''));

  if (selected.length === 0) {
    console.log('  Nothing to translate.');
    return;
  }

  if (DRY_RUN) {
    // Verify mask -> echo -> unmask -> validate round-trip on first chunk.
    const first = chunks[0];
    const { maskedObj, tokens } = maskChunk(first);
    const check = validateAndCollect(first, maskedObj, tokens, maskedObj);
    console.log('  [dry-run] chunk 0 round-trip: ' + check.accepted.length + '/' + first.length + ' valid, '
      + 'dnt_tokens=' + tokens.length + ', ph_drift=' + check.rejectedPlaceholder + ', dnt_leak=' + check.rejectedDnt);
    return;
  }

  if (EXPORT_BATCH && !DRY_RUN) {
    const outFile = path.resolve(String(EXPORT_BATCH));
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const lines = [];
    const meta = [];
    chunks.forEach((chunkEntries, cIdx) => {
      const { maskedObj, tokens } = maskChunk(chunkEntries);
      const prompt = buildPrompt(langName, maskedObj, glossaryPreamble);
      const id = slug + ':' + cIdx;
      lines.push(JSON.stringify({ key: id, request: buildRequestBody(prompt) }));
      meta.push({ id, partsList: chunkEntries.map((e) => e.parts), sources: chunkEntries.map((e) => e.value), maskedObj, tokens });
    });
    fs.appendFileSync(outFile, lines.join('\n') + '\n', 'utf8');
    fs.writeFileSync(outFile + '.' + slug + '.meta.json', JSON.stringify({ slug, scope: SCOPE, model: MODEL, thinking: THINKING, meta }), 'utf8');
    console.log('  Exported ' + chunks.length + ' batch requests to ' + outFile);
    return;
  }

  if (IMPORT_BATCH) {
    const inFile = path.resolve(String(IMPORT_BATCH));
    const metaFile = path.resolve(String(arg('meta', inFile + '.' + slug + '.meta.json')));
    if (!fs.existsSync(inFile) || !fs.existsSync(metaFile)) {
      console.error('ERROR: Missing --import-batch file or companion meta JSON: ' + metaFile);
      process.exit(1);
    }
    const metaObj = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
    const byId = new Map(metaObj.meta.map((m) => [m.id, m]));
    let added = 0, rejPh = 0, rejDnt = 0, rejMiss = 0;
    for (const line of fs.readFileSync(inFile, 'utf8').split(/\r?\n/)) {
      if (!line.trim()) continue;
      const rec = JSON.parse(line);
      const m = byId.get(rec.key);
      if (!m) continue;
      const txt = extractResponseText(rec.response || rec);
      const parsed = safeJsonParse(txt);
      if (!parsed) { rejMiss += m.partsList.length; continue; }
      const entries = m.partsList.map((parts, i) => ({ parts, value: m.sources[i] }));
      const res = validateAndCollect(entries, parsed, m.tokens, m.maskedObj);
      for (const a of res.accepted) { setAt(fullPack, a.parts, a.value); added++; }
      rejPh += res.rejectedPlaceholder; rejDnt += res.rejectedDnt; rejMiss += res.rejectedMissing;
    }
    console.log('  Imported ' + added + ' keys (rejected: ph=' + rejPh + ', dnt=' + rejDnt + ', missing=' + rejMiss + ')');
    if (added > 0) {
      const written = writeSplitLangPack(slug, fullPack, { rootDir: ROOT, sharedStemSpec, shardIndex, mirror: true });
      console.log('  Wrote & mirrored ' + written.length + ' files via writeSplitLangPack.');
    }
    return;
  }

  // Standard parallel API mode with resumable cache.
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const hash = crypto.createHash('sha1').update(slug + '|' + SCOPE + '|' + (TOOLS_ARG || '') + '|' + LIMIT + '|' + MODEL + '|' + THINKING + '|' + CHUNK_SIZE).digest('hex').slice(0, 10);
  const cpPath = path.join(CACHE_DIR, slug + '.' + SCOPE + '.' + hash + '.json');
  let doneMap = {};
  if (RESUME && fs.existsSync(cpPath)) {
    try { doneMap = JSON.parse(fs.readFileSync(cpPath, 'utf8')); } catch (_) { doneMap = {}; }
    console.log('  Resuming from cache: ' + Object.keys(doneMap).length + ' chunks already cached.');
  }

  let added = 0, rejPh = 0, rejDnt = 0, rejMiss = 0, failedChunks = 0;
  let tokIn = 0, tokCand = 0, tokThink = 0;
  let budgetHit = false;
  const ledger = readLedger();
  for (let w = 0; w < chunks.length; w += CONCURRENCY) {
    if (MAX_USD > 0 && ledger.totalUsd >= MAX_USD) {
      console.log('  [BUDGET CAP] ledger $' + ledger.totalUsd.toFixed(3) + ' >= max $' + MAX_USD.toFixed(2) + ' — stopping safely and saving progress.');
      budgetHit = true;
      break;
    }
    const batch = [];
    for (let j = 0; j < CONCURRENCY && w + j < chunks.length; j++) {
      const cIdx = w + j;
      if (doneMap[String(cIdx)]) continue;
      batch.push({ cIdx, entries: chunks[cIdx] });
    }
    if (!batch.length) continue;
    const pct = Math.round((w / chunks.length) * 100);
    console.log('  [' + pct + '%] chunks ' + (batch[0].cIdx + 1) + '-' + (batch[batch.length - 1].cIdx + 1) + '/' + chunks.length + (MAX_USD > 0 ? (' (spend=$' + ledger.totalUsd.toFixed(2) + '/$' + MAX_USD.toFixed(0) + ')') : ''));
    const results = await Promise.all(batch.map(async ({ cIdx, entries }) => {
      const { maskedObj, tokens } = maskChunk(entries);
      const prompt = buildPrompt(langName, maskedObj, glossaryPreamble);
      try {
        const { text, finishReason, usage } = await callGemini(buildRequestBody(prompt), apiKey);
        const parsed = safeJsonParse(text);
        if (!parsed) return { cIdx, ok: false, reason: 'json-parse (finishReason=' + (finishReason || 'unknown') + ')', usage };
        const res = validateAndCollect(entries, parsed, tokens, maskedObj);
        return { cIdx, ok: true, res, usage };
      } catch (err) {
        return { cIdx, ok: false, reason: err.message };
      }
    }));
    let waveIn = 0, waveCand = 0, waveThink = 0;
    for (const r of results) {
      if (r.usage) {
        const uIn = r.usage.promptTokenCount || 0;
        const uCand = r.usage.candidatesTokenCount || 0;
        const uThink = r.usage.thoughtsTokenCount || 0;
        tokIn += uIn; tokCand += uCand; tokThink += uThink;
        waveIn += uIn; waveCand += uCand; waveThink += uThink;
      }
      if (!r.ok) {
        failedChunks++;
        console.log('    chunk ' + (r.cIdx + 1) + ' failed: ' + r.reason);
        continue;
      }
      doneMap[String(r.cIdx)] = r.res.accepted;
      rejPh += r.res.rejectedPlaceholder;
      rejDnt += r.res.rejectedDnt;
      rejMiss += r.res.rejectedMissing;
    }
    ledger.totalUsd += calcUsd(waveIn, waveCand, waveThink, MODEL);
    writeLedger(ledger);
    fs.writeFileSync(cpPath, JSON.stringify(doneMap), 'utf8');
  }

  for (const list of Object.values(doneMap)) {
    for (const item of list) {
      const cur = getAt(fullPack, item.parts);
      if (typeof cur !== 'string' || !cur.trim()) {
        setAt(fullPack, item.parts, item.value);
        added++;
      }
    }
  }
  const runUsd = calcUsd(tokIn, tokCand, tokThink, MODEL);
  const tokInfo = (tokIn || tokCand || tokThink) ? (' | tokens: in=' + tokIn + ' out=' + tokCand + ' think=' + tokThink + ' | cost=$' + runUsd.toFixed(3)) : '';
  console.log('  Accepted ' + added + ' new keys | rejected: ph=' + rejPh + ', dnt=' + rejDnt + ', missing=' + rejMiss + ' | failedChunks=' + failedChunks + tokInfo + (SPEND_LEDGER ? (' | totalSpend=$' + ledger.totalUsd.toFixed(3)) : ''));
  if (SPEND_LEDGER && (tokIn || tokCand || tokThink)) {
    ledger.runs.push({ slug, scope: SCOPE, model: MODEL, added, failedChunks, usd: Number(runUsd.toFixed(4)), at: new Date().toISOString() });
    writeLedger(ledger);
  }
  if (added > 0) {
    const written = writeSplitLangPack(slug, fullPack, { rootDir: ROOT, sharedStemSpec, shardIndex, mirror: true });
    console.log('  Wrote & mirrored ' + written.length + ' files via writeSplitLangPack.');
  }
  if (failedChunks === 0 && !budgetHit && fs.existsSync(cpPath)) {
    fs.unlinkSync(cpPath);
  }
  if (budgetHit) process.exit(3);
}

async function main() {
  const apiKey = initAuth();
  const slugs = resolveSlugs(LANG_ARG);
  const ui = loadJsObject(UI_STRINGS_PATH);
  const glossary = loadJsObject(GLOSSARY_PATH);
  const maskChunk = createMasker(glossary);
  const sharedStemSpec = getSharedStemSpec(ROOT);
  const shardIndex = readShardIndex(LANG_DIR);
  const toolFilter = TOOLS_ARG ? new Set(String(TOOLS_ARG).split(',').map((s) => s.trim()).filter(Boolean)) : null;

  const allEntries = [];
  collectEntries(ui, [], allEntries);
  const filtered = allEntries.filter((e) => shouldInclude(e.parts, toolFilter));
  console.log('Source pool: ' + filtered.length + ' keys (scope=' + SCOPE + (toolFilter ? ', tools=' + [...toolFilter].join(',') : '') + ')');
  console.log('Provider: ' + PROVIDER + ' | Model: ' + MODEL + ' | thinking=' + THINKING + ' | chunkSize=' + CHUNK_SIZE + ' | concurrency=' + CONCURRENCY + (DRY_RUN ? ' | DRY RUN' : ''));

  if (EXPORT_BATCH && !DRY_RUN) {
    const outFile = path.resolve(String(EXPORT_BATCH));
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, '', 'utf8');
  }

  for (const slug of slugs) {
    await processLanguage(slug, filtered, glossary, maskChunk, sharedStemSpec, shardIndex, apiKey);
  }
}

main().catch((err) => {
  console.error('FATAL:', err.message || err);
  process.exit(1);
});
