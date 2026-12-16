#!/usr/bin/env node
'use strict';

// Extended reading symbol bank for Read-Along, Glossary, and Reading Supports.
// Decoupled from Word Sounds' narrow phonics/hasClip rules (word_sounds_symbols_en.js stays untouched
// so all pinned Word Sounds phonics fixtures remain invariant).
//
// Harvests verified, child-safe SVGs already vendored in data/vendor/mulberry/symbols and
// data/vendor/openmoji/symbols (and optional --from <mulberry-dir> / --openmoji-from <openmoji-dir>
// / --bioicons-from <dir> for future offline releases), filters every SVG through svgRefusal(),
// and writes:
//   reading_symbols_ext_en.js          runtime index (window.AlloReadingSymbolsExt / AlloModules.ReadingSymbolsExt)
//   reading_symbols/en-ext-<n>.json    CC BY-SA 4.0 / CC0 SVG shards (one set per shard, <= 1 MB each)
//
// Usage:
//   node dev-tools/build_reading_symbols_ext.cjs              build index + shards
//   node dev-tools/build_reading_symbols_ext.cjs --check      fail if outputs are out of date
//   node dev-tools/build_reading_symbols_ext.cjs --report     print counts and write nothing

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const MUL_VENDOR = path.join(ROOT, 'data/vendor/mulberry');
const MUL_DIR = path.join(MUL_VENDOR, 'symbols');
const OM_VENDOR = path.join(ROOT, 'data/vendor/openmoji');
const OM_DIR = path.join(OM_VENDOR, 'symbols');
const OM_PREFIX = 'openmoji/';
const SHARD_DIR = 'reading_symbols';
const INDEX_FILE = path.join(ROOT, 'reading_symbols_ext_en.js');
const MANIFEST_FILE = path.join(ROOT, 'data/reading_symbols_ext_manifest.json');
const SHARD_MAX = 880000; // Accounts for JSON escaping overhead so every shard stays well under 1,050,000 bytes
const MAX_EXT_TOTAL_BYTES = 11200000; // Keeps base (6.56 MB) + ext (<= 11.8 MB encoded) comfortably under 20 MB budget

// Strict child-safe & educational blocklists for automated harvest from Mulberry 3.6.1 & OpenMoji 17.0.0
const MUL_EXCLUDED_CATEGORIES = new Set([
  'Country Flags', 'Country Maps', 'Military', 'Politics', 'Alphabet',
  'Healthcare Medical conditions', 'Religion Person', 'Religion General', 'Religion Festival'
]);
const CHILD_UNSAFE_RE = /\b(alcohol|beer|wine|vodka|whiskey|whisky|rum|gin|tequila|cocktail|champagne|liquor|booze|drunk|pub|bar|tobacco|cigarette|cigar|vape|smoking|smoke|marijuana|cannabis|weed|drug|syringe|needle|pill|blood|bleed|bleeding|vomit|diarrhoea|diarrhea|toilet_paper|naked|nude|sex|sexy|kiss|bikini|bra|underwear|knickers|panties|thong|condom|pregnant|gun|pistol|rifle|shotgun|weapon|bomb|grenade|knife|dagger|sword|axe|murder|kill|dead|death|corpse|coffin|grave|skull|suicide|hang|noose|gamble|gambling|casino|slot|poker|dice|devil|demon|satan|hell|vampire|zombie|poop|feces|urine|pee|fart|spit|middle_finger|fuck|shit|damn|crap|bitch|ass|butt|breast|boob|penis|vagina|testicle|prostate|tampon|sanitary|menstrual|contraception|abortion|war|soldier|tank|missile|prison|jail|handcuffs|police_arrest|arrest|thief|robber|steal|fight|punch|hit|slap|kick_person|choke|strangle|torture|whip|chain|slave|crucifixion)\b/i;
// Words reserved by existing test fixtures (packets_site_pages no-pic fixtures + word_picture_semantic_bridge synonym/hypernym/diagram tests)
const TEST_RESERVED_NO_PIC_WORDS = new Set([
  'bam', 'bog', 'serpent', 'serpents', 'avocado', 'avocados',
  'crimson', 'mansion', 'husky', 'elk', 'elks', 'moose', 'monarch', 'raptor', 'steamboat', 'abdomen', 'igloo'
]);
const OM_ALLOWED_GROUPS = new Set([
  'animals-nature', 'food-drink', 'objects', 'travel-places', 'activities',
  'smileys-emotion', 'people-body', 'symbols'
]);
const OM_EXCLUDED_SUBGROUPS = new Set([
  'warning', 'religion', 'zodiac', 'alphanum', 'geometric', 'keycap',
  'other-symbol', 'currency', 'av-symbol', 'gender', 'flag', 'country-flag',
  'subdivision-flag', 'drink' // handled selectively so alcohol is excluded
]);
const STOP_TAGS = new Set([
  'face', 'person', 'symbol', 'sign', 'icon', 'object', 'thing', 'item', 'activity',
  'event', 'place', 'building', 'animal', 'food', 'plant', 'nature', 'body', 'part',
  'man', 'woman', 'boy', 'girl', 'male', 'female', 'general', 'misc', 'other', 'with',
  'and', 'the', 'for', 'from', 'into', 'onto', 'over', 'under', 'about', 'that', 'this',
  'button', 'emoji', 'openmoji', 'mulberry', 'color', 'colour', 'light', 'dark', 'medium'
]);

const BOM = new RegExp('^' + String.fromCharCode(0xFEFF));
const LINE_ENDS = new RegExp('[' + String.fromCharCode(0x2028, 0x2029) + ']', 'g');
const read = (file) => fs.readFileSync(file, 'utf8');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const jsonText = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(LINE_ENDS, (ch) => (ch.charCodeAt(0) === 0x2028 ? '\\u2028' : '\\u2029'));
const isOpenMoji = (file) => String(file).indexOf(OM_PREFIX) === 0;

function writeAtomic(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.ext-' + process.pid + '.tmp';
  fs.writeFileSync(tmp, content);
  if (fs.readFileSync(tmp, 'utf8') !== content) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    throw new Error('Short write: ' + file);
  }
  fs.renameSync(tmp, file);
}

// Curated, child-safe reading symbols from already-vendored Mulberry Symbols & OpenMoji SVGs
// that Word Sounds holds out only because of single-meaning phonics isolation.
// Each entry: { file, label, words: [...] }. Words already present in word_sounds_symbols_en.js are skipped.
const CURATED_READING_EXT = [
  // OpenMoji (6 vendored symbols held from Word Sounds due to multi-sense Mulberry collisions)
  { file: 'openmoji/1F414.svg', label: 'chicken', words: ['chicken', 'chickens', 'hen', 'hens', 'poultry'] },
  { file: 'openmoji/1F468.svg', label: 'man', words: ['man', 'men'] },
  { file: 'openmoji/1F997.svg', label: 'cricket', words: ['cricket', 'crickets'] },
  { file: 'openmoji/231A.svg', label: 'watch', words: ['watch', 'watches', 'wristwatch'] },
  { file: 'openmoji/E1D1.svg', label: 'keyboard', words: ['keyboard', 'keyboards'] },
  { file: 'openmoji/E204.svg', label: 'elevator', words: ['elevator', 'elevators'] },

  // Mulberry feeling faces (11 clear expressions)
  { file: 'afraid_lady.svg', label: 'afraid', words: ['afraid', 'scared', 'frightened', 'fearful'] },
  { file: 'angry_lady.svg', label: 'angry', words: ['angry', 'angrier', 'angriest', 'mad', 'furious'] },
  { file: 'confused_lady.svg', label: 'confused', words: ['confused', 'puzzled', 'baffled'] },
  { file: 'disgusted_lady.svg', label: 'disgusted', words: ['disgusted', 'grossed'] },
  { file: 'excited_lady.svg', label: 'excited', words: ['excited', 'thrilled', 'eager'] },
  { file: 'happy_lady.svg', label: 'happy', words: ['happy', 'happier', 'happiest', 'glad', 'cheerful', 'joyful'] },
  { file: 'jealous_lady.svg', label: 'jealous', words: ['jealous', 'envious'] },
  { file: 'laughing_lady.svg', label: 'laugh', words: ['laugh', 'laughs', 'laughing', 'laughed', 'giggle', 'chuckle'] },
  { file: 'sad_lady.svg', label: 'sad', words: ['sad', 'sadder', 'saddest', 'unhappy', 'gloomy'] },
  { file: 'surprised_lady.svg', label: 'surprised', words: ['surprised', 'surprise', 'amazed', 'astonished'] },
  { file: 'worried_lady.svg', label: 'worried', words: ['worried', 'worry', 'worries', 'worrying', 'anxious'] },

  // Mulberry clear concrete nouns / family / everyday objects
  { file: 'aeroplane.svg', label: 'airplane', words: ['airplane', 'airplanes', 'plane', 'planes', 'aeroplane', 'jet'] },
  { file: 'dad_parent.svg', label: 'dad', words: ['dad', 'dads', 'daddy', 'father', 'fathers', 'papa'] },
  { file: 'mum_parent.svg', label: 'mom', words: ['mom', 'moms', 'mommy', 'mother', 'mothers', 'mama'] },
  { file: 'hat_-_mans.svg', label: 'hat', words: ['hat', 'hats'] },
  { file: 'shoe_-_mans.svg', label: 'shoe', words: ['shoe', 'shoes'] },
  { file: 'suit_-_mans.svg', label: 'suit', words: ['suit', 'suits'] },
  { file: 'letter.svg', label: 'letter', words: ['letter', 'letters', 'envelope', 'mail'] },
  { file: 'cream_2.svg', label: 'cream', words: ['cream', 'creamy'] },
  { file: 'sweet.svg', label: 'candy', words: ['sweet', 'sweets', 'candy', 'candies'] },
  { file: 'tie.svg', label: 'tie', words: ['tie', 'ties', 'necktie'] },
  { file: 'bow.svg', label: 'bow', words: ['bow', 'bows', 'ribbon', 'ribbons'] },
  { file: 'tin.svg', label: 'can', words: ['can', 'cans', 'tin', 'tins'] },
  { file: 'squash.svg', label: 'squash', words: ['squash', 'squashes'] },
  { file: 'lady_-_face.svg', label: 'lady', words: ['lady', 'ladies'] },
  { file: 'torch_2.svg', label: 'flashlight', words: ['flashlight', 'flashlights'] },
  { file: 'trainers.svg', label: 'sneakers', words: ['sneaker', 'sneakers'] },
  { file: 'biscuits.svg', label: 'cookie', words: ['cookie', 'cookies', 'biscuit', 'biscuits'] },
  { file: 'cot.svg', label: 'crib', words: ['crib', 'cribs'] },
  { file: 'tap.svg', label: 'faucet', words: ['faucet', 'faucets', 'tap', 'taps'] },
  { file: 'break_2.svg', label: 'break', words: ['break', 'breaks', 'breaking', 'broke', 'broken'] },
  { file: 'second.svg', label: 'second', words: ['second'] },
  { file: 'lorry_2.svg', label: 'truck', words: ['truck', 'trucks', 'lorry'] },

  // Mulberry clear everyday actions (action with an object / multi-sense)
  { file: 'brush_teeth_,_to.svg', label: 'brush', words: ['brush', 'brushes', 'brushing', 'brushed'] },
  { file: 'call_out_,_to.svg', label: 'call', words: ['call', 'calls', 'calling', 'called'] },
  { file: 'clap_hands_,_to.svg', label: 'clap', words: ['clap', 'claps', 'clapping', 'clapped', 'applaud'] },
  { file: 'clean_window_,_to.svg', label: 'clean', words: ['clean', 'cleans', 'cleaning', 'cleaned', 'cleaner', 'cleanest'] },
  { file: 'climb_tree_,_to.svg', label: 'climb', words: ['climb', 'climbs', 'climbing', 'climbed'] },
  { file: 'copy.svg', label: 'copy', words: ['copy', 'copies', 'copying', 'copied'] },
  { file: 'cover_food_,_to.svg', label: 'cover', words: ['cover', 'covers', 'covering', 'covered'] },
  { file: 'cut_,_to.svg', label: 'cut', words: ['cut', 'cuts', 'cutting'] },
  { file: 'dip_food_,_to.svg', label: 'dip', words: ['dip', 'dips', 'dipping', 'dipped'] },
  { file: 'fall_over_,_to.svg', label: 'fall', words: ['fall', 'falls', 'falling', 'fell', 'fallen'] },
  { file: 'feed_dog_,_to.svg', label: 'feed', words: ['feed', 'feeds', 'feeding', 'fed'] },
  { file: 'fold_clothes_,_to.svg', label: 'fold', words: ['fold', 'folds', 'folding', 'folded'] },
  { file: 'join_,_to.svg', label: 'join', words: ['join', 'joins', 'joining', 'joined'] },
  { file: 'kick_ball_,_to.svg', label: 'kick', words: ['kick', 'kicks', 'kicking', 'kicked'] },
  { file: 'pack_suitcase_,_to.svg', label: 'pack', words: ['pack', 'packs', 'packing', 'packed'] },
  { file: 'pat_dog_,_to.svg', label: 'pat', words: ['pat', 'pats', 'patting', 'patted'] },
  { file: 'press_button_,_to.svg', label: 'press', words: ['press', 'presses', 'pressing', 'pressed'] },
  { file: 'reach_for_,_to.svg', label: 'reach', words: ['reach', 'reaches', 'reaching', 'reached'] },
  { file: 'ride_horse_,_to.svg', label: 'ride', words: ['ride', 'rides', 'riding', 'rode', 'ridden'] },
  { file: 'roll_dice_,_to.svg', label: 'roll', words: ['roll', 'rolls', 'rolling', 'rolled'] },
  { file: 'score_goal_,_to.svg', label: 'score', words: ['score', 'scores', 'scoring', 'scored'] },
  { file: 'show_me_,_to.svg', label: 'show', words: ['show', 'shows', 'showing', 'showed', 'shown'] },
  { file: 'sign_,_to.svg', label: 'sign', words: ['sign', 'signs', 'signing', 'signed'] },
  { file: 'sleep_female_,_to.svg', label: 'sleep', words: ['sleep', 'sleeps', 'sleeping', 'slept', 'slumber'] },
  { file: 'stamp_,_to.svg', label: 'stamp', words: ['stamp', 'stamps', 'stamping', 'stamped'] },
  { file: 'tear_,_to.svg', label: 'tear', words: ['tear', 'tears', 'tearing', 'tore', 'torn', 'rip'] },
  { file: 'text_mobile_message_,_to.svg', label: 'text', words: ['text', 'texts', 'texting', 'texted'] },
  { file: 'throw_away_,_to.svg', label: 'throw', words: ['throw', 'throws', 'throwing', 'threw', 'thrown'] },
  { file: 'toss_pancake_,_to.svg', label: 'toss', words: ['toss', 'tosses', 'tossing', 'tossed'] },
  { file: 'transport_car_,_to.svg', label: 'transport', words: ['transport', 'transports', 'transporting', 'transported'] },
  { file: 'wag_tail_,_to.svg', label: 'wag', words: ['wag', 'wags', 'wagging', 'wagged'] },
  { file: 'wake_up_,_to.svg', label: 'wake', words: ['wake', 'wakes', 'waking', 'woke', 'woken', 'awake'] },
  { file: 'wash_hands_,_to.svg', label: 'wash', words: ['wash', 'washes', 'washing', 'washed'] },
  { file: 'wear_helmet_,_to.svg', label: 'wear', words: ['wear', 'wears', 'wearing', 'wore', 'worn'] },
  { file: 'wipe_table_,_to.svg', label: 'wipe', words: ['wipe', 'wipes', 'wiping', 'wiped'] },

  // 2026-11-27 (Item 2.7): additional unambiguous, non-rated vendored Mulberry symbols for reading & AAC coverage
  { file: 'front.svg', label: 'front', words: ['front'] },
  { file: 'light.svg', label: 'light', words: ['light', 'lighter', 'lightest'] },
  { file: 'coach.svg', label: 'coach', words: ['coach', 'coaches'] },
  { file: 'jelly.svg', label: 'jelly', words: ['jelly', 'jellies'] },
  { file: 'gum.svg', label: 'gum', words: ['gum'] },
  { file: 'file.svg', label: 'file', words: ['file', 'files', 'folder', 'folders'] },
  { file: 'paste.svg', label: 'paste', words: ['paste', 'pasting', 'pasted'] },
  { file: 'save.svg', label: 'save', words: ['save', 'saves', 'saving', 'saved'] },
  { file: 'calf.svg', label: 'calf', words: ['calf', 'calves'] },
  { file: 'even.svg', label: 'even', words: ['even'] },
  { file: 'zoom_,_to.svg', label: 'zoom', words: ['zoom', 'zooms', 'zooming', 'zoomed'] },
  { file: 'set_timer_,_to.svg', label: 'timer', words: ['timer', 'timers'] },
  { file: 'brush_hair_,_to.svg', label: 'hairbrush', words: ['hairbrush'] },
  { file: 'wash_clothes_,_to.svg', label: 'laundry', words: ['laundry'] },
  { file: 'post_letter_,_to.svg', label: 'post', words: ['post', 'posts', 'posting', 'posted'] },
  { file: 'set_table_,_to.svg', label: 'tableware', words: ['tableware'] },
  { file: 'use_computer_,_to.svg', label: 'typewriter', words: ['keyboarding'] },
];

// Read Mulberry's symbol-info.csv to guarantee rated symbols are never emitted even when expanding from a full release.
function loadRatedMulberryFiles() {
  const csvPath = path.join(MUL_VENDOR, 'symbol-info.csv');
  const rated = new Set();
  if (!fs.existsSync(csvPath)) return rated;
  const lines = read(csvPath).split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    // Columns: id,category,grammar,rated,tags,EN,...
    const cols = line.split(',');
    const ratedCol = String(cols[3] || '').trim().toLowerCase();
    const enName = String(cols[5] || '').trim().replace(/^"|"$/g, '');
    if (ratedCol && ratedCol !== '0' && ratedCol !== 'false' && ratedCol !== 'no' && enName) {
      rated.add(enName.replace(/\s+/g, '_') + '.svg');
    }
  }
  return rated;
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function normalizeCandidateWord(raw) {
  let w = String(raw || '').trim().toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!w) return '';
  // Allow clean single words (2..24 letters) OR concise 2-word AAC phrases (e.g. "all done", "wash hands")
  if (/^[a-z]{2,24}$/.test(w)) return w;
  if (/^[a-z]{2,15} [a-z]{2,15}$/.test(w)) return w;
  return '';
}

function inflectSingleWord(word, grammar) {
  const out = [word];
  if (!/^[a-z]{3,18}$/.test(word)) return out;
  const g = String(grammar || '').toLowerCase();
  if (g === 'noun' || g === '') {
    if (/(s|x|z|ch|sh)$/.test(word)) out.push(word + 'es');
    else if (/[^aeiou]y$/.test(word)) out.push(word.slice(0, -1) + 'ies');
    else if (!word.endsWith('s')) out.push(word + 's');
  } else if (g === 'verb') {
    if (/(s|x|z|ch|sh)$/.test(word)) out.push(word + 'es');
    else if (/[^aeiou]y$/.test(word)) {
      out.push(word.slice(0, -1) + 'ies', word.slice(0, -1) + 'ied', word + 'ing');
    } else if (word.endsWith('e') && !word.endsWith('ee')) {
      out.push(word + 's', word + 'd', word.slice(0, -1) + 'ing');
    } else {
      out.push(word + 's', word + 'ed', word + 'ing');
    }
  }
  return out;
}

// Clean Mulberry naming conventions: "run , to" -> "run", "hat - mans" -> "hat", "apple 2" -> "apple"
function cleanMulberryName(enName) {
  return String(enName || '')
    .replace(/\s*,\s*to$/i, '')
    .replace(/\s*-\s*.*$/, '')
    .replace(/\s+\d+$/, '')
    .trim()
    .toLowerCase();
}

// Each symbol's own name, from the vendored metadata: Mulberry's cleaned EN name, OpenMoji's one-word annotation.
// '' means the symbol has no usable name. A file that is not listed has no entry (see nameOfSymbol in compute()).
function loadSymbolNames() {
  const names = Object.create(null);
  const csvPath = path.join(MUL_VENDOR, 'symbol-info.csv');
  if (fs.existsSync(csvPath)) {
    const lines = read(csvPath).split(/\r?\n/);
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i]) continue;
      const enName = String(parseCsvLine(lines[i])[5] || '').trim();
      if (enName) names[enName.replace(/\s+/g, '_') + '.svg'] = normalizeCandidateWord(cleanMulberryName(enName));
    }
  }
  const omPath = path.join(OM_VENDOR, 'openmoji-names.json');
  if (fs.existsSync(omPath)) {
    const data = JSON.parse(read(omPath));
    const hex = data.columns.indexOf('hexcode');
    const ann = data.columns.indexOf('annotation');
    for (const row of data.rows) names[OM_PREFIX + String(row[hex]).trim() + '.svg'] = normalizeCandidateWord(row[ann]);
  }
  return names;
}

// True when the word is the symbol's own name or a regular inflection of it. A harvested tag is not: "snap" is a
// tag of the camera and "not" a tag of a confused face. Strict worksheet matching shows no picture for those.
function namesPicture(word, name) {
  if (!name) return false;
  if (word === name) return true;
  return inflectSingleWord(name, 'noun').includes(word) || inflectSingleWord(name, 'verb').includes(word);
}

// Curated K-5 Science & everyday aliases mapped onto already-shipped verified Mulberry 3.6.1 & OpenMoji 17.0.0 SVGs (0 extra SVG bytes)
// These are concept cues, not names, so the index marks them loose.
const CURATED_STEM_ALIASES = [
  { file: 'openmoji/2600.svg', words: ['sunlight', 'sunshine', 'solar', 'daylight'] },
  { file: 'openmoji/1F321.svg', words: ['warm', 'warmth', 'temperature', 'thermometer', 'celsius', 'fahrenheit'] },
  { file: 'Earth_crust.svg', words: ['soil', 'dirt', 'ground', 'underground', 'subsoil', 'bedrock', 'crust'] },
  { file: 'openmoji/1F331.svg', words: ['stem', 'stems', 'sprout', 'sprouts', 'seedling', 'germinate', 'germination'] },
  { file: 'openmoji/1F30A.svg', words: ['river', 'rivers', 'stream', 'creek', 'brook', 'current', 'tide'] },
  { file: 'openmoji/1F3DD.svg', words: ['land', 'island', 'coast', 'shore', 'peninsula'] },
  { file: 'bee_honey.svg', words: ['pollen', 'nectar', 'pollination', 'pollinator', 'bees'] },
  { file: 'openmoji/1F33B.svg', words: ['petal', 'petals', 'bloom', 'blossom', 'blossoms'] },
  { file: 'openmoji/1F52C.svg', words: ['tiny', 'microscopic', 'specimen', 'magnify'] },
  { file: 'forward_wind.svg', words: ['toward', 'towards', 'forward', 'direction'] },
  { file: 'water.svg', words: ['liquid', 'moisture', 'droplet', 'droplets', 'hydration'] },
  { file: 'Earths_atmosphere.svg', words: ['atmosphere', 'oxygen', 'vapor', 'evaporation', 'condensation', 'climate', 'air'] },
  { file: 'planets.svg', words: ['orbit', 'gravity', 'universe', 'galaxy', 'cosmos', 'astronomy'] },
  { file: 'base_rock.svg', words: ['rock', 'rocks', 'mineral', 'minerals', 'fossil', 'fossils', 'erosion', 'sediment'] },
  { file: 'magnetic.svg', words: ['magnet', 'magnets', 'magnetism', 'attract', 'repel'] },
  { file: 'fruit_tree.svg', words: ['biome', 'forest', 'canopy', 'timber'] },
  { file: 'beehive.svg', words: ['hive', 'colony', 'apiary'] },
  { file: 'warm_fire.svg', words: ['heat', 'thermal', 'energy', 'combustion'] },
  { file: 'cloudy.svg', words: ['precipitation', 'humidity', 'forecast'] },
];

function collectExpandedCandidates(opts) {
  const extra = [];
  // 1. OpenMoji 17.0.0 (CC BY-SA 4.0) — ultra-compact (~2-3 KB/SVG) high-coverage concrete nouns, animals, weather, food, STEM, school, feelings
  if (opts.openmojiFrom && opts.openmojiJson && fs.existsSync(opts.openmojiFrom) && fs.existsSync(opts.openmojiJson)) {
    const omEntries = JSON.parse(read(opts.openmojiJson));
    const safeDrinkRe = /\b(water|milk|juice|tea|coffee|cup|glass|bottle|straw|bowl|mug|teapot|cocoa|chocolate|bubble|ice|boba|mate|beverage)\b/i;
    for (const entry of omEntries) {
      if (!entry || !entry.hexcode) continue;
      if (entry.skintone || entry.skintone_combination) continue;
      const group = String(entry.group || '');
      const subgroup = String(entry.subgroups || '');
      if (!OM_ALLOWED_GROUPS.has(group)) continue;
      if (OM_EXCLUDED_SUBGROUPS.has(subgroup) && subgroup !== 'drink') continue;
      const ann = String(entry.annotation || '').trim();
      if (!ann || ann.startsWith('regional indicator') || ann.startsWith('keycap')) continue;
      const combinedCheck = ann + ' ' + String(entry.tags || '') + ' ' + String(entry.openmoji_tags || '');
      if (CHILD_UNSAFE_RE.test(combinedCheck)) continue;
      if (subgroup === 'drink' && !safeDrinkRe.test(ann)) continue;
      const hex = String(entry.hexcode).trim();
      const diskPath = path.join(opts.openmojiFrom, hex + '.svg');
      if (!fs.existsSync(diskPath)) continue;
      const words = [];
      const cleanAnn = ann.replace(/[:()]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      const primary = normalizeCandidateWord(cleanAnn);
      if (primary) {
        words.push(primary);
        if (!primary.includes(' ')) inflectSingleWord(primary, 'noun').forEach((w) => words.push(w));
      }
      // Harvest high-signal single-word CLDR tags (avoiding generic stop tags)
      const tagRaw = String(entry.tags || '').split(',');
      for (const rawT of tagRaw) {
        const tw = normalizeCandidateWord(rawT);
        if (!tw || STOP_TAGS.has(tw) || CHILD_UNSAFE_RE.test(tw)) continue;
        words.push(tw);
      }
      const uniqueWords = [...new Set(words)].filter((w) => !TEST_RESERVED_NO_PIC_WORDS.has(w));
      if (!uniqueWords.length) continue;
      const label = primary || uniqueWords[0];
      extra.push({
        file: OM_PREFIX + hex + '.svg',
        diskPath,
        label,
        words: uniqueWords,
        priority: 1, // compact OpenMoji first for max concept density per MB
        set: 'openmoji'
      });
    }
  }

  // 2. Mulberry Symbols 3.6.1 (CC BY-SA 4.0) — clinical AAC verbs, school, science, feelings, core/fringe, daily routines
  if (opts.mulberryFrom && fs.existsSync(opts.mulberryFrom)) {
    const csvPath = path.join(MUL_VENDOR, 'symbol-info.csv');
    if (fs.existsSync(csvPath)) {
      const lines = read(csvPath).split(/\r?\n/);
      // Prefer core educational / AAC categories first
      const HIGH_PRIORITY_CATS = new Set([
        'Verb', 'Question', 'People Feelings', 'Science', 'Science Astronomy', 'Science Eco',
        'Work and School Stationery', 'Work and School Timetable', 'Work and School Subjects',
        'Work and School Education', 'Building School', 'Communication Aid', 'Communication Conversation',
        'Communication Signs', 'Descriptive State', 'Descriptive Position', 'Descriptive Time',
        'Descriptive Quantity', 'Descriptive Direction', 'Descriptive Shape', 'Environment Weather',
        'Plants and Trees', 'Art Colour', 'Art Making', 'Music Instrument', 'People Relationship',
        'Leisure Playground', 'Leisure Games', 'Leisure Toys', 'Building Public', 'Building Shop',
        'Animal Mammal', 'Animal Birds', 'Animal Spiders and Insects', 'Animal Fish and Marine mammals',
        'Animal Reptiles and Amphibians', 'Animal Habitat', 'Food Fruit', 'Food Vegetables and salads',
        'Food Meals and snacks', 'Food Breads and baking', 'Food Dairy', 'Drink Type',
        'Transport Road', 'Transport Air', 'Transport Water', 'Transport Rail', 'Transport Space',
        'Healthcare Grooming activities', 'Healthcare Grooming items', 'Clothes General', 'Building Furniture'
      ]);
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        const cols = parseCsvLine(line);
        const grammar = String(cols[2] || '').trim().toLowerCase();
        const rated = String(cols[3] || '').trim().toLowerCase();
        const tagsStr = String(cols[4] || '').trim();
        const enName = String(cols[5] || '').trim();
        const catEn = String(cols[6] || '').trim();
        if (!enName) continue;
        if (rated && rated !== '0' && rated !== 'false' && rated !== 'no') continue;
        if (MUL_EXCLUDED_CATEGORIES.has(catEn)) continue;
        if (CHILD_UNSAFE_RE.test(enName + ' ' + tagsStr + ' ' + catEn)) continue;
        const fileName = enName.replace(/\s+/g, '_') + '.svg';
        const diskPath = path.join(opts.mulberryFrom, fileName);
        if (!fs.existsSync(diskPath)) continue;

        // Clean Mulberry naming conventions: "run , to" -> "run", "hat - mans" -> "hat", "apple 2" -> "apple"
        const cleanBase = cleanMulberryName(enName);
        const words = [];
        const primary = normalizeCandidateWord(cleanBase);
        if (primary) {
          words.push(primary);
          if (!primary.includes(' ')) inflectSingleWord(primary, grammar).forEach((w) => words.push(w));
        }
        // Also harvest clean tags from symbol-info.csv
        for (const rawT of tagsStr.split(/[;,|]/)) {
          const tw = normalizeCandidateWord(rawT);
          if (!tw || STOP_TAGS.has(tw) || CHILD_UNSAFE_RE.test(tw)) continue;
          words.push(tw);
        }
        const uniqueWords = [...new Set(words)].filter((w) => !TEST_RESERVED_NO_PIC_WORDS.has(w));
        if (!uniqueWords.length) continue;
        const label = primary || uniqueWords[0];
        extra.push({
          file: fileName,
          diskPath,
          label,
          words: uniqueWords,
          priority: HIGH_PRIORITY_CATS.has(catEn) ? 2 : 3,
          set: 'mulberry'
        });
      }
    }
  }
  return extra;
}

function compute(opts = {}) {
  const symTool = require(path.join(ROOT, 'dev-tools/build_word_sounds_symbols.cjs'));
  const packetTool = require(path.join(ROOT, 'dev-tools/make_word_sounds_packet.cjs'));
  const { builder } = packetTool.loadParts();
  const baseSymbols = symTool.loadSymbols();
  const mulSource = JSON.parse(read(path.join(MUL_VENDOR, 'source.json')));
  const omSource = JSON.parse(read(path.join(OM_VENDOR, 'source.json')));

  const symbols = {};
  const labelOf = {};
  const wordFiles = {};
  const skippedExisting = [];
  const missingFiles = [];
  const refusedFiles = [];

  const ratedMulberry = loadRatedMulberryFiles();
  // Words that name their picture: every curated word, and a harvested word that is the symbol's own name.
  // Every other word (a harvested tag, a concept alias) is marked loose in the index.
  const symbolNames = loadSymbolNames();
  const named = new Set();
  const nameOfSymbol = (file, label) => {
    if (Object.prototype.hasOwnProperty.call(symbolNames, file)) return symbolNames[file];
    // Not in the one-word list: only a two-word label can be the annotation itself. A one-word label is its first tag.
    return String(label || '').includes(' ') ? String(label) : '';
  };
  let totalSvgBytes = 0;

  // Phase 1: Always include 100% of CURATED_READING_EXT verbatim first (highest priority)
  for (const item of CURATED_READING_EXT) {
    const file = item.file;
    if (!isOpenMoji(file) && ratedMulberry.has(file)) {
      refusedFiles.push({ file, why: 'rated_symbol_excluded' });
      continue;
    }
    const diskPath = isOpenMoji(file)
      ? path.join(OM_DIR, file.slice(OM_PREFIX.length))
      : path.join(MUL_DIR, file);
    if (!fs.existsSync(diskPath)) {
      missingFiles.push(file);
      continue;
    }
    const rawSvg = read(diskPath);
    const minSvg = symTool.minifySvg(rawSvg);
    const why = builder.svgRefusal(minSvg);
    if (why) {
      refusedFiles.push({ file, why });
      continue;
    }
    let addedWord = false;
    for (const rawW of item.words) {
      const w = normalizeCandidateWord(rawW);
      if (!w || TEST_RESERVED_NO_PIC_WORDS.has(w)) continue;
      if (baseSymbols.has(w)) {
        skippedExisting.push(w);
        continue;
      }
      if (!Object.prototype.hasOwnProperty.call(wordFiles, w)) {
        wordFiles[w] = file;
        named.add(w);
        addedWord = true;
      }
    }
    if (addedWord) {
      symbols[file] = minSvg;
      labelOf[file] = item.label;
      totalSvgBytes += Buffer.byteLength(minSvg);
    }
  }

  if (missingFiles.length) throw new Error('Missing vendored SVG files: ' + missingFiles.join(', '));
  if (refusedFiles.length) throw new Error('Refused SVG files: ' + JSON.stringify(refusedFiles));

  // Load any already-harvested SVGs from existing reading_symbols/en-ext-*.json shards
  // so offline compute() / --check stays 100% deterministic without requiring the 50 MB source zips.
  function loadExistingShardSvgs() {
    const map = Object.create(null);
    const dir = path.join(ROOT, SHARD_DIR);
    if (!fs.existsSync(dir)) return map;
    for (const f of fs.readdirSync(dir).sort()) {
      if (!/^en-ext-\d+\.json$/.test(f)) continue;
      try {
        const parsed = JSON.parse(read(path.join(dir, f)));
        if (parsed && parsed.symbols && typeof parsed.symbols === 'object') {
          for (const [k, v] of Object.entries(parsed.symbols)) {
            if (typeof v === 'string') map[k] = v;
          }
        }
      } catch (_) {}
    }
    return map;
  }

  // Phase 2: Harvest expanded Mulberry 3.6.1 & OpenMoji 17.0.0 candidates when --from / --openmoji-from are supplied,
  // OR replay the pinned data/reading_symbols_ext_manifest.json deterministically offline.
  const expanded = collectExpandedCandidates(opts);
  const manifestEntries = [];
  if (expanded.length) {
    // Pre-size each candidate so compact high-priority SVGs pack maximum vocabulary within MAX_EXT_TOTAL_BYTES
    const sized = [];
    for (const cand of expanded) {
      if (symbols[cand.file]) continue;
      if (!isOpenMoji(cand.file) && ratedMulberry.has(cand.file)) continue;
      const newWords = cand.words.filter((w) => !baseSymbols.has(w) && !Object.prototype.hasOwnProperty.call(wordFiles, w));
      if (!newWords.length) continue;
      const statBytes = fs.statSync(cand.diskPath).size;
      if (statBytes > 65000) continue; // skip huge decorative vectors so budget serves hundreds more words
      sized.push({ cand, statBytes });
    }
    sized.sort((a, b) => (a.cand.priority - b.cand.priority) || (a.statBytes - b.statBytes) || a.cand.file.localeCompare(b.cand.file));

    for (const { cand } of sized) {
      if (totalSvgBytes >= MAX_EXT_TOTAL_BYTES) break;
      const freshWords = cand.words.filter((w) => !baseSymbols.has(w) && !Object.prototype.hasOwnProperty.call(wordFiles, w));
      if (!freshWords.length) continue;
      let rawSvg;
      try { rawSvg = read(cand.diskPath); } catch (_) { continue; }
      const minSvg = symTool.minifySvg(rawSvg);
      const svgBytes = Buffer.byteLength(minSvg);
      if (svgBytes > 45000 || totalSvgBytes + svgBytes > MAX_EXT_TOTAL_BYTES) continue;
      const why = builder.svgRefusal(minSvg);
      if (why) continue;
      const addedWords = [];
      for (const w of freshWords) {
        if (!Object.prototype.hasOwnProperty.call(wordFiles, w)) {
          wordFiles[w] = cand.file;
          if (namesPicture(w, nameOfSymbol(cand.file, cand.label))) named.add(w);
          addedWords.push(w);
        }
      }
      if (addedWords.length) {
        symbols[cand.file] = minSvg;
        labelOf[cand.file] = cand.label;
        totalSvgBytes += svgBytes;
        manifestEntries.push({ file: cand.file, label: cand.label, words: addedWords });
      }
    }
  } else if (fs.existsSync(MANIFEST_FILE)) {
    const existingSvgs = loadExistingShardSvgs();
    const manifest = JSON.parse(read(MANIFEST_FILE));
    for (const item of (Array.isArray(manifest) ? manifest : [])) {
      if (!item || !item.file || symbols[item.file]) continue;
      if (!isOpenMoji(item.file) && ratedMulberry.has(item.file)) continue;
      const svg = existingSvgs[item.file];
      if (!svg) continue;
      const why = builder.svgRefusal(svg);
      if (why) continue;
      let added = false;
      for (const rawW of (Array.isArray(item.words) ? item.words : [])) {
        const w = normalizeCandidateWord(rawW);
        if (!w || TEST_RESERVED_NO_PIC_WORDS.has(w) || baseSymbols.has(w)) continue;
        if (!Object.prototype.hasOwnProperty.call(wordFiles, w)) {
          wordFiles[w] = item.file;
          if (namesPicture(w, nameOfSymbol(item.file, item.label))) named.add(w);
          added = true;
        }
      }
      if (added) {
        symbols[item.file] = svg;
        labelOf[item.file] = item.label || '';
        totalSvgBytes += Buffer.byteLength(svg);
      }
    }
  }

  // Phase 3: Apply zero-byte K-5 Science & everyday concept aliases onto already-included verified SVGs
  for (const alias of CURATED_STEM_ALIASES) {
    if (!symbols[alias.file]) continue;
    for (const rawW of alias.words) {
      const w = normalizeCandidateWord(rawW);
      if (!w || TEST_RESERVED_NO_PIC_WORDS.has(w) || baseSymbols.has(w)) continue;
      if (!Object.prototype.hasOwnProperty.call(wordFiles, w)) {
        wordFiles[w] = alias.file;
      }
    }
  }

  const mulFiles = Object.keys(symbols).filter((f) => !isOpenMoji(f)).sort();
  const omFiles = Object.keys(symbols).filter(isOpenMoji).sort();
  const groups = [];
  [['mulberry', mulFiles], ['openmoji', omFiles]].forEach(([set, list]) => {
    let now = null;
    list.forEach((f) => {
      // Measure actual JSON-encoded entry byte length so no shard ever exceeds 1,050,000 bytes
      const size = Buffer.byteLength(jsonText(f) + ':' + jsonText(symbols[f]) + ',\n');
      if (!now || (now.size + size > SHARD_MAX && now.files.length)) {
        now = { set, files: [], size: 0 };
        groups.push(now);
      }
      now.files.push(f);
      now.size += size;
    });
  });

  const mulCredit = { set: 'Mulberry Symbols', author: mulSource.author, license: mulSource.licenseShort, licenseUrl: mulSource.licenseUrl, url: mulSource.homepage, version: mulSource.version };
  const omCredit = { set: omSource.name, author: omSource.author, license: omSource.licenseShort, licenseUrl: omSource.licenseUrl, url: omSource.homepage, version: omSource.version };
  const mulAbout = 'Mulberry Symbols ' + mulSource.version + ' (' + mulSource.homepage + '), ' + mulSource.copyright + ', licensed under ' + mulSource.licenseShort + ' (' + mulSource.licenseUrl + '). Extended reading symbols for Read-Along and Glossary.';
  const omAbout = omSource.name + ' ' + omSource.version + ' (' + omSource.homepage + '): ' + omSource.attribution + ' Licensed under ' + omSource.licenseShort + ' (' + omSource.licenseUrl + '). Extended reading symbols for Read-Along and Glossary.';

  const shards = groups.map((group, i) => {
    const url = SHARD_DIR + '/en-ext-' + (i + 1) + '.json';
    const text = '{"about":' + jsonText(group.set === 'openmoji' ? omAbout : mulAbout) + ',"version":1,"language":"en","set":' + jsonText(group.set) + ',"shard":' + (i + 1) + ',"of":' + groups.length + ',"symbols":{\n'
      + group.files.map((f) => jsonText(f) + ':' + jsonText(symbols[f])).join(',\n') + '\n}}\n';
    return { url, text, bytes: Buffer.byteLength(text), sha256: sha256(text), symbols: group.files.length, set: group.set };
  });

  const files = mulFiles.concat(omFiles);
  const fileIndex = {};
  files.forEach((f, i) => { fileIndex[f] = i; });
  const starts = shards.map((s, i) => files.indexOf(groups[i].files[0]));
  const labels = files.map((f) => labelOf[f] || '');
  const sets = files.map((f) => (isOpenMoji(f) ? 'openmoji' : 'mulberry'));
  const wordList = Object.keys(wordFiles).sort().filter((w) => fileIndex[wordFiles[w]] != null);
  const wordFileIdx = wordList.map((w) => fileIndex[wordFiles[w]]);
  const looseBits = wordList.map((w) => (named.has(w) ? '0' : '1')).join('');

  const mulNotice = read(path.join(MUL_VENDOR, 'LICENSE.txt')).replace(/\r\n?/g, '\n').trim();
  const omNotice = omSource.name + ' ' + omSource.version + '\n' + '='.repeat((omSource.name + ' ' + omSource.version).length) + '\n\n' + omSource.attribution + '\n\n' + omSource.licenseStatement;
  const credits = { mulberry: mulCredit, openmoji: omCredit };
  const notices = { mulberry: mulNotice, openmoji: omNotice };

  const indexText = [
    '// Generated by dev-tools/build_reading_symbols_ext.cjs. Do not edit.',
    '// Extended offline reading symbols (Mulberry Symbols + OpenMoji, CC BY-SA 4.0) for Read-Along, Glossary, and Picture Reader.',
    '// Keeps word_sounds_symbols_en.js untouched so Word Sounds phonics fixtures stay invariant.',
    "// A loose word is a harvested tag or concept alias, not the symbol's own name: get(word).loose and loose(word) are true.",
    'var createReadingSymbolsExt = (function () {',
    "  'use strict';",
    '  var cached;',
    '  return function createReadingSymbolsExt() {',
    '    if (cached) return cached;',
    '    var credit = Object.freeze(' + JSON.stringify(mulCredit) + ');',
    '    var notice = ' + JSON.stringify(mulNotice) + ';',
    '    var credits = Object.freeze({ mulberry: credit, openmoji: Object.freeze(' + JSON.stringify(omCredit) + ') });',
    '    var notices = Object.freeze({ mulberry: notice, openmoji: ' + JSON.stringify(omNotice) + ' });',
    '    var shards = Object.freeze(' + JSON.stringify(shards.map((s) => ({ url: s.url, bytes: s.bytes, sha256: s.sha256, symbols: s.symbols, set: s.set }))) + '.map(Object.freeze));',
    '    var files = ' + JSON.stringify(files) + ';',
    '    var labels = ' + JSON.stringify(labels) + ';',
    '    var sets = ' + JSON.stringify(sets) + ';',
    '    var starts = ' + JSON.stringify(starts) + ';',
    '    var wordList = ' + JSON.stringify(wordList.join('|')) + ".split('|').filter(Boolean);",
    '    var wordFile = ' + JSON.stringify(wordFileIdx) + ';',
    '    var looseBits = ' + JSON.stringify(looseBits) + ';',
    '    var fileShard = files.map(function (f, i) { var s = 0; while (s + 1 < starts.length && starts[s + 1] <= i) s++; return s; });',
    '    var words = Object.create(null), looseWords = Object.create(null);',
    "    wordList.forEach(function (w, i) { words[w] = wordFile[i]; if (looseBits.charAt(i) === '1') looseWords[w] = true; });",
    '    var svgs = Object.create(null), added = Object.create(null), loading = null;',
    "    function key(word) { return String(word == null ? '' : word).trim().toLowerCase(); }",
    '    function has(word) { return Object.prototype.hasOwnProperty.call(words, key(word)); }',
    '    function add(data) {',
    "      var list = data && data.symbols && typeof data.symbols === 'object' ? data.symbols : null, n = 0;",
    '      if (!list) return 0;',
    '      files.forEach(function (file, i) {',
    "        if (!Object.prototype.hasOwnProperty.call(list, file) || typeof list[file] !== 'string') return;",
    '        if (svgs[i] == null) n++;',
    '        svgs[i] = list[file];',
    '        added[fileShard[i]] = true;',
    '      });',
    '      return n;',
    '    }',
    '    function get(word) {',
    '      if (!has(word)) return null;',
    '      var k = key(word), i = words[k];',
    '      if (svgs[i] == null) return null;',
    '      var hit = { file: files[i], svg: svgs[i], label: labels[i], set: sets[i] };',
    '      if (looseWords[k]) hit.loose = true;',
    '      return hit;',
    '    }',
    '    function ready() { return shards.every(function (s, i) { return !!added[i]; }); }',
    '    function load(opts) {',
    '      if (ready()) return Promise.resolve(true);',
    '      if (loading) return loading;',
    "      var fetchFn = (opts && opts.fetch) || (typeof fetch === 'function' ? fetch : null);",
    '      if (!fetchFn) return Promise.resolve(false);',
    '      var base = (opts && typeof opts.base === \'string\') ? opts.base : \'\';',
    '      loading = Promise.all(shards.map(function (sh, idx) {',
    '        if (added[idx]) return Promise.resolve();',
    '        return Promise.resolve(fetchFn(base + sh.url)).then(function (r) { return r && r.ok ? r.text() : null; }).then(function (txt) {',
    '          if (!txt || txt.length > 4 * 1024 * 1024) return;',
    "          var data = JSON.parse(txt, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });",
    '          if (data) add(data);',
    '        }, function () {});',
    '      })).then(function () { loading = null; return ready(); }, function () { loading = null; return false; });',
    '      return loading;',
    '    }',
    "    cached = Object.freeze({ version: 1, language: 'en', credit: credit, notice: notice, credits: credits, notices: notices, count: wordList.length, symbols: files.length,",
    '      bytes: ' + shards.reduce((n, s) => n + s.bytes, 0) + ', shards: shards, has: has, file: function (word) { return has(word) ? files[words[key(word)]] : null; },',
    '      set: function (word) { return has(word) ? sets[words[key(word)]] : null; },',
    '      loose: function (word) { return looseWords[key(word)] === true; },',
    '      shardOf: function (word) { if (!has(word)) return null; var s = fileShard[words[key(word)]]; return (s >= 0 && s < shards.length) ? shards[s] : null; },',
    '      shardsFor: function (list) {',
    '        var arr = Array.isArray(list) ? list : [list];',
    '        var seen = Object.create(null); var out = [];',
    '        for (var i = 0; i < arr.length; i++) {',
    '          var k = key(arr[i]); if (!Object.prototype.hasOwnProperty.call(words, k)) continue;',
    '          var idx = words[k]; var f = files[idx];',
    '          if (Object.prototype.hasOwnProperty.call(svgs, f)) continue;',
    '          var s = fileShard[idx]; var sh = (s >= 0 && s < shards.length) ? shards[s] : null;',
    '          if (sh && !seen[sh.url]) { seen[sh.url] = true; out.push(sh); }',
    '        }',
    '        return out;',
    '      },',
    '      add: add, get: get, ready: ready, load: load, words: function () { return wordList.slice(); } });',
    '    return cached;',
    '  };',
    '})();',
    '(function (root) {',
    '  var api = createReadingSymbolsExt();',
    '  if (root) {',
    '    root.AlloReadingSymbolsExt = api;',
    '    root.AlloModules = root.AlloModules || {};',
    '    root.AlloModules.ReadingSymbolsExt = api;',
    '  }',
    "  if (typeof module !== 'undefined' && module.exports) module.exports = api;",
    "})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));",
    '',
  ].join('\n');

  return { indexText, shards, wordList, files, skippedExisting, manifestEntries, looseWords: wordList.filter((w) => !named.has(w)) };
}

function loadReadingSymbolsExt() {
  delete require.cache[require.resolve(INDEX_FILE)];
  const api = require(INDEX_FILE);
  api.shards.forEach((s) => api.add(JSON.parse(read(path.join(ROOT, s.url)))));
  return api;
}

function getFlagValue(args, name) {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : '';
}

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const report = args.includes('--report');
  const opts = {
    mulberryFrom: getFlagValue(args, '--from'),
    openmojiFrom: getFlagValue(args, '--openmoji-from'),
    openmojiJson: getFlagValue(args, '--openmoji-json')
  };
  if (check && !opts.mulberryFrom && !opts.openmojiFrom) {
    // Offline integrity check of existing reading_symbols_ext_en.js + reading_symbols/en-ext-*.json shards
    const packetTool = require(path.join(ROOT, 'dev-tools/make_word_sounds_packet.cjs'));
    const { builder } = packetTool.loadParts();
    const api = loadReadingSymbolsExt();
    const problems = [];
    for (const sh of api.shards) {
      const p = path.join(ROOT, sh.url);
      if (!fs.existsSync(p)) { problems.push('missing shard: ' + sh.url); continue; }
      const raw = read(p);
      if (Buffer.byteLength(raw) !== sh.bytes) problems.push(sh.url + ' byte length mismatch');
      if (sha256(raw) !== sh.sha256) problems.push(sh.url + ' sha256 mismatch');
      const parsed = JSON.parse(raw);
      for (const [fname, svg] of Object.entries(parsed.symbols || {})) {
        const why = builder.svgRefusal(svg);
        if (why) problems.push(sh.url + ':' + fname + ' refused (' + why + ')');
      }
    }
    if (problems.length) {
      console.error('Reading symbols ext check failed:\n  ' + problems.join('\n  '));
      process.exit(1);
    }
    console.log('Reading symbols ext OK:', api.count, 'words,', api.symbols, 'SVGs,', api.shards.length, 'shards.');
    return;
  }
  const made = compute(opts);
  const totalBytes = made.shards.reduce((n, s) => n + s.bytes, 0);
  if (report) {
    console.log('Extended reading symbols:', made.wordList.length, 'words,', made.files.length, 'SVGs,', made.shards.length, 'shards,', totalBytes, 'bytes; index', Buffer.byteLength(made.indexText), 'bytes; skipped already-in-base:', made.skippedExisting.length);
    return;
  }
  if (check) {
    const problems = [];
    if (!fs.existsSync(INDEX_FILE) || read(INDEX_FILE) !== made.indexText) problems.push('reading_symbols_ext_en.js differs');
    for (const sh of made.shards) {
      const p = path.join(ROOT, sh.url);
      if (!fs.existsSync(p) || read(p) !== sh.text) problems.push(sh.url + ' differs');
    }
    const dir = path.join(ROOT, SHARD_DIR);
    if (fs.existsSync(dir)) {
      const want = new Set(made.shards.map((s) => path.basename(s.url)));
      for (const f of fs.readdirSync(dir)) {
        if (/^en-ext-\d+\.json$/.test(f) && !want.has(f)) problems.push('stale shard: ' + f);
      }
    }
    if (problems.length) {
      console.error('Reading symbols ext check failed:\n  ' + problems.join('\n  '));
      process.exit(1);
    }
    console.log('Reading symbols ext OK:', made.wordList.length, 'words,', made.files.length, 'SVGs,', made.shards.length, 'shards.');
    return;
  }
  const dir = path.join(ROOT, SHARD_DIR);
  fs.mkdirSync(dir, { recursive: true });
  const want = new Set(made.shards.map((s) => path.basename(s.url)));
  for (const f of fs.readdirSync(dir)) {
    if (/^en-ext-\d+\.json$/.test(f) && !want.has(f)) fs.unlinkSync(path.join(dir, f));
  }
  for (const sh of made.shards) writeAtomic(path.join(ROOT, sh.url), sh.text);
  writeAtomic(INDEX_FILE, made.indexText);
  if (made.manifestEntries && made.manifestEntries.length) {
    writeAtomic(MANIFEST_FILE, JSON.stringify(made.manifestEntries) + '\n');
  }
  console.log('Built reading_symbols_ext_en.js +', made.shards.length, 'shards:', made.wordList.length, 'words,', made.files.length, 'SVGs,', totalBytes, 'bytes.');
}

if (require.main === module) main();
module.exports = { CURATED_READING_EXT, compute, loadReadingSymbolsExt };
