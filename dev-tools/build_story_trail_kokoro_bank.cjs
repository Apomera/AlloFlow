#!/usr/bin/env node
/**
 * Build packets_story_trail_kokoro_bank.js from the repo's pre-recorded
 * Kokoro-82M (af_heart) word/phoneme/instruction banks and Gemini (Aoede)
 * DI direction clips so Wordwright's Cottage never falls back to browser TTS.
 *
 * Usage:
 *   node dev-tools/build_story_trail_kokoro_bank.cjs
 *   node dev-tools/build_story_trail_kokoro_bank.cjs --check
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ENGINE_FILE = path.join(ROOT, 'packets_story_trail.js');
const KOKORO_BANK_FILE = path.join(ROOT, 'word_audio_kokoro_bank.json');
const SHARD_INDEX_FILE = path.join(ROOT, 'word_audio_shards', 'index.json');
const SHARD_DIR = path.join(ROOT, 'word_audio_shards');
const PHONEMES_FILE = path.join(ROOT, 'audio_bank', 'phonemes.json');
const INSTRUCTIONS_FILE = path.join(ROOT, 'audio_bank', 'instructions.json');
const DI_BANK_FILE = path.join(ROOT, 'audio_bank_di_teach.json');
const OUT_FILE = path.join(ROOT, 'packets_story_trail_kokoro_bank.js');

const INSTRUCTION_KEYS = [
  'fb_amazing',
  'fb_excellent',
  'fb_great_job',
  'fb_nice',
  'fb_perfect',
  'fb_super',
  'fb_terrific',
  'fb_way_to_go',
  'fb_wow',
  'fb_you_got_it',
  'fb_keep_going',
  'fb_almost',
  'fb_try_again',
  'fb_try_again_listen',
  'fb_listen_again',
  'which_word_did_you_hear',
  'blending',
  'inst_blending',
  'inst_which_word_did_you_hear',
  'inst_find_start_sound',
  'inst_find_end_sound',
];

const DI_DIRECTION_KEYS = [
  'di_model_intro',
  'di_chain_swap',
  'di_chain_blend',
  'di_spelling_listen',
  'di_vocab_context',
  'di_math_model',
];

const AUDIO_URI_RE = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i;

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
}

function isAudioUri(val) {
  return typeof val === 'string' && AUDIO_URI_RE.test(val.trim());
}

const EXTRA_VOICE_WORDS = [
  'rain', 'main', 'pain', 'paid', 'maid', 'wait', 'tail', 'sail', 'rail', 'nail', 'mail',
  'play', 'stay', 'clay', 'tray', 'gray', 'day', 'way', 'say', 'may', 'bay', 'pay',
  'tree', 'seed', 'feet', 'keep', 'deep', 'read', 'leaf', 'team', 'beam', 'heat', 'meat', 'seat',
  'boat', 'coat', 'goat', 'road', 'soap', 'foam', 'float', 'toast', 'snow', 'glow', 'grow', 'slow', 'show', 'blow',
  'moon', 'food', 'book', 'cook', 'look', 'good', 'wood', 'cool', 'pool', 'room',
  'star', 'farm', 'park', 'barn', 'dark', 'mark', 'card', 'yard',
  'bird', 'girl', 'dirt', 'fern', 'herb', 'horn', 'corn', 'fork', 'port', 'storm', 'turn', 'burn', 'hurt', 'surf', 'curl',
  'coin', 'soil', 'boil', 'join', 'toy', 'boy', 'joy',
  'cloud', 'loud', 'found', 'round', 'sound', 'house', 'mouse', 'owl', 'cow', 'town', 'down', 'brown',
  'train', 'chain', 'plain', 'brain', 'crane', 'slide', 'globe', 'flute', 'grape', 'plane', 'plate', 'smile', 'stone',
  'shade', 'shape', 'shine', 'whale', 'wheel', 'chase', 'cheek', 'bench', 'lunch', 'bunch', 'peach', 'beach', 'teach', 'reach',
  'clock', 'truck', 'brick', 'stick', 'black', 'track', 'flock', 'plant', 'stamp', 'lamp', 'camp', 'jump', 'bump',
  'desk', 'mask', 'nest', 'best', 'rest', 'test', 'list', 'gift', 'lift', 'raft', 'soft', 'milk', 'silk', 'bell', 'well', 'hill', 'mill',
  'duck', 'luck', 'pack', 'back',
  'adapt', 'shelter', 'observe', 'survive', 'predict', 'compare', 'evidence', 'cautious', 'resolve',
  'analyze', 'summarize', 'justify', 'contrast', 'evaluate',
  'apple', 'water', 'earth', 'light', 'night', 'bright', 'green', 'blue', 'white',
  'forest', 'meadow', 'harbor', 'cottage', 'window', 'bridge', 'pillow', 'kettle', 'teapot',
  'mirror', 'candle', 'blanket', 'feather', 'pebble', 'acorn', 'honey', 'butter', 'berry', 'cherry',
  'copper', 'golden', 'autumn', 'summer', 'winter', 'spring', 'morning', 'evening',
  'shadow', 'spark', 'flame', 'breeze', 'brook', 'stream', 'creek', 'pond', 'shore', 'ocean', 'pearl', 'coral',
];

function extractStoryTrailWords() {
  const api = require(ENGINE_FILE);
  const words = new Set();
  const add = (w) => {
    const clean = String(w || '').trim().toLowerCase();
    if (/^[a-z'-]+$/.test(clean)) words.add(clean);
  };
  const src = fs.readFileSync(ENGINE_FILE, 'utf8');
  const bankMatch = /var\s+REAL_WORD_BANK\s*=\s*\[([\s\S]*?)\];/.exec(src);
  if (!bankMatch) throw new Error('Could not locate REAL_WORD_BANK in packets_story_trail.js');
  const quoted = bankMatch[1].match(/'([^']+)'/g) || [];
  quoted.forEach((token) => add(token.slice(1, -1)));
  (api.DEFAULT_PHONICS_WORDS || []).forEach(add);
  (api.DEFAULT_VOCAB_ENTRIES || []).forEach((entry) => add(entry && entry.word));
  EXTRA_VOICE_WORDS.forEach(add);
  return Array.from(words).sort();
}

function buildPayload() {
  const targetWords = extractStoryTrailWords();
  const kokoroBank = readJson(KOKORO_BANK_FILE);
  const kokoroWords = kokoroBank && kokoroBank.words && typeof kokoroBank.words === 'object' ? kokoroBank.words : {};
  const shardIndex = readJson(SHARD_INDEX_FILE);
  const shardWordMap = shardIndex && shardIndex.words && typeof shardIndex.words === 'object' ? shardIndex.words : {};
  const shardCache = Object.create(null);

  const loadShard = (shardId) => {
    if (!shardId) return null;
    if (shardCache[shardId]) return shardCache[shardId];
    const filePath = path.join(SHARD_DIR, shardId + '.json');
    if (!fs.existsSync(filePath)) return null;
    const raw = readJson(filePath);
    shardCache[shardId] = (raw && raw.words && typeof raw.words === 'object') ? raw.words : raw;
    return shardCache[shardId];
  };

  const words = {};
  const missingWords = [];
  let fromBank = 0;
  let fromShards = 0;

  targetWords.forEach((w) => {
    if (isAudioUri(kokoroWords[w])) {
      words[w] = kokoroWords[w].trim();
      fromBank += 1;
      return;
    }
    const shardId = shardWordMap[w];
    const shardData = loadShard(shardId);
    if (shardData && isAudioUri(shardData[w])) {
      words[w] = shardData[w].trim();
      fromShards += 1;
      return;
    }
    missingWords.push(w);
  });

  const rawPhonemes = readJson(PHONEMES_FILE);
  const phonemes = {};
  Object.keys(rawPhonemes).sort().forEach((k) => {
    const key = String(k).trim().toLowerCase();
    if (isAudioUri(rawPhonemes[k])) phonemes[key] = rawPhonemes[k].trim();
  });

  const rawInstructions = readJson(INSTRUCTIONS_FILE);
  const rawDi = readJson(DI_BANK_FILE);
  const diDirs = rawDi && rawDi.directions && typeof rawDi.directions === 'object' ? rawDi.directions : {};
  const cues = {};
  const cueVoices = {};
  const missingCues = [];

  INSTRUCTION_KEYS.forEach((k) => {
    if (isAudioUri(rawInstructions[k])) {
      cues[k] = rawInstructions[k].trim();
      cueVoices[k] = 'Kokoro-82M af_heart';
    } else {
      missingCues.push(k);
    }
  });

  DI_DIRECTION_KEYS.forEach((k) => {
    if (isAudioUri(diDirs[k])) {
      cues[k] = diDirs[k].trim();
      cueVoices[k] = 'Gemini Aoede';
    } else {
      missingCues.push(k);
    }
  });

  if (missingWords.length) {
    throw new Error('Missing Kokoro word recordings: ' + missingWords.join(', '));
  }
  if (missingCues.length) {
    throw new Error('Missing pre-recorded cue clips: ' + missingCues.join(', '));
  }

  return {
    payload: {
      version: 1,
      engine: 'Kokoro-82M',
      voice: 'af_heart',
      directionVoice: 'Aoede',
      cueVoices,
      words,
      phonemes,
      cues,
    },
    stats: {
      words: Object.keys(words).length,
      fromBank,
      fromShards,
      phonemes: Object.keys(phonemes).length,
      cues: Object.keys(cues).length,
    },
  };
}

function renderBundle(payload) {
  const json = JSON.stringify(payload);
  return [
    '// Generated by dev-tools/build_story_trail_kokoro_bank.cjs (do not edit by hand).',
    '// Pre-recorded Kokoro-82M (af_heart) words, phonemes, praise/retry cues + Gemini (Aoede) directions.',
    '(function (root) {',
    "  'use strict';",
    '  var bank = ' + json + ';',
    '  if (root) root.AlloPacketStoryTrailVoices = bank;',
    "  if (typeof module === 'object' && module.exports) module.exports = bank;",
    "})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));",
    '',
  ].join('\n');
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const { payload, stats } = buildPayload();
  const output = renderBundle(payload);
  if (checkOnly) {
    if (!fs.existsSync(OUT_FILE)) {
      console.error('Missing ' + path.basename(OUT_FILE));
      process.exit(1);
    }
    const existing = fs.readFileSync(OUT_FILE, 'utf8');
    if (existing !== output) {
      console.error(path.basename(OUT_FILE) + ' is out of date. Run node dev-tools/build_story_trail_kokoro_bank.cjs');
      process.exit(1);
    }
    console.log('OK ' + path.basename(OUT_FILE) + ': ' + stats.words + ' words (' + stats.fromBank + ' bank, ' + stats.fromShards + ' shards), ' + stats.phonemes + ' phonemes, ' + stats.cues + ' cues, ' + Buffer.byteLength(output, 'utf8') + ' bytes');
    return;
  }
  fs.writeFileSync(OUT_FILE, output, 'utf8');
  console.log('Wrote ' + path.basename(OUT_FILE) + ': ' + stats.words + ' words (' + stats.fromBank + ' bank, ' + stats.fromShards + ' shards), ' + stats.phonemes + ' phonemes, ' + stats.cues + ' cues, ' + Buffer.byteLength(output, 'utf8') + ' bytes');
}

main();
