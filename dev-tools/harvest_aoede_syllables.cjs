#!/usr/bin/env node
'use strict';
/**
 * Zero-API Aoede Syllable Harvester for AlloFlow Word Sounds.
 *
 * Reuses verified single-syllable Gemini Aoede recordings already shipped in:
 *   1. audio_bank.json/letters (14 unambiguous CV/VC letter homophones: b, g, j, k, p, z, l, m, n, s, f, x, u, y)
 *   2. audio_bank_teach.json (ear-audited single-syllable exemplar words)
 *   3. audio_bank.json/words (single-syllable words with >= 1 multisyllabic usage)
 *
 * Existing clips in audio_bank_syllables.json are NEVER overwritten.
 * Every harvested clip is decoded, trimmed (20 ms lead / 40 ms tail, 4 ms / 12 ms fades),
 * loudness-normalized to -18.88 dBFS voiced RMS (-1.5 dBFS peak ceiling), and encoded to
 * 64 kbps 24 kHz mono MP3 so runtime syllable blending sounds seamless and uniform.
 *
 * Usage:
 *   node dev-tools/harvest_aoede_syllables.cjs [--dry-run]
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const {
  TARGET_RMS_DBFS,
  PEAK_CEILING_DBFS,
  DEFAULT_TRIM,
  pcm16Base64ToFloat32,
  readWavFloat32,
  processSamples,
  encodeClip,
} = require('./ingest_gemini_audio_export.cjs');

const ROOT = path.resolve(__dirname, '..');

const LETTER_TO_SYL = {
  b: 'b_ee',
  g: 'j_ee',
  h: 'ay_ch',
  j: 'j_ay',
  k: 'k_ay',
  p: 'p_ee',
  q: 'k_y_oo',
  z: 'z_ee',
  l: 'e_l',
  m: 'e_m',
  n: 'e_n',
  s: 'e_s',
  f: 'e_f',
  x: 'e_k_s',
  u: 'y_oo',
  y: 'w_ie',
};

const INSTRUCTION_TO_SYL = {
  for: 'f_or',
  fb_nice: 'n_ie_s',
};

// Exclude words whose pronunciation has subtle dialectal/orthographic coloring
// that shouldn't stand in for a pure syllable key (e.g., light /l/ in "calm" for k_aw_m).
const EXCLUDED_SOURCE_WORDS = new Set(['calm']);

function decodeAudioEntryToFloat32(entry) {
  if (entry && typeof entry === 'object' && typeof entry.base64 === 'string') {
    const res = pcm16Base64ToFloat32(entry.base64);
    return { samples: res.samples, sampleRate: res.sampleRate || Number(entry.sampleRate) || 24000 };
  }
  if (typeof entry === 'string' && entry.startsWith('data:')) {
    const comma = entry.indexOf(',');
    const header = entry.slice(5, comma);
    const b64 = entry.slice(comma + 1);
    const ext = header.includes('webm') ? 'webm' : header.includes('mpeg') ? 'mp3' : header.includes('wav') ? 'wav' : 'bin';
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-harvest-'));
    const inFile = path.join(tmpDir, 'in.' + ext);
    const outWav = path.join(tmpDir, 'out.wav');
    try {
      fs.writeFileSync(inFile, Buffer.from(b64, 'base64'));
      execFileSync(
        'ffmpeg',
        ['-y', '-loglevel', 'error', '-i', inFile, '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', outWav],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );
      return readWavFloat32(outWav);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
  throw new Error('Unsupported audio bank entry format');
}

function main() {
  const dryRun = process.argv.includes('--dry-run');

  const coreSrc = fs.readFileSync(path.join(ROOT, 'word_sounds_core.js'), 'utf8');
  const WS_CORE = new Function(coreSrc + '\nreturn createWordSoundsCore();')();
  const phonDict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));
  const sylTable = require(path.join(ROOT, 'syllable_table_en.js'));

  const vowels = WS_CORE.PURE_VOWEL_PHONEME_KEYS;
  const sylPath = path.join(ROOT, 'audio_bank_syllables.json');
  const existingBank = fs.existsSync(sylPath)
    ? JSON.parse(fs.readFileSync(sylPath, 'utf8'))
    : { _meta: {}, clips: {} };
  const clips = { ...(existingBank.clips || {}) };
  const initialCount = Object.keys(clips).length;

  const ab = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio_bank.json'), 'utf8'));
  const teachBank = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio_bank_teach.json'), 'utf8')).clips || {};

  // Compute syllable usage frequency across all multisyllabic words in the phoneme dictionary.
  const rawDict = fs.readFileSync(path.join(ROOT, 'word_sounds_phonemes_en.js'), 'utf8');
  const allWords = rawDict.match(/var text = "([^"]+)"/)[1].split(' ').map((e) => e.split(':')[0]);
  const usedFreq = new Map();
  const multiSplits = [];
  for (const w of allWords) {
    const forms = phonDict.lookup(w);
    if (!forms || !forms[0]) continue;
    const ortho = sylTable.lookup(w)?.parts || null;
    const split = WS_CORE.syllabifyPhonemesForBlending(w, forms[0], ortho);
    if (!split || split.sylKeys.length < 2) continue;
    multiSplits.push({ word: w, sylKeys: split.sylKeys });
    split.sylKeys.forEach((k) => usedFreq.set(k, (usedFreq.get(k) || 0) + 1));
  }

  function wordToSingleSylKey(w) {
    if (EXCLUDED_SOURCE_WORDS.has(w)) return null;
    const forms = phonDict.lookup(w);
    if (!forms || !forms[0]) return null;
    const ph = forms[0].map((p) => (p === 'ir' || p === 'ur' ? 'er' : p));
    const vCount = ph.filter((p) => vowels.has(p)).length;
    if (vCount !== 1) return null;
    const k = ph.join('_');
    return /^[a-z0-9_]+$/.test(k) ? k : null;
  }

  const candidates = new Map(); // sylKey -> { source, key, entry }

  // 1. Letters
  for (const [ltr, sylKey] of Object.entries(LETTER_TO_SYL)) {
    if (!clips[sylKey] && !vowels.has(sylKey) && ab.letters && ab.letters[ltr]) {
      candidates.set(sylKey, { source: 'letters', key: ltr, entry: ab.letters[ltr] });
    }
  }
  // 1b. Verified neutral single-syllable instruction clips
  for (const [instKey, sylKey] of Object.entries(INSTRUCTION_TO_SYL)) {
    if (!clips[sylKey] && !vowels.has(sylKey) && ab.instructions && ab.instructions[instKey]) {
      candidates.set(sylKey, { source: 'instructions', key: instKey, entry: ab.instructions[instKey] });
    }
  }
  // 2. Ear-audited 1-syllable teach exemplar words
  for (const text of Object.keys(teachBank)) {
    if (!/^[a-z]+$/.test(text)) continue;
    const sylKey = wordToSingleSylKey(text);
    if (sylKey && !clips[sylKey] && !vowels.has(sylKey) && !candidates.has(sylKey)) {
      candidates.set(sylKey, { source: 'teach', key: text, entry: teachBank[text] });
    }
  }
  // 3. audio_bank.json/words 1-syllable words
  for (const w of Object.keys(ab.words || {})) {
    if (!/^[a-z]{2,}$/.test(w)) continue;
    const sylKey = wordToSingleSylKey(w);
    if (sylKey && !clips[sylKey] && !vowels.has(sylKey) && !candidates.has(sylKey)) {
      candidates.set(sylKey, { source: 'ab_words', key: w, entry: ab.words[w] });
    }
  }

  // Keep only candidates actually used in >= 1 multisyllabic word.
  const toHarvest = [...candidates.entries()]
    .filter(([sylKey]) => (usedFreq.get(sylKey) || 0) >= 1)
    .sort((a, b) => a[0].localeCompare(b[0]));

  const beforeHave = new Set(Object.keys(clips));
  const beforeWords = multiSplits.filter((s) => s.sylKeys.every((k) => beforeHave.has(k) || vowels.has(k))).length;

  const countsBySource = { letters: 0, instructions: 0, teach: 0, ab_words: 0 };
  let totalEncodedBytes = 0;
  const rmsList = [];
  let maxPeak = -Infinity;

  for (const [sylKey, item] of toHarvest) {
    const decoded = decodeAudioEntryToFloat32(item.entry);
    const proc = processSamples(decoded.samples, decoded.sampleRate, DEFAULT_TRIM.syllable);
    const enc = encodeClip(proc.samples, proc.sampleRate, 'mp3', null);
    clips[sylKey] = enc.uri;
    countsBySource[item.source]++;
    totalEncodedBytes += enc.bytes;
    rmsList.push(proc.rmsDb);
    if (proc.peakDb > maxPeak) maxPeak = proc.peakDb;
  }

  const afterHave = new Set(Object.keys(clips));
  const afterWords = multiSplits.filter((s) => s.sylKeys.every((k) => afterHave.has(k) || vowels.has(k))).length;

  rmsList.sort((a, b) => a - b);
  console.log(
    `[harvest] Added ${toHarvest.length} clips (letters: ${countsBySource.letters}, instructions: ${countsBySource.instructions}, teach: ${countsBySource.teach}, ab_words: ${countsBySource.ab_words}) | `
    + `total clips: ${initialCount} -> ${Object.keys(clips).length}`
  );
  if (rmsList.length) {
    console.log(
      `[harvest] Harvested RMS ${rmsList[0]}..${rmsList[rmsList.length - 1]} dBFS (med ${rmsList[Math.floor(rmsList.length / 2)]} dBFS) | `
      + `max peak ${maxPeak} dBFS | encoded ${(totalEncodedBytes / 1024).toFixed(1)} KB`
    );
  }
  console.log(`[harvest] Unlocked multisyllabic words: ${beforeWords} -> ${afterWords} (+${afterWords - beforeWords})`);

  if (dryRun) {
    console.log('[harvest] --dry-run specified; audio_bank_syllables.json not written.');
    return;
  }

  const sortedClips = {};
  Object.keys(clips).sort().forEach((k) => { sortedClips[k] = clips[k]; });
  const payload = {
    _meta: {
      ...(existingBank._meta || {}),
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
      sources: 'Gemini Aoede dedicated syllable recordings + zero-API harvest from verified Aoede letters, teach exemplars, and single-syllable words',
    },
    clips: sortedClips,
  };
  fs.writeFileSync(sylPath, JSON.stringify(payload));
  console.log(`[harvest] Wrote ${sylPath} (${Object.keys(sortedClips).length} clips, ${(fs.statSync(sylPath).size / 1024).toFixed(1)} KB)`);
}

if (require.main === module) {
  main();
}
