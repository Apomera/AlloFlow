#!/usr/bin/env node
'use strict';
/**
 * Repeatable Gemini TTS (Phoneme app.txt export) audio ingester.
 *
 * Reads raw 24 kHz mono PCM16 clips exported by Phoneme app.txt (or pre-decoded
 * PCM16 WAVs), applies consistent DSP matching audio_bank.json:
 *   1. Silence trim (1% peak threshold with configurable lead/tail margins)
 *   2. Soft edge fades (4 ms in / 12 ms out)
 *   3. Voiced-frame RMS loudness normalization to -18.88 dBFS (hard peak ceiling -1.5 dBFS)
 *   4. Encoding via ffmpeg:
 *        - webm/opus (48 kbps, 48 kHz mono) for audio_bank.json gap promotions
 *        - mp3 (64 kbps, 24 kHz mono) for audio_bank_teach.json & audio_bank_syllables.json
 *
 * Usage (CLI):
 *   node dev-tools/ingest_gemini_audio_export.cjs --mode=gap --input=<export.json> [--verify-dir=<dir>] [--dry-run]
 *   node dev-tools/ingest_gemini_audio_export.cjs --mode=teach --input=<export.json> [--exclude=k1,k2] [--override-wav=key=path] [--verify-dir=<dir>]
 *   node dev-tools/ingest_gemini_audio_export.cjs --mode=syllables --input=<export.json> --allow=k1,k2,... [--verify-dir=<dir>]
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const TARGET_RMS_DBFS = -18.88;
const TARGET_RMS = Math.pow(10, TARGET_RMS_DBFS / 20); // ~0.113763
const PEAK_CEILING_DBFS = -1.5;
const PEAK_CEILING = Math.pow(10, PEAK_CEILING_DBFS / 20); // ~0.841395

const DEFAULT_TRIM = {
  phrase: { leadMs: 45, tailMs: 70, fadeInMs: 4, fadeOutMs: 12 },
  syllable: { leadMs: 20, tailMs: 40, fadeInMs: 4, fadeOutMs: 12 },
};

function decodeExportPayload(raw) {
  const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const audio = (data && typeof data.audio === 'object' && !Array.isArray(data.audio)) ? data.audio : data;
  const metadata = (data && typeof data.metadata === 'object' && !Array.isArray(data.metadata)) ? data.metadata : {};
  const entries = {};
  for (const [key, val] of Object.entries(audio || {})) {
    if (key === '_meta' || key === 'metadata' || key === 'version' || key === 'exportedAt' || key === 'voice') continue;
    if (typeof val === 'string' && val.length > 0) {
      entries[key] = { base64: val, sampleRate: 24000, meta: metadata[key] || null };
    } else if (val && typeof val === 'object' && typeof val.base64 === 'string') {
      entries[key] = { base64: val.base64, sampleRate: Number(val.sampleRate) || 24000, meta: metadata[key] || val.meta || null };
    }
  }
  return { entries, metadata, raw: data };
}

function pcm16Base64ToFloat32(b64) {
  const buf = Buffer.from(b64, 'base64');
  // If someone passed a RIFF/WAVE payload, strip the 44-byte header cleanly.
  let offset = 0;
  let sampleRate = null;
  if (buf.length > 44 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WAVE') {
    sampleRate = buf.readUInt32LE(24);
    let pos = 12;
    while (pos + 8 <= buf.length) {
      const id = buf.toString('ascii', pos, pos + 4);
      const size = buf.readUInt32LE(pos + 4);
      if (id === 'data') { offset = pos + 8; break; }
      pos += 8 + size + (size & 1);
    }
  }
  const n = Math.floor((buf.length - offset) / 2);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(offset + i * 2) / 32768;
  return { samples: out, sampleRate };
}

function readWavFloat32(wavPath) {
  const buf = fs.readFileSync(wavPath);
  const res = pcm16Base64ToFloat32(buf.toString('base64'));
  return { samples: res.samples, sampleRate: res.sampleRate || 24000 };
}

function measureAudio(samples, sampleRate) {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const frameLen = Math.max(1, Math.round(sampleRate * 0.02));
  const frames = [];
  for (let i = 0; i + frameLen <= samples.length; i += frameLen) {
    let s = 0;
    for (let j = i; j < i + frameLen; j++) s += samples[j] * samples[j];
    frames.push(s / frameLen);
  }
  const top = frames.length ? Math.max(...frames) : 0;
  const voiced = frames.filter((x) => x >= top * 0.01);
  const rms = voiced.length ? Math.sqrt(voiced.reduce((a, b) => a + b, 0) / voiced.length) : 0;
  const rmsDb = rms > 0 ? 20 * Math.log10(rms) : -Infinity;
  const peakDb = peak > 0 ? 20 * Math.log10(peak) : -Infinity;
  return { ms: Math.round((samples.length / sampleRate) * 1000), peak, peakDb, rms, rmsDb };
}

function processSamples(samples, sampleRate, trimOpts) {
  const before = measureAudio(samples, sampleRate);
  if (!(before.rms > 0) || !(before.peak > 0)) {
    throw new Error('Clip is silent (rms=0)');
  }
  const gain = Math.min(TARGET_RMS / before.rms, PEAK_CEILING / before.peak);
  const thr = before.peak * gain * 0.01;
  let a = 0;
  while (a < samples.length && Math.abs(samples[a] * gain) <= thr) a++;
  let b = samples.length - 1;
  while (b > a && Math.abs(samples[b] * gain) <= thr) b--;

  const leadSamp = Math.round((trimOpts.leadMs / 1000) * sampleRate);
  const tailSamp = Math.round((trimOpts.tailMs / 1000) * sampleRate);
  const from = Math.max(0, a - leadSamp);
  const to = Math.min(samples.length, b + 1 + tailSamp);
  const n = Math.max(1, to - from);
  const fadeIn = Math.max(1, Math.round((trimOpts.fadeInMs / 1000) * sampleRate));
  const fadeOut = Math.max(1, Math.round((trimOpts.fadeOutMs / 1000) * sampleRate));

  const processed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let ramp = 1;
    if (i < fadeIn) ramp = Math.min(ramp, (i + 1) / fadeIn);
    if (n - 1 - i < fadeOut) ramp = Math.min(ramp, (n - i) / fadeOut);
    const v = samples[from + i] * gain * ramp;
    processed[i] = Math.max(-1, Math.min(1, v));
  }
  const after = measureAudio(processed, sampleRate);
  return {
    samples: processed,
    sampleRate,
    gainDb: +(20 * Math.log10(gain)).toFixed(2),
    beforeMs: before.ms,
    afterMs: after.ms,
    rmsDb: +after.rmsDb.toFixed(2),
    peakDb: +after.peakDb.toFixed(2),
  };
}

function float32ToWavBuffer(samples, sampleRate) {
  const dataBytes = samples.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

function encodeClip(samples, sampleRate, format, verifyWavPath) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-ingest-'));
  const inWav = path.join(tmpDir, 'in.wav');
  const ext = format === 'webm' ? 'webm' : 'mp3';
  const outFile = path.join(tmpDir, 'out.' + ext);
  try {
    fs.writeFileSync(inWav, float32ToWavBuffer(samples, sampleRate));
    const args = format === 'webm'
      ? ['-y', '-loglevel', 'error', '-i', inWav, '-ac', '1', '-ar', '48000', '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', '-application', 'voip', outFile]
      : ['-y', '-loglevel', 'error', '-i', inWav, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '64k', '-write_xing', '0', outFile];
    execFileSync('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const bytes = fs.readFileSync(outFile);
    if (verifyWavPath) {
      fs.mkdirSync(path.dirname(verifyWavPath), { recursive: true });
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', outFile, '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', verifyWavPath], { stdio: ['ignore', 'pipe', 'pipe'] });
    }
    const mime = format === 'webm' ? 'audio/webm' : 'audio/mpeg';
    return {
      uri: 'data:' + mime + ';base64,' + bytes.toString('base64'),
      bytes: bytes.length,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function parseArgs(argv) {
  const opts = { overrides: {}, exclude: new Set(), allow: null, dryRun: false, verifyDir: null, mode: null, input: null };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg.startsWith('--mode=')) opts.mode = arg.slice(7);
    else if (arg.startsWith('--input=')) opts.input = arg.slice(8);
    else if (arg.startsWith('--verify-dir=')) opts.verifyDir = arg.slice(13);
    else if (arg.startsWith('--allow=')) opts.allow = new Set(arg.slice(8).split(',').map((s) => s.trim()).filter(Boolean));
    else if (arg.startsWith('--exclude=')) arg.slice(10).split(',').map((s) => s.trim()).filter(Boolean).forEach((k) => opts.exclude.add(k));
    else if (arg.startsWith('--override-wav=')) {
      const pair = arg.slice(15);
      const eq = pair.indexOf('=');
      if (eq > 0) opts.overrides[pair.slice(0, eq)] = pair.slice(eq + 1);
    }
  }
  return opts;
}

function summarize(stats) {
  if (!stats.length) return;
  const rms = stats.map((s) => s.rmsDb).sort((a, b) => a - b);
  const ms = stats.map((s) => s.afterMs).sort((a, b) => a - b);
  const maxPeak = Math.max(...stats.map((s) => s.peakDb));
  const totalBytes = stats.reduce((a, b) => a + b.bytes, 0);
  const mid = Math.floor(stats.length / 2);
  console.log(
    `[ingest] ${stats.length} clips | dur ${ms[0]}..${ms[ms.length - 1]}ms (med ${ms[mid]}ms) | `
    + `voiced RMS ${rms[0]}..${rms[rms.length - 1]} dBFS (med ${rms[mid]} dBFS) | `
    + `max peak ${maxPeak} dBFS | encoded ${(totalBytes / 1024).toFixed(1)} KB`
  );
}

function loadTeachPresetTextMap() {
  const src = fs.readFileSync(path.join(ROOT, 'Phoneme app.txt'), 'utf8');
  const m = src.match(/const ALLOFLOW_TEACH_LINES_PRESET = \[[\s\S]*?\];/);
  if (!m) throw new Error('ALLOFLOW_TEACH_LINES_PRESET not found in Phoneme app.txt');
  const arr = JSON.parse(m[0].replace(/^const ALLOFLOW_TEACH_LINES_PRESET = /, '').replace(/;$/, ''));
  return Object.fromEntries(arr.map((row) => [row.key, row.text]));
}

function runCli() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.mode || !opts.input) {
    console.error('Usage: node dev-tools/ingest_gemini_audio_export.cjs --mode=gap|teach|syllables --input=<json> [--allow=...] [--exclude=...] [--override-wav=k=path] [--verify-dir=<dir>] [--dry-run]');
    process.exit(1);
  }
  const { entries } = decodeExportPayload(fs.readFileSync(opts.input, 'utf8'));
  const stats = [];

  if (opts.mode === 'gap') {
    const GAP_KEYS = [
      ['instructions', 'as_in'],
      ['instructions', 'inst_syllable_blending'],
      ['instructions', 'inst_syllable_counting'],
      ['isolation', 'middle'],
      ['isolation', 'last'],
      ['isolation', '11th'],
      ['isolation', '12th'],
    ];
    const bankPath = path.join(ROOT, 'audio_bank.json');
    const kokoroPath = path.join(ROOT, 'audio_bank_kokoro.json');
    const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
    const kokoro = JSON.parse(fs.readFileSync(kokoroPath, 'utf8'));

    for (const [cat, key] of GAP_KEYS) {
      const fullKey = cat + ':' + key;
      const entry = entries[fullKey];
      if (!entry) throw new Error('Missing expected gap clip in export: ' + fullKey);
      const decoded = pcm16Base64ToFloat32(entry.base64);
      const proc = processSamples(decoded.samples, decoded.sampleRate || entry.sampleRate, DEFAULT_TRIM.phrase);
      const verifyPath = opts.verifyDir ? path.join(opts.verifyDir, fullKey.replace(/:/g, '_') + '.wav') : null;
      const enc = encodeClip(proc.samples, proc.sampleRate, 'webm', verifyPath);
      stats.push({ key: fullKey, ...proc, bytes: enc.bytes });
      console.log(`  [gap] ${fullKey}: ${proc.beforeMs}ms -> ${proc.afterMs}ms | gain ${proc.gainDb}dB | rms ${proc.rmsDb} | peak ${proc.peakDb} | ${(enc.bytes / 1024).toFixed(1)} KB`);
      if (!opts.dryRun) {
        bank[cat] = bank[cat] || {};
        bank[cat][key] = enc.uri;
        if (kokoro[cat] && Object.prototype.hasOwnProperty.call(kokoro[cat], key)) delete kokoro[cat][key];
      }
    }
    summarize(stats);
    if (!opts.dryRun) {
      kokoro._meta = {
        ...(kokoro._meta || {}),
        promoted: new Date().toISOString().slice(0, 10),
        note: 'Empty gap overlay: all instruction, isolation, and phoneme gap clips have been promoted to ear-verified Gemini Aoede recordings in audio_bank.json. Gemini clip always wins.',
      };
      fs.writeFileSync(bankPath, JSON.stringify(bank));
      fs.writeFileSync(kokoroPath, JSON.stringify(kokoro, null, 2) + '\n');
      console.log('[ingest] Updated audio_bank.json and emptied promoted keys from audio_bank_kokoro.json.');
    }
    return;
  }

  if (opts.mode === 'teach') {
    const teachLines = require(path.join(ROOT, 'packets_sound_teach_lines_en.js'));
    const canonicalTexts = teachLines.audioTexts();
    const keyToText = loadTeachPresetTextMap();
    const outPath = path.join(ROOT, 'audio_bank_teach.json');
    const existing = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : null;
    const clips = (existing && existing.clips && typeof existing.clips === 'object') ? { ...existing.clips } : {};
    const excluded = [];

    for (const [fullKey, text] of Object.entries(keyToText)) {
      if (opts.exclude.has(fullKey) || opts.exclude.has(text)) {
        excluded.push(fullKey);
        continue;
      }
      let decoded;
      if (opts.overrides[fullKey]) {
        decoded = readWavFloat32(opts.overrides[fullKey]);
      } else {
        const entry = entries[fullKey];
        if (!entry) continue;
        decoded = pcm16Base64ToFloat32(entry.base64);
        decoded.sampleRate = decoded.sampleRate || entry.sampleRate;
      }
      const proc = processSamples(decoded.samples, decoded.sampleRate, DEFAULT_TRIM.phrase);
      const verifyPath = opts.verifyDir ? path.join(opts.verifyDir, fullKey.replace(/:/g, '_') + '.wav') : null;
      const enc = encodeClip(proc.samples, proc.sampleRate, 'mp3', verifyPath);
      clips[text] = enc.uri;
      stats.push({ key: fullKey, text, ...proc, bytes: enc.bytes });
    }
    summarize(stats);
    const missing = canonicalTexts.filter((t) => !clips[t]);
    console.log(`[ingest] Teach coverage: ${canonicalTexts.length - missing.length}/${canonicalTexts.length} canonical texts` + (missing.length ? ' (missing: ' + missing.join(' | ') + ')' : ' (100%)'));
    if (!opts.dryRun) {
      const payload = {
        _meta: {
          version: 1,
          engine: 'Gemini TTS',
          voice: 'Aoede',
          language: 'en-US',
          format: 'audio/mpeg',
          bitrateKbps: 64,
          loudnessDbfs: TARGET_RMS_DBFS,
          peakCeilingDbfs: PEAK_CEILING_DBFS,
          humanReviewed: true,
          generated: new Date().toISOString().slice(0, 10),
          sourceScript: 'packets_sound_teach_lines_en.js',
          clipCount: Object.keys(clips).length,
          excluded,
        },
        clips,
      };
      fs.writeFileSync(outPath, JSON.stringify(payload));
      console.log(`[ingest] Wrote ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    }
    return;
  }

  if (opts.mode === 'syllables') {
    const outPath = path.join(ROOT, 'audio_bank_syllables.json');
    const existing = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : null;
    const clips = (existing && existing.clips && typeof existing.clips === 'object') ? { ...existing.clips } : {};

    const keys = Object.keys(entries).filter((k) => k.startsWith('syl:'));
    for (const fullKey of keys) {
      const sylKey = fullKey.slice(4);
      if (opts.allow && !opts.allow.has(sylKey) && !opts.allow.has(fullKey)) continue;
      if (opts.exclude.has(sylKey) || opts.exclude.has(fullKey)) continue;
      let decoded;
      if (opts.overrides[fullKey] || opts.overrides[sylKey]) {
        decoded = readWavFloat32(opts.overrides[fullKey] || opts.overrides[sylKey]);
      } else {
        const entry = entries[fullKey];
        decoded = pcm16Base64ToFloat32(entry.base64);
        decoded.sampleRate = decoded.sampleRate || entry.sampleRate;
      }
      const proc = processSamples(decoded.samples, decoded.sampleRate, DEFAULT_TRIM.syllable);
      const verifyPath = opts.verifyDir ? path.join(opts.verifyDir, 'syl_' + sylKey + '.wav') : null;
      const enc = encodeClip(proc.samples, proc.sampleRate, 'mp3', verifyPath);
      clips[sylKey] = enc.uri;
      stats.push({ key: sylKey, ...proc, bytes: enc.bytes });
    }
    summarize(stats);
    if (!opts.dryRun) {
      const sortedClips = {};
      Object.keys(clips).sort().forEach((k) => { sortedClips[k] = clips[k]; });
      const payload = {
        _meta: {
          version: 1,
          engine: 'Gemini TTS',
          voice: 'Aoede',
          language: 'en-US',
          format: 'audio/mpeg',
          bitrateKbps: 64,
          loudnessDbfs: TARGET_RMS_DBFS,
          peakCeilingDbfs: PEAK_CEILING_DBFS,
          humanReviewed: true,
          generated: new Date().toISOString().slice(0, 10),
          clipCount: Object.keys(sortedClips).length,
        },
        clips: sortedClips,
      };
      fs.writeFileSync(outPath, JSON.stringify(payload));
      console.log(`[ingest] Wrote ${outPath} (${Object.keys(sortedClips).length} clips, ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    }
    return;
  }

  throw new Error('Unknown mode: ' + opts.mode);
}

if (require.main === module) {
  runCli();
}

module.exports = {
  TARGET_RMS_DBFS,
  PEAK_CEILING_DBFS,
  DEFAULT_TRIM,
  decodeExportPayload,
  pcm16Base64ToFloat32,
  readWavFloat32,
  measureAudio,
  processSamples,
  float32ToWavBuffer,
  encodeClip,
};
