// Shared Phoneme Bank data for both the main AlloFlow app (WordSoundsReviewPanel)
// and AlloFlow Packets ("Edit this word" -> "Change the sounds").
// Runs without AI. No accounts. Holds no web addresses and makes no network requests.
//
// Exports:
//   window.AlloPhonemeBankData / window.AlloModules.PhonemeBankData / module.exports
//     - PHONEME_BANK:      ordered category -> array of bank keys
//     - CATEGORY_HINTS:    category -> short teaching tooltip
//     - PHONEME_GUIDE:     bank key -> { label, ipa, examples, tip, confusesWith }
//     - PHONEME_SPELLINGS: bank key -> { ipa, graphemes, keyWord }
//     - BANK_KEY_TO_CORE:  bank spelling key -> Packets/dictionary core sound label
//     - displayGrapheme(key)
//     - resolveDisplay(key, anchors)
//     - toCoreLabel(key, coreLabels, bankMatches)
(function (root) {
  'use strict';

  var PHONEME_BANK = {
    'Consonants': ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'y', 'z'],
    'Digraphs': ['sh', 'zh', 'ch', 'th', 'dh', 'wh', 'ph', 'ck', 'ng', 'q'],
    // 'schwa' sits with the short vowels because that is where a teacher looks for it,
    // though pedagogically it is its own thing: the reduced vowel of any unstressed syllable.
    'Vowels (Short)': ['a', 'e', 'i', 'o', 'u', 'oo_short', 'schwa'],
    'Vowels (Long)': ['ee', 'oo', 'ue', 'aw', 'ai', 'ea', 'oa'],
    'Diphthongs': ['ay', 'ie', 'ow', 'oy'],
    'R-Controlled': ['ar', 'er', 'ir', 'or', 'ur', 'air', 'ear']
  };

  var CATEGORY_HINTS = {
    'Consonants': 'Single consonant sounds — pair voiced (b, d, g) with unvoiced (p, t, k)',
    'Digraphs': 'Two letters that make ONE sound — sh, ch, th, dh, wh, ng',
    'Vowels (Short)': 'Quick vowel sounds — cat, pet, sit, hot, cup, book, about',
    'Vowels (Long)': 'Longer vowel sounds — see, moon, cue, saw + vowel teams ai, ea, oa',
    'Diphthongs': 'Vowel sounds that glide — ay (day), ie (tie), ow (cow), oy (boy)',
    'R-Controlled': 'Bossy R changes the vowel sound — ar, er, ir, or, ur, air, ear'
  };

  var PHONEME_GUIDE = {
    'a':        { label: 'Short A',       ipa: 'æ',  examples: 'cat, bat, map',          tip: 'As in "apple" — mouth open wide', confusesWith: ['ay'] },
    'e':        { label: 'Short E',       ipa: 'ɛ',  examples: 'bed, pet, red',          tip: 'As in "egg" — mouth slightly open', confusesWith: ['ee'] },
    'i':        { label: 'Short I',       ipa: 'ɪ',  examples: 'sit, kid, pig',          tip: 'As in "igloo" — quick and short', confusesWith: ['ie'] },
    'o':        { label: 'Short O',       ipa: 'ɒ',  examples: 'hot, pot, dog',          tip: 'As in "octopus" — mouth round', confusesWith: ['oa'] },
    'u':        { label: 'Short U',       ipa: 'ʌ',  examples: 'cup, bus, fun',          tip: 'As in "umbrella" — like a grunt', confusesWith: ['oo'] },
    'schwa':    { label: 'Schwa (uh)',    ipa: 'ə',  examples: 'about, pencil, sofa',    tip: 'Unstressed soft "uh" — any vowel letter can spell it', confusesWith: ['u'] },
    'ay':       { label: 'Long A',        ipa: 'eɪ', examples: 'cake, rain, play',       tip: 'Says its letter name "ay"', confusesWith: ['a'] },
    'ai':       { label: 'Long A (ai)',   ipa: 'eɪ', examples: 'rain, train, paint',     tip: 'Vowel team for Long A — usually in the middle of a syllable', confusesWith: ['ay', 'a'] },
    'ee':       { label: 'Long E',        ipa: 'iː', examples: 'tree, see, meat',        tip: 'Says its letter name "ee"', confusesWith: ['e'] },
    'ea':       { label: 'Long E (ea)',   ipa: 'iː', examples: 'eat, read, team',        tip: 'Vowel team for Long E (can also say Short E in bread)', confusesWith: ['ee', 'e'] },
    'ie':       { label: 'Long I',        ipa: 'aɪ', examples: 'kite, my, pie',          tip: 'Says its letter name "eye"', confusesWith: ['i'] },
    'oa':       { label: 'Long O',        ipa: 'oʊ', examples: 'boat, go, bone',         tip: 'Says its letter name "oh"', confusesWith: ['o'] },
    'oo':       { label: 'Long OO',       ipa: 'uː', examples: 'moon, food, blue',       tip: 'As in "ooze" — lips rounded tight', confusesWith: ['oo_short'] },
    'ue':       { label: 'Long U',        ipa: 'juː', examples: 'cute, mule, use',       tip: 'Says "you" or "oo" — starts with Y glide in cute', confusesWith: ['oo'] },
    'oo_short': { label: 'Short OO',      ipa: 'ʊ',  examples: 'book, put, wood',        tip: 'Shorter than "moon" — as in "foot"', confusesWith: ['oo'] },
    'aw':       { label: 'AW Sound',      ipa: 'ɔː', examples: 'saw, ball, caught',      tip: 'Jaw drops open — like saying "aww"', confusesWith: ['o'] },
    'ow':       { label: 'OW Sound',      ipa: 'aʊ', examples: 'cow, house, loud',       tip: 'Like saying "ow!" when hurt', confusesWith: ['oa'] },
    'oy':       { label: 'OY Sound',      ipa: 'ɔɪ', examples: 'boy, coin, toy',         tip: 'Starts with "aw" and glides to "ee"', confusesWith: [] },
    'ar':       { label: 'AR Sound',      ipa: 'ɑr', examples: 'car, star, farm',        tip: 'Bossy R changes the vowel — pirate "arrr"', confusesWith: ['or'] },
    'er':       { label: 'ER Sound',      ipa: 'ɜr', examples: 'her, fern, water',       tip: 'Same as IR and UR — most common spelling', confusesWith: ['ir', 'ur'] },
    'ir':       { label: 'IR Sound',      ipa: 'ɪr', examples: 'bird, first, girl',      tip: 'Sounds identical to ER and UR', confusesWith: ['er', 'ur'] },
    'or':       { label: 'OR Sound',      ipa: 'ɔr', examples: 'corn, door, more',       tip: 'Like "or" in "for" — distinct from AR', confusesWith: ['ar'] },
    'ur':       { label: 'UR Sound',      ipa: 'ʊr', examples: 'turn, burn, nurse',      tip: 'Sounds identical to ER and IR', confusesWith: ['er', 'ir'] },
    'air':      { label: 'AIR Sound',     ipa: 'ɛər', examples: 'fair, care, bear',      tip: 'Like "air" you breathe', confusesWith: ['ar'] },
    'ear':      { label: 'EAR Sound',     ipa: 'ɪər', examples: 'ear, hear, near',       tip: 'Like "ear" on your head', confusesWith: ['er'] },
    'sh':       { label: 'SH Sound',      ipa: 'ʃ',  examples: 'ship, fish, wish',       tip: '"Shhh" — quiet sound, no voice', confusesWith: ['ch'] },
    'ch':       { label: 'CH Sound',      ipa: 'tʃ', examples: 'chip, lunch, watch',     tip: 'Like a sneeze "achoo" — plosive', confusesWith: ['sh'] },
    'th':       { label: 'TH (Unvoiced)', ipa: 'θ',  examples: 'think, thin, math',      tip: 'Tongue between teeth, blow air — no buzz', confusesWith: ['dh'] },
    'dh':       { label: 'TH (Voiced)',   ipa: 'ð',  examples: 'this, that, mother',     tip: 'Same tongue position as TH but throat buzzes', confusesWith: ['th'] },
    'wh':       { label: 'WH Sound',      ipa: 'hw', examples: 'when, where, white',     tip: 'Start with a puff of air then W', confusesWith: ['w'] },
    'ng':       { label: 'NG Sound',      ipa: 'ŋ',  examples: 'sing, ring, bang',       tip: 'Back of tongue touches roof — nasal hum', confusesWith: ['n'] },
    'ck':       { label: 'CK Sound',      ipa: 'k',  examples: 'kick, back, duck',       tip: 'Same sound as K — used after short vowels', confusesWith: ['k'] },
    'zh':       { label: 'ZH Sound',      ipa: 'ʒ',  examples: 'vision, measure, beige', tip: 'Voiced version of SH — rare in English', confusesWith: ['sh'] },
    'ph':       { label: 'PH Sound',      ipa: 'f',  examples: 'phone, photo, graph',    tip: 'Sounds exactly like F — Greek origin', confusesWith: ['f'] },
    'b':        { label: 'B Sound',       ipa: 'b',  examples: 'bat, big, tub',          tip: 'Lips pop open — voiced', confusesWith: ['p'] },
    'c':        { label: 'C Sound',       ipa: 'k',  examples: 'cat, cup, cot',          tip: 'Hard C = K sound (before a, o, u)', confusesWith: ['k', 's'] },
    'd':        { label: 'D Sound',       ipa: 'd',  examples: 'dog, dig, bed',          tip: 'Tongue taps roof — voiced', confusesWith: ['t'] },
    'f':        { label: 'F Sound',       ipa: 'f',  examples: 'fun, fish, leaf',        tip: 'Top teeth on lower lip — blow air', confusesWith: ['v'] },
    'g':        { label: 'G Sound',       ipa: 'g',  examples: 'go, big, frog',          tip: 'Back of throat — voiced (hard G)', confusesWith: ['k'] },
    'h':        { label: 'H Sound',       ipa: 'h',  examples: 'hat, hot, hill',         tip: 'Just a breath of air — lightest consonant', confusesWith: [] },
    'j':        { label: 'J Sound',       ipa: 'dʒ', examples: 'jump, judge, gem',       tip: 'Like CH but with voice — vibrating', confusesWith: ['ch'] },
    'k':        { label: 'K Sound',       ipa: 'k',  examples: 'kite, kick, lake',       tip: 'Back of tongue hits roof — unvoiced', confusesWith: ['g', 'c'] },
    'l':        { label: 'L Sound',       ipa: 'l',  examples: 'leg, lamp, bell',        tip: 'Tongue tip touches ridge behind teeth', confusesWith: ['r'] },
    'm':        { label: 'M Sound',       ipa: 'm',  examples: 'man, map, swim',         tip: 'Lips together — hum through nose', confusesWith: ['n'] },
    'n':        { label: 'N Sound',       ipa: 'n',  examples: 'net, no, fun',           tip: 'Tongue on ridge — hum through nose', confusesWith: ['m', 'ng'] },
    'p':        { label: 'P Sound',       ipa: 'p',  examples: 'pet, pop, map',          tip: 'Lips pop — unvoiced (no buzz)', confusesWith: ['b'] },
    'q':        { label: 'QU Sound',      ipa: 'kw', examples: 'queen, quick, quiet',    tip: 'Always paired with U — really K+W together', confusesWith: ['k'] },
    'r':        { label: 'R Sound',       ipa: 'r',  examples: 'red, run, car',          tip: 'Tongue curls back — does not touch roof', confusesWith: ['l', 'w'] },
    's':        { label: 'S Sound',       ipa: 's',  examples: 'sun, sit, bus',          tip: 'Snake hiss — tongue behind teeth', confusesWith: ['z'] },
    't':        { label: 'T Sound',       ipa: 't',  examples: 'top, ten, cat',          tip: 'Tongue taps roof — unvoiced', confusesWith: ['d'] },
    'v':        { label: 'V Sound',       ipa: 'v',  examples: 'van, very, love',        tip: 'Top teeth on lower lip + voice', confusesWith: ['f'] },
    'w':        { label: 'W Sound',       ipa: 'w',  examples: 'wet, swim, wow',         tip: 'Round lips like kissing — voiced', confusesWith: ['wh'] },
    'y':        { label: 'Y Sound',       ipa: 'j',  examples: 'yes, yet, you',          tip: 'Consonant Y — tongue high in mouth', confusesWith: [] },
    'z':        { label: 'Z Sound',       ipa: 'z',  examples: 'zoo, buzz, nose',        tip: 'Buzzing S — add voice', confusesWith: ['s'] }
  };

  var PHONEME_SPELLINGS = {
    'a':        { ipa: 'æ',  graphemes: ['a'], keyWord: 'apple' },
    'b':        { ipa: 'b',  graphemes: ['b', 'bb'], keyWord: 'ball' },
    'c':        { ipa: 'k',  graphemes: ['c', 'k', 'ck'], keyWord: 'cat' },
    'd':        { ipa: 'd',  graphemes: ['d', 'dd', 'ed'], keyWord: 'dog' },
    'e':        { ipa: 'ɛ',  graphemes: ['e', 'ea'], keyWord: 'egg' },
    'f':        { ipa: 'f',  graphemes: ['f', 'ff', 'ph', 'gh'], keyWord: 'fish' },
    'g':        { ipa: 'g',  graphemes: ['g', 'gg', 'gu'], keyWord: 'goat' },
    'h':        { ipa: 'h',  graphemes: ['h', 'wh'], keyWord: 'hat' },
    'i':        { ipa: 'ɪ',  graphemes: ['i', 'y'], keyWord: 'igloo' },
    'j':        { ipa: 'dʒ', graphemes: ['j', 'g', 'ge', 'dge'], keyWord: 'jet' },
    'k':        { ipa: 'k',  graphemes: ['k', 'c', 'ck', 'ch'], keyWord: 'kite' },
    'l':        { ipa: 'l',  graphemes: ['l', 'll'], keyWord: 'lion' },
    'm':        { ipa: 'm',  graphemes: ['m', 'mm', 'mb'], keyWord: 'moon' },
    'n':        { ipa: 'n',  graphemes: ['n', 'nn', 'kn', 'gn'], keyWord: 'nest' },
    'o':        { ipa: 'ɒ',  graphemes: ['o'], keyWord: 'octopus' },
    'p':        { ipa: 'p',  graphemes: ['p', 'pp'], keyWord: 'pig' },
    'q':        { ipa: 'kw', graphemes: ['qu', 'q'], keyWord: 'queen' },
    'r':        { ipa: 'r',  graphemes: ['r', 'rr', 'wr'], keyWord: 'ring' },
    's':        { ipa: 's',  graphemes: ['s', 'ss', 'c', 'ce', 'se'], keyWord: 'sun' },
    't':        { ipa: 't',  graphemes: ['t', 'tt', 'ed'], keyWord: 'tree' },
    'u':        { ipa: 'ʌ',  graphemes: ['u', 'o'], keyWord: 'umbrella' },
    'v':        { ipa: 'v',  graphemes: ['v', 've'], keyWord: 'van' },
    'w':        { ipa: 'w',  graphemes: ['w', 'wh'], keyWord: 'web' },
    'y':        { ipa: 'j',  graphemes: ['y'], keyWord: 'yarn' },
    'z':        { ipa: 'z',  graphemes: ['z', 'zz', 's', 'se'], keyWord: 'zebra' },
    'sh':       { ipa: 'ʃ',  graphemes: ['sh', 'ti', 'ci', 'ssi'], keyWord: 'ship' },
    'zh':       { ipa: 'ʒ',  graphemes: ['si', 's', 'ge'], keyWord: 'measure' },
    'ch':       { ipa: 'tʃ', graphemes: ['ch', 'tch'], keyWord: 'chair' },
    'th':       { ipa: 'θ',  graphemes: ['th'], keyWord: 'thumb' },
    'dh':       { ipa: 'ð',  graphemes: ['th'], keyWord: 'this' },
    'wh':       { ipa: 'w',  graphemes: ['wh', 'w'], keyWord: 'whale' },
    'ph':       { ipa: 'f',  graphemes: ['ph', 'f', 'ff'], keyWord: 'phone' },
    'ck':       { ipa: 'k',  graphemes: ['ck', 'k', 'c'], keyWord: 'duck' },
    'ng':       { ipa: 'ŋ',  graphemes: ['ng', 'n'], keyWord: 'ring' },
    'oo_short': { ipa: 'ʊ',  graphemes: ['oo', 'u', 'oul'], keyWord: 'book' },
    'schwa':    { ipa: 'ə',  graphemes: ['a', 'e', 'i', 'o', 'u'], keyWord: 'about' },
    'ee':       { ipa: 'i',  graphemes: ['ee', 'ea', 'y', 'e_e', 'ie'], keyWord: 'bee' },
    'ea':       { ipa: 'i',  graphemes: ['ea', 'ee', 'y', 'e_e'], keyWord: 'eat' },
    'oo':       { ipa: 'u',  graphemes: ['oo', 'u_e', 'ew', 'ue'], keyWord: 'moon' },
    'ue':       { ipa: 'u',  graphemes: ['ue', 'u_e', 'ew', 'oo'], keyWord: 'blue' },
    'aw':       { ipa: 'ɔ',  graphemes: ['aw', 'au', 'al', 'augh'], keyWord: 'saw' },
    'ai':       { ipa: 'eɪ', graphemes: ['ai', 'ay', 'a_e', 'eigh'], keyWord: 'rain' },
    'oa':       { ipa: 'oʊ', graphemes: ['oa', 'o_e', 'ow', 'oe'], keyWord: 'boat' },
    'ay':       { ipa: 'eɪ', graphemes: ['ay', 'ai', 'a_e', 'eigh'], keyWord: 'play' },
    'ie':       { ipa: 'aɪ', graphemes: ['ie', 'i_e', 'igh', 'y'], keyWord: 'pie' },
    'ow':       { ipa: 'aʊ', graphemes: ['ow', 'ou'], keyWord: 'cow' },
    'oy':       { ipa: 'ɔɪ', graphemes: ['oy', 'oi'], keyWord: 'boy' },
    'ar':       { ipa: 'ɑr', graphemes: ['ar'], keyWord: 'car' },
    'er':       { ipa: 'ɜr', graphemes: ['er', 'ir', 'ur'], keyWord: 'her' },
    'ir':       { ipa: 'ɜr', graphemes: ['ir', 'er', 'ur'], keyWord: 'bird' },
    'or':       { ipa: 'ɔr', graphemes: ['or', 'ore', 'oar'], keyWord: 'corn' },
    'ur':       { ipa: 'ɜr', graphemes: ['ur', 'er', 'ir'], keyWord: 'turn' },
    'air':      { ipa: 'ɛr', graphemes: ['air', 'are', 'ear'], keyWord: 'fair' },
    'ear':      { ipa: 'ɪr', graphemes: ['ear', 'eer', 'ere'], keyWord: 'ear' }
  };

  // Maps main-app bank spelling keys to Packets/dictionary core sound labels.
  var BANK_KEY_TO_CORE = {
    'c': 'k',
    'ck': 'k',
    'ph': 'f',
    'wh': 'w',
    'q': 'k',
    'ai': 'ay',
    'ea': 'ee',
    'ue': 'oo'
  };

  function displayGrapheme(key) {
    if (key === 'oo_short') return 'ŏŏ';
    if (key === 'schwa') return 'ə';
    return String(key || '');
  }

  function resolveDisplay(key, anchors) {
    var k = String(key || '');
    var a = anchors && Object.prototype.hasOwnProperty.call(anchors, k) ? anchors[k] : null;
    var s = Object.prototype.hasOwnProperty.call(PHONEME_SPELLINGS, k) ? PHONEME_SPELLINGS[k] : null;
    var g = Object.prototype.hasOwnProperty.call(PHONEME_GUIDE, k) ? PHONEME_GUIDE[k] : null;
    var ipa = (a && a.ipa) || (s && s.ipa) || (g && g.ipa) || k;
    var graphemes = (a && Array.isArray(a.graphemes) && a.graphemes.length)
      ? a.graphemes.slice()
      : (s && Array.isArray(s.graphemes) && s.graphemes.length ? s.graphemes.slice() : [k]);
    var keyWord = (a && a.keyWord) || (s && s.keyWord) || '';
    return { ipa: ipa, graphemes: graphemes, keyWord: keyWord };
  }

  // Resolve a bank key (e.g. 'c', 'ck', 'ph', 'wh', 'ea', 'ue', 'sh') to a core
  // dictionary sound label using coreLabels + optional PHONEME_BANK_MATCHES table.
  function toCoreLabel(key, coreLabels, bankMatches) {
    var k = String(key || '').trim().toLowerCase();
    if (!k) return '';
    var has = function (lbl) { return !Array.isArray(coreLabels) || !coreLabels.length || coreLabels.indexOf(lbl) >= 0; };
    if (has(k)) return k;
    if (Object.prototype.hasOwnProperty.call(BANK_KEY_TO_CORE, k) && has(BANK_KEY_TO_CORE[k])) return BANK_KEY_TO_CORE[k];
    if (bankMatches && Object.prototype.hasOwnProperty.call(bankMatches, k) && has(bankMatches[k])) return bankMatches[k];
    return Object.prototype.hasOwnProperty.call(BANK_KEY_TO_CORE, k) ? BANK_KEY_TO_CORE[k] : k;
  }

  var api = {
    PHONEME_BANK: PHONEME_BANK,
    CATEGORY_HINTS: CATEGORY_HINTS,
    PHONEME_GUIDE: PHONEME_GUIDE,
    PHONEME_SPELLINGS: PHONEME_SPELLINGS,
    BANK_KEY_TO_CORE: BANK_KEY_TO_CORE,
    displayGrapheme: displayGrapheme,
    resolveDisplay: resolveDisplay,
    toCoreLabel: toCoreLabel
  };

  if (root) {
    root.AlloPhonemeBankData = api;
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.PhonemeBankData = api;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
