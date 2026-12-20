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

const VOCAB_DI_CLIPS = {
  habitat: { def: 'vocab_def_1_the_natural_home_w', ex: 'vocab_ex_1_a_pond_is_a_habita' },
  adapt: { def: 'vocab_def_2_to_change_in_a_way', ex: 'vocab_ex_2_desert_plants_adap' },
  shelter: { def: 'vocab_def_3_a_safe_place_that', ex: 'vocab_ex_3_the_rabbit_ran_int' },
  observe: { def: 'vocab_def_4_to_watch_and_notic', ex: 'vocab_ex_4_we_observe_how_the' },
  survive: { def: 'vocab_def_5_to_stay_alive_eve', ex: 'vocab_ex_5_thick_fur_helps_ar' },
  predict: { def: 'vocab_def_6_to_use_clues_to_sa', ex: 'vocab_ex_6_look_at_the_dark_c' },
  compare: { def: 'vocab_def_7_to_look_at_two_thi', ex: 'vocab_ex_7_compare_the_two_ma' },
  evidence: { def: 'vocab_def_8_facts_or_lines_fro', ex: 'vocab_ex_8_point_to_evidence' },
  cautious: { def: 'vocab_def_9_careful_so_you_avo', ex: 'vocab_ex_9_the_cautious_hiker' },
  resolve: { def: 'vocab_def_10_to_solve_a_problem', ex: 'vocab_ex_10_the_friends_talked' },
  analyze: { def: 'vocab_def_11_to_study_the_parts', ex: 'vocab_ex_11_analyze_the_graph' },
  summarize: { def: 'vocab_def_12_to_tell_the_most_i', ex: 'vocab_ex_12_summarize_the_chap' },
  justify: { def: 'vocab_def_13_to_give_clear_reas', ex: 'vocab_ex_13_justify_your_math' },
  contrast: { def: 'vocab_def_14_to_show_clear_diff', ex: 'vocab_ex_14_contrast_how_the_t' },
  evaluate: { def: 'vocab_def_15_to_judge_how_stron', ex: 'vocab_ex_15_evaluate_whether_t' },
};

const PHONICS_SENTENCE_CLIPS = {
  ship: 'spell_sent_1_the_big_ship_saile',
  chat: 'spell_sent_2_we_had_a_quick_cha',
  thin: 'spell_sent_3_he_cut_a_thin_slic',
  when: 'spell_sent_4_tell_me_when_the_b',
  frog: 'spell_sent_5_a_green_frog_sat_o',
  shop: 'spell_sent_6_they_stopped_at_th',
  shine: 'spell_sent_7_the_bright_stars_s',
  globe: 'spell_sent_8_find_the_ocean_on',
  slide: 'spell_sent_9_the_kids_waited_in',
  flute: 'spell_sent_10_maya_practiced_a_s',
  stepped: 'spell_sent_11_the_brave_puppy_st',
  crane: 'spell_sent_12_a_tall_crane_lifte',
  train: 'spell_sent_13_the_morning_train',
  float: 'spell_sent_14_dry_leaves_float_d',
  shark: 'spell_sent_15_a_hammerhead_shark',
  storm: 'spell_sent_16_dark_clouds_warned',
  cloud: 'spell_sent_17_one_puffy_cloud_dr',
  soil: 'spell_sent_18_fresh_green_sprout',
  unlocked: 'spell_sent_19_she_unlocked_the_s',
  hopping: 'spell_sent_20_the_rabbit_kept_ho',
  careful: 'spell_sent_21_be_careful_when_me',
  replaying: 'spell_sent_22_the_coach_kept_rep',
  happiest: 'spell_sent_23_that_was_the_happi',
  helpless: 'spell_sent_24_the_tiny_chick_loo',
};

const MORPH_EXPLAIN_CLIPS = {
  unhappy: 'morph_ex_1_un_happy',
  careful: 'morph_ex_3_care_ful',
  hopeless: 'morph_ex_4_hope_less',
  preview: 'morph_ex_5_pre_view',
  disagree: 'morph_ex_6_dis_agree',
  invisible: 'morph_ex_11_in_vis_ible',
  renewable: 'morph_ex_12_re_new_able',
  microscope: 'morph_ex_14_micro_scope',
};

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
  'unhappy', 'careful', 'hopeless', 'preview', 'disagree', 'invisible', 'renewable', 'microscope',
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

  const vocabDefs = {};
  const vocabExamples = {};
  const missingVocab = [];

  Object.keys(VOCAB_DI_CLIPS).forEach((word) => {
    const pair = VOCAB_DI_CLIPS[word];
    if (isAudioUri(diDirs[pair.def])) vocabDefs[word] = diDirs[pair.def].trim();
    else missingVocab.push(pair.def);
    if (isAudioUri(diDirs[pair.ex])) vocabExamples[word] = diDirs[pair.ex].trim();
    else missingVocab.push(pair.ex);
  });

  const wordSentences = {};
  const missingSentences = [];

  Object.keys(PHONICS_SENTENCE_CLIPS).forEach((word) => {
    const clipKey = PHONICS_SENTENCE_CLIPS[word];
    if (isAudioUri(diDirs[clipKey])) wordSentences[word] = diDirs[clipKey].trim();
    else missingSentences.push(clipKey);
  });

  const morphExplains = {};
  const missingMorph = [];

  Object.keys(MORPH_EXPLAIN_CLIPS).forEach((word) => {
    const clipKey = MORPH_EXPLAIN_CLIPS[word];
    if (isAudioUri(diDirs[clipKey])) morphExplains[word] = diDirs[clipKey].trim();
    else missingMorph.push(clipKey);
  });

  if (missingWords.length) {
    throw new Error('Missing Kokoro word recordings: ' + missingWords.join(', '));
  }
  if (missingCues.length) {
    throw new Error('Missing pre-recorded cue clips: ' + missingCues.join(', '));
  }
  if (missingVocab.length) {
    throw new Error('Missing pre-recorded vocab clips: ' + missingVocab.join(', '));
  }
  if (missingSentences.length) {
    throw new Error('Missing pre-recorded sentence clips: ' + missingSentences.join(', '));
  }
  if (missingMorph.length) {
    throw new Error('Missing pre-recorded morphology clips: ' + missingMorph.join(', '));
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
      vocabDefs,
      vocabExamples,
      wordSentences,
      morphExplains,
    },
    stats: {
      words: Object.keys(words).length,
      fromBank,
      fromShards,
      phonemes: Object.keys(phonemes).length,
      cues: Object.keys(cues).length,
      vocabDefs: Object.keys(vocabDefs).length,
      vocabExamples: Object.keys(vocabExamples).length,
      wordSentences: Object.keys(wordSentences).length,
      morphExplains: Object.keys(morphExplains).length,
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
    console.log('OK ' + path.basename(OUT_FILE) + ': ' + stats.words + ' words (' + stats.fromBank + ' bank, ' + stats.fromShards + ' shards), ' + stats.phonemes + ' phonemes, ' + stats.cues + ' cues, ' + stats.vocabDefs + ' vocabDefs, ' + stats.vocabExamples + ' vocabExamples, ' + stats.wordSentences + ' wordSentences, ' + stats.morphExplains + ' morphExplains, ' + Buffer.byteLength(output, 'utf8') + ' bytes');
    return;
  }
  fs.writeFileSync(OUT_FILE, output, 'utf8');
  console.log('Wrote ' + path.basename(OUT_FILE) + ': ' + stats.words + ' words (' + stats.fromBank + ' bank, ' + stats.fromShards + ' shards), ' + stats.phonemes + ' phonemes, ' + stats.cues + ' cues, ' + stats.vocabDefs + ' vocabDefs, ' + stats.vocabExamples + ' vocabExamples, ' + stats.wordSentences + ' wordSentences, ' + stats.morphExplains + ' morphExplains, ' + Buffer.byteLength(output, 'utf8') + ' bytes');
}

main();
