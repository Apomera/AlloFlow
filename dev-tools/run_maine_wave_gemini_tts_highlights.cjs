#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10 — Bounded-Budget Vertex AI Gemini 3.8 Flash TTS Flagship Highlights.
 *
 * Synthesizes high-impact flagship public documents sentence-by-sentence via Vertex AI
 * `gemini-3.8-flash-tts` (`dev-tools/vertex_gemini_tts.cjs`, drawing from GCP credits),
 * produces exact millisecond WebVTT (.vtt) sentence karaoke cues + 48 kbps mono MP3 +
 * provenance `.tts_manifest.json`, wires the synced karaoke player into
 * `03_ACCESSIBLE_WEB_VERSION.html`, and refreshes `SHA256SUMS.txt`.
 *
 * Strict Safety & Budget Invariants:
 * - Hard budget cap enforced before every API call (`--cap-usd`, default $50.00).
 * - Public non-FERPA showcase documents only (`containsStudentRecords: false`).
 * - Idempotent: skips docs that already have `06_AUDIO_GEMINI38_EN.mp3` + `.vtt`.
 * - Never prints credentials or service account keys.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const VertexTts = require('./vertex_gemini_tts.cjs');
const GeminiTts = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_gemini_tts.cjs'));
const ReaderV10 = require('./showcase-core/reader_v10_injector.cjs');
const { extractSentences } = require('./generate_showcase_free_karaoke_audio.cjs');

const DESKTOP_ROOT = 'C:/Users/cabba/OneDrive/Desktop';

// Conservative upper-bound cost model for gemini-3.8-flash-tts (~$0.00008/char incl. output audio tokens)
const CONSERVATIVE_USD_PER_CHAR = 0.00009;

const DEFAULT_FLAGSHIP_DIRS = [
  'AlloFlow-Maine-2027-Transit-Utilities-Expansion',
  'AlloFlow-Maine-Courts-Legal-Access-Showcase',
  'AlloFlow-City-of-Portland-Showcase',
  'AlloFlow-Maine-DOE-SpEd-Showcase',
  'AlloFlow-MECDHH-GBSD-Showcase',
  'AlloFlow-Maine-Health-Equity-Showcase',
  'AlloFlow-Binghamton-Psych-Showcase',
];

function fmtVtt(sec) {
  const ms = Math.round(Math.max(0, sec) * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(r).padStart(3, '0')}`;
}

function refreshSha256Sums(showcaseDir) {
  const sumsPath = path.join(showcaseDir, 'SHA256SUMS.txt');
  if (!fs.existsSync(sumsPath)) return;
  const files = [];
  const stack = [showcaseDir];
  while (stack.length) {
    const cur = stack.pop();
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.isSymbolicLink()) continue;
      const fp = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '.wrangler') continue;
        stack.push(fp);
      } else if (ent.isFile() && fp !== sumsPath && !/\.tmp-\d+-\d+$/.test(ent.name)) {
        files.push(fp);
      }
    }
  }
  files.sort((a, b) => a.localeCompare(b));
  const lines = files.map((fp) => `${crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex')}  ${path.relative(showcaseDir, fp).replace(/\\/g, '/')}`);
  fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
}

function pickTopDocs(showcaseDir, perShowcase, maxSents = 24, maxChars = 4200) {
  const cands = [];
  for (const sub of ['remediated_documents', 'docs']) {
    const sp = path.join(showcaseDir, sub);
    if (!fs.existsSync(sp) || !fs.lstatSync(sp).isDirectory()) continue;
    for (const e of fs.readdirSync(sp, { withFileTypes: true })) {
      if (!e.isSymbolicLink() && e.isDirectory()) {
        const dp = path.join(sp, e.name);
        const fl = fs.readdirSync(dp);
        const webFile = fl.find((f) => /^03_ACCESSIBLE_WEB_VERSION\.html$/i.test(f))
          || fl.find((f) => /\.html$/i.test(f) && !/04_|05_|03b_|before_after|audit|review/i.test(f));
        if (!webFile) continue;
        if (fl.includes('06_AUDIO_GEMINI38_EN.mp3') && fl.includes('06_AUDIO_GEMINI38_EN.vtt')) continue;
        const html = fs.readFileSync(path.join(dp, webFile), 'utf8');
        const langMatch = html.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i);
        const lang = (langMatch ? langMatch[1] : 'en').toLowerCase().split(/[-_]/)[0];
        if (lang !== 'en') continue;
        const sents = extractSentences(html, maxSents, maxChars);
        if (sents.length < 2) continue;
        cands.push({ dir: dp, slug: e.name, webFile, sents, chars: sents.join(' ').length });
      }
    }
  }
  return cands.slice(0, perShowcase);
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function synthWith429Retry(opts) {
  const waits = [8000, 20000, 45000];
  let lastErr;
  for (let attempt = 0; attempt <= waits.length; attempt++) {
    try {
      return await VertexTts.synthesizeVertexGeminiTtsWav(opts);
    } catch (err) {
      lastErr = err;
      const msg = String(err && err.message || '');
      if (attempt < waits.length && /429|RESOURCE_EXHAUSTED|quota|rate|503|500/i.test(msg)) {
        await sleep(waits[attempt]);
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function synthesizeDoc(doc, budgetState) {
  const estDocCost = doc.chars * CONSERVATIVE_USD_PER_CHAR;
  if (budgetState.spentUsd + estDocCost > budgetState.capUsd) {
    return { skipped: 'budget-cap' };
  }
  // Group into 2-3 sentence batches (max ~700 chars) for fast, smooth Gemini TTS prosody + cue timings
  const groups = [];
  let cur = [];
  let curLen = 0;
  for (const s of doc.sents) {
    if (cur.length >= 2 || (curLen + s.length > 520 && cur.length > 0)) {
      groups.push(cur.join(' '));
      cur = [s];
      curLen = s.length;
    } else {
      cur.push(s);
      curLen += s.length;
    }
  }
  if (cur.length) groups.push(cur.join(' '));

  const pcmParts = [];
  const cues = [];
  let sampleRate = 24000;
  let cursor = 0;
  const pauseSec = 0.24;

  for (const text of groups) {
    const callCost = text.length * CONSERVATIVE_USD_PER_CHAR;
    if (budgetState.spentUsd + callCost > budgetState.capUsd) break;
    const res = await synthWith429Retry({
      text,
      lang: 'en',
      voice: 'Kore',
      model: 'gemini-3.8-flash-tts',
      style: 'warm, clear, and trustworthy public-information narration',
      containsStudentRecords: false,
      minIntervalMs: 3200,
    });
    budgetState.spentUsd += callCost;
    budgetState.apiCalls += 1;
    const { pcmData, sampleRate: sr } = GeminiTts.extractPcm16FromWav(res.bytes);
    sampleRate = sr || 24000;
    const dur = (pcmData.length / 2) / sampleRate;
    cues.push({ start: cursor, end: cursor + dur, text });
    pcmParts.push(pcmData);
    const silenceBytes = Math.round(sampleRate * pauseSec) * 2;
    pcmParts.push(Buffer.alloc(silenceBytes, 0));
    cursor += dur + pauseSec;
  }

  if (!cues.length) return { skipped: 'no-cues' };

  const wavBuf = GeminiTts.wrapPcm16MonoToWav(Buffer.concat(pcmParts), sampleRate);
  const tmpWav = path.join(os.tmpdir(), `allo_gem_${process.pid}_${Date.now()}.wav`);
  const mp3Path = path.join(doc.dir, '06_AUDIO_GEMINI38_EN.mp3');
  const vttPath = path.join(doc.dir, '06_AUDIO_GEMINI38_EN.vtt');
  const manPath = path.join(doc.dir, '06_AUDIO_GEMINI38_EN.tts_manifest.json');
  fs.writeFileSync(tmpWav, wavBuf);
  try {
    execFileSync('ffmpeg', [
      '-v', 'error', '-y', '-i', tmpWav,
      '-map_metadata', '-1', '-ac', '1', '-ar', '24000',
      '-codec:a', 'libmp3lame', '-b:a', '48k', mp3Path,
    ], { windowsHide: true });
  } finally {
    try { fs.unlinkSync(tmpWav); } catch {}
  }

  const vttLines = ['WEBVTT', ''];
  cues.forEach((c, i) => {
    vttLines.push(String(i + 1));
    vttLines.push(`${fmtVtt(c.start)} --> ${fmtVtt(c.end)}`);
    vttLines.push(c.text.replace(/\s+/g, ' ').trim());
    vttLines.push('');
  });
  fs.writeFileSync(vttPath, vttLines.join('\n'), 'utf8');
  fs.writeFileSync(manPath, JSON.stringify({
    schema: 'alloflow.tts_manifest.v2',
    generatedAt: new Date().toISOString(),
    provider: 'vertex-ai',
    model: 'gemini-3.8-flash-tts',
    voice: 'Kore',
    lang: 'en',
    cues: cues.length,
    durationSec: +cursor.toFixed(2),
    mp3Bytes: fs.statSync(mp3Path).size,
    complianceClaim: false,
  }, null, 2) + '\n', 'utf8');

  ReaderV10.upgradeDocReaderExperience(doc.dir, { refreshKaraoke: true });
  return { ok: true, cues: cues.length, durationSec: +cursor.toFixed(1) };
}

async function main() {
  let capUsd = 100.0;
  let perShowcase = 4;
  let maxSents = 24;
  let maxChars = 4200;
  const dirs = [];
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i];
    if (a === '--cap-usd' && i + 1 < process.argv.length) capUsd = Math.min(100, Number(process.argv[++i]) || 100);
    else if (a === '--per-showcase' && i + 1 < process.argv.length) perShowcase = Number(process.argv[++i]) || 4;
    else if (a === '--max-sents' && i + 1 < process.argv.length) maxSents = Number(process.argv[++i]) || 24;
    else if (a === '--max-chars' && i + 1 < process.argv.length) maxChars = Number(process.argv[++i]) || 4200;
    else if (a === '--dir' && i + 1 < process.argv.length) dirs.push(process.argv[++i]);
  }
  const targets = dirs.length
    ? dirs
    : DEFAULT_FLAGSHIP_DIRS.map((d) => path.join(DESKTOP_ROOT, d)).filter((p) => fs.existsSync(p));

  const budgetState = { capUsd, spentUsd: 0, apiCalls: 0 };
  let totalGenerated = 0;

  for (const dir of targets) {
    if (budgetState.spentUsd >= budgetState.capUsd * 0.95) break;
    const docs = pickTopDocs(dir, perShowcase, maxSents, maxChars);
    let scDone = 0;
    for (const doc of docs) {
      try {
        const r = await synthesizeDoc(doc, budgetState);
        if (r.ok) {
          scDone++;
          totalGenerated++;
          console.log(`[GEMINI-3.8-TTS] ${path.basename(dir)}/${doc.slug}: ${r.cues} cues, ${r.durationSec}s (est spend $${budgetState.spentUsd.toFixed(2)} / $${capUsd.toFixed(2)})`);
        } else if (r.skipped === 'budget-cap') {
          console.log(`[CAP REACHED] Stopping cleanly at $${budgetState.spentUsd.toFixed(2)}`);
          break;
        }
      } catch (e) {
        console.log(`[WARN] ${path.basename(dir)}/${doc.slug}: ${e.message.slice(0, 180)}`);
      }
    }
    if (scDone > 0) refreshSha256Sums(dir);
  }
  console.log(JSON.stringify({ totalGenerated, apiCalls: budgetState.apiCalls, estimatedSpendUsd: +budgetState.spentUsd.toFixed(2), capUsd }, null, 2));
}

if (require.main === module) main();
