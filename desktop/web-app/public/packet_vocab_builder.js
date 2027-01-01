// AlloFlow vocabulary practice: makes a practice file (feedback on every question, two tries) or a check (one try,
// a score, an optional teacher code) of multiple-choice word meaning questions, from a teacher's word list and the
// definition bank (packets_vocab_bank_en.js, window.AlloVocabBank, prepared ahead of time). No AI and no app.
// One plain script for a browser page (window.AlloPacketVocab) and for node (module.exports). It calls nothing on
// the network and reads no clock: the same list, choices and changes give the same bytes.
//
// The file is made by the take-home loader (AlloWordSoundsTakeHome.buildHtml) with three activities:
// vocab_meaning (Word to meaning), vocab_word (Meaning to word) and vocab_blank (Fill the blank), in
// word_sounds_take_home/check_adapters. Each question goes through its adapter's prepare (an allowlist).
//
// What a machine-made question gets wrong, and so what the teacher's check screen is for (the trial of 2026-11-12,
// C:\tmp\packets_build_1111\vocab\NOTES.md): the meaning is not the one the unit means (cell, conductor), a wrong
// answer is also right or too close, a text is garbled. So the page shows every question before the file is made;
// the default is accepted, and anything can be changed. With multiple choice only one thing matters: exactly one
// choice is right. Any real meaning of the word may be the right one, and no wrong answer may match ANY meaning of
// the word (for "bat" the animal, "a stick used to hit a ball" would be a second right answer). For Meaning to word
// the wrong WORDS may not have the meaning shown. The bank promises this for its ranked wrong answers; this file
// checks it again, and warns about anything the teacher types or swaps in.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-vocab-builder/0.1.0';
  var LESSON_SCHEMA = 'alloflow-take-home-lesson/v2';
  var PLAYER = 'alloflow-word-sounds-take-home/2';
  var MAX_WORDS = 40;
  var MAX_TEXT = 300;   // a meaning, a sentence, a wrong answer
  var WRONG = 3;        // wrong answers in each question
  var POOL = 8;         // candidates a default trio is chosen from
  var TYPES = [
    { id: 'meaning', activity: 'vocab_meaning', name: 'Word to meaning', on: true, line: 'The word is shown. The student chooses its meaning.' },
    { id: 'word', activity: 'vocab_word', name: 'Meaning to word', on: true, line: 'The meaning is shown. The student chooses the word.' },
    { id: 'blank', activity: 'vocab_blank', name: 'Fill the blank', on: false, line: 'A sentence with a blank. The wrong answers are other words from your list.' },
    // Picture questions (2026-11-12): only for words with a picture in the Word Sounds picture set (word_sounds_symbols_en.js).
    { id: 'picture', activity: 'vocab_picture', name: 'Word to picture', on: false, pictures: true, line: 'The word is shown. The student chooses the picture that shows it, from 4 pictures.' },
    { id: 'picword', activity: 'vocab_picture_word', name: 'Picture to word', on: false, pictures: true, line: 'A picture is shown. The student chooses the word that goes with it.' },
    // Wave 2 (2026-12-26): Deep semantic vocabulary tasks (opt-in so defaults stay unchanged).
    { id: 'example_sort', activity: 'vocab_example_sort', name: 'Example or not?', on: false, deep: true, line: 'Sort real-world situations into Shows it or Does not show it.' },
    { id: 'context_clue', activity: 'vocab_context_clue', name: 'Context-clue detective', on: false, deep: true, line: 'Spot the context clue inside a sentence, then choose the meaning.' },
    { id: 'word_parts', activity: 'vocab_word_parts', name: 'Word parts & meaning', on: false, deep: true, line: 'Break words into prefixes, roots, or suffixes and match the part meaning.' },
    { id: 'own_it', activity: 'vocab_own_it', name: 'Own it (write a sentence)', on: false, deep: true, practiceOnly: true, line: 'Practice only. Write your own sentence using the word with starters and a self-check.' },
  ];
  var MIN_PICTURES = 4;   // picture questions are offered when at least this many list words have a picture
  var MEDIA = typeof WeakMap === 'function' ? new WeakMap() : { get: function () { return null; }, set: function () {} };
  var MEASURE = { measure: 'vocab_items', scoreUnit: 'items_correct', scoringVersion: 1, formVersion: 1, allowSkip: false };

  function text(value) { return value == null ? '' : String(value); }
  function line(value, max) { return text(value).replace(/\s+/g, ' ').trim().slice(0, max || MAX_TEXT); }
  function own(object, key) { return !!object && Object.prototype.hasOwnProperty.call(object, key); }
  function isObject(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }
  function fnv(value) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function decodeBase64Utf8(b64) {
    if (typeof atob === 'function') {
      var bin = atob(b64), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(bytes);
      return decodeURIComponent(escape(bin));
    }
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    return '';
  }
  function fallbackSvgRefusal(svg) {
    var s = typeof svg === 'string' ? svg : '';
    var stripped = s.replace(/^\s*<\?xml\s[^>]*\?>/i, '').replace(/^(?:\s*<!--[\s\S]*?-->)+/, '').trim();
    if (!/^\s*<svg[\s>]/i.test(stripped) || !/<\/svg>\s*$/i.test(stripped)) return 'not an SVG drawing';
    if (s.length > 300000) return 'the drawing is too large';
    if (s.indexOf('\\') >= 0) return 'an escape character';
    if (/<!(?:doctype|entity)/i.test(s)) return 'a document type or entity declaration';
    if (/<\?(?!xml\s)/i.test(s)) return 'a processing instruction';
    var plain = s.replace(/&#x([0-9a-f]+);?/gi, function (_, hex) { return String.fromCharCode(parseInt(hex, 16) & 0xFFFF); })
      .replace(/&#(\d+);?/g, function (_, dec) { return String.fromCharCode(Number(dec) & 0xFFFF); })
      .replace(/&(colon|newline|tab);/gi, function (_, name) { return name.toLowerCase() === 'colon' ? ':' : ''; });
    var packed = plain.replace(/[\x00-\x20]+/g, '');
    var bareVal = function (value) { return String(value || '').replace(/[\x00-\x20]+/g, ''); };
    if (/<\s*(?:[^\s<>"'=/:]+:)?script\b/i.test(plain)) return 'a script';
    if (/<\s*(?:[^\s<>"'=/:]+:)?foreignObject\b/i.test(plain)) return 'a foreignObject';
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:iframe|embed|object|audio|video|animate\w*|set|handler|listener)\b/i.test(plain)) return 'an element that is not a drawing';
    if (/[\s"'\/]on[a-z]+\s*=/i.test(plain)) return 'an event handler';
    if (/(?:java|vb|live)script:/i.test(packed)) return 'a script address';
    if (/xml:base\s*=/i.test(plain)) return 'a base address';
    var m, href = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((m = href.exec(plain))) {
      if (bareVal(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return 'a link to something outside the drawing';
    }
    if (/[\s"'\/]src(?:doc)?\s*=/i.test(plain)) return 'a link to something outside the drawing';
    if (/(?:-(?:webkit|moz)-)?image-set\s*\(/i.test(plain)) return 'a link to something outside the drawing';
    var style = /<\s*(?:[^\s<>"'=/:]+:)?style\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi;
    while ((m = style.exec(plain))) {
      if (/\/\s*>$/.test(m[0])) continue;
      var end = plain.slice(style.lastIndex).search(/<\s*\/\s*(?:[^\s<>"'=/:]+:)?style\s*>/i);
      var css = end < 0 ? plain.slice(style.lastIndex) : plain.slice(style.lastIndex, style.lastIndex + end);
      if (end < 0 || /@import|@font-face|@namespace|url\s*\(|(?:-(?:webkit|moz)-)?image-set\s*\(|expression\s*\(/i.test(css)) return 'a style block that loads something';
    }
    var url = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((m = url.exec(plain))) {
      if (bareVal(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return 'a link to something outside the drawing';
    }
    return '';
  }
  function validCustomDataUri(uri, art) {
    if (typeof uri !== 'string' || uri.length > 600000) return '';
    var norm = uri.replace(/^data:image\/jpg;base64,/i, 'data:image/jpeg;base64,');
    var m = /^data:image\/(png|jpeg|svg\+xml);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(norm);
    if (!m || m[2].length % 4 !== 0) return '';
    if (m[1].toLowerCase() === 'svg+xml') {
      try {
        var decoded = decodeBase64Utf8(m[2]);
        if (!decoded || fallbackSvgRefusal(decoded)) return '';
        if (art && typeof art.svgRefusal === 'function' && art.svgRefusal(decoded)) return '';
      } catch (_) { return ''; }
    }
    return 'data:image/' + m[1].toLowerCase() + ';base64,' + m[2];
  }
  // A fixed mix of a list: the same seed text gives the same order (xorshift32 seeded by FNV-1a), as in
  // packet_math_practice_builder.js.
  function mixed(list, seed) {
    var s = parseInt(fnv(seed), 16) || 1;
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      var j = s % (i + 1);
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }
  function typeOf(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id || TYPES[i].activity === id) return TYPES[i]; return null; }

  // ---------------------------------------------------------------------------
  // The list
  // ---------------------------------------------------------------------------
  // A word as a teacher types it: letters (any language), apostrophes, hyphens and single spaces, 1 to 40
  // characters, outer punctuation and quotes dropped. '' when nothing usable is left.
  function normalizeWord(value) {
    var raw = text(value).replace(/^\uFEFF/, '');
    var t = raw.normalize ? raw.normalize('NFC') : raw;
    t = t.replace(/\s+/g, ' ').trim().replace(/^[\s"“”.!?:()[\]{}]+|[\s"“”.!?:()[\]{}]+$/g, '');
    if (/^['‘].*['’]$/.test(t) && t.length > 2) t = t.slice(1, -1).trim();
    t = t.replace(/^[\s"'“”‘’.!?:()[\]{}]+|[\s"“”.!?:()[\]{}]+$/g, '');
    if (!t || t.length > 40) return '';
    var ok = true;
    try { ok = new RegExp("^[\\p{L}\\p{M}][\\p{L}\\p{M}'’ -]*$", 'u').test(t); } catch (_) { ok = /^[A-Za-z][A-Za-z' -]*$/.test(t); }
    return ok && !/ {2}|--/.test(t) ? t : '';
  }
  function keyOf(word) { return normalizeWord(word).toLowerCase().replace(/’/g, "'"); }
  // "habitat, prey\npredator" -> { words: [{ text, word, key }], unusable: [text], twice: [word], over: n }
  function parseWords(value) {
    var out = { words: [], unusable: [], twice: [], over: 0 }, seen = Object.create(null);
    text(value).replace(/^\uFEFF/, '').split(/[\n,;]+/).forEach(function (part) {
      var raw = part.replace(/^\uFEFF/, '').trim()
        .replace(/^(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*\u2013\u2014-])\s+/, '').trim();
      if (!raw) return;
      var word = normalizeWord(raw);
      if (!word) { out.unusable.push(raw.slice(0, 40)); return; }
      var key = keyOf(word);
      if (seen[key]) { if (out.twice.indexOf(word) < 0) out.twice.push(word); return; }
      seen[key] = true;
      if (out.words.length >= MAX_WORDS) { out.over++; return; }
      out.words.push({ text: raw, word: word, key: key });
    });
    return out;
  }

  // ---------------------------------------------------------------------------
  // Close meanings
  // ---------------------------------------------------------------------------
  var STOP = Object.create(null);
  ('a an the of to and or in on at for with by from that which who whom is are was were be been being it its as this these those your you '
    + 'they their them he she his her we our us something someone somebody thing things kind type sort way used use very can could may '
    + 'not no do does did has have had one some any such so if when where than then into out up about over').split(' ').forEach(function (w) { STOP[w] = true; });
  function contentWords(value) {
    return text(value).toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(function (w) { return w && !STOP[w]; })
      .map(function (w) { return w.length > 3 ? w.replace(/(?:es|s)$/, '') : w; });
  }
  function flat(value) { return contentWords(value).join(' '); }
  // Two meanings that say the same thing: the same words, most of the same words, or every word of the shorter one.
  function closeMeaning(a, b) {
    var x = contentWords(a), y = contentWords(b);
    if (!x.length || !y.length) return line(a).toLowerCase() === line(b).toLowerCase() && !!line(a);
    if (x.join(' ') === y.join(' ')) return true;
    var A = Object.create(null), B = Object.create(null), inter = 0, union = 0;
    x.forEach(function (w) { A[w] = true; });
    y.forEach(function (w) { B[w] = true; });
    Object.keys(A).forEach(function (w) { union++; if (B[w]) inter++; });
    Object.keys(B).forEach(function (w) { if (!A[w]) union++; });
    var small = Math.min(Object.keys(A).length, Object.keys(B).length);
    return inter / union >= 0.6 || (small >= 2 && inter === small);
  }
  function hasWord(sentence, word) {
    var w = keyOf(word);
    if (!w) return false;
    var s = text(sentence).replace(/’/g, "'");
    var esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try { return new RegExp('(^|[^\\p{L}\\p{M}])' + esc + '(?![\\p{L}\\p{M}])', 'iu').test(s); } catch (_) { return new RegExp('\\b' + esc + '\\b', 'i').test(s); }
  }
  function svgSafe(svg, art) {
    return typeof svg === 'string' && !(art ? art.svgRefusal(svg) : fallbackSvgRefusal(svg));
  }
  // Reject concept diagrams whose embedded <text> labels print the target word itself (prevents answer leaks in picture questions).
  function diagramNamesWord(svg, word, base) {
    if (typeof svg !== 'string' || !/<text\b/i.test(svg)) return false;
    var labels = [];
    svg.replace(/<text\b[^>]*>([\s\S]*?)<\/text>/gi, function (_, body) {
      labels.push(body.replace(/<[^>]+>/g, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;/g, "'"));
      return '';
    });
    if (!labels.length) return false;
    var all = labels.join(' ');
    var targets = [keyOf(word), keyOf(base)].filter(Boolean);
    return targets.some(function (t) {
      if (hasWord(all, t)) return true;
      if (t.length >= 4 && /^[a-z]+$/.test(t)) {
        var esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp('(?:^|[^a-z])' + esc + '(?:s|es|ed|ing|ic|al|er|or)?(?![a-z])', 'i').test(all)) return true;
      }
      return false;
    });
  }

  // ---------------------------------------------------------------------------
  // Drafting the questions: one row for each word
  // ---------------------------------------------------------------------------
  // The bank's senses of a word, school meaning first (common 1 first).
  function sensesOf(bank, word) {
    var list = [];
    try { list = bank && typeof bank.senses === 'function' ? bank.senses(word) || [] : []; } catch (_) { list = []; }
    return list.filter(function (s) { return isObject(s) && typeof s.id === 'string' && line(s.def); })
      .map(function (s, i) { return { s: s, i: i }; })
      .sort(function (a, b) { return (Number(a.s.common) || 99) - (Number(b.s.common) || 99) || a.i - b.i; })
      .map(function (p) { return p.s; });
  }
  function senseById(bank, id) { try { return bank && typeof bank.sense === 'function' ? bank.sense(id) : null; } catch (_) { return null; } }
  // Every meaning a word has: its bank senses and any meaning the teacher wrote for it.
  function meaningsOf(bank, word, extra) {
    return sensesOf(bank, word).map(function (s) { return line(s.def); }).concat((extra || []).map(function (d) { return line(d); })).filter(Boolean);
  }
  // Why a wrong answer cannot be used or should be looked at, in plain words; '' when it is fine.
  //   row: the row it belongs to. cand: { word, def }.
  function wrongProblem(row, cand, bank, others) {
    var def = line(cand.def), word = line(cand.word);
    if (!def) return 'This wrong answer is empty.';
    var mine = meaningsOf(bank, row.word, [row.def]);
    for (var i = 0; i < mine.length; i++) if (closeMeaning(def, mine[i])) return 'This could also be right: it is close to a meaning of "' + row.word + '".';
    if (word && keyOf(word) === row.key) return 'This is the word itself.';
    if (word) {
      var theirs = meaningsOf(bank, word, []);
      for (var j = 0; j < theirs.length; j++) if (closeMeaning(row.def, theirs[j])) return 'In Meaning to word, "' + word + '" could also be right: one of its meanings is close to this one.';
    }
    if (hasWord(def, row.word)) return 'It uses the word "' + row.word + '" itself.';
    var same = (others || []).filter(function (o) { return o !== cand && (closeMeaning(o.def, def) || (word && keyOf(o.word) === keyOf(word))); });
    if (same.length) return 'Two wrong answers say almost the same thing.';
    return '';
  }
  // Two words a student could take for one another (2026-11-13, the answer audit: C:\tmp\packets_build_1111\answer_audit):
  // one word with two spellings (afterward, afterwards), a word inside a longer one (sun, sunlight; hall, hallway), or a
  // meaning of one that names the other (photo: "A picture created by a camera"; seem: "To look like or appear to be").
  // The bank's own wrong answers were checked against WordNet when it was built; the words of a teacher's list never
  // were, and related words are what a unit list is made of.
  function namesWord(defs, word, bank) {
    var w = keyOf(word), h = keyOf(headOf(bank, w) || w);
    return (defs || []).some(function (d) {
      return [w, h].some(function (x) { return !!x && [x, x + 's', x + 'es', x + 'd', x + 'ed', x + 'ing', x.replace(/e$/, '') + 'ing'].some(function (f) { return hasWord(d, f); }); });
    });
  }
  function sameFamily(a, b, bank) {
    var x = keyOf(a), y = keyOf(b);
    if (!x || !y) return false;
    if (x === y || (headOf(bank, x) || x) === (headOf(bank, y) || y) || x + 's' === y || y + 's' === x) return true;
    var short = x.length <= y.length ? x : y, long = short === x ? y : x;
    return short.length >= 3 && /^[a-z]+$/.test(long) && long.indexOf(short) === 0;
  }
  function looksAlike(row, word, bank, defs) {
    var mine = meaningsOf(bank, row.base || row.word, [row.def]), theirs = meaningsOf(bank, word, defs || []);
    return sameFamily(row.base || row.word, word, bank) || sameFamily(row.word, word, bank) || namesWord(mine, word, bank) || namesWord(theirs, row.base || row.word, bank) ||
      mine.some(function (m) { return theirs.some(function (d) { return closeMeaning(m, d); }); });
  }
  // The candidates for a row's wrong answers, best first, one for each word: the bank's ranked wrong answers, then
  // the meanings of the other words in the list (the only ones a word the bank does not have can use).
  function poolFor(row, rows, bank) {
    var out = [], seen = Object.create(null);
    var add = function (cand) {
      var k = keyOf(cand.word);
      if (!k || seen[k] || k === row.key || !line(cand.def)) return;
      if (wrongProblem(row, cand, bank, out)) return;
      // A word of the list that a student could take for this one (looksAlike).
      if (cand.from === 'list' && looksAlike(row, cand.word, bank, [cand.def])) return;
      seen[k] = true;
      out.push(cand);
    };
    (row.sense && Array.isArray(row.sense.distractors) ? row.sense.distractors : []).forEach(function (id) {
      var s = senseById(bank, id);
      if (s && line(s.def)) add({ id: s.id, word: line(s.word, 60), def: line(s.def), from: 'bank' });
    });
    // Words of the same kind (noun, verb...) first, so the kind of word is not a clue.
    var same = function (other) { return row.pos && other.pos === row.pos ? 0 : 1; };
    rows.filter(function (other) { return other !== row && other.def; }).map(function (other, i) { return { other: other, i: i }; })
      .sort(function (x, y) { return same(x.other) - same(y.other) || x.i - y.i; })
      .forEach(function (p) { add({ id: p.other.senseId, word: p.other.word, def: p.other.def, from: 'list' }); });
    return out;
  }
  // Three wrong answers from the first POOL candidates, chosen so that the right answer is not usually the longest or the
  // shortest: a seeded draw says how many of the three are shorter than the right answer (0 to 3), and the trio that
  // makes it true with the best-ranked candidates, nearest in length, is used (the trial's method).
  function balancedTrio(answer, pool, seed) {
    var top = pool.slice(0, POOL);
    if (top.length <= WRONG) return top.slice();
    var want = parseInt(fnv(seed), 16) % 4, size = line(answer).length, best = null, bestScore = Infinity;
    for (var i = 0; i < top.length; i++) for (var j = i + 1; j < top.length; j++) for (var k = j + 1; k < top.length; k++) {
      var trio = [top[i], top[j], top[k]];
      var shorter = trio.filter(function (c) { return c.def.length < size; }).length;
      var near = trio.reduce(function (n, c) { return n + Math.abs(c.def.length - size); }, 0);
      var score = Math.abs(shorter - want) * 1000 + (i + j + k) * 10 + near / 10;
      if (score < bestScore) { bestScore = score; best = trio; }
    }
    return best;
  }
  // ---------------------------------------------------------------------------
  // Word forms (2026-11-13): the plain English endings, so a sentence may have "predators" for predator, and the
  // wrong words can be written the same way ("habitats"). Only regular forms are made; a word that cannot be written
  // in the form safely (an irregular verb, a word for a thing that cannot be counted...) is left out, never guessed.
  // ---------------------------------------------------------------------------
  var FORMS = { noun: ['s'], verb: ['s', 'ed', 'ing'], adjective: ['er', 'est'], '': ['s', 'ed', 'ing'] };
  var IRREGULAR = Object.create(null), ODD_PLURAL = Object.create(null), ODD_ADJECTIVE = Object.create(null);
  // Verbs whose past is not made with -ed (and the same with a prefix: become, understand, overcome).
  ('arise awake be bear beat begin bend bet bid bind bite bleed blow break breed bring build burn burst buy cast catch choose cling come cost creep cut deal dig dive do '
    + 'draw dream drink drive eat fall feed feel fight find flee fling fly forbid forget forgive freeze get give go grind grow hang have hear hide hit hold hurt keep '
    + 'kneel know lay lead lean leap learn leave lend let lie light lose make mean meet pay put quit read rid ride ring rise run say see seek sell send set sew shake '
    + 'shed shine shoot show shrink shut sing sink sit slay sleep slide sling slit smell speak speed spell spend spill spin spit split spoil spread spring stand steal '
    + 'stick sting stink stride strike string strive swear sweep swell swim swing take teach tear tell think throw thrust tread wake wear weave weep wet win wind wring write').split(' ').forEach(function (w) { IRREGULAR[w] = true; });
  ('man woman child person mouse louse goose foot tooth ox sheep deer fish moose species series aircraft cactus fungus nucleus radius stimulus alga larva '
    + 'bacterium datum medium criterion phenomenon analysis axis crisis hypothesis oasis thesis index appendix matrix vertex information '
    + 'prey offspring salmon trout bison swine cattle police people news equipment furniture luggage advice homework evidence knowledge').split(' ').forEach(function (w) { ODD_PLURAL[w] = true; });
  ('good bad far little many much well ill fun real right wrong just worth main live male female same').split(' ').forEach(function (w) { ODD_ADJECTIVE[w] = true; });
  function irregular(base) {
    return !!IRREGULAR[base] || ['be', 'for', 'fore', 'mis', 'out', 'over', 're', 'un', 'under', 'up', 'with'].some(function (p) { return base.length > p.length + 1 && base.indexOf(p) === 0 && !!IRREGULAR[base.slice(p.length)]; });
  }
  // The vowel sounds of a word, about (a silent last e is not one): stop 1, happy 2, visit 2.
  function beats(w) { return (w.replace(/^y/, '').replace(/([^aeiouy])e$/, '$1').match(/[aeiouy]+/g) || []).length; }
  // Which plain form of base a word is: '' (the word itself), 's', 'ed', 'ing', 'er' or 'est', or null. It reads the
  // forms a sentence may have (volcanoes, leaves, stopped), more than inflect() makes.
  function formOf(token, base, pos) {
    var t = keyOf(token), b = keyOf(base);
    if (!t || !b) return null;
    if (t === b) return '';
    var e = /e$/.test(b), d = b + b.charAt(b.length - 1), y = /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'i' : '';
    var c = { s: [b + 's', b + 'es'], ed: [b + 'ed', e ? b + 'd' : '', d + 'ed'], ing: [b + 'ing', b.replace(/e$/, '') + 'ing', d + 'ing', /ie$/.test(b) ? b.slice(0, -2) + 'ying' : ''],
      er: [b + 'er', e ? b + 'r' : '', d + 'er'], est: [b + 'est', e ? b + 'st' : '', d + 'est'] };
    if (y) { c.s.push(y + 'es'); c.ed.push(y + 'ed'); c.er.push(y + 'er'); c.est.push(y + 'est'); }
    if (/f$/.test(b)) c.s.push(b.slice(0, -1) + 'ves');
    if (/fe$/.test(b)) c.s.push(b.slice(0, -2) + 'ves');
    var allowed = own(FORMS, pos || '') ? FORMS[pos || ''] : [];
    for (var i = 0; i < allowed.length; i++) if (c[allowed[i]].indexOf(t) >= 0) return allowed[i];
    return null;
  }
  // A word in a form, made by the regular rules: '' when the word cannot be written in that form safely. def is the word's
  // meaning: a noun gets -s only when its meaning is written for one thing ("A place where...", "An animal that...", "The
  // natural place where..."), so "erosion" ("The loss of land") and "sand" ("Grains of rock") are never made plural.
  var ONE_THING = /^(?:(?:an?|one|any|someone|somebody)\b|the (?:[a-z]+ ){0,2}(?:place|part|area|home|room|piece|person|animal|plant|building|group|unit|object|tool|line|path|hole|shape|side|edge|point|space|body)\b)/i;
  function inflect(base, form, pos, def) {
    var b = keyOf(base);
    if (!b || /[^a-z]/.test(b)) return '';
    if (!form) return b;
    var cvc = /[^aeiou][aeiou][^aeiouwxy]$/.test(b) && !/qu/.test(b);
    if (form === 's') {
      if (pos === 'noun') {
        if (ODD_PLURAL[b] || /(?:us|is|[^f]fe?|[^aeiou]o|man|ach|och)$/.test(b) || !ONE_THING.test(line(def))) return '';
      } else if (pos !== 'verb' || b === 'be' || b === 'have') return '';
      if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ies';
      if (/z$/.test(b)) return '';
      if (/(?:s|x|ch|sh)$/.test(b)) return b + 'es';
      if (/[^aeiou]o$/.test(b)) return b + 'es';
      return b + 's';
    }
    if (form === 'ed' || form === 'ing') {
      if (pos !== 'verb' || /c$/.test(b) || (form === 'ed' && irregular(b))) return '';
      if (form === 'ed' && /e$/.test(b)) return b + 'd';
      if (form === 'ed' && /[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied';
      if (form === 'ing' && b === 'be') return 'being';
      if (form === 'ing' && /ie$/.test(b)) return b.slice(0, -2) + 'ying';
      if (form === 'ing' && /[^eoy]e$/.test(b)) return b.slice(0, -1) + 'ing';
      // stop, stopped; a longer word ending -er, -en or -on is not stressed there (gathered, happened); but visit, visited
      // and admit, admitted hang on the stress, so any other longer one is left out.
      if (cvc) return beats(b) === 1 ? b + b.charAt(b.length - 1) + form : /(?:[^f]er|en|on)$/.test(b) ? b + form : '';
      return b + form;
    }
    if (form === 'er' || form === 'est') {
      if (pos !== 'adjective' || ODD_ADJECTIVE[b]) return '';
      if (/[^aeiou]y$/.test(b)) return beats(b) <= 2 ? b.slice(0, -1) + 'i' + form : '';
      if (beats(b) !== 1) return '';
      if (/e$/.test(b)) return b + form.slice(1);
      return cvc ? b + b.charAt(b.length - 1) + form : b + form;
    }
    return '';
  }
  function headOf(bank, word) { try { return bank && typeof bank.head === 'function' ? bank.head(word) || null : null; } catch (_) { return null; } }
  // True when base is what the regular endings of key give (cats: cat, stories: story, hopped: hop). These are the
  // rules of head() in packets_vocab_bank_en.js; anything else the bank finds comes from its table of irregular forms.
  function regularFormOf(key, base) {
    var k = keyOf(key), c = [];
    if (/ies$/.test(k)) c.push(k.slice(0, -3) + 'y');
    if (/(s|x|z|ch|sh|o)es$/.test(k)) c.push(k.slice(0, -2));
    if (/[^s]s$/.test(k)) c.push(k.slice(0, -1));
    if (/ied$/.test(k)) c.push(k.slice(0, -3) + 'y');
    if (/ed$/.test(k)) { c.push(k.slice(0, -2), k.slice(0, -1)); if (/([bdgklmnprt])\1ed$/.test(k)) c.push(k.slice(0, -3)); }
    if (/ing$/.test(k)) { c.push(k.slice(0, -3), k.slice(0, -3) + 'e'); if (/([bdgklmnprt])\1ing$/.test(k)) c.push(k.slice(0, -4)); }
    return c.indexOf(keyOf(base)) >= 0;
  }
  // The word a typed NAME would have been read as, or ''. A first capital on a word the bank knows only as an
  // irregular form of another word is taken as a name: "Maria" is in that table as a form of "mare" and the file
  // asked students for "A female horse" (found 2026-11-16). "Cats" and "Habitats" still find cat and habitat.
  function nameReadAs(bank, word) {
    var first = text(word).charAt(0);
    if (!first || first === first.toLowerCase()) return '';
    var head = headOf(bank, word);
    return head && keyOf(head) !== keyOf(word) && !regularFormOf(word, head) ? keyOf(head) : '';
  }
  // A first capital stays a first capital: "Habitats" for a list typed "Habitat".
  function withCase(out, like) { var c = text(like).charAt(0); return c && c !== c.toLowerCase() ? out.charAt(0).toUpperCase() + out.slice(1) : out; }
  // What the bank says about a word, for writing it in a form: { base, pos, def } of the sense id given or of its first
  // sense of that kind, or null when the bank does not have it.
  function wordInfo(bank, word, pos, id) {
    var s = id ? senseById(bank, id) : null;
    if (!s || (pos && s.pos !== pos)) s = sensesOf(bank, word).filter(function (x) { return !pos || x.pos === pos; })[0] || null;
    return s ? { base: keyOf(s.word), pos: line(s.pos, 20), def: line(s.def) } : null;
  }
  // A list row, for writing its word in a form. A word the bank does not have is only ever used as the teacher typed it.
  function rowInfo(o) { return o.sense ? { base: keyOf(o.base || o.word), pos: o.pos || '', def: o.def } : { base: o.key, pos: o.pos || '', def: o.def, own: true }; }
  // word, written in the form ('' for the word the meaning is for), or '' when it cannot be.
  function inForm(word, info, form, bank) {
    if (!info) return '';
    if (!form) return info.own ? normalizeWord(word) : withCase(info.base, word);
    if (info.own) return '';
    var out = inflect(info.base, form, info.pos, info.def), h = out ? headOf(bank, out) : null;
    return out && (!h || h === info.base) ? withCase(out, word) : '';
  }

  // Fill the blank: the sentence with the word as a blank. The word must be in it once, as written in the list or in a
  // plain form of it (2026-11-13: "The deer watched for predators" works for predator; the answer is then "predators").
  //   blankSentence(sentence, word, { bank, base, pos }) -> { ask, article, answer, form, why }
  // base: the word the meaning is for (bank.head(word) when left out); pos: its kind (noun, verb...), which forms it may have.
  function blankSentence(sentence, word, opts) {
    var s = line(sentence), w = keyOf(word), o = opts || {};
    if (!s || !w) return { ask: '', why: 'There is no example sentence.' };
    var norm = s.replace(/’/g, "'");
    var base = keyOf(o.base || headOf(o.bank, w) || w), pos = line(o.pos, 20), found = [], re;
    if (/[ '’-]/.test(w)) {
      // A word of more than one part ("food chain") is found as written.
      var esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try { re = new RegExp('(^|[^\\p{L}\\p{M}])(' + esc + ')(?![\\p{L}\\p{M}])', 'giu'); } catch (_) { re = new RegExp('(^|\\W)(' + esc + ')(?!\\w)', 'gi'); }
      norm.replace(re, function (m, before, at, offset) {
        var start = offset + before.length, end = start + at.length;
        if ((start > 0 && norm.charAt(start - 1) === '-') || norm.charAt(end) === '-') return m;
        found.push({ at: start, text: s.slice(start, end), form: base === w ? '' : null });
        return m;
      });
    } else {
      var postContr, preContr;
      try {
        re = /[\p{L}\p{M}]+/gu;
        postContr = /^['’](?!s(?![\p{L}\p{M}]))[\p{L}\p{M}]/u;
        preContr = /[\p{L}\p{M}]['’]$/u;
      } catch (_) {
        re = /[A-Za-z]+/g;
        postContr = /^['’](?!s(?![A-Za-z]))[A-Za-z]/;
        preContr = /[A-Za-z]['’]$/;
      }
      norm.replace(re, function (token, offset) {
        var end = offset + token.length;
        if ((offset > 0 && norm.charAt(offset - 1) === '-') || norm.charAt(end) === '-') return token;
        if (postContr.test(norm.slice(end)) || (offset >= 2 && preContr.test(norm.slice(0, offset)))) return token;
        var orig = s.slice(offset, end), k = keyOf(orig);
        if (k === w) { found.push({ at: offset, text: orig, form: formOf(w, base, pos) }); return token; }
        var form = formOf(k, base, pos), h = form != null ? headOf(o.bank, k) : null;
        if (form != null && (!h || h === base)) found.push({ at: offset, text: orig, form: form });
        return token;
      });
    }
    if (!found.length) return { ask: '', why: 'The sentence does not have the word as it is written in your list, or with a plain ending like -s, -ed or -ing. Edit the sentence.' };
    if (found.length > 1) return { ask: '', why: 'The word is in the sentence more than once. Edit the sentence.' };
    var f = found[0], a = /(?:^|[\s"“‘'(\[])(an?)\s+$/i.exec(s.slice(0, f.at));
    // The answer is the word as the sentence has it, with the list's first letter (a capital where the list has one).
    var answer = keyOf(f.text) === w ? normalizeWord(word) : withCase(keyOf(f.text), word);
    return { ask: s.slice(0, f.at) + '___' + s.slice(f.at + f.text.length), article: a ? a[1].toLowerCase() : '', answer: answer, form: f.form, why: '' };
  }
  // True when a word is spoken starting with a vowel sound (takes "an"), false for a consonant sound (takes "a").
  // Prevents grammatical giveaways on silent-h words (hour, honest, honor, heir, herb*) and consonant-sound vowel
  // spellings (uni-/use-/usa-/usu-/util-/eu-/ew-/one/once) such as "a unified whole" vs "a invited whole".
  function vowelSoundStart(word) {
    var w = line(word).toLowerCase().replace(/^[^a-z]+/, '');
    if (!w) return false;
    if (/^(?:hour|honest|honor|honour|heir|herb(?:al|ivor|s)?\b|herbal|herbivor)/i.test(w)) return true;
    if (!/^[aeiou]/.test(w)) return false;
    if (/^(?:one(?:\b|[-'])|once\b)/i.test(w)) return false;
    if (/^(?:eu|ew)/i.test(w)) return false;
    if (/^u(?:s[aeu]|til|top|k[eu]|ra|ri|ro|vul|nanim|biquit|tensil)/i.test(w)) return false;
    if (/^uni(?!(?:dent|mp|nc|nd|nf|nh|nj|nl|nm|nn|np|nr|ns|nt|nv))/i.test(w)) return false;
    return true;
  }
  // Wrong words for a blank (2026-11-13: of the same kind as the word, noun with noun, and in the sentence's form).
  //   1. Words from the teacher's list (the trial: related words often fit the sentence too), the bank's "does not fit"
  //      words first, written in the sentence's form; a word that cannot be is left out.
  //   2. When the list has too few: the bank's own words that do not fit this sentence (sense.blanks, checked for it and
  //      already in its form), only while the sentence is the bank's own.
  //   3. Words of the list whose kind is not known (a word the bank does not have), as typed, when no form is needed.
  // After "a" choices must start with a consonant sound, after "an" with a vowel sound, so the article is never a clue.
  function blankPool(row, rows, b, bank) {
    var out = [], seen = Object.create(null), base = keyOf(row.base || row.word), form = b.form;
    seen[row.key] = seen[keyOf(b.answer)] = true;
    var needVowel = b.article ? vowelSoundStart(b.answer) : false;
    // After a or an every choice starts with the same kind of sound as the answer (a unified whole -> consonant sounds, never "a invited").
    // listed: a word of the teacher's list, which must not be one a student could take for this one (looksAlike).
    var add = function (w, listed) {
      var k = keyOf(w);
      if (!k || seen[k] || (b.article && vowelSoundStart(w) !== needVowel)) return;
      var h = headOf(bank, k);
      if (h && h === base) return;
      if (sameFamily(base, k, bank) || (listed && looksAlike(row, k, bank, listed.def ? [listed.def] : []))) return;
      seen[k] = true;
      out.push(normalizeWord(w));
    };
    var fits = (row.sense && Array.isArray(row.sense.blanks) ? row.sense.blanks : []).map(keyOf);
    // A fixed mix for each word, so the same few list words are not the wrong answers everywhere.
    var others = mixed(rows.filter(function (o) { return o !== row && o.key !== row.key; }), 'blank|' + row.key);
    var written = function (o) { return form == null ? o.word : inForm(o.word, rowInfo(o), form, bank); };
    var same = others.filter(function (o) { return !row.pos || o.pos === row.pos; }).map(function (o, i) { return { w: written(o), i: i, o: o }; }).filter(function (p) { return !!p.w; });
    same.sort(function (x, y) { return (fits.indexOf(keyOf(x.w)) >= 0 ? 0 : 1) - (fits.indexOf(keyOf(y.w)) >= 0 ? 0 : 1) || x.i - y.i; }).forEach(function (p) { add(p.w, p.o); });
    if (row.sense && row.example === line(row.sense.example)) (row.sense.blanks || []).forEach(function (w) {
      // The curation chose these words for this sentence. One the bank has is used only when it has a meaning of the same kind.
      if (!headOf(bank, w) || !row.pos || sensesOf(bank, w).some(function (s) { return s.pos === row.pos; })) add(w);
    });
    if (row.pos && !form) others.filter(function (o) { return !o.pos; }).forEach(function (o) { add(o.word, o); });
    return out;
  }
  // Why a sentence has too few wrong words, in plain words.
  function blankShort(row, b) {
    var kind = row.pos ? row.pos + 's' : 'words';
    var how = b.form ? ' that can be written like ' + b.answer : '';
    var odd = !!b.article && vowelSoundStart(b.answer) !== (b.article === 'an');
    var after = odd ? ' start with a ' + (vowelSoundStart(b.answer) ? 'vowel' : 'consonant') + ' sound, as "' + b.answer + '" does after "' + b.article + '"' : ' can go after "' + b.article + '"';
    return 'Fill the blank needs 3 other ' + kind + ' from your list' + how + (b.article ? (how ? ' and' : ' that') + after : '')
      + '. Add words to the list' + (b.article || b.form ? ', or edit the sentence.' : '.');
  }
  // Meaning to word for a word typed in another form ("cats", with the meaning of "cat"): the wrong words are written the
  // same way ("dogs") when every one of them can be; else the question asks for the word the meaning is for ("cat"), and
  // step 2 says so. { answer, wrong: [word, ...], base: true when it asks for that word, form }. 2026-11-13.
  function wordQuestion(row, bank) {
    var plain = { answer: row.word, wrong: row.wrong.map(function (c) { return c.word; }), base: false, form: '' };
    if (!row.base || !row.def || row.wrong.length < 2) return plain;
    var form = formOf(row.word, row.base, row.pos);
    if (form) {
      var made = row.wrong.map(function (c) { var info = wordInfo(bank, c.word, '', c.id); return inForm(c.word, info, form, bank); });
      var keys = made.map(keyOf).concat(row.key);
      if (made.every(Boolean) && keys.every(function (k, i) { return keys.indexOf(k) === i; })) return { answer: row.word, wrong: made, base: false, form: form };
    }
    var back = row.wrong.map(function (c) { return inForm(c.word, wordInfo(bank, c.word, '', c.id), '', bank) || c.word; });
    var answer = withCase(row.base, row.word), all = back.map(keyOf).concat(keyOf(answer));
    if (!all.every(function (k, i) { return all.indexOf(k) === i; })) back = plain.wrong;
    return { answer: answer, wrong: back, base: true, form: '' };
  }

  // The questions for a list, as the teacher's check screen shows them.
  //   draftRows({ words: [word, ...] | parseWords(...).words, bank, edits })
  // edits (what the page keeps on the device; see packets-vocab.js):
  //   { words: { key: { sense, def, example, pos, wrong: [{ id, word, def }], wrongFor, blank: [word], blankFor } },
  //     senses: { senseId: { def, example } } }
  // Each row: { word, key, inBank, senses, senseId, sense, pos, def, example, edited, checked, own, pool, wrong,
  //   problems: [plain text for each wrong answer], blank: { ask, why, pool, wrong, problems } }
  function draftRows(input) {
    var o = input || {};
    var bank = o.bank || null;
    var pics = o.pictures && typeof o.pictures.has === 'function' && typeof o.pictures.file === 'function' ? o.pictures : null;
    var extPics = o.readingSymbolsExt && typeof o.readingSymbolsExt.has === 'function' && typeof o.readingSymbolsExt.file === 'function' ? o.readingSymbolsExt : null;
    var sem = o.semantic && typeof o.semantic.lookup === 'function' ? o.semantic : null;
    var art = o.art && typeof o.art.svgRefusal === 'function' ? o.art : null;
    var useDiagrams = o.diagrams === true && o.matcher && typeof o.matcher.matchWord === 'function' ? o.matcher : null;
    var edits = isObject(o.edits) ? o.edits : {};
    var wordEdits = isObject(edits.words) ? edits.words : {};
    var senseEdits = isObject(edits.senses) ? edits.senses : {};
    var list = (Array.isArray(o.words) ? o.words : []).map(function (w) { return typeof w === 'string' ? w : w && w.word; }).map(normalizeWord).filter(Boolean);
    var seen = Object.create(null);
    list = list.filter(function (w) { var k = keyOf(w); if (seen[k]) return false; seen[k] = true; return true; }).slice(0, MAX_WORDS);
    var rows = list.map(function (word) {
      var key = keyOf(word), mine = own(wordEdits, key) && isObject(wordEdits[key]) ? wordEdits[key] : {};
      var asName = nameReadAs(bank, word);
      var senses = asName ? [] : sensesOf(bank, word);
      // 2026-11-28: a word found only in the extended list keeps the meaning the teacher typed for it (or a starter set
      // gave it) while it was not found, until they pick one of the list's meanings or clear their own.
      var keptOwn = !!line(mine.def) && senses.length > 0 && senses.every(function (s) { return s.ext === true; });
      var sense = keptOwn ? null : senses.filter(function (s) { return s.id === mine.sense; })[0] || senses[0] || null;
      var row = { word: word, key: key, inBank: senses.length > 0, senses: senses, sense: sense, own: !sense, base: '' };
      if (asName) row.asName = asName;
      if (keptOwn) row.keptOwn = true;
      if (sense) {
        var changed = own(senseEdits, sense.id) && isObject(senseEdits[sense.id]) ? senseEdits[sense.id] : {};
        row.senseId = sense.id;
        // The word the meaning is written for, when the list has another form of it ("cats": the meaning of "cat").
        if (line(sense.word, 60) && keyOf(sense.word) !== key) row.base = line(sense.word, 60);
        row.pos = line(sense.pos, 20);
        row.def = line(changed.def) || line(sense.def);
        row.example = changed.example != null ? line(changed.example) : line(sense.example);
        row.edited = !!(line(changed.def) && line(changed.def) !== line(sense.def)) || (changed.example != null && line(changed.example) !== line(sense.example));
        row.checked = sense.checked === 'good' || sense.checked === 'fixed' ? sense.checked : '';
      } else {
        row.senseId = 'own:' + key;
        row.pos = line(mine.pos, 20);
        row.def = line(mine.def);
        row.example = line(mine.example);
        row.edited = !!row.def;
        row.checked = '';
        // A meaning found online (packets-vocab-lookup.html): "from the internet, not checked", or changed by the teacher since.
        if (isObject(mine.net) && line(mine.net.def) && row.def) row.net = { source: line(mine.net.source, 120), license: line(mine.net.license, 40), changed: line(mine.net.def) !== row.def };
      }
      // Its picture, when the picture set, opt-in diagram matcher, or teacher upload has one and the teacher did not leave it out.
      row.picture = '';
      row.pictureSource = '';
      row.customPicture = '';
      row.customPictureCredit = null;
      row.diagramSvg = '';
      row.pictureLookupWord = '';
      row.pictureOff = mine.noPicture === true;
      row.group = isGroupWord(word);
      if (!row.pictureOff && !row.group) {
        var rawCustom = isObject(mine.customPicture) ? mine.customPicture.dataUri : (typeof mine.customPicture === 'string' ? mine.customPicture : '');
        var safeCustom = rawCustom ? validCustomDataUri(rawCustom, art) : '';
        if (safeCustom) {
          row.customPicture = safeCustom;
          row.customPictureCredit = isObject(mine.customPicture) && isObject(mine.customPicture.credit) ? mine.customPicture.credit : null;
          row.picture = 'own:' + key;
          row.pictureSource = 'own';
        } else {
          if (pics) {
            try { row.picture = pics.has(word) ? String(pics.file(word) || '') : ''; } catch (_) { row.picture = ''; }
            if (row.picture) row.pictureSource = 'symbol';
          }
          if (!row.picture && extPics) {
            try { row.picture = extPics.has(word) ? String(extPics.file(word) || '') : ''; } catch (_) { row.picture = ''; }
            if (row.picture) row.pictureSource = 'symbol';
          }
          if (!row.picture && useDiagrams) {
            try {
              var matched = useDiagrams.matchWord({ word: word, lemma: row.base || '', definition: row.def || '' }, { symbols: pics, readingSymbolsExt: extPics, semantic: sem, preferDiagrams: true });
              if (matched && matched.set === 'diagram' && svgSafe(matched.svg, art) && !diagramNamesWord(matched.svg, word, row.base)) {
                row.picture = 'diagram:' + String(matched.matchedKey || key);
                row.pictureSource = 'diagram';
                row.diagramSvg = matched.svg;
              } else if (matched && matched.file) {
                row.picture = String(matched.file);
                row.pictureSource = 'symbol';
                row.pictureLookupWord = String(matched.word || '');
              }
            } catch (_) { /* ignore diagram match failure */ }
          }
        }
      }
      row.mine = mine;
      return row;
    });
    rows.forEach(function (row) {
      row.pool = row.def ? poolFor(row, rows, bank) : [];
      var kept = row.mine.wrongFor === row.senseId && Array.isArray(row.mine.wrong) ? row.mine.wrong.filter(function (c) { return isObject(c) && line(c.def) && line(c.word); }).slice(0, 4)
        .map(function (c) { return { id: line(c.id, 80), word: line(c.word, 60), def: line(c.def), from: c.from === 'list' ? 'list' : c.from === 'teacher' ? 'teacher' : 'bank' }; }) : [];
      // A word typed in another form ("cats"): the 3 are chosen from the candidates that can be written the same way, when
      // there are 3, so Meaning to word can ask "cats" among "dogs", "owls"... (wordQuestion). 2026-11-13.
      var form = row.base && row.def ? formOf(row.word, row.base, row.pos) : '';
      var fit = form ? row.pool.filter(function (c) { return !!inForm(c.word, wordInfo(bank, c.word, '', c.id), form, bank); }) : [];
      var hasCustomWrong = kept.length >= 2 && kept.length <= 4;
      row.wrong = hasCustomWrong ? kept : row.def ? balancedTrio(row.def, fit.length >= WRONG ? fit : row.pool, row.key + '|' + row.senseId) : [];
      row.customWrong = hasCustomWrong;
      row.problems = row.wrong.map(function (c) { return wrongProblem(row, c, bank, row.wrong); });
      row.wordAsk = wordQuestion(row, bank);
      var b = blankSentence(row.example, row.word, { bank: bank, base: row.base || row.word, pos: row.pos });
      var bpool = b.ask ? blankPool(row, rows, b, bank) : [];
      var bkept = row.mine.blankFor === row.senseId + '|' + b.ask && Array.isArray(row.mine.blank) ? row.mine.blank.map(function (w) { return normalizeWord(w); }).filter(Boolean).slice(0, WRONG) : [];
      row.blank = { ask: b.ask, why: b.why, answer: b.ask ? b.answer : row.word, form: b.ask ? b.form : '', pool: bpool, wrong: bkept.length === WRONG ? bkept : bpool.slice(0, WRONG), problems: [] };
      if (b.ask && bpool.length < WRONG) row.blank.why = blankShort(row, b);
      var itself = keyOf(row.base || row.word);
      row.blank.problems = row.blank.wrong.map(function (w, i) {
        if (keyOf(w) === row.key || keyOf(w) === keyOf(row.blank.answer) || headOf(bank, w) === itself) return 'This is the word itself.';
        if (row.blank.wrong.some(function (x, j) { return j !== i && keyOf(x) === keyOf(w); })) return 'This word is listed twice.';
        return '';
      });
      delete row.mine;
    });
    rows.forEach(function (row) { row.pictureWrong = row.picture ? pictureWrong(row, rows, bank, pics, useDiagrams, art, extPics) : []; });
    return rows;
  }
  // The 3 other words of a picture question: list words with a picture (a fixed mix, the same kind of word first),
  // then the bank's wrong-answer words that have one. Never a second right answer: not the word or a form of it, not a
  // picture already used, no meaning close to one of the word's, neither word in the other's meaning.
  // Words for a group of things (food, animal, toy...): in a picture question more than one picture could show one
  // (an orange is food), so they are never asked and never one of the other pictures. A form of one counts too (toys).
  var GROUP_WORDS = Object.create(null);
  ('animal pet food fruit vegetable plant flower insect bug mammal reptile amphibian creature vehicle transport toy tool clothes clothing '
    + 'furniture drink meat snack meal dessert sweet candy shape color number letter sport game job person people family '
    + 'building place weather instrument machine container thing object baby child kid adult grown-up animal home').split(' ').forEach(function (w) { GROUP_WORDS[w] = true; });
  function isGroupWord(word) {
    var k = keyOf(word);
    return !!GROUP_WORDS[k] || (/s$/.test(k) && (!!GROUP_WORDS[k.slice(0, -1)] || (/es$/.test(k) && !!GROUP_WORDS[k.slice(0, -2)]))) || /ies$/.test(k) && !!GROUP_WORDS[k.slice(0, -3) + 'y'] || k === 'children';
  }
  function pictureWrong(row, rows, bank, pics, matcher, art, extPics) {
    var out = [], files = [row.picture];
    var base = function (w) { try { return bank && typeof bank.head === 'function' ? keyOf(bank.head(w) || w) : keyOf(w); } catch (_) { return keyOf(w); } };
    var mine = meaningsOf(bank, row.word, [row.def]);
    var add = function (word, pos, from, knownFile) {
      if (out.length >= WRONG) return;
      var k = keyOf(word), file = knownFile || '';
      if (!k || k === row.key || isGroupWord(word) || base(word) === base(row.word) || sameFamily(row.word, word, bank) || out.some(function (c) { return c.key === k; })) return;
      if (!file && pics) { try { file = pics.has(word) ? String(pics.file(word) || '') : ''; } catch (_) { file = ''; } }
      if (!file && extPics) { try { file = extPics.has(word) ? String(extPics.file(word) || '') : ''; } catch (_) { file = ''; } }
      if (!file && matcher && typeof matcher.getDiagram === 'function') {
        try {
          var dg = matcher.getDiagram(word);
          if (dg && dg.matchedKey && svgSafe(dg.svg, art) && !diagramNamesWord(dg.svg, word)) file = 'diagram:' + dg.matchedKey;
        } catch (_) {}
      }
      if (!file || files.indexOf(file) >= 0) return;
      var theirs = meaningsOf(bank, word, []);
      if (theirs.some(function (d) { return hasWord(d, row.word) || mine.some(function (m) { return closeMeaning(m, d); }); })) return;
      if (mine.some(function (m) { return hasWord(m, word); })) return;
      files.push(file);
      out.push({ word: line(word, 60), key: k, picture: file, from: from });
    };
    var same = function (o) { return row.pos && o.pos === row.pos ? 0 : 1; };
    mixed(rows.filter(function (o) { return o !== row && o.picture; }), 'picture|' + row.key).map(function (o, i) { return { o: o, i: i }; })
      .sort(function (x, y) { return same(x.o) - same(y.o) || x.i - y.i; })
      .forEach(function (p) { add(p.o.word, p.o.pos, 'list', p.o.picture); });
    (row.sense && Array.isArray(row.sense.distractors) ? row.sense.distractors : []).forEach(function (id) {
      var s = senseById(bank, id);
      if (s && line(s.word)) add(line(s.word, 60), s.pos, 'bank');
    });
    return out;
  }
  // How many words of a list have a picture, and whether picture questions can be offered.
  function pictureCount(rows) {
    var n = (rows || []).filter(function (r) { return !!r.picture; }).length;
    return { withPicture: n, offered: n >= MIN_PICTURES, need: MIN_PICTURES };
  }
  // The next candidate for wrong answer i of a row: the first in the pool that is not on screen now, after the one
  // there (it cycles). For Fill the blank pass kind 'blank'. Returns the new candidate, or null when there is none.
  function swap(row, i, kind) {
    if (kind === 'blank') {
      var words = row.blank.pool, nowB = row.blank.wrong;
      if (!words.length) return null;
      var atB = words.indexOf(nowB[i]);
      for (var s = 1; s <= words.length; s++) {
        var w = words[(atB + s + words.length) % words.length];
        if (nowB.indexOf(w) < 0 && keyOf(w) !== row.key) return w;
      }
      return null;
    }
    var pool = row.pool, now = row.wrong;
    if (!pool.length) return null;
    var at = -1;
    pool.forEach(function (c, k) { if (now[i] && keyOf(c.word) === keyOf(now[i].word)) at = k; });
    for (var t = 1; t <= pool.length; t++) {
      var c = pool[(at + t + pool.length) % pool.length];
      if (!now.some(function (x) { return keyOf(x.word) === keyOf(c.word); })) return c;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // The questions, the lesson and the file
  // ---------------------------------------------------------------------------
  // Why a row cannot give a question of this kind ('' when it can).
  function rowStop(row, type) {
    // A picture question needs the word's picture and 3 others, not a meaning.
    if (type === 'picture' || type === 'picword') {
      if (row.pictureOff) return 'You left it out of the picture questions.';
      if (row.group) return 'It is a word for a group of things, so more than one picture could show it.';
      if (!row.picture) return 'The picture set has no picture for it.';
      if ((row.pictureWrong || []).length < WRONG) return 'It needs 3 other words with a picture. Add more words that have one.';
      return '';
    }
    if (type === 'word_parts') {
      var wp = analyzeWordParts(row.word, null);
      if (!wp) return 'This word does not have a recognized prefix, root, or suffix in the word-parts table.';
      return '';
    }
    if (!row.def) return row.inBank ? 'It has no meaning.' : 'Type a meaning for it.';
    if (type === 'own_it') return '';
    if (type === 'example_sort') {
      if ((row.wrong || []).length < 1) return 'Add at least one more word so a non-example can be built.';
      return '';
    }
    if (type === 'context_clue') {
      if ((row.wrong || []).length < 2) return 'It needs at least 2 wrong answers.';
      return '';
    }
    // 2026-11-29: a meaning that uses the word itself gives the answer away in both question kinds (the right choice
    // is the only one with the word in it; the question holds its own answer). The bank's own meanings are checked
    // for this when it is built; a meaning a teacher types never was. The same test the wrong answers get.
    if ((type === 'meaning' || type === 'word') && namesWord([row.def], row.word, null)) return 'Its meaning uses the word "' + row.word + '" itself. Change the meaning so it does not give the answer.';
    var minWrong = row.customWrong ? 2 : WRONG;
    if (row.wrong.length < minWrong) return 'It needs ' + minWrong + ' wrong answers. Add more words to the list, so their meanings can be used.';
    if (type === 'blank') {
      if (row.blank.why) return row.blank.why;
      if (row.blank.wrong.length < WRONG) return 'It needs 3 other words from your list.';
    }
    return '';
  }

  // Deterministic prefix/root/suffix analyzer for Wave 2 deep vocabulary (zero AI).
  // Cross-checks curated morphology bank, Greek/Latin root compounds, non-morphemic exception guards,
  // and real English stem validation so greedy stripping never invents false morphemes.
  var DEEP_PREFIXES = [
    ['counter', 'against / in response'], ['trans', 'across / through'], ['inter', 'between / among'],
    ['micro', 'small'], ['macro', 'large'], ['multi', 'many'], ['super', 'above / beyond'],
    ['under', 'below / too little'], ['over', 'too much / above'], ['anti', 'against / opposite'],
    ['auto', 'self'], ['semi', 'half / partly'], ['tele', 'far / distant'], ['fore', 'before / in front'],
    ['post', 'after'], ['pre', 'before'], ['dis', 'not / opposite'], ['mis', 'wrongly / badly'],
    ['non', 'not'], ['sub', 'under / below'], ['con', 'together / with'], ['com', 'together / with'],
    ['pro', 'forward / in favor of'], ['bio', 'life'], ['geo', 'earth'], ['hydro', 'water'],
    ['photo', 'light'], ['uni', 'one'], ['tri', 'three'], ['re', 'again / back'], ['un', 'not / opposite'],
    ['de', 'down / reverse'], ['ex', 'out / away'], ['in', 'not / into'], ['im', 'not / into'],
  ];
  var DEEP_SUFFIXES = [
    ['ology', 'study of'], ['ation', 'act or process of'], ['ition', 'act or process of'],
    ['ment', 'result or state of'], ['ness', 'state of being'], ['less', 'without'],
    ['able', 'capable of being'], ['ible', 'capable of being'], ['tion', 'act or process'],
    ['sion', 'state or process'], ['ious', 'full of / characterized by'], ['ous', 'full of / having'],
    ['ful', 'full of'], ['ist', 'person who practices'], ['ism', 'belief or system'],
    ['ize', 'make or cause to be'], ['ify', 'make into'], ['ity', 'state or quality of'],
    ['ing', 'action happening now'], ['est', 'most (comparing 3+)'], ['er', 'one who / more'],
    ['ly', 'in a way'], ['al', 'relating to'], ['ic', 'relating to'],
  ];
  var PART_DISTRACTORS = [
    'not / opposite', 'again / back', 'before', 'after', 'under / below', 'across / through',
    'between / among', 'together / with', 'without', 'full of', 'study of', 'act or process of',
    'life', 'earth', 'water', 'light', 'self', 'many', 'small', 'against / opposite',
  ];
  var CURATED_COMPOUND_ROOTS = {
    democracy: { partsExpr: 'demo + cracy', focusPart: 'demo', focusRole: 'root', focusMeaning: 'people' },
    democratic: { partsExpr: 'demo + crat + ic', focusPart: 'demo', focusRole: 'root', focusMeaning: 'people' },
    biology: { partsExpr: 'bio + logy', focusPart: 'bio', focusRole: 'root', focusMeaning: 'life' },
    biography: { partsExpr: 'bio + graph + y', focusPart: 'bio', focusRole: 'root', focusMeaning: 'life' },
    autobiography: { partsExpr: 'auto + bio + graph + y', focusPart: 'auto', focusRole: 'prefix', focusMeaning: 'self' },
    geography: { partsExpr: 'geo + graph + y', focusPart: 'geo', focusRole: 'root', focusMeaning: 'earth' },
    geology: { partsExpr: 'geo + logy', focusPart: 'geo', focusRole: 'root', focusMeaning: 'earth' },
    photosynthesis: { partsExpr: 'photo + syn + thesis', focusPart: 'photo', focusRole: 'root', focusMeaning: 'light' },
    photograph: { partsExpr: 'photo + graph', focusPart: 'photo', focusRole: 'root', focusMeaning: 'light' },
    hydroelectric: { partsExpr: 'hydro + electric', focusPart: 'hydro', focusRole: 'root', focusMeaning: 'water' },
    hydrosphere: { partsExpr: 'hydro + sphere', focusPart: 'hydro', focusRole: 'root', focusMeaning: 'water' },
    atmosphere: { partsExpr: 'atmo + sphere', focusPart: 'sphere', focusRole: 'root', focusMeaning: 'globe / layer' },
    ecosystem: { partsExpr: 'eco + system', focusPart: 'eco', focusRole: 'root', focusMeaning: 'environment / home' },
    microscope: { partsExpr: 'micro + scope', focusPart: 'micro', focusRole: 'prefix', focusMeaning: 'small' },
    microorganism: { partsExpr: 'micro + organism', focusPart: 'micro', focusRole: 'prefix', focusMeaning: 'small' },
    telescope: { partsExpr: 'tele + scope', focusPart: 'tele', focusRole: 'prefix', focusMeaning: 'far / distant' },
    telephone: { partsExpr: 'tele + phone', focusPart: 'tele', focusRole: 'prefix', focusMeaning: 'far / distant' },
    thermometer: { partsExpr: 'thermo + meter', focusPart: 'thermo', focusRole: 'root', focusMeaning: 'heat' },
    chronology: { partsExpr: 'chrono + logy', focusPart: 'chrono', focusRole: 'root', focusMeaning: 'time' },
    chronological: { partsExpr: 'chrono + log + ical', focusPart: 'chrono', focusRole: 'root', focusMeaning: 'time' },
    perimeter: { partsExpr: 'peri + meter', focusPart: 'peri', focusRole: 'prefix', focusMeaning: 'around' },
    predict: { partsExpr: 'pre + dict', focusPart: 'pre', focusRole: 'prefix', focusMeaning: 'before' },
    prediction: { partsExpr: 'pre + dict + ion', focusPart: 'pre', focusRole: 'prefix', focusMeaning: 'before' },
    transport: { partsExpr: 'trans + port', focusPart: 'trans', focusRole: 'prefix', focusMeaning: 'across / through' },
    transportation: { partsExpr: 'trans + port + ation', focusPart: 'trans', focusRole: 'prefix', focusMeaning: 'across / through' },
    construct: { partsExpr: 'con + struct', focusPart: 'struct', focusRole: 'root', focusMeaning: 'build' },
    reconstruct: { partsExpr: 're + con + struct', focusPart: 're', focusRole: 'prefix', focusMeaning: 'again / back' },
    destruct: { partsExpr: 'de + struct', focusPart: 'struct', focusRole: 'root', focusMeaning: 'build' },
    submarine: { partsExpr: 'sub + marine', focusPart: 'sub', focusRole: 'prefix', focusMeaning: 'under / below' },
    triangle: { partsExpr: 'tri + angle', focusPart: 'tri', focusRole: 'prefix', focusMeaning: 'three' },
    uniform: { partsExpr: 'uni + form', focusPart: 'uni', focusRole: 'prefix', focusMeaning: 'one' },
    bicycle: { partsExpr: 'bi + cycle', focusPart: 'bi', focusRole: 'prefix', focusMeaning: 'two' },
    recycle: { partsExpr: 're + cycle', focusPart: 're', focusRole: 'prefix', focusMeaning: 'again / back' },
    semicircle: { partsExpr: 'semi + circle', focusPart: 'semi', focusRole: 'prefix', focusMeaning: 'half / partly' },
  };
  var NON_PREFIX_WORDS = Object.create(null);
  (
    'predator predators predatory uncle uncles under understand understood unit unite united unity universe unique ' +
    'pretty prettier prettiest present presents presented presenting presence press pressed pressing pressure pressured pressures ' +
    'precious precise prefer prefix pregnant prepare prevent ready readiness readily real really reality realize realm ' +
    'reason reasons reasonable region regions regional record regular relate relative release relief religion remain remark ' +
    'remember remind remote remove rent repair repeat replace reply report represent republic request require rescue research ' +
    'resemble reserve resident resist resolve resource respect respond response rest restore result retail retain retire ' +
    'return returns returned returning reveal revenue reverse review revise reward ' +
    'distance distant distinct district discuss disease dish disk display dispute distribute ' +
    'decide declare decline decorate decrease deep deer defeat defend define definite degree delay delete delicate deliver ' +
    'demand democracy democratic demonstrate dense density deny depart depend deposit depth derive describe desert deserve ' +
    'design desire desk despite destroy detail detect determine develop device devote ' +
    'common community company compare compass compete complain complete complex compose compound computer concept concern ' +
    'concert conclude concrete condition conduct confirm conflict confuse connect consider consist constant construct consume ' +
    'contact contain content contest context continent continue contract contrast contribute control convert convince ' +
    'exact exam example exceed excellent except exchange excite exclude excuse execute exercise exhibit exist exit expand ' +
    'expect expense experience experiment expert explain explode explore export expose express extend extent extra extreme ' +
    'inch incident include income increase index indicate industry infant infect infer influence inform initial injure inner ' +
    'innocent input inquire insect insert inside insist inspect inspire install instance instant instead instinct institute ' +
    'instruct instrument insult insure intense intent interest interior internal interpret interval interview into introduce ' +
    'invade invent invest investigate invite involve image imagine immediate immense impact implement imply import impose impress improve impulse ' +
    'problem proceed process produce product profession professor profile profit program progress project promise promote prompt ' +
    'proof proper property proportion propose prospect protect protein protest proud prove provide province ' +
    'subject submit substance substitute subtle subtract succeed success such sudden suffer sufficient sugar suggest suit ' +
    'summary summer summit supply support suppose supreme surface surge surprise surround survey survive suspect suspend sustain ' +
    'mission mistake mister mist month money monkey monster morning mother motion motor mountain mouse mouth move ' +
    'postage poster posture potato potential potion power practice praise pray primary prime prince principal principle print ' +
    'prior prison private prize probable trail train trait trap trash travel tray treat treaty tree trend trial tribe trick ' +
    'trip triple triumph troop trophy tropic trouble truck true truly trunk trust truth ' +
    'forest foreign forever forget forgive fork form formal format former formula fort forth fortune forum forward ' +
    'overt oven overall overture subside subtle subsidy suburb subway'
  ).split(/\s+/).forEach(function (w) { if (w) NON_PREFIX_WORDS[w] = true; });
  var NON_SUFFIX_WORDS = Object.create(null);
  (
    'water paper letter better butter matter winter summer sister brother mother father finger dinner corner silver river ' +
    'tiger spider flower power tower shower number member timber lumber soccer locker rocket pocket jacket bucket basket ' +
    'market blanket planet magnet carpet target budget gadget widget nugget ticket cricket picket thicket racket bracket ' +
    'only early family fly ally bully belly jelly silly jolly holly tally rally daily ugly rely reply apply supply comply imply ' +
    'station nation action motion option section portion caution lotion notion potion ration ' +
    'animal metal petal medal pedal coral local total final normal formal equal usual actual visual manual annual social special signal canal ' +
    'real meal deal seal heal steal ideal appeal reveal music magic basic topic comic panic picnic public fabric plastic ' +
    'traffic arctic tropic clinic critic logic lyric mimic relic static tonic tunic frantic classic elastic ' +
    'table cable fable gable label maple apple noble double trouble couple bubble pebble rubble scribble ' +
    'king ring sing wing bring cling fling sling sting string swing thing wring spring during morning evening ceiling nothing something anything everything ' +
    'best rest test west nest pest vest zest chest crest guest quest forest honest modest harvest earnest interest contest protest suggest digest invest arrest ' +
    'moment cement element segment fragment garment torment ferment comment augment pigment figment regiment sediment sentiment ' +
    'document monument instrument argument ornament complement supplement implement experiment compartment department apartment environment government parliament ' +
    'bless dress press stress chess guess mess less class glass grass mass pass brass boss cross floss gloss loss moss toss ' +
    'business witness harness mattress fortress actress waitress mistress distress address express impress compress depress oppress repress suppress ' +
    'curious serious various obvious previous precious delicious enormous generous numerous famous jealous nervous anxious cautious conscious gracious spacious ' +
    'city pity duty beauty fifty sixty seventy eighty ninety twenty thirty forty empty plenty county bounty cavity gravity clarity charity parity rarity ' +
    'exist insist resist assist consist desist persist subsist twist wrist mist list fist gist ' +
    'prism chasm spasm schism size prize seize breeze freeze sneeze squeeze bronze glaze graze haze maze'
  ).split(/\s+/).forEach(function (w) { if (w) NON_SUFFIX_WORDS[w] = true; });
  var VALID_FREE_BASES = Object.create(null);
  (
    'able act add agree air align allow appear apply arm arrange attach attack balance base bear beat behave believe bend ' +
    'big bind bit block blow board boil bold book boot born bound box brave break breath bright bring broad build burn burst ' +
    'call calm camp cap care carry cast catch cause center certain chain change charge chart chase cheap check cheer chief ' +
    'child circle claim class clean clear climb close cloud coach coat code cold collect color comb come comfort command ' +
    'common compare complete compute connect consider construct contain continue contract control cook cool copy core correct ' +
    'cost count counter couple courage course cover craft crash create credit cross crowd crown cruel crush cry cure curl ' +
    'current curve custom cut cycle daily damage dance danger dark data date day dead deal dear decide deep defend define ' +
    'degree delay delight deliver demand depend describe desert design desire detail detect develop dial differ direct dirt ' +
    'discover discuss divide do door double doubt down draft drag drain draw dream dress drift drill drink drive drop dry ' +
    'due dull dust duty eager early earn earth ease east easy eat edge edit educate effect effort elect electric element ' +
    'empty enable end energy engage engine enjoy enough enter equal equip error escape even event ever exact examine example ' +
    'excel excite excuse execute exist expand expect explain explore express extend extra eye face fact factor fade fail ' +
    'fair faith fall false fame family famous fan far farm fast fat fault favor fear feast feed feel fell fence fertile ' +
    'few fiction field fierce fight figure file fill film filter final find fine finger finish fire firm first fish fit fix ' +
    'flag flame flash flat flavor flee flesh flight float flock flood floor flow flower fluid flush fly foam focus fold ' +
    'follow fond food fool foot force ford foreign forest forge forget forgive fork form formal fortune forward found frame ' +
    'frank free freeze frequent fresh friend fright front frost frown fruit fry fuel full fun function fund funny fur furnish ' +
    'fuse future gain game gap garden gas gate gather gauge gaze gear general gentle germ get ghost giant gift glad glance ' +
    'glass glide globe gloom glory gloss glove glow glue go goal goat gold good govern grab grace grade grain grand grant ' +
    'graph grasp grass grate grave gray graze great greed green greet grief grill grim grin grind grip groan ground group ' +
    'grow guard guess guest guide guilt gulf gum gun habit hair half hall halt hammer hand handle hang happen happy harbor ' +
    'hard harm harmony harvest haste hat hate haul have hazard head heal health heap hear heart heat heave heavy hedge heed ' +
    'heel height help hen herb herd hero hide high hike hill hint hire history hit hive hold hole hollow home honest honey ' +
    'honor hood hook hop hope horn horror horse host hot hour house hover how huge human humble humor hunt hurry hurt husband ' +
    'hush hut ice idea ideal identify idle ignore ill image imagine imitate immense immune impact import impose impress improve ' +
    'inch include income increase index indicate inform injure ink inner innocent input inquire insect insert inside insist ' +
    'inspect inspire install instance instant instinct instruct instrument insure intact intend intense intent interest interior ' +
    'interpret interrupt interval invent invest investigate invite involve iron island isolate issue item jacket jail jam jar ' +
    'jaw jazz jealous jet jewel job join joint joke jolly journal journey joy judge jug juice jump jungle junior just justice ' +
    'keen keep kettle key kick kid kill kind king kiss kit kitchen kite knee kneel knife knit knob knock knot know knowledge ' +
    'label labor lace lack ladder lady lake lamb lamp land lane language lap large lash last late laugh launch law lawn layer ' +
    'lazy lead leaf league leak lean leap learn lease least leather leave lecture ledge left leg legal legend lemon lend length ' +
    'lens less lesson let letter level lever liberty library license lick lid lie life lift light like limb lime limit limp ' +
    'line linen linger link lion lip liquid list listen lit liter literal live load loaf loan local locate lock lodge loft ' +
    'log logic lone long look loop loose lord lose loss lot loud lounge love low loyal luck lug lumber lump lunch lung lure ' +
    'lurk lush luster luxury machine mad magic magnet maid mail main major make male mall mama man manage manner manual map ' +
    'maple marble march margin marine mark market marry marsh marvel mask mass master mat match mate material math matter ' +
    'mature max may maybe mayor maze meadow meal mean measure meat mechanic medal media medical medium meet melt member memory ' +
    'mend mental mention menu mercy mere merge merit merry mesh mess message metal meter method metric micro mid middle might ' +
    'migrate mild mile milk mill mimic mind mine mineral mingle mini minor mint minus minute miracle mirror mirth miss mist ' +
    'mix moan moat mob mobile mock mode model moderate modern modest modify moist mold mole molecule moment money monitor ' +
    'monkey monster month mood moon mop moral more morning mortal moss most mother motion motive motor mound mount mountain ' +
    'mourn mouse mouth move mow much mud muffin mug mule multi multiple multiply mumble mural murder murmur muscle museum ' +
    'mushroom music must mustard mute mutter mutual my mystery myth nail naive name nap narrow nation native nature naval ' +
    'navigate navy near neat neck need needle negative neglect neighbor neither nephew nerve nest net network neutral never ' +
    'new news next nice nick niece night nimble nine no noble nod noise nomad none noodle noon norm normal north nose note ' +
    'nothing notice notify notion noun novel now nozzle nuclear nude nudge numb number nurse nut oak oar oasis oat oath obey ' +
    'object oblige obscure observe obtain obvious occasion occupy occur ocean odd odor off offend offer office official often ' +
    'oil okay old olive omit on once one onion online only onto open opera operate opinion oppose opt optic option oral orange ' +
    'orbit orchard order ordinary organ organic organism organize orient origin ornament orphan ostrich other otter ought ' +
    'ounce our out outcome outdoor outer outfit outing outlet outline output outrage outside oval oven over overall overcome ' +
    'overflow overhead overlap overlook overnight override oversee overtake owe owl own owner ox oxygen oyster pace pack pad ' +
    'paddle page paid pail pain paint pair palace pale palm pan panel panic pant papa paper parade parcel pardon parent park ' +
    'parrot part partial particle partner party pass passage passenger passion passive past paste pasture pat patch path ' +
    'patient patrol pattern pause pave paw pay pea peace peach peak peanut pear pearl peasant pebble pecan pedal peek peel ' +
    'peer peg pelican pen penalty pencil pending penguin penny people pepper per perceive percent perch perfect perform ' +
    'perfume perhaps peril period perish permanent permit persist person personal persuade pest pet petal petition petrol ' +
    'phase phone photo phrase physical piano pick pickle picnic picture pie piece pier pierce pig pigeon pile pill pillar ' +
    'pillow pilot pin pinch pine pink pint pioneer pipe pirate pit pitch pity pivot pixel pizza place plaid plain plan plane ' +
    'planet plank plant plasma plaster plastic plate platform play plaza plea plead pleasant please pledge plenty plight plod ' +
    'plot plow pluck plug plum plumb plume plump plunge plural plus plush pocket pod poem poet point poise poison poke polar ' +
    'pole police policy polish polite pollen pollute polo pond pony pool poor pop poplar popular porch pore pork port portable ' +
    'portal porter portion portrait pose position positive possess possible post posture pot potato potent potential pottery ' +
    'pouch poultry pounce pound pour pout poverty powder power practical practice prairie praise prank pray preach precede ' +
    'precious precise predict prefer prefix pregnant prejudice premier premise premium prepare prescribe presence present ' +
    'preserve preside press pressure presume pretend pretty prevail prevent previous prey price prick pride priest primary ' +
    'prime primitive prince princess principal principle print prior prison privacy private privilege prize probable probe ' +
    'problem proceed process proclaim produce product profess profile profit profound program progress project prolong ' +
    'prominent promise promote prompt prone prong proof prop propel proper property prophet proportion propose prospect ' +
    'prosper protect protein protest proud prove provide province provision provoke prowl prudent prune pry public publish ' +
    'puck puddle puff pug pull pulp pulse pump pumpkin punch punctual puncture punish pupil puppet puppy purchase pure purge ' +
    'purple purpose purr purse pursue push put puzzle pyramid quail quake qualify quality quantity quarrel quarry quart ' +
    'quarter quartz queen queer quell quench query quest question queue quick quiet quill quilt quit quite quiver quiz quota ' +
    'quote rabbit race rack radar radiant radiate radical radio radish radius raffle raft rag rage raid rail rain raise ' +
    'raisin rake rally ram ramble ramp ranch random range rank rapid rare rash rasp rat rate rather ratio ration rattle ' +
    'ravage rave raven raw ray razor reach react read ready real realm ream reap rear reason rebel rebuild recall recede ' +
    'receipt receive recent recess recipe recite reckless reckon reclaim recognize recoil recommend record recover recruit ' +
    'rectangle recur red redeem reduce reed reef reel refer refine reflect reform refrain refresh refuge refund refuse regain ' +
    'regard regime region register regret regular regulate reign reinforce reject rejoice relate relax relay release relent ' +
    'relevant reliable relic relief relieve religion relish reluctant rely remain remark remedy remember remind remit remnant ' +
    'remote remove render renew rent repair repeal repeat repel repent replace reply report represent repress reproduce ' +
    'republic reptile request require rescue research resemble resent reserve reside resident resign resist resolve resort ' +
    'resource respect respond response rest restore restrain restrict result resume retail retain retard retire retort ' +
    'retreat retrieve return reveal revenge revenue revere reverse revert review revise revive revoke revolt revolution ' +
    'revolve reward rhetoric rhythm rib ribbon rice rich rid riddle ride ridge rifle rift rig right rigid rigor rim rind ' +
    'ring rinse riot rip ripe ripple rise risk rite rival river road roam roar roast rob robe robot robust rock rod rodeo ' +
    'rogue role roll romance roof rook room roost root rope rose rot rotate rotten rough round rouse route routine rove row ' +
    'royal rub rubber rubbish ruby rudder rude ruffian rug rugged ruin rule rumble rumor run rung runner runway rural rush ' +
    'rust rustic rut ruthless sack sacred sacrifice sad saddle safe sag saga sage sail saint sake salad salary sale salmon ' +
    'salon salt salute salvage same sample sand sandal sandwich sane sanity sap sapphire sarcasm sardine sash sat satin ' +
    'satire satisfy saturate sauce saucer sauna savage save savor saw say scab scaffold scald scale scalp scam scan scandal ' +
    'scant scar scarce scare scarf scarlet scatter scene scent schedule scheme scholar school science scissors scoff scold ' +
    'scoop scope scorch score scorn scorpion scout scowl scramble scrap scrape scratch scrawl scream screech screen screw ' +
    'scribble script scroll scrub scrutinize scuffle sculpt scum sea seal seam search season seat second secret section ' +
    'sector secure sedan sedate sediment seduce see seed seek seem seep segment seize seldom select self sell senate send ' +
    'senior sense sensible sensitive sentence sentiment separate sequel sequence serene serial series serious sermon serpent ' +
    'servant serve service session set settle seven several severe sew sex shabby shack shade shadow shaft shag shake shall ' +
    'shallow sham shame shampoo shamrock shape share shark sharp shatter shave shawl she sheaf shear shed sheen sheep sheer ' +
    'sheet shelf shell shelter shepherd sheriff shield shift shimmer shin shine shingle ship shirk shirt shiver shoal shock ' +
    'shoe shoot shop shore short shot should shoulder shout shove shovel show shower shred shrewd shriek shrill shrimp ' +
    'shrine shrink shroud shrub shrug shudder shuffle shun shunt shut shutter shuttle shy sibling sick side siege sieve sigh ' +
    'sight sign signal signature silent silk sill silly silo silt silver similar simmer simple simulate simultaneous sin since ' +
    'sincere sinew sing single singular sinister sink sip sir siren sister sit site situate six size sizzle skate skeleton ' +
    'skeptic sketch skew ski skid skill skim skin skip skirt skit skull skunk sky slab slack slag slam slander slang slant ' +
    'slap slash slate slaughter slave slay sled sleek sleep sleet sleeve sleigh slender slice slick slide slight slim slime ' +
    'sling slink slip slit sliver slobber slog slogan slope slot sloth slouch slow sludge slug slump slur slush sly smack ' +
    'small smart smash smear smell smelt smile smirk smite smith smog smoke smooth smother smudge smug snack snag snail snake ' +
    'snap snare snarl snatch sneak sneer sneeze sniff snip snob snoop snore snorkel snort snout snow snub snuff snug so soak ' +
    'soap soar sob sober soccer social society sock socket sod soda sodium sofa soft soggy soil solar solder soldier sole ' +
    'solemn solicit solid solitary solo soluble solution solve somber some somebody somehow someone something sometime ' +
    'somewhat somewhere son sonar song sonic soon soot soothe sophomore soprano sore sorrow sorry sort soul sound soup sour ' +
    'source south souvenir sovereign sow spa space spade span spank spare spark sparkle sparrow sparse spasm spat spatial ' +
    'spatter spawn speak spear special species specific specimen speck spectacle spectator spectrum speech speed spell spend ' +
    'sphere spice spider spike spill spin spinach spinal spindle spine spiral spire spirit spit spite splash spleen splendid ' +
    'splice splint split spoil spoke sponge sponsor spontaneous spoof spook spool spoon spore sport spot spouse spout sprain ' +
    'sprawl spray spread spree sprig spring sprinkle sprint sprout spruce spry spud spun spur spurn spurt spy squad squalid ' +
    'squall squander square squash squat squeak squeal squeeze squid squint squirm squirt stab stable stack stadium staff ' +
    'stag stage stagger stagnant stain stair stake stale stalk stall stallion stamen stamina stammer stamp stance stand ' +
    'standard stanza staple star starch stare stark start startle starve state static station statue stature status statute ' +
    'staunch stave stay steady steak steal stealth steam steed steel steep steer stem stench stencil step stereo sterile ' +
    'stern stew stick sticky stiff stifle stigma still stilt stimulate sting stingy stink stint stipple stir stirrup stitch ' +
    'stock stocky stoic stoke stole stomach stomp stone stony stool stoop stop storage store stork storm story stout stove ' +
    'stow straddle straggle straight strain strait strand strange stranger strangle strap strata strategy straw strawberry ' +
    'stray streak stream street strength strenuous stress stretch strew strict stride strife strike string strip stripe ' +
    'strive stroke stroll strong structure struggle strum strut stub stubble stubborn stuck stud student studio study stuff ' +
    'stumble stump stun stunt stupor sturdy stutter sty style stylus subdue subject sublime submit subordinate subscribe ' +
    'subsequent subside subsidy subsist substance substantial substitute subtle subtract suburb subway succeed success ' +
    'succinct succumb such suck suction sudden sue suet suffer suffice sufficient suffix suffocate sugar suggest suicide suit ' +
    'suite sulfur sulk sullen sultry sum summary summer summit summon sump sun sundae sundry sunk sunny sunrise sunset super ' +
    'superb superficial superfluous superior supervise supper supple supplement supply support suppose suppress supreme sure ' +
    'surf surface surge surgeon surly surmise surmount surname surpass surplus surprise surrender surround survey survive ' +
    'susceptible suspect suspend suspense suspicion sustain swab swagger swallow swamp swan swap swarm swarthy swat swatch ' +
    'swath sway swear sweat sweater sweep sweet swell swelter swerve swift swig swim swindle swine swing swipe swirl swish ' +
    'switch swivel swoon swoop sword swore sworn swung sycamore syllable syllabus symbol symmetry sympathy symphony symptom ' +
    'synagogue synchronize syndicate syndrome synonym synopsis syntax synthesis synthetic siphon syrup system tab tabby ' +
    'table tablet taboo tack tackle tact tactic tadpole tag tail tailor taint take tale talent talk tall tally talon tame ' +
    'tamper tan tandem tang tangent tangible tangle tank tanker tantalize tantrum tap tape taper tapestry tar tardy target ' +
    'tariff tarnish tarpaulin tarry tart task tassel taste tasty tatter tattle tattoo taunt taut tavern tawdry tax taxi tea ' +
    'teach team tear tease teat technical technique tedious teem teen teeth telegraph telephone telescope television tell ' +
    'temper tempera temperament temperate temperature tempest temple tempo temporary tempt ten tenacious tenant tend tender ' +
    'tendon tenet tennis tenor tense tension tent tentative tenth tepid term terminal terminate terrace terrain terrible ' +
    'terrific terrify territory terror terse test testify testimony tether text textile texture than thank that thatch thaw ' +
    'the theater theft their them theme then theology theorem theory therapy there thermal thermometer thesis they thick ' +
    'thicket thief thigh thimble thin thine thing think third thirst thirteen thirty this thistle thither thong thorn ' +
    'thorough those though thought thousand thrash thread threat three thresh threshold threw thrice thrift thrill thrive ' +
    'throat throb throne throng throttle through throw thrust thud thug thumb thump thunder thus thwart thy thyme tiara ' +
    'tibia ticket tickle tidal tide tidy tie tier tiger tight tile till tilt timber time timid tin tinder tine tinge ' +
    'tingle tinker tinkle tinsel tint tiny tip tiptoe tirade tire tissue titan tithe title toad toast tobacco today toddler ' +
    'toe toffee toga together toggle toil toilet token told tolerate toll tomato tomb tome tomorrow ton tonal tone tongs ' +
    'tongue tonic tonight too took tool toot tooth top topaz topic topple torch tore torment tornado torpedo torrent torso ' +
    'tortilla tortoise torture toss tot total tote totem totter touch tough tour tourist tournament tourniquet tousle tout ' +
    'tow toward towel tower town toxic toy trace track tract tractor trade tradition traffic tragedy trail train trait ' +
    'traitor tram tramp trample trance tranquil transact transcend transcribe transfer transform transgress transient transit ' +
    'transition translate translucent transmit transparent transpire transplant transport transpose trap trapeze trash trauma ' +
    'travel traverse trawl tray treacherous tread treason treasure treat treaty treble tree trek trellis tremble tremendous ' +
    'tremor trench trend trepidation trespass tress trial triangle tribe tribulation tribunal tribute trick trickle trident ' +
    'trifle trigger trill trim trinity trinket trio trip triple tripod trite triumph trivial trod troll trombone troop trophy ' +
    'tropic trot trouble trough troupe trouser trout trowel truant truce truck trudge true truffle trump trumpet truncate ' +
    'truncheon trundle trunk truss trust truth try tub tuba tube tuck tuft tug tulip tumble tummy tumor tumult tuna tundra ' +
    'tune tunic tunnel turban turbine turbo turf turkey turmoil turn turnip turquoise turret turtle tusk tussle tutor tuxedo ' +
    'twang tweak tweed tweet tweezers twelve twenty twice twig twilight twill twin twine twinge twinkle twirl twist twit ' +
    'twitch twitter two tycoon tyke type typhoid typhoon typical tyrant udder ugly ulcer ulterior ultimate ultra umbrella ' +
    'umpire unable unanimous unaware unbind unborn unbuckle unburden unbutton uncanny uncertain unchanged unchecked uncle ' +
    'unclean unclear uncommon unconscious uncover uncut under undergo underground underline undermine underneath understand ' +
    'undertake undo undone uneasy uneven unexpected unfair unfaithful unfamiliar unfit unfold unfortunate unhappy unhealthy ' +
    'unheard uniform unify union unique unison unit unite unity universal universe unjust unkind unknown unless unlike ' +
    'unlikely unlimited unload unlock unlucky unmake unmask unnatural unnecessary unnerve unpack unpaid unpleasant unplug ' +
    'unpopular unravel unreal unreasonable unrest unroll unruly unsafe unscrew unseen unselfish unsettle unsigned unskilled ' +
    'unsound unspeakable unstable unsteady unsuccessful unsuitable unsure untangle untidy untie until untimely untold ' +
    'untouched untoward untrue unused unusual unveil unwind unwise unworthy unwrap unwritten up upbraid upcoming update ' +
    'upgrade upheaval uphill uphold upkeep upland uplift upon upper upright uproar uproot upset upside upstairs upstart ' +
    'upstream uptake uptight uptown upward uranium urban urchin urge urgent urn us usable usage use useful useless user ' +
    'usher usual usurp utensil uterus utility utilize utmost utopia utter vacant vacate vacation vaccinate vacillate vacuum ' +
    'vagabond vagrant vague vain vale valet valiant valid valley valor valuable value valve vampire van vandal vane vanguard ' +
    'vanilla vanish vanity vanquish vantage vapid vapor variable variant variation variety various varnish vary vase vassal ' +
    'vast vat vault vaunt veal vector veer vegetable vegetarian vegetation vehement vehicle veil vein velocity velvet venal ' +
    'vend vendor veneer venerable venerate vengeance venial venison venom vent ventilate venture venue veracity veranda verb ' +
    'verbal verbatim verbose verdant verdict verdure verge verify verily verisimilitude veritable vermin vernacular versatile ' +
    'verse version versus vertebra vertical vertigo verve very vessel vest vestibule vestige veteran veto vex via viable ' +
    'viaduct vial viand vibrant vibrate vicar vice vicinity vicious vicissitude victim victor victory video vie view vigil ' +
    'vigilant vignette vigor vile vilify villa village villain vim vine vinegar vineyard vintage viola violate violent ' +
    'violet violin viper viral virgin virile virtual virtue virtuoso virulent virus visa visage visceral vise visible vision ' +
    'visit visor vista visual vital vitamin vitiate vitreous vitriol vituperate vivacious vivid vivify vixen vizier ' +
    'vocabulary vocal vocation vociferous vodka vogue voice void volatile volcano volley volt voltage voluble volume ' +
    'voluntary volunteer voluptuous vomit voodoo voracious vortex votary vote vouch vouchsafe vow vowel voyage vulgar ' +
    'vulnerable vulture vying wad waddle wade wafer waffle waft wag wage wager waggle wagon waif wail waist wait waive wake ' +
    'walk wall wallet wallop wallow walnut walrus waltz wan wand wander wane want wanton war warble ward warden wardrobe ware ' +
    'warehouse warfare warm warmth warn warp warrant warren warrior wart wary wash wasp waste watch water watt wave waver wax ' +
    'way waylay wayside wayward we weak wealth wean weapon wear weary weasel weather weave web wed wedge wedlock weed week ' +
    'weep weevil weigh weight weird welcome weld welfare well welt welter wench wend went wept were west wet whack whale ' +
    'wharf what wheat wheedle wheel wheeze whelk whelm whelp when whence where whereas whereby wherein whereof whereon ' +
    'wheresoever whereto whereupon wherever wherewithal whet whether whew whey which whiff while whim whimper whimsical ' +
    'whine whinny whip whippet whir whirl whirlpool whirlwind whisk whisker whiskey whisper whist whistle whit white whiten ' +
    'whitewash whither whittle whiz who whoever whole wholesale wholesome wholly whom whoop whoosh whopper whore whorl ' +
    'whose why wick wicked wicker wicket wide widen widow width wield wife wig wiggle wight wigwam wild wilderness wile will ' +
    'willing willow wilt wily win wince winch wind window windpipe windward wine wing wink winner winnow winsome winter wipe ' +
    'wire wiry wisdom wise wish wisp wistful wit witch with withdraw wither withhold within without withstand witness witticism ' +
    'witty wives wizard wizened wobble woe woeful wok woke wolf woman womb won wonder wondrous wont woo wood wooden woodpecker ' +
    'woof wool woolen woozy word work world worm worn worry worse worship worst worth worthy would wound wove woven wow wrack ' +
    'wraith wrangle wrap wrath wreak wreath wreck wren wrench wrest wrestle wretch wriggle wring wrinkle wrist writ write ' +
    'writhe wrong wrote wrought wrung wry yacht yak yam yank yap yard yarn yarrow yaw yawn yea year yearn yeast yell yellow ' +
    'yelp yen yeoman yes yesterday yet yew yield yodel yoga yogi yogurt yoke yokel yolk yon yonder yore you young youngster ' +
    'your youth yowl yucca yule yurt zeal zealot zealous zebra zenith zephyr zero zest zigzag zinc zing zinnia zip zipper ' +
    'zircon zither zodiac zombie zone zoo zoology zoom zucchini'
  ).split(/\s+/).forEach(function (w) { if (w) VALID_FREE_BASES[w] = true; });

  function isKnownEnglishStem(stem, bank, mb) {
    var s = String(stem || '').toLowerCase();
    if (s.length < 3) return false;
    if (VALID_FREE_BASES[s]) return true;
    if (mb && mb.MORPHEME_GLOSSARY && Object.prototype.hasOwnProperty.call(mb.MORPHEME_GLOSSARY, s)) return true;
    if (mb && typeof mb.getWord === 'function' && mb.getWord(s)) return true;
    if (bank && typeof bank.has === 'function' && bank.has(s)) return true;
    if (bank && typeof bank.senses === 'function') {
      var sn = bank.senses(s);
      if (Array.isArray(sn) && sn.length) return true;
    }
    return false;
  }

  function isValidSuffixStem(stem, suf, bank, mb) {
    if (isKnownEnglishStem(stem, bank, mb)) return true;
    // Restore dropped silent-e (e.g. create + ion -> creat + ion, make + ing -> mak + ing, use + able -> us + able)
    if (isKnownEnglishStem(stem + 'e', bank, mb)) return true;
    // Restore y -> i shift (e.g. happy + ness -> happi + ness, rely + able -> reli + able)
    if (stem.slice(-1) === 'i' && isKnownEnglishStem(stem.slice(0, -1) + 'y', bank, mb)) return true;
    // Restore doubled final consonant (e.g. run + ing -> runn + ing, big + est -> bigg + est)
    if (stem.length >= 4 && stem.charAt(stem.length - 1) === stem.charAt(stem.length - 2) && isKnownEnglishStem(stem.slice(0, -1), bank, mb)) return true;
    // Restore -ate for -ation / -able (e.g. inform + ation already caught; observ + ation -> observe)
    if (suf === 'ation' && isKnownEnglishStem(stem + 'ate', bank, mb)) return true;
    return false;
  }

  function analyzeWordParts(word, morphBank, vocabBank) {
    var clean = String(word || '').trim().toLowerCase().replace(/[^a-z]/g, '');
    if (clean.length < 4) return null;
    var mb = morphBank || (typeof globalThis !== 'undefined' && globalThis.AlloMorphologyBank) || null;
    var cogStr = (mb && typeof mb.getCognateBridge === 'function' && mb.getCognateBridge(clean))
      ? ('ES: ' + mb.getCognateBridge(clean).es + ' · FR: ' + mb.getCognateBridge(clean).fr) : '';
    if (mb && typeof mb.getWord === 'function') {
      var rec = mb.getWord(clean);
      if (rec && Array.isArray(rec.parts) && rec.parts.length >= 2) {
        var focus = rec.parts.find(function (p) { return p.role === 'prefix' || p.role === 'root' || p.role === 'suffix'; }) || rec.parts[0];
        var cog = typeof mb.getCognateBridge === 'function' ? mb.getCognateBridge(rec) : null;
        return {
          partsExpr: rec.parts.map(function (p) { return p.text; }).join(' + '),
          focusPart: focus.text,
          focusRole: focus.role || 'part',
          focusMeaning: focus.meaning || 'meaningful word part',
          cognate: cog ? ('ES: ' + cog.es + ' · FR: ' + cog.fr) : '',
        };
      }
    }
    if (Object.prototype.hasOwnProperty.call(CURATED_COMPOUND_ROOTS, clean)) {
      var cr = CURATED_COMPOUND_ROOTS[clean];
      return {
        partsExpr: cr.partsExpr,
        focusPart: cr.focusPart,
        focusRole: cr.focusRole,
        focusMeaning: cr.focusMeaning,
        cognate: cogStr,
      };
    }
    if (!NON_PREFIX_WORDS[clean]) {
      for (var pi = 0; pi < DEEP_PREFIXES.length; pi++) {
        var pref = DEEP_PREFIXES[pi][0];
        if (clean.indexOf(pref) === 0 && clean.length - pref.length >= 3) {
          var base = clean.slice(pref.length);
          var baseOk = isKnownEnglishStem(base, vocabBank, mb);
          if (!baseOk && base.length >= 5) {
            // Check prefix + valid suffixed base (e.g., unkindness, rebuilding, unreadable)
            for (var bsi = 0; bsi < DEEP_SUFFIXES.length; bsi++) {
              var bsuf = DEEP_SUFFIXES[bsi][0];
              if (base.length - bsuf.length >= 3 && base.slice(-bsuf.length) === bsuf && isValidSuffixStem(base.slice(0, -bsuf.length), bsuf, vocabBank, mb)) {
                baseOk = true;
                break;
              }
            }
          }
          if (baseOk) {
            return {
              partsExpr: pref + ' + ' + base,
              focusPart: pref,
              focusRole: 'prefix',
              focusMeaning: DEEP_PREFIXES[pi][1],
              cognate: cogStr,
            };
          }
        }
      }
    }
    if (!NON_SUFFIX_WORDS[clean]) {
      for (var si = 0; si < DEEP_SUFFIXES.length; si++) {
        var suf = DEEP_SUFFIXES[si][0];
        if (clean.length - suf.length >= 3 && clean.slice(-suf.length) === suf) {
          var stem = clean.slice(0, -suf.length);
          if (isValidSuffixStem(stem, suf, vocabBank, mb)) {
            return {
              partsExpr: stem + ' + ' + suf,
              focusPart: suf,
              focusRole: 'suffix',
              focusMeaning: DEEP_SUFFIXES[si][1],
              cognate: cogStr,
            };
          }
        }
      }
    }
    return null;
  }

  var CLUE_BOUNDARY_RE = /[,;—–:]|\b(?:because|which|that|so|when|where|while|after|before|although|though|since|during|through|using|in order to|such as)\b/i;
  var CLUE_STOP_RE = /^(?:the|a|an|and|or|but|in|on|at|to|of|for|by|is|are|was|were|be|been|it|its|they|their|he|she|we|his|her|our|this|that|these|those)$/i;

  function trimClueEdges(raw) {
    var cleaned = String(raw || '').replace(/^[\s,;—–:."']+/, '').replace(/[\s,;—–:.!?"]+$/, '').trim();
    var toks = cleaned.split(/\s+/).filter(Boolean);
    while (toks.length > 2 && CLUE_STOP_RE.test(toks[0])) toks.shift();
    while (toks.length > 2 && CLUE_STOP_RE.test(toks[toks.length - 1])) toks.pop();
    return toks.join(' ');
  }

  function extractContextClue(sentence, word) {
    var s = line(sentence, 300);
    if (!s) return '';
    var wLow = String(word || '').trim().toLowerCase();
    var wStem = wLow.length >= 5 ? wLow.replace(/(?:ing|ed|es|s)$/, '') : wLow;
    var hasTarget = function (chunk) {
      var lc = String(chunk || '').toLowerCase();
      if (!wLow) return false;
      if (lc.indexOf(wLow) >= 0) return true;
      if (wStem.length >= 4 && new RegExp('\\b' + wStem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(lc)) return true;
      return false;
    };
    var candidates = [];
    s.split(CLUE_BOUNDARY_RE).forEach(function (c) {
      var trimmed = trimClueEdges(c);
      if (trimmed.length >= 8 && !hasTarget(trimmed) && s.toLowerCase().indexOf(trimmed.toLowerCase()) >= 0) {
        candidates.push(trimmed);
      }
    });
    if (candidates.length) {
      candidates.sort(function (a, b) { return b.length - a.length; });
      return candidates[0];
    }
    // Single-clause academic sentence fallback: pick the longest contiguous span BEFORE or AFTER the target word
    var lowS = s.toLowerCase();
    var hitAt = wLow ? lowS.indexOf(wLow) : -1;
    if (hitAt < 0 && wStem.length >= 4) hitAt = lowS.indexOf(wStem);
    if (hitAt >= 0) {
      var endHit = hitAt + (wLow && lowS.slice(hitAt, hitAt + wLow.length) === wLow ? wLow.length : wStem.length);
      while (endHit < s.length && /[a-z']/i.test(s.charAt(endHit))) endHit++;
      var before = trimClueEdges(s.slice(0, hitAt));
      var after = trimClueEdges(s.slice(endHit));
      var best = after.length >= before.length ? after : before;
      if (best.length >= 6 && !hasTarget(best) && lowS.indexOf(best.toLowerCase()) >= 0) return best;
      var alt = best === after ? before : after;
      if (alt.length >= 4 && !hasTarget(alt) && lowS.indexOf(alt.toLowerCase()) >= 0) return alt;
    }
    var words = s.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);
    if (words.length >= 3) {
      var tail = words.slice(-Math.min(5, Math.max(2, words.length - 1))).join(' ');
      if (!hasTarget(tail) && lowS.indexOf(tail.toLowerCase()) >= 0) return tail;
      var head = words.slice(0, Math.min(4, words.length - 1)).join(' ');
      if (!hasTarget(head) && lowS.indexOf(head.toLowerCase()) >= 0) return head;
    }
    return '';
  }

  var NEUTRAL_SORT_STEMS = [
    'In class, a student points to a clear case of {desc}.',
    'A reading note describes {desc}.',
    'During a project, the group examines {desc}.',
    'This scenario highlights {desc}.',
    'A partner shares a detail showing {desc}.',
    'The chart illustrates {desc}.',
  ];

  function formatNeutralSortCard(desc, seedKey, offset) {
    var clean = line(desc, 175).replace(/[.!?]+$/, '');
    if (!clean) clean = 'an everyday concept from class';
    if (!/^[A-Z]{2,}/.test(clean)) clean = clean.charAt(0).toLowerCase() + clean.slice(1);
    var idx = (parseInt(fnv(seedKey), 16) + (offset || 0)) % NEUTRAL_SORT_STEMS.length;
    return NEUTRAL_SORT_STEMS[idx].replace('{desc}', clean);
  }

  function inferPartOfSpeech(word, pos, def) {
    var p = String(pos || '').trim().toLowerCase();
    if (/^v/.test(p)) return 'verb';
    if (/^adj/.test(p)) return 'adjective';
    if (/^adv/.test(p)) return 'adverb';
    if (/^n/.test(p)) return 'noun';
    var d = String(def || '').trim().toLowerCase();
    if (/^to\s+[a-z]{2,}/.test(d)) return 'verb';
    if (/^(?:having|showing|full of|able to|capable of|known for|relating to|characterized by|not\s+[a-z]+ing|feeling\s+)/.test(d)) return 'adjective';
    if (/^(?:in a\s+[a-z]+\s+way|with\s+[a-z]+\s+manner)/.test(d) || /ly$/.test(String(word || '').toLowerCase())) return 'adverb';
    return 'noun';
  }

  function ownItStartersFor(word, pos, def) {
    var w = line(word, 60) || 'this word';
    var kind = inferPartOfSpeech(w, pos, def);
    if (kind === 'verb') {
      return [
        'In science or reading, people ' + w + ' when ',
        'A student might ' + w + ' in order to ',
        'It helps to ' + w + ' because ',
      ];
    }
    if (kind === 'adjective') {
      return [
        'Something can look or feel ' + w + ' when ',
        'A ' + w + ' detail stands out because ',
        'You would describe a situation as ' + w + ' if ',
      ];
    }
    if (kind === 'adverb') {
      return [
        'Someone might act ' + w + ' when ',
        'Working ' + w + ' helps a group because ',
        'You can tell a task was done ' + w + ' when ',
      ];
    }
    var art = /^[aeiou]/i.test(w) ? 'an ' : 'a ';
    return [
      'In science or reading, ' + art + w + ' is important because ',
      'You can recognize ' + art + w + ' when ',
      'A clear example of ' + art + w + ' happens when ',
    ];
  }

  function buildNonLeakingContextSentence(row) {
    var rawEx = line(row.example, 300);
    var defLow = line(row.def, 220).toLowerCase().replace(/[.!?]+$/, '');
    if (rawEx && (!defLow || defLow.length < 12 || rawEx.toLowerCase().indexOf(defLow) < 0)) {
      return rawEx;
    }
    var w = line(row.word, 60);
    var kind = inferPartOfSpeech(w, row.pos, row.def);
    var kw = contentWords(row.def || '').filter(function (t) {
      return t.length >= 4 && t !== String(row.key || '').toLowerCase() && t !== w.toLowerCase();
    });
    var anchor = kw.slice(0, 3).join(', ');
    if (kind === 'verb') {
      return anchor
        ? ('During the investigation, the team had to ' + w + ' carefully while checking ' + anchor + ' in their notes.')
        : ('During the investigation, the team had to ' + w + ' carefully before recording their final observations.');
    }
    if (kind === 'adjective') {
      return anchor
        ? ('The class noticed a ' + w + ' pattern while comparing ' + anchor + ' across the samples.')
        : ('The class noticed a ' + w + ' pattern that stood out clearly during the experiment.');
    }
    if (kind === 'adverb') {
      return anchor
        ? ('The students worked ' + w + ' while checking ' + anchor + ' on the lab chart.')
        : ('The students worked ' + w + ' so every measurement on the lab chart stayed accurate.');
    }
    return anchor
      ? ('In the field journal, each ' + w + ' played a key role connected to ' + anchor + ' in the study.')
      : ('In the field journal, each ' + w + ' played an important role that the whole class studied closely.');
  }

  // The questions a set of rows and types makes: { items: { meaning: [...], word: [...], blank: [...] }, left: [{ word, type, why }] }
  function questions(rows, types) {
    var out = { items: {}, left: [] };
    var rowByKey = Object.create(null);
    (rows || []).forEach(function (r) { if (r && r.key) rowByKey[r.key] = r; });
    TYPES.forEach(function (t) {
      if ((types || []).indexOf(t.id) < 0) return;
      out.items[t.id] = [];
      rows.forEach(function (row) {
        var why = rowStop(row, t.id);
        if (why) { out.left.push({ word: row.word, type: t.id, why: why }); return; }
        if (t.id === 'meaning') out.items[t.id].push({ row: row, ask: row.word, answer: row.def, wrong: row.wrong.map(function (c) { return c.def; }) });
        else if (t.id === 'word') { var wq = row.wordAsk || wordQuestion(row, null); out.items[t.id].push({ row: row, ask: row.def, answer: wq.answer, wrong: wq.wrong.slice() }); }
        else if (t.id === 'blank') out.items[t.id].push({ row: row, ask: row.blank.ask, answer: row.blank.answer || row.word, wrong: row.blank.wrong.slice() });
        else if (t.id === 'example_sort') {
          var ex1 = line(row.example, 200) || formatNeutralSortCard(row.def, 'exsort1|' + row.key, 0);
          var non1Def = row.wrong[0] ? row.wrong[0].def : 'an unrelated everyday object';
          var non2Def = row.wrong[1] ? row.wrong[1].def : 'a different classroom idea';
          var non1Row = row.wrong[0] && rowByKey[keyOf(row.wrong[0].word)];
          var non1Ex = non1Row && line(non1Row.example, 200);
          var non1Card = (non1Ex && !namesWord([non1Ex], row.word, null))
            ? non1Ex
            : formatNeutralSortCard(non1Def, 'exsort-no1|' + row.key, 2);
          var yes2Card = formatNeutralSortCard(row.def, 'exsort-yes2|' + row.key, 1);
          var non2Card = formatNeutralSortCard(non2Def, 'exsort-no2|' + row.key, 4);
          var cards = mixed([
            { text: ex1, fits: true, reason: 'Matches "' + row.word + '": ' + row.def },
            { text: yes2Card, fits: true, reason: 'Directly matches the meaning of "' + row.word + '."' },
            { text: non1Card, fits: false, reason: 'Does not match "' + row.word + '."' },
            { text: non2Card, fits: false, reason: 'Describes a different word, not "' + row.word + '."' },
          ], 'exsort|' + row.key + '|' + row.def);
          out.items[t.id].push({ row: row, ask: row.word, answer: cards.map(function (c, ci) { return 'c' + (ci + 1) + '=' + (c.fits ? 'yes' : 'no'); }).join(';'), wrong: [], cards: cards });
        } else if (t.id === 'context_clue') {
          var sent = buildNonLeakingContextSentence(row);
          var clue = extractContextClue(sent, row.word);
          out.items[t.id].push({ row: row, ask: sent, cluePhrase: clue, answer: row.def, wrong: row.wrong.map(function (c) { return c.def; }) });
        } else if (t.id === 'word_parts') {
          var wpInfo = analyzeWordParts(row.word, null);
          var fmParts = String(wpInfo.focusMeaning || '').toLowerCase().split(/\s*[\/,;]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
          var wpWrong = mixed(PART_DISTRACTORS.filter(function (d) {
            if (d === wpInfo.focusMeaning) return false;
            var dp = String(d || '').toLowerCase().split(/\s*[\/,;]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
            return !dp.some(function (tok) { return fmParts.indexOf(tok) >= 0; });
          }), 'wp|' + row.key).slice(0, 3);
          out.items[t.id].push({ row: row, ask: wpInfo.partsExpr, wp: wpInfo, answer: wpInfo.focusMeaning, wrong: wpWrong });
        } else if (t.id === 'own_it') {
          out.items[t.id].push({ row: row, ask: row.word, answer: row.word, wrong: [], starters: ownItStartersFor(row.word, row.pos, row.def) });
        } else out.items[t.id].push({ row: row, ask: row.word, answer: row.word, wrong: row.pictureWrong.map(function (c) { return c.word; }) });
      });
    });
    return out;
  }
  // The words a file would play a recording for (in lower case): the word asked in Word to meaning, Word to
  // picture, and all 4 deep vocabulary types, plus every word that is a choice.
  function wordsToHear(rows, types) {
    var q = questions(rows, types), out = [];
    var add = function (w) { var k = keyOf(w); if (k && out.indexOf(k) < 0) out.push(k); };
    Object.keys(q.items).forEach(function (id) {
      q.items[id].forEach(function (item) {
        if (id === 'meaning' || id === 'picture' || id === 'example_sort' || id === 'context_clue' || id === 'word_parts' || id === 'own_it') add(item.row.word);
        if (id === 'word' || id === 'blank' || id === 'picword') { add(item.answer); item.wrong.forEach(add); }
      });
    });
    return out;
  }
  // Word choices that differ only in a first capital give the answer away: a list typed "Habitat, Prey" has "Habitat"
  // beside the word list's "lot" and "park". When the first letters are mixed, or the blank opens the sentence (force),
  // every choice starts with a capital. Nothing is made lower case, so a name keeps its capital. 2026-11-13.
  function alike(list, force) {
    var upper = function (w) { return w.charAt(0) !== w.charAt(0).toLowerCase(); };
    var caps = list.filter(upper).length;
    if (!force && (caps === 0 || caps === list.length)) return list;
    return list.map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); });
  }
  var EXACT = { soundAnswerMatches: function (given, answer) { return String(given) === String(answer); } };
  // The sample question a check opens with (2026-11-13), as a math check has one: shown first, with right or wrong, never
  // scored. Easy everyday words; the first sample of the kind that shares no word with the list is used (a list word,
  // or a form of one, would be met before it is asked), and none when both do.
  var SAMPLES = {
    word: [{ ask: 'A seat for one person, with a back and four legs', answer: 'chair', wrong: ['cloud', 'spoon', 'river'] },
      { ask: 'A round fruit that grows on trees', answer: 'apple', wrong: ['shoe', 'pencil', 'cloud'] }],
    meaning: [{ ask: 'apple', answer: 'A round fruit that grows on trees', wrong: ['A tool that cuts paper and cloth', 'A room in a house where people sleep', 'A big bird that cannot fly'] },
      { ask: 'chair', answer: 'A seat for one person, with a back and four legs', wrong: ['A long, thin tool for writing', 'Water that falls from clouds', 'A small animal with long ears'] }],
    blank: [{ ask: 'The ___ barked at the cat.', answer: 'dog', wrong: ['spoon', 'cloud', 'pencil'] },
      { ask: 'I drink milk from a ___.', answer: 'cup', wrong: ['tree', 'shoe', 'road'] }],
    picture: [{ ask: 'dog', answer: 'dog', wrong: ['cup', 'sun', 'tree'] }, { ask: 'cat', answer: 'cat', wrong: ['ball', 'hat', 'fish'] }],
  };
  SAMPLES.picword = SAMPLES.picture;
  function sampleFor(id, rows, bank, hasImage) {
    var listed = function (token) {
      return (rows || []).some(function (r) {
        // The token is a form of the list word (chair, chairs), or the list word a form of it (chairs, chair).
        return [r.key, keyOf(r.base || r.word)].some(function (b) { return formOf(token, b, r.pos) != null || formOf(token, b, '') != null || formOf(b, token, '') != null || headOf(bank, token) === b; });
      });
    };
    var found = (own(SAMPLES, id) ? SAMPLES[id] : []).filter(function (s) {
      var words = contentWords([s.ask, s.answer].concat(s.wrong).join(' '));
      if (words.some(listed)) return false;
      return typeOf(id).pictures ? (id === 'picword' ? !!hasImage(s.answer) : [s.answer].concat(s.wrong).every(function (w) { return !!hasImage(w); })) : true;
    })[0];
    if (!found) return null;
    var word = id === 'meaning' || typeOf(id).pictures ? found.ask : found.answer;
    return { sample: true, row: { key: 'sample', word: word, senseId: 'sample' }, ask: found.ask, answer: found.answer, wrong: found.wrong.slice() };
  }

  function vocabHintsFor(item, id, shownAnswer, sylLookup, bank) {
    var row = item && item.row ? item.row : {};
    var word = line(id === 'word' || id === 'blank' || id === 'picword' ? (shownAnswer || item.answer || row.word) : (row.word || item.ask || ''), 60);
    var clean = word.replace(/[^A-Za-z\u00C0-\u024F]/g, '');
    var first = clean ? clean.charAt(0).toLowerCase() : '';
    var sylCount = 0;
    if (word && !/\s/.test(word)) {
      if (typeof sylLookup === 'function') {
        try {
          var found = sylLookup(word.toLowerCase());
          var parts = Array.isArray(found) ? found : (found && !found.check && Array.isArray(found.parts) ? found.parts : null);
          if (parts && parts.length > 0 && parts.join('').toLowerCase() === word.toLowerCase()) sylCount = parts.length;
        } catch (_) {}
      }
      if (!sylCount && /^[A-Za-z]+$/.test(clean)) sylCount = Math.max(1, beats(clean.toLowerCase()));
    }
    var posLabel = line(row.pos, 24);
    var hint1Parts = [];
    if (first) hint1Parts.push("Starts with '" + first + "'");
    if (clean.length) hint1Parts.push(clean.length + (clean.length === 1 ? ' letter' : ' letters'));
    if (sylCount > 0) hint1Parts.push(sylCount + (sylCount === 1 ? ' syllable' : ' syllables'));
    var hint1 = hint1Parts.length ? hint1Parts.join(' \u00b7 ') : 'Look closely at the clues in the question.';

    var hint2 = '';
    var leaksWord = function (txt) {
      if (!txt) return true;
      return (word && hasWord(txt, word)) || (row.word && hasWord(txt, row.word));
    };
    if (id === 'meaning') {
      var ex = line(row.example, 180);
      // The word is already printed. Let the student reason from its use
      // before offering a second way to compare the possible meanings.
      if (ex && !closeMeaning(ex, item.answer)) {
        hint1 = 'Which meaning fits this sentence? \u201c' + ex + '\u201d';
        hint2 = 'Try each meaning in place of the word. Which one keeps the idea of the sentence?';
      } else {
        hint1 = posLabel ? 'Look for a meaning that fits a ' + posLabel + '.' : 'Picture a time you might use this word.';
        hint2 = 'Take away one choice that does not fit. Compare the meanings that are left.';
      }
    } else if (id === 'word') {
      var bEx = row.example ? blankSentence(row.example, row.word, { bank: bank, base: row.base || row.word, pos: row.pos }) : null;
      if (bEx && bEx.ask && !leaksWord(bEx.ask)) {
        hint2 = (posLabel ? posLabel + ' \u00b7 ' : '') + 'Context: "' + bEx.ask + '"';
      } else if (posLabel) {
        hint2 = 'Category: ' + posLabel + ' \u2014 match the word to the meaning shown.';
      } else if (clean.length > 1) {
        hint2 = "Ends with '" + clean.charAt(clean.length - 1).toLowerCase() + "' \u2014 match the word to the meaning shown.";
      } else {
        hint2 = 'Compare each choice with the meaning shown.';
      }
    } else if (id === 'blank') {
      var defClue = line(row.def, 140);
      if (defClue && !leaksWord(defClue)) {
        hint2 = (posLabel ? 'Category: ' + posLabel + ' \u00b7 ' : '') + 'Meaning clue: ' + defClue;
      } else if (posLabel) {
        hint2 = 'Category: look for a ' + posLabel + ' that fits the sentence.';
      } else {
        hint2 = 'Read the words before and after the blank to find what fits.';
      }
    } else if (id === 'picture') {
      var pDef = line(row.def, 140);
      if (pDef && !leaksWord(pDef)) {
        hint2 = (posLabel ? 'Category: ' + posLabel + ' \u00b7 ' : '') + 'Picture clue: ' + pDef;
      } else if (posLabel) {
        hint2 = 'Category: ' + posLabel + ' \u2014 look closely at what each picture shows.';
      } else {
        hint2 = 'Look closely at what each picture shows and rule out the ones that do not match.';
      }
    } else {
      var pwDef = line(row.def, 140);
      if (pwDef && !leaksWord(pwDef)) {
        hint2 = (posLabel ? 'Category: ' + posLabel + ' \u00b7 ' : '') + 'Picture clue: ' + pwDef;
      } else if (posLabel) {
        hint2 = 'Category: ' + posLabel + ' \u2014 sound out the first letter and check the picture.';
      } else {
        hint2 = 'Look closely at the picture and check the first letter of each choice.';
      }
    }
    // A missing word must also make sense in the sentence. Save the
    // spelling clue for the second request.
    return id === 'blank' ? [hint2, hint1] : [hint1, hint2];
  }

  // The lesson. lessonFromVocab({ loader, rows, types: ['meaning', 'word'], mode: 'practice' | 'check', title, readAloud })
  // Practice: feedback on every question, two tries, no clock. Check: one try, no feedback, a score (items correct),
  // no clock; the answers are sealed by the loader. The order of the questions and of each question's choices is a
  // fixed mix of the content, so the same choices make the same file.
  function lessonFromVocab(input) {
    var o = input || {};
    var loader = o.loader;
    if (!loader || !loader.CHECK_ADAPTERS || !TYPES.every(function (t) { return loader.CHECK_ADAPTERS[t.activity]; })) throw new Error('lessonFromVocab needs loader (AlloWordSoundsTakeHome, with the vocabulary activities)');
    var rows = Array.isArray(o.rows) ? o.rows : [];
    var types = TYPES.map(function (t) { return t.id; }).filter(function (id) { return (o.types || []).indexOf(id) >= 0; });
    if (!types.length) throw new Error('Choose at least one kind of question.');
    var check = o.mode === 'check' || o.mode === 'probe';
    var q = questions(rows, types);
    var read = check
      ? (o.allowReadAloudInCheck === true)
      : (o.readAloud !== false);
    var blocks = [], titles = {};
    var all = rows.map(function (r) { return r.key; }).join(',');
    // Recordings made ahead of time (o.clips: word in lower case -> data:audio address, the word store's clip as WAV):
    // played for the word itself, only with Read aloud on and o.voices not false. The device voice reads the rest.
    var clips = read && o.voices !== false && isObject(o.clips) ? o.clips : {};
    var audio = {}, images = {}, recorded = [], pictured = Object.create(null);
    var MAX_CLIP_CHARS = 2 * 1024 * 1024;
    var clipOf = function (word) {
      var k = keyOf(word), rawUri = own(clips, k) && typeof clips[k] === 'string' ? clips[k] : '';
      var uri = rawUri && rawUri.length <= MAX_CLIP_CHARS && /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|webm|ogg);base64,[A-Za-z0-9+/]+={0,2}$/i.test(rawUri) ? rawUri : '';
      if (!uri) return null;
      var cid = 'w' + fnv('clip|' + k);
      if (!audio[cid]) { audio[cid] = uri; recorded.push(line(word, 60)); }
      return cid;
    };
    // Meanings recorded ahead of time (o.meaningClips: a meaning's shown text, spaces squeezed -> data:audio/mpeg address,
    // from the site's meaning store, 2026-11-23). The choices of a question get them only when every choice has one.
    var meaningClips = read && o.voices !== false && isObject(o.meaningClips) ? o.meaningClips : {};
    var recordedMeanings = Object.create(null);
    var meaningUri = function (text) {
      var k = String(text == null ? '' : text).replace(/\s+/g, ' ').trim(), rawUri = k && own(meaningClips, k) && typeof meaningClips[k] === 'string' ? meaningClips[k] : '';
      return rawUri && rawUri.length <= MAX_CLIP_CHARS && /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/]+={0,2}$/i.test(rawUri) ? { k: k, uri: rawUri } : null;
    };
    var meaningClipOf = function (text) {
      var got = meaningUri(text);
      if (!got) return null;
      var cid = 'm' + fnv('meaning|' + got.k);
      if (!audio[cid]) audio[cid] = got.uri;
      recordedMeanings[got.k] = true;
      return cid;
    };
    // Pictures (o.pictures: the Word Sounds picture set, o.readingSymbolsExt: extended offline symbols, o.semantic: WordNet bridge,
    // o.matcher: built-in concept diagrams, and per-row custom uploads; o.art: word_sounds_packet_builder.js, whose svgRefusal tests each drawing).
    var pics = o.pictures && typeof o.pictures.get === 'function' ? o.pictures : null, art = o.art && typeof o.art.svgRefusal === 'function' ? o.art : null;
    var extPics = o.readingSymbolsExt && typeof o.readingSymbolsExt.get === 'function' ? o.readingSymbolsExt : null;
    var sem = o.semantic && typeof o.semantic.lookup === 'function' ? o.semantic : null;
    var matcher = o.diagrams === true && o.matcher && typeof o.matcher.getDiagram === 'function' ? o.matcher : null;
    var getSym = function (w) {
      var hit = null;
      if (pics) { try { hit = pics.get(w); } catch (_) { hit = null; } }
      if (!hit && extPics) { try { hit = extPics.get(w); } catch (_) { hit = null; } }
      return hit;
    };
    var rowByWord = Object.create(null);
    rows.forEach(function (r) { if (r && r.key) rowByWord[r.key] = r; });
    var resolveImage = function (word) {
      var wk = keyOf(word), r = own(rowByWord, wk) ? rowByWord[wk] : null;
      if (r && r.customPicture) {
        var safeOwn = validCustomDataUri(r.customPicture, art);
        if (safeOwn) {
          return { key: wk, id: 'p' + fnv('own|' + wk + '|' + safeOwn.slice(-48)), dataUri: safeOwn,
            meta: { word: line(word, 60), set: 'own', credit: isObject(r.customPictureCredit) ? r.customPictureCredit : null } };
        }
      }
      var got = null;
      if (art) {
        got = getSym(word) || (r && r.pictureLookupWord ? getSym(r.pictureLookupWord) : null);
      }
      if (got && typeof got.svg === 'string' && svgSafe(got.svg, art)) {
        return { key: wk, id: 'p' + fnv('picture|' + String(got.file || wk)), dataUri: 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(got.svg))),
          meta: { word: line(word, 60), set: got.set === 'openmoji' ? 'openmoji' : 'mulberry' } };
      }
      var diag = null;
      if (r && r.diagramSvg && svgSafe(r.diagramSvg, art) && !diagramNamesWord(r.diagramSvg, word, r.base)) {
        diag = { svg: r.diagramSvg, matchedKey: r.picture || wk };
      } else if (matcher) {
        try {
          diag = matcher.getDiagram(word, (r && r.base) || '', word);
          if (!diag && typeof matcher.matchWord === 'function') {
            var m = matcher.matchWord({ word: word, lemma: (r && r.base) || '', definition: (r && r.def) || '' }, { symbols: pics, readingSymbolsExt: extPics, semantic: sem, preferDiagrams: true });
            if (m && m.set === 'diagram' && m.svg) diag = m;
            else if (m && m.svg && art && svgSafe(m.svg, art)) {
              return { key: wk, id: 'p' + fnv('picture|' + String(m.file || wk)), dataUri: 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(m.svg))),
                meta: { word: line(word, 60), set: m.set === 'openmoji' ? 'openmoji' : 'mulberry' } };
            }
          }
        } catch (_) { diag = null; }
      }
      if (diag && typeof diag.svg === 'string' && svgSafe(diag.svg, art) && !diagramNamesWord(diag.svg, word, r && r.base)) {
        return { key: wk, id: 'p' + fnv('diagram|' + String(diag.matchedKey || wk)), dataUri: 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(diag.svg))),
          meta: { word: line(word, 60), set: 'diagram' } };
      }
      return null;
    };
    var hasImage = function (word) { return !!resolveImage(word); };
    var imageOf = function (word) {
      var res = resolveImage(word);
      if (!res) return null;
      if (!images[res.id]) images[res.id] = res.dataUri;
      if (!own(pictured, res.key)) pictured[res.key] = res.meta;
      return res.id;
    };
    // The order of the kinds (2026-11-13): with Word to meaning and Meaning to word both on, Meaning to word comes first.
    // Its choices are words, so every meaning is asked before it is ever shown as a choice; Word to meaning then shows the
    // meanings as choices, each one already asked. Word to meaning keeps the words in the order Meaning to word asked them,
    // so a word's two questions are always a whole round apart, never side by side. The other kinds follow, as before.
    var sylLookupFn = o.syllables && (typeof o.syllables === 'function' || typeof o.syllables.lookup === 'function')
      ? (typeof o.syllables === 'function' ? o.syllables : function (w) { return o.syllables.lookup(w); })
      : null;
    var order = types.slice();
    if (order.indexOf('meaning') >= 0 && order.indexOf('word') >= 0) { order.splice(order.indexOf('word'), 1); order.splice(order.indexOf('meaning'), 0, 'word'); }
    var asked = {};
    // 2026-12-07: teach a missed word (practice only). Each question's own row: the word, the teacher's meaning and
    // example for it. buildVocabPacket puts them in the file beside the questions (lesson.teachWords), so the
    // questions, and the file's id, stay as they were.
    var teachLinks = [];
    order.forEach(function (id) {
      var t = typeOf(id), adapter = loader.CHECK_ADAPTERS[t.activity];
      if (check && t.practiceOnly) return;
      var list = mixed(q.items[id], 'order|' + id + '|' + all);
      if (id === 'meaning' && asked.word) list = list.map(function (item, i) { return { item: item, at: own(asked.word, item.row.key) ? asked.word[item.row.key] : 1e6 + i }; })
        .sort(function (x, y) { return x.at - y.at; }).map(function (p) { return p.item; });
      if (o.omitItems) {
        var omit = Object.create(null);
        if (Array.isArray(o.omitItems)) o.omitItems.forEach(function (k) { if (k) omit[String(k)] = true; });
        else Object.keys(o.omitItems).forEach(function (k) { if (o.omitItems[k]) omit[k] = true; });
        list = list.filter(function (item) {
          var key = item && item.row ? item.row.key : '';
          return !omit[id + '|' + key] && !omit[t.activity + '|' + key];
        });
      }
      if (t.pictures) list = list.filter(function (item) {
        var ok;
        if (id === 'picword') {
          ok = hasImage(item.row.word);
        } else {
          var allWords = [item.answer].concat(item.wrong), seenIds = Object.create(null);
          ok = allWords.every(function (w) { var res = resolveImage(w); if (!res || seenIds[res.id]) return false; seenIds[res.id] = true; return true; });
        }
        if (!ok) q.left.push({ word: item.row.word, type: id, why: 'A picture could not be used.' });
        return ok;
      });
      if (!list.length) return;
      asked[id] = Object.create(null);
      list.forEach(function (item, i) { asked[id][item.row.key] = i; });
      // A check opens with one sample question, not scored (as a math check does): see sampleFor.
      var sample = check && !blocks.length ? sampleFor(id, rows, o.bank, hasImage) : null;
      var made = (sample ? [sample] : []).concat(list).map(function (item, at) {
        var i = sample ? at - 1 : at;
        var choices = mixed([item.answer].concat(item.wrong), 'choices|' + id + '|' + item.row.key + '|' + item.ask + '|' + item.wrong.join('|'));
        var n = (i < 9 ? '0' : '') + (i + 1);
        // The sense id travels in the item id, except where it would name the answer in a check (the word is the answer there).
        var itemId = item.sample ? t.activity + '-p0' : t.activity + '-' + n + (!check || id === 'meaning' ? '@' + item.row.senseId : '');
        var raw;
        if (id === 'example_sort') {
          raw = { id: itemId.slice(0, 80), word: item.row.word, meaning: item.row.def, cards: item.cards, check: check, lang: 'en' };
          var esClip = clipOf(item.row.word); if (esClip) raw.wordAudio = esClip;
        } else if (id === 'context_clue') {
          raw = { id: itemId.slice(0, 80), word: item.row.word, sentence: item.ask, cluePhrase: item.cluePhrase || '', choices: choices, answer: item.answer, check: check, lang: 'en' };
          var ccClip = clipOf(item.row.word); if (ccClip) raw.wordAudio = ccClip;
        } else if (id === 'word_parts') {
          raw = { id: itemId.slice(0, 80), word: item.row.word, focusPart: item.wp.focusPart, focusRole: item.wp.focusRole, partsExpr: item.wp.partsExpr, cognate: item.wp.cognate || '', wordMeaning: item.row.def || '', choices: choices, answer: item.answer, check: check, lang: 'en' };
          var wpClip = clipOf(item.row.word); if (wpClip) raw.wordAudio = wpClip;
        } else if (id === 'own_it') {
          raw = { id: itemId.slice(0, 80), word: item.row.word, meaning: item.row.def || '', example: item.row.example || '', starters: Array.isArray(item.starters) ? item.starters : ownItStartersFor(item.row.word, item.row.pos, item.row.def), lang: 'en' };
          var oiClip = clipOf(item.row.word); if (oiClip) raw.wordAudio = oiClip;
        } else {
          // Word choices look alike: see alike(). The recordings and pictures are still found by the word itself.
          var shown = id === 'word' || id === 'blank' || id === 'picword' ? alike(choices, id === 'blank' && /^_{2,}/.test(item.ask)) : choices;
          raw = { id: itemId.slice(0, 80), word: check && id !== 'meaning' ? item.ask.slice(0, 120) : item.row.word, ask: item.ask, choices: shown, answer: shown[choices.indexOf(item.answer)], read: read, lang: 'en' };
        }
        if (id === 'meaning') {
          var heard = clipOf(item.row.word); if (heard) raw.askAudio = heard;
          if (choices.every(meaningUri)) raw.choiceAudio = choices.map(meaningClipOf);
        }
        if (id === 'word' || id === 'blank') { var meant = meaningClipOf(item.ask); if (meant) raw.askAudio = meant; }
        if (id === 'word' || id === 'blank') { var voiced = choices.map(clipOf); if (voiced.some(Boolean)) raw.choiceAudio = voiced; }
        if (id === 'picture') {
          raw.word = item.row.word;
          var sealPicChoices = check && !item.sample;
          raw.choices = choices.map(function (w, k) {
            return { text: sealPicChoices ? ('Picture ' + (k + 1)) : w, image: imageOf(w) };
          });
          if (sealPicChoices) raw.answer = 'Picture ' + (choices.indexOf(item.answer) + 1);
          var named = clipOf(item.row.word); if (named) raw.askAudio = named;
        }
        if (id === 'picword') {
          raw.word = check ? (item.sample ? 'Sample picture' : 'Picture ' + (i + 1)) : item.row.word;
          raw.ask = 'picture';
          raw.image = imageOf(item.row.word);
          raw.choices = choices.map(function (w, k) { var c = { text: shown[k] }, clip = clipOf(w); if (clip) c.audio = clip; return c; });
        }
        if (item.sample) raw.practice = true;
        var prepared = adapter.prepare(raw);
        if (!prepared || !prepared.item) throw new Error('The question for "' + item.row.word + '" (' + t.name + ') cannot be used: ' + (prepared && prepared.missing ? prepared.missing.join(', ') : 'no reason given') + '.');
        // A check keeps the raw item: the loader prepares and seals it (its answer is scrambled there).
        if (check) return raw;
        var built = Object.assign({ id: raw.id }, prepared.item, { target: prepared.item.answer });
        if (!item.sample) built.hints = vocabHintsFor(item, id, raw.answer, sylLookupFn, o.bank);
        if (!item.sample && item.row && item.row.key) teachLinks.push({ id: built.id, row: item.row });
        return built;
      });
      blocks.push({ activity: t.activity, items: made });
      titles[t.activity] = adapter.title;
    });
    if (!blocks.length) throw new Error('No question can be made from this list yet.' + (q.left.length ? ' ' + q.left[0].word + ': ' + q.left[0].why : ''));
    var hideTitleWords = check && types.some(function (t) { return t === 'word' || t === 'blank' || t === 'picword'; });
    var named = rows.map(function (r) { return r.word; });
    var lead = named.slice(0, 3).join(', ') + (named.length > 3 ? ' and ' + (named.length - 3) + ' more' : '');
    var title = line(o.title, 120) || (hideTitleWords
      ? ('Vocabulary check (' + rows.length + (rows.length === 1 ? ' word)' : ' words)'))
      : ((check ? 'Vocabulary check: ' : 'Vocabulary practice: ') + lead).slice(0, 120));
    var content = JSON.stringify([types, check, read, rows.map(function (r) { return [r.senseId, r.def]; }), blocks]);
    var lesson = { schema: LESSON_SCHEMA, player: PLAYER, lessonId: 'vocab-' + fnv(content) + (check ? '-check' : '-practice'), revision: '', language: 'en', title: title, showLetters: false,
      mode: check ? 'probe' : 'practice', activityTitles: titles, blocks: blocks, feedback: { correct: [], retry: null }, audio: audio, images: images, submit: null };
    if (o.syllables && (typeof o.syllables === 'function' || typeof o.syllables.lookup === 'function')) {
      var sylLookup = typeof o.syllables === 'function' ? o.syllables : function (w) { return o.syllables.lookup(w); };
      var sylMap = Object.create(null);
      var collectWords = function (s) {
        if (typeof s !== 'string' || !s) return;
        var re = /[A-Za-z]{4,}/g, m;
        while ((m = re.exec(s))) {
          var low = m[0].toLowerCase();
          if (own(sylMap, low)) continue;
          var found = null;
          try { found = sylLookup(low); } catch (_) { found = null; }
          var parts = Array.isArray(found) ? found : (found && !found.check && Array.isArray(found.parts) ? found.parts : null);
          if (parts && parts.length > 1 && parts.join('').length === low.length) sylMap[low] = parts.join('\u00b7');
        }
      };
      blocks.forEach(function (b) {
        (b.items || []).forEach(function (it) {
          collectWords(it.word);
          collectWords(it.ask);
          (it.choices || []).forEach(function (c) { collectWords(typeof c === 'string' ? c : (c && c.text)); });
        });
      });
      if (Object.keys(sylMap).length) lesson.syllables = sylMap;
    }
    if (check) {
      lesson.form = 'custom';
      lesson.timeLimitS = null;
      lesson.check = Object.assign({}, MEASURE);
      if (o.allowReadAloudInCheck === true) lesson.check.readAloudAccommodation = true;
    }
    lesson.revision = 'r' + fnv(JSON.stringify([lesson.title, lesson.form || '', lesson.check || null, lesson.blocks]));
    var wantMix = !check && (o.order === 'mix' || o.order === 'mixed') && blocks.length >= 2;
    var orderSeed = typeof o.orderSeed === 'number' && isFinite(o.orderSeed) ? Math.floor(o.orderSeed) : null;
    var mixBase = order.join(',') + '|' + rows.map(function (r) { return r.key; }).join(',');
    var seq = wantMix ? mixedVocabSequence(lesson, (orderSeed !== null ? orderSeed + '|' : '') + mixBase) : null;
    if (seq) {
      lesson.sequence = seq;
      lesson.revision = lesson.revision + 'm' + fnv(seq.join(','));
    }
    var storedOrder = !check ? (seq ? 'mix' : (o.order === 'blocks' ? 'blocks' : null)) : null;
    // What the file's credits name (buildVocabPacket): the words with a recording, and the words whose picture is used, by set.
    var teachWords = null;
    if (!check && teachLinks.length) {
      var teachRows = [], teachAt = Object.create(null), teachBy = {};
      teachLinks.forEach(function (link) {
        var r = link.row, k = r.key;
        if (!own(teachAt, k)) {
          var def = line(r.def, 240), example = line(r.example, 240);
          if (!def && !example) { teachAt[k] = -1; return; }
          var entry = { word: line(r.word, 60) };
          if (def) entry.def = def;
          if (example) entry.example = example;
          var wpMeta = analyzeWordParts(r.word, o.morphBank || null);
          if (wpMeta && wpMeta.partsExpr) entry.partsExpr = wpMeta.partsExpr;
          if (wpMeta && wpMeta.cognate) entry.cognate = wpMeta.cognate;
          if (sylLookupFn) {
            try {
              var sf = sylLookupFn(String(r.word || '').toLowerCase());
              var sp = Array.isArray(sf) ? sf : (sf && !sf.check && Array.isArray(sf.parts) ? sf.parts : null);
              if (sp && sp.length > 1 && sp.join('').toLowerCase() === String(r.word || '').toLowerCase()) entry.syllables = sp.join('\u00b7');
            } catch (_) {}
          }
          // Reuse recordings and pictures already carried by the file (no extra file size).
          var wordCid = 'w' + fnv('clip|' + k);
          if (audio[wordCid]) entry.wordAudio = wordCid;
          if (def) {
            var defCid = 'm' + fnv('meaning|' + String(def).replace(/\s+/g, ' ').trim());
            if (audio[defCid]) entry.defAudio = defCid;
          }
          var pic = own(pictured, k) ? resolveImage(r.word) : null;
          if (pic && images[pic.id]) entry.image = pic.id;
          teachAt[k] = teachRows.length;
          teachRows.push(entry);
        }
        if (teachAt[k] >= 0) teachBy[link.id] = teachAt[k];
      });
      if (teachRows.length) teachWords = { rows: teachRows, by: teachBy };
    }
    MEDIA.set(lesson, { recorded: recorded, meanings: Object.keys(recordedMeanings).length, pictured: Object.keys(pictured).map(function (k) { return pictured[k]; }), art: art, left: q.left, order: storedOrder, orderSeed: seq ? orderSeed : null, teachWords: teachWords });
    return lesson;
  }

  // Deterministic Practice-only activity mixing across 2+ vocab question types:
  // 1. Never schedules vocab_meaning before vocab_word for the same target word (anti-leakage).
  // 2. Never places two questions for the same word adjacent (and prefers gap >= 2 other questions when possible).
  // 3. Avoids 3-in-a-row of the same activity type while another valid activity candidate remains.
  function mixedVocabSequence(lesson, seed) {
    if (!lesson || lesson.mode === 'probe') return null;
    var blocks = (lesson.blocks || []).filter(function (b) { return b && Array.isArray(b.items) && b.items.length; });
    if (blocks.length < 2) return null;
    var usual = [], hasWord = Object.create(null), remWord = Object.create(null), actLeft = Object.create(null);
    var actOrder = [], pools = Object.create(null);
    blocks.forEach(function (b) {
      var act = String(b.activity || '');
      if (actOrder.indexOf(act) < 0) { actOrder.push(act); pools[act] = []; actLeft[act] = 0; }
      b.items.forEach(function (it) {
        var id = String(it.id);
        usual.push(id);
        var wk = keyOf(it.word || '');
        if (!wk) {
          var at = id.lastIndexOf('@');
          wk = at >= 0 ? id.slice(at + 1).toLowerCase() : id;
        }
        if (act === 'vocab_word') hasWord[wk] = true;
        remWord[wk] = (remWord[wk] || 0) + 1;
        pools[act].push({ id: id, act: act, wordKey: wk });
        actLeft[act]++;
      });
    });
    var seedText = String(seed == null ? '' : seed);
    actOrder.forEach(function (act) { pools[act] = mixed(pools[act], 'vocab-mix-pool|' + seedText + '|' + act); });
    var total = usual.length;
    var s = parseInt(fnv('vocab-mix-draw|' + seedText), 16) || 1;
    var nextRand = function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    var wordDone = Object.create(null), lastPos = Object.create(null);
    var out = [], lastAct = '', run = 0;
    for (var pos = 0; pos < total; pos++) {
      var remaining = total - pos;
      var unlocked = [];
      actOrder.forEach(function (act) {
        pools[act].forEach(function (it) {
          if (it.act === 'vocab_meaning' && hasWord[it.wordKey] && !wordDone[it.wordKey]) return;
          unlocked.push(it);
        });
      });
      if (!unlocked.length) break;
      var dist = function (it) { return lastPos[it.wordKey] == null ? 9999 : pos - lastPos[it.wordKey]; };
      var no3 = function (it) { return !(it.act === lastAct && run >= 2); };
      // Pigeonhole lookahead: if a word still has enough remaining items that skipping it now would force
      // same-word adjacency later (2 * k - 1 >= remaining), prioritize an eligible non-adjacent item of that word.
      var urgent = unlocked.filter(function (it) { return 2 * remWord[it.wordKey] - 1 >= remaining && dist(it) >= 2; });
      var base = urgent.length ? urgent : unlocked;
      var cands = base.filter(function (it) { return dist(it) >= 3 && no3(it); });
      if (!cands.length) cands = base.filter(function (it) { return dist(it) >= 2 && no3(it); });
      if (!cands.length) cands = base.filter(function (it) { return dist(it) >= 3; });
      if (!cands.length) cands = base.filter(function (it) { return dist(it) >= 2; });
      if (!cands.length) cands = base;
      var byAct = Object.create(null), openActs = [];
      cands.forEach(function (it) {
        if (!byAct[it.act]) { byAct[it.act] = []; openActs.push(it.act); }
        byAct[it.act].push(it);
      });
      var weight = openActs.reduce(function (sum, act) { return sum + actLeft[act]; }, 0);
      var draw = nextRand() * weight, chosenAct = openActs[openActs.length - 1];
      for (var k = 0; k < openActs.length; k++) { draw -= actLeft[openActs[k]]; if (draw < 0) { chosenAct = openActs[k]; break; } }
      var chosen = byAct[chosenAct][0];
      var idx = pools[chosenAct].indexOf(chosen);
      if (idx >= 0) pools[chosenAct].splice(idx, 1);
      actLeft[chosenAct]--;
      remWord[chosen.wordKey]--;
      if (chosen.act === 'vocab_word') wordDone[chosen.wordKey] = true;
      lastPos[chosen.wordKey] = pos;
      run = chosen.act === lastAct ? run + 1 : 1;
      lastAct = chosen.act;
      out.push(chosen.id);
    }
    if (out.length !== total) return null;
    return out.join(',') === usual.join(',') ? null : out;
  }

  // The credits a file carries ("About this file", and the manifest): each source of the bank's text with its license
  // and the address of the license deed (written without "https://", so the file holds no web address), and a plain
  // line that the teacher may have changed the meanings. Nothing here says that a person reviewed a meaning.
  function bare(address) { return line(address, 200).replace(/^https?:\/\//i, '').replace(/^\/\//, ''); }
  function creditLines(bank, rows, opts) {
    var hideWords = !!(opts && opts.hideWords);
    var fromBank = (rows || []).some(function (r) { return r.inBank || (r.wrong || []).some(function (c) { return c.from === 'bank'; }); });
    var out = [];
    if (fromBank) (bank && Array.isArray(bank.credits) ? bank.credits : []).forEach(function (c) {
      if (!isObject(c) || !line(c.set)) return;
      out.push('Word meanings and related words from ' + line(c.set, 120) + (line(c.author) ? ', by ' + line(c.author, 120) : '') + (line(c.license) ? ', license ' + line(c.license, 40) : '')
        + (bare(c.deed) ? ' (' + bare(c.deed) + ')' : '') + (bare(c.url) ? '. Source: ' + bare(c.url) : '') + '.');
    });
    if (out.length) out.push('The meanings were shortened and cleaned up by a program when the word list was prepared. The teacher who made this file may have changed some of them.');
    // How the meanings were checked, as the word list itself says (bank.checking: "Checked and corrected with AI assistance
    // ... Not reviewed by a person."), so the file says it the way it says where its voice came from. Only the words of this
    // file that the word list marks checked and the teacher did not change are named (omitted in Check mode when words are answers).
    var listRows = (rows || []).filter(function (r) { return r.inBank && !r.own; });
    var checking = bank && typeof bank.checking === 'string' ? bank.checking : '';
    if (listRows.length && /\bAI\b/.test(checking) && /not reviewed by a person/i.test(checking)) {
      var aiChecked = listRows.filter(function (r) { return r.checked && !r.edited; }).map(function (r) { return r.word; });
      if (hideWords) {
        out.push(aiChecked.length ? 'Meanings checked and corrected with AI help when the word list was prepared (' + aiChecked.length + ' of ' + listRows.length + ' meanings). No person has read each one.'
          + (aiChecked.length < listRows.length ? ' The other meanings from the word list were not checked.' : '')
          : 'The meanings from the word list in this file have not been checked.');
      } else {
        out.push(aiChecked.length ? 'Meanings checked and corrected with AI help when the word list was prepared: ' + aiChecked.join(', ') + '. No person has read each one.'
          + (aiChecked.length < listRows.length ? ' The other meanings from the word list were not checked.' : '')
          : 'The meanings from the word list in this file have not been checked.');
      }
    }
    var teacherRows = (rows || []).filter(function (r) { return r.own && r.def && !r.net; });
    if (teacherRows.length) {
      out.push(hideWords
        ? ('Meanings written by the teacher (' + teacherRows.length + (teacherRows.length === 1 ? ' word' : ' words') + ').')
        : ('Meanings written by the teacher: ' + teacherRows.map(function (r) { return r.word; }).join(', ') + '.'));
    }
    // Meanings the teacher found online (packets-vocab-lookup.html) and used as found.
    var found = (rows || []).filter(function (r) { return r.own && r.def && r.net; });
    if (found.length) {
      var netSrc = bare(found[0].net.source) || 'Wiktionary, through the Free Dictionary API (dictionaryapi.dev)';
      var netTail = ' (from ' + netSrc + (found[0].net.license ? ', license ' + bare(found[0].net.license) : '') + ').';
      out.push(hideWords
        ? ('Meanings found on the internet and not checked (' + found.length + (found.length === 1 ? ' word' : ' words') + ')' + netTail)
        : ('Meanings found on the internet and not checked: ' + found.map(function (r) { return r.word; }).join(', ') + netTail));
    }
    if (fromBank && (bank && Array.isArray(bank.credits) ? bank.credits : []).some(function (c) { return /\bSA\b/.test(text(c.license)); })) {
      out.push('The word meanings in this file may be shared and changed under the same share-alike license. That license covers the word meanings, not the program in this file.');
    }
    return out;
  }
  function safeJson(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }
  function customCreditLine(credit) {
    if (!isObject(credit) || credit.own === true) return '';
    var strip = function (v) { return bare(v).replace(/^[a-z][a-z0-9+.-]*:\/*/i, '').replace(/[\s"'<>`]/g, ''); };
    var title = line(credit.title, 200).replace(/"/g, "'"), author = line(credit.author, 200), license = line(credit.license, 60);
    var licenseAt = strip(credit.licenseUrl), source = line(credit.source, 80), sourceAt = strip(credit.sourceUrl);
    if (!title && !author && !license && !source && !sourceAt) return '';
    var parts = [];
    if (title) parts.push('"' + title + '"' + (author ? ' by ' + author : ''));
    else if (author) parts.push('Picture by ' + author);
    else parts.push('Picture');
    if (license) parts.push(license + (licenseAt ? ' (' + licenseAt + ')' : ''));
    if (source || sourceAt) parts.push('from ' + (source || sourceAt) + (source && sourceAt ? ' (' + sourceAt + ')' : ''));
    if (credit.resized === true) parts.push('made smaller');
    return (parts.join(', ') + '.').replace(/\b[a-z][a-z0-9+.-]{1,12}:\/\/+/gi, '').replace(/\/{2,}/g, '/').replace(/\.\.$/, '.');
  }
  // More fields in the manifest block of a finished file. That block is data, not script: the script hash holds
  // (as withCredits in word_sounds_packet_builder.js).
  function withManifest(html, extra) {
    if (typeof html !== 'string' || !isObject(extra)) return html;
    var open = '<script type="application/json" id="packet-manifest">';
    var at = html.indexOf(open);
    if (at < 0) return html;
    var from = at + open.length, to = html.indexOf('</script>', from);
    if (to < 0) return html;
    var manifest;
    try { manifest = JSON.parse(html.slice(from, to), function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; }); } catch (_) { return html; }
    if (!isObject(manifest)) return html;
    Object.keys(extra).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      if (extra[k] === undefined) delete manifest[k];
      else manifest[k] = extra[k];
    });
    return html.slice(0, from) + safeJson(manifest) + html.slice(to);
  }
  // A student's code name, as a file may carry it (the same rule as word_sounds_packet_builder.js codeName).
  function codeName(value) {
    var t = typeof value === 'string' ? value : '';
    try { return t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim(); } catch (_) { return t.replace(/[^A-Za-z0-9 ._-]+/g, '').trim().slice(0, 40); }
  }
  function withCodeName(html, name) {
    var clean = codeName(name);
    if (clean) return withManifest(html, { learner: clean });
    var open = '<script type="application/json" id="packet-manifest">';
    var at = typeof html === 'string' ? html.indexOf(open) : -1;
    if (at < 0) return html;
    var from = at + open.length, to = html.indexOf('</script>', from), manifest;
    if (to < 0) return html;
    try { manifest = JSON.parse(html.slice(from, to), function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; }); } catch (_) { return html; }
    if (!isObject(manifest) || !own(manifest, 'learner')) return html;
    delete manifest.learner;
    return html.slice(0, from) + safeJson(manifest) + html.slice(to);
  }

  // 2026-11-30: "Hear the directions" on the Get ready screen of a vocabulary check, from the recordings the math and
  // Maze checks use (packets_check_directions.js: { clips: { line: data URI } }). The lines are the screen's own (the
  // loader's readyScreen): the directions of the check's first question, the untimed line and the one-try line. Every
  // line needs a recording of exactly its words, or the file gets none (a translated screen, a missing recording).
  // Played only when the button is pressed. -> { lines, clips, voice } or null.
  function vocabDirections(lesson, loader, bank, labels) {
    if (!lesson || lesson.mode !== 'probe' || !isObject(bank) || !isObject(bank.clips) || !loader || !isObject(loader.CHECK_LABELS) || !isObject(loader.CHECK_ADAPTERS)) return null;
    // A vocabulary check has no clock (lessonFromVocab), so its screen says the untimed line.
    if (Number(lesson.timeLimitS) > 0) return null;
    var first = null;
    (lesson.blocks || []).some(function (b) { return (b.items || []).some(function (it) { if (it && !it.practice) { first = b.activity; return true; } return false; }); });
    if (!first || !own(loader.CHECK_ADAPTERS, first) || !/^vocab_/.test(first)) return null;
    var copy = function (src) {
      var out = {};
      if (!isObject(src)) return out;
      Object.keys(src).forEach(function (k) { if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = src[k]; });
      return out;
    };
    var L = Object.assign({}, copy(loader.CHECK_LABELS), copy(loader.CHECK_ADAPTERS[first].labels), copy(labels));
    var lines = [text(L[first + '_directions']), text(L.check_ready_untimed), text(L.check_ready_one_try)];
    var isAudioUri = function (uri) { return /^data:audio\/(?:mpeg|wav);base64,[A-Za-z0-9+/]+=*$/.test(uri); };
    var clips = lines.map(function (l) { return l && own(bank.clips, l) ? text(bank.clips[l]) : ''; });
    if (clips.some(function (uri) { return !isAudioUri(uri); })) return null;
    return { lines: lines, clips: clips, voice: text(bank.voice).slice(0, 120) || 'a machine voice' };
  }

  // The file. buildVocabPacket({ lesson, loader, rows, bank, teacherCode, learner, readAloud, directions }) -> { html, manifest, sha256 }
  // directions (2026-11-30): the recordings of packets_check_directions.js; a check then has "Hear the directions".
  function buildVocabPacket(input) {
    var o = input || {};
    var loader = o.loader;
    if (!loader || typeof loader.buildHtml !== 'function' || typeof loader.sha256 !== 'function') throw new Error('buildVocabPacket needs loader (AlloWordSoundsTakeHome)');
    var lesson = o.lesson;
    if (!lesson || !Array.isArray(lesson.blocks) || !lesson.blocks.length || !lesson.blocks.every(function (b) { return !!typeOf(b.activity); })) throw new Error('buildVocabPacket needs a lesson from lessonFromVocab');
    var check = lesson.mode === 'probe';
    var code = text(o.teacherCode).trim();
    if (code && code.length < 4) throw new Error('The teacher code needs 4 or more characters.');
    if (code.length > 64) throw new Error('The teacher code can have 64 characters at most.');
    var first = loader.CHECK_ADAPTERS[lesson.blocks[0].activity];
    var labels = {
      intro: lesson.blocks.length > 1 ? 'Read each question. Choose the right answer.' : first.labels[lesson.blocks[0].activity + '_intro'],
      about_never: 'It never uses the microphone or the camera. It has no cookies and runs no AI. Read aloud uses the voice that is built into this device, and only a voice that runs on the device.',
    };
    var rows = Array.isArray(o.rows) ? o.rows : [];
    var made = lesson.blocks.map(function (b) { return typeOf(b.activity).id; });
    // Wave 152 (P0): when a Check file asks for target words as answers (meaning->word, fill-in-the-blank, picture->word),
    // never leak target word lists in manifest.vocab.words, noPicture, or credit/attribution lines.
    var hideWords = check && made.some(function (id) { return id === 'word' || id === 'blank' || id === 'picword'; });
    var credits = creditLines(o.bank, rows, { hideWords: hideWords });
    var media = MEDIA.get(lesson) || { recorded: [], meanings: 0, pictured: [], art: null };
    var meaningsHeard = media.meanings || 0;
    var notices = [];
    // Each picture set is credited, and its notice carried, only when one of its pictures is in the file (as in a Word Sounds file).
    var art = media.art;
    if (media.pictured.length) {
      var om = media.pictured.filter(function (p) { return p.set === 'openmoji'; }).map(function (p) { return p.word; });
      var mb = media.pictured.filter(function (p) { return p.set === 'mulberry' || (p.set !== 'openmoji' && p.set !== 'diagram' && p.set !== 'own'); }).map(function (p) { return p.word; });
      var dg = media.pictured.filter(function (p) { return p.set === 'diagram'; }).map(function (p) { return p.word; });
      var ownEntries = media.pictured.filter(function (p) { return p.set === 'own'; });
      var mixedSets = om.length > 0 || dg.length > 0 || ownEntries.length > 0;
      if (art && mb.length) {
        var mbList = hideWords ? null : (mixedSets ? mb : null);
        credits.push(mbList ? art.pictureCredit(mbList) : art.pictureCredit());
        notices.push({ id: 'mulberry', name: art.MULBERRY_CREDIT.set, text: mbList ? art.mulberryNotice(mbList) : art.MULBERRY_NOTICE });
      }
      if (art && om.length) {
        var omList = hideWords ? [om.length + (om.length === 1 ? ' vocabulary picture' : ' vocabulary pictures')] : om;
        credits.push(art.openMojiCredit(omList));
        notices.push({ id: 'openmoji', name: art.OPENMOJI_CREDIT.set, text: art.openMojiNotice(omList, '') });
      }
      if (dg.length) {
        credits.push(hideWords
          ? ('School concept diagrams from AlloFlow: AlloFlow Curriculum Diagrams (AGPL-3.0) (' + dg.length + (dg.length === 1 ? ' diagram' : ' diagrams') + ').')
          : ('School concept diagrams from AlloFlow: AlloFlow Curriculum Diagrams (AGPL-3.0) (' + dg.join(', ') + ').'));
      }
      var teacherPics = [], creditedPics = [];
      ownEntries.forEach(function (p) {
        var cl = customCreditLine(p.credit);
        if (cl) creditedPics.push({ word: p.word, line: cl, shareAlike: /^CC BY-SA\b/i.test(line(p.credit && p.credit.license, 60)) });
        else teacherPics.push(p.word);
      });
      if (teacherPics.length) {
        credits.push(hideWords
          ? ('Pictures added by the teacher (' + teacherPics.length + (teacherPics.length === 1 ? ' picture' : ' pictures') + ').')
          : ('Pictures added by the teacher: ' + teacherPics.join(', ') + '.'));
      }
      creditedPics.forEach(function (p, idx) {
        credits.push(hideWords ? ('Vocabulary picture ' + (idx + 1) + ': ' + p.line) : ('Picture for ' + p.word + ': ' + p.line));
      });
      var shareAlikePics = creditedPics.filter(function (p) { return p.shareAlike; });
      if (shareAlikePics.length) {
        notices.push({
          id: 'share-alike',
          name: 'Pictures under a share-alike license',
          text: 'Some pictures in this file were chosen by the teacher and stay under their own CC BY-SA license as a separate work from the program in this file:\n'
            + shareAlikePics.map(function (p, idx) { return (hideWords ? ('Picture ' + (idx + 1)) : p.word) + ': ' + p.line; }).join('\n'),
        });
      }
    }
    var sent = JSON.parse(JSON.stringify(lesson), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    var suppressCheckAudio = false;
    if (check) {
      delete sent.sequence;
      delete sent.previewWords;
      delete sent.teachWords;
      sent.blocks.forEach(function (b) { (b.items || []).forEach(function (it) { delete it.hints; }); });
      if (o.allowReadAloudInCheck === true) {
        sent.check = Object.assign({}, sent.check || MEASURE, { readAloudAccommodation: true });
        sent.blocks.forEach(function (b) { (b.items || []).forEach(function (it) { it.read = true; }); });
      } else if (o.allowReadAloudInCheck === false) {
        suppressCheckAudio = true;
        if (sent.check) delete sent.check.readAloudAccommodation;
        sent.audio = {};
        sent.blocks.forEach(function (b) {
          (b.items || []).forEach(function (it) {
            it.read = false;
            delete it.askAudio;
            delete it.choiceAudio;
            if (Array.isArray(it.choices)) {
              it.choices.forEach(function (ch) { if (ch && typeof ch === 'object') delete ch.audio; });
            }
          });
        });
      }
    }
    var recWordsCount = suppressCheckAudio ? 0 : media.recorded.length;
    var recMeaningsCount = suppressCheckAudio ? 0 : meaningsHeard;
    if (recWordsCount) {
      credits.push(hideWords
        ? ('Recordings of ' + recWordsCount + (recWordsCount === 1 ? ' vocabulary word' : ' vocabulary words') + ': made ahead of time with Kokoro-82M text-to-speech (voice af_heart), a machine voice. They passed automatic checks; no person has listened to each one.')
        : ('Recordings of ' + media.recorded.join(', ') + ': made ahead of time with Kokoro-82M text-to-speech (voice af_heart), a machine voice. They passed automatic checks; no person has listened to each one.'));
    }
    if (recMeaningsCount) credits.push('Recordings of ' + recMeaningsCount + (recMeaningsCount === 1 ? ' meaning' : ' meanings') + ': made ahead of time with Kokoro-82M text-to-speech (voice af_heart), a machine voice. They passed automatic checks; no person has listened to each one.');
    if (recWordsCount || recMeaningsCount) {
      labels.about_never = 'It never uses the microphone or the camera. It has no cookies and runs no AI. Read aloud plays a recording made ahead of time for some ' + (recMeaningsCount ? (recWordsCount ? 'words and meanings' : 'meanings') : 'words') + '. For the rest it uses the voice that is built into this device, and only a voice that runs on the device.';
    }
    // 2026-11-30: the recordings of the Get ready lines (o.directions), only in a check whose lines all have one.
    var spoken = check && o.directions ? vocabDirections(sent, loader, o.directions, null) : null;
    if (spoken) {
      sent.audio = isObject(sent.audio) ? sent.audio : {};
      sent.directions = spoken.clips.map(function (uri, i) { var id = 'directions-' + (i + 1); sent.audio[id] = uri; return id; });
      labels.about_never += ' The voice that reads the directions is a set of recordings made ahead of time with a computer voice.';
      credits.push('Recordings of the directions: made ahead of time with ' + spoken.voice + '. No person has listened to each one.');
    }
    // Practice: the missed questions once more at the end (o.repeatMissed, 2026-11-17). Never in a check.
    if (!check && o.repeatMissed === true) sent.repeatMissed = true;
    // Practice: after a miss, the word with its meaning and example (o.teachMissed, on unless false; 2026-12-07). Never in a check.
    if (!check && o.teachMissed !== false && media.teachWords) sent.teachWords = JSON.parse(JSON.stringify(media.teachWords));
    // Practice: optional pre-practice word preview deck before Question 1 (o.previewWords, opt-in; 2026-12-12). Never in a check.
    if (!check && o.previewWords === true && media.teachWords && Array.isArray(media.teachWords.rows) && media.teachWords.rows.length) {
      sent.previewWords = { rows: JSON.parse(JSON.stringify(media.teachWords.rows)) };
    }
    var buildOpts = { core: check ? undefined : EXACT, teacherCode: check ? code || null : undefined, labels: labels, attributions: credits };
    if (o.stationMode === true) buildOpts.stationMode = true;
    if (Array.isArray(o.homeLanguages) && o.homeLanguages.length) buildOpts.homeLanguages = o.homeLanguages.slice();
    if (!check && o.bilingualGlossary && typeof o.bilingualGlossary === 'object') buildOpts.bilingualGlossary = o.bilingualGlossary;
    var sb = o.stationBilingual || (typeof globalThis !== 'undefined' && globalThis.AlloPacketStationBilingual) || null;
    if (sb && (buildOpts.stationMode || buildOpts.homeLanguages || buildOpts.bilingualGlossary)) buildOpts.stationBilingual = sb;
    var html = loader.buildHtml(sent, buildOpts);
    var read = sent.blocks.some(function (b) { return b.items.some(function (it) { return it.read === true; }); });
    // The kinds in the page's order (the file may ask them in another: see lessonFromVocab).
    var recipe = { builder: VERSION, types: TYPES.map(function (t) { return t.id; }).filter(function (id) { return made.indexOf(id) >= 0; }), mode: check ? 'check' : 'practice', readAloud: read };
    if (hideWords) {
      recipe.wordCount = rows.length;
      recipe.wordsSealed = true;
    } else {
      recipe.words = rows.map(function (r) { return { word: r.word, sense: r.senseId }; });
    }
    if (recWordsCount) recipe.recordings = recWordsCount;
    if (recMeaningsCount) recipe.meaningRecordings = recMeaningsCount;
    if (o.voices === false) recipe.voices = false;
    if (o.diagrams === true || media.pictured.some(function (p) { return p.set === 'diagram'; })) recipe.diagrams = true;
    var noPicture = rows.filter(function (r) { return r.pictureOff; }).map(function (r) { return r.word; });
    if (noPicture.length && !hideWords) recipe.noPicture = noPicture;
    if (!check && o.repeatMissed === true) recipe.repeatMissed = true;
    if (!check && o.teachMissed === false) recipe.teachMissed = false;
    if (!check && o.previewWords === true) recipe.previewWords = true;
    if (!check) {
      var hasSeq = Array.isArray(lesson.sequence) && lesson.sequence.length > 0;
      if (hasSeq) {
        recipe.order = 'mix';
        var oSeed = typeof o.orderSeed === 'number' && isFinite(o.orderSeed) ? Math.floor(o.orderSeed)
          : (media && typeof media.orderSeed === 'number' ? media.orderSeed : null);
        if (oSeed !== null) recipe.orderSeed = oSeed;
      } else if (o.order === 'blocks' || (media && media.order === 'blocks')) {
        recipe.order = 'blocks';
      }
    }
    // A practice file holds its answers anyway, so it also keeps what the teacher chose and changed, for "Open a file I made".
    if (!check) recipe.rows = rows.map(function (r) { return { word: r.word, sense: r.senseId, def: r.def, example: r.example, pos: r.pos || '', own: !!r.own, wrong: r.wrong.map(function (c) { return { id: c.id || '', word: c.word, def: c.def, from: c.from || '' }; }), blank: r.blank ? r.blank.wrong.slice() : [] }; });
    var speech = read ? { engine: 'speechSynthesis', when: 'only when the student presses Read aloud, Hear it or Hear all, or turns on Read the choices in the reading tools', voices: 'a voice that runs on this device (localService); none that needs the internet', sends: 'nothing' }
      : { engine: 'none', note: 'Read aloud is off in this file.' };
    if (read && (recWordsCount || recMeaningsCount)) {
      speech.recordings = { words: recWordsCount, made: 'ahead of time, Kokoro-82M text-to-speech (voice af_heart), a machine voice', humanReviewed: false };
      if (recMeaningsCount) speech.recordings.meanings = recMeaningsCount;
    }
    if (spoken) speech.directions = { recordings: spoken.clips.length, made: 'ahead of time, with ' + spoken.voice, humanReviewed: false, when: 'only when Hear the directions is pressed' };
    var extra = { vocab: recipe, speech: speech };
    if (notices.length) extra.notices = notices;
    html = withManifest(html, extra);
    if (o.learner) html = withCodeName(html, o.learner);
    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    return { html: html, manifest: block ? JSON.parse(block[1], function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) : null, sha256: loader.sha256(html).hex, lesson: lesson };
  }

  // "Open a file I made": what a file says about how it was made, from its manifest (read by
  // packets_verify_core.js readParts; nothing in the file is run). { ok, why, title, mode, types, readAloud, learner,
  // words: [word], senses: { key: senseId }, rows: [...] (a practice file only), teacherCode }
  function readBack(parts) {
    var p = parts || {}, m = isObject(p.manifest) ? p.manifest : {}, v = isObject(m.vocab) ? m.vocab : null, lesson = isObject(p.lesson) ? p.lesson : {};
    var out = { ok: false, why: '', title: '', mode: 'practice', types: [], readAloud: true, allowReadAloudInCheck: false, stationMode: false, homeLanguages: [], bilingualGlossary: {}, voices: true, diagrams: false, repeatMissed: false, order: 'blocks', orderSeed: null, noPicture: [], learner: '', words: [], wordsSealed: false, wordCount: 0, senses: Object.create(null), rows: [], teacherCode: false };
    if (!v) { out.why = 'This file was not made on this page.'; return out; }
    out.ok = true;
    out.title = line(m.title || lesson.title, 120);
    out.mode = v.mode === 'check' ? 'check' : 'practice';
    out.types = (Array.isArray(v.types) ? v.types : []).filter(function (id) { return !!typeOf(id); });
    out.readAloud = v.readAloud !== false;
    out.allowReadAloudInCheck = out.mode === 'check' && ((isObject(lesson.check) && lesson.check.readAloudAccommodation === true) || (isObject(m.check) && m.check.readAloudAccommodation === true));
    out.stationMode = lesson.stationMode === true || m.stationMode === true;
    var biSrc = [];
    if (isObject(lesson.bilingual)) {
      if (Array.isArray(lesson.bilingual.languages) && lesson.bilingual.languages.length) biSrc = lesson.bilingual.languages;
      else if (Array.isArray(lesson.bilingual.langs) && lesson.bilingual.langs.length) biSrc = lesson.bilingual.langs;
      else if (Array.isArray(lesson.bilingual.codes) && lesson.bilingual.codes.length) biSrc = lesson.bilingual.codes;
      else if (isObject(lesson.bilingual.packs) && Object.keys(lesson.bilingual.packs).length) biSrc = Object.keys(lesson.bilingual.packs);
    }
    if (!biSrc.length && Array.isArray(lesson.homeLanguages) && lesson.homeLanguages.length) biSrc = lesson.homeLanguages;
    if (!biSrc.length && Array.isArray(m.homeLanguages) && m.homeLanguages.length) biSrc = m.homeLanguages;
    out.homeLanguages = biSrc.map(function (c) { return typeof c === 'string' ? c.trim().toLowerCase().replace(/_/g, '-').split('-')[0] : ''; }).filter(function (c) { return /^[a-z]{2,8}$/.test(c); });
    var rawGloss = out.mode === 'check' ? null : (isObject(lesson.bilingual) && isObject(lesson.bilingual.glossary) ? lesson.bilingual.glossary : (isObject(lesson.bilingualGlossary) ? lesson.bilingualGlossary : null));
    if (rawGloss) {
      Object.keys(rawGloss).slice(0, 60).forEach(function (term) {
        var cleanTerm = line(term, 80);
        if (!cleanTerm || cleanTerm === '__proto__' || cleanTerm === 'constructor' || cleanTerm === 'prototype') return;
        var map = rawGloss[term];
        if (!isObject(map)) return;
        var kept = {};
        Object.keys(map).slice(0, 12).forEach(function (code) {
          var lc = String(code || '').trim().toLowerCase().replace(/_/g, '-').split('-')[0];
          var val = typeof map[code] === 'string' ? line(map[code], 160) : '';
          if (/^[a-z]{2,8}$/.test(lc) && lc !== '__proto__' && lc !== 'constructor' && lc !== 'prototype' && val) kept[lc] = val;
        });
        if (Object.keys(kept).length) out.bilingualGlossary[cleanTerm] = kept;
      });
    }
    out.voices = v.voices !== false;
    out.diagrams = v.diagrams === true;
    out.repeatMissed = out.mode !== 'check' && (v.repeatMissed === true || lesson.repeatMissed === true);
    out.teachMissed = out.mode !== 'check' && v.teachMissed !== false;
    out.previewWords = out.mode !== 'check' && (v.previewWords === true || !!(lesson.previewWords && Array.isArray(lesson.previewWords.rows) && lesson.previewWords.rows.length));
    out.order = out.mode !== 'check' && (v.order === 'mix' || v.order === 'mixed' || (Array.isArray(lesson.sequence) && lesson.sequence.length > 0)) ? 'mix' : 'blocks';
    out.orderSeed = out.mode !== 'check' && out.order === 'mix' && typeof v.orderSeed === 'number' && isFinite(v.orderSeed) ? Math.floor(v.orderSeed) : null;
    out.noPicture = (Array.isArray(v.noPicture) ? v.noPicture : []).map(normalizeWord).filter(Boolean).slice(0, MAX_WORDS);
    out.learner = codeName(m.learner);
    out.teacherCode = isObject(lesson.check) && isObject(lesson.check.lock);
    out.wordsSealed = v.wordsSealed === true;
    (Array.isArray(v.words) ? v.words : []).slice(0, MAX_WORDS).forEach(function (w) {
      var word = isObject(w) ? normalizeWord(w.word) : '';
      if (!word) return;
      out.words.push(word);
      var sk = keyOf(word);
      if (typeof w.sense === 'string' && w.sense.length <= 80 && sk && sk !== '__proto__' && sk !== 'constructor' && sk !== 'prototype') out.senses[sk] = w.sense;
    });
    out.wordCount = (typeof v.wordCount === 'number' && isFinite(v.wordCount) && v.wordCount >= 0) ? Math.floor(v.wordCount) : out.words.length;
    out.rows = (Array.isArray(v.rows) ? v.rows : []).slice(0, MAX_WORDS).filter(isObject).map(function (r) {
      return { word: normalizeWord(r.word), sense: line(r.sense, 80), def: line(r.def), example: line(r.example), pos: line(r.pos, 20), own: r.own === true,
        wrong: (Array.isArray(r.wrong) ? r.wrong : []).filter(isObject).slice(0, 4).map(function (c) { return { id: line(c.id, 80), word: line(c.word, 60), def: line(c.def), from: line(c.from, 10) }; }),
        blank: (Array.isArray(r.blank) ? r.blank : []).map(normalizeWord).filter(Boolean).slice(0, WRONG) };
    }).filter(function (r) { return r.word; });
    return out;
  }

  // Wave 2 (2026-12-26): 1-click 4-Day Spaced Academic Vocabulary Cycle (.zip).
  // Day 1: Frayer Word Preview + Word/Meaning; Day 2: Context-Clue Detective + Example or Not?;
  // Day 3: Fill the Blank + Word Parts + Own It; Day 4: Unscaffolded Quick Check.
  function buildDeepVocabCycleZip(input) {
    var o = input || {};
    var zipApi = o.zipApi || (typeof globalThis !== 'undefined' && globalThis.AlloPacketZip) || null;
    if (!zipApi || typeof zipApi.create !== 'function') throw new Error('buildDeepVocabCycleZip needs zipApi (AlloPacketZip).');
    var baseTitle = line(o.title, 80) || 'Unit Vocabulary';
    var common = Object.assign({}, o);
    delete common.types;
    delete common.mode;
    delete common.previewWords;
    delete common.title;
    var tryTypes = function (preferred, fallback) {
      var qCheck = questions(o.rows || [], preferred);
      var kept = preferred.filter(function (id) { return qCheck.items[id] && qCheck.items[id].length > 0; });
      return kept.length ? kept : fallback;
    };
    var plans = [
      { file: 'Day1_Preview_and_Meanings.html', title: baseTitle + ' - Day 1: Preview & Meanings', mode: 'practice', previewWords: true, types: tryTypes(['meaning', 'word'], ['meaning']) },
      { file: 'Day2_Context_and_Examples.html', title: baseTitle + ' - Day 2: Context & Examples', mode: 'practice', previewWords: false, types: tryTypes(['context_clue', 'example_sort'], ['meaning', 'word']) },
      { file: 'Day3_Word_Parts_and_Own_It.html', title: baseTitle + ' - Day 3: Word Parts & Own It', mode: 'practice', previewWords: false, types: tryTypes(['blank', 'word_parts', 'own_it'], ['meaning', 'own_it']) },
      { file: 'Day4_Quick_Check.html', title: baseTitle + ' - Day 4: Quick Check', mode: 'check', previewWords: false, types: tryTypes(['meaning', 'word'], ['meaning']) },
    ];
    var zip = zipApi.create();
    var files = [];
    plans.forEach(function (pl) {
      var lesson = lessonFromVocab(Object.assign({}, common, { types: pl.types, mode: pl.mode, title: pl.title, order: pl.mode === 'check' ? undefined : 'mix' }));
      var pkt = buildVocabPacket(Object.assign({}, common, { lesson: lesson, previewWords: pl.previewWords, teachMissed: pl.mode !== 'check', repeatMissed: pl.mode !== 'check' }));
      zip.add(pl.file, pkt.html);
      files.push({ fileName: pl.file, title: pl.title, mode: pl.mode, types: pl.types });
    });
    var cogBridge = o.cognateBridge || (typeof globalThis !== 'undefined' && globalThis.AlloPacketCognateBridge) || null;
    if (cogBridge && typeof cogBridge.findCognatesInText === 'function' && typeof cogBridge.buildCognateBridgePacket === 'function') {
      try {
        var rowText = (o.rows || []).map(function (r) { return String((r && r.word) || ''); }).join(' ');
        var hLangs = Array.isArray(o.homeLanguages) ? o.homeLanguages.map(function (c) { return String(c || '').toLowerCase().split(/[-_]/)[0]; }) : [];
        var cLang = hLangs.indexOf('fr') >= 0 ? 'fr' : (hLangs.indexOf('pt') >= 0 ? 'pt' : 'es');
        var foundCog = cogBridge.findCognatesInText(rowText, cLang);
        var matchedCogs = (foundCog && Array.isArray(foundCog.cognates)) ? foundCog.cognates : [];
        if (matchedCogs.length >= 2) {
          var cogPkt = cogBridge.buildCognateBridgePacket({
            loader: o.loader,
            lang: cLang,
            words: matchedCogs.map(function (c) { return c.en; }),
            title: (baseTitle + ' — Cognate Bridge').slice(0, 80),
            learner: o.learner,
          });
          zip.add('Bonus_Cognate_Detective.html', cogPkt.html);
          files.push({ fileName: 'Bonus_Cognate_Detective.html', title: baseTitle + ' - Cognate Detective', mode: 'practice', types: ['cognate_match'] });
        }
      } catch (_) {}
    }
    var familyNote = o.familyNote || (typeof globalThis !== 'undefined' && globalThis.AlloPacketFamilyNote) || null;
    if (familyNote && typeof familyNote.buildFamilyPracticeNoteHtml === 'function') {
      try {
        var fLang = (Array.isArray(o.homeLanguages) && o.homeLanguages[0]) || 'en';
        var fSlip = familyNote.buildFamilyPracticeNoteHtml({
          title: baseTitle,
          studioLabel: 'AlloFlow 4-Day Deep Vocabulary Cycle',
          homeLang: fLang,
          literacySkill: 'deep_vocab',
          items: (o.rows || []).slice(0, 8).map(function (r) { return { primary: r.word, secondary: r.def || '' }; }),
        });
        zip.add('Family_Vocabulary_Slip.html', fSlip);
        files.push({ fileName: 'Family_Vocabulary_Slip.html', title: baseTitle + ' - Family Vocabulary Slip', mode: 'print', types: ['family_slip'] });
      } catch (_) {}
    }
    var guide = [
      'AlloFlow Packets - 4-Day Spaced Vocabulary Cycle (' + baseTitle + ')',
      '====================================================================',
      '',
      'Runs without AI. No accounts. Every HTML file opens offline in Chrome, Edge, or Safari.',
      '',
      'Day 1: Preview the words (syllables, word parts, meanings, examples) + Word/Meaning practice.',
      'Day 2: Context-Clue Detective + Example or Not? sorting.',
      'Day 3: Fill-the-Blank + Word Parts & Meaning + Own It sentence writing.',
      'Day 4: Unscaffolded 1-try Quick Check (share CSV/JSON results in packets-results.html).',
    ].join('\r\n') + '\r\n';
    zip.add('00-START-HERE.txt', guide);
    var parts = zip.finish();
    return {
      zipName: 'alloflow-vocab-4day-cycle.zip',
      parts: parts,
      bytes: zip.bytes,
      files: files,
      guide: guide,
    };
  }

  var api = { VERSION: VERSION, MAX_WORDS: MAX_WORDS, WRONG: WRONG, MIN_WRONG: 2, MAX_WRONG: 4, TYPES: TYPES.map(function (t) { return Object.assign({}, t); }), MEASURE: Object.assign({}, MEASURE),
    normalizeWord: normalizeWord, keyOf: keyOf, parseWords: parseWords, closeMeaning: closeMeaning, contentWords: contentWords, flat: flat, wrongProblem: wrongProblem,
    balancedTrio: balancedTrio, blankSentence: blankSentence, formOf: formOf, inflect: inflect, draftRows: draftRows, swap: swap, rowStop: rowStop, questions: questions,
    analyzeWordParts: analyzeWordParts, extractContextClue: extractContextClue, ownItStartersFor: ownItStartersFor, buildDeepVocabCycleZip: buildDeepVocabCycleZip,
    lessonFromVocab: lessonFromVocab, mixedVocabSequence: mixedVocabSequence, vocabDirections: vocabDirections, creditLines: creditLines, MIN_PICTURES: MIN_PICTURES, pictureCount: pictureCount, pictureWrong: pictureWrong, wordsToHear: wordsToHear, buildVocabPacket: buildVocabPacket, withCodeName: withCodeName, codeName: codeName, readBack: readBack, mixed: mixed, validCustomDataUri: validCustomDataUri };
  root.AlloPacketVocab = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
