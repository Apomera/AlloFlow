#!/usr/bin/env node
/**
 * Build the lazy local recordings, the matching sound index and student CSS.
 * The last two are embedded in the engine so its single-file export works
 * identically without a network, a separate stylesheet or a DI script.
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
const STATIC_CUES_FILE = path.join(__dirname, 'story_trail_static_cues_en.json');
const COMPANION_CLIPS_FILE = path.join(__dirname, 'story_trail_companion_en.json');
const BIOME_NOTES_FILE = path.join(__dirname, 'story_trail_biome_notes_en.json');
const WAVE6_CUES_FILE = path.join(__dirname, 'story_trail_wave6_cues_en.json');
const WAVE7_CUES_FILE = path.join(__dirname, 'story_trail_wave7_cues_en.json');
const BADGES_GOALS_FILE = path.join(__dirname, 'story_trail_badges_goals_en.json');
const READ4_9_FILE = path.join(__dirname, 'story_trail_read4_9_en.json');
const PASSAGES_EXT_FILE = path.join(__dirname, 'story_trail_passages_ext_en.json');
const PASSAGES_Q_EXT_FILE = path.join(__dirname, 'story_trail_passages_q_ext_en.json');
const GLOSSARY_EXT_FILE = path.join(__dirname, 'story_trail_glossary_ext_en.json');
const LISTENING_EXT_MATH_SENT_FILE = path.join(__dirname, 'story_trail_listening_ext_math_sent_en.json');
const LISTENING_EXT_QUESTIONS_FILE = path.join(__dirname, 'story_trail_listening_ext_questions_en.json');
const READING_TIPS_FILE = path.join(__dirname, 'story_trail_reading_tips_en.json');
const BOOK_BLURBS_FILE = path.join(__dirname, 'story_trail_book_blurbs_en.json');
const COTTAGE_GUIDES_FILE = path.join(__dirname, 'story_trail_cottage_guides_en.json');
const GARDEN_AUDIO_FILE = path.join(__dirname, 'story_trail_garden_en.json');
const VOCAB_EXTRA_FILE = path.join(__dirname, 'story_trail_vocab_extra_en.json');
const VOCAB_APPLY_FILE = path.join(__dirname, 'story_trail_vocab_apply_en.json');
const COGNATES_FILE = path.join(__dirname, 'story_trail_cognates_en.json');
const TOOL_COACH_FILE = path.join(__dirname, 'story_trail_tool_coach_en.json');
const RIDDLES_FILE = path.join(__dirname, 'story_trail_riddles_en.json');
const GLOSSARY_FILE = path.join(__dirname, 'story_trail_glossary_en.json');
const MORPHEMES_FILE = path.join(__dirname, 'story_trail_morphemes_en.json');
const MOUTH_EXT_FILE = path.join(__dirname, 'story_trail_mouth_ext_en.json');
const SYL_FAMILY_FILE = path.join(__dirname, 'story_trail_syl_family_en.json');
const STRATEGY_TIPS_FILE = path.join(__dirname, 'story_trail_strategy_tips_en.json');
const CHEERS_FILE = path.join(__dirname, 'story_trail_cheers_en.json');
const OUT_FILE = path.join(ROOT, 'packets_story_trail_kokoro_bank.js');
const dictionary = require('../word_sounds_phonemes_en.js');
const syllableTable = require('../syllable_table_en.js');
// Reviewed classroom additions, drawn from our Word Sounds recording index.
// Selection informed by CYP-LEX, ages 7–9, Korochkina et al. (2024),
// https://doi.org/10.1177/17470218241229694 (CC BY 4.0). This is a subset
// selected and supplemented for teaching, with no frequency data included.
const classroomWords = require('./story_trail_words_en.json');
// Explicit relationships only. A final string of letters is not enough
// to call something an ending (bed, thing), or to infer a verb (singed).
const verbFamilies = require('./story_trail_verbs_en.json');
const PACK_COUNT = 10;
// Keep starter lessons together, independent of the alphabetical word packs.
const SUPPORT_PACK = 8;
// Keep these legacy recordings available for explicit teacher choices, but
// out of generated alternatives. Mirrors the Word Sounds first-pass filter.
const skipAutomatic = new Set('ben brat choke dan drown fat hate knob lice moan scat shot slit spit thigh'.split(' '));
const teach = require('../packets_sound_teach_lines_en.js');
const di = require('../packets_di_example_builder.js');
const core = new Function(fs.readFileSync(path.join(ROOT, 'word_sounds_core.js'), 'utf8') + '; return createWordSoundsCore();')();
const MATH_WORDS = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen ' +
  'twenty thirty forty fifty sixty seventy eighty ninety hundred thousand negative plus minus times divided by equals').split(' ');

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
  'inst_missing_letter',
  'inst_segmentation',
  'inst_syllable_blending',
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
  unpredictable: 'morph_ex_7_un_predict_able',
  reconstruction: 'morph_ex_8_re_construct_ion',
  transportation: 'morph_ex_9_trans_port_ation',
  disagreement: 'morph_ex_10_dis_agree_ment',
  invisible: 'morph_ex_11_in_vis_ible',
  renewable: 'morph_ex_12_re_new_able',
  autobiography: 'morph_ex_13_auto_bio_graph_y',
  microscope: 'morph_ex_14_micro_scope',
  thermometer: 'morph_ex_15_thermo_meter',
  chronological: 'morph_ex_16_chrono_log_ical',
  beneficial: 'morph_ex_17_bene_fic_ial',
  contradict: 'morph_ex_18_contra_dict',
};

const AUDIO_URI_RE = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i;

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
}

function isAudioUri(val) {
  return typeof val === 'string' && AUDIO_URI_RE.test(val.trim());
}

const COMPARISON_WORDS = [
  'looked', 'filled', 'added', 'hats', 'bags', 'buses', 'key', 'sock', 'gift', 'jet', 'rope', 'round', 'green', 'red', 'day', 'quit', 'wax',
];
const EXTRA_VOICE_WORDS = [
  // Common classroom words and the people, places and actions along the trail.
  'fruit', 'through', 'thought', 'enough', 'ghost', 'school', 'teacher', 'library', 'science', 'turtle',
  'orange', 'sugar', 'heart', 'glass', 'music', 'street', 'flower', 'because', 'whole', 'enjoy',
  'measure', 'should', 'friend', 'very', 'where', 'these', 'why', 'most', 'little', 'together',
  'nothing', 'circle', 'birds', 'crates', 'orchard', 'village', 'wonder', 'campfire', 'answer', 'total',
  'equal', 'double', 'difference', 'product', 'multiply', 'subtract', 'even', 'odd', 'greater', 'less',
  'queen', 'middle', 'wrong', 'count', 'says', 'dear', 'quiet', 'happy', 'afternoon', 'welcome',
  'clover', 'bunny', 'otter', 'sky', 'letter', 'example', 'lesson', 'story', 'year', 'season',
  'poor', 'place', 'behind', 'purple', 'family', 'idea', 'talk', 'begin', 'told', 'kitchen',
  'noise', 'sure',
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
  'knock', 'write', 'knee', 'wrap', 'wren', 'lamb', 'thumb', 'comb', 'knot', 'knit', 'knob', 'gnaw', 'knife', 'gnash',
  'bridge', 'stitch', 'spoon', 'goose', 'rocket', 'jacket', 'dress', 'cliff', 'grass', 'buzz', 'off', 'mess', 'key', 'sign',
];

function extractStoryTrailWords(coreWords, shardWords) {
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
  const support = new Set(EXTRA_VOICE_WORDS);
  for (const id of Object.keys(api.TRAIL_BOOKS)) {
    api.storyTokens(id).filter(w => w !== 'a' && w !== 'i').forEach(add);
  }
  // Include the selected book's words with other optional reading support.
  // Neither a new topic nor a new ending should force loading all packs.
  api.soundStoryWords('all').filter(w => w !== 'i' && w !== 'a').forEach(w => support.add(w));
  for (const [focus, line] of Object.entries(api.TRAIL_LINES)) {
    const tokens = line.toLowerCase().match(/[a-z'-]+/g);
    if (!tokens.includes(focus)) throw new Error('Read-back does not contain its focus word: ' + focus);
    add(focus);
    tokens.filter(w => w !== 'i' && w !== 'a').forEach(w => support.add(w));
  }
  for (const entries of [api.DEFAULT_VOCAB_ENTRIES, api.ACADEMIC_VOCAB_ENTRIES, api.MORPH_VOCAB_ENTRIES, api.ROOT_VOCAB_ENTRIES]) {
    for (const entry of entries) {
      const reading = api.vocabularyReading(entry.word);
      if (!reading) continue;
      reading.words.filter(w => w !== 'a' && w !== 'i').forEach(w => support.add(w));
    }
  }
  Object.keys(VOCAB_DI_CLIPS).forEach(add);
  Object.keys(PHONICS_SENTENCE_CLIPS).forEach(add);
  Object.keys(MORPH_EXPLAIN_CLIPS).forEach(add);
  Object.values(teach.LINES).forEach(line => add(line.key));
  MATH_WORDS.forEach(add);
  COMPARISON_WORDS.forEach(add);
  const primary = new Set(words);
  support.forEach(add);
  Object.keys(coreWords).forEach(add);
  di.LEXICON.filter(w => coreWords[w] || shardWords[w]).forEach(add);
  if (new Set(classroomWords).size !== classroomWords.length) throw new Error('Duplicate classroom word');
  for (const w of classroomWords) {
    if (!/^[a-z]+$/.test(w) || Object.hasOwn(Object.prototype, w) || skipAutomatic.has(w)) throw new Error('Check classroom word ' + w);
    add(w);
  }
  for (const [topic, list] of Object.entries(api.CLASSROOM_TOPICS)) {
    const group = list.split(' ');
    if (!topic || new Set(group).size !== group.length) throw new Error('Check topic ' + topic);
    for (const w of group) {
      if (!/^[a-z]+$/.test(w) || w in Object.prototype || skipAutomatic.has(w)) throw new Error('Check topic word ' + w);
      add(w);
    }
  }
  const forms = new Set();
  for (const [base, related] of Object.entries(verbFamilies)) {
    if (!related.length || related.length > 2) throw new Error('Check word family ' + base);
    // A single changed ending should not need another alphabetical pack.
    // Keep every family used by read-back lessons with the sentence words.
    const family = [base, ...related];
    if (family.some(w => Object.hasOwn(api.TRAIL_LINES, w))) family.forEach(w => support.add(w));
    for (const w of family) {
      if (!/^[a-z]+$/.test(w) || w in Object.prototype || skipAutomatic.has(w) || forms.has(w)) throw new Error('Check verb ' + w);
      forms.add(w);
      add(w);
    }
  }
  return { targetWords: Array.from(words).sort(), primary, support };
}

// Reviewed print divisions and the shorter pronunciation used by the
// recording in words such as bubbling and listening. These are spelling
// divisions paired with sound sequences, not a universal accent rule.
const reducedEndings = new Set([
  'bubbling','circling','dangling','dazzling','giggling','grumbling','huddling','mumbling','puzzling','ruffling',
  'rumbling','scrambling','settling','struggling','stumbling','trembling','tumbling','wobbling','wrinkling','listening'
]);
const reviewedParts = {};
for (const row of [
  'ad.just ad.just.ed ad.just.ing an.to.nym a.round ar.range ar.ranged ar.rang.ing ar.ray',
  'cam.era dif.ference dif.ferenc.es dif.ferent fav.orite',
  'bur.row cat.e.go.ry dif.ferent.ly e.vap.o.ra.tion in.terest in.terest.ed in.terest.ing',
  'nat.ural nat.ural.ly per.im.e.ter sep.arate sev.eral tem.pera.ture time.line vege.ta.ble vege.ta.bles wet.land',
  'ar.riv.al ar.rive ar.rived ar.riv.ing bath.mat be.loved be.yond',
  'book.bag bub.bling cas.tle cen.tu.ry cho.rus cir.cling corn.flake',
  'cor.ri.dor cur.rent dan.gling daz.zling dec.o.rate dec.o.rat.ed dec.o.rat.ing',
  'desk.top di.rect di.rec.tion di.rec.tions di.rect.ly eer.ie ev.ery',
  'ev.ery.bod.y ev.ery.thing ex.pres.sion fair.y.tale fish.tail fur.ry gig.gling',
  'gi.raffe glo.ri.ous gold.mine grum.bling gum.drop hand.print his.to.ry',
  'home.grown ho.ri.zon hot.dog hud.dling hur.ried hur.ried.ly hur.ry',
  'hur.ry.ing im.pres.sion liq.uids lis.ten lis.tened lis.tening lit.ter.bug',
  'love.bug lunch.box mem.o.ries mem.o.ry milk.shake min.i.van mis.sion',
  'mon.o.rail mum.bling mus.cle mus.cles oc.cur.ring of.ten or.gan.i.sm',
  'o.rig.i.nal per.mis.sion pro.fes.sion.al puz.zling rhy.thm road.map roof.top',
  'ra.ti.o prep.o.si.tion wor.ried dia.mond ex.cit.ed av.erage',
  'ruf.fling rum.bling rus.tling sand.pit scram.bling scur.ried scur.ry',
  'scur.ry.ing sea.horse sep.a.rat.ed set.tling shut.ter.bug stink.bug stir.ring',
  'sto.ries sto.ry strug.gling stum.bling sur.round sur.round.ed sur.round.ing',
  'tail.light thing.a.ma.jig time.zone tree.house trem.bling tum.bling vic.to.ry',
  'wea.ry whis.tle whis.tled whis.tling white.board wob.bling wrin.kling'
]) {
  for (const spelling of row.split(' ')) {
    const parts = spelling.split('.');
    reviewedParts[parts.join('')] = parts;
  }
}

function soundIndex(words, phonemes) {
  const spellings = {};
  const syllables = {};
  const source = fs.readFileSync(ENGINE_FILE, 'utf8');
  const partsBlock = source.match(/var SYLLABLE_PARTS = (\{[\s\S]*?\n  \});/);
  if (!partsBlock) throw new Error('Missing manual syllable parts');
  const manual = Function('return ' + partsBlock[1])();
  const divisions = {};
  const vowels = new Set('a e i o u ay ee ie oa oo oo_short oy ow aw ar or er ir ur air ear schwa'.split(' '));
  const syllableBank = readJson(path.join(ROOT, 'audio_bank_syllables.json')).clips;
  // Pick the sense spoken by the standalone clip for ambiguous words.
  const prefer = {
    record: 'r e k er d', decrease: 'd ee k r ee s', recess: 'r ee s e s',
    unit: 'y oo n i t', schedule: 's k e j oo l', peanut: 'p ee n u t',
    address: 'schwa d r e s', artist: 'ar t i s t', dentist: 'd e n t i s t',
    digit: 'd i j i t', average: 'a v r i j',
    jacket: 'j a k i t', packet: 'p a k i t', units: 'y oo n i t s',
    // Match these recordings, including their reduced syllables. Other
    // dialects and other senses of a word can sound different.
    accent: 'a k s e n t', accept: 'schwa k s e p t', accepted: 'schwa k s e p t e d',
    accepting: 'schwa k s e p t i ng', adventure: 'schwa d v e n ch ur', advice: 'schwa d v ie s',
    ancient: 'ay n sh schwa n t', concrete: 'k o n k r ee t',
    detail: 'd ee t ay l', details: 'd ee t ay l z', mascot: 'm a s k o t',
    really: 'r ee l ee', report: 'r i p or t', reported: 'r i p or t e d', reporting: 'r i p or t i ng',
    sometimes: 's u m t ie m z', stronger: 's t r o ng g er', syrup: 's i r schwa p',
    translate: 't r a n s l ay t', umbrella: 'u m b r e l schwa', unfair: 'u n f air',
    update: 'u p d ay t', upright: 'u p r ie t', upset: 'u p s e t', without: 'w i dh ow t',
    read: 'r ee d', wind: 'w i n d', lead: 'l ee d', rabbit: 'r a b i t', liquid: 'l i k w i d',
    // These are the readings in the stand-alone clips. In particular
    // "lives" is the plural of life and "tears" are on a cheek.
    tears: 't ear z', lives: 'l ie v z', leaped: 'l ee p t', route: 'r ow t',
    with: 'w i th', yours: 'y or z',
    tear: 't ear', bow: 'b oa', putting: 'p oo_short t i ng', suspect: 's u s p e k t',
    every: 'e v r ee', liquids: 'l i k w i d z', direct: 'd i r e k t'
  };
  // Keep the vowel of the recorded base when adding the ending.
  const teachingForms = {
    // The current takes use these variants, absent from the source table.
    apricots: 'ay p r schwa k o t s', umbrellas: 'u m b r e l schwa z', toothbrush: 't oo th b r u sh',
    corridor: 'k or schwa d or', exit: 'e k s i t', houses: 'h ow z i z',
    miniature: 'm i n i ch ur', opposite: 'o p schwa s i t', pentagon: 'p e n t schwa g schwa n',
    shone: 'sh o n', tour: 't or', sure: 'sh or', blouse: 'b l ow z',
    array: 'schwa r ay', perimeter: 'p schwa r i m schwa t er',
    preposition: 'p r e p schwa z i sh schwa n', correct: 'k schwa r e k t', subject: 's u b j e k t',
    replaying: 'r ee p l ay i ng', growling: 'g r ow l i ng',
    called: 'k aw l d', calling: 'k aw l i ng', falling: 'f aw l i ng',
    around: 'schwa r ow n d', arrange: 'schwa r ay n j', arranged: 'schwa r ay n j d',
    arranging: 'schwa r ay n j i ng', arrival: 'schwa r ie v schwa l', arrive: 'schwa r ie v',
    arrived: 'schwa r ie v d', arriving: 'schwa r ie v i ng', beyond: 'b ee y o n d',
    giraffe: 'j schwa r a f', horizon: 'h schwa r ie z schwa n', monorail: 'm o n schwa r ay l',
    original: 'schwa r i j schwa n schwa l', surround: 's schwa r ow n d', surrounded: 's schwa r ow n d e d',
    surrounding: 's schwa r ow n d i ng', stinkbug: 's t i ng k b u g', direction: 'd i r e k sh schwa n',
    directions: 'd i r e k sh schwa n z', directly: 'd i r e k t l ee'
  };
  // These spellings need word-specific groupings. Keep the pronunciation
  // checked against the dictionary and reuse the same tiles for syllables.
  const specialTiles = {
    camera: 'c:k a m e:_ r a:schwa', favorite: 'f a:ay v or:r i:schwa te:t',
    different: 'd i ff:f e:_ r e:schwa n t', difference: 'd i ff:f e:_ r e:schwa n ce:s',
    differences: 'd i ff:f e:_ r e:schwa n c:s e:schwa s:z',
    herb: 'h:_ er b', sure: 's:sh ur:or e:_',
    iron: 'i:ie ro:er n', ratio: 'r a:ay t:sh i:ee o:oa', diamond: 'd ia:ie m o:schwa n d',
    worried: 'w orr:er ie:ee d', excited: 'e:i x:k c:s i:ie t e d',
    natural: 'n a t:ch ur:r a:schwa l', naturally: 'n a t:ch ur:r a:schwa ll:l y:ee',
    separate: 's e pa:p r a:schwa te:t'
  };
  // In this model the extra syllable after /t/ and /d/ has a quick /ɪ/,
  // as in waited. The dictionary uses the vowel of bed for this ending.
  // Limit the correction to reviewed forms. Keep red, bed and fed intact.
  const pastForms = new Set(Object.values(verbFamilies).flat().filter(w => w.endsWith('ed')));
  for (const w of ['deserted', 'excited', 'hesitated', 'protested', 'separated', 'suspected', 'unexpected']) pastForms.add(w);
  const byWord = {};
  const compounds = [];
  for (const word of Object.keys(words)) {
    const variants = teachingForms[word] ? [teachingForms[word].split(' ')] : dictionary.lookup(word);
    const tilesForWord = specialTiles[word] && specialTiles[word].split(' ');
    const target = tilesForWord && tilesForWord.map(t => t.split(':').pop()).filter(k => k !== '_').join(' ');
    const mapped = tilesForWord ? variants.find(v => v.join(' ') === target) : (reducedEndings.has(word)
      ? variants.find(v => !v.includes('schwa') && core.soundAnalysis(word, v).chunks)
      : variants.find(v => v.join(' ') === prefer[word]) || variants.find(v => core.soundAnalysis(word, v).chunks));
    if (!mapped || mapped.some(k => !phonemes[k])) throw new Error('Missing sound alignment for ' + word);
    const sounds = pastForms.has(word) && ['t','d'].includes(mapped.at(-3)) && mapped.at(-2) === 'e' && mapped.at(-1) === 'd'
      ? mapped.slice(0, -2).concat('i', 'd') : mapped;
    byWord[word] = sounds;
    let offset = 0, soundAt = 0;
    const chunks = tilesForWord ? tilesForWord.map(tile => {
      const text = tile.split(':')[0], at = offset, start = soundAt;
      const size = tile.endsWith(':_') ? 0 : 1;
      offset += text.length;
      soundAt += size;
      return { text, at, start, size };
    }) : core.soundAnalysis(word, sounds).chunks;
    if (!chunks) throw new Error('Check recorded pronunciation for ' + word);
    const tiles = [];
    for (const chunk of chunks) {
      const spelling = chunk.silentE ? chunk.text.slice(0, -1) : chunk.text;
      const labels = chunk.size ? sounds.slice(chunk.start, chunk.start + chunk.size).join('+') : '_';
      tiles.push(spelling === labels ? spelling : spelling + ':' + labels);
      if (chunk.silentE) tiles.push('e:_');
    }
    if (tiles.map(t => t.split(':')[0]).join('') !== word) throw new Error('Spelling mismatch for ' + word);
    spellings[word] = tiles.join(' ');
    const candidate = syllableTable.lookup(word);
    const parts = manual[word] || reviewedParts[word] || (candidate && !candidate.check && candidate.parts.length > 1 ? candidate.parts : null);
    if (parts) {
      // Use only units attested in the word. Never sound out an isolated
      // syllable with a different vowel or say a doubled letter twice.
      const ends = parts.map((_, i) => parts.slice(0, i + 1).join('').length);
      const groups = parts.map(() => []);
      let splitSpelling = false;
      for (const chunk of chunks) {
        // In ad·just and mis·sion the sound shared by the letters starts
        // the second syllable. Keep it whole on both playback paths.
        const at = chunk.at + (chunk.text === 'dj' || chunk.text === 'ssi' ? 1 : 0);
        const group = ends.findIndex(end => at < end);
        if (group < 0) throw new Error('Invalid syllable boundary ' + word);
        // A doubled letter can straddle a print division (rab·bit) but
        // contributes only one sound. Never break a digraph in a new card.
        if (chunk.at + chunk.text.length > ends[group] && !/^([a-z])\1$/.test(chunk.text)) splitSpelling = true;
        const labels = sounds.slice(chunk.start, chunk.start + chunk.size);
        // liq·uid splits qu between /k/ and /w/. This does not apply to
        // two letters spelling one sound, like the bb in rab·bit.
        if (chunk.size === chunk.text.length && chunk.size > 1) {
          labels.forEach((label, i) => groups[ends.findIndex(end => chunk.at + i < end)].push(label));
        } else groups[group].push(...labels);
      }
      if (parts.join('') !== word) throw new Error('Incorrect syllable spelling ' + word);
      const aligned = groups.every(group => group.filter(k => vowels.has(k)).length === 1);
      if (reviewedParts[word]) {
        if (!aligned) throw new Error('Invalid reviewed division ' + word);
        divisions[word] = parts.join(' ');
      } else if (!manual[word]) {
        if (splitSpelling || !aligned) continue;
        divisions[word] = parts.join(' ');
      } else if (!aligned) throw new Error('Review syllables in ' + word);
      if (parts.length === 2 && !splitSpelling) compounds.push({parts, groups});
      groups.forEach(group => {
        const key = group.join('_');
        if (group.length > 1 && isAudioUri(syllableBank[key])) syllables[key] = syllableBank[key];
      });
    }
  }
  // A verb and its homograph may have different vowels. Accept only the
  // reviewed reduction before -ing or an unchanged base pronunciation.
  const comparable = keys => keys.map(k => /^(ir|ur)$/.test(k) ? 'er' : k).join(' ');
  for (const [base, forms] of Object.entries(verbFamilies)) {
    const last = byWord[base].at(-1);
    const past = ['t','d'].includes(last) ? ['i','d'] : ['p','k','s','sh','ch','f','th'].includes(last) ? ['t'] : ['d'];
    for (const form of forms) {
      const suffix = form.endsWith('ing') ? ['i','ng'] : past;
      const stem = byWord[base].slice();
      if (reducedEndings.has(form)) {
        if (stem.at(-2) !== 'schwa' || !['n','l'].includes(last)) throw new Error('Unexpected reduction ' + base);
        stem.splice(-2, 1);
      }
      if (!/(?:ed|ing)$/.test(form) || comparable(stem.concat(suffix)) !== comparable(byWord[form])) {
        throw new Error('Mismatched base and ending for ' + base + ' → ' + form);
      }
    }
  }
  // When a printed part of a two-part word is itself recorded (rain in
  // raincoat), reuse the natural take only if every phoneme matches.
  // Keep the dedicated syllable takes first. Skip reduced or ambiguous
  // readings, split spellings and words with corrected vowel recordings.
  const pieces = new Map();
  for (const { parts, groups } of compounds) {
    if (!parts.every((part, i) => part.length > 1 && byWord[part] && !skipAutomatic.has(part) &&
        !groups[i].includes('schwa') && !groups[i].includes('oy') &&
        dictionary.lookup(part).length === 1 && groups[i].join(' ') === byWord[part].join(' '))) continue;
    parts.forEach((part,i) => {
      const key = groups[i].join('_');
      if (groups[i].length < 2 || syllables[key] || pieces.has(key)) return;
      pieces.set(key, part);
    });
  }
  for (const [key, part] of pieces) syllables[key] = words[part];
  return { spellings, syllables, divisions };
}

function renderEngine(src, spellings, sentences, divisions, scripts) {
  const license = fs.readFileSync(path.join(ROOT, 'word_sounds_phonemes_en.js'), 'utf8').match(/\/\*![\s\S]*?\*\//)[0];
  const lines = Object.entries(spellings).map(([w, spec]) => JSON.stringify(w) + ':' + JSON.stringify(spec));
  const rows = [];
  for (let i = 0; i < lines.length; i += 6) rows.push('    ' + lines.slice(i, i + 6).join(', '));
  const index = [
    '  // BEGIN generated sound index',
    '  // Generated by dev-tools/build_story_trail_kokoro_bank.cjs from the Word Sounds dictionary.',
    license,
    '  var TRAIL_SPELLINGS = {\n' + rows.join(',\n') + '\n  };',
    '  // ' + syllableTable.source.moby + '. Verified against the sound mapping.',
    '  var TRAIL_DIVISIONS = ' + JSON.stringify(divisions, null, 2).replace(/\n/g, '\n  ') + ';',
    '  var SOUND_GUIDES = ' + JSON.stringify(teach.LINES, null, 2).replace(/\n/g, '\n  ') + ';',
    '  var RECORDED_LINES = ' + JSON.stringify(sentences, null, 2).replace(/\n/g, '\n  ') + ';',
    '  var LISTENING_TEXT = ' + JSON.stringify(scripts, null, 2).replace(/\n/g, '\n  ') + ';',
    '  var TRAIL_EXACT_SEARCH = ' + JSON.stringify([...skipAutomatic]) + ';',
    '  var TRAIL_REDUCED_ENDINGS = ' + JSON.stringify([...reducedEndings]) + ';',
    '  var TRAIL_VERBS = ' + JSON.stringify(verbFamilies, null, 2).replace(/\n/g, '\n  ') + ';',
    '  var TRAIL_LEXICON = ' + JSON.stringify(di.LEXICON.filter(w => spellings[w] && !skipAutomatic.has(w)).join(' ')) + ".split(' ');",
    '  // END generated sound index',
  ].join('\n');
  // Story settings travel in each lesson. Keep the assignment editor and
  // teacher-only preview styles on the setup page, alongside their tools.
  const css = fs.readFileSync(path.join(ROOT, 'packets-story-trail.css'), 'utf8')
    .replace(/^\/\* BEGIN teacher tools \*\/[\s\S]*?^\/\* END teacher tools \*\//gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
  if (/<\/style|@import/i.test(css)) throw new Error('Unsafe offline stylesheet');
  const studentCss = '    // BEGIN generated student CSS\n    var css = ' + JSON.stringify(css) + ';\n    // END generated student CSS';
  const replaceBlock = (text, name, value) => {
    const re = new RegExp('^ +// BEGIN generated ' + name + '[\\s\\S]*?// END generated ' + name, 'gm');
    if ((text.match(re) || []).length !== 1) throw new Error('Missing or duplicated generated ' + name);
    return text.replace(re, () => value);
  };
  return replaceBlock(replaceBlock(src, 'sound index', index), 'student CSS', studentCss);
}

// Keep the boundaries tied to the reviewed recordings. The engine can
// replay one sentence without carrying a second set of spoken files.
function verifyPassageFrames(id, clip) {
  const approved = {
    read1: '123967d451dd95f87567f8f7fbd8589ff1b82a828705db9eae2ab946a4c98831',
    read2: 'bf20162037b1943beadf8a1194e754f67bf91da9cb3d07e3581ce3d6dbbf92b9',
    read3: 'cc5090f3c292387d67977c7fe92b6b688ecc4b2c8c648a42f760ab6cfb768f98'
  };
  const bytes = Buffer.from(clip.split(',')[1], 'base64');
  if (require('node:crypto').createHash('sha256').update(bytes).digest('hex') !== approved[id]) {
    throw new Error('Review the sentence timings in ' + id);
  }
  const api = require(ENGINE_FILE);
  const pieces = api.listeningTask(id).data.marks.map((_, i) => {
    const uri = api.echoClip(id, i, clip);
    if (!uri) throw new Error('Missing sentence in ' + id);
    const part = Buffer.from(uri.split(',')[1], 'base64');
    for (let j = 0; j < part.length; j += 144) {
      if (part[j] !== 0xff || part[j+1] !== 0xf3 || part[j+2] !== 0x64) throw new Error('Review frame in ' + id);
    }
    return part;
  });
  if (!Buffer.concat(pieces).equals(bytes.subarray(id === 'read2' ? 0 : 237))) {
    throw new Error('Incomplete passage cuts in ' + id);
  }
}

// Keep transcriptions paired with the project's natural speech. Passage 2
// ends after "repeat the line." The final source sentence confuses direction
// relative to the sun with direction toward it. See NC State Extension
// https://content.ces.ncsu.edu/honey-bee-dance-language
function listeningLibrary(raw) {
  const clips = {}, scripts = {};
  const existingPackPath = path.join(ROOT, 'packets_story_trail_listening.js');
  let existingListening = {};
  if (fs.existsSync(existingPackPath)) {
    try {
      const loaded = require(existingPackPath);
      if (loaded && loaded.listening && typeof loaded.listening === 'object') existingListening = loaded.listening;
    } catch (_) {}
  }
  function add(id, key) {
    const source = raw.directions[key], meta = raw.metadata[key];
    if (!meta || !meta.text) throw new Error('Check narration ' + key);
    let text = meta.text.trim();
    if (id === 'read2') {
      text = text.split(' The angle of her dance')[0];
      if (!text.endsWith('repeat the line.')) throw new Error('Honeybee transcript changed');
    }
    let clip = '';
    if (isAudioUri(source) && meta.voice === 'Aoede') {
      clip = source;
      if (id === 'read2') {
        const bytes = Buffer.from(source.split(',')[1], 'base64');
        const hash = require('node:crypto').createHash('sha256').update(bytes).digest('hex');
        if (hash !== 'cae3ce59839931c226d49add81f45beae1653db11ac7222fc3ddccce44b825a6') {
          throw new Error('Review the honeybee excerpt and its audio boundary');
        }
        // 24 kHz mono CBR. Drop the ID3 and Info duration header. Copy whole
        // 144-byte frames into the silence between 24.28 and 25.05 seconds.
        const end = 237 + 1029 * 144;
        if (bytes[237] !== 255 || bytes[end] !== 255) throw new Error('Honeybee frame boundary changed');
        clip = 'data:audio/mpeg;base64,' + bytes.subarray(237, end).toString('base64');
      }
    } else if (isAudioUri(existingListening[id])) {
      // Preserve reviewed Story Trail Aoede clips when audio_bank_di_teach.json upgrades DI Studio clips to another voice (e.g. Kore).
      clip = existingListening[id];
    } else {
      throw new Error('Check narration ' + key);
    }
    if (/^read[1-3]$/.test(id)) verifyPassageFrames(id, clip);
    clips[id] = clip;
    scripts[id] = text;
  }
  for (let i=1; i<=3; i++) add('read' + i, 'fluency_passage_' + i);
  for (const [label, prefix, n] of [['math','wp_story_',12],['sentence','sent_stem_',9]]) {
    for (let i=1; i<=n; i++) {
      const keys = Object.keys(raw.directions).filter(k => k.startsWith(prefix + i + '_'));
      if (keys.length !== 1) throw new Error('Missing or duplicate ' + prefix + i);
      add(label + i, keys[0]);
    }
  }
  for (const kind of ['combine','compare','change','equal_groups']) add(kind, 'wp_' + kind);
  return { clips, scripts };
}

// Edited vowel intervals refer to the source takes and the bank's own
// isolated /oy/. Stop on a new recording so it gets a listening review.
function applyReviewedGlides(words, phonemes, spellings) {
  const edits = readJson(path.join(ROOT, 'dev-tools', 'story_trail_oy_en.json'));
  const sha = uri => require('node:crypto').createHash('sha256')
    .update(Buffer.from(uri.split(',')[1], 'base64')).digest('hex');
  if (sha(phonemes.oy) !== edits.reference) throw new Error('The oy reference recording changed');
  const credits = {};
  for (const [word, entry] of Object.entries(edits.words)) {
    if (!words[word] || sha(words[word]) !== entry.original || !isAudioUri(entry.audio) ||
        !spellings[word].split(' ').some(tile => tile.split(':').pop() === 'oy')) {
      throw new Error('Review the oi/oy recording for ' + word);
    }
    words[word] = entry.audio;
    credits[word] = 'Kokoro af_heart · vowel adjusted against the local oy guide';
  }
  return credits;
}

// A bank key is the complete printed line. Fail the build if an edit
// creates a gap or leaves an obsolete take in an offline reading.
function readCompanionNarration() {
  const source = readJson(path.join(__dirname, 'story_trail_companion_en.json'));
  const lines = require(ENGINE_FILE).COMPANION_LINE_KEYS;
  const companion = {};
  for (const [line, key] of Object.entries(lines)) {
    const clip = source.clips[key];
    const note = source.meta[key];
    if (!isAudioUri(clip) || !clip.startsWith('data:audio/mpeg;base64,') || !note ||
        note.text !== line || note.bytes !== Buffer.from(clip.split(',')[1], 'base64').length) {
      throw new Error('Check the displayed line and recording for ' + key);
    }
    companion[key] = clip;
  }
  if (!Object.keys(companion).length || Object.keys(companion).length !== Object.keys(source.clips).length) {
    throw new Error('Companion recording inventory does not match Story Trail');
  }
  return companion;
}

function readNarration() {
  const scripts = require(ENGINE_FILE).narrationScripts();
  const result = {};
  for (const [name, lines] of Object.entries(scripts)) {
    const bank = readJson(path.join(__dirname, 'story_trail_' + name + '_en.json'));
    if (bank.voice !== 'en_US-amy-medium' || !bank.clips || !/^[a-f0-9]{64}$/.test(bank.modelSHA256)) {
      throw new Error('Check local narration source: ' + name);
    }
    for (const text of lines) {
      const marks = bank.marks && bank.marks[text];
      const clip = bank.clips[text];
      if (!Array.isArray(marks) || marks.length !== text.split(/\s+/).length || marks[0] !== 0 ||
          marks.some((ms,i) => !Number.isInteger(ms) || (i > 0 && ms <= marks[i-1]))) {
        throw new Error('Check word timings: ' + text);
      }
      if (!isAudioUri(clip) || !clip.startsWith('data:audio/mpeg;base64,') || clip.length < 2600) {
        throw new Error('Missing ' + name + ' recording: ' + text);
      }
    }
    if (lines.length !== Object.keys(bank.clips).length) throw new Error('Check unused ' + name + ' recordings');
    result[name] = bank.clips;
    result[name+'At'] = bank.marks;
  }
  return result;
}

function buildPayload() {
  const kokoroBank = readJson(KOKORO_BANK_FILE);
  const kokoroWords = kokoroBank && kokoroBank.words && typeof kokoroBank.words === 'object' ? kokoroBank.words : {};
  const shardIndex = readJson(SHARD_INDEX_FILE);
  const shardWordMap = shardIndex && shardIndex.words && typeof shardIndex.words === 'object' ? shardIndex.words : {};
  const { targetWords, primary, support } = extractStoryTrailWords(kokoroWords, shardWordMap);
  const rawDi = readJson(DI_BANK_FILE);
  const library = listeningLibrary(rawDi);
  let lastId, lastShard;

  const loadShard = (shardId) => {
    if (!shardId) return null;
    if (lastId === shardId) return lastShard;
    const filePath = path.join(SHARD_DIR, shardId + '.json');
    if (!fs.existsSync(filePath)) return null;
    const raw = readJson(filePath);
    lastId = shardId;
    lastShard = (raw && raw.words && typeof raw.words === 'object') ? raw.words : raw;
    return lastShard;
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
    if (w === 'replaying' && isAudioUri(rawDi.words[w])) words[w] = rawDi.words[w].trim();
    else missingWords.push(w);
  });

  const rawPhonemes = readJson(PHONEMES_FILE);
  const phonemes = {};
  Object.keys(rawPhonemes).sort().forEach((k) => {
    const key = String(k).trim().toLowerCase();
    if (isAudioUri(rawPhonemes[k])) phonemes[key] = rawPhonemes[k].trim();
  });

  const rawInstructions = readJson(INSTRUCTIONS_FILE);
  const { spellings, syllables, divisions } = soundIndex(words, phonemes);
  const glideEdits = applyReviewedGlides(words, phonemes, spellings);
  const letters = {}, guides = {};
  for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
    const clip = rawInstructions['letter_' + letter];
    if (!isAudioUri(clip)) throw new Error('Missing letter ' + letter);
    letters[letter] = clip;
  }
  const teachBank = readJson(path.join(ROOT, 'audio_bank_teach.json')).clips;
  for (const [label, line] of Object.entries(teach.LINES)) {
    if (!phonemes[label] || !isAudioUri(teachBank[line.say]) || !isAudioUri(teachBank[line.key])) throw new Error('Incomplete sound guide for ' + label);
    guides[label] = [teachBank[line.say], teachBank[line.key]];
  }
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

  const rawStaticCues = readJson(STATIC_CUES_FILE);
  const staticClips = rawStaticCues && rawStaticCues.clips && typeof rawStaticCues.clips === 'object' ? rawStaticCues.clips : {};
  Object.keys(staticClips).sort().forEach((k) => {
    if (isAudioUri(staticClips[k])) {
      cues[k] = staticClips[k].trim();
      cueVoices[k] = 'Gemini Aoede';
    } else {
      missingCues.push(k);
    }
  });

  const rawCompanion = readJson(COMPANION_CLIPS_FILE);
  const rawCompanionClips = rawCompanion && rawCompanion.clips && typeof rawCompanion.clips === 'object' ? rawCompanion.clips : {};
  const companion = {};
  const missingCompanion = [];
  Object.keys(rawCompanionClips).sort().forEach((k) => {
    if (isAudioUri(rawCompanionClips[k])) {
      companion[k] = rawCompanionClips[k].trim();
    } else {
      missingCompanion.push(k);
    }
  });
  const rawBiome = readJson(BIOME_NOTES_FILE);
  const rawBiomeClips = rawBiome && rawBiome.clips && typeof rawBiome.clips === 'object' ? rawBiome.clips : {};
  Object.keys(rawBiomeClips).sort().forEach((k) => {
    if (isAudioUri(rawBiomeClips[k])) {
      companion[k] = rawBiomeClips[k].trim();
    } else {
      missingCompanion.push(k);
    }
  });
  const rawWave6 = readJson(WAVE6_CUES_FILE);
  const rawWave6Clips = rawWave6 && rawWave6.clips && typeof rawWave6.clips === 'object' ? rawWave6.clips : {};
  Object.keys(rawWave6Clips).sort().forEach((k) => {
    if (isAudioUri(rawWave6Clips[k])) {
      companion[k] = rawWave6Clips[k].trim();
    } else {
      missingCompanion.push(k);
    }
  });
  const rawWave7 = readJson(WAVE7_CUES_FILE);
  const rawWave7Clips = rawWave7 && rawWave7.clips && typeof rawWave7.clips === 'object' ? rawWave7.clips : {};
  Object.keys(rawWave7Clips).sort().forEach((k) => {
    if (isAudioUri(rawWave7Clips[k])) {
      companion[k] = rawWave7Clips[k].trim();
    } else {
      missingCompanion.push(k);
    }
  });
  const rawBadgesGoals = readJson(BADGES_GOALS_FILE);
  const rawBadgesGoalsClips = rawBadgesGoals && rawBadgesGoals.clips && typeof rawBadgesGoals.clips === 'object' ? rawBadgesGoals.clips : {};
  Object.keys(rawBadgesGoalsClips).sort().forEach((k) => {
    if (isAudioUri(rawBadgesGoalsClips[k])) {
      companion[k] = rawBadgesGoalsClips[k].trim();
    } else {
      missingCompanion.push(k);
    }
  });

  const rawRead49 = readJson(READ4_9_FILE);
  const rawPassages = rawRead49 && rawRead49.passages && typeof rawRead49.passages === 'object' ? rawRead49.passages : {};
  const listeningExt = {};
  const missingRead49 = [];
  for (let ri = 4; ri <= 9; ri++) {
    const pid = 'read' + ri;
    const entry = rawPassages[pid];
    if (!entry || !Array.isArray(entry.clips) || !entry.clips.length || !entry.clips.every(isAudioUri)) {
      missingRead49.push(pid);
      continue;
    }
    listeningExt[pid] = {
      clips: entry.clips.map((u) => u.trim()),
      marks: Array.isArray(entry.marks) ? entry.marks : [],
      durationsMs: Array.isArray(entry.durationsMs) ? entry.durationsMs : [],
    };
  }
  const rawPassagesExt = readJson(PASSAGES_EXT_FILE);
  const rawPassExtMap = rawPassagesExt && rawPassagesExt.passages && typeof rawPassagesExt.passages === 'object' ? rawPassagesExt.passages : {};
  const passagesExt = {};
  const missingPassagesExt = [];
  for (let pri = 31; pri <= 45; pri++) {
    const pid = 'read' + pri;
    const entry = rawPassExtMap[pid];
    if (!entry || !Array.isArray(entry.clips) || !entry.clips.length || !entry.clips.every(isAudioUri)) {
      missingPassagesExt.push(pid);
      continue;
    }
    passagesExt[pid] = {
      clips: entry.clips.map((u) => u.trim()),
      marks: Array.isArray(entry.marks) ? entry.marks : [],
      durationsMs: Array.isArray(entry.durationsMs) ? entry.durationsMs : [],
    };
  }
  const rawPassagesQExt = readJson(PASSAGES_Q_EXT_FILE);
  const rawPassQClips = rawPassagesQExt && rawPassagesQExt.clips && typeof rawPassagesQExt.clips === 'object' ? rawPassagesQExt.clips : {};
  const rawPassQMarks = rawPassagesQExt && rawPassagesQExt.marks && typeof rawPassagesQExt.marks === 'object' ? rawPassagesQExt.marks : {};
  const passagesQuestionsExt = {};
  const passagesQuestionsExtAt = {};
  const missingPassagesQExt = [];
  Object.keys(rawPassQClips).forEach((sent) => {
    if (isAudioUri(rawPassQClips[sent])) {
      passagesQuestionsExt[sent] = rawPassQClips[sent].trim();
      if (Array.isArray(rawPassQMarks[sent])) passagesQuestionsExtAt[sent] = rawPassQMarks[sent];
    } else {
      missingPassagesQExt.push(sent);
    }
  });
  if (!Object.keys(passagesQuestionsExt).length) missingPassagesQExt.push('empty');

  const rawGlossaryExt = readJson(GLOSSARY_EXT_FILE);
  const rawGlossaryExtClips = rawGlossaryExt && rawGlossaryExt.clips && typeof rawGlossaryExt.clips === 'object' ? rawGlossaryExt.clips : {};
  const glossaryExt = {};
  const missingGlossaryExt = [];
  Object.keys(rawGlossaryExtClips).sort().forEach((k) => {
    if (isAudioUri(rawGlossaryExtClips[k])) {
      glossaryExt[k] = rawGlossaryExtClips[k].trim();
    } else {
      missingGlossaryExt.push(k);
    }
  });
  if (!Object.keys(glossaryExt).length) missingGlossaryExt.push('empty');
  const rawMathSentExt = readJson(LISTENING_EXT_MATH_SENT_FILE);
  const rawMathSentPassages = rawMathSentExt && rawMathSentExt.passages && typeof rawMathSentExt.passages === 'object' ? rawMathSentExt.passages : {};
  const expectedMathSentIds = [
    'math13', 'math14', 'math15', 'math16', 'math17', 'math18',
    'sentence10', 'sentence11', 'sentence12', 'sentence13', 'sentence14', 'sentence15',
  ];
  expectedMathSentIds.forEach((pid) => {
    const entry = rawMathSentPassages[pid];
    if (!entry || !Array.isArray(entry.clips) || !entry.clips.length || !entry.clips.every(isAudioUri)) {
      missingRead49.push(pid);
      return;
    }
    listeningExt[pid] = {
      clips: entry.clips.map((u) => u.trim()),
      marks: Array.isArray(entry.marks) ? entry.marks : [],
      durationsMs: Array.isArray(entry.durationsMs) ? entry.durationsMs : [],
    };
  });

  const rawExtQuestions = readJson(LISTENING_EXT_QUESTIONS_FILE);
  const rawExtQClips = rawExtQuestions && rawExtQuestions.clips && typeof rawExtQuestions.clips === 'object' ? rawExtQuestions.clips : {};
  const rawExtQMarks = rawExtQuestions && rawExtQuestions.marks && typeof rawExtQuestions.marks === 'object' ? rawExtQuestions.marks : {};
  const listeningQuestionsExt = {};
  const listeningQuestionsExtAt = {};
  const missingExtQ = [];
  Object.keys(rawExtQClips).forEach((sent) => {
    if (isAudioUri(rawExtQClips[sent])) {
      listeningQuestionsExt[sent] = rawExtQClips[sent].trim();
      if (Array.isArray(rawExtQMarks[sent])) listeningQuestionsExtAt[sent] = rawExtQMarks[sent];
    } else {
      missingExtQ.push(sent);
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

  const rawVocabExtra = readJson(VOCAB_EXTRA_FILE);
  const extraDefs = rawVocabExtra && rawVocabExtra.vocabDefs && typeof rawVocabExtra.vocabDefs === 'object' ? rawVocabExtra.vocabDefs : {};
  const extraExs = rawVocabExtra && rawVocabExtra.vocabExamples && typeof rawVocabExtra.vocabExamples === 'object' ? rawVocabExtra.vocabExamples : {};
  Object.keys(extraDefs).sort().forEach((word) => {
    if (isAudioUri(extraDefs[word])) vocabDefs[word] = extraDefs[word].trim();
    else missingVocab.push('extra_def:' + word);
  });
  Object.keys(extraExs).sort().forEach((word) => {
    if (isAudioUri(extraExs[word])) vocabExamples[word] = extraExs[word].trim();
    else missingVocab.push('extra_ex:' + word);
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

  const rawVocabApply = readJson(VOCAB_APPLY_FILE);
  const rawVocabApplyClips = rawVocabApply && rawVocabApply.clips && typeof rawVocabApply.clips === 'object' ? rawVocabApply.clips : {};
  const vocabApply = {};
  const missingVocabApply = [];
  Object.keys(rawVocabApplyClips).sort().forEach((k) => {
    if (isAudioUri(rawVocabApplyClips[k])) {
      vocabApply[k] = rawVocabApplyClips[k].trim();
    } else {
      missingVocabApply.push(k);
    }
  });
  const rawCognates = readJson(COGNATES_FILE);
  const rawCognateClips = rawCognates && rawCognates.clips && typeof rawCognates.clips === 'object' ? rawCognates.clips : {};
  const missingCognates = [];
  Object.keys(rawCognateClips).sort().forEach((k) => {
    if (isAudioUri(rawCognateClips[k])) {
      vocabApply[k] = rawCognateClips[k].trim();
    } else {
      missingCognates.push(k);
    }
  });
  if (!Object.keys(rawCognateClips).length) missingCognates.push('empty');

  const rawToolCoach = readJson(TOOL_COACH_FILE);
  const rawToolCoachClips = rawToolCoach && rawToolCoach.clips && typeof rawToolCoach.clips === 'object' ? rawToolCoach.clips : {};
  const toolCoach = {};
  const missingToolCoach = [];
  Object.keys(rawToolCoachClips).sort().forEach((k) => {
    if (isAudioUri(rawToolCoachClips[k])) {
      toolCoach[k] = rawToolCoachClips[k].trim();
    } else {
      missingToolCoach.push(k);
    }
  });
  if (!Object.keys(rawToolCoachClips).length) missingToolCoach.push('empty');

  const rawRiddles = readJson(RIDDLES_FILE);
  const rawRiddleClips = rawRiddles && rawRiddles.clips && typeof rawRiddles.clips === 'object' ? rawRiddles.clips : {};
  const riddles = {};
  const missingRiddles = [];
  Object.keys(rawRiddleClips).sort().forEach((k) => {
    if (isAudioUri(rawRiddleClips[k])) {
      riddles[k] = rawRiddleClips[k].trim();
    } else {
      missingRiddles.push(k);
    }
  });

  const rawGlossary = readJson(GLOSSARY_FILE);
  const rawGlossaryClips = rawGlossary && rawGlossary.clips && typeof rawGlossary.clips === 'object' ? rawGlossary.clips : {};
  const glossary = {};
  const missingGlossary = [];
  Object.keys(rawGlossaryClips).sort().forEach((k) => {
    if (isAudioUri(rawGlossaryClips[k])) {
      glossary[k] = rawGlossaryClips[k].trim();
    } else {
      missingGlossary.push(k);
    }
  });
  const rawMorphemes = readJson(MORPHEMES_FILE);
  const rawMorphemeClips = rawMorphemes && rawMorphemes.clips && typeof rawMorphemes.clips === 'object' ? rawMorphemes.clips : {};
  const missingMorphemes = [];
  Object.keys(rawMorphemeClips).sort().forEach((k) => {
    if (isAudioUri(rawMorphemeClips[k])) {
      glossary[k] = rawMorphemeClips[k].trim();
    } else {
      missingMorphemes.push(k);
    }
  });
  if (!Object.keys(rawMorphemeClips).length) missingMorphemes.push('empty');
  const rawMouthExt = readJson(MOUTH_EXT_FILE);
  const rawMouthExtClips = rawMouthExt && rawMouthExt.clips && typeof rawMouthExt.clips === 'object' ? rawMouthExt.clips : {};
  const missingMouthExt = [];
  Object.keys(rawMouthExtClips).sort().forEach((k) => {
    if (isAudioUri(rawMouthExtClips[k])) {
      glossary[k] = rawMouthExtClips[k].trim();
    } else {
      missingMouthExt.push(k);
    }
  });
  if (!Object.keys(rawMouthExtClips).length) missingMouthExt.push('empty');
  const rawSylFamily = readJson(SYL_FAMILY_FILE);
  const rawSylFamilyClips = rawSylFamily && rawSylFamily.clips && typeof rawSylFamily.clips === 'object' ? rawSylFamily.clips : {};
  const missingSylFamily = [];
  Object.keys(rawSylFamilyClips).sort().forEach((k) => {
    if (isAudioUri(rawSylFamilyClips[k])) {
      glossary[k] = rawSylFamilyClips[k].trim();
    } else {
      missingSylFamily.push(k);
    }
  });
  if (!Object.keys(rawSylFamilyClips).length) missingSylFamily.push('empty');

  const rawReadingTips = readJson(READING_TIPS_FILE);
  const rawReadingTipClips = rawReadingTips && rawReadingTips.clips && typeof rawReadingTips.clips === 'object' ? rawReadingTips.clips : {};
  const readingTips = {};
  const missingReadingTips = [];
  Object.keys(rawReadingTipClips).sort().forEach((k) => {
    if (isAudioUri(rawReadingTipClips[k])) {
      readingTips[k] = rawReadingTipClips[k].trim();
    } else {
      missingReadingTips.push(k);
    }
  });
  if (!Object.keys(rawReadingTipClips).length) missingReadingTips.push('empty');

  const rawBookBlurbs = readJson(BOOK_BLURBS_FILE);
  const rawBookBlurbClips = rawBookBlurbs && rawBookBlurbs.clips && typeof rawBookBlurbs.clips === 'object' ? rawBookBlurbs.clips : {};
  const bookBlurbs = {};
  const missingBookBlurbs = [];
  Object.keys(rawBookBlurbClips).sort().forEach((k) => {
    if (isAudioUri(rawBookBlurbClips[k])) {
      bookBlurbs[k] = rawBookBlurbClips[k].trim();
    } else {
      missingBookBlurbs.push(k);
    }
  });
  if (!Object.keys(rawBookBlurbClips).length) missingBookBlurbs.push('empty');

  const rawCottageGuides = readJson(COTTAGE_GUIDES_FILE);
  const rawCottageGuideClips = rawCottageGuides && rawCottageGuides.clips && typeof rawCottageGuides.clips === 'object' ? rawCottageGuides.clips : {};
  const cottageGuides = {};
  const missingCottageGuides = [];
  Object.keys(rawCottageGuideClips).sort().forEach((k) => {
    if (isAudioUri(rawCottageGuideClips[k])) {
      cottageGuides[k] = rawCottageGuideClips[k].trim();
    } else {
      missingCottageGuides.push(k);
    }
  });
  if (!Object.keys(rawCottageGuideClips).length) missingCottageGuides.push('empty');

  const rawGardenAudio = readJson(GARDEN_AUDIO_FILE);
  const rawGardenAudioClips = rawGardenAudio && rawGardenAudio.clips && typeof rawGardenAudio.clips === 'object' ? rawGardenAudio.clips : {};
  const gardenAudio = {};
  const missingGardenAudio = [];
  Object.keys(rawGardenAudioClips).sort().forEach((k) => {
    if (isAudioUri(rawGardenAudioClips[k])) {
      gardenAudio[k] = rawGardenAudioClips[k].trim();
    } else {
      missingGardenAudio.push(k);
    }
  });
  if (!Object.keys(rawGardenAudioClips).length) missingGardenAudio.push('empty');

  const rawStrategyTips = readJson(STRATEGY_TIPS_FILE);
  const rawStrategyClips = rawStrategyTips && rawStrategyTips.clips && typeof rawStrategyTips.clips === 'object' ? rawStrategyTips.clips : {};
  const strategyTips = {};
  const missingStrategyTips = [];
  Object.keys(rawStrategyClips).sort().forEach((k) => {
    if (isAudioUri(rawStrategyClips[k])) {
      strategyTips[k] = rawStrategyClips[k].trim();
    } else {
      missingStrategyTips.push(k);
    }
  });
  const rawCheers = readJson(CHEERS_FILE);
  const rawCheerClips = rawCheers && rawCheers.clips && typeof rawCheers.clips === 'object' ? rawCheers.clips : {};
  const cheers = {};
  const missingCheers = [];
  Object.keys(rawCheerClips).sort().forEach((k) => {
    if (isAudioUri(rawCheerClips[k])) {
      cheers[k] = rawCheerClips[k].trim();
    } else {
      missingCheers.push(k);
    }
  });
  if (!Object.keys(rawCheerClips).length) missingCheers.push('empty');

  if (missingWords.length) {
    throw new Error('Missing Kokoro word recordings: ' + missingWords.join(', '));
  }
  if (missingCues.length) {
    throw new Error('Missing pre-recorded cue clips: ' + missingCues.join(', '));
  }
  if (missingCompanion.length || !Object.keys(companion).length) {
    throw new Error('Missing pre-recorded companion clips: ' + (missingCompanion.join(', ') || 'empty'));
  }
  if (missingRead49.length) {
    throw new Error('Missing pre-recorded read4-9 clips: ' + missingRead49.join(', '));
  }
  if (missingExtQ.length || !Object.keys(listeningQuestionsExt).length) {
    throw new Error('Missing pre-recorded listeningQuestionsExt clips: ' + (missingExtQ.join(', ') || 'empty'));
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
  if (missingVocabApply.length || !Object.keys(vocabApply).length) {
    throw new Error('Missing pre-recorded vocab_apply clips: ' + (missingVocabApply.join(', ') || 'empty'));
  }
  if (missingCognates.length) {
    throw new Error('Missing pre-recorded cognate bridge clips: ' + missingCognates.join(', '));
  }
  if (missingToolCoach.length) {
    throw new Error('Missing pre-recorded toolCoach clips: ' + missingToolCoach.join(', '));
  }
  if (missingRiddles.length || !Object.keys(riddles).length) {
    throw new Error('Missing pre-recorded riddle clips: ' + (missingRiddles.join(', ') || 'empty'));
  }
  if (missingGlossary.length || !Object.keys(glossary).length) {
    throw new Error('Missing pre-recorded glossary clips: ' + (missingGlossary.join(', ') || 'empty'));
  }
  if (missingMorphemes.length) {
    throw new Error('Missing pre-recorded morpheme clips: ' + missingMorphemes.join(', '));
  }
  if (missingMouthExt.length) {
    throw new Error('Missing pre-recorded extended mouth-cue clips: ' + missingMouthExt.join(', '));
  }
  if (missingSylFamily.length) {
    throw new Error('Missing pre-recorded syllable/family clips: ' + missingSylFamily.join(', '));
  }
  if (missingStrategyTips.length || !Object.keys(strategyTips).length) {
    throw new Error('Missing pre-recorded strategyTips clips: ' + (missingStrategyTips.join(', ') || 'empty'));
  }
  if (missingCheers.length) {
    throw new Error('Missing pre-recorded cheer clips: ' + missingCheers.join(', '));
  }
  if (missingReadingTips.length) {
    throw new Error('Missing pre-recorded readingTips clips: ' + missingReadingTips.join(', '));
  }
  if (missingBookBlurbs.length) {
    throw new Error('Missing pre-recorded bookBlurbs clips: ' + missingBookBlurbs.join(', '));
  }
  if (missingCottageGuides.length) {
    throw new Error('Missing pre-recorded cottageGuides clips: ' + missingCottageGuides.join(', '));
  }
  if (missingGardenAudio.length) {
    throw new Error('Missing pre-recorded gardenAudio clips: ' + missingGardenAudio.join(', '));
  }
  if (missingPassagesExt.length) {
    throw new Error('Missing pre-recorded passagesExt clips: ' + missingPassagesExt.join(', '));
  }
  if (missingPassagesQExt.length) {
    throw new Error('Missing pre-recorded passagesQuestionsExt clips: ' + missingPassagesQExt.join(', '));
  }
  if (missingGlossaryExt.length) {
    throw new Error('Missing pre-recorded glossaryExt clips: ' + missingGlossaryExt.join(', '));
  }

  const sentences = Object.fromEntries(Object.entries(PHONICS_SENTENCE_CLIPS).map(([w, clip]) => [w, rawDi.metadata[clip].text]));
  return {
    spellings, sentences, divisions, primary, support, scripts: library.scripts,
    payload: {
      version: 2,
      engine: 'Kokoro-82M',
      voice: 'af_heart',
      directionVoice: 'Aoede',
      cueVoices,
      words,
      phonemes,
      letters,
      guides,
      syllables,
      wordVoices: { replaying: 'Gemini Aoede', ...glideEdits },
      cues,
      companion,
      vocabDefs,
      vocabExamples,
      vocabApply,
      toolCoach,
      riddles,
      glossary,
      strategyTips,
      cheers,
      wordSentences,
      morphExplains,
      listening: library.clips,
      listeningExt,
      passagesExt,
      passagesQuestionsExt,
      passagesQuestionsExtAt,
      glossaryExt,
      listeningQuestionsExt,
      listeningQuestionsExtAt,
      readingTips,
      bookBlurbs,
      cottageGuides,
      gardenAudio,
      ...readNarration(),
    },
    stats: {
      words: Object.keys(words).length,
      fromBank,
      fromShards,
      adjustedGlides: Object.keys(glideEdits).length,
      phonemes: Object.keys(phonemes).length,
      letters: Object.keys(letters).length,
      guides: Object.keys(guides).length,
      syllables: Object.keys(syllables).length,
      cues: Object.keys(cues).length,
      companion: Object.keys(companion).length,
      vocabDefs: Object.keys(vocabDefs).length,
      vocabExamples: Object.keys(vocabExamples).length,
      vocabApply: Object.keys(vocabApply).length,
      toolCoach: Object.keys(toolCoach).length,
      riddles: Object.keys(riddles).length,
      glossary: Object.keys(glossary).length,
      strategyTips: Object.keys(strategyTips).length,
      cheers: Object.keys(cheers).length,
      readingTips: Object.keys(readingTips).length,
      bookBlurbs: Object.keys(bookBlurbs).length,
      cottageGuides: Object.keys(cottageGuides).length,
      gardenAudio: Object.keys(gardenAudio).length,
      wordSentences: Object.keys(wordSentences).length,
      morphExplains: Object.keys(morphExplains).length,
    },
  };
}

function makeBundles(payload, primary, support) {
  // Core words, facts, clues and directions play from the base. Keep the
  // supporting words from every reading together so one sentence cannot
  // require a download of the whole alphabet.
  const initial = { ...payload, version: 3, wordPacks: {}, words: {} };
  const hasWorlds = !!(payload.worlds && typeof payload.worlds === 'object' && Object.keys(payload.worlds).length);
  const worlds = hasWorlds ? { worlds: payload.worlds, worldsAt: payload.worldsAt } : null;
  if (hasWorlds) {
    delete initial.worlds;
    delete initial.worldsAt;
  }
  const extra = {
    listening: { listening: payload.listening,
      listeningQuestions: payload.listeningQuestions, listeningQuestionsAt: payload.listeningQuestionsAt },
    listening_ext: { listeningExt: payload.listeningExt,
      listeningQuestionsExt: payload.listeningQuestionsExt,
      listeningQuestionsExtAt: payload.listeningQuestionsExtAt,
      readingTips: payload.readingTips,
      bookBlurbs: payload.bookBlurbs,
      cottageGuides: payload.cottageGuides,
      gardenAudio: payload.gardenAudio },
    passages_ext: {
      passagesExt: payload.passagesExt,
      passagesQuestionsExt: payload.passagesQuestionsExt,
      passagesQuestionsExtAt: payload.passagesQuestionsExtAt,
      glossaryExt: payload.glossaryExt,
    },
    books: { books: payload.books, booksAt: payload.booksAt,
      questions: payload.questions, questionsAt: payload.questionsAt },
    harbor: { harbor: payload.harbor, harborAt: payload.harborAt },
    readback: { readback: payload.readback, readbackAt: payload.readbackAt },
    sounds: { guides: payload.guides, syllables: payload.syllables },
    companion: { companion: payload.companion },
    vocab_apply: { vocabApply: payload.vocabApply, toolCoach: payload.toolCoach },
    riddles: { riddles: payload.riddles },
    glossary: { glossary: payload.glossary },
    examples: { wordSentences: payload.wordSentences, vocabDefs: payload.vocabDefs,
      vocabExamples: payload.vocabExamples, morphExplains: payload.morphExplains,
      strategyTips: payload.strategyTips, cheers: payload.cheers,
      moments: payload.moments, momentsAt: payload.momentsAt }
  };
  const trail = require(ENGINE_FILE);
  for (const {id} of trail.villageMenu()) {
    const byLine = trail.villageVoiceMap(id);
    for (const [line,audio] of Object.entries(payload[id])) {
      const group = byLine[line];
      if (!group) throw new Error('Missing Story Trail recording group for ' + line);
      if (!extra[group]) extra[group] = { [group]:{}, [group + 'At']:{} };
      extra[group][group][line] = audio;
      extra[group][group + 'At'][line] = payload[id + 'At'][line];
    }
  }
  for (const obj of Object.values(extra)) for (const key of Object.keys(obj)) delete initial[key];
  const later = [];
  const packs = Array.from({ length: PACK_COUNT }, () => ({}));
  for (const [word, audio] of Object.entries(payload.words)) {
    if (primary.has(word)) initial.words[word] = audio;
    else if (support.has(word)) {
      packs[SUPPORT_PACK - 1][word] = audio;
      initial.wordPacks[word] = SUPPORT_PACK;
    }
    else later.push([word, audio]);
  }
  const target = later.reduce((n, pair) => n + pair[1].length, 0) / (PACK_COUNT - 1);
  let size = 0;
  for (const [word, audio] of later) {
    const segment = Math.min(PACK_COUNT - 2, Math.floor(size / target));
    const index = segment >= SUPPORT_PACK - 1 ? segment + 1 : segment;
    packs[index][word] = audio;
    initial.wordPacks[word] = index + 1;
    size += audio.length;
  }
  const mp3File = path.join(__dirname, 'story_trail_base_mp3_en.json');
  const mp3Cache = fs.existsSync(mp3File) ? (readJson(mp3File).clips || null) : null;
  const toBaseMp3 = (uri, label) => {
    if (typeof uri !== 'string' || !/^data:audio\/webm(?:;[a-z0-9.=+-]+)?;base64,/i.test(uri)) return uri;
    if (!mp3Cache) throw new Error('Missing dev-tools/story_trail_base_mp3_en.json; run node dev-tools/build_story_trail_mp3_bank.cjs');
    const hash = require('node:crypto').createHash('sha256').update(Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64')).digest('hex');
    const mp3 = mp3Cache[hash];
    if (typeof mp3 !== 'string' || !mp3.startsWith('data:audio/mpeg;base64,')) {
      throw new Error('Missing MP3 transcode for ' + label + ' (' + hash.slice(0, 12) + '). Run node dev-tools/build_story_trail_mp3_bank.cjs');
    }
    return mp3;
  };
  const convertMap = (obj, group) => {
    const out = {};
    for (const [k, v] of Object.entries(obj || {})) out[k] = toBaseMp3(v, group + '.' + k);
    return out;
  };
  initial.words = convertMap(initial.words, 'words');
  initial.phonemes = convertMap(initial.phonemes, 'phonemes');
  initial.letters = convertMap(initial.letters, 'letters');
  initial.cues = convertMap(initial.cues, 'cues');
  extra.sounds.syllables = convertMap(extra.sounds.syllables, 'syllables');
  const header = '// Generated by dev-tools/build_story_trail_kokoro_bank.cjs (do not edit by hand).';
  const files = new Map();
  const imports = [];
  const revision = require('node:crypto').createHash('sha256').update(JSON.stringify([packs, extra])).digest('hex').slice(0, 14);
  initial.packRevision = revision;
  if (worlds) initial.worldsRevision = require('node:crypto').createHash('sha256').update(JSON.stringify(worlds)).digest('hex').slice(0, 14);
  function addFile(id, pack, destination, revisionKey = 'packRevision') {
    const file = 'packets_story_trail_' + id + '.js';
    imports.push("    Object.assign(" + destination + ", require('./" + file + "'));");
    const js = [
      header,
      '(function (root) {',
      "  'use strict';",
      '  var clips = ' + JSON.stringify(pack) + ';',
      '  var bank = root && root.AlloPacketStoryTrailVoices;',
      "  if (bank && bank." + revisionKey + " === '" + initial[revisionKey] + "') Object.assign(" + destination + ", clips);",
      "  if (typeof module === 'object' && module.exports) module.exports = clips;",
      "})(typeof window !== 'undefined' ? window : null);",
      '',
    ].join('\n');
    if (!Object.keys(pack).length || Buffer.byteLength(js) > 8 * 1024 * 1024) throw new Error('Check pack size: ' + file);
    files.set(path.join(ROOT, file), js);
  }
  packs.forEach((pack, i) => addFile('words_' + (i + 1), pack, 'bank.words'));
  for (const [id, pack] of Object.entries(extra)) addFile(id, pack, 'bank');
  if (worlds) addFile('worlds', worlds, 'bank', 'worldsRevision');
  // These optional readings have a separate revision so a revised prompt
  // does not invalidate every existing narration and sound pack.
  const { buildPacketAudio } = require('./build_story_trail_packet_words.cjs');
  const packetAudio = buildPacketAudio(trail, payload.words, primary);
  initial.packetRevision = require('node:crypto').createHash('sha256').update(JSON.stringify(packetAudio)).digest('hex').slice(0, 14);
  for (const [id, entries] of Object.entries(packetAudio)) {
    if (!entries || !Object.keys(entries).length) throw new Error('Missing packet recordings for ' + id);
    for (const [key, url] of Object.entries(entries)) {
      if (!/^(line|word|meaning):\S/.test(key) || !/^data:audio\/mpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(url)) {
        throw new Error('Check packet audio in ' + id + ' for ' + key);
      }
    }
    addFile(id, { [id]: entries }, 'bank', 'packetRevision');
  }
  files.set(OUT_FILE, [
    header,
    '// Kokoro words and local sound clips. Gemini Aoede teaching, syllables, directions and replaying.',
    '(function (root) {',
    "  'use strict';",
    '  var bank = ' + JSON.stringify(initial) + ';',
    "  if (typeof module === 'object' && module.exports && typeof require === 'function') {",
    ...imports,
    '    module.exports = bank;',
    '  }',
    '  if (root) root.AlloPacketStoryTrailVoices = bank;',
    "})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));",
    '',
  ].join('\n'));
  return files;
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const src = fs.readFileSync(ENGINE_FILE, 'utf8');
  const { payload, stats, spellings, sentences, divisions, primary, support, scripts } = buildPayload();
  const engine = renderEngine(src, spellings, sentences, divisions, scripts);
  const bundles = makeBundles(payload, primary, support);
  const bytes = Array.from(bundles.values(), js => Buffer.byteLength(js));
  console.log(Object.keys(payload.books).length + ' book lines, ' + Object.keys(payload.readback).length + ' practice recordings, ' + Object.keys(payload.questions).length + ' spoken prompts, ' + Object.keys(payload.listeningQuestions || {}).length + ' listening prompts, ' + Object.keys(payload.moments || {}).length + ' moment prompts');
  console.log(Object.keys(scripts).length + ' listening clips, ' + stats.letters + ' letters, ' + stats.guides + ' sound guides, ' + stats.syllables + ' syllable recordings, ' +
    Object.keys(divisions).length + ' new syllable maps');
  if (fs.readFileSync(ENGINE_FILE, 'utf8') !== src) throw new Error('Engine changed during generation');
  bundles.set(ENGINE_FILE, engine);
  const outdated = [];
  for (const [file, output] of bundles) {
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === output) continue;
    if (checkOnly) outdated.push(path.basename(file));
    else fs.writeFileSync(file, output, 'utf8');
  }
  if (outdated.length) throw new Error('Run node dev-tools/build_story_trail_kokoro_bank.cjs to refresh ' + outdated.join(', '));
  // Keep packets_story_trail_words_delta.js in lockstep with words_1..10.js so GitHub Pages stays lossless.
  require('node:child_process').execFileSync(
    process.execPath,
    [path.join(__dirname, 'build_story_trail_words_delta.cjs'), ...(checkOnly ? ['--check'] : [])],
    { stdio: 'inherit' }
  );
  console.log((checkOnly ? 'OK ' : 'Built ') + path.basename(OUT_FILE) + ': ' + stats.words + ' words (' + stats.fromBank + ' bank, ' +
    stats.fromShards + ' shards, 1 teaching clip), ' + stats.phonemes + ' phonemes, ' + stats.cues + ' cues, ' +
    stats.vocabDefs + ' definitions, ' + stats.vocabExamples + ' examples, ' + stats.wordSentences + ' sentences, ' +
    stats.morphExplains + ' explanations. Base ' + bytes.pop() + ' bytes. Extra files ' + bytes.join(', '));
}

if (require.main === module) main();
else module.exports = { buildPayload };
