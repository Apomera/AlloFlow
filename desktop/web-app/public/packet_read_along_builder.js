// AlloFlow read-along: makes a PRACTICE file in which a passage is read aloud one sentence at a time, each
// sentence marked while it is read. No AI and no app in the file: it plays recordings that were made ahead
// of time, on the teacher's device, by "Make a read-along" (packets-read-along.html).
// One plain script for a browser page (window.AlloPacketReadAlong) and for node (module.exports). It
// calls nothing on the network and reads no clock: the same passage and recordings give the same bytes.
// A sibling of packet_math_practice_builder.js and packet_vocab_builder.js.
//
// The file itself is made by the take-home loader (AlloWordSoundsTakeHome.buildHtml). Each page of the
// passage goes through the loader's read_along adapter (prepare: an allowlist), which is the code that
// plays it: the same line-by-line reading, with the line marked, that Read the Story uses for its story.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-read-along-builder/0.2.0';
  var LESSON_SCHEMA = 'alloflow-take-home-lesson/v2';
  var PLAYER = 'alloflow-word-sounds-take-home/2';
  var ACTIVITY = 'read_along';
  var MAX_CHARS = 6000;            // the passage a teacher gives
  var MAX_SENTENCES = 120;
  var MAX_SENTENCE_CHARS = 400;    // a longer run of words is cut at a comma or a space
  var PAGE_SENTENCES = 6;          // a page of the file: at most this many sentences
  var PAGE_CHARS = 420;            // or about this many letters, whichever comes first
  var MAX_CLIP_CHARS = 2 * 1024 * 1024;
  var CLIP = /^data:audio\/(?:mpeg|mp3|wav);base64,[A-Za-z0-9+/]+=*$/;
  // Words that end in a full stop without ending a sentence.
  var ABBREVIATIONS = ['mr', 'mrs', 'ms', 'dr', 'st', 'jr', 'sr', 'vs', 'etc', 'e.g', 'i.e', 'no', 'mt', 'prof', 'gen', 'capt', 'sgt', 'lt', 'rev',
    'gov', 'sen', 'rep', 'fig', 'ch', 'sec', 'vol', 'eq', 'ex', 'p', 'pp', 'apt', 'dept', 'u.s'];
  // Months and street/time abbreviations that stay joined before a number or continuation token,
  // while still allowing a genuine sentence end (e.g. "We arrived at 3 p.m. Then we ate.").
  var NUM_ABBREVIATIONS = ['jan', 'feb', 'mar', 'apr', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec', 'ave', 'blvd', 'rd', 'ln', 'ct', 'a.m', 'p.m'];

  function text(value) { return value == null ? '' : String(value); }
  // FNV-1a, as in the other builders: a short name for a text, not a secret.
  function fnv(value) {
    var h = 0x811c9dc5, s = text(value);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  // The passage as sentences, in order: [{ text, para, pageBreak }]. para is true for the first sentence of a
  // paragraph after the first (a blank line starts a paragraph). A standalone line of three or more hyphens (---)
  // starts a new page on the next sentence (pageBreak: true) and is not spoken. A line break always ends a sentence,
  // so a teacher who wants their own breaks writes one sentence on each line. Within a line a sentence ends at
  // . ! or ? (with any closing quote or bracket) followed by a space, unless the word is an abbreviation
  // (Mr., Dr., e.g.) or a single letter (an initial). Nothing is rewritten: the words are the teacher's.
  function cleanPageMode(value) {
    return value === 'scroll' || value === 'custom' ? value : 'auto';
  }
  function cleanLang(value) {
    var s = text(value).trim();
    return /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/i.test(s) ? s.toLowerCase() : 'en';
  }
  function isRtlLang(lang) {
    return /^(?:ar|he|iw|fa|ur|ps|yi|sd)(?:-|$)/i.test(cleanLang(lang));
  }
  function splitPassage(value) { return everySentence(value).slice(0, MAX_SENTENCES); }
  // How many sentences the passage has before the limit, so a page can say when some are left out.
  function sentenceCount(value) { return everySentence(value).length; }
  function everySentence(value) {
    var source = text(value).replace(/\r\n?/g, '\n').slice(0, MAX_CHARS);
    var out = [];
    var pendingBreak = false;
    source.split(/\n[ \t]*\n+/).forEach(function (paragraph, pi) {
      var first = true;
      paragraph.split('\n').forEach(function (line) {
        var trimmed = line.replace(/[ \t\u00a0]+/g, ' ').trim();
        if (/^-{3,}$/.test(trimmed)) {
          if (out.length) pendingBreak = true;
          first = true;
          return;
        }
        var hMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
        if (hMatch) {
          var hText = hMatch[2].trim();
          if (hText) {
            var hRow = { text: hText.slice(0, MAX_SENTENCE_CHARS), heading: hMatch[1].length };
            if (pendingBreak && out.length) {
              hRow.pageBreak = true;
              hRow.para = true;
              pendingBreak = false;
            } else if (first && pi > 0 && out.length) {
              hRow.para = true;
            }
            first = false;
            out.push(hRow);
          }
          return;
        }
        var words = trimmed.split(' ').filter(Boolean), run = [];
        var push = function () {
          if (!run.length) return;
          cut(run.join(' ')).forEach(function (piece) {
            var row = { text: piece };
            if (pendingBreak && out.length) {
              row.pageBreak = true;
              row.para = true;
              pendingBreak = false;
            } else if (first && pi > 0 && out.length) {
              row.para = true;
            }
            first = false;
            out.push(row);
          });
          run = [];
        };
        words.forEach(function (word, wi) {
          run.push(word);
          var end = /[.!?\u061F\u3002\uFF01\uFF1F]+["'\u201d\u2019)\]]*$/.exec(word);
          if (!end) return;
          // The sentence goes on when the next word starts with a small letter: "Where is it?" he said.
          if (wi + 1 < words.length && /^[a-z]/.test(words[wi + 1])) return;
          var bare = word.slice(0, end.index).replace(/^["'\u201c\u2018(\[]+/, '').toLowerCase();
          var stop = word.charAt(end.index);
          var nextWord = wi + 1 < words.length ? words[wi + 1] : '';
          if (stop === '.' && (ABBREVIATIONS.indexOf(bare) >= 0 || /^[a-z]$/.test(bare) || (run.length === 1 && /^\d{1,3}$/.test(bare) && nextWord) || (NUM_ABBREVIATIONS.indexOf(bare) >= 0 && /^[0-9(\[]/.test(nextWord)))) return;
          push();
        });
        push();
      });
    });
    return out;
  }
  // A run of words too long for one recording: cut after a comma, a semicolon or a colon, else at a space.
  function cut(sentence) {
    var rest = sentence, out = [];
    while (rest.length > MAX_SENTENCE_CHARS) {
      var head = rest.slice(0, MAX_SENTENCE_CHARS), at = Math.max(head.lastIndexOf(', '), head.lastIndexOf('; '), head.lastIndexOf(': '));
      if (at < MAX_SENTENCE_CHARS / 3) at = head.lastIndexOf(' ');
      if (at < 1) at = MAX_SENTENCE_CHARS - 1;
      out.push(rest.slice(0, at + 1).trim());
      rest = rest.slice(at + 1).trim();
    }
    if (rest) out.push(rest);
    return out;
  }

  // The sentences as pages:
  //   - 'auto' (default): at most PAGE_SENTENCES sentences or about PAGE_CHARS letters each, a new paragraph
  //     starts a new page once the page has three sentences, and any explicit pageBreak starts a new page.
  //   - 'scroll': all sentences on one scrollable page.
  //   - 'custom': split only where row.pageBreak is true.
  // -> [[sentence, ...], ...]
  function pagesOf(sentences, options) {
    var list = Array.isArray(sentences) ? sentences : [];
    if (!list.length) return [];
    var mode = cleanPageMode(options && typeof options === 'object' ? options.pageMode : options);
    if (mode === 'scroll') return [list.slice()];
    var pages = [], page = [], chars = 0;
    list.forEach(function (row) {
      var n = row.text.length;
      var full = mode === 'custom'
        ? row.pageBreak === true
        : (row.pageBreak === true || page.length >= PAGE_SENTENCES || (page.length >= 2 && chars + n > PAGE_CHARS) || (row.para && page.length >= 3));
      if (page.length && full) { pages.push(page); page = []; chars = 0; }
      page.push(row);
      chars += n;
    });
    if (page.length) pages.push(page);
    return pages;
  }

  // What a recording is filed under: the sentence as it will be said (spaces tidied).
  function clipKey(sentence) { return text(sentence).replace(/\s+/g, ' ').trim(); }
  // Spoken text key for a teacher-added custom support (quote + explanation, or explanation alone).
  function supportSpeechText(sup) {
    if (!sup || typeof sup !== 'object') return '';
    var q = clipKey(sup.quote).slice(0, 80);
    var t = clipKey(sup.text).slice(0, 360);
    if (!t) return '';
    return q ? (q + '. ' + t) : t;
  }

  // The sentence with a middle dot at each syllable break of the words the lookup knows ("The kite sailed
  // o.ver the trees", with a raised dot), or '' when no word in it is split. lookup(word in small letters) ->
  // ['o', 'ver'], or null for a word it does not vouch for. The letters are never changed: a word whose parts do
  // not spell it exactly is left whole, and so is a word beside an apostrophe, a digit or a letter with an accent.
  var DOT = String.fromCharCode(183), APOSTROPHE = String.fromCharCode(8217), OPEN_QUOTE = String.fromCharCode(8216);
  function wordChar(ch) { if (!ch) return false; try { return /[\p{L}\p{M}\p{N}]/u.test(ch); } catch (_) { return /[A-Za-z0-9]/.test(ch) || ch.charCodeAt(0) > 127; } }
  // Deterministic on-device Spanish syllabification (zero AI, mirrors syllable_prep_core.js).
  var _ES_VOWELS = 'aeiou\u00e1\u00e9\u00ed\u00f3\u00fa\u00fc';
  var _ES_STRONG = 'aeo\u00e1\u00e9\u00f3';
  var _ES_ACCENTED_WEAK = '\u00ed\u00fa';
  var _ES_ONSETS = /^(pr|pl|br|bl|tr|dr|cr|cl|gr|gl|fr|fl|ch|ll|rr|qu|gu)$/;
  var _ES_EXCEPTIONS = {
    subrayar: 'sub|ra|yar', subrayado: 'sub|ra|ya|do', subrogar: 'sub|ro|gar',
    transatlantico: 'trans|at|lan|ti|co', 'transatl\u00e1ntico': 'trans|at|l\u00e1n|ti|co'
  };
  function syllabifySpanish(raw) {
    if (typeof raw !== 'string' || raw.length < 3) return null;
    var word = raw.normalize ? raw.normalize('NFC').toLowerCase() : raw.toLowerCase();
    if (!/^[a-z\u00e1\u00e9\u00ed\u00f3\u00fa\u00fc\u00f1]+$/.test(word)) return null;
    if (/[kw]|ph|th|sh|ck|tion$|ing$/.test(word) || !/[aeiou\u00e1\u00e9\u00ed\u00f3\u00fa\u00fc]/.test(word)) return null;
    if (Object.prototype.hasOwnProperty.call(_ES_EXCEPTIONS, word)) return _ES_EXCEPTIONS[word].split('|');
    var nuclei = [], i = 0;
    while (i < word.length) {
      var silentU = word[i] === 'u' && (word[i - 1] === 'q' || (word[i - 1] === 'g' && /[e\u00e9i\u00ed]/.test(word[i + 1] || '')));
      if (_ES_VOWELS.indexOf(word[i]) >= 0 && !silentU) {
        var j = i + 1, last = word[i];
        while (j < word.length && _ES_VOWELS.indexOf(word[j]) >= 0) {
          var next = word[j];
          var hiatus = (_ES_STRONG.indexOf(last) >= 0 && _ES_STRONG.indexOf(next) >= 0)
            || _ES_ACCENTED_WEAK.indexOf(last) >= 0 || _ES_ACCENTED_WEAK.indexOf(next) >= 0 || last === next;
          if (hiatus) break;
          last = next; j++;
        }
        nuclei.push([i, j]);
        i = j;
      } else i++;
    }
    if (nuclei.length < 2) return null;
    var parts = [], start = 0;
    for (var k = 0; k < nuclei.length - 1; k++) {
      var cluster = word.slice(nuclei[k][1], nuclei[k + 1][0]), cut;
      if (cluster.length < 2) cut = nuclei[k][1];
      else if (_ES_ONSETS.test(cluster.slice(-2))) cut = nuclei[k + 1][0] - 2;
      else cut = nuclei[k + 1][0] - 1;
      parts.push(word.slice(start, cut));
      start = cut;
    }
    parts.push(word.slice(start));
    return parts.length >= 2 ? parts : null;
  }

  // Compact curated offline Spanish-to-English high-frequency K-12 cognate & gloss dictionary (zero AI).
  var SPANISH_GLOSSES = {
    agua: { word: 'agua', pos: 'noun', def: 'water' },
    aire: { word: 'aire', pos: 'noun', def: 'air' },
    amigo: { word: 'amigo', pos: 'noun', def: 'friend' },
    amiga: { word: 'amiga', pos: 'noun', def: 'friend' },
    animal: { word: 'animal', pos: 'noun', def: 'animal' },
    'árbol': { word: 'árbol', pos: 'noun', def: 'tree' },
    bosque: { word: 'bosque', pos: 'noun', def: 'forest; woods' },
    camino: { word: 'camino', pos: 'noun', def: 'path; road; way' },
    campo: { word: 'campo', pos: 'noun', def: 'field; countryside' },
    casa: { word: 'casa', pos: 'noun', def: 'house; home' },
    cielo: { word: 'cielo', pos: 'noun', def: 'sky; heaven' },
    ciencia: { word: 'ciencia', pos: 'noun', def: 'science' },
    ciudad: { word: 'ciudad', pos: 'noun', def: 'city' },
    clase: { word: 'clase', pos: 'noun', def: 'class; classroom' },
    color: { word: 'color', pos: 'noun', def: 'color' },
    comer: { word: 'comer', pos: 'verb', def: 'to eat' },
    correr: { word: 'correr', pos: 'verb', def: 'to run' },
    cuerpo: { word: 'cuerpo', pos: 'noun', def: 'body' },
    'día': { word: 'día', pos: 'noun', def: 'day' },
    'energía': { word: 'energía', pos: 'noun', def: 'energy' },
    escuela: { word: 'escuela', pos: 'noun', def: 'school' },
    estrella: { word: 'estrella', pos: 'noun', def: 'star' },
    estudiante: { word: 'estudiante', pos: 'noun', def: 'student' },
    familia: { word: 'familia', pos: 'noun', def: 'family' },
    flor: { word: 'flor', pos: 'noun', def: 'flower' },
    fuego: { word: 'fuego', pos: 'noun', def: 'fire' },
    gato: { word: 'gato', pos: 'noun', def: 'cat' },
    grande: { word: 'grande', pos: 'adjective', def: 'big; large; great' },
    historia: { word: 'historia', pos: 'noun', def: 'story; history' },
    hoja: { word: 'hoja', pos: 'noun', def: 'leaf; sheet of paper' },
    isla: { word: 'isla', pos: 'noun', def: 'island' },
    'jardín': { word: 'jardín', pos: 'noun', def: 'garden' },
    lago: { word: 'lago', pos: 'noun', def: 'lake' },
    leer: { word: 'leer', pos: 'verb', def: 'to read' },
    libro: { word: 'libro', pos: 'noun', def: 'book' },
    lluvia: { word: 'lluvia', pos: 'noun', def: 'rain' },
    luna: { word: 'luna', pos: 'noun', def: 'moon' },
    luz: { word: 'luz', pos: 'noun', def: 'light' },
    madre: { word: 'madre', pos: 'noun', def: 'mother' },
    maestro: { word: 'maestro', pos: 'noun', def: 'teacher' },
    maestra: { word: 'maestra', pos: 'noun', def: 'teacher' },
    mar: { word: 'mar', pos: 'noun', def: 'sea' },
    'montaña': { word: 'montaña', pos: 'noun', def: 'mountain' },
    mundo: { word: 'mundo', pos: 'noun', def: 'world' },
    naturaleza: { word: 'naturaleza', pos: 'noun', def: 'nature' },
    nieve: { word: 'nieve', pos: 'noun', def: 'snow' },
    'niño': { word: 'niño', pos: 'noun', def: 'boy; child' },
    'niña': { word: 'niña', pos: 'noun', def: 'girl; child' },
    noche: { word: 'noche', pos: 'noun', def: 'night' },
    nube: { word: 'nube', pos: 'noun', def: 'cloud' },
    'océano': { word: 'océano', pos: 'noun', def: 'ocean' },
    padre: { word: 'padre', pos: 'noun', def: 'father' },
    'pájaro': { word: 'pájaro', pos: 'noun', def: 'bird' },
    palabra: { word: 'palabra', pos: 'noun', def: 'word' },
    'pequeño': { word: 'pequeño', pos: 'adjective', def: 'small; little' },
    'pequeña': { word: 'pequeña', pos: 'adjective', def: 'small; little' },
    perro: { word: 'perro', pos: 'noun', def: 'dog' },
    pez: { word: 'pez', pos: 'noun', def: 'fish' },
    planeta: { word: 'planeta', pos: 'noun', def: 'planet' },
    planta: { word: 'planta', pos: 'noun', def: 'plant' },
    pueblo: { word: 'pueblo', pos: 'noun', def: 'town; village' },
    puente: { word: 'puente', pos: 'noun', def: 'bridge' },
    'río': { word: 'río', pos: 'noun', def: 'river' },
    roca: { word: 'roca', pos: 'noun', def: 'rock' },
    semilla: { word: 'semilla', pos: 'noun', def: 'seed' },
    sistema: { word: 'sistema', pos: 'noun', def: 'system' },
    sol: { word: 'sol', pos: 'noun', def: 'sun' },
    sonido: { word: 'sonido', pos: 'noun', def: 'sound' },
    tiempo: { word: 'tiempo', pos: 'noun', def: 'time; weather' },
    tierra: { word: 'tierra', pos: 'noun', def: 'earth; land; soil' },
    viento: { word: 'viento', pos: 'noun', def: 'wind' },
    vida: { word: 'vida', pos: 'noun', def: 'life' },
    'volcán': { word: 'volcán', pos: 'noun', def: 'volcano' },
    zorro: { word: 'zorro', pos: 'noun', def: 'fox' },
  };
  var _ES_GLOSS_FOLDED = Object.create(null);
  function _foldEs(s) {
    return String(s || '').normalize('NFC').toLowerCase()
      .replace(/[\u00e1]/g, 'a').replace(/[\u00e9]/g, 'e').replace(/[\u00ed]/g, 'i')
      .replace(/[\u00f3]/g, 'o').replace(/[\u00fa\u00fc]/g, 'u');
  }
  Object.keys(SPANISH_GLOSSES).forEach(function (k) {
    _ES_GLOSS_FOLDED[_foldEs(k)] = SPANISH_GLOSSES[k];
  });
  function esGlossFor(raw) {
    if (typeof raw !== 'string') return null;
    var w = raw.normalize ? raw.normalize('NFC').toLowerCase().trim() : raw.toLowerCase().trim();
    w = w.replace(/^[^a-z\u00e1\u00e9\u00ed\u00f3\u00fa\u00fc\u00f1]+|[^a-z\u00e1\u00e9\u00ed\u00f3\u00fa\u00fc\u00f1]+$/g, '');
    if (!w) return null;
    if (Object.prototype.hasOwnProperty.call(SPANISH_GLOSSES, w)) return SPANISH_GLOSSES[w];
    var f = _foldEs(w);
    if (_ES_GLOSS_FOLDED[f]) return _ES_GLOSS_FOLDED[f];
    if (w.length > 4 && /es$/.test(w)) {
      var stemEs = _foldEs(w.slice(0, -2));
      if (_ES_GLOSS_FOLDED[stemEs]) return _ES_GLOSS_FOLDED[stemEs];
    }
    if (w.length > 3 && /s$/.test(w)) {
      var stemS = _foldEs(w.slice(0, -1));
      if (_ES_GLOSS_FOLDED[stemS]) return _ES_GLOSS_FOLDED[stemS];
    }
    return null;
  }

  // Compact curated offline French-to-English high-frequency K-12 cognate & gloss dictionary (zero AI).
  var FRENCH_GLOSSES = {
    eau: { word: 'eau', pos: 'noun', def: 'water' },
    air: { word: 'air', pos: 'noun', def: 'air' },
    ami: { word: 'ami', pos: 'noun', def: 'friend' },
    amie: { word: 'amie', pos: 'noun', def: 'friend' },
    animal: { word: 'animal', pos: 'noun', def: 'animal' },
    arbre: { word: 'arbre', pos: 'noun', def: 'tree' },
    'forêt': { word: 'forêt', pos: 'noun', def: 'forest; woods' },
    chemin: { word: 'chemin', pos: 'noun', def: 'path; road; way' },
    champ: { word: 'champ', pos: 'noun', def: 'field; countryside' },
    maison: { word: 'maison', pos: 'noun', def: 'house; home' },
    ciel: { word: 'ciel', pos: 'noun', def: 'sky; heaven' },
    science: { word: 'science', pos: 'noun', def: 'science' },
    ville: { word: 'ville', pos: 'noun', def: 'city; town' },
    classe: { word: 'classe', pos: 'noun', def: 'class; classroom' },
    couleur: { word: 'couleur', pos: 'noun', def: 'color' },
    manger: { word: 'manger', pos: 'verb', def: 'to eat' },
    courir: { word: 'courir', pos: 'verb', def: 'to run' },
    corps: { word: 'corps', pos: 'noun', def: 'body' },
    jour: { word: 'jour', pos: 'noun', def: 'day' },
    'énergie': { word: 'énergie', pos: 'noun', def: 'energy' },
    'école': { word: 'école', pos: 'noun', def: 'school' },
    'étoile': { word: 'étoile', pos: 'noun', def: 'star' },
    'élève': { word: 'élève', pos: 'noun', def: 'student; pupil' },
    'étudiant': { word: 'étudiant', pos: 'noun', def: 'student' },
    'étudiante': { word: 'étudiante', pos: 'noun', def: 'student' },
    famille: { word: 'famille', pos: 'noun', def: 'family' },
    fleur: { word: 'fleur', pos: 'noun', def: 'flower' },
    feu: { word: 'feu', pos: 'noun', def: 'fire' },
    chat: { word: 'chat', pos: 'noun', def: 'cat' },
    grand: { word: 'grand', pos: 'adjective', def: 'big; large; tall' },
    grande: { word: 'grande', pos: 'adjective', def: 'big; large; tall' },
    histoire: { word: 'histoire', pos: 'noun', def: 'story; history' },
    feuille: { word: 'feuille', pos: 'noun', def: 'leaf; sheet of paper' },
    'île': { word: 'île', pos: 'noun', def: 'island' },
    jardin: { word: 'jardin', pos: 'noun', def: 'garden' },
    lac: { word: 'lac', pos: 'noun', def: 'lake' },
    lire: { word: 'lire', pos: 'verb', def: 'to read' },
    livre: { word: 'livre', pos: 'noun', def: 'book' },
    pluie: { word: 'pluie', pos: 'noun', def: 'rain' },
    lune: { word: 'lune', pos: 'noun', def: 'moon' },
    'lumière': { word: 'lumière', pos: 'noun', def: 'light' },
    'mère': { word: 'mère', pos: 'noun', def: 'mother' },
    professeur: { word: 'professeur', pos: 'noun', def: 'teacher' },
    'maître': { word: 'maître', pos: 'noun', def: 'teacher' },
    'maîtresse': { word: 'maîtresse', pos: 'noun', def: 'teacher' },
    mer: { word: 'mer', pos: 'noun', def: 'sea' },
    montagne: { word: 'montagne', pos: 'noun', def: 'mountain' },
    monde: { word: 'monde', pos: 'noun', def: 'world' },
    nature: { word: 'nature', pos: 'noun', def: 'nature' },
    neige: { word: 'neige', pos: 'noun', def: 'snow' },
    enfant: { word: 'enfant', pos: 'noun', def: 'child' },
    'garçon': { word: 'garçon', pos: 'noun', def: 'boy' },
    fille: { word: 'fille', pos: 'noun', def: 'girl' },
    nuit: { word: 'nuit', pos: 'noun', def: 'night' },
    nuage: { word: 'nuage', pos: 'noun', def: 'cloud' },
    'océan': { word: 'océan', pos: 'noun', def: 'ocean' },
    'père': { word: 'père', pos: 'noun', def: 'father' },
    oiseau: { word: 'oiseau', pos: 'noun', def: 'bird' },
    mot: { word: 'mot', pos: 'noun', def: 'word' },
    petit: { word: 'petit', pos: 'adjective', def: 'small; little' },
    petite: { word: 'petite', pos: 'adjective', def: 'small; little' },
    chien: { word: 'chien', pos: 'noun', def: 'dog' },
    poisson: { word: 'poisson', pos: 'noun', def: 'fish' },
    'planète': { word: 'planète', pos: 'noun', def: 'planet' },
    plante: { word: 'plante', pos: 'noun', def: 'plant' },
    village: { word: 'village', pos: 'noun', def: 'village; town' },
    pont: { word: 'pont', pos: 'noun', def: 'bridge' },
    'rivière': { word: 'rivière', pos: 'noun', def: 'river' },
    roche: { word: 'roche', pos: 'noun', def: 'rock' },
    graine: { word: 'graine', pos: 'noun', def: 'seed' },
    'système': { word: 'système', pos: 'noun', def: 'system' },
    soleil: { word: 'soleil', pos: 'noun', def: 'sun' },
    son: { word: 'son', pos: 'noun', def: 'sound' },
    temps: { word: 'temps', pos: 'noun', def: 'time; weather' },
    terre: { word: 'terre', pos: 'noun', def: 'earth; land; soil' },
    vent: { word: 'vent', pos: 'noun', def: 'wind' },
    vie: { word: 'vie', pos: 'noun', def: 'life' },
    volcan: { word: 'volcan', pos: 'noun', def: 'volcano' },
    renard: { word: 'renard', pos: 'noun', def: 'fox' },
  };

  // Compact curated offline Portuguese-to-English high-frequency K-12 cognate & gloss dictionary (zero AI).
  var PORTUGUESE_GLOSSES = {
    'água': { word: 'água', pos: 'noun', def: 'water' },
    ar: { word: 'ar', pos: 'noun', def: 'air' },
    amigo: { word: 'amigo', pos: 'noun', def: 'friend' },
    amiga: { word: 'amiga', pos: 'noun', def: 'friend' },
    animal: { word: 'animal', pos: 'noun', def: 'animal' },
    'árvore': { word: 'árvore', pos: 'noun', def: 'tree' },
    floresta: { word: 'floresta', pos: 'noun', def: 'forest; woods' },
    caminho: { word: 'caminho', pos: 'noun', def: 'path; road; way' },
    campo: { word: 'campo', pos: 'noun', def: 'field; countryside' },
    casa: { word: 'casa', pos: 'noun', def: 'house; home' },
    'céu': { word: 'céu', pos: 'noun', def: 'sky; heaven' },
    'ciência': { word: 'ciência', pos: 'noun', def: 'science' },
    cidade: { word: 'cidade', pos: 'noun', def: 'city' },
    classe: { word: 'classe', pos: 'noun', def: 'class; classroom' },
    cor: { word: 'cor', pos: 'noun', def: 'color' },
    comer: { word: 'comer', pos: 'verb', def: 'to eat' },
    correr: { word: 'correr', pos: 'verb', def: 'to run' },
    corpo: { word: 'corpo', pos: 'noun', def: 'body' },
    dia: { word: 'dia', pos: 'noun', def: 'day' },
    energia: { word: 'energia', pos: 'noun', def: 'energy' },
    escola: { word: 'escola', pos: 'noun', def: 'school' },
    estrela: { word: 'estrela', pos: 'noun', def: 'star' },
    estudante: { word: 'estudante', pos: 'noun', def: 'student' },
    aluno: { word: 'aluno', pos: 'noun', def: 'student' },
    aluna: { word: 'aluna', pos: 'noun', def: 'student' },
    'família': { word: 'família', pos: 'noun', def: 'family' },
    flor: { word: 'flor', pos: 'noun', def: 'flower' },
    fogo: { word: 'fogo', pos: 'noun', def: 'fire' },
    gato: { word: 'gato', pos: 'noun', def: 'cat' },
    grande: { word: 'grande', pos: 'adjective', def: 'big; large; great' },
    'história': { word: 'história', pos: 'noun', def: 'story; history' },
    folha: { word: 'folha', pos: 'noun', def: 'leaf; sheet of paper' },
    ilha: { word: 'ilha', pos: 'noun', def: 'island' },
    jardim: { word: 'jardim', pos: 'noun', def: 'garden' },
    lago: { word: 'lago', pos: 'noun', def: 'lake' },
    ler: { word: 'ler', pos: 'verb', def: 'to read' },
    livro: { word: 'livro', pos: 'noun', def: 'book' },
    chuva: { word: 'chuva', pos: 'noun', def: 'rain' },
    lua: { word: 'lua', pos: 'noun', def: 'moon' },
    luz: { word: 'luz', pos: 'noun', def: 'light' },
    'mãe': { word: 'mãe', pos: 'noun', def: 'mother' },
    professor: { word: 'professor', pos: 'noun', def: 'teacher' },
    professora: { word: 'professora', pos: 'noun', def: 'teacher' },
    mar: { word: 'mar', pos: 'noun', def: 'sea' },
    montanha: { word: 'montanha', pos: 'noun', def: 'mountain' },
    mundo: { word: 'mundo', pos: 'noun', def: 'world' },
    natureza: { word: 'natureza', pos: 'noun', def: 'nature' },
    neve: { word: 'neve', pos: 'noun', def: 'snow' },
    menino: { word: 'menino', pos: 'noun', def: 'boy' },
    menina: { word: 'menina', pos: 'noun', def: 'girl' },
    'criança': { word: 'criança', pos: 'noun', def: 'child' },
    noite: { word: 'noite', pos: 'noun', def: 'night' },
    nuvem: { word: 'nuvem', pos: 'noun', def: 'cloud' },
    oceano: { word: 'oceano', pos: 'noun', def: 'ocean' },
    pai: { word: 'pai', pos: 'noun', def: 'father' },
    'pássaro': { word: 'pássaro', pos: 'noun', def: 'bird' },
    palavra: { word: 'palavra', pos: 'noun', def: 'word' },
    pequeno: { word: 'pequeno', pos: 'adjective', def: 'small; little' },
    pequena: { word: 'pequena', pos: 'adjective', def: 'small; little' },
    cachorro: { word: 'cachorro', pos: 'noun', def: 'dog' },
    peixe: { word: 'peixe', pos: 'noun', def: 'fish' },
    planeta: { word: 'planeta', pos: 'noun', def: 'planet' },
    planta: { word: 'planta', pos: 'noun', def: 'plant' },
    vila: { word: 'vila', pos: 'noun', def: 'town; village' },
    ponte: { word: 'ponte', pos: 'noun', def: 'bridge' },
    rio: { word: 'rio', pos: 'noun', def: 'river' },
    rocha: { word: 'rocha', pos: 'noun', def: 'rock' },
    semente: { word: 'semente', pos: 'noun', def: 'seed' },
    sistema: { word: 'sistema', pos: 'noun', def: 'system' },
    sol: { word: 'sol', pos: 'noun', def: 'sun' },
    som: { word: 'som', pos: 'noun', def: 'sound' },
    tempo: { word: 'tempo', pos: 'noun', def: 'time; weather' },
    terra: { word: 'terra', pos: 'noun', def: 'earth; land; soil' },
    vento: { word: 'vento', pos: 'noun', def: 'wind' },
    vida: { word: 'vida', pos: 'noun', def: 'life' },
    'vulcão': { word: 'vulcão', pos: 'noun', def: 'volcano' },
    raposa: { word: 'raposa', pos: 'noun', def: 'fox' },
  };

  function _foldRomance(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  var _FR_GLOSS_FOLDED = Object.create(null);
  Object.keys(FRENCH_GLOSSES).forEach(function (k) {
    _FR_GLOSS_FOLDED[_foldRomance(k)] = FRENCH_GLOSSES[k];
  });
  var _PT_GLOSS_FOLDED = Object.create(null);
  Object.keys(PORTUGUESE_GLOSSES).forEach(function (k) {
    _PT_GLOSS_FOLDED[_foldRomance(k)] = PORTUGUESE_GLOSSES[k];
  });

  function _romanceGlossLookup(raw, bank, folded, langCode) {
    if (typeof raw !== 'string') return null;
    var w = raw.normalize ? raw.normalize('NFC').toLowerCase().trim() : raw.toLowerCase().trim();
    w = w.replace(/^[^a-z\u00C0-\u024F]+|[^a-z\u00C0-\u024F]+$/g, '');
    if (!w) return null;
    if (Object.prototype.hasOwnProperty.call(bank, w)) return bank[w];
    var f = _foldRomance(w);
    if (folded[f]) return folded[f];
    if (langCode === 'fr' && w.length > 4 && /x$/.test(w)) {
      var stemX = _foldRomance(w.slice(0, -1));
      if (folded[stemX]) return folded[stemX];
    }
    if (langCode === 'fr' && w.length > 5 && /aux$/.test(w)) {
      var stemAl = _foldRomance(w.slice(0, -3) + 'al');
      if (folded[stemAl]) return folded[stemAl];
    }
    if (langCode === 'pt' && w.length > 4 && /es$/.test(w)) {
      var stemPtEs = _foldRomance(w.slice(0, -2));
      if (folded[stemPtEs]) return folded[stemPtEs];
    }
    if (langCode === 'pt' && w.length > 4 && /ns$/.test(w)) {
      var stemPtM = _foldRomance(w.slice(0, -2) + 'm');
      if (folded[stemPtM]) return folded[stemPtM];
    }
    if (w.length > 3 && /s$/.test(w)) {
      var stemS = _foldRomance(w.slice(0, -1));
      if (folded[stemS]) return folded[stemS];
    }
    return null;
  }

  function frGlossFor(raw) { return _romanceGlossLookup(raw, FRENCH_GLOSSES, _FR_GLOSS_FOLDED, 'fr'); }
  function ptGlossFor(raw) { return _romanceGlossLookup(raw, PORTUGUESE_GLOSSES, _PT_GLOSS_FOLDED, 'pt'); }

  var GLOSS_BANKS = { es: SPANISH_GLOSSES, fr: FRENCH_GLOSSES, pt: PORTUGUESE_GLOSSES };
  function normalizeGlossLang(lang) {
    var s = String(lang || '').trim().toLowerCase();
    if (/^fr(?:-|$)/.test(s)) return 'fr';
    if (/^pt(?:-|$)/.test(s)) return 'pt';
    if (/^es(?:-|$)/.test(s)) return 'es';
    return '';
  }
  function glossForLang(raw, lang) {
    var code = normalizeGlossLang(lang) || 'es';
    if (code === 'fr') return frGlossFor(raw);
    if (code === 'pt') return ptGlossFor(raw);
    return esGlossFor(raw);
  }

  function syllableText(sentence, lookup, opts) {
    var plain = clipKey(sentence), split = 0;
    var langOpt = (opts && typeof opts === 'object' && typeof opts.lang === 'string') ? opts.lang : (typeof opts === 'string' ? opts : '');
    var isEsOpt = !!(opts && typeof opts === 'object' && opts.spanish) || /^es(?:-|$)/i.test(langOpt);
    var fn = typeof lookup === 'function' ? lookup : (isEsOpt ? syllabifySpanish : null);
    if (typeof fn !== 'function' || !plain || plain.indexOf(DOT) >= 0) return '';
    var allowUnicode = isEsOpt;
    var re = allowUnicode ? /[A-Za-z\u00C0-\u024F]{3,}/g : /[A-Za-z]{3,}/g;
    var out = plain.replace(re, function (word, at) {
      var prev = plain.charAt(at - 1), next = plain.charAt(at + word.length);
      if (wordChar(prev) || wordChar(next)) return word;
      if (prev === "'" || prev === APOSTROPHE) {
        if (wordChar(plain.charAt(at - 2))) return word;
        if (!/^[^A-Za-z0-9\s]*['\u2019]|['\u2019](?:$|[^A-Za-z0-9])/.test(plain.slice(at + word.length))) return word;
      }
      if (next === "'" || next === APOSTROPHE) {
        if (wordChar(plain.charAt(at + word.length + 1))) return word;
        if (prev !== "'" && prev !== OPEN_QUOTE && !/(?:^|[\s(["\u201c])['\u2018]/.test(plain.slice(0, at))) return word;
      }
      var low = word.toLowerCase();
      var parts = null;
      try { parts = fn(low); } catch (_) { parts = null; }
      if (!Array.isArray(parts) || parts.length < 2 || parts.some(function (part) { return typeof part !== 'string' || !part; }) || parts.join('') !== low) return word;
      var pieces = [], from = 0;
      parts.forEach(function (part) { pieces.push(word.slice(from, from + part.length)); from += part.length; });
      split++;
      return pieces.join(DOT);
    });
    return split ? out : '';
  }
  function syllabifyLine(sentence, lookupOrLang, opts) {
    if (typeof lookupOrLang === 'string') {
      return syllableText(sentence, /^es(?:-|$)/i.test(lookupOrLang) ? syllabifySpanish : null, { lang: lookupOrLang });
    }
    return syllableText(sentence, lookupOrLang, opts);
  }

  // Deterministic, zero-AI English phrase-boundary cueing (Rasinski / WWC Rec 2 phrase-cued reading).
  // Inserts " / " at natural clause/prepositional phrase pauses and " //" at sentence end while guaranteeing
  // cues.replace(/ \/\/$/, '').split(' / ').join(' ') === clipKey(sentence).
  var PHRASE_BREAK_STARTERS = {
    'in': 1, 'on': 1, 'at': 1, 'to': 1, 'for': 1, 'with': 1, 'from': 1, 'into': 1, 'onto': 1,
    'over': 1, 'under': 1, 'through': 1, 'across': 1, 'around': 1, 'between': 1, 'behind': 1,
    'before': 1, 'after': 1, 'during': 1, 'because': 1, 'while': 1, 'when': 1, 'although': 1,
    'though': 1, 'since': 1, 'until': 1, 'where': 1, 'which': 1, 'that': 1, 'and': 1, 'but': 1, 'or': 1, 'so': 1,
  };
  function phraseCueText(sentence) {
    var plain = clipKey(sentence);
    if (!plain || plain.indexOf(' / ') >= 0 || plain.indexOf(' //') >= 0) return '';
    var tokens = plain.split(' ');
    if (tokens.length < 4) return plain + ' //';
    var out = [];
    var sinceBreak = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var remaining = tokens.length - i;
      var low = tok.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
      if (i > 0 && sinceBreak >= 3 && remaining >= 3 && PHRASE_BREAK_STARTERS[low]) {
        out.push('/');
        sinceBreak = 0;
      }
      out.push(tok);
      sinceBreak++;
      var endsClause = /[,;:—–]$/.test(tok) || /[,;:]["'\u201d\u2019)]$/.test(tok);
      if (endsClause && i < tokens.length - 1 && (tokens.length - i - 1) >= 2 && sinceBreak >= 2) {
        out.push('/');
        sinceBreak = 0;
      }
    }
    var cued = out.join(' ') + ' //';
    if (cued.replace(/ \/\/$/, '').split(' / ').join(' ') !== plain) return '';
    return cued;
  }

  // Deterministic, zero-AI English Parts of Speech tagger for content words:
  //   n = noun, v = verb, j = adjective, a = adverb
  // Uses closed-class function word exclusion + compact curated lexicon + suffix and left-context rules.
  // Returns compact "index:tag,..." matching /[A-Za-z]+(?:['\u2019][A-Za-z]+)*/g word indices, or ''.
  var _posSet = function (list) { var m = Object.create(null); list.split(' ').forEach(function (w) { if (w) m[w] = true; }); return m; };
  var POS_DET = _posSet('a an the this that these those my your his her its our their some any every each no both few many several all another such what which whose');
  var POS_FUNC = _posSet('i me you he him she it we us they them myself yourself himself herself itself ourselves themselves who whom whose that which what whoever whatever in on at by for with about against between into through during before after above below to from up down out off over under again further then once of as until while because although though since unless whereas whether if or nor but and so yet than per via upon onto within without among around across behind beside beyond near toward towards throughout despite except plus like unlike am is are was were be been being have has had do does did will would shall should can could may might must let ought not no yes oh ah hey hello hi well please thanks');
  var POS_PRON = _posSet('i me you he him she her it we us they them myself yourself himself herself itself ourselves themselves mine yours hers ours theirs who whom whoever whomever someone somebody something anyone anybody anything everyone everybody everything nobody nothing');
  var POS_PREP = _posSet('in on at by for with about against between into through during before after above below to from up down out off over under of as until upon onto within without among around across behind beside beyond near toward towards throughout despite except per via underneath beneath alongside amid amidst');
  var POS_CONJ = _posSet('and but or nor so yet because although though since unless whereas whether while if whenever wherever than');
  var POS_AUX = _posSet('am is are was were be been being have has had do does did will would shall should can could may might must');
  var POS_SUBJ = _posSet('i you he she it we they who');
  var POS_DEG = _posSet('very so too quite rather really almost nearly pretty fairly extremely super quite just');
  var POS_VERBS = _posSet('say says said go goes went gone make makes made know knows knew known take takes took taken see sees saw seen come comes came think thinks thought look looks looked want wants wanted give gives gave given use uses used find finds found tell tells told ask asks asked work works worked seem seems seemed feel feels felt try tries tried leave leaves left call calls called keep keeps kept begin begins began begun help helps helped talk talks talked turn turns turned start starts started show shows showed shown hear hears heard play plays played run runs ran move moves moved live lives lived believe believes believed hold holds held bring brings brought happen happens happened write writes wrote written provide provides provided sit sits sat stand stands stood lose loses lost pay pays paid meet meets met include includes included continue continues continued set sets learn learns learned change changes changed lead leads led understand understands understood watch watches watched follow follows followed stop stops stopped create creates created speak speaks spoke spoken read reads allow allows allowed add adds added spend spends spent grow grows grew grown open opens opened walk walks walked win wins won offer offers offered remember remembers remembered love loves loved consider considers considered appear appears appeared buy buys bought wait waits waited serve serves served die dies died send sends sent expect expects expected build builds built stay stays stayed fall falls fell fallen cut cuts reach reaches reached kill kills killed remain remains remained suggest suggests suggested raise raises raised pass passes passed sell sells sold require requires required report reports reported decide decides decided pull pulls pulled hid hide hides hidden sailed sail sails climbed climb climbs jumped jump jumps flew fly flies flown swam swim swims swum ate eat eats eaten drank drink drinks drunk slept sleep sleeps cried cry cries smiled smile smiles laughed laugh laughs whispered whisper whispers shouted shout shouts carried carry carries caught catch catches threw throw throws thrown broke break breaks broken drew draw draws drawn sang sing sings sung rode ride rides ridden drove drive drives driven woke wake wakes woken wore wear wears worn shone shine shines');
  var POS_ADJS = _posSet('good new first last long great little own other old right big high different small large next early young important few public bad same able red blue green yellow orange purple pink brown black white gray grey dark bright light cold cool warm hot wet dry soft hard fast slow loud quiet tall short wide narrow deep shallow heavy full empty clean dirty neat messy sweet sour bitter salty fresh ripe raw sharp dull smooth rough round flat square thick thin strong weak brave kind nice fine glad happy sad mad angry scared afraid tired sleepy hungry thirsty sick healthy safe wild tame gentle calm proud shy funny silly smart clever wise true false real sure clear plain simple easy hard difficult busy free ready open closed late early soon rich poor young old tiny huge giant enormous vast broad steep rocky sandy muddy icy snowy rainy windy sunny cloudy foggy stormy misty golden silver wooden bright shiny glowing cozy lonely friendly lovely lively deadly daily weekly monthly yearly');
  var POS_ADVS = _posSet('always never often sometimes usually seldom rarely already still yet soon now today tomorrow yesterday tonight early late fast hard well better best badly worse worst far near here there everywhere nowhere somewhere anywhere away back forth forward backward ahead behind inside outside upstairs downstairs abroad apart aside together alone almost nearly quite rather very too really truly just only even also instead otherwise however therefore meanwhile moreover furthermore nevertheless suddenly quickly slowly carefully quietly loudly gently softly brightly clearly easily simply happily sadly gladly bravely kindly deeply closely widely heavily lightly');
  var POS_NOUNS = _posSet('time year people way day man men woman women child children world life hand part place case week company system program question work government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name president team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education fox den grass sun moon star stars sky cloud clouds rain snow wind storm fog thunder lightning witch witches tree trees kite hill hills river lake ocean sea pond forest woods field garden flower flowers leaf leaves rock rocks stone stones road path trail bridge street town village school class student students desk chair table bed window wall floor roof kitchen room hall stairs ladder dog cat bird fish horse cow pig sheep goat duck frog bear wolf deer rabbit mouse mice owl bee ant bug spider snake turtle whale shark lion tiger elephant monkey apple pear peach plum berry bread cake milk cheese egg eggs meat soup tea coffee juice cup bowl plate spoon fork knife hat coat shoe shoes shirt dress pants bag box basket key clock watch bell ring coin map letter note page book story poem song music voice sound noise dream wish hope fear joy love peace truth friend family sister brother aunt uncle cousin baby boy girl king queen prince princess hero giant dragon monster ghost wizard magic wand sword shield crown castle tower cave island ship boat train bus bike car plane truck wheel wing tail paw claw horn feather fur skin bone heart mind soul spirit earth fire ice dust ash smoke shadow light color shape size weight speed distance season spring summer autumn fall winter');
  var POS_NOT_ADV_LY = _posSet('friendly lovely lively lonely deadly silly ugly curly chilly hilly oily holy jolly belly jelly bully rally tally alley valley trolley family lily fly reply supply apply rely multiply');
  function normDictPos(raw) {
    if (!raw) return [];
    var arr = Array.isArray(raw) ? raw : (typeof raw === 'string' ? [raw] : (raw.pos ? [raw.pos] : []));
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var s = String(arr[i] || '').toLowerCase();
      var code = s === 'n' || s === 'noun' ? 'n' : s === 'v' || s === 'verb' ? 'v' : s === 'j' || s === 'adj' || s === 'adjective' ? 'j' : s === 'a' || s === 'r' || s === 'adv' || s === 'adverb' ? 'a' : '';
      if (code && out.indexOf(code) < 0) out.push(code);
    }
    return out;
  }
  function classifyWord(raw, prevLower, nextLower, isFirst, posLookup, extended) {
    var w = raw.toLowerCase();
    if (!w) return '';
    if (extended && w === 'i') return 'p';
    if (w.length < 2) return '';
    if (w.indexOf("'") >= 0 || w.indexOf('\u2019') >= 0) {
      if (/(?:'|\u2019)s$/.test(w)) {
        var base = w.slice(0, -2);
        return (base && !POS_FUNC[base] && !POS_DET[base]) ? 'n' : '';
      }
      return '';
    }
    if (extended) {
      if (POS_PRON[w]) {
        if (w === 'her' && nextLower && !POS_FUNC[nextLower] && !POS_VERBS[nextLower] && !POS_CONJ[nextLower] && !POS_PREP[nextLower]) return '';
        return 'p';
      }
      if (POS_CONJ[w]) {
        if ((w === 'before' || w === 'after' || w === 'until' || w === 'since') && nextLower && (POS_DET[nextLower] || POS_PRON[nextLower] || POS_NOUNS[nextLower])) return 'r';
        return 'c';
      }
      if (POS_PREP[w]) return 'r';
    }
    if (POS_DET[w] || POS_FUNC[w]) return '';
    if (POS_ADVS[w]) {
      if (POS_ADJS[w] && (POS_DET[prevLower] || POS_AUX[prevLower])) return 'j';
      return 'a';
    }
    var dictTags = null;
    if (typeof posLookup === 'function') {
      try { dictTags = normDictPos(posLookup(w)); } catch (_) { dictTags = null; }
      if (dictTags && !dictTags.length) dictTags = null;
    }
    var hasDict = function (c) { return !!(dictTags && dictTags.indexOf(c) >= 0); };
    var afterDet = !!POS_DET[prevLower];
    var afterAuxOrTo = prevLower === 'to' || !!POS_AUX[prevLower];
    var afterSubj = !!POS_SUBJ[prevLower];
    var afterDeg = !!POS_DEG[prevLower];
    var nextIsNounish = !!(nextLower && (POS_NOUNS[nextLower] || (/(?:tion|sion|ment|ness|ity|ship|hood|ance|ence|age)$/.test(nextLower))));
    if (afterDeg) {
      if (/ly$/.test(w) && w.length > 4 && !POS_NOT_ADV_LY[w]) return 'a';
      if (POS_ADJS[w] || hasDict('j') || /(?:ful|less|ous|ive|able|ible|al|ic|ish|ary|ory|y)$/.test(w)) return 'j';
      if (hasDict('a')) return 'a';
    }
    if (afterDet) {
      if ((POS_ADJS[w] || hasDict('j')) && nextLower && !POS_FUNC[nextLower] && !POS_VERBS[nextLower]) return 'j';
      if (POS_NOUNS[w] || hasDict('n')) return 'n';
      if (/(?:ful|less|ous|ive|able|ible|ic|ish)$/.test(w) && nextLower && !POS_FUNC[nextLower]) return 'j';
      return 'n';
    }
    if (afterAuxOrTo || afterSubj) {
      if (POS_VERBS[w] || hasDict('v')) return 'v';
      if ((POS_ADJS[w] || hasDict('j')) && POS_AUX[prevLower] && !afterSubj) return 'j';
      if (w.length > 4 && /(?:ing|ed|ize|ise|ify|ate)$/.test(w)) return 'v';
      if (prevLower === 'to' && !POS_NOUNS[w] && !POS_ADJS[w] && !hasDict('n') && !hasDict('j')) return 'v';
    }
    if (/ly$/.test(w) && w.length > 4 && !POS_NOT_ADV_LY[w] && !POS_NOUNS[w]) return 'a';
    if (POS_VERBS[w] && !POS_NOUNS[w]) return 'v';
    if (POS_ADJS[w] && (!POS_NOUNS[w] || nextIsNounish)) return 'j';
    if (POS_NOUNS[w]) return 'n';
    if (dictTags) {
      if (dictTags.length === 1) return dictTags[0];
      if (nextIsNounish && hasDict('j')) return 'j';
      if (hasDict('n') && !hasDict('v')) return 'n';
      return dictTags[0];
    }
    if (w.length > 4 && /(?:tion|sion|ment|ness|ity|ship|hood|ance|ence|ism|ist)$/.test(w)) return 'n';
    if (w.length > 4 && /(?:ful|less|ous|ive|able|ible|ical|ic|ish)$/.test(w)) return 'j';
    if (w.length > 4 && /(?:ing|ed)$/.test(w)) return afterDet ? 'j' : 'v';
    if (!isFirst && /^[A-Z][a-z]{1,}$/.test(raw)) return 'n';
    if (POS_VERBS[w]) return 'v';
    if (POS_ADJS[w]) return 'j';
    return '';
  }
  function posText(sentence, posLookup, opts) {
    var plain = clipKey(sentence);
    if (!plain) return '';
    var lookupFn = typeof posLookup === 'function' ? posLookup : null;
    var optObj = (posLookup && typeof posLookup === 'object') ? posLookup : opts;
    var extended = !!(optObj === true || (optObj && (optObj.extended === true || optObj.posExtended === true)));
    var tokens = [];
    var re = /[A-Za-z]+(?:['\u2019][A-Za-z]+)*/g, m;
    while ((m = re.exec(plain))) tokens.push(m[0]);
    if (!tokens.length) return '';
    var tags = [];
    for (var i = 0; i < tokens.length; i++) {
      var prev = i > 0 ? tokens[i - 1].toLowerCase() : '';
      var next = i + 1 < tokens.length ? tokens[i + 1].toLowerCase() : '';
      var tag = classifyWord(tokens[i], prev, next, i === 0, lookupFn, extended);
      if (tag) tags.push(i + ':' + tag);
    }
    return tags.join(',');
  }

  // Deterministic, zero-AI audio-energy valley snapper (same RMS envelope math as word_timing_module.js).
  // Returns monotonic per-word end positions normalized to 1..1000 matching the read_along word tokenizer.
  var MAX_TIMING_SAMPLES = 48000 * 120;
  var WORD_TOKEN_RE = /[A-Za-z\u00C0-\u024F\u00b7]+(?:['\u2019][A-Za-z\u00C0-\u024F\u00b7]+)*/g;
  try { WORD_TOKEN_RE = new RegExp("[\\p{L}\\p{M}\\u00b7]+(?:['\\u2019][\\p{L}\\p{M}\\u00b7]+)*", 'gu'); } catch (_) {}
  var SUP_GLOSS_KEY_RE = /^[a-z\u00C0-\u024F]{2,24}(?: [a-z\u00C0-\u024F]{2,24}){0,2}$/;
  try { SUP_GLOSS_KEY_RE = new RegExp('^[\\p{L}\\p{M}]{2,24}(?: [\\p{L}\\p{M}]{2,24}){0,2}$', 'u'); } catch (_) {}
  function computeWordTimings(sentence, samples, sampleRate) {
    var plain = clipKey(sentence);
    if (!plain || !samples || !samples.length || samples.length > MAX_TIMING_SAMPLES || !(sampleRate > 0) || !isFinite(sampleRate)) return null;
    var words = [], wm;
    WORD_TOKEN_RE.lastIndex = 0;
    while ((wm = WORD_TOKEN_RE.exec(plain))) {
      words.push({ text: wm[0], end: wm.index + wm[0].length });
    }
    if (!words.length) return null;
    if (words.length === 1) return [1000];
    var totalMs = (samples.length / sampleRate) * 1000;
    if (!(totalMs > 50)) return null;
    var frame = Math.max(1, Math.round(sampleRate * 0.02));
    var hop = Math.max(1, Math.round(sampleRate * 0.01));
    var rawFrames = [];
    for (var st = 0; st + frame <= samples.length; st += hop) {
      var sum = 0;
      for (var k = st; k < st + frame; k++) sum += samples[k] * samples[k];
      rawFrames.push(Math.sqrt(sum / frame));
    }
    if (!rawFrames.length) return null;
    var frames = rawFrames.map(function (v, idx) {
      var a = idx > 0 ? rawFrames[idx - 1] : v;
      var b = idx + 1 < rawFrames.length ? rawFrames[idx + 1] : v;
      return (a + v + b) / 3;
    });
    var hopMs = (hop / sampleRate) * 1000;
    var sorted = frames.slice().sort(function (a, b) { return a - b; });
    var p95 = sorted[Math.min(sorted.length - 1, Math.round(0.95 * (sorted.length - 1)))] || 0;
    var floor = 0.1 * p95, first = -1, last = -1;
    for (var f = 0; f < frames.length; f++) {
      if (frames[f] > floor) { if (first < 0) first = f; last = f; }
    }
    if (first < 0) { first = 0; last = frames.length - 1; }
    var startMs = first * hopMs, endMs = Math.min(totalMs, (last + 1) * hopMs);
    var speechMs = Math.max(40, endMs - startMs);
    var weights = words.map(function (entry) {
      var tail = plain.slice(entry.end, entry.end + 3).replace(/^["'\u201d\u2019)\]]+/, '').charAt(0);
      var bonus = /[.!?]/.test(tail) ? 5 : (/[,;:]/.test(tail) ? 3 : 0);
      return Math.max(2, entry.text.replace(/\u00b7/g, '').length) + bonus;
    });
    var totalW = weights.reduce(function (a, b) { return a + b; }, 0) || 1;
    var snap = function (ms) {
      var c = Math.round(ms / hopMs), r = Math.max(1, Math.round(140 / hopMs));
      var best = c, bestV = Infinity;
      for (var j = Math.max(0, c - r); j <= Math.min(frames.length - 1, c + r); j++) {
        if (frames[j] < bestV) { bestV = frames[j]; best = j; }
      }
      return best * hopMs;
    };
    var out = [], cum = 0, prevMs = startMs;
    for (var wi = 0; wi < words.length; wi++) {
      cum += weights[wi];
      var est = startMs + (cum / totalW) * speechMs;
      var snapped = wi === words.length - 1 ? endMs : snap(est);
      var minNext = Math.min(endMs, prevMs + 40);
      var boundary = Math.max(minNext, Math.min(endMs, snapped));
      prevMs = boundary;
      var frac = wi === words.length - 1 ? 1000 : Math.max(1, Math.min(999, Math.round((boundary / totalMs) * 1000)));
      if (wi > 0 && frac <= out[wi - 1]) frac = Math.min(wi === words.length - 1 ? 1000 : 999, out[wi - 1] + 1);
      out.push(frac);
    }
    out[out.length - 1] = 1000;
    return out;
  }

  // Deterministic, zero-AI proportional word timeline (1..1000 monotonic end marks) for opt-in
  // word-level karaoke highlighting when waveform energy timings are not provided.
  function computeProportionalWordTimings(sentence) {
    var plain = clipKey(sentence);
    if (!plain) return null;
    var words = [], wm;
    WORD_TOKEN_RE.lastIndex = 0;
    while ((wm = WORD_TOKEN_RE.exec(plain))) {
      words.push({ text: wm[0], start: wm.index, end: wm.index + wm[0].length });
    }
    if (!words.length) return null;
    if (words.length === 1) return [1000];
    var weights = words.map(function (entry) {
      var tail = plain.slice(entry.end, entry.end + 3).replace(/^["'\u201d\u2019)\]]+/, '').charAt(0);
      var bonus = /[.!?]/.test(tail) ? 5 : (/[,;:]/.test(tail) ? 3 : 0);
      return Math.max(2, entry.text.replace(/\u00b7/g, '').length) + bonus;
    });
    var totalW = weights.reduce(function (a, b) { return a + b; }, 0) || 1;
    var out = [], cum = 0;
    for (var wi = 0; wi < words.length; wi++) {
      cum += weights[wi];
      var frac = wi === words.length - 1 ? 1000 : Math.max(1, Math.min(999, Math.round((cum / totalW) * 1000)));
      if (wi > 0 && frac <= out[wi - 1]) frac = Math.min(wi === words.length - 1 ? 1000 : 999, out[wi - 1] + 1);
      out.push(frac);
    }
    out[out.length - 1] = 1000;
    return out;
  }

  function wordIndexForChar(sentence, charIndex) {
    var plain = clipKey(sentence);
    if (!plain) return -1;
    var ci = Math.max(0, Number(charIndex) || 0);
    var wm, idx = 0, matched = 0, found = false;
    WORD_TOKEN_RE.lastIndex = 0;
    while ((wm = WORD_TOKEN_RE.exec(plain))) {
      found = true;
      if (wm.index <= ci) matched = idx;
      else break;
      idx++;
    }
    return found ? matched : -1;
  }

  function wordIndexForProgress(timings, progress) {
    if (!Array.isArray(timings) || !timings.length) return -1;
    var target = Math.max(0, Math.min(1000, Math.round((Number(progress) || 0) * 1000)));
    for (var i = 0; i < timings.length; i++) {
      if (target <= timings[i]) return i;
    }
    return timings.length - 1;
  }

  // Pure-DOM word-level karaoke helper (DOM nodes only): wraps words in spans and tracks
  // either speechSynthesis onboundary charIndex or proportional audio/timer progress.
  function attachWordKaraoke(node, textVal, opts) {
    if (!node || !node.ownerDocument) return null;
    var doc = node.ownerDocument;
    var plain = clipKey(textVal != null ? textVal : node.textContent);
    if (!plain) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var timings = Array.isArray(o.timings) && o.timings.length ? o.timings.slice() : computeProportionalWordTimings(plain);
    var spans = [];
    var wm, last = 0, wi = 0;
    node.textContent = '';
    WORD_TOKEN_RE.lastIndex = 0;
    while ((wm = WORD_TOKEN_RE.exec(plain))) {
      if (wm.index > last) node.appendChild(doc.createTextNode(plain.slice(last, wm.index)));
      var sp = doc.createElement('span');
      sp.className = 'ra-word';
      sp.setAttribute('data-ra-word-idx', String(wi));
      sp.textContent = wm[0];
      node.appendChild(sp);
      spans.push(sp);
      last = wm.index + wm[0].length;
      wi++;
    }
    if (last < plain.length) node.appendChild(doc.createTextNode(plain.slice(last)));
    var active = -1;
    var setWord = function (idx) {
      var next = typeof idx === 'number' && idx >= 0 && idx < spans.length ? idx : -1;
      if (next === active) return;
      active = next;
      for (var i = 0; i < spans.length; i++) {
        spans[i].classList.toggle('ra-word-active', i === active);
        spans[i].classList.toggle('ra-word-past', active >= 0 && i < active);
        if (i === active) spans[i].setAttribute('data-word-active', 'true');
        else spans[i].removeAttribute('data-word-active');
      }
    };
    return {
      spans: spans,
      timings: timings,
      setWord: setWord,
      onBoundary: function (ev) {
        if (!ev || (ev.name && ev.name !== 'word') || typeof ev.charIndex !== 'number') return;
        setWord(wordIndexForChar(plain, ev.charIndex));
      },
      onProgress: function (cur, dur) {
        if (!(dur > 0) || !timings || !timings.length) return;
        setWord(wordIndexForProgress(timings, cur / dur));
      },
      clear: function () { setWord(-1); },
    };
  }

  var IMAGE_URI = /^data:image\/(svg\+xml|png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;
  var MAX_IMAGE_CHARS = 280 * 1024;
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
  function svgRefusal(svg) {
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
    if (plain.indexOf('\\') >= 0) return 'an escape character';
    var packed = plain.replace(/[\x00-\x20]+/g, '');
    var bare = function (value) { return String(value || '').replace(/[\x00-\x20]+/g, ''); };
    if (/<\s*(?:[^\s<>"'=/:]+:)?script\b/i.test(plain)) return 'a script';
    if (/<\s*(?:[^\s<>"'=/:]+:)?foreignObject\b/i.test(plain)) return 'a foreignObject';
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:iframe|embed|object|audio|video|animate\w*|set|handler|listener)\b/i.test(plain)) return 'an element that is not a drawing';
    if (/[\s"'\/]on[a-z]+\s*=/i.test(plain)) return 'an event handler';
    if (/(?:java|vb|live)script:/i.test(packed)) return 'a script address';
    if (/xml:base\s*=/i.test(plain)) return 'a base address';
    var m, href = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((m = href.exec(plain))) {
      if (bare(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return 'a link to something outside the drawing';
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
      if (bare(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return 'a link to something outside the drawing';
    }
    return '';
  }
  function validImageUri(uri) {
    if (typeof uri !== 'string' || uri.length > MAX_IMAGE_CHARS) return false;
    var m = IMAGE_URI.exec(uri);
    if (!m || m[2].length % 4 !== 0) return false;
    if (m[1].toLowerCase() === 'svg+xml') {
      try {
        var decoded = decodeBase64Utf8(m[2]);
        if (!decoded || svgRefusal(decoded)) return false;
      } catch (_) { return false; }
    }
    return true;
  }
  // Wave 6 shared schema sanitizers (matches word_sounds_take_home_loader.js & read_along.js verbatim).
  var POS_SCHEMES = ['default', 'fitzgerald', 'montessori', 'okabe', 'mono', 'custom'];
  var POS_STYLES = ['underline', 'pill', 'tags'];
  var POS_CODES = ['n', 'v', 'j', 'a', 'p', 'r', 'c'];
  var RULER_TINTS = ['yellow', 'sky', 'rose', 'mint', 'line'];
  var HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;
  var POS_EXT_RE = /^(?:\d{1,3}:[nvjaprc](?:,\d{1,3}:[nvjaprc])*)$/;

  function cleanPosScheme(v) {
    var s = typeof v === 'string' ? v.trim().toLowerCase() : '';
    return POS_SCHEMES.indexOf(s) >= 0 ? s : 'default';
  }
  function cleanPosStyle(v) {
    var s = typeof v === 'string' ? v.trim().toLowerCase() : '';
    return POS_STYLES.indexOf(s) >= 0 ? s : 'underline';
  }
  function cleanPosPalette(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var out = {}, count = 0;
    POS_CODES.forEach(function (code) {
      var val = Object.prototype.hasOwnProperty.call(raw, code) ? raw[code] : '';
      if (typeof val === 'string' && HEX_COLOR_RE.test(val.trim())) {
        out[code] = val.trim().toLowerCase();
        count++;
      }
    });
    return count ? out : null;
  }
  function cleanDefaultTools(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var out = {}, count = 0;
    var bounds = { size: [0, 3], colors: [0, 7], spacing: [0, 2], font: [0, 6], focus: [0, 3], bold: [0, 1], motion: [0, 1], speed: [0, 4] };
    Object.keys(bounds).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(raw, k) || raw[k] === '' || raw[k] == null) return;
      var n = Math.floor(Number(raw[k]));
      if (isFinite(n) && n >= bounds[k][0] && n <= bounds[k][1]) {
        out[k] = n;
        count++;
      }
    });
    if (typeof raw.rulerTint === 'string') {
      var rt = raw.rulerTint.trim().toLowerCase();
      if (RULER_TINTS.indexOf(rt) >= 0) { out.rulerTint = rt; count++; }
    }
    return count ? out : null;
  }
  var MAX_QUESTIONS = 10;
  var QUESTION_SKILLS = [
    { id: 'main_idea', label: 'Main idea' },
    { id: 'key_detail', label: 'Key detail' },
    { id: 'sequence', label: 'Sequence' },
    { id: 'vocabulary_in_context', label: 'Vocabulary in context' },
    { id: 'inference', label: 'Inference' },
    { id: 'authors_purpose', label: "Author's purpose" },
  ];
  var QUESTION_SKILL_IDS = QUESTION_SKILLS.map(function (s) { return s.id; });
  var QUESTION_SKILL_MAP = {
    'main idea': 'main_idea', main_idea: 'main_idea',
    'key detail': 'key_detail', key_detail: 'key_detail',
    sequence: 'sequence',
    'vocabulary in context': 'vocabulary_in_context', vocabulary_in_context: 'vocabulary_in_context',
    inference: 'inference',
    "author's purpose": 'authors_purpose', 'authors purpose': 'authors_purpose', authors_purpose: 'authors_purpose',
  };
  var QUESTION_STARTERS = {
    main_idea: ['What is this page mostly about?', 'Which sentence best tells the main idea?'],
    key_detail: ['Which detail from the passage tells us ...?', 'What did the character do when ...?'],
    sequence: ['What happened after ...?', 'Put these events in the order they happened.'],
    vocabulary_in_context: ['What does the word ... mean in this sentence?', 'Which clue in the sentence helps explain the word ...?'],
    inference: ['Why do you think ...?', 'What can you tell about ... from this part?'],
    authors_purpose: ['Why did the author include ...?', 'What does the author want the reader to notice?'],
  };
  function cleanSkill(v) {
    if (typeof v !== 'string') return '';
    var key = v.trim().toLowerCase().replace(/\s+/g, ' ');
    return Object.prototype.hasOwnProperty.call(QUESTION_SKILL_MAP, key) ? QUESTION_SKILL_MAP[key] : '';
  }
  function cleanQuestionSource(v) {
    var s = typeof v === 'string' ? v.trim().toLowerCase() : '';
    if (s === 'teacher') return 'teacher';
    if (s === 'suggested, teacher checked' || s === 'suggested_teacher_checked') return 'suggested, teacher checked';
    return '';
  }
  function cleanReadAlongHelpPlan(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var mode = typeof raw.mode === 'string' ? raw.mode.trim().toLowerCase() : '';
    if (!mode || mode === 'standard') return null;
    if (mode !== 'practice' && mode !== 'dynamic' && mode !== 'check' && mode !== 'custom') return null;
    var shortLadder = raw.shortLadder === true || raw.ladder === 'short';
    var ladder = shortLadder ? 'short' : (raw.ladder === 'none' ? 'none' : 'full');
    if (mode === 'check') return { mode: 'check', before: false, afterMiss: false, afterItem: false, shortLadder: false, ladder: 'none' };
    if (mode === 'practice') return { mode: 'practice', before: true, afterMiss: true, afterItem: true, shortLadder: shortLadder, ladder: shortLadder ? 'short' : 'full' };
    if (mode === 'dynamic') return { mode: 'dynamic', before: false, afterMiss: true, afterItem: true, shortLadder: shortLadder, ladder: shortLadder ? 'short' : 'full' };
    return {
      mode: 'custom',
      before: raw.before === true,
      afterMiss: raw.afterMiss !== false,
      afterItem: raw.afterItem !== false,
      shortLadder: shortLadder,
      ladder: raw.afterMiss === false ? 'none' : ladder,
    };
  }
  function cleanQuestions(raw, opts) {
    if (!Array.isArray(raw) || !raw.length) return [];
    var maxPage = opts && Number(opts.maxPage) > 0 ? Math.floor(Number(opts.maxPage)) : 0;
    var maxSent = opts && Number(opts.maxSentences) > 0 ? Math.floor(Number(opts.maxSentences)) : 0;
    var out = [];
    for (var i = 0; i < raw.length && out.length < MAX_QUESTIONS; i++) {
      var q = raw[i];
      if (!q || typeof q !== 'object' || Array.isArray(q)) continue;
      var prompt = clipKey(q.prompt).slice(0, 240);
      if (!prompt) continue;
      var id = (typeof q.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(q.id.trim())) ? q.id.trim() : ('q' + (out.length + 1));
      var rawKind = typeof q.kind === 'string' ? q.kind.trim().toLowerCase() : '';
      var kind = rawKind === 'mc' || rawKind === 'tf' || rawKind === 'order' ? rawKind : 'open';
      var item = null;
      if (kind === 'mc') {
        var rawChoices = Array.isArray(q.choices) ? q.choices : [];
        var choices = [];
        for (var ci = 0; ci < rawChoices.length && choices.length < 4; ci++) {
          var c = clipKey(rawChoices[ci]).slice(0, 140);
          if (c) choices.push(c);
        }
        if (choices.length < 2) continue;
        var ans = Math.floor(Number(q.answer));
        if (!isFinite(ans) || ans < 0 || ans >= choices.length) ans = 0;
        item = { id: id, prompt: prompt, kind: 'mc', choices: choices, answer: ans };
      } else if (kind === 'tf') {
        var tfAns = (q.answer === 1 || q.answer === false || String(q.answer).trim().toLowerCase() === 'false') ? 1 : 0;
        item = { id: id, prompt: prompt, kind: 'tf', choices: ['True', 'False'], answer: tfAns };
      } else if (kind === 'order') {
        var rawEvents = Array.isArray(q.events) ? q.events : (Array.isArray(q.choices) ? q.choices : []);
        var events = [];
        for (var ei = 0; ei < rawEvents.length && events.length < 4; ei++) {
          var ev = clipKey(rawEvents[ei]).slice(0, 140);
          if (ev) events.push(ev);
        }
        if (events.length < 3) continue;
        item = { id: id, prompt: prompt, kind: 'order', events: events };
      } else {
        item = { id: id, prompt: prompt, kind: 'open' };
      }
      if (q.page != null && q.page !== '') {
        var pg = Math.floor(Number(q.page));
        if (isFinite(pg) && pg >= 1) item.page = maxPage ? Math.min(maxPage, pg) : pg;
      }
      if (Array.isArray(q.evidence) && q.evidence.length) {
        var evList = [];
        for (var vi = 0; vi < q.evidence.length && evList.length < 8; vi++) {
          var idx = Math.floor(Number(q.evidence[vi]));
          if (!isFinite(idx) || idx < 0) continue;
          if (maxSent && idx >= maxSent) continue;
          if (evList.indexOf(idx) < 0) evList.push(idx);
        }
        evList.sort(function (a, b) { return a - b; });
        if (evList.length) item.evidence = evList;
      }
      var sk = cleanSkill(q.skill);
      if (sk) item.skill = sk;
      var src = cleanQuestionSource(q.source);
      if (src) item.source = src;
      if (typeof q.audio === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(q.audio.trim())) item.audio = q.audio.trim();
      out.push(item);
    }
    return out;
  }
  // 2026-11-29: the choices of a multiple-choice question go into the student file in a fixed mixed order. A teacher
  // types the right answer first and the form's "right answer" starts at A, so the first button was nearly always
  // right. The order depends only on the question and its choices (sorted, then mixed: xorshift32 seeded by FNV-1a,
  // as in packet_vocab_builder.js): the same file every time it is made, and the same again when a saved file is
  // opened and made again. answer moves with its choice. A choice that points at the others ("All of the above")
  // stays last. True / False and the teacher's own list (lessonFromReadAlong().questions) keep their order.
  var LAST_CHOICE = /\bof the above\b|\b(?:all|none|both|neither) of (?:these|them)\b|\b(?:las|los) anteriores\b/i;
  function mixChoices(q) {
    if (!q || q.kind !== 'mc' || !Array.isArray(q.choices) || q.choices.length < 2) return q;
    var idx = [], last = [];
    q.choices.forEach(function (c, i) { (LAST_CHOICE.test(c) ? last : idx).push(i); });
    idx.sort(function (a, b) { return q.choices[a] < q.choices[b] ? -1 : q.choices[a] > q.choices[b] ? 1 : a - b; });
    var s = parseInt(fnv(text(q.prompt) + '|' + idx.map(function (i) { return q.choices[i]; }).join('|')), 16) || 1;
    for (var i = idx.length - 1; i > 0; i--) {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      var j = s % (i + 1), t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    idx = idx.concat(last);
    var out = Object.assign({}, q, { choices: idx.map(function (i) { return q.choices[i]; }) });
    if (typeof q.answer === 'number') out.answer = idx.indexOf(q.answer);
    return out;
  }

  // Builds a compact per-page glossary from an offline dictionary lookup(word) -> { word, pos, def, example } | null
  // and optional offline picture lookup(word) -> { uri, label, set, credit } | null.
  function glossaryFor(rows, lookup, picLookup, addImage, dictSeen, opts) {
    var hasDict = typeof lookup === 'function';
    var hasPic = typeof picLookup === 'function' && typeof addImage === 'function';
    if ((!hasDict && !hasPic) || !Array.isArray(rows)) return null;
    var allowUnicode = !!(opts && (opts.spanish || opts.unicode));
    var out = {}, count = 0;
    var hasOwn = Object.prototype.hasOwnProperty;
    var addPhraseEntry = function (phrase) {
      if (count >= 120 || !phrase || phrase.length > 40 || hasOwn.call(out, phrase) || !hasPic) return false;
      var pic = null;
      try { pic = picLookup(phrase, null, { phraseOnly: true }); } catch (_) { pic = null; }
      var imgId = (pic && validImageUri(pic.uri)) ? addImage(phrase, pic.uri, pic.set, pic.credit) : '';
      if (!imgId) return false;
      var label = text((pic && pic.label) || phrase).replace(/\s+/g, ' ').trim().slice(0, 60) || phrase;
      out[phrase] = {
        w: phrase,
        d: 'Picture of ' + label,
        img: imgId,
        alt: label,
      };
      count++;
      return true;
    };
    rows.forEach(function (row) {
      var plain = clipKey(row && row.text);
      if (!plain) return;
      if (hasPic) {
        var toks = plain.match(/[A-Za-z]+/g) || [];
        var low = toks.map(function (t) { return t.toLowerCase(); });
        for (var pi = 0; pi < low.length && count < 120; pi++) {
          if (pi + 2 < low.length && low[pi].length >= 2 && low[pi + 2].length >= 2) {
            if (addPhraseEntry(low[pi] + ' ' + low[pi + 1] + ' ' + low[pi + 2])) continue;
          }
          if (pi + 1 < low.length && low[pi].length >= 2 && low[pi + 1].length >= 2) {
            addPhraseEntry(low[pi] + ' ' + low[pi + 1]);
          }
        }
      }
      var re = allowUnicode ? /[A-Za-z\u00C0-\u024F]{3,}/g : /[A-Za-z]{3,}/g, m;
      while ((m = re.exec(plain))) {
        if (count >= 120) break;
        var k = m[0].toLowerCase();
        if (hasOwn.call(out, k) || (!allowUnicode && (hasOwn.call(POS_DET, k) || hasOwn.call(POS_FUNC, k)))) continue;
        var found = null;
        if (hasDict) { try { found = lookup(k); } catch (_) { found = null; } }
        var hasDef = !!(found && typeof found === 'object' && typeof found.def === 'string' && found.def.trim());
        var pic = null;
        if (hasPic) { try { pic = picLookup(k, hasDef ? found : null); } catch (_) { pic = null; } }
        var imgId = (pic && validImageUri(pic.uri)) ? addImage(k, pic.uri, pic.set, pic.credit) : '';
        if (!hasDef && !imgId) continue;
        var entry = {
          w: text((hasDef && found.word) || k).replace(/\s+/g, ' ').trim().slice(0, 40) || k,
          d: hasDef ? text(found.def).replace(/\s+/g, ' ').trim().slice(0, 240) : ('Picture of ' + text((pic && pic.label) || k).replace(/\s+/g, ' ').trim().slice(0, 40)),
        };
        if (hasDef) {
          if (dictSeen && typeof dictSeen === 'object') dictSeen[k] = true;
          var p = text(found.pos).replace(/\s+/g, ' ').trim().slice(0, 24);
          var ex = text(found.example).replace(/\s+/g, ' ').trim().slice(0, 200);
          if (p) entry.p = p;
          if (ex) entry.e = ex;
        }
        if (imgId) {
          entry.img = imgId;
          var alt = text((pic && pic.label) || entry.w).replace(/\s+/g, ' ').trim().slice(0, 60);
          if (alt) entry.alt = alt;
        }
        out[k] = entry;
        count++;
      }
    });
    return count ? out : null;
  }

  // lessonFromReadAlong({ loader, title, text | sentences, clips, clipSources, voice, lang, syllables, syllableSource, pageMode, partsOfSpeech, dictionary, dictionarySource, studentMic })
  //   text: the passage (splitPassage is applied), or sentences: a list already split by splitPassage.
  //   clips: { "the sentence": "data:audio/mpeg;base64,..." | { uri, source: 'teacher' | 'computer' } } (key is clipKey).
  //   0 clips (silent / syllable-only) and partial clips are both supported.
  //   lang: BCP-47 language tag (default 'en'). English-only helpers (syllables, POS, dictionary) run only when lang is English.
  //   syllables: lookup(word) -> parts or null (see syllableText). With it the file has a Syllables button.
  //   syllableSource: where the breaks come from, for the file's credits.
  //   pageMode: 'auto' (default), 'scroll' (all on one page), or 'custom' (split only at pageBreak).
  //   partsOfSpeech: true (uses built-in deterministic posText) or function(sentence) -> "i:tag,...".
  //   dictionary: lookup(word) -> { word, pos, def, example } | null for offline Word meanings.
  //   studentMic: true to enable opt-in local-only student voice recording inside the saved file (default false).
  function cleanPreviewWords(raw, bilingualGlossary) {
    var glossMap = bilingualGlossary && typeof bilingualGlossary === 'object' && !Array.isArray(bilingualGlossary) ? bilingualGlossary : null;
    var glossByLower = Object.create(null);
    if (glossMap) {
      Object.keys(glossMap).forEach(function (term) {
        var lk = clipKey(term).toLowerCase();
        var m = glossMap[term];
        if (!lk || !m || typeof m !== 'object' || Array.isArray(m)) return;
        var pairs = Object.keys(m).map(function (c) {
          var v = clipKey(m[c]).slice(0, 80);
          return v ? (c.toUpperCase() + ': ' + v) : '';
        }).filter(Boolean).slice(0, 3);
        if (pairs.length) glossByLower[lk] = pairs.join(' · ').slice(0, 160);
      });
    }
    var list = [];
    if (typeof raw === 'string') {
      raw.replace(/\r\n?/g, '\n').split('\n').forEach(function (ln) {
        var trimmed = ln.trim();
        if (!trimmed) return;
        var sep = trimmed.indexOf('|');
        if (sep < 0) sep = trimmed.indexOf(':');
        if (sep < 0) sep = trimmed.indexOf(' - ');
        if (sep < 0) return;
        var w = clipKey(trimmed.slice(0, sep)).slice(0, 60);
        var d = clipKey(trimmed.slice(sep + (trimmed.slice(sep, sep + 3) === ' - ' ? 3 : 1))).slice(0, 200);
        if (w && d) list.push({ w: w, d: d });
      });
    } else if (Array.isArray(raw)) {
      raw.forEach(function (row) {
        if (!row || typeof row !== 'object') return;
        var w = clipKey(row.w || row.word).slice(0, 60);
        var d = clipKey(row.d || row.meaning || row.def).slice(0, 200);
        var bg = clipKey(row.bg || row.gloss).slice(0, 160);
        if (w && d) list.push(bg ? { w: w, d: d, bg: bg } : { w: w, d: d });
      });
    }
    var seen = Object.create(null), out = [];
    list.forEach(function (entry) {
      var lk = entry.w.toLowerCase();
      if (seen[lk] || out.length >= 8) return;
      seen[lk] = true;
      var item = { w: entry.w, d: entry.d };
      var bg = entry.bg || glossByLower[lk] || '';
      if (bg) item.bg = bg;
      out.push(item);
    });
    return out;
  }

  function lessonFromReadAlong(input) {
    var o = input || {};
    var loader = o.loader;
    if (!loader || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS[ACTIVITY]) throw new Error('lessonFromReadAlong needs loader (AlloWordSoundsTakeHome, with the read-along activity)');
    var adapter = loader.CHECK_ADAPTERS[ACTIVITY];
    var sentences = Array.isArray(o.sentences) ? o.sentences.map(function (row, idx) {
      var out = { text: clipKey(row && row.text).slice(0, MAX_SENTENCE_CHARS).trim() };
      if (row && row.para === true) out.para = true;
      if (row && row.pageBreak === true) { out.pageBreak = true; if (idx > 0) out.para = true; }
      if (row && (row.heading === 1 || row.heading === 2 || row.heading === 3)) out.heading = row.heading;
      return out;
    }).filter(function (row) { return row.text; }).slice(0, MAX_SENTENCES)
      : splitPassage(o.text);
    if (!sentences.length) throw new Error('There is no passage yet.');
    var lang = cleanLang(o.lang || 'en');
    var isEn = /^en(?:-|$)/i.test(lang);
    var isEs = /^es(?:-|$)/i.test(lang);
    var glossLangOpt = normalizeGlossLang(o.glossLang || (o.frGloss === true ? 'fr' : (o.ptGloss === true ? 'pt' : (o.esGloss === true ? 'es' : ''))));
    var romanceLang = glossLangOpt || normalizeGlossLang(lang);
    var pageMode = cleanPageMode(o.pageMode);
    var posExtended = isEn && o.posExtended === true;
    var posScheme = cleanPosScheme(o.posScheme);
    var posStyle = cleanPosStyle(o.posStyle);
    var posPalette = cleanPosPalette(o.posPalette);
    var defaultTools = cleanDefaultTools(o.defaultTools);
    var helpPlan = cleanReadAlongHelpPlan(o.helpPlan);
    var phase = clipKey(o.phase).slice(0, 60);
    var questionsRaw = o.questions;
    var questionClipsIn = o.questionClips && typeof o.questionClips === 'object' ? o.questionClips : {};
    var posLookup = isEn && typeof o.posLookup === 'function' ? o.posLookup : null;
    var posFn = !isEn ? null : (typeof o.partsOfSpeech === 'function' ? o.partsOfSpeech : (o.partsOfSpeech === true ? function (s) { return posText(s, posLookup, { extended: posExtended }); } : null));
    var romanceGlossFn = romanceLang === 'fr' ? frGlossFor : (romanceLang === 'pt' ? ptGlossFor : (romanceLang === 'es' ? esGlossFor : null));
    var wantRomanceGloss = !!(romanceGlossFn && o.dictionary !== false && (o.dictionary === true || o.esGloss === true || o.frGloss === true || o.ptGloss === true || !!glossLangOpt));
    var dictFn = isEn && typeof o.dictionary === 'function' ? o.dictionary
      : (romanceLang && typeof o.dictionary === 'function' ? o.dictionary
        : (wantRomanceGloss ? romanceGlossFn : null));
    var glossOpts = romanceLang ? { spanish: isEs, unicode: true } : null;
    var picFn = isEn && typeof o.pictures === 'function' ? o.pictures : null;
    var studentMic = o.studentMic === true;
    var deviceVoice = o.deviceVoice === true;
    var wordKaraoke = o.wordKaraoke === true;
    var simpleBar = o.simpleBar === true;
    var echoRead = o.echoRead === true;
    var phraseCues = isEn && o.phraseCues === true;
    var isCheckMode = !!(helpPlan && helpPlan.mode === 'check');
    var fluencyPath = !isCheckMode && o.fluencyPath === true;
    var gistPrompt = !isCheckMode ? (o.gistFrame === true ? 'This part is mostly about...' : (typeof o.gistFrame === 'string' ? clipKey(o.gistFrame).slice(0, 180) : (typeof o.gistPrompt === 'string' ? clipKey(o.gistPrompt).slice(0, 180) : ''))) : '';
    var previewWords = !isCheckMode ? cleanPreviewWords(o.previewWords, o.bilingualGlossary) : [];
    var clips = o.clips && typeof o.clips === 'object' ? o.clips : {};
    var timingsIn = o.timings && typeof o.timings === 'object' ? o.timings : {};
    var sourcesIn = o.clipSources && typeof o.clipSources === 'object' ? o.clipSources : {};
    var audio = {}, images = {}, picIdOf = Object.create(null), picNext = 0, wordPicCount = 0, picSets = Object.create(null), picCredits = [], idOf = Object.create(null), teacherClips = [], recorded = 0, teacherRecorded = 0, computerRecorded = 0, next = 0, lookup = isEn && typeof o.syllables === 'function' ? o.syllables : (isEs && o.syllables !== false ? syllabifySpanish : null), sylOpts = isEs ? { spanish: true } : null, split = 0, example = '', posCount = 0, cueCount = 0, dictSeen = Object.create(null), timedCount = 0;
    var supIdOf = Object.create(null), supNext = 0, supTeacherClips = [], supCount = 0, supRecorded = 0, supTeacherRecorded = 0, supComputerRecorded = 0;
    var glossaryAudioIn = o.glossaryAudio && typeof o.glossaryAudio === 'object' ? o.glossaryAudio : {};
    var customSupportsIn = Array.isArray(o.customSupports) ? o.customSupports : [];
    var addImage = function (wordKey, uri, setName, creditNote) {
      if (picIdOf[wordKey]) return picIdOf[wordKey];
      if (picNext >= 60) return '';
      var pid = 'p' + (++picNext);
      picIdOf[wordKey] = pid;
      images[pid] = uri;
      if (String(wordKey || '').indexOf('sup:') !== 0) wordPicCount++;
      if (setName) picSets[String(setName).toLowerCase()] = true;
      var cleanCredit = text(creditNote).replace(/https?:\/\//gi, '').replace(/\s+/g, ' ').trim().slice(0, 220);
      if (cleanCredit && picCredits.indexOf(cleanCredit) < 0 && picCredits.length < 20) picCredits.push(cleanCredit);
      return pid;
    };
    var supportClipFor = function (key, rawUri, rawSrc) {
      var uri = typeof rawUri === 'string' ? rawUri : '';
      if (!uri) return { id: '', source: '' };
      if (uri.length > MAX_CLIP_CHARS || !CLIP.test(uri)) throw new Error('A recording must be an audio file.');
      var src = rawSrc === 'teacher' ? 'teacher' : 'computer';
      var cacheKey = key || ('u:' + fnv(uri) + ':' + uri.length);
      if (!supIdOf[cacheKey]) { supIdOf[cacheKey] = 'g' + (++supNext); audio[supIdOf[cacheKey]] = uri; }
      if (src === 'teacher' && supTeacherClips.indexOf(supIdOf[cacheKey]) < 0) supTeacherClips.push(supIdOf[cacheKey]);
      return { id: supIdOf[cacheKey], source: src };
    };
    var clipFor = function (sentence) {
      var key = clipKey(sentence), raw = Object.prototype.hasOwnProperty.call(clips, key) ? clips[key] : null;
      var uri = typeof raw === 'string' ? raw : (raw && typeof raw === 'object' && typeof raw.uri === 'string' ? raw.uri : '');
      if (!uri) return { id: '', source: '' };
      if (uri.length > MAX_CLIP_CHARS || !CLIP.test(uri)) throw new Error('A recording must be an audio file.');
      var src = (raw && typeof raw === 'object' && raw.source === 'teacher') || (Object.prototype.hasOwnProperty.call(sourcesIn, key) && sourcesIn[key] === 'teacher') ? 'teacher' : 'computer';
      if (!idOf[key]) { idOf[key] = 's' + (++next); audio[idOf[key]] = uri; }
      if (src === 'teacher' && teacherClips.indexOf(idOf[key]) < 0) teacherClips.push(idOf[key]);
      return { id: idOf[key], source: src };
    };
    var title = text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Read along';
    var pages = pagesOf(sentences, { pageMode: pageMode });
    var questions = cleanQuestions(questionsRaw, { maxPage: pages.length, maxSentences: sentences.length });
    var questionsByPage = pages.map(function () { return []; });
    questions.forEach(function (q) {
      var qCopy = Object.assign({}, mixChoices(q));
      var qAudioRaw = Object.prototype.hasOwnProperty.call(questionClipsIn, q.id) ? questionClipsIn[q.id]
        : (Object.prototype.hasOwnProperty.call(questionClipsIn, q.prompt) ? questionClipsIn[q.prompt] : null);
      if (qAudioRaw) {
        var qUri = typeof qAudioRaw === 'string' ? qAudioRaw : (qAudioRaw && typeof qAudioRaw.uri === 'string' ? qAudioRaw.uri : '');
        var qSrc = qAudioRaw && typeof qAudioRaw === 'object' ? qAudioRaw.source : 'computer';
        if (qUri) {
          var gotQ = supportClipFor('q:' + q.prompt, qUri, qSrc);
          if (gotQ.id) {
            qCopy.audio = gotQ.id;
            supRecorded++;
            if (gotQ.source === 'teacher') supTeacherRecorded++; else supComputerRecorded++;
          }
        }
      }
      var targetPageIdx = (qCopy.page >= 1 && qCopy.page <= pages.length) ? (qCopy.page - 1) : (pages.length - 1);
      questionsByPage[targetPageIdx].push(qCopy);
    });
    var pageOffsets = [];
    var cursorLine = 0;
    pages.forEach(function (pg) { pageOffsets.push(cursorLine); cursorLine += pg.length; });
    var normalizedSupportsByPage = pages.map(function () { return []; });
    customSupportsIn.slice(0, 120).forEach(function (sr, idx) {
      if (!sr || typeof sr !== 'object') return;
      var sText = clipKey(sr.text).slice(0, 360);
      var globalLine = Math.floor(Number(sr.line));
      if (!sText || !isFinite(globalLine) || globalLine < 0 || globalLine >= sentences.length) return;
      // Locate which page owns globalLine
      var pIdx = 0;
      for (var pi = 0; pi < pages.length; pi++) {
        if (globalLine >= pageOffsets[pi] && globalLine < pageOffsets[pi] + pages[pi].length) { pIdx = pi; break; }
      }
      var localLine = globalLine - pageOffsets[pIdx];
      var sQuote = clipKey(sr.quote).slice(0, 80);
      var sOcc = Math.floor(Number(sr.occ));
      var supObj = {
        id: (typeof sr.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(sr.id)) ? sr.id : ('sup' + (idx + 1)),
        line: localLine,
        text: sText,
      };
      if (sQuote) {
        supObj.quote = sQuote;
        if (isFinite(sOcc) && sOcc > 0 && sOcc <= 20) supObj.occ = sOcc;
      }
      var imgUri = typeof sr.imgUri === 'string' ? sr.imgUri : (typeof sr.img === 'string' && sr.img.indexOf('data:image/') === 0 ? sr.img : '');
      if (imgUri && validImageUri(imgUri)) {
        var pid = addImage('sup:' + supObj.id + ':' + fnv(imgUri), imgUri, sr.imgSet || 'teacher', sr.imgCredit || '');
        if (pid) {
          supObj.img = pid;
          var sAlt = clipKey(sr.alt || sQuote || 'Teacher support picture').slice(0, 60);
          if (sAlt) supObj.alt = sAlt;
        }
      }
      var aUri = typeof sr.audioUri === 'string' ? sr.audioUri : '';
      if (aUri) {
        var gotSup = supportClipFor(supportSpeechText(supObj), aUri, sr.audioSource);
        if (gotSup.id) {
          supObj.audio = gotSup.id;
          supRecorded++;
          if (gotSup.source === 'teacher') supTeacherRecorded++; else supComputerRecorded++;
        }
      }
      normalizedSupportsByPage[pIdx].push(supObj);
      supCount++;
    });
    var items = pages.map(function (page, i) {
      var raw = { lines: page.map(function (row) {
        var got = clipFor(row.text);
        if (got.id) {
          recorded++;
          if (got.source === 'teacher') teacherRecorded++; else computerRecorded++;
        }
        var line = { text: row.text, audio: got.id }, syl = lookup ? syllableText(row.text, lookup, sylOpts) : '';
        if (syl) { line.syl = syl; split++; if (!example) example = (/[A-Za-z\u00C0-\u024F]+(?:\u00b7[A-Za-z\u00C0-\u024F]+)+/.exec(syl) || [''])[0]; }
        if (phraseCues) {
          var cues = phraseCueText(row.text);
          if (cues) { line.cues = cues; cueCount++; }
        }
        if (posFn) {
          var tagged = '';
          try { tagged = String(posFn(row.text) || ''); } catch (_) { tagged = ''; }
          if (tagged) { line.pos = tagged; posCount++; }
        }
        var tKey = clipKey(row.text);
        if (got.id && Object.prototype.hasOwnProperty.call(timingsIn, tKey) && Array.isArray(timingsIn[tKey]) && timingsIn[tKey].length) {
          line.timings = timingsIn[tKey];
          timedCount++;
        } else if (wordKaraoke) {
          var propT = computeProportionalWordTimings(row.text);
          if (propT && propT.length) {
            line.timings = propT;
            timedCount++;
          }
        }
        if (row.para) line.para = true;
        if (row.heading === 1 || row.heading === 2 || row.heading === 3) line.heading = row.heading;
        return line;
      }), page: i + 1, pages: pages.length, lang: lang };
      if (pageMode !== 'auto') raw.pageMode = pageMode;
      if (simpleBar) raw.simpleBar = true;
      if (echoRead) raw.echoRead = true;
      if (i === 0 && previewWords.length) raw.previewWords = previewWords;
      if (i === pages.length - 1 && fluencyPath) raw.fluencyPath = true;
      if (i === pages.length - 1 && gistPrompt) raw.gistPrompt = gistPrompt;
      if (posFn) {
        if (posScheme !== 'default') raw.posScheme = posScheme;
        if (posStyle !== 'underline') raw.posStyle = posStyle;
        if (posScheme === 'custom' && posPalette) raw.posPalette = posPalette;
      }
      if (pageOffsets[i] > 0) raw.lineOffset = pageOffsets[i];
      if (questionsByPage[i] && questionsByPage[i].length) raw.questions = questionsByPage[i];
      var pageGloss = (dictFn || picFn) ? glossaryFor(page, dictFn, picFn, addImage, dictSeen, glossOpts || sylOpts) : null;
      var pageSups = normalizedSupportsByPage[i];
      if (pageSups && pageSups.length) {
        raw.supports = pageSups;
        // Also mirror clean 1-3 word quoted supports into pageGloss so tapping the word in Word meanings shows + reads them.
        pageSups.forEach(function (sup) {
          if (!sup.quote) return;
          var qKey = sup.quote.toLowerCase().replace(/\s+/g, ' ').trim();
          if (!SUP_GLOSS_KEY_RE.test(qKey) || qKey.length > 40) return;
          if (!pageGloss) pageGloss = {};
          var gEntry = { w: sup.quote.slice(0, 40), d: sup.text.slice(0, 240), c: true };
          if (sup.img) { gEntry.img = sup.img; if (sup.alt) gEntry.alt = sup.alt; }
          if (sup.audio) gEntry.a = sup.audio;
          pageGloss[qKey] = gEntry;
        });
      }
      if (pageGloss) {
        Object.keys(pageGloss).forEach(function (gk) {
          if (pageGloss[gk].a || !Object.prototype.hasOwnProperty.call(glossaryAudioIn, gk)) return;
          var rawGa = glossaryAudioIn[gk];
          var gaUri = typeof rawGa === 'string' ? rawGa : (rawGa && typeof rawGa === 'object' ? rawGa.uri : '');
          var gaSrc = rawGa && typeof rawGa === 'object' ? rawGa.source : 'computer';
          if (gaUri) {
            var gotGa = supportClipFor('gloss:' + gk + ':' + pageGloss[gk].d, gaUri, gaSrc);
            if (gotGa.id) {
              pageGloss[gk].a = gotGa.id;
              supRecorded++;
              if (gotGa.source === 'teacher') supTeacherRecorded++; else supComputerRecorded++;
            }
          }
        });
        raw.glossary = pageGloss;
      }
      var made = adapter.prepare(raw);
      if (!made || !made.item) {
        throw new Error('Page ' + (i + 1) + ' cannot be used: ' + (made && made.missing ? made.missing.join(', ') : 'no reason given'));
      }
      var n = (i < 9 ? '0' : '') + (i + 1);
      var finalItem = Object.assign({ id: ACTIVITY + '-' + n }, made.item);
      if (raw.posScheme && !finalItem.posScheme) finalItem.posScheme = raw.posScheme;
      if (raw.posStyle && !finalItem.posStyle) finalItem.posStyle = raw.posStyle;
      if (raw.posPalette && !finalItem.posPalette) finalItem.posPalette = raw.posPalette;
      if (raw.questions && !finalItem.questions) finalItem.questions = raw.questions;
      if (raw.lineOffset > 0 && !finalItem.lineOffset) finalItem.lineOffset = raw.lineOffset;
      if (raw.echoRead && !finalItem.echoRead) finalItem.echoRead = true;
      if (raw.fluencyPath && !finalItem.fluencyPath) finalItem.fluencyPath = true;
      if (raw.gistPrompt && !finalItem.gistPrompt) finalItem.gistPrompt = raw.gistPrompt;
      if (raw.previewWords && !finalItem.previewWords) finalItem.previewWords = raw.previewWords;
      if (raw.glossary && typeof raw.glossary === 'object') {
        if (!finalItem.glossary || typeof finalItem.glossary !== 'object') finalItem.glossary = {};
        Object.keys(raw.glossary).forEach(function (gk) {
          if (gk === '__proto__' || gk === 'constructor' || gk === 'prototype') return;
          if (!Object.prototype.hasOwnProperty.call(finalItem.glossary, gk) && SUP_GLOSS_KEY_RE.test(gk)) {
            finalItem.glossary[gk] = raw.glossary[gk];
          }
        });
        if (!Object.keys(finalItem.glossary).length) delete finalItem.glossary;
      }
      if (posExtended && Array.isArray(finalItem.lines) && Array.isArray(raw.lines)) {
        for (var li = 0; li < finalItem.lines.length; li++) {
          var rawPos = raw.lines[li] && raw.lines[li].pos;
          if (rawPos && !finalItem.lines[li].pos && rawPos.length <= 400 && POS_EXT_RE.test(rawPos)) {
            finalItem.lines[li].pos = rawPos;
          }
        }
      }
      return finalItem;
    });
    var lesson = { schema: LESSON_SCHEMA, player: PLAYER, lessonId: 'read-along-' + fnv(sentences.map(function (row) { return row.text; }).join('\n')), revision: '', language: lang, title: title, showLetters: false,
      mode: 'practice', activityTitles: {}, blocks: [{ activity: ACTIVITY, items: items }], feedback: { correct: [], retry: null }, audio: audio, images: images, submit: null };
    if (studentMic) lesson.studentMic = true;
    if (deviceVoice) lesson.deviceVoice = true;
    if (wordKaraoke) lesson.wordKaraoke = true;
    if (defaultTools) lesson.defaultTools = defaultTools;
    if (helpPlan) lesson.helpPlan = helpPlan;
    if (phase) lesson.phase = phase;
    lesson.activityTitles[ACTIVITY] = adapter.title;
    var revExtras = [];
    if (fluencyPath) revExtras.push('fl:1');
    if (phraseCues && cueCount) revExtras.push('cues:1');
    if (wordKaraoke) revExtras.push('wk:1');
    if (gistPrompt) revExtras.push('gist:' + gistPrompt);
    if (previewWords.length) revExtras.push(previewWords);
    var revArr = [lesson.title, lesson.blocks, Object.keys(audio).map(function (id) { return audio[id].length; }), Object.keys(images).map(function (id) { return images[id].length; }), studentMic ? 1 : 0, deviceVoice ? 1 : 0, simpleBar ? 1 : 0, lang, defaultTools || null, posScheme, posStyle, posPalette || null, posExtended ? 1 : 0, questions.length ? questions : null, helpPlan || null, phase || ''];
    if (revExtras.length) revArr.push(revExtras);
    lesson.revision = 'r' + fnv(JSON.stringify(revArr));
    var dictCount = Object.keys(dictSeen).length;
    var picCount = Object.keys(images).length;
    return { lesson: lesson, sentences: sentences.length, pages: pages.length, pageMode: pageMode, lang: lang, recorded: recorded, missing: sentences.length - recorded,
      teacherRecorded: teacherRecorded, computerRecorded: computerRecorded, teacherClips: teacherClips, voice: text(o.voice).slice(0, 60),
      syllables: split ? { sentences: split, example: example, source: (text(o.syllableSource) || (isEs ? 'Spanish orthographic syllable rules (on-device)' : '')).replace(/\s+/g, ' ').trim().slice(0, 300) } : null,
      partsOfSpeech: posCount ? { sentences: posCount, dictionaryBacked: !!posLookup, extended: posExtended, scheme: posScheme, style: posStyle, palette: posScheme === 'custom' ? posPalette : null } : null,
      posScheme: posFn ? posScheme : 'default',
      posStyle: posFn ? posStyle : 'underline',
      posPalette: (posFn && posScheme === 'custom') ? posPalette : null,
      posExtended: posExtended,
      defaultTools: defaultTools,
      questions: questions,
      glossLang: dictCount ? glossLangOpt : '',
      dictionary: dictCount ? { words: dictCount, source: (text(o.dictionarySource) || (romanceLang ? 'Built-in ' + ({ es: 'Spanish', fr: 'French', pt: 'Portuguese' })[romanceLang] + '-English K-12 glossary (on-device)' : '')).replace(/\s+/g, ' ').trim().slice(0, 300) } : null,
      pictures: picCount ? { count: picCount, wordCount: wordPicCount, sets: Object.keys(picSets), credits: picCredits } : null,
      customSupports: supCount,
      supportRecordings: supRecorded,
      supportTeacherRecorded: supTeacherRecorded,
      supportComputerRecorded: supComputerRecorded,
      supportTeacherClips: supTeacherClips,
      timingsCount: timedCount,
      studentMic: studentMic,
      deviceVoice: deviceVoice,
      wordKaraoke: wordKaraoke,
      simpleBar: simpleBar,
      echoRead: echoRead,
      phraseCues: cueCount ? { sentences: cueCount } : null,
      fluencyPath: fluencyPath,
      gistPrompt: gistPrompt,
      previewWords: previewWords };
  }

  // Nothing in a read-along is graded: the file's answer matcher is never a match.
  var NO_ANSWERS = { soundAnswerMatches: function () { return false; } };

  // The file. buildReadAlongPacket({ made (from lessonFromReadAlong), loader, learner }) -> { html, manifest, sha256, lesson }
  function buildReadAlongPacket(input) {
    var o = input || {};
    var loader = o.loader;
    if (!loader || typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS || typeof loader.sha256 !== 'function') throw new Error('buildReadAlongPacket needs loader (AlloWordSoundsTakeHome)');
    var made = o.made, given = made && made.lesson;
    if (!given || given.mode !== 'practice' || !Array.isArray(given.blocks) || given.blocks.length !== 1 || given.blocks[0].activity !== ACTIVITY) throw new Error('buildReadAlongPacket needs what lessonFromReadAlong made');
    var lesson = JSON.parse(JSON.stringify(given), function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
    var lang = cleanLang(made.lang || lesson.language || 'en');
    var voice = made.voice || 'af_heart';
    var voiceTags = voice.split(/, */);
    var usesPiper = function (tag) { return /^piper_[a-z]{2,3}$/.test(tag); };
    var engineName = voiceTags.every(usesPiper) ? 'Piper' : voiceTags.some(usesPiper) ? 'Kokoro-82M and Piper' : 'Kokoro-82M';
    var recTotal = Number(made.recorded) || 0;
    var teacherRec = Number(made.teacherRecorded) || 0;
    var computerRec = made.computerRecorded != null ? Number(made.computerRecorded) : Math.max(0, recTotal - teacherRec);
    var studentMic = made.studentMic === true || lesson.studentMic === true;
    var deviceVoice = made.deviceVoice === true || lesson.deviceVoice === true;
    var wordKaraoke = made.wordKaraoke === true || lesson.wordKaraoke === true || o.wordKaraoke === true;
    if (wordKaraoke) {
      lesson.wordKaraoke = true;
      var bkItems = (lesson.blocks && lesson.blocks[0] && Array.isArray(lesson.blocks[0].items)) ? lesson.blocks[0].items : [];
      bkItems.forEach(function (it) {
        if (!it || !Array.isArray(it.lines)) return;
        it.lines.forEach(function (ln) {
          if (ln && ln.text && (!Array.isArray(ln.timings) || !ln.timings.length)) {
            var pt = computeProportionalWordTimings(ln.text);
            if (pt && pt.length) ln.timings = pt;
          }
        });
      });
    }
    var intro = recTotal > 0 ? loader.CHECK_ADAPTERS[ACTIVITY].labels.read_along_intro : (deviceVoice ? 'Read the passage on screen, tap a word to hear it with this device voice, or use Reading tools.' : 'Read the passage on screen. Use Reading tools to change text size, colors, spacing or syllables.');
    // 2026-11-23: a file made for the device's own voice, opened on a device that has none for the passage (the player
    // shows this in place of the intro; it said "tap a word to hear it with this device voice" there too).
    var introNoVoice = (recTotal === 0 && deviceVoice) ? 'Read the passage on screen. This device has no voice that can read this passage aloud. Use Reading tools to change text size, colors, spacing or syllables.' : '';
    // 2026-11-23: "Save my recording" saves a file, so About no longer says the recording is "never saved".
    var micPrefix = studentMic
      ? 'It uses the microphone only when you press Record my voice. Your recording stays in the memory of this browser and is never sent. It is saved only if you press Save my recording, and then only as a file on this device. It never uses the camera, has no cookies and runs no AI.'
      : 'It never uses the microphone or the camera. It has no cookies and runs no AI.';
    var aboutNever, speechNote, speechMade, humanReviewed = false, credits = [];
    if (recTotal === 0) {
      aboutNever = micPrefix + (deviceVoice ? ' This file has no recordings and uses only the local voice of this device (never a cloud voice) when asked.' : ' This file has no recordings and makes no speech.');
      speechNote = deviceVoice ? 'Uses only the local speech voice already on this device (never an internet voice) when the learner taps a word or presses Read with device voice.' : 'This file has no recordings. It does not use the voice of the device and makes no speech.';
      speechMade = deviceVoice ? 'local voice on the learner device only' : 'none (text and reading tools only)';
    } else if (teacherRec > 0 && computerRec === 0) {
      aboutNever = micPrefix + (deviceVoice ? ' The reading voice is a set of recordings made by the teacher, with an optional local-only device voice for tapping single words.' : ' The reading voice is a set of recordings made by the teacher; this file makes no speech itself.');
      speechNote = deviceVoice ? 'The file plays recordings made by the teacher and uses only a local voice on this device (never an internet voice) when the learner taps a single word.' : 'The file plays recordings made by the teacher. It does not use the voice of the device and makes no speech.';
      speechMade = 'recorded by the teacher on their device';
      humanReviewed = true;
      credits.push('Recordings of the sentences: recorded by the teacher on their device.');
    } else if (teacherRec > 0 && computerRec > 0) {
      aboutNever = micPrefix + (deviceVoice ? ' The reading voice is a set of recordings made ahead of time, with an optional local-only device voice for tapping single words.' : ' The reading voice is a set of recordings made ahead of time (by the teacher and with a computer voice); this file makes no speech itself.');
      speechNote = deviceVoice ? 'The file plays recordings and uses only a local voice on this device (never an internet voice) when the learner taps a single word.' : 'The file plays recordings. It does not use the voice of the device and makes no speech.';
      speechMade = 'recorded by the teacher (' + teacherRec + ') and ahead of time with ' + engineName + ' text-to-speech (voice ' + voice + ') (' + computerRec + ')';
      credits.push('Recordings of the sentences: ' + teacherRec + ' recorded by the teacher on their device, and ' + computerRec + ' made ahead of time with ' + engineName + ' text-to-speech (voice ' + voice + '), a machine voice.');
    } else {
      aboutNever = micPrefix + (deviceVoice ? ' The reading voice is a set of recordings made ahead of time with a computer voice, with an optional local-only device voice for tapping single words.' : ' The reading voice is a set of recordings made ahead of time with a computer voice; this file makes no speech itself.');
      speechNote = deviceVoice ? 'The file plays recordings and uses only a local voice on this device (never an internet voice) when the learner taps a single word.' : 'The file plays recordings. It does not use the voice of the device and makes no speech.';
      speechMade = 'ahead of time, on the device of the person who made this file, with ' + engineName + ' text-to-speech (voice ' + voice + '), a machine voice';
      credits.push('Recordings of the sentences: made ahead of time, on the device of the person who made this file, with ' + engineName + ' text-to-speech (voice ' + voice + '), a machine voice. No person has listened to each one.');
    }
    // 2026-11-23 (owner's wording rule): the claim is "Runs without AI", never a bare "No AI". The word meanings come from
    // the Packets word list, where some meanings were checked and corrected with AI help (packets-vocab.html says so).
    if (made.syllables) credits.push('Syllable breaks: worked out when this file was made, from a word list' + (made.syllables.source ? ' (' + made.syllables.source + ')' : '') + '. Runs without AI.');
    if (made.partsOfSpeech) credits.push('Parts of speech: tagged with ' + (made.partsOfSpeech.dictionaryBacked ? 'offline open-dictionary word classes and ' : 'a built-in word list and ') + 'grammar rules when this file was made. Runs without AI.');
    if (made.dictionary) credits.push('Word meanings: looked up when this file was made from open dictionaries' + (made.dictionary.source ? ' (' + made.dictionary.source + ')' : ' (Simple English Wiktionary, English Wiktionary, Open English WordNet; CC BY-SA 4.0)') + '. No AI runs in this file.'
      + (!made.dictionary.source || /Wiktionary|WordNet/i.test(made.dictionary.source) ? ' Some meanings were checked and corrected ahead of time with AI help, not by a person.' : ''));
    if (made.pictures && made.pictures.count) {
      var sets = Array.isArray(made.pictures.sets) ? made.pictures.sets : [];
      var partsPic = [];
      if (!sets.length || sets.indexOf('mulberry') >= 0) partsPic.push('Mulberry Symbols 3.6.1 (Steve Lee, CC BY-SA 4.0)');
      if (!sets.length || sets.indexOf('openmoji') >= 0) partsPic.push('OpenMoji 17.0.0 (OpenMoji project, CC BY-SA 4.0)');
      if (sets.indexOf('diagram') >= 0) partsPic.push('AlloFlow Curriculum Diagrams (AGPL-3.0)');
      if (sets.indexOf('teacher') >= 0) partsPic.push('teacher saved pictures');
      credits.push('Word pictures: ' + partsPic.join(', ') + ', bundled when this file was made. Runs without AI: the pictures are looked up by word, and none is generated.');
      if (Array.isArray(made.pictures.credits)) {
        made.pictures.credits.forEach(function (c) { if (c) credits.push('Picture credit: ' + c); });
      }
    }
    if (made.customSupports > 0) {
      credits.push('Teacher notes & supports: ' + made.customSupports + ' custom support' + (made.customSupports === 1 ? '' : 's') + ' written by the teacher.');
    }
    if (made.supportRecordings > 0) {
      var stRec = Number(made.supportTeacherRecorded) || 0;
      var scRec = Number(made.supportComputerRecorded) || 0;
      if (stRec > 0 && scRec === 0) credits.push('Support recordings: recorded by the teacher on their device.');
      else if (stRec > 0 && scRec > 0) credits.push('Support recordings: ' + stRec + ' recorded by the teacher and ' + scRec + ' made ahead of time with ' + engineName + ' text-to-speech (voice ' + voice + ').');
      else credits.push('Support recordings: made ahead of time with ' + engineName + ' text-to-speech (voice ' + voice + '), a machine voice.');
    }
    var htmlLabels = { intro: intro, about_never: aboutNever };
    if (introNoVoice) htmlLabels.intro_no_voice = introNoVoice;
    if (lang !== 'en') htmlLabels.lang = lang;
    if (isRtlLang(lang)) htmlLabels.dir = 'rtl';
    var PRINT_CSS = '@media print{button,[data-tools-open],.tools-bar,.ra-controls,.ra-audio-bar,.actions{display:none!important}body{background:#fff!important;color:#000!important}}';
    var KARAOKE_CSS = wordKaraoke ? '.ra-word-active{background:var(--accent);color:var(--accent-ink);border-radius:4px;padding:0 3px;font-weight:700;outline:2px solid transparent}@media (forced-colors:active){.ra-word-active{background:Highlight;color:HighlightText;outline:2px solid Highlight;forced-color-adjust:none}}@media (prefers-reduced-motion:reduce){.ra-word-active{transition:none}}' : '';
    var buildOpts = { core: NO_ANSWERS, labels: htmlLabels, attributions: credits, extraCss: KARAOKE_CSS ? (PRINT_CSS + '\n' + KARAOKE_CSS) : PRINT_CSS };
    if (o.stationMode === true) buildOpts.stationMode = true;
    if (Array.isArray(o.homeLanguages) && o.homeLanguages.length) buildOpts.homeLanguages = o.homeLanguages.slice();
    var isCheckReadAlong = lesson.mode === 'probe' || lesson.mode === 'check' || !!(lesson.helpPlan && lesson.helpPlan.mode === 'check');
    if (!isCheckReadAlong && o.bilingualGlossary && typeof o.bilingualGlossary === 'object') buildOpts.bilingualGlossary = o.bilingualGlossary;
    var sb = o.stationBilingual || (typeof globalThis !== 'undefined' && globalThis.AlloPacketStationBilingual) || null;
    if (sb && (buildOpts.stationMode || buildOpts.homeLanguages || buildOpts.bilingualGlossary)) buildOpts.stationBilingual = sb;
    var html = loader.buildHtml(lesson, buildOpts);
    var readAlongMeta = { builder: VERSION, sentences: made.sentences, pages: made.pages, recordings: recTotal, withoutRecording: made.missing, sentencesWithSyllables: made.syllables ? made.syllables.sentences : 0 };
    if (made.pageMode && made.pageMode !== 'auto') readAlongMeta.pageMode = made.pageMode;
    if (lang !== 'en') readAlongMeta.lang = lang;
    if (made.partsOfSpeech) readAlongMeta.sentencesWithPos = made.partsOfSpeech.sentences;
    if (made.dictionary) readAlongMeta.dictionaryWords = made.dictionary.words;
    if (made.dictionary && normalizeGlossLang(made.glossLang)) readAlongMeta.glossLang = normalizeGlossLang(made.glossLang);
    if (made.pictures && (made.pictures.wordCount != null ? made.pictures.wordCount > 0 : made.pictures.count > 0)) {
      readAlongMeta.pictureWords = made.pictures.wordCount != null ? made.pictures.wordCount : made.pictures.count;
    }
    if (made.customSupports > 0) readAlongMeta.customSupports = made.customSupports;
    if (made.supportRecordings > 0) readAlongMeta.supportRecordings = made.supportRecordings;
    if (made.supportTeacherRecorded > 0 && Array.isArray(made.supportTeacherClips) && made.supportTeacherClips.length) {
      readAlongMeta.supportTeacherClips = made.supportTeacherClips.slice();
    }
    if (studentMic) readAlongMeta.studentMic = true;
    if (deviceVoice) readAlongMeta.deviceVoice = true;
    if (wordKaraoke) readAlongMeta.wordKaraoke = true;
    if (made.simpleBar) readAlongMeta.simpleBar = true;
    if (made.posScheme && made.posScheme !== 'default') readAlongMeta.posScheme = made.posScheme;
    if (made.posStyle && made.posStyle !== 'underline') readAlongMeta.posStyle = made.posStyle;
    if (made.posExtended) readAlongMeta.posExtended = true;
    if (made.defaultTools) readAlongMeta.defaultTools = true;
    if (made.fluencyPath) readAlongMeta.fluencyPath = true;
    if (made.gistPrompt) readAlongMeta.gistFrame = true;
    if (Array.isArray(made.previewWords) && made.previewWords.length) readAlongMeta.previewWords = made.previewWords.length;
    if (Array.isArray(made.questions) && made.questions.length) readAlongMeta.questions = made.questions.length;
    if (teacherRec > 0 && computerRec > 0 && Array.isArray(made.teacherClips) && made.teacherClips.length) readAlongMeta.teacherClips = made.teacherClips.slice();
    html = withManifest(html, {
      readAlong: readAlongMeta,
      speech: { engine: deviceVoice ? 'speechSynthesis' : 'none', note: speechNote,
        recordings: { sentences: recTotal, made: speechMade, humanReviewed: humanReviewed } },
    });
    if (o.learner) html = withCodeName(html, o.learner);
    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    return { html: html, manifest: block ? JSON.parse(block[1], function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; }) : null, sha256: loader.sha256(html).hex, lesson: lesson };
  }

  // Reconstructs passage, title, voice, code name, layout mode, language, optional tools and existing sentence MP3/WAV clips from AlloPacketVerify.readParts().
  function readBack(parts) {
    if (!parts || !parts.ok || !parts.lesson || !Array.isArray(parts.lesson.blocks) || parts.lesson.blocks.length !== 1 || parts.lesson.blocks[0].activity !== ACTIVITY) {
      return { ok: false, why: 'This is not a read-along file.' };
    }
    var lesson = parts.lesson;
    var manifest = parts.manifest && typeof parts.manifest === 'object' ? parts.manifest : {};
    var raMeta = manifest.readAlong && typeof manifest.readAlong === 'object' ? manifest.readAlong : {};
    var items = Array.isArray(lesson.blocks[0].items) ? lesson.blocks[0].items : [];
    var audio = lesson.audio && typeof lesson.audio === 'object' ? lesson.audio : {};
    var images = lesson.images && typeof lesson.images === 'object' ? lesson.images : {};
    var speechMade = String((manifest.speech && manifest.speech.recordings && manifest.speech.recordings.made) || '');
    var voiceMatch = /\(voice ([a-z0-9_]+(?:, [a-z0-9_]+)*)\)/i.exec(speechMade);
    var voice = voiceMatch ? voiceMatch[1] : '';
    var teacherOnly = /^recorded by the teacher/i.test(speechMade) && !/(?:Kokoro|Piper)/i.test(speechMade);
    var teacherClipIds = Array.isArray(raMeta.teacherClips) ? raMeta.teacherClips : null;
    var supTeacherClipIds = Array.isArray(raMeta.supportTeacherClips) ? raMeta.supportTeacherClips : null;
    var savedMode = raMeta.pageMode === 'scroll' || raMeta.pageMode === 'custom' ? raMeta.pageMode : 'auto';
    var savedLang = cleanLang(raMeta.lang || lesson.language || 'en');
    var sentences = [];
    var clips = {};
    var clipSources = {};
    var timings = {};
    var customSupports = [];
    var glossaryAudio = {};
    var hasPos = false;
    var hasExtendedPos = false;
    var hasDefEntries = false;
    var hasWordPics = false;
    var savedPosScheme = cleanPosScheme(raMeta.posScheme);
    var savedPosStyle = cleanPosStyle(raMeta.posStyle);
    var savedPosPalette = null;
    var savedQuestions = [];
    var questionClips = {};
    items.forEach(function (item, itemIdx) {
      var pageBaseLine = sentences.length;
      if (item && item.posScheme && savedPosScheme === 'default') savedPosScheme = cleanPosScheme(item.posScheme);
      if (item && item.posStyle && savedPosStyle === 'underline') savedPosStyle = cleanPosStyle(item.posStyle);
      if (item && item.posPalette && !savedPosPalette) savedPosPalette = cleanPosPalette(item.posPalette);
      if (item && Array.isArray(item.questions) && item.questions.length) {
        var audioByPrompt = Object.create(null);
        item.questions.forEach(function (qRaw) {
          if (qRaw && typeof qRaw.audio === 'string' && qRaw.prompt) audioByPrompt[clipKey(qRaw.prompt).slice(0, 240)] = qRaw.audio;
        });
        var cleanedQ = cleanQuestions(item.questions);
        cleanedQ.forEach(function (qItem) {
          if (savedQuestions.length >= MAX_QUESTIONS) return;
          if (!qItem.page && itemIdx < items.length - 1) qItem.page = itemIdx + 1;
          var qCid = audioByPrompt[qItem.prompt] || '';
          if (qCid && Object.prototype.hasOwnProperty.call(audio, qCid)) {
            var qUri = audio[qCid];
            if (typeof qUri === 'string' && qUri.length <= MAX_CLIP_CHARS && CLIP.test(qUri)) {
              var qSrc = supTeacherClipIds ? (supTeacherClipIds.indexOf(qCid) >= 0 ? 'teacher' : 'computer') : (teacherOnly ? 'teacher' : 'computer');
              if (qItem.prompt && qItem.prompt !== '__proto__' && qItem.prompt !== 'constructor' && qItem.prompt !== 'prototype') {
                questionClips[qItem.prompt] = { uri: qUri, source: qSrc };
              }
            }
          }
          savedQuestions.push(qItem);
        });
      }
      if (item && item.glossary && typeof item.glossary === 'object') {
        Object.keys(item.glossary).forEach(function (gk) {
          var ge = item.glossary[gk];
          if (ge && typeof ge === 'object' && (!ge.img || ge.p || ge.e || !/^Picture of /i.test(String(ge.d || '')))) {
            if (!ge.c) hasDefEntries = true;
          }
          if (ge && typeof ge === 'object' && ge.img && !ge.c) hasWordPics = true;
          if (ge && typeof ge.a === 'string' && Object.prototype.hasOwnProperty.call(audio, ge.a)) {
            var gaUri = audio[ge.a];
            if (typeof gaUri === 'string' && gaUri.length <= MAX_CLIP_CHARS && CLIP.test(gaUri)) {
              var gaSrc = supTeacherClipIds ? (supTeacherClipIds.indexOf(ge.a) >= 0 ? 'teacher' : 'computer') : 'computer';
              if (gk && gk !== '__proto__' && gk !== 'constructor' && gk !== 'prototype') {
                glossaryAudio[gk] = { uri: gaUri, source: gaSrc };
              }
            }
          }
        });
      }
      var lines = item && Array.isArray(item.lines) ? item.lines : [];
      lines.forEach(function (line, lineIdx) {
        var lineText = clipKey(line && line.text);
        if (!lineText) return;
        var row = { text: lineText };
        if (line && line.para === true) row.para = true;
        if (line && (line.heading === 1 || line.heading === 2 || line.heading === 3)) row.heading = line.heading;
        if (line && typeof line.pos === 'string' && line.pos) {
          hasPos = true;
          if (/:[prc](?:,|$)/.test(line.pos)) hasExtendedPos = true;
        }
        if (savedMode === 'custom' && itemIdx > 0 && lineIdx === 0) row.pageBreak = true;
        sentences.push(row);
        var cid = line && typeof line.audio === 'string' ? line.audio : '';
        var uri = cid && Object.prototype.hasOwnProperty.call(audio, cid) ? audio[cid] : '';
        var safeKey = lineText !== '__proto__' && lineText !== 'constructor' && lineText !== 'prototype';
        if (typeof uri === 'string' && uri.length <= MAX_CLIP_CHARS && CLIP.test(uri) && safeKey) {
          clips[lineText] = uri;
          clipSources[lineText] = teacherClipIds ? (teacherClipIds.indexOf(cid) >= 0 ? 'teacher' : 'computer') : (teacherOnly ? 'teacher' : 'computer');
          if (line && Array.isArray(line.timings) && line.timings.length && line.timings.length <= 120) {
            var cleanT = [], prevT = 0, validT = true;
            for (var ti = 0; ti < line.timings.length; ti++) {
              var tv = Math.round(Number(line.timings[ti]));
              if (!(tv >= 1 && tv <= 1000) || tv < prevT) { validT = false; break; }
              cleanT.push(tv);
              prevT = tv;
            }
            if (validT) timings[lineText] = cleanT;
          }
        }
      });
      if (item && Array.isArray(item.supports)) {
        item.supports.forEach(function (sr) {
          if (!sr || typeof sr !== 'object') return;
          var sText = clipKey(sr.text).slice(0, 360);
          var localLine = Math.floor(Number(sr.line));
          if (!sText || !isFinite(localLine) || localLine < 0) return;
          var outSup = {
            id: typeof sr.id === 'string' && sr.id ? sr.id : ('sup' + (customSupports.length + 1)),
            line: pageBaseLine + localLine,
            text: sText,
          };
          if (typeof sr.quote === 'string' && sr.quote.trim()) outSup.quote = clipKey(sr.quote).slice(0, 80);
          if (Number(sr.occ) > 0) outSup.occ = Math.floor(Number(sr.occ));
          if (sr.img && Object.prototype.hasOwnProperty.call(images, sr.img) && validImageUri(images[sr.img])) {
            outSup.imgUri = images[sr.img];
            if (sr.alt) outSup.alt = clipKey(sr.alt).slice(0, 60);
          }
          if (sr.audio && Object.prototype.hasOwnProperty.call(audio, sr.audio)) {
            var sUri = audio[sr.audio];
            if (typeof sUri === 'string' && sUri.length <= MAX_CLIP_CHARS && CLIP.test(sUri)) {
              outSup.audioUri = sUri;
              outSup.audioSource = supTeacherClipIds ? (supTeacherClipIds.indexOf(sr.audio) >= 0 ? 'teacher' : 'computer') : 'computer';
            }
          }
          customSupports.push(outSup);
        });
      }
    });
    if (!sentences.length) return { ok: false, why: 'This read-along file has no sentences.' };
    if (savedMode === 'auto' && items.length === 1 && sentences.length > PAGE_SENTENCES) savedMode = 'scroll';
    var passage = '';
    for (var i = 0; i < sentences.length; i++) {
      if (i > 0) {
        if (sentences[i].pageBreak) passage += '\n\n---\n\n';
        else if (sentences[i].para || sentences[i].heading || sentences[i - 1].heading) passage += '\n\n';
        else if (/[.!?\u061F\u3002\uFF01\uFF1F]["'\u201d\u2019)\]]*$/.test(sentences[i - 1].text)) passage += ' ';
        else passage += '\n';
      }
      var prefix = sentences[i].heading ? (sentences[i].heading === 1 ? '# ' : sentences[i].heading === 2 ? '## ' : '### ') : '';
      passage += prefix + sentences[i].text;
    }
    var title = text(manifest.title || lesson.title).replace(/\s+/g, ' ').trim().slice(0, 120);
    if (title === 'Read along') title = '';
    return {
      ok: true,
      title: title,
      text: passage,
      sentences: sentences,
      pageMode: savedMode,
      lang: savedLang,
      partsOfSpeech: Boolean(raMeta.sentencesWithPos || hasPos),
      posScheme: savedPosScheme,
      posStyle: savedPosStyle,
      posPalette: savedPosPalette,
      posExtended: Boolean(raMeta.posExtended || hasExtendedPos),
      defaultTools: cleanDefaultTools(lesson.defaultTools),
      helpPlan: cleanReadAlongHelpPlan(lesson.helpPlan),
      phase: typeof lesson.phase === 'string' ? clipKey(lesson.phase).slice(0, 60) : '',
      questions: savedQuestions,
      dictionary: Boolean(raMeta.dictionaryWords || hasDefEntries),
      glossLang: normalizeGlossLang(raMeta.glossLang),
      pictures: Boolean(raMeta.pictureWords || hasWordPics),
      studentMic: Boolean(lesson.studentMic === true || raMeta.studentMic === true),
      deviceVoice: Boolean(lesson.deviceVoice === true || raMeta.deviceVoice === true),
      wordKaraoke: Boolean(lesson.wordKaraoke === true || raMeta.wordKaraoke === true),
      simpleBar: Boolean(raMeta.simpleBar === true || items.some(function (it) { return it && it.simpleBar === true; })),
      echoRead: Boolean(raMeta.echoRead === true || items.some(function (it) { return it && it.echoRead === true; })),
      phraseCues: Boolean(items.some(function (it) { return it && Array.isArray(it.lines) && it.lines.some(function (ln) { return !!(ln && ln.cues); }); })),
      fluencyPath: Boolean(raMeta.fluencyPath === true || items.some(function (it) { return it && it.fluencyPath === true; })),
      gistPrompt: (function () {
        for (var gi = items.length - 1; gi >= 0; gi--) {
          if (items[gi] && typeof items[gi].gistPrompt === 'string' && items[gi].gistPrompt.trim()) return items[gi].gistPrompt.trim();
        }
        return '';
      })(),
      previewWords: (function () {
        var firstItem = items[0];
        return firstItem && Array.isArray(firstItem.previewWords) ? cleanPreviewWords(firstItem.previewWords) : [];
      })(),
      stationMode: Boolean(lesson.stationMode === true || manifest.stationMode === true),
      homeLanguages: (function () {
        var b = lesson.bilingual;
        var list = b && typeof b === 'object' ? (Array.isArray(b.languages) ? b.languages : (Array.isArray(b.langs) ? b.langs : (Array.isArray(b.codes) ? b.codes : (b.packs && typeof b.packs === 'object' ? Object.keys(b.packs) : [])))) : (Array.isArray(lesson.homeLanguages) ? lesson.homeLanguages : []);
        return list.filter(function (c) { return typeof c === 'string' && /^[a-z]{2,8}$/i.test(c); }).map(function (c) { return c.toLowerCase(); });
      })(),
      bilingualGlossary: (function () {
        var raw = (lesson.bilingual && typeof lesson.bilingual === 'object' && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object')
          ? lesson.bilingual.glossary
          : (lesson.bilingualGlossary && typeof lesson.bilingualGlossary === 'object' ? lesson.bilingualGlossary : null);
        var out = {};
        if (!raw || Array.isArray(raw)) return out;
        Object.keys(raw).slice(0, 60).forEach(function (term) {
          var cleanTerm = clipKey(term).slice(0, 80);
          if (!cleanTerm || cleanTerm === '__proto__' || cleanTerm === 'constructor' || cleanTerm === 'prototype') return;
          var map = raw[term];
          if (!map || typeof map !== 'object' || Array.isArray(map)) return;
          var kept = {};
          Object.keys(map).slice(0, 12).forEach(function (code) {
            var lc = String(code || '').trim().toLowerCase();
            var val = typeof map[code] === 'string' ? clipKey(map[code]).slice(0, 160) : '';
            if (/^[a-z]{2,8}$/.test(lc) && lc !== '__proto__' && lc !== 'constructor' && lc !== 'prototype' && val) kept[lc] = val;
          });
          if (Object.keys(kept).length) out[cleanTerm] = kept;
        });
        return out;
      })(),
      voice: voice,
      learner: codeName(manifest.learner || ''),
      clips: clips,
      clipSources: clipSources,
      timings: timings,
      customSupports: customSupports,
      glossaryAudio: glossaryAudio,
      questionClips: questionClips,
      recordings: Object.keys(clips).length,
    };
  }

  // The manifest (the data block of the file) with more keys. Only the data block changes: the script and its hash do not.
  function editManifest(html, change) {
    var open = '<script type="application/json" id="packet-manifest">';
    var at = typeof html === 'string' ? html.indexOf(open) : -1;
    if (at < 0) return html;
    var from = at + open.length, to = html.indexOf('</script>', from), manifest;
    if (to < 0) return html;
    try { manifest = JSON.parse(html.slice(from, to), function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; }); } catch (_) { return html; }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return html;
    if (change(manifest) === false) return html;
    var json = JSON.stringify(manifest).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return html.slice(0, from) + json + html.slice(to);
  }
  function withManifest(html, extra) { return editManifest(html, function (manifest) { Object.keys(extra).forEach(function (key) { manifest[key] = extra[key]; }); }); }
  // A student's code name, by the rule of the other builders: letters of any language, digits, spaces, . _ and -, at most 40.
  function codeName(value) {
    var t = typeof value === 'string' ? value : '';
    try { return t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim(); } catch (_) { return t.replace(/[^A-Za-z0-9 ._-]+/g, '').trim().slice(0, 40); }
  }
  function withCodeName(html, name) {
    var clean = codeName(name);
    return editManifest(html, function (manifest) {
      if (clean) { manifest.learner = clean; return true; }
      if (!Object.prototype.hasOwnProperty.call(manifest, 'learner')) return false;
      delete manifest.learner;
      return true;
    });
  }

  var api = { VERSION: VERSION, ACTIVITY: ACTIVITY, MAX_CHARS: MAX_CHARS, MAX_SENTENCES: MAX_SENTENCES, MAX_SENTENCE_CHARS: MAX_SENTENCE_CHARS, PAGE_SENTENCES: PAGE_SENTENCES, PAGE_CHARS: PAGE_CHARS, MAX_CLIP_CHARS: MAX_CLIP_CHARS, MAX_QUESTIONS: MAX_QUESTIONS,
    QUESTION_SKILLS: QUESTION_SKILLS, QUESTION_STARTERS: QUESTION_STARTERS,
    SPANISH_GLOSSES: SPANISH_GLOSSES, FRENCH_GLOSSES: FRENCH_GLOSSES, PORTUGUESE_GLOSSES: PORTUGUESE_GLOSSES, GLOSS_BANKS: GLOSS_BANKS,
    esGlossFor: esGlossFor, frGlossFor: frGlossFor, ptGlossFor: ptGlossFor, glossForLang: glossForLang,
    cleanPageMode: cleanPageMode, cleanLang: cleanLang, isRtlLang: isRtlLang, cleanPosScheme: cleanPosScheme, cleanPosStyle: cleanPosStyle, cleanPosPalette: cleanPosPalette, cleanDefaultTools: cleanDefaultTools, cleanQuestions: cleanQuestions, cleanSkill: cleanSkill, cleanReadAlongHelpPlan: cleanReadAlongHelpPlan, cleanPreviewWords: cleanPreviewWords,
    splitPassage: splitPassage, sentenceCount: sentenceCount, syllabifySpanish: syllabifySpanish, syllabifyLine: syllabifyLine, syllableText: syllableText, phraseCueText: phraseCueText, posText: posText, computeWordTimings: computeWordTimings, computeProportionalWordTimings: computeProportionalWordTimings, wordIndexForChar: wordIndexForChar, wordIndexForProgress: wordIndexForProgress, attachWordKaraoke: attachWordKaraoke, glossaryFor: glossaryFor, pagesOf: pagesOf, clipKey: clipKey, supportSpeechText: supportSpeechText, lessonFromReadAlong: lessonFromReadAlong, buildReadAlongPacket: buildReadAlongPacket, readBack: readBack, codeName: codeName, withCodeName: withCodeName };
  root.AlloPacketReadAlong = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
