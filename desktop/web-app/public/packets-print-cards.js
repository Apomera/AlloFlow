// "Print word cards" on the maker page (packets-make.html, step 3): the words of the file as cut-out cards,
// and a one-page word list, printed with the browser's own Print. Nothing here loads or sends anything.
// The pictures are the ones the maker already has: a picture the teacher added to a word (read from
// packets_my_words.js through the maker's own reader) wins over a symbol; the symbols come from the
// maker's picture index, whose drawings the maker fetches with its own loader (handed in, so they are
// never fetched twice). Each printed page carries the credit of each picture set it shows.
//
// window.AlloPacketPrintCards = { wire(button, getState), open(state), close(), layout(words, perPage), ... }
//   getState() -> { words: [], title, pictures: true/false, symbols: the picture index or null,
//                   loadPictures() -> Promise<ready>, own(words) -> Promise<{ word: { picture } } or null> }
(function (root) {
  'use strict';

  var VERSION = 1;
  // Cards on a page: columns x rows. The page is laid out to fit inside 12 mm margins on US Letter and A4.
  var SIZES = { 4: { cols: 2, rows: 2, name: 'Big' }, 6: { cols: 2, rows: 3, name: 'Medium' }, 12: { cols: 3, rows: 4, name: 'Small' } };
  var DEFAULT_SIZE = 6;
  var LONGEST = 24;   // a word a teacher adds is at most 24 letters (packets_my_words.js LIMITS.wordMax)
  var SET_ORDER = ['mulberry', 'openmoji', 'diagram'];
  var TEXT = {
    title: 'Word cards',
    print: 'Print',
    back: 'Back to the maker',
    options: 'Card options',
    size: 'Card size',
    shows: 'Each card shows',
    showBoth: 'The word and its picture',
    showWord: 'Only the word',
    showPicture: 'Only the picture, for matching games',
    lines: 'Lines to cut along',
    syllables: 'Show syllable breaks (a\u00b7b\u00b7c)',
    pagesLegend: 'What to print',
    pagesBoth: 'The cards and a word list',
    pagesCards: 'Only the cards',
    pagesList: 'Only the word list',
    picturesOff: 'Pictures are off, so the cards show only the word. To add pictures, check Include pictures in step 3.',
    noPictureShowsWord: 'A word with no picture shows the word instead.',
    nothing: 'No words are chosen yet. Choose the words in step 2, then come back here.',
    getting: 'Getting the pictures, about {mb} MB.',
    gotNone: 'The pictures could not be downloaded, so the cards show only the pictures you added. Check the connection, then open the cards again.',
    syllablesFailed: 'Syllable breaks could not be loaded right now, so the words are shown without dots.',
    listHeading: 'Word list',
    tip: 'What you see below is what prints. In the print window, keep the scale at 100%.',
    cardsPage: 'Cards, page {n} of {of}',
    picturesLine: 'Pictures: ',
    yourPicture: 'Picture for "{word}": '
  };

  function fill(text, values) { return String(text).replace(/\{(\w+)\}/g, function (all, key) { return values && values[key] != null ? String(values[key]) : all; }); }
  function count(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function cleanWords(list) {
    var seen = Object.create(null), out = [];
    (Array.isArray(list) ? list : []).forEach(function (word) {
      var w = String(word == null ? '' : word).trim();
      var key = w.toLowerCase();
      if (w && !seen[key]) { seen[key] = true; out.push(w); }
    });
    return out;
  }
  function sizeOf(value) { var n = Number(value); return Object.prototype.hasOwnProperty.call(SIZES, n) ? n : DEFAULT_SIZE; }
  // The words, in order, cut into pages of perPage.
  function layout(words, perPage) {
    var per = sizeOf(perPage), pages = [];
    for (var i = 0; i < words.length; i += per) pages.push(words.slice(i, i + per));
    return pages;
  }
  // The class that sizes a word to its card (packets-print-cards.css): one for each length, so the page needs no inline style.
  function lengthClass(word) { return 'pc-len-' + Math.max(1, Math.min(LONGEST, String(word).length)); }
  function svgUri(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(String(svg)); }
  function isSafeInlineSvgDataUri(uri) {
    if (typeof uri !== 'string' || !/^data:image\/svg\+xml[;,]/i.test(uri)) return false;
    var comma = uri.indexOf(',');
    if (comma < 0) return false;
    var header = uri.slice(0, comma).toLowerCase();
    var payload = uri.slice(comma + 1);
    var decoded = payload;
    try {
      if (header.indexOf(';base64') >= 0) {
        if (typeof atob === 'function') decoded = atob(payload.replace(/\s+/g, ''));
        else if (typeof Buffer === 'function') decoded = Buffer.from(payload, 'base64').toString('utf8');
      } else {
        decoded = decodeURIComponent(payload);
      }
    } catch (_) {
      return false;
    }
    if (/<script\b|<foreignObject\b|<iframe\b|<object\b|<embed\b|\bon[a-z]{2,}\s*=|javascript\s*:/i.test(decoded)) return false;
    return true;
  }
  function isPicture(uri) {
    if (typeof uri !== 'string') return false;
    if (/^data:image\/(?:png|jpeg|jpg|webp|gif)[;,]/i.test(uri)) return true;
    if (/^data:image\/svg\+xml[;,]/i.test(uri)) return isSafeInlineSvgDataUri(uri);
    return false;
  }
  function picturesQueueInfo(wordList) {
    var clean = [], seen = Object.create(null);
    var norm = root && root.AlloPacketMyWords && typeof root.AlloPacketMyWords.normalizeWord === 'function'
      ? root.AlloPacketMyWords.normalizeWord
      : function (raw) {
          var s = String(raw == null ? '' : raw).trim().toLowerCase();
          return /^[a-z]{2,24}$/.test(s) ? s : '';
        };
    (Array.isArray(wordList) ? wordList : []).forEach(function (raw) {
      var w = norm(raw);
      if (w && !seen[w]) { seen[w] = true; clean.push(w); }
    });
    if (!clean.length) return { href: '', count: 0 };
    var first = clean[0], rest = clean.slice(1, 50);
    return {
      href: 'packets-pictures.html#word=' + encodeURIComponent(first)
        + (rest.length ? '&more=' + rest.map(encodeURIComponent).join(',') : ''),
      count: clean.length
    };
  }

  // ---------------------------------------------------------------------------
  // Word Sounds Activity Worksheets (13 Packets + 6 Main-App activities)
  // ---------------------------------------------------------------------------
  var WS_KEY_NOTICE = 'For the teacher \u2014 keep apart from the student copy';
  var WS_READ_ALOUD_NOTICE = 'Teacher Read-Aloud Script \u2014 keep apart from the student copy';
  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_READ_ALOUD_ACTIVITIES = {
    counting: 1, isolation: 1, segmentation: 1, syllable_counting: 1,
    blending: 1, syllable_blending: 1, orthography: 1, spelling_bee: 1, mapping: 1
  };
  var WS_ORDERED_ACTIVITIES = { counting: 1, syllable_counting: 1 };
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };
  var WS_BILINGUAL_CODES = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var WS_BILINGUAL_FALLBACK = {
    es: {
      code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr',
      directionsHeading: 'Instrucciones (Espa\u00f1ol)',
      directionsText: 'Escucha o lee con atenci\u00f3n y responde cada pregunta. Puedes tomar tu tiempo y revisar tu trabajo.',
      familyNoteHeading: 'Nota para la familia',
      familyNote: 'Practiquen juntos en casa leyendo o diciendo las palabras en voz alta. Su hijo o hija puede tomar su tiempo y volver a intentarlo.'
    },
    fr: {
      code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr',
      directionsHeading: 'Consignes (Fran\u00e7ais)',
      directionsText: '\u00c9coute ou lis attentivement et r\u00e9ponds \u00e0 chaque question. Tu peux prendre ton temps et v\u00e9rifier ton travail.',
      familyNoteHeading: 'Note pour la famille',
      familyNote: 'Pratiquez ensemble \u00e0 la maison en lisant ou en disant les mots \u00e0 voix haute. Votre enfant peut avancer \u00e0 son rythme.'
    },
    zh: {
      code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr',
      directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09',
      directionsText: '\u8bf7\u4ed4\u7ec6\u542c\u6216\u9605\u8bfb\uff0c\u7136\u540e\u56de\u7b54\u6bcf\u4e00\u9898\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\uff0c\u4e5f\u53ef\u4ee5\u68c0\u67e5\u4f60\u7684\u7b54\u6848\u3002',
      familyNoteHeading: '\u5bb6\u957f\u8bf4\u660e',
      familyNote: '\u8bf7\u5728\u5bb6\u4e0e\u5b69\u5b50\u4e00\u8d77\u5927\u58f0\u6717\u8bfb\u6216\u7ec3\u4e60\u8fd9\u4e9b\u8bcd\u8bed\u3002\u5b69\u5b50\u53ef\u4ee5\u6309\u81ea\u5df1\u7684\u8282\u594f\u5b8c\u6210\u3002'
    },
    ar: {
      code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl',
      directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)',
      directionsText: '\u0627\u0633\u062a\u0645\u0639 \u0623\u0648 \u0627\u0642\u0631\u0623 \u0628\u0639\u0646\u0627\u064a\u0629 \u062b\u0645 \u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u0639\u0645\u0644\u0643.',
      familyNoteHeading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629',
      familyNote: '\u062a\u062f\u0631\u0628\u0648\u0627 \u0645\u0639\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644 \u0628\u0642\u0631\u0627\u0621\u0629 \u0623\u0648 \u0646\u0637\u0642 \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0628\u0635\u0648\u062a \u0645\u0631\u062a\u0641\u0639. \u064a\u0645\u0643\u0646 \u0644\u0637\u0641\u0644\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0647.'
    },
    vi: {
      code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr',
      directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)',
      directionsText: 'H\u00e3y nghe ho\u1eb7c \u0111\u1ecdc k\u1ef9 v\u00e0 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 ki\u1ec3m tra l\u1ea1i b\u00e0i.',
      familyNoteHeading: 'Ghi ch\u00fa cho gia \u0111\u00ecnh',
      familyNote: 'H\u00e3y c\u00f9ng con luy\u1ec7n t\u1eadp \u1edf nh\u00e0 b\u1eb1ng c\u00e1ch \u0111\u1ecdc to c\u00e1c t\u1eeb. Con c\u00f3 th\u1ec3 l\u00e0m theo nh\u1ecbp ri\u00eang.'
    },
    pt: {
      code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr',
      directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)',
      directionsText: 'Ou\u00e7a ou leia com aten\u00e7\u00e3o e responda a cada pergunta. Voc\u00ea pode levar o tempo que precisar e revisar seu trabalho.',
      familyNoteHeading: 'Nota para a fam\u00edlia',
      familyNote: 'Pratiquem juntos em casa lendo ou dizendo as palavras em voz alta. A crian\u00e7a pode trabalhar no pr\u00f3prio ritmo.'
    },
    so: {
      code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr',
      directionsHeading: 'Tilmaamaha (Soomaali)',
      directionsText: 'Si taxaddar leh u dhagayso ama u akhri oo ka jawaab su\u2019aal kasta. Waqti qaado oo dib u eeg shaqadaada.',
      familyNoteHeading: 'Qoraal loogu talagalay qoyska',
      familyNote: 'Guriga ku wada tababarta idinkoo kor u akhrinaya erayada. Ilmahaagu waqti wuu qaadan karaa.'
    },
    ht: {
      code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr',
      directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)',
      directionsText: 'Koute oswa li ak atansyon epi reponn chak kesyon. Ou ka pran tan ou epi verifye travay ou.',
      familyNoteHeading: 'N\u00f2t pou fanmi an',
      familyNote: 'Pratike ansanm lakay ou l\u00e8 w ap li oswa di mo yo awotvwa. Pitit ou a ka travay nan ritm pa li.'
    },
    sw: {
      code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr',
      directionsHeading: 'Maelekezo (Kiswahili)',
      directionsText: 'Sikiliza au soma kwa makini kisha ujibu kila swali. Unaweza kuchukua muda wako na kukagua kazi yako.',
      familyNoteHeading: 'Ujumbe kwa familia',
      familyNote: 'Fanyeni mazoezi pamoja nyumbani kwa kusoma au kutamka maneno kwa sauti. Mtoto wako anaweza kufanya kwa kasi yake.'
    },
    fa: {
      code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl',
      directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)',
      directionsText: '\u0628\u0627 \u062f\u0642\u062a \u06af\u0648\u0634 \u062f\u0647\u06cc\u062f \u06cc\u0627 \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647 \u0647\u0631 \u0633\u0648\u0627\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0631\u0633\u06cc \u06a9\u0646\u06cc\u062f.',
      familyNoteHeading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647',
      familyNote: '\u062f\u0631 \u062e\u0627\u0646\u0647 \u0628\u0627 \u0647\u0645 \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u062e\u0648\u0627\u0646\u062f\u0646 \u0648\u0627\u0698\u0647\u200c\u0647\u0627 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0646\u06cc\u062f. \u0641\u0631\u0632\u0646\u062f \u0634\u0645\u0627 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u067e\u06cc\u0634 \u0628\u0631\u0648\u062f.'
    },
    ln: {
      code: 'ln',
      name: 'Lingala',
      nativeName: 'Ling\u00e1la',
      dir: 'ltr',
      directionsHeading: 'Malako (Ling\u00e1la)',
      directionsText: 'Yok\u00e1 to t\u00e1ng\u00e1 mal\u00e1mu mpe yanol\u00e1 motuna mokomoko. Okoki kozwa nt\u00e1ngo na yo mpe kotala mosala na yo lisusu.',
      familyNoteHeading: 'Maloba mpo na libota',
      familyNote: 'B\u00f3mesana elongo na nd\u00e1ko na kot\u00e1ngaka to na kolobaka maloba na mongongo makasi. Mwana na yo akoki kosala mal\u025bmb\u025b na ye.'
    },
    rw: {
      code: 'rw',
      name: 'Kinyarwanda',
      nativeName: 'Ikinyarwanda',
      dir: 'ltr',
      directionsHeading: 'Amabwiriza (Ikinyarwanda)',
      directionsText: 'Umva cyangwa usome witonze, maze usubize buri kibazo. Ushobora gufata umwanya wawe no gusubiramo umukoro wawe.',
      familyNoteHeading: 'Ubutumwa bugenewe umuryango',
      familyNote: 'Mwitoze hamwe mu rugo musoma cyangwa muvuga amagambo mu ijwi riranguruye. Umwana wanyu ashobora gufata umwanya we no kongera kugerageza.'
    },
    rn: {
      code: 'rn',
      name: 'Kirundi',
      nativeName: 'Ikirundi',
      dir: 'ltr',
      directionsHeading: 'Amabwirizwa (Ikirundi)',
      directionsText: 'Umviriza canke usome witonze, maze wishure ikibazo cose. Urashobora gufata umwanya wawe no gusubiramwo igikorwa cawe.',
      familyNoteHeading: 'Ubutumwa bwagenewe umuryango',
      familyNote: 'Mwimenyereze hamwe muhira musoma canke muvuga amajambo n\'ijwi rirenga. Umwana wanyu arashobora gufata umwanya wiwe no kongera kugerageza.'
    },
    ps: {
      code: 'ps',
      name: 'Pashto',
      nativeName: '\u067e\u069a\u062a\u0648',
      dir: 'rtl',
      directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)',
      directionsText: '\u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0627\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u062e\u067e\u0644 \u06a9\u0627\u0631 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.',
      familyNoteHeading: '\u06a9\u0648\u0631\u0646\u06cd \u062a\u0647 \u06cc\u0627\u062f\u069a\u062a',
      familyNote: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u06cc\u0648\u0681\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646 \u0648\u06a9\u0693\u0626: \u06a9\u0644\u0645\u06d0 \u0648\u0644\u0648\u0644\u0626 \u06cc\u0627 \u06cc\u06d0 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u0648\u0648\u0627\u06cc\u0627\u0633\u062a. \u0633\u062a\u0627\u0633\u0648 \u0645\u0627\u0634\u0648\u0645 \u06a9\u0648\u0644\u06cc \u0634\u064a \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u064a \u0627\u0648 \u0628\u06cc\u0627 \u0647\u0685\u0647 \u0648\u06a9\u0693\u064a.'
    },
    uk: {
      code: 'uk', name: 'Ukrainian', nativeName: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', dir: 'ltr',
      directionsHeading: '\u0412\u043a\u0430\u0437\u0456\u0432\u043a\u0438 (\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430)',
      directionsText: '\u0423\u0432\u0430\u0436\u043d\u043e \u0441\u043b\u0443\u0445\u0430\u0439 \u0430\u0431\u043e \u0447\u0438\u0442\u0430\u0439 \u0456 \u0432\u0456\u0434\u043f\u043e\u0432\u0456\u0434\u0430\u0439 \u043d\u0430 \u043a\u043e\u0436\u043d\u0435 \u0437\u0430\u043f\u0438\u0442\u0430\u043d\u043d\u044f. \u041c\u043e\u0436\u0435\u0448 \u043d\u0435 \u043f\u043e\u0441\u043f\u0456\u0448\u0430\u0442\u0438 \u0439 \u043f\u0435\u0440\u0435\u0432\u0456\u0440\u0438\u0442\u0438 \u0441\u0432\u043e\u044e \u0440\u043e\u0431\u043e\u0442\u0443.',
      familyNoteHeading: '\u041f\u0440\u0438\u043c\u0456\u0442\u043a\u0430 \u0434\u043b\u044f \u0440\u043e\u0434\u0438\u043d\u0438',
      familyNote: '\u0422\u0440\u0435\u043d\u0443\u0439\u0442\u0435\u0441\u044f \u0440\u0430\u0437\u043e\u043c \u0443\u0434\u043e\u043c\u0430, \u0447\u0438\u0442\u0430\u044e\u0447\u0438 \u0430\u0431\u043e \u0432\u0438\u043c\u043e\u0432\u043b\u044f\u044e\u0447\u0438 \u0441\u043b\u043e\u0432\u0430 \u0432\u0433\u043e\u043b\u043e\u0441. \u0414\u0438\u0442\u0438\u043d\u0430 \u043c\u043e\u0436\u0435 \u043d\u0435 \u043f\u043e\u0441\u043f\u0456\u0448\u0430\u0442\u0438 \u0439 \u0441\u043f\u0440\u043e\u0431\u0443\u0432\u0430\u0442\u0438 \u0449\u0435 \u0440\u0430\u0437.'
    },
    ru: {
      code: 'ru', name: 'Russian', nativeName: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', dir: 'ltr',
      directionsHeading: '\u0418\u043d\u0441\u0442\u0440\u0443\u043a\u0446\u0438\u0438 (\u0420\u0443\u0441\u0441\u043a\u0438\u0439)',
      directionsText: '\u0412\u043d\u0438\u043c\u0430\u0442\u0435\u043b\u044c\u043d\u043e \u0441\u043b\u0443\u0448\u0430\u0439 \u0438\u043b\u0438 \u0447\u0438\u0442\u0430\u0439 \u0438 \u043e\u0442\u0432\u0435\u0447\u0430\u0439 \u043d\u0430 \u043a\u0430\u0436\u0434\u044b\u0439 \u0432\u043e\u043f\u0440\u043e\u0441. \u041c\u043e\u0436\u043d\u043e \u043d\u0435 \u0441\u043f\u0435\u0448\u0438\u0442\u044c \u0438 \u043f\u0440\u043e\u0432\u0435\u0440\u0438\u0442\u044c \u0441\u0432\u043e\u044e \u0440\u0430\u0431\u043e\u0442\u0443.',
      familyNoteHeading: '\u0417\u0430\u043c\u0435\u0442\u043a\u0430 \u0434\u043b\u044f \u0441\u0435\u043c\u044c\u0438',
      familyNote: '\u0417\u0430\u043d\u0438\u043c\u0430\u0439\u0442\u0435\u0441\u044c \u0432\u043c\u0435\u0441\u0442\u0435 \u0434\u043e\u043c\u0430, \u0447\u0438\u0442\u0430\u044f \u0438\u043b\u0438 \u043f\u0440\u043e\u0438\u0437\u043d\u043e\u0441\u044f \u0441\u043b\u043e\u0432\u0430 \u0432\u0441\u043b\u0443\u0445. \u0420\u0435\u0431\u0451\u043d\u043e\u043a \u043c\u043e\u0436\u0435\u0442 \u043d\u0435 \u0441\u043f\u0435\u0448\u0438\u0442\u044c \u0438 \u043f\u043e\u043f\u0440\u043e\u0431\u043e\u0432\u0430\u0442\u044c \u0441\u043d\u043e\u0432\u0430.'
    },
    hi: {
      code: 'hi', name: 'Hindi', nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940', dir: 'ltr',
      directionsHeading: '\u0928\u093f\u0930\u094d\u0926\u0947\u0936 (\u0939\u093f\u0928\u094d\u0926\u0940)',
      directionsText: '\u0927\u094d\u092f\u093e\u0928 \u0938\u0947 \u0938\u0941\u0928\u094b \u092f\u093e \u092a\u0922\u093c\u094b \u0914\u0930 \u0939\u0930 \u0938\u0935\u093e\u0932 \u0915\u093e \u091c\u0935\u093e\u092c \u0926\u094b\u0964 \u0924\u0941\u092e \u0905\u092a\u0928\u093e \u0938\u092e\u092f \u0932\u0947 \u0938\u0915\u0924\u0947 \u0939\u094b \u0914\u0930 \u0905\u092a\u0928\u093e \u0915\u093e\u092e \u091c\u093e\u0901\u091a \u0938\u0915\u0924\u0947 \u0939\u094b\u0964',
      familyNoteHeading: '\u092a\u0930\u093f\u0935\u093e\u0930 \u0915\u0947 \u0932\u093f\u090f \u0928\u094b\u091f',
      familyNote: '\u0918\u0930 \u092a\u0930 \u0936\u092c\u094d\u0926\u094b\u0902 \u0915\u094b \u091c\u093c\u094b\u0930 \u0938\u0947 \u092a\u0922\u093c\u0915\u0930 \u092f\u093e \u092c\u094b\u0932\u0915\u0930 \u0938\u093e\u0925 \u0905\u092d\u094d\u092f\u093e\u0938 \u0915\u0930\u0947\u0902\u0964 \u092c\u091a\u094d\u091a\u093e \u0905\u092a\u0928\u0940 \u0917\u0924\u093f \u0938\u0947 \u092b\u093f\u0930 \u0915\u094b\u0936\u093f\u0936 \u0915\u0930 \u0938\u0915\u0924\u093e \u0939\u0948\u0964'
    },
    bn: {
      code: 'bn', name: 'Bengali', nativeName: '\u09ac\u09be\u0982\u09b2\u09be', dir: 'ltr',
      directionsHeading: '\u09a8\u09bf\u09b0\u09cd\u09a6\u09c7\u09b6\u09a8\u09be (\u09ac\u09be\u0982\u09b2\u09be)',
      directionsText: '\u09ae\u09a8 \u09a6\u09bf\u09af\u09bc\u09c7 \u09b6\u09cb\u09a8\u09cb \u09ac\u09be \u09aa\u09a1\u09bc\u09cb \u098f\u09ac\u0982 \u09aa\u09cd\u09b0\u09a4\u09bf\u099f\u09bf \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8\u09c7\u09b0 \u0989\u09a4\u09cd\u09a4\u09b0 \u09a6\u09be\u0993\u0964 \u09a4\u09c1\u09ae\u09bf \u09b8\u09ae\u09af\u09bc \u09a8\u09bf\u09af\u09bc\u09c7 \u09a8\u09bf\u099c\u09c7\u09b0 \u0995\u09be\u099c \u09af\u09be\u099a\u09be\u0987 \u0995\u09b0\u09a4\u09c7 \u09aa\u09be\u09b0\u09cb\u0964',
      familyNoteHeading: '\u09aa\u09b0\u09bf\u09ac\u09be\u09b0\u09c7\u09b0 \u099c\u09a8\u09cd\u09af \u09ac\u09be\u09b0\u09cd\u09a4\u09be',
      familyNote: '\u09ac\u09be\u09a1\u09bc\u09bf\u09a4\u09c7 \u09b6\u09ac\u09cd\u09a6\u0997\u09c1\u09b2\u09cb \u099c\u09cb\u09b0\u09c7 \u09aa\u09a1\u09bc\u09c7 \u09ac\u09be \u09ac\u09b2\u09c7 \u098f\u0995\u09b8\u0999\u09cd\u0997\u09c7 \u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 \u0995\u09b0\u09c1\u09a8\u0964 \u09b6\u09bf\u09b6\u09c1 \u09b8\u09ae\u09af\u09bc \u09a8\u09bf\u09af\u09bc\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09a4\u09c7 \u09aa\u09be\u09b0\u09ac\u09c7\u0964'
    },
    ur: {
      code: 'ur', name: 'Urdu', nativeName: '\u0627\u0631\u062f\u0648', dir: 'rtl',
      directionsHeading: '\u06c1\u062f\u0627\u06cc\u0627\u062a (\u0627\u0631\u062f\u0648)',
      directionsText: '\u063a\u0648\u0631 \u0633\u06d2 \u0633\u0646\u0648 \u06cc\u0627 \u067e\u0691\u06be\u0648 \u0627\u0648\u0631 \u06c1\u0631 \u0633\u0648\u0627\u0644 \u06a9\u0627 \u062c\u0648\u0627\u0628 \u062f\u0648\u06d4 \u062a\u0645 \u0627\u067e\u0646\u0627 \u0648\u0642\u062a \u0644\u06d2 \u0633\u06a9\u062a\u06d2 \u06c1\u0648 \u0627\u0648\u0631 \u0627\u067e\u0646\u0627 \u06a9\u0627\u0645 \u062c\u0627\u0646\u0686 \u0633\u06a9\u062a\u06d2 \u06c1\u0648\u06d4',
      familyNoteHeading: '\u062e\u0627\u0646\u062f\u0627\u0646 \u06a9\u06d2 \u0644\u06cc\u06d2 \u0646\u0648\u0679',
      familyNote: '\u06af\u06be\u0631 \u067e\u0631 \u0627\u0644\u0641\u0627\u0638 \u0628\u0644\u0646\u062f \u0622\u0648\u0627\u0632 \u0645\u06cc\u06ba \u067e\u0691\u06be \u06a9\u0631 \u06cc\u0627 \u0628\u0648\u0644 \u06a9\u0631 \u0633\u0627\u062a\u06be \u0645\u0634\u0642 \u06a9\u0631\u06cc\u06ba\u06d4 \u0628\u0686\u06c1 \u0627\u067e\u0646\u0627 \u0648\u0642\u062a \u0644\u06d2 \u06a9\u0631 \u062f\u0648\u0628\u0627\u0631\u06c1 \u06a9\u0648\u0634\u0634 \u06a9\u0631 \u0633\u06a9\u062a\u0627 \u06c1\u06d2\u06d4'
    },
    ne: {
      code: 'ne', name: 'Nepali', nativeName: '\u0928\u0947\u092a\u093e\u0932\u0940', dir: 'ltr',
      directionsHeading: '\u0928\u093f\u0930\u094d\u0926\u0947\u0936\u0928 (\u0928\u0947\u092a\u093e\u0932\u0940)',
      directionsText: '\u0927\u094d\u092f\u093e\u0928 \u0926\u093f\u090f\u0930 \u0938\u0941\u0928 \u0935\u093e \u092a\u0922 \u0905\u0928\u093f \u0939\u0930\u0947\u0915 \u092a\u094d\u0930\u0936\u094d\u0928\u0915\u094b \u0909\u0924\u094d\u0924\u0930 \u0926\u0947\u090a\u0964 \u0924\u093f\u092e\u0940 \u0906\u092b\u094d\u0928\u0948 \u0938\u092e\u092f \u0932\u093f\u090f\u0930 \u0906\u092b\u094d\u0928\u094b \u0915\u093e\u092e \u091c\u093e\u0901\u091a\u094d\u0928 \u0938\u0915\u094d\u091b\u094c\u0964',
      familyNoteHeading: '\u092a\u0930\u093f\u0935\u093e\u0930\u0915\u093e \u0932\u093e\u0917\u093f \u0938\u0928\u094d\u0926\u0947\u0936',
      familyNote: '\u0918\u0930\u092e\u093e \u0936\u092c\u094d\u0926\u0939\u0930\u0942 \u0920\u0942\u0932\u094b \u0938\u094d\u0935\u0930\u092e\u093e \u092a\u0922\u0947\u0930 \u0935\u093e \u092c\u094b\u0932\u0947\u0930 \u0938\u0901\u0917\u0948 \u0905\u092d\u094d\u092f\u093e\u0938 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d\u0964 \u092c\u091a\u094d\u091a\u093e\u0932\u0947 \u0906\u092b\u094d\u0928\u0948 \u0938\u092e\u092f \u0932\u093f\u090f\u0930 \u092b\u0947\u0930\u093f \u092a\u094d\u0930\u092f\u093e\u0938 \u0917\u0930\u094d\u0928 \u0938\u0915\u094d\u091b\u0928\u094d\u0964'
    },
    ko: {
      code: 'ko', name: 'Korean', nativeName: '\ud55c\uad6d\uc5b4', dir: 'ltr',
      directionsHeading: '\uc548\ub0b4 (\ud55c\uad6d\uc5b4)',
      directionsText: '\uc798 \ub4e3\uac70\ub098 \uc77d\uace0 \uac01 \uc9c8\ubb38\uc5d0 \ub2f5\ud574 \ubcf4\uc138\uc694. \ucc9c\ucc9c\ud788 \ud480\uace0 \ub2f5\uc744 \ud655\uc778\ud574\ub3c4 \ub429\ub2c8\ub2e4.',
      familyNoteHeading: '\uac00\uc871 \uc548\ub0b4',
      familyNote: '\uac00\uc815\uc5d0\uc11c \ub0b1\ub9d0\uc744 \uc18c\ub9ac \ub0b4\uc5b4 \uc77d\uac70\ub098 \ub9d0\ud558\uba70 \ud568\uaed8 \uc5f0\uc2b5\ud574 \ubcf4\uc138\uc694. \uc544\uc774\uac00 \ucc9c\ucc9c\ud788 \ub2e4\uc2dc \uc2dc\ub3c4\ud560 \uc218 \uc788\uc2b5\ub2c8\ub2e4.'
    },
    tl: {
      code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', dir: 'ltr',
      directionsHeading: 'Mga tagubilin (Tagalog)',
      directionsText: 'Makinig o magbasa nang mabuti at sagutin ang bawat tanong. Maaari kang maglaan ng oras at suriin ang gawa mo.',
      familyNoteHeading: 'Paalala para sa pamilya',
      familyNote: 'Magsanay nang magkasama sa bahay sa pagbabasa o pagbigkas ng mga salita nang malakas. Maaaring maglaan ng oras ang bata at sumubok ulit.'
    }
  };
  function wsNormalizeForm(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase();
    if (s === 'b' || s === 'form b') return 'B';
    if (s === 'c' || s === 'form c') return 'C';
    if (s === 'mix' || s === 'mixed') return 'mix';
    return 'A';
  }
  function wsFormSeed(form, seedInput, fallback) {
    var f = wsNormalizeForm(form);
    if (f === 'mix') return 'mix:' + (seedInput != null && String(seedInput).trim() !== '' ? String(seedInput).trim() : String(fallback || '1'));
    return f;
  }
  function wsFormBadgeLabel(form) {
    var f = wsNormalizeForm(form);
    if (f === 'B') return 'Form B';
    if (f === 'C') return 'Form C';
    if (f === 'mix') return 'Form Mix';
    return '';
  }
  function wsNormalizeFontFamily(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function wsFontCssStack(fontId) {
    var entry = WS_PRINT_FONTS[wsNormalizeFontFamily(fontId)] || WS_PRINT_FONTS.arial;
    return entry.css;
  }
  function wsDocxFontName(fontId) {
    var entry = WS_PRINT_FONTS[wsNormalizeFontFamily(fontId)] || WS_PRINT_FONTS.arial;
    return entry.docx;
  }
  function wsNormalizePageSize(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase();
    return s === 'a4' ? 'a4' : 'letter';
  }
  function wsNormalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return WS_BILINGUAL_CODES.indexOf(s) >= 0 ? s : '';
  }
  function wsBilingualPack(langCode, isCheck) {
    var code = wsNormalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = WS_BILINGUAL_FALLBACK[code];
    var mod = root && (root.AlloStationBilingual || root.AlloPacketStationBilingual);
    var src = mod && mod.LANGUAGES && mod.LANGUAGES[code] ? mod.LANGUAGES[code] : null;
    var str = src && src.strings ? src.strings : null;
    var checkIntro = (str && str.intro_check) || (mod && mod.CHECK_INTROS && mod.CHECK_INTROS[code]) || '';
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      directionsHeading: (str && str.directions_heading) || (fb && fb.directionsHeading) || 'Directions',
      directionsText: isCheck
        ? (checkIntro || (fb && fb.directionsText) || '')
        : ((str && str.intro) || (fb && fb.directionsText) || ''),
      familyNoteHeading: (str && str.family_note_heading) || (fb && fb.familyNoteHeading) || 'Family note',
      familyNote: isCheck ? '' : ((fb && fb.familyNote) || (str && str.family_note) || '')
    };
  }
  function wsPageAndFontCss(fontFamily, pageSize) {
    var ps = wsNormalizePageSize(pageSize);
    var sizeVal = ps === 'a4' ? 'A4' : 'letter';
    var stack = wsFontCssStack(fontFamily);
    return '@page{size:' + sizeVal + ';margin:12mm}body{font-family:' + stack + '}';
  }
  function wsBilingualHeaderHtml(pack) {
    if (!pack) return '';
    return '<div class="ws-bilingual-box" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-lang="' + wsEsc(pack.code) + '">'
      + '<p class="ws-bilingual-head">' + wsEsc(pack.directionsHeading) + '</p>'
      + '<p class="ws-bilingual-text">' + wsEsc(pack.directionsText) + '</p>'
      + '</div>';
  }
  function wsBilingualFamilyHtml(pack) {
    if (!pack || !pack.familyNote) return '';
    return '<aside class="ws-family-note" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-family="' + wsEsc(pack.code) + '">'
      + '<p class="ws-bilingual-head">' + wsEsc(pack.familyNoteHeading) + '</p>'
      + '<p class="ws-bilingual-text">' + wsEsc(pack.familyNote) + '</p>'
      + '</aside>';
  }
  function wsCleanGlossary(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var out = Object.create(null);
    var isProto = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
    var count = 0;
    Object.keys(raw).slice(0, 24).forEach(function (rawTerm) {
      if (!rawTerm || isProto(rawTerm)) return;
      var term = String(rawTerm).replace(/\s+/g, ' ').trim();
      var map = raw[rawTerm];
      if (!term || isProto(term) || !map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = Object.create(null);
      Object.keys(map).slice(0, 14).forEach(function (code) {
        if (!code || isProto(code)) return;
        var lc = String(code).trim().toLowerCase().split(/[-_]/)[0];
        var val = typeof map[code] === 'string' ? map[code].replace(/\s+/g, ' ').trim() : '';
        if (!isProto(lc) && /^[a-z]{2,8}$/.test(lc) && val) kept[lc] = val;
      });
      if (Object.keys(kept).length) { out[term] = kept; count++; }
    });
    return count ? out : null;
  }
  function wsBilingualGlossaryHtml(glossary, bilingualLang, homeLanguages) {
    var clean = wsCleanGlossary(glossary);
    if (!clean) return '';
    var pref = [];
    if (typeof bilingualLang === 'string' && bilingualLang.trim()) pref.push(bilingualLang.trim().toLowerCase());
    if (Array.isArray(homeLanguages)) {
      homeLanguages.forEach(function (c) {
        var lc = String(c || '').trim().toLowerCase();
        if (lc && pref.indexOf(lc) < 0) pref.push(lc);
      });
    }
    var items = Object.keys(clean).map(function (term) {
      var map = clean[term];
      var codes = Object.keys(map);
      var matched = pref.length ? codes.filter(function (c) { return pref.indexOf(c) >= 0; }) : [];
      var useCodes = matched.length ? matched : codes.slice(0, 3);
      var vals = useCodes.map(function (c) {
        var rtl = c === 'ar' || c === 'fa' || c === 'ps' || c === 'ur';
        return '<span lang="' + wsEsc(c) + '"' + (rtl ? ' dir="rtl"' : '') + '>' + wsEsc(map[c]) + '</span>';
      }).join(' <span aria-hidden="true">/</span> ');
      return '<li class="ws-gloss-item"><strong>' + wsEsc(term) + '</strong> \u2014 ' + vals + '</li>';
    }).join('');
    if (!items) return '';
    return '<aside class="ws-glossary" data-bilingual-glossary="1" aria-label="Key vocabulary bilingual glossary">'
      + '<p class="ws-bilingual-head">Key Vocabulary / Bilingual Glossary</p>'
      + '<ul class="ws-gloss-grid">' + items + '</ul>'
      + '</aside>';
  }
  function wsMatchTermLookup(model) {
    if (!model || model.mode === 'probe' || model.mode === 'check') return null;
    var clean = wsCleanGlossary(model.bilingualGlossary);
    if (!clean) return null;
    var pref = [];
    if (typeof model.bilingualLang === 'string' && model.bilingualLang.trim()) pref.push(model.bilingualLang.trim().toLowerCase());
    if (Array.isArray(model.homeLanguages)) {
      model.homeLanguages.forEach(function (c) {
        var lc = String(c || '').trim().toLowerCase();
        if (lc && pref.indexOf(lc) < 0) pref.push(lc);
      });
    }
    var byKey = Object.create(null);
    Object.keys(clean).forEach(function (term) {
      var key = String(term || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!key) return;
      var map = clean[term];
      var allCodes = Object.keys(map);
      var ordered = pref.length
        ? pref.filter(function (c) { return Object.prototype.hasOwnProperty.call(map, c); })
        : [];
      if (!ordered.length) ordered = allCodes;
      var pairs = [];
      for (var i = 0; i < ordered.length && pairs.length < 2; i++) {
        var c = ordered[i];
        var v = String(map[c] || '').trim();
        if (!v) continue;
        pairs.push({
          code: c,
          val: v,
          dir: (c === 'ar' || c === 'fa' || c === 'ps' || c === 'ur' || /[\u0590-\u06FF\u0750-\u077F]/.test(v)) ? 'rtl' : 'ltr'
        });
      }
      if (pairs.length) byKey[key] = pairs;
    });
    return Object.keys(byKey).length ? byKey : null;
  }
  function wsMatchBiPairs(lookup, word) {
    if (!lookup) return null;
    var k = String(word || '').replace(/\s+/g, ' ').trim().toLowerCase();
    return (k && lookup[k] && lookup[k].length) ? lookup[k] : null;
  }
  function wsMatchBiHtml(lookup, word) {
    var pairs = wsMatchBiPairs(lookup, word);
    if (!pairs) return '';
    return '<span class="ws-match-bi" data-match-bi="1">' + pairs.map(function (p) {
      return '<span lang="' + wsEsc(p.code) + '" dir="' + p.dir + '">' + wsEsc(p.val) + '</span>';
    }).join(' <span aria-hidden="true">\u00b7</span> ') + '</span>';
  }
  function wsSelfReflectionHtml(enabled) {
    if (!enabled) return '';
    return '<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
      + '<p class="ws-self-reflect-head">How did this feel?</p>'
      + '<div class="ws-self-reflect-checks">'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
      + '</div>'
      + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
      + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
      + '</aside>';
  }
  function wsMappingCells(it) {
    var phonemes = Array.isArray(it && it.phonemes) ? it.phonemes : [];
    if (it && Array.isArray(it.spans) && it.spans.length) {
      var at = 0;
      return it.spans.map(function (rawSpan) {
        var span = Math.max(1, Math.min(4, Math.round(Number(rawSpan) || 1)));
        var sounds = phonemes.slice(at, at + span);
        at += span;
        return { span: span, sounds: sounds };
      });
    }
    var cnt = Math.max(1, Number(it && it.soundCount) || phonemes.length || 3);
    var out = [];
    for (var i = 0; i < cnt; i++) {
      out.push({ span: 1, sounds: phonemes[i] ? [phonemes[i]] : [] });
    }
    return out;
  }
  function wsEnsureNotSpelled(tiles, word) {
    var arr = Array.isArray(tiles) ? tiles.slice() : [];
    var low = String(word || '').trim().toLowerCase();
    if (arr.length < 2 || !low) return arr;
    if (arr.join('').toLowerCase() !== low) return arr;
    var rotated = arr.slice(1).concat(arr[0]);
    if (rotated.join('').toLowerCase() !== low) return rotated;
    for (var i = 1; i < arr.length; i++) {
      if (String(arr[i]).toLowerCase() !== String(arr[0]).toLowerCase()) {
        var copy = arr.slice();
        var tmp = copy[0]; copy[0] = copy[i]; copy[i] = tmp;
        return copy;
      }
    }
    return rotated;
  }
  function wsTrimChoicesEasier(arr, isRightFn, preferWrongFn) {
    if (!Array.isArray(arr) || arr.length <= 2) return arr;
    var rightItem = null, wrongItem = null, fallbackWrong = null;
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      if (isRightFn(item)) {
        if (rightItem === null) rightItem = item;
      } else {
        if (fallbackWrong === null) fallbackWrong = item;
        if (wrongItem === null && (!preferWrongFn || preferWrongFn(item))) wrongItem = item;
      }
    }
    if (wrongItem === null) wrongItem = fallbackWrong;
    if (rightItem === null || wrongItem === null) return arr;
    return arr.filter(function (c) { return c === rightItem || c === wrongItem; });
  }
  function wsApplyFormAndEasier(act, items, form, formSeed, easier, hasPictureFn) {
    var list = Array.isArray(items) ? items.slice() : [];
    var f = wsNormalizeForm(form);
    var seed = wsFormSeed(f, formSeed, '1');
    if (f !== 'A' && list.length > 1) {
      list = wsShuffle(list, 'form:' + seed + ':' + act);
    }
    var eqCi = function (a, b) {
      return String(a == null ? '' : a).replace(/^\/|\/$/g, '').trim().toLowerCase()
        === String(b == null ? '' : b).replace(/^\/|\/$/g, '').trim().toLowerCase();
    };
    return list.map(function (it) {
      var next = Object.assign({}, it);
      var salt = seed + ':' + act + ':' + String(it.word || '').toLowerCase() + ':' + String(it.origIndex != null ? it.origIndex : 0);
      if (f !== 'A') {
        if (!WS_ORDERED_ACTIVITIES[act]) {
          if (Array.isArray(next.choices) && next.choices.length > 1) {
            next.choices = wsShuffle(next.choices, salt + ':choices');
          }
          if (Array.isArray(next.options) && next.options.length > 1) {
            next.options = wsShuffle(next.options, salt + ':options');
          }
          if (act === 'word_families' && Array.isArray(next.chips) && next.chips.length > 1) {
            next.chips = wsShuffle(next.chips, salt + ':chips');
          }
          if (act === 'segmentation' && Array.isArray(next.chips) && next.chips.length > 1) {
            next.chips = wsShuffle(next.chips, salt + ':segchips');
          }
        }
        if (act === 'word_scramble' && Array.isArray(next.tiles) && next.tiles.length > 1) {
          next.tiles = wsEnsureNotSpelled(wsShuffle(next.tiles, salt + ':tiles'), next.word);
        }
        if (act === 'mapping' && Array.isArray(next.bank) && next.bank.length > 1) {
          next.bank = wsEnsureNotSpelled(wsShuffle(next.bank, salt + ':bank'), next.word);
        }
        if ((act === 'orthography' || act === 'spelling_bee') && Array.isArray(next.letterBank) && next.letterBank.length > 1) {
          next.letterBank = wsEnsureNotSpelled(wsShuffle(next.letterBank, salt + ':lbank'), next.word);
        }
        if (act === 'sentence_match' && Array.isArray(next.tiles) && next.tiles.length > 1) {
          next.tiles = wsShuffle(next.tiles, salt + ':smtiles');
          next.choices = next.tiles;
        }
      }
      if (easier) {
        if (act === 'missing_letter' && Array.isArray(next.choices) && next.choices.length > 2) {
          next.choices = wsTrimChoicesEasier(next.choices, function (c) { return eqCi(c, next.correctLetter); });
        } else if (act === 'isolation' && Array.isArray(next.choices) && next.choices.length > 2) {
          next.choices = wsTrimChoicesEasier(next.choices, function (c) { return eqCi(c, next.correctSound); });
        } else if ((act === 'blending' || act === 'syllable_blending') && Array.isArray(next.choices) && next.choices.length > 2) {
          next.choices = wsTrimChoicesEasier(next.choices, function (c) { return eqCi(c, next.word); });
        } else if ((act === 'rhyming' || act === 'manipulation') && Array.isArray(next.choices) && next.choices.length > 2) {
          next.choices = wsTrimChoicesEasier(next.choices, function (c) { return eqCi(c, next.answer); });
        } else if ((act === 'read_sentence' || act === 'read_passage') && Array.isArray(next.options) && next.options.length > 2) {
          next.options = wsTrimChoicesEasier(next.options, function (c) { return eqCi(c, next.answer); });
        } else if (act === 'decoding' && Array.isArray(next.choices) && next.choices.length > 2) {
          next.choices = wsTrimChoicesEasier(
            next.choices,
            function (c) { return c && eqCi(c.text, next.word); },
            typeof hasPictureFn === 'function' ? function (c) { return !!(c && c.text && hasPictureFn(c.text)); } : null
          );
        } else if (act === 'word_families' && Array.isArray(next.chips) && next.chips.length > 2) {
          next.chips = wsTrimChoicesEasier(next.chips, function (c) { return !!(c && c.member); });
          next.members = next.chips.filter(function (c) { return c && c.member; }).map(function (c) { return c.text; });
        } else if (act === 'sentence_match' && Array.isArray(next.tiles) && Array.isArray(next.sequence)) {
          var seqSet = Object.create(null);
          next.sequence.forEach(function (w) { seqSet[String(w || '').toLowerCase()] = true; });
          var keptExtra = false;
          next.tiles = next.tiles.filter(function (c) {
            var txt = String((c && c.text) || c || '').toLowerCase();
            if (seqSet[txt]) return true;
            if (!keptExtra) { keptExtra = true; return true; }
            return false;
          });
          next.choices = next.tiles;
        }
      }
      return next;
    });
  }
  function wsReadAloudEntryText(activity, it) {
    if (activity === 'blending') return 'Say: ' + (it.sounds || []).map(wsSoundLabel).join(' \u00b7 ') + '  (word: ' + it.word + ')';
    if (activity === 'syllable_blending') return 'Say: ' + (it.syllables || []).join(' \u00b7 ') + '  (word: ' + it.word + ')';
    if (activity === 'isolation') return 'Read aloud: "' + it.word + '" (ask for ' + String(it.positionName || 'target') + ' sound)';
    return 'Read aloud: "' + it.word + '"';
  }
  var WS_ACTIVITIES = {
    mapping: { label: 'Sound Mapping', directions: 'Say each word and write the letter or letters for each sound in the boxes.' },
    missing_letter: { label: 'Missing Letter', directions: 'Circle the missing letter and write it in the box.' },
    word_scramble: { label: 'Word Scramble', directions: 'Unscramble the letter tiles and write the word on the line.' },
    counting: { label: 'Sound Counting', directions: 'Say each word slowly. Circle the number of sounds you hear.' },
    isolation: { label: 'Find Sounds', directions: 'Listen for the sound asked in each prompt and circle the matching sound.' },
    segmentation: { label: 'Break It Down', directions: 'Tap one circle for each sound in the word. Then write the sounds or word on the line.' },
    blending: { label: 'Blend Sounds', directions: 'Put the separated sounds together. Write the blended word on the line or circle the matching word.' },
    rhyming: { label: 'Rhyme Time', directions: 'Read or look at the word. Circle the choice that rhymes with it.' },
    word_families: { label: 'Word Families', directions: 'Circle the words that belong to the word family, then write more words in the same family.' },
    sound_sort: { label: 'Sound Sort', directions: 'Sort the words from the word bank into the matching sound columns below.' },
    letter_tracing: { label: 'Letter Trace', directions: 'Trace each guide letter along the lines, then practice writing it beside the guides.' },
    orthography: { label: 'Sight & Spell', directions: 'Listen as your teacher reads each word aloud. Write each word on its line.' },
    spelling_bee: { label: 'Spelling Bee', directions: 'Listen carefully as your teacher reads each word aloud. Spell each word on its line.' },
    syllable_counting: { label: 'Syllable Counting', directions: 'Say each word and scoop or clap the syllables. Circle how many syllables you hear.' },
    syllable_blending: { label: 'Syllable Blending', directions: 'Blend the word parts together. Write the whole word on the line or circle the match.' },
    manipulation: { label: 'Sound Switch', directions: 'Follow each sound-change prompt. Write the new word on the line or circle the match.' },
    decoding: { label: 'Word Reading', directions: 'Read each word aloud. Check the box when you read it and circle its matching picture if shown.' },
    read_sentence: { label: 'Read a Sentence', directions: 'Read each sentence aloud. Circle the word that fits best and write it in the blank.' },
    read_passage: { label: 'Read a Story', directions: 'Read the passage aloud and check a box each time you read it. Then answer the question below.' },
    sentence_match: { label: 'Sentence Match', directions: 'Read the sentence and number the pictures or words in order.' }
  };
  var WS_HIDE_WORD = { orthography: 1, spelling_bee: 1 };
  var WS_HIDE_PICTURE = { blending: 1, syllable_blending: 1 };
  var WS_LISTENING_ACTIVITIES = { counting: 1, isolation: 1, segmentation: 1, syllable_counting: 1, blending: 1, syllable_blending: 1 };
  var WS_NO_SYLLABLES = { missing_letter: 1, word_scramble: 1, letter_tracing: 1, mapping: 1, syllable_counting: 1 };
  function getReadingSymbolsExt(src) {
    var explicit = src && src.readingSymbolsExt;
    if (explicit && typeof explicit.get === 'function') return explicit;
    if (root && root.AlloReadingSymbolsExt && typeof root.AlloReadingSymbolsExt.get === 'function') return root.AlloReadingSymbolsExt;
    if (root && root.AlloModules && root.AlloModules.ReadingSymbolsExt && typeof root.AlloModules.ReadingSymbolsExt.get === 'function') return root.AlloModules.ReadingSymbolsExt;
    return null;
  }
  function getSemanticBridge(src) {
    var explicit = src && (src.semanticBridge || src.semantic);
    if (explicit && typeof explicit.lookup === 'function') return explicit;
    if (root && root.AlloWordPictureSemantic && typeof root.AlloWordPictureSemantic.lookup === 'function') return root.AlloWordPictureSemantic;
    if (root && root.AlloModules && root.AlloModules.WordPictureSemantic && typeof root.AlloModules.WordPictureSemantic.lookup === 'function') return root.AlloModules.WordPictureSemantic;
    return null;
  }
  var WS_FRIENDLY_SOUND = { oo_short: 'short oo', dh: 'th (this)', zh: 'zh', schwa: 'uh' };
  var WS_ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
  var WS_DEFAULT_ACTIVITIES = ['mapping', 'missing_letter', 'word_scramble', 'counting'];

  function wsEsc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;';
    });
  }
  function wsHash(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function wsShuffle(list, seedText) {
    var out = (Array.isArray(list) ? list : []).slice();
    var h = wsHash(seedText) || 1;
    for (var i = out.length - 1; i > 0; i--) {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      var j = h % (i + 1);
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }
  function wsSoundLabel(raw) {
    var s = String(raw == null ? '' : raw).replace(/^\/|\/$/g, '').trim();
    if (!s) return '';
    return Object.prototype.hasOwnProperty.call(WS_FRIENDLY_SOUND, s) ? '/' + WS_FRIENDLY_SOUND[s] + '/' : '/' + s + '/';
  }
  function wsIsAudioId(v) { return typeof v === 'string' && /^a\d+$/.test(v); }
  function wsEstimatePhonemes(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return [];
    var trigraphs = ['igh', 'tch', 'dge'];
    var digraphs = ['sh', 'ch', 'th', 'wh', 'ph', 'ng', 'ck', 'qu', 'wr', 'kn', 'gn', 'mb', 'ar', 'er', 'ir', 'or', 'ur', 'ai', 'ay', 'au', 'aw', 'ea', 'ee', 'ei', 'ey', 'ew', 'ie', 'oa', 'oe', 'oi', 'oo', 'ou', 'ow', 'oy', 'ue'];
    var res = [], i = 0;
    var silentE = w.length >= 4 && w.charAt(w.length - 1) === 'e' && /[aeiou]/.test(w.slice(0, -1)) && !/[aeiou]/.test(w.charAt(w.length - 2)) && w.slice(-2) !== 'le';
    var end = silentE ? w.length - 1 : w.length;
    while (i < end) {
      if (i + 3 <= end && trigraphs.indexOf(w.slice(i, i + 3)) >= 0) { res.push(w.slice(i, i + 3)); i += 3; }
      else if (i + 2 <= end && digraphs.indexOf(w.slice(i, i + 2)) >= 0) { res.push(w.slice(i, i + 2)); i += 2; }
      else if (w.charAt(i) === 'c' && i + 1 < end && 'eiy'.indexOf(w.charAt(i + 1)) >= 0) { res.push('s'); i += 1; }
      else if (w.charAt(i) === 'c') { res.push('k'); i += 1; }
      else if (w.charAt(i) === 'g' && i + 1 < end && 'eiy'.indexOf(w.charAt(i + 1)) >= 0) { res.push('j'); i += 1; }
      else { res.push(w.charAt(i)); i += 1; }
    }
    return res.length ? res : [w];
  }
  function wsResolvePhonemes(word, item, ctx) {
    var clean = function (arr) {
      return arr.map(function (p) {
        if (typeof p === 'string') return wsIsAudioId(p) ? '' : p.trim();
        if (p && typeof p === 'object') return String(p.soundKey || p.phoneme || p.label || p.sound || p.text || '').trim();
        return '';
      }).filter(Boolean);
    };
    if (item && Array.isArray(item.phonemes) && item.phonemes.length) {
      var p1 = clean(item.phonemes);
      if (p1.length) return p1;
    }
    if (item && Array.isArray(item.sounds) && item.sounds.length && !item.sounds.some(wsIsAudioId)) {
      var p2 = clean(item.sounds);
      if (p2.length) return p2;
    }
    var low = String(word || '').trim().toLowerCase();
    if (low) {
      var coreObj = (ctx && ctx.core) || null;
      if (coreObj && typeof coreObj.dictionarySounds === 'function') {
        try {
          var ds = coreObj.dictionarySounds(low);
          if (ds && Array.isArray(ds.sounds) && ds.sounds.length) return ds.sounds.slice();
        } catch (_) {}
      }
      var dictObj = (ctx && ctx.dictionary) || (root && root.AlloModules && root.AlloModules.WordSoundsPhonemes) || null;
      if (dictObj && typeof dictObj.lookup === 'function') {
        try {
          var found = dictObj.lookup(low);
          if (found && Array.isArray(found[0]) && found[0].length) return Array.prototype.slice.call(found[0]);
        } catch (_) {}
      }
    }
    return wsEstimatePhonemes(low);
  }
  function wsResolveGraphemes(word, item, phonemes, ctx) {
    var low = String(word || '').trim().toLowerCase();
    var board = item && item.activityItems && item.activityItems.mapping;
    var rawG = (item && Array.isArray(item.graphemes) && item.graphemes.length ? item.graphemes : null)
      || (board && Array.isArray(board.graphemes) && board.graphemes.length ? board.graphemes : null);
    if (rawG && rawG.join('').toLowerCase() === low) return rawG.map(String);
    var coreObj = (ctx && ctx.core) || null;
    if (coreObj && typeof coreObj.soundAnalysis === 'function' && low && phonemes.length) {
      try {
        var an = coreObj.soundAnalysis(low, phonemes);
        if (an && an.mapping && an.mapping.status === 'ready' && Array.isArray(an.graphemes) && an.graphemes.length) return an.graphemes.slice();
      } catch (_) {}
    }
    return low ? low.split('') : [];
  }
  function wsLookupSyllables(word, syllablesSrc) {
    var src = syllablesSrc || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    if (!src) return null;
    var w = String(word || '');
    var lower = w.toLowerCase();
    var found = null;
    try {
      if (typeof src === 'function') found = src(lower);
      else if (typeof src.lookup === 'function') found = src.lookup(lower);
    } catch (_) { found = null; }
    if (!found) return null;
    var parts = Array.isArray(found) ? found : (!found.check && Array.isArray(found.parts) ? found.parts : null);
    if (!parts || parts.length < 2 || parts.join('').length !== w.length) return null;
    var out = [], pos = 0;
    for (var i = 0; i < parts.length; i++) {
      out.push(w.slice(pos, pos + parts[i].length));
      pos += parts[i].length;
    }
    return out;
  }
  function wsEstimateSyllables(word) {
    var w = String(word || '').trim();
    if (!w) return [];
    var low = w.toLowerCase().replace(/[^a-z]/g, '');
    if (low.length <= 3) return [w];
    var trimmed = low.length > 3 && low.charAt(low.length - 1) === 'e' && !/le$/.test(low) ? low.slice(0, -1) : low;
    var groups = trimmed.match(/[aeiouy]+/g) || [];
    var countN = Math.max(1, groups.length);
    if (countN === 1) return [w];
    var step = Math.max(1, Math.round(w.length / countN));
    var out = [];
    for (var i = 0; i < countN; i++) {
      var start = i * step;
      var end = i === countN - 1 ? w.length : Math.min(w.length, (i + 1) * step);
      if (start < end) out.push(w.slice(start, end));
    }
    return out.length ? out : [w];
  }
  function wsFormatSyllableText(text, useSyllables, syllablesSrc) {
    var str = String(text == null ? '' : text);
    if (!useSyllables) return wsEsc(str);
    return str.split(/([A-Za-z]+)/).map(function (seg) {
      if (!seg) return '';
      if (!/^[A-Za-z]+$/.test(seg)) return wsEsc(seg);
      var parts = seg.length >= 4 ? wsLookupSyllables(seg, syllablesSrc) : null;
      if (!parts || parts.length < 2) return wsEsc(seg);
      return parts.map(wsEsc).join('<span class="pc-dot" aria-hidden="true">\u00b7</span>');
    }).join('');
  }
  function wsRimeOf(word) {
    var s = String(word || '').toLowerCase();
    var m = /[aeiouy][a-z]*$/.exec(s);
    return m ? m[0] : s.slice(-2);
  }
  function wsScrambleLetters(word) {
    var letters = String(word || '').toLowerCase().split('').filter(function (ch) { return /[a-z0-9]/i.test(ch); });
    if (letters.length < 2) return letters;
    var out = wsShuffle(letters, 'scramble|' + word);
    if (out.join('') === letters.join('')) {
      for (var i = 1; i < out.length; i++) {
        if (out[i] !== out[0]) { var t = out[0]; out[0] = out[i]; out[i] = t; break; }
      }
    }
    return out;
  }
  function wsSafeImgFrom(value, imagesMap) {
    if (!value) return '';
    if (typeof value === 'string') {
      if (imagesMap && Object.prototype.hasOwnProperty.call(imagesMap, value)) {
        var resolved = imagesMap[value];
        return isPicture(resolved) ? resolved : '';
      }
      if (isPicture(value)) return value;
      return '';
    }
    if (typeof value === 'object') {
      if (value.none === true) return '';
      var cand = value.src || value.dataUri || value.uri || '';
      return isPicture(cand) ? cand : '';
    }
    return '';
  }
  // Canonical single-story school handwriting strokes (sky y=0, midline y=50, base y=100, descender y=145).
  var WS_TRACE_STROKES = {
    a: 'E 22 75 22 25 -30 -390|M 44 50 L 44 100',
    b: 'M 0 0 L 0 100|E 22 75 22 25 180 540',
    c: 'E 22 75 22 25 -40 -320',
    d: 'E 22 75 22 25 -30 -390|M 44 0 L 44 100',
    e: 'M 2 75 L 44 75 E 22 75 22 25 0 -320',
    f: 'E 34 14 13 14 -20 -180 L 21 100|M 6 50 L 40 50',
    g: 'E 22 75 22 25 -30 -390|M 44 50 L 44 125 E 24 125 20 20 0 150',
    h: 'M 0 0 L 0 100|M 0 72 E 22 72 22 22 180 360 L 44 100',
    i: 'M 0 50 L 0 100|D 0 28',
    j: 'M 24 50 L 24 125 E 6 125 18 18 0 160|D 24 28',
    k: 'M 0 0 L 0 100|M 38 50 L 2 78 L 40 100',
    l: 'M 0 0 L 0 100',
    m: 'M 0 50 L 0 100|M 0 70 E 15 70 15 20 180 360 L 30 100|M 30 70 E 45 70 15 20 180 360 L 60 100',
    n: 'M 0 50 L 0 100|M 0 72 E 21 72 21 22 180 360 L 42 100',
    o: 'E 23 75 23 25 -70 -430',
    p: 'M 0 50 L 0 145|E 22 75 22 25 180 540',
    q: 'E 22 75 22 25 -30 -390|M 44 50 L 44 145',
    r: 'M 0 50 L 0 100|M 0 74 E 20 74 20 22 180 310',
    s: 'E 22 62.5 20 12.5 -20 -270 E 22 87.5 20 12.5 -90 160',
    t: 'M 16 14 L 16 100|M 0 50 L 34 50',
    u: 'M 0 50 L 0 78 E 21 78 21 22 180 0 L 42 50|M 42 50 L 42 100',
    v: 'M 0 50 L 22 100 L 44 50',
    w: 'M 0 50 L 15 100 L 30 50 L 45 100 L 60 50',
    x: 'M 0 50 L 42 100|M 42 50 L 0 100',
    y: 'M 0 50 L 22 100|M 44 50 L 8 145',
    z: 'M 0 50 L 42 50 L 0 100 L 42 100',
    A: 'M 30 0 L 0 100|M 30 0 L 60 100|M 11 64 L 49 64',
    B: 'M 0 0 L 0 100|M 0 0 L 24 0 E 24 24 22 24 -90 90 L 0 48|M 0 48 L 28 48 E 28 74 24 26 -90 90 L 0 100',
    C: 'E 45 50 45 50 -40 -320',
    D: 'M 0 0 L 0 100|M 0 0 L 16 0 E 16 50 40 50 -90 90 L 0 100',
    E: 'M 0 0 L 0 100|M 0 0 L 44 0|M 0 50 L 36 50|M 0 100 L 44 100',
    F: 'M 0 0 L 0 100|M 0 0 L 44 0|M 0 50 L 36 50',
    G: 'E 45 50 45 50 -40 -360 L 58 50',
    H: 'M 0 0 L 0 100|M 50 0 L 50 100|M 0 50 L 50 50',
    I: 'M 20 0 L 20 100|M 0 0 L 40 0|M 0 100 L 40 100',
    J: 'M 40 0 L 40 74 E 20 74 20 26 0 165',
    K: 'M 0 0 L 0 100|M 46 0 L 2 52 L 48 100',
    L: 'M 0 0 L 0 100 L 42 100',
    M: 'M 0 0 L 0 100|M 0 0 L 32 64 L 64 0 L 64 100',
    N: 'M 0 0 L 0 100|M 0 0 L 52 100 L 52 0',
    O: 'E 45 50 45 50 -90 -450',
    P: 'M 0 0 L 0 100|M 0 0 L 24 0 E 24 26 24 26 -90 90 L 0 52',
    Q: 'E 45 50 45 50 -90 -450|M 58 72 L 92 104',
    R: 'M 0 0 L 0 100|M 0 0 L 24 0 E 24 26 24 26 -90 90 L 0 52|M 24 52 L 50 100',
    S: 'E 42 25 38 25 -20 -270 E 42 75 38 25 -90 160',
    T: 'M 26 0 L 26 100|M 0 0 L 52 0',
    U: 'M 0 0 L 0 66 E 25 66 25 34 180 0 L 50 0',
    V: 'M 0 0 L 26 100 L 52 0',
    W: 'M 0 0 L 18 100 L 36 0 L 54 100 L 72 0',
    X: 'M 0 0 L 52 100|M 52 0 L 0 100',
    Y: 'M 0 0 L 26 50|M 52 0 L 26 50 L 26 100',
    Z: 'M 0 0 L 52 0 L 0 100 L 52 100'
  };

  function wsParseLetterStrokes(ch) {
    var spec = Object.prototype.hasOwnProperty.call(WS_TRACE_STROKES, ch) ? WS_TRACE_STROKES[ch] : '';
    if (!spec) return null;
    var rawStrokes = spec.split('|');
    var strokes = [];
    var minX = Infinity, maxX = -Infinity, maxY = 100;
    rawStrokes.forEach(function (part) {
      var toks = part.trim().split(/\s+/).filter(Boolean);
      var i = 0, pts = [], isDot = false, dotPt = null;
      while (i < toks.length) {
        var cmd = toks[i++];
        if (cmd === 'M' || cmd === 'L') {
          var px = Number(toks[i++]), py = Number(toks[i++]);
          if (Number.isFinite(px) && Number.isFinite(py)) pts.push([px, py]);
        } else if (cmd === 'E') {
          var cx = Number(toks[i++]), cy = Number(toks[i++]);
          var rx = Number(toks[i++]), ry = Number(toks[i++]);
          var a0 = Number(toks[i++]), a1 = Number(toks[i++]);
          if (Number.isFinite(cx) && Number.isFinite(cy) && Number.isFinite(rx) && Number.isFinite(ry) && Number.isFinite(a0) && Number.isFinite(a1)) {
            var steps = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 10));
            for (var s = 0; s <= steps; s++) {
              var ang = (a0 + (a1 - a0) * (s / steps)) * Math.PI / 180;
              var ex = cx + rx * Math.cos(ang);
              var ey = cy + ry * Math.sin(ang);
              if (!pts.length || Math.hypot(ex - pts[pts.length - 1][0], ey - pts[pts.length - 1][1]) > 0.4) {
                pts.push([ex, ey]);
              }
            }
          }
        } else if (cmd === 'D') {
          var dx = Number(toks[i++]), dy = Number(toks[i++]);
          if (Number.isFinite(dx) && Number.isFinite(dy)) {
            isDot = true;
            dotPt = [dx, dy];
          }
        }
      }
      if (isDot && dotPt) {
        minX = Math.min(minX, dotPt[0] - 4);
        maxX = Math.max(maxX, dotPt[0] + 4);
        maxY = Math.max(maxY, dotPt[1]);
        strokes.push({ dot: true, x: dotPt[0], y: dotPt[1] });
      } else if (pts.length >= 2) {
        pts.forEach(function (pt) {
          if (pt[0] < minX) minX = pt[0];
          if (pt[0] > maxX) maxX = pt[0];
          if (pt[1] > maxY) maxY = pt[1];
        });
        strokes.push({ dot: false, pts: pts });
      }
    });
    if (!strokes.length || !Number.isFinite(minX)) return null;
    return { strokes: strokes, minX: minX, maxX: maxX, hasDescender: maxY > 106 };
  }

  function wsLetterStrokeCue(letter) {
    var ch = String(letter || '').trim().charAt(0);
    if (!ch) return '';
    var parsed = wsParseLetterStrokes(ch);
    if (!parsed) return 'Trace the guide letters along the lines, then write ' + ch + ' on your own.';
    var n = parsed.strokes.length;
    var first = parsed.strokes[0];
    var dirHint = 'follow the arrow';
    if (first && !first.dot && first.pts.length >= 2) {
      var p0 = first.pts[0];
      var p1 = first.pts[Math.min(first.pts.length - 1, 3)];
      var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      if (dy > Math.abs(dx) * 1.4 && dy > 6) dirHint = 'pull straight down';
      else if (dx > Math.abs(dy) * 1.4 && dx > 6) dirHint = 'go left to right';
      else if (dx < -4 && dy <= 10) dirHint = 'curve left and around';
      else if (dy > 4 && dx < -3) dirHint = 'slant down left';
      else if (dy > 4 && dx > 3) dirHint = 'slant down right';
    }
    if (n === 1) return '1 stroke: Start at dot 1 and ' + dirHint + '.';
    return n + ' strokes: Start at dot 1 (' + dirHint + '), then follow dots 2' + (n > 2 ? ' to ' + n : '') + ' in order.';
  }

  function buildLetterTracingStripSvg(letter, options) {
    var ch = String(letter || 'A').trim().charAt(0) || 'A';
    var opts = options && typeof options === 'object' ? options : {};
    var scaffolded = opts.scaffolded !== false;
    var standalone = !!opts.standalone;
    var parsed = wsParseLetterStrokes(ch);
    var hasDesc = !!(parsed && parsed.hasDescender);
    var W = 600;
    var topY = 18;
    var H = hasDesc ? 174 : 134;
    var nsAttr = standalone ? (' xmlns="ht' + 'tp:' + '/' + '/www.' + 'w3.org/2000/svg"') : '';
    var out = [
      '<svg' + nsAttr + ' class="ws-trace-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" focusable="false" aria-label="Primary handwriting strip for letter ' + wsEsc(ch) + '">',
      '<title>Trace letter ' + wsEsc(ch) + (parsed ? ' (' + parsed.strokes.length + (parsed.strokes.length === 1 ? ' stroke' : ' strokes') + ')' : '') + '</title>',
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#ffffff"/>',
      // Sky line, dashed midline, solid baseline (+ optional descender rule)
      '<line x1="8" y1="' + topY + '" x2="' + (W - 8) + '" y2="' + topY + '" stroke="#000000" stroke-width="1.6"/>',
      '<line x1="8" y1="' + (topY + 50) + '" x2="' + (W - 8) + '" y2="' + (topY + 50) + '" stroke="#707070" stroke-width="1.2" stroke-dasharray="6 5"/>',
      '<line x1="8" y1="' + (topY + 100) + '" x2="' + (W - 8) + '" y2="' + (topY + 100) + '" stroke="#000000" stroke-width="1.9"/>'
    ];
    if (hasDesc) {
      out.push('<line x1="8" y1="' + (topY + 142) + '" x2="' + (W - 8) + '" y2="' + (topY + 142) + '" stroke="#999999" stroke-width="1" stroke-dasharray="3 4"/>');
    }

    var slots = 5;
    var padX = 18;
    var slotW = (W - padX * 2) / slots;

    if (!parsed) {
      // Fallback for non-ASCII / digit characters
      for (var fi = 0; fi < (scaffolded ? 3 : 2); fi++) {
        var fx = (padX + slotW * (fi + 0.5)).toFixed(1);
        var isModel = fi === 0;
        out.push('<text x="' + fx + '" y="' + (topY + 94) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="94" '
          + (isModel ? 'fill="#000000"' : 'fill="none" stroke="#767676" stroke-width="2" stroke-dasharray="5 4"')
          + '>' + wsEsc(ch) + '</text>');
      }
      out.push('</svg>');
      return out.join('');
    }

    var midGlyphX = (parsed.minX + parsed.maxX) / 2;
    var glyphSpan = Math.max(1, parsed.maxX - parsed.minX);
    var scale = glyphSpan > 78 ? (78 / glyphSpan) : 1;

    function mapPt(pt, cxSlot) {
      return [
        cxSlot + (pt[0] - midGlyphX) * scale,
        topY + pt[1] * scale + (1 - scale) * 100
      ];
    }
    function pathD(pts, cxSlot) {
      var segs = [];
      for (var i = 0; i < pts.length; i++) {
        var mp = mapPt(pts[i], cxSlot);
        segs.push((i === 0 ? 'M ' : 'L ') + mp[0].toFixed(1) + ' ' + mp[1].toFixed(1));
      }
      return segs.join(' ');
    }
    function arrowAt(pts, cxSlot) {
      if (pts.length < 2) return '';
      var mapped = pts.map(function (pt) { return mapPt(pt, cxSlot); });
      var totalLen = 0;
      for (var i = 1; i < mapped.length; i++) {
        totalLen += Math.hypot(mapped[i][0] - mapped[i - 1][0], mapped[i][1] - mapped[i - 1][1]);
      }
      if (totalLen < 12) return '';
      var target = Math.min(20, Math.max(11, totalLen * 0.32));
      var acc = 0, ax = mapped[0][0], ay = mapped[0][1], ux = 0, uy = 1;
      for (var j = 1; j < mapped.length; j++) {
        var dx = mapped[j][0] - mapped[j - 1][0];
        var dy = mapped[j][1] - mapped[j - 1][1];
        var segLen = Math.hypot(dx, dy);
        if (segLen < 0.01) continue;
        if (acc + segLen >= target || j === mapped.length - 1) {
          var t = Math.max(0, Math.min(1, (target - acc) / segLen));
          ax = mapped[j - 1][0] + dx * t;
          ay = mapped[j - 1][1] + dy * t;
          ux = dx / segLen;
          uy = dy / segLen;
          break;
        }
        acc += segLen;
      }
      var tipX = ax + ux * 6.5, tipY = ay + uy * 6.5;
      var baseX = ax - ux * 3.5, baseY = ay - uy * 3.5;
      var px = -uy * 4.8, py = ux * 4.8;
      return '<polygon points="'
        + tipX.toFixed(1) + ',' + tipY.toFixed(1) + ' '
        + (baseX + px).toFixed(1) + ',' + (baseY + py).toFixed(1) + ' '
        + (baseX - px).toFixed(1) + ',' + (baseY - py).toFixed(1)
        + '" fill="#000000" stroke="#ffffff" stroke-width="0.9"/>';
    }

    var guideCount = scaffolded ? 2 : 1;
    var firstStroke = parsed.strokes[0];
    var startOrigin = firstStroke.dot ? [firstStroke.x, firstStroke.y] : firstStroke.pts[0];

    for (var si = 0; si < slots; si++) {
      var cxSlot = padX + slotW * (si + 0.5);
      if (si === 0) {
        // Slot 1: Solid model letter with numbered stroke start dots and direction arrows
        parsed.strokes.forEach(function (st) {
          if (st.dot) {
            var dp = mapPt([st.x, st.y], cxSlot);
            out.push('<circle cx="' + dp[0].toFixed(1) + '" cy="' + dp[1].toFixed(1) + '" r="4.5" fill="#000000"/>');
          } else {
            out.push('<path d="' + pathD(st.pts, cxSlot) + '" fill="none" stroke="#000000" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>');
          }
        });
        // Stroke badges & directional arrows on model
        parsed.strokes.forEach(function (st, sIdx) {
          if (!scaffolded && sIdx > 0) return;
          var sp = st.dot ? mapPt([st.x, st.y], cxSlot) : mapPt(st.pts[0], cxSlot);
          if (!st.dot && scaffolded) {
            var arr = arrowAt(st.pts, cxSlot);
            if (arr) out.push(arr);
          }
          var badgeR = scaffolded ? 8 : 5;
          out.push('<circle cx="' + sp[0].toFixed(1) + '" cy="' + sp[1].toFixed(1) + '" r="' + badgeR + '" fill="#000000" stroke="#ffffff" stroke-width="1.6"/>');
          if (scaffolded) {
            out.push('<text x="' + sp[0].toFixed(1) + '" y="' + (sp[1] + 3.6).toFixed(1) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="10.5" font-weight="700" fill="#ffffff">' + (sIdx + 1) + '</text>');
          }
        });
      } else if (si <= guideCount) {
        // Dashed tracing guide letter(s) with start dot
        parsed.strokes.forEach(function (st) {
          if (st.dot) {
            var gdp = mapPt([st.x, st.y], cxSlot);
            out.push('<circle cx="' + gdp[0].toFixed(1) + '" cy="' + gdp[1].toFixed(1) + '" r="4.2" fill="none" stroke="#767676" stroke-width="2" stroke-dasharray="3 2"/>');
          } else {
            out.push('<path d="' + pathD(st.pts, cxSlot) + '" fill="none" stroke="#767676" stroke-width="4.4" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round"/>');
          }
        });
        var gs = mapPt(startOrigin, cxSlot);
        out.push('<circle cx="' + gs[0].toFixed(1) + '" cy="' + gs[1].toFixed(1) + '" r="4.2" fill="#ffffff" stroke="#000000" stroke-width="1.8"/>');
        out.push('<circle cx="' + gs[0].toFixed(1) + '" cy="' + gs[1].toFixed(1) + '" r="1.6" fill="#000000"/>');
      } else {
        // Independent writing slot: clean starting dot on primary rules
        var indPt = mapPt(startOrigin, cxSlot);
        out.push('<circle cx="' + indPt[0].toFixed(1) + '" cy="' + indPt[1].toFixed(1) + '" r="3.4" fill="#444444"/>');
      }
    }

    out.push('</svg>');
    return out.join('');
  }

  function wsSynthesizeItem(activity, rawEntry, idx, allWords, ctx) {
    var entry = typeof rawEntry === 'string' ? { word: rawEntry } : (rawEntry && typeof rawEntry === 'object' ? rawEntry : {});
    var word = String(entry.word || entry.targetWord || entry.term || entry.printed || entry.target || '').trim();
    var board = entry.activityItems && entry.activityItems[activity] && typeof entry.activityItems[activity] === 'object'
      ? entry.activityItems[activity] : null;
    var phonemes = wsResolvePhonemes(word, entry, ctx);
    var graphemes = wsResolveGraphemes(word, entry, phonemes, ctx);
    var base = Object.assign({}, board || {}, entry, { word: word, phonemes: phonemes, graphemes: graphemes });
    var low = word.toLowerCase();

    if (activity === 'mapping') {
      var rawSpans = Array.isArray(base.spans) && base.spans.length ? base.spans : (Array.isArray(base.chipSpans) && base.chipSpans.length ? base.chipSpans : null);
      var spans = rawSpans ? rawSpans.map(function (s) { return Math.max(1, Math.min(4, Math.round(Number(s) || 1))); }) : null;
      var soundCount = spans ? spans.reduce(function (a, b) { return a + b; }, 0) : (phonemes.length || graphemes.length || low.length || 3);
      var bank = Array.isArray(base.chips) && base.chips.length
        ? base.chips.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean)
        : (Array.isArray(base.chipOrder) && base.chipOrder.length
            ? base.chipOrder.map(function (c) { return String((c && c.text) || ''); }).filter(Boolean)
            : wsShuffle(graphemes.length ? graphemes : low.split(''), 'map|' + low));
      bank = wsEnsureNotSpelled(bank, word);
      return { word: word, phonemes: phonemes, graphemes: graphemes, spans: spans, soundCount: Math.max(1, soundCount), bank: bank, item: base };
    }
    if (activity === 'missing_letter') {
      var lettersArr = Array.isArray(base.letters) && base.letters.length ? base.letters.slice() : null;
      var hiddenIndex = Number.isInteger(base.hiddenIndex) && base.hiddenIndex >= 0 && base.hiddenIndex < word.length
        ? base.hiddenIndex : (word.length > 2 ? 1 : 0);
      var correctLetter = String(base.correctLetter || (lettersArr ? base.target : '') || word.charAt(hiddenIndex) || '').toLowerCase();
      if (!lettersArr) {
        lettersArr = word.split('');
        if (lettersArr.length) lettersArr[hiddenIndex] = '';
      }
      var opts = Array.isArray(base.options) && base.options.length ? base.options.map(String) : [];
      if (!opts.length && correctLetter) {
        var isVowel = 'aeiou'.indexOf(correctLetter) >= 0;
        var pool = (isVowel ? 'aeiou' : 'bcdfghjklmnprstvwz').split('').filter(function (c) { return c !== correctLetter; });
        opts = wsShuffle([correctLetter].concat(wsShuffle(pool, 'ml|' + low).slice(0, 3)), 'mlo|' + low);
      }
      if (base.capital) opts = opts.map(function (c) { return c.toUpperCase(); });
      return { word: word, letters: lettersArr, hiddenIndex: hiddenIndex, correctLetter: base.capital ? correctLetter.toUpperCase() : correctLetter, choices: opts, item: base };
    }
    if (activity === 'word_scramble') {
      var tiles = Array.isArray(base.letters) && base.letters.length ? base.letters.map(String) : wsScrambleLetters(word);
      if (tiles.length > 1 && tiles.join('').toLowerCase() === low) tiles = wsScrambleLetters(word);
      return { word: word, tiles: tiles, item: base };
    }
    if (activity === 'counting') {
      var cnt = Number(base.answer) || Number(base.target) || Number(base.phonemeCount) || phonemes.length || 3;
      var maxBubble = Math.max(6, Math.min(10, cnt >= 6 ? cnt + 1 : 6));
      var vals = [];
      for (var ci = 1; ci <= maxBubble; ci++) vals.push(String(ci));
      if (cnt >= 11) vals.push('11+');
      return { word: word, phonemes: phonemes, answer: cnt >= 11 ? '11+' : String(cnt), values: vals, item: base };
    }
    if (activity === 'isolation') {
      var pos = Number.isInteger(base.position) && base.position >= 0 ? base.position : 0;
      var posName = base.positionName || (pos === 0 ? 'beginning' : (phonemes.length > 1 && pos === phonemes.length - 1 ? 'ending' : (pos === 1 && phonemes.length === 3 ? 'middle' : (WS_ORDINALS[pos] || (pos + 1) + 'th'))));
      if (posName === 'first') posName = 'beginning';
      if (posName === 'last') posName = 'ending';
      var correct = String(base.correctSound || (typeof base.target === 'string' && base.target !== word ? base.target : '') || phonemes[pos] || phonemes[0] || low.charAt(0));
      var rawChoices = Array.isArray(base.choices) && base.choices.length
        ? base.choices.map(function (c) { return typeof c === 'string' ? c : String((c && (c.label || c.text)) || ''); }).filter(Boolean)
        : (Array.isArray(base.options) && base.options.length ? base.options.map(String) : []);
      if (!rawChoices.length) {
        var isoPool = ['s', 'm', 't', 'p', 'k', 'n', 'b', 'd', 'a', 'e', 'i', 'o', 'u', 'sh', 'ch'].filter(function (s) { return s !== correct; });
        rawChoices = wsShuffle([correct].concat(wsShuffle(isoPool, 'iso|' + low).slice(0, 3)), 'isoo|' + low);
      }
      return { word: word, position: pos, positionName: posName, correctSound: correct, choices: rawChoices, item: base };
    }
    if (activity === 'segmentation') {
      var segSounds = phonemes.length ? phonemes : wsEstimatePhonemes(low);
      var segChips = Array.isArray(base.chips) && base.chips.length
        ? base.chips.map(function (c) { return typeof c === 'string' ? c : String((c && (c.label || c.phoneme || c.text)) || ''); }).filter(Boolean)
        : [];
      return { word: word, sounds: segSounds, slotCount: Number(base.slotCount) || segSounds.length || 3, chips: segChips, item: base };
    }
    if (activity === 'blending') {
      var blendSounds = phonemes.length ? phonemes : wsEstimatePhonemes(low);
      var blendChoices = Array.isArray(base.choices) && base.choices.length
        ? base.choices.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean)
        : (Array.isArray(base.options) && base.options.length ? base.options.map(String) : []);
      return { word: word, sounds: blendSounds, choices: blendChoices, item: base };
    }
    if (activity === 'rhyming') {
      var answer = String(base.answer || (typeof base.target === 'string' && base.target.toLowerCase() !== low ? base.target : '') || base.rhymeWord || (Array.isArray(base.rhymes) && base.rhymes[0]) || '');
      var rChoices = Array.isArray(base.choices) && base.choices.length
        ? base.choices.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean)
        : (Array.isArray(base.options) && base.options.length ? base.options.map(String) : []);
      if (!rChoices.length) {
        var rime = wsRimeOf(low);
        var guessRhyme = answer || (low.charAt(0) === 'b' ? 'm' : 'b') + rime;
        if (!answer) answer = guessRhyme;
        var others = allWords.filter(function (w) { return w.toLowerCase() !== low && w.toLowerCase() !== answer.toLowerCase(); }).slice(0, 3);
        var fillers = ['dog', 'sun', 'bed', 'map'].filter(function (w) { return w !== low && w !== answer.toLowerCase() && others.indexOf(w) < 0; });
        rChoices = wsShuffle([answer].concat(others, fillers).slice(0, 4), 'rhy|' + low);
      }
      return { word: word, answer: answer || rChoices[0] || '', choices: rChoices, item: base };
    }
    if (activity === 'word_families') {
      var rimeVal = String(base.rime || base.familyEnding || wsRimeOf(low)).replace(/^-/, '');
      var wfChips = Array.isArray(base.chips) && base.chips.length
        ? base.chips.map(function (c) { return typeof c === 'string' ? { text: c, member: c.toLowerCase().slice(-rimeVal.length) === rimeVal } : { text: String(c.text || ''), member: !!c.member }; }).filter(function (c) { return c.text; })
        : [];
      if (!wfChips.length) {
        var mem = (Array.isArray(base.options) ? base.options : Array.isArray(base.familyMembers) ? base.familyMembers : []).map(String).filter(Boolean);
        var dis = (Array.isArray(base.distractors) ? base.distractors : allWords.filter(function (w) { return w.toLowerCase() !== low && w.toLowerCase().slice(-rimeVal.length) !== rimeVal; }).slice(0, 2)).map(String).filter(Boolean);
        wfChips = wsShuffle(
          mem.map(function (t) { return { text: t, member: true }; }).concat(dis.map(function (t) { return { text: t, member: false }; })),
          'wf|' + low
        );
      }
      var wfMembers = wfChips.filter(function (c) { return c.member; }).map(function (c) { return c.text; });
      return { word: word, rime: rimeVal, chips: wfChips, members: wfMembers, item: base };
    }
    if (activity === 'sound_sort') {
      var sortMode = base.mode === 'last' ? 'last' : 'first';
      var sortSound = String(base.sound || base.targetChar || (sortMode === 'last' ? phonemes[phonemes.length - 1] : phonemes[0]) || low.charAt(0));
      var sortChips = Array.isArray(base.chips) && base.chips.length
        ? base.chips.map(function (c) { return typeof c === 'string' ? { text: c, member: true } : { text: String(c.text || ''), member: !!c.member }; }).filter(function (c) { return c.text; })
        : [];
      if (!sortChips.length) {
        var sMem = (Array.isArray(base.options) ? base.options : [word]).map(String).filter(Boolean);
        var sDis = (Array.isArray(base.distractors) ? base.distractors : allWords.filter(function (w) { return w.toLowerCase() !== low; }).slice(0, 2)).map(String).filter(Boolean);
        sortChips = wsShuffle(
          sMem.map(function (t) { return { text: t, member: true }; }).concat(sDis.map(function (t) { return { text: t, member: false }; })),
          'ss|' + low
        );
      }
      return { word: word, mode: sortMode, sound: sortSound, chips: sortChips, item: base };
    }
    if (activity === 'letter_tracing') {
      var firstLetter = String(base.letter || word.charAt(0) || 'a').trim().charAt(0) || 'a';
      var rawParts = Array.isArray(base.parts) && base.parts.length ? base.parts : null;
      var traceCase = base.cases || (ctx && ctx.tracing) || 'both';
      var parts = rawParts
        ? rawParts.map(function (p) { return { letter: String(p.letter || firstLetter), kind: String(p.kind || '') }; })
        : (traceCase === 'capital'
            ? [{ letter: firstLetter.toUpperCase(), kind: 'capital' }]
            : traceCase === 'lowercase'
              ? [{ letter: firstLetter.toLowerCase(), kind: 'lowercase' }]
              : [{ letter: firstLetter.toUpperCase(), kind: 'capital' }, { letter: firstLetter.toLowerCase(), kind: 'lowercase' }]);
      return { word: word, letter: firstLetter, parts: parts, item: base };
    }
    if (activity === 'orthography' || activity === 'spelling_bee') {
      var bankLetters = Array.isArray(base.letterBank) && base.letterBank.length ? base.letterBank.map(String) : null;
      return { word: word, phonemes: phonemes, soundCount: phonemes.length || low.length || 3, letterBank: bankLetters, lengthHint: !!base.lengthHint, item: base };
    }
    if (activity === 'syllable_counting') {
      var syls = Array.isArray(base.syllables) && base.syllables.length ? base.syllables.map(String) : (wsLookupSyllables(word, ctx && ctx.syllablesSrc) || wsEstimateSyllables(word));
      var sylCount = Number(base.count) || Number(base.answer) || Number(base.target) || syls.length || 1;
      var maxSyl = Math.max(5, Math.min(8, sylCount + 1));
      var sylVals = [];
      for (var si = 1; si <= maxSyl; si++) sylVals.push(String(si));
      return { word: word, syllables: syls, count: sylCount, values: sylVals, item: base };
    }
    if (activity === 'syllable_blending') {
      var sbSyls = Array.isArray(base.syllables) && base.syllables.length ? base.syllables.map(String)
        : (Array.isArray(base.units) && base.units.length ? base.units.map(function (u) { return String((u && u.text) || u || ''); }).filter(Boolean)
          : (wsLookupSyllables(word, ctx && ctx.syllablesSrc) || wsEstimateSyllables(word)));
      var sbChoices = Array.isArray(base.choices) && base.choices.length
        ? base.choices.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean)
        : (Array.isArray(base.options) && base.options.length ? base.options.map(String) : []);
      return { word: word, syllables: sbSyls, choices: sbChoices, item: base };
    }
    if (activity === 'manipulation') {
      var task = base.task || base.manipulationTask || {};
      var mAnswer = String(base.answer || task.answer || (typeof base.target === 'string' && base.target.toLowerCase() !== low ? base.target : '') || (low.length > 2 ? low.slice(1) : word));
      var mPrompt = String(base.instructionText || task.instruction || ('Say "' + word + '". Now say it without the first sound.'));
      var mChoices = Array.isArray(base.choices) && base.choices.length
        ? base.choices.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean)
        : (Array.isArray(base.options) && base.options.length ? base.options.map(String) : []);
      return { word: word, prompt: mPrompt, answer: mAnswer, choices: mChoices, item: base };
    }
    if (activity === 'decoding') {
      var dChoices = Array.isArray(base.choices) && base.choices.length
        ? base.choices.map(function (c) { return typeof c === 'string' ? { text: c, image: '' } : { text: String(c.text || c.label || ''), image: c.image || '' }; }).filter(function (c) { return c.text; })
        : [];
      return { word: String(base.printed || word), choices: dChoices, item: base };
    }
    if (activity === 'read_sentence') {
      var rsAns = String(base.answer || word);
      var before = base.before != null ? String(base.before) : '';
      var after = base.after != null ? String(base.after) : '';
      if (!before && !after) {
        var sent = String(base.sentence || base.example || ('I see a ' + word + '.'));
        var reW = new RegExp('\\b' + rsAns.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        var idxM = sent.search(reW);
        if (idxM >= 0) { before = sent.slice(0, idxM); after = sent.slice(idxM + rsAns.length); }
        else { before = sent + ' '; after = '.'; }
      }
      var rsOpts = Array.isArray(base.options) && base.options.length
        ? base.options.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean)
        : (Array.isArray(base.choices) ? base.choices.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean) : [rsAns]);
      return { word: word, before: before, after: after, answer: rsAns, options: rsOpts, item: base };
    }
    if (activity === 'read_passage') {
      var rawLines = Array.isArray(base.lines) && base.lines.length ? base.lines
        : (Array.isArray(base.story) && base.story.length ? base.story
          : (typeof base.story === 'string' && base.story.trim() ? base.story.trim().split(/\r?\n/) : ['Read a short sentence using the word ' + word + '.']));
      var rpLines = rawLines.map(function (ln) {
        if (typeof ln === 'string') return { text: ln };
        if (ln && typeof ln === 'object') {
          if (ln.before != null || ln.after != null) return { before: String(ln.before || ''), after: String(ln.after || '') };
          return { text: String(ln.text || '') };
        }
        return { text: '' };
      }).filter(function (ln) { return ln.text || ln.before || ln.after; });
      var rpOpts = Array.isArray(base.options) && base.options.length
        ? base.options.map(function (c) { return typeof c === 'string' ? c : String((c && (c.text || c.label)) || ''); }).filter(Boolean)
        : [];
      return { word: word, lines: rpLines, options: rpOpts, answer: String(base.answer || base.target || word), item: base };
    }
    if (activity === 'sentence_match') {
      var smSentence = String(base.sentence || base.prompt || ('I see a ' + (word || 'picture') + '.')).trim();
      var smSeq = Array.isArray(base.sequence) && base.sequence.length
        ? base.sequence.map(function (w) { return String(w == null ? '' : w).trim(); }).filter(Boolean)
        : (word ? [word] : []);
      var smExtras = Array.isArray(base.extras)
        ? base.extras.map(function (w) { return String(w == null ? '' : w).trim(); }).filter(Boolean)
        : [];
      var rawTiles = Array.isArray(base.tiles) && base.tiles.length
        ? base.tiles
        : (Array.isArray(base.choices) && base.choices.length
          ? base.choices
          : wsShuffle(smSeq.concat(smExtras), 'sm|' + low + '|' + smSentence));
      var smTiles = rawTiles.map(function (c) {
        if (typeof c === 'string') return { text: c.trim(), image: '' };
        return { text: String((c && (c.text || c.label || c.word)) || '').trim(), image: (c && (c.image || c.pictureUri || c.uri)) || '' };
      }).filter(function (c) { return c.text; });
      return {
        word: word || smSeq[0] || smSentence,
        sentence: smSentence,
        sequence: smSeq,
        extras: smExtras,
        tiles: smTiles,
        choices: smTiles,
        answer: smSeq.join(', '),
        item: base
      };
    }
    return { word: word, item: base };
  }

  function buildSoundSortBoards(items) {
    var byCat = Object.create(null), orderCats = [];
    items.forEach(function (it) {
      var key = it.mode + '|' + it.sound.toLowerCase();
      if (!byCat[key]) {
        byCat[key] = { key: key, mode: it.mode, sound: it.sound, anchor: it.word, members: [], distractors: [] };
        orderCats.push(key);
      }
      var cat = byCat[key];
      (it.chips || []).forEach(function (ch) {
        var bucket = ch.member ? cat.members : cat.distractors;
        if (bucket.indexOf(ch.text) < 0) bucket.push(ch.text);
      });
    });
    var boards = [];
    if (orderCats.length === 1) {
      var sole = byCat[orderCats[0]];
      var prep = sole.mode === 'last' ? 'Ends with ' : 'Starts with ';
      var neg = sole.mode === 'last' ? 'Does not end with ' : 'Does not start with ';
      var bank = wsShuffle(sole.members.concat(sole.distractors), 'sort1|' + sole.key);
      boards.push({
        columns: [
          { heading: prep + wsSoundLabel(sole.sound) + (sole.anchor ? ' (like ' + sole.anchor + ')' : ''), words: sole.members.slice() },
          { heading: neg + wsSoundLabel(sole.sound), words: sole.distractors.slice() }
        ],
        bank: bank
      });
    } else {
      for (var i = 0; i < orderCats.length; ) {
        var rem = orderCats.length - i;
        var take = rem === 4 ? 2 : Math.min(3, rem);
        var slice = orderCats.slice(i, i + take);
        var cols = [], bankWords = [], seenW = Object.create(null);
        slice.forEach(function (k) {
          var c = byCat[k];
          var prep2 = c.mode === 'last' ? 'Ends with ' : 'Starts with ';
          var ws = c.members.length ? c.members.slice() : (c.anchor ? [c.anchor] : []);
          cols.push({ heading: prep2 + wsSoundLabel(c.sound) + (c.anchor ? ' (like ' + c.anchor + ')' : ''), words: ws });
          ws.forEach(function (w) { if (!seenW[w.toLowerCase()]) { seenW[w.toLowerCase()] = true; bankWords.push(w); } });
        });
        boards.push({ columns: cols, bank: wsShuffle(bankWords, 'sortm|' + slice.join(',')) });
        i += take;
      }
    }
    return boards;
  }

  // ---------------------------------------------------------------------------
  // Shared Worksheet Customizer helpers (Word Sounds, Vocabulary, Read-Along)
  // ---------------------------------------------------------------------------
  function wsNormalizeDensity(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase();
    return s === 'compact' || s === 'primary' ? s : 'standard';
  }
  function wsToBoolMap(raw) {
    var out = Object.create(null);
    if (!raw) return out;
    if (Array.isArray(raw)) {
      raw.forEach(function (k) {
        var s = String(k == null ? '' : k).trim();
        if (s && s !== '__proto__' && s !== 'constructor' && s !== 'prototype') out[s] = true;
      });
      return out;
    }
    if (typeof raw === 'object') {
      Object.keys(raw).forEach(function (k) {
        if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && raw[k]) out[k] = true;
      });
    }
    return out;
  }
  function wsMergeBoolMaps() {
    var out = Object.create(null);
    for (var i = 0; i < arguments.length; i++) {
      var m = wsToBoolMap(arguments[i]);
      Object.keys(m).forEach(function (k) { out[k] = true; });
    }
    return out;
  }
  function wsNormalizeOverrides(raw) {
    var out = Object.create(null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var v = raw[k];
      if (!v || typeof v !== 'object') return;
      var entry = {};
      if (typeof v.heading === 'string') entry.heading = v.heading;
      else if (typeof v.label === 'string') entry.heading = v.label;
      else if (typeof v.title === 'string') entry.heading = v.title;
      if (typeof v.directions === 'string') entry.directions = v.directions;
      if (entry.heading !== undefined || entry.directions !== undefined) out[k] = entry;
    });
    return out;
  }
  function wsMergeOverrides() {
    var out = Object.create(null);
    for (var i = 0; i < arguments.length; i++) {
      var ov = wsNormalizeOverrides(arguments[i]);
      Object.keys(ov).forEach(function (k) {
        out[k] = Object.assign({}, out[k] || {}, ov[k]);
      });
    }
    return out;
  }
  function wsNormalizeItemOrder(raw) {
    var out = Object.create(null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    var keys = Object.keys(raw);
    var added = 0;
    for (var i = 0; i < keys.length && added < 32; i++) {
      var k = String(keys[i] == null ? '' : keys[i]).trim();
      if (!k || k.length > 64 || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      var arr = raw[keys[i]];
      if (!Array.isArray(arr) || !arr.length) continue;
      var seen = Object.create(null);
      var clean = [];
      for (var j = 0; j < arr.length && clean.length < 200; j++) {
        var n = Math.floor(Number(arr[j]));
        if (!isFinite(n) || n < 0 || n >= 500 || seen[n]) continue;
        seen[n] = true;
        clean.push(n);
      }
      if (clean.length) {
        out[k] = clean;
        added++;
      }
    }
    return out;
  }
  function wsMergeItemOrders() {
    var out = Object.create(null);
    for (var i = 0; i < arguments.length; i++) {
      var m = wsNormalizeItemOrder(arguments[i]);
      Object.keys(m).forEach(function (k) { out[k] = m[k].slice(); });
    }
    return out;
  }
  function wsApplyItemOrder(items, itemOrder, secKey, altKey) {
    var list = Array.isArray(items) ? items : [];
    if (list.length < 2 || !itemOrder || typeof itemOrder !== 'object') return list.slice();
    var order = (secKey && Array.isArray(itemOrder[secKey]) && itemOrder[secKey].length)
      ? itemOrder[secKey]
      : ((altKey && Array.isArray(itemOrder[altKey]) && itemOrder[altKey].length) ? itemOrder[altKey] : null);
    if (!order) return list.slice();
    var byOrig = Object.create(null);
    list.forEach(function (it, idx) {
      var oid = it && typeof it.origIndex === 'number' ? it.origIndex : idx;
      byOrig[oid] = it;
    });
    var used = Object.create(null);
    var out = [];
    order.forEach(function (oid) {
      if (byOrig[oid] && !used[oid]) {
        used[oid] = true;
        out.push(byOrig[oid]);
      }
    });
    list.forEach(function (it, idx) {
      var oid = it && typeof it.origIndex === 'number' ? it.origIndex : idx;
      if (!used[oid]) {
        used[oid] = true;
        out.push(it);
      }
    });
    return out;
  }
  function wsNormalizeItemTextOverrides(raw) {
    var out = Object.create(null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    var keys = Object.keys(raw);
    var added = 0;
    for (var i = 0; i < keys.length && added < 200; i++) {
      var k = String(keys[i] == null ? '' : keys[i]).trim();
      if (!k || k.length > 96 || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (typeof raw[keys[i]] !== 'string') continue;
      var val = String(raw[keys[i]]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
      if (val.length > 240) val = val.slice(0, 240).trim();
      if (val) {
        out[k] = val;
        added++;
      }
    }
    return out;
  }
  function wsMergeItemTextOverrides() {
    var out = Object.create(null);
    for (var i = 0; i < arguments.length; i++) {
      var m = wsNormalizeItemTextOverrides(arguments[i]);
      Object.keys(m).forEach(function (k) { out[k] = m[k]; });
    }
    return out;
  }
  function wsItemTextOverride(map, key, altKey) {
    if (!map || typeof map !== 'object') return '';
    if (key && typeof map[key] === 'string' && map[key].trim()) return map[key].trim();
    if (altKey && typeof map[altKey] === 'string' && map[altKey].trim()) return map[altKey].trim();
    return '';
  }
  function wsDefaultItemPrompt(activity, it) {
    if (!it || typeof it !== 'object') return '';
    if (activity === 'isolation') return 'What is the ' + String(it.positionName || 'target') + ' sound in ' + String(it.word || '') + '?';
    if (activity === 'rhyming') return 'Circle the word that rhymes with ' + String(it.word || '') + ':';
    if (activity === 'word_families') return 'Word family: -' + String(it.rime || '') + ' (like ' + String(it.word || '') + ')';
    if (activity === 'letter_tracing') {
      var letters = (it.parts || []).map(function (p) { return p.letter; }).join(' and ');
      return 'Trace ' + letters + ' (for ' + String(it.word || '') + ')';
    }
    if (activity === 'orthography' || activity === 'spelling_bee') return 'Listen to your teacher and write the word:';
    if (activity === 'manipulation') return String(it.prompt || '');
    if (activity === 'read_sentence') return String(it.before || '') + '___' + String(it.after || '');
    if (activity === 'mapping') return 'Listen and write each sound in a box:';
    if (activity === 'word_scramble') return 'Unscramble the letters:';
    if (activity === 'read_passage') return 'Read the story:';
    if (activity === 'sentence_match') return String(it.sentence || '');
    return '';
  }
  function wsCreateDefaultCustom(baseTitle) {
    return {
      title: String(baseTitle == null ? '' : baseTitle).trim(),
      subtitle: '',
      headerFields: { classPeriod: false, score: false },
      density: 'standard',
      form: 'A',
      formSeed: '',
      easier: false,
      fontFamily: 'arial',
      pageSize: 'letter',
      bilingualLang: '',
      selfReflection: false,
      hiddenSections: Object.create(null),
      hiddenItems: Object.create(null),
      sectionOverrides: Object.create(null),
      itemOrder: Object.create(null),
      itemTextOverrides: Object.create(null)
    };
  }
  function wsCloneCustom(cust) {
    var c = cust && typeof cust === 'object' ? cust : wsCreateDefaultCustom('');
    return {
      title: String(c.title || '').trim(),
      subtitle: String(c.subtitle || '').trim(),
      headerFields: {
        classPeriod: !!(c.headerFields && c.headerFields.classPeriod),
        score: !!(c.headerFields && c.headerFields.score)
      },
      density: wsNormalizeDensity(c.density),
      form: wsNormalizeForm(c.form),
      formSeed: String(c.formSeed == null ? '' : c.formSeed).trim(),
      easier: !!c.easier,
      fontFamily: wsNormalizeFontFamily(c.fontFamily),
      pageSize: wsNormalizePageSize(c.pageSize),
      bilingualLang: wsNormalizeBilingualLang(c.bilingualLang),
      selfReflection: !!c.selfReflection,
      hiddenSections: wsToBoolMap(c.hiddenSections),
      hiddenItems: wsToBoolMap(c.hiddenItems),
      sectionOverrides: wsNormalizeOverrides(c.sectionOverrides),
      itemOrder: wsNormalizeItemOrder(c.itemOrder),
      itemTextOverrides: wsNormalizeItemTextOverrides(c.itemTextOverrides)
    };
  }
  var WS_SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function wsReadSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var ls = (root && root.localStorage) || (typeof window !== 'undefined' && window.localStorage) || null;
      if (!ls || typeof ls.getItem !== 'function') return empty;
      var raw = ls.getItem(WS_SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var frmRaw = typeof parsed.form === 'string' ? parsed.form.trim().toLowerCase() : '';
      var frm = frmRaw === 'a' ? 'A' : (frmRaw === 'b' ? 'B' : (frmRaw === 'c' ? 'C' : (frmRaw === 'mix' ? 'mix' : '')));
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: frm,
        bilingualLang: wsNormalizeBilingualLang(bi)
      };
    } catch (_) {
      return empty;
    }
  }
  function wsExtractCustom(src, opts, defaultTitle, skipSharedUdl) {
    var s = src && typeof src === 'object' ? src : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var sc = s.custom && typeof s.custom === 'object' ? s.custom : {};
    var oc = o.custom && typeof o.custom === 'object' ? o.custom : {};
    var sharedUdl = skipSharedUdl ? { fontFamily: '', pageSize: '', form: '', bilingualLang: '' } : wsReadSharedUdlDefaults();
    var pickStr = function () {
      for (var i = 0; i < arguments.length; i++) {
        if (typeof arguments[i] === 'string' && arguments[i].trim()) return arguments[i].trim();
      }
      return '';
    };
    var title = pickStr(o.title, oc.title, sc.title, s.title, defaultTitle) || defaultTitle;
    var subtitle = typeof o.subtitle === 'string' ? o.subtitle.trim()
      : (typeof oc.subtitle === 'string' ? oc.subtitle.trim()
        : (typeof sc.subtitle === 'string' ? sc.subtitle.trim()
          : (typeof s.subtitle === 'string' ? s.subtitle.trim() : '')));
    var hfSrc = (s.headerFields && typeof s.headerFields === 'object') ? s.headerFields : {};
    var hfSc = (sc.headerFields && typeof sc.headerFields === 'object') ? sc.headerFields : {};
    var hfOc = (oc.headerFields && typeof oc.headerFields === 'object') ? oc.headerFields : {};
    var hfOpt = (o.headerFields && typeof o.headerFields === 'object') ? o.headerFields : {};
    var pickBool = function (key) {
      if (hfOpt[key] !== undefined) return !!hfOpt[key];
      if (hfOc[key] !== undefined) return !!hfOc[key];
      if (hfSc[key] !== undefined) return !!hfSc[key];
      if (hfSrc[key] !== undefined) return !!hfSrc[key];
      return false;
    };
    var density = wsNormalizeDensity(
      o.density !== undefined ? o.density
        : (oc.density !== undefined ? oc.density
          : (sc.density !== undefined ? sc.density : s.density))
    );
    var rawForm = o.form !== undefined ? o.form
      : (oc.form !== undefined ? oc.form
        : (sc.form !== undefined ? sc.form : s.form));
    var form = wsNormalizeForm(rawForm !== undefined ? rawForm : (sharedUdl.form || 'A'));
    var formSeedRaw = o.formSeed !== undefined ? o.formSeed
      : (o.seed !== undefined ? o.seed
        : (oc.formSeed !== undefined ? oc.formSeed
          : (sc.formSeed !== undefined ? sc.formSeed
            : (s.formSeed !== undefined ? s.formSeed : s.seed))));
    var formSeed = formSeedRaw != null ? String(formSeedRaw).trim() : '';
    var easier = o.easier !== undefined ? !!o.easier
      : (oc.easier !== undefined ? !!oc.easier
        : (sc.easier !== undefined ? !!sc.easier : !!s.easier));
    var rawFont = o.fontFamily !== undefined ? o.fontFamily
      : (oc.fontFamily !== undefined ? oc.fontFamily
        : (sc.fontFamily !== undefined ? sc.fontFamily
          : (s.fontFamily !== undefined ? s.fontFamily
            : (o.font !== undefined ? o.font : s.font))));
    var fontFamily = wsNormalizeFontFamily(rawFont !== undefined ? rawFont : (sharedUdl.fontFamily || 'arial'));
    var rawPageSize = o.pageSize !== undefined ? o.pageSize
      : (oc.pageSize !== undefined ? oc.pageSize
        : (sc.pageSize !== undefined ? sc.pageSize : s.pageSize));
    var pageSize = wsNormalizePageSize(rawPageSize !== undefined ? rawPageSize : (sharedUdl.pageSize || 'letter'));
    var rawBilingualLang = o.bilingualLang !== undefined ? o.bilingualLang
      : (oc.bilingualLang !== undefined ? oc.bilingualLang
        : (sc.bilingualLang !== undefined ? sc.bilingualLang : s.bilingualLang));
    var bilingualLang = wsNormalizeBilingualLang(rawBilingualLang !== undefined ? rawBilingualLang : (sharedUdl.bilingualLang || ''));
    var selfReflection = o.selfReflection !== undefined ? !!o.selfReflection
      : (oc.selfReflection !== undefined ? !!oc.selfReflection
        : (sc.selfReflection !== undefined ? !!sc.selfReflection : !!s.selfReflection));
    var hiddenSections = wsMergeBoolMaps(
      s.hiddenSections, s.hiddenParts, sc.hiddenSections, sc.hiddenParts,
      o.hiddenSections, o.hiddenParts, oc.hiddenSections, oc.hiddenParts
    );
    var hiddenItems = wsMergeBoolMaps(s.hiddenItems, sc.hiddenItems, o.hiddenItems, oc.hiddenItems);
    var sectionOverrides = wsMergeOverrides(s.sectionOverrides, sc.sectionOverrides, o.sectionOverrides, oc.sectionOverrides);
    var itemOrder = wsMergeItemOrders(s.itemOrder, sc.itemOrder, o.itemOrder, oc.itemOrder);
    var itemTextOverrides = wsMergeItemTextOverrides(s.itemTextOverrides, sc.itemTextOverrides, o.itemTextOverrides, oc.itemTextOverrides);
    return {
      title: title,
      subtitle: subtitle,
      headerFields: { classPeriod: pickBool('classPeriod'), score: pickBool('score') },
      density: density,
      form: form,
      formSeed: formSeed,
      easier: easier,
      fontFamily: fontFamily,
      pageSize: pageSize,
      bilingualLang: bilingualLang,
      selfReflection: selfReflection,
      hiddenSections: hiddenSections,
      hiddenParts: hiddenSections,
      hiddenItems: hiddenItems,
      sectionOverrides: sectionOverrides,
      itemOrder: itemOrder,
      itemTextOverrides: itemTextOverrides
    };
  }
  function wsSectionOverride(overrides, key, altKey) {
    if (!overrides || typeof overrides !== 'object') return null;
    if (key && overrides[key]) return overrides[key];
    if (altKey && overrides[altKey]) return overrides[altKey];
    return null;
  }
  function wsApplySectionCopy(overrides, key, altKey, defaultHeading, defaultDirections) {
    var ov = wsSectionOverride(overrides, key, altKey);
    var heading = (ov && typeof ov.heading === 'string' && ov.heading.trim()) ? ov.heading.trim() : defaultHeading;
    var directions = (ov && typeof ov.directions === 'string') ? ov.directions : defaultDirections;
    return { heading: heading, directions: directions };
  }
  function wsIsItemHidden(hiddenItems, secKey, origIdx, altKey) {
    if (!hiddenItems) return false;
    if (hiddenItems[secKey + ':' + origIdx] || hiddenItems[secKey + '::' + origIdx]) return true;
    if (altKey && (hiddenItems[altKey + ':' + origIdx] || hiddenItems[altKey + '::' + origIdx])) return true;
    return false;
  }
  function wsCountHidden(map) {
    if (!map || typeof map !== 'object') return 0;
    return Object.keys(map).filter(function (k) { return !!map[k]; }).length;
  }
  function wsHeaderMetaHtml(headerFields) {
    var hf = headerFields && typeof headerFields === 'object' ? headerFields : {};
    var parts = [
      '<span class="ws-meta-field"><span>Name:</span><span class="ws-meta-line"></span></span>',
      '<span class="ws-meta-field"><span>Date:</span><span class="ws-meta-line"></span></span>'
    ];
    if (hf.classPeriod) {
      parts.push('<span class="ws-meta-field"><span>Class / Period:</span><span class="ws-meta-line"></span></span>');
    }
    if (hf.score) {
      parts.push('<span class="ws-meta-field"><span>Score:</span><span class="ws-score-line"><span class="ws-score-blank"></span> / <span class="ws-score-blank"></span></span></span>');
    }
    return '<div class="ws-meta">' + parts.join('') + '</div>';
  }
  function wsSubtitleHtml(subtitle) {
    var s = String(subtitle == null ? '' : subtitle).trim();
    return s ? '<p class="ws-subtitle">' + wsEsc(s) + '</p>' : '';
  }

  // ---------------------------------------------------------------------------
  // Reusable Teacher Worksheet Presets & Reopenable HTML/JSON Templates
  // ---------------------------------------------------------------------------
  var WS_PRESETS_KEY = 'alloflow-packets-ws-presets/1';
  var WS_PRESETS_MAX = 20;
  var WS_TEMPLATE_MAX_BYTES = 200 * 1024;
  var WS_TEMPLATE_KIND_LABELS = {
    'word-sounds': 'Word Sounds',
    vocab: 'Vocabulary',
    'read-along': 'Read-Along'
  };
  function wsTrimLimit(value, maxLen) {
    var s = String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
    return s.length > maxLen ? s.slice(0, maxLen).trim() : s;
  }
  function wsNormalizeTemplateKind(raw) {
    var s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (s === 'word-sounds' || s === 'word_sounds' || s === 'ws') return 'word-sounds';
    if (s === 'vocab' || s === 'vocabulary') return 'vocab';
    if (s === 'read-along' || s === 'read_along' || s === 'ra') return 'read-along';
    return '';
  }
  function wsTemplateKindLabel(kind) {
    var k = wsNormalizeTemplateKind(kind);
    return WS_TEMPLATE_KIND_LABELS[k] || 'Worksheet';
  }
  function wsPlainBoolMap(raw, maxEntries, maxKeyLen) {
    var m = wsToBoolMap(raw);
    var out = {};
    var limitN = maxEntries || 200;
    var limitK = maxKeyLen || 96;
    var keys = Object.keys(m).sort();
    var added = 0;
    for (var i = 0; i < keys.length && added < limitN; i++) {
      var clean = wsTrimLimit(keys[i], limitK);
      if (!clean || clean === '__proto__' || clean === 'constructor' || clean === 'prototype') continue;
      out[clean] = true;
      added++;
    }
    return out;
  }
  function wsPlainOverrides(raw) {
    var m = wsNormalizeOverrides(raw);
    var out = {};
    var keys = Object.keys(m).sort();
    var added = 0;
    for (var i = 0; i < keys.length && added < 32; i++) {
      var k = wsTrimLimit(keys[i], 64);
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      var v = m[keys[i]];
      var entry = {};
      if (typeof v.heading === 'string') {
        var h = wsTrimLimit(v.heading, 120);
        if (h) entry.heading = h;
      }
      if (typeof v.directions === 'string') {
        entry.directions = wsTrimLimit(v.directions, 240);
      }
      if (entry.heading !== undefined || entry.directions !== undefined) {
        out[k] = entry;
        added++;
      }
    }
    return out;
  }
  function wsNormalizeTemplateOptions(kind, rawOpts) {
    var o = rawOpts && typeof rawOpts === 'object' && !Array.isArray(rawOpts) ? rawOpts : {};
    var out = {};
    var pickBool = function () {
      for (var i = 0; i < arguments.length; i++) {
        var key = arguments[i];
        if (Object.prototype.hasOwnProperty.call(o, key) && o[key] !== undefined) return !!o[key];
      }
      return undefined;
    };
    if (kind === 'word-sounds') {
      var p = pickBool('pictures', 'picturesOn', 'showPictures');
      var ak = pickBool('answerKey', 'answerKeyOn', 'includeAnswerKey');
      var h = pickBool('hints', 'hintsOn', 'showHints');
      var sy = pickBool('syllables', 'syllablesOn', 'showSyllables');
      var slw = pickBool('showListeningWords', 'listeningWords');
      var ea = pickBool('easier');
      if (p !== undefined) out.pictures = p;
      if (ak !== undefined) out.answerKey = ak;
      if (h !== undefined) out.hints = h;
      if (sy !== undefined) out.syllables = sy;
      if (slw !== undefined) out.showListeningWords = slw;
      if (ea !== undefined) out.easier = ea;
      if (Object.prototype.hasOwnProperty.call(o, 'form') && o.form !== undefined) out.form = wsNormalizeForm(o.form);
    } else if (kind === 'vocab') {
      var wb = pickBool('wordBank', 'wordBankOn', 'showWordBank');
      var vp = pickBool('pictures', 'picturesOn', 'showPictures');
      var vak = pickBool('answerKey', 'answerKeyOn', 'includeAnswerKey');
      var vsy = pickBool('syllables', 'syllablesOn', 'showSyllables');
      var vea = pickBool('easier');
      if (wb !== undefined) out.wordBank = wb;
      if (vp !== undefined) out.pictures = vp;
      if (vak !== undefined) out.answerKey = vak;
      if (vsy !== undefined) out.syllables = vsy;
      if (vea !== undefined) out.easier = vea;
      if (Object.prototype.hasOwnProperty.call(o, 'form') && o.form !== undefined) out.form = wsNormalizeForm(o.form);
    } else if (kind === 'read-along') {
      var rsy = pickBool('syllables', 'showSyllables');
      var rb = pickBool('bold', 'showBold');
      var rsu = pickBool('supports', 'showSupports');
      var rak = pickBool('answerKey', 'answerKeyOn', 'includeAnswerKey');
      if (rsy !== undefined) out.syllables = rsy;
      if (rb !== undefined) out.bold = rb;
      if (rsu !== undefined) out.supports = rsu;
      if (rak !== undefined) out.answerKey = rak;
      if (Object.prototype.hasOwnProperty.call(o, 'writeLines') && o.writeLines !== undefined) {
        out.writeLines = raNormalizeWriteLines(o.writeLines);
      }
    }
    if (Object.prototype.hasOwnProperty.call(o, 'fontFamily') && o.fontFamily !== undefined) {
      out.fontFamily = wsNormalizeFontFamily(o.fontFamily);
    }
    if (Object.prototype.hasOwnProperty.call(o, 'pageSize') && o.pageSize !== undefined) {
      out.pageSize = wsNormalizePageSize(o.pageSize);
    }
    if (Object.prototype.hasOwnProperty.call(o, 'bilingualLang') && o.bilingualLang !== undefined) {
      out.bilingualLang = wsNormalizeBilingualLang(o.bilingualLang);
    }
    if (Object.prototype.hasOwnProperty.call(o, 'selfReflection') && o.selfReflection !== undefined) {
      out.selfReflection = !!o.selfReflection;
    }
    return out;
  }
  function wsSafeInlineJson(obj, space) {
    return JSON.stringify(obj, null, space || 0)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }
  function wsPlainItemOrder(raw) {
    var m = wsNormalizeItemOrder(raw);
    var out = {};
    Object.keys(m).sort().forEach(function (k) {
      out[k] = m[k].slice();
    });
    return out;
  }
  function wsPlainItemTextOverrides(raw) {
    var m = wsNormalizeItemTextOverrides(raw);
    var out = {};
    Object.keys(m).sort().forEach(function (k) {
      out[k] = m[k];
    });
    return out;
  }
  function wsBuildTemplateObject(kind, customState, opts) {
    var k = wsNormalizeTemplateKind(kind) || 'word-sounds';
    var src = customState && typeof customState === 'object' ? customState : {};
    var c = wsExtractCustom(src, {}, '', true);
    var rawOpts = opts && typeof opts === 'object' ? opts : (src.options && typeof src.options === 'object' ? src.options : {});
    return {
      kind: k,
      schema: 1,
      title: wsTrimLimit(c.title, 120),
      subtitle: wsTrimLimit(c.subtitle, 200),
      headerFields: {
        classPeriod: !!(c.headerFields && c.headerFields.classPeriod),
        score: !!(c.headerFields && c.headerFields.score)
      },
      density: wsNormalizeDensity(c.density),
      form: wsNormalizeForm(c.form),
      easier: !!c.easier,
      fontFamily: wsNormalizeFontFamily(c.fontFamily),
      pageSize: wsNormalizePageSize(c.pageSize),
      bilingualLang: wsNormalizeBilingualLang(c.bilingualLang),
      selfReflection: !!c.selfReflection,
      sectionOverrides: wsPlainOverrides(c.sectionOverrides),
      hiddenSections: wsPlainBoolMap(c.hiddenSections, 32, 64),
      hiddenItems: wsPlainBoolMap(c.hiddenItems, 200, 96),
      itemOrder: wsPlainItemOrder(c.itemOrder),
      itemTextOverrides: wsPlainItemTextOverrides(c.itemTextOverrides),
      options: wsNormalizeTemplateOptions(k, rawOpts)
    };
  }
  function serializeWorksheetTemplate(kind, customState, opts, formatOpts) {
    var payload = wsBuildTemplateObject(kind, customState, opts);
    var indent = formatOpts && formatOpts.pretty ? 2 : 0;
    return wsSafeInlineJson(payload, indent);
  }
  function wsTemplateScriptTag(kind, customOrModel, opts) {
    return '<template id="alloflow-worksheet-template">'
      + serializeWorksheetTemplate(kind, customOrModel, opts)
      + '</template>';
  }
  function wsUtf8ByteLength(str) {
    var total = 0;
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) total += 1;
      else if (code < 0x800) total += 2;
      else if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) { total += 4; i++; }
      else total += 3;
    }
    return total;
  }
  function extractWorksheetTemplate(textOrJson) {
    if (typeof textOrJson !== 'string') {
      return { ok: false, why: 'No worksheet template text was provided.' };
    }
    var raw = textOrJson.charCodeAt(0) === 0xFEFF ? textOrJson.slice(1) : textOrJson;
    if (!raw.trim()) {
      return { ok: false, why: 'No worksheet template text was provided.' };
    }
    if (raw.length > WS_TEMPLATE_MAX_BYTES || (raw.length > (WS_TEMPLATE_MAX_BYTES / 3) && wsUtf8ByteLength(raw) > WS_TEMPLATE_MAX_BYTES)) {
      return { ok: false, why: 'This file is larger than the 200 KB worksheet template limit.' };
    }
    var trimmed = raw.trim();
    var jsonText = '';
    var source = 'json';
    if (trimmed.charAt(0) === '{') {
      jsonText = trimmed;
      source = 'json';
    } else {
      var m;
      var tplRe = /<template\b([^>]*)>([\s\S]*?)<\/template\s*>/gi;
      while ((m = tplRe.exec(raw))) {
        var tAttrs = m[1] || '';
        var tIdM = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(tAttrs);
        var tIdVal = tIdM ? String(tIdM[1] || tIdM[2] || tIdM[3] || '').trim().toLowerCase() : '';
        if (tIdVal === 'alloflow-worksheet-template') {
          jsonText = String(m[2] || '').trim();
          source = 'html';
          break;
        }
      }
      if (!jsonText) {
        var tagRe = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
        while ((m = tagRe.exec(raw))) {
          var attrs = m[1] || '';
          var idM = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(attrs);
          var typeM = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(attrs);
          var idVal = idM ? String(idM[1] || idM[2] || idM[3] || '').trim().toLowerCase() : '';
          var typeVal = typeM ? String(typeM[1] || typeM[2] || typeM[3] || '').trim().toLowerCase() : '';
          if (idVal === 'alloflow-worksheet-template' && typeVal === 'application/json') {
            jsonText = String(m[2] || '').trim();
            source = 'html';
            break;
          }
        }
      }
      if (!jsonText) {
        return { ok: false, why: 'This file does not contain a saved AlloFlow worksheet template.' };
      }
    }
    var parsed = null;
    try {
      parsed = JSON.parse(jsonText, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) {
      return { ok: false, why: 'Invalid JSON in worksheet template.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, why: 'Unsupported worksheet template format or version.' };
    }
    if (parsed.schema !== 1) {
      return { ok: false, why: 'Unsupported worksheet template format or version.' };
    }
    var kind = wsNormalizeTemplateKind(parsed.kind);
    if (!kind) {
      return { ok: false, why: 'Unknown worksheet template type.' };
    }
    var tplOpts = wsNormalizeTemplateOptions(kind, parsed.options);
    var tpl = {
      kind: kind,
      schema: 1,
      title: wsTrimLimit(parsed.title, 120),
      subtitle: wsTrimLimit(parsed.subtitle, 200),
      headerFields: {
        classPeriod: !!(parsed.headerFields && parsed.headerFields.classPeriod),
        score: !!(parsed.headerFields && parsed.headerFields.score)
      },
      density: wsNormalizeDensity(parsed.density),
      form: wsNormalizeForm(parsed.form !== undefined ? parsed.form : tplOpts.form),
      easier: parsed.easier !== undefined ? !!parsed.easier : !!tplOpts.easier,
      fontFamily: wsNormalizeFontFamily(parsed.fontFamily !== undefined ? parsed.fontFamily : tplOpts.fontFamily),
      pageSize: wsNormalizePageSize(parsed.pageSize !== undefined ? parsed.pageSize : tplOpts.pageSize),
      bilingualLang: wsNormalizeBilingualLang(parsed.bilingualLang !== undefined ? parsed.bilingualLang : tplOpts.bilingualLang),
      selfReflection: parsed.selfReflection !== undefined ? !!parsed.selfReflection : !!tplOpts.selfReflection,
      sectionOverrides: wsPlainOverrides(parsed.sectionOverrides),
      hiddenSections: wsPlainBoolMap(parsed.hiddenSections || parsed.hiddenParts, 32, 64),
      hiddenItems: wsPlainBoolMap(parsed.hiddenItems, 200, 96),
      itemOrder: wsPlainItemOrder(parsed.itemOrder),
      itemTextOverrides: wsPlainItemTextOverrides(parsed.itemTextOverrides),
      options: tplOpts
    };
    return {
      ok: true,
      source: source,
      template: tpl,
      kind: tpl.kind,
      schema: tpl.schema,
      title: tpl.title,
      subtitle: tpl.subtitle,
      headerFields: tpl.headerFields,
      density: tpl.density,
      form: tpl.form,
      easier: tpl.easier,
      fontFamily: tpl.fontFamily,
      pageSize: tpl.pageSize,
      bilingualLang: tpl.bilingualLang,
      selfReflection: tpl.selfReflection,
      sectionOverrides: tpl.sectionOverrides,
      hiddenSections: tpl.hiddenSections,
      hiddenItems: tpl.hiddenItems,
      itemOrder: tpl.itemOrder,
      itemTextOverrides: tpl.itemTextOverrides,
      options: tpl.options
    };
  }
  function wsGetStorage(storageWin) {
    try {
      var st = storageWin && storageWin.localStorage;
      if (!st || typeof st.getItem !== 'function' || typeof st.setItem !== 'function') return null;
      return st;
    } catch (_) {
      return null;
    }
  }
  function wsSanitizePresetEntry(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var name = wsTrimLimit(raw.name, 50);
    if (!name) return null;
    var kind = wsNormalizeTemplateKind(raw.kind) || 'word-sounds';
    var id = wsTrimLimit(raw.id, 64) || ('p_' + wsHash(name.toLowerCase()).toString(36));
    return {
      id: id,
      name: name,
      kind: kind,
      savedAt: Number(raw.savedAt) || 0,
      subtitle: wsTrimLimit(raw.subtitle, 200),
      headerFields: {
        classPeriod: !!(raw.headerFields && raw.headerFields.classPeriod),
        score: !!(raw.headerFields && raw.headerFields.score)
      },
      density: wsNormalizeDensity(raw.density),
      form: wsNormalizeForm(raw.form),
      easier: !!raw.easier,
      fontFamily: wsNormalizeFontFamily(raw.fontFamily),
      pageSize: wsNormalizePageSize(raw.pageSize),
      bilingualLang: wsNormalizeBilingualLang(raw.bilingualLang),
      selfReflection: !!raw.selfReflection,
      sectionOverrides: wsPlainOverrides(raw.sectionOverrides),
      hiddenSections: wsPlainBoolMap(raw.hiddenSections || raw.hiddenParts, 32, 64),
      options: wsNormalizeTemplateOptions(kind, raw.options)
    };
  }
  function wsLoadPresets(storageWin) {
    var st = wsGetStorage(storageWin);
    if (!st) return [];
    var rawStr = '';
    try {
      rawStr = st.getItem(WS_PRESETS_KEY) || '';
    } catch (_) {
      return [];
    }
    if (!rawStr) return [];
    var parsed = null;
    try {
      parsed = JSON.parse(rawStr, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) {
      return [];
    }
    var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.presets) ? parsed.presets : []);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < arr.length && out.length < WS_PRESETS_MAX; i++) {
      var clean = wsSanitizePresetEntry(arr[i]);
      if (!clean || seen[clean.id]) continue;
      seen[clean.id] = true;
      out.push(clean);
    }
    return out;
  }
  function wsSavePresets(storageWin, list) {
    var st = wsGetStorage(storageWin);
    if (!st) {
      return { ok: false, why: 'Browser storage is unavailable on this device. Use Save template (.json) instead.' };
    }
    var cleaned = [];
    var seen = Object.create(null);
    (Array.isArray(list) ? list : []).forEach(function (item) {
      if (cleaned.length >= WS_PRESETS_MAX) return;
      var entry = wsSanitizePresetEntry(item);
      if (!entry || seen[entry.id]) return;
      seen[entry.id] = true;
      cleaned.push(entry);
    });
    try {
      st.setItem(WS_PRESETS_KEY, JSON.stringify({ schema: 1, presets: cleaned }));
      return { ok: true, presets: cleaned };
    } catch (_) {
      return { ok: false, why: 'Browser storage is unavailable on this device. Use Save template (.json) instead.' };
    }
  }

  function normalizeWorksheetModel(lessonOrState, rawOptions) {
    var src = lessonOrState && typeof lessonOrState === 'object' ? lessonOrState : {};
    var opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
    var lesson = src.lesson && typeof src.lesson === 'object' ? src.lesson : (Array.isArray(src.blocks) ? src : null);
    var blocks = (Array.isArray(src.blocks) && src.blocks.length ? src.blocks : null)
      || (lesson && Array.isArray(lesson.blocks) && lesson.blocks.length ? lesson.blocks : null);
    var imagesMap = src.images || (lesson && lesson.images) || {};
    var manifest = src.manifest || null;
    var defaultTitle = String(src.title || (lesson && lesson.title) || 'Word Sounds Activity Worksheet').trim() || 'Word Sounds Activity Worksheet';
    var custom = wsExtractCustom(src, opts, defaultTitle);
    var title = custom.title;
    var preset = String(opts.preset || src.preset || '').trim().toLowerCase();
    var rawPic = opts.pictures !== undefined ? opts.pictures
      : (opts.showPictures !== undefined ? opts.showPictures
        : (preset === 'scaffolded' ? true : src.pictures));
    var rawKey = opts.answerKey !== undefined ? opts.answerKey
      : (opts.includeAnswerKey !== undefined ? opts.includeAnswerKey : true);
    var rawHints = opts.hints !== undefined ? opts.hints
      : (opts.showHints !== undefined ? opts.showHints
        : (preset === 'scaffolded' ? true : (preset === 'independent' ? false : true)));
    var rawSyl = opts.syllables !== undefined ? opts.syllables
      : (opts.showSyllables !== undefined ? opts.showSyllables
        : (preset === 'scaffolded' ? true : (preset === 'independent' ? false : !!src.syllables)));
    var rawModeWs = String(opts.mode || src.mode || (lesson && lesson.mode) || '').trim().toLowerCase();
    var isWsCheck = rawModeWs === 'probe' || rawModeWs === 'check'
      || src.helpMode === 'check'
      || !!(opts.helpPlan && opts.helpPlan.mode === 'check')
      || !!(src.helpPlan && src.helpPlan.mode === 'check')
      || !!(lesson && lesson.helpPlan && lesson.helpPlan.mode === 'check');
    var picturesOn = rawPic !== undefined ? !!rawPic : true;
    var answerKeyOn = !!rawKey;
    var hintsOn = isWsCheck ? false : !!rawHints;
    var syllablesOn = isWsCheck ? false : !!rawSyl;
    var showListeningWords = opts.showListeningWords !== undefined ? !!opts.showListeningWords
      : (opts.listeningWords !== undefined ? !!opts.listeningWords
        : (src.showListeningWords !== undefined ? !!src.showListeningWords
          : (src.listeningWords !== undefined ? !!src.listeningWords : false)));
    var teacherReadAloud = opts.teacherReadAloud !== undefined ? !!opts.teacherReadAloud
      : (src.teacherReadAloud !== undefined ? !!src.teacherReadAloud : true);
    var form = custom.form;
    var formSeed = custom.formSeed || title;
    var easier = isWsCheck ? false : !!custom.easier;
    var fontFamily = custom.fontFamily;
    var pageSize = custom.pageSize;
    var bilingualLang = custom.bilingualLang;
    var bilingual = wsBilingualPack(bilingualLang, isWsCheck);
    var tracingCase = opts.tracing || src.tracing || (src.sessionConfig && src.sessionConfig.tracingCases) || 'both';
    var defaultMatcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher)) || null;
    var symbols = opts.symbols !== undefined ? opts.symbols : (src.symbols || (root && root.AlloModules && root.AlloModules.WordSoundsSymbols) || null);
    var readingSymbolsExt = opts.readingSymbolsExt !== undefined ? opts.readingSymbolsExt : getReadingSymbolsExt(src);
    var semanticBridge = opts.semanticBridge !== undefined ? opts.semanticBridge : getSemanticBridge(src);
    var matcher = opts.matcher !== undefined ? opts.matcher : (src.matcher !== undefined && src.matcher !== null ? src.matcher : defaultMatcher);
    var ownMap = (opts.own && typeof opts.own === 'object' && typeof opts.own !== 'function') ? opts.own
      : (src.own && typeof src.own === 'object' && typeof src.own !== 'function' ? src.own : null);
    var creditLine = typeof opts.creditLine === 'function' ? opts.creditLine
      : (typeof src.creditLine === 'function' ? src.creditLine : (root && root.AlloPacketMyWords && root.AlloPacketMyWords.creditLine));
    var ctx = {
      core: opts.core || src.core || null,
      dictionary: opts.dictionary || src.dictionary || null,
      syllablesSrc: opts.syllablesTable || src.syllablesTable || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null,
      tracing: tracingCase
    };

    var rawWordList = Array.isArray(src.wsPreloadedWords) && src.wsPreloadedWords.length ? src.wsPreloadedWords
      : (Array.isArray(src.data) && src.data.length ? src.data
        : (Array.isArray(src.items) && src.items.length ? src.items
          : (Array.isArray(src.words) ? src.words : [])));
    var allWordStrings = rawWordList.map(function (e) {
      return typeof e === 'string' ? e.trim() : String((e && (e.word || e.targetWord || e.term)) || '').trim();
    }).filter(Boolean);

    var allSections = [];
    var seenActCount = Object.create(null);
    var pushRawSection = function (act, items) {
      var meta = WS_ACTIVITIES[act] || { label: act.replace(/_/g, ' '), directions: 'Complete each item below.' };
      var countForAct = seenActCount[act] || 0;
      seenActCount[act] = countForAct + 1;
      var secKey = countForAct === 0 ? act : (act + '_' + countForAct);
      var tagged = items.map(function (it, idx) {
        it.origIndex = idx;
        it.itemKey = secKey + ':' + idx;
        return it;
      });
      allSections.push({
        key: secKey,
        activity: act,
        defaultLabel: meta.label,
        defaultDirections: meta.directions,
        label: meta.label,
        directions: meta.directions,
        items: tagged
      });
    };
    if (blocks && blocks.length) {
      blocks.forEach(function (block) {
        if (!block || !Array.isArray(block.items) || !block.items.length) return;
        var act = String(block.activity || 'mapping');
        var bWords = block.items.map(function (it) { return String((it && (it.word || it.target)) || '').trim(); }).filter(Boolean);
        var items = block.items.map(function (it, idx) { return wsSynthesizeItem(act, it, idx, bWords.length ? bWords : allWordStrings, ctx); });
        if (act === 'letter_tracing') {
          var seenLt = Object.create(null);
          items = items.filter(function (it) {
            var k = it.parts.map(function (p) { return p.letter; }).join('');
            if (seenLt[k]) return false;
            seenLt[k] = true;
            return true;
          });
        }
        if (items.length) pushRawSection(act, items);
      });
    } else if (rawWordList.length) {
      var actList = (Array.isArray(opts.activities) && opts.activities.length ? opts.activities : null)
        || (Array.isArray(src.activities) && src.activities.length ? src.activities : null)
        || (Array.isArray(src.lessonPlanSequence) && src.lessonPlanSequence.length ? src.lessonPlanSequence : null)
        || WS_DEFAULT_ACTIVITIES;
      actList.forEach(function (actId) {
        var act = String(actId || '').trim();
        if (!act) return;
        var items = rawWordList.map(function (entry, idx) { return wsSynthesizeItem(act, entry, idx, allWordStrings, ctx); }).filter(function (it) { return it.word; });
        if (act === 'letter_tracing') {
          var seenLt2 = Object.create(null);
          items = items.filter(function (it) {
            var k = it.parts.map(function (p) { return p.letter; }).join('');
            if (seenLt2[k]) return false;
            seenLt2[k] = true;
            return true;
          });
        }
        if (items.length) pushRawSection(act, items);
      });
    }

    // Apply customizer item reordering, inline text overrides, section visibility, copy overrides, and item filters.
    var sections = [];
    allSections.forEach(function (rawSec) {
      var orderedRaw = wsApplyItemOrder(rawSec.items, custom.itemOrder, rawSec.key, rawSec.activity);
      var prepared = orderedRaw.map(function (it) {
        var clone = Object.assign({}, it);
        clone.origWord = clone.word;
        clone.defaultPrompt = wsDefaultItemPrompt(rawSec.activity, clone);
        var altItemKey = rawSec.activity !== rawSec.key ? (rawSec.activity + ':' + clone.origIndex) : '';
        var ovText = wsItemTextOverride(custom.itemTextOverrides, clone.itemKey, altItemKey);
        if (ovText) {
          clone.customPrompt = ovText;
          if (rawSec.activity === 'manipulation') {
            clone.prompt = ovText;
          } else if (rawSec.activity === 'read_sentence') {
            var bm = /_{3,}/.exec(ovText);
            if (bm) {
              clone.before = ovText.slice(0, bm.index);
              clone.after = ovText.slice(bm.index + bm[0].length);
              clone.customPromptNoBlank = false;
            } else {
              clone.before = ovText;
              clone.after = '';
              clone.customPromptNoBlank = true;
            }
          }
        }
        return clone;
      });
      rawSec.items = prepared;
      if (custom.hiddenSections[rawSec.key] || custom.hiddenSections[rawSec.activity]) return;
      var visibleItems = prepared.filter(function (it) {
        return !wsIsItemHidden(custom.hiddenItems, rawSec.key, it.origIndex, rawSec.activity);
      });
      if (!visibleItems.length) return;
      var copy = wsApplySectionCopy(custom.sectionOverrides, rawSec.key, rawSec.activity, rawSec.defaultLabel, rawSec.defaultDirections);
      sections.push({
        key: rawSec.key,
        activity: rawSec.activity,
        defaultLabel: rawSec.defaultLabel,
        defaultDirections: rawSec.defaultDirections,
        label: copy.heading,
        directions: copy.directions,
        items: visibleItems
      });
    });

    // Collect every word that might need a picture and resolve pictures + attribution.
    var picWords = [], seenPicWord = Object.create(null);
    var noteWord = function (w) {
      var clean = String(w || '').trim();
      var k = clean.toLowerCase();
      if (clean && !seenPicWord[k]) { seenPicWord[k] = true; picWords.push(clean); }
    };
    sections.forEach(function (sec) {
      sec.items.forEach(function (it) {
        noteWord(it.word);
        if (sec.activity === 'rhyming') (it.choices || []).forEach(noteWord);
        if (sec.activity === 'sound_sort') (it.chips || []).forEach(function (c) { noteWord(c.text); });
        if (sec.activity === 'decoding') (it.choices || []).forEach(function (c) { noteWord(c.text); });
        if (sec.activity === 'sentence_match') (it.choices || it.tiles || []).forEach(function (c) { noteWord(c && c.text ? c.text : c); });
      });
    });

    var picMap = Object.create(null);
    var suppressedPicWords = Object.create(null);
    if (picturesOn && picWords.length) {
      var resolved = picturesOf(picWords, ownMap, symbols, matcher, readingSymbolsExt, semanticBridge, {
        strictConcrete: opts.strictConcrete !== undefined ? !!opts.strictConcrete : true,
        preferDiagrams: opts.preferDiagrams !== undefined ? !!opts.preferDiagrams : false
      });
      picWords.forEach(function (w) {
        var ownE0 = ownEntryFor(ownMap, w);
        if (ownE0 && ownE0.picture && ownE0.picture.none) suppressedPicWords[w.toLowerCase()] = true;
        if (resolved[w]) picMap[w.toLowerCase()] = resolved[w];
      });
      // Merge embedded item / lesson images when not suppressed by teacher { none: true }
      var manifestPic = manifest && manifest.pictures ? manifest.pictures : null;
      var manifestSetFor = function (low) {
        if (!manifestPic) return 'mulberry';
        if (manifestPic.teacher && manifestPic.teacher.indexOf(low) >= 0) return 'own';
        if (manifestPic.openmoji && manifestPic.openmoji.words && manifestPic.openmoji.words.indexOf(low) >= 0) return 'openmoji';
        if (manifestPic.diagram && manifestPic.diagram.words && manifestPic.diagram.words.indexOf(low) >= 0) return 'diagram';
        return 'mulberry';
      };
      sections.forEach(function (sec) {
        sec.items.forEach(function (it) {
          var raw = it.item || {};
          var low = String(it.word || '').toLowerCase();
          var ownE = ownEntryFor(ownMap, it.word);
          var ownRestored = !!(ownE && Object.prototype.hasOwnProperty.call(ownE, 'picture') && ownE.picture === null);
          if ((ownE && ownE.picture && ownE.picture.none) || (raw.pictureNone && !ownRestored && !picMap[low])) { picMap[low] = null; suppressedPicWords[low] = true; return; }
          var emb = wsSafeImgFrom(raw.wordPicture, imagesMap) || wsSafeImgFrom(raw.image, imagesMap) || wsSafeImgFrom(raw.picture, imagesMap);
          if (emb && !picMap[low]) {
            var cred = raw.imageCredit || (raw.picture && raw.picture.credit) || null;
            var setName = cred ? 'own' : manifestSetFor(low);
            picMap[low] = { uri: emb, set: setName, credit: typeof cred === 'string' ? { title: cred } : (cred || null), creditText: typeof cred === 'string' ? cred : '' };
          }
          if (sec.activity === 'decoding' || sec.activity === 'sentence_match') {
            (it.choices || it.tiles || []).forEach(function (c) {
              var cText = c && c.text ? String(c.text) : '';
              var cEmb = c && wsSafeImgFrom(c.image, imagesMap);
              if (cEmb && cText && !picMap[cText.toLowerCase()]) {
                picMap[cText.toLowerCase()] = { uri: cEmb, set: manifestSetFor(cText.toLowerCase()), credit: null };
              }
            });
          }
        });
      });
    }

    var usedPicWords = [], usedPicByWord = Object.create(null);
    var isPictureSuppressed = function (word) {
      var k = String(word || '').trim().toLowerCase();
      return !!(k && suppressedPicWords[k]);
    };
    var hasPicture = function (word) {
      if (!picturesOn) return false;
      var k = String(word || '').trim().toLowerCase();
      var p = k ? picMap[k] : null;
      return !!(p && p.uri);
    };
    var pictureFor = function (word) {
      if (!picturesOn) return null;
      var k = String(word || '').trim().toLowerCase();
      var p = k ? picMap[k] : null;
      if (!p || !p.uri) return null;
      if (!usedPicByWord[k]) { usedPicByWord[k] = p; usedPicWords.push(k); }
      return p;
    };

    // Apply Alternate Form (A/B/C/mix) deterministic shuffling & Easier (2-choice) trimming.
    if (form !== 'A' || easier) {
      sections = sections.map(function (sec) {
        return Object.assign({}, sec, {
          items: wsApplyFormAndEasier(sec.activity, sec.items, form, formSeed, easier, hasPicture)
        });
      });
    }

    // Pre-mark used pictures by walking sections, and compute credits.
    var computeCredits = function () {
      var lines = creditsFor(usedPicWords, usedPicByWord, symbols, creditLine, readingSymbolsExt);
      usedPicWords.forEach(function (w) {
        var p = usedPicByWord[w];
        if (p && p.creditText && lines.every(function (l) { return l.indexOf(p.creditText) < 0; })) {
          lines.push(fill(TEXT.yourPicture, { word: w }) + p.creditText);
        }
      });
      return lines;
    };

    var wsIsCheck = isWsCheck;

    return {
      title: title,
      subtitle: custom.subtitle,
      mode: wsIsCheck ? 'probe' : 'practice',
      headerFields: custom.headerFields,
      density: custom.density,
      form: form,
      formSeed: formSeed,
      easier: easier,
      fontFamily: fontFamily,
      pageSize: pageSize,
      bilingualLang: bilingualLang,
      bilingual: bilingual,
      homeLanguages: Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : (Array.isArray(src.homeLanguages) ? src.homeLanguages.slice() : []),
      bilingualGlossary: wsIsCheck ? null : wsCleanGlossary(opts.bilingualGlossary || src.bilingualGlossary || (lesson && lesson.bilingual && lesson.bilingual.glossary)),
      workedExamples: (opts.workedExamples === false || wsIsCheck)
        ? []
        : (Array.isArray(opts.workedExamples) ? opts.workedExamples : wsWorkedExamplesForSections(sections)),
      selfReflection: wsIsCheck ? false : !!custom.selfReflection,
      teacherReadAloud: teacherReadAloud,
      sections: sections,
      allSections: allSections,
      hiddenSections: custom.hiddenSections,
      hiddenParts: custom.hiddenParts,
      hiddenItems: custom.hiddenItems,
      sectionOverrides: custom.sectionOverrides,
      itemOrder: custom.itemOrder,
      itemTextOverrides: custom.itemTextOverrides,
      picturesOn: picturesOn,
      answerKeyOn: answerKeyOn,
      hintsOn: hintsOn,
      syllablesOn: syllablesOn,
      showListeningWords: showListeningWords,
      syllablesSrc: ctx.syllablesSrc,
      hasPicture: hasPicture,
      pictureFor: pictureFor,
      isPictureSuppressed: isPictureSuppressed,
      computeCredits: computeCredits,
      words: picWords,
      missingPicWords: picturesOn
        ? picWords.filter(function (w) {
            var low = String(w || '').trim().toLowerCase();
            return !!low && !suppressedPicWords[low] && !hasPicture(w);
          })
        : []
    };
  }

  function wsKeyEntryText(activity, it) {
    if (activity === 'mapping') return it.word + ' \u2014 ' + (it.graphemes.length ? it.graphemes.join(' \u00b7 ') : it.word) + ' (' + it.soundCount + ' ' + (it.soundCount === 1 ? 'sound' : 'sounds') + ')';
    if (activity === 'missing_letter') return it.word + ' \u2014 missing letter: ' + it.correctLetter;
    if (activity === 'word_scramble') return it.word + ' (tiles: ' + (it.tiles || []).join(', ') + ')';
    if (activity === 'counting') return it.word + ' \u2014 ' + it.answer + ' ' + (String(it.answer) === '1' ? 'sound' : 'sounds') + ' (' + (it.phonemes || []).map(wsSoundLabel).join(' ') + ')';
    if (activity === 'isolation') return it.word + ' \u2014 ' + it.positionName + ' sound: ' + wsSoundLabel(it.correctSound);
    if (activity === 'segmentation') return it.word + ' \u2014 ' + (it.sounds || []).map(wsSoundLabel).join(' \u00b7 ') + ' (' + it.slotCount + ' ' + (it.slotCount === 1 ? 'sound' : 'sounds') + ')';
    if (activity === 'blending') return it.word + ' \u2014 Say: ' + (it.sounds || []).map(wsSoundLabel).join(' \u00b7 ');
    if (activity === 'rhyming') return it.word + ' \u2014 rhymes with: ' + it.answer;
    if (activity === 'word_families') return '-' + it.rime + ' family (like ' + it.word + ') \u2014 ' + (it.members && it.members.length ? it.members.join(', ') : 'any real word ending in -' + it.rime);
    if (activity === 'letter_tracing') return it.parts.map(function (p) { return p.letter; }).join(' / ') + ' (for ' + it.word + ') \u2014 Practice only';
    if (activity === 'orthography' || activity === 'spelling_bee') return 'Read aloud: "' + it.word + '" \u2014 Spelling: ' + it.word + ' (' + it.soundCount + ' ' + (it.soundCount === 1 ? 'sound' : 'sounds') + ': ' + (it.phonemes || []).map(wsSoundLabel).join(' ') + ')';
    if (activity === 'syllable_counting') return it.word + ' \u2014 ' + it.count + ' ' + (it.count === 1 ? 'syllable' : 'syllables') + ' (' + (it.syllables || []).join(' \u00b7 ') + ')';
    if (activity === 'syllable_blending') return it.word + ' \u2014 Say: ' + (it.syllables || []).join(' \u00b7 ');
    if (activity === 'manipulation') return it.answer + ' \u2014 Prompt: ' + it.prompt;
    if (activity === 'decoding') return it.word;
    if (activity === 'read_sentence') return it.answer + ' \u2014 "' + it.before + it.answer + it.after + '"';
    if (activity === 'read_passage') return it.answer + ' (Fluency reading check)';
    if (activity === 'sentence_match') {
      var smOrd = (it.sequence && it.sequence.length ? it.sequence : [it.word]).map(function (w, i) { return (i + 1) + '. ' + w; }).join(', ');
      return (it.sentence ? '"' + it.sentence + '" \u2014 ' : '') + 'Order: ' + smOrd;
    }
    return it.word;
  }

  var WS_STANDALONE_CSS = [
    '@page{margin:12mm}',
    '*{box-sizing:border-box}',
    'body{font-family:Arial,Helvetica,sans-serif;background:#ffffff;color:#000000;margin:16px auto;max-width:190mm;padding:0 12px;line-height:1.35}',
    '.ws-noprint{margin:0 0 12px;padding:8px 12px;border:1px solid #000000;font-size:13px;background:#ffffff;color:#000000}',
    '.ws-header{border-bottom:2px solid #000000;padding-bottom:10px;margin-bottom:14px}',
    '.ws-title-row{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 14px}',
    '.ws-title{margin:0 0 10px;font-size:22px;font-weight:700;color:#000000}',
    '.ws-form-badge{display:inline-block;padding:2px 10px;border:2px solid #000000;border-radius:5px;font-size:13px;font-weight:700;background:#ffffff;color:#000000}',
    '.ws-subtitle{margin:-4px 0 10px;font-size:14px;font-style:italic;color:#000000}',
    '.ws-bilingual-box,.ws-family-note{margin:10px 0 14px;padding:9px 12px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.ws-bilingual-box[dir="rtl"],.ws-family-note[dir="rtl"]{text-align:right}',
    '.ws-glossary{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;background:#ffffff;color:#000000;break-inside:avoid}',
    '.ws-gloss-grid{list-style:none;margin:4px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:.92em}',
    '.ws-gloss-item{margin:0;break-inside:avoid}',
    '.ws-examples{margin:8px 0 10px;padding:7px 10px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.ws-examples-head{margin:0 0 3px;font-weight:700;font-size:12px;color:#000000}',
    '.ws-examples-list{margin:0;padding-left:18px;font-size:12px;line-height:1.35}',
    '.ws-examples-item{margin:2px 0;break-inside:avoid}',
    '.ws-bilingual-head{margin:0 0 4px;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;font-weight:700;color:#000000}',
    '.ws-bilingual-text{margin:0;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}',
    '.ws-family-note{margin-top:18px;border-style:dashed}',
    '.ws-self-reflect{margin:16px 0 12px;padding:10px 12px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.ws-self-reflect-head{margin:0 0 6px;font-size:13.5px;font-weight:700;color:#000000}',
    '.ws-self-reflect-checks{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;color:#000000;margin-bottom:8px}',
    '.ws-self-reflect-prompt{margin:0 0 4px;font-size:12.5px;font-weight:700;color:#000000}',
    '.ws-self-reflect-line{height:24px;border-bottom:1.5px solid #000000}',
    '.ws-meta{display:flex;flex-wrap:wrap;gap:10px 28px;font-size:14px;font-weight:700}',
    '.ws-meta-field{display:inline-flex;align-items:baseline;gap:8px;flex:1 1 200px}',
    '.ws-meta-line{flex:1 1 auto;border-bottom:1.5px solid #000000;min-width:110px;height:16px}',
    '.ws-score-line{display:inline-flex;align-items:baseline;gap:6px}',
    '.ws-score-blank{display:inline-block;width:44px;border-bottom:1.5px solid #000000;height:16px}',
    '.ws-section{margin-top:18px}',
    '.ws-section-head{break-after:avoid;page-break-after:avoid;margin-bottom:8px}',
    '.ws-section-title{margin:0 0 4px;font-size:17px;font-weight:700;color:#000000}',
    '.ws-directions{margin:0;font-size:13px;color:#000000}',
    '.ws-list{list-style:none;margin:6px 0 0;padding:0}',
    '.ws-item{display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-bottom:1px solid #808080;break-inside:avoid;page-break-inside:avoid}',
    '.ws-num{min-width:26px;font-size:15px;font-weight:700}',
    '.ws-body{flex:1 1 auto;min-width:0}',
    '.ws-prompt{margin:0 0 6px;font-size:14px;font-weight:700}',
    '.ws-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px}',
    '.ws-pic{display:block;width:64px;height:64px;object-fit:contain;border:1px solid #808080;padding:3px;background:#ffffff;flex:none}',
    '.ws-pic-sm{display:block;width:36px;height:36px;object-fit:contain;flex:none}',
    '.ws-word{font-size:21px;font-weight:700;letter-spacing:.02em;overflow-wrap:anywhere}',
    '.ws-listen{font-size:14px;font-style:italic;font-weight:700;color:#000000}',
    '.pc-dot{font-weight:400;color:#000000;margin:0 -0.02em}',
    '.ws-boxes{display:inline-flex;flex-wrap:wrap;align-items:center}',
    '.ws-box{display:inline-block;width:42px;height:42px;border:2px solid #000000;background:#ffffff}',
    '.ws-box+.ws-box{margin-left:-2px}',
    '.ws-box-span-2{width:84px}',
    '.ws-box-span-3{width:126px}',
    '.ws-box-span-4{width:168px}',
    '.ws-map-cell{display:inline-flex;flex-direction:column;align-items:center;gap:4px}',
    '.ws-map-cell+.ws-map-cell{margin-left:-2px}',
    '.ws-map-cue{font-size:12px;font-weight:700;color:#000000;line-height:1.1}',
    '.ws-sm-slots{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:8px}',
    '.ws-sm-slot{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700}',
    '.ws-sm-slot-box{display:inline-block;width:36px;height:36px;border:2px solid #000000;border-radius:5px;background:#ffffff}',
    '.ws-sm-choices{display:flex;flex-wrap:wrap;gap:10px;list-style:none;margin:10px 0 0;padding:0}',
    '.ws-sm-choice{display:inline-flex;flex-direction:column;align-items:center;gap:6px;min-width:82px;padding:8px 10px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;font-size:14px;font-weight:700;break-inside:avoid;page-break-inside:avoid}',
    '.ws-sm-num-box{display:inline-block;width:28px;height:24px;border:1.5px solid #000000;border-radius:4px;background:#ffffff}',
    '.ws-bank{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px;font-size:13px}',
    '.ws-bank-label{font-weight:700;margin-right:4px}',
    '.ws-chip{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border:1.5px solid #000000;border-radius:5px;font-size:14px;font-weight:700;background:#ffffff}',
    '.ws-missing{display:inline-flex;align-items:center;gap:4px;font-size:26px;font-weight:700;letter-spacing:.04em}',
    '.ws-blank{display:inline-block;min-width:34px;height:36px;border:2px solid #000000;border-radius:5px;background:#ffffff;vertical-align:middle}',
    '.ws-tiles{display:inline-flex;flex-wrap:wrap;gap:8px}',
    '.ws-tile{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:38px;padding:0 8px;border:2px solid #000000;border-radius:6px;font-size:20px;font-weight:700;background:#ffffff}',
    '.ws-choices{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:8px 0 0;padding:0}',
    '.ws-choice{display:inline-flex;align-items:center;gap:6px;padding:4px 14px;border:1.5px solid #000000;border-radius:999px;font-size:15px;font-weight:700;background:#ffffff}',
    '.ws-bubbles{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:8px 0 0;padding:0}',
    '.ws-bubble{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:34px;padding:0 6px;border:1.5px solid #000000;border-radius:999px;font-size:15px;font-weight:700;background:#ffffff}',
    '.ws-tap-dots{display:inline-flex;flex-wrap:wrap;gap:10px;align-items:center}',
    '.ws-tap-dot{display:inline-block;width:32px;height:32px;border:2px solid #000000;border-radius:999px;background:#ffffff}',
    '.ws-sounds-seq{font-size:20px;font-weight:700;letter-spacing:.04em}',
    '.ws-line{width:100%;max-width:380px;height:36px;margin-top:8px;border-bottom:2px solid #000000;border-top:1px dashed #808080}',
    '.ws-build-lines{display:flex;flex-wrap:wrap;gap:12px 26px;margin-top:10px;font-size:18px;font-weight:700}',
    '.ws-build-slot{display:inline-flex;align-items:baseline}',
    '.ws-build-blank{display:inline-block;width:52px;border-bottom:2px solid #000000;margin-right:2px}',
    '.ws-sort-bank{border:1.5px solid #000000;border-radius:6px;padding:8px 10px;margin:8px 0 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#ffffff}',
    '.ws-sort-cols{display:grid;gap:10px;margin-top:8px}',
    '.ws-sort-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}',
    '.ws-sort-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}',
    '.ws-sort-col{border:1.5px solid #000000;border-radius:6px;padding:8px 10px;min-height:130px;background:#ffffff;break-inside:avoid;page-break-inside:avoid}',
    '.ws-sort-col-head{margin:0 0 8px;padding-bottom:6px;border-bottom:1.5px solid #000000;font-size:14px;font-weight:700;text-align:center}',
    '.ws-sort-line{height:28px;border-bottom:1px solid #808080}',
    '.ws-trace-wrap{display:flex;flex-direction:column;gap:10px;margin-top:8px}',
    '.ws-trace-row{display:flex;flex-direction:column;gap:3px;max-width:600px;background:#ffffff;break-inside:avoid;page-break-inside:avoid}',
    '.ws-trace-svg{display:block;width:100%;height:auto;max-height:92px}',
    '.ws-trace-cue{margin:0;font-size:11.5px;font-style:italic;color:#000000}',
    '.ws-trace-letter{position:relative;z-index:1;font-size:66px;line-height:.88;font-weight:400;font-family:Arial,Helvetica,sans-serif;color:#808080}',
    '@supports (-webkit-text-stroke:1px #000000){.ws-trace-letter{color:#ffffff;-webkit-text-stroke:1.6px #808080}}',
    '.ws-scoops{display:inline-flex;gap:8px;align-items:center;margin-top:6px}',
    '.ws-scoop{display:inline-block;width:52px;height:18px;border-bottom:2px solid #000000;border-left:1px solid #808080;border-right:1px solid #808080;border-radius:0 0 18px 18px}',
    '.ws-fluency{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px;font-size:13px}',
    '.ws-check-item{display:inline-flex;align-items:center;gap:6px}',
    '.ws-checkbox{display:inline-block;width:16px;height:16px;border:1.5px solid #000000;background:#ffffff}',
    '.ws-passage{margin:6px 0 8px;padding:10px 12px;border:1.5px solid #000000;font-size:15px;line-height:1.65}',
    '.ws-passage p{margin:0 0 6px}.ws-passage p:last-child{margin-bottom:0}',
    '.ws-credits{margin-top:18px;padding-top:8px;border-top:1px solid #808080;font-size:11px;line-height:1.4;color:#000000}',
    '.ws-examples{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.ws-examples-head{margin:0 0 4px;font-weight:700;font-size:12.5px;color:#000000}',
    '.ws-examples-list{margin:0;padding-left:18px;font-size:12.5px;line-height:1.4}',
    '.ws-examples-item{margin:2px 0;break-inside:avoid}',
    '.ws-credits p{margin:2px 0;overflow-wrap:anywhere}',
    '.ws-key{break-before:page;page-break-before:always;margin-top:24px;padding-top:12px;border-top:2px solid #000000}',
    '.ws-read-aloud{break-before:page;page-break-before:always;margin-top:24px;padding-top:12px;border-top:2px solid #000000}',
    '.ws-key-banner{margin:0 0 12px;padding:8px 12px;border:2px solid #000000;font-size:14px;font-weight:700;background:#ffffff}',
    '.ws-key h2,.ws-read-aloud h2{margin:0 0 8px;font-size:18px}.ws-key h3,.ws-read-aloud h3{margin:12px 0 4px;font-size:15px}',
    '.ws-key-list{margin:4px 0 10px;padding-left:24px;font-size:14px;line-height:1.55}',
    '.ws-key-list li{margin:4px 0;break-inside:avoid;page-break-inside:avoid}',
    'body.ws-density-compact{line-height:1.25;font-size:13px}',
    'body.ws-density-compact .ws-header{padding-bottom:6px;margin-bottom:8px}',
    'body.ws-density-compact .ws-title{font-size:19px;margin-bottom:6px}',
    'body.ws-density-compact .ws-section{margin-top:10px}',
    'body.ws-density-compact .ws-section-title{font-size:15px}',
    'body.ws-density-compact .ws-directions{font-size:12px}',
    'body.ws-density-compact .ws-item{padding:6px 0;gap:8px}',
    'body.ws-density-compact .ws-word{font-size:18px}',
    'body.ws-density-compact .ws-pic{width:48px;height:48px}',
    'body.ws-density-compact .ws-box{width:34px;height:34px}',
    'body.ws-density-compact .ws-box-span-2{width:68px}',
    'body.ws-density-compact .ws-box-span-3{width:102px}',
    'body.ws-density-compact .ws-box-span-4{width:136px}',
    'body.ws-density-compact .ws-line{height:24px;margin-top:4px}',
    'body.ws-density-compact .ws-trace-svg{max-height:70px}',
    'body.ws-density-compact .ws-trace-letter{font-size:52px}',
    'body.ws-density-primary{line-height:1.5;font-size:17px}',
    'body.ws-density-primary .ws-title{font-size:28px}',
    'body.ws-density-primary .ws-subtitle{font-size:16px}',
    'body.ws-density-primary .ws-meta{font-size:17px}',
    'body.ws-density-primary .ws-section{margin-top:24px}',
    'body.ws-density-primary .ws-section-title{font-size:21px}',
    'body.ws-density-primary .ws-directions{font-size:16px}',
    'body.ws-density-primary .ws-item{padding:14px 0;gap:16px}',
    'body.ws-density-primary .ws-num{font-size:19px;min-width:34px}',
    'body.ws-density-primary .ws-prompt{font-size:17px}',
    'body.ws-density-primary .ws-word{font-size:26px}',
    'body.ws-density-primary .ws-pic{width:78px;height:78px}',
    'body.ws-density-primary .ws-box{width:54px;height:54px}',
    'body.ws-density-primary .ws-box-span-2{width:108px}',
    'body.ws-density-primary .ws-box-span-3{width:162px}',
    'body.ws-density-primary .ws-box-span-4{width:216px}',
    'body.ws-density-primary .ws-tile{min-width:44px;height:48px;font-size:24px}',
    'body.ws-density-primary .ws-choice{font-size:19px;padding:6px 18px}',
    'body.ws-density-primary .ws-bubble{min-width:44px;height:44px;font-size:19px}',
    'body.ws-density-primary .ws-line{height:54px;margin-top:10px}',
    'body.ws-density-primary .ws-trace-svg{max-height:118px}',
    'body.ws-density-primary .ws-trace-letter{font-size:84px}',
    '@media print{body{margin:0;max-width:none;padding:0}.ws-noprint{display:none}.ws-key,.ws-read-aloud{break-before:page;page-break-before:always;margin-top:0;border-top:none}}',
    ':focus-visible{outline:3px solid #000000;outline-offset:2px}',
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}',
    '@media (forced-colors:active){body,.ws-header,.ws-section,.ws-box,.ws-tile,.ws-choice,.ws-bubble,.ws-bilingual-box,.ws-family-note,.ws-self-reflect,.ws-glossary,.ws-examples,.ws-key-banner,.ws-form-badge{background:Canvas;color:CanvasText;border-color:CanvasText}}'
  ].join('');
  var WS_CVD_STANDALONE_CSS = [
    ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}',
    ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}',
    ':root[data-cvd-palette="okabe-ito"] .ws-header,:root[data-cvd-palette="okabe-ito"] .di-head{border-bottom:3px solid #0072B2}',
    ':root[data-cvd-palette="okabe-ito"] .ws-section,:root[data-cvd-palette="okabe-ito"] .fc-card,:root[data-cvd-palette="okabe-ito"] .di-sec,:root[data-cvd-palette="okabe-ito"] .di-box{border-color:#0072B2}',
    ':root[data-cvd-palette="okabe-ito"] .ws-bilingual-box,:root[data-cvd-palette="okabe-ito"] .ws-examples,:root[data-cvd-palette="okabe-ito"] .di-say{border-left:4px solid #D55E00}',
    ':root[data-cvd-palette="okabe-ito"] .ws-form-badge,:root[data-cvd-palette="okabe-ito"] .ws-key-banner,:root[data-cvd-palette="okabe-ito"] .ws-self-reflect{border-color:#009E73}'
  ].join('');
  function wsCvdAttr(opts) {
    return !!(opts && opts.cvdPalette) ? ' data-cvd-palette="okabe-ito"' : '';
  }
  function wsCvdCss(opts) {
    return !!(opts && opts.cvdPalette) ? WS_CVD_STANDALONE_CSS : '';
  }

  function wsWorkedExamplesForSections(sections) {
    var out = [];
    var seen = Object.create(null);
    var add = function (key, label, text) {
      if (seen[key] || out.length >= 3) return;
      seen[key] = true;
      out.push({ label: label, text: text });
    };
    (Array.isArray(sections) ? sections : []).forEach(function (sec) {
      var act = sec && String(sec.activity || '');
      if (act === 'mapping' || act === 'orthography') {
        add('map', 'Sound-to-Letter Mapping', 'Parallel example: Say "ship" slowly -> /sh/ /i/ /p/ (3 sounds, 3 sound boxes: [sh] [i] [p]).');
      } else if (act === 'blending') {
        add('blend', 'Blending Sounds', 'Parallel example: Slide the sounds together smoothly: /m/ - /a/ - /p/ -> "map".');
      } else if (act === 'segmentation' || act === 'counting') {
        add('seg', 'Counting & Segmenting Sounds', 'Parallel example: Tap one finger for each sound in "frog": /f/ /r/ /o/ /g/ (4 sounds).');
      } else if (act === 'decoding' || act === 'word_families') {
        add('dec', 'Decoding Word Patterns', 'Parallel example: Spot the vowel pattern first: in "cake", final e makes the a say its name.');
      } else if (act === 'syllable_counting' || act === 'syllable_blending') {
        add('syl', 'Syllable Claps & Scoops', 'Parallel example: Clap each vowel beat: "bas-ket" = 2 syllables; "but-ter-fly" = 3 syllables.');
      } else if (act === 'rhyming') {
        add('rhyme', 'Listening for Rhymes', 'Parallel example: Rhyming words share the same ending sound: "cat" and "hat" both end in "-at".');
      } else if (act === 'sound_sort') {
        add('sort', 'Sorting by Sound Pattern', 'Parallel example: Say each word aloud, listen for the target vowel or blend, and write it in the matching column.');
      } else if (act === 'spelling_bee' || act === 'missing_letter' || act === 'word_scramble') {
        add('spell', 'Spelling & Missing Letters', 'Parallel example: Stretch the word sound by sound ("s-t-o-p") and check each letter matches a sound.');
      } else if (act === 'manipulation') {
        add('manip', 'Sound Swapping', 'Parallel example: Change the first sound in "cat" from /c/ to /b/ -> "bat".');
      } else if (act === 'read_sentence' || act === 'sentence_match' || act === 'read_passage') {
        add('read', 'Reading in Context', 'Parallel example: Sound out tricky words smoothly, then reread the full sentence to check that it makes sense.');
      } else if (act === 'letter_tracing') {
        add('trace', 'Letter Formation', 'Parallel example: Start at the top dot, follow the stroke path smoothly, and rest letters on the baseline.');
      }
    });
    return out;
  }

  function wsWorkedExamplesHtml(list) {
    var items = Array.isArray(list) ? list.filter(function (ex) { return ex && ex.text; }) : [];
    if (!items.length) return '';
    return '<section class="ws-examples" data-paper-examples="1">'
      + '<p class="ws-examples-head">Worked Example Reference (Practice)</p>'
      + '<ul class="ws-examples-list">'
      + items.map(function (ex) {
          return '<li class="ws-examples-item"><strong>' + wsEsc(ex.label || 'Example') + ':</strong> ' + wsEsc(ex.text) + '</li>';
        }).join('')
      + '</ul></section>';
  }

  function buildWordSoundsWorksheetHtml(lessonOrState, options) {
    var model = normalizeWorksheetModel(lessonOrState, options);
    var fmt = function (text, allowSyl) {
      return wsFormatSyllableText(text, model.syllablesOn && allowSyl !== false, model.syllablesSrc);
    };
    var picTag = function (word, neutralAlt, small) {
      var p = model.pictureFor(word);
      if (!p) return '';
      return '<img class="' + (small ? 'ws-pic-sm' : 'ws-pic') + '" src="' + wsEsc(p.uri) + '" alt="' + wsEsc(neutralAlt ? neutralAlt : word) + '">';
    };

    var keyBlocks = [];
    var readAloudBlocks = [];
    var sectionsHtml = model.sections.map(function (sec) {
      var act = sec.activity;
      var allowSyl = !WS_NO_SYLLABLES[act];
      if (act === 'sound_sort') {
        var boards = buildSoundSortBoards(sec.items);
        var sortKeyLines = [];
        var boardsHtml = boards.map(function (b, bIdx) {
          var bankHtml = '<div class="ws-sort-bank"><span class="ws-bank-label">Word bank:</span>' + b.bank.map(function (w) {
            return '<span class="ws-chip">' + picTag(w, '', true) + '<span>' + fmt(w, true) + '</span></span>';
          }).join('') + '</div>';
          var colClass = b.columns.length >= 3 ? 'ws-sort-cols ws-sort-cols-3' : 'ws-sort-cols ws-sort-cols-2';
          var colsHtml = '<div class="' + colClass + '">' + b.columns.map(function (col) {
            var linesCount = Math.max(4, col.words.length + 1);
            var linesHtml = '';
            for (var li = 0; li < linesCount; li++) linesHtml += '<div class="ws-sort-line"></div>';
            sortKeyLines.push(col.heading + ': ' + (col.words.length ? col.words.join(', ') : '(none)'));
            return '<div class="ws-sort-col"><h4 class="ws-sort-col-head">' + wsEsc(col.heading) + '</h4>' + linesHtml + '</div>';
          }).join('') + '</div>';
          return '<div class="ws-sort-board" data-sort-board="' + (bIdx + 1) + '">' + bankHtml + colsHtml + '</div>';
        }).join('');
        keyBlocks.push({ heading: sec.label, lines: sortKeyLines });
        return '<section class="ws-section" data-activity="sound_sort">'
          + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(sec.label) + '</h2><p class="ws-directions">' + wsEsc(sec.directions) + '</p></div>'
          + boardsHtml + '</section>';
      }

      var secKeyLines = [];
      var secReadAloudLines = [];
      var isReadAloudSec = !!WS_READ_ALOUD_ACTIVITIES[act];
      var itemsHtml = sec.items.map(function (it, idx) {
        var n = idx + 1;
        var neutralAlt = 'Picture clue ' + n;
        var hidePic = !!WS_HIDE_PICTURE[act];
        var hideWord = !!WS_HIDE_WORD[act];
        var inner = '';

        if (act === 'mapping') {
          var pic = picTag(it.word, model.showListeningWords ? '' : neutralAlt, false);
          var mapCells = wsMappingCells(it);
          var boxes = mapCells.map(function (cell) {
            var spanCls = cell.span > 1 ? (' ws-box-span-' + Math.min(4, cell.span)) : '';
            var spanAttr = cell.span > 1 ? (' data-span="' + cell.span + '"') : '';
            var boxHtml = '<span class="ws-box' + spanCls + '"' + spanAttr + '></span>';
            if (model.showListeningWords && cell.sounds && cell.sounds.length) {
              var cueTxt = cell.sounds.map(wsSoundLabel).join(' ');
              return '<span class="ws-map-cell"><span class="ws-map-cue">' + wsEsc(cueTxt) + '</span>' + boxHtml + '</span>';
            }
            return boxHtml;
          }).join('');
          var bank = model.hintsOn && it.bank && it.bank.length
            ? '<div class="ws-bank"><span class="ws-bank-label">Letter bank:</span>' + it.bank.map(function (g) { return '<span class="ws-chip">' + wsEsc(g) + '</span>'; }).join('') + '</div>'
            : '';
          var mapPrompt = it.customPrompt
            ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>'
            : (!pic && !model.showListeningWords ? '<p class="ws-prompt ws-listen">Listen to your teacher:</p>' : '');
          inner = mapPrompt
            + '<div class="ws-row">' + pic + '<div class="ws-boxes" data-sound-boxes="' + it.soundCount + '">' + boxes + '</div></div>' + bank;
        } else if (act === 'missing_letter') {
          var mlPic = picTag(it.word, neutralAlt, false);
          var mlWord = '<div class="ws-missing">' + it.letters.map(function (ch, ci) {
            return ci === it.hiddenIndex ? '<span class="ws-blank" aria-label="missing letter"></span>' : '<span>' + wsEsc(ch) + '</span>';
          }).join('') + '</div>';
          var mlChoices = '<ul class="ws-choices">' + (it.choices || []).map(function (c) {
            return '<li class="ws-choice">' + wsEsc(c) + '</li>';
          }).join('') + '</ul>';
          var mlPrompt = it.customPrompt
            ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>'
            : (!mlPic ? '<p class="ws-prompt ws-listen">Listen to your teacher:</p>' : '');
          inner = mlPrompt
            + '<div class="ws-row">' + mlPic + mlWord + '</div>' + mlChoices;
        } else if (act === 'word_scramble') {
          var wsPic = picTag(it.word, neutralAlt, false);
          var tiles = '<div class="ws-tiles">' + (it.tiles || []).map(function (t) {
            return '<span class="ws-tile">' + wsEsc(t) + '</span>';
          }).join('') + '</div>';
          var wsScrPrompt = it.customPrompt
            ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>'
            : (!wsPic ? '<p class="ws-prompt ws-listen">Listen to your teacher:</p>' : '');
          inner = wsScrPrompt
            + '<div class="ws-row">' + wsPic + tiles + '</div><div class="ws-line"></div>';
        } else if (act === 'counting') {
          var ctPic = picTag(it.word, model.showListeningWords ? '' : neutralAlt, false);
          var bubbles = '<ul class="ws-bubbles">' + (it.values || ['1', '2', '3', '4', '5', '6']).map(function (v) {
            return '<li class="ws-bubble">' + wsEsc(v) + '</li>';
          }).join('') + '</ul>';
          var ctCue = model.showListeningWords
            ? '<span class="ws-word">' + fmt(it.word, allowSyl) + '</span>'
            : '<span class="ws-listen">Listen to your teacher:</span>';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + '<div class="ws-row">' + ctPic + ctCue + '</div>' + bubbles;
        } else if (act === 'isolation') {
          var isoPic = picTag(it.word, model.showListeningWords ? '' : neutralAlt, false);
          var isoChoices = '<ul class="ws-choices">' + (it.choices || []).map(function (c) {
            return '<li class="ws-choice">' + wsEsc(wsSoundLabel(c)) + '</li>';
          }).join('') + '</ul>';
          var isoPromptHtml = it.customPrompt
            ? wsEsc(it.customPrompt)
            : (model.showListeningWords
              ? ('What is the ' + wsEsc(it.positionName) + ' sound in ' + fmt(it.word, allowSyl) + '?')
              : ('Listen to your teacher: What is the ' + wsEsc(it.positionName) + ' sound?'));
          var isoRowHtml = model.showListeningWords
            ? '<div class="ws-row">' + isoPic + '<span class="ws-word">' + fmt(it.word, allowSyl) + '</span></div>'
            : (isoPic ? '<div class="ws-row">' + isoPic + '</div>' : '');
          inner = '<p class="ws-prompt">' + isoPromptHtml + '</p>' + isoRowHtml + isoChoices;
        } else if (act === 'segmentation') {
          var segPic = picTag(it.word, model.showListeningWords ? '' : neutralAlt, false);
          var dots = '';
          for (var di = 0; di < it.slotCount; di++) dots += '<span class="ws-tap-dot"></span>';
          var segBank = model.hintsOn && it.chips && it.chips.length
            ? '<div class="ws-bank"><span class="ws-bank-label">Sound bank:</span>' + it.chips.map(function (s) { return '<span class="ws-chip">' + wsEsc(wsSoundLabel(s)) + '</span>'; }).join('') + '</div>'
            : '';
          var segCue = model.showListeningWords
            ? '<span class="ws-word">' + fmt(it.word, allowSyl) + '</span>'
            : '<span class="ws-listen">Listen to your teacher:</span>';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + '<div class="ws-row">' + segPic + segCue + '<div class="ws-tap-dots" data-tap-dots="' + it.slotCount + '">' + dots + '</div></div>'
            + '<div class="ws-line"></div>' + segBank;
        } else if (act === 'blending') {
          var seq = model.showListeningWords
            ? '<div class="ws-sounds-seq">' + (it.sounds || []).map(wsSoundLabel).map(wsEsc).join(' \u00b7 ') + '</div>'
            : '<div class="ws-row"><span class="ws-listen">Listen to your teacher:</span></div>';
          var bChoices = it.choices && it.choices.length
            ? '<ul class="ws-choices">' + it.choices.map(function (c) { return '<li class="ws-choice">' + fmt(c, allowSyl) + '</li>'; }).join('') + '</ul>'
            : '';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + seq + '<div class="ws-line"></div>' + bChoices;
        } else if (act === 'rhyming') {
          var rhPic = picTag(it.word, '', false);
          var rhChoices = '<ul class="ws-choices">' + (it.choices || []).map(function (c) {
            return '<li class="ws-choice">' + picTag(c, '', true) + '<span>' + fmt(c, allowSyl) + '</span></li>';
          }).join('') + '</ul>';
          var rhPromptHtml = it.customPrompt ? wsEsc(it.customPrompt) : ('Circle the word that rhymes with ' + fmt(it.word, allowSyl) + ':');
          inner = '<p class="ws-prompt">' + rhPromptHtml + '</p>'
            + '<div class="ws-row">' + rhPic + '<span class="ws-word">' + fmt(it.word, allowSyl) + '</span></div>' + rhChoices;
        } else if (act === 'word_families') {
          var wfPic = picTag(it.word, '', false);
          var wfList = it.chips && it.chips.length
            ? '<ul class="ws-choices">' + it.chips.map(function (c) { return '<li class="ws-choice">' + fmt(c.text, allowSyl) + '</li>'; }).join('') + '</ul>'
            : '';
          var buildSlots = '<div class="ws-build-lines">'
            + '<span class="ws-build-slot"><span class="ws-build-blank"></span><span>' + wsEsc(it.rime) + '</span></span>'
            + '<span class="ws-build-slot"><span class="ws-build-blank"></span><span>' + wsEsc(it.rime) + '</span></span>'
            + '<span class="ws-build-slot"><span class="ws-build-blank"></span><span>' + wsEsc(it.rime) + '</span></span>'
            + '</div>';
          var wfPromptHtml = it.customPrompt ? wsEsc(it.customPrompt) : ('Word family: -' + wsEsc(it.rime) + ' (like ' + fmt(it.word, allowSyl) + ')');
          inner = '<p class="ws-prompt">' + wfPromptHtml + '</p>'
            + '<div class="ws-row">' + wfPic + '<span class="ws-word">-' + wsEsc(it.rime) + '</span></div>' + wfList + buildSlots;
        } else if (act === 'letter_tracing') {
          var ltPic = picTag(it.word, '', false);
          var rowsHtml = (it.parts || []).map(function (part) {
            var stripSvg = buildLetterTracingStripSvg(part.letter, { scaffolded: model.hintsOn });
            var cue = wsLetterStrokeCue(part.letter);
            return '<div class="ws-trace-row" data-trace-case="' + wsEsc(part.kind || 'letter') + '">'
              + stripSvg
              + (cue ? '<p class="ws-trace-cue">' + wsEsc(cue) + '</p>' : '')
              + '</div>';
          }).join('');
          var ltPromptHtml = it.customPrompt ? wsEsc(it.customPrompt) : ('Trace ' + wsEsc(it.parts.map(function (p) { return p.letter; }).join(' and ')) + ' (for ' + wsEsc(it.word) + ')');
          inner = '<div class="ws-row">' + ltPic + '<p class="ws-prompt">' + ltPromptHtml + '</p></div>'
            + '<div class="ws-trace-wrap">' + rowsHtml + '</div>';
        } else if (act === 'orthography' || act === 'spelling_bee') {
          var spPic = picTag(it.word, neutralAlt, false);
          var scaffold = '';
          if (model.hintsOn) {
            var sCount = it.lengthHint ? it.word.length : it.soundCount;
            var sBoxes = '';
            for (var sbi = 0; sbi < sCount; sbi++) sBoxes += '<span class="ws-box"></span>';
            scaffold += '<div class="ws-boxes" data-sound-boxes="' + sCount + '">' + sBoxes + '</div>';
            if (it.letterBank && it.letterBank.length) {
              scaffold += '<div class="ws-bank"><span class="ws-bank-label">Letters:</span>' + it.letterBank.map(function (l) { return '<span class="ws-chip">' + wsEsc(l) + '</span>'; }).join('') + '</div>';
            }
          }
          var spPromptHtml = it.customPrompt ? wsEsc(it.customPrompt) : ('Listen to your teacher and write word #' + n + ':');
          inner = '<p class="ws-prompt">' + spPromptHtml + '</p>'
            + '<div class="ws-row">' + spPic + scaffold + '</div><div class="ws-line"></div>';
        } else if (act === 'syllable_counting') {
          var scPic = picTag(it.word, model.showListeningWords ? '' : neutralAlt, false);
          var scBubbles = '<ul class="ws-bubbles">' + (it.values || ['1', '2', '3', '4', '5']).map(function (v) {
            return '<li class="ws-bubble">' + wsEsc(v) + '</li>';
          }).join('') + '</ul>';
          var scoops = '<div class="ws-scoops" aria-hidden="true"><span class="ws-scoop"></span><span class="ws-scoop"></span><span class="ws-scoop"></span></div>';
          var scCue = model.showListeningWords
            ? '<span class="ws-word">' + wsEsc(it.word) + '</span>'
            : '<span class="ws-listen">Listen to your teacher:</span>';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + '<div class="ws-row">' + scPic + scCue + '</div>' + scoops + scBubbles;
        } else if (act === 'syllable_blending') {
          var sbSeq = model.showListeningWords
            ? '<div class="ws-sounds-seq">' + (it.syllables || []).map(wsEsc).join(' \u00b7 ') + '</div>'
            : '<div class="ws-row"><span class="ws-listen">Listen to your teacher:</span></div>';
          var sbChoices = it.choices && it.choices.length
            ? '<ul class="ws-choices">' + it.choices.map(function (c) { return '<li class="ws-choice">' + fmt(c, allowSyl) + '</li>'; }).join('') + '</ul>'
            : '';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + sbSeq + '<div class="ws-line"></div>' + sbChoices;
        } else if (act === 'manipulation') {
          var mChoices = it.choices && it.choices.length
            ? '<ul class="ws-choices">' + it.choices.map(function (c) { return '<li class="ws-choice">' + fmt(c, allowSyl) + '</li>'; }).join('') + '</ul>'
            : '';
          inner = '<p class="ws-prompt">' + wsEsc(it.prompt) + '</p><div class="ws-line"></div>' + mChoices;
        } else if (act === 'decoding') {
          var dChecks = '<div class="ws-fluency"><span class="ws-check-item"><span class="ws-checkbox"></span> Read aloud</span><span class="ws-check-item"><span class="ws-checkbox"></span> Read smoothly</span></div>';
          var dChoicesWithPic = (it.choices || []).filter(function (c) { return c && c.text && model.hasPicture(c.text); });
          var dTargetInChoices = (it.choices || []).some(function (c) { return c && String(c.text || '').toLowerCase() === String(it.word || '').toLowerCase(); });
          var dTargetHasPic = !dTargetInChoices || model.hasPicture(it.word);
          var dPics = dChoicesWithPic.length >= 2 && dTargetHasPic
            ? '<ul class="ws-choices">' + dChoicesWithPic.map(function (c) {
                var img = picTag(c.text, 'Picture choice', true);
                return img ? '<li class="ws-choice">' + img + '</li>' : '';
              }).join('') + '</ul>'
            : '';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + '<div class="ws-row"><span class="ws-word">' + fmt(it.word, allowSyl) + '</span></div>' + dChecks + dPics;
        } else if (act === 'read_sentence') {
          var rsPic = picTag(it.word, neutralAlt, false);
          var rsSentence = it.customPromptNoBlank
            ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>'
            : '<p class="ws-prompt">' + fmt(it.before, allowSyl) + '<span class="ws-blank" aria-label="blank"></span>' + fmt(it.after, allowSyl) + '</p>';
          var rsChoices = '<ul class="ws-choices">' + (it.options || []).map(function (c) {
            return '<li class="ws-choice">' + fmt(c, allowSyl) + '</li>';
          }).join('') + '</ul>';
          var rsFluency = '<div class="ws-fluency"><span class="ws-check-item"><span class="ws-checkbox"></span> Read the completed sentence aloud</span></div>';
          inner = '<div class="ws-row">' + rsPic + '<div>' + rsSentence + rsChoices + rsFluency + '</div></div>';
        } else if (act === 'read_passage') {
          var rpBody = '<div class="ws-passage">' + (it.lines || []).map(function (ln) {
            if (ln.before != null || ln.after != null) return '<p>' + fmt(ln.before, allowSyl) + '<span class="ws-blank" aria-label="blank"></span>' + fmt(ln.after, allowSyl) + '</p>';
            return '<p>' + fmt(ln.text, allowSyl) + '</p>';
          }).join('') + '</div>';
          var rpFluency = '<div class="ws-fluency">'
            + '<span class="ws-check-item"><span class="ws-checkbox"></span> 1st read</span>'
            + '<span class="ws-check-item"><span class="ws-checkbox"></span> 2nd read</span>'
            + '<span class="ws-check-item"><span class="ws-checkbox"></span> 3rd read</span></div>';
          var rpChoices = it.options && it.options.length
            ? '<ul class="ws-choices">' + it.options.map(function (c) { return '<li class="ws-choice">' + fmt(c, allowSyl) + '</li>'; }).join('') + '</ul>'
            : '<div class="ws-line"></div>';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + rpBody + rpFluency + rpChoices;
        } else if (act === 'sentence_match') {
          var smPromptTxt = it.customPrompt || it.sentence || it.word;
          var smSeqCount = Math.max(1, (Array.isArray(it.sequence) && it.sequence.length) || 1);
          var smSlotsHtml = '<div class="ws-sm-slots" data-sm-slots="' + smSeqCount + '">';
          for (var smi = 0; smi < smSeqCount; smi++) {
            smSlotsHtml += '<span class="ws-sm-slot"><span>' + (smi + 1) + '.</span><span class="ws-sm-slot-box" aria-label="sequence box ' + (smi + 1) + '"></span></span>';
          }
          smSlotsHtml += '</div>';
          var smChoicesList = Array.isArray(it.choices) && it.choices.length ? it.choices : (Array.isArray(it.tiles) ? it.tiles : []);
          var smChoicesHtml = smChoicesList.length
            ? '<ul class="ws-sm-choices">' + smChoicesList.map(function (c) {
                var cTxt = typeof c === 'string' ? c : String((c && c.text) || '');
                var cPic = picTag(cTxt, '', true);
                return '<li class="ws-sm-choice">' + cPic + '<span>' + fmt(cTxt, allowSyl) + '</span><span class="ws-sm-num-box" aria-label="order number"></span></li>';
              }).join('') + '</ul>'
            : '';
          inner = '<p class="ws-prompt ws-sm-sentence">' + fmt(smPromptTxt, allowSyl) + '</p>' + smSlotsHtml + smChoicesHtml;
        } else {
          var fPic = !hidePic ? picTag(it.word, '', false) : '';
          inner = (it.customPrompt ? '<p class="ws-prompt">' + wsEsc(it.customPrompt) + '</p>' : '')
            + '<div class="ws-row">' + fPic + (!hideWord ? '<span class="ws-word">' + fmt(it.word, allowSyl) + '</span>' : '') + '</div><div class="ws-line"></div>';
        }

        secKeyLines.push(wsKeyEntryText(act, it));
        if (isReadAloudSec) secReadAloudLines.push(wsReadAloudEntryText(act, it));
        return '<li class="ws-item"><span class="ws-num">' + n + '.</span><div class="ws-body">' + inner + '</div></li>';
      }).join('');

      keyBlocks.push({ heading: sec.label, lines: secKeyLines });
      if (secReadAloudLines.length) readAloudBlocks.push({ heading: sec.label, lines: secReadAloudLines });
      return '<section class="ws-section" data-activity="' + wsEsc(act) + '">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(sec.label) + '</h2><p class="ws-directions">' + wsEsc(sec.directions) + '</p></div>'
        + '<ol class="ws-list">' + itemsHtml + '</ol></section>';
    }).join('\n');

    var creditLines = model.computeCredits();
    var creditsHtml = creditLines.length
      ? '<footer class="ws-credits">' + creditLines.map(function (line) {
          return '<p>' + wsEsc(String(line).replace(/\b[a-z][a-z0-9+.-]{1,12}:\/\/+/gi, '')) + '</p>';
        }).join('') + '</footer>'
      : '';

    var formBadge = wsFormBadgeLabel(model.form);
    var formSuffix = formBadge ? (' \u00b7 ' + formBadge) : '';
    var keyHtml = '';
    if (model.answerKeyOn && keyBlocks.length) {
      keyHtml = '<section class="ws-key" aria-label="Teacher answer key">'
        + '<p class="ws-key-banner">' + wsEsc(WS_KEY_NOTICE) + '</p>'
        + '<h2>Teacher Answer Key &amp; Read-Aloud List' + wsEsc(formSuffix) + '</h2>'
        + keyBlocks.map(function (kb) {
            return '<h3>' + wsEsc(kb.heading) + '</h3><ol class="ws-key-list">' + kb.lines.map(function (line) {
              return '<li>' + wsEsc(line) + '</li>';
            }).join('') + '</ol>';
          }).join('')
        + '</section>';
    } else if (!model.answerKeyOn && !model.showListeningWords && model.teacherReadAloud && readAloudBlocks.length) {
      keyHtml = '<section class="ws-read-aloud" data-teacher-read-aloud="true" aria-label="Teacher read-aloud list">'
        + '<p class="ws-key-banner">' + wsEsc(WS_READ_ALOUD_NOTICE) + '</p>'
        + '<h2>Teacher Read-Aloud List' + wsEsc(formSuffix) + '</h2>'
        + readAloudBlocks.map(function (rb) {
            return '<h3>' + wsEsc(rb.heading) + '</h3><ol class="ws-key-list">' + rb.lines.map(function (line) {
              return '<li>' + wsEsc(line) + '</li>';
            }).join('') + '</ol>';
          }).join('')
        + '</section>';
    }

    var titleHtml = formBadge
      ? '<div class="ws-title-row"><h1 class="ws-title">' + wsEsc(model.title) + '</h1><span class="ws-form-badge" data-ws-form="' + wsEsc(model.form) + '">' + wsEsc(formBadge) + '</span></div>'
      : '<h1 class="ws-title">' + wsEsc(model.title) + '</h1>';

    return [
      '<!doctype html>',
      '<html lang="en"' + wsCvdAttr(options) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 Activity Worksheet</title>',
      '<style>' + WS_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(options) + '</style>',
      '</head>',
      '<body class="ws-density-' + wsEsc(model.density || 'standard') + '" data-font-family="' + wsEsc(model.fontFamily) + '" data-page-size="' + wsEsc(model.pageSize) + '" data-form="' + wsEsc(model.form) + '"' + (model.easier ? ' data-easier="true"' : '') + '>',
      '<p class="ws-noprint">Print from your browser menu (Ctrl+P or Cmd+P). Keep the scale at 100%.</p>',
      '<header class="ws-header">',
      titleHtml,
      wsSubtitleHtml(model.subtitle),
      wsHeaderMetaHtml(model.headerFields),
      '</header>',
      '<main>',
      wsBilingualHeaderHtml(model.bilingual),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsBilingualGlossaryHtml(model.bilingualGlossary, model.bilingualLang, model.homeLanguages),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsWorkedExamplesHtml(model.workedExamples),
      sectionsHtml || '<p>No worksheet items are available yet.</p>',
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsSelfReflectionHtml(model.selfReflection),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsBilingualFamilyHtml(model.bilingual),
      creditsHtml,
      keyHtml,
      '</main>',
      wsTemplateScriptTag('word-sounds', model, {
        pictures: model.picturesOn,
        answerKey: model.answerKeyOn,
        hints: model.hintsOn,
        syllables: model.syllablesOn,
        showListeningWords: model.showListeningWords,
        form: model.form,
        easier: model.easier,
        fontFamily: model.fontFamily,
        pageSize: model.pageSize,
        bilingualLang: model.bilingualLang,
        selfReflection: !!model.selfReflection
      }),
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildWordSoundsTeacherKeyHtml(lessonOrState, options) {
    var model = normalizeWorksheetModel(lessonOrState, Object.assign({}, options || {}, { answerKey: true }));
    var formBadge = wsFormBadgeLabel(model.form);
    var formSuffix = formBadge ? (' \u00b7 ' + formBadge) : '';
    var keyBlocks = [];
    var readAloudBlocks = [];
    model.sections.forEach(function (sec) {
      var act = sec.activity;
      if (act === 'sound_sort') {
        var boards = buildSoundSortBoards(sec.items);
        var sortLines = [];
        boards.forEach(function (b) {
          b.columns.forEach(function (col) {
            sortLines.push(col.heading + ': ' + (col.words.length ? col.words.join(', ') : '(none)'));
          });
        });
        keyBlocks.push({ heading: sec.label, lines: sortLines });
        return;
      }
      var secLines = sec.items.map(function (it) { return wsKeyEntryText(act, it); });
      keyBlocks.push({ heading: sec.label, lines: secLines });
      if (WS_READ_ALOUD_ACTIVITIES[act]) {
        readAloudBlocks.push({
          heading: sec.label,
          lines: sec.items.map(function (it) { return wsReadAloudEntryText(act, it); })
        });
      }
    });
    var keyBody = keyBlocks.map(function (kb) {
      return '<h3>' + wsEsc(kb.heading) + '</h3><ol class="ws-key-list">' + kb.lines.map(function (line) {
        return '<li>' + wsEsc(line) + '</li>';
      }).join('') + '</ol>';
    }).join('');
    var raSection = readAloudBlocks.length
      ? '<section class="ws-read-aloud" data-teacher-read-aloud="true" aria-label="Teacher read-aloud list">'
        + '<h2>Teacher Read-Aloud Script' + wsEsc(formSuffix) + '</h2>'
        + readAloudBlocks.map(function (rb) {
            return '<h3>' + wsEsc(rb.heading) + '</h3><ol class="ws-key-list">' + rb.lines.map(function (line) {
              return '<li>' + wsEsc(line) + '</li>';
            }).join('') + '</ol>';
          }).join('')
        + '</section>'
      : '';
    return [
      '<!doctype html>',
      '<html lang="en"' + wsCvdAttr(options) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 Teacher Key &amp; Read-Aloud Script</title>',
      '<style>' + WS_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(options) + '.ws-key-standalone{margin-top:0;padding-top:0;border-top:none;break-before:auto;page-break-before:auto}</style>',
      '</head>',
      '<body class="ws-density-' + wsEsc(model.density || 'standard') + '" data-font-family="' + wsEsc(model.fontFamily) + '" data-page-size="' + wsEsc(model.pageSize) + '" data-form="' + wsEsc(model.form) + '">',
      '<p class="ws-noprint">Teacher copy only. Print from your browser menu (Ctrl+P or Cmd+P).</p>',
      '<header class="ws-header">',
      '<h1 class="ws-title">' + wsEsc(model.title) + wsEsc(formSuffix) + '</h1>',
      '<p class="ws-key-banner">' + wsEsc(WS_KEY_NOTICE) + '</p>',
      '</header>',
      '<main>',
      '<section class="ws-key ws-key-standalone" aria-label="Teacher answer key">',
      '<h2>Teacher Answer Key &amp; Read-Aloud List</h2>',
      keyBody || '<p>No items available.</p>',
      '</section>',
      raSection,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  // ---------------------------------------------------------------------------
  // Packets Vocabulary Practice Worksheets (monochrome printable + standalone HTML)
  // ---------------------------------------------------------------------------
  var VOCAB_STANDALONE_CSS = WS_STANDALONE_CSS + [
    '.vocab-bank{border:1.5px solid #000000;border-radius:6px;padding:8px 10px;margin:10px 0 14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#ffffff;break-inside:avoid;page-break-inside:avoid}',
    '.vocab-match-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:10px 24px;margin-top:8px}',
    '.vocab-match-words,.vocab-match-defs{list-style:none;margin:0;padding:0}',
    '.vocab-match-word,.vocab-match-def{display:flex;align-items:baseline;gap:8px;padding:8px 0;border-bottom:1px solid #808080;font-size:14px;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.vocab-match-word-col{display:inline-flex;flex-direction:column;gap:2px;min-width:0}',
    '.ws-match-bi{display:block;font-size:12px;font-weight:400;line-height:1.3;color:#000000}',
    '.ws-match-bi [dir="rtl"]{direction:rtl;unicode-bidi:isolate}',
    '.vocab-match-blank{display:inline-block;width:36px;border-bottom:1.5px solid #000000;flex:none}',
    '.vocab-match-letter{min-width:22px;font-weight:700;flex:none}',
    '.vocab-cloze-text{margin:0;font-size:15px;line-height:1.6;color:#000000}',
    '.vocab-cloze-blank{display:inline-block;min-width:105px;border-bottom:1.5px solid #000000;margin:0 4px;vertical-align:baseline}',
    '.vocab-pic-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;list-style:none;margin:10px 0 0;padding:0}',
    '.vocab-pic-tile{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;break-inside:avoid;page-break-inside:avoid}',
    '.vocab-pic-num{align-self:flex-start;font-size:13px;font-weight:700}',
    '.vocab-pic-img{display:block;width:86px;height:86px;object-fit:contain;background:#ffffff}',
    '.vocab-pic-line{width:100%;height:24px;border-bottom:1.5px solid #000000}',
    'body.ws-density-compact .vocab-match-word,body.ws-density-compact .vocab-match-def{padding:5px 0;font-size:12.5px}',
    'body.ws-density-compact .vocab-cloze-text{font-size:13px}',
    'body.ws-density-compact .vocab-pic-img{width:64px;height:64px}',
    'body.ws-density-primary .vocab-match-word,body.ws-density-primary .vocab-match-def{padding:11px 0;font-size:17px}',
    'body.ws-density-primary .vocab-cloze-text{font-size:18px;line-height:1.75}',
    'body.ws-density-primary .vocab-pic-line{height:38px}'
  ].join('');

  function vocabLetterLabel(idx) {
    var n = Number(idx) || 0;
    if (n < 26) return String.fromCharCode(65 + n);
    return String.fromCharCode(65 + Math.floor(n / 26) - 1) + String.fromCharCode(65 + (n % 26));
  }
  function vocabClozeParts(entry) {
    var word = String((entry && entry.word) || '').trim();
    var preBlank = String((entry && entry.blank) || '').trim();
    if (preBlank && preBlank.indexOf('___') >= 0) {
      var cut = preBlank.indexOf('___');
      var before0 = preBlank.slice(0, cut);
      var after0 = preBlank.slice(cut + 3);
      var ans0 = String((entry && entry.blankAnswer) || word).trim() || word;
      return { hasCloze: true, before: before0, after: after0, answer: ans0, completed: before0 + ans0 + after0 };
    }
    var example = String((entry && entry.example) || '').trim();
    if (example && word) {
      var escRe = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
      var candidates = [new RegExp('\\b' + escRe(word) + '(?:s|es|ed|ing)?\\b', 'i')];
      if (word.length >= 4 && /e$/i.test(word)) {
        candidates.push(new RegExp('\\b' + escRe(word.slice(0, -1)) + '(?:e?s|ed|ing)\\b', 'i'));
      }
      if (word.length >= 4 && /y$/i.test(word)) {
        candidates.push(new RegExp('\\b' + escRe(word.slice(0, -1)) + 'ie(?:s|d)\\b', 'i'));
      }
      for (var ci = 0; ci < candidates.length; ci++) {
        var m = candidates[ci].exec(example);
        if (m) {
          var before1 = example.slice(0, m.index);
          var after1 = example.slice(m.index + m[0].length);
          return { hasCloze: true, before: before1, after: after1, answer: m[0], completed: example };
        }
      }
    }
    return {
      hasCloze: false,
      prompt: 'Write your own sentence using the word "' + word + '":',
      answer: word
    };
  }
  // ---------------------------------------------------------------------------
  // CTOPP-2-style Word Sounds Worksheet Audio Companion (Plan + Offline HTML)
  // ---------------------------------------------------------------------------
  function wsAudioSafeUri(raw) {
    var s = String(raw == null ? '' : raw).trim();
    return /^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(s) ? s : '';
  }
  function wsAudioResolveClip(id, audioMap) {
    if (!id || !audioMap || typeof audioMap !== 'object') return '';
    var key = String(id).trim();
    if (!key) return '';
    var val = audioMap[key];
    if (typeof val === 'string' && wsAudioSafeUri(val)) return key;
    return '';
  }
  function wsAudioItemSpec(act, it, secLabel, numInSection, audioMap) {
    var raw = it && it.item && typeof it.item === 'object' ? it.item : {};
    var promptClips = [];
    var mainClips = [];
    var choiceClips = [];
    var segmented = false;
    var addClip = function (arr, id) {
      var k = wsAudioResolveClip(id, audioMap);
      if (k) arr.push(k);
    };
    if (act === 'blending') {
      addClip(promptClips, raw.promptAudio);
      if (Array.isArray(raw.sounds) && raw.sounds.length) {
        raw.sounds.forEach(function (cid) { addClip(mainClips, cid); });
        segmented = mainClips.length > 1;
      }
      if (!mainClips.length) addClip(mainClips, raw.wordAudio);
    } else if (act === 'syllable_blending') {
      addClip(promptClips, raw.promptAudio);
      var sClips = Array.isArray(raw.clips) && raw.clips.length
        ? raw.clips
        : (Array.isArray(raw.units) ? raw.units.map(function (u) { return u && u.audio; }) : []);
      sClips.forEach(function (cid) { addClip(mainClips, cid); });
      segmented = mainClips.length > 1;
      if (!mainClips.length) addClip(mainClips, raw.wordAudio);
    } else if (act === 'manipulation') {
      if (Array.isArray(raw.instruction) && raw.instruction.length) {
        raw.instruction.forEach(function (cid) { addClip(mainClips, cid); });
      }
      if (!mainClips.length) {
        addClip(promptClips, raw.promptAudio);
        addClip(mainClips, raw.wordAudio);
      }
    } else if (act === 'letter_tracing') {
      if (Array.isArray(raw.introAudio) && raw.introAudio.length) {
        raw.introAudio.forEach(function (cid) { addClip(mainClips, cid); });
      } else {
        addClip(promptClips, raw.promptAudio);
        addClip(mainClips, raw.letterAudio);
        addClip(mainClips, raw.wordAudio);
      }
    } else if (act === 'rhyming') {
      addClip(promptClips, raw.promptAudio);
      addClip(mainClips, raw.wordAudio);
      if (Array.isArray(raw.choices)) {
        raw.choices.forEach(function (c) { addClip(choiceClips, c && c.audio); });
      }
    } else {
      addClip(promptClips, raw.promptAudio);
      addClip(mainClips, raw.wordAudio);
      if (!mainClips.length && Array.isArray(raw.introAudio)) {
        raw.introAudio.forEach(function (cid) { addClip(mainClips, cid); });
      }
    }
    var script = '';
    if (act === 'blending' && it.sounds && it.sounds.length) {
      script = 'Say the sounds with a pause: ' + it.sounds.map(wsSoundLabel).join(' ... ');
    } else if (act === 'syllable_blending' && it.syllables && it.syllables.length) {
      script = 'Say the syllables with a pause: ' + it.syllables.join(' ... ');
    } else if (act === 'manipulation' && it.prompt) {
      script = it.prompt;
    } else if (act === 'isolation') {
      script = 'Listen for the ' + (it.positionName || 'target') + ' sound in "' + it.word + '".';
    } else if (act === 'letter_tracing') {
      script = 'Trace ' + (it.parts || []).map(function (p) { return p.letter; }).join(' and ') + ' for "' + it.word + '".';
    } else if (act === 'orthography' || act === 'spelling_bee') {
      script = 'Listen and write spelling word #' + numInSection + '.';
    } else if (act === 'rhyming' && it.choices && it.choices.length) {
      script = 'Word: "' + it.word + '". Choices: ' + it.choices.join(', ') + '.';
    } else {
      script = 'Word: "' + it.word + '".';
    }
    if (it && it.customPrompt) {
      script = String(it.customPrompt);
    }
    return {
      numInSection: numInSection,
      sectionLabel: secLabel,
      activity: act,
      word: String(it.word || ''),
      script: script,
      answer: wsKeyEntryText(act, it),
      promptClips: promptClips,
      mainClips: mainClips,
      choiceClips: choiceClips,
      segmented: segmented,
      hasAudio: (promptClips.length + mainClips.length + choiceClips.length) > 0
    };
  }
  function buildWordSoundsAudioPlan(lessonOrState, options) {
    var src = lessonOrState && typeof lessonOrState === 'object' ? lessonOrState : {};
    var lesson = src.lesson && typeof src.lesson === 'object' ? src.lesson : (Array.isArray(src.blocks) ? src : null);
    var audioMap = src.audio || (lesson && lesson.audio) || {};
    var model = normalizeWorksheetModel(lessonOrState, options);
    var sections = [];
    var flat = [];
    var usedAudio = Object.create(null);
    var rememberClips = function (arr) {
      (arr || []).forEach(function (cid) {
        if (cid && !usedAudio[cid] && wsAudioSafeUri(audioMap[cid])) usedAudio[cid] = audioMap[cid];
      });
    };
    model.sections.forEach(function (sec) {
      var secItems = [];
      if (sec.activity === 'sound_sort') {
        var boards = buildSoundSortBoards(sec.items);
        var chipAudioByWord = Object.create(null);
        sec.items.forEach(function (it) {
          var raw = it && it.item && typeof it.item === 'object' ? it.item : {};
          if (raw.wordAudio && it.word) chipAudioByWord[String(it.word).toLowerCase()] = raw.wordAudio;
          (raw.chips || []).forEach(function (c) {
            if (c && c.text && c.audio) chipAudioByWord[String(c.text).toLowerCase()] = c.audio;
          });
        });
        boards.forEach(function (b, bIdx) {
          var clips = [];
          b.bank.forEach(function (w) {
            var k = wsAudioResolveClip(chipAudioByWord[String(w).toLowerCase()], audioMap);
            if (k) clips.push(k);
          });
          var entry = {
            index: flat.length,
            numInSection: bIdx + 1,
            sectionLabel: sec.label,
            activity: sec.activity,
            word: 'Sort board ' + (bIdx + 1),
            script: 'Word bank: ' + b.bank.join(', '),
            answer: b.columns.map(function (c) { return c.heading + ': ' + (c.words.join(', ') || '(none)'); }).join(' | '),
            promptClips: [],
            mainClips: clips,
            choiceClips: [],
            segmented: clips.length > 1,
            hasAudio: clips.length > 0
          };
          rememberClips(clips);
          secItems.push(entry);
          flat.push(entry);
        });
      } else {
        sec.items.forEach(function (it, idx) {
          var spec = wsAudioItemSpec(sec.activity, it, sec.label, idx + 1, audioMap);
          spec.index = flat.length;
          rememberClips(spec.promptClips);
          rememberClips(spec.mainClips);
          rememberClips(spec.choiceClips);
          secItems.push(spec);
          flat.push(spec);
        });
      }
      if (secItems.length) {
        var isScored = sec.activity !== 'letter_tracing';
        secItems.forEach(function (it) { it.scored = isScored; });
        sections.push({
          activity: sec.activity,
          label: sec.label,
          directions: sec.directions,
          scored: isScored,
          items: secItems
        });
      }
    });
    var wsAudioOpts = options && typeof options === 'object' ? options : {};
    var wsAudioLang = raCleanLang(wsAudioOpts.lang || src.lang || model.lang || 'en');
    var wsAudioRtl = wsAudioOpts.isRtl !== undefined ? !!wsAudioOpts.isRtl
      : (src.isRtl !== undefined ? !!src.isRtl : raIsRtlLang(wsAudioLang));
    var wsAudioMode = (wsAudioOpts.mode === 'probe' || wsAudioOpts.mode === 'check' || model.mode === 'probe' || model.mode === 'check')
      ? 'probe' : 'practice';
    return {
      kind: 'word-sounds',
      title: model.title,
      mode: wsAudioMode,
      lang: wsAudioLang,
      isRtl: wsAudioRtl,
      sections: sections,
      items: flat,
      audio: usedAudio,
      clipCount: Object.keys(usedAudio).length,
      hasSoundGap: true,
      hasDirections: true
    };
  }
  function wsAudioNormText(text) {
    return String(text == null ? '' : text).replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function wsAudioExtractUri(val) {
    if (typeof val === 'string') return wsAudioSafeUri(val);
    if (val && typeof val === 'object') return wsAudioSafeUri(val.uri || val.dataUri || val.src || '');
    return '';
  }
  function buildVocabAudioPlan(rawState, options) {
    var src = Array.isArray(rawState) ? { entries: rawState } : (rawState && typeof rawState === 'object' ? rawState : {});
    var model = normalizeVocabWorksheetModel(src, options);
    var wordMap = Object.create(null);
    var meaningMap = Object.create(null);
    var addWordMap = function (obj) {
      if (!obj || typeof obj !== 'object') return;
      Object.keys(obj).forEach(function (k) {
        var uri = wsAudioExtractUri(obj[k]);
        if (uri) wordMap[wsAudioNormText(k)] = uri;
      });
    };
    var addMeaningMap = function (obj) {
      if (!obj || typeof obj !== 'object') return;
      Object.keys(obj).forEach(function (k) {
        var uri = wsAudioExtractUri(obj[k]);
        if (uri) meaningMap[wsAudioNormText(k)] = uri;
      });
    };
    addWordMap(src.clips);
    addWordMap(src.wordClips);
    addMeaningMap(src.meaningClips);
    var lesson = src.lesson && typeof src.lesson === 'object' ? src.lesson : null;
    if (lesson && lesson.audio && typeof lesson.audio === 'object') {
      var lAudio = lesson.audio;
      (lesson.blocks || []).forEach(function (blk) {
        (blk && blk.items || []).forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          var wKey = wsAudioNormText(it.word || it.target || '');
          var wClipId = it.wordAudio || it.audio || '';
          if (wKey && wClipId && lAudio[wClipId] && !wordMap[wKey]) {
            var wu = wsAudioExtractUri(lAudio[wClipId]);
            if (wu) wordMap[wKey] = wu;
          }
          if (it.prompt && it.promptAudio && lAudio[it.promptAudio]) {
            var pu = wsAudioExtractUri(lAudio[it.promptAudio]);
            if (pu && !meaningMap[wsAudioNormText(it.prompt)]) meaningMap[wsAudioNormText(it.prompt)] = pu;
          }
          (it.choices || it.options || []).forEach(function (ch) {
            if (!ch || typeof ch !== 'object') return;
            var ct = wsAudioNormText(ch.text || ch.label || '');
            var ca = ch.audio && lAudio[ch.audio] ? wsAudioExtractUri(lAudio[ch.audio]) : '';
            if (ct && ca) {
              if (String(ch.audio).charAt(0) === 'm') { if (!meaningMap[ct]) meaningMap[ct] = ca; }
              else if (!wordMap[ct]) wordMap[ct] = ca;
            }
          });
        });
      });
    }
    var usedAudio = Object.create(null);
    var clipSeq = 0;
    var clipKeyByUri = Object.create(null);
    var regClip = function (prefix, uri) {
      var safe = wsAudioSafeUri(uri);
      if (!safe) return '';
      if (clipKeyByUri[safe]) return clipKeyByUri[safe];
      var cid = prefix + '_' + (++clipSeq);
      usedAudio[cid] = safe;
      clipKeyByUri[safe] = cid;
      return cid;
    };
    var sections = [];
    var flat = [];
    var pushSection = function (activity, label, directions, scored, list) {
      if (!list.length) return;
      sections.push({ activity: activity, label: label, directions: directions, scored: !!scored, items: list });
    };

    // Part 1 — Match the Word to Its Meaning (or Write Each Meaning)
    var hp = model.hiddenParts || Object.create(null);
    var ov = model.sectionOverrides || Object.create(null);
    var p1Items = [];
    if (!hp.matching && model.matchWords.length) {
      var p1CopyA = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Vocabulary Words', 'Play each vocabulary word while students match it to the lettered meaning.');
      model.matchWords.forEach(function (it) {
        var cid = regClip('vw', wordMap[wsAudioNormText(it.word)] || '');
        var entry = {
          index: flat.length,
          numInSection: it.num,
          sectionLabel: p1CopyA.heading,
          activity: 'vocab_matching',
          word: it.word,
          script: 'Word #' + it.num + ': "' + it.word + '"',
          answer: it.answerLetter + ' (' + it.meaning + ')',
          promptClips: [],
          mainClips: cid ? [cid] : [],
          choiceClips: [],
          segmented: false,
          scored: true,
          hasAudio: !!cid
        };
        p1Items.push(entry);
        flat.push(entry);
      });
      pushSection('vocab_matching', p1CopyA.heading, p1CopyA.directions, true, p1Items);
    } else if (!hp.matching && model.entries.length) {
      var p1CopyB = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Vocabulary Words', 'Play each vocabulary word while students write its meaning.');
      model.entries.forEach(function (e, idx) {
        var cid = regClip('vw', wordMap[wsAudioNormText(e.word)] || '');
        var entry = {
          index: flat.length,
          numInSection: idx + 1,
          sectionLabel: p1CopyB.heading,
          activity: 'vocab_matching',
          word: e.word,
          script: 'Word #' + (idx + 1) + ': "' + e.word + '"',
          answer: 'Teacher-checked meaning',
          promptClips: [],
          mainClips: cid ? [cid] : [],
          choiceClips: [],
          segmented: false,
          scored: true,
          hasAudio: !!cid
        };
        p1Items.push(entry);
        flat.push(entry);
      });
      pushSection('vocab_matching', p1CopyB.heading, p1CopyB.directions, true, p1Items);
    }

    // Part 1B — Meanings Read-Aloud (A-Z) whenever meaning recordings exist
    var defClips = hp.matching ? [] : model.matchDefs.map(function (d) {
      return { def: d, cid: regClip('vm', meaningMap[wsAudioNormText(d.meaning)] || '') };
    });
    if (defClips.some(function (x) { return !!x.cid; })) {
      var p1bItems = [];
      defClips.forEach(function (x, idx) {
        var entry = {
          index: flat.length,
          numInSection: idx + 1,
          numLabel: x.def.letter,
          sectionLabel: 'Part 1B \u2014 Meanings Read-Aloud',
          activity: 'vocab_meanings',
          word: 'Meaning ' + x.def.letter,
          script: x.def.letter + '. ' + x.def.meaning,
          answer: 'Read-aloud reference (' + x.def.letter + ')',
          promptClips: [],
          mainClips: x.cid ? [x.cid] : [],
          choiceClips: [],
          segmented: false,
          scored: false,
          hasAudio: !!x.cid
        };
        p1bItems.push(entry);
        flat.push(entry);
      });
      pushSection('vocab_meanings', 'Part 1B \u2014 Meanings Read-Aloud', 'Play each lettered definition (A, B, C...) aloud to support matching on paper.', false, p1bItems);
    }

    // Word Bank Read-Aloud (segmented with configurable pause)
    if (model.wordBankOn && model.wordBank.length) {
      var bankCids = [];
      model.wordBank.forEach(function (w) {
        var cid = regClip('vw', wordMap[wsAudioNormText(w)] || '');
        if (cid) bankCids.push(cid);
      });
      if (bankCids.length) {
        var wbEntry = {
          index: flat.length,
          numInSection: 1,
          sectionLabel: 'Word Bank Read-Aloud',
          activity: 'vocab_bank',
          word: 'Word Bank',
          script: 'Word Bank: ' + model.wordBank.join(' \u00b7 '),
          answer: 'Reference word bank',
          promptClips: [],
          mainClips: bankCids,
          choiceClips: [],
          segmented: bankCids.length > 1,
          scored: false,
          hasAudio: true
        };
        flat.push(wbEntry);
        pushSection('vocab_bank', 'Word Bank Read-Aloud', 'Play the Word Bank aloud before students complete Part 2.', false, [wbEntry]);
      }
    }

    // Part 2 — Fill in the Blank (never leaks the blanked answer word in script)
    if (!hp.cloze && model.clozeItems.length) {
      var p2Copy = wsApplySectionCopy(ov, 'cloze', null, 'Part 2 \u2014 Fill in the Blank', 'Read each blanked sentence aloud while students write the vocabulary word.');
      var p2Items = [];
      model.clozeItems.forEach(function (it) {
        var scriptText = it.hasCloze
          ? (it.before + '_____' + it.after)
          : it.prompt;
        var entry = {
          index: flat.length,
          numInSection: it.num,
          sectionLabel: p2Copy.heading,
          activity: 'vocab_cloze',
          word: 'Sentence #' + it.num,
          script: scriptText,
          answer: it.hasCloze ? (it.answer + ' \u2014 "' + it.completed + '"') : ('Sentence using "' + it.word + '"'),
          promptClips: [],
          mainClips: [],
          choiceClips: [],
          segmented: false,
          scored: true,
          hasAudio: false
        };
        p2Items.push(entry);
        flat.push(entry);
      });
      pushSection('vocab_cloze', p2Copy.heading, p2Copy.directions, true, p2Items);
    }

    // Part 3 — Name the Picture
    if (!hp.pictures && model.pictureItems.length) {
      var p3Copy = wsApplySectionCopy(ov, 'pictures', null, 'Part 3 \u2014 Name the Picture', 'Students look at each numbered picture and write the matching vocabulary word.');
      var p3Items = [];
      model.pictureItems.forEach(function (it, idx) {
        var entry = {
          index: flat.length,
          numInSection: idx + 1,
          sectionLabel: p3Copy.heading,
          activity: 'vocab_pictures',
          word: 'Picture #' + (idx + 1),
          script: 'Picture #' + (idx + 1) + ' \u2014 look at the picture and write the matching word.',
          answer: it.word,
          promptClips: [],
          mainClips: [],
          choiceClips: [],
          segmented: false,
          scored: true,
          hasAudio: false
        };
        p3Items.push(entry);
        flat.push(entry);
      });
      pushSection('vocab_pictures', p3Copy.heading, p3Copy.directions, true, p3Items);
    }

    var vocAudioOpts = options && typeof options === 'object' ? options : {};
    var vocAudioLang = raCleanLang(vocAudioOpts.lang || src.lang || model.lang || 'en');
    var vocAudioRtl = vocAudioOpts.isRtl !== undefined ? !!vocAudioOpts.isRtl
      : (src.isRtl !== undefined ? !!src.isRtl : raIsRtlLang(vocAudioLang));
    var vocAudioMode = (vocAudioOpts.mode === 'probe' || vocAudioOpts.mode === 'check' || model.mode === 'probe' || model.mode === 'check')
      ? 'probe' : 'practice';
    return {
      kind: 'vocab',
      title: model.title,
      mode: vocAudioMode,
      lang: vocAudioLang,
      isRtl: vocAudioRtl,
      sections: sections,
      items: flat,
      audio: usedAudio,
      clipCount: Object.keys(usedAudio).length,
      hasSoundGap: true,
      hasDirections: false
    };
  }
  function raOrderPerm(n) {
    if (n <= 1) return [0];
    if (n === 2) return [1, 0];
    if (n === 3) return [1, 2, 0];
    if (n === 4) return [2, 0, 3, 1];
    var arr = [];
    for (var oi0 = 0; oi0 < n; oi0++) arr.push((oi0 * 2 + 1) % n);
    var seen = Object.create(null);
    var valid = arr.every(function (v) { if (seen[v]) return false; seen[v] = true; return true; });
    if (!valid) {
      arr = [];
      for (var oi1 = 1; oi1 < n; oi1++) arr.push(oi1);
      arr.push(0);
    }
    return arr;
  }
  function buildReadAlongAudioPlan(rawState, options) {
    var src = rawState && typeof rawState === 'object' ? rawState : {};
    var opts = options && typeof options === 'object' ? options : {};
    var rawTitle = String(opts.title || src.title || 'Read along').replace(/\s+/g, ' ').trim() || 'Read along';
    var custom = wsExtractCustom(src, opts, rawTitle);
    var title = custom.title;
    var hp = custom.hiddenParts || Object.create(null);
    var ov = custom.sectionOverrides || Object.create(null);
    var hi = custom.hiddenItems || Object.create(null);
    var raAudioIsCheck = opts.mode === 'probe' || opts.mode === 'check'
      || !!(opts.helpPlan && opts.helpPlan.mode === 'check')
      || (src && (src.mode === 'probe' || src.mode === 'check'))
      || !!(src && src.helpPlan && src.helpPlan.mode === 'check')
      || !!(src && src.lesson && (src.lesson.mode === 'probe' || src.lesson.mode === 'check' || (src.lesson.helpPlan && src.lesson.helpPlan.mode === 'check')));
    var showSupports = raAudioIsCheck ? false : (opts.showSupports !== undefined ? !!opts.showSupports : (src.showSupports !== undefined ? !!src.showSupports : true));
    var sentences = Array.isArray(src.sentences) ? src.sentences : [];
    var clips = src.clips && typeof src.clips === 'object' ? src.clips : {};
    var clipByNorm = Object.create(null);
    Object.keys(clips).forEach(function (k) {
      var uri = wsAudioExtractUri(clips[k]);
      if (uri) clipByNorm[wsAudioNormText(k)] = uri;
    });
    var usedAudio = Object.create(null);
    var clipSeq = 0;
    var clipKeyByUri = Object.create(null);
    var regClip = function (prefix, uri) {
      var safe = wsAudioSafeUri(uri);
      if (!safe) return '';
      if (clipKeyByUri[safe]) return clipKeyByUri[safe];
      var cid = prefix + '_' + (++clipSeq);
      usedAudio[cid] = safe;
      clipKeyByUri[safe] = cid;
      return cid;
    };
    var sections = [];
    var flat = [];

    // Part 1 — Passage Read-Aloud (sentence by sentence)
    var p1Items = [];
    var sentNum = 0;
    var p1Copy = wsApplySectionCopy(ov, 'passage', null, 'Part 1 \u2014 Passage Read-Aloud', 'Play one sentence at a time while students follow along or echo-read on paper.');
    if (!hp.passage) {
      sentences.forEach(function (row, idx) {
        var txt = typeof row === 'string' ? row : (row && typeof row.text === 'string' ? row.text : '');
        txt = txt.replace(/\s+/g, ' ').trim();
        if (!txt) return;
        sentNum++;
        var rawKey = row && typeof row.key === 'string' ? row.key : '';
        var uri = (rawKey && wsAudioExtractUri(clips[rawKey]))
          || wsAudioExtractUri(clips[txt])
          || clipByNorm[wsAudioNormText(txt)]
          || wsAudioExtractUri(clips[String(idx)])
          || (row && wsAudioExtractUri(row.audio || row.audioUri || row.clip))
          || '';
        var cid = regClip('ra', uri);
        var entry = {
          index: flat.length,
          numInSection: sentNum,
          sectionLabel: p1Copy.heading,
          activity: 'read_along_passage',
          word: 'Sentence #' + sentNum,
          script: txt,
          answer: 'Read-aloud follow-along',
          promptClips: [],
          mainClips: cid ? [cid] : [],
          choiceClips: [],
          segmented: false,
          scored: false,
          hasAudio: !!cid
        };
        p1Items.push(entry);
        flat.push(entry);
      });
    }
    if (p1Items.length) {
      sections.push({
        activity: 'read_along_passage',
        label: p1Copy.heading,
        directions: p1Copy.directions,
        scored: false,
        items: p1Items
      });
    }

    // Part 2 — Reading Notes & Visual Supports (when present)
    var sups = (Array.isArray(src.customSupports) ? src.customSupports : []).filter(function (s) {
      return s && typeof s === 'object' && String(s.text || '').trim();
    });
    if (!hp.supports && showSupports && sups.length) {
      var p2Copy = wsApplySectionCopy(ov, 'supports', null, 'Part 2 \u2014 Reading Notes', 'Play or read aloud each note anchored to the passage.');
      var p2Items = [];
      sups.forEach(function (sup, idx) {
        var cid = regClip('ras', sup.audioUri || sup.audio || '');
        var label = sup.quote
          ? String(sup.quote).trim() + (sup.line != null ? ' (sentence ' + (Number(sup.line) + 1) + ')' : '')
          : (sup.line != null ? 'Sentence ' + (Number(sup.line) + 1) : 'Note #' + (idx + 1));
        var entry = {
          index: flat.length,
          numInSection: idx + 1,
          sectionLabel: p2Copy.heading,
          activity: 'read_along_supports',
          word: label,
          script: label + ': ' + String(sup.text || '').trim(),
          answer: 'Reading support note',
          promptClips: [],
          mainClips: cid ? [cid] : [],
          choiceClips: [],
          segmented: false,
          scored: false,
          hasAudio: !!cid
        };
        p2Items.push(entry);
        flat.push(entry);
      });
      sections.push({
        activity: 'read_along_supports',
        label: p2Copy.heading,
        directions: p2Copy.directions,
        scored: false,
        items: p2Items
      });
    }

    // Part 3 — Check Your Understanding (matches printed worksheet Part 4)
    var allQs = (Array.isArray(src.questions) ? src.questions : []).filter(function (q) {
      return q && typeof q === 'object' && String(q.prompt || '').trim();
    }).map(function (q, origIdx) {
      var itemKey = 'writing:' + origIdx;
      var ovPrompt = wsItemTextOverride(custom.itemTextOverrides, itemKey, 'q:' + origIdx);
      return Object.assign({}, q, {
        origIndex: origIdx,
        itemKey: itemKey,
        prompt: ovPrompt || String(q.prompt || '').trim()
      });
    });
    var qs = wsApplyItemOrder(allQs, custom.itemOrder, 'writing', 'questions').filter(function (q) {
      return !wsIsItemHidden(hi, 'writing', q.origIndex, 'q');
    });
    if (!hp.writing && qs.length) {
      var p3Copy = wsApplySectionCopy(ov, 'writing', null, 'Part 3 \u2014 Check Your Understanding', 'Read each comprehension question aloud while students answer on their worksheet.');
      var p3Items = [];
      qs.forEach(function (q, idx) {
        var cid = regClip('raq', q.audioUri || q.audio || '');
        var isMc = (q.kind === 'mc' || q.kind === 'tf') && Array.isArray(q.choices) && q.choices.length > 0;
        var isOrder = q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 2;
        var scriptText = String(q.prompt || '').trim();
        var ansText = 'Open response (teacher-checked)';
        if (isMc) {
          var ansIdx = (typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.choices.length) ? q.answer : 0;
          scriptText += ' Choices: ' + q.choices.map(function (c, ci) { return vocabLetterLabel(ci) + '. ' + c; }).join(' | ');
          ansText = vocabLetterLabel(ansIdx) + ' \u2014 ' + q.choices[ansIdx];
        } else if (isOrder) {
          var ord = Array.isArray(q.displayOrder) && q.displayOrder.length === q.events.length ? q.displayOrder : raOrderPerm(q.events.length);
          scriptText += ' Events: ' + ord.map(function (evIdx) { return q.events[evIdx]; }).join(' | ');
          ansText = q.events.map(function (ev, ei) { return (ei + 1) + '. ' + ev; }).join(' \u2192 ');
        }
        var entry = {
          index: flat.length,
          numInSection: idx + 1,
          sectionLabel: p3Copy.heading,
          activity: 'read_along_questions',
          word: 'Question #' + (idx + 1),
          script: scriptText,
          answer: ansText,
          promptClips: [],
          mainClips: cid ? [cid] : [],
          choiceClips: [],
          segmented: false,
          scored: true,
          hasAudio: !!cid
        };
        p3Items.push(entry);
        flat.push(entry);
      });
      sections.push({
        activity: 'read_along_questions',
        label: p3Copy.heading,
        directions: p3Copy.directions,
        scored: true,
        items: p3Items
      });
    }

    var raAudioLang = raCleanLang(opts.lang || src.lang || 'en');
    var raAudioRtl = opts.isRtl !== undefined ? !!opts.isRtl
      : (src.isRtl !== undefined ? !!src.isRtl : raIsRtlLang(raAudioLang));
    return {
      kind: 'read-along',
      title: title,
      mode: raAudioIsCheck ? 'probe' : 'practice',
      lang: raAudioLang,
      isRtl: raAudioRtl,
      sections: sections,
      items: flat,
      audio: usedAudio,
      clipCount: Object.keys(usedAudio).length,
      hasSoundGap: false,
      hasDirections: false
    };
  }
  function wsAudioCsvCell(value) {
    var s = String(value == null ? '' : value);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function wsAudioTodayIso() {
    try {
      var d = new Date();
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1);
      var day = String(d.getDate());
      return y + '-' + (m.length < 2 ? '0' + m : m) + '-' + (day.length < 2 ? '0' + day : day);
    } catch (_) {
      return '';
    }
  }
  function wsAudioSetupSummary(plan, opts) {
    var p = plan && typeof plan === 'object' ? plan : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var rawMode = String(o.mode || '').trim().toLowerCase();
    var parts = [
      'Speed: ' + (o.slow ? 'Slow (0.75x)' : 'Standard (1.0x)'),
      'Response pause: ' + (Number(o.autoSec) > 0 ? (Number(o.autoSec) + 's auto-advance') : 'Manual')
    ];
    if (rawMode === 'probe' || rawMode === 'check') parts.push('Mode: Check (live assessment)');
    if (p.hasSoundGap) parts.push('Sound gap: ' + ((Number(o.gapMs) || 700) / 1000).toFixed(1) + 's');
    if (p.hasDirections) {
      parts.push('Directions: ' + (o.dirMode === 'every' ? 'Every item' : (o.dirMode === 'none' ? 'Words / sounds only' : 'First item per section')));
    }
    return parts.join(' \u00b7 ');
  }
  function buildAudioScoresCsv(plan, scoreState, options) {
    var p = plan && typeof plan === 'object' ? plan : { title: 'Worksheet', sections: [], items: [] };
    var st = scoreState && typeof scoreState === 'object' ? scoreState : {};
    var stItems = st.items && typeof st.items === 'object' ? st.items : {};
    var student = String(st.studentName || '').trim();
    var examiner = String(st.examiner || '').trim();
    var dateStr = String(st.date || '').trim() || wsAudioTodayIso();
    var setupStr = wsAudioSetupSummary(p, options);
    var rows = [
      ['Student', 'Date', 'Examiner', 'Section', 'Item', 'Prompt', 'Expected Answer', 'Scored', 'Score', 'Repeats', 'Notes', 'Audio Setup']
    ];
    var totalScored = 0, totalCorrect = 0, totalMarked = 0, totalRepeats = 0, rowIdx = 0;
    (p.sections || []).forEach(function (sec) {
      var scored = sec.scored !== false;
      (sec.items || []).forEach(function (it) {
        var key = it && it.index != null ? String(it.index) : String(rowIdx);
        var rec = stItems[key] || stItems[String(rowIdx)] || {};
        rowIdx++;
        var tag = it && it.numLabel ? String(it.numLabel) : String(it && it.numInSection != null ? it.numInSection : rowIdx);
        var scoreOut = '';
        if (scored) {
          totalScored++;
          if (rec.score === 1 || rec.score === 0) {
            scoreOut = String(rec.score);
            totalMarked++;
            if (rec.score === 1) totalCorrect++;
          }
        } else if (rec.done || rec.score === 1) {
          scoreOut = 'Done';
        }
        var reps = Number(rec.repeats) > 0 ? Math.floor(Number(rec.repeats)) : 0;
        totalRepeats += reps;
        rows.push([
          student,
          dateStr,
          examiner,
          sec.label || '',
          tag,
          (it && it.script) || '',
          scored ? ((it && it.answer) || '') : '',
          scored ? 'Yes' : 'Practice only',
          scoreOut,
          reps > 0 ? String(reps) : '0',
          rec.note ? String(rec.note).trim() : '',
          setupStr
        ]);
      });
    });
    var pctStr = totalScored > 0 && totalMarked > 0 ? (Math.round((totalCorrect / totalScored) * 100) + '%') : '';
    rows.push([
      student,
      dateStr,
      examiner,
      'SUMMARY',
      totalScored > 0 ? (totalMarked + '/' + totalScored + ' scored') : 'Unscored',
      String(p.title || 'Worksheet'),
      pctStr,
      totalScored > 0 ? 'Total' : 'Practice only',
      totalScored > 0 && totalMarked > 0 ? (totalCorrect + '/' + totalScored) : '',
      String(totalRepeats),
      st.notes ? String(st.notes).trim() : '',
      setupStr
    ]);
    return '\uFEFF' + rows.map(function (cols) {
      return cols.map(wsAudioCsvCell).join(',');
    }).join('\r\n') + '\r\n';
  }
  function wsAudioResultsActivityId(rawAct, kind) {
    var a = String(rawAct || '').trim();
    if (a === 'vocab_matching' || a === 'vocab_meanings' || a === 'vocab_bank') return 'vocab_meaning';
    if (a === 'vocab_cloze') return 'vocab_blank';
    if (a === 'vocab_pictures') return 'vocab_picture';
    if (a.indexOf('ra_') === 0 || kind === 'read-along') return 'read_along';
    return a || (kind === 'vocab' ? 'vocab_meaning' : 'isolation');
  }
  function wsAudioLocalIso(ms) {
    try {
      var d = new Date(ms);
      if (isNaN(d.getTime())) return '';
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var off = -d.getTimezoneOffset();
      var abs = Math.abs(off);
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
        + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
        + (off < 0 ? '-' : '+') + pad(Math.floor(abs / 60)) + ':' + pad(abs % 60);
    } catch (_) {
      return '';
    }
  }
  function wsAudioResultCsvCell(value) {
    var cell = value == null ? '' : String(value);
    if (typeof value === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(cell)) cell = "'" + cell;
    return '"' + cell.replace(/"/g, '""') + '"';
  }
  function wsAudioFnv1a(source) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < source.length; i++) {
      h ^= source.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function wsAudioComputeIntegrity(data) {
    var packet = data && data.packet && typeof data.packet === 'object' ? data.packet : {};
    var titles = data && data.activityTitles && typeof data.activityTitles === 'object' ? data.activityTitles : {};
    var probe = packet.mode === 'probe' || packet.mode === 'check';
    var plain = function (v) { return v == null ? '' : typeof v === 'string' ? v : typeof v === 'object' ? JSON.stringify(v) : String(v); };
    var cnt = function (v) { return v == null || v === '' || !isFinite(Number(v)) ? '' : Math.max(0, Math.round(Number(v))); };
    var learner = plain(data.learner != null ? data.learner : data.learnerName);
    var session = plain(data.sessionId);
    var seconds = Math.round((Number(data.durationMs) || 0) / 1000);
    var hasOwn = Object.prototype.hasOwnProperty;
    var lines = (Array.isArray(data.items) ? data.items : []).slice(0, 600).map(function (it, i) {
      it = it && typeof it === 'object' ? it : {};
      var activity = plain(it.activity);
      var practice = !!it.practice || activity === 'letter_tracing';
      var supports = it.supports && typeof it.supports === 'object'
        ? Object.keys(it.supports).map(function (k) { return k + ':' + plain(it.supports[k]); }).join(';')
        : '';
      return [
        'alloflow-packet-result/1', session, plain(packet.id), plain(packet.version), plain(packet.form), plain(packet.mode), learner,
        plain(data.startedLocal), plain(data.finishedLocal), seconds, Number(it.n) || i + 1, plain(it.itemId), activity,
        plain(hasOwn.call(titles, activity) ? titles[activity] : ''),
        practice ? 0 : 1, plain(it.word), plain(it.target),
        (Array.isArray(it.responses) ? it.responses : []).map(plain).join(' | '),
        it.correct ? 1 : 0, it.firstTry ? 1 : 0, Number(it.attempts) || 0, Math.max(0, Math.round(Number(it.ms) || 0)),
        supports, plain(it.flag)
      ].concat(probe ? [cnt(it.digitsCorrect), cnt(it.digitsPossible)] : []).map(wsAudioResultCsvCell).join(',');
    });
    var prefix = [packet.id, packet.version, packet.form, data.sessionId].map(function (v) {
      return typeof v === 'string' ? v : (typeof v === 'number' && isFinite(v) ? String(v) : '');
    }).join('|').slice(0, 600);
    var basis = prefix + '\n' + lines.join('\n');
    return {
      method: 'fnv1a',
      value: wsAudioFnv1a(basis),
      note: 'detects accidental edits, not deliberate ones'
    };
  }
  function detectAudioCeiling(plan, scoreItems, activeIndex) {
    var sections = plan && Array.isArray(plan.sections) ? plan.sections : [];
    var itemsMap = scoreItems && typeof scoreItems === 'object' ? scoreItems : {};
    var ceilingSections = [];
    var activeSecIdx = -1;
    var activeInfo = null;
    var flatCursor = 0;

    sections.forEach(function (sec, si) {
      var indices = Array.isArray(sec && sec.itemIndices)
        ? sec.itemIndices.slice()
        : (Array.isArray(sec && sec.items) ? sec.items.map(function (it) {
          var idxVal = it && it.index != null ? Number(it.index) : flatCursor;
          flatCursor++;
          return idxVal;
        }) : []);
      var isActive = activeIndex != null && indices.indexOf(Number(activeIndex)) >= 0;
      if (isActive) activeSecIdx = si;
      var info = {
        sectionIndex: si,
        label: String((sec && sec.label) || ''),
        consecutiveZeros: 0,
        maxConsecutiveZeros: 0,
        triggered: false
      };
      if (sec && sec.scored !== false && indices.length) {
        var lastScoredPos = -1;
        for (var k = 0; k < indices.length; k++) {
          var recK = itemsMap[String(indices[k])];
          if (recK && (recK.score === 0 || recK.score === 1)) lastScoredPos = k;
        }
        var streak = 0;
        var maxStreak = 0;
        for (var j = 0; j <= lastScoredPos; j++) {
          var recJ = itemsMap[String(indices[j])];
          if (recJ && recJ.score === 0) {
            streak++;
            if (streak > maxStreak) maxStreak = streak;
          } else {
            streak = 0;
          }
        }
        info.consecutiveZeros = streak;
        info.maxConsecutiveZeros = maxStreak;
        info.triggered = streak >= 3;
        if (info.triggered) ceilingSections.push(info);
      }
      if (isActive) activeInfo = info;
    });

    if (!activeInfo) {
      activeInfo = ceilingSections.length
        ? ceilingSections[0]
        : { sectionIndex: activeSecIdx >= 0 ? activeSecIdx : 0, label: sections[0] ? String(sections[0].label || '') : '', consecutiveZeros: 0, maxConsecutiveZeros: 0, triggered: false };
    }
    var msg = activeInfo.triggered
      ? ('3 incorrect in a row \u2014 consider discontinuing this section (CTOPP-2 ceiling rule).'
        + (activeInfo.consecutiveZeros > 3 ? (' (' + activeInfo.consecutiveZeros + ' consecutive)') : ''))
      : '';
    return {
      activeSectionIndex: activeInfo.sectionIndex,
      sectionLabel: activeInfo.label,
      consecutiveZeros: activeInfo.consecutiveZeros,
      maxConsecutiveZeros: activeInfo.maxConsecutiveZeros,
      triggered: activeInfo.triggered,
      ceilingSections: ceilingSections,
      message: msg
    };
  }
  function buildAudioResultsJson(plan, scoreState, options) {
    var p = plan && typeof plan === 'object' ? plan : { title: 'Worksheet', kind: 'word-sounds', sections: [], items: [] };
    var st = scoreState && typeof scoreState === 'object' ? scoreState : {};
    var stItems = st.items && typeof st.items === 'object' ? st.items : {};
    var o = options && typeof options === 'object' ? options : {};
    var title = String(p.title || 'Worksheet').trim() || 'Worksheet';
    var kind = String(p.kind || 'word-sounds').trim() || 'word-sounds';
    var rawMode = String(o.mode || st.mode || 'practice').trim().toLowerCase();
    var mode = (rawMode === 'probe' || rawMode === 'check') ? 'probe' : 'practice';
    var slugBase = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'worksheet';

    var parseTs = function (v) {
      if (typeof v === 'number' && isFinite(v) && v > 0) return Math.round(v);
      if (typeof v === 'string' && v.trim()) {
        var parsed = Date.parse(v);
        if (isFinite(parsed) && parsed > 0) return Math.round(parsed);
      }
      return null;
    };
    var nowMs = Date.now ? Date.now() : 0;
    var nowIso = '';
    try { nowIso = new Date(nowMs || undefined).toISOString(); } catch (_) { nowIso = wsAudioTodayIso() + 'T12:00:00.000Z'; }
    var startMs = parseTs(st.startedAt != null ? st.startedAt : o.startedAt);
    var endMs = parseTs(st.finishedAt != null ? st.finishedAt : o.finishedAt);
    var explicitDur = (st.durationMs != null && isFinite(Number(st.durationMs)) && Number(st.durationMs) >= 0)
      ? Math.round(Number(st.durationMs))
      : ((o.durationMs != null && isFinite(Number(o.durationMs)) && Number(o.durationMs) >= 0) ? Math.round(Number(o.durationMs)) : null);
    var datePart = String(st.date || '').trim() || wsAudioTodayIso();
    var startedLocal = '', finishedLocal = '', startedAtIso = nowIso, finishedAtIso = nowIso, durationMs = 0;

    if (startMs !== null) {
      if (endMs === null) endMs = explicitDur !== null ? (startMs + explicitDur) : (nowMs || startMs);
      if (endMs < startMs) endMs = startMs;
      durationMs = explicitDur !== null ? explicitDur : Math.max(0, endMs - startMs);
      try { startedAtIso = new Date(startMs).toISOString(); } catch (_) { startedAtIso = nowIso; }
      try { finishedAtIso = new Date(endMs).toISOString(); } catch (_) { finishedAtIso = nowIso; }
      startedLocal = wsAudioLocalIso(startMs) || (datePart + 'T12:00:00');
      finishedLocal = wsAudioLocalIso(endMs) || startedLocal;
    } else if (st.date) {
      durationMs = explicitDur !== null ? explicitDur : 0;
      startedLocal = datePart + 'T12:00:00';
      if (durationMs > 0) {
        var baseMs = Date.parse(datePart + 'T12:00:00Z');
        if (isFinite(baseMs)) {
          finishedLocal = new Date(baseMs + durationMs).toISOString().slice(0, 19);
          startedAtIso = new Date(baseMs).toISOString();
          finishedAtIso = new Date(baseMs + durationMs).toISOString();
        } else {
          finishedLocal = startedLocal;
        }
      } else {
        finishedLocal = startedLocal;
      }
    } else {
      durationMs = explicitDur !== null ? explicitDur : 0;
      var effEnd = endMs !== null ? endMs : nowMs;
      var effStart = Math.max(0, effEnd - durationMs);
      try { startedAtIso = new Date(effStart).toISOString(); } catch (_) { startedAtIso = nowIso; }
      try { finishedAtIso = new Date(effEnd).toISOString(); } catch (_) { finishedAtIso = nowIso; }
      startedLocal = wsAudioLocalIso(effStart) || (datePart + 'T12:00:00');
      finishedLocal = wsAudioLocalIso(effEnd) || startedLocal;
    }

    var student = String(st.studentName || '').trim() || 'Student';
    var examiner = String(st.examiner || '').trim();
    var activityTitles = Object.create(null);
    var outItems = [];
    var rowIdx = 0;
    var scoredCorrect = 0;
    var scoredAttempted = 0;
    var scoredActivities = [];

    (p.sections || []).forEach(function (sec) {
      var isScored = sec.scored !== false;
      var mappedAct = wsAudioResultsActivityId(sec.activity, kind);
      if (sec.label && !activityTitles[mappedAct]) activityTitles[mappedAct] = String(sec.label);
      if (isScored && scoredActivities.indexOf(mappedAct) < 0) scoredActivities.push(mappedAct);
      (sec.items || []).forEach(function (it) {
        var key = it && it.index != null ? String(it.index) : String(rowIdx);
        var rec = stItems[key] || stItems[String(rowIdx)] || {};
        rowIdx++;
        var val = isScored && (rec.score === 1 || rec.score === 0) ? rec.score : null;
        var reps = Number(rec.repeats) > 0 ? Math.floor(Number(rec.repeats)) : 0;
        var noteTxt = rec.note ? String(rec.note).trim() : '';
        var attempted = isScored ? (val !== null) : !!(rec.done || rec.score === 1);
        if (isScored && attempted) {
          scoredAttempted++;
          if (val === 1) scoredCorrect++;
        }
        var itemWord = String((it && (it.word || it.numLabel)) || ('#' + (it && it.numInSection != null ? it.numInSection : rowIdx)));
        var itemTarget = String((it && it.answer) || '');
        outItems.push({
          n: rowIdx,
          itemId: 'ws-audio-' + rowIdx,
          activity: mappedAct,
          word: itemWord,
          target: itemTarget,
          responses: attempted ? [val === 1 ? (itemTarget || 'correct') : (noteTxt || 'incorrect')] : [],
          correct: val === 1,
          firstTry: val === 1 && reps === 0,
          attempts: attempted ? (1 + reps) : 0,
          scored: isScored,
          practice: !isScored,
          done: attempted,
          ms: 0,
          supports: {
            source: 'paper_audio',
            slow: o.slow ? '1' : '0',
            repeats: String(reps)
          },
          flag: noteTxt ? 'teacher_note' : ''
        });
      });
    });

    var out = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'ws-audio-' + slugBase + '-' + String(Date.now ? Date.now() : '1'),
      lessonId: 'ws-audio-' + slugBase,
      lessonTitle: title,
      packet: {
        id: 'worksheet-audio-' + kind + '-' + slugBase,
        version: '1',
        form: 'Paper+Audio',
        mode: mode,
        title: title
      },
      learner: student,
      examiner: examiner,
      playbackRate: o.slow ? 0.75 : 1,
      audioSetup: wsAudioSetupSummary(p, Object.assign({}, o, { mode: mode })),
      notes: st.notes ? String(st.notes).trim() : '',
      startedLocal: startedLocal,
      finishedLocal: finishedLocal,
      startedAt: startedAtIso,
      finishedAt: finishedAtIso,
      durationMs: durationMs,
      activityTitles: activityTitles,
      items: outItems
    };
    if (mode === 'probe') {
      var measureId = kind === 'vocab' ? 'vocab_items' : (scoredActivities.length === 1 ? scoredActivities[0] : 'audio_companion');
      out.score = {
        measure: measureId,
        score: scoredCorrect,
        scoreUnit: 'items_correct',
        itemsCorrect: scoredCorrect,
        itemsAttempted: scoredAttempted,
        timeLimitS: null,
        elapsedS: Math.round(durationMs / 1000),
        hiddenS: 0,
        completion: 'complete',
        prorated: false,
        scoringVersion: 1,
        formVersion: '1',
        attempt: 1,
        flags: [],
        untimed: false
      };
      if (o.slow) out.score.tools = ['slowAudio'];
    }
    out.integrity = wsAudioComputeIntegrity(out);
    return out;
  }
  function buildAudioScoringSheetHtml(plan, options) {
    var p = plan && typeof plan === 'object' ? plan : { title: 'Worksheet', sections: [], items: [] };
    var o = options && typeof options === 'object' ? options : {};
    var title = String(p.title || 'Worksheet').trim() || 'Worksheet';
    var isCheckMode = o.mode === 'probe' || o.mode === 'check' || p.mode === 'probe' || p.mode === 'check';
    var langCode = raCleanLang(o.lang || p.lang || 'en');
    var isRtl = o.isRtl !== undefined ? !!o.isRtl : (p.isRtl !== undefined ? !!p.isRtl : raIsRtlLang(langCode));
    var rtlAttrs = isRtl ? (' dir="rtl" lang="' + wsEsc(langCode) + '"') : '';
    var condParts = [];
    condParts.push('Speed: ' + (o.slow ? 'Slow (0.75x)' : 'Standard (1.0x)'));
    condParts.push('Response pause: ' + (Number(o.autoSec) > 0 ? (Number(o.autoSec) + 's auto-advance') : 'Manual'));
    if (isCheckMode) condParts.push('Mode: Check (live assessment \u2014 administer without hints or translations)');
    if (p.hasSoundGap) condParts.push('Sound gap: ' + ((Number(o.gapMs) || 700) / 1000).toFixed(1) + 's');
    if (p.hasDirections) condParts.push('Directions: ' + (o.dirMode === 'every' ? 'Every item' : (o.dirMode === 'none' ? 'Words / sounds only' : 'First item per section')));

    var st = o.scoreState && typeof o.scoreState === 'object' ? o.scoreState : null;
    var stItems = st && st.items && typeof st.items === 'object' ? st.items : null;
    var stStudent = st && st.studentName ? String(st.studentName).trim() : '';
    var stDate = st && st.date ? String(st.date).trim() : '';
    var stExaminer = st && st.examiner ? String(st.examiner).trim() : '';
    var stNotes = st && st.notes ? String(st.notes).trim() : '';

    var totalScored = 0, totalCorrect = 0, totalMarked = 0, anyRepeats = false, gIdx = 0;
    var secHtml = (p.sections || []).map(function (sec) {
      var scored = sec.scored !== false;
      var items = sec.items || [];
      if (scored) totalScored += items.length;
      var secCorrect = 0, secMarked = 0;
      var headCols = scored
        ? '<th scope="col" class="sc-col-num">#</th><th scope="col" class="sc-col-prompt">Item / Audio Prompt</th><th scope="col" class="sc-col-ans">Expected Answer</th><th scope="col" class="sc-col-score">Score</th><th scope="col" class="sc-col-rep">Rep.</th><th scope="col" class="sc-col-notes">Notes / Error Pattern</th>'
        : '<th scope="col" class="sc-col-num">#</th><th scope="col" class="sc-col-prompt">Item / Audio Prompt</th><th scope="col" class="sc-col-done">Done</th><th scope="col" class="sc-col-notes">Notes</th>';
      var rowsHtml = items.map(function (it) {
        var k = it && it.index != null ? String(it.index) : String(gIdx);
        var rec = stItems ? (stItems[k] || stItems[String(gIdx)] || null) : null;
        gIdx++;
        var tag = it.numLabel ? String(it.numLabel) : String(it.numInSection);
        var reps = rec && Number(rec.repeats) > 0 ? Math.floor(Number(rec.repeats)) : 0;
        var noteTxt = rec && rec.note ? String(rec.note).trim() : '';
        if (reps > 0) anyRepeats = true;
        if (scored) {
          var val = rec && (rec.score === 1 || rec.score === 0) ? rec.score : null;
          if (val !== null) {
            secMarked++;
            totalMarked++;
            if (val === 1) { secCorrect++; totalCorrect++; }
          }
          return '<tr>'
            + '<td class="sc-num">' + wsEsc(tag) + '</td>'
            + '<td class="sc-prompt"' + rtlAttrs + '>' + wsEsc(it.script) + '</td>'
            + '<td class="sc-ans"' + rtlAttrs + '>' + wsEsc(it.answer) + '</td>'
            + '<td class="sc-score"><span class="sc-bub' + (val === 1 ? ' is-picked' : '') + '">1</span> <span class="sc-bub' + (val === 0 ? ' is-picked' : '') + '">0</span></td>'
            + '<td class="sc-rep">' + (reps > 0 ? wsEsc(String(reps)) : '') + '</td>'
            + '<td class="sc-notes">' + wsEsc(noteTxt) + '</td>'
            + '</tr>';
        }
        var isDone = !!(rec && (rec.done || rec.score === 1));
        return '<tr>'
          + '<td class="sc-num">' + wsEsc(tag) + '</td>'
          + '<td class="sc-prompt"' + rtlAttrs + '>' + wsEsc(it.script) + '</td>'
          + '<td class="sc-done"><span class="sc-box' + (isDone ? ' is-checked' : '') + '">' + (isDone ? '\u2713' : '') + '</span></td>'
          + '<td class="sc-notes">' + wsEsc(noteTxt) + '</td>'
          + '</tr>';
      }).join('');
      var subLine = scored
        ? '<p class="sc-sub">Section subtotal: '
          + (secMarked > 0 ? ('<strong>' + secCorrect + '</strong>') : '<span class="sc-blank-sm"></span>')
          + ' / ' + items.length
          + (secMarked > 0 ? (' (' + Math.round((secCorrect / Math.max(1, items.length)) * 100) + '%)') : '')
          + '</p>'
        : '<p class="sc-sub">Practice / listening only (not scored).</p>';
      return '<section class="sc-sec">'
        + '<h2>' + wsEsc(sec.label) + '</h2>'
        + '<table class="sc-tbl" aria-label="' + wsEsc(sec.label) + ' scoring sheet"><thead><tr>' + headCols + '</tr></thead><tbody>' + rowsHtml + '</tbody></table>'
        + subLine
        + '</section>';
    }).join('\n');

    var totalPct = totalScored > 0 ? Math.round((totalCorrect / totalScored) * 100) : 0;
    var slowChk = totalMarked > 0 && !!o.slow;
    var summaryHtml = '<section class="sc-summary">'
      + '<h2>Summary &amp; Observations</h2>'
      + (totalScored > 0
        ? '<p class="sc-total"><strong>Total scored:</strong> '
          + (totalMarked > 0 ? ('<strong>' + totalCorrect + '</strong>') : '<span class="sc-blank-md"></span>')
          + ' / ' + totalScored + ' &nbsp;&nbsp; <strong>Percent:</strong> '
          + (totalMarked > 0 ? ('<strong>' + totalPct + '</strong>') : '<span class="sc-blank-sm"></span>')
          + ' %</p>'
        : '<p class="sc-total"><strong>Completion:</strong> All items in this sheet are practice or listening only (unscored).</p>')
      + '<p class="sc-checks">'
      + '<span><span class="sc-box' + (slowChk ? ' is-checked' : '') + '">' + (slowChk ? '\u2713' : '') + '</span> Used slow playback (0.75x)</span>'
      + '<span><span class="sc-box"></span> Needed extra wait time</span>'
      + '<span><span class="sc-box' + (anyRepeats ? ' is-checked' : '') + '">' + (anyRepeats ? '\u2713' : '') + '</span> Repeated items</span>'
      + '<span><span class="sc-box"></span> Self-corrected</span>'
      + '<span><span class="sc-box"></span> Fatigue / took a break</span>'
      + '</p>'
      + '<p class="sc-focus-lbl">Next teaching focus / notes:</p>'
      + (stNotes ? ('<p class="sc-note-val">' + wsEsc(stNotes) + '</p><div class="sc-line"></div>') : '<div class="sc-line"></div><div class="sc-line"></div>')
      + '</section>';

    var scFontId = wsNormalizeFontFamily(o.fontFamily || o.font || p.fontFamily || '');
    var scFontCss = wsFontCssStack(scFontId);
    var scPageSize = wsNormalizePageSize(o.pageSize || p.pageSize || '');
    var css = [
      '@page{size:' + (scPageSize === 'a4' ? 'A4' : 'letter') + ';margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:14px;background:#ffffff;color:#000000;font:12pt/1.4 ' + scFontCss + '}',
      '.sc-noprint{margin:0 0 12px;padding:8px 10px;border:1px solid #000;font-size:10pt;background:#f5f5f5}',
      '@media print{body{padding:0}.sc-noprint{display:none!important}}',
      'header{border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px}',
      'h1{margin:0 0 6px;font-size:16pt;line-height:1.2}',
      '.sc-meta{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:10.5pt;margin-bottom:6px}',
      '.sc-meta-line{display:inline-block;min-width:110px;border-bottom:1px solid #000;padding:0 4px}',
      '.sc-cond{margin:0;font-size:9.5pt;color:#000000}',
      '.sc-sec{margin:0 0 14px;break-inside:avoid-page}',
      '.sc-sec h2{margin:0 0 5px;font-size:12pt;border-bottom:1px solid #000;padding-bottom:2px}',
      '.sc-tbl{width:100%;border-collapse:collapse;font-size:10pt}',
      '.sc-tbl th,.sc-tbl td{border:1px solid #000;padding:4px 6px;vertical-align:top;text-align:left}',
      '.sc-prompt[dir="rtl"],.sc-ans[dir="rtl"]{text-align:right}',
      '.sc-tbl th{background:#f0f0f0;font-weight:700}',
      '.sc-tbl tr{break-inside:avoid;page-break-inside:avoid}',
      '.sc-col-num,.sc-num{width:28px;text-align:center;font-weight:700}',
      '.sc-col-score,.sc-score{width:64px;text-align:center;white-space:nowrap}',
      '.sc-col-rep,.sc-rep{width:38px;text-align:center}',
      '.sc-col-done,.sc-done{width:46px;text-align:center}',
      '.sc-col-notes,.sc-notes{width:24%}',
      '.sc-bub{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border:1.5px solid #000;border-radius:50%;font-size:9pt;font-weight:700}',
      '.sc-bub.is-picked{background:#000;color:#fff}',
      '.sc-box{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border:1.5px solid #000;vertical-align:-2px;margin-right:4px;font-size:9pt;font-weight:700;line-height:1}',
      '.sc-box.is-checked{background:#000;color:#fff}',
      '.sc-sub{margin:5px 0 0;font-size:10pt;font-weight:700;text-align:right}',
      '.sc-blank-sm{display:inline-block;width:36px;border-bottom:1.5px solid #000}',
      '.sc-blank-md{display:inline-block;width:54px;border-bottom:1.5px solid #000}',
      '.sc-summary{border:1.5px solid #000;padding:10px 12px;margin-top:12px;break-inside:avoid;page-break-inside:avoid}',
      '.sc-summary h2{margin:0 0 6px;font-size:12pt}',
      '.sc-total{margin:0 0 8px;font-size:10.5pt}',
      '.sc-checks{margin:0 0 10px;display:flex;flex-wrap:wrap;gap:6px 14px;font-size:9.5pt}',
      '.sc-focus-lbl{margin:0 0 4px;font-size:10pt;font-weight:700}',
      '.sc-note-val{margin:2px 0 6px;font-size:10pt}',
      '.sc-line{height:22px;border-bottom:1px solid #000;margin-bottom:4px}',
      ':focus-visible{outline:3px solid #000000;outline-offset:2px}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.sc-summary{background:Canvas;color:CanvasText;border-color:CanvasText}}'
    ].join('') + wsCvdCss(options);

    return '<!doctype html>\n<html lang="en"' + wsCvdAttr(options) + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(title) + ' \u2014 Teacher Record &amp; Scoring Sheet</title>\n'
      + '<style>' + css + '</style>\n</head>\n<body>\n'
      + '<p class="sc-noprint">Teacher Record &amp; Scoring Sheet (for teacher eyes only). Print at 100% scale.</p>\n'
      + '<header data-font="' + wsEsc(scFontId) + '" data-page-size="' + wsEsc(scPageSize) + '"><h1>' + wsEsc(title) + ' \u2014 Teacher Record &amp; Scoring Sheet</h1>'
      + '<div class="sc-meta"><span>Student / Code Name: <span class="sc-meta-line">' + wsEsc(stStudent) + '</span></span><span>Date: <span class="sc-meta-line">' + wsEsc(stDate) + '</span></span><span>Examiner: <span class="sc-meta-line">' + wsEsc(stExaminer) + '</span></span></div>'
      + '<p class="sc-cond">Audio setup: ' + wsEsc(condParts.join(' \u00b7 ')) + '</p></header>\n'
      + '<main>\n' + secHtml + '\n' + summaryHtml + '\n</main>\n</body>\n</html>\n';
  }
  function buildWordSoundsScoringSheetHtml(lessonOrState, options) {
    return buildAudioScoringSheetHtml(buildWordSoundsAudioPlan(lessonOrState, options), options);
  }
  function buildVocabScoringSheetHtml(rawState, options) {
    return buildAudioScoringSheetHtml(buildVocabAudioPlan(rawState, options), options);
  }
  function buildReadAlongScoringSheetHtml(rawState, options) {
    return buildAudioScoringSheetHtml(buildReadAlongAudioPlan(rawState, options), options);
  }
  function buildAudioCompanionHtmlFromPlan(plan, options) {
    var p = plan && typeof plan === 'object' ? plan : { title: 'Worksheet', sections: [], items: [], audio: {} };
    var ao = options && typeof options === 'object' ? options : {};
    var acFontId = wsNormalizeFontFamily(ao.fontFamily || ao.font || p.fontFamily || '');
    var acFontCss = wsFontCssStack(acFontId);
    var acPageSize = wsNormalizePageSize(ao.pageSize || p.pageSize || '');
    var safeJson = function (obj) {
      return JSON.stringify(obj)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
    };
    var planLang = raCleanLang(p.lang || 'en');
    var planRtl = p.isRtl !== undefined ? !!p.isRtl : raIsRtlLang(planLang);
    var planMode = (p.mode === 'probe' || p.mode === 'check') ? 'probe' : 'practice';
    var payload = {
      kind: p.kind || 'word-sounds',
      title: p.title,
      mode: planMode,
      lang: planLang,
      isRtl: planRtl,
      hasSoundGap: p.hasSoundGap !== false,
      hasDirections: !!p.hasDirections,
      sections: (p.sections || []).map(function (s) {
        return {
          activity: s.activity,
          label: s.label,
          directions: s.directions,
          scored: s.scored !== false,
          itemIndices: (s.items || []).map(function (i) { return i.index; })
        };
      }),
      items: p.items || [],
      audio: p.audio || {}
    };
    var css = [
      ':root{--bg:#f4f6fb;--surface:#ffffff;--ink:#181e2c;--muted:#4d5669;--accent:#3d3aa8;--on-accent:#ffffff;--accent-soft:#eef0ff;--line:#d5dbe7;--line-strong:#aeb8cc;--note:#eef1f8;--radius:12px}',
      '@media (prefers-color-scheme:dark){:root{--bg:#121722;--surface:#1b2232;--ink:#eef1f8;--muted:#b2bbd0;--accent:#a5a8ff;--on-accent:#111522;--accent-soft:#252a4a;--line:#323b52;--line-strong:#4b5775;--note:#20283b}}',
      '*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 ' + acFontCss + '}',
      'main{max-width:52rem;margin:0 auto;padding:1.25rem 1rem 3rem;display:flex;flex-direction:column;gap:1rem}',
      'header{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:0.75rem 1rem}',
      '.head-copy{flex:1 1 20rem;min-width:0}header h1{margin:0;font-size:clamp(1.4rem,1.2rem + 1vw,1.95rem)}header p{margin:0.35rem 0 0;color:var(--muted)}',
      '.card{background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--radius);padding:1.15rem}',
      '.stage{border:2px solid var(--accent);display:flex;flex-direction:column;gap:0.75rem}',
      '.meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.4rem 0.75rem}',
      '.badge{display:inline-flex;align-items:center;padding:0.2rem 0.65rem;border-radius:999px;background:var(--accent-soft);border:1px solid var(--accent);font-size:0.85rem;font-weight:700}',
      '.counter{font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums}',
      '.item-title{margin:0;font-size:clamp(1.25rem,1.1rem + 0.8vw,1.6rem)}.script{margin:0;color:var(--muted)}',
      '.ans{margin:0;padding:0.55rem 0.8rem;border-radius:8px;background:var(--note);border-left:4px solid var(--accent);font-weight:600}.ans[hidden]{display:none}',
      '.row{display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center}',
      'button{font:inherit;font-weight:600;min-height:44px;padding:0.45rem 0.9rem;border-radius:8px;border:1.5px solid var(--line-strong);background:var(--surface);color:var(--ink);cursor:pointer}',
      'button:hover:not(:disabled){border-color:var(--accent);background:var(--accent-soft)}button.primary{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}',
      'button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}',
      'button:disabled{opacity:0.5;cursor:not-allowed}button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid var(--accent);outline-offset:2px}',
      '.head-acts{display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center}',
      '.score-panel{border-top:1px solid var(--line);padding-top:0.75rem;display:flex;flex-direction:column;gap:0.55rem}',
      '.score-meta{display:flex;flex-wrap:wrap;gap:0.5rem 0.75rem;align-items:center}',
      '.score-meta input,.score-note{min-height:44px;padding:0.4rem 0.65rem;border-radius:8px;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);font:inherit;font-size:0.92rem}',
      '.score-meta input{flex:1 1 9.5rem;min-width:0}.score-note{flex:1 1 14rem;min-width:0}',
      '.score-pill{display:inline-flex;align-items:center;padding:0.25rem 0.65rem;border-radius:999px;background:var(--note);border:1px solid var(--line-strong);font-size:0.86rem;font-weight:700;font-variant-numeric:tabular-nums}',
      '.score-tag{display:inline-flex;align-items:center;gap:0.35rem;font-size:0.82rem;font-weight:700;color:var(--accent);margin-top:0.15rem}.score-tag[hidden]{display:none}',
      '.ceiling-banner{margin:0;padding:0.6rem 0.85rem;border-radius:8px;background:#fff7e6;border:1.5px solid #c98a1c;color:#4a2f00;font-weight:600;font-size:0.92rem}.ceiling-banner[hidden]{display:none}',
      '.check-cue{margin:0;padding:0.55rem 0.85rem;border-radius:8px;background:var(--note);border:1.5px solid var(--accent);color:var(--ink);font-weight:600;font-size:0.9rem}.check-cue[hidden]{display:none}',
      '.script[dir="rtl"],.ans[dir="rtl"],.sub[dir="rtl"],.item-ans[dir="rtl"],.pr-tbl td[dir="rtl"]{text-align:right}',
      '@media (prefers-color-scheme:dark){.ceiling-banner{background:#352910;border-color:#e0a83a;color:#ffe6b3}}',
      '.bar{height:8px;border-radius:999px;background:var(--note);border:1px solid var(--line);overflow:hidden}.bar[hidden]{display:none}.bar span{display:block;height:100%;width:0%;background:var(--accent)}',
      '.status{margin:0;font-weight:600;min-height:1.4em}.keys{margin:0;font-size:0.88rem;color:var(--muted)}',
      '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:0.75rem 1rem;align-items:end}',
      '.field{display:flex;flex-direction:column;gap:0.3rem}.field label{font-size:0.88rem;font-weight:700}',
      'select{width:100%;min-height:44px;padding:0.45rem 0.7rem;border-radius:8px;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);font:inherit}',
      '.chks{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:0.4rem 1.5rem;align-items:center;padding-top:0.5rem;border-top:1px solid var(--line)}',
      '.chk{display:inline-flex;align-items:center;gap:0.5rem;min-height:44px;font-weight:600;cursor:pointer}.chk input{width:18px;height:18px;margin:0;accent-color:var(--accent)}',
      '.sec h2{margin:0 0 0.25rem;font-size:1.1rem}.sec p{margin:0 0 0.65rem;color:var(--muted);font-size:0.92rem}',
      '.list{list-style:none;margin:0;padding:0;display:grid;gap:0.45rem}',
      '.row-item{display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem 0.75rem;padding:0.5rem 0.7rem;border:1.5px solid var(--line);border-radius:8px;background:var(--bg)}',
      '.row-item.is-active{border-color:var(--accent);background:var(--accent-soft)}.row-item.is-played .num{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}',
      '.num{flex:none;min-width:32px;height:32px;padding:0 6px;border-radius:999px;border:1.5px solid var(--line-strong);background:var(--surface);font-weight:700;display:inline-flex;align-items:center;justify-content:center}',
      '.body{flex:1 1 13rem;min-width:0}.lbl{display:block;font-weight:700}.sub{display:block;font-size:0.86rem;color:var(--muted)}.item-ans{display:block;font-size:0.86rem;font-weight:600;color:var(--accent)}.item-ans[hidden]{display:none}',
      '.print-record{display:none}',
      '@media print{@page{size:' + (acPageSize === 'a4' ? 'A4' : 'letter') + ';margin:12mm}body{background:#fff;color:#000;font-size:11pt;font-family:' + acFontCss + '}main{display:none!important}.print-record{display:block!important}.pr-head{border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:10px}.pr-head h1{margin:0 0 5px;font-size:15pt}.pr-meta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:10pt;margin:0 0 4px}.pr-line{display:inline-block;min-width:105px;border-bottom:1px solid #000;padding:0 4px}.pr-cond{margin:0;font-size:9.5pt;color:#000000}.pr-sec{margin:0 0 12px}.pr-sec h2{margin:0 0 4px;font-size:11.5pt;border-bottom:1px solid #000;padding-bottom:2px}.pr-tbl{width:100%;border-collapse:collapse;font-size:9.5pt}.pr-tbl th,.pr-tbl td{border:1px solid #000;padding:4px 5px;vertical-align:top;text-align:left}.pr-tbl th{background:#f0f0f0}.pr-tbl tr{break-inside:avoid;page-break-inside:avoid}.pr-num{width:28px;text-align:center;font-weight:700}.pr-sc{width:62px;text-align:center;white-space:nowrap}.pr-rep{width:34px;text-align:center}.pr-dn{width:42px;text-align:center}.pr-nt{width:24%}.pr-b{display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;border:1.5px solid #000;border-radius:50%;font-size:8.5pt;font-weight:700}.pr-b.is-picked{background:#000;color:#fff}.pr-bx{display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;border:1.5px solid #000;vertical-align:-2px;margin-right:4px;font-size:8.5pt;font-weight:700;line-height:1}.pr-bx.is-checked{background:#000;color:#fff}.pr-sub{margin:4px 0 0;font-size:9.5pt;font-weight:700;text-align:right}.pr-bs{display:inline-block;width:36px;border-bottom:1.5px solid #000}.pr-sum{border:1.5px solid #000;padding:9px 11px;margin-top:10px;break-inside:avoid}.pr-sum h2{margin:0 0 5px;font-size:11.5pt}.pr-obs{display:flex;flex-wrap:wrap;gap:5px 14px;font-size:9.5pt;margin:6px 0 8px}.pr-wl{height:20px;border-bottom:1px solid #000;margin-bottom:4px}}',
      '@media (forced-colors:active){.card,.row-item{border:2px solid CanvasText}.row-item.is-active{border-color:Highlight}}',
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}'
    ].join('\n');
    var script = [
      '(function(){',
      '"use strict";',
      'var DATA=' + safeJson(payload) + ';',
      'var app=document.getElementById("app");',
      'var prHost=document.getElementById("print-record");',
      'var el=function(t,c,txt){var n=document.createElement(t);if(c)n.className=c;if(txt!=null)n.textContent=txt;return n;};',
      'var idx=0,runId=0,playing=false,curAudio=null,clipCancel=null,timer=null,raf=0,played={},showAns=false,slow=false,autoSec=0,gapMs=700,dirMode="section",sessionMode=DATA.mode==="probe"?"probe":"practice",startedAtMs=null;',
      'var applyRtl=function(node){if(DATA.isRtl&&node){node.setAttribute("dir","rtl");if(DATA.lang)node.setAttribute("lang",DATA.lang);}return node;};',
      'var scoreMap={},studentName="",examinerName="";',
      'var markStarted=function(){if(startedAtMs===null)startedAtMs=Date.now();};',
      'var recOf=function(i){var k=String(i);if(!scoreMap[k])scoreMap[k]={score:null,repeats:0,done:false,note:""};return scoreMap[k];};',
      'var tagOf=function(it){return it.numLabel?String(it.numLabel):"#"+it.numInSection;};',
      'var todayIso=function(){var d=new Date(),m=String(d.getMonth()+1),dy=String(d.getDate());return d.getFullYear()+"-"+(m.length<2?"0"+m:m)+"-"+(dy.length<2?"0"+dy:dy);};',
      'var localIso=function(ms){var d=new Date(ms),p=function(n){return(n<10?"0":"")+n;},off=-d.getTimezoneOffset(),a=Math.abs(off);return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+(off<0?"-":"+")+p(Math.floor(a/60))+":"+p(a%60);};',
      'var csvCell=function(v){var s=String(v==null?"":v);if(/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/.test(s))s="\'"+s;return /[",\\r\\n]/.test(s)?"\\""+s.replace(/"/g,"\\"\\"")+"\\"":s;};',
      'var resCsvCell=function(v){var s=v==null?"":String(v);if(typeof v==="string"&&/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/.test(s))s="\'"+s;return "\\""+s.replace(/"/g,"\\"\\"")+"\\"";};',
      'var fnv1a=function(src){var h=2166136261>>>0;for(var i=0;i<src.length;i++){h^=src.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return("0000000"+h.toString(16)).slice(-8);};',
      'var head=el("header","",null);var hc=el("div","head-copy");hc.appendChild(el("h1","",DATA.title+" \u2014 Worksheet Audio Player"));',
      'hc.appendChild(el("p","","Offline teacher play-along companion with live scoring. Matches the printed worksheet item numbers 1-to-1. Works with no internet."));',
      'head.appendChild(hc);var ha=el("div","head-acts");var bRes=el("button","","Save for Add Up Results (.json)");bRes.type="button";bRes.id="download-results-json";var bCsv=el("button","","Download scores (.csv)");bCsv.type="button";bCsv.id="download-csv";var bPrint=el("button","","Print scoring sheet");bPrint.type="button";bPrint.id="print-scoring";ha.appendChild(bRes);ha.appendChild(bCsv);ha.appendChild(bPrint);head.appendChild(ha);app.appendChild(head);',
      'var stage=el("section","card stage");var meta=el("div","meta");var badge=el("span","badge");var counter=el("span","counter");meta.appendChild(badge);meta.appendChild(counter);stage.appendChild(meta);',
      'var itemTitle=el("h2","item-title");var scriptLine=applyRtl(el("p","script"));var ansBox=applyRtl(el("p","ans"));ansBox.hidden=true;',
      'var checkCue=el("p","check-cue","Check mode: administer without hints, worked examples, or translations.");checkCue.id="check-integrity-cue";checkCue.setAttribute("data-check-integrity-cue","1");checkCue.hidden=sessionMode!=="probe";',
      'var playbar=el("div","row");',
      'var bPrev=el("button","","Prev"),bPlay=el("button","primary","Play item"),bRep=el("button","","Replay"),bStop=el("button","","Stop"),bNext=el("button","","Next");',
      '[bPrev,bPlay,bRep,bStop,bNext].forEach(function(b){b.type="button";playbar.appendChild(b);});',
      'var scorePanel=el("div","score-panel");',
      'var sMeta=el("div","score-meta");var iStu=el("input","");iStu.type="text";iStu.maxLength=48;iStu.placeholder="Student / code name (optional)";iStu.setAttribute("aria-label","Student or code name");iStu.addEventListener("input",function(){studentName=iStu.value;buildPrintRecord();});',
      'var iExam=el("input","");iExam.type="text";iExam.maxLength=48;iExam.placeholder="Examiner (optional)";iExam.setAttribute("aria-label","Examiner name");iExam.addEventListener("input",function(){examinerName=iExam.value;buildPrintRecord();});',
      'var sPill=el("span","score-pill","No items scored yet");var bClr=el("button","","Clear scores");bClr.type="button";',
      '[iStu,iExam,sPill,bClr].forEach(function(n){sMeta.appendChild(n);});scorePanel.appendChild(sMeta);',
      'var sRow=el("div","row");var bM1=el("button","","Correct (1)"),bM0=el("button","","Incorrect (0)"),bMRep=el("button","","+ Repeat (0)"),bMDone=el("button","","Mark done");',
      '[bM1,bM0,bMRep,bMDone].forEach(function(b){b.type="button";sRow.appendChild(b);});',
      'var iNote=el("input","score-note");iNote.type="text";iNote.maxLength=120;iNote.placeholder="Quick item note or error pattern (optional)";iNote.setAttribute("aria-label","Item note");',
      'sRow.appendChild(iNote);scorePanel.appendChild(sRow);',
      'var ceilingBanner=el("p","ceiling-banner","");ceilingBanner.id="ceiling-banner";ceilingBanner.setAttribute("role","status");ceilingBanner.hidden=true;',
      'var barWrap=el("div","bar");barWrap.hidden=true;var barFill=el("span");barWrap.appendChild(barFill);',
      'var status=el("p","status");status.setAttribute("role","status");',
      'var keys=el("p","keys","Shortcuts: Space = Play/Stop, R = Replay, Left / Right = Prev / Next, S = Slow (0.75x), A = Answers, 1 = Correct, 0 = Incorrect, P = +Repeat.");',
      '[itemTitle,checkCue,scriptLine,ansBox,playbar,scorePanel,ceilingBanner,barWrap,status,keys].forEach(function(n){stage.appendChild(n);});app.appendChild(stage);',
      'var ctrl=el("section","card grid");',
      'var mkSel=function(id,lbl,opts,val,fn){var f=el("div","field");var l=el("label","",lbl);l.htmlFor=id;var s=el("select");s.id=id;opts.forEach(function(o){var op=el("option","",o[1]);op.value=String(o[0]);if(String(o[0])===String(val))op.selected=true;s.appendChild(op);});s.addEventListener("change",function(){fn(s.value);buildPrintRecord();});f.appendChild(l);f.appendChild(s);ctrl.appendChild(f);};',
      'mkSel("mode","Session mode",[["practice","Practice"],["probe","Check (live assessment)"]],sessionMode,function(v){sessionMode=v==="probe"?"probe":"practice";checkCue.hidden=sessionMode!=="probe";});',
      'mkSel("auto","Auto-advance response pause",[["0","Manual (teacher clicks Next)"],["3","3 seconds"],["5","5 seconds"],["8","8 seconds"],["12","12 seconds"]],0,function(v){autoSec=Number(v)||0;});',
      'if(DATA.hasSoundGap)mkSel("gap","Sound gap",[["400","0.4s (quick)"],["700","0.7s (standard)"],["1000","1.0s (CTOPP-style)"]],700,function(v){gapMs=Number(v)||700;});',
      'if(DATA.hasDirections)mkSel("dir","Spoken directions",[["section","First item per section"],["every","Every item"],["none","Words / sounds only"]],"section",function(v){dirMode=v;});',
      'var chkWrap=el("div","chks");var cSlow=el("label","chk");var iSlow=el("input");iSlow.type="checkbox";iSlow.addEventListener("change",function(){slow=iSlow.checked;buildPrintRecord();});cSlow.appendChild(iSlow);cSlow.appendChild(el("span","","Slow playback (0.75x)"));chkWrap.appendChild(cSlow);',
      'var cAns=el("label","chk");var iAns=el("input");iAns.type="checkbox";iAns.addEventListener("change",function(){showAns=iAns.checked;sync();});cAns.appendChild(iAns);cAns.appendChild(el("span","","Show teacher answers"));chkWrap.appendChild(cAns);',
      'ctrl.appendChild(chkWrap);app.appendChild(ctrl);',
      'var rows=[];var scoredByIdx={};',
      'DATA.sections.forEach(function(sec){var sEl=el("section","card sec");sEl.appendChild(el("h2","",sec.label));sEl.appendChild(el("p","",sec.directions));var ul=el("ul","list");',
      'sec.itemIndices.forEach(function(gi){scoredByIdx[gi]=sec.scored!==false;var it=DATA.items[gi];var t=tagOf(it);var li=el("li","row-item");var num=el("span","num",t);var bd=el("div","body");bd.appendChild(el("span","lbl",it.sectionLabel+" "+t+(it.hasAudio?"":" (read aloud)")));bd.appendChild(applyRtl(el("span","sub",it.script)));var ia=applyRtl(el("span","item-ans","Answer: "+it.answer));ia.hidden=true;bd.appendChild(ia);var stg=el("span","score-tag","");stg.hidden=true;bd.appendChild(stg);var pb=el("button","","Play "+t);pb.type="button";pb.addEventListener("click",function(){idx=gi;sync();playCurrent();});li.appendChild(num);li.appendChild(bd);li.appendChild(pb);ul.appendChild(li);rows[gi]={li:li,num:num,ia:ia,stg:stg};});',
      'sEl.appendChild(ul);app.appendChild(sEl);});',
      'function scoreStats(){var scTot=0,mk=0,ok=0,repAny=false;DATA.sections.forEach(function(sec){if(sec.scored===false)return;sec.itemIndices.forEach(function(gi){scTot++;var r=scoreMap[String(gi)];if(r&&r.repeats>0)repAny=true;if(r&&(r.score===1||r.score===0)){mk++;if(r.score===1)ok++;}});});return{scTot:scTot,mk:mk,ok:ok,repAny:repAny};}',
      'function ceilingStatus(){var sec=null;for(var i=0;i<DATA.sections.length;i++){if(DATA.sections[i].itemIndices.indexOf(idx)>=0){sec=DATA.sections[i];break;}}if(!sec||sec.scored===false)return{triggered:false,consecutiveZeros:0,message:""};var ids=sec.itemIndices,last=-1;for(var k=0;k<ids.length;k++){var rk=scoreMap[String(ids[k])];if(rk&&(rk.score===0||rk.score===1))last=k;}var streak=0;for(var j=0;j<=last;j++){var rj=scoreMap[String(ids[j])];if(rj&&rj.score===0)streak++;else streak=0;}var trig=streak>=3;return{triggered:trig,consecutiveZeros:streak,message:trig?("3 incorrect in a row \u2014 consider discontinuing this section (CTOPP-2 ceiling rule)."+(streak>3?" ("+streak+" consecutive)":"")):""};}',
      'function buildPrintRecord(){if(!prHost)return;while(prHost.firstChild)prHost.removeChild(prHost.firstChild);var st=scoreStats();var hd=el("div","pr-head");hd.appendChild(el("h1","",DATA.title+" \u2014 Teacher Record & Scoring Sheet"));var mt=el("p","pr-meta");[["Student / Code Name: ",studentName.trim()],["Date: ",st.mk>0||studentName.trim()?todayIso():""],["Examiner: ",examinerName.trim()]].forEach(function(pair){var sp=el("span","",pair[0]);sp.appendChild(el("span","pr-line",pair[1]));mt.appendChild(sp);});hd.appendChild(mt);var cp=["Speed: "+(slow?"Slow (0.75x)":"Standard (1.0x)"),"Response pause: "+(autoSec>0?autoSec+"s auto-advance":"Manual")];if(sessionMode==="probe")cp.push("Mode: Check (live assessment \u2014 administer without hints or translations)");if(DATA.hasSoundGap)cp.push("Sound gap: "+(gapMs/1000).toFixed(1)+"s");if(DATA.hasDirections)cp.push("Directions: "+(dirMode==="every"?"Every item":dirMode==="none"?"Words / sounds only":"First item per section"));hd.appendChild(el("p","pr-cond","Audio setup: "+cp.join(" \u00b7 ")));prHost.appendChild(hd);var tot=0;DATA.sections.forEach(function(sec){var sc=sec.scored!==false;var sEl=el("section","pr-sec");sEl.appendChild(el("h2","",sec.label));var tbl=el("table","pr-tbl");tbl.setAttribute("aria-label",(sec.label||"Section")+" scoring table");var thead=el("thead");var htr=el("tr");(sc?[["pr-num","#"],["","Item / Audio Prompt"],["","Expected Answer"],["pr-sc","Score"],["pr-rep","Rep."],["pr-nt","Notes"]]:[["pr-num","#"],["","Item / Audio Prompt"],["pr-dn","Done"],["pr-nt","Notes"]]).forEach(function(c){var th=el("th",c[0],c[1]);th.scope="col";htr.appendChild(th);});thead.appendChild(htr);tbl.appendChild(thead);var tb=el("tbody");var secOk=0,secMk=0;if(sc)tot+=sec.itemIndices.length;sec.itemIndices.forEach(function(gi){var it=DATA.items[gi];var r=scoreMap[String(gi)]||{};var tr=el("tr");tr.appendChild(el("td","pr-num",it.numLabel?String(it.numLabel):String(it.numInSection)));tr.appendChild(applyRtl(el("td","",it.script)));if(sc){tr.appendChild(applyRtl(el("td","",it.answer)));var val=r.score===1||r.score===0?r.score:null;if(val!==null){secMk++;if(val===1)secOk++;}var tdS=el("td","pr-sc");tdS.appendChild(el("span","pr-b"+(val===1?" is-picked":""),"1"));tdS.appendChild(document.createTextNode(" "));tdS.appendChild(el("span","pr-b"+(val===0?" is-picked":""),"0"));tr.appendChild(tdS);tr.appendChild(el("td","pr-rep",r.repeats>0?String(r.repeats):""));tr.appendChild(el("td","pr-nt",r.note||""));}else{var tdD=el("td","pr-dn");tdD.appendChild(el("span","pr-bx"+(r.done?" is-checked":""),r.done?"\u2713":""));tr.appendChild(tdD);tr.appendChild(el("td","pr-nt",r.note||""));}tb.appendChild(tr);});tbl.appendChild(tb);sEl.appendChild(tbl);var sub=el("p","pr-sub");if(sc){sub.appendChild(document.createTextNode("Section subtotal: "));if(secMk>0){sub.appendChild(el("strong","",String(secOk)));sub.appendChild(document.createTextNode(" / "+sec.itemIndices.length+" ("+Math.round(secOk/Math.max(1,sec.itemIndices.length)*100)+"%)"));}else{sub.appendChild(el("span","pr-bs"));sub.appendChild(document.createTextNode(" / "+sec.itemIndices.length));}}else{sub.textContent="Practice / listening only (not scored).";}sEl.appendChild(sub);prHost.appendChild(sEl);});var sm=el("section","pr-sum");sm.appendChild(el("h2","","Summary & Observations"));var tp=el("p","");if(tot>0){tp.appendChild(el("strong","","Total scored: "));if(st.mk>0){tp.appendChild(el("strong","",st.ok+" / "+tot+" ("+Math.round(st.ok/tot*100)+"%)"));}else{tp.appendChild(el("span","pr-bs"));tp.appendChild(document.createTextNode(" / "+tot));}}else{tp.textContent="Practice / listening sheet (unscored).";}sm.appendChild(tp);var ob=el("p","pr-obs");[["Used slow (0.75x)",st.mk>0&&slow],["Needed extra wait time",false],["Repeated items",st.repAny],["Self-corrected",false],["Fatigue / break",false]].forEach(function(pair){var sp=el("span");sp.appendChild(el("span","pr-bx"+(pair[1]?" is-checked":""),pair[1]?"\u2713":""));sp.appendChild(document.createTextNode(pair[0]));ob.appendChild(sp);});sm.appendChild(ob);sm.appendChild(el("p","","Next teaching focus / notes:"));sm.appendChild(el("div","pr-wl"));sm.appendChild(el("div","pr-wl"));prHost.appendChild(sm);}',
      'function downloadScoresCsv(){var st=scoreStats();var dt=todayIso();var cp=["Speed: "+(slow?"Slow (0.75x)":"Standard (1.0x)"),"Response pause: "+(autoSec>0?autoSec+"s auto-advance":"Manual")];if(sessionMode==="probe")cp.push("Mode: Check (live assessment)");if(DATA.hasSoundGap)cp.push("Sound gap: "+(gapMs/1000).toFixed(1)+"s");if(DATA.hasDirections)cp.push("Directions: "+(dirMode==="every"?"Every item":dirMode==="none"?"Words / sounds only":"First item per section"));var setup=cp.join(" \u00b7 ");var out=[["Student","Date","Examiner","Section","Item","Prompt","Expected Answer","Scored","Score","Repeats","Notes","Audio Setup"]];var totRep=0;DATA.sections.forEach(function(sec){var sc=sec.scored!==false;sec.itemIndices.forEach(function(gi){var it=DATA.items[gi];var r=scoreMap[String(gi)]||{};var rp=r.repeats>0?r.repeats:0;totRep+=rp;out.push([studentName.trim(),dt,examinerName.trim(),sec.label,it.numLabel?String(it.numLabel):String(it.numInSection),it.script,sc?it.answer:"",sc?"Yes":"Practice only",sc?(r.score===1||r.score===0?String(r.score):""):(r.done?"Done":""),String(rp),r.note||"",setup]);});});out.push([studentName.trim(),dt,examinerName.trim(),"SUMMARY",st.scTot>0?(st.mk+"/"+st.scTot+" scored"):"Unscored",DATA.title,st.scTot>0&&st.mk>0?(Math.round(st.ok/st.scTot*100)+"%"):"",st.scTot>0?"Total":"Practice only",st.scTot>0&&st.mk>0?(st.ok+"/"+st.scTot):"",String(totRep),"",setup]);var csv="\\uFEFF"+out.map(function(row){return row.map(csvCell).join(",");}).join("\\r\\n")+"\\r\\n";var blob=new Blob([csv],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);var a=document.createElement("a");a.href=url;a.download=(DATA.title||"worksheet").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")+"-scores.csv";a.hidden=true;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},10000);status.textContent="Downloaded scores (.csv).";}',
      'function mapActId(a,k){a=String(a||"");if(a==="vocab_matching"||a==="vocab_meanings"||a==="vocab_bank")return"vocab_meaning";if(a==="vocab_cloze")return"vocab_blank";if(a==="vocab_pictures")return"vocab_picture";if(a.indexOf("ra_")===0||k==="read-along")return"read_along";return a||(k==="vocab"?"vocab_meaning":"isolation");}',
      'function computeIntegrity(obj){var pk=obj.packet||{},tt=obj.activityTitles||{},pr=pk.mode==="probe"||pk.mode==="check",plain=function(v){return v==null?"":typeof v==="string"?v:typeof v==="object"?JSON.stringify(v):String(v);},cnt=function(v){return v==null||v===""||!isFinite(Number(v))?"":Math.max(0,Math.round(Number(v)));},sec=Math.round((Number(obj.durationMs)||0)/1000),has=Object.prototype.hasOwnProperty;var lines=(obj.items||[]).slice(0,600).map(function(it,i){var act=plain(it.activity),prac=!!it.practice||act==="letter_tracing",sup=it.supports&&typeof it.supports==="object"?Object.keys(it.supports).map(function(k){return k+":"+plain(it.supports[k]);}).join(";"):"";return["alloflow-packet-result/1",plain(obj.sessionId),plain(pk.id),plain(pk.version),plain(pk.form),plain(pk.mode),plain(obj.learner),plain(obj.startedLocal),plain(obj.finishedLocal),sec,Number(it.n)||i+1,plain(it.itemId),act,plain(has.call(tt,act)?tt[act]:""),prac?0:1,plain(it.word),plain(it.target),(Array.isArray(it.responses)?it.responses:[]).map(plain).join(" | "),it.correct?1:0,it.firstTry?1:0,Number(it.attempts)||0,Math.max(0,Math.round(Number(it.ms)||0)),sup,plain(it.flag)].concat(pr?[cnt(it.digitsCorrect),cnt(it.digitsPossible)]:[]).map(resCsvCell).join(",");});var pref=[pk.id,pk.version,pk.form,obj.sessionId].map(function(v){return typeof v==="string"?v:(typeof v==="number"&&isFinite(v)?String(v):"");}).join("|").slice(0,600);return{method:"fnv1a",value:fnv1a(pref+"\\n"+lines.join("\\n")),note:"detects accidental edits, not deliberate ones"};}',
      'function downloadResultsJson(){var endMs=Date.now();var startMs=startedAtMs!==null?Math.min(startedAtMs,endMs):endMs;var durMs=Math.max(0,endMs-startMs);var slugBase=(DATA.title||"worksheet").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48)||"worksheet";var actTitles={};var items=[];var rowN=0;var scOk=0,scAtt=0,scActs=[];DATA.sections.forEach(function(sec){var sc=sec.scored!==false;var ma=mapActId(sec.activity,DATA.kind);if(sec.label&&!actTitles[ma])actTitles[ma]=sec.label;if(sc&&scActs.indexOf(ma)<0)scActs.push(ma);sec.itemIndices.forEach(function(gi){var it=DATA.items[gi];var r=scoreMap[String(gi)]||{};rowN++;var val=sc&&(r.score===1||r.score===0)?r.score:null;var rp=r.repeats>0?r.repeats:0;var nt=(r.note||"").trim();var att=sc?(val!==null):!!r.done;if(sc&&att){scAtt++;if(val===1)scOk++;}items.push({n:rowN,itemId:"ws-audio-"+rowN,activity:ma,word:String(it.word||it.numLabel||("#"+it.numInSection)),target:String(it.answer||""),responses:att?[val===1?(it.answer||"correct"):(nt||"incorrect")]:[],correct:val===1,firstTry:val===1&&rp===0,attempts:att?(1+rp):0,scored:sc,practice:!sc,done:att,ms:0,supports:{source:"paper_audio",slow:slow?"1":"0",repeats:String(rp)},flag:nt?"teacher_note":""});});});var cp=["Speed: "+(slow?"Slow (0.75x)":"Standard (1.0x)"),"Response pause: "+(autoSec>0?autoSec+"s auto-advance":"Manual")];if(sessionMode==="probe")cp.push("Mode: Check (live assessment)");if(DATA.hasSoundGap)cp.push("Sound gap: "+(gapMs/1000).toFixed(1)+"s");if(DATA.hasDirections)cp.push("Directions: "+(dirMode==="every"?"Every item":dirMode==="none"?"Words / sounds only":"First item per section"));var obj={kind:"alloflow-take-home-result",schemaVersion:3,sessionId:"ws-audio-"+slugBase+"-"+endMs,lessonId:"ws-audio-"+slugBase,lessonTitle:DATA.title||"Worksheet",packet:{id:"worksheet-audio-"+(DATA.kind||"word-sounds")+"-"+slugBase,version:"1",form:"Paper+Audio",mode:sessionMode,title:DATA.title||"Worksheet"},learner:studentName.trim()||"Student",examiner:examinerName.trim(),playbackRate:slow?0.75:1,audioSetup:cp.join(" \u00b7 "),startedLocal:localIso(startMs),finishedLocal:localIso(endMs),startedAt:new Date(startMs).toISOString(),finishedAt:new Date(endMs).toISOString(),durationMs:durMs,activityTitles:actTitles,items:items};if(sessionMode==="probe"){var mId=DATA.kind==="vocab"?"vocab_items":(scActs.length===1?scActs[0]:"audio_companion");obj.score={measure:mId,score:scOk,scoreUnit:"items_correct",itemsCorrect:scOk,itemsAttempted:scAtt,timeLimitS:null,elapsedS:Math.round(durMs/1000),hiddenS:0,completion:"complete",prorated:false,scoringVersion:1,formVersion:"1",attempt:1,flags:[],untimed:false};if(slow)obj.score.tools=["slowAudio"];}obj.integrity=computeIntegrity(obj);var blob=new Blob([JSON.stringify(obj,null,2)],{type:"application/json;charset=utf-8"});var url=URL.createObjectURL(blob);var a=document.createElement("a");a.href=url;a.download=slugBase+"-results.json";a.hidden=true;var okD=false;try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?10000:0);}if(okD)status.textContent="Saved Add Up Results file (.json).";}',
      'bRes.addEventListener("click",downloadResultsJson);',
      'bCsv.addEventListener("click",downloadScoresCsv);',
      'bPrint.addEventListener("click",function(){buildPrintRecord();window.print();});',
      'function stopAll(){runId++;playing=false;if(typeof clipCancel==="function"){var fn=clipCancel;clipCancel=null;try{fn();}catch(_){}}if(timer){clearTimeout(timer);timer=null;}if(raf){cancelAnimationFrame(raf);raf=0;}if(curAudio){try{curAudio.onended=curAudio.onerror=curAudio.onloadedmetadata=null;curAudio.pause();curAudio.currentTime=0;}catch(_){}}barWrap.hidden=true;barFill.style.width="0%";bPlay.textContent="Play item";}',
      'function sync(){if(!DATA.items.length){itemTitle.textContent="No items in this worksheet.";return;}var it=DATA.items[idx]||DATA.items[0];var t=tagOf(it);var sc=scoredByIdx[idx]!==false;var rec=recOf(idx);var st=scoreStats();var ceil=ceilingStatus();badge.textContent=it.sectionLabel;counter.textContent="Item "+(idx+1)+" of "+DATA.items.length+" (Section "+t+")";itemTitle.textContent=it.sectionLabel+" \u2014 "+t;scriptLine.textContent=it.script;ansBox.textContent="Teacher key: "+it.answer;ansBox.hidden=!showAns;bPrev.disabled=idx<=0;bNext.disabled=idx>=DATA.items.length-1;bM1.hidden=!sc;bM0.hidden=!sc;bMRep.hidden=!sc;bMDone.hidden=sc;bM1.setAttribute("aria-pressed",rec.score===1?"true":"false");bM0.setAttribute("aria-pressed",rec.score===0?"true":"false");bMRep.textContent="+ Repeat ("+(rec.repeats||0)+")";bMDone.setAttribute("aria-pressed",rec.done?"true":"false");if(document.activeElement!==iNote)iNote.value=rec.note||"";sPill.textContent=st.scTot>0?(st.mk>0?("Scored: "+st.ok+" / "+st.mk+" ("+Math.round(st.ok/st.mk*100)+"%) \u00b7 "+st.mk+"/"+st.scTot+" done"):"No items scored yet ("+st.scTot+" items)"):"Practice / listening only";ceilingBanner.textContent=ceil.message;ceilingBanner.hidden=!ceil.triggered;rows.forEach(function(r,ri){if(!r)return;var rt=tagOf(DATA.items[ri]);var rr=scoreMap[String(ri)];r.li.classList.toggle("is-active",ri===idx);r.li.classList.toggle("is-played",!!played[ri]);r.num.textContent=played[ri]?"\u2713 "+rt:rt;r.ia.hidden=!showAns;var bits=[];if(rr){if(rr.score===1)bits.push("Score: 1");else if(rr.score===0)bits.push("Score: 0");else if(rr.done)bits.push("Done");if(rr.repeats>0)bits.push("Rep: "+rr.repeats);if(rr.note)bits.push(rr.note);}r.stg.textContent=bits.join(" \u00b7 ");r.stg.hidden=!bits.length;});buildPrintRecord();}',
      'bM1.addEventListener("click",function(){markStarted();var r=recOf(idx);r.score=r.score===1?null:1;sync();});',
      'bM0.addEventListener("click",function(){markStarted();var r=recOf(idx);r.score=r.score===0?null:0;sync();});',
      'bMRep.addEventListener("click",function(){markStarted();var r=recOf(idx);r.repeats=(r.repeats||0)+1;sync();});',
      'bMDone.addEventListener("click",function(){markStarted();var r=recOf(idx);r.done=!r.done;sync();});',
      'iNote.addEventListener("input",function(){markStarted();var r=recOf(idx);r.note=iNote.value;buildPrintRecord();var rw=rows[idx];if(rw){var bits=[];if(r.score===1)bits.push("Score: 1");else if(r.score===0)bits.push("Score: 0");else if(r.done)bits.push("Done");if(r.repeats>0)bits.push("Rep: "+r.repeats);if(r.note)bits.push(r.note);rw.stg.textContent=bits.join(" \u00b7 ");rw.stg.hidden=!bits.length;}});',
      'bClr.addEventListener("click",function(){scoreMap={};startedAtMs=null;iNote.value="";status.textContent="Cleared all item scores.";sync();});',
      'function playClip(cid,mine){return new Promise(function(res){var uri=DATA.audio[cid];if(!uri||mine!==runId){res();return;}if(!curAudio)curAudio=new Audio();var a=curAudio,settled=false,r=slow?0.75:1,wd=null;var clr=function(){if(wd!==null){try{clearTimeout(wd);}catch(_){}wd=null;}};var done=function(){if(settled)return;settled=true;clr();if(clipCancel===done)clipCancel=null;if(curAudio===a){a.onended=a.onerror=a.onloadedmetadata=null;}res();};var arm=function(){clr();var dur=(typeof a.duration==="number"&&isFinite(a.duration)&&a.duration>0)?a.duration:4;var ms=Math.max(4500,Math.min(20000,Math.ceil((dur/r)*1000)+1800));wd=setTimeout(function(){if(!settled){try{a.pause();}catch(_){}done();}},ms);};clipCancel=done;a.onended=done;a.onerror=done;a.onloadedmetadata=function(){if(!settled)arm();};try{a.src=uri;if("preservesPitch" in a)a.preservesPitch=true;else if("mozPreservesPitch" in a)a.mozPreservesPitch=true;else if("webkitPreservesPitch" in a)a.webkitPreservesPitch=true;a.defaultPlaybackRate=r;a.playbackRate=r;var p=a.play();if(p&&p.catch)p.catch(done);if(!settled)arm();}catch(_){done();}});}',
      'function waitMs(ms,mine,showBar){return new Promise(function(res){if(mine!==runId||ms<=0){res();return;}if(showBar){barWrap.hidden=false;var t0=Date.now();var stepBar=function(){if(mine!==runId){barWrap.hidden=true;return;}var f=Math.min(1,(Date.now()-t0)/ms);barFill.style.width=Math.round(f*100)+"%";if(f<1)raf=requestAnimationFrame(stepBar);};raf=requestAnimationFrame(stepBar);}timer=setTimeout(function(){timer=null;barWrap.hidden=true;res();},ms);});}',
      'function playCurrent(isReplay){stopAll();var it=DATA.items[idx];if(!it)return;markStarted();if(isReplay&&played[idx]&&scoredByIdx[idx]!==false){var rr=recOf(idx);rr.repeats=(rr.repeats||0)+1;sync();}var mine=++runId;playing=true;bPlay.textContent="Playing...";var seq=[];var useDir=DATA.hasDirections&&(dirMode==="every"||(dirMode==="section"&&it.numInSection===1));if(useDir)it.promptClips.forEach(function(c){seq.push({id:c,gap:320});});it.mainClips.forEach(function(c,ci){seq.push({id:c,gap:ci<it.mainClips.length-1?(it.segmented?gapMs:280):0});});if(it.choiceClips.length){if(seq.length)seq[seq.length-1].gap=420;it.choiceClips.forEach(function(c,ci){seq.push({id:c,gap:ci<it.choiceClips.length-1?420:0});});}if(!seq.length){status.textContent="Read aloud: "+it.script;played[idx]=true;playing=false;bPlay.textContent="Play item";sync();return;}status.textContent="Playing "+it.sectionLabel+" "+tagOf(it)+"...";var first=seq[0];var chain=playClip(first.id,mine).then(function(){return first.gap?waitMs(first.gap,mine,false):null;});seq.slice(1).forEach(function(step){chain=chain.then(function(){return playClip(step.id,mine);}).then(function(){return step.gap?waitMs(step.gap,mine,false):null;});});chain.then(function(){if(mine!==runId)return;played[idx]=true;sync();if(autoSec>0&&idx<DATA.items.length-1){status.textContent="Response window ("+autoSec+"s) before next item...";return waitMs(autoSec*1000,mine,true).then(function(){if(mine!==runId)return;idx++;sync();playCurrent(false);});}playing=false;bPlay.textContent="Play item";status.textContent="Finished "+it.sectionLabel+" "+tagOf(it)+".";});}',
      'bPlay.addEventListener("click",function(){if(playing)stopAll();else playCurrent(false);});',
      'bRep.addEventListener("click",function(){playCurrent(true);});',
      'bStop.addEventListener("click",function(){stopAll();status.textContent="Stopped.";});',
      'bPrev.addEventListener("click",function(){if(idx>0){stopAll();idx--;sync();}});',
      'bNext.addEventListener("click",function(){if(idx<DATA.items.length-1){stopAll();idx++;sync();}});',
      'document.addEventListener("keydown",function(e){if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.keyCode===229)return;var t=e.target;var tag=(t&&t.tagName)||"";if(tag==="SELECT"||tag==="INPUT"||tag==="TEXTAREA"||(t&&t.isContentEditable))return;var isInter=!!(t&&(/^(BUTTON|A|SUMMARY)$/.test(tag)||(t.getAttribute&&/^(button|link|checkbox|switch|tab|menuitem)$/i.test(String(t.getAttribute("role")||"")))));if(e.code==="Space"||e.key===" "){if(isInter)return;e.preventDefault();if(playing)stopAll();else playCurrent(false);}else if(e.key==="r"||e.key==="R"){e.preventDefault();playCurrent(true);}else if(e.key==="ArrowRight"){e.preventDefault();if(idx<DATA.items.length-1){stopAll();idx++;sync();}}else if(e.key==="ArrowLeft"){e.preventDefault();if(idx>0){stopAll();idx--;sync();}}else if(e.key==="s"||e.key==="S"||e.key==="l"||e.key==="L"){e.preventDefault();slow=!slow;iSlow.checked=slow;buildPrintRecord();status.textContent=slow?"Slow playback (0.75x) on.":"Standard playback (1.0x).";}else if(e.key==="a"||e.key==="A"){e.preventDefault();showAns=!showAns;iAns.checked=showAns;sync();status.textContent=showAns?"Teacher answers shown.":"Teacher answers hidden.";}else if(e.key==="1"){e.preventDefault();markStarted();var r1=recOf(idx);if(scoredByIdx[idx]!==false)r1.score=r1.score===1?null:1;else r1.done=!r1.done;sync();}else if(e.key==="0"&&scoredByIdx[idx]!==false){e.preventDefault();markStarted();var r0=recOf(idx);r0.score=r0.score===0?null:0;sync();}else if((e.key==="p"||e.key==="P")&&scoredByIdx[idx]!==false){e.preventDefault();markStarted();var rp=recOf(idx);rp.repeats=(rp.repeats||0)+1;sync();}});',
      'window.addEventListener("pagehide",stopAll);',
      'buildPrintRecord();sync();',
      '})();'
    ].join('\n');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; media-src data:; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(p.title) + ' \u2014 Worksheet Audio Player</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n<main id="app" data-font="' + wsEsc(acFontId) + '" data-page-size="' + wsEsc(acPageSize) + '" aria-label="Worksheet audio player"></main>\n<section id="print-record" class="print-record" aria-label="Printable teacher record and scoring sheet"></section>\n<script>\n' + script + '\n</script>\n</body>\n</html>\n';
  }
  function buildWordSoundsAudioCompanionHtml(lessonOrState, options) {
    return buildAudioCompanionHtmlFromPlan(buildWordSoundsAudioPlan(lessonOrState, options), options);
  }
  function buildVocabAudioCompanionHtml(rawState, options) {
    return buildAudioCompanionHtmlFromPlan(buildVocabAudioPlan(rawState, options), options);
  }
  function buildReadAlongAudioCompanionHtml(rawState, options) {
    return buildAudioCompanionHtmlFromPlan(buildReadAlongAudioPlan(rawState, options), options);
  }

  function normalizeVocabWorksheetModel(rawState, rawOptions) {
    var src = Array.isArray(rawState) ? { entries: rawState } : (rawState && typeof rawState === 'object' ? rawState : {});
    var opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
    var defaultTitle = String(src.title || 'Vocabulary Practice Worksheet').trim() || 'Vocabulary Practice Worksheet';
    var custom = wsExtractCustom(src, opts, defaultTitle);
    var title = custom.title;
    var preset = String(opts.preset || src.preset || '').trim().toLowerCase();
    var rawBank = opts.wordBank !== undefined ? opts.wordBank
      : (opts.showWordBank !== undefined ? opts.showWordBank
        : (opts.hints !== undefined ? opts.hints
          : (opts.showHints !== undefined ? opts.showHints
            : (preset === 'scaffolded' ? true
              : (preset === 'independent' ? false
                : (src.wordBank !== undefined ? src.wordBank : true))))));
    var rawPic = opts.pictures !== undefined ? opts.pictures
      : (opts.showPictures !== undefined ? opts.showPictures
        : (preset === 'scaffolded' ? true
          : (src.pictures !== undefined ? src.pictures : true)));
    var rawKey = opts.answerKey !== undefined ? opts.answerKey
      : (opts.includeAnswerKey !== undefined ? opts.includeAnswerKey : true);
    var rawSyl = opts.syllables !== undefined ? opts.syllables
      : (opts.showSyllables !== undefined ? opts.showSyllables
        : (preset === 'scaffolded' ? true
          : (preset === 'independent' ? false : !!src.syllables)));
    var rawModeVoc = String(opts.mode || src.mode || (src.lesson && src.lesson.mode) || '').trim().toLowerCase();
    var isVocCheck = rawModeVoc === 'probe' || rawModeVoc === 'check'
      || !!(opts.helpPlan && opts.helpPlan.mode === 'check')
      || !!(src.helpPlan && src.helpPlan.mode === 'check')
      || !!(src.lesson && src.lesson.helpPlan && src.lesson.helpPlan.mode === 'check');
    var wordBankOn = isVocCheck ? false : !!rawBank;
    var picturesOn = !!rawPic;
    var answerKeyOn = !!rawKey;
    var syllablesOn = isVocCheck ? false : !!rawSyl;

    var defaultMatcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher)) || null;
    var symbols = opts.symbols !== undefined ? opts.symbols : (src.symbols || (root && root.AlloModules && root.AlloModules.WordSoundsSymbols) || null);
    var matcher = opts.matcher !== undefined ? opts.matcher : (src.matcher !== undefined ? src.matcher : defaultMatcher);
    var ownMap = (opts.own && typeof opts.own === 'object' && typeof opts.own !== 'function') ? opts.own
      : (src.own && typeof src.own === 'object' && typeof src.own !== 'function' ? src.own : null);
    var creditLine = typeof opts.creditLine === 'function' ? opts.creditLine
      : (typeof src.creditLine === 'function' ? src.creditLine : (root && root.AlloPacketMyWords && root.AlloPacketMyWords.creditLine));
    var syllablesSrc = opts.syllablesTable || src.syllablesTable || src.syllables || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    if (typeof syllablesSrc === 'boolean') syllablesSrc = (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;

    var rawList = Array.isArray(src.entries) ? src.entries
      : (Array.isArray(src.items) ? src.items
        : (Array.isArray(src.rows) ? src.rows
          : (Array.isArray(src.words) ? src.words : [])));
    var seen = Object.create(null);
    var allEntries = [];
    rawList.forEach(function (raw) {
      var obj = typeof raw === 'string' ? { word: raw } : (raw && typeof raw === 'object' ? raw : null);
      if (!obj) return;
      var word = String(obj.word || obj.term || '').trim();
      var key = word.toLowerCase();
      if (!word || seen[key]) return;
      seen[key] = true;
      var meaning = String(obj.meaning || obj.definition || obj.def || '').trim();
      var example = String(obj.example || obj.sentence || '').trim();
      var blank = String(obj.blank || (obj.blankData && obj.blankData.ask) || '').trim();
      var blankAnswer = String(obj.blankAnswer || (obj.blankData && obj.blankData.answer) || word).trim();
      var noPicture = !!(obj.noPicture || obj.pictureOff);
      var picRaw = obj.picture || obj.pictureUri || obj.directUri || obj.image || obj.svg || '';
      var directUri = '';
      if (!noPicture && typeof picRaw === 'string') {
        var trimmed = picRaw.trim();
        if (isPicture(trimmed)) directUri = trimmed;
        else if (/^<svg[\s>]/i.test(trimmed)) directUri = svgUri(trimmed);
      } else if (!noPicture && picRaw && typeof picRaw === 'object' && !picRaw.none) {
        var cand = String(picRaw.dataUri || picRaw.uri || picRaw.src || '').trim();
        if (isPicture(cand)) directUri = cand;
        else if (typeof picRaw.svg === 'string' && /^<svg[\s>]/i.test(picRaw.svg.trim())) directUri = svgUri(picRaw.svg.trim());
      }
      var baseCloze = vocabClozeParts({ word: word, blank: blank, blankAnswer: blankAnswer, example: example });
      var defaultClozeText = baseCloze.hasCloze
        ? (baseCloze.before + '___' + baseCloze.after)
        : baseCloze.prompt;
      allEntries.push({
        origIndex: allEntries.length,
        itemKey: key,
        word: word,
        defaultMeaning: meaning,
        meaning: meaning,
        example: example,
        blank: blank,
        blankAnswer: blankAnswer,
        defaultClozeText: defaultClozeText,
        customCloze: '',
        noPicture: noPicture,
        directUri: directUri,
        pictureSet: String(obj.pictureSet || obj.pictureSource || '').trim(),
        pictureCredit: obj.pictureCredit || (picRaw && typeof picRaw === 'object' ? picRaw.credit : null) || null
      });
    });

    var orderedAllEntries = wsApplyItemOrder(allEntries, custom.itemOrder, 'words', 'entries').map(function (e) {
      var clone = Object.assign({}, e);
      var ovMeaning = wsItemTextOverride(custom.itemTextOverrides, 'meaning:' + clone.origIndex, 'meaning:' + clone.itemKey);
      if (ovMeaning) clone.meaning = ovMeaning;
      var ovCloze = wsItemTextOverride(custom.itemTextOverrides, 'cloze:' + clone.origIndex, 'cloze:' + clone.itemKey)
        || wsItemTextOverride(custom.itemTextOverrides, 'words:' + clone.origIndex, String(clone.origIndex));
      if (ovCloze) clone.customCloze = ovCloze;
      return clone;
    });

    var entries = orderedAllEntries.filter(function (e) {
      return !(custom.hiddenItems[e.itemKey] || custom.hiddenItems['word:' + e.itemKey] || custom.hiddenItems[String(e.origIndex)]);
    });

    var form = custom.form;
    var formSeed = custom.formSeed || title;
    var easier = isVocCheck ? false : !!custom.easier;
    var fontFamily = custom.fontFamily;
    var pageSize = custom.pageSize;
    var bilingualLang = custom.bilingualLang;
    var bilingual = wsBilingualPack(bilingualLang, isVocCheck);
    var activeSeed = wsFormSeed(form, formSeed, title);
    if (form !== 'A' && entries.length > 1) {
      entries = wsShuffle(entries, 'vform:' + activeSeed + '|' + title);
    }

    var words = entries.map(function (e) { return e.word; });
    var seedBase = title + '|' + words.join(',') + (form !== 'A' ? ('|form:' + activeSeed) : '');

    // Resolve pictures for Part 3 — Name the Picture
    var usedPicWords = [];
    var usedPicByWord = Object.create(null);
    var resolvedFromIndex = picturesOn && words.length ? picturesOf(words, ownMap, symbols, matcher, undefined, undefined, { preferDiagrams: true }) : Object.create(null);
    var picEntries = [];
    var missingPicWords = [];
    var suppressedPicWords = [];
    if (picturesOn) {
      entries.forEach(function (ent) {
        var ownE = ownEntryFor(ownMap, ent.word);
        var ownSuppressed = !!(ownE && ownE.picture && ownE.picture.none);
        var ownRestored = !!(ownE && Object.prototype.hasOwnProperty.call(ownE, 'picture') && ownE.picture === null);
        var ownPic = (ownE && ownE.picture && !ownE.picture.none && isPicture(ownE.picture.dataUri)) ? ownE.picture : null;
        if (ownSuppressed || (ent.noPicture && !ownPic && !ownRestored)) {
          suppressedPicWords.push(ent.word);
          return;
        }
        var resolved = null;
        if (ownPic) {
          resolved = { uri: ownPic.dataUri, set: 'own', credit: ownPic.credit || { own: true } };
        } else if (ent.directUri) {
          var setName = ent.pictureSet || (ent.pictureCredit ? 'own' : 'own');
          if (setName === 'symbol') setName = 'mulberry';
          resolved = { uri: ent.directUri, set: setName, credit: ent.pictureCredit || null };
        } else if (resolvedFromIndex[ent.word] && resolvedFromIndex[ent.word].uri) {
          resolved = resolvedFromIndex[ent.word];
        }
        if (resolved && resolved.uri) {
          picEntries.push({ word: ent.word, uri: resolved.uri, picture: resolved });
          var k = ent.word.toLowerCase();
          if (!usedPicByWord[k]) { usedPicByWord[k] = resolved; usedPicWords.push(k); }
        } else {
          missingPicWords.push(ent.word);
        }
      });
    }
    var pictureItems = wsShuffle(picEntries, 'vpic|' + seedBase);

    // Part 1 — Match the Word to Its Meaning
    var matchEntries = entries.filter(function (e) { return !!e.meaning; });
    var matchDefs = wsShuffle(matchEntries.map(function (e, idx) {
      return { wordIdx: idx, word: e.word, meaning: e.meaning };
    }), 'vmatch|' + seedBase);
    if (matchDefs.length >= 2 && matchDefs.every(function (d, i) { return d.wordIdx === i; })) {
      matchDefs.push(matchDefs.shift());
    }
    var letterByWordIdx = Object.create(null);
    var numberedDefs = matchDefs.map(function (d, i) {
      var letter = vocabLetterLabel(i);
      letterByWordIdx[d.wordIdx] = letter;
      return { letter: letter, wordIdx: d.wordIdx, word: d.word, meaning: d.meaning };
    });
    var matchWords = matchEntries.map(function (e, idx) {
      return { num: idx + 1, word: e.word, meaning: e.meaning, answerLetter: letterByWordIdx[idx] || '' };
    });

    // Part 2 — Fill in the Blank
    var clozeItems = entries.map(function (e, idx) {
      var itemObj;
      if (e.customCloze) {
        var bm = /_{3,}/.exec(e.customCloze);
        if (bm) {
          var b0 = e.customCloze.slice(0, bm.index);
          var a0 = e.customCloze.slice(bm.index + bm[0].length);
          var ans0 = String(e.blankAnswer || e.word).trim() || e.word;
          itemObj = { num: idx + 1, word: e.word, hasCloze: true, before: b0, after: a0, answer: ans0, completed: b0 + ans0 + a0 };
        } else {
          itemObj = { num: idx + 1, word: e.word, hasCloze: false, prompt: e.customCloze, answer: e.word };
        }
      } else {
        itemObj = Object.assign({ num: idx + 1, word: e.word }, vocabClozeParts(e));
      }
      if (easier && itemObj.hasCloze && words.length >= 2) {
        var ansLow = String(itemObj.answer || e.word).toLowerCase();
        var distractorPool = words.filter(function (w) { return w.toLowerCase() !== ansLow && w.toLowerCase() !== e.word.toLowerCase(); });
        var pickedDis = distractorPool.length ? wsShuffle(distractorPool, 'veasy|' + seedBase + '|' + e.word)[0] : '';
        if (pickedDis) {
          itemObj.choices = wsShuffle([itemObj.answer || e.word, pickedDis], 'veasyo|' + seedBase + '|' + e.word);
        }
      }
      return itemObj;
    });

    // Shuffled Word Bank
    var wordBank = wsShuffle(words, 'vbank|' + seedBase);

    var computeCredits = function () {
      return creditsFor(usedPicWords, usedPicByWord, symbols, creditLine);
    };

    var vocIsCheck = isVocCheck;

    return {
      title: title,
      subtitle: custom.subtitle,
      mode: vocIsCheck ? 'probe' : 'practice',
      headerFields: custom.headerFields,
      density: custom.density,
      form: form,
      formSeed: formSeed,
      easier: easier,
      fontFamily: fontFamily,
      pageSize: pageSize,
      bilingualLang: bilingualLang,
      bilingual: bilingual,
      homeLanguages: Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : (Array.isArray(src.homeLanguages) ? src.homeLanguages.slice() : []),
      bilingualGlossary: vocIsCheck ? null : wsCleanGlossary(opts.bilingualGlossary || src.bilingualGlossary),
      workedExamples: (opts.workedExamples === false || vocIsCheck)
        ? []
        : (Array.isArray(opts.workedExamples) ? opts.workedExamples : [
            { label: 'Match Word to Meaning', text: 'Parallel example: Look for key clue words in the definition ("a huge area of salt water" -> "ocean") and check the part of speech.' },
            { label: 'Context Clues (Fill in the Blank)', text: 'Parallel example: "The desert is very ____ because rain rarely falls." Clue: "rain rarely falls" -> "arid" fits best.' },
            { label: 'Word Parts', text: 'Parallel example: Break longer words into prefix + root + suffix ("re-build" = build again; "care-ful" = full of care).' }
          ]),
      selfReflection: vocIsCheck ? false : !!custom.selfReflection,
      entries: entries,
      allEntries: orderedAllEntries,
      words: words,
      wordBank: wordBank,
      wordBankOn: wordBankOn,
      picturesOn: picturesOn,
      answerKeyOn: answerKeyOn,
      syllablesOn: syllablesOn,
      syllablesSrc: syllablesSrc,
      matchWords: matchWords,
      matchDefs: numberedDefs,
      clozeItems: clozeItems,
      pictureItems: pictureItems,
      missingPicWords: missingPicWords,
      suppressedPicWords: suppressedPicWords,
      hiddenSections: custom.hiddenSections,
      hiddenParts: custom.hiddenParts,
      hiddenItems: custom.hiddenItems,
      sectionOverrides: custom.sectionOverrides,
      itemOrder: custom.itemOrder,
      itemTextOverrides: custom.itemTextOverrides,
      computeCredits: computeCredits
    };
  }

  function buildVocabWorksheetHtml(rawState, options) {
    var model = normalizeVocabWorksheetModel(rawState, options);
    var fmt = function (text) {
      return wsFormatSyllableText(text, model.syllablesOn, model.syllablesSrc);
    };
    var hp = model.hiddenParts || Object.create(null);
    var ov = model.sectionOverrides || Object.create(null);

    var bankHtml = model.wordBankOn && model.wordBank.length
      ? '<div class="vocab-bank" data-vocab-word-bank="true"><span class="ws-bank-label">Word Bank:</span>'
        + model.wordBank.map(function (w) { return '<span class="ws-chip">' + fmt(w) + '</span>'; }).join('')
        + '</div>'
      : '';

    var partsHtml = [];
    var keySections = [];

    // Part 1 — Match the Word to Its Meaning
    var vocMatchGloss = wsMatchTermLookup(model);
    if (!hp.matching && model.matchWords.length) {
      var p1Copy = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Match the Word to Its Meaning', 'Write the letter of the matching meaning on the line next to each word.');
      var wordsCol = '<ol class="vocab-match-words">' + model.matchWords.map(function (item) {
        var biHtml = wsMatchBiHtml(vocMatchGloss, item.word);
        var wordInner = biHtml
          ? '<span class="vocab-match-word-col"><span class="ws-word">' + fmt(item.word) + '</span>' + biHtml + '</span>'
          : '<span class="ws-word">' + fmt(item.word) + '</span>';
        return '<li class="vocab-match-word"><span class="ws-num">' + item.num + '.</span><span class="vocab-match-blank" aria-label="letter blank"></span>' + wordInner + '</li>';
      }).join('') + '</ol>';
      var defsCol = '<ol class="vocab-match-defs">' + model.matchDefs.map(function (def) {
        return '<li class="vocab-match-def"><span class="vocab-match-letter">' + wsEsc(def.letter) + '.</span><span>' + wsEsc(def.meaning) + '</span></li>';
      }).join('') + '</ol>';
      partsHtml.push(
        '<section class="ws-section" data-vocab-part="matching">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p1Copy.heading) + '</h2>'
        + '<p class="ws-directions">' + wsEsc(p1Copy.directions) + '</p></div>'
        + '<div class="vocab-match-grid">' + wordsCol + defsCol + '</div></section>'
      );
      keySections.push({
        heading: p1Copy.heading,
        lines: model.matchWords.map(function (item) {
          return item.word + ' \u2014 ' + item.answerLetter + ' (' + item.meaning + ')';
        })
      });
    } else if (!hp.matching && model.entries.length) {
      var p1CopyW = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Write Each Meaning', 'Write what each vocabulary word means on the line.');
      partsHtml.push(
        '<section class="ws-section" data-vocab-part="matching">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p1CopyW.heading) + '</h2>'
        + '<p class="ws-directions">' + wsEsc(p1CopyW.directions) + '</p></div>'
        + '<ol class="ws-list">' + model.entries.map(function (e, i) {
          return '<li class="ws-item"><span class="ws-num">' + (i + 1) + '.</span><div class="ws-body"><span class="ws-word">' + fmt(e.word) + '</span><div class="ws-line"></div></div></li>';
        }).join('') + '</ol></section>'
      );
      keySections.push({
        heading: p1CopyW.heading,
        lines: model.entries.map(function (e) { return e.word + ' \u2014 Teacher-checked student meaning.'; })
      });
    }

    // Part 2 — Fill in the Blank
    if (!hp.cloze && model.clozeItems.length) {
      var defaultClozeDir = model.wordBankOn
        ? 'Choose a word from the Word Bank to complete each sentence. Write the word on the line.'
        : 'Write the vocabulary word that best completes each sentence.';
      var p2Copy = wsApplySectionCopy(ov, 'cloze', null, 'Part 2 \u2014 Fill in the Blank', defaultClozeDir);
      var clozeListHtml = '<ol class="ws-list">' + model.clozeItems.map(function (item) {
        var choiceHtml = item.choices && item.choices.length
          ? '<ul class="ws-choices">' + item.choices.map(function (c) { return '<li class="ws-choice">' + fmt(c) + '</li>'; }).join('') + '</ul>'
          : '';
        var inner = item.hasCloze
          ? '<p class="vocab-cloze-text">' + wsEsc(item.before) + '<span class="vocab-cloze-blank" aria-label="blank"></span>' + wsEsc(item.after) + '</p>' + choiceHtml
          : '<p class="vocab-cloze-text">' + wsEsc(item.prompt) + '</p><div class="ws-line"></div>';
        return '<li class="ws-item"><span class="ws-num">' + item.num + '.</span><div class="ws-body">' + inner + '</div></li>';
      }).join('') + '</ol>';
      partsHtml.push(
        '<section class="ws-section" data-vocab-part="cloze">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p2Copy.heading) + '</h2>'
        + '<p class="ws-directions">' + wsEsc(p2Copy.directions) + '</p></div>'
        + clozeListHtml + '</section>'
      );
      keySections.push({
        heading: p2Copy.heading,
        lines: model.clozeItems.map(function (item) {
          return item.hasCloze
            ? item.answer + ' \u2014 "' + item.completed + '"'
            : item.word + ' \u2014 Answers will vary (sentence using "' + item.word + '").';
        })
      });
    }

    // Part 3 — Name the Picture
    if (!hp.pictures && model.pictureItems.length) {
      var p3Copy = wsApplySectionCopy(ov, 'pictures', null, 'Part 3 \u2014 Name the Picture', 'Look at each picture. Write the matching vocabulary word on the line underneath.');
      var tilesHtml = '<ol class="vocab-pic-grid">' + model.pictureItems.map(function (item, idx) {
        var n = idx + 1;
        return '<li class="vocab-pic-tile">'
          + '<span class="vocab-pic-num">' + n + '.</span>'
          + '<img class="vocab-pic-img" src="' + wsEsc(item.uri) + '" alt="Picture ' + n + '">'
          + '<div class="vocab-pic-line" aria-label="writing line"></div>'
          + '</li>';
      }).join('') + '</ol>';
      partsHtml.push(
        '<section class="ws-section" data-vocab-part="pictures">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p3Copy.heading) + '</h2>'
        + '<p class="ws-directions">' + wsEsc(p3Copy.directions) + '</p></div>'
        + tilesHtml + '</section>'
      );
      keySections.push({
        heading: p3Copy.heading,
        lines: model.pictureItems.map(function (item) { return item.word; })
      });
    }

    var creditLines = model.computeCredits();
    var creditsHtml = creditLines.length
      ? '<footer class="ws-credits">' + creditLines.map(function (line) {
          return '<p>' + wsEsc(String(line).replace(/\b[a-z][a-z0-9+.-]{1,12}:\/\/+/gi, '')) + '</p>';
        }).join('') + '</footer>'
      : '';

    var formBadge = wsFormBadgeLabel(model.form);
    var formSuffix = formBadge ? (' \u00b7 ' + formBadge) : '';
    var keyHtml = '';
    if (model.answerKeyOn && keySections.length) {
      keyHtml = '<section class="ws-key" aria-label="Teacher answer key">'
        + '<p class="ws-key-banner">' + wsEsc(WS_KEY_NOTICE) + '</p>'
        + '<h2>Teacher Answer Key' + wsEsc(formSuffix) + '</h2>'
        + keySections.map(function (sec) {
            return '<h3>' + wsEsc(sec.heading) + '</h3><ol class="ws-key-list">' + sec.lines.map(function (line) {
              return '<li>' + wsEsc(line) + '</li>';
            }).join('') + '</ol>';
          }).join('')
        + '</section>';
    }

    var vocabTplHiddenItems = {};
    var vocabTplItemTextOverrides = {};
    (model.allEntries || []).forEach(function (e) {
      var idxStr = String(e.origIndex);
      var isHidden = !!(model.hiddenItems && (model.hiddenItems[e.itemKey] || model.hiddenItems['word:' + e.itemKey] || model.hiddenItems[idxStr]));
      if (isHidden) {
        vocabTplHiddenItems[idxStr] = true;
        return;
      }
      var ovM = wsItemTextOverride(model.itemTextOverrides, 'meaning:' + idxStr, 'meaning:' + e.itemKey);
      if (ovM) vocabTplItemTextOverrides['meaning:' + idxStr] = ovM;
      var ovC = wsItemTextOverride(model.itemTextOverrides, 'cloze:' + idxStr, 'cloze:' + e.itemKey)
        || wsItemTextOverride(model.itemTextOverrides, 'words:' + idxStr, idxStr);
      if (ovC) vocabTplItemTextOverrides['cloze:' + idxStr] = ovC;
    });

    var vTitleHtml = formBadge
      ? '<div class="ws-title-row"><h1 class="ws-title">' + wsEsc(model.title) + '</h1><span class="ws-form-badge" data-ws-form="' + wsEsc(model.form) + '">' + wsEsc(formBadge) + '</span></div>'
      : '<h1 class="ws-title">' + wsEsc(model.title) + '</h1>';

    return [
      '<!doctype html>',
      '<html lang="en"' + wsCvdAttr(options) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 Vocabulary Practice Worksheet</title>',
      '<style>' + VOCAB_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(options) + '</style>',
      '</head>',
      '<body class="ws-density-' + wsEsc(model.density || 'standard') + '" data-font-family="' + wsEsc(model.fontFamily) + '" data-page-size="' + wsEsc(model.pageSize) + '" data-form="' + wsEsc(model.form) + '"' + (model.easier ? ' data-easier="true"' : '') + '>',
      '<p class="ws-noprint">Print from your browser menu (Ctrl+P or Cmd+P). Keep the scale at 100%.</p>',
      '<header class="ws-header">',
      vTitleHtml,
      wsSubtitleHtml(model.subtitle),
      wsHeaderMetaHtml(model.headerFields),
      '</header>',
      '<main>',
      wsBilingualHeaderHtml(model.bilingual),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsBilingualGlossaryHtml(model.bilingualGlossary, model.bilingualLang, model.homeLanguages),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsWorkedExamplesHtml(model.workedExamples),
      bankHtml,
      partsHtml.length ? partsHtml.join('\n') : '<p>No vocabulary words are available yet.</p>',
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsSelfReflectionHtml(model.selfReflection),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsBilingualFamilyHtml(model.bilingual),
      creditsHtml,
      keyHtml,
      '</main>',
      wsTemplateScriptTag('vocab', Object.assign({}, model, {
        hiddenItems: vocabTplHiddenItems,
        itemTextOverrides: vocabTplItemTextOverrides
      }), {
        wordBank: model.wordBankOn,
        pictures: model.picturesOn,
        answerKey: model.answerKeyOn,
        syllables: model.syllablesOn,
        form: model.form,
        easier: model.easier,
        fontFamily: model.fontFamily,
        pageSize: model.pageSize,
        bilingualLang: model.bilingualLang,
        selfReflection: !!model.selfReflection
      }),
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildVocabTeacherKeyHtml(rawState, options) {
    var model = normalizeVocabWorksheetModel(rawState, Object.assign({}, options || {}, { answerKey: true }));
    var hp = model.hiddenParts || Object.create(null);
    var ov = model.sectionOverrides || Object.create(null);
    var formBadge = wsFormBadgeLabel(model.form);
    var formSuffix = formBadge ? (' \u00b7 ' + formBadge) : '';
    var keySections = [];
    if (!hp.matching && model.matchWords.length) {
      var p1Copy = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Match the Word to Its Meaning', '');
      keySections.push({
        heading: p1Copy.heading,
        lines: model.matchWords.map(function (item) { return item.word + ' \u2014 ' + item.answerLetter + ' (' + item.meaning + ')'; })
      });
    } else if (!hp.matching && model.entries.length) {
      var p1CopyW = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Write Each Meaning', '');
      keySections.push({
        heading: p1CopyW.heading,
        lines: model.entries.map(function (e) { return e.word + ' \u2014 Teacher-checked student meaning.'; })
      });
    }
    if (!hp.cloze && model.clozeItems.length) {
      var p2Copy = wsApplySectionCopy(ov, 'cloze', null, 'Part 2 \u2014 Fill in the Blank', '');
      keySections.push({
        heading: p2Copy.heading,
        lines: model.clozeItems.map(function (item) {
          return item.hasCloze ? (item.answer + ' \u2014 "' + item.completed + '"') : (item.word + ' \u2014 Answers will vary.');
        })
      });
    }
    if (!hp.pictures && model.pictureItems.length) {
      var p3Copy = wsApplySectionCopy(ov, 'pictures', null, 'Part 3 \u2014 Name the Picture', '');
      keySections.push({
        heading: p3Copy.heading,
        lines: model.pictureItems.map(function (item) { return item.word; })
      });
    }
    return [
      '<!doctype html>',
      '<html lang="en"' + wsCvdAttr(options) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 Teacher Answer Key</title>',
      '<style>' + VOCAB_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(options) + '.ws-key-standalone{margin-top:0;padding-top:0;border-top:none;break-before:auto;page-break-before:auto}</style>',
      '</head>',
      '<body class="ws-density-' + wsEsc(model.density || 'standard') + '" data-font-family="' + wsEsc(model.fontFamily) + '" data-page-size="' + wsEsc(model.pageSize) + '" data-form="' + wsEsc(model.form) + '">',
      '<p class="ws-noprint">Teacher copy only. Print from your browser menu (Ctrl+P or Cmd+P).</p>',
      '<header class="ws-header">',
      '<h1 class="ws-title">' + wsEsc(model.title) + wsEsc(formSuffix) + '</h1>',
      '<p class="ws-key-banner">' + wsEsc(WS_KEY_NOTICE) + '</p>',
      '</header>',
      '<main>',
      '<section class="ws-key ws-key-standalone" aria-label="Teacher answer key">',
      '<h2>Teacher Answer Key</h2>',
      keySections.map(function (sec) {
        return '<h3>' + wsEsc(sec.heading) + '</h3><ol class="ws-key-list">' + sec.lines.map(function (line) {
          return '<li>' + wsEsc(line) + '</li>';
        }).join('') + '</ol>';
      }).join('') || '<p>No answer key items available.</p>',
      '</section>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  var FRAYER_STANDALONE_CSS = [
    '@page{margin:12mm}',
    '*{box-sizing:border-box}',
    'body{font-family:Arial,Helvetica,sans-serif;background:#ffffff;color:#000000;margin:14px auto;max-width:190mm;padding:0 10px;line-height:1.35}',
    '.ws-noprint{margin:0 0 12px;padding:8px 12px;border:1px solid #000000;font-size:13px;background:#ffffff;color:#000000}',
    '.ws-header{border-bottom:2px solid #000000;padding-bottom:8px;margin-bottom:10px}',
    '.ws-title{margin:0 0 8px;font-size:20px;font-weight:700;color:#000000}',
    '.ws-subtitle{margin:-4px 0 8px;font-size:13px;font-style:italic;color:#000000}',
    '.ws-meta{display:flex;flex-wrap:wrap;gap:8px 24px;font-size:13px;font-weight:700;color:#000000}',
    '.ws-meta-field{display:inline-flex;align-items:baseline;gap:6px;flex:1 1 180px}',
    '.ws-meta-line{flex:1 1 auto;border-bottom:1.5px solid #000000;min-width:90px;height:15px}',
    '.ws-score-line{display:inline-flex;align-items:baseline;gap:5px}',
    '.ws-score-blank{display:inline-block;width:40px;border-bottom:1.5px solid #000000;height:15px}',
    '.ws-bilingual-box,.ws-family-note{margin:8px 0 10px;padding:8px 10px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.ws-bilingual-box[dir="rtl"],.ws-family-note[dir="rtl"]{text-align:right}',
    '.ws-glossary{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;background:#ffffff;color:#000000;break-inside:avoid}',
    '.ws-gloss-grid{list-style:none;margin:4px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:.92em}',
    '.ws-gloss-item{margin:0;break-inside:avoid}',
    '.ws-examples{margin:8px 0 10px;padding:7px 10px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.ws-examples-head{margin:0 0 3px;font-weight:700;font-size:12px;color:#000000}',
    '.ws-examples-list{margin:0;padding-left:18px;font-size:12px;line-height:1.35}',
    '.ws-examples-item{margin:2px 0;break-inside:avoid}',
    '.ws-bilingual-head{margin:0 0 3px;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;font-weight:700;color:#000000}',
    '.ws-bilingual-text{margin:0;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}',
    '.ws-family-note{margin-top:12px;border-style:dashed}',
    '.ws-check-item{display:inline-flex;align-items:center;gap:6px}',
    '.ws-checkbox{display:inline-block;width:15px;height:15px;border:1.5px solid #000000;background:#ffffff}',
    '.ws-self-reflect{margin:12px 0 8px;padding:9px 11px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
    '.ws-self-reflect-head{margin:0 0 5px;font-size:13px;font-weight:700;color:#000000}',
    '.ws-self-reflect-checks{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12.5px;color:#000000;margin-bottom:7px}',
    '.ws-self-reflect-prompt{margin:0 0 4px;font-size:12px;font-weight:700;color:#000000}',
    '.ws-self-reflect-line{height:22px;border-bottom:1.5px solid #000000}',
    '.ws-credits{margin-top:10px;padding-top:6px;border-top:1px solid #808080;font-size:10.5px;line-height:1.35;color:#000000}',
    '.ws-credits p{margin:2px 0;overflow-wrap:anywhere}',
    '.pc-dot{font-weight:400;color:#000000;margin:0 -0.02em}',
    '.frayer-page{break-after:page;page-break-after:always;padding-top:2px}',
    '.frayer-page:last-of-type{break-after:auto;page-break-after:auto}',
    '.frayer-page-runhead{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid #808080;padding-bottom:4px;margin-bottom:10px;font-size:11.5px;font-weight:700;color:#000000}',
    '.frayer-card{position:relative;margin:0 0 14px;border:2px solid #000000;background:#ffffff;break-inside:avoid;page-break-inside:avoid}',
    '.frayer-grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;min-height:102mm}',
    '.frayer-quad{padding:9px 11px;display:flex;flex-direction:column;gap:5px;min-width:0;border:0.5px solid #000000;background:#ffffff}',
    '.frayer-quad-tl{padding-bottom:26px;padding-right:18px}',
    '.frayer-quad-tr{padding-bottom:26px;padding-left:18px}',
    '.frayer-quad-bl{padding-top:26px;padding-right:18px}',
    '.frayer-quad-br{padding-top:26px;padding-left:18px}',
    '.frayer-q-title{margin:0 0 2px;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#000000}',
    '.frayer-prefill{margin:0 0 4px;font-size:12.5px;line-height:1.4;color:#000000}',
    '.frayer-pic-wrap{display:flex;justify-content:center;align-items:center;margin:2px 0 4px}',
    '.frayer-pic{display:block;width:54px;height:54px;object-fit:contain;border:1px solid #808080;padding:2px;background:#ffffff}',
    '.frayer-lines{display:flex;flex-direction:column;gap:7px;flex:1 1 auto;justify-content:flex-end}',
    '.frayer-line{height:18px;border-bottom:1px solid #808080}',
    '.frayer-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);min-width:130px;max-width:46%;padding:7px 14px;border:2px solid #000000;border-radius:999px;background:#ffffff;color:#000000;text-align:center;z-index:2}',
    '.frayer-center-label{display:block;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#000000;margin-bottom:2px}',
    '.frayer-target-word{display:block;font-size:17px;font-weight:700;color:#000000;overflow-wrap:anywhere;line-height:1.15}',
    '.frayer-target-bi{display:block;margin-top:2px;font-size:11.5px;font-weight:400;line-height:1.25;color:#000000}',
    '.frayer-target-bi [dir="rtl"]{direction:rtl;unicode-bidi:isolate}',
    ':focus-visible{outline:3px solid #000000;outline-offset:2px}',
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}',
    '@media (forced-colors:active){body,.frayer-card,.frayer-quad,.frayer-center,.ws-header{background:Canvas;color:CanvasText;border-color:CanvasText}}',
    '@media print{body{margin:0;max-width:none;padding:0}.ws-noprint{display:none}}'
  ].join('');

  function buildVocabFrayerHtml(rawState, rawOptions) {
    var opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
    var model = normalizeVocabWorksheetModel(rawState, Object.assign({
      pictures: opts.pictures !== false,
      answerKey: false
    }, opts));
    var isFrayerCheck = opts.workedExamples === false || model.mode === 'probe' || model.mode === 'check' || opts.mode === 'probe' || opts.mode === 'check' || (rawState && (rawState.mode === 'probe' || rawState.mode === 'check' || rawState.helpMode === 'check' || (rawState.helpPlan && rawState.helpPlan.mode === 'check')));
    var prefill = !isFrayerCheck && !!opts.prefill;
    var fmt = function (text) {
      return wsFormatSyllableText(text, model.syllablesOn, model.syllablesSrc);
    };
    var picByWord = Object.create(null);
    (model.pictureItems || []).forEach(function (it) {
      if (it && it.word && it.uri) picByWord[String(it.word).toLowerCase()] = it.uri;
    });

    var entries = Array.isArray(model.entries) ? model.entries : [];
    var pages = [];
    for (var i = 0; i < entries.length; i += 2) {
      pages.push(entries.slice(i, i + 2));
    }
    var makeLines = function (n) {
      var out = '<div class="frayer-lines">';
      for (var k = 0; k < n; k++) out += '<div class="frayer-line"></div>';
      return out + '</div>';
    };
    var frayerGloss = isFrayerCheck ? null : wsMatchTermLookup(model);
    var renderCard = function (entry) {
      var wordKey = String(entry.word || '').toLowerCase();
      var picUri = model.picturesOn ? (picByWord[wordKey] || entry.directUri || '') : '';
      var defBody = (prefill && entry.meaning)
        ? ('<p class="frayer-prefill">' + wsEsc(entry.meaning) + '</p>' + makeLines(1))
        : makeLines(3);
      var charBody = picUri
        ? ('<div class="frayer-pic-wrap"><img class="frayer-pic" src="' + wsEsc(picUri) + '" alt="' + wsEsc(entry.word) + '"></div>' + makeLines(2))
        : makeLines(3);
      var exBody = (prefill && entry.example)
        ? ('<p class="frayer-prefill">' + wsEsc(entry.example) + '</p>' + makeLines(1))
        : makeLines(3);
      var nonExBody = makeLines(3);
      var targetPairs = wsMatchBiPairs(frayerGloss, entry.word);
      var targetBiHtml = targetPairs
        ? ('<span class="frayer-target-bi" data-frayer-bi="1">' + targetPairs.map(function (p) {
            return '<span lang="' + wsEsc(p.code) + '" dir="' + p.dir + '">' + wsEsc(p.val) + '</span>';
          }).join(' <span aria-hidden="true">\u00b7</span> ') + '</span>')
        : '';
      return '<article class="frayer-card" data-frayer-word="' + wsEsc(entry.word) + '">'
        + '<div class="frayer-grid">'
        + '<div class="frayer-quad frayer-quad-tl" data-quadrant="definition"><h3 class="frayer-q-title">Definition</h3>' + defBody + '</div>'
        + '<div class="frayer-quad frayer-quad-tr" data-quadrant="characteristics"><h3 class="frayer-q-title">Characteristics / Picture</h3>' + charBody + '</div>'
        + '<div class="frayer-quad frayer-quad-bl" data-quadrant="examples"><h3 class="frayer-q-title">Examples</h3>' + exBody + '</div>'
        + '<div class="frayer-quad frayer-quad-br" data-quadrant="non-examples"><h3 class="frayer-q-title">Non-Examples</h3>' + nonExBody + '</div>'
        + '</div>'
        + '<div class="frayer-center"><span class="frayer-center-label">Target Word</span><span class="frayer-target-word">' + fmt(entry.word) + '</span>' + targetBiHtml + '</div>'
        + '</article>';
    };

    var creditLines = model.computeCredits();
    var creditsHtml = creditLines.length
      ? '<footer class="ws-credits">' + creditLines.map(function (line) {
          return '<p>' + wsEsc(String(line).replace(/\b[a-z][a-z0-9+.-]{1,12}:\/\/+/gi, '')) + '</p>';
        }).join('') + '</footer>'
      : '';

    var frayerExamples = isFrayerCheck ? [] : (Array.isArray(opts.workedExamples) ? opts.workedExamples : [
      { label: 'Frayer Model Example ("Mammal")', text: 'Definition: Warm-blooded animal with hair or fur. Characteristics: Feeds milk to its young. Examples: Dog, whale, bat. Non-Examples: Frog, snake, robin.' }
    ]);
    var pagesHtml = pages.length ? pages.map(function (pair, pIdx) {
      var isFirst = pIdx === 0;
      var isLast = pIdx === pages.length - 1;
      var top = isFirst
        ? ('<header class="ws-header"><h1 class="ws-title">' + wsEsc(model.title) + ' \u2014 Frayer Models</h1>'
          + wsSubtitleHtml(model.subtitle)
          + wsHeaderMetaHtml(model.headerFields)
          + '</header>'
          + wsBilingualHeaderHtml(model.bilingual)
          + (isFrayerCheck ? '' : wsBilingualGlossaryHtml(model.bilingualGlossary, model.bilingualLang, model.homeLanguages))
          + wsWorkedExamplesHtml(frayerExamples))
        : ('<div class="frayer-page-runhead"><span>' + wsEsc(model.title) + ' \u2014 Frayer Models</span><span>Page ' + (pIdx + 1) + ' of ' + pages.length + '</span></div>');
      var bottom = isLast
        ? ((isFrayerCheck ? '' : wsSelfReflectionHtml(model.selfReflection) + wsBilingualFamilyHtml(model.bilingual)) + creditsHtml)
        : '';
      return '<section class="frayer-page" data-frayer-page="' + (pIdx + 1) + '">'
        + top
        + pair.map(renderCard).join('\n')
        + bottom
        + '</section>';
    }).join('\n') : '<p>No vocabulary words are available yet.</p>';

    return [
      '<!doctype html>',
      '<html lang="en"' + wsCvdAttr(rawOptions) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 Frayer Models</title>',
      '<style>' + FRAYER_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(rawOptions) + '</style>',
      '</head>',
      '<body data-frayer="true" data-font-family="' + wsEsc(model.fontFamily) + '" data-page-size="' + wsEsc(model.pageSize) + '">',
      '<p class="ws-noprint">Print from your browser menu (Ctrl+P or Cmd+P). Keep the scale at 100%.</p>',
      '<main>',
      pagesHtml,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  var DUPLEX_FLASHCARD_STANDALONE_CSS = [
    '@page{margin:12mm}',
    '*{box-sizing:border-box}',
    'body{font-family:Arial,Helvetica,sans-serif;background:#ffffff;color:#000000;margin:14px auto;max-width:190mm;padding:0 10px;line-height:1.3}',
    '.ws-noprint{margin:0 0 12px;padding:8px 12px;border:1px solid #000000;font-size:13px;background:#ffffff;color:#000000}',
    '.pc-dot{font-weight:400;color:#000000;margin:0 -0.02em}',
    '.fc-page{width:100%;height:248mm;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));padding:0 0.5mm 0.5mm 0;break-after:page;page-break-after:always;background:#ffffff}',
    '.fc-page.fc-back{break-before:page;page-break-before:always}',
    '.fc-page:last-of-type{break-after:auto;page-break-after:auto}',
    '.fc-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4mm;min-width:0;min-height:0;padding:7mm 6mm;margin:0 -0.5mm -0.5mm 0;border:0.5mm dashed #000000;background:#ffffff;color:#000000;text-align:center;overflow:hidden;break-inside:avoid;page-break-inside:avoid}',
    '.fc-card-back{align-items:flex-start;justify-content:center;text-align:left;padding:8mm 7mm 6mm}',
    '.fc-pic{display:block;max-width:34mm;max-height:30mm;width:auto;height:auto;object-fit:contain;background:#ffffff}',
    '.fc-word{font-size:24pt;font-weight:700;line-height:1.15;color:#000000;overflow-wrap:anywhere;max-width:100%}',
    '.fc-back-word{position:absolute;top:2.5mm;right:3.5mm;font-size:8.5pt;font-weight:700;color:#000000}',
    '.fc-def{margin:0;font-size:12.5pt;font-weight:700;line-height:1.4;color:#000000;overflow-wrap:anywhere}',
    '.fc-ex{margin:2.5mm 0 0;font-size:10.5pt;font-style:italic;line-height:1.4;color:#000000;overflow-wrap:anywhere}',
    '.fc-gloss{margin:2.5mm 0 0;padding-top:2mm;border-top:0.35mm dashed #808080;font-size:10pt;line-height:1.4;color:#000000;overflow-wrap:anywhere}',
    '.fc-write-line{width:100%;height:12mm;border-bottom:0.45mm solid #808080}',
    '.fc-empty{background:#ffffff}',
    '@media screen{.fc-page{margin-bottom:18px;border:1px solid #808080}}',
    '@media print{body{margin:0;max-width:none;padding:0}.ws-noprint{display:none}.fc-page{margin:0;border:none}}',
    ':focus-visible{outline:3px solid #000000;outline-offset:2px}',
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}',
    '@media (forced-colors:active){body,.fc-card,.fc-page{background:Canvas;color:CanvasText;border-color:CanvasText}}'
  ].join('');

  function buildVocabDuplexFlashcardsHtml(rawState, rawOptions) {
    var opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
    var model = normalizeVocabWorksheetModel(rawState, Object.assign({
      pictures: opts.pictures !== false,
      answerKey: false
    }, opts));
    var fmt = function (text) {
      return wsFormatSyllableText(text, model.syllablesOn, model.syllablesSrc);
    };
    var picByWord = Object.create(null);
    (model.pictureItems || []).forEach(function (it) {
      if (it && it.word && it.uri) picByWord[String(it.word).toLowerCase()] = it.uri;
    });

    var isCheckFc = model.mode === 'probe' || model.mode === 'check';
    var glossByWord = Object.create(null);
    var fcPrefLangs = [];
    if (!isCheckFc && model.bilingualGlossary) {
      var cleanFcGloss = wsCleanGlossary(model.bilingualGlossary);
      if (typeof model.bilingualLang === 'string' && model.bilingualLang.trim()) fcPrefLangs.push(model.bilingualLang.trim().toLowerCase());
      if (Array.isArray(model.homeLanguages)) {
        model.homeLanguages.forEach(function (c) {
          var lc = String(c || '').trim().toLowerCase();
          if (lc && fcPrefLangs.indexOf(lc) < 0) fcPrefLangs.push(lc);
        });
      }
      if (cleanFcGloss) {
        Object.keys(cleanFcGloss).forEach(function (term) {
          glossByWord[String(term).toLowerCase()] = cleanFcGloss[term];
        });
      }
    }
    var renderBackGlossary = function (word) {
      if (isCheckFc) return '';
      var map = glossByWord[String(word || '').toLowerCase()];
      if (!map) return '';
      var codes = Object.keys(map);
      if (!codes.length) return '';
      var matched = fcPrefLangs.length ? codes.filter(function (c) { return fcPrefLangs.indexOf(c) >= 0; }) : [];
      var useCodes = matched.length ? matched.slice(0, 3) : codes.slice(0, 3);
      var spans = useCodes.map(function (c) {
        var rtl = c === 'ar' || c === 'fa' || c === 'ps' || c === 'ur';
        return '<span lang="' + wsEsc(c) + '"' + (rtl ? ' dir="rtl"' : '') + '>' + wsEsc(map[c]) + '</span>';
      }).join(' <span aria-hidden="true">/</span> ');
      return spans ? '<p class="fc-gloss" data-flashcard-glossary="1">' + spans + '</p>' : '';
    };

    var entries = Array.isArray(model.entries) ? model.entries : [];
    var sheets = [];
    for (var i = 0; i < entries.length; i += 6) {
      var chunk = entries.slice(i, i + 6);
      while (chunk.length < 6) chunk.push(null);
      sheets.push(chunk);
    }

    var renderFrontCell = function (entry, rowIdx, colIdx) {
      if (!entry) {
        return '<div class="fc-card fc-empty" data-card-row="' + rowIdx + '" data-card-col="' + colIdx + '" data-card-empty="true"></div>';
      }
      var wordKey = String(entry.word || '').toLowerCase();
      var picUri = model.picturesOn ? (picByWord[wordKey] || entry.directUri || '') : '';
      var picHtml = picUri ? '<img class="fc-pic" src="' + wsEsc(picUri) + '" alt="' + wsEsc(entry.word) + '">' : '';
      return '<div class="fc-card fc-card-front" data-card-row="' + rowIdx + '" data-card-col="' + colIdx + '" data-card-word="' + wsEsc(entry.word) + '">'
        + picHtml
        + '<div class="fc-word">' + fmt(entry.word) + '</div>'
        + '</div>';
    };

    var renderBackCell = function (entry, rowIdx, colIdx) {
      if (!entry) {
        return '<div class="fc-card fc-empty" data-card-row="' + rowIdx + '" data-card-col="' + colIdx + '" data-card-empty="true"></div>';
      }
      var defHtml = entry.meaning
        ? '<p class="fc-def">' + wsEsc(entry.meaning) + '</p>'
        : '<div class="fc-write-line" aria-label="definition line"></div>';
      var exHtml = entry.example
        ? '<p class="fc-ex">\u201c' + wsEsc(entry.example) + '\u201d</p>'
        : '';
      var glossHtml = renderBackGlossary(entry.word);
      return '<div class="fc-card fc-card-back" data-card-row="' + rowIdx + '" data-card-col="' + colIdx + '" data-card-word="' + wsEsc(entry.word) + '">'
        + '<span class="fc-back-word">' + wsEsc(entry.word) + '</span>'
        + defHtml
        + exHtml
        + glossHtml
        + '</div>';
    };

    var pagesHtml = sheets.length ? sheets.map(function (slots, sIdx) {
      var frontPageNum = sIdx * 2 + 1;
      var backPageNum = sIdx * 2 + 2;
      var frontCells = [];
      var backCells = [];
      for (var r = 0; r < 3; r++) {
        var left = slots[r * 2];
        var right = slots[r * 2 + 1];
        // Front page: [col0 = left, col1 = right]
        frontCells.push(renderFrontCell(left, r, 0));
        frontCells.push(renderFrontCell(right, r, 1));
        // Back page (duplex long-edge flip): horizontally mirrored [col0 = right, col1 = left]
        backCells.push(renderBackCell(right, r, 0));
        backCells.push(renderBackCell(left, r, 1));
      }
      return '<section class="fc-page fc-front" data-flashcard-side="front" data-flashcard-sheet="' + (sIdx + 1) + '" data-flashcard-page="' + frontPageNum + '">'
        + frontCells.join('')
        + '</section>\n'
        + '<section class="fc-page fc-back" data-flashcard-side="back" data-flashcard-sheet="' + (sIdx + 1) + '" data-flashcard-page="' + backPageNum + '">'
        + backCells.join('')
        + '</section>';
    }).join('\n') : '<p>No vocabulary words are available yet.</p>';

    return [
      '<!doctype html>',
      '<html lang="en"' + wsCvdAttr(rawOptions) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 2-Sided Study Flashcards</title>',
      '<style>' + DUPLEX_FLASHCARD_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(rawOptions) + '</style>',
      '</head>',
      '<body data-duplex-flashcards="true" data-font-family="' + wsEsc(model.fontFamily) + '" data-page-size="' + wsEsc(model.pageSize) + '">',
      '<p class="ws-noprint">Print double-sided (flip on long edge) at 100% scale, then cut along the dashed lines. Odd pages = word fronts; even pages = horizontally mirrored definitions.</p>',
      '<main>',
      pagesHtml,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  // ---------------------------------------------------------------------------
  // Read-Along Printable Worksheet Model & Standalone Offline HTML Builder
  // ---------------------------------------------------------------------------
  var RA_STANDALONE_CSS = VOCAB_STANDALONE_CSS + [
    '.ra-passage{padding:12px 14px;border:1.5px solid #000000;background:#ffffff;font-size:16px;line-height:1.75;color:#000000}',
    '.ra-subhead{margin:12px 0 6px;font-size:16px;font-weight:700;color:#000000}',
    '.ra-para{margin:0 0 10px}.ra-para:last-child{margin-bottom:0}',
    '.ra-sup-list{list-style:none;margin:8px 0 0;padding:0}',
    '.ra-sup-item{display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid #808080;break-inside:avoid;page-break-inside:avoid}',
    '.ra-sup-img{display:block;width:52px;height:52px;object-fit:contain;border:1px solid #808080;padding:2px;background:#ffffff;flex:none}',
    '.ra-sup-body{flex:1 1 auto;min-width:0;font-size:14px}',
    '.ra-sup-quote{font-weight:700}',
    '.ra-write-lines{margin-top:10px}',
    '.ra-write-line{height:34px;border-bottom:1.5px solid #000000;border-top:1px dashed #808080;margin-bottom:6px}',
    '.ra-check-list{list-style:none;margin:10px 0 0;padding:0}',
    '.ra-check-item{margin:0 0 14px;break-inside:avoid;page-break-inside:avoid}',
    '.ra-check-prompt{margin:0 0 6px;font-size:15px}',
    '.ra-mc-choices{list-style:none;margin:4px 0 0 16px;padding:0}',
    '.ra-mc-choice{display:flex;align-items:baseline;gap:8px;margin:4px 0;font-size:14px}',
    '.ra-mc-box{display:inline-block;width:13px;height:13px;border:1.5px solid #000000;border-radius:50%;flex:none;position:relative;top:2px}',
    'body.ws-density-compact .ra-passage{font-size:14px;line-height:1.5;padding:9px 10px}',
    'body.ws-density-compact .ra-write-line{height:24px;margin-bottom:4px}',
    'body.ws-density-primary .ra-passage{font-size:19px;line-height:1.95;padding:16px 18px}',
    'body.ws-density-primary .ra-subhead{font-size:20px}',
    'body.ws-density-primary .ra-check-prompt{font-size:18px}',
    'body.ws-density-primary .ra-mc-choice{font-size:17px}',
    'body.ws-density-primary .ra-write-line{height:52px;margin-bottom:8px}'
  ].join('');

  function raCleanLang(value) {
    var s = String(value == null ? '' : value).trim();
    return /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/i.test(s) ? s.toLowerCase() : 'en';
  }
  function raIsRtlLang(lang) {
    var rb = root && root.AlloPacketReadAlong;
    if (rb && typeof rb.isRtlLang === 'function') return !!rb.isRtlLang(lang);
    return /^(?:ar|he|iw|fa|ur|ps|yi|sd)(?:-|$)/i.test(raCleanLang(lang));
  }
  function raFallbackSplitPassage(text) {
    var raw = String(text == null ? '' : text).replace(/\r\n?/g, '\n').trim();
    if (!raw) return [];
    var out = [];
    raw.split(/\n[ \t]*\n+/).forEach(function (para, pi) {
      var first = true;
      para.split('\n').forEach(function (line) {
        var trimmed = line.replace(/\s+/g, ' ').trim();
        if (!trimmed || /^-{3,}$/.test(trimmed)) return;
        var hm = /^(#{1,3})\s+(.+)$/.exec(trimmed);
        if (hm) {
          out.push({ text: hm[2].trim(), heading: hm[1].length, para: first && pi > 0 });
          first = false;
          return;
        }
        out.push({ text: trimmed, para: first && pi > 0 });
        first = false;
      });
    });
    return out;
  }
  function raApplySyllables(rawText, lang, showSyllables, syllableLookup) {
    var str = String(rawText == null ? '' : rawText);
    if (!showSyllables) return str;
    var rb = root && root.AlloPacketReadAlong;
    if (lang === 'es' && rb && typeof rb.syllableText === 'function' && typeof rb.syllabifySpanish === 'function') {
      var esOut = rb.syllableText(str, rb.syllabifySpanish, { spanish: true });
      return esOut || str;
    }
    if (lang === 'en') {
      var lookup = syllableLookup || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
      if (rb && typeof rb.syllableText === 'function' && typeof lookup === 'function') {
        var enOut = rb.syllableText(str, lookup);
        return enOut || str;
      }
      if (lookup) {
        return str.replace(/[A-Za-z]+/g, function (tok) {
          var parts = tok.length >= 4 ? wsLookupSyllables(tok, lookup) : null;
          return (parts && parts.length > 1) ? parts.join('\u00b7') : tok;
        });
      }
    }
    return str;
  }
  function raBoldHtml(textStr, withBold) {
    var str = String(textStr == null ? '' : textStr);
    if (!withBold) return wsEsc(str);
    var re = /[A-Za-z\u00C0-\u024F\u00b7]+/g, m, last = 0, out = '';
    while ((m = re.exec(str))) {
      if (m.index > last) out += wsEsc(str.slice(last, m.index));
      var tok = m[0];
      var plainLen = tok.replace(/\u00b7/g, '').length;
      if (plainLen < 2) {
        out += wsEsc(tok);
      } else {
        var targetLetters = plainLen <= 3 ? Math.max(1, plainLen - 1) : Math.ceil(plainLen * 0.45);
        var seen = 0, cutIdx = 0;
        for (var ci = 0; ci < tok.length; ci++) {
          if (tok.charAt(ci) !== '\u00b7') seen++;
          cutIdx = ci + 1;
          if (seen >= targetLetters) break;
        }
        out += '<strong>' + wsEsc(tok.slice(0, cutIdx)) + '</strong>' + (cutIdx < tok.length ? wsEsc(tok.slice(cutIdx)) : '');
      }
      last = m.index + tok.length;
    }
    if (last < str.length) out += wsEsc(str.slice(last));
    return out;
  }
  function raNormalizeWriteLines(val) {
    var n = Math.floor(Number(val));
    if (!isFinite(n) || n < 1) return 5;
    return Math.min(15, n);
  }
  function buildReadAlongWorksheetModel(rawState, rawOptions) {
    var src = rawState && typeof rawState === 'object' ? rawState : {};
    var opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
    var defaultTitle = String(src.title || 'Read along').replace(/\s+/g, ' ').trim() || 'Read along';
    var custom = wsExtractCustom(src, opts, defaultTitle);
    var title = custom.title;
    var lang = raCleanLang(opts.lang || src.lang || 'en');
    var isRtl = opts.isRtl !== undefined ? !!opts.isRtl : (src.isRtl !== undefined ? !!src.isRtl : raIsRtlLang(lang));
    var rb = root && root.AlloPacketReadAlong;
    var rawSentences = Array.isArray(src.sentences) && src.sentences.length
      ? src.sentences
      : (typeof src.text === 'string' && src.text.trim()
          ? (rb && typeof rb.splitPassage === 'function' ? rb.splitPassage(src.text) : raFallbackSplitPassage(src.text))
          : []);
    var raIsCheck = opts.mode === 'probe' || opts.mode === 'check'
      || (src && (src.mode === 'probe' || src.mode === 'check'))
      || (src && src.helpPlan && src.helpPlan.mode === 'check')
      || (src && src.lesson && (src.lesson.mode === 'probe' || src.lesson.mode === 'check' || (src.lesson.helpPlan && src.lesson.helpPlan.mode === 'check')));
    var showSyllables = opts.showSyllables !== undefined ? !!opts.showSyllables
      : (opts.syllables !== undefined ? !!opts.syllables : !!src.showSyllables);
    var showBold = opts.showBold !== undefined ? !!opts.showBold
      : (opts.bold !== undefined ? !!opts.bold : !!src.showBold);
    var showSupports = raIsCheck ? false : (opts.showSupports !== undefined ? !!opts.showSupports
      : (opts.supports !== undefined ? !!opts.supports : (src.showSupports !== undefined ? !!src.showSupports : true)));
    var answerKeyOn = opts.answerKey !== undefined ? !!opts.answerKey
      : (opts.includeAnswerKey !== undefined ? !!opts.includeAnswerKey
        : (src.includeAnswerKey !== undefined ? !!src.includeAnswerKey
          : (src.answerKey !== undefined ? !!src.answerKey : true)));
    var writeLines = raNormalizeWriteLines(opts.writeLines !== undefined ? opts.writeLines : (src.writeLines !== undefined ? src.writeLines : 5));
    var syllableLookup = opts.syllableLookup || src.syllableLookup || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;

    // Group sentences into paragraphs (headings remain separate entries with heading: 1..3).
    var paragraphs = [];
    if (Array.isArray(src.paragraphs) && src.paragraphs.length && !rawSentences.length) {
      src.paragraphs.forEach(function (p) {
        if (!p) return;
        var t = typeof p === 'string' ? p.trim() : String(p.text || '').trim();
        if (!t) return;
        paragraphs.push({ text: t, heading: (p && typeof p === 'object' && p.heading) ? Number(p.heading) : 0 });
      });
    } else {
      var curBuf = [];
      var flushBuf = function () {
        if (!curBuf.length) return;
        paragraphs.push({ text: curBuf.join(' '), heading: 0 });
        curBuf = [];
      };
      rawSentences.forEach(function (row, idx) {
        var txt = typeof row === 'string' ? row.trim() : (row && typeof row.text === 'string' ? row.text.trim() : '');
        if (!txt) return;
        var h = row && typeof row === 'object' && (row.heading === 1 || row.heading === 2 || row.heading === 3) ? row.heading : 0;
        if (h) {
          flushBuf();
          paragraphs.push({ text: txt, heading: h });
          return;
        }
        if (row && typeof row === 'object' && (row.para || row.pageBreak) && idx > 0) flushBuf();
        curBuf.push(txt);
      });
      flushBuf();
    }

    var allSupports = (Array.isArray(src.customSupports) ? src.customSupports : []).filter(function (sup) {
      return sup && typeof sup === 'object' && String(sup.text || '').trim();
    }).map(function (sup, idx) {
      var uri = isPicture(String(sup.imgUri || '').trim()) ? String(sup.imgUri).trim() : '';
      return {
        id: sup.id || ('sup' + (idx + 1)),
        line: sup.line != null ? Number(sup.line) : null,
        quote: String(sup.quote || '').trim(),
        text: String(sup.text || '').trim(),
        imgUri: uri,
        alt: String(sup.alt || sup.quote || 'Support picture').trim(),
        audioUri: sup.audioUri || sup.audio || ''
      };
    });
    var customSupports = showSupports ? allSupports.slice() : [];

    // Part 3 — Key Words matching (quoted customSupports + wordMeanings)
    var allKeyWords = [];
    var seenKey = Object.create(null);
    var addKeyWord = function (rawWord, rawMeaning) {
      var w = String(rawWord || '').replace(/\s+/g, ' ').trim();
      var m = String(rawMeaning || '').replace(/\s+/g, ' ').trim();
      if (!w || !m) return;
      var k = w.toLowerCase();
      if (seenKey[k]) return;
      seenKey[k] = true;
      allKeyWords.push({ word: w, meaning: m });
    };
    customSupports.forEach(function (sup) { if (sup.quote && sup.text) addKeyWord(sup.quote, sup.text); });
    if (!raIsCheck && Array.isArray(src.wordMeanings)) {
      src.wordMeanings.forEach(function (entry) {
        if (!entry || typeof entry !== 'object') return;
        addKeyWord(entry.word || entry.w, entry.meaning || entry.def || entry.d);
      });
    } else if (!raIsCheck && src.wordMeanings && typeof src.wordMeanings === 'object') {
      Object.keys(src.wordMeanings).sort().forEach(function (k) {
        var entry = src.wordMeanings[k];
        if (!entry || typeof entry !== 'object') return;
        addKeyWord(entry.word || entry.w || k, entry.meaning || entry.def || entry.d);
      });
    }

    var matchWords = [];
    var matchDefs = [];
    if (allKeyWords.length >= 2) {
      var seedBase = title + '|' + allKeyWords.map(function (it) { return it.word; }).join(',');
      var shuffledDefs = wsShuffle(allKeyWords.map(function (it, idx) {
        return { wordIdx: idx, word: it.word, meaning: it.meaning };
      }), 'ramatch|' + seedBase);
      if (shuffledDefs.every(function (d, i) { return d.wordIdx === i; })) {
        shuffledDefs.push(shuffledDefs.shift());
      }
      var letterByIdx = Object.create(null);
      matchDefs = shuffledDefs.map(function (d, i) {
        var letter = vocabLetterLabel(i);
        letterByIdx[d.wordIdx] = letter;
        return { letter: letter, wordIdx: d.wordIdx, word: d.word, meaning: d.meaning };
      });
      matchWords = allKeyWords.map(function (it, idx) {
        var ltr = letterByIdx[idx] || '';
        return { num: idx + 1, word: it.word, meaning: it.meaning, answerLetter: ltr, letter: ltr };
      });
    }

    // Part 4 — Comprehension questions (or open writing lines when empty)
    var rawQs = (rb && typeof rb.cleanQuestions === 'function')
      ? rb.cleanQuestions(src.questions)
      : (Array.isArray(src.questions) ? src.questions.slice(0, 6) : []);
    var allQuestions = [];
    rawQs.forEach(function (q, idx) {
      if (!q || typeof q !== 'object') return;
      var prompt = String(q.prompt || '').replace(/\s+/g, ' ').trim();
      if (!prompt) return;
      var isMc = q.kind === 'mc' && Array.isArray(q.choices) && q.choices.length > 0;
      var isTf = q.kind === 'tf';
      var events = q.kind === 'order' && Array.isArray(q.events)
        ? q.events.map(function (ev) { return String(ev || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean)
        : [];
      var isOrder = q.kind === 'order' && events.length >= 2;
      var choices = isMc
        ? q.choices.map(function (c) { return String(c || '').trim(); }).filter(Boolean)
        : (isTf
          ? (Array.isArray(q.choices) && q.choices.length >= 2 ? q.choices.map(function (c) { return String(c || '').trim(); }).filter(Boolean) : ['True', 'False'])
          : []);
      var ans = isMc && typeof q.answer === 'number' && q.answer >= 0 && q.answer < choices.length
        ? q.answer
        : (isTf ? ((q.answer === 1 || q.answer === false || String(q.answer).toLowerCase() === 'false') ? 1 : 0) : 0);
      var qKind = (isMc && choices.length) ? 'mc' : (isTf ? 'tf' : (isOrder ? 'order' : 'open'));
      allQuestions.push({
        origIndex: allQuestions.length,
        itemKey: 'writing:' + allQuestions.length,
        id: q.id || ('q' + (idx + 1)),
        kind: qKind,
        defaultPrompt: prompt,
        prompt: prompt,
        choices: choices,
        events: isOrder ? events : [],
        displayOrder: isOrder ? raOrderPerm(events.length) : [],
        answer: ans,
        audioUri: q.audioUri || q.audio || ''
      });
    });
    var orderedQuestions = wsApplyItemOrder(allQuestions, custom.itemOrder, 'writing', 'questions').map(function (q) {
      var clone = Object.assign({}, q);
      var ovPrompt = wsItemTextOverride(custom.itemTextOverrides, clone.itemKey, 'q:' + clone.origIndex);
      if (ovPrompt) clone.prompt = ovPrompt;
      return clone;
    });
    var visibleQuestions = orderedQuestions.filter(function (q) {
      return !wsIsItemHidden(custom.hiddenItems, 'writing', q.origIndex, 'q');
    }).map(function (q, idx) {
      return Object.assign({}, q, { num: idx + 1 });
    });

    return {
      _isReadAlongModel: true,
      title: title,
      subtitle: custom.subtitle,
      mode: raIsCheck ? 'probe' : 'practice',
      headerFields: custom.headerFields,
      density: custom.density,
      fontFamily: custom.fontFamily,
      pageSize: custom.pageSize,
      bilingualLang: custom.bilingualLang,
      bilingual: wsBilingualPack(custom.bilingualLang, raIsCheck),
      homeLanguages: Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : (Array.isArray(src.homeLanguages) ? src.homeLanguages.slice() : []),
      bilingualGlossary: raIsCheck ? null : wsCleanGlossary(opts.bilingualGlossary || src.bilingualGlossary),
      workedExamples: (opts.workedExamples === false || raIsCheck)
        ? []
        : (Array.isArray(opts.workedExamples) ? opts.workedExamples : [
            { label: 'Active Reading', text: 'Parallel example: Read one sentence at a time, pause at bold words or syllable dots, and check the notes for unfamiliar terms.' },
            { label: 'Finding Text Evidence', text: 'Parallel example: Underline the sentence in the passage that answers a question before writing your own words.' }
          ]),
      selfReflection: raIsCheck ? false : !!custom.selfReflection,
      lang: lang,
      isRtl: isRtl,
      showSyllables: showSyllables,
      showBold: showBold,
      showSupports: showSupports,
      answerKeyOn: answerKeyOn,
      writeLines: writeLines,
      syllableLookup: syllableLookup,
      sentences: rawSentences,
      paragraphs: paragraphs,
      customSupports: customSupports,
      allSupports: allSupports,
      allKeyWords: allKeyWords,
      matchWords: matchWords,
      matchDefs: matchDefs,
      questions: visibleQuestions,
      allQuestions: orderedQuestions,
      hiddenSections: custom.hiddenSections,
      hiddenParts: custom.hiddenParts,
      hiddenItems: custom.hiddenItems,
      sectionOverrides: custom.sectionOverrides,
      itemOrder: custom.itemOrder,
      itemTextOverrides: custom.itemTextOverrides
    };
  }

  function raDefaultPassageDirections(model) {
    if (model.showSyllables && model.showBold) return 'Longer words are shown with syllable dots and bold word starts.';
    if (model.showSyllables) return 'Longer words are shown with syllable dots.';
    if (model.showBold) return 'Word starts are bolded to guide reading.';
    return '';
  }

  function buildReadAlongWorksheetHtmlFromModel(modelOrState, rawOptions) {
    var model = (modelOrState && modelOrState._isReadAlongModel && !rawOptions)
      ? modelOrState
      : buildReadAlongWorksheetModel(modelOrState, rawOptions);
    var hp = model.hiddenParts || Object.create(null);
    var ov = model.sectionOverrides || Object.create(null);
    var fmtHtml = function (rawText) {
      var withSyl = raApplySyllables(rawText, model.lang, model.showSyllables, model.syllableLookup);
      return raBoldHtml(withSyl, model.showBold);
    };

    var partsHtml = [];
    var keySections = [];

    // Part 1 — Read the Passage
    if (!hp.passage) {
      var p1Copy = wsApplySectionCopy(ov, 'passage', null, 'Part 1 \u2014 Read the Passage', raDefaultPassageDirections(model));
      var passInner = model.paragraphs.map(function (p) {
        if (p.heading) return '<h3 class="ra-subhead">' + fmtHtml(p.text) + '</h3>';
        return '<p class="ra-para">' + fmtHtml(p.text) + '</p>';
      }).join('');
      partsHtml.push(
        '<section class="ws-section" data-ra-part="passage">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p1Copy.heading) + '</h2>'
        + (p1Copy.directions ? '<p class="ws-directions">' + wsEsc(p1Copy.directions) + '</p>' : '')
        + '</div>'
        + '<div class="ra-passage"' + (model.isRtl ? ' dir="rtl"' : '') + '>'
        + (passInner || '<p class="ra-para"></p>')
        + '</div></section>'
      );
    }

    // Part 2 — Reading Notes & Visual Supports
    if (!hp.supports && model.showSupports && model.customSupports.length) {
      var p2Copy = wsApplySectionCopy(ov, 'supports', null, 'Part 2 \u2014 Reading Notes & Visual Supports', 'Use these notes and pictures to help you understand the passage.');
      var supHtml = model.customSupports.map(function (sup) {
        var label = sup.quote
          ? sup.quote + (sup.line != null ? ' (sentence ' + (sup.line + 1) + ')' : '')
          : (sup.line != null ? 'Sentence ' + (sup.line + 1) : 'Note');
        var imgTag = sup.imgUri
          ? '<img class="ra-sup-img" src="' + wsEsc(sup.imgUri) + '" alt="' + wsEsc(sup.alt || sup.quote || 'Support picture') + '">'
          : '';
        return '<li class="ra-sup-item">' + imgTag
          + '<div class="ra-sup-body"><strong class="ra-sup-quote">' + wsEsc(label) + ':</strong> '
          + '<span>' + wsEsc(sup.text) + '</span></div></li>';
      }).join('');
      partsHtml.push(
        '<section class="ws-section" data-ra-part="supports">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p2Copy.heading) + '</h2>'
        + (p2Copy.directions ? '<p class="ws-directions">' + wsEsc(p2Copy.directions) + '</p>' : '')
        + '</div><ul class="ra-sup-list">' + supHtml + '</ul></section>'
      );
    }

    // Part 3 — Match the Key Words
    var raMatchGloss = wsMatchTermLookup(model);
    if (!hp.matching && model.matchWords.length) {
      var p3Copy = wsApplySectionCopy(ov, 'matching', null, 'Part 3 \u2014 Match the Key Words', 'Write the letter of the matching meaning on the line next to each word.');
      var wCol = '<ol class="vocab-match-words">' + model.matchWords.map(function (it) {
        var biHtml = wsMatchBiHtml(raMatchGloss, it.word);
        var wordInner = biHtml
          ? '<span class="vocab-match-word-col"><span class="ws-word">' + wsEsc(it.word) + '</span>' + biHtml + '</span>'
          : '<span class="ws-word">' + wsEsc(it.word) + '</span>';
        return '<li class="vocab-match-word"><span class="ws-num">' + it.num + '.</span><span class="vocab-match-blank" aria-label="letter blank"></span>' + wordInner + '</li>';
      }).join('') + '</ol>';
      var dCol = '<ol class="vocab-match-defs">' + model.matchDefs.map(function (def) {
        return '<li class="vocab-match-def"><span class="vocab-match-letter">' + wsEsc(def.letter) + '.</span><span>' + wsEsc(def.meaning) + '</span></li>';
      }).join('') + '</ol>';
      partsHtml.push(
        '<section class="ws-section" data-ra-part="matching">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p3Copy.heading) + '</h2>'
        + (p3Copy.directions ? '<p class="ws-directions">' + wsEsc(p3Copy.directions) + '</p>' : '')
        + '</div><div class="vocab-match-grid">' + wCol + dCol + '</div></section>'
      );
      keySections.push({
        heading: p3Copy.heading,
        lines: model.matchWords.map(function (it) { return it.word + ' \u2014 ' + it.answerLetter + ' (' + it.meaning + ')'; })
      });
    }

    // Part 4 — Comprehension Questions or Write About What You Read
    if (!hp.writing) {
      if (model.questions.length) {
        var p4CopyQ = wsApplySectionCopy(ov, 'writing', null, 'Part 4 \u2014 Check Your Understanding', 'Answer each question below about what you read.');
        var qItemsHtml = model.questions.map(function (q, idx) {
          var n = idx + 1;
          if ((q.kind === 'mc' || q.kind === 'tf') && q.choices && q.choices.length) {
            var chHtml = '<ul class="ra-mc-choices">' + q.choices.map(function (c, ci) {
              return '<li class="ra-mc-choice"><span class="ra-mc-box" aria-hidden="true"></span><span class="vocab-match-letter">' + wsEsc(vocabLetterLabel(ci)) + '.</span><span>' + wsEsc(c) + '</span></li>';
            }).join('') + '</ul>';
            return '<li class="ra-check-item"><p class="ra-check-prompt"><strong>' + n + '.</strong> ' + wsEsc(q.prompt) + '</p>' + chHtml + '</li>';
          }
          if (q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 2) {
            var ord = Array.isArray(q.displayOrder) && q.displayOrder.length === q.events.length ? q.displayOrder : q.events.map(function (_, ei) { return ei; });
            var evHtml = '<ul class="ra-mc-choices">' + ord.map(function (evIdx) {
              return '<li class="ra-mc-choice"><span>_____</span><span>' + wsEsc(q.events[evIdx] || '') + '</span></li>';
            }).join('') + '</ul>';
            return '<li class="ra-check-item"><p class="ra-check-prompt"><strong>' + n + '.</strong> ' + wsEsc(q.prompt) + '</p>' + evHtml + '</li>';
          }
          return '<li class="ra-check-item"><p class="ra-check-prompt"><strong>' + n + '.</strong> ' + wsEsc(q.prompt) + '</p><div class="ra-write-lines"><div class="ra-write-line"></div><div class="ra-write-line"></div></div></li>';
        }).join('');
        partsHtml.push(
          '<section class="ws-section" data-ra-part="writing">'
          + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p4CopyQ.heading) + '</h2>'
          + (p4CopyQ.directions ? '<p class="ws-directions">' + wsEsc(p4CopyQ.directions) + '</p>' : '')
          + '</div><ol class="ra-check-list">' + qItemsHtml + '</ol></section>'
        );
        keySections.push({
          heading: p4CopyQ.heading,
          lines: model.questions.map(function (q) {
            if ((q.kind === 'mc' || q.kind === 'tf') && q.choices && q.choices.length) {
              return q.prompt + ' \u2014 ' + vocabLetterLabel(q.answer) + '. ' + (q.choices[q.answer] || '');
            }
            if (q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 2) {
              return q.prompt + ' \u2014 ' + q.events.map(function (ev, ei) { return (ei + 1) + '. ' + ev; }).join(' \u2192 ');
            }
            return q.prompt + ' \u2014 Open response (answers will vary)';
          })
        });
      } else {
        var p4CopyW = wsApplySectionCopy(ov, 'writing', null, 'Part 4 \u2014 Write About What You Read', 'Write a summary, main idea, or response about the passage on the lines below.');
        var wLines = '';
        for (var wi = 0; wi < model.writeLines; wi++) wLines += '<div class="ra-write-line"></div>';
        partsHtml.push(
          '<section class="ws-section" data-ra-part="writing">'
          + '<div class="ws-section-head"><h2 class="ws-section-title">' + wsEsc(p4CopyW.heading) + '</h2>'
          + (p4CopyW.directions ? '<p class="ws-directions">' + wsEsc(p4CopyW.directions) + '</p>' : '')
          + '</div><div class="ra-write-lines">' + wLines + '</div></section>'
        );
      }
    }

    var keyHtml = '';
    if (model.answerKeyOn && keySections.length) {
      keyHtml = '<section class="ws-key" data-answer-key="true" aria-label="Teacher answer key">'
        + '<p class="ws-key-banner">' + wsEsc(WS_KEY_NOTICE) + '</p>'
        + '<h2>Teacher Answer Key</h2>'
        + keySections.map(function (sec) {
            return '<h3>' + wsEsc(sec.heading) + '</h3><ol class="ws-key-list">' + sec.lines.map(function (line) {
              return '<li>' + wsEsc(line) + '</li>';
            }).join('') + '</ol>';
          }).join('')
        + '</section>';
    }

    return [
      '<!doctype html>',
      '<html lang="' + wsEsc(model.lang) + '"' + (model.isRtl ? ' dir="rtl"' : '') + wsCvdAttr(rawOptions) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 Read-Along Worksheet</title>',
      '<style>' + RA_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(rawOptions) + '</style>',
      '</head>',
      '<body class="ws-density-' + wsEsc(model.density || 'standard') + '" data-font-family="' + wsEsc(model.fontFamily || 'arial') + '" data-page-size="' + wsEsc(model.pageSize || 'letter') + '">',
      '<p class="ws-noprint">Print from your browser menu (Ctrl+P or Cmd+P). Keep the scale at 100%.</p>',
      '<header class="ws-header">',
      '<h1 class="ws-title">' + wsEsc(model.title) + '</h1>',
      wsSubtitleHtml(model.subtitle),
      wsHeaderMetaHtml(model.headerFields),
      '</header>',
      '<main>',
      wsBilingualHeaderHtml(model.bilingual),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsBilingualGlossaryHtml(model.bilingualGlossary, model.bilingualLang, model.homeLanguages),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsWorkedExamplesHtml(model.workedExamples),
      partsHtml.length ? partsHtml.join('\n') : '<p>No worksheet sections are visible.</p>',
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsSelfReflectionHtml(model.selfReflection),
      (model.mode === 'probe' || model.mode === 'check') ? '' : wsBilingualFamilyHtml(model.bilingual),
      keyHtml,
      '</main>',
      wsTemplateScriptTag('read-along', model, {
        syllables: model.showSyllables,
        bold: model.showBold,
        supports: model.showSupports,
        answerKey: model.answerKeyOn,
        writeLines: model.writeLines,
        fontFamily: model.fontFamily,
        pageSize: model.pageSize,
        bilingualLang: model.bilingualLang,
        selfReflection: !!model.selfReflection
      }),
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildReadAlongTeacherKeyHtml(rawState, rawOptions) {
    var model = buildReadAlongWorksheetModel(rawState, Object.assign({}, rawOptions || {}, { answerKey: true }));
    var hp = model.hiddenParts || Object.create(null);
    var ov = model.sectionOverrides || Object.create(null);
    var keySections = [];
    if (!hp.matching && model.matchWords.length) {
      var p3Copy = wsApplySectionCopy(ov, 'matching', null, 'Part 3 \u2014 Match the Key Words', '');
      keySections.push({
        heading: p3Copy.heading,
        lines: model.matchWords.map(function (it) { return it.word + ' \u2014 ' + it.answerLetter + ' (' + it.meaning + ')'; })
      });
    }
    if (!hp.writing && model.questions.length) {
      var p4CopyQ = wsApplySectionCopy(ov, 'writing', null, 'Part 4 \u2014 Check Your Understanding', '');
      keySections.push({
        heading: p4CopyQ.heading,
        lines: model.questions.map(function (q) {
          if ((q.kind === 'mc' || q.kind === 'tf') && q.choices && q.choices.length) {
            return q.prompt + ' \u2014 ' + vocabLetterLabel(q.answer) + '. ' + (q.choices[q.answer] || '');
          }
          if (q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 2) {
            return q.prompt + ' \u2014 ' + q.events.map(function (ev, ei) { return (ei + 1) + '. ' + ev; }).join(' \u2192 ');
          }
          return q.prompt + ' \u2014 Open response (answers will vary)';
        })
      });
    }
    return [
      '<!doctype html>',
      '<html lang="' + wsEsc(model.lang) + '"' + (model.isRtl ? ' dir="rtl"' : '') + wsCvdAttr(rawOptions) + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + wsEsc(model.title) + ' \u2014 Teacher Answer Key</title>',
      '<style>' + RA_STANDALONE_CSS + wsPageAndFontCss(model.fontFamily, model.pageSize) + wsCvdCss(rawOptions) + '.ws-key-standalone{margin-top:0;padding-top:0;border-top:none;break-before:auto;page-break-before:auto}</style>',
      '</head>',
      '<body class="ws-density-' + wsEsc(model.density || 'standard') + '" data-font-family="' + wsEsc(model.fontFamily || 'arial') + '" data-page-size="' + wsEsc(model.pageSize || 'letter') + '">',
      '<p class="ws-noprint">Teacher copy only. Print from your browser menu (Ctrl+P or Cmd+P).</p>',
      '<header class="ws-header">',
      '<h1 class="ws-title">' + wsEsc(model.title) + '</h1>',
      '<p class="ws-key-banner">' + wsEsc(WS_KEY_NOTICE) + '</p>',
      '</header>',
      '<main>',
      '<section class="ws-key ws-key-standalone" aria-label="Teacher answer key">',
      '<h2>Teacher Answer Key</h2>',
      keySections.map(function (sec) {
        return '<h3>' + wsEsc(sec.heading) + '</h3><ol class="ws-key-list">' + sec.lines.map(function (line) {
          return '<li>' + wsEsc(line) + '</li>';
        }).join('') + '</ol>';
      }).join('') || '<p>No answer key items available.</p>',
      '</section>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function ownEntryFor(own, word) {
    if (!own || typeof own !== 'object') return null;
    if (Object.prototype.hasOwnProperty.call(own, word)) return own[word];
    var lower = String(word).toLowerCase();
    if (Object.prototype.hasOwnProperty.call(own, lower)) return own[lower];
    var keys = Object.keys(own);
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i]).toLowerCase() === lower) return own[keys[i]];
    }
    return null;
  }
  // Which picture each word shows: { uri, set, credit } or null. set is 'own' for a picture the teacher added.
  // Optional 4th argument matcher (AlloWordPictureMatcher) adds 696 K-12 curriculum diagrams + lemma/compound/concept matching.
  // Optional 7th argument matchOpts ({ strictConcrete, preferDiagrams }) configures matcher behavior per worksheet type.
  function picturesOf(words, own, symbols, matcher, readingSymbolsExt, semanticBridge, matchOpts) {
    var out = Object.create(null);
    var symReady = !!(symbols && typeof symbols.get === 'function' && (typeof symbols.ready !== 'function' || symbols.ready()));
    var ext = readingSymbolsExt !== undefined ? readingSymbolsExt : getReadingSymbolsExt();
    var extReady = !!(ext && typeof ext.get === 'function' && (typeof ext.ready !== 'function' || ext.ready()));
    var sem = semanticBridge !== undefined ? semanticBridge : getSemanticBridge();
    var preferDiagrams = matchOpts && matchOpts.preferDiagrams !== undefined ? !!matchOpts.preferDiagrams : true;
    var strictConcrete = !!(matchOpts && matchOpts.strictConcrete);
    words.forEach(function (word) {
      var entry = ownEntryFor(own, word);
      var picture = entry && entry.picture;
      if (picture && picture.none) { out[word] = null; return; }
      if (picture && isPicture(picture.dataUri)) { out[word] = { uri: picture.dataUri, set: 'own', credit: picture.credit || null }; return; }
      var lower = String(word).toLowerCase();
      var got = symbols && typeof symbols.get === 'function'
        ? (symbols.has(word) ? symbols.get(word) : (symbols.has(lower) ? symbols.get(lower) : null))
        : null;
      if (got && got.svg) { out[word] = { uri: svgUri(got.svg), set: got.set || 'mulberry', credit: null }; return; }
      var gotExt = extReady
        ? ((typeof ext.has !== 'function' || ext.has(word)) ? ext.get(word) : ((typeof ext.has !== 'function' || ext.has(lower)) ? ext.get(lower) : null))
        : null;
      if (gotExt && gotExt.svg) { out[word] = { uri: svgUri(gotExt.svg), set: gotExt.set || 'mulberry', credit: null }; return; }
      if (matcher && typeof matcher.matchWord === 'function') {
        var matched = null;
        try {
          matched = matcher.matchWord({ word: word }, {
            symbols: symReady ? symbols : null,
            readingSymbolsExt: extReady ? ext : null,
            semantic: sem,
            semanticBridge: sem,
            preferDiagrams: preferDiagrams,
            strictConcrete: strictConcrete
          });
        } catch (_) { matched = null; }
        if (matched && matched.svg) {
          out[word] = { uri: svgUri(matched.svg), set: matched.set || (matched.matchTier === 'diagram' || matched.matchType === 'diagram' ? 'diagram' : 'mulberry'), credit: null };
          return;
        }
      }
      out[word] = null;
    });
    return out;
  }
  // The credit lines for the pictures on one page: one for each symbol set shown (the maker's sources wording),
  // then one for each picture the teacher added that is not their own.
  // CC BY-SA asks for a link to the license itself, not only its name.
  var LICENSE_DEEDS = { 'CC BY-SA 4.0': 'creativecommons.org/licenses/by-sa/4.0' };
  function setCredit(symbols, set, readingSymbolsExt) {
    var pickFrom = function (bank) {
      if (!bank) return null;
      var credits = bank.credits ? bank.credits : null;
      if (credits && Object.prototype.hasOwnProperty.call(credits, set) && credits[set]) return credits[set];
      if (set === 'mulberry' && bank.credit) return bank.credit;
      return null;
    };
    var credit = pickFrom(symbols) || pickFrom(readingSymbolsExt || getReadingSymbolsExt());
    if (!credit) {
      if (set === 'diagram') return 'AlloFlow Curriculum Diagrams (AGPL-3.0).';
      return '';
    }
    var deed = Object.prototype.hasOwnProperty.call(LICENSE_DEEDS, credit.license) ? LICENSE_DEEDS[credit.license] : '';
    var cleanUrl = String(credit.url || '').replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
    return credit.set + ' by ' + credit.author + '. License: ' + credit.license + (deed ? ' (' + deed + ')' : '') + (cleanUrl ? '. ' + cleanUrl : '.');
  }
  function creditsFor(words, pictures, symbols, creditLine, readingSymbolsExt) {
    var sets = [], lines = [];
    words.forEach(function (word) { var p = pictures[word]; if (p && p.set !== 'own' && sets.indexOf(p.set) < 0) sets.push(p.set); });
    var rank = function (set) { var i = SET_ORDER.indexOf(set); return i < 0 ? SET_ORDER.length : i; };
    sets.sort(function (a, b) { return rank(a) - rank(b) || (a < b ? -1 : 1); });
    sets.forEach(function (set) { var line = setCredit(symbols, set, readingSymbolsExt); if (line) lines.push(TEXT.picturesLine + line); });
    words.forEach(function (word) {
      var p = pictures[word];
      if (!p || p.set !== 'own' || !p.credit || p.credit.own === true || typeof creditLine !== 'function') return;
      var line = creditLine(p.credit);
      if (line) lines.push(fill(TEXT.yourPicture, { word: word }) + line);
    });
    return lines;
  }

  // ---------------------------------------------------------------------------
  // Direct Instruction Teacher Lesson Script (offline, zero AI, English only)
  // ---------------------------------------------------------------------------
  var DI_CONTINUOUS = Object.assign(Object.create(null), {
    a: 1, e: 1, i: 1, o: 1, u: 1, ay: 1, ee: 1, ie: 1, oa: 1, oo: 1, oo_short: 1, oy: 1, ow: 1, aw: 1,
    ar: 1, or: 1, er: 1, ir: 1, ur: 1, air: 1, ear: 1, schwa: 1,
    ou: 1, ai: 1, ea: 1, oi: 1, au: 1, ei: 1, ey: 1, ew: 1, oe: 1, ue: 1, igh: 1,
    f: 1, l: 1, m: 1, n: 1, ng: 1, r: 1, s: 1, sh: 1, th: 1, dh: 1, v: 1, z: 1, zh: 1
  });
  var DI_VOWELS = Object.assign(Object.create(null), {
    a: 1, e: 1, i: 1, o: 1, u: 1, ay: 1, ee: 1, ie: 1, oa: 1, oo: 1, oo_short: 1, oy: 1, ow: 1, aw: 1,
    ar: 1, or: 1, er: 1, ir: 1, ur: 1, air: 1, ear: 1, schwa: 1,
    ou: 1, ai: 1, ea: 1, oi: 1, au: 1, ei: 1, ey: 1, ew: 1, oe: 1, ue: 1, igh: 1
  });
  var DI_ACT_META = Object.assign(Object.create(null), {
    isolation: { name: 'Find Sounds', strand: 'Phonemic awareness', prompt: 'Listen to the word. What sound do you hear?', watch: 'a student who names the letter instead of saying the sound.' },
    blending: { name: 'Blend Sounds', strand: 'Phonemic awareness', prompt: 'Listen to the sounds, then say the whole word fast.', watch: 'a student who says the sounds back without joining them.' },
    segmentation: { name: 'Break it Down', strand: 'Phonemic awareness', prompt: 'Say the word, then tap and say each sound in order.', watch: 'a sound left out where two consonants meet, or an extra "uh" after a quick sound.' },
    counting: { name: 'Sound Counting', strand: 'Phonemic awareness', prompt: 'Say the word slowly and count how many sounds you hear.', watch: 'counting letters instead of sounds (sh, ch, th and ee are one sound each).' },
    manipulation: { name: 'Sound Swap', strand: 'Phonemic awareness', prompt: 'Say the word. Now change one sound to make a new word.', watch: 'Ask the student to say the original word aloud first before swapping the sound.' },
    mapping: { name: 'Sound Mapping', strand: 'Encoding (spelling)', prompt: 'Tap each sound in the word, then write the letters for each sound in its box.', watch: 'Digraphs and vowel teams share a single sound box.' },
    decoding: { name: 'Read the Word', strand: 'Decoding (reading)', prompt: 'Sound it out quietly, then read the whole word smoothly.', watch: 'Prompt the student to blend from left to right without guessing from the first letter.' },
    orthography: { name: 'Spell the Word', strand: 'Encoding (spelling)', prompt: 'Listen to the word, say each sound, and spell it.', watch: 'If a vowel spelling is missed, model the target sound-spelling pattern right away.' },
    missing_letter: { name: 'Missing Letter', strand: 'Encoding (spelling)', prompt: 'Say the word and fill in the missing letter or spelling.', watch: 'Have the student read the completed word aloud to verify the sound.' },
    word_scramble: { name: 'Word Scramble', strand: 'Encoding (spelling)', prompt: 'Say the sounds in order and put the letters together to build the word.', watch: 'Check left-to-right sound order before rearranging.' },
    spelling_bee: { name: 'Spelling Check', strand: 'Encoding (spelling)', prompt: 'Say the word, stretch its sounds, and write the spelling.', watch: 'Praise accurate sound-to-letter mapping even on tricky vowel teams.' },
    sound_sort: { name: 'Sound Sort', strand: 'Phonemic awareness', prompt: 'Say the word and listen closely to place it with the matching sound.', watch: 'Contrast easily confused pairs (such as /sh/ vs /ch/ or /f/ vs /v/) side by side.' },
    rhyming: { name: 'Rhyming', strand: 'Word parts', prompt: 'Say both words and listen to the ending sounds. Do they rhyme?', watch: 'Separate ending rhyme from shared starting sound.' },
    word_families: { name: 'Word Families', strand: 'Word parts', prompt: 'Read the ending pattern, then blend the beginning sound onto it.', watch: 'Keep the rime chunk intact rather than sounding out letter by letter.' },
    syllable_blending: { name: 'Blend Syllables', strand: 'Word parts', prompt: 'Listen to the word parts and put them together into one smooth word.', watch: 'Keep natural stress on the whole word.' },
    syllable_counting: { name: 'Count Syllables', strand: 'Word parts', prompt: 'Say the word and clap or tap each syllable (chin drops).', watch: 'Every syllable has one vowel sound.' },
    letter_tracing: { name: 'Letter Tracing', strand: 'Handwriting & letter-sound', prompt: 'Say the sound as you trace each letter cleanly from top to bottom.', watch: 'Pair each stroke with the pure sound rather than only the letter name.' },
    sentence_match: { name: 'Sentence Match', strand: 'Connected reading', prompt: 'Read the sentence and match it to the word or picture that fits.', watch: 'Check that the student reads the whole sentence rather than guessing from one word.' },
    read_sentence: { name: 'Read the Sentence', strand: 'Connected reading', prompt: 'Read the sentence smoothly and pause at the end.', watch: 'Model phrasing if the student reads word by word.' },
    read_passage: { name: 'Read the Passage', strand: 'Connected reading', prompt: 'Read aloud at a steady pace and listen for meaning.', watch: 'Note words that need decoding review before re-reading.' }
  });

  function diOwn(obj, key) { return !!(obj && Object.prototype.hasOwnProperty.call(obj, key)); }
  function diPhonemeGuideTip(label) {
    var k = String(label || '').trim().toLowerCase();
    var teachLines = root && root.AlloSoundTeachLines && root.AlloSoundTeachLines.LINES;
    var confusions = root && root.AlloSoundTeachLines && root.AlloSoundTeachLines.CONFUSIONS;
    var contrast = (diOwn(confusions, k) && Array.isArray(confusions[k]) && confusions[k][0]) ? String(confusions[k][0]).toLowerCase() : '';
    if (diOwn(teachLines, k) && teachLines[k]) {
      return { say: teachLines[k].say || '', key: teachLines[k].key || '', contrast: contrast };
    }
    var guide = root && root.AlloPhonemeBankData && root.AlloPhonemeBankData.PHONEME_GUIDE;
    var spellings = root && root.AlloPhonemeBankData && root.AlloPhonemeBankData.PHONEME_SPELLINGS;
    var keyWord = (diOwn(spellings, k) && spellings[k] && spellings[k].keyWord) ? spellings[k].keyWord : '';
    if (diOwn(guide, k) && guide[k]) {
      var ex = Array.isArray(guide[k].examples) && guide[k].examples[0] ? guide[k].examples[0] : (guide[k].example || guide[k].key || '');
      return { say: guide[k].tip || guide[k].say || '', key: keyWord || ex, contrast: contrast };
    }
    return { say: '', key: keyWord, contrast: contrast };
  }

  function diSoundsForWord(word, given) {
    var lower = String(word || '').trim().toLowerCase();
    var coreObj = (given && given.core) || (root && root.AlloWordSoundsCore) || null;
    var dictObj = (given && given.dictionary) || (root && root.AlloModules && root.AlloModules.WordSoundsPhonemes) || (root && root.WordSoundsPhonemes) || null;
    var raw = null;
    var estimated = false;
    // ownSounds: the teacher's own sounds by word, already read (buildDirectInstructionScriptModel); own: an object by word.
    var ownSounds = (given && given.ownSounds) || null;
    if (!ownSounds && given && given.own && typeof given.own === 'object') ownSounds = diResolveOwn(given.own, [lower]);
    if (ownSounds && diOwn(ownSounds, lower) && Array.isArray(ownSounds[lower]) && ownSounds[lower].length) raw = ownSounds[lower].slice();
    if ((!raw || !raw.length) && given) {
      var blkSrc = Array.isArray(given.blocks) ? given.blocks : (given.lesson && Array.isArray(given.lesson.blocks) ? given.lesson.blocks : null);
      if (blkSrc) {
        blkSrc.some(function (b) {
          return Array.isArray(b && b.items) && b.items.some(function (it) {
            if (!it || String(it.word || '').trim().toLowerCase() !== lower) return false;
            if (Array.isArray(it.phonemes) && it.phonemes.length) {
              raw = it.phonemes.map(function (p) { return String(p || '').trim().toLowerCase(); }).filter(Boolean);
              return raw.length > 0;
            }
            return false;
          });
        });
      }
    }
    if ((!raw || !raw.length) && coreObj && typeof coreObj.dictionarySounds === 'function') {
      try {
        var res = coreObj.dictionarySounds(word);
        if (res && Array.isArray(res.sounds) && res.sounds.length) {
          raw = res.sounds.map(function (p) { return typeof coreObj.phonemeLabel === 'function' ? coreObj.phonemeLabel(p, true) : String(p || ''); }).filter(Boolean);
        }
      } catch (_) {}
    }
    if ((!raw || !raw.length) && dictObj && typeof dictObj.lookup === 'function') {
      try {
        var hit = dictObj.lookup(lower);
        if (Array.isArray(hit) && hit.length && Array.isArray(hit[0])) {
          raw = hit[0].map(function (p) { return String(p || '').trim().toLowerCase(); }).filter(Boolean);
        }
      } catch (_) {}
    }
    if (!raw || !raw.length) {
      estimated = true;
      raw = wsEstimatePhonemes(word);
    }
    return { sounds: raw, estimated: estimated };
  }

  function diCvShape(sounds) {
    return (sounds || []).map(function (s) { return diOwn(DI_VOWELS, String(s || '').toLowerCase()) ? 'V' : 'C'; }).join('');
  }

  // 2026-12-07: everything the script prints is a fact about the word or about the built file, in words a teacher can
  // read aloud. A sound is written /sh/; the two labels that are not their own spelling get a key word.
  var DI_ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  var DI_NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  // /w/ and /y/ are glides: they cannot be held, and they are not stops either.
  var DI_GLIDES = Object.assign(Object.create(null), { w: 1, y: 1 });
  // What a miss is, by activity: one sound, a blend of the whole word, or saying each sound of the word.
  var DI_FIX_KIND = Object.assign(Object.create(null), {
    isolation: 'sound', sound_sort: 'sound',
    blending: 'blend', decoding: 'blend', syllable_blending: 'blend',
    segmentation: 'segment', counting: 'segment', mapping: 'segment', orthography: 'segment', spelling_bee: 'segment',
    missing_letter: 'segment', word_scramble: 'segment'
  });
  var DI_TALLY_BOXES = '[ + ] [ \u2212 ]';
  var DI_TALLY_KEY = 'Mark one box for each word: + right on the first try, \u2212 missed. Circle the \u2212 when the word is right after you go back to it.';
  var DI_TAGLINE = 'A Direct Instruction script: I do, we do, you do. Teach it before students open the file.';
  var DI_HOW_TO = 'Say the lines in quotes. My turn: you show it. Together: you and the student. Your turn: the student alone.';

  function diSlash(label) { return DI_FOCUS.soundLabel(label); }
  function diSoundRow(sounds) { return (sounds || []).map(diSlash).join(' '); }
  // Sounds said one at a time, as speech: "/b/ ... /r/ ... /i/ ... /j/".
  function diSpoken(sounds) { return (sounds || []).map(diSlash).join(' ... '); }
  function diCap(text) { var t = String(text == null ? '' : text); return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function diNumberWord(n) { return (n >= 0 && n < DI_NUMBER_WORDS.length) ? DI_NUMBER_WORDS[n] : String(n); }
  function diOrdinal(index) { return index >= 0 && index < DI_ORDINALS.length ? DI_ORDINALS[index] : (index + 1) + 'th'; }
  function diJoinNames(list) {
    var l = (list || []).filter(Boolean);
    if (l.length < 2) return l.join('');
    return l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
  }

  // How to say one sound in a list of sounds. Owner decision 2026-12-07: the script holds short vowels.
  function diArticulation(label) {
    var k = String(label || '').toLowerCase();
    if (diOwn(DI_GLIDES, k)) return 'Say it quickly and slide into the next sound.';
    if (diOwn(DI_CONTINUOUS, k)) return 'Hold it.';
    return 'Say it quickly. Do not add "uh".';
  }
  // The student tip for a sound, without advice that fights "Hold it" on the same line ("... and keep it short").
  function diTipForScript(label, tip) {
    var k = String(label || '').toLowerCase();
    var t = String(tip || '').replace(/\s+/g, ' ').trim();
    if (!t || !diOwn(DI_CONTINUOUS, k)) return t;
    t = t.replace(/,?\s*(?:and\s+)?keep (?:it|this (?:sound|vowel))(?: crisp and)? short\b/i, '')
      .replace(/\bshort,\s*/i, '')
      .replace(/\s+([.,])/g, '$1').replace(/\s+/g, ' ').trim();
    if (t && !/[.!?]$/.test(t)) t += '.';
    // Anything left that still says short, quick or crisp would contradict "Hold it": leave the tip out.
    if (/\b(?:short|quick|quickly|crisp|clip)\b/i.test(t)) return '';
    return t === '.' ? '' : t;
  }

  // The sound most often said instead of this one (packets_sound_teach_lines_en.js CONFUSIONS): one that is in this
  // list first, and for a short vowel another short vowel before a long one.
  function diUsualMixUp(label, inLesson) {
    var k = String(label || '').toLowerCase();
    var confusions = root && root.AlloSoundTeachLines && root.AlloSoundTeachLines.CONFUSIONS;
    var list = diOwn(confusions, k) && Array.isArray(confusions[k]) ? confusions[k].map(function (x) { return String(x || '').toLowerCase(); }).filter(Boolean) : [];
    if (!list.length) return '';
    var isShort = function (x) { return /^[aeiou]$/.test(x); };
    var rank = function (x) { return (inLesson && inLesson[x] ? 0 : 2) + (isShort(k) && !isShort(x) ? 1 : 0); };
    return list.map(function (x, i) { return { x: x, i: i }; })
      .sort(function (a, b) { return (rank(a.x) - rank(b.x)) || (a.i - b.i); })[0].x;
  }

  // Where in the word the sound is, in words: from the file's own item when there is one (the file says "last" and
  // "middle" only when it has those recordings, and an ordinal otherwise), else from the word's own sounds.
  function diPositionWord(index, total) {
    if (!(index >= 0)) return '';
    if (index === 0) return 'first';
    if (total > 1 && index === total - 1) return 'last';
    if (total === 3 && index === 1) return 'middle';
    return diOrdinal(index);
  }
  function diIsolationFact(w, blockItem, focusKey) {
    var sounds = (w && w.sounds) || [], n = sounds.length;
    var target = '', index = -1, word = '';
    if (blockItem && blockItem.target) {
      target = String(blockItem.target).trim().toLowerCase();
      var named = String(blockItem.positionName || (typeof blockItem.position === 'string' ? blockItem.position : '') || '').trim().toLowerCase();
      if (!/^(?:first|last|middle)$/.test(named)) named = '';
      if (Number.isInteger(blockItem.position) && blockItem.position >= 0) index = blockItem.position;
      else if (named === 'first') index = 0;
      else if (named === 'last') index = n - 1;
      else if (named === 'middle' && n === 3) index = 1;
      else if (sounds.indexOf(target) >= 0 && sounds.indexOf(target) === sounds.lastIndexOf(target)) index = sounds.indexOf(target);
      if (named) word = named;
      else if (Number.isInteger(blockItem.position)) word = index === 0 ? 'first' : diOrdinal(index);
      else word = diPositionWord(index, n);
    } else {
      index = focusKey ? sounds.indexOf(focusKey) : -1;
      if (index < 0) index = n ? 0 : -1;
      target = index >= 0 ? sounds[index] : '';
      word = diPositionWord(index, n);
    }
    return { target: target, index: index, word: word };
  }

  // One word's lines for one activity: my (My turn), together (Together), prompt (Your turn) and the row's answer.
  function diActLines(actId, w, bi, fact) {
    var W = w.word, C = diCap(W), spoken = diSpoken(w.sounds), nWord = diNumberWord(w.soundCount);
    var letters = String(W).toLowerCase().replace(/[^a-z]/g, '').split('').join(', ');
    var out = { my: '', together: '', prompt: '', answer: '' };
    if (actId === 'isolation') {
      var f = fact || diIsolationFact(w, bi, '');
      var T = diSlash(f.target), pos = f.word ? 'the ' + f.word + ' sound' : 'the sound';
      out.my = 'My turn. Listen: ' + W + '. ' + diCap(pos) + ' in ' + W + ' is ' + T + '.';
      out.together = 'Together. ' + C + '. What is ' + pos + '? ' + T + '.';
      out.prompt = 'Listen: ' + W + '. What is ' + pos + '?';
      out.answer = (f.word || 'sound') + ': ' + T;
    } else if (actId === 'blending') {
      out.my = 'My turn. Listen: ' + spoken + '. ' + C + '.';
      out.together = 'Together. ' + spoken + '. What word? ' + C + '.';
      out.prompt = 'Listen: ' + spoken + '. What word?';
    } else if (actId === 'segmentation') {
      out.my = 'My turn. ' + C + '. I say each sound: ' + spoken + '.';
      out.together = 'Together. ' + C + '. Say each sound with me: ' + spoken + '.';
      out.prompt = 'Say ' + W + '. Now say each sound in ' + W + '.';
    } else if (actId === 'counting') {
      var soundsWord = w.soundCount === 1 ? 'sound' : 'sounds';
      out.my = 'My turn. ' + C + '. ' + spoken + '. ' + diCap(nWord) + ' ' + soundsWord + '.';
      out.together = 'Together. ' + C + '. Count the sounds with me: ' + spoken + '. How many? ' + diCap(nWord) + '.';
      out.prompt = 'Say ' + W + ' slowly. How many sounds?';
      out.answer = count(w.soundCount, 'sound');
    } else if (actId === 'manipulation') {
      var swap = bi && (bi.answer || bi.newWord || bi.target);
      swap = swap ? String(swap) : '';
      var inst = bi && bi.instructionText ? String(bi.instructionText).replace(/\s+/g, ' ').trim() : '';
      if (inst) {
        out.my = 'My turn. ' + inst + (swap ? ' The new word is ' + swap + '.' : '');
        out.together = 'Together. ' + inst + (swap ? ' What word? ' + diCap(swap) + '.' : '');
        out.prompt = inst + ' What is the new word?';
      } else {
        out.my = swap ? 'My turn. ' + C + '. I change one sound. The new word is ' + swap + '.' : 'My turn. ' + C + '. I change one sound and say the new word.';
        out.together = 'Together. ' + C + '. Change one sound with me.' + (swap ? ' The new word is ' + swap + '.' : '');
        out.prompt = 'Say ' + W + '. Now change one sound to make a new word.';
      }
      out.answer = swap ? 'new word: ' + swap : '';
    } else if (actId === 'mapping') {
      out.my = 'My turn. ' + C + '. ' + spoken + '. I write the letters for each sound, one box for each sound.';
      out.together = 'Together. ' + C + '. Say each sound with me: ' + spoken + '. Now we write the letters for each sound.';
      out.prompt = 'Say ' + W + '. Tap each sound. Write the letters for each sound in its box.';
    } else if (actId === 'decoding') {
      out.my = 'My turn. I sound it out: ' + spoken + '. ' + C + '.';
      out.together = 'Together. Sound it out with me: ' + spoken + '. What word? ' + C + '.';
      out.prompt = 'Sound it out. What word?';
    } else if (actId === 'orthography' || actId === 'spelling_bee') {
      out.my = 'My turn. ' + C + '. I say each sound: ' + spoken + '. Then I spell it: ' + letters + '.';
      out.together = 'Together. ' + C + '. Say each sound with me: ' + spoken + '. Now spell it with me: ' + letters + '.';
      out.prompt = 'Say ' + W + '. Say each sound. Now spell it.';
    } else if (actId === 'missing_letter') {
      var gone = bi && bi.target ? String(bi.target) : '';
      out.my = 'My turn. ' + C + '. I say each sound: ' + spoken + '. ' + (gone ? 'The missing letter is ' + gone + '.' : 'I find the missing letter and read the word again.');
      out.together = 'Together. ' + C + '. Say each sound with me: ' + spoken + '. Which letter is missing?' + (gone ? ' ' + diCap(gone) + '.' : '');
      out.prompt = 'Say ' + W + '. Which letter is missing?';
      out.answer = gone ? 'missing letter: ' + gone : '';
    } else if (actId === 'word_scramble') {
      out.my = 'My turn. ' + C + '. I say each sound: ' + spoken + '. I put the letters in that order: ' + letters + '.';
      out.together = 'Together. ' + C + '. Say each sound with me: ' + spoken + '. Now put the letters in order with me.';
      out.prompt = 'Say ' + W + '. Put the letters in order to spell it.';
    } else if (actId === 'rhyming') {
      var rhyme = bi && bi.target ? String(bi.target) : '';
      out.my = rhyme ? 'My turn. ' + C + ' and ' + rhyme + ' rhyme. They sound the same at the end.' : 'My turn. ' + C + '. Words that rhyme sound the same at the end.';
      out.together = rhyme ? 'Together. ' + C + '. ' + diCap(rhyme) + '. Do they rhyme? Yes.' : 'Together. ' + C + '. Say a word that sounds the same at the end.';
      out.prompt = 'Listen: ' + W + '. Which word rhymes with ' + W + '?';
      out.answer = rhyme ? 'rhymes with ' + rhyme : '';
    } else if (actId === 'syllable_counting') {
      var parts = bi && Number(bi.count) > 0 ? Number(bi.count) : 0;
      var partsWord = parts === 1 ? 'part' : 'parts';
      out.my = parts ? 'My turn. ' + C + '. I clap each part. ' + diCap(diNumberWord(parts)) + ' ' + partsWord + '.' : 'My turn. ' + C + '. I clap each part and count.';
      out.together = 'Together. ' + C + '. Clap each part with me. How many parts?' + (parts ? ' ' + diCap(diNumberWord(parts)) + '.' : '');
      out.prompt = 'Say ' + W + '. Clap each part. How many parts?';
      out.answer = parts ? count(parts, 'part') : '';
    } else if (actId === 'syllable_blending') {
      var syl = bi && Array.isArray(bi.syllables) && bi.syllables.length > 1 ? bi.syllables.map(String) : null;
      var said = syl ? syl.join(' ... ') : '';
      out.my = syl ? 'My turn. Listen: ' + said + '. ' + C + '.' : 'My turn. I say the parts, then the whole word: ' + W + '.';
      out.together = syl ? 'Together. ' + diCap(said) + '. What word? ' + C + '.' : 'Together. Say the parts with me, then the whole word: ' + W + '.';
      out.prompt = syl ? 'Listen: ' + said + '. What word?' : 'Listen to the parts. What word?';
      out.answer = syl ? syl.join(' \u00b7 ') : '';
    } else if (actId === 'word_families') {
      var rime = bi && bi.rime ? String(bi.rime).replace(/^-/, '') : '';
      var family = bi && bi.target ? String(bi.target) : '';
      var kin = family ? family.split(',')[0].trim() : '';
      out.my = rime && kin ? 'My turn. ' + C + ' ends with ' + rime + '. ' + diCap(kin) + ' ends with ' + rime + ' too.' : 'My turn. ' + C + '. I listen to how the word ends.';
      out.together = 'Together. ' + C + '. Which words end the same way?' + (family ? ' ' + diCap(family) + '.' : '');
      out.prompt = 'Listen: ' + W + '. Which words end the same way as ' + W + '?';
      out.answer = family ? 'same ending: ' + family : '';
    } else if (actId === 'sound_sort') {
      var sortSound = bi && bi.sound ? diSlash(bi.sound) : diSlash(w.sounds[0] || '');
      var where = bi && bi.mode === 'last' ? 'end' : 'start';
      var members = bi && bi.target ? String(bi.target) : '';
      out.my = 'My turn. ' + C + ' has ' + sortSound + ' at the ' + where + '.' + (members ? ' ' + diCap(members.split(',')[0].trim()) + ' has ' + sortSound + ' at the ' + where + ' too.' : '');
      out.together = 'Together. Which words have ' + sortSound + ' at the ' + where + '?' + (members ? ' ' + diCap(members) + '.' : '');
      out.prompt = 'Which words have ' + sortSound + ' at the ' + where + ', like ' + W + '?';
      out.answer = members ? sortSound + ' at the ' + where + ': ' + members : '';
    } else if (actId === 'letter_tracing') {
      var letter = bi && bi.letter ? String(bi.letter) : '';
      out.my = letter ? 'My turn. ' + C + ' starts with the letter ' + letter + '. I trace ' + letter + ' from the top.' : 'My turn. I trace the first letter of ' + W + ' from the top.';
      out.together = letter ? 'Together. Trace ' + letter + ' with me, from the top.' : 'Together. Trace the first letter of ' + W + ' with me.';
      out.prompt = letter ? 'Trace the letter ' + letter + '.' : 'Trace the first letter of ' + W + '.';
      out.answer = letter ? 'letter: ' + letter : '';
    } else if (actId === 'read_sentence' || actId === 'sentence_match' || actId === 'read_passage') {
      var sentence = bi && bi.sentence ? String(bi.sentence).slice(0, 120) : '';
      out.my = sentence ? 'My turn. I read the whole sentence: "' + sentence + '"' : 'My turn. I read the whole sentence, then I look for ' + W + '.';
      out.together = sentence ? 'Together. Read it with me: "' + sentence + '"' : 'Together. Read the sentence with me.';
      out.prompt = 'Read the sentence. Then choose what fits.';
      out.answer = sentence ? '"' + sentence + '"' : '';
    } else {
      out.my = 'My turn. Watch me do this one: ' + W + '.';
      out.together = 'Together. Do ' + W + ' with me.';
      out.prompt = (diOwn(DI_ACT_META, actId) && DI_ACT_META[actId].prompt) || 'Your turn.';
    }
    return out;
  }

  // A teacher's own sounds for these words: an object by word (the bundle passes one), or a function. The maker's own
  // function answers later (a Promise): the page view asks it itself and draws again (openDirectInstructionScript).
  function diOwnSoundsOf(entry) {
    if (!entry || typeof entry !== 'object') return null;
    var list = entry.sounds && Array.isArray(entry.sounds.sounds) ? entry.sounds.sounds
      : (Array.isArray(entry.sounds) ? entry.sounds : (Array.isArray(entry.phonemes) ? entry.phonemes : null));
    if (!list) return null;
    var clean = list.map(function (p) { return String(p == null ? '' : p).trim().toLowerCase(); }).filter(Boolean);
    return clean.length ? clean : null;
  }
  function diResolveOwn(own, words) {
    var out = Object.create(null), any = false;
    var take = function (word, entry) {
      var sounds = diOwnSoundsOf(entry);
      if (sounds) { out[String(word).trim().toLowerCase()] = sounds; any = true; }
    };
    if (own && typeof own === 'object') {
      Object.keys(own).forEach(function (word) { take(word, own[word]); });
    } else if (typeof own === 'function') {
      var all = null;
      try { all = own(words.slice()); } catch (_) { all = null; }
      if (all && typeof all.then === 'function') {
        try { all.then(null, function () {}); } catch (_) {}
      } else if (all && typeof all === 'object' && !Array.isArray(all)) {
        Object.keys(all).forEach(function (word) { take(word, all[word]); });
      } else {
        words.forEach(function (word) {
          var one = null;
          try { one = own(word); } catch (_) { one = null; }
          if (one && typeof one.then !== 'function') take(word, one);
        });
      }
    }
    return any ? out : null;
  }

  // BEGIN GENERATED WORD SOUNDS TEACHING FOCUS (edit word_sounds_teaching_focus.js, then run dev-tools/sync_word_sounds_teaching_focus.cjs)
// What a Word Sounds lesson is about, which words to teach first, and how a sound is written for a teacher.
// One rule for the main app's lesson script and the Packets Teacher script (word_sounds_teaching_focus.js).
function createWordSoundsTeachingFocus() {
  var own = function (obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); };
  // Vowel sounds: the app's sound labels, plus the vowel-team spellings a spelling estimate gives.
  var VOWEL_KEYS = Object.create(null);
  'a e i o u ay ee ie oa oo oo_short oy ow aw ar or er ir ur air ear ure schwa ou ai ea oi au ei ey ew oe ue igh'
    .split(' ').forEach(function (key) { VOWEL_KEYS[key] = true; });
  // The three sound labels that are not their own spelling, in words a teacher can read aloud.
  var SPOKEN = { oo_short: '/oo/ (as in book)', dh: '/th/ (as in this)', schwa: '/uh/' };
  function soundLabel(sound) {
    var key = String(sound == null ? '' : sound).trim().toLowerCase();
    return own(SPOKEN, key) ? SPOKEN[key] : '/' + key + '/';
  }
  // Written label -> sound label, for a page that plays a sound when its written label is pressed.
  function labelKeys() {
    var out = {};
    Object.keys(SPOKEN).forEach(function (key) { out[SPOKEN[key]] = key; });
    return out;
  }
  function isVowelSound(sound) { return !!VOWEL_KEYS[String(sound == null ? '' : sound)]; }
  // words: [{ sounds: [sound label], spellings: [letters] (optional, one for each sound, '' when not known),
  //           pattern: [true|false] (optional, one for each sound) }]
  // A sound carries a pattern in a word when it is a vowel, a two-letter sound (sh, ng) or spelled with more than one
  // letter (ck, ll, kn). A caller that classifies its own notation says so in pattern.
  // A focus sound carries a pattern in a third of the words, and in at least two. The sound decides: its spellings
  // are listed, they do not split the count.
  // options.chosenSound: the sound the words were picked for. When a word has it, it is the only focus.
  // Returns focus sounds (most words first), and the word order to teach in: most focus sounds first, then fewest
  // sounds, then list order. order holds positions in words.
  function plan(words, options) {
    var list = Array.isArray(words) ? words : [];
    var opts = options || {};
    var floor = Math.max(2, Math.ceil(list.length * 0.34));
    var stats = Object.create(null), keys = [];
    var soundsOf = function (w) { return (w && Array.isArray(w.sounds)) ? w.sounds : []; };
    list.forEach(function (w) {
      var seen = Object.create(null), seenPattern = Object.create(null), seenSpelling = Object.create(null);
      soundsOf(w).forEach(function (sound, j) {
        var key = String(sound == null ? '' : sound);
        if (!key) return;
        if (!stats[key]) { stats[key] = { sound: key, wordCount: 0, patternCount: 0, spellings: Object.create(null), spelled: [] }; keys.push(key); }
        var st = stats[key];
        if (!seen[key]) { seen[key] = true; st.wordCount++; }
        var letters = (w.spellings && typeof w.spellings[j] === 'string') ? w.spellings[j] : '';
        var carries = Array.isArray(w.pattern) ? !!w.pattern[j]
          : (isVowelSound(key) || key.length > 1 || letters.replace(/_/g, '').length > 1);
        if (!carries) return;
        if (!seenPattern[key]) { seenPattern[key] = true; st.patternCount++; }
        if (!letters || seenSpelling[key + ' ' + letters]) return;
        seenSpelling[key + ' ' + letters] = true;
        if (!st.spellings[letters]) { st.spellings[letters] = 0; st.spelled.push(letters); }
        st.spellings[letters]++;
      });
    });
    var chosen = String(opts.chosenSound == null ? '' : opts.chosenSound);
    if (chosen && !stats[chosen]) chosen = '';
    var focusKeys = chosen ? [chosen] : keys.filter(function (key) { return stats[key].patternCount >= floor; })
      .sort(function (a, b) { return (stats[b].patternCount - stats[a].patternCount) || (a < b ? -1 : (a > b ? 1 : 0)); });
    var isFocus = Object.create(null);
    focusKeys.forEach(function (key) { isFocus[key] = true; });
    var order = list.map(function (w, i) {
      var sounds = soundsOf(w);
      return { i: i, count: sounds.length, score: sounds.filter(function (sound) { return !!isFocus[String(sound == null ? '' : sound)]; }).length };
    }).sort(function (a, b) { return (b.score - a.score) || (a.count - b.count) || (a.i - b.i); })
      .map(function (row) { return row.i; });
    var focus = focusKeys.map(function (key) {
      var st = stats[key];
      return {
        sound: key,
        wordCount: st.wordCount,
        spellings: st.spelled.slice().sort(function (a, b) { return (st.spellings[b] - st.spellings[a]) || (a < b ? -1 : (a > b ? 1 : 0)); })
          .map(function (letters) { return { letters: letters, wordCount: st.spellings[letters] }; })
      };
    });
    return { floor: floor, focusKeys: focusKeys, focus: focus, order: order };
  }
  return { plan: plan, soundLabel: soundLabel, labelKeys: labelKeys, isVowelSound: isVowelSound };
}
// END GENERATED WORD SOUNDS TEACHING FOCUS
  var DI_FOCUS = createWordSoundsTeachingFocus();

  // The letters that spell each sound of a word, when the page's sound core can match them ('' where it cannot).
  // A silent e belongs to its vowel: the a of cake is a_e, and its k is k.
  function diSpellings(entry, coreObj) {
    if (!coreObj || typeof coreObj.alignGraphemes !== 'function' || entry.estimated) return null;
    var chunks = null;
    try { chunks = coreObj.alignGraphemes(entry.word, entry.sounds); } catch (_) { chunks = null; }
    if (!Array.isArray(chunks)) return null;
    var out = entry.sounds.map(function () { return ''; });
    chunks.forEach(function (chunk, at) {
      if (!chunk || chunk.size !== 1 || !(chunk.start >= 0) || chunk.start >= out.length) return;
      var letters = String(chunk.text || '');
      if (chunk.silentE) letters = letters.slice(0, -1);
      var after = chunks[at + 1];
      if (letters.length === 1 && after && after.silentE && DI_FOCUS.isVowelSound(entry.sounds[chunk.start])) letters += '_e';
      out[chunk.start] = letters;
    });
    return out;
  }
  // What the lesson is about and which words to teach first: the rule the main app's lesson script uses too
  // (word_sounds_teaching_focus.js, embedded above). A sound the teacher picked the words for comes before any of it.
  function diTeachingPlan(analyzed, chosenSound, given) {
    var coreObj = (given && given.core) || (root && root.AlloWordSoundsCore) || null;
    var plan = DI_FOCUS.plan(analyzed.map(function (entry) {
      return { sounds: entry.sounds, spellings: diSpellings(entry, coreObj) };
    }), { chosenSound: chosenSound });
    return { focusKeys: plan.focusKeys.slice(0, 3), order: plan.order.map(function (i) { return analyzed[i].word; }), source: 'shared' };
  }

  function buildDirectInstructionScriptModel(given) {
    var s = given || {};
    var isCheckMode = s.helpMode === 'check' || s.mode === 'probe';
    var words = cleanWords(s.words || []);
    var rawActs = Array.isArray(s.activities) && s.activities.length
      ? s.activities.filter(function (a) { return typeof a === 'string' && a.trim(); })
      : ['isolation', 'blending'];
    var title = String(s.title || 'Word Sounds Practice').trim();
    var lowerOf = function (word) { return String(word == null ? '' : word).trim().toLowerCase(); };
    if (!words.length) {
      // No words: one honest line, not a script with holes in it.
      return {
        title: 'Teacher script', tagline: DI_TAGLINE, howTo: '', notice: WS_KEY_NOTICE,
        packetTitle: title, subtitle: 'No words yet', objective: '', longNote: '',
        empty: true, emptyMessage: TEXT.nothing,
        estimatedMinutes: 0, helpMode: String(s.helpMode || 'standard'), dynamicFormat: String(s.dynamicFormat || 'graduated'),
        isCheckMode: isCheckMode, focusSound: '', focusSounds: [], analysisSource: '', l1Note: null, followUp: null,
        sections: [], wordList: [], caveats: []
      };
    }
    // The built file's questions by activity, in the file's order. No file built: each activity lists every word.
    var blkList = Array.isArray(s.blocks) ? s.blocks : (s.lesson && Array.isArray(s.lesson.blocks) ? s.lesson.blocks : []);
    var blockItems = Object.create(null);
    blkList.forEach(function (blk) {
      if (!blk || typeof blk.activity !== 'string' || !Array.isArray(blk.items)) return;
      if (!diOwn(blockItems, blk.activity)) blockItems[blk.activity] = [];
      blk.items.forEach(function (it) { if (it && it.word) blockItems[blk.activity].push(it); });
    });
    var hasBuilt = Object.keys(blockItems).some(function (id) { return blockItems[id].length > 0; });
    var soundSource = Object.assign({}, s, { ownSounds: diResolveOwn(s.own, words), own: null });
    var analyzedByWord = Object.create(null);
    var coreObjForAlign = (s && s.core) || (root && root.AlloWordSoundsCore) || null;
    var analyzeOne = function (w) {
      var key = lowerOf(w);
      if (diOwn(analyzedByWord, key)) return analyzedByWord[key];
      var info = diSoundsForWord(w, soundSource);
      var row = {
        word: String(w).trim(),
        sounds: info.sounds,
        soundCount: info.sounds.length,
        shape: diCvShape(info.sounds),
        estimated: info.estimated
      };
      row.spellings = diSpellings(row, coreObjForAlign);
      analyzedByWord[key] = row;
      return row;
    };
    var analyzed = words.map(analyzeOne);
    // The sound the words were picked for (the maker's choice, or a #sound= link). It only counts when a word has it.
    var chosenSound = String(s.sound || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    if (chosenSound && !analyzed.some(function (entry) { return entry.sounds.indexOf(chosenSound) >= 0; })) chosenSound = '';
    // Sound frequency map for warm-up and focus selection.
    var soundMap = Object.create(null);
    analyzed.forEach(function (entry) {
      var seenInWord = Object.create(null);
      entry.sounds.forEach(function (snd, idx) {
        var k = String(snd || '').toLowerCase();
        if (!k) return;
        if (!soundMap[k]) soundMap[k] = { sound: k, wordCount: 0, positions: Object.create(null), words: [] };
        var pos = idx === 0 ? 'start' : (idx === entry.sounds.length - 1 ? 'end' : 'middle');
        soundMap[k].positions[pos] = true;
        if (!seenInWord[k]) {
          seenInWord[k] = true;
          soundMap[k].wordCount++;
          if (soundMap[k].words.length < 4) soundMap[k].words.push(entry.word);
        }
      });
    });
    var allSounds = Object.keys(soundMap).map(function (k) {
      var row = soundMap[k];
      var tip = diPhonemeGuideTip(k);
      return {
        sound: k,
        wordCount: row.wordCount,
        positions: Object.keys(row.positions),
        words: row.words,
        continuous: diOwn(DI_CONTINUOUS, k),
        articulation: diArticulation(k),
        tip: diTipForScript(k, tip.say),
        keyWord: tip.key,
        contrast: diUsualMixUp(k, soundMap)
      };
    });
    // One analysis decides the focus sounds and the order words are taught in (see diTeachingPlan).
    var plan = diTeachingPlan(analyzed, chosenSound, s);
    var focusKeys = plan.focusKeys.slice();
    var focusRank = function (sound) { var at = focusKeys.indexOf(sound); return at < 0 ? focusKeys.length : at; };
    allSounds.sort(function (a, b) {
      return (focusRank(a.sound) - focusRank(b.sound)) || (b.wordCount - a.wordCount) || (a.sound < b.sound ? -1 : 1);
    });
    var warmupSounds = allSounds.slice(0, 5);
    var planIndex = Object.create(null);
    plan.order.forEach(function (word, i) { var key = lowerOf(word); if (!diOwn(planIndex, key)) planIndex[key] = i; });
    var estimatedWords = analyzed.filter(function (w) { return w.estimated; }).map(function (w) { return w.word; });

    // Optional L1 transfer watch-outs (teacher lens only, zero deficit framing).
    var l1Code = String(s.l1Lang || (Array.isArray(s.homeLanguages) && s.homeLanguages[0]) || '').trim().toLowerCase();
    var l1Mod = root && root.AlloPacketL1Phonology;
    var l1Note = null;
    if (l1Code && l1Mod && typeof l1Mod.getLanguage === 'function') {
      var prof = l1Mod.getLanguage(l1Code);
      if (prof) {
        var matchedPatterns = [];
        var lessonSoundSet = Object.create(null);
        allSounds.forEach(function (x) { lessonSoundSet[x.sound] = true; });
        (prof.patterns || []).forEach(function (pat) {
          // Only the pattern's own sounds count: a contrast partner (the /o/ of "cat / cot") is not in this list.
          var patPool = Array.isArray(pat.sounds) ? pat.sounds : [];
          var hits = patPool.filter(function (snd) { return !!lessonSoundSet[String(snd || '').toLowerCase()]; });
          if (hits.length) {
            matchedPatterns.push({
              label: pat.label,
              examplePair: pat.examplePair || '',
              note: pat.note || ''
            });
          }
        });
        // No note at all when none of the list's sounds has one (a box saying "all shared" would be a guess).
        if (matchedPatterns.length) l1Note = {
          code: prof.code,
          name: prof.name,
          nativeName: prof.nativeName || '',
          patterns: matchedPatterns.slice(0, 4),
          guardrail: 'Transfer from the home language is expected and is not a sign of a disability.'
        };
      }
    }

    var sections = [];
    sections.push({
      id: 'warmup',
      title: '1. Sound warm-up',
      minutes: 2,
      intent: 'Say each sound before the words. Say again any sound the student is slow on.',
      teacherSays: [
        'We are warming up our sounds. When I point, say the sound.',
        'My turn first: ' + diSlash(warmupSounds[0].sound) + '.',
        'Your turn.'
      ],
      items: warmupSounds.map(function (p) {
        return {
          primary: diSlash(p.sound),
          soundKey: p.sound,
          secondary: p.articulation + (p.tip ? ' ' + p.tip : '') + (p.keyWord ? '  \u00b7  like ' + p.keyWord : '') + (p.contrast ? '  \u00b7  contrast with ' + diSlash(p.contrast) : '')
        };
      })
    });

    // 2026-12-07: one part for each activity in the file, each with its own My turn, Together and Your turn lines
    // and only the words the file has for it.
    var lessonObj = s.lesson && typeof s.lesson === 'object' ? s.lesson : null;
    var transferPool = lessonObj && lessonObj.transferPool && typeof lessonObj.transferPool === 'object' ? lessonObj.transferPool
      : (s.transferPool && typeof s.transferPool === 'object' ? s.transferPool : null);
    // The file teaches on a miss only in these activities.
    var teachableInFile = rawActs.some(function (a) { return a === 'isolation' || a === 'segmentation' || a === 'blending' || a === 'manipulation'; });
    var actRuns = rawActs.map(function (actId) {
      var meta = (diOwn(DI_ACT_META, actId) && DI_ACT_META[actId]) || { name: actId, strand: 'Phonemic awareness', prompt: 'Your turn.', watch: '' };
      var fileItems = diOwn(blockItems, actId) && blockItems[actId].length ? blockItems[actId] : null;
      var rows = fileItems
        ? fileItems.map(function (it) { return { w: analyzeOne(it.word), bi: it }; })
        : analyzed.map(function (w) { return { w: w, bi: null }; });
      var inFile = Object.create(null);
      rows.forEach(function (r) {
        r.key = lowerOf(r.w.word);
        inFile[r.key] = true;
        r.fact = actId === 'isolation' ? diIsolationFact(r.w, r.bi, chosenSound) : null;
        r.lines = diActLines(actId, r.w, r.bi, r.fact);
        r.hasFocus = !!chosenSound && r.w.sounds.indexOf(chosenSound) >= 0;
        r.asksFocus = r.hasFocus && (r.fact ? r.fact.target === chosenSound : true);
      });
      var leftOut = fileItems ? analyzed.filter(function (w) { return !inFile[lowerOf(w.word)]; }).map(function (w) { return w.word; }) : [];
      // The words to show first: where the file asks for the picked sound, then words that have it, then the plan's order.
      var seenWord = Object.create(null);
      var teachRows = rows.filter(function (r) { if (seenWord[r.key]) return false; seenWord[r.key] = true; return true; })
        .map(function (r, i) { return { r: r, i: i, score: (r.asksFocus ? 2 : 0) + (r.hasFocus ? 1 : 0), plan: diOwn(planIndex, r.key) ? planIndex[r.key] : 99999 }; })
        .sort(function (a, b) { return (b.score - a.score) || (a.plan - b.plan) || (a.i - b.i); })
        .map(function (x) { return x.r; });
      var myRows = teachRows.slice(0, 2);
      var withRows = teachRows.length >= 4 ? teachRows.slice(2, 4) : (teachRows.length === 3 ? [teachRows[2], teachRows[0]] : teachRows.slice(0, 2));
      // With a picked sound, the line shown is about that sound, even where the file asks this word for another one.
      var teachLine = function (r, which) {
        if (actId === 'isolation' && r.hasFocus && !r.asksFocus) return diActLines(actId, r.w, null, diIsolationFact(r.w, null, chosenSound))[which];
        return r.lines[which];
      };
      var promptLines = [];
      if (actId === 'isolation') {
        // One spoken question for each position the file asks for, so no question sits above rows it does not fit.
        var groupKeys = [], firstOfGroup = Object.create(null);
        rows.forEach(function (r) {
          var gk = r.fact.word || 'sound';
          if (!diOwn(firstOfGroup, gk)) { firstOfGroup[gk] = r; groupKeys.push(gk); }
        });
        var groupRank = function (gk) { return gk === 'first' ? 0 : (gk === 'middle' ? 50 : (gk === 'last' ? 99 : (DI_ORDINALS.indexOf(gk) >= 0 ? DI_ORDINALS.indexOf(gk) : 60))); };
        groupKeys = groupKeys.map(function (gk, i) { return { gk: gk, i: i }; })
          .sort(function (a, b) { return (groupRank(a.gk) - groupRank(b.gk)) || (a.i - b.i); })
          .map(function (x) { return x.gk; });
        groupKeys.forEach(function (gk) {
          promptLines.push({ cue: groupKeys.length > 1 ? 'Rows labeled "' + gk + '"' : '', say: firstOfGroup[gk].lines.prompt });
        });
      } else if (rows.length) {
        promptLines.push({ cue: '', say: rows[0].lines.prompt });
      }
      // A row is labeled My turn or Together only when its own question is the one that was shown. A word shown for the
      // picked sound, where the file asks it for another sound, stays unmarked: that question is new to the student.
      var shownAsAsked = function (r) { return !(actId === 'isolation' && r.hasFocus && !r.asksFocus); };
      var mySet = Object.create(null), withSet = Object.create(null);
      myRows.forEach(function (r) { if (shownAsAsked(r)) mySet[r.key] = true; });
      withRows.forEach(function (r) { if (shownAsAsked(r)) withSet[r.key] = true; });
      var minutes = 3 + Math.max(1, Math.ceil(rows.length * 0.5));
      var intent = fileItems
        ? 'The file has ' + count(rows.length, 'word') + ' for this activity.' + (leftOut.length ? ' Not in the file here: ' + leftOut.join(', ') + '.' : '')
        : '';
      return {
        actId: actId, meta: meta, rows: rows, myRows: myRows, withRows: withRows, minutes: minutes,
        section: {
          id: 'test_' + actId,
          kind: 'activity',
          activity: actId,
          name: meta.name,
          minutes: minutes,
          strand: meta.strand,
          intent: intent,
          turns: [
            { label: 'My turn', note: 'The student listens. No answer yet.', lines: myRows.map(function (r) { return { cue: '', say: teachLine(r, 'my') }; }) },
            { label: 'Together', note: 'Say it with the student. Then say it again with your voice quiet.', lines: withRows.map(function (r) { return { cue: '', say: teachLine(r, 'together') }; }) },
            { label: 'Your turn', note: (actId === 'blending' || actId === 'syllable_blending' ? 'Say the parts on each row one at a time. Do not say the word first.' : 'One word at a time. Wait for the answer.'), lines: promptLines }
          ],
          teacherDoes: meta.watch ? ['Watch for: ' + meta.watch] : [],
          showTally: true,
          tallyKey: DI_TALLY_KEY,
          items: rows.map(function (r) {
            var bits = [diSoundRow(r.w.sounds)];
            if (/^(mapping|decoding|orthography|missing_letter|spelling_bee|word_scramble)$/.test(actId)
              && Array.isArray(r.w.spellings) && r.w.spellings.length === r.w.sounds.length && r.w.spellings.every(Boolean)) {
              bits.push('letters: ' + r.w.spellings.join(' \u00b7 '));
            }
            if (r.lines.answer) bits.push(r.lines.answer);
            if (r.w.estimated) bits.push('sounds estimated');
            var tag = mySet[r.key] ? 'My turn' : (withSet[r.key] ? 'Together' : '');
            return { primary: r.w.word, wordKey: r.key, secondary: bits.join('  \u00b7  ') + (tag ? ' [' + tag + ']' : ''), tag: tag };
          })
        }
      };
    });
    actRuns.forEach(function (run, idx) {
      run.section.title = (idx + 2) + '. ' + run.meta.name;
      sections.push(run.section);
    });

    // What the file itself does on a miss, in the names the maker uses.
    var helpMode = String(s.helpMode || 'standard');
    var bridgeNotes = [];
    var learnLine = 'a teaching moment ("Let\'s learn this sound.")';
    if (isCheckMode) {
      bridgeNotes.push('Check mode: the file gives no help and one try. Do not teach these exact words before the Check.');
    } else if ((helpMode === 'dynamic' || helpMode === 'practice' || helpMode === 'custom') && !teachableInFile) {
      bridgeNotes.push('What the file does: the teaching moment works with Find Sounds, Blend Sounds and Break it Down. None of them is in this file, so the file does not teach on a miss.');
    } else if (helpMode === 'dynamic' && s.dynamicFormat === 'sandwich') {
      bridgeNotes.push('What the file does (Dynamic check: Try, teach, try again): first a short round, with one try and no help. Then it teaches the most-missed sounds with ' + learnLine + '. Then the student tries again with new words.');
    } else if (helpMode === 'dynamic') {
      bridgeNotes.push('What the file does (Dynamic check: Help as they go): no help at first. On a miss it gives step-by-step help. If the student still needs it, it gives ' + learnLine + ', then follow-up items with new words.');
    } else if (helpMode === 'practice') {
      var fadeAfter = Number(s.helpFadeAfter || (s.lesson && s.lesson.helpPlan && s.lesson.helpPlan.fadeAfter) || 0);
      bridgeNotes.push(fadeAfter > 0
        ? ('What the file does (Guided practice): it shows how before the first ' + count(fadeAfter, 'word') + ' of each activity, then lets the student try alone. On a miss it gives step-by-step help and ' + learnLine + ', then follow-up items with new words.')
        : ('What the file does (Guided practice): it shows how before each word. On a miss it gives step-by-step help and ' + learnLine + ', then follow-up items with new words.'));
    } else if (helpMode === 'custom') {
      bridgeNotes.push('What the file does (Choose myself): the help you chose in the maker.' + (transferPool ? ' On a miss it can also give ' + learnLine + ' and follow-up items with new words.' : ''));
    } else {
      bridgeNotes.push('What the file does (Standard practice): two tries for each word, then it shows the answer.');
    }
    // 2026-12-07 (round 3): a miss in Blend Sounds or Break it Down is taught as a whole word and followed up in
    // that activity. Said only when this file carries such follow-up questions (the pool says so).
    if (transferPool && !isCheckMode && teachableInFile && (helpMode === 'dynamic' || helpMode === 'practice' || helpMode === 'custom')) {
      var wholeWord = { blending: false, segmentation: false };
      Object.keys(transferPool).forEach(function (k) {
        (Array.isArray(transferPool[k]) ? transferPool[k] : []).forEach(function (c) {
          if (c && Object.prototype.hasOwnProperty.call(wholeWord, c.forActivity)) wholeWord[c.forActivity] = true;
        });
      });
      var wholeNames = (wholeWord.blending ? ['Blend Sounds'] : []).concat(wholeWord.segmentation ? ['Break it Down'] : []);
      if (wholeNames.length) {
        bridgeNotes.push('A miss in ' + wholeNames.join(' or ') + ' is taught with the whole word ('
          + (wholeWord.blending ? 'each sound, then the word' : '') + (wholeWord.blending && wholeWord.segmentation ? '; ' : '')
          + (wholeWord.segmentation ? 'the word, then each sound' : '') + '), and its follow-up items are in '
          + (wholeNames.length > 1 ? 'the same activity' : wholeNames[0]) + ', with the follow-up words below.');
      }
    }

    // Fixing a miss, filled in: the sound these words were picked for (or the list's main sound) and the sound most
    // often said instead; for a word-level activity, the whole word is shown again, done together, then asked alone.
    var fixGroups = [];
    var fixByKind = Object.create(null);
    var fixSound = chosenSound || focusKeys[0] || '';
    var linkConfused = String(s.confused || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    if (!/^[a-z_]{1,10}$/.test(linkConfused)) linkConfused = '';
    actRuns.forEach(function (run) {
      var kind = diOwn(DI_FIX_KIND, run.actId) ? DI_FIX_KIND[run.actId] : 'other';
      if (diOwn(fixByKind, kind)) { fixByKind[kind].names.push(run.meta.name); return; }
      var ex = run.myRows[0] || run.rows[0] || null;
      var group = { kind: kind, names: [run.meta.name], label: '', example: '', steps: [] };
      if (kind === 'sound') {
        var snd = fixSound || (ex && ex.fact && ex.fact.target) || (ex && ex.w.sounds[0]) || '';
        var F = diSlash(snd);
        var mix = linkConfused && linkConfused !== snd ? linkConfused : diUsualMixUp(snd, soundMap);
        group.example = chosenSound
          ? 'Shown with ' + F + ', the sound these words were picked for. For another sound, say that sound.'
          : 'Shown with ' + F + '. Say the sound the student missed.';
        group.steps.push({ step: 'My turn', say: 'My turn. That sound is ' + F + '. Listen: ' + F + '.', note: 'Say it right away, in a calm voice.' });
        if (mix && mix !== snd) {
          group.steps.push({ step: 'Both sounds', say: 'Listen to both: ' + F + ' ... ' + diSlash(mix) + '. This one is ' + F + '.',
            note: linkConfused && linkConfused === mix ? 'The student picked ' + diSlash(mix) + ' last time.' : 'Use this when the student says ' + diSlash(mix) + '. That is the usual mix-up.' });
        }
        group.steps.push({ step: 'Together', say: 'Say it with me: ' + F + '.', note: 'Once or twice, until it is firm.' });
        group.steps.push({ step: 'Your turn', say: 'Your turn. What sound?', note: 'The student says it alone.' });
      } else if (kind === 'blend' && ex) {
        var exSpoken = run.actId === 'syllable_blending' && ex.bi && Array.isArray(ex.bi.syllables) && ex.bi.syllables.length > 1
          ? ex.bi.syllables.join(' ... ') : diSpoken(ex.w.sounds);
        group.example = 'Shown with ' + ex.w.word + '. Use the word the student missed.';
        group.steps.push({ step: 'My turn', say: 'My turn. Listen: ' + exSpoken + '. ' + diCap(ex.w.word) + '.', note: 'Say the parts, then the whole word, yourself.' });
        group.steps.push({ step: 'Together', say: 'Say it with me: ' + exSpoken + '. ' + diCap(ex.w.word) + '.', note: 'Once or twice, until it is firm.' });
        group.steps.push({ step: 'Your turn', say: 'Your turn. ' + diCap(exSpoken) + '. What word?', note: 'The student does it alone.' });
      } else if (kind === 'segment' && ex) {
        group.example = 'Shown with ' + ex.w.word + '. Use the word the student missed.';
        group.steps.push({ step: 'My turn', say: 'My turn. ' + diCap(ex.w.word) + '. ' + diSpoken(ex.w.sounds) + '.', note: 'Say the word, then each sound, yourself.' });
        group.steps.push({ step: 'Together', say: 'Say each sound with me: ' + diSpoken(ex.w.sounds) + '.', note: 'Once or twice, until it is firm.' });
        group.steps.push({ step: 'Your turn', say: 'Your turn. Say each sound in ' + ex.w.word + '.', note: 'The student does it alone.' });
      } else {
        group.steps.push({ step: 'My turn', say: 'My turn. Watch me do this one.', note: 'Do the whole question yourself, out loud.' });
        group.steps.push({ step: 'Together', say: 'Do it with me.', note: 'Once or twice, until it is firm.' });
        group.steps.push({ step: 'Your turn', say: 'Your turn.', note: 'The student does it alone.' });
      }
      fixByKind[kind] = group;
      fixGroups.push(group);
    });
    fixGroups.forEach(function (group) {
      group.label = (group.kind === 'sound' ? 'A missed sound' : (group.kind === 'blend' ? 'A missed word' : (group.kind === 'segment' ? 'Missed sounds in a word' : 'A missed answer')))
        + ' (' + diJoinNames(group.names) + ')';
    });
    sections.push({
      id: 'correction',
      title: (rawActs.length + 2) + '. Fix a miss right away',
      minutes: 0,
      intent: 'The same calm steps every time: you show it, you do it together, the student does it alone.',
      groups: fixGroups,
      teacherDoes: ['After every fix, go back two words and ask them again. This checks that the fix held.'],
      notes: bridgeNotes
    });

    sections.push({
      id: 'close',
      title: (rawActs.length + 3) + '. Check and close',
      minutes: 2,
      intent: '',
      teacherSays: [
        'Let me hear these two one more time, on your own.',
        'Nice work today.'
      ],
      teacherDoes: [
        'Ask again 1 or 2 words the student missed.',
        'Write down any sound missed twice. Start the next warm-up with it.'
      ],
      items: []
    });

    // The follow-up words the file uses after it teaches a sound: on the script so they are not taught first.
    var followUp = null;
    if (transferPool && !isCheckMode) {
      var poolKeys = Object.keys(transferPool).filter(function (k) { return Array.isArray(transferPool[k]) && transferPool[k].length; });
      poolKeys = poolKeys.map(function (k, i) { return { k: k, i: i }; })
        .sort(function (a, b) { return (focusRank(a.k) - focusRank(b.k)) || (a.i - b.i); })
        .map(function (x) { return x.k; });
      var anyMadeUp = false;
      var entries = poolKeys.map(function (k) {
        var seenFollow = Object.create(null);
        var listed = transferPool[k].map(function (c) {
          var word = String((c && c.item && c.item.word) || (c && c.word) || '').trim();
          var type = String((c && c.transferType) || (c && c.item && c.item.transferType) || '');
          if (!word || seenFollow[word]) return '';
          seenFollow[word] = true;
          if (type === 'made-up') { anyMadeUp = true; return word + '*'; }
          return word;
        }).filter(Boolean);
        return listed.length ? diSlash(k) + ': ' + listed.join(', ') : '';
      }).filter(Boolean);
      if (entries.length) {
        followUp = {
          title: 'Follow-up words. Do not pre-teach these: the file uses them to check.',
          lead: 'After the file teaches a sound, it asks about that sound in new words. Keep these out of your lesson.',
          entries: entries,
          foot: anyMadeUp ? '* a made-up word.' : ''
        };
      }
    }

    var totalMinutes = sections.reduce(function (sum, sec) { return sum + (sec.minutes || 0); }, 0);
    // A long script says so near the top, and each activity after the first starts on a new page so it can be taught
    // on its own day.
    var longNote = '';
    if (totalMinutes > 25) {
      var days = rawActs.length > 1 ? rawActs.length : Math.max(2, Math.ceil(totalMinutes / 15));
      longNote = 'This is a long script: about ' + totalMinutes + ' minutes. Teach it over ' + days + ' days'
        + (rawActs.length > 1 ? ', one activity a day, or pick fewer words. Each activity starts on its own page.' : ', or pick fewer words.');
      if (rawActs.length > 1) actRuns.forEach(function (run, idx) { if (idx > 0) run.section.breakBefore = true; });
    }
    var caveats = [];
    if (isCheckMode) {
      caveats.push('Check mode: this file gives no help. Use this script after the Check, or with different words.');
    }
    if (estimatedWords.length) {
      caveats.push('Sounds for ' + estimatedWords.join(', ') + ' were worked out from the spelling. Check them before you teach.');
    }
    if (!hasBuilt) {
      caveats.push('The file was not made when this script was written, so each activity lists every word.');
    }
    caveats.push('Made from your word list. It is a starting point for your teaching, not a curriculum.');

    var actNames = actRuns.map(function (run) { return run.meta.name; });
    var objective = (chosenSound
      ? 'The student can hear and say ' + diSlash(chosenSound) + ' in these ' + count(analyzed.length, 'word') + '.'
      : 'The student can work with the sounds in these ' + count(analyzed.length, 'word') + '.'
        + (focusKeys.length ? ' Sounds that come up most: ' + focusKeys.map(diSlash).join(', ') + '.' : ''))
      + ' Activities: ' + actNames.join(', ') + '.'
      + (isCheckMode ? '' : ' The file counts how many are right on the first try.');

    return {
      title: 'Teacher script',
      tagline: DI_TAGLINE,
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: title,
      subtitle: count(analyzed.length, 'word') + '  \u00b7  ' + count(rawActs.length, 'activity', 'activities') + '  \u00b7  About ' + totalMinutes + ' min',
      objective: objective,
      longNote: longNote,
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      helpMode: helpMode,
      dynamicFormat: String(s.dynamicFormat || 'graduated'),
      isCheckMode: isCheckMode,
      focusSound: chosenSound,
      focusSounds: focusKeys,
      analysisSource: plan.source,
      l1Note: l1Note,
      followUp: followUp,
      sections: sections,
      wordList: analyzed,
      caveats: caveats
    };
  }

  // The script as an ordered list of parts. The three views (the page, the printable file, plain text) all draw from
  // this one list, so they carry the same content.
  function diScriptParts(model) {
    var parts = [];
    parts.push({ kind: 'title', text: model.title });
    parts.push({ kind: 'sub', text: model.packetTitle + '  \u00b7  ' + model.subtitle });
    if (model.tagline) parts.push({ kind: 'tagline', text: model.tagline });
    if (model.notice) parts.push({ kind: 'notice', text: model.notice });
    if (model.empty || !(model.wordList && model.wordList.length)) {
      parts.push({ kind: 'empty', text: model.emptyMessage || TEXT.nothing });
      return parts;
    }
    if (model.objective) parts.push({ kind: 'objective', text: model.objective });
    if (model.longNote) parts.push({ kind: 'long', text: model.longNote });
    if (model.howTo) parts.push({ kind: 'howto', text: model.howTo });
    if (model.followUp) {
      parts.push({ kind: 'box', cls: 'follow', title: model.followUp.title, lead: model.followUp.lead,
        lines: [model.followUp.entries.join('  \u00b7  ')].concat(model.followUp.foot ? [model.followUp.foot] : []) });
    }
    if (model.l1Note && model.l1Note.patterns && model.l1Note.patterns.length) {
      parts.push({ kind: 'box', cls: 'l1', title: 'Home-language sound watch-outs (' + model.l1Note.name + ')', lead: model.l1Note.guardrail,
        lines: model.l1Note.patterns.map(function (p) { return p.label + (p.examplePair ? ' (' + p.examplePair + ')' : '') + (p.note ? ': ' + p.note : ''); }) });
    }
    (model.sections || []).forEach(function (sec) {
      var inner = [];
      if (sec.intent) inner.push({ kind: 'intent', text: sec.intent });
      (sec.turns || []).forEach(function (turn) {
        if (turn.lines && turn.lines.length) inner.push({ kind: 'turn', label: turn.label, note: turn.note || '', lines: turn.lines });
      });
      if (sec.teacherSays && sec.teacherSays.length) {
        inner.push({ kind: 'turn', label: 'Teacher says', note: '', lines: sec.teacherSays.map(function (l) { return { cue: '', say: l }; }) });
      }
      (sec.groups || []).forEach(function (group) {
        inner.push({ kind: 'group', label: group.label, example: group.example || '', steps: group.steps || [] });
      });
      if (sec.teacherDoes && sec.teacherDoes.length) inner.push({ kind: 'does', lines: sec.teacherDoes });
      if (sec.items && sec.items.length) {
        if (sec.showTally && sec.tallyKey) inner.push({ kind: 'key', text: sec.tallyKey });
        inner.push({ kind: 'items', items: sec.items, tally: !!sec.showTally });
      }
      if (sec.notes && sec.notes.length) inner.push({ kind: 'notes', lines: sec.notes });
      parts.push({ kind: 'section', sectionId: sec.id || '', title: sec.title, minutes: sec.minutes || 0, breakBefore: !!sec.breakBefore, parts: inner });
    });
    if (model.caveats && model.caveats.length) parts.push({ kind: 'caveats', lines: model.caveats });
    return parts;
  }

  function directInstructionScriptToText(model) {
    if (!model) return '';
    var out = [];
    diScriptParts(model).forEach(function (part) {
      if (part.kind === 'title') out.push(part.text.toUpperCase());
      else if (part.kind === 'sub' || part.kind === 'tagline' || part.kind === 'notice') out.push(part.text);
      else if (part.kind === 'empty') { out.push(''); out.push(part.text); }
      else if (part.kind === 'objective') { out.push(''); out.push('OBJECTIVE'); out.push(part.text); }
      else if (part.kind === 'long' || part.kind === 'howto') { out.push(''); out.push(part.text); }
      else if (part.kind === 'box') {
        out.push('');
        out.push(part.title.toUpperCase());
        if (part.lead) out.push('  ' + part.lead);
        part.lines.forEach(function (l) { out.push('  - ' + l); });
      } else if (part.kind === 'section') {
        out.push('');
        out.push('----------------------------------------');
        out.push(part.title.toUpperCase() + (part.minutes ? ' (' + part.minutes + ' min)' : ''));
        part.parts.forEach(function (p) {
          if (p.kind === 'intent') out.push(p.text);
          else if (p.kind === 'turn') {
            out.push('  ' + p.label.toUpperCase() + (p.note ? ' (' + p.note + ')' : ''));
            p.lines.forEach(function (l) { out.push('    SAY: ' + (l.cue ? l.cue + ': ' : '') + '"' + l.say + '"'); });
          } else if (p.kind === 'group') {
            out.push('  ' + p.label.toUpperCase());
            if (p.example) out.push('    ' + p.example);
            p.steps.forEach(function (st, si) { out.push('    ' + (si + 1) + '. ' + st.step + ': "' + st.say + '" ' + st.note); });
          } else if (p.kind === 'does') {
            p.lines.forEach(function (l) { out.push('  DO:  ' + l); });
          } else if (p.kind === 'key') {
            out.push('  ' + p.text);
          } else if (p.kind === 'items') {
            p.items.forEach(function (it) {
              var rowTally = p.tally && it.tally !== false;
              out.push('    - ' + it.primary + (it.secondary ? '   ' + it.secondary : '') + (rowTally ? '   ' + DI_TALLY_BOXES : ''));
            });
          } else if (p.kind === 'notes') {
            p.lines.forEach(function (n) { out.push('  * ' + n); });
          }
        });
      } else if (part.kind === 'caveats') {
        out.push('');
        out.push('----------------------------------------');
        out.push('BEFORE YOU TEACH THIS');
        part.lines.forEach(function (c) { out.push('  - ' + c); });
      }
    });
    return out.join('\n');
  }

  function buildDirectInstructionScriptHtml(given, opts) {
    var model = (given && given.sections && given.wordList) ? given : buildDirectInstructionScriptModel(given || {});
    var o = opts || {};
    var pageSize = String(o.pageSize || 'letter').toLowerCase() === 'a4' ? 'A4' : 'letter';
    var headParts = [], bodyParts = [];
    var sayLine = function (l) { return '<li>' + (l.cue ? '<span class="di-cue">' + wsEsc(l.cue) + ':</span> ' : '') + '&ldquo;' + wsEsc(l.say) + '&rdquo;</li>'; };
    var innerHtml = function (p) {
      if (p.kind === 'intent') return '<p class="di-intent">' + wsEsc(p.text) + '</p>';
      if (p.kind === 'turn') return '<div class="di-say"><h3>' + wsEsc(p.label) + (p.note ? ' <span class="di-turn-note">' + wsEsc(p.note) + '</span>' : '') + '</h3><ul>' + p.lines.map(sayLine).join('') + '</ul></div>';
      if (p.kind === 'group') {
        return '<div class="di-group"><h3>' + wsEsc(p.label) + '</h3>' + (p.example ? '<p class="di-example">' + wsEsc(p.example) + '</p>' : '')
          + '<ol class="di-steps">' + p.steps.map(function (st) {
            return '<li><strong>' + wsEsc(st.step) + ':</strong> &ldquo;' + wsEsc(st.say) + '&rdquo; <span class="di-step-note">' + wsEsc(st.note) + '</span></li>';
          }).join('') + '</ol></div>';
      }
      if (p.kind === 'does') return '<ul class="di-do">' + p.lines.map(function (l) { return '<li>' + wsEsc(l) + '</li>'; }).join('') + '</ul>';
      if (p.kind === 'key') return '<p class="di-key">' + wsEsc(p.text) + '</p>';
      if (p.kind === 'items') {
        return '<ul class="di-items' + (p.tally ? ' di-rows' : '') + '">' + p.items.map(function (it) {
          var rowTally = p.tally && it.tally !== false;
          return '<li><strong class="di-item-main">' + wsEsc(it.primary) + '</strong> <span class="di-item-sub">' + wsEsc(it.secondary) + '</span>' + (rowTally ? '<span class="di-tally" aria-hidden="true">[&nbsp;+&nbsp;] [&nbsp;&minus;&nbsp;]</span>' : '') + '</li>';
        }).join('') + '</ul>';
      }
      if (p.kind === 'notes') return p.lines.map(function (n) { return '<p class="di-bridge">' + wsEsc(n) + '</p>'; }).join('');
      return '';
    };
    diScriptParts(model).forEach(function (part) {
      if (part.kind === 'title') headParts.push('<h1>' + wsEsc(part.text) + '</h1>');
      else if (part.kind === 'sub') headParts.push('<p class="di-sub"><strong>' + wsEsc(part.text) + '</strong></p>');
      else if (part.kind === 'tagline') headParts.push('<p class="di-tag">' + wsEsc(part.text) + '</p>');
      else if (part.kind === 'notice') headParts.push('<p class="di-note">' + wsEsc(part.text) + '</p>');
      else if (part.kind === 'objective') headParts.push('<p class="di-obj"><strong>Objective:</strong> ' + wsEsc(part.text) + '</p>');
      else if (part.kind === 'long') headParts.push('<p class="di-long">' + wsEsc(part.text) + '</p>');
      else if (part.kind === 'howto') headParts.push('<p class="di-howto">' + wsEsc(part.text) + '</p>');
      else if (part.kind === 'empty') bodyParts.push('<p class="di-empty">' + wsEsc(part.text) + '</p>');
      else if (part.kind === 'box') {
        bodyParts.push('<section class="di-box di-' + (part.cls === 'l1' ? 'l1' : 'follow') + '"><h2>' + wsEsc(part.title) + '</h2>' + (part.lead ? '<p class="di-guard">' + wsEsc(part.lead) + '</p>' : '')
          + (part.cls === 'l1' ? '<ul>' + part.lines.map(function (l) { return '<li>' + wsEsc(l) + '</li>'; }).join('') + '</ul>'
            : part.lines.map(function (l) { return '<p class="di-follow-line">' + wsEsc(l) + '</p>'; }).join('')) + '</section>');
      } else if (part.kind === 'section') {
        // The heading stays with what follows it (up to the first block of lines), so it is never alone at the foot of a page.
        var keepTo = -1;
        part.parts.some(function (p, i) { if (p.kind !== 'intent') { keepTo = i; return true; } return false; });
        if (keepTo >= 0 && part.parts[keepTo].kind === 'items') keepTo -= 1;
        var kept = part.parts.slice(0, keepTo + 1).map(innerHtml).join('');
        var rest = part.parts.slice(keepTo + 1).map(innerHtml).join('');
        bodyParts.push('<section class="di-sec' + (part.breakBefore ? ' di-break' : '') + '"><div class="di-keep"><h2>' + wsEsc(part.title) + (part.minutes ? ' <span class="di-min">(' + part.minutes + ' min)</span>' : '') + '</h2>' + kept + '</div>' + rest + '</section>');
      } else if (part.kind === 'caveats') {
        bodyParts.push('<footer class="di-foot"><ul>' + part.lines.map(function (c) { return '<li>' + wsEsc(c) + '</li>'; }).join('') + '</ul></footer>');
      }
    });
    var familyLangs = o.homeLanguages || (given && given.homeLanguages) || (model && model.homeLanguages) || null;
    if (!model.isCheckMode && !model.empty && familyLangs && root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock === 'function') {
      var famBlock = root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(familyLangs, 'general');
      if (famBlock) bodyParts.push(famBlock);
    }
    if (!model.isCheckMode && !model.empty && model.sections && model.sections.length) {
      bodyParts.push('<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div>');
    }
    return '<!doctype html><html lang="en"' + wsCvdAttr(o) + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">'
      + '<title>' + wsEsc(model.title + ' - ' + model.packetTitle) + '</title><style>'
      + '@page{size:' + pageSize + ';margin:12mm}body{font:10.5pt/1.38 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#111;background:#fff;max-width:740px;margin:0 auto;padding:16px}'
      + '@media print{body{padding:0;max-width:none}}'
      + ':focus-visible{outline:3px solid #000000;outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.di-box,.di-sec,.di-paper-log,.box{background:Canvas;color:CanvasText;border-color:CanvasText}}'
      + '.di-head{border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px;break-inside:avoid;page-break-inside:avoid}.di-head h1{margin:0 0 2px;font-size:16pt}.di-sub,.di-obj,.di-note,.di-tag,.di-long,.di-howto{margin:3px 0}.di-note{font-size:9.5pt;font-weight:700}.di-long{font-weight:700;border:1px solid #111;padding:4px 7px}.di-howto{font-size:9.5pt}'
      + '.di-box,.di-sec{border:1px solid #444;border-radius:8px;padding:7px 10px;margin:0 0 9px}.di-box{break-inside:avoid;page-break-inside:avoid}.di-follow-line{margin:3px 0}'
      + '.di-keep,.di-group{break-inside:avoid;page-break-inside:avoid}.di-break{break-before:page;page-break-before:always}'
      + '.di-sec h2,.di-box h2{margin:0 0 4px;font-size:12pt;break-after:avoid;page-break-after:avoid}.di-min{font-weight:400;font-size:10pt}.di-intent,.di-example{margin:0 0 4px;font-style:italic;break-after:avoid;page-break-after:avoid}'
      + '.di-say{border-left:3px solid #111;padding-left:9px;margin:5px 0;break-inside:avoid;page-break-inside:avoid}.di-say h3,.di-group h3{margin:0 0 2px;font-size:10pt;text-transform:uppercase;letter-spacing:.03em;break-after:avoid;page-break-after:avoid}.di-turn-note,.di-step-note{font-weight:400;text-transform:none;letter-spacing:0;font-style:italic}.di-cue{font-weight:700}'
      + 'ul,ol{margin:3px 0 5px;padding-left:20px}li{margin:1px 0}.di-do{list-style:none;padding-left:0}.di-key{margin:5px 0 2px;font-size:9.5pt;break-after:avoid;page-break-after:avoid}'
      + '.di-items{list-style:none;padding-left:0}.di-items li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding:3px 0;border-bottom:1px dotted #999;break-inside:avoid;page-break-inside:avoid}'
      + '.di-rows{columns:2;column-gap:22px}.di-item-main{display:inline-block;min-width:64px}.di-item-sub{flex:1 1 150px}.di-tally{margin-left:auto;font-size:9pt;white-space:nowrap;letter-spacing:.02em}.di-guard{font-weight:700;margin:0 0 4px}.di-bridge{margin:5px 0 0;padding:5px 8px;border:1px dashed #333;font-weight:600;break-inside:avoid;page-break-inside:avoid}'
      + '.di-foot{font-size:9pt;margin-top:8px;border-top:1px solid #999;padding-top:6px;break-inside:avoid;page-break-inside:avoid}'
      + '.di-paper-log{border:1px solid #444;border-radius:6px;padding:6px 9px;margin:8px 0;font-size:9.5pt;break-inside:avoid;page-break-inside:avoid}'
      + '.box{border:1px solid #444;padding:6px 8px;margin-top:6px;break-inside:avoid;page-break-inside:avoid}'
      + wsCvdCss(o)
      + '</style></head><body><header class="di-head">' + headParts.join('') + '</header><main>' + bodyParts.join('') + '</main></body></html>';
  }

  // ---------------------------------------------------------------------------
  // Vocabulary Direct Instruction Teacher Script (offline, zero AI)
  // Uses the same diScriptParts schema as the Phonics Teacher Script so screen,
  // printable HTML, plain text, audio playback, and live tally all work identically.
  // ---------------------------------------------------------------------------
  function buildVocabDiScriptModel(given) {
    var s = given || {};
    var isCheckMode = s.mode === 'probe' || s.mode === 'check';
    var title = String(s.title || 'Vocabulary Practice').replace(/\s+/g, ' ').trim();
    var rawEntries = Array.isArray(s.entries) ? s.entries : [];
    var entries = rawEntries.map(function (e) {
      if (!e || typeof e !== 'object') return null;
      var word = String(e.word || '').replace(/\s+/g, ' ').trim();
      if (!word) return null;
      return {
        word: word,
        key: word.toLowerCase(),
        meaning: String(e.meaning || e.def || '').replace(/\s+/g, ' ').trim(),
        example: String(e.example || '').replace(/\s+/g, ' ').trim(),
        blank: String(e.blank || '').replace(/\s+/g, ' ').trim(),
        blankAnswer: String(e.blankAnswer || word).replace(/\s+/g, ' ').trim()
      };
    }).filter(Boolean);
    if (isCheckMode) {
      return {
        kind: 'vocab_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: 'Not used with a Check',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Teacher script is not used with a Check. Switch to Practice to teach these words first.',
        estimatedMinutes: 0,
        isCheckMode: true,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    if (!entries.length) {
      return {
        kind: 'vocab_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: 'No words yet',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Add words and meanings in steps 1 and 2 to build a Teacher script.',
        estimatedMinutes: 0,
        isCheckMode: false,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    var glossary = s.bilingualGlossary && typeof s.bilingualGlossary === 'object' ? s.bilingualGlossary : null;
    var glossText = function (word) {
      if (!glossary) return '';
      var hit = glossary[word] || glossary[word.toLowerCase()];
      if (!hit || typeof hit !== 'object') return '';
      var pairs = Object.keys(hit).map(function (lc) { return hit[lc] ? (lc + ': ' + hit[lc]) : ''; }).filter(Boolean);
      return pairs.join('  \u00b7  ');
    };
    var w0 = entries[0];
    var w1 = entries[1] || entries[0];
    var teachMin = Math.max(3, Math.ceil(entries.length * 1.2));
    var checkMin = Math.max(2, Math.ceil(entries.length * 0.7));
    var totalMinutes = teachMin + checkMin + 2;
    var hasBlanks = entries.some(function (e) { return !!e.blank; });
    var myLines = [
      { cue: '', say: 'My turn. The word is ' + w0.word + '.' + (w0.meaning ? ' ' + diCap(w0.word) + ' means ' + w0.meaning + '.' : '') }
    ];
    if (w0.example) myLines.push({ cue: '', say: 'Listen to ' + w0.word + ' in a sentence: ' + w0.example });
    var withLines = [
      { cue: '', say: 'Together. Say the word with me: ' + w0.word + '.' + (w0.meaning ? ' What does ' + w0.word + ' mean? ' + diCap(w0.meaning) + '.' : '') }
    ];
    if (w1 !== w0) {
      withLines.push({ cue: '', say: 'Together. Say the word with me: ' + w1.word + '.' + (w1.meaning ? ' What does ' + w1.word + ' mean? ' + diCap(w1.meaning) + '.' : '') });
    }
    var checkPromptLines = hasBlanks
      ? [{ cue: '', say: 'Listen to the sentence. Which word fits in the blank?' }]
      : [{ cue: '', say: 'Listen to the meaning. Which word matches it?' }];
    var checkMy = hasBlanks && w0.blank
      ? 'My turn. "' + w0.blank + '" The word that fits is ' + w0.blankAnswer + '.'
      : 'My turn. Which word means ' + (w0.meaning || 'this') + '? ' + diCap(w0.word) + '.';
    var checkWith = hasBlanks && w1.blank
      ? 'Together. "' + w1.blank + '" Which word fits? ' + diCap(w1.blankAnswer) + '.'
      : 'Together. Which word means ' + (w1.meaning || 'this') + '? ' + diCap(w1.word) + '.';
    var fixSteps = [
      { step: 'My turn', say: 'My turn. ' + diCap(w0.word) + (w0.meaning ? ' means ' + w0.meaning + '.' : '.'), note: 'Give the student-friendly meaning right away.' },
      { step: 'Sentence', say: w0.example ? ('Listen: ' + w0.example) : ('Listen: ' + w0.word + (w0.meaning ? ' means ' + w0.meaning + '.' : '.')), note: 'Connect the word to its sentence.' },
      { step: 'Together', say: 'Say it with me: ' + w0.word + (w0.meaning ? ' means ' + w0.meaning + '.' : '.'), note: 'Once or twice, until it is firm.' },
      { step: 'Your turn', say: 'Your turn. What does ' + w0.word + ' mean?', note: 'Wait for the answer, then come back to this word after two others.' }
    ];
    var teachMissedOn = s.teachMissed !== false;
    var bridgeNote = teachMissedOn
      ? 'What the file does: students get 2 tries on each question. When both tries are used, the file shows the word with your meaning and example sentence, then notes it in the results.'
      : 'What the file does: students get 2 tries on each question. The after-miss teaching card is turned off.';
    var sections = [
      {
        id: 'test_vocab_teach',
        title: '1. Introduce each word',
        minutes: teachMin,
        intent: 'Teach 3 to 5 words at a time using your own meanings and example sentences.',
        turns: [
          { label: 'My turn', note: 'Say the word clearly. The student listens.', lines: myLines },
          { label: 'Together', note: 'Say the word and meaning with the student.', lines: withLines },
          { label: 'Your turn', note: 'One word at a time. Wait for the student to say the word and meaning.', lines: [{ cue: '', say: 'Say the word. Tell me what it means.' }] }
        ],
        teacherDoes: ['Point to the word as you say it. Ask the student to repeat the word before giving the meaning.'],
        showTally: true,
        tallyKey: DI_TALLY_KEY,
        items: entries.map(function (e) {
          var parts = [];
          if (e.meaning) parts.push(e.meaning);
          if (e.example) parts.push('Example: ' + e.example);
          var tr = glossText(e.word);
          if (tr) parts.push(tr);
          return { primary: e.word, wordKey: e.key, secondary: parts.join('  \u00b7  ') };
        })
      },
      {
        id: 'test_vocab_check',
        title: '2. Quick oral check',
        minutes: checkMin,
        intent: 'Check that students can match each word to its meaning or sentence before opening the file.',
        turns: [
          { label: 'My turn', note: 'Model one check item out loud.', lines: [{ cue: '', say: checkMy }] },
          { label: 'Together', note: 'Answer one together.', lines: [{ cue: '', say: checkWith }] },
          { label: 'Your turn', note: 'Read each cue below and wait for the word.', lines: checkPromptLines }
        ],
        showTally: true,
        tallyKey: DI_TALLY_KEY,
        items: entries.map(function (e) {
          return {
            primary: e.word,
            wordKey: e.key,
            secondary: e.blank ? (e.blank + '  \u00b7  answer: ' + e.blankAnswer) : (e.meaning || 'Ask for the meaning')
          };
        })
      },
      {
        id: 'correction',
        title: '3. Fix a miss right away',
        minutes: 0,
        intent: 'The same calm steps every time: give the meaning, hear it in a sentence, say it together, ask again.',
        groups: [{ kind: 'vocab', label: 'A missed word', example: 'Shown with ' + w0.word + '. Use whichever word the student missed.', steps: fixSteps }],
        teacherDoes: ['After every fix, ask two other words, then come back to the missed word once more.'],
        notes: [bridgeNote]
      },
      {
        id: 'close',
        title: '4. Check and close',
        minutes: 2,
        intent: '',
        teacherSays: [
          'Ask again any word with a minus sign above.',
          'Nice work. Now try these words in your practice file.'
        ],
        teacherDoes: ['Note any words the student still hesitated on so you can review them tomorrow.']
      }
    ];
    return {
      kind: 'vocab_di_script',
      title: 'Teacher script',
      tagline: DI_TAGLINE,
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: title,
      subtitle: count(entries.length, 'word') + '  \u00b7  About ' + totalMinutes + ' min',
      objective: 'Say each word, explain its meaning in plain words, and use it in a sentence (' + entries.map(function (e) { return e.word; }).slice(0, 6).join(', ') + (entries.length > 6 ? ', and ' + (entries.length - 6) + ' more' : '') + ').',
      longNote: entries.length > 8 ? 'This list has ' + count(entries.length, 'word') + '. Consider teaching 4 or 5 words per session.' : '',
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      sections: sections,
      wordList: entries,
      caveats: [
        'Every word, meaning, and example sentence comes straight from your word list in this maker.',
        'Read each meaning and example aloud first to make sure it fits your class.'
      ]
    };
  }
  function vocabDiScriptToText(given) {
    var model = (given && given.kind === 'vocab_di_script' && Array.isArray(given.sections)) ? given : buildVocabDiScriptModel(given || {});
    return directInstructionScriptToText(model);
  }
  function withFamilyLangsOpts(given, opts) {
    var langs = (opts && opts.homeLanguages) || (given && given.homeLanguages) || null;
    return langs ? Object.assign({}, opts || {}, { homeLanguages: langs }) : (opts || {});
  }
  function buildVocabDiScriptHtml(given, opts) {
    var model = (given && given.kind === 'vocab_di_script' && Array.isArray(given.sections)) ? given : buildVocabDiScriptModel(given || {});
    return buildDirectInstructionScriptHtml(model, withFamilyLangsOpts(given, opts));
  }

  // ---------------------------------------------------------------------------
  // Maze Reading Direct Instruction Teacher Script (I do, we do, you do)
  // Practice only (never used with a Check). Built deterministically from the
  // passage and its exact 3-choice blanks, reusing diScriptParts & diView.
  // ---------------------------------------------------------------------------
  function buildMazeDiScriptModel(given) {
    var s = given || {};
    var isCheckMode = s.mode === 'probe' || s.mode === 'check';
    var title = String(s.title || 'Reading Maze Practice').replace(/\s+/g, ' ').trim();
    var rawItems = Array.isArray(s.items) ? s.items : [];
    var items = rawItems.map(function (it, idx) {
      if (!it || typeof it !== 'object') return null;
      var choices = Array.isArray(it.choices) ? it.choices.map(function (c) { return String(c || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean) : [];
      var answer = String(it.answer || '').replace(/\s+/g, ' ').trim();
      if (!answer || choices.length < 2) return null;
      var blankNum = Math.max(1, Math.floor(Number(it.blankNum) || (idx + 1)));
      var before = String(it.before || '').replace(/\s+/g, ' ').trim();
      var after = String(it.after || '').replace(/\s+/g, ' ').trim();
      var beforeClip = before.length > 48 ? ('\u2026 ' + before.slice(-48).replace(/^\S*\s+/, '')) : before;
      var afterClip = after.length > 48 ? (after.slice(0, 48).replace(/\s+\S*$/, '') + ' \u2026') : after;
      var others = choices.filter(function (c) { return c.toLowerCase() !== answer.toLowerCase(); });
      return {
        blankNum: blankNum,
        answer: answer,
        choices: choices,
        others: others,
        before: before,
        after: after,
        snippet: (beforeClip + ' [ ' + choices.join(' / ') + ' ] ' + afterClip).replace(/\s+/g, ' ').trim(),
        filled: (beforeClip + ' ' + answer + ' ' + afterClip).replace(/\s+/g, ' ').trim()
      };
    }).filter(Boolean);
    if (isCheckMode) {
      return {
        kind: 'maze_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: 'Not used with a Check',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Teacher script is not used with a Check. Switch to Practice to model the strategy first.',
        estimatedMinutes: 0,
        isCheckMode: true,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    if (!items.length) {
      return {
        kind: 'maze_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: 'No blanks yet',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Add a passage with at least two sentences in Step 1 to build a Teacher script.',
        estimatedMinutes: 0,
        isCheckMode: false,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    var b0 = items[0];
    var b1 = items[1] || items[0];
    var wrong0 = b0.others[0] || b0.choices[0];
    var wrong1 = b0.others[1] || '';
    var checkMin = Math.max(3, Math.min(12, Math.ceil(items.length * 0.4)));
    var totalMinutes = 2 + 2 + checkMin + 2;
    var readAloudOn = s.readAloud === true;
    var bridgeNote = readAloudOn
      ? 'What the file does: students work untimed with immediate feedback, a second try after a miss, and optional Read aloud for sentences and choices.'
      : 'What the file does: students work untimed with immediate feedback and a second try after a miss. Worked-example hints stay available in Practice mode.';
    var fixSteps = [
      { step: 'My turn', say: 'My turn. Listen to the sentence with the right word: "' + b0.filled + '".', note: 'Model the whole sentence smoothly with the target word.' },
      { step: 'Check meaning', say: 'Does "' + wrong0 + '" make sense in this sentence? No. "' + b0.answer + '" fits the meaning and grammar.', note: 'Compare the wrong pick against the sentence context.' },
      { step: 'Together', say: 'Read the full sentence with me: "' + b0.filled + '".', note: 'Reread together once so the student hears how it sounds.' },
      { step: 'Your turn', say: 'Your turn. Read the sentence and pick the word that makes sense.', note: 'Wait for the student to pick "' + b0.answer + '", then return to this blank after two others.' }
    ];
    var sections = [
      {
        id: 'intro_maze',
        title: '1. Introduce the strategy',
        minutes: 2,
        intent: 'Name the three-step context check before reading the passage.',
        turns: [
          {
            label: 'My turn',
            note: 'Explain the routine in plain words.',
            lines: [
              { cue: '', say: 'Today we are reading for meaning. The first sentence has no blank so we can see what the passage is about.' },
              { cue: '', say: 'When we reach a box with three words, we do three steps: read to the blank, test all three words in the sentence, and choose the one word that makes sense.' }
            ]
          },
          {
            label: 'Together',
            note: 'Have the student repeat the three steps.',
            lines: [{ cue: '', say: 'Say the steps with me: read the sentence, try all three words, pick the one that makes sense.' }]
          }
        ],
        teacherDoes: ['Point to the intact first sentence on the screen or page before starting Blank #1.']
      },
      {
        id: 'model_maze',
        title: '2. Model the first blanks',
        minutes: 2,
        intent: 'Demonstrate testing every choice out loud on Blank #1, then complete the next blank together.',
        turns: [
          {
            label: 'My turn',
            note: 'Think aloud through Blank #1 (' + b0.choices.join(' / ') + ').',
            lines: [
              { cue: 'Blank #' + b0.blankNum, say: 'Listen: "' + b0.snippet + '".' },
              { cue: 'Test choices', say: 'Let me test each word. "' + wrong0 + '" does not fit the sentence.' + (wrong1 ? ' "' + wrong1 + '" does not fit either.' : '') + ' "' + b0.answer + '" makes sense: "' + b0.filled + '".' }
            ]
          },
          {
            label: 'Together',
            note: 'Read ' + (b1 !== b0 ? ('Blank #' + b1.blankNum) : ('Blank #' + b0.blankNum)) + ' together and check meaning.',
            lines: [
              { cue: 'Blank #' + b1.blankNum, say: 'Let us read together: "' + b1.snippet + '". Which word makes the best sense? ' + diCap(b1.answer) + '.' },
              { cue: 'Check', say: 'Now let us read the complete sentence together: "' + b1.filled + '".' }
            ]
          }
        ]
      },
      {
        id: 'test_maze_blanks',
        title: '3. Guided practice blanks',
        minutes: checkMin,
        intent: 'Listen as the student reads and chooses each blank. Record + (first try) or \u2212 (missed, ask again).',
        turns: [
          {
            label: 'Your turn',
            note: 'Student reads each blank aloud or quietly, then says the word that fits.',
            lines: [{ cue: '', say: 'Read each sentence and tell me the one word that makes the best sense.' }]
          }
        ],
        showTally: true,
        tallyKey: DI_TALLY_KEY,
        items: items.slice(0, 60).map(function (it) {
          return {
            primary: 'Blank #' + it.blankNum + ': ' + it.answer,
            secondary: it.snippet
          };
        })
      },
      {
        id: 'correction',
        title: '4. Fix a miss right away',
        minutes: 0,
        intent: 'Use the same calm four-step context check whenever a student picks a distractor.',
        groups: [{ kind: 'maze', label: 'A missed blank', example: 'Shown with Blank #' + b0.blankNum + ' (' + b0.answer + '). Use whichever blank the student missed.', steps: fixSteps }],
        teacherDoes: ['After every fix, read two more blanks, then return to the missed blank once more.'],
        notes: [bridgeNote]
      },
      {
        id: 'close',
        title: '5. Check and close',
        minutes: 2,
        intent: '',
        teacherSays: [
          'Ask again any blank with a minus sign above.',
          'Nice work reading for meaning. Now finish the passage in your Maze practice file.'
        ],
        teacherDoes: ['Note whether misses happened on joining words or meaning words to guide the next lesson.']
      }
    ];
    return {
      kind: 'maze_di_script',
      title: 'Teacher script',
      tagline: DI_TAGLINE,
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: title,
      subtitle: items.length + (items.length === 1 ? ' Maze blank' : ' Maze blanks') + ' \u00b7 about ' + totalMinutes + ' min',
      objective: 'The student will read a passage and select the word that fits sentence meaning and grammar across ' + items.length + (items.length === 1 ? ' blank.' : ' blanks.'),
      longNote: items.length > 20 ? 'This passage has ' + items.length + ' blanks. Model the first 2 to 5 blanks together, then hand off the rest in the student practice file.' : '',
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      sections: sections,
      wordList: items.map(function (it) { return it.answer; }),
      caveats: [
        'For classroom practice and small-group modeling. Never use a Teacher script before or during a timed Maze check.',
        'Built offline from your passage and blank choices.'
      ]
    };
  }

  function mazeDiScriptToText(given) {
    var model = (given && given.kind === 'maze_di_script' && Array.isArray(given.sections)) ? given : buildMazeDiScriptModel(given || {});
    return directInstructionScriptToText(model);
  }

  function buildMazeDiScriptHtml(given, opts) {
    var model = (given && given.kind === 'maze_di_script' && Array.isArray(given.sections)) ? given : buildMazeDiScriptModel(given || {});
    return buildDirectInstructionScriptHtml(model, withFamilyLangsOpts(given, opts));
  }

  // ---------------------------------------------------------------------------
  // Choice, Sort & Write Direct Instruction Teacher Script (I do, we do, you do)
  // Practice only (never used with a Check). Covers Concept Sort, Sequence Order,
  // Tiered Writing, and multi-pathway UDL Choice Boards.
  // ---------------------------------------------------------------------------
  function buildChoiceDiScriptModel(given) {
    var s = given || {};
    var isCheckMode = s.mode === 'probe' || s.mode === 'check';
    var title = String(s.title || 'Choice, Sort & Write').replace(/\s+/g, ' ').trim();
    var act = String(s.activity || '').trim();
    var data = s.data && typeof s.data === 'object' ? s.data : {};
    if (isCheckMode) {
      return {
        kind: 'choice_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: 'Not used with a Check',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Teacher script is not used with a Check. Switch to Practice to model the task first.',
        estimatedMinutes: 0,
        isCheckMode: true,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    var sections = [];
    var wordList = [];
    var objective = '';
    var subtitle = '';
    var totalMinutes = 8;

    if (act === 'concept_sort') {
      var cats = Array.isArray(data.categories) ? data.categories.filter(Boolean) : [];
      var cards = Array.isArray(data.cards) ? data.cards.filter(Boolean) : [];
      if (!cats.length || !cards.length) {
        return { kind: 'choice_di_script', title: 'Teacher script', tagline: DI_TAGLINE, howTo: '', notice: WS_KEY_NOTICE, packetTitle: title, subtitle: 'No sort cards yet', objective: '', longNote: '', empty: true, emptyMessage: 'Add categories and cards in Step 2 to build a Teacher script.', estimatedMinutes: 0, isCheckMode: false, sections: [], wordList: [], caveats: [] };
      }
      var catById = Object.create(null);
      cats.forEach(function (c) { catById[c.id] = c.label || c.id; });
      var c0 = cards[0], c1 = cards[1] || cards[0];
      var c0Cat = catById[c0.category] || c0.category;
      var c1Cat = catById[c1.category] || c1.category;
      var checkMin = Math.max(3, Math.min(10, Math.ceil(cards.length * 0.6)));
      totalMinutes = 2 + 2 + checkMin + 2;
      subtitle = 'Concept Sort \u00b7 ' + cats.length + ' categories \u00b7 ' + cards.length + (cards.length === 1 ? ' card' : ' cards') + ' \u00b7 about ' + totalMinutes + ' min';
      objective = 'The student will sort ' + cards.length + (cards.length === 1 ? ' card' : ' cards') + ' into ' + cats.map(function (c) { return c.label || c.id; }).join(', ') + ' and explain why each card fits.';
      wordList = cards.map(function (c) { return c.text; });
      sections = [
        {
          id: 'intro_choice',
          title: '1. Introduce the categories',
          minutes: 2,
          intent: 'Name every category and its plain rule before sorting any card.',
          turns: [
            {
              label: 'My turn',
              note: 'Point to each category heading as you read it.',
              lines: cats.map(function (c) {
                return { cue: c.label || c.id, say: (c.label || c.id) + (c.description ? ': ' + c.description : '.') };
              })
            },
            {
              label: 'Together',
              note: 'Have students repeat the category names.',
              lines: [{ cue: '', say: 'Say our categories with me: ' + cats.map(function (c) { return c.label || c.id; }).join(', ') + '.' }]
            }
          ]
        },
        {
          id: 'model_choice',
          title: '2. Model sorting the first cards',
          minutes: 2,
          intent: 'Think aloud through Card 1, then sort Card 2 together.',
          turns: [
            {
              label: 'My turn',
              note: 'Model checking the card against each category rule.',
              lines: [{ cue: c0.text, say: 'My turn. The card says "' + c0.text + '".' + (c0.detail ? ' Clue: ' + c0.detail + '.' : '') + ' That belongs in ' + c0Cat + '.' }]
            },
            {
              label: 'Together',
              note: 'Sort the next card together.',
              lines: [{ cue: c1.text, say: 'Together. The card says "' + c1.text + '". Which category does it fit? ' + c1Cat + '. Let us place it in ' + c1Cat + '.' }]
            }
          ]
        },
        {
          id: 'test_choice_items',
          title: '3. Guided sort check',
          minutes: checkMin,
          intent: 'Read each card and listen for the category. Record + (first try) or \u2212 (missed, ask again).',
          turns: [{ label: 'Your turn', note: 'Student names the category and gives a brief reason.', lines: [{ cue: '', say: 'Listen to the card and tell me which category it belongs in.' }] }],
          showTally: true,
          tallyKey: DI_TALLY_KEY,
          items: cards.slice(0, 40).map(function (c) {
            return { primary: c.text, secondary: '\u2192 ' + (catById[c.category] || c.category) + (c.detail ? '  \u00b7  ' + c.detail : '') };
          })
        },
        {
          id: 'correction',
          title: '4. Fix a miss right away',
          minutes: 0,
          intent: 'Calm four-step correction whenever a card goes into the wrong category.',
          groups: [{
            kind: 'choice',
            label: 'A missed sort card',
            example: 'Shown with "' + c0.text + '" (' + c0Cat + '). Use whichever card the student missed.',
            steps: [
              { step: 'My turn', say: 'My turn. "' + c0.text + '" belongs in ' + c0Cat + '.', note: 'Name the right category immediately.' },
              { step: 'Check rule', say: 'Think about our rule for ' + c0Cat + '.' + (c0.detail ? ' Notice: ' + c0.detail + '.' : ''), note: 'Connect the card to the category definition.' },
              { step: 'Together', say: 'Say it with me: "' + c0.text + '" goes in ' + c0Cat + '.', note: 'Repeat together once.' },
              { step: 'Your turn', say: 'Your turn. Where does "' + c0.text + '" belong?', note: 'Wait for the answer, then come back to this card after two others.' }
            ]
          }],
          teacherDoes: ['After every fix, sort two other cards, then return to the missed card once more.'],
          notes: ['What the file does: students sort each card with immediate feedback and can retry misses in Practice mode.']
        },
        {
          id: 'close',
          title: '5. Check and close',
          minutes: 2,
          intent: '',
          teacherSays: [
            'Ask again any card with a minus sign above.',
            'Nice work sorting by the rule. Now finish your Concept Sort in the student file.'
          ],
          teacherDoes: ['Note any category pair students mixed up to review tomorrow.']
        }
      ];
    } else if (act === 'sequence_order') {
      var steps = Array.isArray(data.steps) ? data.steps.filter(Boolean) : [];
      if (!steps.length) {
        return { kind: 'choice_di_script', title: 'Teacher script', tagline: DI_TAGLINE, howTo: '', notice: WS_KEY_NOTICE, packetTitle: title, subtitle: 'No steps yet', objective: '', longNote: '', empty: true, emptyMessage: 'Add ordered steps in Step 2 to build a Teacher script.', estimatedMinutes: 0, isCheckMode: false, sections: [], wordList: [], caveats: [] };
      }
      var st0 = steps[0], st1 = steps[1] || steps[0];
      var fmtSt = function (st) { return (st.label ? st.label + ': ' : '') + st.text; };
      var seqMin = Math.max(3, Math.min(8, Math.ceil(steps.length * 0.8)));
      totalMinutes = 2 + 2 + seqMin + 2;
      subtitle = 'Sequence Order \u00b7 ' + steps.length + (steps.length === 1 ? ' step' : ' steps') + ' \u00b7 about ' + totalMinutes + ' min';
      objective = 'The student will put ' + steps.length + ' steps in chronological or logical order and explain what comes first, next, and last.';
      wordList = steps.map(fmtSt);
      sections = [
        {
          id: 'intro_choice',
          title: '1. Introduce the sequence routine',
          minutes: 2,
          intent: 'Set the anchor strategy: find what must happen first, check cause-and-effect links, then read the sequence from start to finish.',
          turns: [
            { label: 'My turn', note: 'Read the task prompt aloud.', lines: [{ cue: '', say: (data.prompt || 'Today we are putting steps in order from first to last.') + ' Watch for clue words like first, next, then, and finally.' }] },
            { label: 'Together', note: 'Echo the order strategy.', lines: [{ cue: '', say: 'Say our steps with me: find what starts it, check what happens next, read the whole order to check.' }] }
          ]
        },
        {
          id: 'model_choice',
          title: '2. Model the opening steps',
          minutes: 2,
          intent: 'Model placing Step 1, then choose Step 2 together.',
          turns: [
            { label: 'My turn', note: 'Explain why Step 1 comes first.', lines: [{ cue: 'Step 1', say: 'My turn. First comes: "' + fmtSt(st0) + '". Everything else builds from this start.' }] },
            { label: 'Together', note: 'Check what follows right after Step 1.', lines: [{ cue: 'Step 2', say: 'Together. Right after "' + fmtSt(st0) + '", what comes next? "' + fmtSt(st1) + '".' }] }
          ]
        },
        {
          id: 'test_choice_items',
          title: '3. Guided sequence check',
          minutes: seqMin,
          intent: 'Check each step in order. Record + (placed right on first try) or \u2212 (missed, ask again).',
          turns: [{ label: 'Your turn', note: 'Student names or points to each step in order.', lines: [{ cue: '', say: 'Tell me each step from first to last.' }] }],
          showTally: true,
          tallyKey: DI_TALLY_KEY,
          items: steps.map(function (st, idx) {
            return { primary: 'Step ' + (idx + 1), secondary: fmtSt(st) };
          })
        },
        {
          id: 'correction',
          title: '4. Fix a miss right away',
          minutes: 0,
          intent: 'Use a calm four-step check whenever two steps are swapped.',
          groups: [{
            kind: 'choice',
            label: 'Out-of-order step',
            example: 'Shown with Step 1 and Step 2. Use whichever pair the student swapped.',
            steps: [
              { step: 'My turn', say: 'My turn. "' + fmtSt(st0) + '" comes before "' + fmtSt(st1) + '".', note: 'State the true order directly.' },
              { step: 'Check link', say: 'Can "' + fmtSt(st1) + '" happen before "' + fmtSt(st0) + '"? No, it depends on the step before it.', note: 'Name the logical or time link.' },
              { step: 'Together', say: 'Read these two steps in order with me: first "' + fmtSt(st0) + '", then "' + fmtSt(st1) + '".', note: 'Rehearse together once.' },
              { step: 'Your turn', say: 'Your turn. Which one comes first?', note: 'Wait for the student, then reread the full sequence at the end.' }
            ]
          }],
          notes: ['What the file does: students arrange the shuffled steps and get immediate position feedback in Practice mode.']
        },
        {
          id: 'close',
          title: '5. Check and close',
          minutes: 2,
          intent: '',
          teacherSays: [
            'Ask again any step with a minus sign above.',
            'Nice work checking the order. Now complete the sequence in your student file.'
          ]
        }
      ];
    } else if (act === 'tiered_writing') {
      var bank = Array.isArray(data.wordBank) ? data.wordBank.filter(Boolean) : [];
      var frames = Array.isArray(data.frames) ? data.frames.filter(Boolean) : [];
      var starters = Array.isArray(data.starters) ? data.starters.filter(Boolean) : [];
      var checklist = Array.isArray(data.checklist) ? data.checklist.filter(Boolean) : [];
      var promptTxt = String(data.prompt || '').trim();
      if (!promptTxt && !bank.length && !frames.length) {
        return { kind: 'choice_di_script', title: 'Teacher script', tagline: DI_TAGLINE, howTo: '', notice: WS_KEY_NOTICE, packetTitle: title, subtitle: 'No writing prompt yet', objective: '', longNote: '', empty: true, emptyMessage: 'Add a writing prompt in Step 2 to build a Teacher script.', estimatedMinutes: 0, isCheckMode: false, sections: [], wordList: [], caveats: [] };
      }
      var f0 = frames[0] || starters[0] || 'Start with one clear sentence that answers the prompt.';
      var f1 = frames[1] || starters[1] || starters[0] || f0;
      var bw0 = bank[0] || 'a key vocabulary word';
      totalMinutes = 10;
      subtitle = 'Tiered Writing' + (bank.length ? (' \u00b7 ' + bank.length + ' word-bank terms') : '') + (checklist.length ? (' \u00b7 ' + checklist.length + ' rubric checks') : '') + ' \u00b7 about ' + totalMinutes + ' min';
      objective = 'The student will write a response to "' + (promptTxt || title) + '"' + (data.minWords ? (' (goal: at least ' + data.minWords + ' words)') : '') + ' using the scaffold level that fits them best.';
      wordList = bank.length ? bank : checklist;
      var checkItems = [];
      bank.forEach(function (w) { checkItems.push({ primary: w, secondary: 'Word-bank term: have students pronounce it and use it orally in a short phrase.' }); });
      checklist.forEach(function (ch, idx) { checkItems.push({ primary: 'Check #' + (idx + 1), secondary: ch }); });
      if (!checkItems.length) checkItems.push({ primary: 'Prompt check', secondary: promptTxt || title });
      sections = [
        {
          id: 'intro_choice',
          title: '1. Introduce the prompt and scaffolds',
          minutes: 2,
          intent: 'Read the prompt aloud and explain that students can switch between Full Frames (Level 1), Sentence Starters (Level 2), and Independent writing (Level 3).',
          turns: [
            { label: 'My turn', note: 'Read the prompt and preview the word bank.', lines: [
              { cue: 'Prompt', say: promptTxt || ('Today we are writing about ' + title + '.') },
              { cue: 'Scaffolds', say: 'You can pick Level 1 for full sentence frames, Level 2 for sentence starters, or Level 3 to write on your own.' }
            ] },
            { label: 'Together', note: 'Read any word-bank terms aloud together.', lines: [{ cue: 'Word bank', say: bank.length ? ('Say these key words with me: ' + bank.join(', ') + '.') : 'Tell your partner one idea you want to include in your answer.' }] }
          ]
        },
        {
          id: 'model_choice',
          title: '2. Model the first sentence orally',
          minutes: 3,
          intent: 'Speak a complete sentence aloud using a frame and word-bank term before students start typing or writing.',
          turns: [
            { label: 'My turn', note: 'Think aloud filling the first frame or starter.', lines: [{ cue: 'Model', say: 'My turn. Look at this frame: "' + f0 + '". I can include the word "' + bw0 + '" to make a clear, complete sentence.' }] },
            { label: 'Together', note: 'Rehearse the next sentence together orally.', lines: [{ cue: 'Together', say: 'Together. Let us try the next starter out loud: "' + f1 + '". Finish that sentence with your own idea.' }] }
          ],
          teacherDoes: ['Oral rehearsal comes before writing: if a student can say the sentence clearly, writing it is much easier.']
        },
        {
          id: 'test_choice_items',
          title: '3. Oral vocabulary and rubric check',
          minutes: 3,
          intent: 'Check word-bank pronunciation and rubric expectations. Record + (ready) or \u2212 (revisit before writing).',
          turns: [{ label: 'Your turn', note: 'Students orally share a phrase or confirm each rubric item.', lines: [{ cue: '', say: 'Tell me one sentence you plan to write, and check it against our list.' }] }],
          showTally: true,
          tallyKey: DI_TALLY_KEY,
          items: checkItems.slice(0, 30)
        },
        {
          id: 'correction',
          title: '4. Fix a miss right away',
          minutes: 0,
          intent: 'Support a student who gets stuck or drops a key idea using four calm steps.',
          groups: [{
            kind: 'choice',
            label: 'Writer is stuck or misses a rubric goal',
            example: 'Use when a student stares at a blank box or omits key terms.',
            steps: [
              { step: 'My turn', say: 'Let us switch to Level 1 frames for a moment and read the first frame together: "' + f0 + '".', note: 'Lower the barrier with a sentence frame.' },
              { step: 'Oral say', say: 'Tell me your answer in your own words first — do not worry about writing yet.', note: 'Separate thinking from typing/handwriting.' },
              { step: 'Together', say: 'Let us say your sentence slowly and check if we used "' + bw0 + '".', note: 'Rehearse the exact sentence together.' },
              { step: 'Your turn', say: 'Now type or write that exact sentence, then check the rubric boxes at the bottom.', note: 'Wait for the first sentence, then fade support.' }
            ]
          }],
          notes: ['What the file does: students toggle freely across all 3 scaffold levels, track live word count, and check off their self-check rubric.']
        },
        {
          id: 'close',
          title: '5. Check and close',
          minutes: 2,
          intent: '',
          teacherSays: [
            'Revisit any word or rubric item with a minus sign above.',
            'Nice planning. Open your writing file, choose your scaffold level, and write your response.'
          ]
        }
      ];
    } else if (act === 'choice_board') {
      var pathways = Array.isArray(s.pathways) ? s.pathways.filter(Boolean) : [];
      if (!pathways.length) {
        return { kind: 'choice_di_script', title: 'Teacher script', tagline: DI_TAGLINE, howTo: '', notice: WS_KEY_NOTICE, packetTitle: title, subtitle: 'No pathways yet', objective: '', longNote: '', empty: true, emptyMessage: 'Enable 2 or 3 pathways in Step 2 to build a Teacher script.', estimatedMinutes: 0, isCheckMode: false, sections: [], wordList: [], caveats: [] };
      }
      var goalTxt = String(s.goal || '').trim();
      var pwLines = pathways.map(function (pw, idx) {
        return { cue: 'Option ' + (idx + 1) + ' (' + pw.title + ')', say: pw.summary || ('Choose ' + pw.title + ' to show your learning.') };
      });
      var pwItems = [];
      pathways.forEach(function (pw, idx) {
        var tag = 'Option ' + (idx + 1) + ': ' + pw.title;
        if (pw.kind === 'concept_sort' && pw.data && Array.isArray(pw.data.cards) && pw.data.cards.length) {
          var catsMap = Object.create(null);
          (pw.data.categories || []).forEach(function (c) { catsMap[c.id] = c.label || c.id; });
          pw.data.cards.slice(0, 4).forEach(function (c) {
            pwItems.push({ primary: tag + ' \u00b7 ' + c.text, secondary: '\u2192 ' + (catsMap[c.category] || c.category) });
          });
        } else if (pw.kind === 'sequence_order' && pw.data && Array.isArray(pw.data.steps) && pw.data.steps.length) {
          pw.data.steps.slice(0, 4).forEach(function (st, si) {
            pwItems.push({ primary: tag + ' \u00b7 Step ' + (si + 1), secondary: (st.label ? st.label + ': ' : '') + st.text });
          });
        } else if (pw.kind === 'cloze_short' && pw.data && Array.isArray(pw.data.questions) && pw.data.questions.length) {
          pw.data.questions.slice(0, 4).forEach(function (q, qi) {
            pwItems.push({ primary: tag + ' \u00b7 Q' + (qi + 1), secondary: String(q.text || '') + '  \u00b7  answer: ' + (Array.isArray(q.answers) ? q.answers.join(' / ') : '') });
          });
        } else if (pw.kind === 'tiered_writing' && pw.data) {
          pwItems.push({ primary: tag + ' \u00b7 Prompt', secondary: pw.data.prompt || pw.summary || 'Tiered writing pathway' });
          if (Array.isArray(pw.data.wordBank) && pw.data.wordBank.length) {
            pwItems.push({ primary: tag + ' \u00b7 Word bank', secondary: pw.data.wordBank.join(', ') });
          }
        }
      });
      if (!pwItems.length) pwItems = pathways.map(function (pw, idx) { return { primary: 'Option ' + (idx + 1), secondary: pw.title }; });
      totalMinutes = 8;
      subtitle = 'UDL Choice Board \u00b7 ' + pathways.length + ' pathways \u00b7 about ' + totalMinutes + ' min';
      objective = goalTxt || ('The student will choose one of ' + pathways.length + ' pathways to demonstrate mastery of ' + title + '.');
      wordList = pathways.map(function (pw) { return pw.title; });
      sections = [
        {
          id: 'intro_choice',
          title: '1. Introduce the shared goal and pathways',
          minutes: 3,
          intent: 'Keep every pathway aligned to the same learning goal while letting students choose their modality.',
          turns: [
            { label: 'My turn', note: 'Read the shared learning goal and preview each option.', lines: [{ cue: 'Goal', say: goalTxt || ('Our goal is ' + title + '. Every option checks this exact same goal.') }].concat(pwLines) },
            { label: 'Together', note: 'Have students think for 5 seconds about which option fits them best.', lines: [{ cue: 'Choose', say: 'Look at the options and pick the one pathway you want to try first.' }] }
          ]
        },
        {
          id: 'test_choice_items',
          title: '2. Pathway sample check and answer key',
          minutes: 3,
          intent: 'Model one sample item per pathway before students open their file. Record + or \u2212 on any warm-up check.',
          turns: [{ label: 'Your turn', note: 'Verify every student knows how to start their chosen pathway.', lines: [{ cue: '', say: 'Point to the pathway you chose and tell me your first step.' }] }],
          showTally: true,
          tallyKey: DI_TALLY_KEY,
          items: pwItems.slice(0, 30)
        },
        {
          id: 'correction',
          title: '3. Fix a miss right away',
          minutes: 0,
          intent: 'Keep feedback calm and specific across every pathway.',
          groups: [{
            kind: 'choice',
            label: 'A missed item or stalled start',
            example: 'Works across Concept Sort, Sequence Order, Cloze, and Tiered Writing.',
            steps: [
              { step: 'My turn', say: 'Let us check the goal first: "' + (goalTxt || title) + '". Watch how I do one example.', note: 'Model one exact item in that pathway.' },
              { step: 'Together', say: 'Let us do the next step together.', note: 'Prompt aloud and verify understanding.' },
              { step: 'Your turn', say: 'Your turn. Try the next item on your own.', note: 'Wait for an independent response.' },
              { step: 'Switch option', say: 'If this pathway feels stuck, remember you can switch to another option that fits you better.', note: 'UDL flexibility without lowering the goal.' }
            ]
          }],
          notes: ['What the file does: students choose one pathway and the results file records both mastery and which pathway they used.']
        },
        {
          id: 'close',
          title: '4. Check and close',
          minutes: 2,
          intent: '',
          teacherSays: [
            'Revisit any sample item with a minus sign above.',
            'Nice work. Open your Choice Board file, pick your pathway, and show what you know.'
          ]
        }
      ];
    } else {
      return { kind: 'choice_di_script', title: 'Teacher script', tagline: DI_TAGLINE, howTo: '', notice: WS_KEY_NOTICE, packetTitle: title, subtitle: 'No activity selected', objective: '', longNote: '', empty: true, emptyMessage: 'Choose an activity in Step 1 to build a Teacher script.', estimatedMinutes: 0, isCheckMode: false, sections: [], wordList: [], caveats: [] };
    }

    return {
      kind: 'choice_di_script',
      title: 'Teacher script',
      tagline: DI_TAGLINE,
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: title,
      subtitle: subtitle,
      objective: objective,
      longNote: '',
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      sections: sections,
      wordList: wordList,
      caveats: [
        'For classroom modeling and guided practice. Never use a Teacher script before or during a Check.',
        'Built offline directly from your cards, steps, prompts, and pathways.'
      ]
    };
  }

  function choiceDiScriptToText(given) {
    var model = (given && given.kind === 'choice_di_script' && Array.isArray(given.sections)) ? given : buildChoiceDiScriptModel(given || {});
    return directInstructionScriptToText(model);
  }

  function buildChoiceDiScriptHtml(given, opts) {
    var model = (given && given.kind === 'choice_di_script' && Array.isArray(given.sections)) ? given : buildChoiceDiScriptModel(given || {});
    return buildDirectInstructionScriptHtml(model, withFamilyLangsOpts(given, opts));
  }

  // ---------------------------------------------------------------------------
  // Quick Naming (Symbol Runner) Direct Instruction Teacher Script
  // Practice only (never used with a 1-minute Check). Supports Incremental
  // Rehearsal (new vs. known folding-in) and sound vs. name cues.
  // ---------------------------------------------------------------------------
  function buildSymbolRunnerDiScriptModel(given) {
    var s = given || {};
    var isCheckMode = s.packetMode === 'check' || s.mode === 'probe' || s.mode === 'check';
    var title = String(s.title || s.modeName || 'Quick Naming Practice').replace(/\s+/g, ' ').trim();
    var rawSyms = Array.isArray(s.symbols) ? s.symbols : [];
    var symbols = rawSyms.map(function (sym) {
      if (typeof sym === 'string') {
        var clean = sym.replace(/\s+/g, ' ').trim();
        return clean ? { display: clean, answer: clean } : null;
      }
      if (!sym || typeof sym !== 'object') return null;
      var disp = String(sym.display || sym.label || sym.word || sym.answer || '').replace(/\s+/g, ' ').trim();
      var ans = String(sym.answer || disp).replace(/\s+/g, ' ').trim();
      return disp ? { display: disp, answer: ans, kind: String(sym.kind || '') } : null;
    }).filter(Boolean);
    if (isCheckMode) {
      return {
        kind: 'symbol_runner_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: 'Not used with a 1-minute Check',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Teacher script is not used with a 1-minute Check. Switch to Practice to model these symbols first.',
        estimatedMinutes: 0,
        isCheckMode: true,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    if (!symbols.length) {
      return {
        kind: 'symbol_runner_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: 'No symbols yet',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Choose a symbol set or enter symbols in Step 1 to build a Teacher script.',
        estimatedMinutes: 0,
        isCheckMode: false,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    var audioMode = String(s.audioMode || 'auto').toLowerCase();
    var modeId = String(s.modeId || '').trim();
    var QN_MATH_CUES = {
      digits_single: { name: 'Single Digits (0-9)', cue: 'Name each digit smoothly left-to-right; contrast look-alike shapes (6 vs. 9, 2 vs. 5) before timing.', fix: 'Trace the shape aloud: "6 has its belly at the bottom; 9 has its circle at the top."' },
      digits_teen_decade: { name: 'Teen vs. Decade Numbers', cue: 'Model contrast pairs aloud: 13 ("thir-TEEN", 1 ten) vs. 30 ("thir-TY", 3 tens); 14 vs. 40; 17 vs. 70.', fix: 'Point to the tens digit first: "1 in front says teen; 3 in front says thirty."' },
      subitize_dots: { name: 'Subitize Dot Patterns', cue: 'Model 5-group chunking: "Spot the group of 5 dots immediately, then count on the extra dots without counting from 1."', fix: 'Circle the 5-group visually: "Five here... six, seven."' },
      math_make_10: { name: 'Make-10 Partners', cue: 'Model filling a ten-frame: "I see 6 filled spaces, so 4 empty spaces remain -> 6 + 4 = 10."', fix: 'Show a quick 10-frame or fingers: "Hold up the shown number; count the folded fingers to reach 10."' },
      math_doubles: { name: 'Doubles Facts', cue: 'Model equal pairs: "Double 4 is 4 + 4 = 8; picture two matching rows of dots."', fix: 'Build two equal rows: "Count one row, then double it by adding the same amount again."' },
      math_mult_2_5_10: { name: '2s, 5s, and 10s Facts', cue: 'Model pattern rules: x2 doubles the number, x5 skip-counts by 5s, x10 places a 0 in the ones place.', fix: 'Match the rule to the factor: "For x5, skip-count by 5s; for x10, shift one place left."' },
      math_squares: { name: 'Multiplication Squares', cue: 'Model square arrays: "6 x 6 is 6 rows of 6; split at 5 if needed: (5 x 6) + (1 x 6) = 36."', fix: 'Use the 5-row anchor: "Start with 5 rows, then add or subtract 1 row to reach the square."' },
      quantity_stroop: { name: 'Quantity Stroop (Count Dots)', cue: 'Model ignoring the printed digit and counting only the dot quantity using 5-groups.', fix: 'Cover the big printed numeral briefly: "Count only the dots, not the number printed behind them."' },
      number_size_stroop: { name: 'Number Value vs. Font Size', cue: 'Model comparing numerical value even when the smaller number is printed in larger type.', fix: 'Ask "Which number is further right on the number line?" ignoring which font looks bigger.' },
    };
    var hoGuides = (root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.getDiGuides === 'function') ? root.AlloPacketHandoff.getDiGuides() : null;
    var mathGuide = modeId && (QN_MATH_CUES[modeId] || (hoGuides && hoGuides.qnMath && hoGuides.qnMath[modeId])) || null;
    var cueRule = mathGuide
      ? mathGuide.cue
      : (audioMode === 'sound'
        ? 'Say the pure sound right away without adding "uh".'
        : (audioMode === 'name' ? 'Say the letter or symbol name cleanly right away.' : 'Say each symbol clearly at a steady pace.'));
    var rehearsal = s.rehearsal === true;
    var newSyms = Array.isArray(s.newSymbols) ? s.newSymbols.map(function (x) { return String(typeof x === 'string' ? x : (x && (x.display || x.answer)) || '').trim(); }).filter(Boolean) : [];
    var knownSyms = Array.isArray(s.knownSymbols) ? s.knownSymbols.map(function (x) { return String(typeof x === 'string' ? x : (x && (x.display || x.answer)) || '').trim(); }).filter(Boolean) : [];
    var hasRehearsalSplit = rehearsal && newSyms.length > 0 && knownSyms.length > 0;
    var newSet = Object.create(null);
    newSyms.forEach(function (x) { newSet[x.toLowerCase()] = true; });
    var firstSym = hasRehearsalSplit ? newSyms[0] : symbols[0].display;
    var secondSym = hasRehearsalSplit ? (newSyms[1] || knownSyms[0]) : (symbols[1] ? symbols[1].display : symbols[0].display);
    var checkMin = Math.max(2, Math.min(8, Math.ceil(symbols.length * 0.25)));
    var totalMinutes = 2 + checkMin + 2;
    var introTurns = hasRehearsalSplit ? [
      {
        label: 'My turn',
        note: 'Pre-teach the ' + newSyms.length + (newSyms.length === 1 ? ' new symbol' : ' new symbols') + ' first, then fold in known symbols (1 new + 1 known, then 2, then 3).',
        lines: [
          { cue: 'New symbols', say: 'My turn. Today we have ' + newSyms.length + ' new ' + (newSyms.length === 1 ? 'symbol' : 'symbols') + ': ' + newSyms.join(', ') + '. ' + cueRule },
          { cue: firstSym, say: 'Watch and listen. This is "' + firstSym + '".' }
        ]
      },
      {
        label: 'Together',
        note: 'Echo each new symbol, then alternate with known symbols (' + knownSyms.slice(0, 4).join(', ') + ').',
        lines: [
          { cue: 'Together', say: 'Say it with me: "' + firstSym + '". Now read this quick mix with me: "' + firstSym + '", "' + knownSyms[0] + '", "' + firstSym + '".' }
        ]
      }
    ] : [
      {
        label: 'My turn',
        note: 'Model naming the opening symbols cleanly at a steady rhythm.',
        lines: [
          { cue: 'Rule', say: 'Today we are practicing quick, accurate naming. ' + cueRule },
          { cue: 'Model', say: 'My turn. Listen: "' + firstSym + '"' + (secondSym !== firstSym ? (', "' + secondSym + '"') : '') + '.' }
        ]
      },
      {
        label: 'Together',
        note: 'Read the opening symbols together at an even pace.',
        lines: [{ cue: 'Together', say: 'Read with me: "' + symbols.slice(0, 4).map(function (x) { return x.display; }).join('", "') + '".' }]
      }
    ];
    var sections = [
      {
        id: 'intro_sr',
        title: hasRehearsalSplit ? '1. Pre-teach new symbols (Incremental Rehearsal)' : '1. Introduce and model the symbols',
        minutes: 2,
        intent: hasRehearsalSplit
          ? 'Introduce new symbols clearly, then fold each one among known symbols so students experience high accuracy.'
          : 'Model crisp, accurate naming before asking for speed.',
        turns: introTurns,
        teacherDoes: [s.control === 'lockon' ? 'Point at each symbol before naming it to match Point-at-the-card-first practice.' : 'Accuracy comes before speed: pause to correct any hesitation right away.']
      },
      {
        id: 'test_sr_symbols',
        title: '2. Quick naming check',
        minutes: checkMin,
        intent: 'Point to each symbol in order. Record + (accurate and automatic) or \u2212 (hesitated or missed, ask again).',
        turns: [{ label: 'Your turn', note: 'Student names each symbol cleanly without rushing into guesses.', lines: [{ cue: '', say: 'Your turn. Name each symbol as I point to it.' }] }],
        showTally: true,
        tallyKey: DI_TALLY_KEY,
        items: symbols.slice(0, 50).map(function (sym) {
          var isNew = hasRehearsalSplit && !!newSet[sym.display.toLowerCase()];
          var tag = hasRehearsalSplit ? (isNew ? 'New symbol (fold in with known)' : 'Known symbol') : (sym.answer && sym.answer !== sym.display ? ('Answer: ' + sym.answer) : cueRule);
          return { primary: sym.display, secondary: tag };
        })
      },
      {
        id: 'correction',
        title: '3. Fix a miss right away',
        minutes: 0,
        intent: 'Give immediate modeling without guessing, then fold the missed symbol back after two known items.',
        groups: [{
          kind: 'symbol_runner',
          label: 'A missed or hesitant symbol',
          example: 'Shown with "' + firstSym + '". Use whichever symbol the student missed.',
          steps: [
            { step: 'My turn', say: 'My turn. That is "' + firstSym + '".' + (mathGuide && mathGuide.fix ? (' ' + mathGuide.fix) : ''), note: 'Model immediately so the student does not practice an error.' },
            { step: 'Together', say: 'Say it with me: "' + firstSym + '".', note: 'Echo together cleanly.' },
            { step: 'Your turn', say: 'Your turn. What is this?', note: 'Wait for a crisp, confident answer.' },
            { step: 'Fold back', say: 'Ask two symbols the student already knows, then show "' + firstSym + '" once more.', note: 'Locks in accurate recall before moving on.' }
          ]
        }],
        notes: [hasRehearsalSplit
          ? 'What the file does: mixes each new symbol with 1, then 2, then 3 known symbols in an untimed Practice file, showing each new symbol with its answer first.'
          : 'What the file does: untimed Practice mode with immediate retry after a miss and optional symbol audio.']
      },
      {
        id: 'close',
        title: '4. Check and close',
        minutes: 2,
        intent: '',
        teacherSays: [
          'Ask again any symbol with a minus sign above.',
          'Nice steady naming. Now open your Quick Naming practice file.'
        ],
        teacherDoes: ['Keep any symbols with repeated misses for tomorrow\'s Incremental Rehearsal set.']
      }
    ];
    return {
      kind: 'symbol_runner_di_script',
      title: 'Teacher script',
      tagline: DI_TAGLINE,
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: title,
      subtitle: symbols.length + (symbols.length === 1 ? ' symbol' : ' symbols') + (hasRehearsalSplit ? (' \u00b7 ' + newSyms.length + ' new, ' + knownSyms.length + ' known') : '') + ' \u00b7 about ' + totalMinutes + ' min',
      objective: 'The student will accurately name ' + symbols.length + (symbols.length === 1 ? ' symbol' : ' symbols') + ' (' + symbols.slice(0, 8).map(function (x) { return x.display; }).join(', ') + (symbols.length > 8 ? ', and more' : '') + ') at a steady pace.',
      longNote: symbols.length > 20 ? 'This set has ' + symbols.length + ' symbols. Pre-teach 3 to 5 unfamiliar symbols first, then practice the full set in the file.' : '',
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      sections: sections,
      wordList: symbols.map(function (x) { return x.display; }),
      caveats: [
        'For classroom warm-up and guided fluency practice. Never use a Teacher script before or during a 1-minute Check.',
        'Built offline directly from your chosen symbol list.'
      ]
    };
  }

  function symbolRunnerDiScriptToText(given) {
    var model = (given && given.kind === 'symbol_runner_di_script' && Array.isArray(given.sections)) ? given : buildSymbolRunnerDiScriptModel(given || {});
    return directInstructionScriptToText(model);
  }

  function buildSymbolRunnerDiScriptHtml(given, opts) {
    var model = (given && given.kind === 'symbol_runner_di_script' && Array.isArray(given.sections)) ? given : buildSymbolRunnerDiScriptModel(given || {});
    return buildDirectInstructionScriptHtml(model, withFamilyLangsOpts(given, opts));
  }

  // ---------------------------------------------------------------------------
  // Unit Learning Playlist Direct Instruction Teacher Launch Guide (2026-12-12, Wave 4)
  // Structured 4-step launch script (Launch arc, Stage-by-stage cues, Fix a stall,
  // Check and close) with strict Check-stage boundaries and live +/- check-in tally.
  // ---------------------------------------------------------------------------
  function playlistStageDiCue(stage) {
    var act = String((stage && stage.activity) || '').toLowerCase();
    var dom = String((stage && stage.domain) || '').toLowerCase();
    if (stage && (stage.mode === 'probe' || stage.mode === 'check')) {
      return 'Check stage: read standard neutral directions only. Do not teach, model, hint, or coach answers on this stage.';
    }
    if (/^(isolation|blending|segmentation|counting|manipulation|rhyming|syllable_|sound_sort|word_families)/.test(act)) {
      return 'My turn: say one model word and tap each sound clearly (no "uh" after consonants). Together: do one with the group. Your turn: students complete this sound stage on their own.';
    }
    if (/^(decoding|mapping|missing_letter|orthography|word_scramble|spelling_bee|letter_tracing|read_sentence|sentence_match|read_passage)/.test(act)) {
      return 'My turn: show how to match each sound to its spelling or read left to right. Together: solve one sample item. Your turn: students read or spell independently using retry feedback.';
    }
    if (/^vocab_/.test(act) || dom.indexOf('vocab') >= 0) {
      return 'My turn: say each key word, give its plain meaning, and read one example. Together: have students say the word and tell its meaning. Your turn: students complete the vocabulary questions.';
    }
    if (act === 'read_along' || dom.indexOf('read-along') >= 0 || dom.indexOf('read along') >= 0) {
      return 'My turn: preview 2 to 3 key words and read the opening line smoothly. Together: echo-read one line. Your turn: students follow along and replay any tricky sentence.';
    }
    if (act === 'maze' || act === 'cbm_maze' || dom.indexOf('maze') >= 0) {
      return 'My turn: read the whole sentence past the first blank and test all three choices aloud. Together: choose one blank together and explain why it fits. Your turn: students finish the passage.';
    }
    if (act === 'symbol_runner' || dom.indexOf('naming') >= 0) {
      return 'My turn: name 2 to 3 tricky symbols clearly at a steady pace. Together: choral-name one short row. Your turn: students build steady accuracy in Practice mode.';
    }
    if (/^(concept_sort|sequence_order|tiered_writing|choice_board)/.test(act) || dom.indexOf('choice') >= 0 || dom.indexOf('writ') >= 0) {
      return 'My turn: think aloud through one sort rule, step, or sentence starter. Together: place or draft one example with students. Your turn: students complete the stage and check their work.';
    }
    if (/^(math_|manip_|stem_|life_)/.test(act) || dom.indexOf('math') >= 0 || dom.indexOf('stem') >= 0 || dom.indexOf('life') >= 0) {
      return 'My turn: work one example step by step while naming the strategy aloud. Together: solve one example with the group. Your turn: students complete the practice items and use built-in retry cues.';
    }
    return 'My turn: demonstrate one item from this stage aloud. Together: complete one example with the group. Your turn: students finish the stage independently.';
  }

  function buildPlaylistDiScriptModel(given) {
    var s = given || {};
    var title = String(s.title || '').trim() || 'Unit Learning Playlist';
    var rawStages = Array.isArray(s.stages) ? s.stages : [];
    var stages = rawStages.filter(Boolean).map(function (st, idx) {
      var act = String(st.activity || '').trim();
      var mode = (st.mode === 'probe' || st.mode === 'check') ? 'probe' : 'practice';
      return {
        index: Number(st.index || (idx + 1)),
        label: String(st.label || act || ('Stage ' + (idx + 1))).trim(),
        activity: act,
        domain: String(st.domain || '').trim(),
        mode: mode,
        itemCount: Math.max(0, Number(st.itemCount || 0)),
        summary: String(st.summary || '').trim(),
      };
    });
    var practiceStages = stages.filter(function (st) { return st.mode !== 'probe'; });
    var checkStages = stages.filter(function (st) { return st.mode === 'probe'; });
    var allCheck = stages.length > 0 && practiceStages.length === 0;
    if (!stages.length || allCheck) {
      return {
        kind: 'playlist_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: DI_HOW_TO,
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: '',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: allCheck
          ? 'Every stage in this playlist is a Check stage. Check stages use neutral directions only and do not include a Direct Instruction teaching script.'
          : 'Add at least one Practice stage in Step 1 to generate a Unit Teacher Script.',
        estimatedMinutes: 0,
        isCheckMode: allCheck,
        l1Note: null,
        followUp: null,
        sections: [],
        wordList: [],
        caveats: ['Built offline directly from your unit playlist stages.']
      };
    }
    var homeLangs = Array.isArray(s.homeLanguages) ? s.homeLanguages.filter(Boolean) : [];
    var glossKeys = (s.bilingualGlossary && typeof s.bilingualGlossary === 'object' && !checkStages.length)
      ? Object.keys(s.bilingualGlossary).filter(Boolean)
      : [];
    var totalItems = stages.reduce(function (acc, st) { return acc + (st.itemCount || 0); }, 0);
    var stageMinutes = Math.max(4, Math.min(18, practiceStages.length * 2));
    var totalMinutes = 2 + stageMinutes + 3 + 2;
    var launchNotes = [];
    if (s.adaptiveScaffold) launchNotes.push('Adaptive hints and stretch items are turned on for Practice stages.');
    if (homeLangs.length) launchNotes.push('Home-language directions included: ' + homeLangs.join(', ').toUpperCase() + '.');
    if (glossKeys.length) launchNotes.push('Key bilingual glossary terms to preview before Stage 1: ' + glossKeys.slice(0, 8).join(', ') + (glossKeys.length > 8 ? ', and more' : '') + '.');
    if (s.stationMode) launchNotes.push('Station Mode is on: remind students to tap Finish and reset the shared device for the next classmate.');
    if (checkStages.length) launchNotes.push('Boundary note: ' + checkStages.length + (checkStages.length === 1 ? ' stage is a Check stage' : ' stages are Check stages') + ' — give neutral directions only there and skip hints or modeling.');

    // 2026-12-13 (Wave 22): Resolve safe 1-click stage DI script launch links for Practice Playlist stages
    // (never emitted for Check stages).
    var playlistStageMakerHref = function (st) {
      if (!st || st.mode === 'probe') return '';
      var act = String(st.activity || '').trim().toLowerCase();
      if (!act) return '';
      if (/^(?:isolation|blending|segmentation|counting|mapping|missing_letter|orthography|word_scramble|spelling_bee|decoding|rhyming|word_families|sound_sort|syllable_blending|syllable_counting|manipulation|read_sentence|sentence_match|read_passage)$/.test(act)) {
        return 'packets-make.html#activities=' + encodeURIComponent(act) + '&script=1';
      }
      if (/^vocab_/.test(act)) return 'packets-vocab.html#practice-mode&script=1';
      if (act === 'read_along') return 'packets-read-along.html#practice-mode&script=1';
      if (act === 'maze_reading') return 'packets-maze.html#practice-mode&script=1';
      if (act === 'symbol_runner') return 'packets-symbol-runner.html#script=1';
      if (/^(?:concept_sort|sequence_order|tiered_writing|choice_board)$/.test(act)) {
        return 'packets-choice.html#activity=' + encodeURIComponent(act) + '&practice-mode&script=1';
      }
      if (/^math_/.test(act)) return 'packets-math-practice.html#script=1';
      if (/^manip_/.test(act)) return 'packets-manipulatives.html#activity=' + encodeURIComponent(act) + '&script=1';
      return '';
    };

    var stageItems = stages.map(function (st) {
      var meta = [st.domain, st.mode === 'probe' ? 'Check stage' : 'Practice stage', st.itemCount ? (st.itemCount + (st.itemCount === 1 ? ' item' : ' items')) : ''].filter(Boolean).join(' \u00b7 ');
      var stageHref = playlistStageMakerHref(st);
      var itemObj = {
        primary: 'Stage ' + st.index + ': ' + st.label,
        secondary: (meta ? (meta + ' \u2014 ') : '') + playlistStageDiCue(st) + (st.summary ? (' (' + st.summary + ')') : ''),
        tally: st.mode !== 'probe',
      };
      if (stageHref) {
        itemObj.href = stageHref;
        itemObj.hrefLabel = 'Open stage script';
      }
      return itemObj;
    });

    var sections = [
      {
        id: 'launch',
        title: '1. Launch the unit arc',
        minutes: 2,
        intent: 'Show students the whole ' + stages.length + '-stage roadmap so everyone knows what comes first, how to transition, and when to save work.',
        turns: [{
          label: 'My turn',
          note: 'Preview every stage on the board or Unit Passport before students open the file.',
          lines: [
            { cue: 'Overview', say: 'Today we are working through "' + title + '" in ' + stages.length + (stages.length === 1 ? ' stage.' : ' stages.') },
            { cue: 'Roadmap', say: 'Start at Stage 1 ("' + stages[0].label + '") and move in order all the way to Stage ' + stages.length + ' ("' + stages[stages.length - 1].label + '").' },
            { cue: 'Save', say: 'At the end, save your one results file so we can see how every stage went.' }
          ]
        }],
        teacherDoes: [
          'Point to each stage name on the Unit Passport or board before students open their file.',
          'Name the expected transition routine between stages (e.g., check off the box on the Unit Passport, then click Next stage).'
        ],
        notes: launchNotes,
      },
      {
        id: 'stages',
        title: '2. Stage-by-stage Direct Instruction cues',
        minutes: stageMinutes,
        intent: 'Brief I Do, We Do, You Do launch for each Practice stage, with a clear boundary on any Check stage.',
        turns: [{
          label: 'Together',
          note: 'Before each Practice stage, run a 1-minute My turn / Together / Your turn cue below.',
          lines: [{ cue: 'Launch', say: 'Check your roadmap, listen for our quick example, then complete this stage.' }]
        }],
        showTally: true,
        tallyKey: DI_TALLY_KEY,
        items: stageItems,
        teacherDoes: ['Use the + / \u2212 buttons (or checkboxes on paper) to note which Practice stages went smoothly and which need a quick small-group reteach.'],
        notes: checkStages.length
          ? ['Reminder: pause coaching before any Check stage so independent check scores stay clean.']
          : ['All stages in this playlist are Practice stages with built-in student retry feedback.'],
      },
      {
        id: 'correction',
        title: '3. Fix a stall or miss right away',
        minutes: 3,
        intent: 'Consistent 4-step corrective loop whenever a student stalls on a Practice stage.',
        groups: [{
          kind: 'playlist',
          label: 'A stalled or missed Practice stage',
          example: 'Use on Practice stages only. Pause coaching before any Check stage.',
          steps: [
            { step: 'My turn', say: 'My turn. Watch and listen as I work one item clearly aloud.', note: 'Model immediately so the student does not practice an error.' },
            { step: 'Together', say: 'Let us try one item together step by step.', note: 'Guide together until firm.' },
            { step: 'Your turn', say: 'Your turn. Try the next item on your own.', note: 'Watch for an independent correct response.' },
            { step: 'Come back later', say: 'Move ahead for two items, then check back once more before switching stages.', note: 'Confirms retention before transitioning.' }
          ]
        }],
        teacherDoes: ['Use the Unit Passport note line to jot any tricky word, sound, or skill for tomorrow\'s warm-up.'],
      },
      {
        id: 'close',
        title: '4. Check and close',
        minutes: 2,
        intent: '',
        teacherSays: [
          'Revisit any Practice stage with a minus sign above before closing.',
          'Check that every student saved their unified results file (or scanned their Sealed QR code) at the end of Stage ' + stages.length + '.'
        ],
        teacherDoes: [
          'Drop returned files into Add up results to see stage-by-stage performance and launch next-day Teacher scripts.'
        ],
      }
    ];

    return {
      kind: 'playlist_di_script',
      title: 'Teacher script',
      tagline: DI_TAGLINE,
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: title,
      subtitle: stages.length + (stages.length === 1 ? ' stage' : ' stages')
        + (totalItems ? (' \u00b7 ' + totalItems + (totalItems === 1 ? ' item' : ' items')) : '')
        + (checkStages.length ? (' \u00b7 ' + practiceStages.length + ' practice, ' + checkStages.length + ' check') : '')
        + ' \u00b7 about ' + totalMinutes + ' min',
      objective: 'Students will complete ' + stages.length + (stages.length === 1 ? ' unit stage' : ' unit stages')
        + ' (' + stages.slice(0, 4).map(function (st) { return st.label; }).join(' \u2192 ') + (stages.length > 4 ? ' \u2192 \u2026' : '') + ') with clear teacher launch cues and smooth transitions.',
      longNote: stages.length > 5 ? 'This unit has ' + stages.length + ' stages. Consider launching Stages 1\u20133 first and pausing for a quick group check-in before the remaining stages.' : '',
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      sections: sections,
      wordList: practiceStages.map(function (st) { return 'Stage ' + st.index + ': ' + st.label; }),
      caveats: [
        'For classroom launch, transitions, and guided Practice stages. Keep Check stages neutral and uncoached.',
        'Built offline directly from your Unit Learning Playlist stages.'
      ]
    };
  }

  function playlistDiScriptToText(given) {
    var model = (given && given.kind === 'playlist_di_script' && Array.isArray(given.sections)) ? given : buildPlaylistDiScriptModel(given || {});
    return directInstructionScriptToText(model);
  }

  function buildPlaylistDiScriptHtml(given, opts) {
    var model = (given && given.kind === 'playlist_di_script' && Array.isArray(given.sections)) ? given : buildPlaylistDiScriptModel(given || {});
    return buildDirectInstructionScriptHtml(model, withFamilyLangsOpts(given, opts));
  }

  // ---------------------------------------------------------------------------
  // Present & Print Word Cards Direct Instruction Drill Script (2026-12-13, Wave 5)
  // Structured 4-step small-group word-card drill (Model & Lead, Card-by-Card Drill
  // with live +/- tally, 4-step Fix a Miss, Check and Close).
  // ---------------------------------------------------------------------------
  function buildWordCardsDiScriptModel(given) {
    var s = given || {};
    var title = String(s.title || '').trim() || 'Word Cards';
    var isCheckMode = s.isCheckMode === true || s.mode === 'probe' || s.mode === 'check' || s.packetMode === 'check';
    var rawEntries = Array.isArray(s.entries) ? s.entries : (Array.isArray(s.words) ? s.words : []);
    var seen = Object.create(null);
    var entries = [];
    rawEntries.forEach(function (raw) {
      if (!raw) return;
      var word = typeof raw === 'string' ? raw.trim() : String(raw.word || '').trim();
      if (!word) return;
      var low = word.toLowerCase();
      if (seen[low] || entries.length >= 60) return;
      seen[low] = true;
      var phonemes = [];
      if (typeof raw === 'object') {
        var rawPh = Array.isArray(raw.phonemes) ? raw.phonemes : (Array.isArray(raw.sounds) ? raw.sounds : []);
        rawPh.forEach(function (ph) {
          var lbl = typeof ph === 'string' ? ph.trim() : String((ph && (ph.label || ph.sound || ph.phoneme)) || '').trim();
          if (lbl) phonemes.push(lbl);
        });
      }
      entries.push({
        word: word,
        phonemes: phonemes,
        definition: typeof raw === 'object' ? String(raw.definition || raw.meaning || raw.def || '').replace(/\s+/g, ' ').trim() : '',
        example: typeof raw === 'object' ? String(raw.example || '').replace(/\s+/g, ' ').trim() : '',
        syllables: typeof raw === 'object' ? String(raw.syllables || '').trim() : '',
      });
    });

    if (isCheckMode || !entries.length) {
      return {
        kind: 'word_cards_di_script',
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: DI_HOW_TO,
        notice: WS_KEY_NOTICE,
        packetTitle: title,
        subtitle: '',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: isCheckMode
          ? 'This word card set is in Check mode. Do not run a Direct Instruction drill before or during an independent check.'
          : 'Add at least one word to generate a Word Card Teacher Script.',
        estimatedMinutes: 0,
        isCheckMode: isCheckMode,
        l1Note: null,
        followUp: null,
        sections: [],
        wordList: [],
        caveats: ['Built offline directly from your loaded word cards.']
      };
    }

    var hasPhonemes = entries.some(function (e) { return e.phonemes.length > 0; });
    var hasDefs = entries.some(function (e) { return !!e.definition; });
    var first = entries[0];
    var second = entries[1] || entries[0];
    var firstSounds = first.phonemes.length ? ('/' + first.phonemes.join('/ /') + '/') : '';
    var drillMin = Math.max(3, Math.min(10, Math.ceil(entries.length * 0.4)));
    var totalMinutes = 2 + drillMin + 2 + 2;

    var myTurnLines = [];
    if (hasPhonemes && firstSounds) {
      myTurnLines.push({ cue: 'Sound & read', say: 'My turn. Hold up "' + first.word + '". Listen to each sound: ' + firstSounds + '. Blend them smoothly: "' + first.word + '".' });
    } else {
      myTurnLines.push({ cue: 'Read', say: 'My turn. Hold up "' + first.word + '". Read it smoothly: "' + first.word + '".' });
    }
    if (hasDefs && first.definition) {
      myTurnLines.push({ cue: 'Meaning', say: '"' + first.word + '" means: ' + first.definition + (first.example ? (' For example: ' + first.example) : '') });
    }

    var togetherLines = [];
    if (hasPhonemes && firstSounds) {
      togetherLines.push({ cue: 'Blend together', say: 'Together. Say each sound in "' + first.word + '" with me (' + firstSounds + '), then read the whole word: "' + first.word + '".' });
    } else {
      togetherLines.push({ cue: 'Read together', say: 'Together. Say "' + first.word + '"' + (second !== first ? (' and "' + second.word + '"') : '') + ' with me at an even pace.' });
    }
    if (hasDefs && first.definition) {
      togetherLines.push({ cue: 'Check meaning', say: 'Tell me in your own words: what does "' + first.word + '" mean?' });
    }

    var cardItems = entries.map(function (e) {
      var parts = [];
      if (e.phonemes.length) parts.push('/' + e.phonemes.join('/ /') + '/');
      if (e.syllables && e.syllables.indexOf('\u00b7') >= 0) parts.push(e.syllables);
      if (e.definition) parts.push(e.definition);
      if (e.example) parts.push('Ex: ' + e.example);
      return {
        primary: e.word,
        secondary: parts.length ? parts.join(' \u00b7 ') : 'Read smoothly and check meaning aloud.',
        wordKey: e.word.toLowerCase(),
      };
    });

    var sections = [
      {
        id: 'model_cards',
        title: '1. Model and lead the opening cards',
        minutes: 2,
        intent: hasPhonemes && hasDefs
          ? 'Show students how to blend the sounds cleanly and connect the word to its plain meaning.'
          : (hasPhonemes
            ? 'Model smooth sound-by-sound blending without adding "uh" after consonants.'
            : 'Model clear pronunciation and plain-language meaning on the opening cards.'),
        turns: [
          { label: 'My turn', note: 'Hold the first card clearly where everyone can see the letters and picture.', lines: myTurnLines },
          { label: 'Together', note: 'Choral-read the opening cards together until every voice is crisp.', lines: togetherLines }
        ],
        teacherDoes: [
          'Keep a brisk, steady rhythm: show the card, pause 2 seconds for thinking time, then signal for a group or individual response.',
          hasPhonemes ? 'Point under each sound left to right during blending, then sweep smoothly under the whole word.' : 'Point to the picture or example sentence only after students attempt the word.'
        ]
      },
      {
        id: 'drill_cards',
        title: '2. Card-by-card Direct Instruction drill',
        minutes: drillMin,
        intent: 'Show each card in order. Tap + for accurate first-try reading/meaning, or \u2212 to add the card to the Ask-again bar below.',
        turns: [{
          label: 'Your turn',
          note: 'Students read each card (and give a quick meaning when vocabulary definitions are shown).',
          lines: [{ cue: 'Cue', say: hasDefs ? 'Your turn. Read the word clearly, then tell what it means.' : 'Your turn. Sound it out if you need to, then read the whole word smoothly.' }]
        }],
        showTally: true,
        tallyKey: DI_TALLY_KEY,
        items: cardItems,
        notes: [
          entries.length > 10
            ? 'This deck has ' + entries.length + ' cards. Drill 6 to 8 high-priority cards first, then fold in the remaining cards once firm.'
            : 'Shuffle card order on a second pass to verify true recognition rather than memorized sequence.'
        ]
      },
      {
        id: 'correction',
        title: '3. Fix a miss right away',
        minutes: 2,
        intent: 'Stop guesses immediately with calm 4-step correction, then fold the card back after two known cards.',
        groups: [{
          kind: 'word_cards',
          label: 'A missed or hesitant word card',
          example: 'Shown with "' + first.word + '". Use whichever card the student missed.',
          steps: [
            { step: 'My turn', say: 'My turn. That word is "' + first.word + '".' + (firstSounds ? (' Listen: ' + firstSounds + ' \u2192 "' + first.word + '".') : '') + (first.definition ? (' It means: ' + first.definition + '.') : ''), note: 'Model immediately so the student does not rehearse an error.' },
            { step: 'Together', say: 'Say it with me: "' + first.word + '".', note: 'Read together smoothly once or twice.' },
            { step: 'Your turn', say: 'Your turn. Read this card.', note: 'Wait for a firm independent response.' },
            { step: 'Fold back', say: 'Tuck "' + first.word + '" two cards back in the stack, show two known cards, then show "' + first.word + '" again.', note: 'Builds durable recall before moving on.' }
          ]
        }]
      },
      {
        id: 'close',
        title: '4. Check and close',
        minutes: 2,
        intent: '',
        teacherSays: [
          'Ask again every card with a minus sign above before wrapping up.',
          'Strong work reading these cards. Next, practice these same words in your independent file.'
        ],
        teacherDoes: [
          'Keep any repeated-miss cards at the front of tomorrow\'s small-group stack or launch Quick Naming / Vocabulary Practice.'
        ]
      }
    ];

    return {
      kind: 'word_cards_di_script',
      title: 'Teacher script',
      tagline: DI_TAGLINE,
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: title,
      subtitle: entries.length + (entries.length === 1 ? ' word card' : ' word cards')
        + (hasPhonemes && hasDefs ? ' \u00b7 sounds & meanings' : (hasPhonemes ? ' \u00b7 phonics & sounds' : (hasDefs ? ' \u00b7 vocabulary' : '')))
        + ' \u00b7 about ' + totalMinutes + ' min',
      objective: 'Students will accurately read ' + entries.length + (entries.length === 1 ? ' word card' : ' word cards')
        + (hasDefs ? ' and explain their plain meanings' : '')
        + ' (' + entries.slice(0, 6).map(function (e) { return e.word; }).join(', ') + (entries.length > 6 ? ', and more' : '') + ').',
      longNote: entries.length > 15 ? 'Tip: split ' + entries.length + ' cards into two short 5-minute drills (6\u20138 cards per round) so pacing stays brisk and high-success.' : '',
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      sections: sections,
      wordList: entries.map(function (e) { return e.word; }),
      caveats: [
        'For small-group or whole-class card presentation and guided drills.',
        'Built offline directly from your loaded Present & print word cards.'
      ]
    };
  }

  function wordCardsDiScriptToText(given) {
    var model = (given && given.kind === 'word_cards_di_script' && Array.isArray(given.sections)) ? given : buildWordCardsDiScriptModel(given || {});
    return directInstructionScriptToText(model);
  }

  function buildWordCardsDiScriptHtml(given, opts) {
    var model = (given && given.kind === 'word_cards_di_script' && Array.isArray(given.sections)) ? given : buildWordCardsDiScriptModel(given || {});
    return buildDirectInstructionScriptHtml(model, withFamilyLangsOpts(given, opts));
  }

  // ---------------------------------------------------------------------------
  // Universal Structured DI Script Model Builder + Math / Manipulatives / STEM /
  // Life Skills Interactive Live-Tally Script Models (2026-12-13)
  // ---------------------------------------------------------------------------
  function buildCustomDiScriptModel(given) {
    var s = given || {};
    var kind = String(s.kind || 'custom_di_script');
    var isCheckMode = s.isCheckMode === true || s.mode === 'probe' || s.mode === 'check' || s.packetMode === 'check';
    var packetTitle = String(s.packetTitle || s.title || 'Practice Packet').replace(/\s+/g, ' ').trim();
    if (isCheckMode) {
      return {
        kind: kind,
        title: 'Teacher script',
        tagline: DI_TAGLINE,
        howTo: '',
        notice: WS_KEY_NOTICE,
        packetTitle: packetTitle,
        subtitle: 'Not used with a Check',
        objective: '',
        longNote: '',
        empty: true,
        emptyMessage: 'Teacher scripts are for Practice mode only. Switch to Practice to model before independent work.',
        estimatedMinutes: 0,
        isCheckMode: true,
        sections: [],
        wordList: [],
        caveats: []
      };
    }
    var rawItems = Array.isArray(s.items) ? s.items : [];
    var items = rawItems.map(function (it, idx) {
      if (typeof it === 'string') return { primary: it.trim(), secondary: '' };
      if (!it || typeof it !== 'object') return null;
      var primary = String(it.primary || it.prompt || it.word || ('Item ' + (idx + 1))).replace(/\s+/g, ' ').trim();
      var secondary = String(it.secondary || it.cue || it.workedExample || '').replace(/\s+/g, ' ').trim();
      var rawHref = typeof it.href === 'string' ? it.href.trim() : '';
      var safeHref = (rawHref && !/\.\./.test(rawHref) && /^[a-z0-9_.-]+\.html(?:#[^\s<>"']*)?$/i.test(rawHref)) ? rawHref : '';
      var hrefLabel = safeHref ? String(it.hrefLabel || 'Open station').replace(/\s+/g, ' ').trim().slice(0, 40) : '';
      if (!primary) return null;
      return safeHref ? { primary: primary, secondary: secondary, href: safeHref, hrefLabel: hrefLabel } : { primary: primary, secondary: secondary };
    }).filter(Boolean);
    var miscList = Array.isArray(s.misconceptions) ? s.misconceptions : [];
    var firstPrimary = items[0] ? items[0].primary : 'Item 1';
    var demoText = String(s.parallelDemo || '').trim();
    var demoSay = String(s.demoSay || s.concreteCue || '').trim();
    var stretchList = Array.isArray(s.stretchItems) ? s.stretchItems.filter(Boolean) : [];
    var checkMin = Math.max(2, Math.min(10, Math.ceil(Math.max(1, items.length) * 0.8)));
    var totalMinutes = Number(s.estimatedMinutes) > 0 ? Number(s.estimatedMinutes) : (3 + checkMin + 2);
    var introTurns = [
      {
        label: 'My turn',
        note: String(s.iDoNote || 'Model a parallel example with different numbers or content so Item 1 stays unspoiled.'),
        lines: [
          demoText ? { cue: 'Parallel model', say: demoText } : { cue: 'Model', say: 'Watch how I work through this step by step.' },
          demoSay ? { cue: 'Think aloud', say: demoSay } : null
        ].filter(Boolean)
      },
      {
        label: 'Together',
        note: String(s.weDoNote || 'Walk through Item 1 together before independent practice.'),
        lines: [
          { cue: 'Together', say: 'Let us do the first one together ("' + firstPrimary + '"). Tell me the first step before we enter an answer.' }
        ]
      }
    ];
    var corrGroups = miscList.length ? miscList.map(function (m) {
      var ifText = Array.isArray(m) ? String(m[0] || '') : String((m && (m.when || m.ifText || m.label)) || 'A student misses an item');
      var fixText = Array.isArray(m) ? String(m[1] || '') : String((m && (m.fix || m.say)) || 'Model the correct step, rebuild together, then retry.');
      return {
        kind: kind,
        label: 'If the student: ' + ifText,
        example: '',
        steps: [
          { step: 'My turn', say: fixText, note: 'Model immediately with clear visual or verbal cues.' },
          { step: 'Together', say: 'Try that step with me right now.', note: 'Guide the student through the exact corrected move.' },
          { step: 'Your turn', say: 'Now try one on your own and explain why it works.', note: 'Confirm independent accuracy before moving on.' }
        ]
      };
    }) : [{
      kind: kind,
      label: 'A missed or hesitant item',
      example: 'Use whichever item the student missed.',
      steps: [
        { step: 'My turn', say: 'My turn. Watch how I check each part carefully.', note: 'Model immediately so errors are not rehearsed.' },
        { step: 'Together', say: 'Let us do this step together.', note: 'Complete one guided trial together.' },
        { step: 'Your turn', say: 'Your turn. Try it on your own now.', note: 'Go back 1 item before retrying independently.' }
      ]
    }];
    var sections = Array.isArray(s.sections) && s.sections.length ? s.sections : [
      {
        id: 'intro_custom',
        title: String(s.introTitle || '1. I Do & We Do — Model with a parallel example'),
        minutes: 3,
        intent: String(s.objective || 'Model the strategy explicitly with different numbers or content before asking students to try independently.'),
        turns: introTurns,
        teacherDoes: Array.isArray(s.teacherDoes) && s.teacherDoes.length ? s.teacherDoes : ['Keep student eyes on the visual model or rule while thinking aloud.']
      },
      {
        id: 'practice_items',
        title: String(s.itemsTitle || '2. Guided to independent practice tally'),
        minutes: checkMin,
        intent: 'Mark + if accurate on the first try, or \u2212 if guided or retried (adds the item to the Ask-again bar below).',
        turns: [{ label: 'Your turn', note: 'Student completes each item and explains their reasoning.', lines: [{ cue: '', say: String(s.youDoSay || 'Your turn. Work through each item carefully and check your answer.') }] }],
        showTally: items.length > 0,
        tallyKey: DI_TALLY_KEY,
        items: items.slice(0, 60)
      },
      {
        id: 'correction',
        title: '3. Fix a miss right away',
        minutes: 0,
        intent: 'Use the matching watch-for fix below, practice one step together, then return after 1–2 items.',
        groups: corrGroups,
        notes: stretchList.length
          ? ['Stretch items (do not pre-teach today; keep fresh for after mastery): ' + stretchList.map(function (st) { return String((st && (st.prompt || st.word || st)) || '').trim(); }).filter(Boolean).join(' | ')]
          : (Array.isArray(s.notes) ? s.notes : [])
      },
      {
        id: 'close',
        title: '4. Check and close',
        minutes: 2,
        intent: '',
        teacherSays: [
          'Ask again any item with a minus sign above before closing.',
          String(s.closeSay || 'Great focus today. Open your practice file to build speed and confidence.')
        ],
        teacherDoes: [String(s.closeDoes || 'Keep any repeated misses for tomorrow\'s warm-up or small-group table.')]
      }
    ];
    return {
      kind: kind,
      title: String(s.scriptTitle || 'Teacher script'),
      tagline: String(s.tagline || DI_TAGLINE),
      howTo: DI_HOW_TO,
      notice: WS_KEY_NOTICE,
      packetTitle: packetTitle,
      subtitle: String(s.subtitle || ((items.length ? (items.length + (items.length === 1 ? ' item' : ' items') + ' \u00b7 ') : '') + 'about ' + totalMinutes + ' min')),
      objective: String(s.objective || ''),
      longNote: String(s.longNote || ''),
      empty: false,
      emptyMessage: '',
      estimatedMinutes: totalMinutes,
      isCheckMode: false,
      l1Note: null,
      followUp: null,
      sections: sections,
      wordList: items.map(function (x) { return x.primary; }),
      caveats: Array.isArray(s.caveats) && s.caveats.length ? s.caveats : [
        'For Practice mode guided instruction only. Never hand this script to students during a Check.',
        'Built offline directly from your packet settings.'
      ]
    };
  }

  function buildMathRoutineDiScriptModel(given) {
    if (root && root.AlloPacketMathDiScripts && typeof root.AlloPacketMathDiScripts.buildMathRoutineDiScriptModel === 'function') {
      return root.AlloPacketMathDiScripts.buildMathRoutineDiScriptModel(given);
    }
    var s = given || {};
    var facts = Array.isArray(s.facts) ? s.facts : [];
    var isRehearsal = s.mode === 'rehearsal';
    var items = facts.map(function (f) {
      if (typeof f === 'string') return { primary: f, secondary: '' };
      var expr = String(f.word || f.fact || (f.a != null && f.op && f.b != null ? (f.a + ' ' + f.op + ' ' + f.b) : '')).trim();
      var primary = expr + (f.answer != null ? (' = ' + f.answer) : '');
      var roleTag = f.role === 'new' ? 'New fact (teach first)' : f.role === 'known' ? 'Known fact (interleave)' : '';
      var cue = [roleTag, f.strategy || f.countingLine || ''].filter(Boolean).join(' \u00b7 ');
      return { primary: primary.trim(), secondary: cue };
    }).filter(function (x) { return x.primary; });
    return buildCustomDiScriptModel({
      kind: 'math_routine_di_script',
      isCheckMode: s.mode === 'probe' || s.mode === 'check' || s.isCheckMode === true,
      packetTitle: s.title || 'Math Fact Practice',
      subtitle: items.length + (items.length === 1 ? ' fact' : ' facts') + (isRehearsal ? ' \u00b7 Incremental Rehearsal' : ' \u00b7 Cover, Copy, Compare'),
      objective: isRehearsal
        ? 'Pre-teach new facts explicitly, then fold each new fact into known facts (1 new + 1 known, then 2, then 3) for high-success automaticity.'
        : 'Build accurate, fluent math fact recall using explicit I Do / We Do / You Do strategy modeling and immediate 2-fact delayed return on misses.',
      parallelDemo: String(s.parallelDemo || 'Model a parallel fact from the same family using different numbers (for example, split at 5, bridge to 10, or use a double) before starting Fact 1.'),
      demoSay: 'Name the strategy aloud before giving the answer so students learn how to derive forgotten facts instead of guessing.',
      youDoSay: 'Your turn. Say or write each fact cleanly. If you pause more than 3 seconds, use the strategy.',
      items: items,
      misconceptions: [
        ['Counts all from 1 or guesses wildly', 'Stop and model a derived-fact shortcut (Make 10, Double, Split at 5, or Think Multiplication), say the full fact together, then ask again after 2 facts.'],
        ['Mixes up the operation (adds instead of multiplying)', 'Point directly to the operation sign first: "Name the sign before you compute."'],
        ['Misses the same fact twice in one sitting', 'Flag it for adult-guided concrete practice (base-ten blocks or dot array) rather than repeating timed drills.']
      ],
      closeSay: 'Let us revisit any fact flagged with a minus sign, then open your math fact practice file.',
      closeDoes: 'Keep any fact missed twice for tomorrow\'s small-group warm-up.'
    });
  }

  function buildManipulativeDiScriptModel(given) {
    if (root && root.AlloPacketMathDiScripts && typeof root.AlloPacketMathDiScripts.buildManipulativeDiScriptModel === 'function') {
      return root.AlloPacketMathDiScripts.buildManipulativeDiScriptModel(given);
    }
    var s = given || {};
    var hoGuides = (root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.getDiGuides === 'function') ? root.AlloPacketHandoff.getDiGuides() : null;
    var act = String(s.activity || 'manip_base_ten');
    var guide = (hoGuides && hoGuides.manip && hoGuides.manip[act]) || {
      name: 'Visual Math Manipulative',
      objective: 'Bridge concrete visual models to equations using explicit CRA (Concrete -> Representational -> Abstract) steps.',
      parallelDemo: 'Model a parallel problem with different numbers on the manipulative workspace before Problem 1.',
      concreteCue: 'Name every trade, equal part, hop, or balanced move aloud.',
      misconceptions: [['Skips the visual model and guesses a number', 'Return to the blocks, bars, or scale and build each quantity before writing the final equation.']]
    };
    var items = (Array.isArray(s.items) ? s.items : []).map(function (it, idx) {
      return {
        primary: String((it && (it.prompt || it.word)) || ('Problem ' + (idx + 1))).trim(),
        secondary: String((it && it.workedExample) || '').trim()
      };
    });
    return buildCustomDiScriptModel({
      kind: 'manipulative_di_script',
      isCheckMode: s.mode === 'probe' || s.mode === 'check',
      packetTitle: s.title || guide.name,
      subtitle: guide.name + ' \u00b7 CRA Direct Instruction \u00b7 ' + items.length + (items.length === 1 ? ' problem' : ' problems'),
      objective: guide.objective,
      parallelDemo: String(s.workedExample || (s.items && s.items[0] && s.items[0].workedExample) || guide.parallelDemo),
      demoSay: guide.concreteCue,
      items: items,
      stretchItems: s.stretchItems,
      misconceptions: guide.misconceptions
    });
  }

  function buildStemDiScriptModel(given) {
    var s = given || {};
    var hoGuides = (root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.getDiGuides === 'function') ? root.AlloPacketHandoff.getDiGuides() : null;
    var act = String(s.activity || 'stem_circuit');
    var guide = (hoGuides && hoGuides.stem && hoGuides.stem[act]) || {
      name: 'STEM Quick Check Lab',
      objective: 'Model how to read visual lab evidence and apply the matching math relationship before independent trials.',
      parallelDemo: 'Demonstrate one parallel trial aloud and verify the units before opening Task 1.',
      concreteCue: 'Have students predict the outcome before clicking a switch, filter, tile, or weight.',
      misconceptions: [['Guesses without reading lab units or evidence', 'Point to the data readout or diagram first and restate the units aloud.']]
    };
    var items = (Array.isArray(s.items) ? s.items : []).map(function (it, idx) {
      return { primary: String((it && (it.prompt || it.word)) || ('Task ' + (idx + 1))).trim(), secondary: String((it && it.hint) || '').trim() };
    });
    return buildCustomDiScriptModel({
      kind: 'stem_di_script',
      isCheckMode: s.mode === 'probe' || s.mode === 'check',
      packetTitle: s.title || guide.name,
      subtitle: guide.name + ' \u00b7 STEM Direct Instruction \u00b7 ' + items.length + (items.length === 1 ? ' task' : ' tasks'),
      objective: guide.objective,
      parallelDemo: guide.parallelDemo,
      demoSay: guide.concreteCue,
      items: items,
      stretchItems: s.stretchItems,
      misconceptions: guide.misconceptions
    });
  }

  function buildLifeSkillsDiScriptModel(given) {
    var s = given || {};
    var hoGuides = (root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.getDiGuides === 'function') ? root.AlloPacketHandoff.getDiGuides() : null;
    var act = String(s.activity || 'life_money');
    var guide = (hoGuides && hoGuides.life && hoGuides.life[act]) || {
      name: 'Life Skills & Transition',
      objective: 'Model real-world independence routines step by step and gradually fade verbal prompts.',
      parallelDemo: 'Walk through one parallel everyday scenario aloud before starting Scenario 1.',
      concreteCue: 'Connect each on-screen cue (receipts, timetables, care tags, signs) to real community materials.',
      misconceptions: [['Rushes without checking key numbers or safety symbols', 'Pause and point to the exact cost, departure time, or warning icon first.']]
    };
    var rawItems = Array.isArray(s.items) ? s.items : [];
    if (!rawItems.length && Array.isArray(s.blocks)) {
      s.blocks.forEach(function (b) { if (b && Array.isArray(b.items)) rawItems = rawItems.concat(b.items); });
    }
    var items = rawItems.map(function (it, idx) {
      return { primary: String((it && (it.prompt || it.word)) || ('Scenario ' + (idx + 1))).trim(), secondary: String((it && it.hint) || '').trim() };
    });
    return buildCustomDiScriptModel({
      kind: 'life_skills_di_script',
      isCheckMode: s.mode === 'probe' || s.mode === 'check',
      packetTitle: s.title || guide.name,
      subtitle: guide.name + ' \u00b7 Functional DI \u00b7 ' + items.length + (items.length === 1 ? ' scenario' : ' scenarios'),
      objective: guide.objective,
      parallelDemo: guide.parallelDemo,
      demoSay: guide.concreteCue,
      items: items,
      misconceptions: guide.misconceptions
    });
  }

  function buildAacPartnerScriptModel(given) {
    var s = given || {};
    var cells = Array.isArray(s.cells) ? s.cells : [];
    var coreWords = [], fringeWords = [];
    cells.forEach(function (c) {
      if (!c) return;
      var lbl = String(c.label || c.text || c.word || '').replace(/\s+/g, ' ').trim();
      if (!lbl) return;
      var cat = String(c.category || c.pos || c.group || '').toLowerCase();
      if (cat === 'core' || cat === 'pronoun' || cat === 'verb' || cat === 'action' || /^(i|want|more|help|stop|go|like|look|turn|open|finished|all done|yes|no|please|wait|different|my turn)$/i.test(lbl)) {
        if (coreWords.indexOf(lbl) < 0) coreWords.push(lbl);
      } else if (fringeWords.indexOf(lbl) < 0) {
        fringeWords.push(lbl);
      }
    });
    if (!coreWords.length) coreWords = ['want', 'more', 'help', 'look', 'stop', 'go'];
    if (!fringeWords.length) fringeWords = ['this', 'break', 'turn', 'book', 'water'];
    var items = [];
    for (var i = 0; i < Math.min(coreWords.length, 4); i++) {
      var fw = fringeWords[i % fringeWords.length];
      if (coreWords[i].toLowerCase() !== fw.toLowerCase()) {
        items.push({ primary: coreWords[i] + ' + ' + fw, secondary: 'Point to both symbols naturally while speaking' });
      }
    }
    if (coreWords.length >= 2) items.push({ primary: coreWords[0] + ' + ' + coreWords[1], secondary: '2-word core combination' });
    return buildCustomDiScriptModel({
      kind: 'aac_partner_script',
      isCheckMode: false,
      packetTitle: s.title || 'AAC Communication Board',
      subtitle: 'Aided Language Stimulation (ALS) Partner Modeling Guide',
      objective: 'Model natural 1- to 3-word phrases on the student board without quizzing, using 10-second expectant wait time and +1 word expansion.',
      parallelDemo: 'Point to "' + (items[0] ? items[0].primary : 'more + turn') + '" while speaking naturally, then wait silently up to 10 seconds.',
      demoSay: 'Never grab or force the student hand (no hand-over-hand). Honor every gesture, gaze, vocalization, or tap, then model +1 word.',
      items: items,
      misconceptions: [
        ['Partner tests or quizzes ("Show me...")', 'Switch to commenting and modeling naturally during shared play or class routines.'],
        ['Student pauses longer than 5 seconds', 'Wait a full 10 seconds silently, then calmly model the target phrase yourself.']
      ]
    });
  }

  function buildSelCoachingScriptModel(given) {
    var s = given || {};
    var rawSteps = Array.isArray(s.steps) && s.steps.length ? s.steps : [
      'Notice one calm body cue (shoulders, breath, hands)',
      'Locate the First-Then or calm tool buttons together',
      'Practice one 30-second dry run while calm',
      'Agree on a quiet visual reset cue for busy moments'
    ];
    var items = rawSteps.map(function (st, idx) {
      return { primary: typeof st === 'string' ? st : String((st && (st.text || st.label)) || ('Step ' + (idx + 1))), secondary: 'Rehearse during a calm moment' };
    });
    return buildCustomDiScriptModel({
      kind: 'sel_coaching_script',
      isCheckMode: false,
      packetTitle: s.title || 'Focus, Calm & UDL Toolkit',
      subtitle: 'Teach-When-Calm Coaching Guide (Non-scored, private)',
      objective: 'Teach and rehearse self-regulation and executive-function tools during calm moments so students can access them automatically later.',
      parallelDemo: 'Calm think-aloud: "When my brain feels full, I check Step 1 on my First-Then strip or take one paced breath before trying again."',
      demoSay: 'Keep reflection notes private unless the student chooses to share. In a stressful moment later, use brief, calm visual cues instead of lectures.',
      items: items,
      misconceptions: [
        ['Introduces a new calming card during distress', 'Pause instruction, offer quiet space, and rehearse the tool later during a calm routine.'],
        ['Student stalls on Step 1 of a task', 'Shrink Step 1 to a 60-second micro-step and celebrate getting started.']
      ]
    });
  }

  function buildCompileDiScriptModel(given) {
    var s = given || {};
    var rawItems = Array.isArray(s.items) ? s.items : [];
    var items = rawItems.slice(0, 30).map(function (it, idx) {
      return {
        primary: typeof it === 'string' ? it : String((it && (it.prompt || it.title || it.word)) || ('Item ' + (idx + 1))).trim(),
        secondary: (it && typeof it === 'object' && it.answer) ? String(it.answer).trim() : ''
      };
    });
    return buildCustomDiScriptModel({
      kind: 'compile_di_script',
      isCheckMode: s.mode === 'probe' || s.mode === 'check',
      packetTitle: s.title || 'Compiled Activity',
      subtitle: 'Compiled ' + String(s.kind || 'activity') + ' \u00b7 Direct Instruction Launch Guide',
      objective: 'Model the response routine on a parallel example, guide Item 1 together, and check accuracy before independent practice.',
      parallelDemo: 'Read directions aloud, demonstrate how to inspect each clue or choice before clicking, and explain why wrong choices do not fit.',
      demoSay: 'Guide Item 1 together before students continue independently on their device or printed worksheet.',
      items: items,
      misconceptions: [
        ['Guesses quickly without reading every option', 'Pause and ask the student to read each choice aloud and cross out one option that does not fit.']
      ]
    });
  }

  function customDiScriptToText(given) {
    var model = (given && Array.isArray(given.sections)) ? given : buildCustomDiScriptModel(given || {});
    return directInstructionScriptToText(model);
  }
  function buildCustomDiScriptHtml(given, opts) {
    var model = (given && Array.isArray(given.sections)) ? given : buildCustomDiScriptModel(given || {});
    return buildDirectInstructionScriptHtml(model, withFamilyLangsOpts(given, opts));
  }

  function create(doc, win) {
    var view = null, nodes = {}, state = null, cardsOwn = null, pictures = Object.create(null), run = 0, opener = null, busy = false, note = '', syllableNote = '', docEscBound = false;
    var pcCvdBar = null;
    function ensurePcSrStatus() {
      var node = doc.getElementById ? doc.getElementById('pc-sr-status') : null;
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'pc-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        doc.body.appendChild(node);
      }
      return node;
    }
    function announcePc(msg) {
      var node = ensurePcSrStatus();
      if (node) node.textContent = String(msg == null ? '' : msg);
    }
    function prefersReducedMotion() {
      try {
        return !!(win && typeof win.matchMedia === 'function'
          && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    }
    function scrollIntoViewRespectingMotion(node, opts) {
      if (!node || typeof node.scrollIntoView !== 'function') return;
      var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
      var block = (opts && opts.block) || 'center';
      try { node.scrollIntoView({ behavior: behavior, block: block }); }
      catch (_) { try { node.scrollIntoView(); } catch (__) {} }
    }
    function isEditableTarget(target) {
      if (!target) return false;
      var tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }
    function wireRovingButtons(container, selector) {
      if (!container || container.getAttribute('data-roving-wired') === '1') return;
      container.setAttribute('data-roving-wired', '1');
      container.addEventListener('keydown', function (ev) {
        if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
        var k = ev.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
        if (items.length < 2) return;
        var idx = items.indexOf(doc.activeElement);
        if (idx < 0) return;
        ev.preventDefault();
        var next = idx;
        if (k === 'ArrowRight') next = (idx + 1) % items.length;
        else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = items.length - 1;
        if (items[next] && typeof items[next].focus === 'function') items[next].focus();
      });
    }
    function isPcCvdOn() {
      return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    }
    function applyPcCvdPalette(on) {
      var active = !!on;
      if (doc && doc.documentElement) {
        if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      Array.prototype.forEach.call(doc.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
      });
    }
    function togglePcCvdPalette() {
      var next = !isPcCvdOn();
      applyPcCvdPalette(next);
      announcePc(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }
    function ensurePcCvdBar() {
      if (pcCvdBar && doc.body && doc.body.contains(pcCvdBar)) return pcCvdBar;
      if (!doc || !doc.body) return null;
      var bar = doc.createElement('div');
      bar.id = 'pc-cvd-bar';
      bar.className = 'pc pc-cvd-bar no-print';
      bar.hidden = true;
      var active = isPcCvdOn();
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.id = 'pc-cvd-toggle';
      btn.className = 'btn btn-small';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
      btn.addEventListener('click', togglePcCvdPalette);
      bar.appendChild(btn);
      doc.body.appendChild(bar);
      pcCvdBar = bar;
      return pcCvdBar;
    }
    function syncPcCvdBarVisibility() {
      if (!pcCvdBar) return;
      var anyOpen = !!(
        (view && !view.hidden) ||
        (wsView && !wsView.hidden) ||
        (vocabView && !vocabView.hidden) ||
        (raView && !raView.hidden) ||
        (audioView && !audioView.hidden) ||
        (diView && !diView.hidden)
      );
      pcCvdBar.hidden = !anyOpen;
    }
    var picFileInput = null, picUploadTarget = null;
    var options = { size: DEFAULT_SIZE, shows: 'both', lines: true, syllables: false, pages: 'both' };
    var loadingSyllables = false;
    var wsView = null, wsNodes = {}, wsState = null, wsOwn = null, wsRun = 0, wsOpener = null, wsBusy = false, wsNote = '', wsSyllableNote = '';
    var wsOptions = { pictures: true, answerKey: true, hints: true, syllables: false, showListeningWords: false };
    var wsCustom = wsCreateDefaultCustom(''), wsCustomizer = null;
    var vocabView = null, vocabNodes = {}, vocabState = null, vocabOwn = null, vocabRun = 0, vocabOpener = null, vocabBusy = false, vocabNote = '', vocabSyllableNote = '';
    var vocabOptions = { wordBank: true, pictures: true, answerKey: true, syllables: false };
    var vocabCustom = wsCreateDefaultCustom(''), vocabCustomizer = null;
    var raView = null, raNodes = {}, raState = null, raRun = 0, raOpener = null, raSyllableNote = '';
    var raOptions = { syllables: false, bold: false, supports: true, answerKey: true, writeLines: 5 };
    var raCustom = wsCreateDefaultCustom(''), raCustomizer = null;
    var customizerList = [];
    var docxWait = null;
    var audioView = null, audioNodes = {}, audioState = null, audioPlan = null, audioOpener = null;
    var diView = null, diNodes = {}, diModel = null, diOpener = null, diRun = 0, diAudioEl = null, diActivePlayBtn = null;
    var diTimerSec = 300, diTimerPresetSec = 300, diTimerHandle = 0, diTimerRunning = false;
    function formatDiTimer(sec) {
      var s = Math.max(0, Math.floor(Number(sec) || 0));
      var m = Math.floor(s / 60);
      var rem = s % 60;
      return m + ':' + (rem < 10 ? '0' : '') + rem;
    }
    function syncDiTimerUi() {
      if (!diNodes || !diNodes.timerReadout) return;
      diNodes.timerReadout.textContent = diTimerSec === 0 ? '0:00 (time)' : formatDiTimer(diTimerSec);
      diNodes.timerReadout.classList.toggle('is-done', diTimerSec === 0);
      if (diNodes.timerToggle) {
        diNodes.timerToggle.textContent = diTimerRunning ? 'Pause' : 'Start';
        diNodes.timerToggle.setAttribute('aria-pressed', String(diTimerRunning));
      }
    }
    function stopDiTimer() {
      if (diTimerHandle) {
        try { win.clearInterval(diTimerHandle); } catch (_) {}
        diTimerHandle = 0;
      }
      diTimerRunning = false;
      syncDiTimerUi();
    }
    function stepDiTimer() {
      if (!diTimerRunning) return;
      if (diTimerSec > 0) {
        diTimerSec -= 1;
        syncDiTimerUi();
        if (diTimerSec === 0) {
          stopDiTimer();
          if (diNodes.status) diNodes.status.textContent = 'Pacing timer reached 0:00. Ready for your closing review.';
        }
      } else {
        stopDiTimer();
      }
    }
    function startDiTimer() {
      if (diTimerRunning) return;
      if (diTimerSec <= 0) diTimerSec = diTimerPresetSec;
      diTimerRunning = true;
      syncDiTimerUi();
      diTimerHandle = win.setInterval(stepDiTimer, 1000);
    }
    function stopDiAudio() {
      if (diAudioEl) {
        try { diAudioEl.pause(); diAudioEl.currentTime = 0; } catch (_) {}
        diAudioEl = null;
      }
      if (diActivePlayBtn) {
        diActivePlayBtn.setAttribute('aria-pressed', 'false');
        diActivePlayBtn.classList.remove('is-playing');
        diActivePlayBtn = null;
      }
    }
    function playDiAudio(uri, btn, labelText) {
      if (!uri || typeof win.Audio !== 'function') return;
      var same = diActivePlayBtn === btn && diAudioEl;
      stopDiAudio();
      if (same) return;
      try {
        var a = new win.Audio(uri);
        diAudioEl = a;
        diActivePlayBtn = btn || null;
        if (btn) { btn.setAttribute('aria-pressed', 'true'); btn.classList.add('is-playing'); }
        var done = function () { if (diAudioEl === a) stopDiAudio(); };
        a.addEventListener('ended', done);
        a.addEventListener('error', done);
        var p = a.play();
        if (p && typeof p.catch === 'function') p.catch(done);
        if (diNodes && diNodes.status && labelText) diNodes.status.textContent = 'Playing ' + labelText + '.';
      } catch (_) {
        stopDiAudio();
      }
    }
    function diCollectAudioMap(given) {
      var sounds = Object.create(null);
      var words = Object.create(null);
      var g = given || {};
      var lessonObj = g.lesson && typeof g.lesson === 'object' ? g.lesson : null;
      var audioDict = (g.audio && typeof g.audio === 'object' ? g.audio : null) || (lessonObj && lessonObj.audio && typeof lessonObj.audio === 'object' ? lessonObj.audio : null);
      var resolveUri = function (ref) {
        if (!ref || typeof ref !== 'string') return '';
        if (ref.slice(0, 11).toLowerCase() === 'data:audio/') return ref;
        if (audioDict && diOwn(audioDict, ref) && typeof audioDict[ref] === 'string') return audioDict[ref];
        return '';
      };
      if (lessonObj && lessonObj.teach && lessonObj.teach.sounds && typeof lessonObj.teach.sounds === 'object') {
        Object.keys(lessonObj.teach.sounds).forEach(function (k) {
          var ent = lessonObj.teach.sounds[k];
          var uri = ent && ent.soundClip ? resolveUri(ent.soundClip) : '';
          if (uri) sounds[String(k).toLowerCase()] = uri;
        });
      }
      var blocksSrc = (lessonObj && Array.isArray(lessonObj.blocks) ? lessonObj.blocks : null) || (Array.isArray(g.blocks) ? g.blocks : []);
      blocksSrc.forEach(function (blk) {
        if (!blk || !Array.isArray(blk.items)) return;
        blk.items.forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          var wk = String(it.word || '').trim().toLowerCase();
          if (wk && !words[wk]) {
            var wUri = resolveUri(it.wordAudio) || (Array.isArray(it.answerAudio) && blk.activity === 'blending' ? resolveUri(it.answerAudio[0]) : '');
            if (wUri) words[wk] = wUri;
          }
          var ph = Array.isArray(it.phonemes) ? it.phonemes : [];
          var pClips = Array.isArray(it.phonemeClips) ? it.phonemeClips : (blk.activity === 'blending' && Array.isArray(it.sounds) ? it.sounds : (blk.activity === 'segmentation' && Array.isArray(it.answerAudio) ? it.answerAudio.slice(1) : []));
          ph.forEach(function (lbl, pi) {
            var lk = String(lbl || '').trim().toLowerCase();
            if (lk && !sounds[lk] && pClips[pi]) {
              var sUri = resolveUri(pClips[pi]);
              if (sUri) sounds[lk] = sUri;
            }
          });
          if (Array.isArray(it.choices)) {
            it.choices.forEach(function (ch) {
              if (ch && ch.label && ch.audio) {
                var ck = String(ch.label).trim().toLowerCase();
                if (ck && !sounds[ck]) {
                  var cUri = resolveUri(ch.audio);
                  if (cUri) sounds[ck] = cUri;
                }
              }
            });
          }
        });
      });
      if (g.wordClips && typeof g.wordClips === 'object') {
        Object.keys(g.wordClips).forEach(function (wk) {
          var k = String(wk || '').trim().toLowerCase();
          var raw = g.wordClips[wk];
          var uri = typeof raw === 'string' ? resolveUri(raw) : (raw && typeof raw.uri === 'string' ? resolveUri(raw.uri) : (raw && typeof raw.dataUri === 'string' ? resolveUri(raw.dataUri) : ''));
          if (k && uri && !words[k]) words[k] = uri;
        });
      }
      return { sounds: sounds, words: words };
    }
    var audioIdx = 0, audioRunId = 0, audioPlaying = false, audioEl = null, audioClipCancel = null, audioTimer = null, audioRaf = 0, audioPlayed = Object.create(null);
    var audioOpts = { autoSec: 0, gapMs: 700, dirMode: 'section', slow: false, showAns: false, mode: 'practice' };
    var audioScores = { studentName: '', examiner: '', items: Object.create(null), notes: '', startedAt: null };
    var audioScoredByIdx = Object.create(null);
    function onDocKeyDown(event) {
      var cardsOpen = !!(view && !view.hidden);
      var wsOpen = !!(wsView && !wsView.hidden);
      var vocabOpen = !!(vocabView && !vocabView.hidden);
      var raOpen = !!(raView && !raView.hidden);
      var audioOpen = !!(audioView && !audioView.hidden);
      var diOpen = !!(diView && !diView.hidden);
      if (!cardsOpen && !wsOpen && !vocabOpen && !raOpen && !audioOpen && !diOpen) return;
      if (event.key === 'Escape' && !event.defaultPrevented) {
        if (event.repeat || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        if (diOpen) closeDirectInstructionScript();
        else if (audioOpen) closeWorksheetAudio();
        else if (raOpen) closeReadAlongWorksheet();
        else if (vocabOpen) closeVocabWorksheet();
        else if (wsOpen) closeWorksheet();
        else close();
        syncPcCvdBarVisibility();
        announcePc('Closed print view.');
        return;
      }
      if (!event.defaultPrevented && (event.key === 'c' || event.key === 'C') && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing && event.keyCode !== 229 && !isEditableTarget(event.target)) {
        event.preventDefault();
        togglePcCvdPalette();
        return;
      }
      if (audioOpen && !event.defaultPrevented) {
        if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.keyCode === 229) return;
        var tgt = event.target;
        var tag = (tgt && tgt.tagName) || '';
        if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA' || (tgt && tgt.isContentEditable)) return;
        var isInter = !!(tgt && (/^(BUTTON|A|SUMMARY)$/.test(tag)
          || (tgt.getAttribute && /^(button|link|checkbox|switch|tab|menuitem)$/i.test(String(tgt.getAttribute('role') || '')))));
        if (event.code === 'Space' || event.key === ' ') {
          if (isInter) return;
          event.preventDefault();
          if (audioPlaying) stopAudioPlayback('Paused.'); else playCurrentAudioItem(false);
        }
        else if (event.key === 'r' || event.key === 'R') { event.preventDefault(); playCurrentAudioItem(true); }
        else if (event.key === 'ArrowRight') { event.preventDefault(); stepAudioItem(1); }
        else if (event.key === 'ArrowLeft') { event.preventDefault(); stepAudioItem(-1); }
        else if (event.key === 's' || event.key === 'S' || event.key === 'l' || event.key === 'L') {
          event.preventDefault();
          audioOpts.slow = !audioOpts.slow;
          var slowEl = doc.getElementById && doc.getElementById('pc-audio-slow');
          if (slowEl) slowEl.checked = audioOpts.slow;
          renderScoreSheetDom();
          if (audioNodes && audioNodes.status) audioNodes.status.textContent = audioOpts.slow ? 'Slow playback (0.75x) on.' : 'Standard playback (1.0x).';
        }
        else if (event.key === 'a' || event.key === 'A') {
          event.preventDefault();
          audioOpts.showAns = !audioOpts.showAns;
          var ansEl = doc.getElementById && doc.getElementById('pc-audio-show-ans');
          if (ansEl) ansEl.checked = audioOpts.showAns;
          syncAudioUi();
          if (audioNodes && audioNodes.status) audioNodes.status.textContent = audioOpts.showAns ? 'Teacher answers shown.' : 'Teacher answers hidden.';
        }
        else if (event.key === '1') { event.preventDefault(); toggleAudioItemScore(audioIdx, 1); }
        else if (event.key === '0' && audioScoredByIdx[audioIdx] !== false) { event.preventDefault(); toggleAudioItemScore(audioIdx, 0); }
        else if ((event.key === 'p' || event.key === 'P') && audioScoredByIdx[audioIdx] !== false) { event.preventDefault(); bumpAudioItemRepeat(audioIdx); }
      }
    }

    function el(tag, className, text) {
      var node = doc.createElement(tag);
      if (className) node.className = className;
      if (text != null) node.textContent = text;
      return node;
    }
    function lookupSyllableParts(word) {
      var src = (state && state.syllables) || (root.AlloModules && root.AlloModules.SyllableTableEn) || null;
      if (!src) return null;
      var lower = String(word).toLowerCase();
      var found = null;
      try {
        if (typeof src === 'function') found = src(lower);
        else if (typeof src.lookup === 'function') found = src.lookup(lower);
      } catch (_) { found = null; }
      if (!found) return null;
      var parts = Array.isArray(found) ? found : (!found.check && Array.isArray(found.parts) ? found.parts : null);
      if (!parts || parts.length < 2 || parts.join('').length !== word.length) return null;
      var out = [], pos = 0;
      for (var i = 0; i < parts.length; i++) {
        out.push(word.slice(pos, pos + parts[i].length));
        pos += parts[i].length;
      }
      return out;
    }
    function ensureSyllablesLoaded() {
      if ((state && state.syllables) || (root.AlloModules && root.AlloModules.SyllableTableEn) || loadingSyllables) return;
      if (!doc || !doc.createElement) return;
      if (doc.querySelector && doc.querySelector('script[data-allo-syllable-table="1"]')) return;
      loadingSyllables = true;
      syllableNote = '';
      var failSyllables = function () {
        if (options.syllables) {
          syllableNote = TEXT.syllablesFailed;
          draw();
        }
        if (wsOptions.syllables) {
          wsSyllableNote = TEXT.syllablesFailed;
          drawWorksheet();
        }
        if (vocabOptions.syllables) {
          vocabSyllableNote = TEXT.syllablesFailed;
          drawVocabWorksheet({ keepStructure: true });
        }
        if (raOptions.syllables) {
          raSyllableNote = TEXT.syllablesFailed;
          drawReadAlongWorksheet({ keepStructure: true });
        }
      };
      try {
        var sc = doc.createElement('script');
        var settled = false;
        var timer = typeof win.setTimeout === 'function' ? win.setTimeout(function () {
          if (settled) return;
          settled = true;
          loadingSyllables = false;
          try { if (sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          failSyllables();
        }, 15000) : 0;
        var clear = function () { if (timer && typeof win.clearTimeout === 'function') win.clearTimeout(timer); timer = 0; };
        sc.src = 'syllable_table_en.js';
        sc.async = true;
        sc.setAttribute('data-allo-syllable-table', '1');
        sc.onload = function () {
          if (settled) return;
          settled = true;
          clear();
          loadingSyllables = false;
          if (!(root.AlloModules && root.AlloModules.SyllableTableEn)) {
            try { if (sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
            failSyllables();
            return;
          }
          syllableNote = '';
          wsSyllableNote = '';
          vocabSyllableNote = '';
          raSyllableNote = '';
          draw();
          drawWorksheet({ keepStructure: true });
          drawVocabWorksheet({ keepStructure: true });
          drawReadAlongWorksheet({ keepStructure: true });
        };
        sc.onerror = function () {
          if (settled) return;
          settled = true;
          clear();
          loadingSyllables = false;
          try { if (sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          failSyllables();
        };
        (doc.head || doc.documentElement).appendChild(sc);
      } catch (_) {
        loadingSyllables = false;
        failSyllables();
      }
    }
    function isCardCheck(st) {
      if (!st || typeof st !== 'object') return false;
      return st.mode === 'probe' || st.mode === 'check' || st.helpMode === 'check' || !!(st.helpPlan && st.helpPlan.mode === 'check');
    }
    function wordNode(tag, className, word) {
      var text = String(word == null ? '' : word);
      if (!options.syllables || isCardCheck(state)) return el(tag, className, text);
      var node = el(tag, className);
      var re = /[A-Za-z]+/g, m, last = 0, splitAny = false;
      while ((m = re.exec(text))) {
        if (m.index > last) node.appendChild(doc.createTextNode(text.slice(last, m.index)));
        var tok = m[0];
        var parts = tok.length >= 4 ? lookupSyllableParts(tok) : null;
        if (parts && parts.length > 1) {
          splitAny = true;
          for (var i = 0; i < parts.length; i++) {
            if (i > 0) {
              var dot = el('span', 'pc-dot', '\u00b7');
              dot.setAttribute('aria-hidden', 'true');
              node.appendChild(dot);
            }
            node.appendChild(doc.createTextNode(parts[i]));
          }
        } else {
          node.appendChild(doc.createTextNode(tok));
        }
        last = m.index + tok.length;
      }
      if (last < text.length) node.appendChild(doc.createTextNode(text.slice(last)));
      if (splitAny) node.setAttribute('data-pc-syllables', '1');
      return node;
    }
    function syncOptionClasses() {
      if (!view) return;
      Array.prototype.forEach.call(view.querySelectorAll('.pc-radio input'), function (input) {
        if (input.parentNode) input.parentNode.classList.toggle('is-on', !!input.checked);
      });
    }
    function syncRadioValue(name, value) {
      if (!view) return;
      Array.prototype.forEach.call(view.querySelectorAll('input[name="pc-' + name + '"]'), function (input) {
        input.checked = String(input.value) === String(value);
      });
      syncOptionClasses();
    }
    function radios(name, legend, rows) {
      var set = el('fieldset', 'pc-field');
      set.appendChild(el('legend', '', legend));
      var box = el('div', 'pc-radios');
      rows.forEach(function (row) {
        var label = el('label', 'radio pc-radio'), input = el('input');
        input.type = 'radio'; input.name = 'pc-' + name; input.value = String(row[0]);
        input.checked = String(options[name]) === String(row[0]);
        label.classList.toggle('is-on', input.checked);
        input.addEventListener('change', function () {
          if (!input.checked) return;
          options[name] = name === 'size' ? sizeOf(input.value) : input.value;
          syncOptionClasses();
          announcePc(legend + ': ' + row[1] + '.');
          if (name === 'shows' && options.shows === 'word' && note === TEXT.gotNone) note = '';
          if (name === 'shows' && options.shows !== 'word' && state && !state.pictures && (state.symbols || state.own || state.matcher)) {
            state.pictures = true;
            var mine = ++run;
            note = '';
            draw();
            gather(mine).then(function () { if (mine === run) { busy = false; draw(); } });
            return;
          }
          draw();
        });
        label.appendChild(input);
        label.appendChild(el('span', '', row[1]));
        box.appendChild(label);
      });
      set.appendChild(box);
      return set;
    }
    function build() {
      view = el('div', 'pc');
      view.id = 'print-cards-view';
      view.hidden = true;
      var bar = el('div', 'pc-bar');
      nodes.heading = el('h1', '', TEXT.title);
      nodes.heading.id = 'pc-heading';
      nodes.heading.tabIndex = -1;
      view.setAttribute('role', 'region');
      view.setAttribute('aria-labelledby', 'pc-heading');
      bar.appendChild(nodes.heading);
      nodes.said = el('p', 'pc-said');
      nodes.said.setAttribute('role', 'status');
      nodes.said.setAttribute('aria-live', 'polite');
      nodes.said.setAttribute('aria-atomic', 'true');
      bar.appendChild(nodes.said);
      var actions = el('p', 'pc-actions');
      nodes.print = el('button', 'btn btn-primary', TEXT.print);
      nodes.print.type = 'button';
      nodes.print.addEventListener('click', function () {
        if (!busy && state && state.words.length) {
          announcePc('Printing ' + count(state.words.length, 'word') + '.');
          win.print();
        }
      });
      nodes.docx = el('button', 'btn', 'Download Word cards (.docx)');
      nodes.docx.type = 'button';
      nodes.docx.id = 'pc-cards-docx';
      nodes.docx.addEventListener('click', downloadWordCardsDocx);
      nodes.back = el('button', 'btn', TEXT.back);
      nodes.back.type = 'button';
      nodes.back.addEventListener('click', close);
      actions.appendChild(nodes.print);
      actions.appendChild(nodes.docx);
      actions.appendChild(nodes.back);
      wireRovingButtons(actions, 'button');
      bar.appendChild(actions);
      nodes.tip = el('p', 'pc-hint', TEXT.tip);
      bar.appendChild(nodes.tip);
      nodes.options = el('details', 'pc-options');
      nodes.options.appendChild(el('summary', '', TEXT.options));
      var body = el('div', 'pc-options-body');
      body.appendChild(radios('size', TEXT.size, [4, 6, 12].map(function (n) { return [n, SIZES[n].name + ': ' + n + ' on a page']; })));
      nodes.shows = radios('shows', TEXT.shows, [['both', TEXT.showBoth], ['word', TEXT.showWord], ['picture', TEXT.showPicture]]);
      body.appendChild(nodes.shows);
      nodes.picturesNote = el('p', 'pc-hint');
      body.appendChild(nodes.picturesNote);
      var lines = el('label', 'radio pc-radio pc-check'), box = el('input');
      box.type = 'checkbox'; box.id = 'pc-lines'; box.checked = options.lines;
      lines.classList.toggle('is-on', box.checked);
      box.addEventListener('change', function () { options.lines = box.checked; syncOptionClasses(); draw(); });
      lines.appendChild(box);
      lines.appendChild(el('span', '', TEXT.lines));
      body.appendChild(lines);
      var sylWrap = el('label', 'radio pc-radio pc-check'), sylBox = el('input');
      sylBox.type = 'checkbox'; sylBox.id = 'pc-syllables'; sylBox.checked = options.syllables;
      sylWrap.classList.toggle('is-on', sylBox.checked);
      sylBox.addEventListener('change', function () {
        options.syllables = sylBox.checked;
        syncOptionClasses();
        syllableNote = '';
        if (options.syllables) ensureSyllablesLoaded();
        draw();
      });
      sylWrap.appendChild(sylBox);
      sylWrap.appendChild(el('span', '', TEXT.syllables));
      body.appendChild(sylWrap);
      body.appendChild(radios('pages', TEXT.pagesLegend, [['both', TEXT.pagesBoth], ['cards', TEXT.pagesCards], ['list', TEXT.pagesList]]));
      nodes.options.appendChild(body);
      bar.appendChild(nodes.options);
      view.appendChild(bar);
      nodes.sheets = el('div', 'pc-sheets');
      view.appendChild(nodes.sheets);
      doc.body.appendChild(view);
    }

    function cardsShow() { return state && state.pictures ? options.shows : 'word'; }
    function persistMyWordPicture(word, picturePatch) {
      var mw = (win && win.AlloPacketMyWords) || (root && root.AlloPacketMyWords) || null;
      if (!mw) return;
      var cleanWord = String(word || '').trim();
      if (!cleanWord) return;
      try {
        if (typeof mw.save === 'function') {
          Promise.resolve(mw.save({ word: cleanWord, picture: picturePatch })).catch(function () {});
        } else if (typeof mw.putMedia === 'function') {
          Promise.resolve(mw.putMedia(cleanWord, { picture: picturePatch })).catch(function () {});
        } else if (typeof mw.put === 'function') {
          var nw = typeof mw.normalizeWord === 'function' ? mw.normalizeWord(cleanWord) : cleanWord.toLowerCase();
          if (nw) Promise.resolve(mw.put(nw, { picture: picturePatch })).catch(function () {});
        }
      } catch (_) {}
    }
    function setOwnEntry(map, word, picturePatch) {
      var next = Object.create(null);
      var low = String(word || '').trim().toLowerCase();
      if (map && typeof map === 'object') {
        Object.keys(map).forEach(function (k) {
          if (String(k).toLowerCase() !== low) next[k] = map[k];
        });
      }
      if (low) next[low] = { picture: picturePatch };
      return next;
    }
    function applyInlinePictureOverride(scope, word, picturePatch) {
      var cleanWord = String(word || '').trim();
      if (!cleanWord) return;
      persistMyWordPicture(cleanWord, picturePatch);
      if (scope === 'ws') {
        wsOwn = setOwnEntry(wsOwn, cleanWord, picturePatch);
        drawWorksheet();
      } else if (scope === 'vocab') {
        vocabOwn = setOwnEntry(vocabOwn, cleanWord, picturePatch);
        drawVocabWorksheet();
      } else if (scope === 'cards' && state) {
        cardsOwn = setOwnEntry(cardsOwn, cleanWord, picturePatch);
        pictures = picturesOf(
          state.words,
          cardsOwn,
          state.symbols,
          state.matcher,
          state.readingSymbolsExt || getReadingSymbolsExt(),
          state.semanticBridge || getSemanticBridge(),
          { strictConcrete: true, preferDiagrams: false }
        );
        draw();
      }
    }
    function isSafeInlineSvgDataUri(uri) {
      if (typeof uri !== 'string' || !/^data:image\/svg\+xml[;,]/i.test(uri) || uri.length > 260000) return false;
      var decoded = '';
      var comma = uri.indexOf(',');
      if (comma < 0) return false;
      var meta = uri.slice(0, comma).toLowerCase();
      var body = uri.slice(comma + 1);
      try {
        if (meta.indexOf(';base64') >= 0) {
          if (win && typeof win.atob === 'function') decoded = win.atob(body);
          else if (typeof atob === 'function') decoded = atob(body);
          else if (typeof Buffer === 'function') decoded = Buffer.from(body, 'base64').toString('utf8');
          else return false;
        } else {
          decoded = decodeURIComponent(body);
        }
      } catch (_) {
        return false;
      }
      if (!/<svg[\s>]/i.test(decoded)) return false;
      if (/<(?:script|foreignobject|iframe|object|embed|set|animate|animatemotion|animatetransform|use|style)\b/i.test(decoded)) return false;
      if (/[\s/]on[a-z]+\s*=/i.test(decoded)) return false;
      if (/(?:javascript|vbscript):/i.test(decoded) || /&#/.test(decoded)) return false;
      if (/(?:xlink:)?href\s*=\s*['"]?\s*(?:https?:|\/\/|data:)/i.test(decoded)) return false;
      return true;
    }
    function readInlineImageFile(file, done) {
      if (!file || typeof done !== 'function') return;
      var ReaderCtor = (win && typeof win.FileReader === 'function') ? win.FileReader
        : (typeof FileReader === 'function' ? FileReader : null);
      if (!ReaderCtor) return;
      var reader = new ReaderCtor();
      reader.onload = function () {
        var uri = String(reader.result || '');
        if (!isPicture(uri)) return;
        if (/^data:image\/svg\+xml[;,]/i.test(uri)) {
          if (!isSafeInlineSvgDataUri(uri)) return;
          done(uri);
          return;
        }
        var canCanvas = false;
        try {
          var probe = doc.createElement('canvas');
          canCanvas = !!(probe && typeof probe.getContext === 'function' && probe.getContext('2d') && win && typeof win.Image === 'function');
        } catch (_) {
          canCanvas = false;
        }
        if (!canCanvas) {
          done(uri);
          return;
        }
        try {
          var img = new win.Image();
          var settled = false;
          var finish = function (outUri) {
            if (settled) return;
            settled = true;
            done(isPicture(outUri) ? outUri : uri);
          };
          img.onload = function () {
            try {
              var w = Number(img.naturalWidth || img.width) || 0;
              var h = Number(img.naturalHeight || img.height) || 0;
              if (!w || !h) { finish(uri); return; }
              var maxSide = 320;
              var scale = Math.max(w, h) > maxSide ? (maxSide / Math.max(w, h)) : 1;
              var cw = Math.max(1, Math.round(w * scale));
              var ch = Math.max(1, Math.round(h * scale));
              var canvas = doc.createElement('canvas');
              canvas.width = cw;
              canvas.height = ch;
              var ctx = canvas.getContext('2d');
              if (!ctx) { finish(uri); return; }
              ctx.drawImage(img, 0, 0, cw, ch);
              var isJpeg = /^data:image\/jpe?g[;,]/i.test(uri);
              var out = isJpeg ? canvas.toDataURL('image/jpeg', 0.85) : canvas.toDataURL('image/png');
              finish(isPicture(out) ? out : uri);
            } catch (_) {
              finish(uri);
            }
          };
          img.onerror = function () { finish(uri); };
          img.src = uri;
        } catch (_) {
          done(uri);
        }
      };
      reader.readAsDataURL(file);
    }
    function ensurePicFileInput() {
      if (picFileInput && doc.contains(picFileInput)) return picFileInput;
      picFileInput = doc.createElement('input');
      picFileInput.type = 'file';
      picFileInput.accept = 'image/*';
      picFileInput.hidden = true;
      picFileInput.className = 'pc-pic-file-input';
      picFileInput.setAttribute('aria-hidden', 'true');
      picFileInput.tabIndex = -1;
      picFileInput.addEventListener('change', function () {
        var file = picFileInput.files && picFileInput.files[0];
        var target = picUploadTarget;
        picUploadTarget = null;
        try { picFileInput.value = ''; } catch (_) {}
        if (!file || !target || !target.word) return;
        readInlineImageFile(file, function (dataUri) {
          applyInlinePictureOverride(target.scope, target.word, { dataUri: dataUri, credit: { own: true } });
        });
      });
      doc.body.appendChild(picFileInput);
      return picFileInput;
    }
    function makePicActionsNode(scope, word, hasPic, isSuppressed) {
      var cleanWord = String(word || '').trim();
      var wrap = el('div', 'pc-pic-actions');
      wrap.setAttribute('data-pic-controls', cleanWord);
      var upBtn = el('button', 'pc-pic-btn', 'Upload image');
      upBtn.type = 'button';
      upBtn.setAttribute('data-pic-upload', cleanWord);
      upBtn.setAttribute('aria-label', 'Upload image for ' + cleanWord);
      upBtn.addEventListener('click', function () {
        picUploadTarget = { scope: scope, word: cleanWord };
        var inp = ensurePicFileInput();
        try { inp.value = ''; } catch (_) {}
        inp.click();
      });
      wrap.appendChild(upBtn);
      if (hasPic) {
        var delBtn = el('button', 'pc-pic-btn', 'Remove picture');
        delBtn.type = 'button';
        delBtn.setAttribute('data-pic-delete', cleanWord);
        delBtn.setAttribute('aria-label', 'Remove picture for ' + cleanWord);
        delBtn.addEventListener('click', function () {
          applyInlinePictureOverride(scope, cleanWord, { none: true });
        });
        wrap.appendChild(delBtn);
      }
      if (isSuppressed) {
        var resBtn = el('button', 'pc-pic-btn', 'Restore picture');
        resBtn.type = 'button';
        resBtn.setAttribute('data-pic-restore', cleanWord);
        resBtn.setAttribute('aria-label', 'Restore picture for ' + cleanWord);
        resBtn.addEventListener('click', function () {
          applyInlinePictureOverride(scope, cleanWord, null);
        });
        wrap.appendChild(resBtn);
      }
      return wrap;
    }
    function cardGlossaryPairs(word) {
      if (!state || isCardCheck(state)) return [];
      var clean = wsCleanGlossary(state.bilingualGlossary);
      if (!clean) return [];
      var target = String(word || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!target) return [];
      var matchedMap = null;
      var terms = Object.keys(clean);
      for (var ti = 0; ti < terms.length; ti++) {
        if (String(terms[ti]).toLowerCase() === target) {
          matchedMap = clean[terms[ti]];
          break;
        }
      }
      if (!matchedMap) return [];
      var pref = [];
      if (typeof state.bilingualLang === 'string' && state.bilingualLang.trim()) pref.push(state.bilingualLang.trim().toLowerCase());
      if (Array.isArray(state.homeLanguages)) {
        state.homeLanguages.forEach(function (c) {
          var lc = String(c || '').trim().toLowerCase();
          if (lc && pref.indexOf(lc) < 0) pref.push(lc);
        });
      }
      var codes = Object.keys(matchedMap);
      if (!codes.length) return [];
      var matched = pref.length ? codes.filter(function (c) { return pref.indexOf(c) >= 0; }).slice(0, 3) : [];
      var useCodes = matched.length ? matched : codes.slice(0, 3);
      return useCodes.map(function (c) {
        return { code: c, val: matchedMap[c], rtl: c === 'ar' || c === 'fa' || c === 'ps' || c === 'ur' };
      });
    }
    function makeCardGlossNode(word, cls) {
      var pairs = cardGlossaryPairs(word);
      if (!pairs.length) return null;
      var wrap = el('span', cls);
      wrap.setAttribute('data-card-glossary', '1');
      pairs.forEach(function (p, idx) {
        if (idx > 0) {
          var sep = el('span', '', ' \u00b7 ');
          sep.setAttribute('aria-hidden', 'true');
          wrap.appendChild(sep);
        }
        var sp = el('span', '', p.val);
        sp.setAttribute('lang', p.code);
        if (p.rtl) sp.setAttribute('dir', 'rtl');
        wrap.appendChild(sp);
      });
      return wrap;
    }
    function cardOf(word) {
      var shows = cardsShow(), picture = shows !== 'word' ? pictures[word] : null;
      var card = el('li', 'pc-card ' + lengthClass(word));
      var cardCue = picture ? (picture.set === 'own' ? 'own-picture' : 'symbol-picture') : 'word-only';
      card.setAttribute('data-cvd-cue', cardCue);
      card.setAttribute('data-pc-card-cue', cardCue);
      if (picture) {
        var img = el('img', 'pc-pic');
        img.src = picture.uri;
        img.alt = shows === 'picture' ? word : '';
        img.decoding = 'sync';
        card.appendChild(img);
        card.classList.add('pc-has-pic');
      }
      if (!picture || shows !== 'picture') {
        card.appendChild(wordNode('span', 'pc-word', word));
        var gNode = makeCardGlossNode(word, 'pc-card-gloss');
        if (gNode) card.appendChild(gNode);
      }
      if (shows !== 'word') {
        var ownE = ownEntryFor(cardsOwn, word);
        var isSuppressed = !!(ownE && ownE.picture && ownE.picture.none);
        card.appendChild(makePicActionsNode('cards', word, !!picture, isSuppressed));
      }
      return card;
    }
    function cardPages(words) {
      var pages = layout(words, options.size), size = SIZES[options.size], out = [];
      var shown = cardsShow() === 'word' ? Object.create(null) : pictures;
      pages.forEach(function (page, i) {
        var sheet = el('section', 'pc-sheet pc-cards pc-per-' + options.size + (options.lines ? ' pc-lines' : ' pc-nolines'));
        sheet.setAttribute('data-cvd-cue', options.lines ? 'cut-lines' : 'no-lines');
        var label = fill(TEXT.cardsPage, { n: i + 1, of: pages.length });
        sheet.setAttribute('aria-label', label);
        var grid = el('ul', 'pc-grid pc-cols-' + size.cols + ' pc-rows-' + size.rows);
        page.forEach(function (word) { grid.appendChild(cardOf(word)); });
        sheet.appendChild(grid);
        var foot = el('footer', 'pc-foot');
        foot.appendChild(el('p', 'pc-foot-title', (state.title ? state.title + '. ' : '') + label + '.'));
        creditsFor(page, shown, state.symbols, state.creditLine).forEach(function (line) { foot.appendChild(el('p', 'pc-credit', line)); });
        sheet.appendChild(foot);
        out.push(sheet);
      });
      return out;
    }
    function listPage(words) {
      var sheet = el('section', 'pc-sheet pc-list');
      sheet.setAttribute('data-cvd-cue', 'word-list');
      sheet.setAttribute('aria-label', TEXT.listHeading);
      sheet.appendChild(el('h2', 'pc-list-title', state.title || TEXT.title));
      sheet.appendChild(el('p', 'pc-list-sub', TEXT.listHeading + ': ' + count(words.length, 'word') + '.'));
      var cols = words.length <= 12 ? 1 : words.length <= 26 ? 2 : 3;
      var list = el('ol', 'pc-words pc-list-cols-' + cols);
      words.forEach(function (word) {
        var li = wordNode('li', '', word);
        var lg = makeCardGlossNode(word, 'pc-list-gloss');
        if (lg) {
          li.appendChild(doc.createTextNode(' \u2014 '));
          li.appendChild(lg);
        }
        list.appendChild(li);
      });
      sheet.appendChild(list);
      return sheet;
    }
    function said() {
      if (!state || !state.words.length) return TEXT.nothing;
      if (busy) return note;
      var n = state.words.length, cards = options.pages !== 'list' ? layout(state.words, options.size).length : 0;
      var parts = [];
      if (cards) parts.push(count(cards, 'page') + ' of cards');
      if (options.pages !== 'cards') parts.push('a word list');
      var withPicture = state.words.filter(function (word) { return !!pictures[word]; }).length;
      var pictureSaid = cardsShow() === 'word' ? '' : ' ' + count(withPicture, 'card') + ' of ' + n + ' with a picture.';
      var extra = (note ? ' ' + note : '') + (options.syllables && syllableNote ? ' ' + syllableNote : '');
      return count(n, 'word') + '. ' + parts.join(' and ') + ' to print.' + pictureSaid + extra;
    }
    function draw() {
      if (!view || !state) return;
      var words = state.words;
      while (nodes.sheets.firstChild) nodes.sheets.removeChild(nodes.sheets.firstChild);
      nodes.print.disabled = busy || !words.length;
      if (nodes.docx) nodes.docx.disabled = busy || !words.length;
      nodes.options.hidden = !words.length;
      nodes.tip.hidden = !words.length;
      var canShowPictures = !!(state.pictures || state.symbols || state.own || state.matcher);
      nodes.shows.hidden = !canShowPictures;
      nodes.picturesNote.textContent = !canShowPictures ? TEXT.picturesOff : options.shows !== 'word' ? TEXT.noPictureShowsWord : '';
      nodes.said.textContent = said();
      if (busy || !words.length) return;
      if (options.pages !== 'list') cardPages(words).forEach(function (sheet) { nodes.sheets.appendChild(sheet); });
      if (options.pages !== 'cards') nodes.sheets.appendChild(listPage(words));
    }

    // The pictures these words show: the teacher's first (read fresh), then the symbols, whose drawings the
    // maker's loader gets (only when a word needs one and they are not here yet).
    function gather(mine) {
      if (!state.pictures || !state.words.length) return Promise.resolve();
      var own = typeof state.own === 'function' ? Promise.resolve().then(function () { return state.own(state.words); }).catch(function () { return null; }) : Promise.resolve(null);
      return own.then(function (found) {
        if (mine !== run) return;
        cardsOwn = found && typeof found === 'object' ? found : (state.own && typeof state.own === 'object' ? state.own : null);
        var symbols = state.symbols;
        var ext = state.readingSymbolsExt || getReadingSymbolsExt();
        var sem = state.semanticBridge || getSemanticBridge();
        var curMatcher = state.matcher || (root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher))) || null;
        if (!state.matcher && curMatcher) state.matcher = curMatcher;
        var symsReady = !symbols || (typeof symbols.ready !== 'function' || symbols.ready());
        var extReady = !ext || (typeof ext.ready !== 'function' || ext.ready());
        var hasBank = !!symbols || !!ext;
        var hasUnownedWord = state.words.some(function (word) {
          var entry = ownEntryFor(cardsOwn, word);
          return !(entry && entry.picture);
        });
        if (!hasUnownedWord || (symsReady && extReady && (hasBank || !!curMatcher)) || typeof state.loadPictures !== 'function') {
          pictures = picturesOf(state.words, cardsOwn, symbols, state.matcher, ext, sem, { strictConcrete: true, preferDiagrams: false });
          return;
        }
        busy = true;
        note = fill(TEXT.getting, { mb: (Number((symbols && symbols.bytes) || (ext && ext.bytes) || 0) / 1e6).toFixed(1) });
        draw();
        return Promise.resolve().then(function () { return state.loadPictures(); }).then(function (ready) { return !!ready; }, function () { return false; }).then(function (ready) {
          if (mine !== run) return;
          busy = false;
          note = ready ? '' : TEXT.gotNone;
          var freshMatcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher)) || null;
          if (!state.matcher && freshMatcher) state.matcher = freshMatcher;
          var freshExt = state.readingSymbolsExt || getReadingSymbolsExt();
          var freshSem = state.semanticBridge || getSemanticBridge();
          pictures = picturesOf(state.words, cardsOwn, ready ? symbols : null, state.matcher, ready ? freshExt : null, freshSem, { strictConcrete: true, preferDiagrams: false });
        });
      });
    }

    function open(given) {
      ensurePcSrStatus();
      ensurePcCvdBar();
      if (!view) build();
      if (wsView && !wsView.hidden) { wsRun++; wsView.hidden = true; }
      if (vocabView && !vocabView.hidden) { vocabRun++; vocabView.hidden = true; }
      if (raView && !raView.hidden) { raRun++; raView.hidden = true; }
      if (audioView && !audioView.hidden) { stopAudioPlayback(); audioView.hidden = true; }
      if (diView && !diView.hidden) diView.hidden = true;
      var mine = ++run;
      var s = given || {};
      var defaultMatcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher)) || null;
      state = { words: cleanWords(s.words), title: String(s.title || '').trim(), pictures: !!s.pictures, symbols: s.symbols || null,
        readingSymbolsExt: s.readingSymbolsExt !== undefined ? s.readingSymbolsExt : getReadingSymbolsExt(),
        semanticBridge: s.semanticBridge !== undefined ? s.semanticBridge : getSemanticBridge(),
        matcher: s.matcher || defaultMatcher,
        loadPictures: s.loadPictures || null, own: s.own || null,
        mode: s.mode || '',
        helpMode: s.helpMode || '',
        helpPlan: s.helpPlan && typeof s.helpPlan === 'object' ? s.helpPlan : null,
        bilingualLang: typeof s.bilingualLang === 'string' ? s.bilingualLang.trim() : '',
        homeLanguages: Array.isArray(s.homeLanguages) ? s.homeLanguages.slice() : [],
        bilingualGlossary: isCardCheck(s) ? null : wsCleanGlossary(s.bilingualGlossary),
        creditLine: typeof s.creditLine === 'function' ? s.creditLine : root && root.AlloPacketMyWords && root.AlloPacketMyWords.creditLine };
      cardsOwn = typeof s.own === 'object' && typeof s.own !== 'function' ? s.own : null;
      pictures = Object.create(null); busy = false; note = ''; syllableNote = '';
      options.shows = state.pictures ? 'both' : (state.symbols || state.own || state.matcher ? 'word' : 'both');
      syncRadioValue('shows', options.shows);
      syncOptionClasses();
      opener = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : opener;
      view.hidden = false;
      if (!docEscBound && doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('keydown', onDocKeyDown);
        docEscBound = true;
      }
      doc.body.classList.add('pc-on');
      syncPcCvdBarVisibility();
      draw();
      if (typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      nodes.heading.focus();
      return gather(mine).then(function () { if (mine === run) { busy = false; draw(); } });
    }
    function close() {
      if (audioView && !audioView.hidden && (!view || view.hidden)) { closeWorksheetAudio(); return; }
      if (raView && !raView.hidden && (!view || view.hidden)) { closeReadAlongWorksheet(); return; }
      if (vocabView && !vocabView.hidden && (!view || view.hidden)) { closeVocabWorksheet(); return; }
      if (wsView && !wsView.hidden && (!view || view.hidden)) { closeWorksheet(); return; }
      if (!view || view.hidden) return;
      run++;
      view.hidden = true;
      if (docEscBound && doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onDocKeyDown);
        docEscBound = false;
      }
      doc.body.classList.remove('pc-on');
      syncPcCvdBarVisibility();
      while (nodes.sheets.firstChild) nodes.sheets.removeChild(nodes.sheets.firstChild);
      if (opener && typeof opener.focus === 'function' && doc.contains(opener)) opener.focus();
    }
    function downloadWordCardsDocx() {
      if (busy || !state || !state.words || !state.words.length) return Promise.resolve(false);
      var shows = cardsShow();
      var shownPics = shows === 'word' ? Object.create(null) : pictures;
      var wcIsCheck = isCardCheck(state);
      var formatCardWord = function (word) {
        if (wcIsCheck || !options.syllables) return word;
        return String(word).replace(/[A-Za-z]+/g, function (tok) {
          var parts = tok.length >= 4 ? lookupSyllableParts(tok) : null;
          return parts && parts.length > 1 ? parts.join('\u00b7') : tok;
        });
      };
      var cardList = state.words.map(function (w) {
        var p = shownPics[w];
        return { word: w, displayWord: formatCardWord(w), pictureUri: p && p.uri ? p.uri : '' };
      });
      var docModel = {
        title: state.title || TEXT.title,
        mode: wcIsCheck ? 'probe' : 'practice',
        cards: cardList,
        size: options.size,
        shows: shows,
        lines: options.lines,
        pages: options.pages,
        bilingualLang: state.bilingualLang || '',
        homeLanguages: Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [],
        bilingualGlossary: wcIsCheck ? null : wsCleanGlossary(state.bilingualGlossary),
        credits: creditsFor(state.words, shownPics, state.symbols, state.creditLine)
      };
      if (nodes.said) nodes.said.textContent = 'Preparing Word cards (.docx)...';
      return Promise.all([ensureZip(), ensureDocx()]).then(function (loaded) {
        var zipLib = loaded[0], docx = loaded[1];
        if (!zipLib || !docx || typeof docx.buildWordCardsDocx !== 'function' || typeof docx.downloadDocx !== 'function') {
          if (nodes.said) nodes.said.textContent = 'Word export could not load right now. Try Print instead.';
          return false;
        }
        return prepareDocxModelAsync(docx, docModel).then(function (prepared) {
          try {
            var res = docx.buildWordCardsDocx(prepared, {
              zip: zipLib,
              filename: wsSlug(state.title || 'word-cards') + '-word-cards' + DOCX_EXT
            });
            docx.downloadDocx(res, win, doc);
            if (nodes.said) nodes.said.textContent = 'Downloaded Word cards (.docx).';
            return true;
          } catch (_) {
            if (nodes.said) nodes.said.textContent = 'Could not build the Word cards document right now.';
            return false;
          }
        });
      });
    }
    function wire(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.hidden = false;
      button.addEventListener('click', function () { opener = button; open(getState()); });
      return true;
    }

    // -------------------------------------------------------------------------
    // On-demand .docx loader & shared Live Worksheet Customizer UI
    // -------------------------------------------------------------------------
    function ensureDocx(opts) {
      var existing = (win && (win.AlloPacketDocx || win.AlloPacketsDocx)) || (root && (root.AlloPacketDocx || root.AlloPacketsDocx));
      if (existing && (typeof existing.downloadDocx === 'function' || typeof existing.buildWordSoundsDocx === 'function' || typeof existing.buildVocabDocx === 'function')) return Promise.resolve(existing);
      if (docxWait) return docxWait;
      if (!doc || !doc.createElement) return Promise.resolve(null);
      var timeoutMs = (opts && typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0) ? opts.timeoutMs : 8000;
      docxWait = new Promise(function (resolve) {
        var settled = false;
        var sc = null;
        var timerId = null;
        var finish = function () {
          if (settled) return;
          settled = true;
          if (timerId != null && typeof win.clearTimeout === 'function') {
            try { win.clearTimeout(timerId); } catch (_) {}
            timerId = null;
          }
          var mod = (win && (win.AlloPacketDocx || win.AlloPacketsDocx)) || (root && (root.AlloPacketDocx || root.AlloPacketsDocx)) || null;
          if (!mod) {
            docxWait = null;
            try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          }
          resolve(mod);
        };
        try {
          var existingScript = doc.querySelector && doc.querySelector('script[data-allo-docx="1"]');
          if (existingScript) {
            sc = existingScript;
            existingScript.addEventListener('load', finish);
            existingScript.addEventListener('error', finish);
            if (typeof win.setTimeout === 'function') timerId = win.setTimeout(finish, timeoutMs);
            return;
          }
          sc = doc.createElement('script');
          sc.src = 'packets_docx.js';
          sc.async = true;
          sc.setAttribute('data-allo-docx', '1');
          sc.onload = finish;
          sc.onerror = finish;
          (doc.head || doc.documentElement || doc.body).appendChild(sc);
          if (typeof win.setTimeout === 'function') timerId = win.setTimeout(finish, timeoutMs);
        } catch (_) {
          docxWait = null;
          resolve(null);
        }
      });
      return docxWait;
    }
    var DOCX_EXT = '.' + 'docx';
    var ZIP_EXT = '.' + 'zip';
    var zipWait = null;
    function ensureZip() {
      var existing = (win && win.AlloPacketZip) || (root && root.AlloPacketZip);
      if (existing && typeof existing.create === 'function') return Promise.resolve(existing);
      if (zipWait) return zipWait;
      if (!doc || !doc.createElement) return Promise.resolve(null);
      zipWait = new Promise(function (resolve) {
        var settled = false;
        var sc = null;
        var finish = function () {
          if (settled) return;
          settled = true;
          var mod = (win && win.AlloPacketZip) || (root && root.AlloPacketZip) || null;
          if (!mod) {
            zipWait = null;
            try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          }
          resolve(mod);
        };
        try {
          var existingScript = doc.querySelector && doc.querySelector('script[data-allo-zip="1"]');
          if (existingScript) {
            sc = existingScript;
            existingScript.addEventListener('load', finish);
            existingScript.addEventListener('error', finish);
            if (typeof win.setTimeout === 'function') win.setTimeout(finish, 4000);
            return;
          }
          sc = doc.createElement('script');
          sc.src = 'packets_zip.js';
          sc.async = true;
          sc.setAttribute('data-allo-zip', '1');
          sc.onload = finish;
          sc.onerror = finish;
          (doc.head || doc.documentElement || doc.body).appendChild(sc);
          if (typeof win.setTimeout === 'function') win.setTimeout(finish, 8000);
        } catch (_) {
          zipWait = null;
          resolve(null);
        }
      });
      return zipWait;
    }
    function prepareDocxModelAsync(docx, docModel) {
      if (docx && typeof docx.prepareImagesAsync === 'function') {
        return Promise.resolve().then(function () {
          return docx.prepareImagesAsync(docModel, win, doc);
        }).then(function (prepared) {
          return prepared || docModel;
        }, function () {
          return docModel;
        });
      }
      return Promise.resolve(docModel);
    }
    function collectImageUriMap(origModel, preparedModel) {
      var map = Object.create(null);
      if (!origModel || !preparedModel) return map;
      var note = function (a, b) {
        if (typeof a === 'string' && a && typeof b === 'string' && b && a !== b) map[a] = b;
      };
      if (Array.isArray(origModel.sections) && Array.isArray(preparedModel.sections)) {
        origModel.sections.forEach(function (sec, si) {
          var pSec = preparedModel.sections[si];
          if (!sec || !pSec || !Array.isArray(sec.items) || !Array.isArray(pSec.items)) return;
          sec.items.forEach(function (it, ii) {
            var pIt = pSec.items[ii];
            if (it && pIt) {
              note(it.pictureUri, pIt.pictureUri);
              if (Array.isArray(it.parts) && Array.isArray(pIt.parts)) {
                it.parts.forEach(function (pt, pi) {
                  var pPt = pIt.parts[pi];
                  if (pt && pPt) note(pt.traceStripUri, pPt.traceStripUri);
                });
              }
            }
          });
        });
      }
      if (Array.isArray(origModel.pictureItems) && Array.isArray(preparedModel.pictureItems)) {
        origModel.pictureItems.forEach(function (it, ii) {
          var pIt = preparedModel.pictureItems[ii];
          if (it && pIt) note(it.uri, pIt.uri);
        });
      }
      if (Array.isArray(origModel.customSupports) && Array.isArray(preparedModel.customSupports)) {
        origModel.customSupports.forEach(function (sup, si) {
          var pSup = preparedModel.customSupports[si];
          if (sup && pSup) note(sup.imgUri, pSup.imgUri);
        });
      }
      return map;
    }
    function applyImageUriMap(docModel, uriMap) {
      if (!docModel || !uriMap) return docModel;
      var keys = Object.keys(uriMap);
      if (!keys.length) return docModel;
      if (Array.isArray(docModel.sections)) {
        docModel.sections.forEach(function (sec) {
          (sec && Array.isArray(sec.items) ? sec.items : []).forEach(function (it) {
            if (it && it.pictureUri && uriMap[it.pictureUri]) it.pictureUri = uriMap[it.pictureUri];
            if (it && Array.isArray(it.parts)) {
              it.parts.forEach(function (pt) {
                if (pt && pt.traceStripUri && uriMap[pt.traceStripUri]) pt.traceStripUri = uriMap[pt.traceStripUri];
              });
            }
          });
        });
      }
      if (Array.isArray(docModel.pictureItems)) {
        docModel.pictureItems.forEach(function (it) {
          if (it && it.uri && uriMap[it.uri]) it.uri = uriMap[it.uri];
        });
      }
      if (Array.isArray(docModel.customSupports)) {
        docModel.customSupports.forEach(function (sup) {
          if (sup && sup.imgUri && uriMap[sup.imgUri]) sup.imgUri = uriMap[sup.imgUri];
        });
      }
      return docModel;
    }
    function downloadZipBlob(zipParts, filename) {
      if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') return false;
      var blob = new win.Blob(zipParts, { type: 'application/zip' });
      var url = win.URL.createObjectURL(blob);
      var link = doc.createElement('a');
      link.href = url;
      link.download = filename;
      link.hidden = true;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      if (typeof win.setTimeout === 'function') {
        win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      }
      return true;
    }
    function syncPageSizeStyle(pageSize) {
      if (!doc || !doc.documentElement) return;
      var legacy = doc.getElementById && doc.getElementById('pc-ws-page-size-style');
      if (legacy && legacy.parentNode) legacy.parentNode.removeChild(legacy);
      if (!pageSize) {
        doc.documentElement.removeAttribute('data-pc-page-size');
        return;
      }
      var ps = wsNormalizePageSize(pageSize);
      doc.documentElement.setAttribute('data-pc-page-size', ps);
    }
    function openTeacherKeyPrintWindow(html, statusEl) {
      var markup = String(html || '');
      var w = null;
      var blobUrl = '';
      if (win && typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function' && typeof win.open === 'function') {
        try {
          blobUrl = win.URL.createObjectURL(new win.Blob([markup], { type: 'text/html;charset=utf-8' }));
          w = win.open(blobUrl, '_blank');
        } catch (_) {
          w = null;
        }
      }
      if (w) {
        try { w.opener = null; } catch (_) {}
        if (statusEl) statusEl.textContent = 'Opened separate Teacher Key / Read-Aloud printout window.';
        if (typeof win.setTimeout === 'function') {
          win.setTimeout(function () {
            try { if (typeof w.focus === 'function') w.focus(); if (typeof w.print === 'function') w.print(); } catch (_) {}
          }, 250);
          if (blobUrl && win.URL && typeof win.URL.revokeObjectURL === 'function') {
            win.setTimeout(function () { try { win.URL.revokeObjectURL(blobUrl); } catch (_) {} }, 60000);
          }
        }
        return true;
      }
      if (blobUrl && win && win.URL && typeof win.URL.revokeObjectURL === 'function') {
        try { win.URL.revokeObjectURL(blobUrl); } catch (_) {}
      }
      if (doc && doc.body && typeof doc.createElement === 'function') {
        try {
          var existing = doc.getElementById && doc.getElementById('pc-teacher-key-print-frame');
          if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
          var frame = doc.createElement('iframe');
          frame.id = 'pc-teacher-key-print-frame';
          frame.setAttribute('aria-hidden', 'true');
          frame.setAttribute('tabindex', '-1');
          frame.className = 'sr-only';
          var cleanup = function () {
            try { if (frame.parentNode) frame.parentNode.removeChild(frame); } catch (_) {}
          };
          frame.onload = function () {
            try {
              var fw = frame.contentWindow;
              if (fw) {
                if (typeof fw.addEventListener === 'function') fw.addEventListener('afterprint', cleanup, { once: true });
                if (typeof fw.focus === 'function') fw.focus();
                if (typeof fw.print === 'function') fw.print();
              }
            } catch (_) {}
            if (win && typeof win.setTimeout === 'function') win.setTimeout(cleanup, 60000);
          };
          frame.srcdoc = markup;
          doc.body.appendChild(frame);
          if (statusEl) statusEl.textContent = 'Opened separate Teacher Key / Read-Aloud printout frame.';
          return true;
        } catch (_) {}
      }
      if (statusEl) statusEl.textContent = 'Allow pop-ups for this page to open the separate Teacher Key printout.';
      return false;
    }
    function appendBilingualHeaderDom(sheet, model) {
      var pack = model && model.bilingual;
      if (!pack) return;
      var box = el('div', 'pc-ws-bilingual-box');
      box.setAttribute('lang', pack.code);
      box.setAttribute('dir', pack.dir);
      box.setAttribute('data-bilingual-lang', pack.code);
      box.appendChild(el('p', 'pc-ws-bilingual-head', pack.directionsHeading));
      box.appendChild(el('p', 'pc-ws-bilingual-text', pack.directionsText));
      sheet.appendChild(box);
    }
    function appendBilingualGlossaryDom(sheet, model) {
      if (!model || model.mode === 'probe' || model.mode === 'check') return;
      var clean = wsCleanGlossary(model.bilingualGlossary);
      if (!clean) return;
      var pref = [];
      if (typeof model.bilingualLang === 'string' && model.bilingualLang.trim()) pref.push(model.bilingualLang.trim().toLowerCase());
      if (Array.isArray(model.homeLanguages)) {
        model.homeLanguages.forEach(function (c) {
          var lc = String(c || '').trim().toLowerCase();
          if (lc && pref.indexOf(lc) < 0) pref.push(lc);
        });
      }
      var terms = Object.keys(clean);
      if (!terms.length) return;
      var box = el('aside', 'pc-ws-bilingual-box pc-ws-glossary');
      box.setAttribute('data-bilingual-glossary', '1');
      box.setAttribute('aria-label', 'Key vocabulary bilingual glossary');
      box.appendChild(el('p', 'pc-ws-bilingual-head', 'Key Vocabulary / Bilingual Glossary'));
      var ul = el('ul', 'pc-ws-bilingual-text');
      terms.forEach(function (term) {
        var map = clean[term];
        var codes = Object.keys(map);
        var matched = pref.length ? codes.filter(function (c) { return pref.indexOf(c) >= 0; }) : [];
        var useCodes = matched.length ? matched : codes.slice(0, 3);
        var li = el('li', 'pc-ws-gloss-item');
        li.appendChild(el('strong', '', term));
        li.appendChild(doc.createTextNode(' \u2014 '));
        useCodes.forEach(function (c, idx) {
          if (idx > 0) {
            var sep = el('span', '', ' / ');
            sep.setAttribute('aria-hidden', 'true');
            li.appendChild(sep);
          }
          var sp = el('span', '', map[c]);
          sp.setAttribute('lang', c);
          if (c === 'ar' || c === 'fa' || c === 'ps' || c === 'ur') sp.setAttribute('dir', 'rtl');
          li.appendChild(sp);
        });
        ul.appendChild(li);
      });
      box.appendChild(ul);
      sheet.appendChild(box);
    }
    function appendMatchBiDom(host, lookup, word) {
      var pairs = wsMatchBiPairs(lookup, word);
      if (!pairs || !host) return;
      var wrap = el('span', 'pc-match-bi');
      wrap.setAttribute('data-match-bi', '1');
      pairs.forEach(function (p, pi) {
        if (pi > 0) {
          var sep = el('span', '', ' \u00b7 ');
          sep.setAttribute('aria-hidden', 'true');
          wrap.appendChild(sep);
        }
        var sp = el('span', '', p.val);
        sp.setAttribute('lang', p.code);
        sp.setAttribute('dir', p.dir);
        wrap.appendChild(sp);
      });
      host.appendChild(wrap);
    }
    function appendWorkedExamplesDom(sheet, model) {
      if (!model || model.mode === 'probe' || model.mode === 'check') return;
      var items = Array.isArray(model.workedExamples) ? model.workedExamples.filter(function (ex) { return ex && ex.text; }) : [];
      if (!items.length) return;
      var box = el('section', 'pc-ws-bilingual-box pc-ws-examples');
      box.setAttribute('data-paper-examples', '1');
      box.appendChild(el('p', 'pc-ws-bilingual-head', 'Worked Example Reference (Practice)'));
      var ul = el('ul', 'pc-ws-bilingual-text');
      items.forEach(function (ex) {
        var li = el('li', 'pc-ws-examples-item');
        li.appendChild(el('strong', '', (ex.label || 'Example') + ': '));
        li.appendChild(doc.createTextNode(ex.text));
        ul.appendChild(li);
      });
      box.appendChild(ul);
      sheet.appendChild(box);
    }
    function appendBilingualFamilyDom(sheet, model) {
      if (!model || model.mode === 'probe' || model.mode === 'check') return;
      var pack = model && model.bilingual;
      if (!pack || !pack.familyNote) return;
      var noteBox = el('aside', 'pc-ws-family-note');
      noteBox.setAttribute('lang', pack.code);
      noteBox.setAttribute('dir', pack.dir);
      noteBox.setAttribute('data-bilingual-family', pack.code);
      noteBox.appendChild(el('p', 'pc-ws-bilingual-head', pack.familyNoteHeading));
      noteBox.appendChild(el('p', 'pc-ws-bilingual-text', pack.familyNote));
      sheet.appendChild(noteBox);
    }
    function appendSelfReflectionDom(sheet, model) {
      if (!model || !model.selfReflection || model.mode === 'probe' || model.mode === 'check') return;
      var box = el('aside', 'pc-ws-self-reflect');
      box.setAttribute('data-self-reflection', 'true');
      box.setAttribute('aria-label', 'Student self-reflection');
      box.appendChild(el('p', 'pc-ws-self-reflect-head', 'How did this feel?'));
      var checks = el('div', 'pc-ws-self-reflect-checks');
      ['Felt confident', 'Needed a little help', 'Want more practice'].forEach(function (labelText) {
        var item = el('span', 'pc-ws-check-item');
        var cb = el('span', 'pc-ws-checkbox');
        cb.setAttribute('aria-hidden', 'true');
        item.appendChild(cb);
        item.appendChild(doc.createTextNode(' ' + labelText));
        checks.appendChild(item);
      });
      box.appendChild(checks);
      box.appendChild(el('p', 'pc-ws-self-reflect-prompt', 'One thing I noticed or want to ask:'));
      var line = el('div', 'pc-ws-self-reflect-line');
      line.setAttribute('aria-label', 'writing line');
      box.appendChild(line);
      sheet.appendChild(box);
    }
    function appendWorksheetHeaderDom(header, model) {
      var formBadge = wsFormBadgeLabel(model.form);
      if (formBadge) {
        var titleRow = el('div', 'pc-ws-title-row');
        titleRow.appendChild(el('h2', 'pc-ws-title', model.title));
        var badge = el('span', 'pc-ws-form-badge', formBadge);
        badge.setAttribute('data-ws-form', model.form);
        titleRow.appendChild(badge);
        header.appendChild(titleRow);
      } else {
        header.appendChild(el('h2', 'pc-ws-title', model.title));
      }
      if (model.subtitle) header.appendChild(el('p', 'pc-ws-subtitle', model.subtitle));
      var meta = el('div', 'pc-ws-meta');
      ['Name:', 'Date:'].forEach(function (lbl) {
        var f = el('span', 'pc-ws-meta-field');
        f.appendChild(el('span', '', lbl));
        f.appendChild(el('span', 'pc-ws-meta-line'));
        meta.appendChild(f);
      });
      var hf = model.headerFields || {};
      if (hf.classPeriod) {
        var cf = el('span', 'pc-ws-meta-field');
        cf.appendChild(el('span', '', 'Class / Period:'));
        cf.appendChild(el('span', 'pc-ws-meta-line'));
        meta.appendChild(cf);
      }
      if (hf.score) {
        var sf = el('span', 'pc-ws-meta-field');
        sf.appendChild(el('span', '', 'Score:'));
        var sl = el('span', 'pc-ws-score-line');
        sl.appendChild(el('span', 'pc-ws-score-blank'));
        sl.appendChild(doc.createTextNode(' / '));
        sl.appendChild(el('span', 'pc-ws-score-blank'));
        sf.appendChild(sl);
        meta.appendChild(sf);
      }
      header.appendChild(meta);
    }
    function readTextFile(file) {
      if (!file) return Promise.resolve('');
      if (typeof file.text === 'function') {
        return Promise.resolve().then(function () { return file.text(); });
      }
      if (typeof win.FileReader === 'function') {
        return new Promise(function (resolve, reject) {
          var reader = new win.FileReader();
          reader.onload = function () { resolve(typeof reader.result === 'string' ? reader.result : ''); };
          reader.onerror = function () { reject(new Error('Could not read file.')); };
          reader.readAsText(file);
        });
      }
      return Promise.reject(new Error('File reading is unavailable.'));
    }
    function createCustomizerUi(prefix, kind, getCustom, callbacks) {
      var details = el('details', 'pc-options pc-customizer');
      details.id = 'pc-' + prefix + '-customizer';
      var summary = el('summary', '');
      summary.appendChild(el('span', '', 'Customize worksheet'));
      var badge = el('span', 'pc-cust-badge', '');
      badge.id = 'pc-' + prefix + '-cust-badge';
      summary.appendChild(badge);
      details.appendChild(summary);

      var body = el('div', 'pc-options-body pc-cust-body');

      // Reusable device presets + shareable JSON / reopenable HTML worksheet templates
      var tplGroup = el('fieldset', 'pc-cust-group pc-cust-templates');
      tplGroup.id = 'pc-' + prefix + '-cust-templates';
      tplGroup.appendChild(el('legend', 'pc-cust-legend', 'Templates & presets'));

      var presetRow = el('div', 'pc-cust-tpl-row');
      var presetSelect = el('select', 'pc-cust-select pc-cust-tpl-select');
      presetSelect.id = 'pc-' + prefix + '-cust-preset-select';
      presetSelect.setAttribute('aria-label', 'Saved worksheet presets');

      var presetNameInput = el('input', 'pc-cust-input pc-cust-tpl-name');
      presetNameInput.type = 'text';
      presetNameInput.id = 'pc-' + prefix + '-cust-preset-name';
      presetNameInput.maxLength = 50;
      presetNameInput.placeholder = 'Preset name (e.g. Grade 1 Primary)';
      presetNameInput.setAttribute('aria-label', 'Worksheet preset name');

      var savePresetBtn = el('button', 'btn btn-small pc-cust-tpl-btn', 'Save preset');
      savePresetBtn.type = 'button';
      savePresetBtn.id = 'pc-' + prefix + '-cust-preset-save';

      var deletePresetBtn = el('button', 'btn btn-small pc-cust-tpl-btn', 'Delete');
      deletePresetBtn.type = 'button';
      deletePresetBtn.id = 'pc-' + prefix + '-cust-preset-delete';
      deletePresetBtn.setAttribute('aria-label', 'Delete selected preset');
      deletePresetBtn.disabled = true;

      presetRow.appendChild(presetSelect);
      presetRow.appendChild(presetNameInput);
      presetRow.appendChild(savePresetBtn);
      presetRow.appendChild(deletePresetBtn);
      tplGroup.appendChild(presetRow);

      var fileRow = el('div', 'pc-cust-tpl-files');
      var exportTplBtn = el('button', 'btn btn-small pc-cust-tpl-btn', 'Save template (.json)');
      exportTplBtn.type = 'button';
      exportTplBtn.id = 'pc-' + prefix + '-cust-tpl-export';

      var importTplBtn = el('button', 'btn btn-small pc-cust-tpl-btn', 'Load template / worksheet');
      importTplBtn.type = 'button';
      importTplBtn.id = 'pc-' + prefix + '-cust-tpl-import';

      var tplFileInput = el('input');
      tplFileInput.type = 'file';
      tplFileInput.id = 'pc-' + prefix + '-cust-tpl-file';
      tplFileInput.accept = '.json,.html,.htm,application/json,text/html';
      tplFileInput.setAttribute('aria-label', 'Load worksheet template or HTML worksheet');
      tplFileInput.hidden = true;

      fileRow.appendChild(exportTplBtn);
      fileRow.appendChild(importTplBtn);
      fileRow.appendChild(tplFileInput);
      tplGroup.appendChild(fileRow);

      var tplStatus = el('p', 'pc-cust-tpl-status', '');
      tplStatus.id = 'pc-' + prefix + '-cust-tpl-status';
      tplStatus.setAttribute('role', 'status');
      tplStatus.setAttribute('aria-live', 'polite');
      tplGroup.appendChild(tplStatus);

      body.appendChild(tplGroup);

      var topGrid = el('div', 'pc-cust-grid');

      var titleWrap = el('div', 'pc-cust-field');
      var titleLbl = el('label', '', 'Worksheet title');
      titleLbl.htmlFor = 'pc-' + prefix + '-cust-title';
      var titleInput = el('input', 'pc-cust-input');
      titleInput.type = 'text';
      titleInput.id = 'pc-' + prefix + '-cust-title';
      titleInput.maxLength = 120;
      titleInput.addEventListener('input', function () {
        var c = getCustom();
        c.title = titleInput.value;
        callbacks.onUpdate({ keepStructure: true });
      });
      titleWrap.appendChild(titleLbl);
      titleWrap.appendChild(titleInput);
      topGrid.appendChild(titleWrap);

      var subWrap = el('div', 'pc-cust-field');
      var subLbl = el('label', '', 'Subtitle or teacher note (optional)');
      subLbl.htmlFor = 'pc-' + prefix + '-cust-subtitle';
      var subInput = el('input', 'pc-cust-input');
      subInput.type = 'text';
      subInput.id = 'pc-' + prefix + '-cust-subtitle';
      subInput.maxLength = 200;
      subInput.placeholder = 'Optional note printed under the title';
      subInput.addEventListener('input', function () {
        var c = getCustom();
        c.subtitle = subInput.value;
        callbacks.onUpdate({ keepStructure: true });
      });
      subWrap.appendChild(subLbl);
      subWrap.appendChild(subInput);
      topGrid.appendChild(subWrap);

      var densWrap = el('div', 'pc-cust-field');
      var densLbl = el('label', '', 'Page density & writing size');
      densLbl.htmlFor = 'pc-' + prefix + '-cust-density';
      var densSelect = el('select', 'pc-cust-select');
      densSelect.id = 'pc-' + prefix + '-cust-density';
      [
        ['compact', 'Compact (fit more on 1 page)'],
        ['standard', 'Standard (default)'],
        ['primary', 'Primary / Large (bigger text & taller lines)']
      ].forEach(function (pair) {
        var opt = el('option', '', pair[1]);
        opt.value = pair[0];
        if (pair[0] === 'standard') opt.selected = true;
        densSelect.appendChild(opt);
      });
      densSelect.addEventListener('change', function () {
        var c = getCustom();
        c.density = wsNormalizeDensity(densSelect.value);
        callbacks.onUpdate({ keepStructure: true });
      });
      densWrap.appendChild(densLbl);
      densWrap.appendChild(densSelect);
      topGrid.appendChild(densWrap);

      var fontWrap = el('div', 'pc-cust-field');
      var fontLbl = el('label', '', 'Print font (accessibility)');
      fontLbl.htmlFor = 'pc-' + prefix + '-cust-font';
      var fontSelect = el('select', 'pc-cust-select');
      fontSelect.id = 'pc-' + prefix + '-cust-font';
      ['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika'].forEach(function (fid) {
        var opt = el('option', '', WS_PRINT_FONTS[fid].label);
        opt.value = fid;
        if (fid === 'arial') opt.selected = true;
        fontSelect.appendChild(opt);
      });
      fontSelect.addEventListener('change', function () {
        var c = getCustom();
        c.fontFamily = wsNormalizeFontFamily(fontSelect.value);
        callbacks.onUpdate({ keepStructure: true });
      });
      fontWrap.appendChild(fontLbl);
      fontWrap.appendChild(fontSelect);
      topGrid.appendChild(fontWrap);

      var pageWrap = el('div', 'pc-cust-field');
      var pageLbl = el('label', '', 'Page size');
      pageLbl.htmlFor = 'pc-' + prefix + '-cust-pagesize';
      var pageSelect = el('select', 'pc-cust-select');
      pageSelect.id = 'pc-' + prefix + '-cust-pagesize';
      [['letter', 'US Letter (8.5 \u00d7 11 in)'], ['a4', 'A4 (210 \u00d7 297 mm)']].forEach(function (pair) {
        var opt = el('option', '', pair[1]);
        opt.value = pair[0];
        if (pair[0] === 'letter') opt.selected = true;
        pageSelect.appendChild(opt);
      });
      pageSelect.addEventListener('change', function () {
        var c = getCustom();
        c.pageSize = wsNormalizePageSize(pageSelect.value);
        callbacks.onUpdate({ keepStructure: true });
      });
      pageWrap.appendChild(pageLbl);
      pageWrap.appendChild(pageSelect);
      topGrid.appendChild(pageWrap);

      var biWrap = el('div', 'pc-cust-field');
      var biLbl = el('label', '', 'Bilingual directions & family note');
      biLbl.htmlFor = 'pc-' + prefix + '-cust-bilingual';
      var biSelect = el('select', 'pc-cust-select');
      biSelect.id = 'pc-' + prefix + '-cust-bilingual';
      var biNone = el('option', '', 'English only (default)');
      biNone.value = '';
      biSelect.appendChild(biNone);
      WS_BILINGUAL_CODES.forEach(function (code) {
        var pk = wsBilingualPack(code);
        var opt = el('option', '', pk ? (pk.name + ' (' + pk.nativeName + ')') : code);
        opt.value = code;
        biSelect.appendChild(opt);
      });
      biSelect.addEventListener('change', function () {
        var c = getCustom();
        c.bilingualLang = wsNormalizeBilingualLang(biSelect.value);
        callbacks.onUpdate({ keepStructure: true });
      });
      biWrap.appendChild(biLbl);
      biWrap.appendChild(biSelect);
      topGrid.appendChild(biWrap);

      var supportsForm = kind === 'word-sounds' || kind === 'vocab';
      var formSelect = null;
      var easierBox = null;
      if (supportsForm) {
        var formWrap = el('div', 'pc-cust-field');
        var formLbl = el('label', '', 'Alternate form');
        formLbl.htmlFor = 'pc-' + prefix + '-cust-form';
        formSelect = el('select', 'pc-cust-select');
        formSelect.id = 'pc-' + prefix + '-cust-form';
        [
          ['A', 'Form A (original order)'],
          ['B', 'Form B (shuffled)'],
          ['C', 'Form C (shuffled)'],
          ['mix', 'Mix (new shuffle)']
        ].forEach(function (pair) {
          var opt = el('option', '', pair[1]);
          opt.value = pair[0];
          if (pair[0] === 'A') opt.selected = true;
          formSelect.appendChild(opt);
        });
        formSelect.addEventListener('change', function () {
          var c = getCustom();
          c.form = wsNormalizeForm(formSelect.value);
          if (c.form === 'mix' && !c.formSeed) c.formSeed = String(Date.now());
          callbacks.onUpdate({ keepStructure: true });
        });
        formWrap.appendChild(formLbl);
        formWrap.appendChild(formSelect);
        topGrid.appendChild(formWrap);

        var easyWrap = el('div', 'pc-cust-field');
        var easyLbl = el('label', 'radio pc-radio pc-check pc-cust-check');
        easierBox = el('input');
        easierBox.type = 'checkbox';
        easierBox.id = 'pc-' + prefix + '-cust-easier';
        easierBox.addEventListener('change', function () {
          var c = getCustom();
          c.easier = !!easierBox.checked;
          easyLbl.classList.toggle('is-on', !!easierBox.checked);
          callbacks.onUpdate({ keepStructure: true });
        });
        easyLbl.appendChild(easierBox);
        easyLbl.appendChild(el('span', '', 'Easier (2 choices)'));
        easyWrap.appendChild(easyLbl);
        topGrid.appendChild(easyWrap);
      }

      var reflectWrap = el('div', 'pc-cust-field');
      var reflectLbl = el('label', 'radio pc-radio pc-check pc-cust-check');
      var reflectBox = el('input');
      reflectBox.type = 'checkbox';
      reflectBox.id = 'pc-' + prefix + '-cust-reflection';
      reflectBox.addEventListener('change', function () {
        var c = getCustom();
        c.selfReflection = !!reflectBox.checked;
        reflectLbl.classList.toggle('is-on', !!reflectBox.checked);
        callbacks.onUpdate({ keepStructure: true });
      });
      reflectLbl.appendChild(reflectBox);
      reflectLbl.appendChild(el('span', '', 'Include student self-reflection footer'));
      reflectWrap.appendChild(reflectLbl);
      topGrid.appendChild(reflectWrap);

      body.appendChild(topGrid);

      var hfGroup = el('fieldset', 'pc-cust-group');
      hfGroup.appendChild(el('legend', 'pc-cust-legend', 'Extra header fields (Name & Date are always shown)'));
      var hfRow = el('div', 'pc-cust-headers');
      var makeHeaderChk = function (id, labelText, fieldKey) {
        var lbl = el('label', 'radio pc-radio pc-check pc-cust-check');
        var inp = el('input');
        inp.type = 'checkbox';
        inp.id = id;
        inp.addEventListener('change', function () {
          var c = getCustom();
          if (!c.headerFields) c.headerFields = { classPeriod: false, score: false };
          c.headerFields[fieldKey] = !!inp.checked;
          lbl.classList.toggle('is-on', !!inp.checked);
          callbacks.onUpdate({ keepStructure: true });
        });
        lbl.appendChild(inp);
        lbl.appendChild(el('span', '', labelText));
        hfRow.appendChild(lbl);
        return inp;
      };
      var classBox = makeHeaderChk('pc-' + prefix + '-cust-class', 'Class / Period', 'classPeriod');
      var scoreBox = makeHeaderChk('pc-' + prefix + '-cust-score', 'Score: ___ / ___', 'score');
      hfGroup.appendChild(hfRow);
      body.appendChild(hfGroup);

      var secGroup = el('fieldset', 'pc-cust-group');
      secGroup.appendChild(el('legend', 'pc-cust-legend', 'Sections & directions'));
      var sectionsHost = el('div', 'pc-cust-sections');
      secGroup.appendChild(sectionsHost);
      body.appendChild(secGroup);

      var sharedGroup = el('fieldset', 'pc-cust-group');
      sharedGroup.hidden = true;
      sharedGroup.appendChild(el('legend', 'pc-cust-legend', 'Items (hide, reorder, or edit)'));
      var sharedHost = el('div', 'pc-cust-items');
      sharedGroup.appendChild(sharedHost);
      body.appendChild(sharedGroup);

      var expandedEditors = Object.create(null);
      var pendingFocusAttr = null;

      var footer = el('div', 'pc-cust-footer');
      var hiddenCountEl = el('span', 'pc-cust-hidden-count', '');
      hiddenCountEl.id = 'pc-' + prefix + '-cust-hidden-count';
      hiddenCountEl.setAttribute('role', 'status');
      var restoreBtn = el('button', 'btn btn-small pc-cust-restore', 'Restore all items');
      restoreBtn.type = 'button';
      restoreBtn.id = 'pc-' + prefix + '-cust-restore';
      restoreBtn.addEventListener('click', function () {
        var c = getCustom();
        c.hiddenItems = Object.create(null);
        callbacks.onUpdate({ keepStructure: false });
      });
      var resetBtn = el('button', 'btn btn-small pc-cust-reset', 'Reset customizations');
      resetBtn.type = 'button';
      resetBtn.id = 'pc-' + prefix + '-cust-reset';
      resetBtn.addEventListener('click', function () {
        expandedEditors = Object.create(null);
        presetSelect.value = '';
        deletePresetBtn.disabled = true;
        tplStatus.textContent = '';
        callbacks.onReset();
      });
      footer.appendChild(hiddenCountEl);
      footer.appendChild(restoreBtn);
      footer.appendChild(resetBtn);
      body.appendChild(footer);

      details.appendChild(body);

      var makeItemRow = function (secKey, item, pos, total, allItemsInSec, onToggled) {
        var c = getCustom();
        var itemKey = item.key;
        var label = item.label;
        var indexNum = pos + 1;
        var origIdx = typeof item.origIndex === 'number' ? item.origIndex : pos;
        var isHidden = !!(c.hiddenItems && c.hiddenItems[itemKey]);
        var editFields = Array.isArray(item.editFields) ? item.editFields : [];

        var row = el('div', 'pc-cust-item-row' + (isHidden ? ' is-hidden' : ''));
        row.setAttribute('data-cust-row', itemKey);
        row.setAttribute('data-cust-orig-idx', String(origIdx));

        var main = el('div', 'pc-cust-item-main');
        var btn = el('button', 'pc-cust-chip' + (isHidden ? ' is-hidden' : ''));
        btn.type = 'button';
        btn.setAttribute('data-cust-item', itemKey);
        var syncChip = function () {
          var cur = getCustom();
          var hid = !!(cur.hiddenItems && cur.hiddenItems[itemKey]);
          row.classList.toggle('is-hidden', hid);
          btn.classList.toggle('is-hidden', hid);
          btn.setAttribute('aria-pressed', hid ? 'true' : 'false');
          btn.textContent = hid ? ('Restore: ' + label) : ('#' + indexNum + ' ' + label);
          btn.setAttribute('aria-label', hid ? ('Restore item ' + label) : ('Hide item ' + indexNum + ': ' + label));
        };
        syncChip();
        btn.addEventListener('click', function () {
          var cur = getCustom();
          if (!cur.hiddenItems) cur.hiddenItems = Object.create(null);
          if (cur.hiddenItems[itemKey]) delete cur.hiddenItems[itemKey];
          else cur.hiddenItems[itemKey] = true;
          syncChip();
          if (typeof onToggled === 'function') onToggled();
          callbacks.onUpdate({ keepStructure: true });
        });
        main.appendChild(btn);

        var btns = el('div', 'pc-cust-item-btns');
        var moveItem = function (delta) {
          var targetPos = pos + delta;
          if (targetPos < 0 || targetPos >= total) return;
          var cur = getCustom();
          if (!cur.itemOrder) cur.itemOrder = Object.create(null);
          var order = allItemsInSec.map(function (entry, idx) {
            return typeof entry.origIndex === 'number' ? entry.origIndex : idx;
          });
          var tmp = order[pos];
          order[pos] = order[targetPos];
          order[targetPos] = tmp;
          var natural = order.slice().sort(function (a, b) { return a - b; });
          var isNatural = order.every(function (v, idx) { return v === natural[idx]; });
          if (isNatural) delete cur.itemOrder[secKey];
          else cur.itemOrder[secKey] = order;
          var nextDir = (delta < 0 && targetPos === 0) ? 'down' : ((delta > 0 && targetPos === total - 1) ? 'up' : (delta < 0 ? 'up' : 'down'));
          pendingFocusAttr = { section: secKey, origIdx: String(origIdx), dir: nextDir };
          callbacks.onUpdate({ keepStructure: false });
        };

        var upBtn = el('button', 'btn btn-small pc-cust-move', '\u2191');
        upBtn.type = 'button';
        upBtn.setAttribute('data-cust-move', 'up');
        upBtn.setAttribute('data-cust-section', secKey);
        upBtn.setAttribute('data-cust-orig-idx', String(origIdx));
        upBtn.setAttribute('aria-label', 'Move item ' + indexNum + ' up');
        upBtn.disabled = pos === 0 || total < 2;
        upBtn.addEventListener('click', function () { moveItem(-1); });
        btns.appendChild(upBtn);

        var downBtn = el('button', 'btn btn-small pc-cust-move', '\u2193');
        downBtn.type = 'button';
        downBtn.setAttribute('data-cust-move', 'down');
        downBtn.setAttribute('data-cust-section', secKey);
        downBtn.setAttribute('data-cust-orig-idx', String(origIdx));
        downBtn.setAttribute('aria-label', 'Move item ' + indexNum + ' down');
        downBtn.disabled = pos >= total - 1 || total < 2;
        downBtn.addEventListener('click', function () { moveItem(1); });
        btns.appendChild(downBtn);

        var editorBox = null;
        if (editFields.length) {
          var hasFieldOverride = function () {
            var cur = getCustom();
            return editFields.some(function (f) {
              return !!(cur.itemTextOverrides && cur.itemTextOverrides[f.key]);
            });
          };
          var isOpen = !!expandedEditors[itemKey];
          var editBtn = el('button', 'btn btn-small pc-cust-edit-btn' + (hasFieldOverride() ? ' is-edited' : ''), 'Edit');
          editBtn.type = 'button';
          editBtn.setAttribute('data-cust-edit-toggle', itemKey);
          editBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          editBtn.setAttribute('aria-label', 'Edit item ' + indexNum + ' wording');

          editorBox = el('div', 'pc-cust-item-editor');
          editorBox.setAttribute('data-cust-editor', itemKey);
          editorBox.hidden = !isOpen;

          var firstInp = null;
          editFields.forEach(function (field, fIdx) {
            var fWrap = el('div', 'pc-cust-field');
            var inpId = 'pc-' + prefix + '-edit-' + secKey.replace(/[^a-z0-9_-]/gi, '') + '-' + origIdx + '-' + fIdx;
            var fLbl = el('label', '', field.label || 'Custom wording');
            fLbl.htmlFor = inpId;
            var inp = el('input', 'pc-cust-input');
            inp.type = 'text';
            inp.id = inpId;
            inp.maxLength = 240;
            inp.placeholder = field.placeholder || 'Type custom wording for this item';
            inp.setAttribute('data-cust-edit-input', field.key);
            var curOv = c.itemTextOverrides && c.itemTextOverrides[field.key];
            inp.value = curOv || (field.defaultValue || '');
            inp.addEventListener('input', function () {
              var cur = getCustom();
              if (!cur.itemTextOverrides) cur.itemTextOverrides = Object.create(null);
              var rawVal = inp.value;
              var trimVal = rawVal.trim();
              var defTrim = String(field.defaultValue || '').trim();
              if (!trimVal || trimVal === defTrim) delete cur.itemTextOverrides[field.key];
              else cur.itemTextOverrides[field.key] = rawVal;
              editBtn.classList.toggle('is-edited', hasFieldOverride());
              callbacks.onUpdate({ keepStructure: true });
            });
            fWrap.appendChild(fLbl);
            fWrap.appendChild(inp);
            editorBox.appendChild(fWrap);
            if (!firstInp) firstInp = inp;
          });

          editBtn.addEventListener('click', function () {
            var nextOpen = editorBox.hidden;
            editorBox.hidden = !nextOpen;
            if (nextOpen) expandedEditors[itemKey] = true;
            else delete expandedEditors[itemKey];
            editBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
            if (nextOpen && firstInp && typeof firstInp.focus === 'function') firstInp.focus();
          });
          btns.appendChild(editBtn);
        }

        main.appendChild(btns);
        row.appendChild(main);
        if (editorBox) row.appendChild(editorBox);
        return row;
      };

      var sync = function (desc, syncOpts) {
        var c = getCustom();
        var d = desc || { defaultTitle: '', sections: [], sharedItems: [], hasItemToggles: false };
        var keepStructure = !!(syncOpts && syncOpts.keepStructure);
        var curTitle = c.title != null ? String(c.title) : String(d.defaultTitle || '');
        if (doc.activeElement !== titleInput) titleInput.value = curTitle;
        if (doc.activeElement !== subInput) subInput.value = String(c.subtitle || '');
        densSelect.value = wsNormalizeDensity(c.density);
        fontSelect.value = wsNormalizeFontFamily(c.fontFamily);
        pageSelect.value = wsNormalizePageSize(c.pageSize);
        biSelect.value = wsNormalizeBilingualLang(c.bilingualLang);
        if (formSelect) formSelect.value = wsNormalizeForm(c.form);
        if (easierBox) {
          easierBox.checked = !!c.easier;
          if (easierBox.parentNode) easierBox.parentNode.classList.toggle('is-on', easierBox.checked);
        }
        reflectBox.checked = !!c.selfReflection;
        if (reflectBox.parentNode) reflectBox.parentNode.classList.toggle('is-on', reflectBox.checked);
        classBox.checked = !!(c.headerFields && c.headerFields.classPeriod);
        if (classBox.parentNode) classBox.parentNode.classList.toggle('is-on', classBox.checked);
        scoreBox.checked = !!(c.headerFields && c.headerFields.score);
        if (scoreBox.parentNode) scoreBox.parentNode.classList.toggle('is-on', scoreBox.checked);

        var hiddenItemCount = wsCountHidden(c.hiddenItems);
        var hiddenSecCount = wsCountHidden(c.hiddenSections);
        var editsCount = 0;
        if (curTitle.trim() && d.defaultTitle && curTitle.trim() !== String(d.defaultTitle).trim()) editsCount++;
        if (String(c.subtitle || '').trim()) editsCount++;
        if (classBox.checked) editsCount++;
        if (scoreBox.checked) editsCount++;
        if (wsNormalizeDensity(c.density) !== 'standard') editsCount++;
        if (wsNormalizeFontFamily(c.fontFamily) !== 'arial') editsCount++;
        if (wsNormalizePageSize(c.pageSize) !== 'letter') editsCount++;
        if (wsNormalizeBilingualLang(c.bilingualLang)) editsCount++;
        if (!!c.selfReflection) editsCount++;
        if (supportsForm && wsNormalizeForm(c.form) !== 'A') editsCount++;
        if (supportsForm && !!c.easier) editsCount++;
        editsCount += hiddenSecCount + hiddenItemCount;
        Object.keys(c.sectionOverrides || {}).forEach(function (k) {
          var ov = c.sectionOverrides[k];
          if (ov && ((typeof ov.heading === 'string' && ov.heading.trim()) || typeof ov.directions === 'string')) editsCount++;
        });
        Object.keys(c.itemOrder || {}).forEach(function (k) {
          if (Array.isArray(c.itemOrder[k]) && c.itemOrder[k].length) editsCount++;
        });
        Object.keys(c.itemTextOverrides || {}).forEach(function (k) {
          if (typeof c.itemTextOverrides[k] === 'string' && c.itemTextOverrides[k].trim()) editsCount++;
        });
        badge.textContent = editsCount > 0 ? (count(editsCount, 'edit')) : '';

        var hasToggles = !!d.hasItemToggles;
        hiddenCountEl.hidden = !hasToggles;
        restoreBtn.hidden = !hasToggles;
        if (hasToggles) {
          hiddenCountEl.textContent = hiddenItemCount > 0
            ? (count(hiddenItemCount, 'item') + ' hidden')
            : 'All items shown';
          restoreBtn.disabled = hiddenItemCount === 0;
        }

        if (keepStructure) return;

        while (sectionsHost.firstChild) sectionsHost.removeChild(sectionsHost.firstChild);
        var secs = Array.isArray(d.sections) ? d.sections : [];
        secGroup.hidden = secs.length === 0;
        secs.forEach(function (sec, secIdx) {
          var secHidden = !!(c.hiddenSections && c.hiddenSections[sec.key]);
          var ov = (c.sectionOverrides && c.sectionOverrides[sec.key]) || {};
          var card = el('div', 'pc-cust-sec-card' + (secHidden ? ' is-hidden' : ''));
          card.setAttribute('data-cust-section', sec.key);

          var topRow = el('div', 'pc-cust-sec-top');
          var toggleLbl = el('label', 'radio pc-radio pc-check pc-cust-sec-toggle');
          var toggleBox = el('input');
          toggleBox.type = 'checkbox';
          toggleBox.id = 'pc-' + prefix + '-sec-vis-' + secIdx;
          toggleBox.checked = !secHidden;
          toggleBox.setAttribute('data-cust-sec-vis', sec.key);
          toggleLbl.classList.toggle('is-on', toggleBox.checked);
          toggleLbl.appendChild(toggleBox);
          toggleLbl.appendChild(el('span', '', sec.defaultHeading));
          var countSpan = el('span', 'pc-cust-sec-count', '');
          var updateSecCount = function () {
            var cur = getCustom();
            var isHid = !!(cur.hiddenSections && cur.hiddenSections[sec.key]);
            if (isHid) { countSpan.textContent = 'Hidden'; return; }
            if (Array.isArray(sec.items) && sec.items.length) {
              var visN = sec.items.filter(function (it) { return !(cur.hiddenItems && cur.hiddenItems[it.key]); }).length;
              countSpan.textContent = visN + ' of ' + count(sec.items.length, 'item');
            } else {
              countSpan.textContent = 'Shown';
            }
          };
          updateSecCount();
          toggleBox.addEventListener('change', function () {
            var cur = getCustom();
            if (!cur.hiddenSections) cur.hiddenSections = Object.create(null);
            if (toggleBox.checked) delete cur.hiddenSections[sec.key];
            else cur.hiddenSections[sec.key] = true;
            toggleLbl.classList.toggle('is-on', toggleBox.checked);
            card.classList.toggle('is-hidden', !toggleBox.checked);
            updateSecCount();
            callbacks.onUpdate({ keepStructure: true });
          });
          topRow.appendChild(toggleLbl);
          topRow.appendChild(countSpan);
          card.appendChild(topRow);

          var fieldsRow = el('div', 'pc-cust-sec-fields');
          var hField = el('div', 'pc-cust-field');
          var hLbl = el('label', '', 'Section heading');
          hLbl.htmlFor = 'pc-' + prefix + '-sec-h-' + secIdx;
          var hInp = el('input', 'pc-cust-input');
          hInp.type = 'text';
          hInp.id = 'pc-' + prefix + '-sec-h-' + secIdx;
          hInp.maxLength = 120;
          hInp.value = (typeof ov.heading === 'string' && ov.heading.trim()) ? ov.heading : sec.defaultHeading;
          hInp.setAttribute('data-cust-sec-heading', sec.key);
          hInp.addEventListener('input', function () {
            var cur = getCustom();
            if (!cur.sectionOverrides) cur.sectionOverrides = Object.create(null);
            var existingOv = cur.sectionOverrides[sec.key] || {};
            if (hInp.value.trim() === sec.defaultHeading) delete existingOv.heading;
            else existingOv.heading = hInp.value;
            if (existingOv.heading === undefined && existingOv.directions === undefined) delete cur.sectionOverrides[sec.key];
            else cur.sectionOverrides[sec.key] = existingOv;
            callbacks.onUpdate({ keepStructure: true });
          });
          hField.appendChild(hLbl);
          hField.appendChild(hInp);
          fieldsRow.appendChild(hField);

          var dField = el('div', 'pc-cust-field');
          var dLbl = el('label', '', 'Directions');
          dLbl.htmlFor = 'pc-' + prefix + '-sec-d-' + secIdx;
          var dInp = el('input', 'pc-cust-input');
          dInp.type = 'text';
          dInp.id = 'pc-' + prefix + '-sec-d-' + secIdx;
          dInp.maxLength = 240;
          dInp.value = typeof ov.directions === 'string' ? ov.directions : (sec.defaultDirections || '');
          dInp.setAttribute('data-cust-sec-dir', sec.key);
          dInp.addEventListener('input', function () {
            var cur = getCustom();
            if (!cur.sectionOverrides) cur.sectionOverrides = Object.create(null);
            var existingOv = cur.sectionOverrides[sec.key] || {};
            if (dInp.value === (sec.defaultDirections || '')) delete existingOv.directions;
            else existingOv.directions = dInp.value;
            if (existingOv.heading === undefined && existingOv.directions === undefined) delete cur.sectionOverrides[sec.key];
            else cur.sectionOverrides[sec.key] = existingOv;
            callbacks.onUpdate({ keepStructure: true });
          });
          dField.appendChild(dLbl);
          dField.appendChild(dInp);
          fieldsRow.appendChild(dField);
          card.appendChild(fieldsRow);

          if (Array.isArray(sec.items) && sec.items.length) {
            var itemsBox = el('div', 'pc-cust-items');
            itemsBox.appendChild(el('span', 'pc-cust-items-label', 'Items in this section (hide, reorder, or edit):'));
            sec.items.forEach(function (it, iIdx) {
              itemsBox.appendChild(makeItemRow(sec.key, it, iIdx, sec.items.length, sec.items, updateSecCount));
            });
            card.appendChild(itemsBox);
          }

          sectionsHost.appendChild(card);
        });

        while (sharedHost.firstChild) sharedHost.removeChild(sharedHost.firstChild);
        var shared = Array.isArray(d.sharedItems) ? d.sharedItems : [];
        var sharedSecKey = d.sharedSectionKey || 'words';
        sharedGroup.hidden = shared.length === 0;
        shared.forEach(function (it, idx) {
          sharedHost.appendChild(makeItemRow(sharedSecKey, it, idx, shared.length, shared));
        });
        if (pendingFocusAttr) {
          var pf = pendingFocusAttr;
          pendingFocusAttr = null;
          var moveTarget = details.querySelector(
            'button.pc-cust-move[data-cust-section="' + pf.section + '"][data-cust-orig-idx="' + pf.origIdx + '"][data-cust-move="' + pf.dir + '"]'
          );
          if (moveTarget && !moveTarget.disabled && typeof moveTarget.focus === 'function') moveTarget.focus();
        }
        refreshPresets();
      };

      var apiObj = null;
      var refreshPresets = function (selectedId) {
        var keep = selectedId !== undefined ? String(selectedId || '') : String(presetSelect.value || '');
        var list = wsLoadPresets(win);
        while (presetSelect.firstChild) presetSelect.removeChild(presetSelect.firstChild);
        var ph = el('option', '', 'Saved presets...');
        ph.value = '';
        presetSelect.appendChild(ph);
        var matched = false;
        list.forEach(function (p) {
          var opt = el('option', '', p.name);
          opt.value = p.id;
          if (keep && p.id === keep) {
            opt.selected = true;
            matched = true;
          }
          presetSelect.appendChild(opt);
        });
        presetSelect.value = matched ? keep : '';
        deletePresetBtn.disabled = !matched;
      };
      var refreshAllCustomizers = function (selectedForSelf) {
        refreshPresets(selectedForSelf);
        customizerList.forEach(function (inst) {
          if (inst !== apiObj && typeof inst.refreshPresets === 'function') inst.refreshPresets();
        });
      };
      var resetTemplatesUi = function () {
        expandedEditors = Object.create(null);
        presetNameInput.value = '';
        tplStatus.textContent = '';
        refreshPresets('');
      };
      var applyPresetEntry = function (preset) {
        var c = getCustom();
        c.subtitle = String(preset.subtitle || '');
        c.headerFields = {
          classPeriod: !!(preset.headerFields && preset.headerFields.classPeriod),
          score: !!(preset.headerFields && preset.headerFields.score)
        };
        c.density = wsNormalizeDensity(preset.density);
        c.fontFamily = wsNormalizeFontFamily(preset.fontFamily !== undefined ? preset.fontFamily : (preset.options && preset.options.fontFamily));
        c.pageSize = wsNormalizePageSize(preset.pageSize !== undefined ? preset.pageSize : (preset.options && preset.options.pageSize));
        c.bilingualLang = wsNormalizeBilingualLang(preset.bilingualLang !== undefined ? preset.bilingualLang : (preset.options && preset.options.bilingualLang));
        c.selfReflection = preset.selfReflection !== undefined ? !!preset.selfReflection : !!(preset.options && preset.options.selfReflection);
        if (supportsForm) {
          c.form = wsNormalizeForm(preset.form !== undefined ? preset.form : (preset.options && preset.options.form));
          c.easier = preset.easier !== undefined ? !!preset.easier : !!(preset.options && preset.options.easier);
        }
        var sameKind = preset.kind === kind;
        if (sameKind) {
          c.sectionOverrides = wsNormalizeOverrides(preset.sectionOverrides);
          c.hiddenSections = wsToBoolMap(preset.hiddenSections);
          c.hiddenParts = c.hiddenSections;
        }
        var post = typeof callbacks.onApplyOptions === 'function' ? callbacks.onApplyOptions(preset.options || {}) : null;
        callbacks.onUpdate({ keepStructure: false });
        if (post && typeof post.afterDraw === 'function') post.afterDraw();
        tplStatus.textContent = sameKind
          ? ('Applied preset "' + preset.name + '".')
          : ('Applied layout and options from preset "' + preset.name + '".');
      };
      var applyLoadedTemplate = function (tpl) {
        var c = getCustom();
        var sameKind = tpl.kind === kind;
        if (sameKind && tpl.title) c.title = tpl.title;
        c.subtitle = String(tpl.subtitle || '');
        c.headerFields = {
          classPeriod: !!(tpl.headerFields && tpl.headerFields.classPeriod),
          score: !!(tpl.headerFields && tpl.headerFields.score)
        };
        c.density = wsNormalizeDensity(tpl.density);
        c.fontFamily = wsNormalizeFontFamily(tpl.fontFamily !== undefined ? tpl.fontFamily : (tpl.options && tpl.options.fontFamily));
        c.pageSize = wsNormalizePageSize(tpl.pageSize !== undefined ? tpl.pageSize : (tpl.options && tpl.options.pageSize));
        c.bilingualLang = wsNormalizeBilingualLang(tpl.bilingualLang !== undefined ? tpl.bilingualLang : (tpl.options && tpl.options.bilingualLang));
        c.selfReflection = tpl.selfReflection !== undefined ? !!tpl.selfReflection : !!(tpl.options && tpl.options.selfReflection);
        if (supportsForm) {
          c.form = wsNormalizeForm(tpl.form !== undefined ? tpl.form : (tpl.options && tpl.options.form));
          c.easier = tpl.easier !== undefined ? !!tpl.easier : !!(tpl.options && tpl.options.easier);
        }
        if (sameKind) {
          c.sectionOverrides = wsNormalizeOverrides(tpl.sectionOverrides);
          c.hiddenSections = wsToBoolMap(tpl.hiddenSections);
          c.hiddenParts = c.hiddenSections;
          var rawHiddenItems = wsToBoolMap(tpl.hiddenItems);
          c.hiddenItems = typeof callbacks.normalizeHiddenItems === 'function'
            ? callbacks.normalizeHiddenItems(rawHiddenItems)
            : rawHiddenItems;
          c.itemOrder = wsNormalizeItemOrder(tpl.itemOrder);
          c.itemTextOverrides = wsNormalizeItemTextOverrides(tpl.itemTextOverrides);
        }
        var post = typeof callbacks.onApplyOptions === 'function' ? callbacks.onApplyOptions(tpl.options || {}) : null;
        presetSelect.value = '';
        deletePresetBtn.disabled = true;
        callbacks.onUpdate({ keepStructure: false });
        if (post && typeof post.afterDraw === 'function') post.afterDraw();
        if (sameKind) {
          tplStatus.textContent = tpl.title
            ? ('Loaded worksheet template "' + tpl.title + '".')
            : 'Loaded worksheet template.';
        } else {
          tplStatus.textContent = 'Loaded layout settings from a ' + wsTemplateKindLabel(tpl.kind) + ' template (sections kept for this worksheet).';
        }
      };

      presetSelect.addEventListener('change', function () {
        var id = String(presetSelect.value || '');
        deletePresetBtn.disabled = !id;
        if (!id) return;
        var list = wsLoadPresets(win);
        var found = null;
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) { found = list[i]; break; }
        }
        if (!found) {
          refreshPresets('');
          tplStatus.textContent = 'That preset is no longer saved on this device.';
          return;
        }
        applyPresetEntry(found);
      });

      var handleSavePreset = function () {
        var name = wsTrimLimit(presetNameInput.value, 50);
        if (!name) {
          tplStatus.textContent = 'Enter a preset name first.';
          if (typeof presetNameInput.focus === 'function') presetNameInput.focus();
          return;
        }
        var c = wsCloneCustom(getCustom());
        var optsSnap = typeof callbacks.getOptions === 'function' ? callbacks.getOptions() : {};
        var existing = wsLoadPresets(win);
        var lowName = name.toLowerCase();
        var prev = null;
        var rest = [];
        for (var i = 0; i < existing.length; i++) {
          if (existing[i].name.toLowerCase() === lowName) prev = existing[i];
          else rest.push(existing[i]);
        }
        var id = (prev && prev.id) || ('p_' + wsHash(lowName + '|' + Date.now() + '|' + rest.length).toString(36));
        var entry = {
          id: id,
          name: name,
          kind: kind,
          savedAt: Date.now(),
          subtitle: c.subtitle,
          headerFields: c.headerFields,
          density: c.density,
          form: c.form,
          easier: c.easier,
          fontFamily: c.fontFamily,
          pageSize: c.pageSize,
          bilingualLang: c.bilingualLang,
          selfReflection: !!c.selfReflection,
          sectionOverrides: wsPlainOverrides(c.sectionOverrides),
          hiddenSections: wsPlainBoolMap(c.hiddenSections, 32, 64),
          options: wsNormalizeTemplateOptions(kind, optsSnap)
        };
        var saved = wsSavePresets(win, [entry].concat(rest).slice(0, WS_PRESETS_MAX));
        if (!saved.ok) {
          tplStatus.textContent = saved.why;
          return;
        }
        presetNameInput.value = '';
        refreshAllCustomizers(entry.id);
        tplStatus.textContent = 'Saved preset "' + entry.name + '" on this device.';
      };
      savePresetBtn.addEventListener('click', handleSavePreset);
      presetNameInput.addEventListener('keydown', function (ev) {
        if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
        if (ev.key === 'Enter') {
          ev.preventDefault();
          handleSavePreset();
        }
      });

      deletePresetBtn.addEventListener('click', function () {
        var id = String(presetSelect.value || '');
        if (!id) return;
        var existing = wsLoadPresets(win);
        var removed = null;
        var remaining = [];
        for (var i = 0; i < existing.length; i++) {
          if (existing[i].id === id) removed = existing[i];
          else remaining.push(existing[i]);
        }
        if (!removed) {
          refreshAllCustomizers('');
          return;
        }
        var saved = wsSavePresets(win, remaining);
        if (!saved.ok) {
          tplStatus.textContent = saved.why;
          return;
        }
        refreshAllCustomizers('');
        tplStatus.textContent = 'Deleted preset "' + removed.name + '".';
      });

      exportTplBtn.addEventListener('click', function () {
        var c = wsCloneCustom(getCustom());
        var defTitle = typeof callbacks.getDefaultTitle === 'function' ? callbacks.getDefaultTitle() : '';
        if (!c.title && defTitle) c.title = defTitle;
        var optsSnap = typeof callbacks.getOptions === 'function' ? callbacks.getOptions() : {};
        var jsonText = serializeWorksheetTemplate(kind, c, optsSnap, { pretty: true });
        if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') {
          tplStatus.textContent = 'File download is not available in this browser.';
          return;
        }
        var blob = new win.Blob([jsonText], { type: 'application/json;charset=utf-8' });
        var url = win.URL.createObjectURL(blob);
        var link = doc.createElement('a');
        link.href = url;
        link.download = wsSlug(c.title || kind) + '-worksheet-template.' + 'json';
        link.hidden = true;
        doc.body.appendChild(link);
        link.click();
        doc.body.removeChild(link);
        if (typeof win.setTimeout === 'function') {
          win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
        }
        tplStatus.textContent = 'Saved worksheet template (.json).';
      });

      importTplBtn.addEventListener('click', function () {
        tplFileInput.click();
      });
      tplFileInput.addEventListener('change', function () {
        var file = tplFileInput.files && tplFileInput.files[0];
        try { tplFileInput.value = ''; } catch (_) {}
        if (!file) return;
        if (typeof file.size === 'number' && file.size > WS_TEMPLATE_MAX_BYTES) {
          tplStatus.textContent = 'Could not load template: This file is larger than the 200 KB worksheet template limit.';
          return;
        }
        readTextFile(file).then(function (text) {
          var res = extractWorksheetTemplate(text);
          if (!res.ok) {
            tplStatus.textContent = 'Could not load template: ' + (res.why || 'Invalid template file.');
            return;
          }
          applyLoadedTemplate(res.template);
        }, function () {
          tplStatus.textContent = 'Could not read the selected file.';
        });
      });

      apiObj = {
        details: details,
        badge: badge,
        titleInput: titleInput,
        subtitleInput: subInput,
        densitySelect: densSelect,
        classBox: classBox,
        scoreBox: scoreBox,
        hiddenCount: hiddenCountEl,
        restoreBtn: restoreBtn,
        resetBtn: resetBtn,
        presetSelect: presetSelect,
        presetNameInput: presetNameInput,
        savePresetBtn: savePresetBtn,
        deletePresetBtn: deletePresetBtn,
        exportTplBtn: exportTplBtn,
        importTplBtn: importTplBtn,
        tplFileInput: tplFileInput,
        tplStatus: tplStatus,
        refreshPresets: refreshPresets,
        resetTemplatesUi: resetTemplatesUi,
        sync: sync
      };
      customizerList.push(apiObj);
      refreshPresets('');
      return apiObj;
    }

    // -------------------------------------------------------------------------
    // Activity Worksheet preview view (pure DOM, zero inline scripts/styles)
    // -------------------------------------------------------------------------
    var wsRenderSylOn = false;
    function wsWordNode(tag, className, text, allowSyl, sylSrc) {
      var str = String(text == null ? '' : text);
      if (!wsRenderSylOn || allowSyl === false) return el(tag, className, str);
      var node = el(tag, className);
      var re = /[A-Za-z]+/g, m, last = 0;
      while ((m = re.exec(str))) {
        if (m.index > last) node.appendChild(doc.createTextNode(str.slice(last, m.index)));
        var tok = m[0];
        var parts = tok.length >= 4 ? wsLookupSyllables(tok, sylSrc) : null;
        if (parts && parts.length > 1) {
          for (var i = 0; i < parts.length; i++) {
            if (i > 0) {
              var dot = el('span', 'pc-dot', '\u00b7');
              dot.setAttribute('aria-hidden', 'true');
              node.appendChild(dot);
            }
            node.appendChild(doc.createTextNode(parts[i]));
          }
        } else {
          node.appendChild(doc.createTextNode(tok));
        }
        last = m.index + tok.length;
      }
      if (last < str.length) node.appendChild(doc.createTextNode(str.slice(last)));
      return node;
    }
    function wsSyncOptionClasses() {
      if (!wsView) return;
      Array.prototype.forEach.call(wsView.querySelectorAll('.pc-radio input'), function (input) {
        if (input.parentNode) input.parentNode.classList.toggle('is-on', !!input.checked);
      });
    }
    function wsSyncPresetButtons() {
      if (!wsNodes.presetScaffolded || !wsNodes.presetIndependent) return;
      var isScaffolded = !!(wsOptions.pictures && wsOptions.hints && wsOptions.syllables);
      var isIndependent = !wsOptions.hints && !wsOptions.syllables;
      wsNodes.presetScaffolded.setAttribute('aria-pressed', isScaffolded ? 'true' : 'false');
      wsNodes.presetScaffolded.classList.toggle('is-on', isScaffolded);
      wsNodes.presetIndependent.setAttribute('aria-pressed', isIndependent ? 'true' : 'false');
      wsNodes.presetIndependent.classList.toggle('is-on', isIndependent);
    }
    function applyWsPreset(presetName) {
      if (presetName === 'scaffolded') {
        wsOptions.pictures = true;
        wsOptions.hints = true;
        wsOptions.syllables = true;
        if (wsNodes.picturesBox) wsNodes.picturesBox.checked = true;
        if (wsNodes.hintsBox) wsNodes.hintsBox.checked = true;
        if (wsNodes.syllablesBox) wsNodes.syllablesBox.checked = true;
        wsSyllableNote = '';
        ensureSyllablesLoaded();
        wsSyncOptionClasses();
        wsSyncPresetButtons();
        if (wsState && (wsState.symbols || wsState.own || wsState.matcher)) {
          var mine = ++wsRun;
          wsNote = '';
          drawWorksheet();
          gatherWorksheet(mine).then(function () { if (mine === wsRun) { wsBusy = false; drawWorksheet(); } });
          return;
        }
        drawWorksheet();
        return;
      }
      if (presetName === 'independent') {
        wsOptions.hints = false;
        wsOptions.syllables = false;
        if (wsNodes.hintsBox) wsNodes.hintsBox.checked = false;
        if (wsNodes.syllablesBox) wsNodes.syllablesBox.checked = false;
        wsSyllableNote = '';
        wsSyncOptionClasses();
        wsSyncPresetButtons();
        drawWorksheet();
      }
    }
    function wsSlug(text) {
      return String(text || 'word-sounds').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'word-sounds';
    }
    function wsCurrentInput() {
      if (!wsState) return {};
      var c = wsCloneCustom(wsCustom);
      return Object.assign({}, wsState, {
        title: c.title || wsState.title,
        subtitle: c.subtitle,
        headerFields: c.headerFields,
        density: c.density,
        form: c.form,
        formSeed: c.formSeed,
        easier: c.easier,
        fontFamily: c.fontFamily,
        pageSize: c.pageSize,
        bilingualLang: c.bilingualLang,
        selfReflection: !!c.selfReflection,
        hiddenSections: c.hiddenSections,
        hiddenParts: c.hiddenSections,
        hiddenItems: c.hiddenItems,
        sectionOverrides: c.sectionOverrides,
        itemOrder: c.itemOrder,
        itemTextOverrides: c.itemTextOverrides,
        custom: c,
        own: wsOwn || (typeof wsState.own === 'object' ? wsState.own : null),
        pictures: wsOptions.pictures,
        answerKey: wsOptions.answerKey,
        hints: wsOptions.hints,
        syllables: wsOptions.syllables,
        showListeningWords: wsOptions.showListeningWords
      });
    }
    function buildWsDocxModel(model) {
      var wsImagesMap = Object.create(null);
      var noteImg = function (word) {
        if (!model.picturesOn || !word) return '';
        var p = model.pictureFor(word);
        if (p && p.uri) {
          wsImagesMap[String(word)] = p.uri;
          wsImagesMap[String(word).toLowerCase()] = p.uri;
          return p.uri;
        }
        return '';
      };
      var docSections = (model.sections || []).map(function (sec) {
        var clonedItems = (sec.items || []).map(function (it) {
          var p = model.picturesOn && !WS_HIDE_PICTURE[sec.activity] && sec.activity !== 'decoding' && sec.activity !== 'sentence_match'
            ? model.pictureFor(it.origWord || it.word)
            : null;
          if (model.picturesOn) {
            if (sec.activity === 'rhyming') (it.choices || []).forEach(noteImg);
            if (sec.activity === 'sound_sort') (it.chips || []).forEach(function (c) { noteImg(c && c.text); });
          }
          var extra = {
            pictureUri: p && p.uri ? p.uri : '',
            customPromptNoBlank: !!it.customPromptNoBlank
          };
          if (sec.activity === 'decoding' && Array.isArray(it.choices)) {
            var decWithPic = model.picturesOn
              ? it.choices.filter(function (c) { return c && c.text && model.hasPicture(c.text); })
              : [];
            var decTargetIn = it.choices.some(function (c) { return c && String(c.text || '').toLowerCase() === String(it.word || '').toLowerCase(); });
            var decTargetOk = !decTargetIn || model.hasPicture(it.word);
            if (decWithPic.length >= 2 && decTargetOk) {
              extra.choices = decWithPic.map(function (c) {
                var cp = model.pictureFor(c.text);
                return Object.assign({}, c, { pictureUri: cp && cp.uri ? cp.uri : '' });
              });
            } else {
              extra.choices = [];
            }
          }
          if (sec.activity === 'sentence_match') {
            var smList = Array.isArray(it.choices) && it.choices.length ? it.choices : (Array.isArray(it.tiles) ? it.tiles : []);
            var smMapped = smList.map(function (c) {
              var cText = typeof c === 'string' ? c : String((c && c.text) || '');
              var cUri = noteImg(cText);
              return Object.assign({}, typeof c === 'object' && c ? c : { text: cText }, { text: cText, pictureUri: cUri });
            });
            extra.choices = smMapped;
            extra.tiles = smMapped;
          }
          if (sec.activity === 'letter_tracing' && Array.isArray(it.parts)) {
            extra.parts = it.parts.map(function (pt) {
              var ch = String((pt && pt.letter) || '');
              return Object.assign({}, pt, {
                traceStripUri: svgUri(buildLetterTracingStripSvg(ch, { scaffolded: model.hintsOn, standalone: true })),
                strokeCue: wsLetterStrokeCue(ch)
              });
            });
          }
          return Object.assign({}, it, extra);
        });
        return Object.assign({}, sec, { items: clonedItems });
      });
      return {
        title: model.title,
        subtitle: model.subtitle,
        mode: model.mode || 'practice',
        headerFields: model.headerFields,
        density: model.density,
        form: model.form || 'A',
        easier: !!model.easier,
        fontFamily: wsDocxFontName(model.fontFamily),
        pageSize: wsNormalizePageSize(model.pageSize),
        bilingualLang: model.bilingualLang || '',
        homeLanguages: Array.isArray(model.homeLanguages) ? model.homeLanguages.slice() : [],
        bilingual: model.bilingual || null,
        bilingualGlossary: model.bilingualGlossary || null,
        workedExamples: Array.isArray(model.workedExamples) && model.workedExamples.length ? model.workedExamples : undefined,
        selfReflection: !!model.selfReflection,
        sections: docSections,
        picturesOn: !!model.picturesOn,
        images: wsImagesMap,
        answerKeyOn: model.answerKeyOn,
        teacherReadAloud: model.teacherReadAloud !== false,
        hintsOn: model.hintsOn,
        syllablesOn: !!model.syllablesOn,
        syllablesSrc: model.syllablesSrc || null,
        showListeningWords: !!model.showListeningWords,
        credits: model.computeCredits()
      };
    }
    function downloadWorksheetHtml() {
      if (wsBusy || !wsState) return;
      var input = wsCurrentInput();
      var html = buildWordSoundsWorksheetHtml(input, {
        pictures: wsOptions.pictures,
        answerKey: wsOptions.answerKey,
        hints: wsOptions.hints,
        syllables: wsOptions.syllables,
        showListeningWords: wsOptions.showListeningWords
      });
      if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') return;
      var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
      var url = win.URL.createObjectURL(blob);
      var link = doc.createElement('a');
      link.href = url;
      link.download = wsSlug(input.title || wsState.title) + '-activity-worksheet.' + 'html';
      link.hidden = true;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      if (wsNodes.said) wsNodes.said.textContent = 'Downloaded standalone HTML worksheet.';
    }
    function downloadWorksheetDocx() {
      if (wsBusy || !wsState) return Promise.resolve(false);
      var input = wsCurrentInput();
      var model = normalizeWorksheetModel(input, {
        pictures: wsOptions.pictures,
        answerKey: wsOptions.answerKey,
        hints: wsOptions.hints,
        syllables: wsOptions.syllables,
        showListeningWords: wsOptions.showListeningWords
      });
      if (!model.sections.length) return Promise.resolve(false);
      var docModel = buildWsDocxModel(model);
      if (wsNodes.said) wsNodes.said.textContent = 'Preparing Word document (.docx)...';
      return ensureDocx().then(function (docx) {
        if (!docx || typeof docx.buildWordSoundsDocx !== 'function' || typeof docx.downloadDocx !== 'function') {
          if (wsNodes.said) wsNodes.said.textContent = 'Word export could not load right now. Try Download HTML worksheet instead.';
          return false;
        }
        return prepareDocxModelAsync(docx, docModel).then(function (prepared) {
          try {
            var res = docx.buildWordSoundsDocx(prepared, {
              filename: wsSlug(model.title) + '-activity-worksheet' + DOCX_EXT
            });
            docx.downloadDocx(res, win, doc);
            if (wsNodes.said) wsNodes.said.textContent = 'Downloaded Word document (.docx).';
            return true;
          } catch (_) {
            if (wsNodes.said) wsNodes.said.textContent = 'Could not build the Word document right now.';
            return false;
          }
        });
      });
    }
    function downloadWorksheetDocxPack() {
      if (wsBusy || !wsState) return Promise.resolve(false);
      var input = wsCurrentInput();
      var scaffModel = normalizeWorksheetModel(input, {
        pictures: true,
        answerKey: false,
        hints: true,
        syllables: true,
        showListeningWords: wsOptions.showListeningWords
      });
      if (!scaffModel.sections.length) return Promise.resolve(false);
      var indepModel = normalizeWorksheetModel(input, {
        pictures: wsOptions.pictures,
        answerKey: false,
        hints: false,
        syllables: false,
        workedExamples: false,
        showListeningWords: wsOptions.showListeningWords
      });
      var keyModel = normalizeWorksheetModel(input, {
        pictures: wsOptions.pictures,
        answerKey: true,
        hints: wsOptions.hints,
        syllables: wsOptions.syllables,
        showListeningWords: wsOptions.showListeningWords
      });
      var scaffDoc = buildWsDocxModel(scaffModel);
      var indepDoc = buildWsDocxModel(indepModel);
      var keyDoc = buildWsDocxModel(keyModel);
      keyDoc.title = (keyModel.title || 'Word Sounds Worksheet') + ' \u2014 Teacher Answer Key';
      var scorePlan = buildWordSoundsAudioPlan(input, {
        pictures: wsOptions.pictures,
        answerKey: true,
        hints: wsOptions.hints,
        syllables: wsOptions.syllables
      });
      if (wsNodes.said) wsNodes.said.textContent = 'Preparing editable print pack (4 Word files)...';
      return Promise.all([ensureZip(), ensureDocx()]).then(function (loaded) {
        var zipLib = loaded[0];
        var docx = loaded[1];
        if (!zipLib || typeof zipLib.create !== 'function' || !docx || typeof docx.buildWordSoundsDocx !== 'function' || typeof docx.buildScoringSheetDocx !== 'function') {
          if (wsNodes.said) wsNodes.said.textContent = 'Editable print pack could not load right now. Try Download Word (.docx) instead.';
          return false;
        }
        return Promise.all([
          prepareDocxModelAsync(docx, scaffDoc),
          prepareDocxModelAsync(docx, indepDoc)
        ]).then(function (preps) {
          var preparedScaff = preps[0];
          var preparedIndep = preps[1];
          try {
            var uriMap = Object.assign(
              collectImageUriMap(scaffDoc, preparedScaff),
              collectImageUriMap(indepDoc, preparedIndep)
            );
            applyImageUriMap(keyDoc, uriMap);
            var f1 = '01-Worksheet-Scaffolded' + DOCX_EXT;
            var f2 = '02-Worksheet-Independent' + DOCX_EXT;
            var f3 = '03-Teacher-Answer-Key' + DOCX_EXT;
            var f4 = '04-Teacher-Scoring-Sheet' + DOCX_EXT;
            var d1 = docx.buildWordSoundsDocx(preparedScaff, { zip: zipLib, filename: f1 });
            var d2 = docx.buildWordSoundsDocx(preparedIndep, { zip: zipLib, filename: f2 });
            var d3 = docx.buildWordSoundsDocx(keyDoc, { zip: zipLib, filename: f3 });
            var d4 = docx.buildScoringSheetDocx(scorePlan, {
              zip: zipLib,
              filename: f4,
              fontFamily: scaffDoc && scaffDoc.fontFamily ? scaffDoc.fontFamily : undefined,
              pageSize: scaffDoc && scaffDoc.pageSize ? scaffDoc.pageSize : undefined,
              slow: audioOpts.slow,
              autoSec: audioOpts.autoSec,
              gapMs: audioOpts.gapMs,
              dirMode: audioOpts.dirMode
            });
            var packZip = zipLib.create();
            packZip.add(f1, d1.bytes);
            packZip.add(f2, d2.bytes);
            packZip.add(f3, d3.bytes);
            packZip.add(f4, d4.bytes);
            var ok = downloadZipBlob(packZip.finish(), wsSlug(scaffModel.title) + '-editable-print-pack' + ZIP_EXT);
            if (wsNodes.said) wsNodes.said.textContent = ok ? 'Downloaded editable print pack (4 Word files in .zip).' : 'File download is not available in this browser.';
            return ok;
          } catch (_) {
            if (wsNodes.said) wsNodes.said.textContent = 'Could not build the editable print pack right now.';
            return false;
          }
        });
      });
    }
    function buildWorksheetView() {
      wsView = el('div', 'pc pc-ws-view');
      wsView.id = 'print-worksheet-view';
      wsView.hidden = true;
      var bar = el('div', 'pc-bar');
      wsNodes.heading = el('h1', '', 'Activity worksheet');
      wsNodes.heading.id = 'pc-ws-heading';
      wsNodes.heading.tabIndex = -1;
      wsView.setAttribute('role', 'region');
      wsView.setAttribute('aria-labelledby', 'pc-ws-heading');
      bar.appendChild(wsNodes.heading);
      wsNodes.said = el('p', 'pc-said');
      wsNodes.said.setAttribute('role', 'status');
      bar.appendChild(wsNodes.said);
      var actions = el('p', 'pc-actions');
      wsNodes.print = el('button', 'btn btn-primary', TEXT.print);
      wsNodes.print.type = 'button';
      wsNodes.print.addEventListener('click', function () { if (!wsBusy && wsState) win.print(); });
      wsNodes.printKey = el('button', 'btn', 'Print Teacher Key / Read-Aloud Script');
      wsNodes.printKey.type = 'button';
      wsNodes.printKey.id = 'pc-ws-print-key';
      wsNodes.printKey.setAttribute('data-ws-print-key', 'true');
      wsNodes.printKey.addEventListener('click', function () {
        if (wsBusy || !wsState) return;
        var keyHtml = buildWordSoundsTeacherKeyHtml(wsCurrentInput(), {
          pictures: wsOptions.pictures,
          hints: wsOptions.hints,
          syllables: wsOptions.syllables,
          showListeningWords: wsOptions.showListeningWords
        });
        openTeacherKeyPrintWindow(keyHtml, wsNodes.said);
      });
      wsNodes.download = el('button', 'btn', 'Download HTML worksheet');
      wsNodes.download.type = 'button';
      wsNodes.download.id = 'pc-ws-download';
      wsNodes.download.addEventListener('click', downloadWorksheetHtml);
      wsNodes.docx = el('button', 'btn', 'Download Word (.docx)');
      wsNodes.docx.type = 'button';
      wsNodes.docx.id = 'pc-ws-docx';
      wsNodes.docx.addEventListener('click', downloadWorksheetDocx);
      wsNodes.docxPack = el('button', 'btn', 'Editable print pack (.zip)');
      wsNodes.docxPack.type = 'button';
      wsNodes.docxPack.id = 'pc-ws-docx-pack';
      wsNodes.docxPack.addEventListener('click', downloadWorksheetDocxPack);
      wsNodes.audioBtn = el('button', 'btn', 'Worksheet audio player');
      wsNodes.audioBtn.type = 'button';
      wsNodes.audioBtn.hidden = true;
      wsNodes.audioBtn.addEventListener('click', function () {
        if (!wsState) return;
        var stCopy = wsCurrentInput();
        audioOpener = wsOpener || wsNodes.audioBtn;
        openWorksheetAudio(stCopy);
      });
      wsNodes.findMissingPics = el('a', 'btn btn-small pc-find-missing-pics', '');
      wsNodes.findMissingPics.setAttribute('data-find-missing-pics', '');
      wsNodes.findMissingPics.href = 'packets-pictures.html';
      wsNodes.findMissingPics.target = '_blank';
      wsNodes.findMissingPics.rel = 'noopener';
      wsNodes.findMissingPics.hidden = true;
      wsNodes.back = el('button', 'btn', TEXT.back);
      wsNodes.back.type = 'button';
      wsNodes.back.addEventListener('click', closeWorksheet);
      actions.appendChild(wsNodes.print);
      actions.appendChild(wsNodes.printKey);
      actions.appendChild(wsNodes.download);
      actions.appendChild(wsNodes.docx);
      actions.appendChild(wsNodes.docxPack);
      actions.appendChild(wsNodes.audioBtn);
      actions.appendChild(wsNodes.findMissingPics);
      actions.appendChild(wsNodes.back);
      bar.appendChild(actions);
      wsNodes.presets = el('div', 'pc-presets');
      wsNodes.presets.setAttribute('role', 'group');
      wsNodes.presets.setAttribute('aria-label', 'Differentiation presets');
      wsNodes.presets.appendChild(el('span', 'pc-presets-label', 'Preset:'));
      wsNodes.presetScaffolded = el('button', 'btn btn-small pc-preset-btn', 'Scaffolded');
      wsNodes.presetScaffolded.type = 'button';
      wsNodes.presetScaffolded.setAttribute('data-ws-preset', 'scaffolded');
      wsNodes.presetScaffolded.setAttribute('aria-pressed', 'false');
      wsNodes.presetScaffolded.addEventListener('click', function () { applyWsPreset('scaffolded'); });
      wsNodes.presetIndependent = el('button', 'btn btn-small pc-preset-btn', 'Independent');
      wsNodes.presetIndependent.type = 'button';
      wsNodes.presetIndependent.setAttribute('data-ws-preset', 'independent');
      wsNodes.presetIndependent.setAttribute('aria-pressed', 'false');
      wsNodes.presetIndependent.addEventListener('click', function () { applyWsPreset('independent'); });
      wsNodes.presets.appendChild(wsNodes.presetScaffolded);
      wsNodes.presets.appendChild(wsNodes.presetIndependent);
      bar.appendChild(wsNodes.presets);
      wsNodes.tip = el('p', 'pc-hint', TEXT.tip);
      bar.appendChild(wsNodes.tip);
      wsNodes.options = el('details', 'pc-options');
      wsNodes.options.appendChild(el('summary', '', 'Worksheet options'));
      var body = el('div', 'pc-options-body');
      var makeToggle = function (id, labelText, key, onToggle) {
        var wrap = el('label', 'radio pc-radio pc-check'), box = el('input');
        box.type = 'checkbox'; box.id = id; box.checked = !!wsOptions[key];
        wrap.classList.toggle('is-on', box.checked);
        box.addEventListener('change', function () {
          wsOptions[key] = !!box.checked;
          wsSyncOptionClasses();
          wsSyncPresetButtons();
          if (typeof onToggle === 'function') onToggle(box.checked);
          else drawWorksheet({ keepStructure: true });
        });
        wrap.appendChild(box);
        wrap.appendChild(el('span', '', labelText));
        wsNodes[key + 'Box'] = box;
        body.appendChild(wrap);
      };
      makeToggle('pc-ws-pictures', 'Include pictures', 'pictures', function (checked) {
        if (checked && wsState && (wsState.symbols || wsState.own || wsState.matcher)) {
          var mine = ++wsRun;
          wsNote = '';
          drawWorksheet({ keepStructure: true });
          gatherWorksheet(mine).then(function () { if (mine === wsRun) { wsBusy = false; drawWorksheet({ keepStructure: true }); } });
          return;
        }
        drawWorksheet({ keepStructure: true });
      });
      makeToggle('pc-ws-answer-key', 'Include teacher answer key', 'answerKey');
      makeToggle('pc-ws-hints', 'Include hints (letter banks and sound boxes)', 'hints');
      makeToggle('pc-ws-syllables', TEXT.syllables, 'syllables', function (checked) {
        wsSyllableNote = '';
        if (checked) ensureSyllablesLoaded();
        drawWorksheet({ keepStructure: true });
      });
      makeToggle('pc-ws-listening-words', 'Show printed words on listening tasks', 'showListeningWords');
      wsNodes.options.appendChild(body);
      bar.appendChild(wsNodes.options);
      wsCustomizer = createCustomizerUi('ws', 'word-sounds', function () { return wsCustom; }, {
        onUpdate: function (opts) { drawWorksheet(opts); },
        onReset: function () {
          wsCustom = wsCreateDefaultCustom(wsState ? wsState.title : 'Word Sounds Activity Worksheet');
          drawWorksheet();
        },
        getDefaultTitle: function () { return wsState ? wsState.title : 'Word Sounds Activity Worksheet'; },
        getOptions: function () {
          return { pictures: !!wsOptions.pictures, answerKey: !!wsOptions.answerKey, hints: !!wsOptions.hints, syllables: !!wsOptions.syllables, showListeningWords: !!wsOptions.showListeningWords };
        },
        onApplyOptions: function (o) {
          var opts = o && typeof o === 'object' ? o : {};
          var picTurnedOn = false;
          if (typeof opts.pictures === 'boolean') {
            if (opts.pictures && !wsOptions.pictures) picTurnedOn = true;
            wsOptions.pictures = opts.pictures;
            if (wsNodes.picturesBox) wsNodes.picturesBox.checked = wsOptions.pictures;
          }
          if (typeof opts.answerKey === 'boolean') {
            wsOptions.answerKey = opts.answerKey;
            if (wsNodes.answerKeyBox) wsNodes.answerKeyBox.checked = wsOptions.answerKey;
          }
          if (typeof opts.hints === 'boolean') {
            wsOptions.hints = opts.hints;
            if (wsNodes.hintsBox) wsNodes.hintsBox.checked = wsOptions.hints;
          }
          if (typeof opts.syllables === 'boolean') {
            wsOptions.syllables = opts.syllables;
            if (wsNodes.syllablesBox) wsNodes.syllablesBox.checked = wsOptions.syllables;
            wsSyllableNote = '';
            if (wsOptions.syllables) ensureSyllablesLoaded();
          }
          if (typeof opts.showListeningWords === 'boolean') {
            wsOptions.showListeningWords = opts.showListeningWords;
            if (wsNodes.showListeningWordsBox) wsNodes.showListeningWordsBox.checked = wsOptions.showListeningWords;
          }
          wsSyncOptionClasses();
          wsSyncPresetButtons();
          return {
            afterDraw: function () {
              if (picTurnedOn && wsState && (wsState.symbols || wsState.own || wsState.matcher)) {
                var mine = ++wsRun;
                wsNote = '';
                gatherWorksheet(mine).then(function () { if (mine === wsRun) { wsBusy = false; drawWorksheet({ keepStructure: true }); } });
              }
            }
          };
        }
      });
      wsNodes.customizer = wsCustomizer.details;
      bar.appendChild(wsCustomizer.details);
      wsView.appendChild(bar);
      wsNodes.sheets = el('div', 'pc-sheets');
      wsView.appendChild(wsNodes.sheets);
      doc.body.appendChild(wsView);
    }
    function appendPicNode(parent, model, word, neutralAlt, small) {
      var p = model.pictureFor(word);
      if (!p) return false;
      var img = el('img', small ? 'pc-ws-pic-sm' : 'pc-ws-pic');
      img.src = p.uri;
      img.alt = neutralAlt ? neutralAlt : word;
      img.decoding = 'sync';
      parent.appendChild(img);
      return true;
    }
    function renderWorksheetSheet(model) {
      wsRenderSylOn = !!model.syllablesOn;
      var fontId = wsNormalizeFontFamily(model.fontFamily);
      var pageSz = wsNormalizePageSize(model.pageSize);
      var sheet = el('section', 'pc-sheet pc-ws-sheet pc-density-' + (model.density || 'standard') + ' pc-font-' + fontId);
      sheet.setAttribute('data-density', model.density || 'standard');
      sheet.setAttribute('data-font-family', fontId);
      sheet.setAttribute('data-page-size', pageSz);
      sheet.setAttribute('data-form', model.form || 'A');
      if (model.easier) sheet.setAttribute('data-easier', 'true');
      sheet.setAttribute('aria-label', model.title);
      var header = el('header', 'pc-ws-header');
      appendWorksheetHeaderDom(header, model);
      sheet.appendChild(header);
      appendBilingualHeaderDom(sheet, model);
      appendBilingualGlossaryDom(sheet, model);
      appendWorkedExamplesDom(sheet, model);

      var keyBlocks = [];
      var readAloudBlocks = [];
      model.sections.forEach(function (sec) {
        var act = sec.activity;
        var allowSyl = !WS_NO_SYLLABLES[act];
        var secEl = el('section', 'pc-ws-section');
        secEl.setAttribute('data-activity', act);
        var head = el('div', 'pc-ws-section-head');
        head.appendChild(el('h3', 'pc-ws-section-title', sec.label));
        head.appendChild(el('p', 'pc-ws-directions', sec.directions));
        secEl.appendChild(head);

        if (act === 'sound_sort') {
          var boards = buildSoundSortBoards(sec.items);
          var sortKeyLines = [];
          boards.forEach(function (b) {
            var bankEl = el('div', 'pc-ws-sort-bank');
            bankEl.appendChild(el('span', 'pc-ws-bank-label', 'Word bank:'));
            b.bank.forEach(function (w) {
              var chip = el('span', 'pc-ws-chip');
              appendPicNode(chip, model, w, '', true);
              chip.appendChild(wsWordNode('span', '', w, true, model.syllablesSrc));
              bankEl.appendChild(chip);
            });
            secEl.appendChild(bankEl);
            var colsEl = el('div', b.columns.length >= 3 ? 'pc-ws-sort-cols pc-ws-sort-cols-3' : 'pc-ws-sort-cols pc-ws-sort-cols-2');
            b.columns.forEach(function (col) {
              var colEl = el('div', 'pc-ws-sort-col');
              colEl.appendChild(el('h4', 'pc-ws-sort-col-head', col.heading));
              var lineN = Math.max(4, col.words.length + 1);
              for (var li = 0; li < lineN; li++) colEl.appendChild(el('div', 'pc-ws-sort-line'));
              colsEl.appendChild(colEl);
              sortKeyLines.push(col.heading + ': ' + (col.words.length ? col.words.join(', ') : '(none)'));
            });
            secEl.appendChild(colsEl);
          });
          keyBlocks.push({ heading: sec.label, lines: sortKeyLines });
          sheet.appendChild(secEl);
          return;
        }

        var list = el('ol', 'pc-ws-list');
        var secKeyLines = [];
        var secReadAloudLines = [];
        var isReadAloudSec = !!WS_READ_ALOUD_ACTIVITIES[act];
        sec.items.forEach(function (it, idx) {
          var n = idx + 1;
          var neutralAlt = 'Picture clue ' + n;
          var li = el('li', 'pc-ws-item');
          li.appendChild(el('span', 'pc-ws-num', n + '.'));
          var body = el('div', 'pc-ws-body');

          if (act === 'mapping') {
            var row = el('div', 'pc-ws-row');
            var hasMapPic = appendPicNode(row, model, it.word, model.showListeningWords ? '' : neutralAlt, false);
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            else if (!hasMapPic && !model.showListeningWords) body.appendChild(el('p', 'pc-ws-prompt pc-ws-listen', 'Listen to your teacher:'));
            var boxes = el('div', 'pc-ws-boxes');
            boxes.setAttribute('data-sound-boxes', String(it.soundCount));
            var mapCells = wsMappingCells(it);
            mapCells.forEach(function (cell) {
              var bx = el('span', 'pc-ws-box' + (cell.span > 1 ? (' pc-ws-box-span-' + Math.min(4, cell.span)) : ''));
              if (cell.span > 1) bx.setAttribute('data-span', String(cell.span));
              if (model.showListeningWords && cell.sounds && cell.sounds.length) {
                var cellWrap = el('span', 'pc-ws-map-cell');
                cellWrap.appendChild(el('span', 'pc-ws-map-cue', cell.sounds.map(wsSoundLabel).join(' ')));
                cellWrap.appendChild(bx);
                boxes.appendChild(cellWrap);
              } else {
                boxes.appendChild(bx);
              }
            });
            row.appendChild(boxes);
            body.appendChild(row);
            if (model.hintsOn && it.bank && it.bank.length) {
              var bank = el('div', 'pc-ws-bank');
              bank.appendChild(el('span', 'pc-ws-bank-label', 'Letter bank:'));
              it.bank.forEach(function (g) { bank.appendChild(el('span', 'pc-ws-chip', g)); });
              body.appendChild(bank);
            }
          } else if (act === 'missing_letter') {
            var mlRow = el('div', 'pc-ws-row');
            var hasMlPic = appendPicNode(mlRow, model, it.word, neutralAlt, false);
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            else if (!hasMlPic) body.appendChild(el('p', 'pc-ws-prompt pc-ws-listen', 'Listen to your teacher:'));
            var mlWord = el('div', 'pc-ws-missing');
            it.letters.forEach(function (ch, ci) {
              if (ci === it.hiddenIndex) {
                var blank = el('span', 'pc-ws-blank');
                blank.setAttribute('aria-label', 'missing letter');
                mlWord.appendChild(blank);
              } else {
                mlWord.appendChild(el('span', '', ch));
              }
            });
            mlRow.appendChild(mlWord);
            body.appendChild(mlRow);
            var mlUl = el('ul', 'pc-ws-choices');
            (it.choices || []).forEach(function (c) { mlUl.appendChild(el('li', 'pc-ws-choice', c)); });
            body.appendChild(mlUl);
          } else if (act === 'word_scramble') {
            var wsRow = el('div', 'pc-ws-row');
            var hasScrPic = appendPicNode(wsRow, model, it.word, neutralAlt, false);
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            else if (!hasScrPic) body.appendChild(el('p', 'pc-ws-prompt pc-ws-listen', 'Listen to your teacher:'));
            var tiles = el('div', 'pc-ws-tiles');
            (it.tiles || []).forEach(function (t) { tiles.appendChild(el('span', 'pc-ws-tile', t)); });
            wsRow.appendChild(tiles);
            body.appendChild(wsRow);
            body.appendChild(el('div', 'pc-ws-line'));
          } else if (act === 'counting') {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            var ctRow = el('div', 'pc-ws-row');
            appendPicNode(ctRow, model, it.word, model.showListeningWords ? '' : neutralAlt, false);
            if (model.showListeningWords) ctRow.appendChild(wsWordNode('span', 'pc-ws-word', it.word, allowSyl, model.syllablesSrc));
            else ctRow.appendChild(el('span', 'pc-ws-listen', 'Listen to your teacher:'));
            body.appendChild(ctRow);
            var ctUl = el('ul', 'pc-ws-bubbles');
            (it.values || ['1', '2', '3', '4', '5', '6']).forEach(function (v) { ctUl.appendChild(el('li', 'pc-ws-bubble', v)); });
            body.appendChild(ctUl);
          } else if (act === 'isolation') {
            body.appendChild(it.customPrompt
              ? el('p', 'pc-ws-prompt', it.customPrompt)
              : (model.showListeningWords
                ? wsWordNode('p', 'pc-ws-prompt', 'What is the ' + it.positionName + ' sound in ' + it.word + '?', allowSyl, model.syllablesSrc)
                : el('p', 'pc-ws-prompt', 'Listen to your teacher: What is the ' + it.positionName + ' sound?')));
            var isoRow = el('div', 'pc-ws-row');
            var hasIsoPic = appendPicNode(isoRow, model, it.word, model.showListeningWords ? '' : neutralAlt, false);
            if (model.showListeningWords) {
              isoRow.appendChild(wsWordNode('span', 'pc-ws-word', it.word, allowSyl, model.syllablesSrc));
              body.appendChild(isoRow);
            } else if (hasIsoPic) {
              body.appendChild(isoRow);
            }
            var isoUl = el('ul', 'pc-ws-choices');
            (it.choices || []).forEach(function (c) { isoUl.appendChild(el('li', 'pc-ws-choice', wsSoundLabel(c))); });
            body.appendChild(isoUl);
          } else if (act === 'segmentation') {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            var segRow = el('div', 'pc-ws-row');
            appendPicNode(segRow, model, it.word, model.showListeningWords ? '' : neutralAlt, false);
            if (model.showListeningWords) segRow.appendChild(wsWordNode('span', 'pc-ws-word', it.word, allowSyl, model.syllablesSrc));
            else segRow.appendChild(el('span', 'pc-ws-listen', 'Listen to your teacher:'));
            var dots = el('div', 'pc-ws-tap-dots');
            dots.setAttribute('data-tap-dots', String(it.slotCount));
            for (var di = 0; di < it.slotCount; di++) dots.appendChild(el('span', 'pc-ws-tap-dot'));
            segRow.appendChild(dots);
            body.appendChild(segRow);
            body.appendChild(el('div', 'pc-ws-line'));
            if (model.hintsOn && it.chips && it.chips.length) {
              var sBank = el('div', 'pc-ws-bank');
              sBank.appendChild(el('span', 'pc-ws-bank-label', 'Sound bank:'));
              it.chips.forEach(function (s) { sBank.appendChild(el('span', 'pc-ws-chip', wsSoundLabel(s))); });
              body.appendChild(sBank);
            }
          } else if (act === 'blending') {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            if (model.showListeningWords) {
              body.appendChild(el('div', 'pc-ws-sounds-seq', (it.sounds || []).map(wsSoundLabel).join(' \u00b7 ')));
            } else {
              var bListenRow = el('div', 'pc-ws-row');
              bListenRow.appendChild(el('span', 'pc-ws-listen', 'Listen to your teacher:'));
              body.appendChild(bListenRow);
            }
            body.appendChild(el('div', 'pc-ws-line'));
            if (it.choices && it.choices.length) {
              var bUl = el('ul', 'pc-ws-choices');
              it.choices.forEach(function (c) { bUl.appendChild(wsWordNode('li', 'pc-ws-choice', c, allowSyl, model.syllablesSrc)); });
              body.appendChild(bUl);
            }
          } else if (act === 'rhyming') {
            body.appendChild(it.customPrompt
              ? el('p', 'pc-ws-prompt', it.customPrompt)
              : wsWordNode('p', 'pc-ws-prompt', 'Circle the word that rhymes with ' + it.word + ':', allowSyl, model.syllablesSrc));
            var rhRow = el('div', 'pc-ws-row');
            appendPicNode(rhRow, model, it.word, '', false);
            rhRow.appendChild(wsWordNode('span', 'pc-ws-word', it.word, allowSyl, model.syllablesSrc));
            body.appendChild(rhRow);
            var rhUl = el('ul', 'pc-ws-choices');
            (it.choices || []).forEach(function (c) {
              var cLi = el('li', 'pc-ws-choice');
              appendPicNode(cLi, model, c, '', true);
              cLi.appendChild(wsWordNode('span', '', c, allowSyl, model.syllablesSrc));
              rhUl.appendChild(cLi);
            });
            body.appendChild(rhUl);
          } else if (act === 'word_families') {
            body.appendChild(it.customPrompt
              ? el('p', 'pc-ws-prompt', it.customPrompt)
              : wsWordNode('p', 'pc-ws-prompt', 'Word family: -' + it.rime + ' (like ' + it.word + ')', allowSyl, model.syllablesSrc));
            var wfRow = el('div', 'pc-ws-row');
            appendPicNode(wfRow, model, it.word, '', false);
            wfRow.appendChild(el('span', 'pc-ws-word', '-' + it.rime));
            body.appendChild(wfRow);
            if (it.chips && it.chips.length) {
              var wfUl = el('ul', 'pc-ws-choices');
              it.chips.forEach(function (c) { wfUl.appendChild(wsWordNode('li', 'pc-ws-choice', c.text, allowSyl, model.syllablesSrc)); });
              body.appendChild(wfUl);
            }
            var builds = el('div', 'pc-ws-build-lines');
            for (var bsi = 0; bsi < 3; bsi++) {
              var slot = el('span', 'pc-ws-build-slot');
              slot.appendChild(el('span', 'pc-ws-build-blank'));
              slot.appendChild(el('span', '', it.rime));
              builds.appendChild(slot);
            }
            body.appendChild(builds);
          } else if (act === 'letter_tracing') {
            var ltRow = el('div', 'pc-ws-row');
            appendPicNode(ltRow, model, it.word, '', false);
            ltRow.appendChild(el('p', 'pc-ws-prompt', it.customPrompt || ('Trace ' + it.parts.map(function (p) { return p.letter; }).join(' and ') + ' (for ' + it.word + ')')));
            body.appendChild(ltRow);
            var tWrap = el('div', 'pc-ws-trace-wrap');
            (it.parts || []).forEach(function (part) {
              var tRow = el('div', 'pc-ws-trace-row');
              tRow.setAttribute('data-trace-case', part.kind || 'letter');
              var stripImg = el('img', 'pc-ws-trace-strip');
              stripImg.src = svgUri(buildLetterTracingStripSvg(part.letter, { scaffolded: model.hintsOn, standalone: true }));
              stripImg.alt = 'Primary handwriting tracing strip for letter ' + String(part.letter || '');
              stripImg.decoding = 'sync';
              tRow.appendChild(stripImg);
              var cueTxt = wsLetterStrokeCue(part.letter);
              if (cueTxt) tRow.appendChild(el('p', 'pc-ws-trace-cue', cueTxt));
              tWrap.appendChild(tRow);
            });
            body.appendChild(tWrap);
          } else if (act === 'orthography' || act === 'spelling_bee') {
            body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt || ('Listen to your teacher and write word #' + n + ':')));
            var spRow = el('div', 'pc-ws-row');
            appendPicNode(spRow, model, it.word, neutralAlt, false);
            if (model.hintsOn) {
              var sCnt = it.lengthHint ? it.word.length : it.soundCount;
              var spBoxes = el('div', 'pc-ws-boxes');
              spBoxes.setAttribute('data-sound-boxes', String(sCnt));
              for (var sbi = 0; sbi < sCnt; sbi++) spBoxes.appendChild(el('span', 'pc-ws-box'));
              spRow.appendChild(spBoxes);
            }
            body.appendChild(spRow);
            if (model.hintsOn && it.letterBank && it.letterBank.length) {
              var lb = el('div', 'pc-ws-bank');
              lb.appendChild(el('span', 'pc-ws-bank-label', 'Letters:'));
              it.letterBank.forEach(function (l) { lb.appendChild(el('span', 'pc-ws-chip', l)); });
              body.appendChild(lb);
            }
            body.appendChild(el('div', 'pc-ws-line'));
          } else if (act === 'syllable_counting') {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            var scRow = el('div', 'pc-ws-row');
            appendPicNode(scRow, model, it.word, model.showListeningWords ? '' : neutralAlt, false);
            if (model.showListeningWords) scRow.appendChild(el('span', 'pc-ws-word', it.word));
            else scRow.appendChild(el('span', 'pc-ws-listen', 'Listen to your teacher:'));
            body.appendChild(scRow);
            var scoops = el('div', 'pc-ws-scoops');
            scoops.setAttribute('aria-hidden', 'true');
            for (var sci = 0; sci < 3; sci++) scoops.appendChild(el('span', 'pc-ws-scoop'));
            body.appendChild(scoops);
            var scUl = el('ul', 'pc-ws-bubbles');
            (it.values || ['1', '2', '3', '4', '5']).forEach(function (v) { scUl.appendChild(el('li', 'pc-ws-bubble', v)); });
            body.appendChild(scUl);
          } else if (act === 'syllable_blending') {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            if (model.showListeningWords) {
              body.appendChild(el('div', 'pc-ws-sounds-seq', (it.syllables || []).join(' \u00b7 ')));
            } else {
              var sbListenRow = el('div', 'pc-ws-row');
              sbListenRow.appendChild(el('span', 'pc-ws-listen', 'Listen to your teacher:'));
              body.appendChild(sbListenRow);
            }
            body.appendChild(el('div', 'pc-ws-line'));
            if (it.choices && it.choices.length) {
              var sbUl = el('ul', 'pc-ws-choices');
              it.choices.forEach(function (c) { sbUl.appendChild(wsWordNode('li', 'pc-ws-choice', c, allowSyl, model.syllablesSrc)); });
              body.appendChild(sbUl);
            }
          } else if (act === 'manipulation') {
            body.appendChild(el('p', 'pc-ws-prompt', it.prompt));
            body.appendChild(el('div', 'pc-ws-line'));
            if (it.choices && it.choices.length) {
              var mUl = el('ul', 'pc-ws-choices');
              it.choices.forEach(function (c) { mUl.appendChild(wsWordNode('li', 'pc-ws-choice', c, allowSyl, model.syllablesSrc)); });
              body.appendChild(mUl);
            }
          } else if (act === 'decoding') {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            var decRow = el('div', 'pc-ws-row');
            decRow.appendChild(wsWordNode('span', 'pc-ws-word', it.word, allowSyl, model.syllablesSrc));
            body.appendChild(decRow);
            var flu = el('div', 'pc-ws-fluency');
            ['Read aloud', 'Read smoothly'].forEach(function (lbl) {
              var ci = el('span', 'pc-ws-check-item');
              ci.appendChild(el('span', 'pc-ws-checkbox'));
              ci.appendChild(doc.createTextNode(' ' + lbl));
              flu.appendChild(ci);
            });
            body.appendChild(flu);
            var dPicChoices = (it.choices || []).filter(function (c) { return c && c.text && model.hasPicture(c.text); });
            var dTargetPresent = (it.choices || []).some(function (c) { return c && String(c.text || '').toLowerCase() === String(it.word || '').toLowerCase(); });
            var dTargetOk = !dTargetPresent || model.hasPicture(it.word);
            if (dPicChoices.length >= 2 && dTargetOk) {
              var dUl = el('ul', 'pc-ws-choices');
              dPicChoices.forEach(function (c) {
                var dLi = el('li', 'pc-ws-choice');
                if (appendPicNode(dLi, model, c.text, 'Picture choice', true)) dUl.appendChild(dLi);
              });
              if (dUl.childNodes.length >= 2) body.appendChild(dUl);
            }
          } else if (act === 'read_sentence') {
            var rsRow = el('div', 'pc-ws-row');
            appendPicNode(rsRow, model, it.word, neutralAlt, false);
            var rsWrap = el('div');
            var rsP = el('p', 'pc-ws-prompt');
            if (it.customPromptNoBlank) {
              rsP.textContent = it.customPrompt;
            } else {
              rsP.appendChild(wsWordNode('span', '', it.before, allowSyl, model.syllablesSrc));
              var rsBlank = el('span', 'pc-ws-blank');
              rsBlank.setAttribute('aria-label', 'blank');
              rsP.appendChild(rsBlank);
              rsP.appendChild(wsWordNode('span', '', it.after, allowSyl, model.syllablesSrc));
            }
            rsWrap.appendChild(rsP);
            var rsUl = el('ul', 'pc-ws-choices');
            (it.options || []).forEach(function (c) { rsUl.appendChild(wsWordNode('li', 'pc-ws-choice', c, allowSyl, model.syllablesSrc)); });
            rsWrap.appendChild(rsUl);
            var rsFlu = el('div', 'pc-ws-fluency');
            var rsChk = el('span', 'pc-ws-check-item');
            rsChk.appendChild(el('span', 'pc-ws-checkbox'));
            rsChk.appendChild(doc.createTextNode(' Read the completed sentence aloud'));
            rsFlu.appendChild(rsChk);
            rsWrap.appendChild(rsFlu);
            rsRow.appendChild(rsWrap);
            body.appendChild(rsRow);
          } else if (act === 'read_passage') {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            var pass = el('div', 'pc-ws-passage');
            (it.lines || []).forEach(function (ln) {
              if (ln.before != null || ln.after != null) {
                var pEl = el('p');
                pEl.appendChild(wsWordNode('span', '', ln.before, allowSyl, model.syllablesSrc));
                var pb = el('span', 'pc-ws-blank');
                pb.setAttribute('aria-label', 'blank');
                pEl.appendChild(pb);
                pEl.appendChild(wsWordNode('span', '', ln.after, allowSyl, model.syllablesSrc));
                pass.appendChild(pEl);
              } else {
                pass.appendChild(wsWordNode('p', '', ln.text, allowSyl, model.syllablesSrc));
              }
            });
            body.appendChild(pass);
            var rpFlu = el('div', 'pc-ws-fluency');
            ['1st read', '2nd read', '3rd read'].forEach(function (lbl) {
              var rci = el('span', 'pc-ws-check-item');
              rci.appendChild(el('span', 'pc-ws-checkbox'));
              rci.appendChild(doc.createTextNode(' ' + lbl));
              rpFlu.appendChild(rci);
            });
            body.appendChild(rpFlu);
            if (it.options && it.options.length) {
              var rpUl = el('ul', 'pc-ws-choices');
              it.options.forEach(function (c) { rpUl.appendChild(wsWordNode('li', 'pc-ws-choice', c, allowSyl, model.syllablesSrc)); });
              body.appendChild(rpUl);
            } else {
              body.appendChild(el('div', 'pc-ws-line'));
            }
          } else if (act === 'sentence_match') {
            var smPromptTxt = it.customPrompt || it.sentence || it.word;
            body.appendChild(wsWordNode('p', 'pc-ws-prompt pc-ws-sm-sentence', smPromptTxt, allowSyl, model.syllablesSrc));
            var smSeqCount = Math.max(1, (Array.isArray(it.sequence) && it.sequence.length) || 1);
            var smSlots = el('div', 'pc-ws-sm-slots');
            smSlots.setAttribute('data-sm-slots', String(smSeqCount));
            for (var smi = 0; smi < smSeqCount; smi++) {
              var sSlot = el('span', 'pc-ws-sm-slot');
              sSlot.appendChild(el('span', '', (smi + 1) + '.'));
              var sBox = el('span', 'pc-ws-sm-slot-box');
              sBox.setAttribute('aria-label', 'sequence box ' + (smi + 1));
              sSlot.appendChild(sBox);
              smSlots.appendChild(sSlot);
            }
            body.appendChild(smSlots);
            var smList = Array.isArray(it.choices) && it.choices.length ? it.choices : (Array.isArray(it.tiles) ? it.tiles : []);
            if (smList.length) {
              var smUl = el('ul', 'pc-ws-sm-choices');
              smList.forEach(function (c) {
                var cTxt = typeof c === 'string' ? c : String((c && c.text) || '');
                var cLi = el('li', 'pc-ws-sm-choice');
                appendPicNode(cLi, model, cTxt, '', true);
                cLi.appendChild(wsWordNode('span', '', cTxt, allowSyl, model.syllablesSrc));
                var nBox = el('span', 'pc-ws-sm-num-box');
                nBox.setAttribute('aria-label', 'order number');
                cLi.appendChild(nBox);
                smUl.appendChild(cLi);
              });
              body.appendChild(smUl);
            }
          } else {
            if (it.customPrompt) body.appendChild(el('p', 'pc-ws-prompt', it.customPrompt));
            var fbRow = el('div', 'pc-ws-row');
            appendPicNode(fbRow, model, it.word, '', false);
            fbRow.appendChild(wsWordNode('span', 'pc-ws-word', it.word, allowSyl, model.syllablesSrc));
            body.appendChild(fbRow);
            body.appendChild(el('div', 'pc-ws-line'));
          }

          if (model.picturesOn && !WS_HIDE_PICTURE[act] && it.word) {
            var picWord = it.origWord || it.word;
            var ownPicE = ownEntryFor(wsOwn, picWord);
            var isPicSuppressed = !!(ownPicE && ownPicE.picture && ownPicE.picture.none)
              || (typeof model.isPictureSuppressed === 'function' && model.isPictureSuppressed(picWord));
            body.appendChild(makePicActionsNode('ws', picWord, model.hasPicture(picWord), isPicSuppressed));
          }
          li.appendChild(body);
          list.appendChild(li);
          secKeyLines.push(wsKeyEntryText(act, it));
          if (isReadAloudSec) secReadAloudLines.push(wsReadAloudEntryText(act, it));
        });

        secEl.appendChild(list);
        keyBlocks.push({ heading: sec.label, lines: secKeyLines });
        if (secReadAloudLines.length) readAloudBlocks.push({ heading: sec.label, lines: secReadAloudLines });
        sheet.appendChild(secEl);
      });

      appendSelfReflectionDom(sheet, model);
      appendBilingualFamilyDom(sheet, model);

      var creditLines = model.computeCredits();
      if (creditLines.length) {
        var foot = el('footer', 'pc-ws-credits');
        creditLines.forEach(function (line) { foot.appendChild(el('p', 'pc-credit', line)); });
        sheet.appendChild(foot);
      }

      var formBadge = wsFormBadgeLabel(model.form);
      var formSuffix = formBadge ? (' \u00b7 ' + formBadge) : '';
      if (model.answerKeyOn && keyBlocks.length) {
        var keySec = el('section', 'pc-ws-key');
        keySec.setAttribute('aria-label', 'Teacher answer key');
        keySec.appendChild(el('p', 'pc-ws-key-banner', WS_KEY_NOTICE));
        keySec.appendChild(el('h3', 'pc-ws-section-title', 'Teacher Answer Key & Read-Aloud List' + formSuffix));
        keyBlocks.forEach(function (kb) {
          keySec.appendChild(el('h4', '', kb.heading));
          var ol = el('ol', 'pc-ws-key-list');
          kb.lines.forEach(function (line) { ol.appendChild(el('li', '', line)); });
          keySec.appendChild(ol);
        });
        sheet.appendChild(keySec);
      } else if (!model.answerKeyOn && !model.showListeningWords && model.teacherReadAloud && readAloudBlocks.length) {
        var raSec = el('section', 'pc-ws-read-aloud');
        raSec.setAttribute('data-teacher-read-aloud', 'true');
        raSec.setAttribute('aria-label', 'Teacher read-aloud list');
        raSec.appendChild(el('p', 'pc-ws-key-banner', WS_READ_ALOUD_NOTICE));
        raSec.appendChild(el('h3', 'pc-ws-section-title', 'Teacher Read-Aloud List' + formSuffix));
        readAloudBlocks.forEach(function (rb) {
          raSec.appendChild(el('h4', '', rb.heading));
          var olRa = el('ol', 'pc-ws-key-list');
          rb.lines.forEach(function (line) { olRa.appendChild(el('li', '', line)); });
          raSec.appendChild(olRa);
        });
        sheet.appendChild(raSec);
      }
      return sheet;
    }
    function drawWorksheet(drawOpts) {
      if (!wsView || !wsState) return;
      while (wsNodes.sheets.firstChild) wsNodes.sheets.removeChild(wsNodes.sheets.firstChild);
      var model = normalizeWorksheetModel(wsCurrentInput(), {
        pictures: wsOptions.pictures,
        answerKey: wsOptions.answerKey,
        hints: wsOptions.hints,
        syllables: wsOptions.syllables,
        showListeningWords: wsOptions.showListeningWords
      });
      var hasBaseContent = model.allSections.length > 0;
      var hasContent = model.sections.length > 0;
      wsNodes.print.disabled = wsBusy || !hasContent;
      if (wsNodes.printKey) wsNodes.printKey.disabled = wsBusy || !hasContent;
      wsNodes.download.disabled = wsBusy || !hasContent;
      syncPageSizeStyle(model.pageSize);
      if (wsNodes.docx) wsNodes.docx.disabled = wsBusy || !hasContent;
      if (wsNodes.docxPack) wsNodes.docxPack.disabled = wsBusy || !hasContent;
      if (wsNodes.audioBtn) {
        var wsAud = wsState && (wsState.audio || (wsState.lesson && wsState.lesson.audio));
        wsNodes.audioBtn.hidden = !(hasContent && wsAud && Object.keys(wsAud).length > 0);
      }
      if (wsNodes.findMissingPics) {
        var wsMissing = (!wsBusy && hasContent && wsOptions.pictures && Array.isArray(model.missingPicWords)) ? model.missingPicWords : [];
        var wsQueue = picturesQueueInfo(wsMissing);
        if (wsQueue.href) {
          wsNodes.findMissingPics.href = wsQueue.href;
          wsNodes.findMissingPics.textContent = wsQueue.count === 1
            ? 'Find a picture for 1 missing word'
            : 'Find pictures for ' + wsQueue.count + ' missing words';
          wsNodes.findMissingPics.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
          wsNodes.findMissingPics.hidden = false;
        } else {
          wsNodes.findMissingPics.href = 'packets-pictures.html';
          wsNodes.findMissingPics.hidden = true;
        }
      }
      wsNodes.options.hidden = !hasBaseContent;
      if (wsNodes.customizer) wsNodes.customizer.hidden = !hasBaseContent;
      if (wsNodes.presets) wsNodes.presets.hidden = !hasBaseContent;
      wsNodes.tip.hidden = !hasBaseContent;
      wsSyncPresetButtons();
      if (wsCustomizer && hasBaseContent) {
        wsCustomizer.sync({
          defaultTitle: wsState.title || 'Word Sounds Activity Worksheet',
          hasItemToggles: true,
          sections: model.allSections.map(function (s) {
            return {
              key: s.key,
              defaultHeading: s.defaultLabel,
              defaultDirections: s.defaultDirections,
              items: s.items.map(function (it) {
                var lbl = s.activity === 'letter_tracing' && it.parts && it.parts.length
                  ? (it.parts.map(function (p) { return p.letter; }).join('/') + ' (' + it.word + ')')
                  : (it.word || 'Item');
                return {
                  key: it.itemKey,
                  origIndex: it.origIndex,
                  label: lbl,
                  editFields: [
                    {
                      key: it.itemKey,
                      label: 'Prompt or wording for "' + lbl + '"',
                      defaultValue: it.defaultPrompt || '',
                      placeholder: 'Optional prompt or wording for this item'
                    }
                  ]
                };
              })
            };
          })
        }, drawOpts);
      }
      if (!hasBaseContent) {
        wsNodes.said.textContent = TEXT.nothing;
        return;
      }
      if (!hasContent) {
        wsNodes.said.textContent = 'All sections or items are currently hidden. Open Customize worksheet to show or restore them.';
        return;
      }
      if (wsBusy) {
        wsNodes.said.textContent = wsNote;
        return;
      }
      var itemCount = model.sections.reduce(function (sum, s) { return sum + s.items.length; }, 0);
      var extra = (wsNote ? ' ' + wsNote : '') + (wsOptions.syllables && wsSyllableNote ? ' ' + wsSyllableNote : '');
      wsNodes.said.textContent = count(model.sections.length, 'activity', 'activities') + ', ' + count(itemCount, 'question') + ' ready to print or download.' + extra;
      wsNodes.sheets.appendChild(renderWorksheetSheet(model));
    }
    function gatherWorksheet(mine) {
      if (!wsState) return Promise.resolve();
      var modelWords = normalizeWorksheetModel(wsState, { pictures: false }).words;
      var ownFn = typeof wsState.own === 'function' ? wsState.own : null;
      var ownP = ownFn && modelWords.length
        ? Promise.resolve().then(function () { return ownFn(modelWords); }).catch(function () { return null; })
        : Promise.resolve(wsState.own && typeof wsState.own === 'object' ? wsState.own : null);
      return ownP.then(function (found) {
        if (mine !== wsRun) return;
        wsOwn = found;
        var curMatcher = wsState.matcher || (root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher))) || null;
        if (!wsState.matcher && curMatcher) wsState.matcher = curMatcher;
        if (!wsOptions.pictures || !modelWords.length) return;
        var syms = wsState.symbols;
        var ext = wsState.readingSymbolsExt || getReadingSymbolsExt();
        var symsReady = !syms || (typeof syms.ready !== 'function' || syms.ready());
        var extReady = !ext || (typeof ext.ready !== 'function' || ext.ready());
        var hasBank = !!syms || !!ext;
        var hasUnowned = modelWords.some(function (word) {
          var entry = ownEntryFor(found, word);
          return !(entry && entry.picture);
        });
        if (!hasUnowned || (symsReady && extReady && (hasBank || !!curMatcher)) || typeof wsState.loadPictures !== 'function') return;
        wsBusy = true;
        wsNote = fill(TEXT.getting, { mb: (Number((syms && syms.bytes) || (ext && ext.bytes) || 0) / 1e6).toFixed(1) });
        drawWorksheet();
        return Promise.resolve().then(function () { return wsState.loadPictures(); }).then(function (ready) { return !!ready; }, function () { return false; }).then(function (ready) {
          if (mine !== wsRun) return;
          wsBusy = false;
          wsNote = ready ? '' : TEXT.gotNone;
          var freshMatcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher)) || null;
          if (freshMatcher) wsState.matcher = freshMatcher;
          var freshExt = getReadingSymbolsExt();
          if (!wsState.readingSymbolsExt && freshExt) wsState.readingSymbolsExt = freshExt;
          var freshSem = getSemanticBridge();
          if (!wsState.semanticBridge && freshSem) wsState.semanticBridge = freshSem;
        });
      });
    }
    function openWorksheet(given) {
      if (!wsView) buildWorksheetView();
      if (view && !view.hidden) { run++; view.hidden = true; }
      if (vocabView && !vocabView.hidden) { vocabRun++; vocabView.hidden = true; }
      if (raView && !raView.hidden) { raRun++; raView.hidden = true; }
      if (audioView && !audioView.hidden) { stopAudioPlayback(); audioView.hidden = true; }
      if (diView && !diView.hidden) diView.hidden = true;
      var mine = ++wsRun;
      var s = given || {};
      var defaultMatcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher)) || null;
      var baseTitle = String(s.title || (s.lesson && s.lesson.title) || 'Word Sounds Activity Worksheet').trim();
      wsState = Object.assign({}, s, {
        title: baseTitle,
        symbols: s.symbols || null,
        readingSymbolsExt: s.readingSymbolsExt !== undefined ? s.readingSymbolsExt : getReadingSymbolsExt(),
        semanticBridge: s.semanticBridge !== undefined ? s.semanticBridge : getSemanticBridge(),
        matcher: s.matcher || defaultMatcher,
        loadPictures: s.loadPictures || null,
        own: s.own || null,
        creditLine: typeof s.creditLine === 'function' ? s.creditLine : root && root.AlloPacketMyWords && root.AlloPacketMyWords.creditLine
      });
      wsCustom = wsExtractCustom(s, {}, baseTitle);
      if (wsCustomizer) {
        wsCustomizer.details.open = false;
        wsCustomizer.resetTemplatesUi();
      }
      wsOwn = typeof s.own === 'object' && typeof s.own !== 'function' ? s.own : null;
      wsBusy = false; wsNote = ''; wsSyllableNote = '';
      var initPreset = String(s.preset || '').trim().toLowerCase();
      wsOptions.pictures = s.pictures !== undefined ? !!s.pictures : (s.showPictures !== undefined ? !!s.showPictures : true);
      wsOptions.answerKey = s.answerKey !== undefined ? !!s.answerKey : (s.includeAnswerKey !== undefined ? !!s.includeAnswerKey : true);
      wsOptions.hints = s.hints !== undefined ? !!s.hints : (s.showHints !== undefined ? !!s.showHints : (initPreset === 'independent' ? false : true));
      wsOptions.syllables = s.syllables !== undefined ? !!s.syllables : (s.showSyllables !== undefined ? !!s.showSyllables : (initPreset === 'scaffolded'));
      wsOptions.showListeningWords = s.showListeningWords !== undefined ? !!s.showListeningWords : (s.listeningWords !== undefined ? !!s.listeningWords : false);
      if (wsNodes.picturesBox) wsNodes.picturesBox.checked = wsOptions.pictures;
      if (wsNodes.answerKeyBox) wsNodes.answerKeyBox.checked = wsOptions.answerKey;
      if (wsNodes.hintsBox) wsNodes.hintsBox.checked = wsOptions.hints;
      if (wsNodes.syllablesBox) wsNodes.syllablesBox.checked = wsOptions.syllables;
      if (wsNodes.showListeningWordsBox) wsNodes.showListeningWordsBox.checked = wsOptions.showListeningWords;
      wsSyncOptionClasses();
      wsSyncPresetButtons();
      if (wsOptions.syllables) ensureSyllablesLoaded();
      wsOpener = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : wsOpener;
      wsView.hidden = false;
      if (!docEscBound && doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('keydown', onDocKeyDown);
        docEscBound = true;
      }
      doc.body.classList.add('pc-on');
      drawWorksheet();
      if (typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      wsNodes.heading.focus();
      return gatherWorksheet(mine).then(function () { if (mine === wsRun) { wsBusy = false; drawWorksheet(); } });
    }
    function closeWorksheet() {
      if (!wsView || wsView.hidden) return;
      wsRun++;
      wsView.hidden = true;
      if (docEscBound && doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onDocKeyDown);
        docEscBound = false;
      }
      doc.body.classList.remove('pc-on');
      syncPageSizeStyle('');
      while (wsNodes.sheets.firstChild) wsNodes.sheets.removeChild(wsNodes.sheets.firstChild);
      if (wsOpener && typeof wsOpener.focus === 'function' && doc.contains(wsOpener)) wsOpener.focus();
    }
    function wireWorksheet(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.hidden = false;
      button.addEventListener('click', function () { wsOpener = button; openWorksheet(getState()); });
      return true;
    }

    // -------------------------------------------------------------------------
    // Packets Vocabulary Practice Worksheet preview view (pure DOM, monochrome)
    // -------------------------------------------------------------------------
    var vocabRenderSylOn = false;
    function vocabWordNode(tag, className, text, sylSrc) {
      var str = String(text == null ? '' : text);
      if (!vocabRenderSylOn) return el(tag, className, str);
      var node = el(tag, className);
      var re = /[A-Za-z]+/g, m, last = 0;
      while ((m = re.exec(str))) {
        if (m.index > last) node.appendChild(doc.createTextNode(str.slice(last, m.index)));
        var tok = m[0];
        var parts = tok.length >= 4 ? wsLookupSyllables(tok, sylSrc) : null;
        if (parts && parts.length > 1) {
          for (var i = 0; i < parts.length; i++) {
            if (i > 0) {
              var dot = el('span', 'pc-dot', '\u00b7');
              dot.setAttribute('aria-hidden', 'true');
              node.appendChild(dot);
            }
            node.appendChild(doc.createTextNode(parts[i]));
          }
        } else {
          node.appendChild(doc.createTextNode(tok));
        }
        last = m.index + tok.length;
      }
      if (last < str.length) node.appendChild(doc.createTextNode(str.slice(last)));
      return node;
    }
    function vocabSyncOptionClasses() {
      if (!vocabView) return;
      Array.prototype.forEach.call(vocabView.querySelectorAll('.pc-radio input'), function (input) {
        if (input.parentNode) input.parentNode.classList.toggle('is-on', !!input.checked);
      });
    }
    function vocabSyncPresetButtons() {
      if (!vocabNodes.presetScaffolded || !vocabNodes.presetIndependent) return;
      var isScaffolded = !!(vocabOptions.wordBank && vocabOptions.pictures && vocabOptions.syllables);
      var isIndependent = !vocabOptions.wordBank && !vocabOptions.syllables;
      vocabNodes.presetScaffolded.setAttribute('aria-pressed', isScaffolded ? 'true' : 'false');
      vocabNodes.presetScaffolded.classList.toggle('is-on', isScaffolded);
      vocabNodes.presetIndependent.setAttribute('aria-pressed', isIndependent ? 'true' : 'false');
      vocabNodes.presetIndependent.classList.toggle('is-on', isIndependent);
    }
    function applyVocabPreset(presetName) {
      if (presetName === 'scaffolded') {
        vocabOptions.wordBank = true;
        vocabOptions.pictures = true;
        vocabOptions.syllables = true;
        if (vocabNodes.wordBankBox) vocabNodes.wordBankBox.checked = true;
        if (vocabNodes.picturesBox) vocabNodes.picturesBox.checked = true;
        if (vocabNodes.syllablesBox) vocabNodes.syllablesBox.checked = true;
        vocabSyllableNote = '';
        ensureSyllablesLoaded();
        vocabSyncOptionClasses();
        vocabSyncPresetButtons();
        if (vocabState && (vocabState.symbols || vocabState.own || vocabState.matcher)) {
          var mine = ++vocabRun;
          vocabNote = '';
          drawVocabWorksheet();
          gatherVocabWorksheet(mine).then(function () { if (mine === vocabRun) { vocabBusy = false; drawVocabWorksheet(); } });
          return;
        }
        drawVocabWorksheet();
        return;
      }
      if (presetName === 'independent') {
        vocabOptions.wordBank = false;
        vocabOptions.syllables = false;
        if (vocabNodes.wordBankBox) vocabNodes.wordBankBox.checked = false;
        if (vocabNodes.syllablesBox) vocabNodes.syllablesBox.checked = false;
        vocabSyllableNote = '';
        vocabSyncOptionClasses();
        vocabSyncPresetButtons();
        drawVocabWorksheet();
      }
    }
    function vocabCurrentInput() {
      if (!vocabState) return {};
      var c = wsCloneCustom(vocabCustom);
      return Object.assign({}, vocabState, {
        title: c.title || vocabState.title,
        subtitle: c.subtitle,
        headerFields: c.headerFields,
        density: c.density,
        form: c.form,
        formSeed: c.formSeed,
        easier: c.easier,
        fontFamily: c.fontFamily,
        pageSize: c.pageSize,
        bilingualLang: c.bilingualLang,
        selfReflection: !!c.selfReflection,
        hiddenSections: c.hiddenSections,
        hiddenParts: c.hiddenSections,
        hiddenItems: c.hiddenItems,
        sectionOverrides: c.sectionOverrides,
        itemOrder: c.itemOrder,
        itemTextOverrides: c.itemTextOverrides,
        custom: c,
        own: vocabOwn || (typeof vocabState.own === 'object' ? vocabState.own : null),
        wordBank: vocabOptions.wordBank,
        pictures: vocabOptions.pictures,
        answerKey: vocabOptions.answerKey,
        syllables: vocabOptions.syllables
      });
    }
    function buildVocabDocxModel(model) {
      var hp = model.hiddenParts || Object.create(null);
      return {
        title: model.title,
        subtitle: model.subtitle,
        mode: model.mode || 'practice',
        headerFields: model.headerFields,
        density: model.density,
        form: model.form || 'A',
        easier: !!model.easier,
        fontFamily: wsDocxFontName(model.fontFamily),
        pageSize: wsNormalizePageSize(model.pageSize),
        bilingualLang: model.bilingualLang || '',
        homeLanguages: Array.isArray(model.homeLanguages) ? model.homeLanguages.slice() : [],
        bilingual: model.bilingual || null,
        bilingualGlossary: model.bilingualGlossary || null,
        workedExamples: Array.isArray(model.workedExamples) && model.workedExamples.length ? model.workedExamples : undefined,
        selfReflection: !!model.selfReflection,
        syllablesOn: !!model.syllablesOn,
        syllablesSrc: model.syllablesSrc || null,
        wordBankOn: model.wordBankOn,
        wordBank: model.wordBank,
        entries: model.entries,
        matchWords: hp.matching ? [] : model.matchWords,
        matchDefs: hp.matching ? [] : model.matchDefs,
        clozeItems: hp.cloze ? [] : model.clozeItems,
        pictureItems: hp.pictures ? [] : (model.pictureItems || []).map(function (it) {
          return { word: it.word, uri: it.uri };
        }),
        answerKeyOn: model.answerKeyOn,
        hiddenParts: hp,
        sectionOverrides: model.sectionOverrides,
        credits: model.computeCredits()
      };
    }
    function downloadVocabWorksheetHtml() {
      if (vocabBusy || !vocabState) return;
      var input = vocabCurrentInput();
      var html = buildVocabWorksheetHtml(input, {
        wordBank: vocabOptions.wordBank,
        pictures: vocabOptions.pictures,
        answerKey: vocabOptions.answerKey,
        syllables: vocabOptions.syllables
      });
      if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') return;
      var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
      var url = win.URL.createObjectURL(blob);
      var link = doc.createElement('a');
      link.href = url;
      link.download = wsSlug(input.title || vocabState.title || 'vocabulary') + '-vocabulary-worksheet.' + 'html';
      link.hidden = true;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      if (vocabNodes.said) vocabNodes.said.textContent = 'Downloaded standalone HTML vocabulary worksheet.';
    }
    function downloadVocabWorksheetDocx() {
      if (vocabBusy || !vocabState) return Promise.resolve(false);
      var input = vocabCurrentInput();
      var model = normalizeVocabWorksheetModel(input, {
        wordBank: vocabOptions.wordBank,
        pictures: vocabOptions.pictures,
        answerKey: vocabOptions.answerKey,
        syllables: vocabOptions.syllables
      });
      if (!model.entries.length) return Promise.resolve(false);
      var docModel = buildVocabDocxModel(model);
      if (vocabNodes.said) vocabNodes.said.textContent = 'Preparing Word document (.docx)...';
      return ensureDocx().then(function (docx) {
        if (!docx || typeof docx.buildVocabDocx !== 'function' || typeof docx.downloadDocx !== 'function') {
          if (vocabNodes.said) vocabNodes.said.textContent = 'Word export could not load right now. Try Download HTML worksheet instead.';
          return false;
        }
        return prepareDocxModelAsync(docx, docModel).then(function (prepared) {
          try {
            var res = docx.buildVocabDocx(prepared, {
              filename: wsSlug(model.title || 'vocabulary') + '-vocabulary-worksheet' + DOCX_EXT
            });
            docx.downloadDocx(res, win, doc);
            if (vocabNodes.said) vocabNodes.said.textContent = 'Downloaded Word document (.docx).';
            return true;
          } catch (_) {
            if (vocabNodes.said) vocabNodes.said.textContent = 'Could not build the Word document right now.';
            return false;
          }
        });
      });
    }
    function downloadVocabDocxPack() {
      if (vocabBusy || !vocabState) return Promise.resolve(false);
      var input = vocabCurrentInput();
      var scaffModel = normalizeVocabWorksheetModel(input, {
        wordBank: true,
        pictures: true,
        answerKey: false,
        syllables: true
      });
      if (!scaffModel.entries.length) return Promise.resolve(false);
      var indepModel = normalizeVocabWorksheetModel(input, {
        wordBank: false,
        pictures: vocabOptions.pictures,
        answerKey: false,
        syllables: false,
        workedExamples: false
      });
      var keyModel = normalizeVocabWorksheetModel(input, {
        wordBank: vocabOptions.wordBank,
        pictures: vocabOptions.pictures,
        answerKey: true,
        syllables: vocabOptions.syllables
      });
      var scaffDoc = buildVocabDocxModel(scaffModel);
      var indepDoc = buildVocabDocxModel(indepModel);
      var keyDoc = buildVocabDocxModel(keyModel);
      keyDoc.title = (keyModel.title || 'Vocabulary Practice Worksheet') + ' \u2014 Teacher Answer Key';
      var scorePlan = buildVocabAudioPlan(input, {
        wordBank: vocabOptions.wordBank,
        pictures: vocabOptions.pictures,
        answerKey: true,
        syllables: vocabOptions.syllables
      });
      if (vocabNodes.said) vocabNodes.said.textContent = 'Preparing editable print pack (4 Word files)...';
      return Promise.all([ensureZip(), ensureDocx()]).then(function (loaded) {
        var zipLib = loaded[0];
        var docx = loaded[1];
        if (!zipLib || typeof zipLib.create !== 'function' || !docx || typeof docx.buildVocabDocx !== 'function' || typeof docx.buildScoringSheetDocx !== 'function') {
          if (vocabNodes.said) vocabNodes.said.textContent = 'Editable print pack could not load right now. Try Download Word (.docx) instead.';
          return false;
        }
        return prepareDocxModelAsync(docx, scaffDoc).then(function (preparedScaff) {
          try {
            var uriMap = collectImageUriMap(scaffDoc, preparedScaff);
            applyImageUriMap(indepDoc, uriMap);
            applyImageUriMap(keyDoc, uriMap);
            var f1 = '01-Worksheet-Scaffolded' + DOCX_EXT;
            var f2 = '02-Worksheet-Independent' + DOCX_EXT;
            var f3 = '03-Teacher-Answer-Key' + DOCX_EXT;
            var f4 = '04-Teacher-Scoring-Sheet' + DOCX_EXT;
            var d1 = docx.buildVocabDocx(preparedScaff, { zip: zipLib, filename: f1 });
            var d2 = docx.buildVocabDocx(indepDoc, { zip: zipLib, filename: f2 });
            var d3 = docx.buildVocabDocx(keyDoc, { zip: zipLib, filename: f3 });
            var d4 = docx.buildScoringSheetDocx(scorePlan, {
              zip: zipLib,
              filename: f4,
              fontFamily: scaffDoc && scaffDoc.fontFamily ? scaffDoc.fontFamily : undefined,
              pageSize: scaffDoc && scaffDoc.pageSize ? scaffDoc.pageSize : undefined,
              slow: audioOpts.slow,
              autoSec: audioOpts.autoSec,
              gapMs: audioOpts.gapMs,
              dirMode: audioOpts.dirMode
            });
            var packZip = zipLib.create();
            packZip.add(f1, d1.bytes);
            packZip.add(f2, d2.bytes);
            packZip.add(f3, d3.bytes);
            packZip.add(f4, d4.bytes);
            var ok = downloadZipBlob(packZip.finish(), wsSlug(scaffModel.title || 'vocabulary') + '-editable-print-pack' + ZIP_EXT);
            if (vocabNodes.said) vocabNodes.said.textContent = ok ? 'Downloaded editable print pack (4 Word files in .zip).' : 'File download is not available in this browser.';
            return ok;
          } catch (_) {
            if (vocabNodes.said) vocabNodes.said.textContent = 'Could not build the editable print pack right now.';
            return false;
          }
        });
      });
    }
    function buildVocabWorksheetView() {
      vocabView = el('div', 'pc pc-ws-view pc-vocab-view');
      vocabView.id = 'print-vocab-worksheet-view';
      vocabView.hidden = true;
      var bar = el('div', 'pc-bar');
      vocabNodes.heading = el('h1', '', 'Vocabulary practice worksheet');
      vocabNodes.heading.id = 'pc-vocab-heading';
      vocabNodes.heading.tabIndex = -1;
      vocabView.setAttribute('role', 'region');
      vocabView.setAttribute('aria-labelledby', 'pc-vocab-heading');
      bar.appendChild(vocabNodes.heading);
      vocabNodes.said = el('p', 'pc-said');
      vocabNodes.said.setAttribute('role', 'status');
      bar.appendChild(vocabNodes.said);
      var actions = el('p', 'pc-actions');
      vocabNodes.print = el('button', 'btn btn-primary', TEXT.print);
      vocabNodes.print.type = 'button';
      vocabNodes.print.addEventListener('click', function () { if (!vocabBusy && vocabState) win.print(); });
      vocabNodes.printKey = el('button', 'btn', 'Print Teacher Key');
      vocabNodes.printKey.type = 'button';
      vocabNodes.printKey.id = 'pc-vocab-print-key';
      vocabNodes.printKey.setAttribute('data-ws-print-key', 'true');
      vocabNodes.printKey.addEventListener('click', function () {
        if (vocabBusy || !vocabState) return;
        var keyHtml = buildVocabTeacherKeyHtml(vocabCurrentInput(), {
          wordBank: vocabOptions.wordBank,
          pictures: vocabOptions.pictures,
          syllables: vocabOptions.syllables
        });
        openTeacherKeyPrintWindow(keyHtml, vocabNodes.said);
      });
      vocabNodes.download = el('button', 'btn', 'Download HTML worksheet');
      vocabNodes.download.type = 'button';
      vocabNodes.download.id = 'pc-vocab-download';
      vocabNodes.download.addEventListener('click', downloadVocabWorksheetHtml);
      vocabNodes.docx = el('button', 'btn', 'Download Word (.docx)');
      vocabNodes.docx.type = 'button';
      vocabNodes.docx.id = 'pc-vocab-docx';
      vocabNodes.docx.addEventListener('click', downloadVocabWorksheetDocx);
      vocabNodes.docxPack = el('button', 'btn', 'Editable print pack (.zip)');
      vocabNodes.docxPack.type = 'button';
      vocabNodes.docxPack.id = 'pc-vocab-docx-pack';
      vocabNodes.docxPack.addEventListener('click', downloadVocabDocxPack);
      vocabNodes.audioBtn = el('button', 'btn', 'Worksheet audio player');
      vocabNodes.audioBtn.type = 'button';
      vocabNodes.audioBtn.hidden = true;
      vocabNodes.audioBtn.addEventListener('click', function () {
        if (!vocabState) return;
        audioOpener = vocabOpener || vocabNodes.audioBtn;
        openVocabAudio(vocabCurrentInput());
      });
      vocabNodes.findMissingPics = el('a', 'btn btn-small pc-find-missing-pics', '');
      vocabNodes.findMissingPics.setAttribute('data-find-missing-pics', '');
      vocabNodes.findMissingPics.href = 'packets-pictures.html';
      vocabNodes.findMissingPics.target = '_blank';
      vocabNodes.findMissingPics.rel = 'noopener';
      vocabNodes.findMissingPics.hidden = true;
      vocabNodes.back = el('button', 'btn', TEXT.back);
      vocabNodes.back.type = 'button';
      vocabNodes.back.addEventListener('click', closeVocabWorksheet);
      actions.appendChild(vocabNodes.print);
      actions.appendChild(vocabNodes.printKey);
      actions.appendChild(vocabNodes.download);
      actions.appendChild(vocabNodes.docx);
      actions.appendChild(vocabNodes.docxPack);
      actions.appendChild(vocabNodes.audioBtn);
      actions.appendChild(vocabNodes.findMissingPics);
      actions.appendChild(vocabNodes.back);
      bar.appendChild(actions);

      vocabNodes.presets = el('div', 'pc-presets');
      vocabNodes.presets.setAttribute('role', 'group');
      vocabNodes.presets.setAttribute('aria-label', 'Differentiation presets');
      vocabNodes.presets.appendChild(el('span', 'pc-presets-label', 'Preset:'));
      vocabNodes.presetScaffolded = el('button', 'btn btn-small pc-preset-btn', 'Scaffolded');
      vocabNodes.presetScaffolded.type = 'button';
      vocabNodes.presetScaffolded.setAttribute('data-ws-preset', 'scaffolded');
      vocabNodes.presetScaffolded.setAttribute('aria-pressed', 'false');
      vocabNodes.presetScaffolded.addEventListener('click', function () { applyVocabPreset('scaffolded'); });
      vocabNodes.presetIndependent = el('button', 'btn btn-small pc-preset-btn', 'Independent');
      vocabNodes.presetIndependent.type = 'button';
      vocabNodes.presetIndependent.setAttribute('data-ws-preset', 'independent');
      vocabNodes.presetIndependent.setAttribute('aria-pressed', 'false');
      vocabNodes.presetIndependent.addEventListener('click', function () { applyVocabPreset('independent'); });
      vocabNodes.presets.appendChild(vocabNodes.presetScaffolded);
      vocabNodes.presets.appendChild(vocabNodes.presetIndependent);
      var wbWrap = el('label', 'radio pc-radio pc-preset-toggle'), wbBox = el('input');
      wbBox.type = 'checkbox'; wbBox.id = 'pc-vocab-word-bank'; wbBox.checked = !!vocabOptions.wordBank;
      wbWrap.classList.toggle('is-on', wbBox.checked);
      wbBox.addEventListener('change', function () {
        vocabOptions.wordBank = !!wbBox.checked;
        vocabSyncOptionClasses();
        vocabSyncPresetButtons();
        drawVocabWorksheet({ keepStructure: true });
      });
      wbWrap.appendChild(wbBox);
      wbWrap.appendChild(el('span', '', 'Word bank'));
      vocabNodes.wordBankBox = wbBox;
      vocabNodes.presets.appendChild(wbWrap);
      bar.appendChild(vocabNodes.presets);

      vocabNodes.tip = el('p', 'pc-hint', TEXT.tip);
      bar.appendChild(vocabNodes.tip);
      vocabNodes.options = el('details', 'pc-options');
      vocabNodes.options.appendChild(el('summary', '', 'Worksheet options'));
      var body = el('div', 'pc-options-body');
      var makeVocabToggle = function (id, labelText, key, onToggle) {
        var wrap = el('label', 'radio pc-radio pc-check'), box = el('input');
        box.type = 'checkbox'; box.id = id; box.checked = !!vocabOptions[key];
        wrap.classList.toggle('is-on', box.checked);
        box.addEventListener('change', function () {
          vocabOptions[key] = !!box.checked;
          vocabSyncOptionClasses();
          vocabSyncPresetButtons();
          if (typeof onToggle === 'function') onToggle(box.checked);
          else drawVocabWorksheet({ keepStructure: true });
        });
        wrap.appendChild(box);
        wrap.appendChild(el('span', '', labelText));
        vocabNodes[key + 'Box'] = box;
        body.appendChild(wrap);
      };
      makeVocabToggle('pc-vocab-pictures', 'Include pictures (Part 3)', 'pictures', function (checked) {
        if (checked && vocabState && (vocabState.symbols || vocabState.own || vocabState.matcher)) {
          var mine = ++vocabRun;
          vocabNote = '';
          drawVocabWorksheet({ keepStructure: true });
          gatherVocabWorksheet(mine).then(function () { if (mine === vocabRun) { vocabBusy = false; drawVocabWorksheet({ keepStructure: true }); } });
          return;
        }
        drawVocabWorksheet({ keepStructure: true });
      });
      makeVocabToggle('pc-vocab-answer-key', 'Include teacher answer key', 'answerKey');
      makeVocabToggle('pc-vocab-syllables', TEXT.syllables, 'syllables', function (checked) {
        vocabSyllableNote = '';
        if (checked) ensureSyllablesLoaded();
        drawVocabWorksheet({ keepStructure: true });
      });
      vocabNodes.options.appendChild(body);
      bar.appendChild(vocabNodes.options);
      vocabCustomizer = createCustomizerUi('vocab', 'vocab', function () { return vocabCustom; }, {
        onUpdate: function (opts) { drawVocabWorksheet(opts); },
        onReset: function () {
          vocabCustom = wsCreateDefaultCustom(vocabState ? vocabState.title : 'Vocabulary Practice Worksheet');
          drawVocabWorksheet();
        },
        getDefaultTitle: function () { return vocabState ? vocabState.title : 'Vocabulary Practice Worksheet'; },
        getOptions: function () {
          return { wordBank: !!vocabOptions.wordBank, pictures: !!vocabOptions.pictures, answerKey: !!vocabOptions.answerKey, syllables: !!vocabOptions.syllables };
        },
        normalizeHiddenItems: function (rawMap) {
          var out = Object.create(null);
          var base = vocabState ? normalizeVocabWorksheetModel(vocabState, { pictures: false }) : null;
          var byWord = Object.create(null);
          if (base && Array.isArray(base.allEntries)) {
            base.allEntries.forEach(function (e) {
              byWord[e.itemKey] = String(e.origIndex);
              byWord['word:' + e.itemKey] = String(e.origIndex);
            });
          }
          Object.keys(rawMap || {}).forEach(function (k) {
            if (!rawMap[k]) return;
            var low = String(k).toLowerCase();
            out[byWord[low] !== undefined ? byWord[low] : k] = true;
          });
          return out;
        },
        onApplyOptions: function (o) {
          var opts = o && typeof o === 'object' ? o : {};
          var picTurnedOn = false;
          if (typeof opts.wordBank === 'boolean') {
            vocabOptions.wordBank = opts.wordBank;
            if (vocabNodes.wordBankBox) vocabNodes.wordBankBox.checked = vocabOptions.wordBank;
          }
          if (typeof opts.pictures === 'boolean') {
            if (opts.pictures && !vocabOptions.pictures) picTurnedOn = true;
            vocabOptions.pictures = opts.pictures;
            if (vocabNodes.picturesBox) vocabNodes.picturesBox.checked = vocabOptions.pictures;
          }
          if (typeof opts.answerKey === 'boolean') {
            vocabOptions.answerKey = opts.answerKey;
            if (vocabNodes.answerKeyBox) vocabNodes.answerKeyBox.checked = vocabOptions.answerKey;
          }
          if (typeof opts.syllables === 'boolean') {
            vocabOptions.syllables = opts.syllables;
            if (vocabNodes.syllablesBox) vocabNodes.syllablesBox.checked = vocabOptions.syllables;
            vocabSyllableNote = '';
            if (vocabOptions.syllables) ensureSyllablesLoaded();
          }
          vocabSyncOptionClasses();
          vocabSyncPresetButtons();
          return {
            afterDraw: function () {
              if (picTurnedOn && vocabState && (vocabState.symbols || vocabState.own || vocabState.matcher)) {
                var mine = ++vocabRun;
                vocabNote = '';
                gatherVocabWorksheet(mine).then(function () { if (mine === vocabRun) { vocabBusy = false; drawVocabWorksheet({ keepStructure: true }); } });
              }
            }
          };
        }
      });
      vocabNodes.customizer = vocabCustomizer.details;
      bar.appendChild(vocabCustomizer.details);
      vocabView.appendChild(bar);
      vocabNodes.sheets = el('div', 'pc-sheets');
      vocabView.appendChild(vocabNodes.sheets);
      doc.body.appendChild(vocabView);
    }
    function renderVocabWorksheetSheet(model) {
      vocabRenderSylOn = !!model.syllablesOn;
      var fontId = wsNormalizeFontFamily(model.fontFamily);
      var pageSz = wsNormalizePageSize(model.pageSize);
      var sheet = el('section', 'pc-sheet pc-ws-sheet pc-vocab-sheet pc-density-' + (model.density || 'standard') + ' pc-font-' + fontId);
      sheet.setAttribute('data-density', model.density || 'standard');
      sheet.setAttribute('data-font-family', fontId);
      sheet.setAttribute('data-page-size', pageSz);
      sheet.setAttribute('data-form', model.form || 'A');
      if (model.easier) sheet.setAttribute('data-easier', 'true');
      sheet.setAttribute('aria-label', model.title);
      var header = el('header', 'pc-ws-header');
      appendWorksheetHeaderDom(header, model);
      sheet.appendChild(header);
      appendBilingualHeaderDom(sheet, model);
      appendBilingualGlossaryDom(sheet, model);
      appendWorkedExamplesDom(sheet, model);

      var hp = model.hiddenParts || Object.create(null);
      var ov = model.sectionOverrides || Object.create(null);

      if (model.wordBankOn && model.wordBank.length) {
        var bank = el('div', 'pc-vocab-bank');
        bank.setAttribute('data-vocab-word-bank', 'true');
        bank.appendChild(el('span', 'pc-ws-bank-label', 'Word Bank:'));
        model.wordBank.forEach(function (w) {
          bank.appendChild(vocabWordNode('span', 'pc-ws-chip', w, model.syllablesSrc));
        });
        sheet.appendChild(bank);
      }

      var keySections = [];

      // Part 1 — Match the Word to Its Meaning
      if (!hp.matching) {
        var p1Sec = el('section', 'pc-ws-section');
        p1Sec.setAttribute('data-vocab-part', 'matching');
        var p1Head = el('div', 'pc-ws-section-head');
        if (model.matchWords.length) {
          var p1Copy = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Match the Word to Its Meaning', 'Write the letter of the matching meaning on the line next to each word.');
          p1Head.appendChild(el('h3', 'pc-ws-section-title', p1Copy.heading));
          if (p1Copy.directions) p1Head.appendChild(el('p', 'pc-ws-directions', p1Copy.directions));
          p1Sec.appendChild(p1Head);
          var grid = el('div', 'pc-vocab-match-grid');
          var wList = el('ol', 'pc-vocab-match-words');
          var vocDomGloss = wsMatchTermLookup(model);
          model.matchWords.forEach(function (item) {
            var li = el('li', 'pc-vocab-match-word');
            li.appendChild(el('span', 'pc-ws-num', item.num + '.'));
            var blank = el('span', 'pc-vocab-match-blank');
            blank.setAttribute('aria-label', 'letter blank');
            li.appendChild(blank);
            if (wsMatchBiPairs(vocDomGloss, item.word)) {
              var col = el('span', 'pc-vocab-match-word-col');
              col.appendChild(vocabWordNode('span', 'pc-ws-word', item.word, model.syllablesSrc));
              appendMatchBiDom(col, vocDomGloss, item.word);
              li.appendChild(col);
            } else {
              li.appendChild(vocabWordNode('span', 'pc-ws-word', item.word, model.syllablesSrc));
            }
            wList.appendChild(li);
          });
          var dList = el('ol', 'pc-vocab-match-defs');
          model.matchDefs.forEach(function (def) {
            var li = el('li', 'pc-vocab-match-def');
            li.appendChild(el('span', 'pc-vocab-match-letter', def.letter + '.'));
            li.appendChild(el('span', '', def.meaning));
            dList.appendChild(li);
          });
          grid.appendChild(wList);
          grid.appendChild(dList);
          p1Sec.appendChild(grid);
          keySections.push({
            heading: p1Copy.heading,
            lines: model.matchWords.map(function (item) {
              return item.word + ' \u2014 ' + item.answerLetter + ' (' + item.meaning + ')';
            })
          });
        } else {
          var p1CopyW = wsApplySectionCopy(ov, 'matching', null, 'Part 1 \u2014 Write Each Meaning', 'Write what each vocabulary word means on the line.');
          p1Head.appendChild(el('h3', 'pc-ws-section-title', p1CopyW.heading));
          if (p1CopyW.directions) p1Head.appendChild(el('p', 'pc-ws-directions', p1CopyW.directions));
          p1Sec.appendChild(p1Head);
          var fbList = el('ol', 'pc-ws-list');
          model.entries.forEach(function (e, i) {
            var li = el('li', 'pc-ws-item');
            li.appendChild(el('span', 'pc-ws-num', (i + 1) + '.'));
            var b = el('div', 'pc-ws-body');
            b.appendChild(vocabWordNode('span', 'pc-ws-word', e.word, model.syllablesSrc));
            b.appendChild(el('div', 'pc-ws-line'));
            li.appendChild(b);
            fbList.appendChild(li);
          });
          p1Sec.appendChild(fbList);
          keySections.push({
            heading: p1CopyW.heading,
            lines: model.entries.map(function (e) { return e.word + ' \u2014 Teacher-checked student meaning.'; })
          });
        }
        sheet.appendChild(p1Sec);
      }

      // Part 2 — Fill in the Blank
      if (!hp.cloze && model.clozeItems.length) {
        var defaultClozeDir = model.wordBankOn
          ? 'Choose a word from the Word Bank to complete each sentence. Write the word on the line.'
          : 'Write the vocabulary word that best completes each sentence.';
        var p2Copy = wsApplySectionCopy(ov, 'cloze', null, 'Part 2 \u2014 Fill in the Blank', defaultClozeDir);
        var p2Sec = el('section', 'pc-ws-section');
        p2Sec.setAttribute('data-vocab-part', 'cloze');
        var p2Head = el('div', 'pc-ws-section-head');
        p2Head.appendChild(el('h3', 'pc-ws-section-title', p2Copy.heading));
        if (p2Copy.directions) p2Head.appendChild(el('p', 'pc-ws-directions', p2Copy.directions));
        p2Sec.appendChild(p2Head);
        var cList = el('ol', 'pc-ws-list');
        model.clozeItems.forEach(function (item) {
          var li = el('li', 'pc-ws-item');
          li.appendChild(el('span', 'pc-ws-num', item.num + '.'));
          var b = el('div', 'pc-ws-body');
          if (item.hasCloze) {
            var p = el('p', 'pc-vocab-cloze-text');
            p.appendChild(doc.createTextNode(item.before));
            var bl = el('span', 'pc-vocab-cloze-blank');
            bl.setAttribute('aria-label', 'blank');
            p.appendChild(bl);
            p.appendChild(doc.createTextNode(item.after));
            b.appendChild(p);
            if (item.choices && item.choices.length) {
              var vcUl = el('ul', 'pc-ws-choices');
              item.choices.forEach(function (c) { vcUl.appendChild(vocabWordNode('li', 'pc-ws-choice', c, model.syllablesSrc)); });
              b.appendChild(vcUl);
            }
          } else {
            b.appendChild(el('p', 'pc-vocab-cloze-text', item.prompt));
            b.appendChild(el('div', 'pc-ws-line'));
          }
          li.appendChild(b);
          cList.appendChild(li);
        });
        p2Sec.appendChild(cList);
        sheet.appendChild(p2Sec);
        keySections.push({
          heading: p2Copy.heading,
          lines: model.clozeItems.map(function (item) {
            return item.hasCloze
              ? item.answer + ' \u2014 "' + item.completed + '"'
              : item.word + ' \u2014 Answers will vary (sentence using "' + item.word + '").';
          })
        });
      }

      // Part 3 — Name the Picture
      var suppressedWords = Array.isArray(model.suppressedPicWords) ? model.suppressedPicWords : [];
      var missingWords = Array.isArray(model.missingPicWords) ? model.missingPicWords : [];
      var manageWords = [];
      var seenManage = Object.create(null);
      suppressedWords.forEach(function (w) {
        var k = String(w || '').toLowerCase();
        if (k && !seenManage[k]) { seenManage[k] = true; manageWords.push({ word: w, suppressed: true }); }
      });
      missingWords.forEach(function (w) {
        var k = String(w || '').toLowerCase();
        if (k && !seenManage[k]) { seenManage[k] = true; manageWords.push({ word: w, suppressed: false }); }
      });
      if (!hp.pictures && model.pictureItems.length) {
        var p3Copy = wsApplySectionCopy(ov, 'pictures', null, 'Part 3 \u2014 Name the Picture', 'Look at each picture. Write the matching vocabulary word on the line underneath.');
        var p3Sec = el('section', 'pc-ws-section');
        p3Sec.setAttribute('data-vocab-part', 'pictures');
        var p3Head = el('div', 'pc-ws-section-head');
        p3Head.appendChild(el('h3', 'pc-ws-section-title', p3Copy.heading));
        if (p3Copy.directions) p3Head.appendChild(el('p', 'pc-ws-directions', p3Copy.directions));
        p3Sec.appendChild(p3Head);
        var pGrid = el('ol', 'pc-vocab-pic-grid');
        model.pictureItems.forEach(function (item, idx) {
          var n = idx + 1;
          var tile = el('li', 'pc-vocab-pic-tile');
          tile.appendChild(el('span', 'pc-vocab-pic-num', n + '.'));
          var img = el('img', 'pc-vocab-pic-img');
          img.src = item.uri;
          img.alt = 'Picture ' + n;
          img.decoding = 'sync';
          tile.appendChild(img);
          var line = el('div', 'pc-vocab-pic-line');
          line.setAttribute('aria-label', 'writing line');
          tile.appendChild(line);
          tile.appendChild(makePicActionsNode('vocab', item.word, true, false));
          pGrid.appendChild(tile);
        });
        p3Sec.appendChild(pGrid);
        if (model.picturesOn && manageWords.length) {
          var mgBox = el('div', 'pc-pic-suppressed');
          mgBox.setAttribute('data-vocab-pic-manage', 'true');
          mgBox.appendChild(el('p', 'pc-pic-suppressed-title', 'Words without a picture (screen only \u2014 not printed):'));
          var mgList = el('ul', 'pc-pic-suppressed-list');
          manageWords.forEach(function (entry) {
            var row = el('li', 'pc-pic-suppressed-row');
            row.appendChild(el('span', 'pc-pic-suppressed-word', entry.word));
            row.appendChild(makePicActionsNode('vocab', entry.word, false, entry.suppressed));
            mgList.appendChild(row);
          });
          mgBox.appendChild(mgList);
          p3Sec.appendChild(mgBox);
        }
        sheet.appendChild(p3Sec);
        keySections.push({
          heading: p3Copy.heading,
          lines: model.pictureItems.map(function (item) { return item.word; })
        });
      } else if (!hp.pictures && model.picturesOn && manageWords.length) {
        var mgOnly = el('div', 'pc-pic-suppressed');
        mgOnly.setAttribute('data-vocab-pic-manage', 'true');
        mgOnly.appendChild(el('p', 'pc-pic-suppressed-title', 'Words without a picture (screen only \u2014 not printed):'));
        var mgOnlyList = el('ul', 'pc-pic-suppressed-list');
        manageWords.forEach(function (entry) {
          var row = el('li', 'pc-pic-suppressed-row');
          row.appendChild(el('span', 'pc-pic-suppressed-word', entry.word));
          row.appendChild(makePicActionsNode('vocab', entry.word, false, entry.suppressed));
          mgOnlyList.appendChild(row);
        });
        mgOnly.appendChild(mgOnlyList);
        sheet.appendChild(mgOnly);
      }

      appendSelfReflectionDom(sheet, model);
      appendBilingualFamilyDom(sheet, model);

      var creditLines = model.computeCredits();
      if (creditLines.length) {
        var foot = el('footer', 'pc-ws-credits');
        creditLines.forEach(function (line) { foot.appendChild(el('p', 'pc-credit', line)); });
        sheet.appendChild(foot);
      }

      var vFormBadge = wsFormBadgeLabel(model.form);
      var vFormSuffix = vFormBadge ? (' \u00b7 ' + vFormBadge) : '';
      if (model.answerKeyOn && keySections.length) {
        var keySec = el('section', 'pc-ws-key');
        keySec.setAttribute('aria-label', 'Teacher answer key');
        keySec.appendChild(el('p', 'pc-ws-key-banner', WS_KEY_NOTICE));
        keySec.appendChild(el('h3', 'pc-ws-section-title', 'Teacher Answer Key' + vFormSuffix));
        keySections.forEach(function (sec) {
          keySec.appendChild(el('h4', '', sec.heading));
          var ol = el('ol', 'pc-ws-key-list');
          sec.lines.forEach(function (line) { ol.appendChild(el('li', '', line)); });
          keySec.appendChild(ol);
        });
        sheet.appendChild(keySec);
      }
      return sheet;
    }
    function drawVocabWorksheet(drawOpts) {
      if (!vocabView || !vocabState) return;
      while (vocabNodes.sheets.firstChild) vocabNodes.sheets.removeChild(vocabNodes.sheets.firstChild);
      var model = normalizeVocabWorksheetModel(vocabCurrentInput(), {
        wordBank: vocabOptions.wordBank,
        pictures: vocabOptions.pictures,
        answerKey: vocabOptions.answerKey,
        syllables: vocabOptions.syllables
      });
      var hp = model.hiddenParts || Object.create(null);
      var hasBaseContent = model.allEntries.length > 0;
      var visiblePartCount = (!hp.matching && model.entries.length > 0 ? 1 : 0)
        + (!hp.cloze && model.clozeItems.length > 0 ? 1 : 0)
        + (!hp.pictures && model.pictureItems.length > 0 ? 1 : 0);
      var hasContent = model.entries.length > 0 && visiblePartCount > 0;
      vocabNodes.print.disabled = vocabBusy || !hasContent;
      if (vocabNodes.printKey) vocabNodes.printKey.disabled = vocabBusy || !hasContent;
      vocabNodes.download.disabled = vocabBusy || !hasContent;
      syncPageSizeStyle(model.pageSize);
      if (vocabNodes.docx) vocabNodes.docx.disabled = vocabBusy || !hasContent;
      if (vocabNodes.docxPack) vocabNodes.docxPack.disabled = vocabBusy || !hasContent;
      if (vocabNodes.findMissingPics) {
        var vMissing = (!vocabBusy && hasContent && vocabOptions.pictures && Array.isArray(model.missingPicWords)) ? model.missingPicWords : [];
        var vQueue = picturesQueueInfo(vMissing);
        if (vQueue.href) {
          vocabNodes.findMissingPics.href = vQueue.href;
          vocabNodes.findMissingPics.textContent = vQueue.count === 1
            ? 'Find a picture for 1 missing word'
            : 'Find pictures for ' + vQueue.count + ' missing words';
          vocabNodes.findMissingPics.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
          vocabNodes.findMissingPics.hidden = false;
        } else {
          vocabNodes.findMissingPics.href = 'packets-pictures.html';
          vocabNodes.findMissingPics.hidden = true;
        }
      }
      vocabNodes.options.hidden = !hasBaseContent;
      if (vocabNodes.customizer) vocabNodes.customizer.hidden = !hasBaseContent;
      if (vocabNodes.presets) vocabNodes.presets.hidden = !hasBaseContent;
      vocabNodes.tip.hidden = !hasBaseContent;
      vocabSyncPresetButtons();
      if (vocabCustomizer && hasBaseContent) {
        var vocabSecDefs = [
          {
            key: 'matching',
            defaultHeading: model.matchWords.length ? 'Part 1 \u2014 Match the Word to Its Meaning' : 'Part 1 \u2014 Write Each Meaning',
            defaultDirections: model.matchWords.length ? 'Write the letter of the matching meaning on the line next to each word.' : 'Write what each vocabulary word means on the line.'
          },
          {
            key: 'cloze',
            defaultHeading: 'Part 2 \u2014 Fill in the Blank',
            defaultDirections: model.wordBankOn
              ? 'Choose a word from the Word Bank to complete each sentence. Write the word on the line.'
              : 'Write the vocabulary word that best completes each sentence.'
          }
        ];
        if (model.pictureItems.length > 0 || vocabOptions.pictures) {
          vocabSecDefs.push({
            key: 'pictures',
            defaultHeading: 'Part 3 \u2014 Name the Picture',
            defaultDirections: 'Look at each picture. Write the matching vocabulary word on the line underneath.'
          });
        }
        vocabCustomizer.sync({
          defaultTitle: vocabState.title || 'Vocabulary Practice Worksheet',
          hasItemToggles: true,
          sections: vocabSecDefs,
          sharedSectionKey: 'words',
          sharedItems: model.allEntries.map(function (e) {
            var idxStr = String(e.origIndex);
            return {
              key: idxStr,
              origIndex: e.origIndex,
              label: e.word,
              editFields: [
                {
                  key: 'meaning:' + idxStr,
                  label: 'Part 1 meaning for "' + e.word + '"',
                  defaultValue: e.defaultMeaning || '',
                  placeholder: 'Meaning shown in Part 1'
                },
                {
                  key: 'cloze:' + idxStr,
                  label: 'Part 2 fill-in-the-blank sentence (use ___ for blank)',
                  defaultValue: e.defaultClozeText || '',
                  placeholder: 'Sentence with ___ for the blank'
                }
              ]
            };
          })
        }, drawOpts);
      }
      if (!hasBaseContent) {
        vocabNodes.said.textContent = TEXT.nothing;
        return;
      }
      if (!hasContent) {
        vocabNodes.said.textContent = 'All sections or words are currently hidden. Open Customize worksheet to show or restore them.';
        return;
      }
      if (vocabBusy) {
        vocabNodes.said.textContent = vocabNote;
        return;
      }
      var extra = (vocabNote ? ' ' + vocabNote : '') + (vocabOptions.syllables && vocabSyllableNote ? ' ' + vocabSyllableNote : '');
      vocabNodes.said.textContent = count(model.entries.length, 'word') + ', ' + count(visiblePartCount, 'part') + ' ready to print or download.' + extra;
      vocabNodes.sheets.appendChild(renderVocabWorksheetSheet(model));
    }
    function gatherVocabWorksheet(mine) {
      if (!vocabState) return Promise.resolve();
      var modelWords = normalizeVocabWorksheetModel(vocabState, { pictures: false }).words;
      var ownFn = typeof vocabState.own === 'function' ? vocabState.own : null;
      var ownP = ownFn && modelWords.length
        ? Promise.resolve().then(function () { return ownFn(modelWords); }).catch(function () { return null; })
        : Promise.resolve(vocabState.own && typeof vocabState.own === 'object' ? vocabState.own : null);
      return ownP.then(function (found) {
        if (mine !== vocabRun) return;
        vocabOwn = found;
        if (!vocabOptions.pictures || !modelWords.length) return;
        var syms = vocabState.symbols;
        var needs = !!syms && modelWords.some(function (word) {
          var entry = ownEntryFor(found, word);
          return !(entry && entry.picture) && (syms.has(word) || syms.has(String(word).toLowerCase()));
        });
        if (!needs || syms.ready() || typeof vocabState.loadPictures !== 'function') return;
        vocabBusy = true;
        vocabNote = fill(TEXT.getting, { mb: (Number(syms.bytes || 0) / 1e6).toFixed(1) });
        drawVocabWorksheet();
        return Promise.resolve().then(function () { return vocabState.loadPictures(); }).then(function (ready) { return !!ready; }, function () { return false; }).then(function (ready) {
          if (mine !== vocabRun) return;
          vocabBusy = false;
          vocabNote = ready ? '' : TEXT.gotNone;
        });
      });
    }
    function openVocabWorksheet(given, opts) {
      if (!vocabView) buildVocabWorksheetView();
      if (view && !view.hidden) { run++; view.hidden = true; }
      if (wsView && !wsView.hidden) { wsRun++; wsView.hidden = true; }
      if (raView && !raView.hidden) { raRun++; raView.hidden = true; }
      if (audioView && !audioView.hidden) { stopAudioPlayback(); audioView.hidden = true; }
      if (diView && !diView.hidden) diView.hidden = true;
      var mine = ++vocabRun;
      var s = Array.isArray(given) ? { entries: given } : (given || {});
      var o = opts && typeof opts === 'object' ? opts : {};
      var defaultMatcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher)) || null;
      var baseTitle = String(o.title || s.title || 'Vocabulary Practice Worksheet').trim();
      vocabState = Object.assign({}, s, {
        title: baseTitle,
        symbols: o.symbols !== undefined ? o.symbols : (s.symbols || null),
        matcher: o.matcher !== undefined ? o.matcher : (s.matcher !== undefined ? s.matcher : defaultMatcher),
        loadPictures: o.loadPictures || s.loadPictures || null,
        own: o.own !== undefined ? o.own : (s.own || null),
        creditLine: typeof o.creditLine === 'function' ? o.creditLine
          : (typeof s.creditLine === 'function' ? s.creditLine : root && root.AlloPacketMyWords && root.AlloPacketMyWords.creditLine)
      });
      vocabCustom = wsExtractCustom(s, o, baseTitle);
      if (vocabCustomizer) {
        vocabCustomizer.details.open = false;
        vocabCustomizer.resetTemplatesUi();
      }
      vocabOwn = typeof vocabState.own === 'object' && typeof vocabState.own !== 'function' ? vocabState.own : null;
      vocabBusy = false; vocabNote = ''; vocabSyllableNote = '';
      var initPreset = String(o.preset || s.preset || '').trim().toLowerCase();
      vocabOptions.wordBank = o.wordBank !== undefined ? !!o.wordBank
        : (o.showWordBank !== undefined ? !!o.showWordBank
          : (s.wordBank !== undefined ? !!s.wordBank : (initPreset === 'independent' ? false : true)));
      vocabOptions.pictures = o.pictures !== undefined ? !!o.pictures
        : (o.showPictures !== undefined ? !!o.showPictures
          : (s.pictures !== undefined ? !!s.pictures : true));
      vocabOptions.answerKey = o.answerKey !== undefined ? !!o.answerKey
        : (o.includeAnswerKey !== undefined ? !!o.includeAnswerKey : true);
      vocabOptions.syllables = o.syllables !== undefined ? !!o.syllables
        : (o.showSyllables !== undefined ? !!o.showSyllables
          : (s.syllables !== undefined && typeof s.syllables === 'boolean' ? s.syllables : (initPreset === 'scaffolded')));
      if (vocabNodes.wordBankBox) vocabNodes.wordBankBox.checked = vocabOptions.wordBank;
      if (vocabNodes.picturesBox) vocabNodes.picturesBox.checked = vocabOptions.pictures;
      if (vocabNodes.answerKeyBox) vocabNodes.answerKeyBox.checked = vocabOptions.answerKey;
      if (vocabNodes.syllablesBox) vocabNodes.syllablesBox.checked = vocabOptions.syllables;
      if (vocabNodes.audioBtn) {
        var hasVocabClips = !!(vocabState && (
          (vocabState.wordClips && Object.keys(vocabState.wordClips).length)
          || (vocabState.clips && Object.keys(vocabState.clips).length)
          || (vocabState.meaningClips && Object.keys(vocabState.meaningClips).length)
          || (vocabState.lesson && vocabState.lesson.audio && Object.keys(vocabState.lesson.audio).length)
        ));
        vocabNodes.audioBtn.hidden = !hasVocabClips;
      }
      vocabSyncOptionClasses();
      vocabSyncPresetButtons();
      if (vocabOptions.syllables) ensureSyllablesLoaded();
      vocabOpener = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : vocabOpener;
      vocabView.hidden = false;
      if (!docEscBound && doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('keydown', onDocKeyDown);
        docEscBound = true;
      }
      doc.body.classList.add('pc-on');
      drawVocabWorksheet();
      if (typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      vocabNodes.heading.focus();
      return gatherVocabWorksheet(mine).then(function () { if (mine === vocabRun) { vocabBusy = false; drawVocabWorksheet(); } });
    }
    function closeVocabWorksheet() {
      if (!vocabView || vocabView.hidden) return;
      vocabRun++;
      vocabView.hidden = true;
      if (docEscBound && doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onDocKeyDown);
        docEscBound = false;
      }
      doc.body.classList.remove('pc-on');
      syncPageSizeStyle('');
      while (vocabNodes.sheets.firstChild) vocabNodes.sheets.removeChild(vocabNodes.sheets.firstChild);
      if (vocabOpener && typeof vocabOpener.focus === 'function' && doc.contains(vocabOpener)) vocabOpener.focus();
    }
    function wireVocabWorksheet(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.hidden = false;
      button.addEventListener('click', function () { vocabOpener = button; openVocabWorksheet(getState()); });
      return true;
    }

    // -------------------------------------------------------------------------
    // Read-Along Interactive Worksheet Preview & Customizer (pure DOM)
    // -------------------------------------------------------------------------
    function raAppendFormattedText(parent, rawText, model) {
      var withSyl = raApplySyllables(rawText, model.lang, model.showSyllables, model.syllableLookup);
      if (!model.showBold) {
        parent.appendChild(doc.createTextNode(withSyl));
        return;
      }
      var re = /[A-Za-z\u00C0-\u024F\u00b7]+/g, m, last = 0;
      while ((m = re.exec(withSyl))) {
        if (m.index > last) parent.appendChild(doc.createTextNode(withSyl.slice(last, m.index)));
        var tok = m[0];
        var plainLen = tok.replace(/\u00b7/g, '').length;
        if (plainLen < 2) {
          parent.appendChild(doc.createTextNode(tok));
        } else {
          var targetLetters = plainLen <= 3 ? Math.max(1, plainLen - 1) : Math.ceil(plainLen * 0.45);
          var seen = 0, cutIdx = 0;
          for (var ci = 0; ci < tok.length; ci++) {
            if (tok.charAt(ci) !== '\u00b7') seen++;
            cutIdx = ci + 1;
            if (seen >= targetLetters) break;
          }
          parent.appendChild(el('strong', '', tok.slice(0, cutIdx)));
          if (cutIdx < tok.length) parent.appendChild(doc.createTextNode(tok.slice(cutIdx)));
        }
        last = m.index + tok.length;
      }
      if (last < withSyl.length) parent.appendChild(doc.createTextNode(withSyl.slice(last)));
    }
    function raSyncOptionClasses() {
      if (!raView) return;
      Array.prototype.forEach.call(raView.querySelectorAll('.pc-radio input'), function (input) {
        if (input.parentNode) input.parentNode.classList.toggle('is-on', !!input.checked);
      });
    }
    function raHasClips(st) {
      if (!st || typeof st !== 'object') return false;
      if (st.clips && typeof st.clips === 'object' && Object.keys(st.clips).length > 0) return true;
      if (Array.isArray(st.customSupports) && st.customSupports.some(function (s) { return !!(s && (s.audioUri || s.audio)); })) return true;
      if (Array.isArray(st.questions) && st.questions.some(function (q) { return !!(q && (q.audioUri || q.audio)); })) return true;
      return false;
    }
    function raCurrentInput() {
      if (!raState) return {};
      var c = wsCloneCustom(raCustom);
      return Object.assign({}, raState, {
        title: c.title || raState.title,
        subtitle: c.subtitle,
        headerFields: c.headerFields,
        density: c.density,
        fontFamily: c.fontFamily,
        pageSize: c.pageSize,
        bilingualLang: c.bilingualLang,
        selfReflection: !!c.selfReflection,
        hiddenSections: c.hiddenSections,
        hiddenParts: c.hiddenSections,
        hiddenItems: c.hiddenItems,
        sectionOverrides: c.sectionOverrides,
        itemOrder: c.itemOrder,
        itemTextOverrides: c.itemTextOverrides,
        custom: c,
        showSyllables: raOptions.syllables,
        showBold: raOptions.bold,
        showSupports: raOptions.supports,
        includeAnswerKey: raOptions.answerKey,
        answerKey: raOptions.answerKey,
        writeLines: raOptions.writeLines
      });
    }
    function buildReadAlongDocxModel(model) {
      var hp = model.hiddenParts || Object.create(null);
      return {
        title: model.title,
        subtitle: model.subtitle,
        mode: model.mode || 'practice',
        headerFields: model.headerFields,
        density: model.density,
        fontFamily: wsDocxFontName(model.fontFamily),
        pageSize: wsNormalizePageSize(model.pageSize),
        bilingualLang: model.bilingualLang || '',
        homeLanguages: Array.isArray(model.homeLanguages) ? model.homeLanguages.slice() : [],
        bilingual: model.bilingual || null,
        bilingualGlossary: model.bilingualGlossary || null,
        workedExamples: Array.isArray(model.workedExamples) && model.workedExamples.length ? model.workedExamples : undefined,
        selfReflection: !!model.selfReflection,
        lang: model.lang,
        isRtl: model.isRtl,
        syllablesOn: !!model.showSyllables,
        showSyllables: !!model.showSyllables,
        syllablesSrc: model.syllableLookup || null,
        boldStart: !!model.showBold,
        showBold: !!model.showBold,
        showSupports: !!model.showSupports,
        passageDirections: raDefaultPassageDirections(model),
        paragraphs: hp.passage ? [] : model.paragraphs,
        customSupports: (hp.supports || !model.showSupports) ? [] : (model.customSupports || []).map(function (sup) {
          return Object.assign({}, sup);
        }),
        matchWords: hp.matching ? [] : model.matchWords,
        matchDefs: hp.matching ? [] : model.matchDefs,
        questions: hp.writing ? [] : model.questions,
        writeLines: hp.writing ? 0 : model.writeLines,
        answerKeyOn: model.answerKeyOn,
        hiddenParts: hp,
        sectionOverrides: model.sectionOverrides
      };
    }
    function downloadReadAlongWorksheetHtml() {
      if (!raState) return;
      var input = raCurrentInput();
      var model = buildReadAlongWorksheetModel(input);
      var html = buildReadAlongWorksheetHtmlFromModel(model);
      if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') return;
      var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
      var url = win.URL.createObjectURL(blob);
      var link = doc.createElement('a');
      link.href = url;
      link.download = wsSlug(model.title || 'read-along') + '-read-along-worksheet.' + 'html';
      link.hidden = true;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      if (raNodes.said) raNodes.said.textContent = 'Downloaded standalone HTML read-along worksheet.';
    }
    function downloadReadAlongWorksheetDocx() {
      if (!raState) return Promise.resolve(false);
      var input = raCurrentInput();
      var model = buildReadAlongWorksheetModel(input);
      var docModel = buildReadAlongDocxModel(model);
      if (raNodes.said) raNodes.said.textContent = 'Preparing Word document (.docx)...';
      return ensureDocx().then(function (docx) {
        if (!docx || typeof docx.buildReadAlongDocx !== 'function' || typeof docx.downloadDocx !== 'function') {
          if (raNodes.said) raNodes.said.textContent = 'Word export could not load right now. Try Download HTML worksheet instead.';
          return false;
        }
        return prepareDocxModelAsync(docx, docModel).then(function (prepared) {
          try {
            var res = docx.buildReadAlongDocx(prepared, {
              filename: wsSlug(model.title || 'read-along') + '-read-along-worksheet' + DOCX_EXT
            });
            docx.downloadDocx(res, win, doc);
            if (raNodes.said) raNodes.said.textContent = 'Downloaded Word document (.docx).';
            return true;
          } catch (_) {
            if (raNodes.said) raNodes.said.textContent = 'Could not build the Word document right now.';
            return false;
          }
        });
      });
    }
    function downloadReadAlongDocxPack() {
      if (!raState) return Promise.resolve(false);
      var input = raCurrentInput();
      var scaffModel = buildReadAlongWorksheetModel(input, {
        showSyllables: true,
        showBold: true,
        showSupports: true,
        answerKey: false
      });
      if (!scaffModel.paragraphs.length) return Promise.resolve(false);
      var indepModel = buildReadAlongWorksheetModel(input, {
        showSyllables: false,
        showBold: false,
        showSupports: false,
        answerKey: false,
        workedExamples: false
      });
      var keyModel = buildReadAlongWorksheetModel(input, {
        showSyllables: raOptions.syllables,
        showBold: raOptions.bold,
        showSupports: raOptions.supports,
        answerKey: true,
        writeLines: raOptions.writeLines
      });
      var scaffDoc = buildReadAlongDocxModel(scaffModel);
      var indepDoc = buildReadAlongDocxModel(indepModel);
      var keyDoc = buildReadAlongDocxModel(keyModel);
      keyDoc.title = (keyModel.title || 'Read-Along Worksheet') + ' \u2014 Teacher Answer Key';
      var scorePlan = buildReadAlongAudioPlan(input, { showSupports: raOptions.supports });
      if (raNodes.said) raNodes.said.textContent = 'Preparing editable print pack (4 Word files)...';
      return Promise.all([ensureZip(), ensureDocx()]).then(function (loaded) {
        var zipLib = loaded[0];
        var docx = loaded[1];
        if (!zipLib || typeof zipLib.create !== 'function' || !docx || typeof docx.buildReadAlongDocx !== 'function' || typeof docx.buildScoringSheetDocx !== 'function') {
          if (raNodes.said) raNodes.said.textContent = 'Editable print pack could not load right now. Try Download Word (.docx) instead.';
          return false;
        }
        return prepareDocxModelAsync(docx, scaffDoc).then(function (preparedScaff) {
          try {
            var uriMap = collectImageUriMap(scaffDoc, preparedScaff);
            applyImageUriMap(indepDoc, uriMap);
            applyImageUriMap(keyDoc, uriMap);
            var f1 = '01-Worksheet-Scaffolded' + DOCX_EXT;
            var f2 = '02-Worksheet-Independent' + DOCX_EXT;
            var f3 = '03-Teacher-Answer-Key' + DOCX_EXT;
            var f4 = '04-Teacher-Scoring-Sheet' + DOCX_EXT;
            var d1 = docx.buildReadAlongDocx(preparedScaff, { zip: zipLib, filename: f1 });
            var d2 = docx.buildReadAlongDocx(indepDoc, { zip: zipLib, filename: f2 });
            var d3 = docx.buildReadAlongDocx(keyDoc, { zip: zipLib, filename: f3 });
            var d4 = docx.buildScoringSheetDocx(scorePlan, {
              zip: zipLib,
              filename: f4,
              fontFamily: scaffDoc && scaffDoc.fontFamily ? scaffDoc.fontFamily : undefined,
              pageSize: scaffDoc && scaffDoc.pageSize ? scaffDoc.pageSize : undefined,
              slow: audioOpts.slow,
              autoSec: audioOpts.autoSec,
              gapMs: audioOpts.gapMs,
              dirMode: audioOpts.dirMode
            });
            var packZip = zipLib.create();
            packZip.add(f1, d1.bytes);
            packZip.add(f2, d2.bytes);
            packZip.add(f3, d3.bytes);
            packZip.add(f4, d4.bytes);
            var ok = downloadZipBlob(packZip.finish(), wsSlug(scaffModel.title || 'read-along') + '-editable-print-pack' + ZIP_EXT);
            if (raNodes.said) raNodes.said.textContent = ok ? 'Downloaded editable print pack (4 Word files in .zip).' : 'File download is not available in this browser.';
            return ok;
          } catch (_) {
            if (raNodes.said) raNodes.said.textContent = 'Could not build the editable print pack right now.';
            return false;
          }
        });
      });
    }
    function buildReadAlongWorksheetView() {
      raView = el('div', 'pc pc-ws-view pc-ra-view');
      raView.id = 'print-read-along-worksheet-view';
      raView.hidden = true;
      var bar = el('div', 'pc-bar');
      raNodes.heading = el('h1', '', 'Read-along worksheet');
      raNodes.heading.id = 'pc-ra-heading';
      raNodes.heading.tabIndex = -1;
      raView.setAttribute('role', 'region');
      raView.setAttribute('aria-labelledby', 'pc-ra-heading');
      bar.appendChild(raNodes.heading);
      raNodes.said = el('p', 'pc-said');
      raNodes.said.setAttribute('role', 'status');
      bar.appendChild(raNodes.said);

      var actions = el('p', 'pc-actions');
      raNodes.print = el('button', 'btn btn-primary', TEXT.print);
      raNodes.print.type = 'button';
      raNodes.print.addEventListener('click', function () { if (raState) win.print(); });
      raNodes.printKey = el('button', 'btn', 'Print Teacher Key');
      raNodes.printKey.type = 'button';
      raNodes.printKey.id = 'pc-ra-print-key';
      raNodes.printKey.setAttribute('data-ws-print-key', 'true');
      raNodes.printKey.addEventListener('click', function () {
        if (!raState) return;
        var keyHtml = buildReadAlongTeacherKeyHtml(raCurrentInput());
        openTeacherKeyPrintWindow(keyHtml, raNodes.said);
      });
      raNodes.download = el('button', 'btn', 'Download HTML worksheet');
      raNodes.download.type = 'button';
      raNodes.download.addEventListener('click', downloadReadAlongWorksheetHtml);
      raNodes.docx = el('button', 'btn', 'Download Word (.docx)');
      raNodes.docx.type = 'button';
      raNodes.docx.id = 'pc-ra-docx';
      raNodes.docx.addEventListener('click', downloadReadAlongWorksheetDocx);
      raNodes.docxPack = el('button', 'btn', 'Editable print pack (.zip)');
      raNodes.docxPack.type = 'button';
      raNodes.docxPack.id = 'pc-ra-docx-pack';
      raNodes.docxPack.addEventListener('click', downloadReadAlongDocxPack);
      raNodes.audioBtn = el('button', 'btn', 'Worksheet audio player');
      raNodes.audioBtn.type = 'button';
      raNodes.audioBtn.hidden = true;
      raNodes.audioBtn.addEventListener('click', function () {
        if (!raState) return;
        audioOpener = raOpener || raNodes.audioBtn;
        openReadAlongAudio(raCurrentInput());
      });
      raNodes.back = el('button', 'btn', TEXT.back);
      raNodes.back.type = 'button';
      raNodes.back.addEventListener('click', closeReadAlongWorksheet);
      actions.appendChild(raNodes.print);
      actions.appendChild(raNodes.printKey);
      actions.appendChild(raNodes.download);
      actions.appendChild(raNodes.docx);
      actions.appendChild(raNodes.docxPack);
      actions.appendChild(raNodes.audioBtn);
      actions.appendChild(raNodes.back);
      bar.appendChild(actions);

      raNodes.tip = el('p', 'pc-hint', TEXT.tip);
      bar.appendChild(raNodes.tip);

      raNodes.options = el('details', 'pc-options');
      raNodes.options.appendChild(el('summary', '', 'Worksheet options'));
      var optBody = el('div', 'pc-options-body');
      var makeRaToggle = function (id, labelText, key, onToggle) {
        var wrap = el('label', 'radio pc-radio pc-check'), box = el('input');
        box.type = 'checkbox'; box.id = id; box.checked = !!raOptions[key];
        wrap.classList.toggle('is-on', box.checked);
        box.addEventListener('change', function () {
          raOptions[key] = !!box.checked;
          raSyncOptionClasses();
          if (typeof onToggle === 'function') onToggle(box.checked);
          else drawReadAlongWorksheet({ keepStructure: true });
        });
        wrap.appendChild(box);
        wrap.appendChild(el('span', '', labelText));
        raNodes[key + 'Box'] = box;
        raNodes[key + 'Wrap'] = wrap;
        optBody.appendChild(wrap);
      };
      makeRaToggle('pc-ra-syllables', TEXT.syllables, 'syllables', function (checked) {
        raSyllableNote = '';
        if (checked && (!raState || raCleanLang(raState.lang || 'en') === 'en')) ensureSyllablesLoaded();
        drawReadAlongWorksheet({ keepStructure: true });
      });
      makeRaToggle('pc-ra-bold', 'Bold word starts', 'bold');
      makeRaToggle('pc-ra-supports', 'Include reading notes', 'supports', function () {
        drawReadAlongWorksheet();
      });
      makeRaToggle('pc-ra-answer-key', 'Include teacher answer key', 'answerKey');

      var linesRow = el('div', 'pc-ra-opt-row');
      var linesField = el('div', 'pc-ra-opt-field');
      var linesLbl = el('label', '', 'Writing lines (when no questions)');
      linesLbl.htmlFor = 'pc-ra-write-lines';
      var linesSel = el('select', 'pc-ra-opt-select');
      linesSel.id = 'pc-ra-write-lines';
      [['3', '3 writing lines'], ['5', '5 writing lines (default)'], ['8', '8 writing lines']].forEach(function (pair) {
        var o = el('option', '', pair[1]);
        o.value = pair[0];
        if (Number(pair[0]) === raOptions.writeLines) o.selected = true;
        linesSel.appendChild(o);
      });
      linesSel.addEventListener('change', function () {
        raOptions.writeLines = raNormalizeWriteLines(linesSel.value);
        drawReadAlongWorksheet({ keepStructure: true });
      });
      linesField.appendChild(linesLbl);
      linesField.appendChild(linesSel);
      linesRow.appendChild(linesField);
      raNodes.writeLinesSelect = linesSel;
      raNodes.writeLinesRow = linesRow;
      optBody.appendChild(linesRow);

      raNodes.options.appendChild(optBody);
      bar.appendChild(raNodes.options);

      raCustomizer = createCustomizerUi('ra', 'read-along', function () { return raCustom; }, {
        onUpdate: function (opts) { drawReadAlongWorksheet(opts); },
        onReset: function () {
          raCustom = wsCreateDefaultCustom(raState ? raState.title : 'Read along');
          drawReadAlongWorksheet();
        },
        getDefaultTitle: function () { return raState ? raState.title : 'Read along'; },
        getOptions: function () {
          return { syllables: !!raOptions.syllables, bold: !!raOptions.bold, supports: !!raOptions.supports, answerKey: !!raOptions.answerKey, writeLines: raOptions.writeLines };
        },
        onApplyOptions: function (o) {
          var opts = o && typeof o === 'object' ? o : {};
          if (typeof opts.syllables === 'boolean') {
            raOptions.syllables = opts.syllables;
            if (raNodes.syllablesBox) raNodes.syllablesBox.checked = raOptions.syllables;
            raSyllableNote = '';
            if (raOptions.syllables && (!raState || raCleanLang(raState.lang || 'en') === 'en')) ensureSyllablesLoaded();
          }
          if (typeof opts.bold === 'boolean') {
            raOptions.bold = opts.bold;
            if (raNodes.boldBox) raNodes.boldBox.checked = raOptions.bold;
          }
          if (typeof opts.supports === 'boolean') {
            raOptions.supports = opts.supports;
            if (raNodes.supportsBox) raNodes.supportsBox.checked = raOptions.supports;
          }
          if (typeof opts.answerKey === 'boolean') {
            raOptions.answerKey = opts.answerKey;
            if (raNodes.answerKeyBox) raNodes.answerKeyBox.checked = raOptions.answerKey;
          }
          if (opts.writeLines !== undefined) {
            raOptions.writeLines = raNormalizeWriteLines(opts.writeLines);
            if (raNodes.writeLinesSelect) raNodes.writeLinesSelect.value = String(raOptions.writeLines);
          }
          raSyncOptionClasses();
          return null;
        }
      });
      raNodes.customizer = raCustomizer.details;
      bar.appendChild(raCustomizer.details);

      raView.appendChild(bar);
      raNodes.sheets = el('div', 'pc-sheets');
      raView.appendChild(raNodes.sheets);
      doc.body.appendChild(raView);
    }
    function renderReadAlongWorksheetSheet(model) {
      var fontId = wsNormalizeFontFamily(model.fontFamily);
      var pageSz = wsNormalizePageSize(model.pageSize);
      var sheet = el('section', 'pc-sheet pc-ws-sheet pc-ra-sheet pc-density-' + (model.density || 'standard') + ' pc-font-' + fontId);
      sheet.setAttribute('data-density', model.density || 'standard');
      sheet.setAttribute('data-font-family', fontId);
      sheet.setAttribute('data-page-size', pageSz);
      sheet.setAttribute('aria-label', model.title);
      if (model.isRtl) sheet.setAttribute('dir', 'rtl');
      var header = el('header', 'pc-ws-header');
      appendWorksheetHeaderDom(header, model);
      sheet.appendChild(header);
      appendBilingualHeaderDom(sheet, model);
      appendBilingualGlossaryDom(sheet, model);
      appendWorkedExamplesDom(sheet, model);

      var hp = model.hiddenParts || Object.create(null);
      var ov = model.sectionOverrides || Object.create(null);
      var keySections = [];

      // Part 1 — Read the Passage
      if (!hp.passage) {
        var p1Copy = wsApplySectionCopy(ov, 'passage', null, 'Part 1 \u2014 Read the Passage', raDefaultPassageDirections(model));
        var p1Sec = el('section', 'pc-ws-section');
        p1Sec.setAttribute('data-ra-part', 'passage');
        var p1Head = el('div', 'pc-ws-section-head');
        p1Head.appendChild(el('h3', 'pc-ws-section-title', p1Copy.heading));
        if (p1Copy.directions) p1Head.appendChild(el('p', 'pc-ws-directions', p1Copy.directions));
        p1Sec.appendChild(p1Head);
        var passBox = el('div', 'pc-ra-passage');
        if (model.isRtl) passBox.setAttribute('dir', 'rtl');
        if (model.paragraphs.length) {
          model.paragraphs.forEach(function (pg) {
            var node = pg.heading ? el('h4', 'pc-ra-subhead') : el('p', 'pc-ra-para');
            raAppendFormattedText(node, pg.text, model);
            passBox.appendChild(node);
          });
        } else {
          passBox.appendChild(el('p', 'pc-ra-para', ''));
        }
        p1Sec.appendChild(passBox);
        sheet.appendChild(p1Sec);
      }

      // Part 2 — Reading Notes & Visual Supports
      if (!hp.supports && model.showSupports && model.customSupports.length) {
        var p2Copy = wsApplySectionCopy(ov, 'supports', null, 'Part 2 \u2014 Reading Notes & Visual Supports', 'Use these notes and pictures to help you understand the passage.');
        var p2Sec = el('section', 'pc-ws-section');
        p2Sec.setAttribute('data-ra-part', 'supports');
        var p2Head = el('div', 'pc-ws-section-head');
        p2Head.appendChild(el('h3', 'pc-ws-section-title', p2Copy.heading));
        if (p2Copy.directions) p2Head.appendChild(el('p', 'pc-ws-directions', p2Copy.directions));
        p2Sec.appendChild(p2Head);
        var sList = el('ul', 'pc-ra-sup-list');
        model.customSupports.forEach(function (sup) {
          var li = el('li', 'pc-ra-sup-item');
          if (sup.imgUri) {
            var img = el('img', 'pc-ra-sup-img');
            img.src = sup.imgUri;
            img.alt = sup.alt || sup.quote || 'Support picture';
            img.decoding = 'sync';
            li.appendChild(img);
          }
          var body = el('div', 'pc-ra-sup-body');
          var lbl = sup.quote
            ? sup.quote + (sup.line != null ? ' (sentence ' + (sup.line + 1) + ')' : '')
            : (sup.line != null ? 'Sentence ' + (sup.line + 1) : 'Note');
          body.appendChild(el('strong', 'pc-ra-sup-quote', lbl + ': '));
          body.appendChild(el('span', '', sup.text));
          li.appendChild(body);
          sList.appendChild(li);
        });
        p2Sec.appendChild(sList);
        sheet.appendChild(p2Sec);
      }

      // Part 3 — Match the Key Words
      if (!hp.matching && model.matchWords.length) {
        var p3Copy = wsApplySectionCopy(ov, 'matching', null, 'Part 3 \u2014 Match the Key Words', 'Write the letter of the matching meaning on the line next to each word.');
        var p3Sec = el('section', 'pc-ws-section');
        p3Sec.setAttribute('data-ra-part', 'matching');
        var p3Head = el('div', 'pc-ws-section-head');
        p3Head.appendChild(el('h3', 'pc-ws-section-title', p3Copy.heading));
        if (p3Copy.directions) p3Head.appendChild(el('p', 'pc-ws-directions', p3Copy.directions));
        p3Sec.appendChild(p3Head);
        var grid = el('div', 'pc-vocab-match-grid');
        var wList = el('ol', 'pc-vocab-match-words');
        var raDomGloss = wsMatchTermLookup(model);
        model.matchWords.forEach(function (item) {
          var li = el('li', 'pc-vocab-match-word');
          li.appendChild(el('span', 'pc-ws-num', item.num + '.'));
          var blank = el('span', 'pc-vocab-match-blank');
          blank.setAttribute('aria-label', 'letter blank');
          li.appendChild(blank);
          if (wsMatchBiPairs(raDomGloss, item.word)) {
            var col = el('span', 'pc-vocab-match-word-col');
            col.appendChild(el('span', 'pc-ws-word', item.word));
            appendMatchBiDom(col, raDomGloss, item.word);
            li.appendChild(col);
          } else {
            li.appendChild(el('span', 'pc-ws-word', item.word));
          }
          wList.appendChild(li);
        });
        var dList = el('ol', 'pc-vocab-match-defs');
        model.matchDefs.forEach(function (def) {
          var li = el('li', 'pc-vocab-match-def');
          li.appendChild(el('span', 'pc-vocab-match-letter', def.letter + '.'));
          li.appendChild(el('span', '', def.meaning));
          dList.appendChild(li);
        });
        grid.appendChild(wList);
        grid.appendChild(dList);
        p3Sec.appendChild(grid);
        sheet.appendChild(p3Sec);
        keySections.push({
          heading: p3Copy.heading,
          lines: model.matchWords.map(function (it) { return it.word + ' \u2014 ' + it.answerLetter + ' (' + it.meaning + ')'; })
        });
      }

      // Part 4 — Comprehension Questions or Write About What You Read
      if (!hp.writing) {
        var p4Sec = el('section', 'pc-ws-section');
        p4Sec.setAttribute('data-ra-part', 'writing');
        var p4Head = el('div', 'pc-ws-section-head');
        if (model.questions.length) {
          var p4CopyQ = wsApplySectionCopy(ov, 'writing', null, 'Part 4 \u2014 Check Your Understanding', 'Answer each question below about what you read.');
          p4Head.appendChild(el('h3', 'pc-ws-section-title', p4CopyQ.heading));
          if (p4CopyQ.directions) p4Head.appendChild(el('p', 'pc-ws-directions', p4CopyQ.directions));
          p4Sec.appendChild(p4Head);
          var qList = el('ol', 'pc-ra-check-list');
          model.questions.forEach(function (q, idx) {
            var n = idx + 1;
            var li = el('li', 'pc-ra-check-item');
            var promptEl = el('p', 'pc-ra-check-prompt');
            promptEl.appendChild(el('strong', '', n + '. '));
            promptEl.appendChild(doc.createTextNode(q.prompt));
            li.appendChild(promptEl);
            if ((q.kind === 'mc' || q.kind === 'tf') && q.choices && q.choices.length) {
              var ul = el('ul', 'pc-ra-mc-choices');
              q.choices.forEach(function (c, ci) {
                var cLi = el('li', 'pc-ra-mc-choice');
                var bx = el('span', 'pc-ra-mc-box');
                bx.setAttribute('aria-hidden', 'true');
                cLi.appendChild(bx);
                cLi.appendChild(el('span', 'pc-vocab-match-letter', vocabLetterLabel(ci) + '.'));
                cLi.appendChild(el('span', '', c));
                ul.appendChild(cLi);
              });
              li.appendChild(ul);
            } else if (q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 2) {
              var oUl = el('ul', 'pc-ra-mc-choices');
              var ord = Array.isArray(q.displayOrder) && q.displayOrder.length === q.events.length ? q.displayOrder : q.events.map(function (_, ei) { return ei; });
              ord.forEach(function (evIdx) {
                var oLi = el('li', 'pc-ra-mc-choice');
                oLi.appendChild(el('span', 'pc-vocab-match-letter', '_____'));
                oLi.appendChild(el('span', '', q.events[evIdx] || ''));
                oUl.appendChild(oLi);
              });
              li.appendChild(oUl);
            } else {
              var wWrap = el('div', 'pc-ra-write-lines');
              wWrap.appendChild(el('div', 'pc-ra-write-line'));
              wWrap.appendChild(el('div', 'pc-ra-write-line'));
              li.appendChild(wWrap);
            }
            qList.appendChild(li);
          });
          p4Sec.appendChild(qList);
          keySections.push({
            heading: p4CopyQ.heading,
            lines: model.questions.map(function (q) {
              if ((q.kind === 'mc' || q.kind === 'tf') && q.choices && q.choices.length) {
                return q.prompt + ' \u2014 ' + vocabLetterLabel(q.answer) + '. ' + (q.choices[q.answer] || '');
              }
              if (q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 2) {
                return q.prompt + ' \u2014 ' + q.events.map(function (ev, ei) { return (ei + 1) + '. ' + ev; }).join(' \u2192 ');
              }
              return q.prompt + ' \u2014 Open response (answers will vary)';
            })
          });
        } else {
          var p4CopyW = wsApplySectionCopy(ov, 'writing', null, 'Part 4 \u2014 Write About What You Read', 'Write a summary, main idea, or response about the passage on the lines below.');
          p4Head.appendChild(el('h3', 'pc-ws-section-title', p4CopyW.heading));
          if (p4CopyW.directions) p4Head.appendChild(el('p', 'pc-ws-directions', p4CopyW.directions));
          p4Sec.appendChild(p4Head);
          var linesBox = el('div', 'pc-ra-write-lines');
          for (var wi = 0; wi < model.writeLines; wi++) linesBox.appendChild(el('div', 'pc-ra-write-line'));
          p4Sec.appendChild(linesBox);
        }
        sheet.appendChild(p4Sec);
      }

      appendSelfReflectionDom(sheet, model);
      appendBilingualFamilyDom(sheet, model);

      if (model.answerKeyOn && keySections.length) {
        var keySec = el('section', 'pc-ws-key');
        keySec.setAttribute('data-answer-key', 'true');
        keySec.setAttribute('aria-label', 'Teacher answer key');
        keySec.appendChild(el('p', 'pc-ws-key-banner', WS_KEY_NOTICE));
        keySec.appendChild(el('h3', 'pc-ws-section-title', 'Teacher Answer Key'));
        keySections.forEach(function (sec) {
          keySec.appendChild(el('h4', '', sec.heading));
          var ol = el('ol', 'pc-ws-key-list');
          sec.lines.forEach(function (line) { ol.appendChild(el('li', '', line)); });
          keySec.appendChild(ol);
        });
        sheet.appendChild(keySec);
      }

      return sheet;
    }
    function drawReadAlongWorksheet(drawOpts) {
      if (!raView || !raState) return;
      while (raNodes.sheets.firstChild) raNodes.sheets.removeChild(raNodes.sheets.firstChild);
      var model = buildReadAlongWorksheetModel(raCurrentInput());
      var hp = model.hiddenParts || Object.create(null);
      var hasBaseContent = model.paragraphs.length > 0;
      var visibleParts = (!hp.passage ? 1 : 0)
        + (!hp.supports && model.showSupports && model.customSupports.length ? 1 : 0)
        + (!hp.matching && model.matchWords.length ? 1 : 0)
        + (!hp.writing ? 1 : 0);
      var hasContent = hasBaseContent && visibleParts > 0;

      raNodes.print.disabled = !hasContent;
      if (raNodes.printKey) raNodes.printKey.disabled = !hasContent;
      raNodes.download.disabled = !hasContent;
      syncPageSizeStyle(model.pageSize);
      if (raNodes.docx) raNodes.docx.disabled = !hasContent;
      if (raNodes.docxPack) raNodes.docxPack.disabled = !hasContent;
      if (raNodes.audioBtn) raNodes.audioBtn.hidden = !(hasContent && raHasClips(raState));
      if (raNodes.supportsWrap) raNodes.supportsWrap.hidden = model.allSupports.length === 0;
      if (raNodes.writeLinesRow) raNodes.writeLinesRow.hidden = model.questions.length > 0;
      raNodes.options.hidden = !hasBaseContent;
      if (raNodes.customizer) raNodes.customizer.hidden = !hasBaseContent;
      raNodes.tip.hidden = !hasBaseContent;

      if (raCustomizer && hasBaseContent) {
        var raSecDefs = [
          {
            key: 'passage',
            defaultHeading: 'Part 1 \u2014 Read the Passage',
            defaultDirections: raDefaultPassageDirections(model)
          }
        ];
        if (model.allSupports.length > 0 && model.showSupports) {
          raSecDefs.push({
            key: 'supports',
            defaultHeading: 'Part 2 \u2014 Reading Notes & Visual Supports',
            defaultDirections: 'Use these notes and pictures to help you understand the passage.'
          });
        }
        if (model.matchWords.length > 0) {
          raSecDefs.push({
            key: 'matching',
            defaultHeading: 'Part 3 \u2014 Match the Key Words',
            defaultDirections: 'Write the letter of the matching meaning on the line next to each word.'
          });
        }
        raSecDefs.push({
          key: 'writing',
          defaultHeading: model.allQuestions.length ? 'Part 4 \u2014 Check Your Understanding' : 'Part 4 \u2014 Write About What You Read',
          defaultDirections: model.allQuestions.length
            ? 'Answer each question below about what you read.'
            : 'Write a summary, main idea, or response about the passage on the lines below.',
          items: model.allQuestions.length ? model.allQuestions.map(function (q) {
            var snip = q.prompt.length > 36 ? (q.prompt.slice(0, 35).trim() + '\u2026') : q.prompt;
            return {
              key: q.itemKey,
              origIndex: q.origIndex,
              label: snip,
              editFields: [
                {
                  key: q.itemKey,
                  label: 'Question prompt',
                  defaultValue: q.defaultPrompt || q.prompt || '',
                  placeholder: 'Edit comprehension question'
                }
              ]
            };
          }) : null
        });
        raCustomizer.sync({
          defaultTitle: raState.title || 'Read along',
          hasItemToggles: model.allQuestions.length > 0,
          sections: raSecDefs
        }, drawOpts);
      }

      if (!hasBaseContent) {
        raNodes.said.textContent = 'No passage text is available yet. Type a passage first, then come back here.';
        return;
      }
      if (!hasContent) {
        raNodes.said.textContent = 'All sections are currently hidden. Open Customize worksheet to show them.';
        return;
      }
      var extra = raOptions.syllables && raSyllableNote ? (' ' + raSyllableNote) : '';
      raNodes.said.textContent = count(model.paragraphs.length, 'paragraph') + ', ' + count(visibleParts, 'part') + ' ready to print or download.' + extra;
      raNodes.sheets.appendChild(renderReadAlongWorksheetSheet(model));
    }
    function openReadAlongWorksheet(given, opts) {
      if (!raView) buildReadAlongWorksheetView();
      if (view && !view.hidden) { run++; view.hidden = true; }
      if (wsView && !wsView.hidden) { wsRun++; wsView.hidden = true; }
      if (vocabView && !vocabView.hidden) { vocabRun++; vocabView.hidden = true; }
      if (audioView && !audioView.hidden) { stopAudioPlayback(); audioView.hidden = true; }
      if (diView && !diView.hidden) diView.hidden = true;
      raRun++;
      var s = given && typeof given === 'object' ? given : {};
      var o = opts && typeof opts === 'object' ? opts : {};
      var baseTitle = String(o.title || s.title || 'Read along').replace(/\s+/g, ' ').trim() || 'Read along';
      raState = Object.assign({}, s, { title: baseTitle });
      raSyllableNote = '';
      raOptions.syllables = o.showSyllables !== undefined ? !!o.showSyllables : (o.syllables !== undefined ? !!o.syllables : !!s.showSyllables);
      raOptions.bold = o.showBold !== undefined ? !!o.showBold : (o.bold !== undefined ? !!o.bold : !!s.showBold);
      raOptions.supports = o.showSupports !== undefined ? !!o.showSupports : (s.showSupports !== undefined ? !!s.showSupports : true);
      raOptions.answerKey = o.answerKey !== undefined ? !!o.answerKey : (o.includeAnswerKey !== undefined ? !!o.includeAnswerKey : (s.includeAnswerKey !== undefined ? !!s.includeAnswerKey : true));
      raOptions.writeLines = raNormalizeWriteLines(o.writeLines !== undefined ? o.writeLines : (s.writeLines !== undefined ? s.writeLines : 5));
      if (raNodes.syllablesBox) raNodes.syllablesBox.checked = raOptions.syllables;
      if (raNodes.boldBox) raNodes.boldBox.checked = raOptions.bold;
      if (raNodes.supportsBox) raNodes.supportsBox.checked = raOptions.supports;
      if (raNodes.answerKeyBox) raNodes.answerKeyBox.checked = raOptions.answerKey;
      if (raNodes.writeLinesSelect) raNodes.writeLinesSelect.value = String(raOptions.writeLines);
      raCustom = wsExtractCustom(s, o, baseTitle);
      if (raCustomizer) {
        raCustomizer.details.open = false;
        raCustomizer.resetTemplatesUi();
      }
      raSyncOptionClasses();
      if (raOptions.syllables && raCleanLang(raState.lang || 'en') === 'en') ensureSyllablesLoaded();
      raOpener = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : raOpener;
      raView.hidden = false;
      if (!docEscBound && doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('keydown', onDocKeyDown);
        docEscBound = true;
      }
      doc.body.classList.add('pc-on');
      drawReadAlongWorksheet();
      if (typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      raNodes.heading.focus();
    }
    function closeReadAlongWorksheet() {
      if (!raView || raView.hidden) return;
      raRun++;
      raView.hidden = true;
      if (docEscBound && doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onDocKeyDown);
        docEscBound = false;
      }
      doc.body.classList.remove('pc-on');
      syncPageSizeStyle('');
      while (raNodes.sheets.firstChild) raNodes.sheets.removeChild(raNodes.sheets.firstChild);
      if (raOpener && typeof raOpener.focus === 'function' && doc.contains(raOpener)) raOpener.focus();
    }
    function wireReadAlongWorksheet(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.hidden = false;
      button.addEventListener('click', function () { raOpener = button; openReadAlongWorksheet(getState()); });
      return true;
    }

    // -------------------------------------------------------------------------
    // CTOPP-2-style Word Sounds Worksheet Audio Companion overlay (pure DOM)
    // -------------------------------------------------------------------------
    function stopAudioPlayback(msg) {
      audioRunId++;
      audioPlaying = false;
      if (typeof audioClipCancel === 'function') {
        var cfn = audioClipCancel;
        audioClipCancel = null;
        try { cfn(); } catch (_) {}
      }
      if (audioTimer && win.clearTimeout) { try { win.clearTimeout(audioTimer); } catch (_) {} audioTimer = null; }
      if (audioRaf && win.cancelAnimationFrame) { try { win.cancelAnimationFrame(audioRaf); } catch (_) {} audioRaf = 0; }
      if (audioEl) { try { audioEl.onended = audioEl.onerror = audioEl.onloadedmetadata = null; audioEl.pause(); audioEl.currentTime = 0; } catch (_) {} }
      if (audioNodes.barWrap) audioNodes.barWrap.hidden = true;
      if (audioNodes.barFill) audioNodes.barFill.style.width = '0%';
      if (audioNodes.playBtn) audioNodes.playBtn.textContent = 'Play item';
      if (msg && audioNodes.status) audioNodes.status.textContent = msg;
    }
    function stepAudioItem(delta) {
      if (!audioPlan || !audioPlan.items.length) return;
      var next = Math.max(0, Math.min(audioPlan.items.length - 1, audioIdx + delta));
      if (next === audioIdx) return;
      stopAudioPlayback();
      audioIdx = next;
      syncAudioUi();
    }
    function audioTagOf(it) {
      return it && it.numLabel ? String(it.numLabel) : ('#' + (it ? it.numInSection : 1));
    }
    function audioScoreRec(i) {
      var k = String(i);
      if (!audioScores.items[k]) audioScores.items[k] = { score: null, repeats: 0, done: false, note: '' };
      return audioScores.items[k];
    }
    function audioScoreStats() {
      var scTot = 0, mk = 0, ok = 0, repAny = false, hasAny = !!(audioScores.studentName.trim() || audioScores.examiner.trim() || audioScores.notes.trim());
      ((audioPlan && audioPlan.sections) || []).forEach(function (sec) {
        var sc = sec.scored !== false;
        (sec.items || []).forEach(function (it) {
          var r = audioScores.items[String(it.index)];
          if (r) {
            if (r.repeats > 0) { repAny = true; hasAny = true; }
            if (r.note && String(r.note).trim()) hasAny = true;
            if (r.done) hasAny = true;
          }
          if (!sc) return;
          scTot++;
          if (r && (r.score === 1 || r.score === 0)) {
            mk++;
            hasAny = true;
            if (r.score === 1) ok++;
          }
        });
      });
      return { scTot: scTot, mk: mk, ok: ok, repAny: repAny, hasAny: hasAny };
    }
    function audioScorePayload() {
      var st = audioScoreStats();
      if (!st.hasAny) return null;
      return {
        studentName: audioScores.studentName.trim(),
        examiner: audioScores.examiner.trim(),
        date: wsAudioTodayIso(),
        items: audioScores.items,
        notes: audioScores.notes.trim()
      };
    }
    function markAudioStarted() {
      if (audioScores.startedAt === null) audioScores.startedAt = Date.now ? Date.now() : null;
    }
    function toggleAudioItemScore(i, val) {
      if (!audioPlan || !audioPlan.items || !audioPlan.items[i]) return;
      markAudioStarted();
      var rec = audioScoreRec(i);
      if (audioScoredByIdx[i] === false) {
        rec.done = !rec.done;
      } else {
        rec.score = rec.score === val ? null : val;
      }
      syncAudioUi();
      renderScoreSheetDom();
    }
    function bumpAudioItemRepeat(i) {
      if (!audioPlan || !audioPlan.items || !audioPlan.items[i]) return;
      markAudioStarted();
      var rec = audioScoreRec(i);
      rec.repeats = (Number(rec.repeats) || 0) + 1;
      syncAudioUi();
      renderScoreSheetDom();
    }
    function renderScoreSheetDom() {
      var host = audioNodes.scoreSheet;
      if (!host || !audioPlan) return;
      while (host.firstChild) host.removeChild(host.firstChild);
      var stats = audioScoreStats();
      var hd = el('div', 'pc-score-head');
      hd.appendChild(el('h2', '', (audioPlan.title || 'Worksheet') + ' \u2014 Teacher Record & Scoring Sheet'));
      var mt = el('p', 'pc-score-meta');
      [
        ['Student / Code Name: ', audioScores.studentName.trim()],
        ['Date: ', stats.hasAny ? wsAudioTodayIso() : ''],
        ['Examiner: ', audioScores.examiner.trim()]
      ].forEach(function (pair) {
        var sp = el('span', '', pair[0]);
        sp.appendChild(el('span', 'pc-score-line', pair[1]));
        mt.appendChild(sp);
      });
      hd.appendChild(mt);
      var cond = [
        'Speed: ' + (audioOpts.slow ? 'Slow (0.75x)' : 'Standard (1.0x)'),
        'Response pause: ' + (audioOpts.autoSec > 0 ? (audioOpts.autoSec + 's auto-advance') : 'Manual')
      ];
      if (audioOpts.mode === 'probe') cond.push('Mode: Check (live assessment)');
      if (audioPlan.hasSoundGap) cond.push('Sound gap: ' + ((Number(audioOpts.gapMs) || 700) / 1000).toFixed(1) + 's');
      if (audioPlan.hasDirections) cond.push('Directions: ' + (audioOpts.dirMode === 'every' ? 'Every item' : (audioOpts.dirMode === 'none' ? 'Words / sounds only' : 'First item per section')));
      hd.appendChild(el('p', 'pc-score-cond', 'Audio setup: ' + cond.join(' \u00b7 ')));
      host.appendChild(hd);

      var totalScored = 0;
      (audioPlan.sections || []).forEach(function (sec) {
        var sc = sec.scored !== false;
        var sEl = el('section', 'pc-score-sec');
        sEl.appendChild(el('h3', '', sec.label));
        var tbl = el('table', 'pc-score-tbl');
        tbl.setAttribute('aria-label', (sec.label || 'Section') + ' scoring sheet');
        var thead = el('thead');
        var htr = el('tr');
        var cols = sc
          ? [['pc-score-num', '#'], ['', 'Item / Audio Prompt'], ['', 'Expected Answer'], ['pc-score-sc', 'Score'], ['pc-score-rep', 'Rep.'], ['pc-score-nt', 'Notes / Error Pattern']]
          : [['pc-score-num', '#'], ['', 'Item / Audio Prompt'], ['pc-score-dn', 'Done'], ['pc-score-nt', 'Notes']];
        cols.forEach(function (c) { var th = el('th', c[0], c[1]); th.scope = 'col'; htr.appendChild(th); });
        thead.appendChild(htr);
        tbl.appendChild(thead);
        var tb = el('tbody');
        var items = sec.items || [];
        var secOk = 0, secMk = 0;
        if (sc) totalScored += items.length;
        items.forEach(function (it) {
          var rec = audioScores.items[String(it.index)] || {};
          var tr = el('tr');
          tr.appendChild(el('td', 'pc-score-num', it.numLabel ? String(it.numLabel) : String(it.numInSection)));
          var tdScript = el('td', '', it.script);
          if (audioPlan && audioPlan.isRtl) { tdScript.dir = 'rtl'; if (audioPlan.lang) tdScript.lang = audioPlan.lang; }
          tr.appendChild(tdScript);
          if (sc) {
            var val = (rec.score === 1 || rec.score === 0) ? rec.score : null;
            if (val !== null) { secMk++; if (val === 1) secOk++; }
            var tdAns = el('td', '', it.answer);
            if (audioPlan && audioPlan.isRtl) { tdAns.dir = 'rtl'; if (audioPlan.lang) tdAns.lang = audioPlan.lang; }
            tr.appendChild(tdAns);
            var tdS = el('td', 'pc-score-sc');
            tdS.appendChild(el('span', 'pc-score-bub' + (val === 1 ? ' is-picked' : ''), '1'));
            tdS.appendChild(doc.createTextNode(' '));
            tdS.appendChild(el('span', 'pc-score-bub' + (val === 0 ? ' is-picked' : ''), '0'));
            tr.appendChild(tdS);
            tr.appendChild(el('td', 'pc-score-rep', rec.repeats > 0 ? String(rec.repeats) : ''));
            tr.appendChild(el('td', 'pc-score-nt', rec.note ? String(rec.note).trim() : ''));
          } else {
            var tdD = el('td', 'pc-score-dn');
            tdD.appendChild(el('span', 'pc-score-box' + (rec.done ? ' is-checked' : ''), rec.done ? '\u2713' : ''));
            tr.appendChild(tdD);
            tr.appendChild(el('td', 'pc-score-nt', rec.note ? String(rec.note).trim() : ''));
          }
          tb.appendChild(tr);
        });
        tbl.appendChild(tb);
        sEl.appendChild(tbl);
        var sub = el('p', 'pc-score-sub');
        if (sc) {
          sub.appendChild(doc.createTextNode('Section subtotal: '));
          if (secMk > 0) {
            sub.appendChild(el('strong', '', String(secOk)));
            sub.appendChild(doc.createTextNode(' / ' + items.length + ' (' + Math.round((secOk / Math.max(1, items.length)) * 100) + '%)'));
          } else {
            sub.appendChild(el('span', 'pc-score-blank'));
            sub.appendChild(doc.createTextNode(' / ' + items.length));
          }
        } else {
          sub.textContent = 'Practice / listening only (not scored).';
        }
        sEl.appendChild(sub);
        host.appendChild(sEl);
      });

      var sum = el('section', 'pc-score-sum');
      sum.appendChild(el('h3', '', 'Summary & Observations'));
      var totP = el('p', '');
      if (totalScored > 0) {
        totP.appendChild(el('strong', '', 'Total scored: '));
        if (stats.mk > 0) {
          totP.appendChild(el('strong', '', stats.ok + ' / ' + totalScored + ' (' + Math.round((stats.ok / totalScored) * 100) + '%)'));
        } else {
          totP.appendChild(el('span', 'pc-score-blank'));
          totP.appendChild(doc.createTextNode(' / ' + totalScored));
        }
      } else {
        totP.textContent = 'Practice / listening sheet (unscored).';
      }
      sum.appendChild(totP);
      var obs = el('p', 'pc-score-obs');
      [
        ['Used slow playback (0.75x)', stats.mk > 0 && !!audioOpts.slow],
        ['Needed extra wait time', false],
        ['Repeated items', !!stats.repAny],
        ['Self-corrected', false],
        ['Fatigue / took a break', false]
      ].forEach(function (pair) {
        var sp = el('span');
        sp.appendChild(el('span', 'pc-score-box' + (pair[1] ? ' is-checked' : ''), pair[1] ? '\u2713' : ''));
        sp.appendChild(doc.createTextNode(pair[0]));
        obs.appendChild(sp);
      });
      sum.appendChild(obs);
      sum.appendChild(el('p', '', 'Next teaching focus / notes:'));
      sum.appendChild(el('div', 'pc-score-wline'));
      sum.appendChild(el('div', 'pc-score-wline'));
      host.appendChild(sum);
    }
    function syncAudioUi() {
      if (!audioView || !audioPlan) return;
      var list = audioPlan.items || [];
      if (!list.length) {
        audioNodes.itemTitle.textContent = 'No worksheet items available.';
        audioNodes.script.textContent = '';
        audioNodes.ans.hidden = true;
        audioNodes.prevBtn.disabled = true;
        audioNodes.nextBtn.disabled = true;
        audioNodes.playBtn.disabled = true;
        return;
      }
      var it = list[audioIdx] || list[0];
      var tag = audioTagOf(it);
      var isScored = audioScoredByIdx[audioIdx] !== false;
      var rec = audioScoreRec(audioIdx);
      var stats = audioScoreStats();
      audioNodes.badge.textContent = it.sectionLabel;
      audioNodes.counter.textContent = 'Item ' + (audioIdx + 1) + ' of ' + list.length + ' (Worksheet ' + tag + ')';
      audioNodes.itemTitle.textContent = it.sectionLabel + ' \u2014 ' + tag;
      audioNodes.script.textContent = it.script;
      audioNodes.ans.textContent = 'Teacher key: ' + it.answer;
      audioNodes.ans.hidden = !audioOpts.showAns;
      audioNodes.prevBtn.disabled = audioIdx <= 0;
      audioNodes.nextBtn.disabled = audioIdx >= list.length - 1;
      audioNodes.playBtn.disabled = false;
      if (audioNodes.mark1) {
        audioNodes.mark1.hidden = !isScored;
        audioNodes.mark1.setAttribute('aria-pressed', rec.score === 1 ? 'true' : 'false');
      }
      if (audioNodes.mark0) {
        audioNodes.mark0.hidden = !isScored;
        audioNodes.mark0.setAttribute('aria-pressed', rec.score === 0 ? 'true' : 'false');
      }
      if (audioNodes.markRep) {
        audioNodes.markRep.hidden = !isScored;
        audioNodes.markRep.textContent = '+ Repeat (' + (rec.repeats || 0) + ')';
      }
      if (audioNodes.markDone) {
        audioNodes.markDone.hidden = isScored;
        audioNodes.markDone.setAttribute('aria-pressed', rec.done ? 'true' : 'false');
      }
      if (audioNodes.itemNote && doc.activeElement !== audioNodes.itemNote) {
        audioNodes.itemNote.value = rec.note || '';
      }
      if (audioNodes.runningScore) {
        audioNodes.runningScore.textContent = stats.scTot > 0
          ? (stats.mk > 0
            ? ('Scored: ' + stats.ok + ' / ' + stats.mk + ' (' + Math.round((stats.ok / stats.mk) * 100) + '%) \u00b7 ' + stats.mk + '/' + stats.scTot + ' done')
            : ('No items scored yet (' + stats.scTot + ' scored items)'))
          : 'Practice / listening only';
      }
      if (audioNodes.ceilingBanner) {
        var ceil = detectAudioCeiling(audioPlan, audioScores.items, audioIdx);
        audioNodes.ceilingBanner.textContent = ceil.message;
        audioNodes.ceilingBanner.hidden = !ceil.triggered;
      }
      (audioNodes.rows || []).forEach(function (r, ri) {
        if (!r) return;
        var rt = audioTagOf(list[ri]);
        var rr = audioScores.items[String(ri)];
        r.li.classList.toggle('is-active', ri === audioIdx);
        r.li.classList.toggle('is-played', !!audioPlayed[ri]);
        r.num.textContent = audioPlayed[ri] ? '\u2713 ' + rt : rt;
        r.ans.hidden = !audioOpts.showAns;
        if (r.scoreTag) {
          var bits = [];
          if (rr) {
            if (rr.score === 1) bits.push('Score: 1');
            else if (rr.score === 0) bits.push('Score: 0');
            else if (rr.done) bits.push('Done');
            if (rr.repeats > 0) bits.push('Rep: ' + rr.repeats);
            if (rr.note && String(rr.note).trim()) bits.push(String(rr.note).trim());
          }
          r.scoreTag.textContent = bits.join(' \u00b7 ');
          r.scoreTag.hidden = !bits.length;
        }
      });
    }
    function playOneAudioClip(cid, mine) {
      return new Promise(function (resolve) {
        var uri = audioPlan && audioPlan.audio ? audioPlan.audio[cid] : '';
        if (!uri || mine !== audioRunId || typeof win.Audio !== 'function') { resolve(); return; }
        // Reuse ONE audio element so iPhone/iPad Safari stays unlocked across sequential clips.
        if (!audioEl) audioEl = new win.Audio();
        var a = audioEl;
        var settled = false;
        var rate = audioOpts.slow ? 0.75 : 1;
        var wd = null;
        var clearWd = function () {
          if (wd !== null && win.clearTimeout) {
            try { win.clearTimeout(wd); } catch (_) {}
            wd = null;
          }
        };
        var done = function () {
          if (settled) return;
          settled = true;
          clearWd();
          if (audioClipCancel === done) audioClipCancel = null;
          if (audioEl === a) { a.onended = a.onerror = a.onloadedmetadata = null; }
          resolve();
        };
        var armWd = function () {
          clearWd();
          if (typeof win.setTimeout !== 'function') return;
          var dur = (typeof a.duration === 'number' && isFinite(a.duration) && a.duration > 0) ? a.duration : 4;
          var ms = Math.max(4500, Math.min(20000, Math.ceil((dur / rate) * 1000) + 1800));
          wd = win.setTimeout(function () {
            if (!settled) {
              try { a.pause(); } catch (_) {}
              done();
            }
          }, ms);
        };
        audioClipCancel = done;
        a.onended = done;
        a.onerror = done;
        a.onloadedmetadata = function () { if (!settled) armWd(); };
        try {
          a.src = uri;
          if ('preservesPitch' in a) a.preservesPitch = true;
          else if ('mozPreservesPitch' in a) a.mozPreservesPitch = true;
          else if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true;
          a.defaultPlaybackRate = rate;
          a.playbackRate = rate;
          var p = a.play();
          if (p && typeof p.catch === 'function') p.catch(done);
          if (!settled) armWd();
        } catch (_) { done(); }
      });
    }
    function waitAudioMs(ms, mine, showBar) {
      return new Promise(function (resolve) {
        if (mine !== audioRunId || ms <= 0 || typeof win.setTimeout !== 'function') { resolve(); return; }
        if (showBar && audioNodes.barWrap && audioNodes.barFill) {
          audioNodes.barWrap.hidden = false;
          var t0 = Date.now();
          var stepBar = function () {
            if (mine !== audioRunId) { audioNodes.barWrap.hidden = true; return; }
            var f = Math.min(1, (Date.now() - t0) / ms);
            audioNodes.barFill.style.width = Math.round(f * 100) + '%';
            if (f < 1 && typeof win.requestAnimationFrame === 'function') audioRaf = win.requestAnimationFrame(stepBar);
          };
          if (typeof win.requestAnimationFrame === 'function') audioRaf = win.requestAnimationFrame(stepBar);
        }
        audioTimer = win.setTimeout(function () {
          audioTimer = null;
          if (audioNodes.barWrap) audioNodes.barWrap.hidden = true;
          resolve();
        }, ms);
      });
    }
    function playCurrentAudioItem(isReplay) {
      stopAudioPlayback();
      if (!audioPlan || !audioPlan.items.length) return;
      var it = audioPlan.items[audioIdx];
      if (!it) return;
      markAudioStarted();
      if (isReplay && audioPlayed[audioIdx] && audioScoredByIdx[audioIdx] !== false) {
        bumpAudioItemRepeat(audioIdx);
      }
      var mine = ++audioRunId;
      audioPlaying = true;
      audioNodes.playBtn.textContent = 'Playing...';
      var seq = [];
      var useDir = !!(audioPlan && audioPlan.hasDirections) && (audioOpts.dirMode === 'every' || (audioOpts.dirMode === 'section' && it.numInSection === 1));
      if (useDir) it.promptClips.forEach(function (c) { seq.push({ id: c, gap: 320 }); });
      it.mainClips.forEach(function (c, ci) {
        seq.push({ id: c, gap: ci < it.mainClips.length - 1 ? (it.segmented ? audioOpts.gapMs : 280) : 0 });
      });
      if (it.choiceClips && it.choiceClips.length) {
        if (seq.length) seq[seq.length - 1].gap = 420;
        it.choiceClips.forEach(function (c, ci) { seq.push({ id: c, gap: ci < it.choiceClips.length - 1 ? 420 : 0 }); });
      }
      if (!seq.length) {
        audioPlayed[audioIdx] = true;
        audioPlaying = false;
        audioNodes.playBtn.textContent = 'Play item';
        audioNodes.status.textContent = 'No recording for this item \u2014 read aloud: ' + it.script;
        syncAudioUi();
        return;
      }
      var itTag = audioTagOf(it);
      audioNodes.status.textContent = 'Playing ' + it.sectionLabel + ' ' + itTag + '...';
      var firstStep = seq[0];
      var chain = playOneAudioClip(firstStep.id, mine)
        .then(function () { return firstStep.gap ? waitAudioMs(firstStep.gap, mine, false) : null; });
      seq.slice(1).forEach(function (st) {
        chain = chain.then(function () { return playOneAudioClip(st.id, mine); })
          .then(function () { return st.gap ? waitAudioMs(st.gap, mine, false) : null; });
      });
      chain.then(function () {
        if (mine !== audioRunId) return;
        audioPlayed[audioIdx] = true;
        syncAudioUi();
        if (audioOpts.autoSec > 0 && audioIdx < audioPlan.items.length - 1) {
          audioNodes.status.textContent = 'Response window (' + audioOpts.autoSec + 's) before next item...';
          return waitAudioMs(audioOpts.autoSec * 1000, mine, true).then(function () {
            if (mine !== audioRunId) return;
            audioIdx++;
            syncAudioUi();
            playCurrentAudioItem(false);
          });
        }
        audioPlaying = false;
        audioNodes.playBtn.textContent = 'Play item';
        audioNodes.status.textContent = 'Finished ' + it.sectionLabel + ' ' + itTag + '.';
      });
    }
    function downloadWorksheetAudioCsv() {
      if (!audioPlan) return;
      var csv = buildAudioScoresCsv(audioPlan, {
        studentName: audioScores.studentName.trim(),
        examiner: audioScores.examiner.trim(),
        date: wsAudioTodayIso(),
        items: audioScores.items,
        notes: audioScores.notes.trim()
      }, audioOpts);
      if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') return;
      var blob = new win.Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = win.URL.createObjectURL(blob);
      var link = doc.createElement('a');
      link.href = url;
      link.download = wsSlug((audioPlan && audioPlan.title) || 'worksheet') + '-scores.csv';
      link.hidden = true;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      if (audioNodes.said) audioNodes.said.textContent = 'Downloaded scoring results (.csv).';
    }
    function downloadWorksheetAudioResultsJson() {
      if (!audioPlan) return;
      var endMs = Date.now ? Date.now() : 0;
      var startMs = audioScores.startedAt !== null ? Math.min(audioScores.startedAt, endMs) : endMs;
      var payloadObj = buildAudioResultsJson(audioPlan, {
        studentName: audioScores.studentName.trim(),
        examiner: audioScores.examiner.trim(),
        date: wsAudioTodayIso(),
        startedAt: startMs,
        finishedAt: endMs,
        durationMs: Math.max(0, endMs - startMs),
        items: audioScores.items,
        notes: audioScores.notes.trim()
      }, audioOpts);
      if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') return;
      var blob = new win.Blob([JSON.stringify(payloadObj, null, 2)], { type: 'application/json;charset=utf-8' });
      var url = win.URL.createObjectURL(blob);
      var link = doc.createElement('a');
      link.href = url;
      link.download = wsSlug((audioPlan && audioPlan.title) || 'worksheet') + '-results.' + 'json';
      link.hidden = true;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      if (audioNodes.said) audioNodes.said.textContent = 'Saved Add Up Results file (.json).';
    }
    function activeAudioUdlOpts() {
      var k = audioPlan && audioPlan.kind === 'vocab' ? 'vocab' : (audioPlan && audioPlan.kind === 'read-along' ? 'ra' : 'ws');
      var cust = getCustomizerOptions(k);
      var sh = wsReadSharedUdlDefaults();
      return {
        fontFamily: (cust && cust.fontFamily) || (audioPlan && audioPlan.fontFamily) || sh.fontFamily || 'arial',
        pageSize: (cust && cust.pageSize) || (audioPlan && audioPlan.pageSize) || sh.pageSize || 'letter'
      };
    }
    function downloadWorksheetAudioHtml() {
      if (!audioPlan) return;
      var exportPlan = Object.assign({}, audioPlan, { mode: audioOpts.mode || audioPlan.mode || 'practice' });
      var html = buildAudioCompanionHtmlFromPlan(exportPlan, activeAudioUdlOpts());
      if (typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') return;
      var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
      var url = win.URL.createObjectURL(blob);
      var link = doc.createElement('a');
      link.href = url;
      var suffix = audioPlan.kind === 'vocab' ? '-vocab-audio-companion.' : (audioPlan.kind === 'read-along' ? '-read-along-audio-companion.' : '-worksheet-audio-companion.');
      link.download = wsSlug((audioPlan && audioPlan.title) || 'worksheet') + suffix + 'html';
      link.hidden = true;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      if (audioNodes.said) audioNodes.said.textContent = 'Downloaded standalone offline audio player (.html).';
    }
    function buildAudioCompanionView() {
      audioView = el('div', 'pc pc-audio-view');
      audioView.id = 'worksheet-audio-view';
      audioView.hidden = true;
      var bar = el('div', 'pc-bar');
      audioNodes.heading = el('h1', '', 'Worksheet audio player');
      audioNodes.heading.id = 'pc-audio-heading';
      audioNodes.heading.tabIndex = -1;
      audioView.setAttribute('role', 'region');
      audioView.setAttribute('aria-labelledby', 'pc-audio-heading');
      bar.appendChild(audioNodes.heading);
      audioNodes.said = el('p', 'pc-said');
      audioNodes.said.setAttribute('role', 'status');
      bar.appendChild(audioNodes.said);
      var actions = el('p', 'pc-actions');
      audioNodes.download = el('button', 'btn btn-primary', 'Download offline audio player (.html)');
      audioNodes.download.type = 'button';
      audioNodes.download.id = 'pc-audio-download';
      audioNodes.download.addEventListener('click', downloadWorksheetAudioHtml);
      audioNodes.printScore = el('button', 'btn', 'Print scoring sheet');
      audioNodes.printScore.type = 'button';
      audioNodes.printScore.id = 'pc-audio-print-score';
      audioNodes.printScore.addEventListener('click', function () {
        renderScoreSheetDom();
        if (typeof win.print === 'function') win.print();
      });
      audioNodes.docxScore = el('button', 'btn', 'Download scoring sheet (.docx)');
      audioNodes.docxScore.type = 'button';
      audioNodes.docxScore.id = 'pc-audio-docx-score';
      audioNodes.docxScore.addEventListener('click', function () {
        if (!audioPlan) return;
        if (audioNodes.said) audioNodes.said.textContent = 'Preparing scoring sheet (.docx)...';
        ensureDocx().then(function (docx) {
          if (!docx || typeof docx.buildScoringSheetDocx !== 'function' || typeof docx.downloadDocx !== 'function') {
            if (audioNodes.said) audioNodes.said.textContent = 'Word export could not load right now. Try Print scoring sheet instead.';
            return;
          }
          try {
            var aUdl = activeAudioUdlOpts();
            var res = docx.buildScoringSheetDocx(audioPlan, {
              fontFamily: wsDocxFontName(aUdl.fontFamily),
              pageSize: aUdl.pageSize,
              slow: audioOpts.slow,
              autoSec: audioOpts.autoSec,
              gapMs: audioOpts.gapMs,
              dirMode: audioOpts.dirMode,
              mode: audioOpts.mode || audioPlan.mode || 'practice',
              lang: audioPlan.lang || 'en',
              isRtl: !!audioPlan.isRtl,
              scoreState: audioScorePayload()
            });
            docx.downloadDocx(res, win, doc);
            if (audioNodes.said) audioNodes.said.textContent = 'Downloaded scoring sheet (.docx).';
          } catch (_) {
            if (audioNodes.said) audioNodes.said.textContent = 'Could not build the scoring sheet document right now.';
          }
        });
      });
      audioNodes.csvScore = el('button', 'btn', 'Download scores (.csv)');
      audioNodes.csvScore.type = 'button';
      audioNodes.csvScore.id = 'pc-audio-csv';
      audioNodes.csvScore.addEventListener('click', downloadWorksheetAudioCsv);
      audioNodes.resultsJson = el('button', 'btn', 'Save for Add Up Results (.json)');
      audioNodes.resultsJson.type = 'button';
      audioNodes.resultsJson.id = 'pc-audio-results-json';
      audioNodes.resultsJson.addEventListener('click', downloadWorksheetAudioResultsJson);
      audioNodes.back = el('button', 'btn', TEXT.back);
      audioNodes.back.type = 'button';
      audioNodes.back.addEventListener('click', closeWorksheetAudio);
      actions.appendChild(audioNodes.download);
      actions.appendChild(audioNodes.printScore);
      actions.appendChild(audioNodes.docxScore);
      actions.appendChild(audioNodes.csvScore);
      actions.appendChild(audioNodes.resultsJson);
      actions.appendChild(audioNodes.back);
      bar.appendChild(actions);
      audioView.appendChild(bar);

      var wrap = el('div', 'pc-audio-wrap');
      var stage = el('section', 'pc-audio-stage');
      var meta = el('div', 'pc-audio-stage-meta');
      audioNodes.badge = el('span', 'pc-audio-badge', '');
      audioNodes.counter = el('span', 'pc-audio-counter', '');
      meta.appendChild(audioNodes.badge);
      meta.appendChild(audioNodes.counter);
      stage.appendChild(meta);
      audioNodes.itemTitle = el('h2', 'pc-audio-title', '');
      audioNodes.script = el('p', 'pc-audio-script', '');
      audioNodes.ans = el('p', 'pc-audio-answer', '');
      audioNodes.ans.hidden = true;
      var playbar = el('div', 'pc-audio-playbar');
      audioNodes.prevBtn = el('button', 'btn btn-small', 'Prev');
      audioNodes.playBtn = el('button', 'btn btn-primary', 'Play item');
      audioNodes.replayBtn = el('button', 'btn btn-small', 'Replay');
      audioNodes.stopBtn = el('button', 'btn btn-small', 'Stop');
      audioNodes.nextBtn = el('button', 'btn btn-small', 'Next');
      [audioNodes.prevBtn, audioNodes.playBtn, audioNodes.replayBtn, audioNodes.stopBtn, audioNodes.nextBtn].forEach(function (b) { b.type = 'button'; playbar.appendChild(b); });
      audioNodes.prevBtn.addEventListener('click', function () { stepAudioItem(-1); });
      audioNodes.nextBtn.addEventListener('click', function () { stepAudioItem(1); });
      audioNodes.playBtn.addEventListener('click', function () { if (audioPlaying) stopAudioPlayback('Stopped.'); else playCurrentAudioItem(false); });
      audioNodes.replayBtn.addEventListener('click', function () { playCurrentAudioItem(true); });
      audioNodes.stopBtn.addEventListener('click', function () { stopAudioPlayback('Stopped.'); });

      // Live examiner scoring panel
      var scorePanel = el('div', 'pc-audio-score-panel');
      var scoreMeta = el('div', 'pc-audio-score-meta');
      audioNodes.studentInp = el('input', 'pc-audio-score-input');
      audioNodes.studentInp.type = 'text';
      audioNodes.studentInp.id = 'pc-audio-student';
      audioNodes.studentInp.maxLength = 48;
      audioNodes.studentInp.placeholder = 'Student / code name (optional)';
      audioNodes.studentInp.setAttribute('aria-label', 'Student or code name');
      audioNodes.studentInp.addEventListener('input', function () {
        audioScores.studentName = audioNodes.studentInp.value;
        renderScoreSheetDom();
      });
      audioNodes.examinerInp = el('input', 'pc-audio-score-input');
      audioNodes.examinerInp.type = 'text';
      audioNodes.examinerInp.id = 'pc-audio-examiner';
      audioNodes.examinerInp.maxLength = 48;
      audioNodes.examinerInp.placeholder = 'Examiner (optional)';
      audioNodes.examinerInp.setAttribute('aria-label', 'Examiner name');
      audioNodes.examinerInp.addEventListener('input', function () {
        audioScores.examiner = audioNodes.examinerInp.value;
        renderScoreSheetDom();
      });
      audioNodes.runningScore = el('span', 'pc-audio-score-pill', 'No items scored yet');
      audioNodes.runningScore.id = 'pc-audio-running';
      audioNodes.clearScores = el('button', 'btn btn-small', 'Clear scores');
      audioNodes.clearScores.type = 'button';
      audioNodes.clearScores.id = 'pc-audio-clear-scores';
      audioNodes.clearScores.addEventListener('click', function () {
        audioScores.items = Object.create(null);
        audioScores.startedAt = null;
        if (audioNodes.itemNote) audioNodes.itemNote.value = '';
        if (audioNodes.status) audioNodes.status.textContent = 'Cleared all item scores.';
        syncAudioUi();
        renderScoreSheetDom();
      });
      scoreMeta.appendChild(audioNodes.studentInp);
      scoreMeta.appendChild(audioNodes.examinerInp);
      scoreMeta.appendChild(audioNodes.runningScore);
      scoreMeta.appendChild(audioNodes.clearScores);
      scorePanel.appendChild(scoreMeta);

      var scoreRow = el('div', 'pc-audio-score-row');
      audioNodes.mark1 = el('button', 'btn btn-small pc-audio-score-btn', 'Correct (1)');
      audioNodes.mark1.type = 'button';
      audioNodes.mark1.id = 'pc-audio-mark-1';
      audioNodes.mark1.setAttribute('aria-pressed', 'false');
      audioNodes.mark1.addEventListener('click', function () { toggleAudioItemScore(audioIdx, 1); });
      audioNodes.mark0 = el('button', 'btn btn-small pc-audio-score-btn', 'Incorrect (0)');
      audioNodes.mark0.type = 'button';
      audioNodes.mark0.id = 'pc-audio-mark-0';
      audioNodes.mark0.setAttribute('aria-pressed', 'false');
      audioNodes.mark0.addEventListener('click', function () { toggleAudioItemScore(audioIdx, 0); });
      audioNodes.markRep = el('button', 'btn btn-small pc-audio-score-btn', '+ Repeat (0)');
      audioNodes.markRep.type = 'button';
      audioNodes.markRep.id = 'pc-audio-mark-rep';
      audioNodes.markRep.addEventListener('click', function () { bumpAudioItemRepeat(audioIdx); });
      audioNodes.markDone = el('button', 'btn btn-small pc-audio-score-btn', 'Mark done');
      audioNodes.markDone.type = 'button';
      audioNodes.markDone.id = 'pc-audio-mark-done';
      audioNodes.markDone.setAttribute('aria-pressed', 'false');
      audioNodes.markDone.hidden = true;
      audioNodes.markDone.addEventListener('click', function () { toggleAudioItemScore(audioIdx, 1); });
      audioNodes.itemNote = el('input', 'pc-audio-score-note');
      audioNodes.itemNote.type = 'text';
      audioNodes.itemNote.id = 'pc-audio-item-note';
      audioNodes.itemNote.maxLength = 120;
      audioNodes.itemNote.placeholder = 'Quick note or error pattern (optional)';
      audioNodes.itemNote.setAttribute('aria-label', 'Item note or error pattern');
      audioNodes.itemNote.addEventListener('input', function () {
        markAudioStarted();
        var rec = audioScoreRec(audioIdx);
        rec.note = audioNodes.itemNote.value;
        syncAudioUi();
        renderScoreSheetDom();
      });
      [audioNodes.mark1, audioNodes.mark0, audioNodes.markRep, audioNodes.markDone, audioNodes.itemNote].forEach(function (n) { scoreRow.appendChild(n); });
      scorePanel.appendChild(scoreRow);

      audioNodes.ceilingBanner = el('p', 'pc-audio-ceiling', '');
      audioNodes.ceilingBanner.id = 'pc-audio-ceiling';
      audioNodes.ceilingBanner.className = 'pc-audio-ceiling';
      audioNodes.ceilingBanner.setAttribute('role', 'status');
      audioNodes.ceilingBanner.hidden = true;

      audioNodes.barWrap = el('div', 'pc-audio-progress-wrap');
      audioNodes.barWrap.hidden = true;
      audioNodes.barFill = el('span', 'pc-audio-progress-fill');
      audioNodes.barWrap.appendChild(audioNodes.barFill);
      audioNodes.status = el('p', 'pc-audio-status', '');
      audioNodes.status.setAttribute('role', 'status');
      stage.appendChild(audioNodes.itemTitle);
      stage.appendChild(audioNodes.script);
      stage.appendChild(audioNodes.ans);
      stage.appendChild(playbar);
      stage.appendChild(scorePanel);
      stage.appendChild(audioNodes.ceilingBanner);
      stage.appendChild(audioNodes.barWrap);
      stage.appendChild(audioNodes.status);
      stage.appendChild(el('p', 'pc-audio-keys', 'Shortcuts: Space = Play/Stop, R = Replay, Left / Right = Prev / Next, S = Slow (0.75x), A = Answers, 1 = Correct, 0 = Incorrect, P = +Repeat.'));
      wrap.appendChild(stage);

      var ctrls = el('section', 'pc-audio-controls');
      var makeCtrlSel = function (id, lblText, optPairs, initVal, onChange) {
        var box = el('div', 'pc-audio-ctrl');
        var l = el('label', '', lblText);
        l.htmlFor = id;
        var s = el('select');
        s.id = id;
        optPairs.forEach(function (pair) {
          var o = el('option', '', pair[1]);
          o.value = String(pair[0]);
          if (String(pair[0]) === String(initVal)) o.selected = true;
          s.appendChild(o);
        });
        s.addEventListener('change', function () { onChange(s.value); renderScoreSheetDom(); });
        box.appendChild(l);
        box.appendChild(s);
        ctrls.appendChild(box);
        return box;
      };
      audioNodes.modeBox = makeCtrlSel('pc-audio-mode', 'Session mode', [['practice', 'Practice'], ['probe', 'Check (live assessment)']], audioOpts.mode, function (v) { audioOpts.mode = v === 'probe' ? 'probe' : 'practice'; });
      audioNodes.autoBox = makeCtrlSel('pc-audio-auto', 'Auto-advance response pause', [['0', 'Manual (click Next)'], ['3', '3 seconds'], ['5', '5 seconds'], ['8', '8 seconds'], ['12', '12 seconds']], audioOpts.autoSec, function (v) { audioOpts.autoSec = Number(v) || 0; });
      audioNodes.gapBox = makeCtrlSel('pc-audio-gap', 'Sound gap', [['400', '0.4s (quick)'], ['700', '0.7s (standard)'], ['1000', '1.0s (CTOPP-style)']], audioOpts.gapMs, function (v) { audioOpts.gapMs = Number(v) || 700; });
      audioNodes.dirBox = makeCtrlSel('pc-audio-dir', 'Spoken directions', [['section', 'First item per section'], ['every', 'Every item'], ['none', 'Words / sounds only']], audioOpts.dirMode, function (v) { audioOpts.dirMode = v; });
      var chkBox = el('div', 'pc-audio-checks');
      var slowLbl = el('label', 'pc-audio-check'), slowInp = el('input');
      slowInp.type = 'checkbox'; slowInp.id = 'pc-audio-slow'; slowInp.checked = audioOpts.slow;
      slowInp.addEventListener('change', function () { audioOpts.slow = !!slowInp.checked; renderScoreSheetDom(); });
      slowLbl.appendChild(slowInp); slowLbl.appendChild(el('span', '', 'Slow playback (0.75x)'));
      var ansLbl = el('label', 'pc-audio-check'), ansInp = el('input');
      ansInp.type = 'checkbox'; ansInp.id = 'pc-audio-show-ans'; ansInp.checked = audioOpts.showAns;
      ansInp.addEventListener('change', function () { audioOpts.showAns = !!ansInp.checked; syncAudioUi(); });
      ansLbl.appendChild(ansInp); ansLbl.appendChild(el('span', '', 'Show teacher answers'));
      chkBox.appendChild(slowLbl); chkBox.appendChild(ansLbl);
      ctrls.appendChild(chkBox);
      wrap.appendChild(ctrls);

      audioNodes.listHost = el('div', 'pc-audio-sections');
      wrap.appendChild(audioNodes.listHost);
      audioView.appendChild(wrap);
      audioNodes.scoreSheet = el('section', 'pc-score-sheet');
      audioNodes.scoreSheet.id = 'pc-audio-score-sheet';
      audioNodes.scoreSheet.setAttribute('aria-label', 'Printable teacher record and scoring sheet');
      audioView.appendChild(audioNodes.scoreSheet);
      doc.body.appendChild(audioView);
    }
    function openAudioPlan(plan, given) {
      if (!audioView) buildAudioCompanionView();
      if (view && !view.hidden) { run++; view.hidden = true; }
      if (wsView && !wsView.hidden) { wsRun++; wsView.hidden = true; }
      if (vocabView && !vocabView.hidden) { vocabRun++; vocabView.hidden = true; }
      if (raView && !raView.hidden) { raRun++; raView.hidden = true; }
      if (diView && !diView.hidden) diView.hidden = true;
      stopAudioPlayback();
      audioState = given || {};
      audioPlan = plan || { kind: 'word-sounds', title: 'Worksheet', sections: [], items: [], audio: {}, clipCount: 0, hasSoundGap: true, hasDirections: true };
      audioOpts.mode = (audioPlan.mode === 'probe' || audioPlan.mode === 'check') ? 'probe' : 'practice';
      audioOpts.showAns = false;
      if (audioOpts.mode === 'probe') audioOpts.slow = false;
      var modeSelEl = doc.getElementById ? doc.getElementById('pc-audio-mode') : null;
      if (modeSelEl) modeSelEl.value = audioOpts.mode;
      var showAnsChk = doc.getElementById ? doc.getElementById('pc-audio-show-ans') : null;
      if (showAnsChk) showAnsChk.checked = false;
      var slowChk = doc.getElementById ? doc.getElementById('pc-audio-slow') : null;
      if (slowChk) slowChk.checked = !!audioOpts.slow;
      var applyPlanDir = function (node) {
        if (!node) return;
        if (audioPlan.isRtl) {
          node.dir = 'rtl';
          if (audioPlan.lang) node.lang = audioPlan.lang;
        } else {
          node.removeAttribute('dir');
          node.removeAttribute('lang');
        }
      };
      applyPlanDir(audioNodes.script);
      applyPlanDir(audioNodes.ans);
      audioIdx = 0;
      audioPlayed = Object.create(null);
      audioScores = { studentName: '', examiner: '', items: Object.create(null), notes: '', startedAt: null };
      audioScoredByIdx = Object.create(null);
      if (audioNodes.studentInp) audioNodes.studentInp.value = '';
      if (audioNodes.examinerInp) audioNodes.examinerInp.value = '';
      if (audioNodes.itemNote) audioNodes.itemNote.value = '';
      if (audioNodes.gapBox) audioNodes.gapBox.hidden = !audioPlan.hasSoundGap;
      if (audioNodes.dirBox) audioNodes.dirBox.hidden = !audioPlan.hasDirections;
      audioNodes.heading.textContent = (audioPlan.title || 'Worksheet') + ' \u2014 Worksheet audio player';
      var secWord = audioPlan.kind === 'word-sounds' ? 'activity' : 'section';
      var secWordMany = audioPlan.kind === 'word-sounds' ? 'activities' : 'sections';
      audioNodes.said.textContent = count(audioPlan.sections.length, secWord, secWordMany) + ', ' + count(audioPlan.items.length, 'item') + ' (' + count(audioPlan.clipCount, 'recording') + ' ready offline).' + (audioOpts.mode === 'probe' ? ' Check mode: teacher answers stay hidden until turned on.' : '');
      audioNodes.status.textContent = 'Press Play item or Space to begin with #1.';
      while (audioNodes.listHost.firstChild) audioNodes.listHost.removeChild(audioNodes.listHost.firstChild);
      audioNodes.rows = [];
      audioPlan.sections.forEach(function (sec) {
        var secEl = el('section', 'pc-audio-sec');
        secEl.appendChild(el('h3', 'pc-audio-sec-head', sec.label));
        secEl.appendChild(el('p', 'pc-audio-sec-dir', sec.directions));
        var ul = el('ul', 'pc-audio-list');
        sec.items.forEach(function (it) {
          audioScoredByIdx[it.index] = sec.scored !== false;
          var tag = audioTagOf(it);
          var li = el('li', 'pc-audio-item');
          var num = el('span', 'pc-audio-num', tag);
          var body = el('div', 'pc-audio-item-body');
          body.appendChild(el('span', 'pc-audio-item-label', it.sectionLabel + ' ' + tag + (it.hasAudio ? '' : ' (read aloud)')));
          var subNode = el('span', 'pc-audio-item-sub', it.script);
          applyPlanDir(subNode);
          body.appendChild(subNode);
          var ans = el('span', 'pc-audio-item-ans', 'Answer: ' + it.answer);
          applyPlanDir(ans);
          ans.hidden = !audioOpts.showAns;
          body.appendChild(ans);
          var scoreTag = el('span', 'pc-audio-item-score', '');
          scoreTag.hidden = true;
          body.appendChild(scoreTag);
          var playBtn = el('button', 'btn btn-small', 'Play ' + tag);
          playBtn.type = 'button';
          playBtn.addEventListener('click', function () {
            audioIdx = it.index;
            syncAudioUi();
            playCurrentAudioItem(false);
          });
          li.appendChild(num);
          li.appendChild(body);
          li.appendChild(playBtn);
          ul.appendChild(li);
          audioNodes.rows[it.index] = { li: li, num: num, ans: ans, scoreTag: scoreTag };
        });
        secEl.appendChild(ul);
        audioNodes.listHost.appendChild(secEl);
      });
      renderScoreSheetDom();
      audioOpener = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : audioOpener;
      audioView.hidden = false;
      if (!docEscBound && doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('keydown', onDocKeyDown);
        docEscBound = true;
      }
      doc.body.classList.add('pc-on');
      syncAudioUi();
      if (typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      audioNodes.heading.focus();
    }
    function openWorksheetAudio(given) {
      openAudioPlan(buildWordSoundsAudioPlan(given || {}, {}), given);
    }
    function openVocabAudio(given, opts) {
      openAudioPlan(buildVocabAudioPlan(given || {}, opts || {}), given);
    }
    function openReadAlongAudio(given, opts) {
      openAudioPlan(buildReadAlongAudioPlan(given || {}, opts || {}), given);
    }
    function closeWorksheetAudio() {
      if (!audioView || audioView.hidden) return;
      stopAudioPlayback();
      audioView.hidden = true;
      if (docEscBound && doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onDocKeyDown);
        docEscBound = false;
      }
      doc.body.classList.remove('pc-on');
      if (audioOpener && typeof audioOpener.focus === 'function' && doc.contains(audioOpener)) audioOpener.focus();
    }
    function wireWorksheetAudio(button, getState, opts) {
      if (!button || typeof getState !== 'function') return false;
      if (opts && opts.show) button.hidden = false;
      button.addEventListener('click', function () { audioOpener = button; openWorksheetAudio(getState()); });
      return true;
    }
    function wireVocabAudio(button, getState, opts) {
      if (!button || typeof getState !== 'function') return false;
      if (opts && opts.show) button.hidden = false;
      button.addEventListener('click', function () { audioOpener = button; openVocabAudio(getState()); });
      return true;
    }
    function wireReadAlongAudio(button, getState, opts) {
      if (!button || typeof getState !== 'function') return false;
      if (opts && opts.show) button.hidden = false;
      button.addEventListener('click', function () { audioOpener = button; openReadAlongAudio(getState()); });
      return true;
    }

    function buildDiView() {
      diView = el('section', 'pc');
      diView.id = 'print-di-script-view';
      diView.setAttribute('aria-labelledby', 'pc-di-heading');
      diView.hidden = true;
      var bar = el('div', 'pc-bar');
      var heading = el('h1', '', 'Teacher script');
      heading.id = 'pc-di-heading';
      heading.tabIndex = -1;
      var actions = el('div', 'pc-actions');
      var printBtn = el('button', 'btn btn-primary', TEXT.print);
      printBtn.type = 'button';
      printBtn.addEventListener('click', function () { if (typeof win.print === 'function') win.print(); });
      var copyBtn = el('button', 'btn', 'Copy plain text');
      copyBtn.type = 'button';
      var dlBtn = el('button', 'btn', 'Download HTML');
      dlBtn.type = 'button';
      var timerWrap = el('span', 'pc-di-timer no-print');
      timerWrap.setAttribute('data-di-timer-wrap', '1');
      timerWrap.setAttribute('role', 'group');
      timerWrap.setAttribute('aria-label', 'Small-group pacing timer');
      var timerSel = el('select', 'pc-di-timer-select');
      timerSel.setAttribute('aria-label', 'Pacing timer length');
      timerSel.setAttribute('data-di-timer-preset', '1');
      [['120', '2 min'], ['300', '5 min'], ['600', '10 min']].forEach(function (pair) {
        var opt = el('option', '', pair[1]);
        opt.value = pair[0];
        if (pair[0] === '300') opt.selected = true;
        timerSel.appendChild(opt);
      });
      var timerReadout = el('span', 'pc-di-timer-readout', formatDiTimer(diTimerSec));
      timerReadout.setAttribute('data-di-timer-readout', '1');
      var timerToggle = el('button', 'btn btn-small', 'Start');
      timerToggle.type = 'button';
      timerToggle.setAttribute('data-di-timer-toggle', '1');
      timerToggle.setAttribute('aria-pressed', 'false');
      var timerReset = el('button', 'btn btn-text btn-small', 'Reset');
      timerReset.type = 'button';
      timerReset.setAttribute('data-di-timer-reset', '1');
      timerSel.addEventListener('change', function () {
        var secVal = Number(timerSel.value) || 300;
        diTimerPresetSec = secVal;
        diTimerSec = secVal;
        stopDiTimer();
      });
      timerToggle.addEventListener('click', function () {
        if (diTimerRunning) stopDiTimer();
        else startDiTimer();
      });
      timerReset.addEventListener('click', function () {
        diTimerSec = diTimerPresetSec;
        stopDiTimer();
      });
      timerWrap.appendChild(timerSel);
      timerWrap.appendChild(timerReadout);
      timerWrap.appendChild(timerToggle);
      timerWrap.appendChild(timerReset);
      var backBtn = el('button', 'btn btn-text', TEXT.back);
      backBtn.type = 'button';
      backBtn.addEventListener('click', closeDirectInstructionScript);
      actions.appendChild(printBtn);
      actions.appendChild(copyBtn);
      actions.appendChild(dlBtn);
      actions.appendChild(timerWrap);
      actions.appendChild(backBtn);
      diView.addEventListener('keydown', function (ev) {
        if (!ev || ev.defaultPrevented || diView.hidden || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
        var k = String(ev.key || '');
        if ((k === 't' || k === 'T') && timerToggle && !timerToggle.disabled && !timerToggle.hidden) {
          ev.preventDefault();
          timerToggle.click();
          return;
        }
        if ((k === 'f' || k === 'F') && diView.querySelector('[data-di-filter-missed="1"]')) {
          ev.preventDefault();
          diView.querySelector('[data-di-filter-missed="1"]').click();
          return;
        }
        var rowEl = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('.pc-di-item') : null;
        if (!rowEl) return;
        if (k === '+' || k === '=') {
          var okB = rowEl.querySelector('[data-di-mark="ok"]');
          if (okB) { ev.preventDefault(); okB.click(); }
        } else if (k === '-' || k === '_') {
          var msB = rowEl.querySelector('[data-di-mark="miss"]');
          if (msB) { ev.preventDefault(); msB.click(); }
        } else if (k === 'ArrowDown' || k === 'ArrowUp') {
          var rows = Array.prototype.slice.call(diView.querySelectorAll('.pc-di-item')).filter(function (n) {
            return n.querySelector('[data-di-mark="ok"]') && (!diView.querySelector('.pc-di-sheet.is-di-missed-only') || n.classList.contains('is-tally-miss'));
          });
          var curIdx = rows.indexOf(rowEl);
          if (curIdx >= 0) {
            var nextIdx = k === 'ArrowDown' ? curIdx + 1 : curIdx - 1;
            if (nextIdx >= 0 && nextIdx < rows.length) {
              var onMiss = !!(ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[data-di-mark="miss"]'));
              var nextBtn = rows[nextIdx].querySelector(onMiss ? '[data-di-mark="miss"]' : '[data-di-mark="ok"]') || rows[nextIdx].querySelector('[data-di-mark="ok"]');
              if (nextBtn && typeof nextBtn.focus === 'function') { ev.preventDefault(); nextBtn.focus(); }
            }
          }
        }
      });
      var status = el('p', 'pc-said', '');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      bar.appendChild(heading);
      bar.appendChild(actions);
      bar.appendChild(status);
      var host = el('div', 'pc-sheets');
      diView.appendChild(bar);
      diView.appendChild(host);
      doc.body.appendChild(diView);
      var copyTextWithFallback = function (txt, onOk, onFail) {
        var viaTextarea = function () {
          try {
            if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
            var prev = doc.activeElement;
            var ta = doc.createElement('textarea');
            ta.value = String(txt);
            ta.readOnly = true;
            ta.className = 'pc-copy-buffer';
            doc.body.appendChild(ta);
            ta.focus();
            ta.select();
            var ok = false;
            try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
            doc.body.removeChild(ta);
            if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
            return ok;
          } catch (_) { return false; }
        };
        var fallback = function () { if (viaTextarea()) onOk(); else onFail(); };
        try {
          if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
            var p = win.navigator.clipboard.writeText(txt);
            if (p && typeof p.then === 'function') { p.then(onOk, fallback); return; }
          }
        } catch (_) {}
        fallback();
      };
      copyBtn.addEventListener('click', function () {
        if (!diModel) return;
        var plain = directInstructionScriptToText(diModel);
        copyTextWithFallback(plain, function () { status.textContent = 'Copied the Teacher script.'; }, function () { status.textContent = 'Copy unavailable in this browser; use Print or Download HTML.'; });
      });
      dlBtn.addEventListener('click', function () {
        if (!diModel) return;
        try {
          var activeSize = (wsCustom && wsCustom.pageSize) || (doc.documentElement && doc.documentElement.getAttribute('data-pc-page-size')) || 'letter';
          var html = buildDirectInstructionScriptHtml(diModel, { pageSize: activeSize });
          var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.href = url;
          var baseSlug = String(diModel.packetTitle || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'word-sounds';
          a.download = baseSlug + '-teacher-script' + '.html';
          a.hidden = true;
          var okDl = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okDl = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okDl ? 10000 : 0);
          }
          if (okDl) status.textContent = 'Downloaded the Teacher script (.html).';
        } catch (_) {
          status.textContent = 'Download unavailable in this browser; use Print.';
        }
      });
      diNodes = { heading: heading, status: status, host: host, timerReadout: timerReadout, timerToggle: timerToggle, timerSel: timerSel };
    }

    // The script on the page, drawn from the same list of parts as the printable file and the plain text.
    function drawDirectInstructionScript(given, modelOverride) {
      stopDiAudio();
      diModel = modelOverride || (given && Array.isArray(given.sections) && given.packetTitle
        ? given
        : (given && given.kind === 'vocab_di_script'
          ? buildVocabDiScriptModel(given)
          : (given && given.kind === 'maze_di_script'
            ? buildMazeDiScriptModel(given)
            : (given && given.kind === 'choice_di_script'
              ? buildChoiceDiScriptModel(given)
              : (given && given.kind === 'symbol_runner_di_script'
                ? buildSymbolRunnerDiScriptModel(given)
                : (given && given.kind === 'playlist_di_script'
                  ? buildPlaylistDiScriptModel(given)
                  : (given && given.kind === 'word_cards_di_script'
                    ? buildWordCardsDiScriptModel(given)
                    : (given && given.kind === 'math_routine_di_script'
                      ? buildMathRoutineDiScriptModel(given)
                      : (given && given.kind === 'manipulative_di_script'
                        ? buildManipulativeDiScriptModel(given)
                        : (given && given.kind === 'stem_di_script'
                          ? buildStemDiScriptModel(given)
                          : (given && given.kind === 'life_skills_di_script'
                            ? buildLifeSkillsDiScriptModel(given)
                            : (given && given.kind === 'aac_partner_script'
                              ? buildAacPartnerScriptModel(given)
                              : (given && given.kind === 'sel_coaching_script'
                                ? buildSelCoachingScriptModel(given)
                                : (given && given.kind === 'compile_di_script'
                                  ? buildCompileDiScriptModel(given)
                                  : (given && given.kind === 'custom_di_script'
                                    ? buildCustomDiScriptModel(given)
                                    : buildDirectInstructionScriptModel(given || {}))))))))))))))));
      if (diModel && given && Array.isArray(given.homeLanguages) && given.homeLanguages.length && !diModel.homeLanguages) {
        diModel.homeLanguages = given.homeLanguages.slice();
      }
      var audioMap = diCollectAudioMap(given);
      var missedOrder = [];
      var missedByRow = Object.create(null);
      var okByRow = Object.create(null);
      var rowControls = [];
      var filterMissedOnly = false;
      var lastJumpIdx = -1;
      var sheetRef = null;
      var scriptKind = (given && given.kind) || (diModel && diModel.kind) || 'di_script';
      var missedBar = el('div', 'pc-di-missed-bar no-print');
      missedBar.setAttribute('data-di-missed-bar', '1');
      missedBar.setAttribute('role', 'status');
      missedBar.setAttribute('aria-live', 'polite');
      missedBar.hidden = true;
      var updateMissedBar = function () {
        var unique = [];
        var seen = Object.create(null);
        missedOrder.forEach(function (rowId) {
          var label = missedByRow[rowId];
          if (label && !seen[label]) { seen[label] = true; unique.push(label); }
        });
        var okCount = Object.keys(okByRow).length;
        if (!unique.length) filterMissedOnly = false;
        if (sheetRef) sheetRef.classList.toggle('is-di-missed-only', filterMissedOnly && unique.length > 0);
        missedBar.textContent = '';
        if (!unique.length && !okCount) {
          missedBar.hidden = true;
          return;
        }
        missedBar.hidden = false;
        var sumPill = el('span', 'pc-di-tally-summary', 'Got it: ' + okCount + ' \u00b7 Ask again: ' + unique.length);
        sumPill.setAttribute('data-di-tally-summary', '1');
        missedBar.appendChild(sumPill);
        if (unique.length) {
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(el('strong', '', 'Ask again before closing (' + unique.length + '): '));
          missedBar.appendChild(el('span', 'pc-di-missed-words', unique.join(', ')));
          var filterBtn = el('button', 'btn btn-small', filterMissedOnly ? 'Show all' : ('Show missed only (' + unique.length + ')'));
          filterBtn.type = 'button';
          filterBtn.setAttribute('data-di-filter-missed', '1');
          filterBtn.setAttribute('aria-pressed', String(filterMissedOnly));
          filterBtn.addEventListener('click', function () {
            filterMissedOnly = !filterMissedOnly;
            updateMissedBar();
          });
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(filterBtn);

          var jumpBtn = el('button', 'btn btn-small', 'Jump to missed');
          jumpBtn.type = 'button';
          jumpBtn.setAttribute('data-di-jump-missed', '1');
          jumpBtn.addEventListener('click', function () {
            var missIndices = [];
            for (var ri = 0; ri < rowControls.length; ri++) {
              if (rowControls[ri].li.classList.contains('is-tally-miss')) missIndices.push(ri);
            }
            if (!missIndices.length) return;
            var nextIdx = missIndices.filter(function (i) { return i > lastJumpIdx; })[0];
            if (nextIdx == null) nextIdx = missIndices[0];
            lastJumpIdx = nextIdx;
            var target = rowControls[nextIdx];
            if (target) {
              scrollIntoViewRespectingMotion(target.li, { block: 'center' });
              if (target.missBtn && typeof target.missBtn.focus === 'function') target.missBtn.focus();
            }
          });
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(jumpBtn);

          var mathFacts = unique.filter(function (u) { return /^\d{1,3}\s*[+\-\u2212\u00D7xX*\u00F7/]\s*\d{1,3}$/.test(String(u || '').trim()); }).slice(0, 12);
          var missedSymbols = scriptKind === 'symbol_runner_di_script'
            ? unique.filter(function (u) { return /^[A-Za-z0-9]{1,12}$/.test(String(u || '').trim()); }).slice(0, 12)
            : [];
          var drillWords = [];
          if (!mathFacts.length && !missedSymbols.length) {
            var seenDrill = Object.create(null);
            unique.forEach(function (u) {
              var s = String(u || '').replace(/^Blank\s*#\d+\s*:\s*/i, '').trim();
              if (!/^[A-Za-z][A-Za-z' -]{0,22}$/.test(s) || s.split(/\s+/).length > 2) return;
              var low = s.toLowerCase();
              if (seenDrill[low] || drillWords.length >= 12) return;
              seenDrill[low] = true;
              drillWords.push(s);
            });
          }
          if (mathFacts.length) {
            var mDrill = el('a', 'btn btn-small', 'Rehearse missed facts');
            mDrill.setAttribute('data-di-followup-drill', 'math');
            mDrill.href = 'packets-math-practice.html#rehearse=' + encodeURIComponent(mathFacts.join(',')) + '&script=1';
            mDrill.target = '_blank';
            mDrill.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(mDrill);
            var mLive = el('a', 'btn btn-small', 'Teach live on screen');
            mLive.setAttribute('data-di-teach-live', 'math');
            mLive.href = 'packets-math-teach.html#rehearse=' + encodeURIComponent(mathFacts.slice(0, 8).join(','));
            mLive.target = '_blank';
            mLive.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(mLive);
            var mCheck = el('a', 'btn btn-small', 'Quick check (missed)');
            mCheck.setAttribute('data-di-quick-check', 'math');
            mCheck.href = 'packets-check.html#own=' + encodeURIComponent(mathFacts.slice(0, 12).join('\n'));
            mCheck.target = '_blank';
            mCheck.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(mCheck);
            var mqLines = mathFacts.slice(0, 12).map(function (expr) {
              var fm = /^(\d{1,3})\s*([+\-\u2212\u00D7xX*\u00F7/])\s*(\d{1,3})$/.exec(String(expr || '').trim());
              if (!fm) return '';
              var fa = Number(fm[1]), fop = fm[2], fb = Number(fm[3]);
              var fans = NaN, fsym = fop;
              if (fop === '+') { fans = fa + fb; fsym = '+'; }
              else if (fop === '-' || fop === '\u2212') { fans = fa - fb; fsym = '\u2212'; }
              else if (fop === '\u00D7' || fop === 'x' || fop === 'X' || fop === '*') { fans = fa * fb; fsym = '\u00D7'; }
              else if (fb !== 0 && fa % fb === 0) { fans = fa / fb; fsym = '\u00F7'; }
              if (!isFinite(fans) || fans < 0) return '';
              var fCands = [fans + 1, fans - 1, fans + 2, fans + 10, fans + 3];
              var fDist = [];
              for (var fi = 0; fi < fCands.length && fDist.length < 3; fi++) {
                if (fCands[fi] >= 0 && fCands[fi] !== fans && fDist.indexOf(fCands[fi]) < 0) fDist.push(fCands[fi]);
              }
              return 'What is ' + fa + ' ' + fsym + ' ' + fb + '? | *' + fans + ' | ' + fDist.join(' | ');
            }).filter(Boolean).join('\n');
            if (mqLines) {
              var mOffline = el('a', 'btn btn-small', 'Offline / paper quiz');
              mOffline.setAttribute('data-di-offline-quiz', 'math');
              mOffline.href = 'packets-quiz-export.html#form-title=' + encodeURIComponent('Missed Math Facts Exit Ticket') + '&form-lines=' + encodeURIComponent(mqLines);
              mOffline.target = '_blank';
              mOffline.rel = 'noopener';
              missedBar.appendChild(doc.createTextNode(' '));
              missedBar.appendChild(mOffline);
            }
          } else if (missedSymbols.length) {
            var sDrill = el('a', 'btn btn-small', 'Rehearse missed symbols');
            sDrill.setAttribute('data-di-followup-drill', 'symbols');
            sDrill.href = 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(missedSymbols.join(',')) + '&script=1';
            sDrill.target = '_blank';
            sDrill.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(sDrill);
          } else if (drillWords.length) {
            var wDrill = el('a', 'btn btn-small', 'Word-Card DI drill');
            wDrill.setAttribute('data-di-followup-drill', 'words');
            wDrill.href = 'packets-present-export.html#words=' + encodeURIComponent(drillWords.join(',')) + '&script=1';
            wDrill.target = '_blank';
            wDrill.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(wDrill);
            if (scriptKind === 'vocab_di_script' || scriptKind === 'maze_di_script') {
              var vDrill = el('a', 'btn btn-small', 'Vocab practice (missed)');
              vDrill.setAttribute('data-di-followup-drill', 'vocab');
              vDrill.href = 'packets-vocab.html#rehearse=' + encodeURIComponent(drillWords.join(',')) + '&script=1';
              vDrill.target = '_blank';
              vDrill.rel = 'noopener';
              missedBar.appendChild(doc.createTextNode(' '));
              missedBar.appendChild(vDrill);
              var vLive = el('a', 'btn btn-small', 'Teach vocab live');
              vLive.setAttribute('data-di-teach-live', 'vocab');
              vLive.href = 'packets-vocab-teach.html#words=' + encodeURIComponent(drillWords.join(','));
              vLive.target = '_blank';
              vLive.rel = 'noopener';
              missedBar.appendChild(doc.createTextNode(' '));
              missedBar.appendChild(vLive);
              var singleVmMissed = drillWords.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
              if (singleVmMissed.length) {
                var vmBlend = el('a', 'btn btn-small', 'Blend missed words (' + singleVmMissed.length + ')');
                vmBlend.setAttribute('data-di-blend-missed', '1');
                vmBlend.href = 'packets-make.html#rehearse=' + encodeURIComponent(singleVmMissed.join(',')) + '&teach=words';
                vmBlend.target = '_blank';
                vmBlend.rel = 'noopener';
                missedBar.appendChild(doc.createTextNode(' '));
                missedBar.appendChild(vmBlend);
                if (singleVmMissed.some(function (w) { return w.length >= 6; })) {
                  var vmMorph = el('a', 'btn btn-small', 'Peel morphemes live');
                  vmMorph.setAttribute('data-di-teach-live', 'morphology');
                  vmMorph.href = 'packets-morphology-teach.html#words=' + encodeURIComponent(singleVmMissed.join(','));
                  vmMorph.target = '_blank';
                  vmMorph.rel = 'noopener';
                  missedBar.appendChild(doc.createTextNode(' '));
                  missedBar.appendChild(vmMorph);
                }
              }
            } else if (scriptKind === 'di_script' || scriptKind === 'word_cards_di_script') {
              var pDrill = el('a', 'btn btn-small', 'Phonics practice (missed)');
              pDrill.setAttribute('data-di-followup-drill', 'phonics');
              pDrill.href = 'packets-make.html#rehearse=' + encodeURIComponent(drillWords.join(',')) + '&script=1';
              pDrill.target = '_blank';
              pDrill.rel = 'noopener';
              missedBar.appendChild(doc.createTextNode(' '));
              missedBar.appendChild(pDrill);
              var singleMissed = drillWords.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
              if (singleMissed.length) {
                if (root && root.AlloSoundTeachStudio && typeof root.AlloSoundTeachStudio.open === 'function' && typeof root.AlloSoundTeachStudio.extractLessonWords === 'function') {
                  var blendable = root.AlloSoundTeachStudio.extractLessonWords(Object.assign({}, given || {}, { words: singleMissed }));
                  if (blendable.length) {
                    var bMissed = el('button', 'btn btn-small', 'Blend missed words (' + blendable.length + ')');
                    bMissed.type = 'button';
                    bMissed.setAttribute('data-di-blend-missed', '1');
                    bMissed.addEventListener('click', function () {
                      stopDiAudio();
                      var baseState = Object.assign({}, given || {}, {
                        words: blendable.map(function (wm) { return wm.word; }),
                        initialMode: 'words',
                        canOpenScript: false,
                        onClose: function () { openDirectInstructionScript(given); }
                      });
                      if (!baseState.loadPhonemeClip && audioMap && audioMap.sounds) {
                        baseState.loadPhonemeClip = function (lbl) {
                          var clean = String(lbl || '').trim().toLowerCase();
                          return Promise.resolve((audioMap.sounds && audioMap.sounds[clean]) || '');
                        };
                      }
                      if (!baseState.loadWordClip && audioMap && audioMap.words) {
                        baseState.loadWordClip = function (w) {
                          var clean = String(w || '').trim().toLowerCase();
                          return Promise.resolve((audioMap.words && audioMap.words[clean]) || '');
                        };
                      }
                      root.AlloSoundTeachStudio.open(baseState);
                    });
                    missedBar.appendChild(doc.createTextNode(' '));
                    missedBar.appendChild(bMissed);
                  }
                } else {
                  var bLink = el('a', 'btn btn-small', 'Blend missed words (' + singleMissed.length + ')');
                  bLink.setAttribute('data-di-blend-missed', '1');
                  bLink.href = 'packets-make.html#rehearse=' + encodeURIComponent(singleMissed.join(',')) + '&teach=words';
                  bLink.target = '_blank';
                  bLink.rel = 'noopener';
                  missedBar.appendChild(doc.createTextNode(' '));
                  missedBar.appendChild(bLink);
                }
                var spLive = el('a', 'btn btn-small', 'Teach spelling live');
                spLive.setAttribute('data-di-teach-live', 'spelling');
                spLive.href = 'packets-spelling-teach.html#words=' + encodeURIComponent(singleMissed.join(','));
                spLive.target = '_blank';
                spLive.rel = 'noopener';
                missedBar.appendChild(doc.createTextNode(' '));
                missedBar.appendChild(spLive);
                var chLive = el('a', 'btn btn-small', 'Word chain live');
                chLive.setAttribute('data-di-teach-live', 'chain');
                chLive.href = 'packets-chain-teach.html#words=' + encodeURIComponent(singleMissed.join(','));
                chLive.target = '_blank';
                chLive.rel = 'noopener';
                missedBar.appendChild(doc.createTextNode(' '));
                missedBar.appendChild(chLive);
                if (singleMissed.some(function (w) { return w.length >= 6; })) {
                  var moLive = el('a', 'btn btn-small', 'Peel morphemes live');
                  moLive.setAttribute('data-di-teach-live', 'morphology');
                  moLive.href = 'packets-morphology-teach.html#words=' + encodeURIComponent(singleMissed.join(','));
                  moLive.target = '_blank';
                  moLive.rel = 'noopener';
                  missedBar.appendChild(doc.createTextNode(' '));
                  missedBar.appendChild(moLive);
                }
              }
            }
          }
        }
        var copyTallyBtn = el('button', 'btn btn-small', 'Copy tally');
        copyTallyBtn.type = 'button';
        copyTallyBtn.setAttribute('data-di-copy-tally', '1');
        copyTallyBtn.addEventListener('click', function () {
          var summaryText = (diModel.packetTitle || 'Teacher script')
            + ' \u2014 Got it: ' + okCount + ', Ask again: ' + unique.length
            + (unique.length ? (' (' + unique.join(', ') + ')') : '') + '.';
          var viaTa = function () {
            try {
              if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
              var prev = doc.activeElement;
              var ta = doc.createElement('textarea');
              ta.value = summaryText;
              ta.readOnly = true;
              ta.className = 'pc-copy-buffer';
              doc.body.appendChild(ta);
              ta.focus();
              ta.select();
              var ok = false;
              try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
              doc.body.removeChild(ta);
              if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
              return ok;
            } catch (_) { return false; }
          };
          var onOk = function () { diNodes.status.textContent = 'Copied live tally summary.'; };
          var onFail = function () { diNodes.status.textContent = summaryText; };
          var fb = function () { if (viaTa()) onOk(); else onFail(); };
          if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
            root.navigator.clipboard.writeText(summaryText).then(onOk, fb);
          } else {
            fb();
          }
        });
        missedBar.appendChild(doc.createTextNode(' '));
        missedBar.appendChild(copyTallyBtn);

        var csvTallyBtn = el('button', 'btn btn-small', 'Download tally (.csv)');
        csvTallyBtn.type = 'button';
        csvTallyBtn.setAttribute('data-di-download-tally-csv', '1');
        csvTallyBtn.addEventListener('click', function () {
          var csvCell = function (v) {
            var s = String(v == null ? '' : v);
            if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
            return '"' + s.replace(/"/g, '""') + '"';
          };
          var nowD = new Date();
          var day = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
          var titleStr = (diModel && diModel.packetTitle) || 'Teacher script';
          var csvRows = [['date', 'script', 'item', 'status'].map(csvCell).join(',')];
          rowControls.forEach(function (rc) {
            var st = rc.li.classList.contains('is-tally-ok') ? 'Got it' : (rc.li.classList.contains('is-tally-miss') ? 'Ask again' : '');
            if (!st) return;
            csvRows.push([day, titleStr, rc.label || '', st].map(csvCell).join(','));
          });
          var csvText = '\ufeff' + csvRows.join('\r\n') + '\r\n';
          var UrlApi = root.URL || URL;
          var BlobCtor = root.Blob || Blob;
          var u = '';
          try { u = UrlApi.createObjectURL(new BlobCtor([csvText], { type: 'text/csv;charset=utf-8' })); } catch (_) { u = ''; }
          if (u) {
            var a = doc.createElement('a');
            a.href = u;
            var slug = String(titleStr).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'teacher-script';
            a.download = slug + '-tally-' + day + '.csv';
            var okDl = false;
            try {
              doc.body.appendChild(a);
              a.click();
              okDl = true;
            } finally {
              if (a.parentNode) a.parentNode.removeChild(a);
              if (typeof root.setTimeout === 'function') {
                root.setTimeout(function () { try { UrlApi.revokeObjectURL(u); } catch (_) {} }, okDl ? 15000 : 0);
              } else {
                try { UrlApi.revokeObjectURL(u); } catch (_) {}
              }
            }
            diNodes.status.textContent = 'Downloaded live tally CSV.';
          }
        });
        missedBar.appendChild(doc.createTextNode(' '));
        missedBar.appendChild(csvTallyBtn);

        var clearBtn = el('button', 'btn btn-text btn-small pc-di-clear-marks', 'Clear marks');
        clearBtn.type = 'button';
        clearBtn.addEventListener('click', function () {
          missedOrder = [];
          missedByRow = Object.create(null);
          okByRow = Object.create(null);
          rowControls.forEach(function (rc) {
            rc.li.classList.remove('is-tally-ok', 'is-tally-miss');
            rc.okBtn.setAttribute('aria-pressed', 'false');
            rc.missBtn.setAttribute('aria-pressed', 'false');
          });
          updateMissedBar();
        });
        missedBar.appendChild(clearBtn);
      };
      diNodes.status.textContent = 'Teacher script for ' + diModel.packetTitle + '.';
      diNodes.host.textContent = '';
      var sheet = el('article', 'pc-sheet pc-ws-sheet pc-di-sheet');
      sheetRef = sheet;
      var head = el('header', 'pc-di-head');
      sheet.appendChild(head);
      var partsList = diScriptParts(diModel);
      var hasCorrectionSec = partsList.some(function (pt) { return pt.kind === 'section' && pt.sectionId === 'correction'; });
      var rowSeq = 0;
      var innerNode = function (p) {
        if (p.kind === 'intent') return el('p', 'pc-di-intent', p.text);
        if (p.kind === 'turn') {
          var sayBox = el('div', 'pc-di-say');
          var label = el('p', 'pc-di-label', p.label);
          if (p.note) {
            label.appendChild(doc.createTextNode(' '));
            label.appendChild(el('span', 'pc-di-turn-note', p.note));
          }
          sayBox.appendChild(label);
          var ulS = el('ul', 'pc-di-list');
          p.lines.forEach(function (l) {
            var liS = el('li', '');
            if (l.cue) {
              liS.appendChild(el('strong', 'pc-di-cue', l.cue + ':'));
              liS.appendChild(doc.createTextNode(' '));
            }
            liS.appendChild(doc.createTextNode('\u201c' + l.say + '\u201d'));
            ulS.appendChild(liS);
          });
          sayBox.appendChild(ulS);
          return sayBox;
        }
        if (p.kind === 'group') {
          var groupBox = el('div', 'pc-di-group');
          groupBox.appendChild(el('p', 'pc-di-label', p.label));
          if (p.example) groupBox.appendChild(el('p', 'pc-di-intent', p.example));
          var olG = el('ol', 'pc-di-steps');
          p.steps.forEach(function (st) {
            var liG = el('li', '');
            liG.appendChild(el('strong', '', st.step + ':'));
            liG.appendChild(doc.createTextNode(' \u201c' + st.say + '\u201d '));
            liG.appendChild(el('span', 'pc-di-turn-note', st.note));
            olG.appendChild(liG);
          });
          groupBox.appendChild(olG);
          return groupBox;
        }
        if (p.kind === 'does') {
          var ulD = el('ul', 'pc-di-do');
          p.lines.forEach(function (l) { ulD.appendChild(el('li', '', l)); });
          return ulD;
        }
        if (p.kind === 'key') return el('p', 'pc-di-key', p.text);
        if (p.kind === 'items') {
          var ulI = el('ul', 'pc-di-items' + (p.tally ? ' pc-di-rows' : ''));
          p.items.forEach(function (it) {
            var li = el('li', 'pc-di-item');
            var clipUri = (it.soundKey && audioMap.sounds[String(it.soundKey).toLowerCase()])
              || (it.wordKey && audioMap.words[String(it.wordKey).toLowerCase()]) || '';
            if (clipUri) {
              var playBtn = el('button', 'btn btn-small pc-di-play no-print', '\u25b6');
              playBtn.type = 'button';
              playBtn.setAttribute('data-di-play', '1');
              playBtn.setAttribute('aria-pressed', 'false');
              playBtn.setAttribute('aria-label', 'Play ' + it.primary);
              playBtn.addEventListener('click', function () { playDiAudio(clipUri, playBtn, it.primary); });
              li.appendChild(playBtn);
            }
            if (it.soundKey && root && root.AlloSoundTeachStudio && typeof root.AlloSoundTeachStudio.open === 'function') {
              var teachBtn = el('button', 'btn btn-small pc-di-teach-btn no-print', 'Teach');
              teachBtn.type = 'button';
              teachBtn.setAttribute('data-di-teach-sound', String(it.soundKey).toLowerCase());
              teachBtn.setAttribute('aria-label', 'Open interactive teaching sequence for ' + it.primary);
              teachBtn.addEventListener('click', function () {
                stopDiAudio();
                var soundTarget = String(it.soundKey).toLowerCase();
                var baseState = Object.assign({}, given || {}, {
                  sound: soundTarget,
                  canOpenScript: false,
                  onClose: function () { openDirectInstructionScript(given); }
                });
                if (!baseState.loadPhonemeClip && audioMap && audioMap.sounds) {
                  baseState.loadPhonemeClip = function (lbl) {
                    var clean = String(lbl || '').trim().toLowerCase();
                    return Promise.resolve((audioMap.sounds && audioMap.sounds[clean]) || '');
                  };
                }
                root.AlloSoundTeachStudio.open(baseState);
              });
              li.appendChild(teachBtn);
            } else if (!it.soundKey && it.wordKey && /^[a-z][a-z'-]{0,23}$/i.test(String(it.wordKey).trim()) && root && root.AlloSoundTeachStudio && typeof root.AlloSoundTeachStudio.open === 'function' && typeof root.AlloSoundTeachStudio.extractLessonWords === 'function') {
              var wordKeyLower = String(it.wordKey).trim().toLowerCase();
              var wordCheckState = Object.assign({}, given || {}, { words: [wordKeyLower] });
              if (root.AlloSoundTeachStudio.extractLessonWords(wordCheckState).length) {
                var blendBtn = el('button', 'btn btn-small pc-di-teach-btn no-print', 'Blend');
                blendBtn.type = 'button';
                blendBtn.setAttribute('data-di-teach-word', wordKeyLower);
                blendBtn.setAttribute('aria-label', 'Open interactive sound blending sequence for ' + it.primary);
                blendBtn.addEventListener('click', function () {
                  stopDiAudio();
                  var allLessonWords = [];
                  var seenW = Object.create(null);
                  (Array.isArray(p.items) ? p.items : []).forEach(function (row) {
                    var rw = String((row && row.wordKey) || '').trim().toLowerCase();
                    if (rw && /^[a-z][a-z'-]{0,23}$/.test(rw) && !seenW[rw] && allLessonWords.length < 24) {
                      seenW[rw] = true;
                      allLessonWords.push(rw);
                    }
                  });
                  if (!seenW[wordKeyLower]) allLessonWords.unshift(wordKeyLower);
                  var baseState = Object.assign({}, given || {}, {
                    words: allLessonWords,
                    initialMode: 'words',
                    focusWord: wordKeyLower,
                    canOpenScript: false,
                    onClose: function () { openDirectInstructionScript(given); }
                  });
                  if (!baseState.loadPhonemeClip && audioMap && audioMap.sounds) {
                    baseState.loadPhonemeClip = function (lbl) {
                      var clean = String(lbl || '').trim().toLowerCase();
                      return Promise.resolve((audioMap.sounds && audioMap.sounds[clean]) || '');
                    };
                  }
                  if (!baseState.loadWordClip && audioMap && audioMap.words) {
                    baseState.loadWordClip = function (w) {
                      var clean = String(w || '').trim().toLowerCase();
                      return Promise.resolve((audioMap.words && audioMap.words[clean]) || '');
                    };
                  }
                  root.AlloSoundTeachStudio.open(baseState);
                });
                li.appendChild(blendBtn);
              }
            }
            li.appendChild(el('strong', 'pc-di-item-main', it.primary));
            li.appendChild(el('span', 'pc-di-item-sub', it.secondary));
            if (it.href && !/\.\./.test(String(it.href)) && /^[a-z0-9_.-]+\.html(?:#[^\s<>"']*)?$/i.test(String(it.href))) {
              var launchLink = el('a', 'btn btn-small no-print', String(it.hrefLabel || 'Open station'));
              launchLink.href = String(it.href);
              launchLink.target = '_blank';
              launchLink.rel = 'noopener';
              launchLink.setAttribute('data-di-item-launch', '1');
              li.appendChild(launchLink);
            }
            if (p.tally && it.tally !== false) {
              var rid = 'r' + (++rowSeq);
              var liveWrap = el('span', 'pc-di-tally pc-di-tally-live no-print');
              liveWrap.setAttribute('role', 'group');
              liveWrap.setAttribute('aria-label', 'Mark ' + it.primary);
              var okBtn = el('button', 'pc-di-tally-btn', '+');
              okBtn.type = 'button';
              okBtn.setAttribute('data-di-mark', 'ok');
              okBtn.setAttribute('aria-pressed', 'false');
              okBtn.setAttribute('aria-label', it.primary + ': right on first try');
              var missBtn = el('button', 'pc-di-tally-btn', '\u2212');
              missBtn.type = 'button';
              missBtn.setAttribute('data-di-mark', 'miss');
              missBtn.setAttribute('aria-pressed', 'false');
              missBtn.setAttribute('aria-label', it.primary + ': missed, ask again');
              okBtn.addEventListener('click', function () {
                var next = okBtn.getAttribute('aria-pressed') !== 'true';
                okBtn.setAttribute('aria-pressed', String(next));
                missBtn.setAttribute('aria-pressed', 'false');
                li.classList.toggle('is-tally-ok', next);
                li.classList.remove('is-tally-miss');
                if (next) okByRow[rid] = it.primary;
                else delete okByRow[rid];
                delete missedByRow[rid];
                updateMissedBar();
              });
              missBtn.addEventListener('click', function () {
                var next = missBtn.getAttribute('aria-pressed') !== 'true';
                missBtn.setAttribute('aria-pressed', String(next));
                okBtn.setAttribute('aria-pressed', 'false');
                li.classList.toggle('is-tally-miss', next);
                li.classList.remove('is-tally-ok');
                delete okByRow[rid];
                if (next) {
                  if (missedOrder.indexOf(rid) < 0) missedOrder.push(rid);
                  missedByRow[rid] = it.primary;
                } else {
                  delete missedByRow[rid];
                }
                updateMissedBar();
              });
              var rowIndex = rowControls.length;
              var onDiTallyKey = function (ev) {
                if (!ev || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
                var k = ev.key;
                if (k === '+' || k === '=') {
                  if (ev.repeat) return;
                  ev.preventDefault();
                  ev.stopPropagation();
                  if (okBtn.getAttribute('aria-pressed') !== 'true') okBtn.click();
                  var nextOk = rowControls[rowIndex + 1];
                  if (nextOk && nextOk.okBtn && typeof nextOk.okBtn.focus === 'function') nextOk.okBtn.focus();
                } else if (k === '-' || k === '_') {
                  if (ev.repeat) return;
                  ev.preventDefault();
                  ev.stopPropagation();
                  if (missBtn.getAttribute('aria-pressed') !== 'true') missBtn.click();
                  var nextMiss = rowControls[rowIndex + 1];
                  if (nextMiss && nextMiss.missBtn && typeof nextMiss.missBtn.focus === 'function') nextMiss.missBtn.focus();
                } else if (k === 'ArrowDown' || k === 'ArrowUp') {
                  ev.preventDefault();
                  ev.stopPropagation();
                  var delta = k === 'ArrowDown' ? 1 : -1;
                  var targetRow = rowControls[rowIndex + delta];
                  if (targetRow) {
                    var btnToFocus = ev.currentTarget === missBtn ? targetRow.missBtn : targetRow.okBtn;
                    if (btnToFocus && typeof btnToFocus.focus === 'function') btnToFocus.focus();
                  }
                }
              };
              okBtn.addEventListener('keydown', onDiTallyKey);
              missBtn.addEventListener('keydown', onDiTallyKey);
              rowControls.push({ li: li, okBtn: okBtn, missBtn: missBtn, label: it.primary });
              liveWrap.appendChild(okBtn);
              liveWrap.appendChild(missBtn);
              li.appendChild(liveWrap);
              var tallyPrint = el('span', 'pc-di-tally pc-di-tally-print', DI_TALLY_BOXES);
              tallyPrint.setAttribute('aria-hidden', 'true');
              li.appendChild(tallyPrint);
            }
            ulI.appendChild(li);
          });
          return ulI;
        }
        if (p.kind === 'notes') {
          var notesBox = el('div', 'pc-di-notes');
          p.lines.forEach(function (n) { notesBox.appendChild(el('p', 'pc-di-bridge', n)); });
          return notesBox;
        }
        return null;
      };
      partsList.forEach(function (part) {
        if (part.kind === 'title') head.appendChild(el('h3', 'pc-di-title', part.text));
        else if (part.kind === 'sub') head.appendChild(el('p', 'pc-di-sub', part.text));
        else if (part.kind === 'tagline') head.appendChild(el('p', 'pc-di-tag', part.text));
        else if (part.kind === 'notice') head.appendChild(el('p', 'pc-di-notice', part.text));
        else if (part.kind === 'objective') head.appendChild(el('p', 'pc-di-obj', 'Objective: ' + part.text));
        else if (part.kind === 'long') head.appendChild(el('p', 'pc-di-long', part.text));
        else if (part.kind === 'howto') head.appendChild(el('p', 'pc-di-howto', part.text));
        else if (part.kind === 'empty') sheet.appendChild(el('p', 'pc-di-empty', part.text));
        else if (part.kind === 'box') {
          var box = el('section', 'pc-di-sec pc-di-box ' + (part.cls === 'l1' ? 'pc-di-l1' : 'pc-di-follow'));
          box.appendChild(el('h4', '', part.title));
          if (part.lead) box.appendChild(el('p', 'pc-di-guard', part.lead));
          if (part.cls === 'l1') {
            var ulL1 = el('ul', 'pc-di-list');
            part.lines.forEach(function (l) { ulL1.appendChild(el('li', '', l)); });
            box.appendChild(ulL1);
          } else {
            part.lines.forEach(function (l) { box.appendChild(el('p', 'pc-di-follow-line', l)); });
          }
          sheet.appendChild(box);
        } else if (part.kind === 'section') {
          var sec = el('section', 'pc-di-sec' + (part.breakBefore ? ' pc-di-break' : ''));
          if (part.sectionId === 'correction') {
            sec.id = 'pc-di-sec-correction';
            sec.tabIndex = -1;
          }
          // The heading stays with what follows it, so it is never alone at the foot of a printed page.
          var keep = el('div', 'pc-di-keep');
          var secHeadRow = el('div', 'pc-di-sec-head');
          secHeadRow.appendChild(el('h4', '', part.title + (part.minutes ? ' (' + part.minutes + ' min)' : '')));
          if (hasCorrectionSec && part.sectionId && part.sectionId.indexOf('test_') === 0) {
            var jumpLink = el('a', 'pc-di-jump no-print', 'Fix a miss');
            jumpLink.href = '#pc-di-sec-correction';
            jumpLink.setAttribute('data-di-jump-fix', '1');
            jumpLink.addEventListener('click', function (ev) {
              var target = doc.getElementById('pc-di-sec-correction');
              if (target) {
                ev.preventDefault();
                try { target.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (_) {}
                try { target.focus(); } catch (_) {}
              }
            });
            secHeadRow.appendChild(jumpLink);
          }
          keep.appendChild(secHeadRow);
          sec.appendChild(keep);
          var keepTo = -1;
          part.parts.some(function (p, i) { if (p.kind !== 'intent') { keepTo = i; return true; } return false; });
          if (keepTo >= 0 && part.parts[keepTo].kind === 'items') keepTo -= 1;
          part.parts.forEach(function (p, i) {
            var node = innerNode(p);
            if (node) (i <= keepTo ? keep : sec).appendChild(node);
          });
          sheet.appendChild(sec);
        } else if (part.kind === 'caveats') {
          var foot = el('div', 'pc-di-foot');
          part.lines.forEach(function (c) { foot.appendChild(el('p', '', c)); });
          sheet.appendChild(foot);
        }
      });
      if (rowControls.length) {
        var kbdHint = el('p', 'pc-di-howto no-print', 'Keyboard tally: press + (Got it), \u2212 (Ask again), \u2191/\u2193 (move rows), F (missed only).');
        kbdHint.setAttribute('data-di-kbd-hint', '1');
        head.appendChild(kbdHint);
      }
      if (diModel && !diModel.isCheckMode && Array.isArray(diModel.homeLanguages) && diModel.homeLanguages.length
        && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.getBilingualFamilyDiCues === 'function') {
        var famDomain = scriptKind === 'aac_partner_script' ? 'aac' : (scriptKind === 'sel_coaching_script' ? 'sel' : 'general');
        var famCues = win.AlloPacketHandoff.getBilingualFamilyDiCues(diModel.homeLanguages, famDomain);
        if (famCues.length) {
          var famBox = el('section', 'pc-di-sec pc-di-box pc-di-l1');
          famBox.setAttribute('data-di-family-bridge', '1');
          famBox.appendChild(el('h4', '', 'Home-Language Family Carryover Note'));
          famCues.forEach(function (c) {
            var pCue = el('p', 'pc-di-bridge', '');
            pCue.setAttribute('lang', c.code);
            pCue.setAttribute('dir', c.dir);
            var stName = el('strong', '', c.name + ': ');
            pCue.appendChild(stName);
            pCue.appendChild(doc.createTextNode(c.text));
            famBox.appendChild(pCue);
          });
          sheet.appendChild(famBox);
        }
      }
      sheet.appendChild(missedBar);
      diNodes.host.appendChild(sheet);
    }

    function openDirectInstructionScript(given) {
      if (!diView) buildDiView();
      if (view && !view.hidden) { run++; view.hidden = true; }
      if (wsView && !wsView.hidden) { wsRun++; wsView.hidden = true; }
      if (vocabView && !vocabView.hidden) { vocabRun++; vocabView.hidden = true; }
      if (raView && !raView.hidden) { raRun++; raView.hidden = true; }
      if (audioView && !audioView.hidden) { stopAudioPlayback(); audioView.hidden = true; }
      // The maker hands "own" as a function that answers later. Draw now with the file's own sounds, then draw again
      // when the teacher's sounds arrive (the built file already carries them for the words it uses).
      var state = given || {};
      var ownLater = null;
      if (typeof state.own === 'function') {
        var ownNow = null;
        try { ownNow = state.own(cleanWords(state.words || [])); } catch (_) { ownNow = null; }
        if (ownNow && typeof ownNow.then === 'function') {
          ownLater = ownNow;
          state = Object.assign({}, state, { own: null });
        } else if (ownNow && typeof ownNow === 'object' && !Array.isArray(ownNow)) {
          state = Object.assign({}, state, { own: ownNow });
        }
      }
      var drawRun = ++diRun;
      drawDirectInstructionScript(state);
      if (ownLater) {
        ownLater.then(function (found) {
          if (drawRun !== diRun || !diView || diView.hidden || !found || typeof found !== 'object') return;
          if (!diResolveOwn(found, [])) return;
          drawDirectInstructionScript(Object.assign({}, state, { own: found }));
        }, function () {});
      }
      if (doc.activeElement && doc.activeElement !== doc.body && !diView.contains(doc.activeElement)) {
        diOpener = doc.activeElement;
      }
      diView.hidden = false;
      if (!docEscBound && doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('keydown', onDocKeyDown);
        docEscBound = true;
      }
      doc.body.classList.add('pc-on');
      if (typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      diNodes.heading.focus();
    }

    function closeDirectInstructionScript() {
      if (!diView || diView.hidden) return;
      stopDiAudio();
      stopDiTimer();
      diRun++;
      diView.hidden = true;
      if (docEscBound && doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onDocKeyDown);
        docEscBound = false;
      }
      doc.body.classList.remove('pc-on');
      if (diOpener && typeof diOpener.focus === 'function' && doc.contains(diOpener)) diOpener.focus();
    }

    function openVocabDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'vocab_di_script' });
      openDirectInstructionScript(st);
    }

    function openMazeDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'maze_di_script' });
      openDirectInstructionScript(st);
    }

    function openChoiceDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'choice_di_script' });
      openDirectInstructionScript(st);
    }

    function openSymbolRunnerDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'symbol_runner_di_script' });
      openDirectInstructionScript(st);
    }

    function openPlaylistDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'playlist_di_script' });
      openDirectInstructionScript(st);
    }

    function openWordCardsDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'word_cards_di_script' });
      openDirectInstructionScript(st);
    }

    function openMathRoutineDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'math_routine_di_script' });
      openDirectInstructionScript(st);
    }

    function openManipulativeDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'manipulative_di_script' });
      openDirectInstructionScript(st);
    }

    function openStemDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'stem_di_script' });
      openDirectInstructionScript(st);
    }

    function openLifeSkillsDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'life_skills_di_script' });
      openDirectInstructionScript(st);
    }

    function openAacPartnerScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'aac_partner_script' });
      openDirectInstructionScript(st);
    }

    function openSelCoachingScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'sel_coaching_script' });
      openDirectInstructionScript(st);
    }

    function openCompileDiScript(given) {
      var st = Object.assign({}, given || {}, { kind: 'compile_di_script' });
      openDirectInstructionScript(st);
    }

    function openCustomDiScript(given) {
      var st = (given && Array.isArray(given.sections) && given.packetTitle)
        ? given
        : Object.assign({}, given || {}, { kind: 'custom_di_script' });
      openDirectInstructionScript(st);
    }

    function wireDirectInstructionScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.hidden = false;
      button.addEventListener('click', function () { diOpener = button; openDirectInstructionScript(getState()); });
      return true;
    }

    function wireVocabDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.addEventListener('click', function () { diOpener = button; openVocabDiScript(getState()); });
      return true;
    }

    function wireMazeDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.addEventListener('click', function () { diOpener = button; openMazeDiScript(getState()); });
      return true;
    }

    function wireChoiceDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.addEventListener('click', function () { diOpener = button; openChoiceDiScript(getState()); });
      return true;
    }

    function wireSymbolRunnerDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.addEventListener('click', function () { diOpener = button; openSymbolRunnerDiScript(getState()); });
      return true;
    }

    function wirePlaylistDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.addEventListener('click', function () { diOpener = button; openPlaylistDiScript(getState()); });
      return true;
    }

    function wireWordCardsDiScript(button, getState) {
      if (!button || typeof getState !== 'function') return false;
      button.addEventListener('click', function () { diOpener = button; openWordCardsDiScript(getState()); });
      return true;
    }

    function getCustomizerOptions(kind) {
      var k = String(kind || 'ws').trim().toLowerCase();
      var cust = wsCustom;
      var mounted = !!wsCustomizer;
      if (k === 'vocab' || k === 'vocabulary') {
        cust = vocabCustom;
        mounted = !!vocabCustomizer;
      } else if (k === 'ra' || k === 'read_along' || k === 'read-along' || k === 'readalong') {
        cust = raCustom;
        mounted = !!raCustomizer;
      }
      if (!mounted || !cust) return null;
      return {
        mounted: true,
        fontFamily: wsNormalizeFontFamily(cust.fontFamily),
        pageSize: wsNormalizePageSize(cust.pageSize),
        bilingualLang: wsNormalizeBilingualLang(cust.bilingualLang),
        selfReflection: !!cust.selfReflection,
        form: wsNormalizeForm(cust.form),
        density: wsNormalizeDensity(cust.density),
        easier: !!cust.easier
      };
    }

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', function () {
        stopAudioPlayback();
        stopDiAudio();
        stopDiTimer();
      });
    }

    return {
      open: open, close: close, wire: wire, options: options, view: function () { return view; },
      openWorksheet: openWorksheet, closeWorksheet: closeWorksheet, wireWorksheet: wireWorksheet,
      worksheetOptions: wsOptions, worksheetView: function () { return wsView; },
      getCustomizerOptions: getCustomizerOptions,
      buildWordSoundsWorksheetHtml: buildWordSoundsWorksheetHtml,
      buildWordSoundsTeacherKeyHtml: buildWordSoundsTeacherKeyHtml,
      buildWordSoundsDocxModel: buildWsDocxModel,
      buildVocabDocxModel: buildVocabDocxModel,
      buildReadAlongDocxModel: buildReadAlongDocxModel,
      ensureDocx: ensureDocx,
      prepareDocxModelAsync: prepareDocxModelAsync,
      buildAudioCompanionHtml: buildAudioCompanionHtmlFromPlan,
      buildWordSoundsAudioPlan: buildWordSoundsAudioPlan,
      buildWordSoundsAudioCompanionHtml: buildWordSoundsAudioCompanionHtml,
      buildWordSoundsScoringSheetHtml: buildWordSoundsScoringSheetHtml,
      buildVocabAudioPlan: buildVocabAudioPlan,
      buildVocabAudioCompanionHtml: buildVocabAudioCompanionHtml,
      buildVocabScoringSheetHtml: buildVocabScoringSheetHtml,
      buildReadAlongAudioPlan: buildReadAlongAudioPlan,
      buildReadAlongAudioCompanionHtml: buildReadAlongAudioCompanionHtml,
      buildReadAlongScoringSheetHtml: buildReadAlongScoringSheetHtml,
      buildAudioScoringSheetHtml: buildAudioScoringSheetHtml,
      buildAudioScoresCsv: buildAudioScoresCsv,
      buildAudioResultsJson: buildAudioResultsJson,
      detectAudioCeiling: detectAudioCeiling,
      buildLetterTracingStripSvg: buildLetterTracingStripSvg,
      wsLetterStrokeCue: wsLetterStrokeCue,
      openWorksheetAudio: openWorksheetAudio, closeWorksheetAudio: closeWorksheetAudio, wireWorksheetAudio: wireWorksheetAudio,
      openDirectInstructionScript: openDirectInstructionScript, closeDirectInstructionScript: closeDirectInstructionScript, wireDirectInstructionScript: wireDirectInstructionScript,
      openVocabDiScript: openVocabDiScript, wireVocabDiScript: wireVocabDiScript,
      openMazeDiScript: openMazeDiScript, wireMazeDiScript: wireMazeDiScript,
      openChoiceDiScript: openChoiceDiScript, wireChoiceDiScript: wireChoiceDiScript,
      openSymbolRunnerDiScript: openSymbolRunnerDiScript, wireSymbolRunnerDiScript: wireSymbolRunnerDiScript,
      openPlaylistDiScript: openPlaylistDiScript, wirePlaylistDiScript: wirePlaylistDiScript,
      openWordCardsDiScript: openWordCardsDiScript, wireWordCardsDiScript: wireWordCardsDiScript,
      openMathRoutineDiScript: openMathRoutineDiScript,
      openManipulativeDiScript: openManipulativeDiScript,
      openStemDiScript: openStemDiScript,
      openLifeSkillsDiScript: openLifeSkillsDiScript,
      openAacPartnerScript: openAacPartnerScript,
      openSelCoachingScript: openSelCoachingScript,
      openCompileDiScript: openCompileDiScript,
      openCustomDiScript: openCustomDiScript,
      buildCustomDiScriptModel: buildCustomDiScriptModel,
      customDiScriptToText: customDiScriptToText,
      buildCustomDiScriptHtml: buildCustomDiScriptHtml,
      buildMathRoutineDiScriptModel: buildMathRoutineDiScriptModel,
      buildManipulativeDiScriptModel: buildManipulativeDiScriptModel,
      buildStemDiScriptModel: buildStemDiScriptModel,
      buildLifeSkillsDiScriptModel: buildLifeSkillsDiScriptModel,
      buildAacPartnerScriptModel: buildAacPartnerScriptModel,
      buildSelCoachingScriptModel: buildSelCoachingScriptModel,
      buildCompileDiScriptModel: buildCompileDiScriptModel,
      buildDirectInstructionScriptModel: buildDirectInstructionScriptModel,
      directInstructionScriptToText: directInstructionScriptToText,
      buildDirectInstructionScriptHtml: buildDirectInstructionScriptHtml,
      buildVocabDiScriptModel: buildVocabDiScriptModel,
      vocabDiScriptToText: vocabDiScriptToText,
      buildVocabDiScriptHtml: buildVocabDiScriptHtml,
      buildMazeDiScriptModel: buildMazeDiScriptModel,
      mazeDiScriptToText: mazeDiScriptToText,
      buildMazeDiScriptHtml: buildMazeDiScriptHtml,
      buildChoiceDiScriptModel: buildChoiceDiScriptModel,
      choiceDiScriptToText: choiceDiScriptToText,
      buildChoiceDiScriptHtml: buildChoiceDiScriptHtml,
      buildSymbolRunnerDiScriptModel: buildSymbolRunnerDiScriptModel,
      symbolRunnerDiScriptToText: symbolRunnerDiScriptToText,
      buildSymbolRunnerDiScriptHtml: buildSymbolRunnerDiScriptHtml,
      buildPlaylistDiScriptModel: buildPlaylistDiScriptModel,
      playlistDiScriptToText: playlistDiScriptToText,
      buildPlaylistDiScriptHtml: buildPlaylistDiScriptHtml,
      buildWordCardsDiScriptModel: buildWordCardsDiScriptModel,
      wordCardsDiScriptToText: wordCardsDiScriptToText,
      buildWordCardsDiScriptHtml: buildWordCardsDiScriptHtml,
      diScriptView: function () { return diView; },
      openVocabAudio: openVocabAudio, wireVocabAudio: wireVocabAudio,
      openReadAlongAudio: openReadAlongAudio, wireReadAlongAudio: wireReadAlongAudio,
      worksheetAudioView: function () { return audioView; },
      openVocabWorksheet: openVocabWorksheet, closeVocabWorksheet: closeVocabWorksheet, wireVocabWorksheet: wireVocabWorksheet,
      vocabWorksheetOptions: vocabOptions, vocabWorksheetView: function () { return vocabView; },
      buildVocabWorksheetHtml: buildVocabWorksheetHtml,
      buildVocabTeacherKeyHtml: buildVocabTeacherKeyHtml,
      buildVocabFrayerHtml: buildVocabFrayerHtml,
      buildVocabDuplexFlashcardsHtml: buildVocabDuplexFlashcardsHtml,
      openReadAlongWorksheet: openReadAlongWorksheet, closeReadAlongWorksheet: closeReadAlongWorksheet, wireReadAlongWorksheet: wireReadAlongWorksheet,
      readAlongWorksheetOptions: raOptions, readAlongWorksheetView: function () { return raView; },
      buildReadAlongWorksheetModel: buildReadAlongWorksheetModel,
      buildReadAlongWorksheetHtml: buildReadAlongWorksheetHtmlFromModel,
      buildReadAlongWorksheetHtmlFromModel: buildReadAlongWorksheetHtmlFromModel,
      buildReadAlongTeacherKeyHtml: buildReadAlongTeacherKeyHtml,
      normalizeWorksheetModel: normalizeWorksheetModel,
      normalizeVocabWorksheetModel: normalizeVocabWorksheetModel,
      serializeWorksheetTemplate: serializeWorksheetTemplate,
      extractWorksheetTemplate: extractWorksheetTemplate,
      WS_PRESETS_KEY: WS_PRESETS_KEY,
      WS_TEMPLATE_MAX_BYTES: WS_TEMPLATE_MAX_BYTES
    };
  }

  var api = root && root.document ? create(root.document, root) : {};
  api.VERSION = VERSION;
  api.SIZES = SIZES;
  api.TEXT = TEXT;
  api.WS_ACTIVITIES = WS_ACTIVITIES;
  api.WS_PRESETS_KEY = WS_PRESETS_KEY;
  api.WS_TEMPLATE_MAX_BYTES = WS_TEMPLATE_MAX_BYTES;
  api.create = create;
  api.layout = layout;
  api.lengthClass = lengthClass;
  api.picturesOf = picturesOf;
  api.creditsFor = creditsFor;
  api.normalizeWorksheetModel = normalizeWorksheetModel;
  api.normalizeVocabWorksheetModel = normalizeVocabWorksheetModel;
  api.serializeWorksheetTemplate = serializeWorksheetTemplate;
  api.extractWorksheetTemplate = extractWorksheetTemplate;
  api.buildWordSoundsWorksheetHtml = buildWordSoundsWorksheetHtml;
  api.buildWordSoundsTeacherKeyHtml = buildWordSoundsTeacherKeyHtml;
  api.buildDirectInstructionScriptModel = buildDirectInstructionScriptModel;
  api.directInstructionScriptToText = directInstructionScriptToText;
  api.buildDirectInstructionScriptHtml = buildDirectInstructionScriptHtml;
  api.buildVocabDiScriptModel = buildVocabDiScriptModel;
  api.vocabDiScriptToText = vocabDiScriptToText;
  api.buildVocabDiScriptHtml = buildVocabDiScriptHtml;
  api.buildMazeDiScriptModel = buildMazeDiScriptModel;
  api.mazeDiScriptToText = mazeDiScriptToText;
  api.buildMazeDiScriptHtml = buildMazeDiScriptHtml;
  api.buildChoiceDiScriptModel = buildChoiceDiScriptModel;
  api.choiceDiScriptToText = choiceDiScriptToText;
  api.buildChoiceDiScriptHtml = buildChoiceDiScriptHtml;
  api.buildSymbolRunnerDiScriptModel = buildSymbolRunnerDiScriptModel;
  api.symbolRunnerDiScriptToText = symbolRunnerDiScriptToText;
  api.buildSymbolRunnerDiScriptHtml = buildSymbolRunnerDiScriptHtml;
  api.buildPlaylistDiScriptModel = buildPlaylistDiScriptModel;
  api.playlistDiScriptToText = playlistDiScriptToText;
  api.buildPlaylistDiScriptHtml = buildPlaylistDiScriptHtml;
  api.buildWordCardsDiScriptModel = buildWordCardsDiScriptModel;
  api.wordCardsDiScriptToText = wordCardsDiScriptToText;
  api.buildWordCardsDiScriptHtml = buildWordCardsDiScriptHtml;
  api.buildCustomDiScriptModel = buildCustomDiScriptModel;
  api.customDiScriptToText = customDiScriptToText;
  api.buildCustomDiScriptHtml = buildCustomDiScriptHtml;
  api.buildMathRoutineDiScriptModel = buildMathRoutineDiScriptModel;
  api.buildManipulativeDiScriptModel = buildManipulativeDiScriptModel;
  api.buildStemDiScriptModel = buildStemDiScriptModel;
  api.buildLifeSkillsDiScriptModel = buildLifeSkillsDiScriptModel;
  api.buildAacPartnerScriptModel = buildAacPartnerScriptModel;
  api.buildSelCoachingScriptModel = buildSelCoachingScriptModel;
  api.buildCompileDiScriptModel = buildCompileDiScriptModel;
  api.buildAudioCompanionHtml = buildAudioCompanionHtmlFromPlan;
  api.buildWordSoundsAudioPlan = buildWordSoundsAudioPlan;
  api.buildWordSoundsAudioCompanionHtml = buildWordSoundsAudioCompanionHtml;
  api.buildWordSoundsScoringSheetHtml = buildWordSoundsScoringSheetHtml;
  api.buildVocabAudioPlan = buildVocabAudioPlan;
  api.buildVocabAudioCompanionHtml = buildVocabAudioCompanionHtml;
  api.buildVocabScoringSheetHtml = buildVocabScoringSheetHtml;
  api.buildReadAlongAudioPlan = buildReadAlongAudioPlan;
  api.buildReadAlongAudioCompanionHtml = buildReadAlongAudioCompanionHtml;
  api.buildReadAlongScoringSheetHtml = buildReadAlongScoringSheetHtml;
  api.buildAudioScoringSheetHtml = buildAudioScoringSheetHtml;
  api.buildAudioScoresCsv = buildAudioScoresCsv;
  api.buildAudioResultsJson = buildAudioResultsJson;
  api.detectAudioCeiling = detectAudioCeiling;
  api.buildLetterTracingStripSvg = buildLetterTracingStripSvg;
  api.wsLetterStrokeCue = wsLetterStrokeCue;
  api.buildVocabWorksheetHtml = buildVocabWorksheetHtml;
  api.buildVocabTeacherKeyHtml = buildVocabTeacherKeyHtml;
  api.buildVocabFrayerHtml = buildVocabFrayerHtml;
  api.buildVocabDuplexFlashcardsHtml = buildVocabDuplexFlashcardsHtml;
  api.buildReadAlongWorksheetModel = buildReadAlongWorksheetModel;
  api.buildReadAlongWorksheetHtml = buildReadAlongWorksheetHtmlFromModel;
  api.buildReadAlongWorksheetHtmlFromModel = buildReadAlongWorksheetHtmlFromModel;
  api.buildReadAlongTeacherKeyHtml = buildReadAlongTeacherKeyHtml;

  if (root) {
    root.AlloPacketPrintCards = api;
    root.AlloPacketsPrintCards = api;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
