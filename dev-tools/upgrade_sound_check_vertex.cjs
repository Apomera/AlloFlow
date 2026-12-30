#!/usr/bin/env node
'use strict';
// Upgrades packets_sound_check_audio.js in-place:
//   1. Resyncs `sound:y` from audio_bank.json['phonemes']['y'] (trimmed consonant glide fix 6dd899e0ca).
//   2. Upgrades all 80 spoken prompt clips (`say:...`) from Kokoro-82M af_heart to
//      Vertex AI Gemini 3.8 Flash TTS (voice Kore) via the shared v5 atomic cache.
//   3. Preserves all 150 `word:*` clips and the other 22 pure phoneme `sound:*` clips byte-for-byte.
// Uses pure Node + ffmpeg (no browser launch required), matching the exact 24 kHz mono 64 kbps MP3,
// voiced-RMS loudness normalization, and TRIM { lead: 40, tail: 60 } spec of build_packets_sound_check_audio.cjs.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const NAME = 'packets_sound_check_audio.js';
const OUT = path.join(ROOT, NAME);
const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Kore';
const FROM_LABEL = 'vertex-gemini-3.8-flash-tts-kore';
const STYLE = 'Read in a warm, clear, calm K-12 classroom teacher voice with crisp pronunciation and gentle pacing for young readers.';
const STATE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const RATE = 24000;
const KBPS = 64;
const PEAK_MAX = 0.891; // -1 dBFS
const TRIM = { lead: 40, tail: 60 };
const CONCURRENCY = 3;

function resolveVertexPipeline() {
  const candidates = [
    process.env.ALLOFLOW_VERTEX_TTS_ROOT ? path.join(process.env.ALLOFLOW_VERTEX_TTS_ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs') : '',
    path.join(ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'OneDrive', 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return require(c);
  throw new Error('Could not locate dev-tools/run_gemini_tts_pipeline.cjs.');
}

function readExisting() {
  const g = {};
  new Function('window', 'module', fs.readFileSync(OUT, 'utf8')).call(g, g, undefined);
  if (!g.AlloSoundCheckAudio || !g.AlloSoundCheckAudio.clips) {
    throw new Error('Could not parse existing ' + NAME);
  }
  return g.AlloSoundCheckAudio;
}

function decodeToPcmF32(inputBuf, ext, tmpDir, tag) {
  const inFile = path.join(tmpDir, `${tag}.${ext}`);
  const outRaw = path.join(tmpDir, `${tag}.f32`);
  fs.writeFileSync(inFile, inputBuf);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', inFile, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', outRaw]);
  const raw = fs.readFileSync(outRaw);
  const f32 = new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4));
  let peak = 0;
  for (let i = 0; i < f32.length; i++) {
    const a = Math.abs(f32[i]);
    if (a > peak) peak = a;
  }
  const F = Math.round(RATE * 0.02);
  const frames = [];
  for (let i = 0; i + F <= f32.length; i += F) {
    let s = 0;
    for (let j = i; j < i + F; j++) s += f32[j] * f32[j];
    frames.push(s / F);
  }
  const top = Math.max(0, ...frames);
  const voiced = frames.filter((x) => x >= top * 0.01);
  const rms = voiced.length ? Math.sqrt(voiced.reduce((a, b) => a + b, 0) / voiced.length) : 0;
  return { pcm: f32, peak, rms };
}

function encodeNormalizedTrimmedMp3(pcmInfo, targetRms, tmpDir, tag) {
  const src = pcmInfo.pcm;
  const gain = Math.min(targetRms / Math.max(1e-6, pcmInfo.rms), PEAK_MAX / Math.max(1e-6, pcmInfo.peak));
  let peakAfter = 0;
  for (let i = 0; i < src.length; i++) {
    const x = Math.abs(src[i] * gain);
    if (x > peakAfter) peakAfter = x;
  }
  const thr = peakAfter * 0.01;
  let a = 0;
  while (a < src.length && Math.abs(src[a] * gain) <= thr) a++;
  let b = src.length - 1;
  while (b > a && Math.abs(src[b] * gain) <= thr) b--;
  const from = Math.max(0, a - Math.round((TRIM.lead * RATE) / 1000));
  const to = Math.min(src.length, b + 1 + Math.round((TRIM.tail * RATE) / 1000));
  const n = to - from;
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
  for (let i = 0; i < n; i++) {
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
    lead: Math.round(((a - from) / RATE) * 1000),
    tail: Math.round(((to - 1 - b) / RATE) * 1000),
    gainDb: Math.round(200 * Math.log10(gain)) / 10,
    bytes: mp3.length,
  };
}

async function synthRetry(pipeline, text, tag, tmpDir) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return await pipeline.ensureSentenceClip({
        text, language: 'en', structural: false, model: MODEL, voice: VOICE, style: STYLE,
        stateDir: STATE_DIR, provider: 'vertex', tmpDir,
      });
    } catch (err) {
      lastErr = err;
      const msg = String((err && err.message) || err || '');
      if (!/terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|429|500|502|503|504|aborted/i.test(msg) || attempt >= 5) throw err;
      const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 800));
      console.warn(`  [${tag}] transient error (${attempt}/5): ${msg} — retrying in ${waitMs}ms`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}

async function main() {
  const data = readExisting();
  const targetRms = data.loudnessRms > 0 ? data.loudnessRms : 0.11378;
  const pipeline = resolveVertexPipeline();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-vertex-'));
  let cacheHits = 0;

  try {
    // 1. Resync sound:y from fixed audio_bank.json phonemes['y']
    const ab = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio_bank.json'), 'utf8'));
    const yUri = ab.phonemes && ab.phonemes.y;
    if (typeof yUri !== 'string' || !yUri.startsWith('data:audio/')) {
      throw new Error('audio_bank.json is missing phonemes.y');
    }
    const yExt = yUri.includes('webm') ? 'webm' : 'wav';
    const yBuf = Buffer.from(yUri.slice(yUri.indexOf(',') + 1), 'base64');
    const yNorm = encodeNormalizedTrimmedMp3(decodeToPcmF32(yBuf, yExt, tmpDir, 'sound_y'), targetRms, tmpDir, 'sound_y');
    const prevYMs = data.ms['sound:y'];
    data.clips['sound:y'] = yNorm.uri;
    data.ms['sound:y'] = yNorm.ms;
    data.lead['sound:y'] = yNorm.lead;
    data.tail['sound:y'] = yNorm.tail;
    data.gainDb['sound:y'] = yNorm.gainDb;
    data.from['sound:y'] = 'audio_bank.json phonemes';
    console.log(`Resynced sound:y: ${prevYMs} ms -> ${yNorm.ms} ms (lead=${yNorm.lead}, tail=${yNorm.tail}, gain=${yNorm.gainDb} dB, ${Math.round(yNorm.bytes / 1024)} KB)`);

    // 2. Upgrade all `say:...` prompt clips to Vertex Gemini 3.8 Flash TTS (Kore)
    const sayKeys = Object.keys(data.clips).filter((k) => k.startsWith('say:'));
    console.log(`Upgrading ${sayKeys.length} say: prompt clips to Vertex AI ${MODEL} (${VOICE}), targetRms=${targetRms}, concurrency=${CONCURRENCY}`);
    let cursor = 0;
    let done = 0;

    async function worker() {
      while (cursor < sayKeys.length) {
        const idx = cursor++;
        const key = sayKeys[idx];
        const spoken = key.slice(4);
        const res = await synthRetry(pipeline, spoken, `say_${idx}`, tmpDir);
        if (res.cached) cacheHits++;
        const norm = encodeNormalizedTrimmedMp3(decodeToPcmF32(res.buf, 'wav', tmpDir, `say_${idx}`), targetRms, tmpDir, `say_${idx}`);
        data.clips[key] = norm.uri;
        data.ms[key] = norm.ms;
        data.lead[key] = norm.lead;
        data.tail[key] = norm.tail;
        data.gainDb[key] = norm.gainDb;
        data.from[key] = FROM_LABEL;
        done++;
        if (done === 1 || done % 20 === 0 || done === sayKeys.length) {
          console.log(`  [${done}/${sayKeys.length}] ${key.slice(0, 56)} -> ${norm.ms} ms (cache hits: ${cacheHits})`);
        }
      }
    }
    const workers = [];
    for (let i = 0; i < CONCURRENCY; i++) workers.push(worker());
    await Promise.all(workers);

    const day = new Date();
    data.made = day.getFullYear() + '-' + String(day.getMonth() + 1).padStart(2, '0') + '-' + String(day.getDate()).padStart(2, '0');
    data.voice = `Vertex AI ${MODEL} (voice ${VOICE}) for prompts, Kokoro-82M for bank words`;

    const body = '// Generated by dev-tools/build_packets_sound_check_audio.cjs (prompts upgraded via dev-tools/upgrade_sound_check_vertex.cjs). Do not edit.\n'
      + '// The recordings of the Branching Sound Skills Check (packet_sound_check_builder.js): the words of each prompt in\n'
      + '// Vertex AI Gemini 3.8 Flash TTS (voice Kore), the speech sounds as the recorded sound clips of audio_bank.json,\n'
      + '// and each answer choice. Made ahead of time; no person has listened to each one. A check plays them on this device,\n'
      + '// and a file it saves carries the clips of its own form; nothing is recorded or downloaded when a check is made or opened.\n'
      + '(function (root) {\n  var data = ' + JSON.stringify(data, null, 1).replace(/\n/g, '\n  ') + ';\n'
      + '  root.AlloSoundCheckAudio = data;\n  if (typeof module !== \'undefined\' && module && module.exports) module.exports = data;\n'
      + '})(typeof window !== \'undefined\' ? window : globalThis);\n';
    fs.writeFileSync(OUT, body, 'utf8');
    for (const m of MIRRORS) {
      const dir = path.join(ROOT, m);
      if (fs.existsSync(dir)) fs.writeFileSync(path.join(dir, NAME), body, 'utf8');
    }
    console.log(`Wrote ${NAME} (${Math.round(Buffer.byteLength(body) / 1024)} KB, ${Object.keys(data.clips).length} total clips, ${sayKeys.length} upgraded to Kore, sound:y resynced).`);
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
