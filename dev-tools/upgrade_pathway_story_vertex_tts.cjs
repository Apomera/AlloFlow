#!/usr/bin/env node
'use strict';
// Offline-safe Vertex AI Gemini TTS audit, JSON job-queue exporter, and opt-in builder
// for Guided Reading Mini-Books (Steps 1-16), Guided Math Pathway prompts (Steps 1-18),
// and Story Trail coverage.
//
// Policy:
//   - Authoritative phonemes (audio_bank/phonemes.json), letters (audio_bank/letters.json),
//     and indexed words (word_audio_shards/index.json) are NEVER regenerated; they are reused.
//   - `--audit` and `--export-queue <file.json>` run 100% offline with zero network calls.
//   - `--build` requires explicit execution with local Vertex AI credentials and calls
//     dev-tools/run_gemini_tts_pipeline.cjs (same DSP & atomic cache spec as
//     dev-tools/upgrade_sound_check_vertex.cjs: 24 kHz mono 64 kbps MP3, -18.88 dBFS RMS,
//     -1.5 dBFS peak ceiling).
//
// Usage:
//   node dev-tools/upgrade_pathway_story_vertex_tts.cjs --audit
//   node dev-tools/upgrade_pathway_story_vertex_tts.cjs --export-queue .codex-artifacts/vertex-tts-queue.json
//   node dev-tools/upgrade_pathway_story_vertex_tts.cjs --build --target math-prompts
//   node dev-tools/upgrade_pathway_story_vertex_tts.cjs --build --target minibooks

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const MODEL = 'gemini-3.8-flash-tts';
const VOICE_READING = 'Aoede';
const VOICE_MATH = 'Kore';
const STYLE_READING = 'Read in a warm, clear, calm K-12 storybook teacher voice with crisp pronunciation and natural phrasing for developing readers.';
const STYLE_MATH = 'Read in a warm, clear, calm K-12 math teacher voice with crisp pronunciation of numbers, fractions, and operations.';
const STATE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const RATE = 24000;
const KBPS = 64;
const TARGET_RMS = Math.pow(10, -18.88 / 20); // 0.11376 (-18.88 dBFS)
const PEAK_MAX = Math.pow(10, -1.5 / 20);    // 0.84140 (-1.5 dBFS)
const TRIM = { lead: 40, tail: 60 };
const CONCURRENCY = 3;

function own(obj, k) {
  return Boolean(obj) && Object.prototype.hasOwnProperty.call(obj, k);
}

function shortHash(text) {
  return createHash('sha256').update(String(text)).digest('hex').slice(0, 32);
}

function clipKey(voice, text) {
  return shortHash([MODEL, voice, String(text || '').trim()].join('\n'));
}

function mathTextToSpeech(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const SING = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth' };
  const PLUR = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths' };
  s = s.replace(/\b(\d{1,2})\s*\/\s*(\d{1,2})\b/g, (_, nStr, dStr) => {
    const n = Number(nStr);
    const d = Number(dStr);
    if (SING[d]) return `${n} ${n === 1 ? SING[d] : PLUR[d]}`;
    return `${n} over ${d}`;
  });
  s = s.replace(/(^|[\s(,]|(?:at|to|from)\s+)[-−](\d+(?:\.\d+)?)/gi, '$1negative $2');
  s = s.replace(/\b(\d+)([a-zA-Z])\b/g, '$1 $2');
  s = s.replace(/\s*->\s*/g, ' to ');
  s = s.replace(/\s*×\s*/g, ' times ');
  s = s.replace(/\s*÷\s*/g, ' divided by ');
  s = s.replace(/\s*\+\s*/g, ' plus ');
  s = s.replace(/\s+[−-]\s+/g, ' minus ');
  s = s.replace(/\s*=\s*/g, ' equals ');
  return s.replace(/\s+/g, ' ').trim();
}

function loadWordIndex(rootDir) {
  const idxPath = path.join(rootDir, 'word_audio_shards', 'index.json');
  if (!fs.existsSync(idxPath)) return Object.create(null);
  const parsed = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
  return (parsed && parsed.words) || Object.create(null);
}

function inspectExistingNarrationBank(rootDir) {
  const shardDir = path.join(rootDir, 'packets_math_pathway_audio');
  if (fs.existsSync(shardDir)) {
    const sb = {};
    for (const f of fs.readdirSync(shardDir).filter((x) => x.endsWith('.js')).sort()) {
      new Function('window', 'module', fs.readFileSync(path.join(shardDir, f), 'utf8')).call(sb, sb, undefined);
    }
    if (sb.AlloPathwayNarrationAudio && sb.AlloPathwayNarrationAudio.clips && Object.keys(sb.AlloPathwayNarrationAudio.clips).length) {
      return sb.AlloPathwayNarrationAudio.clips;
    }
  }
  const bankPath = path.join(rootDir, 'packets_pathway_narration_audio.js');
  if (!fs.existsSync(bankPath)) return Object.create(null);
  const sandbox = {};
  new Function('window', 'module', fs.readFileSync(bankPath, 'utf8')).call(sandbox, sandbox, undefined);
  return (sandbox.AlloPathwayNarrationAudio && sandbox.AlloPathwayNarrationAudio.clips) || Object.create(null);
}

function inspectMiniBookVoice(rootDir) {
  const results = [];
  for (let start = 1; start <= 16; start += 4) {
    const file = path.join(rootDir, 'packets_pathway_book_audio', `steps_${String(start).padStart(2, '0')}_${String(start + 3).padStart(2, '0')}.js`);
    if (!fs.existsSync(file)) {
      results.push({ file: path.basename(file), exists: false, engine: 'missing' });
      continue;
    }
    const head = fs.readFileSync(file, 'utf8').slice(0, 260);
    const engine = /gemini-3\.8-flash-tts|upgrade_pathway_story_vertex_tts/i.test(head)
      ? 'vertex-gemini-3.8-flash-tts'
      : (/build_pathway_book_audio\.py/i.test(head) ? 'piper-en_US-amy-medium' : 'unknown');
    results.push({ file: path.basename(file), exists: true, engine });
  }
  return results;
}

function auditAll(rootDir = ROOT) {
  const wordIndex = loadWordIndex(rootDir);
  const existingNarration = inspectExistingNarrationBank(rootDir);
  const miniBooksApi = require(path.join(rootDir, 'packets_pathway_minibooks.js'));
  const mathBankApi = require(path.join(rootDir, 'packets_math_pathway_bank.js'));

  const bookFiles = inspectMiniBookVoice(rootDir);
  const miniBookQueue = [];
  const bookWordsReused = new Set();
  const bookWordsMissing = new Set();

  for (let step = 1; step <= 16; step += 1) {
    const bk = miniBooksApi.getMiniBook(step);
    if (!bk || !Array.isArray(bk.pages)) continue;
    const groupFile = bookFiles[Math.floor((step - 1) / 4)];
    const needsVertex = !groupFile || groupFile.engine !== 'vertex-gemini-3.8-flash-tts';
    bk.pages.forEach((pg, pageIdx) => {
      const text = String(pg.text || '').trim();
      if (needsVertex && text) {
        miniBookQueue.push({
          target: 'minibooks',
          id: `minibook_s${String(step).padStart(2, '0')}_p${pageIdx + 1}`,
          step,
          pageIdx,
          voice: VOICE_READING,
          style: STYLE_READING,
          text,
          cacheKey: clipKey(VOICE_READING, text),
          currentSource: groupFile ? groupFile.engine : 'missing',
        });
      }
      const tokens = text.split(/\s+/);
      tokens.forEach((tok) => {
        const clean = tok.replace(/[^A-Za-z'-]/g, '').toLowerCase();
        if (!clean) return;
        if (own(wordIndex, clean)) bookWordsReused.add(clean);
        else bookWordsMissing.add(clean);
      });
    });
  }

  const mathQueue = [];
  const mathPromptSet = new Set();
  const mathMilestones = Array.isArray(mathBankApi.MILESTONES) ? mathBankApi.MILESTONES : [];
  const addMathLine = (rawText, step, kind, itemId) => {
    const spoken = mathTextToSpeech(rawText);
    if (!spoken || mathPromptSet.has(spoken)) return;
    mathPromptSet.add(spoken);
    if (own(existingNarration, spoken) || own(existingNarration, rawText)) return;
    mathQueue.push({
      target: 'math-prompts',
      id: `math_s${String(step || 0).padStart(2, '0')}_${kind}_${itemId || mathQueue.length}`,
      step: step || 0,
      kind,
      voice: VOICE_MATH,
      style: STYLE_MATH,
      rawText: String(rawText || '').trim(),
      text: spoken,
      cacheKey: clipKey(VOICE_MATH, spoken),
      currentSource: 'device-speechSynthesis-fallback',
    });
  };
  mathMilestones.forEach((ms) => {
    (ms.items || []).forEach((it) => {
      if (it.prompt) addMathLine(it.prompt, ms.step, 'prompt', it.id);
      if (it.hint) addMathLine(it.hint, ms.step, 'hint', it.id);
    });
    (ms.miniLessonSteps || []).forEach((st, idx) => addMathLine(st, ms.step, 'lesson', `step_${idx + 1}`));
  });
  (mathBankApi.PLACEMENT_ITEMS || []).forEach((pl, idx) => {
    if (pl && pl.prompt) addMathLine(pl.prompt, pl.targetStep || 0, 'placement', pl.id || `pl_${idx + 1}`);
  });
  const capByStep = mathBankApi.CAPSTONE_BY_STEP || {};
  Object.keys(capByStep).forEach((sKey) => {
    const stepNum = Number(sKey) || 0;
    const list = Array.isArray(capByStep[sKey]) ? capByStep[sKey] : [];
    list.forEach((cp, idx) => {
      if (cp && cp.prompt) addMathLine(cp.prompt, stepNum, 'capstone', cp.id || `cap_${idx + 1}`);
      if (cp && cp.hint) addMathLine(cp.hint, stepNum, 'capstone_hint', cp.id || `cap_h_${idx + 1}`);
    });
  });
  (mathBankApi.STRATEGY_CARDS || []).forEach((sc, idx) => {
    if (sc && sc.concrete) addMathLine(sc.concrete, sc.step || 0, 'strategy', (sc.id || `sc_${idx}`) + '_c');
    if (sc && sc.visual) addMathLine(sc.visual, sc.step || 0, 'strategy', (sc.id || `sc_${idx}`) + '_v');
  });

  const storyTrailFiles = [
    'packets_story_trail_kokoro_bank.js',
    'packets_story_trail_books.js',
    'packets_story_trail_harbor.js',
    'packets_story_trail_bram.js',
    'packets_story_trail_cora.js',
    'packets_story_trail_linden.js',
    'packets_story_trail_oren.js',
    'packets_story_trail_tessa.js',
  ].map((name) => {
    const p = path.join(rootDir, name);
    return { file: name, exists: fs.existsSync(p), bytes: fs.existsSync(p) ? fs.statSync(p).size : 0 };
  });

  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    model: MODEL,
    dsp: {
      sampleRateHz: RATE,
      channels: 1,
      bitrateKbps: KBPS,
      targetRmsDbfs: -18.88,
      peakCeilingDbfs: -1.5,
      trimLeadMs: TRIM.lead,
      trimTailMs: TRIM.tail,
    },
    summary: {
      bankWordsIndexed: Object.keys(wordIndex).length,
      miniBookFiles: bookFiles,
      miniBookPagesPendingVertex: miniBookQueue.length,
      miniBookWordsReusedFromBank: bookWordsReused.size,
      miniBookWordsNotInBank: bookWordsMissing.size,
      mathPromptsPendingVertex: mathQueue.length,
      existingPathwayNarrationClips: Object.keys(existingNarration).length,
      storyTrailBanksPresent: storyTrailFiles.filter((f) => f.exists).length,
    },
    miniBookWordsNotInBank: Array.from(bookWordsMissing).sort(),
    queue: {
      minibooks: miniBookQueue,
      mathPrompts: mathQueue,
    },
  };
}

function estimateWordMarksMs(text, totalMs) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const weights = words.map((w) => {
    let wt = Math.max(2, w.replace(/[^A-Za-z0-9]/g, '').length) + 1.4;
    if (/[.,!?;:]$/.test(w)) wt += 2.2;
    return wt;
  });
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return weights.map((wt) => {
    const ms = Math.round((acc / sum) * totalMs);
    acc += wt;
    return ms;
  });
}

function resolveVertexPipeline() {
  const candidates = [
    process.env.ALLOFLOW_VERTEX_TTS_ROOT ? path.join(process.env.ALLOFLOW_VERTEX_TTS_ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs') : '',
    path.join(ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'OneDrive', 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return require(c);
  throw new Error('Could not locate dev-tools/run_gemini_tts_pipeline.cjs. Set ALLOFLOW_VERTEX_TTS_ROOT or run from the main checkout.');
}

function decodeToPcmF32(inputBuf, ext, tmpDir, tag) {
  const inFile = path.join(tmpDir, `${tag}.${ext}`);
  const outRaw = path.join(tmpDir, `${tag}.f32`);
  fs.writeFileSync(inFile, inputBuf);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', inFile, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', outRaw]);
  const raw = fs.readFileSync(outRaw);
  const f32 = new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4));
  let peak = 0;
  for (let i = 0; i < f32.length; i += 1) {
    const a = Math.abs(f32[i]);
    if (a > peak) peak = a;
  }
  const F = Math.round(RATE * 0.02);
  const frames = [];
  for (let i = 0; i + F <= f32.length; i += F) {
    let s = 0;
    for (let j = i; j < i + F; j += 1) s += f32[j] * f32[j];
    frames.push(s / F);
  }
  const top = Math.max(0, ...frames);
  const voiced = frames.filter((x) => x >= top * 0.01);
  const rms = voiced.length ? Math.sqrt(voiced.reduce((a, b) => a + b, 0) / voiced.length) : 0;
  return { pcm: f32, peak, rms };
}

function encodeNormalizedTrimmedMp3(pcmInfo, tmpDir, tag) {
  const src = pcmInfo.pcm;
  const gain = Math.min(TARGET_RMS / Math.max(1e-6, pcmInfo.rms), PEAK_MAX / Math.max(1e-6, pcmInfo.peak));
  let peakAfter = 0;
  for (let i = 0; i < src.length; i += 1) {
    const x = Math.abs(src[i] * gain);
    if (x > peakAfter) peakAfter = x;
  }
  const thr = peakAfter * 0.01;
  let a = 0;
  while (a < src.length && Math.abs(src[a] * gain) <= thr) a += 1;
  let b = src.length - 1;
  while (b > a && Math.abs(src[b] * gain) <= thr) b -= 1;
  const from = Math.max(0, a - Math.round((TRIM.lead * RATE) / 1000));
  const to = Math.min(src.length, b + 1 + Math.round((TRIM.tail * RATE) / 1000));
  const n = Math.max(1, to - from);
  const fin = Math.round(0.008 * RATE);
  const fout = Math.round(0.025 * RATE);
  const wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + n * 2, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i += 1) {
    const fade = Math.min(1, i / Math.max(1, fin), (n - 1 - i) / Math.max(1, fout));
    const sample = Math.max(-1, Math.min(1, src[from + i] * gain * fade));
    wav.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  const inWav = path.join(tmpDir, `${tag}_norm.wav`);
  const outMp3 = path.join(tmpDir, `${tag}_norm.mp3`);
  fs.writeFileSync(inWav, wav);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', inWav, '-ac', '1', '-ar', String(RATE), '-b:a', `${KBPS}k`, outMp3]);
  const mp3 = fs.readFileSync(outMp3);
  return {
    uri: 'data:audio/mpeg;base64,' + mp3.toString('base64'),
    ms: Math.round((n / RATE) * 1000),
    bytes: mp3.length,
  };
}

async function synthRetry(pipeline, job, tmpDir) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      return await pipeline.ensureSentenceClip({
        text: job.text,
        language: 'en',
        structural: false,
        model: MODEL,
        voice: job.voice,
        style: job.style,
        stateDir: STATE_DIR,
        provider: 'vertex',
        tmpDir,
      });
    } catch (err) {
      lastErr = err;
      const msg = String((err && err.message) || err || '');
      if (!/terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|429|500|502|503|504|aborted/i.test(msg) || attempt >= 5) throw err;
      const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 800));
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}

function loadExistingMiniBookGroup(rootDir, startStep) {
  const file = path.join(rootDir, 'packets_pathway_book_audio', `steps_${String(startStep).padStart(2, '0')}_${String(startStep + 3).padStart(2, '0')}.js`);
  if (!fs.existsSync(file)) return { file, group: { voice: 'vertex-gemini-3.8-flash-tts-aoede', books: {}, words: {} } };
  const sandbox = {};
  new Function('window', fs.readFileSync(file, 'utf8')).call(sandbox, sandbox);
  const group = (sandbox.AlloPathwayBookAudio && sandbox.AlloPathwayBookAudio[startStep]) || { books: {}, words: {} };
  return { file, group };
}

async function runBuildMiniBooks(pipeline, jobs, tmpDir) {
  const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
  const byStart = new Map();
  for (let start = 1; start <= 16; start += 4) {
    byStart.set(start, loadExistingMiniBookGroup(ROOT, start));
  }
  let cursor = 0;
  let done = 0;
  let cacheHits = 0;
  async function worker() {
    while (cursor < jobs.length) {
      const idx = cursor++;
      const job = jobs[idx];
      const res = await synthRetry(pipeline, job, tmpDir);
      if (res.cached) cacheHits += 1;
      const norm = encodeNormalizedTrimmedMp3(decodeToPcmF32(res.buf, 'wav', tmpDir, `mb_${idx}`), tmpDir, `mb_${idx}`);
      const marks = estimateWordMarksMs(job.text, norm.ms);
      const start = Math.floor((job.step - 1) / 4) * 4 + 1;
      const entry = byStart.get(start);
      const stepKey = String(job.step);
      if (!Array.isArray(entry.group.books[stepKey])) entry.group.books[stepKey] = [];
      entry.group.books[stepKey][job.pageIdx] = { text: job.text, marks, src: norm.uri };
      entry.group.voice = 'vertex-gemini-3.8-flash-tts-aoede';
      done += 1;
      if (done === 1 || done % 16 === 0 || done === jobs.length) {
        console.log(`  [minibooks ${done}/${jobs.length}] ${job.id} -> ${norm.ms} ms (cache hits: ${cacheHits})`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  const header = '// Generated from packets_pathway_minibooks.js by dev-tools/upgrade_pathway_story_vertex_tts.cjs (Vertex AI gemini-3.8-flash-tts Aoede)\n';
  for (const [start, entry] of byStart.entries()) {
    const rel = path.join('packets_pathway_book_audio', path.basename(entry.file));
    const payload = JSON.stringify(entry.group);
    const body = header
      + "(function (root) {\n  'use strict';\n"
      + '  var bank = root.AlloPathwayBookAudio || (root.AlloPathwayBookAudio = {});\n'
      + `  bank[${start}] = ${payload};\n`
      + '})(window);\n';
    fs.writeFileSync(entry.file, body, 'utf8');
    for (const m of MIRRORS) {
      const dest = path.join(ROOT, m, rel);
      if (fs.existsSync(path.dirname(dest))) fs.writeFileSync(dest, body, 'utf8');
    }
    console.log(`Wrote ${rel} (${Math.round(Buffer.byteLength(body) / 1024)} KB, words preserved: ${Object.keys(entry.group.words || {}).length}).`);
  }
}

async function runBuildMathPrompts(pipeline, jobs, tmpDir) {
  const outPath = path.join(ROOT, 'packets_pathway_narration_audio.js');
  const existingBank = (() => {
    const sb = {};
    const shardDir = path.join(ROOT, 'packets_math_pathway_audio');
    if (fs.existsSync(shardDir)) {
      for (const name of fs.readdirSync(shardDir).filter((f) => f.endsWith('.js')).sort()) {
        new Function('window', 'module', fs.readFileSync(path.join(shardDir, name), 'utf8')).call(sb, sb, undefined);
      }
    }
    if (fs.existsSync(outPath)) {
      new Function('window', 'module', fs.readFileSync(outPath, 'utf8')).call(sb, sb, undefined);
    }
    return sb.AlloPathwayNarrationAudio || {};
  })();
  const clips = Object.assign({}, existingBank.clips || {});
  const aliases = Object.assign({}, existingBank.aliases || {});
  let cursor = 0;
  let done = 0;
  let cacheHits = 0;
  async function worker() {
    while (cursor < jobs.length) {
      const idx = cursor++;
      const job = jobs[idx];
      const res = await synthRetry(pipeline, job, tmpDir);
      if (res.cached) cacheHits += 1;
      const norm = encodeNormalizedTrimmedMp3(decodeToPcmF32(res.buf, 'wav', tmpDir, `mp_${idx}`), tmpDir, `mp_${idx}`);
      const marks = estimateWordMarksMs(job.text, norm.ms);
      clips[job.text] = { src: norm.uri, marks };
      if (job.rawText && job.rawText !== job.text) aliases[job.rawText] = job.text;
      done += 1;
      if (done === 1 || done % 25 === 0 || done === jobs.length) {
        console.log(`  [math-prompts ${done}/${jobs.length}] ${job.id} -> ${norm.ms} ms (cache hits: ${cacheHits})`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  const payload = {
    model: MODEL,
    voice: VOICE_MATH,
    made: new Date().toISOString().slice(0, 10),
    clips,
    aliases,
  };
  const body = '// Generated locally by dev-tools/upgrade_pathway_story_vertex_tts.cjs (Vertex AI Gemini 3.8 Flash TTS).\n'
    + '(function (root) {\n  "use strict";\n  root.AlloPathwayNarrationAudio = ' + JSON.stringify(payload) + ';\n'
    + '  if (typeof module !== "undefined" && module && module.exports) module.exports = root.AlloPathwayNarrationAudio;\n'
    + '})(typeof window !== "undefined" ? window : globalThis);\n';
  fs.writeFileSync(outPath, body, 'utf8');
  console.log(`Merged ${Object.keys(clips).length} unique clips (${Object.keys(aliases).length} aliases) -> sharding into packets_math_pathway_audio/...`);
  execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'shard_math_pathway_audio.cjs')], { stdio: 'inherit' });
  try { fs.rmSync(outPath, { force: true }); } catch (_) {}
}

async function runBuild(target) {
  const report = auditAll(ROOT);
  const pipeline = resolveVertexPipeline();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-vertex-tts-'));
  try {
    if (target === 'minibooks' || target === 'all') {
      if (report.queue.minibooks.length) {
        console.log(`Upgrading ${report.queue.minibooks.length} Guided Reading Mini-Book pages to Vertex AI ${MODEL} (${VOICE_READING})...`);
        await runBuildMiniBooks(pipeline, report.queue.minibooks, tmpDir);
      } else {
        console.log('Guided Reading Mini-Books already upgraded to Vertex AI Gemini TTS.');
      }
    }
    if (target === 'math-prompts' || target === 'all') {
      if (report.queue.mathPrompts.length) {
        console.log(`Building ${report.queue.mathPrompts.length} Guided Math Pathway prompts in Vertex AI ${MODEL} (${VOICE_MATH})...`);
        await runBuildMathPrompts(pipeline, report.queue.mathPrompts, tmpDir);
      } else {
        console.log('Guided Math Pathway prompts already present in packets_pathway_narration_audio.js.');
      }
    }
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const wantAudit = args.includes('--audit') || (!args.includes('--export-queue') && !args.includes('--build'));
  const exportIdx = args.indexOf('--export-queue');
  const wantBuild = args.includes('--build');
  const targetIdx = args.indexOf('--target');
  const target = targetIdx >= 0 ? String(args[targetIdx + 1] || 'math-prompts') : 'math-prompts';

  if (wantBuild) {
    runBuild(target).catch((err) => { console.error(err); process.exitCode = 1; });
  } else {
    const report = auditAll(ROOT);
    if (exportIdx >= 0 && args[exportIdx + 1]) {
      const outFile = path.resolve(ROOT, args[exportIdx + 1]);
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n', 'utf8');
      console.log(`Exported Vertex AI Gemini TTS queue to ${outFile}`);
    }
    if (wantAudit || exportIdx >= 0) {
      const s = report.summary;
      console.log('=== AlloFlow Packets Vertex AI Gemini TTS Audit ===');
      console.log(`Model / DSP: ${report.model} @ ${report.dsp.sampleRateHz} Hz mono ${report.dsp.bitrateKbps} kbps MP3 (${report.dsp.targetRmsDbfs} dBFS RMS)`);
      console.log(`Authoritative word bank indexed: ${s.bankWordsIndexed} words (reused, never regenerated)`);
      console.log(`Guided Reading Mini-Books (Steps 1-16): ${s.miniBookPagesPendingVertex} pages pending Vertex upgrade (${s.miniBookWordsReusedFromBank} word clips reused from bank, ${s.miniBookWordsNotInBank} supplemental words)`);
      s.miniBookFiles.forEach((bf) => console.log(`  - ${bf.file}: ${bf.engine}`));
      console.log(`Guided Math Pathway (Steps 1-18): ${s.mathPromptsPendingVertex} unique prompts/hints/lesson lines currently falling back to device speechSynthesis`);
      console.log(`Existing Pathway Narration Bank clips: ${s.existingPathwayNarrationClips}`);
      console.log(`Story Trail audio banks present: ${s.storyTrailBanksPresent}/8`);
    }
  }
}

module.exports = {
  MODEL,
  VOICE_READING,
  VOICE_MATH,
  auditAll,
  clipKey,
  mathTextToSpeech,
  estimateWordMarksMs,
};
