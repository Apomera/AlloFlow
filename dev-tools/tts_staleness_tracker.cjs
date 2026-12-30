#!/usr/bin/env node
'use strict';

/**
 * AlloFlow — Sentence-Level Audio Provenance & Staleness Tracker (Wave 58).
 *
 * Tracks exact sentence-level provenance alongside generated audio files via
 * `*.tts_manifest.json` sidecars AND matches the browser-side zero-network
 * `data-tts-text-hash` FNV-1a prose fingerprint inside `remediation_udl_reader_bar.cjs`.
 *
 * When a translator or remediator edits even 1 word in an HTML document:
 *   1. The live browser audio player immediately surfaces an amber "Audio may be stale" banner.
 *   2. `auditDocumentFreshness()` pinpoints the EXACT changed sentence indices and reports
 *      how many cached sentences remain 100% reusable vs. how many need re-synthesis.
 *
 * Advisory helper only (`complianceClaim: false`).
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ReaderBar = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_udl_reader_bar.cjs'));
const Exporter = require(path.join(__dirname, 'export_canvas_tts_pack.cjs'));

const MANIFEST_SCHEMA = 'alloflow.tts_provenance.v1';

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex');
}

const NAMED_HTML_ENTITIES = Object.freeze({
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  laquo: '«', raquo: '»', times: '×', middot: '·', bull: '•', hellip: '…',
  copy: '©', reg: '®', trade: '™', deg: '°', plusmn: '±', sect: '§',
  frac12: '½', frac14: '¼', frac34: '¾', euro: '€', pound: '£',
  eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë', agrave: 'à', acirc: 'â',
  aacute: 'á', ccedil: 'ç', icirc: 'î', iuml: 'ï', iacute: 'í', ocirc: 'ô',
  oacute: 'ó', oelig: 'œ', ugrave: 'ù', ucirc: 'û', uuml: 'ü', uacute: 'ú',
  ntilde: 'ñ', Eacute: 'É', Egrave: 'È', Agrave: 'À', Ccedil: 'Ç', OElig: 'Œ',
});

function decodeHtmlEntities(s) {
  // Single-pass HTML entity decoder matching browser DOM decoding (never double-decodes &amp;middot;!)
  return String(s || '').replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-zA-Z0-9]+));/g, (full, hex, dec, name) => {
    if (hex) {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : full;
    }
    if (dec) {
      const cp = Number(dec);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : full;
    }
    return Object.prototype.hasOwnProperty.call(NAMED_HTML_ENTITIES, name) ? NAMED_HTML_ENTITIES[name] : full;
  });
}

/**
 * Remove an element and its matching nested tags cleanly (handles nested <section>/<nav>/<div>).
 */
function stripMatchingBlocks(html, tagName, attrPredicate) {
  let out = String(html || '');
  const openRe = new RegExp(`<${tagName}\\b([^>]*)>`, 'gi');
  const closeTag = `</${tagName}>`;
  let cursor = 0;
  let result = '';
  let m;
  while ((m = openRe.exec(out)) !== null) {
    if (m.index < cursor) continue;
    const attrs = m[1] || '';
    if (attrPredicate && !attrPredicate(attrs)) continue;
    result += out.slice(cursor, m.index);
    // Walk forward balancing nested <tagName> / </tagName>
    let depth = 1;
    let pos = openRe.lastIndex;
    const stepRe = new RegExp(`<(\\/)?${tagName}\\b[^>]*>`, 'gi');
    stepRe.lastIndex = pos;
    let sm;
    while (depth > 0 && (sm = stepRe.exec(out)) !== null) {
      if (sm[1]) depth -= 1;
      else depth += 1;
      pos = stepRe.lastIndex;
    }
    cursor = pos;
    openRe.lastIndex = pos;
  }
  result += out.slice(cursor);
  return result;
}

/**
 * Extract the exact normalized <main> prose matching the browser's `currentProseHash()`.
 */
function extractNormalizedMainProse(html) {
  let scope = String(html || '');
  const mainM = scope.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (mainM) scope = mainM[1];
  else {
    const bodyM = scope.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyM) scope = bodyM[1];
  }
  scope = scope
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  scope = stripMatchingBlocks(scope, 'nav', null);
  scope = stripMatchingBlocks(scope, 'section', (a) => /data-allo-karaoke\s*=\s*["']1["']/i.test(a));
  scope = stripMatchingBlocks(scope, 'div', (a) => /data-allo-karaoke\s*=\s*["']1["']|allo-translation-draft-banner/i.test(a));
  scope = scope.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(scope).replace(/\s+/g, ' ').trim();
}

function computeHtmlProseFingerprint(html) {
  return ReaderBar.computeProseFingerprint(extractNormalizedMainProse(html));
}

/**
 * Extract complete sentences with structural roles from an HTML document's <main>
 * so every single sentence can be synthesized, cached, and selectively replaced.
 */
function extractSentencePlan(html, { language = 'en', maxSentences = 200 } = {}) {
  let scope = String(html || '');
  const mainM = scope.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (mainM) scope = mainM[1];
  else {
    const bodyM = scope.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyM) scope = bodyM[1];
  }
  scope = scope
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  scope = stripMatchingBlocks(scope, 'nav', null);
  scope = stripMatchingBlocks(scope, 'section', (a) => /data-allo-karaoke\s*=\s*["']1["']/i.test(a));
  scope = stripMatchingBlocks(scope, 'div', (a) => /allo-translation-draft-banner/i.test(a));

  const sentences = [];
  const blockRe = /<(h1|h2|h3|h4|p|li|td|th|blockquote|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = blockRe.exec(scope)) !== null && sentences.length < maxSentences) {
    const tag = m[1].toLowerCase();
    const raw = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (!raw || raw.length < 2) continue;
    if (/skip to main|machine translation|automated checks never certify|alloflow open-source/i.test(raw)) continue;
    let cueKind = null;
    if (tag === 'h1') cueKind = 'h1';
    else if (tag === 'h2' || tag === 'h3' || tag === 'h4') cueKind = 'h2';
    else if (tag === 'li') cueKind = 'li';
    const parts = Exporter.splitIntoSentences(raw);
    for (let i = 0; i < parts.length && sentences.length < maxSentences; i += 1) {
      const text = parts[i];
      if (!/[\p{L}\p{N}]/u.test(text)) continue;
      sentences.push({
        idx: sentences.length,
        tag,
        cueKind: i === 0 ? cueKind : null,
        text,
        textSha256: sha256Text(text),
        clipId: Exporter.clipHash(language, text, false),
      });
    }
  }
  return sentences;
}

function buildTtsProvenanceManifest({
  sourceHtmlPath,
  sourceHtml,
  language = 'en',
  model = 'gemini-3.8-flash-tts',
  voice = 'Kore',
  audioFiles = {},
  sentences = [],
}) {
  const html = sourceHtml != null ? String(sourceHtml) : fs.readFileSync(sourceHtmlPath, 'utf8');
  const prose = extractNormalizedMainProse(html);
  return {
    schema: MANIFEST_SCHEMA,
    sourceFile: sourceHtmlPath ? path.basename(sourceHtmlPath) : '',
    language,
    model,
    voice,
    sourceTextFingerprint: ReaderBar.computeProseFingerprint(prose),
    sourceTextSha256: sha256Text(prose),
    generatedAt: new Date().toISOString(),
    audioFiles,
    sentenceCount: sentences.length,
    sentences: sentences.map((s, idx) => ({
      idx,
      tag: s.tag || 'p',
      cueKind: s.cueKind || null,
      clipId: s.clipId || Exporter.clipHash(language, s.text, false),
      textSha256: s.textSha256 || sha256Text(s.text),
      text: s.text,
      durationSec: Number(s.durationSec || 0),
      startSec: Number(s.startSec || 0),
      endSec: Number(s.endSec || 0),
    })),
    advisoryOnly: true,
    complianceClaim: false,
  };
}

function auditDocumentFreshness({ htmlPath, manifestPath, language = 'en' }) {
  if (!fs.existsSync(htmlPath)) {
    return { status: 'MISSING_HTML', htmlPath, manifestPath };
  }
  const html = fs.readFileSync(htmlPath, 'utf8');
  const liveProse = extractNormalizedMainProse(html);
  const liveFingerprint = ReaderBar.computeProseFingerprint(liveProse);
  const liveSha256 = sha256Text(liveProse);

  if (!fs.existsSync(manifestPath)) {
    const liveSents = extractSentencePlan(html, { language });
    return {
      status: 'MISSING_MANIFEST',
      htmlPath,
      manifestPath,
      liveFingerprint,
      totalSentences: liveSents.length,
      changedSentences: liveSents.length,
      reusableSentences: 0,
      changes: liveSents.map((s) => ({ idx: s.idx, kind: 'added', newText: s.text, clipId: s.clipId })),
    };
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const lang = manifest.language || language;
  if (manifest.sourceTextSha256 === liveSha256 && manifest.sourceTextFingerprint === liveFingerprint) {
    return {
      status: 'FRESH',
      htmlPath,
      manifestPath,
      model: manifest.model,
      voice: manifest.voice,
      liveFingerprint,
      recordedFingerprint: manifest.sourceTextFingerprint,
      totalSentences: manifest.sentenceCount || (manifest.sentences ? manifest.sentences.length : 0),
      changedSentences: 0,
      reusableSentences: manifest.sentenceCount || (manifest.sentences ? manifest.sentences.length : 0),
      changes: [],
    };
  }

  const liveSents = extractSentencePlan(html, { language: lang });
  const oldByHash = new Set((manifest.sentences || []).map((s) => s.textSha256));
  const oldList = manifest.sentences || [];
  const changes = [];
  let reusable = 0;

  for (let i = 0; i < liveSents.length; i += 1) {
    const cur = liveSents[i];
    if (oldByHash.has(cur.textSha256)) {
      reusable += 1;
    } else {
      const oldAtIdx = oldList[i];
      changes.push({
        idx: i,
        kind: oldAtIdx ? 'modified' : 'added',
        oldText: oldAtIdx ? oldAtIdx.text : null,
        newText: cur.text,
        clipId: cur.clipId,
      });
    }
  }

  return {
    status: 'STALE',
    htmlPath,
    manifestPath,
    model: manifest.model,
    voice: manifest.voice,
    liveFingerprint,
    recordedFingerprint: manifest.sourceTextFingerprint,
    totalSentences: liveSents.length,
    changedSentences: changes.length,
    reusableSentences: reusable,
    changes,
  };
}

function auditDirectoryFreshness(rootDir) {
  const base = path.resolve(rootDir);
  const results = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile() && ent.name.endsWith('.tts_manifest.json')) {
        try {
          const m = JSON.parse(fs.readFileSync(full, 'utf8'));
          if (m && m.schema === MANIFEST_SCHEMA && m.sourceFile) {
            const htmlPath = path.join(dir, m.sourceFile);
            results.push(auditDocumentFreshness({ htmlPath, manifestPath: full, language: m.language || 'en' }));
          }
        } catch (_) {}
      }
    }
  }
  walk(base);
  const summary = {
    totalAudited: results.length,
    fresh: results.filter((r) => r.status === 'FRESH').length,
    stale: results.filter((r) => r.status === 'STALE').length,
    missingHtml: results.filter((r) => r.status === 'MISSING_HTML').length,
    staleDetails: results.filter((r) => r.status === 'STALE'),
  };
  return summary;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let dir = '';
  let asJson = false;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--dir') dir = args[++i] || '';
    else if (args[i] === '--json') asJson = true;
  }
  if (!dir) {
    console.log('Usage: node dev-tools/tts_staleness_tracker.cjs --dir <showcaseDir> [--json]');
    process.exit(2);
  }
  const rep = auditDirectoryFreshness(dir);
  if (asJson) {
    console.log(JSON.stringify(rep, null, 2));
  } else {
    console.log(`TTS Freshness Audit (${dir}): ${rep.fresh}/${rep.totalAudited} FRESH, ${rep.stale} STALE`);
    for (const s of rep.staleDetails) {
      console.log(`  STALE: ${s.htmlPath} (${s.changedSentences}/${s.totalSentences} sentences changed; ${s.reusableSentences} cached clips reusable)`);
    }
  }
  process.exit(rep.stale > 0 ? 1 : 0);
}

module.exports = {
  MANIFEST_SCHEMA,
  extractNormalizedMainProse,
  computeHtmlProseFingerprint,
  extractSentencePlan,
  buildTtsProvenanceManifest,
  auditDocumentFreshness,
  auditDirectoryFreshness,
};
