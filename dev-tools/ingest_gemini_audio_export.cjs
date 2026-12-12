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
 *   node dev-tools/ingest_gemini_audio_export.cjs --mode=directions --lang=<code> --input=<export.json> [--voice=<name>] [--out=<file>] [--exclude=k1,k2] [--override-wav=key=path] [--verify-dir=<dir>] [--dry-run]
 *     (--mode=directions-pt-br is the same as --mode=directions --lang=pt-br; languages: DIRECTION_LANGUAGES)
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
    else if (arg.startsWith('--out=')) opts.out = arg.slice(6);
    else if (arg.startsWith('--voice=')) opts.voice = arg.slice(8);
    else if (arg.startsWith('--lang=')) opts.lang = arg.slice(7);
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

// The 48 Brazilian Portuguese direction lines, as the Phoneme app records them. One row per line:
// { key: '<category>:<name>', category, text }. The category names end in _pt_br so an export of these
// can never be taken for an English one.
function loadPtBrDirectionsPreset() {
  const src = fs.readFileSync(path.join(ROOT, 'Phoneme app.txt'), 'utf8');
  const m = src.match(/const ALLOFLOW_PT_BR_DIRECTIONS_PRESET = \[[\s\S]*?\];/);
  if (!m) throw new Error('ALLOFLOW_PT_BR_DIRECTIONS_PRESET not found in Phoneme app.txt');
  return JSON.parse(m[0].replace(/^const ALLOFLOW_PT_BR_DIRECTIONS_PRESET = /, '').replace(/;$/, ''));
}

// The direction lines of a Gemini Canvas recording app (dev-tools/<lang>_directions_canvas.jsx): its
// INITIAL_LINES array, the same lines the app records and exports. Read as data in an empty context.
// suffix (optional): keep only that language's rows, for an app that records several languages.
function loadCanvasDirectionsPreset(relFile, suffix) {
  const src = fs.readFileSync(path.join(ROOT, relFile), 'utf8');
  const m = src.match(/\nconst INITIAL_LINES = (\[[\s\S]*?\n\]);/);
  if (!m) throw new Error('INITIAL_LINES not found in ' + relFile);
  const rows = require('node:vm').runInNewContext('(' + m[1] + ')', Object.create(null), { timeout: 1000 })
    .filter((row) => !suffix || String(row.category).endsWith(suffix));
  return rows.map((row) => ({ key: row.key, category: row.category, text: row.text, hint: row.hint, english: row.english }));
}

// Category -> the section of a direction bank it fills. The section names match the English banks
// (audio_bank.json instructions and isolation, the teaching frame lines), so the packet builder can look a
// line up by the same name as the English one it replaces. Every category ends in the language's suffix.
function directionSections(suffix) {
  return { ['instructions' + suffix]: 'instructions', ['isolation' + suffix]: 'isolation', ['teach_lines' + suffix]: 'teach' };
}

// One entry per language with a direction bank. --mode=directions --lang=<code>, or --mode=directions-<code>.
// language: the bank's _meta.language (the maker lists a bank only when it starts with its home-language code).
const DIRECTION_LANGUAGES = {
  'pt-br': {
    code: 'pt-br', suffix: '_pt_br', language: 'pt-BR', name: 'Portuguese', tag: 'pt-br',
    bankFile: 'audio_bank_directions_pt_br.json',
    sourcePreset: 'Phoneme app.txt ALLOFLOW_PT_BR_DIRECTIONS_PRESET',
    presetName: 'the "Portuguese Directions" preset',
    loadPreset: loadPtBrDirectionsPreset,
  },
  es: {
    code: 'es', suffix: '_es', language: 'es-419', name: 'Spanish', tag: 'es',
    bankFile: 'audio_bank_directions_es.json',
    sourcePreset: 'dev-tools/es_directions_canvas.jsx INITIAL_LINES',
    presetName: 'dev-tools/es_directions_canvas.jsx',
    loadPreset: () => loadCanvasDirectionsPreset('dev-tools/es_directions_canvas.jsx'),
  },
  // 2026-12-08: its Canvas app also records 2 Spanish lines again; --lang=es takes those from the same export.
  fr: {
    code: 'fr', suffix: '_fr', language: 'fr-FR', name: 'French', tag: 'fr',
    bankFile: 'audio_bank_directions_fr.json',
    sourcePreset: 'dev-tools/fr_directions_canvas.jsx INITIAL_LINES',
    presetName: 'dev-tools/fr_directions_canvas.jsx',
    loadPreset: () => loadCanvasDirectionsPreset('dev-tools/fr_directions_canvas.jsx'),
  },
  ar: {
    code: 'ar', suffix: '_ar', language: 'ar', name: 'Arabic', tag: 'ar',
    bankFile: 'audio_bank_directions_ar.json',
    sourcePreset: 'dev-tools/ar_directions_canvas.jsx INITIAL_LINES',
    presetName: 'dev-tools/ar_directions_canvas.jsx',
    loadPreset: () => loadCanvasDirectionsPreset('dev-tools/ar_directions_canvas.jsx'),
  },
  // 2026-12-09: its Canvas app also records the Arabic "tenth sound" line again; --lang=ar takes it from the same export.
  so: {
    code: 'so', suffix: '_so', language: 'so', name: 'Somali', tag: 'so',
    bankFile: 'audio_bank_directions_so.json',
    sourcePreset: 'dev-tools/so_directions_canvas.jsx INITIAL_LINES',
    presetName: 'dev-tools/so_directions_canvas.jsx',
    loadPreset: () => loadCanvasDirectionsPreset('dev-tools/so_directions_canvas.jsx'),
  },
  ln: {
    code: 'ln', suffix: '_ln', language: 'ln', name: 'Lingala', tag: 'ln',
    bankFile: 'audio_bank_directions_ln.json',
    sourcePreset: 'dev-tools/ln_directions_canvas.jsx INITIAL_LINES',
    presetName: 'dev-tools/ln_directions_canvas.jsx',
    loadPreset: () => loadCanvasDirectionsPreset('dev-tools/ln_directions_canvas.jsx'),
  },
};
// 16 languages, all recorded by one app (dev-tools/more_languages_directions_canvas.jsx); each
// takes only its own rows. Dari fills the 'fa' (Farsi / Dari) home language.
const MORE_LANGUAGES_APP = 'dev-tools/more_languages_directions_canvas.jsx';
[['ht', 'ht', 'Haitian Creole'], ['sw', 'sw', 'Swahili'], ['rw', 'rw', 'Kinyarwanda'], ['fa', 'fa-AF', 'Dari'],
  ['ps', 'ps', 'Pashto'], ['rn', 'rn', 'Kirundi'], ['vi', 'vi', 'Vietnamese'], ['zh', 'zh-CN', 'Chinese'],
  ['uk', 'uk-UA', 'Ukrainian'],
  ['ru', 'ru-RU', 'Russian'],
  ['hi', 'hi-IN', 'Hindi'],
  ['bn', 'bn-BD', 'Bengali'],
  ['ur', 'ur-PK', 'Urdu'],
  ['ne', 'ne-NP', 'Nepali'],
  ['ko', 'ko-KR', 'Korean'],
  ['tl', 'tl-PH', 'Tagalog']].forEach(([code, language, name]) => {
  DIRECTION_LANGUAGES[code] = {
    code, suffix: '_' + code, language, name, tag: code,
    bankFile: 'audio_bank_directions_' + code + '.json',
    sourcePreset: MORE_LANGUAGES_APP + ' INITIAL_LINES (' + name + ' rows)',
    presetName: MORE_LANGUAGES_APP,
    loadPreset: () => loadCanvasDirectionsPreset(MORE_LANGUAGES_APP, '_' + code),
  };
});
Object.values(DIRECTION_LANGUAGES).forEach((cfg) => { cfg.sections = directionSections(cfg.suffix); });

function directionLanguage(code) {
  const key = String(code || '').trim().toLowerCase().replace(/_/g, '-');
  if (!Object.prototype.hasOwnProperty.call(DIRECTION_LANGUAGES, key)) {
    throw new Error('No direction language "' + code + '". Known: ' + Object.keys(DIRECTION_LANGUAGES).join(', '));
  }
  return DIRECTION_LANGUAGES[key];
}

function loadDirectionsPreset(code) {
  return directionLanguage(code).loadPreset();
}

const PT_BR_SECTIONS = DIRECTION_LANGUAGES['pt-br'].sections;
const PT_BR_BANK_FILE = DIRECTION_LANGUAGES['pt-br'].bankFile;

// learn_sound -> learnSound: the teaching lines are stored under the names packets_sound_teach_lines_en.js FRAME uses.
function directionBankKey(section, name) {
  return section === 'teach' ? name.replace(/_([a-z])/g, (_, c) => c.toUpperCase()) : name;
}
const ptBrBankKey = directionBankKey;

// Writes a direction bank of its own for one language. No English bank is read or written here, so an
// English packet cannot change.
function ingestDirections(opts, entries, raw, cfg) {
  const stats = [];
  const preset = cfg.loadPreset();
  const sections = cfg.sections;
  const suffixAtEnd = new RegExp(cfg.suffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');
  const frame = require(path.join(ROOT, 'packets_sound_teach_lines_en.js')).FRAME || {};
  const outPath = opts.out ? path.resolve(opts.out) : path.join(ROOT, cfg.bankFile);
  const existing = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : null;
  const bank = { instructions: {}, isolation: {}, teach: {} };
  const texts = { instructions: {}, isolation: {}, teach: {} };
  // The English line each teaching clip stands for. The packet builder finds teaching lines by their English words.
  const teachEnglish = {};
  const known = new Set();
  const taken = [];
  const kept = [];
  const missing = [];
  const excluded = [];
  const stale = [];

  for (const row of preset) {
    const section = sections[row.category];
    const colon = String(row.key).indexOf(':');
    const name = String(row.key).slice(colon + 1);
    // Every key starts with a name ending in the language suffix (the teaching lines use teach<suffix>:, as the English ones use teach:).
    if (!section || colon < 1 || !name || !suffixAtEnd.test(String(row.key).slice(0, colon))) throw new Error('Preset row has no usable category or key: ' + row.key);
    const bankKey = directionBankKey(section, name);
    if (section === 'teach' && !Object.prototype.hasOwnProperty.call(frame, bankKey)) throw new Error('No teaching frame line is called ' + bankKey + ' (from ' + row.key + ')');
    if (Object.prototype.hasOwnProperty.call(texts[section], bankKey)) throw new Error('Two preset rows fill the same line: ' + row.key);
    known.add(row.key);
    texts[section][bankKey] = row.text;
    if (section === 'teach') teachEnglish[bankKey] = frame[bankKey];
    // A clip from an earlier run is kept only while the line still reads the same.
    const before = existing && existing[section] && existing[section][bankKey];
    const beforeText = existing && existing.texts && existing.texts[section] && existing.texts[section][bankKey];
    const keepBefore = typeof before === 'string' && beforeText === row.text;

    if (opts.exclude.has(row.key) || opts.exclude.has(name)) { excluded.push(row.key); continue; }
    let decoded = null;
    if (opts.overrides[row.key]) {
      decoded = readWavFloat32(opts.overrides[row.key]);
    } else if (entries[row.key]) {
      // The export carries the text each clip was recorded from. A clip recorded from other words than the
      // line now has would say one thing while the screen shows another, so it is left out.
      const exported = raw && raw[row.key] && typeof raw[row.key] === 'object' ? raw[row.key].text : undefined;
      if (typeof exported === 'string' && exported !== row.text) {
        stale.push(row.key);
      } else {
        decoded = pcm16Base64ToFloat32(entries[row.key].base64);
        decoded.sampleRate = decoded.sampleRate || entries[row.key].sampleRate;
      }
    }
    if (!decoded) {
      if (keepBefore) { bank[section][bankKey] = before; kept.push(row.key); } else missing.push(row.key);
      continue;
    }
    const proc = processSamples(decoded.samples, decoded.sampleRate, DEFAULT_TRIM.phrase);
    const verifyPath = opts.verifyDir ? path.join(opts.verifyDir, row.key.replace(/:/g, '_') + '.wav') : null;
    // MP3, like the teaching bank: the packet builder passes MP3 through as it is, so nothing is converted in the browser.
    const enc = encodeClip(proc.samples, proc.sampleRate, 'mp3', verifyPath);
    bank[section][bankKey] = enc.uri;
    taken.push(row.key);
    stats.push({ key: row.key, text: row.text, ...proc, bytes: enc.bytes });
    console.log(`  [${cfg.tag}] ${row.key}: ${proc.beforeMs}ms -> ${proc.afterMs}ms | gain ${proc.gainDb}dB | rms ${proc.rmsDb} | peak ${proc.peakDb} | ${(enc.bytes / 1024).toFixed(1)} KB`);
  }
  summarize(stats);
  const strangers = Object.keys(entries).filter((k) => !known.has(k));
  const clipCount = Object.keys(bank.instructions).length + Object.keys(bank.isolation).length + Object.keys(bank.teach).length;
  console.log(`[ingest] ${cfg.name} directions: ${clipCount}/${preset.length} lines have a clip (${taken.length} from this export, ${kept.length} kept from before)`);
  if (missing.length) console.log('[ingest] No clip yet (the packet says these in English): ' + missing.join(', '));
  if (excluded.length) console.log('[ingest] Left out on request: ' + excluded.join(', '));
  if (stale.length) console.log('[ingest] LEFT OUT, recorded from different words than the line has now (record again): ' + stale.join(', '));
  if (strangers.length) console.log(`[ingest] Ignored, not ${/^[AEIOU]/.test(cfg.name) ? 'an' : 'a'} ${cfg.name} direction line: ` + strangers.slice(0, 12).join(', ') + (strangers.length > 12 ? ' and ' + (strangers.length - 12) + ' more' : ''));
  if (!clipCount) throw new Error(`No ${cfg.name} direction clip in this export. Was it made with ${cfg.presetName}?`);
  if (!opts.dryRun) {
    const payload = {
      _meta: {
        version: 1,
        engine: 'Gemini TTS',
        voice: opts.voice || (existing && existing._meta && existing._meta.voice) || 'not recorded (pass --voice=)',
        language: cfg.language,
        format: 'audio/mpeg',
        bitrateKbps: 64,
        loudnessDbfs: TARGET_RMS_DBFS,
        peakCeilingDbfs: PEAK_CEILING_DBFS,
        // Stays false until a speaker of the language has heard every clip. Set it by hand, with who and when.
        humanReviewed: false,
        generated: new Date().toISOString().slice(0, 10),
        sourcePreset: cfg.sourcePreset,
        lineCount: preset.length,
        clipCount,
        missing,
      },
      texts,
      instructions: bank.instructions,
      isolation: bank.isolation,
      teach: bank.teach,
      teachEnglish,
    };
    fs.writeFileSync(outPath, JSON.stringify(payload));
    console.log(`[ingest] Wrote ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB). humanReviewed is false: ${/^[AEIOU]/.test(cfg.name) ? 'an' : 'a'} ${cfg.name} speaker has to hear the clips first.`);
  }
}

function runCli() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.mode || !opts.input) {
    console.error('Usage: node dev-tools/ingest_gemini_audio_export.cjs --mode=gap|teach|syllables|directions [--lang=<code>] --input=<json> [--allow=...] [--exclude=...] [--override-wav=k=path] [--verify-dir=<dir>] [--dry-run]');
    process.exit(1);
  }
  const { entries, raw } = decodeExportPayload(fs.readFileSync(opts.input, 'utf8'));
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

  if (opts.mode === 'dynamic-extras') {
    const ladder = require(path.join(ROOT, 'word_sounds_take_home/help_ladder.js'));
    const FRAME_KEYS = {
      'teach:frame_learn_sound': "Let's learn this sound.",
      'teach:frame_show_me': 'Now show me on your own.',
    };
    const teachPath = path.join(ROOT, 'audio_bank_teach.json');
    const existingTeach = fs.existsSync(teachPath) ? JSON.parse(fs.readFileSync(teachPath, 'utf8')) : { clips: {} };
    const teachClips = (existingTeach && existingTeach.clips && typeof existingTeach.clips === 'object') ? { ...existingTeach.clips } : {};
    const nwPath = path.join(ROOT, 'audio_bank_nonwords.json');
    const existingNw = fs.existsSync(nwPath) ? JSON.parse(fs.readFileSync(nwPath, 'utf8')) : { clips: {} };
    const nwClips = (existingNw && existingNw.clips && typeof existingNw.clips === 'object') ? { ...existingNw.clips } : {};
    let framesAdded = 0;
    let nonwordsAdded = 0;

    for (const [fullKey, text] of Object.entries(FRAME_KEYS)) {
      if (opts.exclude.has(fullKey) || opts.exclude.has(text)) continue;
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
      teachClips[text] = enc.uri;
      framesAdded++;
      stats.push({ key: fullKey, text, ...proc, bytes: enc.bytes });
    }

    for (const [sound, row] of Object.entries(ladder.TRANSFER_NONWORDS || {})) {
      const fullKey = 'nw:' + sound;
      const word = String(row.word || '').trim().toLowerCase();
      if (!word || opts.exclude.has(fullKey) || opts.exclude.has(word)) continue;
      let decoded;
      if (opts.overrides[fullKey] || opts.overrides[word]) {
        decoded = readWavFloat32(opts.overrides[fullKey] || opts.overrides[word]);
      } else {
        const entry = entries[fullKey] || entries[word];
        if (!entry) continue;
        decoded = pcm16Base64ToFloat32(entry.base64);
        decoded.sampleRate = decoded.sampleRate || entry.sampleRate;
      }
      const proc = processSamples(decoded.samples, decoded.sampleRate, DEFAULT_TRIM.phrase);
      const verifyPath = opts.verifyDir ? path.join(opts.verifyDir, 'nw_' + sound + '_' + word + '.wav') : null;
      const enc = encodeClip(proc.samples, proc.sampleRate, 'mp3', verifyPath);
      nwClips[word] = enc.uri;
      nonwordsAdded++;
      stats.push({ key: fullKey, word, ...proc, bytes: enc.bytes });
    }

    summarize(stats);
    const expectedNonwords = Object.values(ladder.TRANSFER_NONWORDS || {}).map((r) => r.word);
    const missingNw = expectedNonwords.filter((w) => !nwClips[w]);
    console.log(`[ingest] Dynamic extras: ${framesAdded}/2 frames, ${expectedNonwords.length - missingNw.length}/${expectedNonwords.length} nonwords` + (missingNw.length ? ' (missing: ' + missingNw.join(', ') + ')' : ' (100%)'));
    if (!opts.dryRun) {
      if (framesAdded > 0) {
        const teachPayload = {
          _meta: {
            ...(existingTeach._meta || {}),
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
            clipCount: Object.keys(teachClips).length,
          },
          clips: teachClips,
        };
        fs.writeFileSync(teachPath, JSON.stringify(teachPayload));
        console.log(`[ingest] Updated ${teachPath} (${Object.keys(teachClips).length} clips, ${(fs.statSync(teachPath).size / 1024).toFixed(1)} KB)`);
      }
      if (nonwordsAdded > 0) {
        const sortedNw = {};
        Object.keys(nwClips).sort().forEach((k) => { sortedNw[k] = nwClips[k]; });
        const nwPayload = {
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
            sourceScript: 'word_sounds_take_home/help_ladder.js',
            clipCount: Object.keys(sortedNw).length,
            excluded: missingNw,
          },
          clips: sortedNw,
        };
        fs.writeFileSync(nwPath, JSON.stringify(nwPayload));
        console.log(`[ingest] Wrote ${nwPath} (${Object.keys(sortedNw).length} clips, ${(fs.statSync(nwPath).size / 1024).toFixed(1)} KB)`);
      }
    }
    return;
  }

  if (opts.mode === 'review-overrides') {
    const raw = JSON.parse(fs.readFileSync(opts.input, 'utf8'));
    const metaMap = (raw && raw.metadata && typeof raw.metadata === 'object') ? raw.metadata : {};
    const touchedFiles = new Set();
    const loadedBanks = {};
    const loadJsonBank = (rel) => {
      if (!loadedBanks[rel]) {
        const full = path.join(ROOT, rel);
        loadedBanks[rel] = fs.existsSync(full) ? JSON.parse(fs.readFileSync(full, 'utf8')) : { clips: {} };
      }
      return loadedBanks[rel];
    };
    const ladder = require(path.join(ROOT, 'word_sounds_take_home/help_ladder.js'));
    for (const [id, entry] of Object.entries(entries)) {
      const m = metaMap[id] || {};
      const colon = id.indexOf(':');
      const bank = String(m.bank || (colon > 0 ? id.slice(0, colon) : '')).trim().toLowerCase();
      const key = String(m.key || (colon > 0 ? id.slice(colon + 1) : id)).trim();
      if (!bank || !key) continue;
      const decoded = pcm16Base64ToFloat32(entry.base64);
      const trim = bank === 'syllables' ? DEFAULT_TRIM.syllable : DEFAULT_TRIM.phrase;
      const proc = processSamples(decoded.samples, decoded.sampleRate || entry.sampleRate, trim);
      const isMp3 = bank === 'teach' || bank === 'syllables' || bank === 'nonwords';
      const verifyPath = opts.verifyDir ? path.join(opts.verifyDir, bank + '_' + key.replace(/[^a-z0-9_-]+/gi, '_') + '.wav') : null;
      const enc = encodeClip(proc.samples, proc.sampleRate, isMp3 ? 'mp3' : 'webm', verifyPath);
      stats.push({ key: id, ...proc, bytes: enc.bytes });
      if (opts.dryRun) continue;
      if (bank === 'nonwords') {
        const b = loadJsonBank('audio_bank_nonwords.json');
        b.clips = b.clips || {};
        b.clips[key.toLowerCase()] = enc.uri;
        touchedFiles.add('audio_bank_nonwords.json');
      } else if (bank === 'teach') {
        const b = loadJsonBank('audio_bank_teach.json');
        b.clips = b.clips || {};
        b.clips[key] = enc.uri;
        touchedFiles.add('audio_bank_teach.json');
      } else if (bank === 'syllables') {
        const b = loadJsonBank('audio_bank_syllables.json');
        b.clips = b.clips || {};
        b.clips[key] = enc.uri;
        touchedFiles.add('audio_bank_syllables.json');
      } else if (['phonemes', 'letters', 'isolation', 'instructions'].includes(bank)) {
        const splitRel = 'audio_bank/' + bank + '.json';
        const sb = loadJsonBank(splitRel);
        sb[key] = enc.uri;
        touchedFiles.add(splitRel);
        if (fs.existsSync(path.join(ROOT, 'audio_bank.json'))) {
          const mono = loadJsonBank('audio_bank.json');
          if (mono[bank] && typeof mono[bank] === 'object') {
            mono[bank][key] = enc.uri;
            touchedFiles.add('audio_bank.json');
          }
        }
      }
    }
    summarize(stats);
    if (!opts.dryRun) {
      const today = new Date().toISOString().slice(0, 10);
      for (const rel of touchedFiles) {
        const data = loadedBanks[rel];
        if (rel === 'audio_bank_nonwords.json') {
          const sorted = {};
          Object.keys(data.clips || {}).sort().forEach((k) => { sorted[k] = data.clips[k]; });
          const expected = Object.values(ladder.TRANSFER_NONWORDS || {}).map((r) => r.word);
          data.clips = sorted;
          data._meta = { ...(data._meta || {}), version: 1, engine: 'Gemini TTS', voice: 'Aoede', language: 'en-US', format: 'audio/mpeg', bitrateKbps: 64, loudnessDbfs: TARGET_RMS_DBFS, peakCeilingDbfs: PEAK_CEILING_DBFS, humanReviewed: true, generated: today, clipCount: Object.keys(sorted).length, excluded: expected.filter((w) => !sorted[w]) };
        } else if (rel === 'audio_bank_teach.json' || rel === 'audio_bank_syllables.json') {
          data._meta = { ...(data._meta || {}), generated: today, humanReviewed: true, clipCount: Object.keys(data.clips || {}).length };
        }
        fs.writeFileSync(path.join(ROOT, rel), JSON.stringify(data));
        console.log(`[ingest] Updated ${rel}`);
      }
      if (touchedFiles.size) {
        console.log('[ingest] Mirror command: node dev-tools/mirror_deliverables.cjs ' + [...touchedFiles].join(' '));
      }
    }
    return;
  }

  // --mode=directions --lang=es, or --mode=directions-<lang> (directions-pt-br, as before).
  if (opts.mode === 'directions' || /^directions-/.test(opts.mode)) {
    const lang = opts.mode === 'directions' ? opts.lang : opts.mode.slice('directions-'.length);
    if (!lang) throw new Error('--mode=directions needs --lang=<' + Object.keys(DIRECTION_LANGUAGES).join('|') + '>');
    ingestDirections(opts, entries, raw, directionLanguage(lang));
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
  loadPtBrDirectionsPreset,
  PT_BR_SECTIONS,
  PT_BR_BANK_FILE,
  ptBrBankKey,
  DIRECTION_LANGUAGES,
  directionLanguage,
  directionSections,
  directionBankKey,
  loadDirectionsPreset,
  loadCanvasDirectionsPreset,
};
