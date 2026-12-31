// Direct interactive Sound Teaching Sequences studio for AlloFlow Packets (2026-12-12).
// Lets teachers open, play, present, print, and export the 3-beat interactive teaching sequences
// (Watch & listen -> Say it with me -> Your turn) for:
//   1. Any sound in their lesson or all 46 English sounds (isolated phoneme + contrast + L1 bridge)
//   2. Whole-word Blending & Breaking sequences for the lesson's words (tappable phoneme tiles + blend)
// Supports built-in key-word pictures (Mulberry/OpenMoji via word_sounds_symbols_en.js), standalone
// offline HTML export (connect-src 'none'), and Classroom Bundle (.zip) export.
// Runs offline in the browser. Zero AI. Zero external network. Zero inline styles or handlers.
// Exposes window.AlloSoundTeachStudio / module.exports.
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7'
  };

  function isCvdActive(doc, opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function prefersReducedMotion(win) {
    try {
      return !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(win, node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion(win) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    if (text != null) el.textContent = String(text);
    return el;
  }

  function buildSoundCvdLegendSvg(doc, mode) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 490 34',
      width: '100%',
      height: '34',
      preserveAspectRatio: 'xMinYMid meet',
      role: 'img',
      'aria-label': 'Okabe-Ito colorblind-safe phonics sound cue key: target sound solid blue, stop or contrast sound dashed vermillion, tapped or correct double green, ask again or L1 bridge dotted orange',
      'class': 'sts-cvd-svg',
      'data-cvd-palette': 'okabe-ito',
      'data-mode': String(mode || 'sounds')
    });
    var cues = [
      { x: 4, fill: '#E6F4FA', stroke: OKABE_ITO.blue, dash: '', sym: '/s/', label: 'Target' },
      { x: 108, fill: '#FFF0E6', stroke: OKABE_ITO.vermillion, dash: '4 2', sym: '≠', label: 'Stop / Contrast' },
      { x: 256, fill: '#E6F7F2', stroke: OKABE_ITO.green, dash: '6 1.5', sym: '✓', label: 'Tapped / Right' },
      { x: 386, fill: '#FFF8E1', stroke: OKABE_ITO.orange, dash: '2 2', sym: '!', label: 'Ask / L1' }
    ];
    cues.forEach(function (c) {
      var attrs = { x: c.x, y: 5, width: 24, height: 22, rx: 4, fill: c.fill, stroke: c.stroke, 'stroke-width': 2.2 };
      if (c.dash) attrs['stroke-dasharray'] = c.dash;
      svg.appendChild(svgEl(doc, 'rect', attrs));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 12, y: 20, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#111111' }, c.sym));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 30, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, c.label));
    });
    return svg;
  }

  var SOUND_GROUPS = [
    ['Short vowels', [
      ['a', 'apple'], ['e', 'egg'], ['i', 'igloo'], ['o', 'octopus'], ['u', 'up'], ['oo_short', 'book']
    ]],
    ['Long vowels & vowel teams', [
      ['ay', 'cake'], ['ee', 'tree'], ['ie', 'kite'], ['oa', 'boat'], ['oo', 'moon'], ['oy', 'boy'], ['ow', 'cow'], ['aw', 'saw']
    ]],
    ['R-controlled & schwa', [
      ['ar', 'car'], ['or', 'corn'], ['er', 'her'], ['ir', 'bird'], ['ur', 'turn'], ['air', 'chair'], ['ear', 'ear'], ['schwa', 'sofa']
    ]],
    ['Consonants', [
      ['b', 'ball'], ['d', 'dog'], ['f', 'fish'], ['g', 'gum'], ['h', 'hat'], ['j', 'jam'],
      ['k', 'kite'], ['l', 'leg'], ['m', 'map'], ['n', 'net'], ['p', 'pig'], ['r', 'red'],
      ['s', 'sun'], ['t', 'top'], ['v', 'van'], ['w', 'web'], ['y', 'yes'], ['z', 'zip']
    ]],
    ['Two letters, one sound', [
      ['sh', 'ship'], ['ch', 'chip'], ['th', 'thumb'], ['dh', 'this'], ['ng', 'ring'], ['zh', 'treasure']
    ]]
  ];

  var ALL_SOUND_LABELS = [];
  SOUND_GROUPS.forEach(function (g) {
    g[1].forEach(function (pair) { ALL_SOUND_LABELS.push(pair[0]); });
  });

  var DISPLAY_NAMES = Object.freeze({
    oo_short: '/oo/ (book)',
    dh: '/th/ (voiced, this)',
    th: '/th/ (unvoiced, thumb)',
    zh: '/zh/ (treasure)',
    schwa: '/uh/ (schwa, sofa)'
  });

  var SHORT_TILE = Object.freeze({
    oo_short: '/oo/',
    dh: '/th/',
    schwa: '/\u0259/'
  });

  var STOP_SOUNDS = Object.freeze({ b: 1, d: 1, g: 1, p: 1, t: 1, k: 1, j: 1, ch: 1 });
  var QUICK_SOUNDS = Object.freeze({ h: 1, w: 1, y: 1 });
  var UNVOICED_SOUNDS = Object.freeze({ p: 1, t: 1, k: 1, f: 1, s: 1, sh: 1, th: 1, ch: 1, h: 1 });
  var VOICE_PAIRS = Object.freeze({
    b: 'p', p: 'b',
    d: 't', t: 'd',
    g: 'k', k: 'g',
    v: 'f', f: 'v',
    z: 's', s: 'z',
    dh: 'th', th: 'dh',
    j: 'ch', ch: 'j',
    zh: 'sh', sh: 'zh'
  });

  function articulationInfo(label, contrastLabel) {
    var k = cleanLabel(label);
    var c = cleanLabel(contrastLabel);
    var manner = own(STOP_SOUNDS, k) ? 'stop' : (own(QUICK_SOUNDS, k) ? 'quick' : 'continuous');
    var voicing = own(UNVOICED_SOUNDS, k) ? 'unvoiced' : 'voiced';
    var badge = manner === 'stop'
      ? 'Quick stop sound'
      : (manner === 'quick' ? 'Brief sound' : 'Stretchable sound');
    var cue = manner === 'stop'
      ? 'Clip it short and crisp — avoid adding "-uh" at the end.'
      : (manner === 'quick'
        ? 'Keep it brief and clean — avoid adding "-uh" at the end.'
        : 'Hold this sound smoothly so students can stretch it into the next sound.');
    var voicePairNote = '';
    if (c && own(VOICE_PAIRS, k) && VOICE_PAIRS[k] === c) {
      var voicedSound = voicing === 'voiced' ? k : c;
      var quietSound = voicing === 'unvoiced' ? k : c;
      voicePairNote = 'Voice-box contrast: touch your throat — ' + soundDisplay(voicedSound) + ' buzzes (voiced), while ' + soundDisplay(quietSound) + ' is quiet air (unvoiced).';
    }
    return {
      manner: manner,
      voicing: voicing,
      badge: badge,
      cue: cue,
      voicePairNote: voicePairNote
    };
  }

  var FALLBACK_FRAME = Object.freeze({
    learnSound: "Let's learn this sound.",
    picked: 'You picked',
    listen: 'Listen.',
    like: 'like',
    sayWithMe: 'Say it with me.',
    yourTurn: 'Your turn.',
    showMe: 'Now show me on your own.'
  });

  function own(obj, key) {
    return !!(obj && Object.prototype.hasOwnProperty.call(obj, key));
  }

  function cleanLabel(raw) {
    return String(raw == null ? '' : raw).trim().replace(/^\/+|\/+$/g, '').trim().toLowerCase();
  }

  function getTeachLinesApi() {
    if (root && root.AlloSoundTeachLines && root.AlloSoundTeachLines.LINES) return root.AlloSoundTeachLines;
    if (typeof require === 'function') {
      try { return require('./packets_sound_teach_lines_en.js'); } catch (_) {}
    }
    return null;
  }

  function getLines() {
    var api = getTeachLinesApi();
    return (api && api.LINES) || null;
  }

  function getConfusions() {
    var api = getTeachLinesApi();
    return (api && api.CONFUSIONS) || {};
  }

  function getFrame() {
    var api = getTeachLinesApi();
    return (api && api.FRAME) || FALLBACK_FRAME;
  }

  function getL1Api() {
    if (root && root.AlloPacketL1Phonology && typeof root.AlloPacketL1Phonology.getLanguage === 'function') {
      return root.AlloPacketL1Phonology;
    }
    if (typeof require === 'function') {
      try { return require('./packets_l1_phonology.js'); } catch (_) {}
    }
    return null;
  }

  function isKnownSound(raw) {
    var k = cleanLabel(raw);
    var lines = getLines();
    if (lines) return own(lines, k);
    return ALL_SOUND_LABELS.indexOf(k) >= 0;
  }

  function soundDisplay(label) {
    var k = cleanLabel(label);
    if (!k) return '';
    if (own(DISPLAY_NAMES, k)) return DISPLAY_NAMES[k];
    return '/' + k + '/';
  }

  function soundTile(label) {
    var k = cleanLabel(label);
    if (!k) return '';
    if (own(SHORT_TILE, k)) return SHORT_TILE[k];
    return '/' + k + '/';
  }

  function spellingsFor(label) {
    var k = cleanLabel(label);
    if (!k) return [];
    var bank = root && root.AlloPhonemeBankData && root.AlloPhonemeBankData.PHONEME_SPELLINGS;
    if (bank && own(bank, k) && bank[k]) {
      var list = bank[k].spellings || bank[k].graphemes || [];
      if (Array.isArray(list) && list.length) {
        return list.map(function (s) { return String(s || '').trim(); }).filter(Boolean).slice(0, 6);
      }
    }
    if (k === 'oo_short') return ['oo', 'u'];
    if (k === 'dh') return ['th'];
    if (k === 'schwa') return ['a', 'e', 'i', 'o', 'u'];
    if (k === 'zh') return ['s', 'si', 'ge'];
    if (k === 'k') return ['c', 'k', 'ck'];
    return [k];
  }

  function svgToDataUri(raw) {
    if (!raw) return '';
    if (typeof raw === 'object' && raw.uri && typeof raw.uri === 'string') raw = raw.uri;
    else if (typeof raw === 'object' && typeof raw.svg === 'string') raw = raw.svg;
    var s = String(raw || '').trim();
    if (!s) return '';
    if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)[;,]/i.test(s)) return s;
    if (s.charAt(0) === '<') {
      // Defensive strip of any active tags/handlers inside raw SVG strings
      var cleaned = s.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleaned);
    }
    return '';
  }

  function l1NoteFor(target, l1Lang) {
    var k = cleanLabel(target);
    var code = String(l1Lang || '').trim().toLowerCase();
    if (!k || !code) return null;
    var api = getL1Api();
    if (!api) return null;
    var prof = null;
    try { prof = api.getLanguage(code); } catch (_) { prof = null; }
    if (!prof || !Array.isArray(prof.patterns)) return null;
    for (var i = 0; i < prof.patterns.length; i++) {
      var pat = prof.patterns[i];
      if (!pat) continue;
      var pair = Array.isArray(pat.contrastPair) && pat.contrastPair.length >= 2 ? pat.contrastPair : null;
      var confPairs = Array.isArray(pat.confusionPairs) ? pat.confusionPairs : [];
      var pool = (Array.isArray(pat.sounds) ? pat.sounds : []).concat(pair || []);
      var hit = false;
      for (var j = 0; j < pool.length; j++) {
        if (cleanLabel(pool[j]) === k) { hit = true; break; }
      }
      if (!hit) continue;
      var partner = '';
      for (var ci = 0; ci < confPairs.length; ci++) {
        var cp = confPairs[ci];
        if (!Array.isArray(cp) || cp.length < 2) continue;
        var c0 = cleanLabel(cp[0]);
        var c1 = cleanLabel(cp[1]);
        if (c0 === k && c1 && isKnownSound(c1)) { partner = c1; break; }
        if (c1 === k && c0 && isKnownSound(c0)) { partner = c0; break; }
      }
      if (!partner && pair) {
        var p0 = cleanLabel(pair[0]);
        var p1 = cleanLabel(pair[1]);
        if (p0 === k && p1 && isKnownSound(p1)) partner = p1;
        else if (p1 === k && p0 && isKnownSound(p0)) partner = p0;
      }
      return {
        langCode: prof.code,
        langName: prof.name,
        patternLabel: pat.label || '',
        examplePair: pat.examplePair || '',
        partner: partner,
        note: 'In ' + prof.name + ', this English sound can feel new or close to another sound (' + (pat.label || soundDisplay(k)) + '). Listening to both side by side helps the ear catch the difference.',
        detail: pat.note || '',
        guardrail: api.GUARDRAIL || ''
      };
    }
    return null;
  }

  function wordL1Notes(wm, langCode) {
    var code = String(langCode || '').trim().toLowerCase();
    if (!code || !wm || !Array.isArray(wm.phonemes)) return [];
    var out = [];
    var seen = Object.create(null);
    wm.phonemes.forEach(function (p) {
      if (!p || !p.sound || seen[p.sound]) return;
      var info = l1NoteFor(p.sound, code);
      if (!info) return;
      seen[p.sound] = true;
      out.push({
        sound: p.sound,
        tile: p.tile,
        display: p.display,
        langCode: info.langCode,
        langName: info.langName,
        patternLabel: info.patternLabel,
        note: info.note,
        detail: info.detail,
        partner: info.partner
      });
    });
    return out;
  }

  function defaultContrastFor(target, opts) {
    var k = cleanLabel(target);
    if (!k) return '';
    var o = opts || {};
    var explicit = cleanLabel(o.confused);
    if (explicit && explicit !== k && isKnownSound(explicit)) return explicit;
    if (o.l1Lang) {
      var l1 = l1NoteFor(k, o.l1Lang);
      if (l1 && l1.partner && l1.partner !== k && isKnownSound(l1.partner)) return l1.partner;
    }
    var conf = getConfusions();
    if (own(conf, k) && Array.isArray(conf[k])) {
      for (var i = 0; i < conf[k].length; i++) {
        var cand = cleanLabel(conf[k][i]);
        if (cand && cand !== k && isKnownSound(cand)) return cand;
      }
    }
    return k === 'm' ? 'n' : 'm';
  }

  function resolveWordPhonemes(word, given) {
    var lower = String(word || '').trim().toLowerCase();
    if (!lower) return [];
    var st = given || {};
    // 1. Check built lesson blocks first
    var blocks = Array.isArray(st.blocks) ? st.blocks
      : (st.lesson && Array.isArray(st.lesson.blocks) ? st.lesson.blocks : null);
    if (blocks) {
      for (var bi = 0; bi < blocks.length; bi++) {
        var items = blocks[bi] && Array.isArray(blocks[bi].items) ? blocks[bi].items : [];
        for (var ii = 0; ii < items.length; ii++) {
          var it = items[ii];
          if (!it || String(it.word || it.target || '').trim().toLowerCase() !== lower) continue;
          if (Array.isArray(it.phonemes) && it.phonemes.length) {
            var cleaned = it.phonemes.map(cleanLabel).filter(isKnownSound);
            if (cleaned.length) return cleaned;
          }
        }
      }
    }
    // 2. Core / dictionary lookup
    var coreObj = st.core || (root && root.AlloWordSoundsCore) || null;
    if (coreObj && typeof coreObj.dictionarySounds === 'function') {
      try {
        var res = coreObj.dictionarySounds(lower);
        if (res && Array.isArray(res.sounds) && res.sounds.length) {
          var mapped = res.sounds.map(function (p) {
            return cleanLabel(typeof coreObj.phonemeLabel === 'function' ? coreObj.phonemeLabel(p, true) : String(p || ''));
          }).filter(isKnownSound);
          if (mapped.length) return mapped;
        }
      } catch (_) {}
    }
    var dictObj = st.dictionary || (root && root.AlloModules && root.AlloModules.WordSoundsPhonemes) || (root && root.WordSoundsPhonemes) || null;
    if (dictObj && typeof dictObj.lookup === 'function') {
      try {
        var hit = dictObj.lookup(lower);
        if (Array.isArray(hit) && hit.length && Array.isArray(hit[0])) {
          var dMapped = hit[0].map(cleanLabel).filter(isKnownSound);
          if (dMapped.length) return dMapped;
        }
      } catch (_) {}
    }
    return [];
  }

  function extractSoundsFromState(given) {
    var st = given || {};
    var seen = Object.create(null);
    var out = [];
    var add = function (raw) {
      var k = cleanLabel(raw);
      if (!k || seen[k] || !isKnownSound(k)) return;
      seen[k] = true;
      out.push(k);
    };
    var focus = cleanLabel(st.sound);
    if (focus && isKnownSound(focus)) add(focus);

    var blocks = Array.isArray(st.blocks) ? st.blocks
      : (st.lesson && Array.isArray(st.lesson.blocks) ? st.lesson.blocks : null);
    if (blocks) {
      blocks.forEach(function (blk) {
        if (!blk || !Array.isArray(blk.items)) return;
        blk.items.forEach(function (it) {
          if (!it) return;
          if (it.target && isKnownSound(it.target)) add(it.target);
          if (Array.isArray(it.phonemes)) it.phonemes.forEach(add);
        });
      });
    }

    var words = Array.isArray(st.words) ? st.words : [];
    words.forEach(function (w) {
      resolveWordPhonemes(w, st).forEach(add);
    });

    var primary = focus && isKnownSound(focus) ? focus : (out[0] || 'sh');
    return {
      sounds: out,
      primary: primary
    };
  }

  function extractLessonWords(given) {
    var st = given || {};
    var rawWords = [];
    var seen = Object.create(null);
    var pushWord = function (w) {
      var clean = String(w || '').trim();
      var low = clean.toLowerCase();
      if (!clean || seen[low]) return;
      seen[low] = true;
      rawWords.push(clean);
    };
    if (Array.isArray(st.words)) st.words.forEach(pushWord);
    var blocks = Array.isArray(st.blocks) ? st.blocks
      : (st.lesson && Array.isArray(st.lesson.blocks) ? st.lesson.blocks : null);
    if (blocks) {
      blocks.forEach(function (blk) {
        if (!blk || !Array.isArray(blk.items)) return;
        blk.items.forEach(function (it) {
          if (it && it.word) pushWord(it.word);
        });
      });
    }
    var models = [];
    rawWords.slice(0, 24).forEach(function (w) {
      var phs = resolveWordPhonemes(w, st);
      if (phs.length) models.push(buildWordBeatModel(w, phs));
    });
    return models;
  }

  function buildWordBeatModel(word, phonemes) {
    var cleanWord = String(word || '').trim();
    var lowWord = cleanWord.toLowerCase();
    var lines = getLines() || {};
    var frame = getFrame();
    var phList = (Array.isArray(phonemes) ? phonemes : []).map(cleanLabel).filter(isKnownSound);
    var tiles = phList.map(function (p, i) {
      return {
        index: i,
        sound: p,
        tile: soundTile(p),
        display: soundDisplay(p),
        key: own(lines, p) ? lines[p].key : p
      };
    });

    var watchSteps = [{ kind: 'line', text: frame.listen, clipKey: frame.listen }];
    tiles.forEach(function (t) {
      watchSteps.push({ kind: 'sound', sound: t.sound, text: t.display, phonemeIndex: t.index });
    });
    watchSteps.push({ kind: 'word', word: lowWord, text: cleanWord, afterBlendPause: true });

    var togetherSteps = [{ kind: 'line', text: frame.sayWithMe, clipKey: frame.sayWithMe }];
    tiles.forEach(function (t, i) {
      togetherSteps.push({ kind: 'sound', sound: t.sound, text: t.display, phonemeIndex: t.index, choralPause: i === tiles.length - 1 });
    });
    togetherSteps.push({ kind: 'word', word: lowWord, text: cleanWord, afterBlendPause: true });

    var turnSteps = [{ kind: 'line', text: frame.yourTurn, clipKey: frame.yourTurn }];
    tiles.forEach(function (t) {
      turnSteps.push({ kind: 'sound', sound: t.sound, text: t.display, phonemeIndex: t.index });
    });

    return {
      kind: 'word',
      word: cleanWord,
      wordKey: lowWord,
      phonemes: tiles,
      soundRow: tiles.map(function (t) { return t.tile; }).join(' \u00b7 '),
      soundCount: tiles.length,
      frame: frame,
      beats: {
        watch: { id: 'watch', number: 1, title: 'Watch & listen', role: 'I do', steps: watchSteps },
        together: { id: 'together', number: 2, title: 'Say it with me', role: 'We do', steps: togetherSteps },
        turn: {
          id: 'turn',
          number: 3,
          title: 'Your turn',
          role: 'You do',
          steps: turnSteps,
          promptText: 'Tap each sound box to hear it, then blend the whole word together.'
        }
      }
    };
  }

  function buildBeatModel(target, opts) {
    var k = cleanLabel(target);
    if (!isKnownSound(k)) k = 'sh';
    var o = opts || {};
    var lines = getLines() || {};
    var frame = getFrame();
    var entry = own(lines, k) ? lines[k] : { say: 'Listen closely to this sound.', key: k };
    var contrast = o.contrast === '' ? '' : (cleanLabel(o.contrast) || defaultContrastFor(k, o));
    if (contrast === k || !isKnownSound(contrast)) contrast = '';
    var contrastEntry = contrast && own(lines, contrast) ? lines[contrast] : null;
    var l1Note = o.l1Lang ? l1NoteFor(k, o.l1Lang) : null;
    var earDistractor = contrast || defaultContrastFor(k, { l1Lang: o.l1Lang });
    if (!earDistractor || earDistractor === k) earDistractor = k === 'm' ? 'n' : 'm';
    var earDistractorEntry = own(lines, earDistractor) ? lines[earDistractor] : { say: '', key: earDistractor };

    var watchSteps = [
      { kind: 'line', text: frame.learnSound, clipKey: frame.learnSound }
    ];
    if (contrast && o.studentPicked === true) {
      watchSteps.push({ kind: 'line', text: frame.picked, clipKey: frame.picked });
      watchSteps.push({ kind: 'sound', sound: contrast, text: soundDisplay(contrast) });
      watchSteps.push({ kind: 'line', text: frame.listen, clipKey: frame.listen });
    }
    watchSteps.push({ kind: 'sound', sound: k, text: soundDisplay(k) });
    watchSteps.push({ kind: 'tip', text: entry.say, clipKey: entry.say });
    watchSteps.push({ kind: 'line', text: frame.like, clipKey: frame.like });
    watchSteps.push({ kind: 'key', text: entry.key, clipKey: entry.key });

    var togetherSteps = [
      { kind: 'line', text: frame.sayWithMe, clipKey: frame.sayWithMe },
      { kind: 'sound', sound: k, text: soundDisplay(k), choralPause: true },
      { kind: 'sound', sound: k, text: soundDisplay(k) }
    ];

    var turnSteps = [
      { kind: 'line', text: frame.yourTurn, clipKey: frame.yourTurn },
      { kind: 'sound', sound: k, text: soundDisplay(k) }
    ];

    var choices = [
      { sound: k, tile: soundTile(k), display: soundDisplay(k), key: entry.key, spellings: spellingsFor(k), correct: true },
      { sound: earDistractor, tile: soundTile(earDistractor), display: soundDisplay(earDistractor), key: earDistractorEntry.key, spellings: spellingsFor(earDistractor), correct: false }
    ];
    if (o.swapChoices) choices = [choices[1], choices[0]];

    return {
      kind: 'sound',
      target: k,
      tile: soundTile(k),
      display: soundDisplay(k),
      say: entry.say,
      key: entry.key,
      spellings: spellingsFor(k),
      articulation: articulationInfo(k, contrast),
      contrast: contrast,
      studentPicked: o.studentPicked === true,
      contrastTile: contrast ? soundTile(contrast) : '',
      contrastDisplay: contrast ? soundDisplay(contrast) : '',
      contrastKey: contrastEntry ? contrastEntry.key : '',
      l1Note: l1Note,
      frame: frame,
      beats: {
        watch: { id: 'watch', number: 1, title: 'Watch & listen', role: 'I do', steps: watchSteps },
        together: { id: 'together', number: 2, title: 'Say it with me', role: 'We do', steps: togetherSteps },
        turn: {
          id: 'turn',
          number: 3,
          title: 'Your turn',
          role: 'You do',
          steps: turnSteps,
          choices: choices,
          promptText: 'Listen to the sound. Pick ' + soundDisplay(k) + ' (like "' + entry.key + '").'
        }
      }
    };
  }

  function escHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeJsonScript(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  // Standalone single-file offline HTML teaching deck (connect-src 'none', zero inline handlers).
  // Supports both single-sound sequences and optional whole-word blending/breaking sequences + pictures.
  function buildOfflineTeachHtml(models, clipBundle, meta) {
    var list = Array.isArray(models) && models.length ? models : [buildBeatModel('sh')];
    var wordModels = (meta && Array.isArray(meta.wordModels)) ? meta.wordModels : [];
    var clips = clipBundle || {};
    var teachClipsIn = (clips.teach && typeof clips.teach === 'object') ? clips.teach : {};
    var phonemeClipsIn = (clips.phonemes && typeof clips.phonemes === 'object') ? clips.phonemes : {};
    var wordClipsIn = (clips.words && typeof clips.words === 'object') ? clips.words : {};
    var picturesIn = (clips.pictures && typeof clips.pictures === 'object') ? clips.pictures : {};
    var title = String((meta && meta.title) || 'Sound Teaching Sequences').trim() || 'Sound Teaching Sequences';

    var usedTeach = Object.create(null);
    var usedPhonemes = Object.create(null);
    var usedWords = Object.create(null);
    var usedPictures = Object.create(null);

    var keepTeach = function (k) {
      if (k && own(teachClipsIn, k) && typeof teachClipsIn[k] === 'string' && teachClipsIn[k].slice(0, 11).toLowerCase() === 'data:audio/') {
        usedTeach[k] = teachClipsIn[k];
      }
    };
    var keepPhoneme = function (k) {
      var clean = cleanLabel(k);
      if (clean && own(phonemeClipsIn, clean) && typeof phonemeClipsIn[clean] === 'string' && phonemeClipsIn[clean].slice(0, 11).toLowerCase() === 'data:audio/') {
        usedPhonemes[clean] = phonemeClipsIn[clean];
      }
    };
    var keepWord = function (w) {
      var low = String(w || '').trim().toLowerCase();
      if (low && own(wordClipsIn, low) && typeof wordClipsIn[low] === 'string' && wordClipsIn[low].slice(0, 11).toLowerCase() === 'data:audio/') {
        usedWords[low] = wordClipsIn[low];
      }
    };
    var keepPic = function (w) {
      var low = String(w || '').trim().toLowerCase();
      if (low && own(picturesIn, low)) {
        var uri = svgToDataUri(picturesIn[low]);
        if (uri) usedPictures[low] = uri;
      }
    };

    list.forEach(function (m) {
      keepPhoneme(m.target);
      keepPic(m.key);
      if (m.contrast) keepPhoneme(m.contrast);
      if (m.contrastKey) keepPic(m.contrastKey);
      ['watch', 'together', 'turn'].forEach(function (bk) {
        var b = m.beats && m.beats[bk];
        if (!b) return;
        (b.steps || []).forEach(function (st) {
          if (st.clipKey) keepTeach(st.clipKey);
          if (st.sound) keepPhoneme(st.sound);
        });
        (b.choices || []).forEach(function (c) { keepPhoneme(c.sound); keepPic(c.key); });
      });
    });

    wordModels.forEach(function (wm) {
      keepWord(wm.wordKey || wm.word);
      keepPic(wm.wordKey || wm.word);
      (wm.phonemes || []).forEach(function (p) { keepPhoneme(p.sound); });
      ['watch', 'together', 'turn'].forEach(function (bk) {
        var b = wm.beats && wm.beats[bk];
        if (!b) return;
        (b.steps || []).forEach(function (st) {
          if (st.clipKey) keepTeach(st.clipKey);
          if (st.sound) keepPhoneme(st.sound);
          if (st.word) keepWord(st.word);
        });
      });
    });

    var payload = {
      title: title,
      initialMode: (meta && meta.initialMode === 'words' && wordModels.length) ? 'words' : 'sounds',
      cvdPalette: !!(meta && meta.cvdPalette),
      models: list,
      wordModels: wordModels,
      audio: { teach: usedTeach, phonemes: usedPhonemes, words: usedWords },
      pictures: usedPictures
    };

    var useCvd = !!(meta && meta.cvdPalette);
    var csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--accent:#0072B2;--accent-soft:#E6F4FA;--ok:#009E73;--ok-bg:#E6F7F2;--warn:#D55E00;--warn-bg:#FFF0E6;}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px;}' +
        ':root[data-cvd-palette="okabe-ito"] .artic-pill[data-manner="stop"],:root[data-cvd-palette="okabe-ito"] .artic-pill[data-manner="quick"]{border-style:dashed;border-color:#D55E00;background:#FFF0E6;color:#8C3B00;}' +
        ':root[data-cvd-palette="okabe-ito"] .l1-box,:root[data-cvd-palette="okabe-ito"] .missed-bar{border:2px dotted #E69F00;background:#FFF8E1;}'
      : '';
    var css = [
      ':root{--bg:#f8fafc;--surface:#ffffff;--ink:#0f172a;--muted:#475569;--accent:#1d4ed8;--accent-soft:#eff6ff;--line:#cbd5e1;--ok:#15803d;--ok-bg:#f0fdf4;--warn:#b45309;--warn-bg:#fffbeb;}',
      'html.sts-cvd-on{--accent:#0072B2;--accent-soft:#E6F4FA;--ok:#009E73;--ok-bg:#E6F7F2;--warn:#D55E00;--warn-bg:#FFF0E6;}',
      '*{box-sizing:border-box;}',
      'body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5;}',
      'main{max-width:58rem;margin:0 auto;padding:1.25rem 1rem 2.5rem;}',
      'header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:1rem;padding-bottom:0.75rem;border-bottom:2px solid var(--line);}',
      'h1{margin:0;font-size:1.5rem;}',
      '.meta{margin:0.2rem 0 0;color:var(--muted);font-size:0.95rem;}',
      '.toolbar,.tabs,.mode-tabs{display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:0.85rem;}',
      'button{min-height:2.75rem;padding:0.45rem 0.9rem;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:600;cursor:pointer;}',
      'button:hover{border-color:var(--accent);background:var(--accent-soft);}',
      ':focus-visible{outline:3px solid var(--accent);outline-offset:2px;}',
      'button:focus-visible{outline:3px solid var(--accent);outline-offset:2px;}',
      'button.primary,button[aria-pressed="true"],button[aria-selected="true"]{background:var(--accent);color:#fff;border-color:var(--accent);}',
      '.tabs button[data-off-word-done="true"]:not([aria-pressed="true"]),.tabs button[data-off-sound-done="true"]:not([aria-pressed="true"]){border-color:var(--ok);background:var(--ok-bg);color:var(--ok);}',
      '.tabs button[data-off-missed="true"]:not([aria-pressed="true"]){border-color:#d97706;background:#fffbeb;color:#92400e;font-weight:800;}',
      'button[data-blend-ready="true"]{background:var(--ok);color:#fff;border-color:var(--ok);}',
      '.hero{background:var(--surface);border:2px solid var(--line);border-radius:16px;padding:1.35rem 1.35rem 1.25rem;margin-bottom:1rem;display:flex;flex-wrap:wrap;align-items:center;gap:1rem 1.5rem;box-shadow:inset 0 5px 0 0 var(--accent),0 14px 28px -20px rgba(15,23,42,0.28);}',
      '.off-progress-row{display:flex;flex-wrap:wrap;align-items:center;gap:0.55rem 0.85rem;margin-bottom:0.85rem;}',
      '.off-progress{width:8rem;height:0.55rem;accent-color:var(--accent);border-radius:999px;}',
      '.off-progress-note{font-size:0.9rem;font-weight:700;color:var(--muted);}',
      '.tile{min-width:6.2rem;min-height:6.2rem;padding:0.6rem 1.1rem;border-radius:16px;background:var(--accent-soft);border:2.5px solid var(--accent);color:var(--accent);display:flex;align-items:center;justify-content:center;font-size:2.4rem;font-weight:800;}',
      '.hero-pic{width:5.5rem;height:5.5rem;object-fit:contain;border-radius:12px;border:1.5px solid var(--line);background:#fff;padding:0.3rem;}',
      '.hero-info{flex:1 1 16rem;}',
      '.hero-key{margin:0 0 0.25rem;font-size:1.25rem;font-weight:700;}',
      '.hero-say{margin:0;font-size:1.08rem;color:var(--ink);}',
      '.hero-spell{margin:0.35rem 0 0;font-size:0.95rem;color:var(--muted);}',
      '.artic-row{display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem 0.65rem;margin:0.4rem 0 0;}',
      '.artic-pill{display:inline-flex;align-items:center;padding:0.15rem 0.6rem;border-radius:999px;font-size:0.82rem;font-weight:700;background:var(--accent-soft);color:var(--accent);border:1.5px solid var(--accent);}',
      '.artic-pill[data-manner="stop"],.artic-pill[data-manner="quick"]{background:var(--warn-bg);color:var(--warn);border-color:var(--warn);}',
      '.artic-cue{margin:0;font-size:0.92rem;color:var(--muted);}',
      '.key-hint{margin:0.35rem 0 0;font-size:0.84rem;color:var(--muted);}',
      '.l1-box{background:var(--warn-bg);border:1.5px solid var(--warn);border-radius:12px;padding:0.85rem 1rem;margin-bottom:1rem;}',
      '.l1-box p{margin:0.25rem 0;}',
      '.beats{display:grid;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr));gap:0.9rem;}',
      '.beat{background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:1rem;display:flex;flex-direction:column;gap:0.6rem;}',
      '.beat[data-active="true"]{border-color:var(--accent);background:var(--accent-soft);box-shadow:0 0 0 3px rgba(29,78,216,0.18);}',
      '.beat-head{display:flex;align-items:center;justify-content:space-between;gap:0.5rem;}',
      '.beat-num{font-size:0.8rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--accent);}',
      '.beat h2{margin:0;font-size:1.15rem;}',
      '.beat p{margin:0;font-size:0.98rem;}',
      '.word-tiles{display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.25rem;}',
      '.phoneme-tile{min-width:3.5rem;min-height:3.5rem;font-size:1.4rem;font-weight:800;border-width:2px;border-radius:10px;box-shadow:0 4px 0 var(--accent),0 8px 16px -12px rgba(15,23,42,0.24);transition:transform 140ms ease,box-shadow 140ms ease,background-color 140ms ease;}',
      '.phoneme-tile:hover{transform:translateY(-2px);box-shadow:0 6px 0 var(--accent);}',
      '.phoneme-tile:active{transform:translateY(2px);box-shadow:0 2px 0 var(--accent);}',
      '.phoneme-tile[data-tapped="true"]{border-color:var(--ok);background:var(--ok-bg);color:var(--ok);box-shadow:0 4px 0 var(--ok);}',
      '.phoneme-tile[data-active-phoneme="true"]{background:var(--accent);color:#fff;border-color:var(--accent);transform:translateY(-4px) scale(1.05);box-shadow:0 7px 0 var(--accent);}',
      '.tap-row{display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem 0.7rem;margin-top:0.5rem;}',
      '.tap-dots{display:inline-flex;gap:0.35rem;align-items:center;}',
      '.tap-dot{width:0.72rem;height:0.72rem;border-radius:50%;border:2px solid var(--line);background:#fff;}',
      '.tap-dot[data-tapped="true"]{background:var(--ok);border-color:var(--ok);}',
      '.tap-progress{font-size:0.9rem;font-weight:600;color:var(--muted);}',
      '.drill-sounds{display:flex;flex-wrap:wrap;align-items:center;gap:0.4rem;margin-top:0.55rem;}',
      '.drill-label{font-size:0.86rem;font-weight:700;color:var(--muted);}',
      '.drill-btn{min-height:2.2rem;padding:0.25rem 0.65rem;font-size:0.88rem;}',
      '.count-row{display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.2rem;}',
      '.count-btn{min-width:2.9rem;min-height:2.75rem;font-size:1.1rem;font-weight:800;}',
      '.count-btn.is-right{border-color:var(--ok);background:var(--ok-bg);color:var(--ok);}',
      '.count-btn.is-wrong{border-color:var(--warn);background:var(--warn-bg);color:var(--warn);}',
      '.count-fb{margin:0.25rem 0 0;min-height:1.4rem;font-size:0.9rem;font-weight:700;}',
      '.choices{display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;margin-top:0.25rem;}',
      '.choice-btn{display:flex;flex-direction:column;align-items:center;gap:0.2rem;padding:0.75rem 0.5rem;font-size:1.35rem;font-weight:800;}',
      '.choice-sub{font-size:0.85rem;font-weight:600;color:var(--muted);}',
      '.choice-btn.is-right{border-color:var(--ok);background:var(--ok-bg);color:var(--ok);}',
      '.choice-btn.is-wrong{border-color:var(--warn);background:var(--warn-bg);color:var(--warn);}',
      '.status{margin-top:0.75rem;font-weight:700;min-height:1.5rem;}',
      '.key-hint{margin:0.35rem 0 0;font-size:0.84rem;color:var(--muted);}',
      '.missed-bar{margin-top:0.85rem;padding:0.65rem 0.85rem;border:1.5px solid #d97706;border-radius:10px;background:#fffbeb;display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;}',
      '.di-paper-log{display:none;}',
      '.print-word-grid{display:none;}',
      'body.board-mode main{max-width:74rem;}',
      'body.board-mode .tile{font-size:3.6rem;min-width:9rem;min-height:9rem;}',
      'body.board-mode .hero-pic{width:7.5rem;height:7.5rem;}',
      'body.board-mode .hero-key{font-size:1.75rem;}',
      'body.board-mode .hero-say{font-size:1.35rem;}',
      'body.board-mode .phoneme-tile{min-width:4.8rem;min-height:4.8rem;font-size:1.85rem;}',
      cvdCss,
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important;}}',
      '@media (forced-colors: active){body,.hero,.beat,.tile,.l1-box,.missed-bar,button{background:Canvas;color:CanvasText;border-color:CanvasText;}button:focus-visible,:focus-visible{outline:3px solid Highlight;outline-offset:2px;}}',
      '@media (forced-colors:active){:focus-visible{outline:3px solid Highlight;outline-offset:2px;}}',
      '@media print{.toolbar,.tabs,.mode-tabs,.tap-row,.drill-sounds,.status,.missed-bar,.no-print,button:not(.phoneme-tile){display:none!important;}body{background:#fff;color:#000;}.hero,.beat{break-inside:avoid;border-color:#000;background:#fff;color:#000;}.phoneme-tile{border:2px solid #000;background:#fff;color:#000;min-width:3.2rem;min-height:3.2rem;}.di-paper-log{display:block;border:1px solid #000;border-radius:6px;padding:6px 9px;margin-top:10px;font-size:0.9rem;break-inside:avoid;}.print-word-grid{display:block;margin-top:1rem;padding-top:0.8rem;border-top:2px solid #000;break-inside:avoid;}.print-grid-title{margin:0 0 0.6rem;font-size:1.05rem;}.print-grid-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.55rem 1.1rem;}.print-word-row{display:flex;align-items:center;justify-content:space-between;gap:0.6rem;border-bottom:1px solid #cbd5e1;padding-bottom:0.35rem;break-inside:avoid;}.print-boxes{display:inline-flex;flex-wrap:wrap;gap:0.25rem;}.print-box{display:inline-flex;align-items:center;justify-content:center;min-width:2.1rem;min-height:2.1rem;padding:0 0.3rem;border:1.5px solid #000;border-radius:4px;font-weight:800;font-size:0.95rem;}}'
    ].join('');

    var scriptBody = [
      '(function(){',
      '  "use strict";',
      '  var data = JSON.parse(document.getElementById("sts-data").textContent, function(k, v){ return (k === "__proto__" || k === "constructor" || k === "prototype") ? undefined : v; });',
      '  var mode = (data.initialMode === "words" && data.wordModels && data.wordModels.length) ? "words" : "sounds", idx = 0, wordIdx = 0, returnWordIdx = -1, slow = false, boardMode = false, cvdMode = !!data.cvdPalette, showSpellings = true, showPictures = true, swapped = false, revealWord = true, tapped = Object.create(null), practiced = Object.create(null), practicedSounds = Object.create(null), missedWords = Object.create(null), missedSounds = Object.create(null), playRun = 0, audioEl = null, activeCancel = null;',
      '  var rootEl = document.getElementById("sts-root");',
      '  var statusEl = document.getElementById("sts-status");',
      '  function sayStatus(msg){ if (statusEl) statusEl.textContent = msg || ""; }',
      '  function syncBoard(){ document.body.classList.toggle("board-mode", !!boardMode); document.documentElement.classList.toggle("sts-cvd-on", !!cvdMode); if (cvdMode) document.documentElement.setAttribute("data-cvd-palette", "okabe-ito"); else document.documentElement.removeAttribute("data-cvd-palette"); }',
      '  function stopAudio(){ playRun++; if (typeof activeCancel === "function"){ var fn = activeCancel; activeCancel = null; try { fn(); } catch(_){} } if (audioEl){ try { audioEl.pause(); audioEl.onended = audioEl.onerror = audioEl.onloadedmetadata = null; } catch(_){} } highlight(""); highlightPhoneme(-1); }',
      '  function highlight(beatId){ Array.prototype.forEach.call(document.querySelectorAll(".beat"), function(n){ n.setAttribute("data-active", n.getAttribute("data-beat") === beatId ? "true" : "false"); }); }',
      '  function highlightPhoneme(pi){ Array.prototype.forEach.call(document.querySelectorAll(".phoneme-tile"), function(n){ n.setAttribute("data-active-phoneme", (pi === "all" || Number(n.getAttribute("data-pi")) === pi) ? "true" : "false"); }); }',
      '  function wait(ms, run){ return new Promise(function(res){ setTimeout(function(){ res(run === playRun); }, ms); }); }',
      '  function stepGapMs(st, nextSt, elapsed, isSlow){ var e = Math.max(0, Number(elapsed) || 0); var isPh = !!(st && typeof st.phonemeIndex === "number" && st.phonemeIndex >= 0); if (st && st.choralPause) return isSlow ? 1100 : 850; if (nextSt && nextSt.afterBlendPause){ var pre = isSlow ? 620 : 460; return isPh ? Math.max(pre, (isSlow ? 760 : 580) - e) : pre; } if (isPh) return Math.max(isSlow ? 340 : 240, (isSlow ? 760 : 580) - e); if (st && st.afterBlendPause) return isSlow ? 620 : 460; return isSlow ? 460 : 340; }',
      '  function clipFor(step){ if (!step) return ""; if (step.sound) return (data.audio.phonemes && data.audio.phonemes[step.sound]) || ""; if (step.word) return (data.audio.words && data.audio.words[step.word]) || ""; if (step.clipKey) return (data.audio.teach && data.audio.teach[step.clipKey]) || ""; return ""; }',
      '  function playOne(uri, run){ return new Promise(function(resolve){ if (!uri || run !== playRun || typeof Audio !== "function"){ resolve(false); return; } if (!audioEl) audioEl = new Audio(); var a = audioEl, doneCalled = false, wd = null; var clr = function(){ if (wd !== null){ try { clearTimeout(wd); } catch(_){} wd = null; } }; var done = function(ok){ if (doneCalled) return; doneCalled = true; clr(); if (activeCancel === cancelSelf) activeCancel = null; a.onended = a.onerror = a.onloadedmetadata = null; resolve(ok); }; var cancelSelf = function(){ done(false); }; var arm = function(){ clr(); var rate = slow ? 0.75 : 1; var dur = (typeof a.duration === "number" && isFinite(a.duration) && a.duration > 0) ? a.duration : 4; var ms = Math.max(4500, Math.min(20000, Math.ceil((dur / rate) * 1000) + 1800)); wd = setTimeout(function(){ if (!doneCalled){ try { a.pause(); } catch(_){} done(run === playRun); } }, ms); }; activeCancel = cancelSelf; a.onended = function(){ done(true); }; a.onerror = function(){ done(false); }; a.onloadedmetadata = function(){ if (!doneCalled) arm(); }; try { a.pause(); a.src = uri; var rate = slow ? 0.75 : 1; if ("preservesPitch" in a) a.preservesPitch = true; else if ("mozPreservesPitch" in a) a.mozPreservesPitch = true; else if ("webkitPreservesPitch" in a) a.webkitPreservesPitch = true; a.defaultPlaybackRate = rate; a.playbackRate = rate; var p = a.play(); if (p && typeof p.catch === "function") p.catch(function(){ done(false); }); if (!doneCalled) arm(); } catch(_){ done(false); } }); }',
      '  function playSteps(steps, beatId){ var run = ++playRun; highlight(beatId); highlightPhoneme(-1); var i = 0, playedAny = false; function next(){ if (run !== playRun) return Promise.resolve(false); if (i >= steps.length){ highlight(""); highlightPhoneme(-1); if (!playedAny) sayStatus("No recorded clip for this step; read the lines aloud."); return Promise.resolve(true); } var st = steps[i++]; var nextSt = i < steps.length ? steps[i] : null; highlightPhoneme(typeof st.phonemeIndex === "number" ? st.phonemeIndex : (st && st.word && st.afterBlendPause ? "all" : -1)); var uri = clipFor(st); var t0 = Date.now(); return playOne(uri, run).then(function(ok){ if (ok) playedAny = true; return wait(stepGapMs(st, nextSt, Date.now() - t0, slow), run); }).then(function(alive){ return alive ? next() : false; }); } return next(); }',
      '  function playFull(m){ var run = ++playRun; var seq = [m.beats.watch, m.beats.together, m.beats.turn]; var bi = 0; function nextBeat(){ if (run !== playRun || bi >= seq.length){ highlight(""); highlightPhoneme(-1); if (run === playRun && bi >= seq.length){ if (m && m.kind === "word") markDone(m); else markSoundDone(m); } return Promise.resolve(); } var b = seq[bi++]; highlight(b.id); sayStatus(b.title); var si = 0; function nextStep(){ if (run !== playRun) return Promise.resolve(); if (si >= b.steps.length){ highlightPhoneme(-1); return wait(slow ? 800 : 600, run).then(function(alive){ return alive ? nextBeat() : undefined; }); } var st = b.steps[si++]; var nextSt = si < b.steps.length ? b.steps[si] : null; highlightPhoneme(typeof st.phonemeIndex === "number" ? st.phonemeIndex : (st && st.word && st.afterBlendPause ? "all" : -1)); var uri = clipFor(st); var t0 = Date.now(); return playOne(uri, run).then(function(){ return wait(stepGapMs(st, nextSt, Date.now() - t0, slow), run); }).then(function(alive){ return alive ? nextStep() : undefined; }); } return nextStep(); } return nextBeat(); }',
      '  function syncTaps(wm){ if (!wm || !wm.phonemes) return; var cnt = 0; wm.phonemes.forEach(function(p){ var on = !!tapped[p.index]; if (on) cnt++; var tb = document.querySelector(".phoneme-tile[data-pi=\\"" + p.index + "\\"]"); if (tb) tb.setAttribute("data-tapped", on ? "true" : "false"); var dot = document.querySelector(".tap-dot[data-dot=\\"" + p.index + "\\"]"); if (dot) dot.setAttribute("data-tapped", on ? "true" : "false"); }); var all = wm.phonemes.length > 0 && cnt === wm.phonemes.length; var hw = document.getElementById("off-hear-word"); if (hw){ hw.setAttribute("data-blend-ready", all ? "true" : "false"); hw.textContent = all ? "Blend it! (Hear whole word)" : "Hear word"; } var tn = document.getElementById("off-tap-next"); if (tn){ tn.setAttribute("data-blend-ready", all ? "true" : "false"); tn.textContent = all ? "Blend it!" : "Tap next sound"; } var pr = document.getElementById("off-tap-progress"); if (pr){ pr.textContent = all ? ("All " + wm.phonemes.length + " sounds tapped \u2014 blend into \\"" + (revealWord ? wm.word : "the word") + "\\".") : (cnt + " of " + wm.phonemes.length + " sounds tapped"); } var clr = document.getElementById("off-clear-taps"); if (clr) clr.hidden = cnt === 0; }',
      '  function syncOffProgress(){ var prog = document.getElementById("off-progress"), note = document.getElementById("off-progress-note"), nxtBtn = document.getElementById("off-next-unpracticed"); if (mode === "words" && data.wordModels && data.wordModels.length){ var wt = data.wordModels.length, wd = 0, hasOtherW = false; data.wordModels.forEach(function(item, i){ if (practiced[item.wordKey]) wd++; else if (i !== wordIdx) hasOtherW = true; }); if (prog){ prog.max = wt; prog.value = wd; } if (note){ note.textContent = wd >= wt ? ("All " + wt + " practiced") : (wd + " of " + wt + " practiced"); } if (nxtBtn) nxtBtn.hidden = wt <= 1 || !hasOtherW; return; } var st = data.models.length, sd = 0, hasOtherS = false; data.models.forEach(function(item, i){ if (practicedSounds[item.target]) sd++; else if (i !== idx) hasOtherS = true; }); if (prog){ prog.max = Math.max(1, st); prog.value = sd; } if (note){ note.textContent = sd >= st ? ("All " + st + " practiced") : (sd + " of " + st + " practiced"); } if (nxtBtn) nxtBtn.hidden = st <= 1 || !hasOtherS; }',
      '  function jumpOffUnpracticed(){ if (mode === "words" && data.wordModels && data.wordModels.length > 1){ var wt = data.wordModels.length; for (var k = 1; k < wt; k++){ var wi = (wordIdx + k) % wt; if (!practiced[data.wordModels[wi].wordKey]){ wordIdx = wi; tapped = Object.create(null); render(); sayStatus("Moved to next unpracticed word: \\"" + data.wordModels[wi].word + "\\"."); return; } } sayStatus(practiced[data.wordModels[wordIdx].wordKey] ? "All lesson words are practiced." : "This is the last unpracticed word."); return; } if (data.models.length > 1){ var st = data.models.length; for (var s = 1; s < st; s++){ var si = (idx + s) % st; if (!practicedSounds[data.models[si].target]){ idx = si; swapped = false; render(); sayStatus("Moved to next unpracticed sound: " + data.models[si].display + "."); return; } } sayStatus(practicedSounds[data.models[idx].target] ? "All lesson sounds are practiced." : "This is the last unpracticed sound."); } }',
      '  function markDone(wm){ if (!wm || !wm.wordKey) return; practiced[wm.wordKey] = true; var pill = document.querySelector("[data-off-word=\\"" + wm.wordKey + "\\"]"); if (pill){ pill.setAttribute("data-off-word-done", "true"); pill.textContent = (missedWords[wm.wordKey] ? "! " : "\\u2713 ") + wm.word; } var prEl = document.querySelector("[data-off-print-word=\\"" + wm.wordKey + "\\"]"); if (prEl){ prEl.textContent = (missedWords[wm.wordKey] ? "! " : "\\u2713 ") + wm.word + (missedWords[wm.wordKey] ? " [Ask again]" : ""); } syncOffProgress(); }',
      '  function markSoundDone(m){ if (!m || !m.target) return; practicedSounds[m.target] = true; var pill = document.querySelector("[data-off-sound=\\"" + m.target + "\\"]"); if (pill){ pill.setAttribute("data-off-sound-done", "true"); pill.textContent = (missedSounds[m.target] ? "! " : "\\u2713 ") + m.display + " (" + m.key + ")"; } syncOffProgress(); }',
      '  function sweepWord(wm){ if (!wm || !wm.phonemes) return; wm.phonemes.forEach(function(p){ tapped[p.index] = true; }); syncTaps(wm); markDone(wm); var st = wm.phonemes.map(function(p){ return { sound: p.sound, phonemeIndex: p.index }; }); st.push({ word: wm.wordKey, afterBlendPause: true }); playSteps(st, "watch").then(function(ok){ if (ok && !revealWord && mode === "words"){ revealWord = true; render(); sayStatus("Blended: \\"" + wm.word + "\\"."); } }); }',
      '  function tapNext(wm){ if (!wm || !wm.phonemes || !wm.phonemes.length) return; var nxt = null; for (var i = 0; i < wm.phonemes.length; i++){ if (!tapped[wm.phonemes[i].index]){ nxt = wm.phonemes[i]; break; } } if (nxt){ tapped[nxt.index] = true; syncTaps(wm); sayStatus("Sound " + (nxt.index + 1) + " of " + wm.phonemes.length + ": " + nxt.display); playSteps([{ sound: nxt.sound, phonemeIndex: nxt.index }], "turn"); return; } tapped = Object.create(null); markDone(wm); if (!revealWord && mode === "words"){ revealWord = true; render(); } else { syncTaps(wm); } sayStatus("Blended: \\"" + wm.word + "\\". Press T to tap through again."); playSteps([{ word: wm.wordKey, afterBlendPause: true }], "watch"); }',
      '  function el(tag, cls, txt){ var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }',
      '  function toggleMissed(){ if (mode === "words" && data.wordModels && data.wordModels.length){ var wm = data.wordModels[wordIdx] || data.wordModels[0]; if (!wm || !wm.wordKey) return; if (missedWords[wm.wordKey]){ delete missedWords[wm.wordKey]; sayStatus("Cleared ask-again flag for \\"" + wm.word + "\\"."); } else { missedWords[wm.wordKey] = wm.word; sayStatus("Flagged \\"" + wm.word + "\\" to ask again."); } render(); return; } var m = data.models[idx] || data.models[0]; if (!m || !m.target) return; if (missedSounds[m.target]){ delete missedSounds[m.target]; sayStatus("Cleared ask-again flag for " + m.display + "."); } else { missedSounds[m.target] = m.display; sayStatus("Flagged " + m.display + " to ask again."); } render(); }',
      '  function buildOffMissedBar(){ var mwKeys = Object.keys(missedWords), msKeys = Object.keys(missedSounds), tot = mwKeys.length + msKeys.length; if (!tot) return null; var box = el("section", "missed-bar no-print"); box.setAttribute("data-off-missed-bar", "1"); box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite"); box.appendChild(el("strong", "", "Ask again before closing (" + tot + "): ")); mwKeys.forEach(function(wk){ var jb = el("button", "drill-btn", missedWords[wk] || wk); jb.type = "button"; jb.setAttribute("data-off-jump-word", wk); jb.addEventListener("click", function(){ for (var i = 0; i < data.wordModels.length; i++){ if (data.wordModels[i].wordKey === wk){ mode = "words"; wordIdx = i; tapped = Object.create(null); render(); return; } } }); box.appendChild(jb); }); msKeys.forEach(function(sk){ var sb = el("button", "drill-btn", missedSounds[sk] || sk); sb.type = "button"; sb.setAttribute("data-off-jump-sound", sk); sb.addEventListener("click", function(){ for (var i = 0; i < data.models.length; i++){ if (data.models[i].target === sk){ mode = "sounds"; idx = i; swapped = false; render(); return; } } }); box.appendChild(sb); }); var allLabels = mwKeys.map(function(k){ return missedWords[k] || k; }).concat(msKeys.map(function(k){ return missedSounds[k] || k; })); var cpBtn = el("button", "drill-btn", "Copy missed"); cpBtn.type = "button"; cpBtn.setAttribute("data-off-copy-missed", "1"); cpBtn.addEventListener("click", function(){ var s = "Sound Teaching Deck \\u2014 Ask again: " + allLabels.join(", ") + ".", onOk = function(){ sayStatus("Copied ask-again list."); }, onFail = function(){ sayStatus(s); }, viaT = function(){ try { if (!document.body || typeof document.execCommand !== "function") return false; var pr = document.activeElement, ta = document.createElement("textarea"); ta.value = s; ta.readOnly = true; ta.style.position = "fixed"; ta.style.top = "-9999px"; ta.style.left = "-9999px"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.focus(); ta.select(); var c = false; try { c = !!document.execCommand("copy"); } catch(_){ c = false; } document.body.removeChild(ta); if (pr && typeof pr.focus === "function"){ try { pr.focus(); } catch(_){} } return c; } catch(_){ return false; } }, fb = function(){ if (viaT()) onOk(); else onFail(); }; if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === "function"){ window.navigator.clipboard.writeText(s).then(onOk, fb); } else { fb(); } }); box.appendChild(cpBtn); var cvBtn = el("button", "drill-btn", "Download tally (.csv)"); cvBtn.type = "button"; cvBtn.setAttribute("data-off-csv-missed", "1"); cvBtn.addEventListener("click", function(){ var Q = String.fromCharCode(34), cc = function(v){ var s = String(v == null ? "" : v); if (/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s)) s = "\\x27" + s; return Q + s.split(Q).join(Q + Q) + Q; }; var nowD = new Date(), day = nowD.getFullYear() + "-" + String(nowD.getMonth() + 1).padStart(2, "0") + "-" + String(nowD.getDate()).padStart(2, "0"), rows = [[cc("date"), cc("studio_mode"), cc("item"), cc("status")].join(",")]; mwKeys.forEach(function(wk){ rows.push([cc(day), cc("words"), cc(missedWords[wk] || wk), cc("Ask again")].join(",")); }); Object.keys(practiced).forEach(function(wk){ if (!missedWords[wk]) rows.push([cc(day), cc("words"), cc(wk), cc("Got it")].join(",")); }); msKeys.forEach(function(sk){ rows.push([cc(day), cc("sounds"), cc(missedSounds[sk] || sk), cc("Ask again")].join(",")); }); Object.keys(practicedSounds).forEach(function(sk){ if (!missedSounds[sk]) rows.push([cc(day), cc("sounds"), cc(sk), cc("Got it")].join(",")); }); var csv = "\\ufeff" + rows.join("\\r\\n") + "\\r\\n", u = ""; try { u = (window.URL || URL).createObjectURL(new (window.Blob || Blob)([csv], { type: "text/csv;charset=utf-8" })); } catch(_){ u = ""; } if (u && document.body){ var a = document.createElement("a"); a.href = u; a.download = "sound-teach-tally-" + day + ".csv"; document.body.appendChild(a); var okD = false; try { a.click(); okD = true; } finally { if (a.parentNode) a.parentNode.removeChild(a); if (typeof window.setTimeout === "function") window.setTimeout(function(){ try { (window.URL || URL).revokeObjectURL(u); } catch(_){} }, okD ? 15000 : 0); else { try { (window.URL || URL).revokeObjectURL(u); } catch(_){} } } if (okD) sayStatus("Downloaded Sound Teaching Deck tally CSV."); } }); box.appendChild(cvBtn); var clBtn = el("button", "drill-btn", "Clear"); clBtn.type = "button"; clBtn.setAttribute("data-off-clear-missed", "1"); clBtn.addEventListener("click", function(){ missedWords = Object.create(null); missedSounds = Object.create(null); render(); }); box.appendChild(clBtn); return box; }',
      '  function render(){',
      '    stopAudio();',
      '    syncBoard();',
      '    rootEl.textContent = "";',
      '    if (data.wordModels && data.wordModels.length){',
      '      var mt = el("div", "mode-tabs"); mt.setAttribute("role", "tablist");',
      '      var sTab = el("button", "", "Single sounds (" + data.models.length + ")"); sTab.type = "button"; sTab.id = "off-mode-sounds"; sTab.setAttribute("role", "tab"); sTab.setAttribute("aria-selected", mode === "sounds" ? "true" : "false"); sTab.addEventListener("click", function(){ mode = "sounds"; render(); });',
      '      var wTab = el("button", "", "Lesson words (" + data.wordModels.length + ")"); wTab.type = "button"; wTab.id = "off-mode-words"; wTab.setAttribute("role", "tab"); wTab.setAttribute("aria-selected", mode === "words" ? "true" : "false"); wTab.addEventListener("click", function(){ returnWordIdx = -1; mode = "words"; render(); });',
      '      mt.append(sTab, wTab); rootEl.appendChild(mt);',
      '    }',
      '    if (mode === "words" && data.wordModels && data.wordModels.length){',
      '      var wm = data.wordModels[wordIdx] || data.wordModels[0];',
      '      var wTabs = el("div", "tabs"); data.wordModels.forEach(function(item, i){ var done = !!practiced[item.wordKey], miss = !!missedWords[item.wordKey]; var b = el("button", "", (miss ? "! " : (done ? "\\u2713 " : "")) + item.word); b.type = "button"; b.setAttribute("data-off-word", item.wordKey); b.setAttribute("data-off-word-done", done ? "true" : "false"); if (miss) b.setAttribute("data-off-missed", "true"); b.setAttribute("aria-pressed", i === wordIdx ? "true" : "false"); b.addEventListener("click", function(){ wordIdx = i; tapped = Object.create(null); render(); }); wTabs.appendChild(b); }); rootEl.appendChild(wTabs);',
      '      var wBar = el("div", "toolbar");',
      '      var wFull = el("button", "primary", "Play full word sequence"); wFull.type = "button"; wFull.addEventListener("click", function(){ playFull(wm); });',
      '      var wStop = el("button", "", "Stop"); wStop.type = "button"; wStop.addEventListener("click", function(){ stopAudio(); sayStatus("Stopped."); });',
      '      var wSlow = el("button", "", "0.75\u00d7 slow"); wSlow.type = "button"; wSlow.setAttribute("aria-pressed", slow ? "true" : "false"); wSlow.addEventListener("click", function(){ slow = !slow; render(); });',
      '      var wRev = el("button", "", revealWord ? "Hide word (Blend mode)" : "Show word (Break mode)"); wRev.type = "button"; wRev.addEventListener("click", function(){ revealWord = !revealWord; render(); });',
      '      var wFlag = el("button", "", missedWords[wm.wordKey] ? "Ask again \\u2713 (M)" : "Ask again (M)"); wFlag.type = "button"; wFlag.id = "off-flag-missed"; wFlag.setAttribute("data-off-flag-missed", "1"); wFlag.setAttribute("aria-pressed", missedWords[wm.wordKey] ? "true" : "false"); wFlag.addEventListener("click", toggleMissed);',
      '      var wBoard = el("button", "", boardMode ? "Exit board view" : "Board view"); wBoard.type = "button"; wBoard.id = "off-board-btn"; wBoard.setAttribute("aria-pressed", boardMode ? "true" : "false"); wBoard.addEventListener("click", function(){ boardMode = !boardMode; render(); });',
      '      var wCvd = el("button", "", cvdMode ? "Colorblind palette: On (C)" : "Colorblind palette (C)"); wCvd.type = "button"; wCvd.id = "off-cvd-btn"; wCvd.setAttribute("data-cvd-toggle", "1"); wCvd.setAttribute("aria-pressed", cvdMode ? "true" : "false"); wCvd.addEventListener("click", function(){ cvdMode = !cvdMode; render(); sayStatus(cvdMode ? "Okabe-Ito colorblind palette turned on." : "Okabe-Ito colorblind palette turned off."); });',
      '      var wPrint = el("button", "", "Print Elkonin sheet"); wPrint.type = "button"; wPrint.id = "off-print"; wPrint.addEventListener("click", function(){ if (typeof window.print === "function") window.print(); });',
      '      wBar.append(wFull, wStop, wSlow, wRev, wFlag, wBoard, wCvd, wPrint); rootEl.appendChild(wBar);',
      '      if (data.wordModels.length > 1){ var wpRow = el("div", "off-progress-row no-print"); var wpBar = el("progress", "off-progress"); wpBar.id = "off-progress"; wpBar.setAttribute("aria-label", "Practiced words progress"); var wpNote = el("span", "off-progress-note", ""); wpNote.id = "off-progress-note"; var wpNxt = el("button", "drill-btn", "Next unpracticed word"); wpNxt.type = "button"; wpNxt.id = "off-next-unpracticed"; wpNxt.addEventListener("click", jumpOffUnpracticed); wpRow.append(wpBar, wpNote, wpNxt); rootEl.appendChild(wpRow); syncOffProgress(); }',
      '      var wHero = el("section", "hero");',
      '      wHero.appendChild(el("div", "tile", revealWord ? wm.word : "?"));',
      '      var wPic = showPictures && data.pictures && data.pictures[wm.wordKey]; if (wPic){ var img = el("img", "hero-pic"); img.src = wPic; img.alt = ""; wHero.appendChild(img); }',
      '      var wInfo = el("div", "hero-info"); wInfo.append(el("p", "hero-key", (revealWord ? wm.word : "Hidden word") + " (" + wm.soundCount + " sounds)"), el("p", "hero-say", wm.soundRow));',
      '      var tiles = el("div", "word-tiles"); wm.phonemes.forEach(function(p){ var tb = el("button", "phoneme-tile", p.tile); tb.type = "button"; tb.setAttribute("data-pi", String(p.index)); tb.setAttribute("data-tapped", tapped[p.index] ? "true" : "false"); tb.addEventListener("click", function(){ tapped[p.index] = true; syncTaps(wm); playSteps([{ sound: p.sound, phonemeIndex: p.index }], "turn"); }); tiles.appendChild(tb); });',
      '      var tn = el("button", "", "Tap next sound"); tn.type = "button"; tn.id = "off-tap-next"; tn.addEventListener("click", function(){ tapNext(wm); }); tiles.appendChild(tn);',
      '      var hw = el("button", "", "Hear word"); hw.type = "button"; hw.id = "off-hear-word"; hw.addEventListener("click", function(){ playSteps([{ word: wm.wordKey }], "watch"); }); tiles.appendChild(hw);',
      '      var sw = el("button", "primary", "Say slow \\u2192 Blend fast"); sw.type = "button"; sw.id = "off-sweep-blend"; sw.addEventListener("click", function(){ sweepWord(wm); }); tiles.appendChild(sw);',
      '      wInfo.appendChild(tiles);',
      '      var tRow = el("div", "tap-row no-print"); var tDots = el("span", "tap-dots"); tDots.setAttribute("aria-hidden", "true"); wm.phonemes.forEach(function(p){ var d = el("span", "tap-dot", ""); d.setAttribute("data-dot", String(p.index)); tDots.appendChild(d); }); var tProg = el("span", "tap-progress", ""); tProg.id = "off-tap-progress"; var tClr = el("button", "drill-btn", "Reset taps"); tClr.type = "button"; tClr.id = "off-clear-taps"; tClr.hidden = true; tClr.addEventListener("click", function(){ tapped = Object.create(null); syncTaps(wm); }); tRow.append(tDots, tProg, tClr); wInfo.appendChild(tRow);',
      '      var drillSounds = [], seenD = Object.create(null); wm.phonemes.forEach(function(p){ if (seenD[p.sound]) return; var mi = -1; for (var k = 0; k < data.models.length; k++){ if (data.models[k].target === p.sound){ mi = k; break; } } if (mi >= 0){ seenD[p.sound] = true; drillSounds.push({ p: p, mi: mi }); } });',
      '      if (drillSounds.length){ var dRow = el("div", "drill-sounds no-print"); dRow.appendChild(el("span", "drill-label", "Drill a sound:")); drillSounds.forEach(function(entry){ var db = el("button", "drill-btn", "Teach " + entry.p.tile); db.type = "button"; db.setAttribute("data-off-drill-sound", entry.p.sound); db.addEventListener("click", function(){ returnWordIdx = wordIdx; mode = "sounds"; idx = entry.mi; swapped = false; render(); sayStatus("Drilling " + entry.p.display + " from \\"" + wm.word + "\\"."); }); dRow.appendChild(db); }); wInfo.appendChild(dRow); }',
      '      wHero.appendChild(wInfo); rootEl.appendChild(wHero);',
      '      if (wm.l1Notes && wm.l1Notes.length){ var wl1 = el("aside", "l1-box"); wl1.setAttribute("data-off-word-l1", "1"); wl1.appendChild(el("strong", "", "Home-language sound bridge (" + wm.l1Notes[0].langName + ") \u2014 sounds in " + (revealWord ? ("\\"" + wm.word + "\\"") : "this word"))); wm.l1Notes.forEach(function(item){ var p = el("p", "", item.display + ": " + item.note); var mi = -1; for (var k = 0; k < data.models.length; k++){ if (data.models[k].target === item.sound){ mi = k; break; } } if (mi >= 0){ var lb = el("button", "drill-btn no-print", "Teach " + item.tile); lb.type = "button"; lb.setAttribute("data-off-l1-drill", item.sound); lb.addEventListener("click", function(){ returnWordIdx = wordIdx; mode = "sounds"; idx = mi; swapped = false; render(); }); p.appendChild(document.createTextNode(" ")); p.appendChild(lb); } wl1.appendChild(p); }); rootEl.appendChild(wl1); }',
      '      var wGrid = el("div", "beats");',
      '      [wm.beats.watch, wm.beats.together, wm.beats.turn].forEach(function(b){ var sec = el("section", "beat"); sec.setAttribute("data-beat", b.id); var bh = el("div", "beat-head"); var pb = el("button", "", "Play " + b.title); pb.type = "button"; pb.addEventListener("click", function(){ playSteps(b.steps, b.id); }); bh.append(el("span", "beat-num", "Beat " + b.number + " \u00b7 " + b.role), pb); sec.append(bh, el("h2", "", b.title), el("p", "", b.id === "turn" ? b.promptText : (wm.soundRow + " \u2192 " + (revealWord ? wm.word : "blend the word")))); if (b.id === "turn"){ var cStart = wm.soundCount <= 2 ? 1 : wm.soundCount <= 4 ? 2 : Math.max(2, wm.soundCount - 2); var cRow = el("div", "count-row no-print"); cRow.setAttribute("role", "group"); cRow.setAttribute("aria-label", "How many sounds?"); var cFb = el("p", "count-fb", ""); cFb.setAttribute("role", "status"); cFb.setAttribute("data-off-count-feedback", "1"); [cStart, cStart + 1, cStart + 2, cStart + 3].forEach(function(n){ var cb = el("button", "count-btn", String(n)); cb.type = "button"; cb.setAttribute("data-off-count-choice", String(n)); cb.addEventListener("click", function(){ Array.prototype.forEach.call(cRow.children, function(x){ x.classList.remove("is-right", "is-wrong"); }); var ok = n === wm.soundCount; cb.classList.add(ok ? "is-right" : "is-wrong"); var letters = String(wm.word || "").replace(/[^a-zA-Z]/g, "").length; if (ok){ markDone(wm); var msg = (revealWord && letters > 0 && letters !== wm.soundCount) ? ("Yes! \\"" + wm.word + "\\" has " + wm.soundCount + " sounds (" + wm.soundRow + ") from " + letters + " letters.") : ("Yes! " + (revealWord ? ("\\"" + wm.word + "\\"") : "This word") + " has " + wm.soundCount + " sounds (" + wm.soundRow + ")."); cFb.textContent = msg; sayStatus(msg); playSteps(wm.phonemes.map(function(p){ return { sound: p.sound, phonemeIndex: p.index }; }), "turn"); } else { var retry = "Listen and tap each sound box together \u2014 count the sounds, not just the letters."; cFb.textContent = retry; sayStatus(retry); } }); cRow.appendChild(cb); }); sec.append(el("p", "drill-label no-print", "How many sounds?"), cRow, cFb); } wGrid.appendChild(sec); });',
      '      rootEl.appendChild(wGrid);',
      '      if (data.wordModels.length > 1){ var pg = el("section", "print-word-grid"); pg.appendChild(el("h3", "print-grid-title", "Lesson words \u2014 Elkonin sound boxes (" + data.wordModels.length + " words)")); var pr = el("div", "print-grid-rows"); data.wordModels.forEach(function(item){ var r = el("div", "print-word-row"); var isM = !!missedWords[item.wordKey], isD = !!practiced[item.wordKey]; if (isM) r.setAttribute("data-off-print-missed", "true"); var lbl = (isM ? "! " : (isD ? "\\u2713 " : "")) + item.word + (isM ? " [Ask again]" : ""); var stEl = el("strong", "", lbl); stEl.setAttribute("data-off-print-word", item.wordKey); r.appendChild(stEl); var bx = el("span", "print-boxes"); item.phonemes.forEach(function(p){ bx.appendChild(el("span", "print-box", p.tile)); }); r.appendChild(bx); pr.appendChild(r); }); pg.appendChild(pr); rootEl.appendChild(pg); }',
      '      var wMb = buildOffMissedBar(); if (wMb) rootEl.appendChild(wMb);',
      '      syncTaps(wm); return;',
      '    }',
      '    var m = data.models[idx] || data.models[0];',
      '    if (data.models.length > 1){',
      '      var tabs = el("div", "tabs"); tabs.setAttribute("role", "tablist");',
      '      data.models.forEach(function(item, i){ var doneS = !!practicedSounds[item.target], missS = !!missedSounds[item.target]; var b = el("button", "", (missS ? "! " : (doneS ? "\\u2713 " : "")) + item.display + " (" + item.key + ")"); b.type = "button"; b.setAttribute("data-off-sound", item.target); b.setAttribute("data-off-sound-done", doneS ? "true" : "false"); if (missS) b.setAttribute("data-off-missed", "true"); b.setAttribute("aria-pressed", i === idx ? "true" : "false"); b.addEventListener("click", function(){ idx = i; swapped = false; render(); }); tabs.appendChild(b); });',
      '      rootEl.appendChild(tabs);',
      '    }',
      '    var bar = el("div", "toolbar");',
      '    if (returnWordIdx >= 0 && data.wordModels && data.wordModels[returnWordIdx]){ var retW = data.wordModels[returnWordIdx]; var retBtn = el("button", "", "\\u2190 Back to word \\"" + retW.word + "\\""); retBtn.type = "button"; retBtn.id = "off-return-word"; retBtn.addEventListener("click", function(){ wordIdx = returnWordIdx; returnWordIdx = -1; mode = "words"; render(); }); bar.appendChild(retBtn); }',
      '    var fullBtn = el("button", "primary", "Play full sequence (Watch \u00b7 Say \u00b7 Try)"); fullBtn.type = "button"; fullBtn.addEventListener("click", function(){ playFull(m); });',
      '    var stopBtn = el("button", "", "Stop"); stopBtn.type = "button"; stopBtn.addEventListener("click", function(){ stopAudio(); sayStatus("Stopped."); });',
      '    var slowBtn = el("button", "", "0.75\u00d7 slow"); slowBtn.type = "button"; slowBtn.setAttribute("aria-pressed", slow ? "true" : "false"); slowBtn.addEventListener("click", function(){ slow = !slow; render(); });',
      '    var spBtn = el("button", "", showSpellings ? "Hide spellings" : "Show spellings"); spBtn.type = "button"; spBtn.addEventListener("click", function(){ showSpellings = !showSpellings; render(); });',
      '    var picBtn = el("button", "", showPictures ? "Hide pictures" : "Show pictures"); picBtn.type = "button"; picBtn.addEventListener("click", function(){ showPictures = !showPictures; render(); });',
      '    var sFlag = el("button", "", missedSounds[m.target] ? "Ask again \\u2713 (M)" : "Ask again (M)"); sFlag.type = "button"; sFlag.id = "off-flag-missed"; sFlag.setAttribute("data-off-flag-missed", "1"); sFlag.setAttribute("aria-pressed", missedSounds[m.target] ? "true" : "false"); sFlag.addEventListener("click", toggleMissed);',
      '    var boardBtn = el("button", "", boardMode ? "Exit board view" : "Board view"); boardBtn.type = "button"; boardBtn.id = "off-board-btn"; boardBtn.setAttribute("aria-pressed", boardMode ? "true" : "false"); boardBtn.addEventListener("click", function(){ boardMode = !boardMode; render(); });',
      '    var cvdBtn = el("button", "", cvdMode ? "Colorblind palette: On (C)" : "Colorblind palette (C)"); cvdBtn.type = "button"; cvdBtn.id = "off-cvd-btn"; cvdBtn.setAttribute("data-cvd-toggle", "1"); cvdBtn.setAttribute("aria-pressed", cvdMode ? "true" : "false"); cvdBtn.addEventListener("click", function(){ cvdMode = !cvdMode; render(); sayStatus(cvdMode ? "Okabe-Ito colorblind palette turned on." : "Okabe-Ito colorblind palette turned off."); });',
      '    var printBtn = el("button", "", "Print sequence"); printBtn.type = "button"; printBtn.id = "off-print"; printBtn.addEventListener("click", function(){ if (typeof window.print === "function") window.print(); });',
      '    bar.append(fullBtn, stopBtn, slowBtn, spBtn, picBtn, sFlag, boardBtn, cvdBtn, printBtn);',
      '    if (data.models.length > 1){',
      '      var prev = el("button", "", "Previous sound"); prev.type = "button"; prev.disabled = idx <= 0; prev.addEventListener("click", function(){ idx--; swapped = false; render(); });',
      '      var nxt = el("button", "", "Next sound"); nxt.type = "button"; nxt.disabled = idx >= data.models.length - 1; nxt.addEventListener("click", function(){ idx++; swapped = false; render(); });',
      '      bar.append(prev, nxt);',
      '    }',
      '    rootEl.appendChild(bar);',
      '    if (data.models.length > 1){ var spRow = el("div", "off-progress-row no-print"); var spBar = el("progress", "off-progress"); spBar.id = "off-progress"; spBar.setAttribute("aria-label", "Practiced sounds progress"); var spNote = el("span", "off-progress-note", ""); spNote.id = "off-progress-note"; var spNxt = el("button", "drill-btn", "Next unpracticed sound"); spNxt.type = "button"; spNxt.id = "off-next-unpracticed"; spNxt.addEventListener("click", jumpOffUnpracticed); spRow.append(spBar, spNote, spNxt); rootEl.appendChild(spRow); syncOffProgress(); }',
      '    var hero = el("section", "hero");',
      '    hero.appendChild(el("div", "tile", m.tile));',
      '    var picUri = showPictures && data.pictures && data.pictures[String(m.key || "").toLowerCase()];',
      '    if (picUri){ var pImg = el("img", "hero-pic"); pImg.src = picUri; pImg.alt = ""; hero.appendChild(pImg); }',
      '    var info = el("div", "hero-info");',
      '    info.appendChild(el("p", "hero-key", m.display + " \u2014 like \\"" + m.key + "\\"" + (m.contrast ? " (compare with " + m.contrastDisplay + ")" : "")));',
      '    info.appendChild(el("p", "hero-say", m.say));',
      '    if (showSpellings && m.spellings && m.spellings.length){ info.appendChild(el("p", "hero-spell", "Common spellings: " + m.spellings.join(", "))); }',
      '    if (m.articulation){ var ar = el("div", "artic-row"); var ap = el("span", "artic-pill", m.articulation.badge); ap.setAttribute("data-manner", m.articulation.manner); ar.append(ap, el("span", "artic-cue", m.articulation.cue)); info.appendChild(ar); if (m.articulation.voicePairNote) info.appendChild(el("p", "artic-cue", m.articulation.voicePairNote)); }',
      '    var hearRow = el("div", "toolbar");',
      '    var hearTarget = el("button", "", "Hear " + m.display); hearTarget.type = "button"; hearTarget.addEventListener("click", function(){ playSteps([{ sound: m.target }], "watch"); });',
      '    hearRow.appendChild(hearTarget);',
      '    if (m.contrast){ var hearC = el("button", "", "Hear " + m.contrastDisplay); hearC.type = "button"; hearC.addEventListener("click", function(){ playSteps([{ sound: m.contrast }], "watch"); }); hearRow.appendChild(hearC); }',
      '    info.appendChild(hearRow);',
      '    hero.appendChild(info);',
      '    rootEl.appendChild(hero);',
      '    if (m.l1Note){ var l1 = el("aside", "l1-box"); l1.appendChild(el("strong", "", "Home-language sound bridge (" + m.l1Note.langName + ")")); l1.appendChild(el("p", "", m.l1Note.note)); rootEl.appendChild(l1); }',
      '    var grid = el("div", "beats");',
      '    var b1 = el("section", "beat"); b1.setAttribute("data-beat", "watch");',
      '    var b1h = el("div", "beat-head"); b1h.append(el("span", "beat-num", "Beat 1 \u00b7 I do"), el("button", "", "Play Watch")); b1h.lastChild.type = "button"; b1h.lastChild.addEventListener("click", function(){ playSteps(m.beats.watch.steps, "watch"); });',
      '    b1.append(b1h, el("h2", "", "Watch & listen"));',
      '    if (m.contrast && m.studentPicked) b1.appendChild(el("p", "", "\\"" + m.frame.picked + " " + m.contrastDisplay + ". " + m.frame.listen + "\\""));',
      '    b1.append(el("p", "", "\\"" + m.say + "\\""), el("p", "", m.display + " " + m.frame.like + " \\"" + m.key + "\\"."));',
      '    var b2 = el("section", "beat"); b2.setAttribute("data-beat", "together");',
      '    var b2h = el("div", "beat-head"); b2h.append(el("span", "beat-num", "Beat 2 \u00b7 We do"), el("button", "", "Play Say it with me")); b2h.lastChild.type = "button"; b2h.lastChild.addEventListener("click", function(){ playSteps(m.beats.together.steps, "together"); });',
      '    b2.append(b2h, el("h2", "", "Say it with me"), el("p", "", "\\"" + m.frame.sayWithMe + "\\" Say " + m.display + " together with the class."));',
      '    var b3 = el("section", "beat"); b3.setAttribute("data-beat", "turn");',
      '    var b3h = el("div", "beat-head"); b3h.append(el("span", "beat-num", "Beat 3 \u00b7 You do"), el("button", "", "Play Your turn")); b3h.lastChild.type = "button"; b3h.lastChild.addEventListener("click", function(){ playSteps(m.beats.turn.steps, "turn"); });',
      '    b3.append(b3h, el("h2", "", "Your turn"), el("p", "", m.beats.turn.promptText));',
      '    var chWrap = el("div", "choices");',
      '    var chList = swapped ? [m.beats.turn.choices[1], m.beats.turn.choices[0]] : m.beats.turn.choices;',
      '    chList.forEach(function(ch){',
      '      var cb = el("button", "choice-btn"); cb.type = "button";',
      '      cb.setAttribute("data-off-correct", ch.correct ? "1" : "0");',
      '      cb.appendChild(el("span", "", ch.tile));',
      '      cb.appendChild(el("span", "choice-sub", "like " + ch.key));',
      '      cb.addEventListener("click", function(){',
      '        Array.prototype.forEach.call(chWrap.children, function(x){ x.classList.remove("is-right", "is-wrong"); });',
      '        cb.classList.add(ch.correct ? "is-right" : "is-wrong");',
      '        if (ch.correct) markSoundDone(m);',
      '        playSteps([{ sound: ch.sound }], "turn");',
      '        sayStatus(ch.correct ? ("Yes! That is " + m.display + " like " + m.key + ".") : ("That was " + ch.display + " like " + ch.key + ". Listen again for " + m.display + "."));',
      '      });',
      '      chWrap.appendChild(cb);',
      '    });',
      '    var shuf = el("button", "", "Swap choice order"); shuf.type = "button"; shuf.addEventListener("click", function(){ swapped = !swapped; render(); });',
      '    b3.append(chWrap, shuf);',
      '    grid.append(b1, b2, b3);',
      '    rootEl.appendChild(grid);',
      '    var sMb = buildOffMissedBar(); if (sMb) rootEl.appendChild(sMb);',
      '  }',
      '  document.addEventListener("keydown", function(e){ if (!e || e.repeat || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; var isInter = !!(t && (/^(BUTTON|A|SUMMARY)$/.test(t.tagName) || (t.getAttribute && /^(button|link|tab)$/i.test(String(t.getAttribute("role") || ""))))); var k = e.key || ""; var cur = (mode === "words" && data.wordModels && data.wordModels.length) ? (data.wordModels[wordIdx] || data.wordModels[0]) : (data.models[idx] || data.models[0]); if (!cur) return; if (k === "Escape" && boardMode){ e.preventDefault(); boardMode = false; render(); return; } if (k === "c" && !e.shiftKey){ e.preventDefault(); cvdMode = !cvdMode; render(); sayStatus(cvdMode ? "Okabe-Ito colorblind palette turned on." : "Okabe-Ito colorblind palette turned off."); return; } if (k === "m" || k === "M"){ e.preventDefault(); toggleMissed(); return; } if (k === "n" || k === "N"){ e.preventDefault(); jumpOffUnpracticed(); return; } if (k === "f" || k === "F"){ e.preventDefault(); boardMode = !boardMode; render(); return; } if (k === "ArrowLeft"){ if (mode === "words" && wordIdx > 0){ e.preventDefault(); wordIdx--; tapped = Object.create(null); render(); } else if (mode === "sounds" && idx > 0){ e.preventDefault(); idx--; swapped = false; render(); } } else if (k === "ArrowRight"){ if (mode === "words" && wordIdx < data.wordModels.length - 1){ e.preventDefault(); wordIdx++; tapped = Object.create(null); render(); } else if (mode === "sounds" && idx < data.models.length - 1){ e.preventDefault(); idx++; swapped = false; render(); } } else if (k === "1"){ e.preventDefault(); playSteps(cur.beats.watch.steps, "watch"); } else if (k === "2"){ e.preventDefault(); playSteps(cur.beats.together.steps, "together"); } else if (k === "3"){ e.preventDefault(); playSteps(cur.beats.turn.steps, "turn"); } else if (k === "s" || k === "S" || k === "l" || k === "L"){ e.preventDefault(); slow = !slow; render(); sayStatus(slow ? "Slow playback (0.75x) on." : "Standard playback (1.0x)."); } else if ((k === "h" || k === "H") && mode === "words"){ e.preventDefault(); revealWord = !revealWord; render(); } else if ((k === "t" || k === "T") && mode === "words"){ e.preventDefault(); tapNext(cur); } else if ((k === "b" || k === "B") && mode === "words"){ e.preventDefault(); sweepWord(cur); } else if ((k === "x" || k === "X") && mode === "words"){ e.preventDefault(); tapped = Object.create(null); syncTaps(cur); sayStatus("Cleared sound taps."); } else if (k === "w" || k === "W"){ e.preventDefault(); playSteps(mode === "words" ? [{ word: cur.wordKey }] : [{ sound: cur.target }], "watch"); } else if ((k === "C" || (k === "c" && e.shiftKey)) && mode === "sounds" && cur.contrast){ e.preventDefault(); playSteps([{ sound: cur.contrast }], "watch"); } else if ((k === "v" || k === "V") && mode === "sounds"){ e.preventDefault(); swapped = !swapped; render(); sayStatus("Swapped choice order."); } else if (k === "p" || k === "P"){ e.preventDefault(); showPictures = !showPictures; render(); } else if ((k === " " || e.code === "Space") && !isInter){ e.preventDefault(); playFull(cur); } });',
      '  window.addEventListener("pagehide", stopAudio);',
      '  render();',
      '})();'
    ].join('\n');

    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito" class="sts-cvd-on"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — Sound Teaching Sequences</title>',
      '<style>' + css + '</style>',
      '</head>',
      '<body>',
      '<main>',
      '<header>',
      '  <div><h1>' + escHtml(title) + '</h1><p class="meta">Direct Sound &amp; Word Teaching Sequences (Watch &middot; Say it with me &middot; Your turn). Offline, zero AI, zero network.</p></div>',
      '</header>',
      '<div id="sts-root"></div>',
      '<p id="sts-status" class="status" role="status" aria-live="polite" aria-atomic="true"></p>',
      '<p class="key-hint no-print">Keys: Space play &middot; 1/2/3 beats &middot; &larr;/&rarr; prev/next &middot; N next unpracticed &middot; T tap/blend &middot; B sweep-blend &middot; X clear taps &middot; W hear &middot; C colorblind (Shift+C contrast) &middot; V swap choices &middot; S/L slow &middot; H hide word &middot; P pictures &middot; M ask again &middot; F board view</p>',
      '<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div>',
      '</main>',
      '<script type="application/json" id="sts-data">' + safeJsonScript(payload) + '</script>',
      '<script>' + scriptBody + '</script>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  // ---------------------------------------------------------------------------
  // Interactive browser overlay (uses body.pc-on + packets-print-cards.css)
  // ---------------------------------------------------------------------------
  var view = null;
  var nodes = null;
  var opener = null;
  var docEscBound = false;
  var playRun = 0;
  var audioEl = null;
  var activeClipCancel = null;

  var ui = {
    sourceState: null,
    mode: 'sounds', // 'sounds' | 'words'
    lessonSounds: [],
    wordModels: [],
    wordIdx: 0,
    returnWordIdx: -1,
    revealWord: true,
    tappedPhonemes: Object.create(null),
    practicedWords: Object.create(null),
    practicedSounds: Object.create(null),
    missedWords: Object.create(null),
    missedSounds: Object.create(null),
    target: 'sh',
    contrast: '',
    contrastTouched: false,
    l1Lang: '',
    slow: false,
    showSpellings: true,
    showPictures: true,
    projector: false,
    cvdPalette: false,
    swapChoices: false,
    teachClips: null,
    phonemeClips: Object.create(null),
    wordClips: Object.create(null),
    pictures: Object.create(null),
    picturesLoaded: false,
    audioStatus: 'idle'
  };

  function docRef() { return root && root.document ? root.document : null; }

  function mk(tag, cls, text) {
    var d = docRef();
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function stopPlayback() {
    playRun++;
    if (typeof activeClipCancel === 'function') {
      var cancelFn = activeClipCancel;
      activeClipCancel = null;
      try { cancelFn(); } catch (_) {}
    }
    if (audioEl) {
      try { audioEl.pause(); audioEl.onended = audioEl.onerror = audioEl.onloadedmetadata = null; } catch (_) {}
    }
    highlightBeat('');
    highlightPhonemeTile(-1);
    if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = true;
  }

  function highlightBeat(beatId) {
    if (!view) return;
    Array.prototype.forEach.call(view.querySelectorAll('.sts-beat'), function (node) {
      node.setAttribute('data-sts-active', node.getAttribute('data-sts-beat') === beatId ? 'true' : 'false');
    });
  }

  function highlightPhonemeTile(index) {
    if (!view) return;
    Array.prototype.forEach.call(view.querySelectorAll('.sts-phoneme-tile'), function (node) {
      var pi = Number(node.getAttribute('data-sts-phoneme-index'));
      node.setAttribute('data-sts-active-phoneme', (index === 'all' || pi === index) ? 'true' : 'false');
    });
  }

  function stepGapMs(step, nextStep, elapsedMs, slow) {
    var elapsed = Math.max(0, Number(elapsedMs) || 0);
    var isPhoneme = !!(step && typeof step.phonemeIndex === 'number' && step.phonemeIndex >= 0);
    if (step && step.choralPause) return slow ? 1100 : 850;
    if (nextStep && nextStep.afterBlendPause) {
      var preBlend = slow ? 620 : 460;
      if (isPhoneme) {
        var minSlotPre = slow ? 760 : 580;
        return Math.max(preBlend, minSlotPre - elapsed);
      }
      return preBlend;
    }
    if (isPhoneme) {
      var minSlot = slow ? 760 : 580;
      var minTrail = slow ? 340 : 240;
      return Math.max(minTrail, minSlot - elapsed);
    }
    if (step && step.afterBlendPause) return slow ? 620 : 460;
    return slow ? 460 : 340;
  }

  function ensureSrStatus() {
    var d = docRef();
    if (!d || !d.body) return null;
    var node = d.getElementById('sts-sr-status');
    if (!node) {
      node = d.createElement('div');
      node.id = 'sts-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      d.body.appendChild(node);
    }
    return node;
  }

  function announce(msg) {
    var sr = ensureSrStatus();
    if (sr) sr.textContent = msg == null ? '' : String(msg);
  }

  function setStatus(msg) {
    var text = msg || '';
    if (nodes && nodes.status) nodes.status.textContent = text;
    announce(text);
  }

  function syncCvdUi() {
    var d = docRef();
    if (d && d.documentElement) {
      if (ui.cvdPalette) d.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else d.documentElement.removeAttribute('data-cvd-palette');
    }
    if (view) {
      if (ui.cvdPalette) view.setAttribute('data-cvd-palette', 'okabe-ito');
      else view.removeAttribute('data-cvd-palette');
    }
    if (nodes && nodes.cvdBtn) {
      nodes.cvdBtn.setAttribute('aria-pressed', ui.cvdPalette ? 'true' : 'false');
      nodes.cvdBtn.textContent = ui.cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
    }
  }

  function lookupPictureSync(word, st) {
    var low = String(word || '').trim().toLowerCase();
    if (!low) return '';
    if (own(ui.pictures, low)) return ui.pictures[low];
    var src = st || ui.sourceState || {};
    if (src.images && own(src.images, low)) {
      var fromImg = svgToDataUri(src.images[low]);
      if (fromImg) { ui.pictures[low] = fromImg; return fromImg; }
    }
    var pools = [src.symbols, src.readingSymbolsExt, root && root.AlloWordSoundsSymbols, root && root.AlloReadingSymbolsExt];
    for (var i = 0; i < pools.length; i++) {
      var pool = pools[i];
      if (!pool || typeof pool.get !== 'function') continue;
      try {
        var entry = pool.get(low);
        var uri = svgToDataUri(entry);
        if (uri) { ui.pictures[low] = uri; return uri; }
      } catch (_) {}
    }
    return '';
  }

  function ensurePictures(words, st) {
    var src = st || ui.sourceState || {};
    var missing = (words || []).filter(function (w) {
      var low = String(w || '').trim().toLowerCase();
      return low && !lookupPictureSync(low, src);
    });
    if (!missing.length) return Promise.resolve();
    if (typeof src.loadPictures !== 'function' || ui.picturesLoaded) return Promise.resolve();
    ui.picturesLoaded = true;
    return Promise.resolve().then(function () { return src.loadPictures(); }).then(function () {
      var changed = false;
      missing.forEach(function (w) {
        if (lookupPictureSync(w, src)) changed = true;
      });
      if (changed && view && !view.hidden && ui.showPictures) renderStage();
    }, function () {});
  }

  function ensureAudioFor(model, stOverride) {
    var st = stOverride || ui.sourceState || {};
    var tasks = [];
    if (!ui.teachClips && typeof st.loadTeachClips === 'function') {
      ui.audioStatus = 'loading';
      tasks.push(Promise.resolve(st.loadTeachClips()).then(function (clips) {
        if (clips && typeof clips === 'object') ui.teachClips = clips;
      }, function () {}));
    }
    var wantedSounds = [];
    var pushSnd = function (s) {
      var c = cleanLabel(s);
      if (c && wantedSounds.indexOf(c) < 0) wantedSounds.push(c);
    };
    if (model.kind === 'word') {
      (model.phonemes || []).forEach(function (p) { pushSnd(p.sound); });
      if (model.wordKey && !own(ui.wordClips, model.wordKey) && typeof st.loadWordClip === 'function') {
        tasks.push(Promise.resolve(st.loadWordClip(model.wordKey)).then(function (uri) {
          if (typeof uri === 'string' && uri.slice(0, 11).toLowerCase() === 'data:audio/') {
            ui.wordClips[model.wordKey] = uri;
          }
        }, function () {}));
      }
    } else {
      pushSnd(model.target);
      if (model.contrast) pushSnd(model.contrast);
      (model.beats.turn.choices || []).forEach(function (c) { if (c && c.sound) pushSnd(c.sound); });
    }
    if (typeof st.loadPhonemeClip === 'function') {
      wantedSounds.forEach(function (snd) {
        if (own(ui.phonemeClips, snd)) return;
        tasks.push(Promise.resolve(st.loadPhonemeClip(snd)).then(function (uri) {
          if (typeof uri === 'string' && uri.slice(0, 11).toLowerCase() === 'data:audio/') {
            ui.phonemeClips[snd] = uri;
          }
        }, function () {}));
      });
    }
    if (!tasks.length) return Promise.resolve();
    return Promise.all(tasks).then(function () {
      ui.audioStatus = ui.teachClips ? 'ready' : 'partial';
    });
  }

  function waitMs(ms, run) {
    return new Promise(function (resolve) {
      var timer = root && typeof root.setTimeout === 'function' ? root.setTimeout : setTimeout;
      timer(function () { resolve(run === playRun); }, ms);
    });
  }

  function isSrQuiet() {
    try {
      var d = docRef();
      var w = (d && d.defaultView) || root;
      if (w && w.AlloPacketUdl && typeof w.AlloPacketUdl.isScreenReaderQuiet === 'function' && w.AlloPacketUdl.isScreenReaderQuiet()) {
        return true;
      }
      var docEl = d && d.documentElement;
      if (docEl && docEl.dataset && (docEl.dataset.udlSrQuiet === '1' || docEl.dataset.alloSrQuiet === '1')) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function onStsUdlChange() {
    if (isSrQuiet()) stopPlayback();
  }

  function playOneClip(uri, run, opts) {
    return new Promise(function (resolve) {
      if (isSrQuiet() && !(opts && opts.userInitiated === true)) {
        resolve(false);
        return;
      }
      if (!uri || run !== playRun || !root || typeof root.Audio !== 'function') {
        resolve(false);
        return;
      }
      if (!audioEl) audioEl = new root.Audio();
      var a = audioEl;
      var settled = false;
      var timerFn = root && typeof root.setTimeout === 'function' ? root.setTimeout : setTimeout;
      var clearFn = root && typeof root.clearTimeout === 'function' ? root.clearTimeout : clearTimeout;
      var watchdog = null;
      var clearWatchdog = function () {
        if (watchdog !== null) {
          try { clearFn(watchdog); } catch (_) {}
          watchdog = null;
        }
      };
      var done = function (ok) {
        if (settled) return;
        settled = true;
        clearWatchdog();
        if (activeClipCancel === cancelSelf) activeClipCancel = null;
        if (audioEl === a) { a.onended = a.onerror = a.onloadedmetadata = null; }
        resolve(ok);
      };
      var cancelSelf = function () { done(false); };
      var effectiveSoundRate = function () {
        if (ui.slow) return 0.75;
        try {
          if (win && win.AlloPacketUdl && typeof win.AlloPacketUdl.getPlaybackRate === 'function') {
            var r = Number(win.AlloPacketUdl.getPlaybackRate());
            if (isFinite(r) && r > 0 && r < 1) return r;
          }
          if (doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.udlSlow === '1') return 0.85;
        } catch (_) {}
        return 1;
      };
      var armWatchdog = function () {
        clearWatchdog();
        var rate = effectiveSoundRate();
        var dur = (typeof a.duration === 'number' && isFinite(a.duration) && a.duration > 0) ? a.duration : 4;
        var limitMs = Math.max(4500, Math.min(20000, Math.ceil((dur / rate) * 1000) + 1800));
        watchdog = timerFn(function () {
          if (!settled) {
            try { a.pause(); } catch (_) {}
            done(run === playRun);
          }
        }, limitMs);
      };
      activeClipCancel = cancelSelf;
      a.onended = function () { done(true); };
      a.onerror = function () { done(false); };
      a.onloadedmetadata = function () { if (!settled) armWatchdog(); };
      try {
        a.pause();
        a.src = uri;
        var rate = effectiveSoundRate();
        if ('preservesPitch' in a) a.preservesPitch = true;
        else if ('mozPreservesPitch' in a) a.mozPreservesPitch = true;
        else if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true;
        a.defaultPlaybackRate = rate;
        a.playbackRate = rate;
        var p = a.play();
        if (p && typeof p.catch === 'function') p.catch(function () { done(false); });
        if (!settled) armWatchdog();
      } catch (_) {
        done(false);
      }
    });
  }

  function clipUriForStep(step) {
    if (!step) return '';
    if (step.sound) return own(ui.phonemeClips, step.sound) ? ui.phonemeClips[step.sound] : '';
    if (step.word) return own(ui.wordClips, step.word) ? ui.wordClips[step.word] : '';
    if (step.clipKey && ui.teachClips && own(ui.teachClips, step.clipKey)) return ui.teachClips[step.clipKey];
    return '';
  }

  function playBeatSteps(model, steps, beatId, announceLabel, opts) {
    if (isSrQuiet() && !(opts && opts.userInitiated === true)) {
      if (announceLabel) setStatus(announceLabel);
      return Promise.resolve(false);
    }
    var run = ++playRun;
    if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = false;
    highlightBeat(beatId);
    highlightPhonemeTile(-1);
    var labelName = model.kind === 'word' ? ('"' + model.word + '"') : model.display;
    setStatus('Loading clips for ' + labelName + '\u2026');
    return ensureAudioFor(model).then(function () {
      if (run !== playRun) return false;
      setStatus(announceLabel || ('Playing ' + labelName));
      var idx = 0;
      var playedAny = false;
      function next() {
        if (run !== playRun) return Promise.resolve(false);
        if (idx >= steps.length) {
          highlightBeat('');
          highlightPhonemeTile(-1);
          if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = true;
          setStatus(playedAny
            ? ('Finished ' + (announceLabel || labelName) + '.')
            : ('Recorded audio is not loaded yet; read the lines aloud for ' + labelName + '.'));
          return Promise.resolve(playedAny);
        }
        var step = steps[idx++];
        var nextStep = idx < steps.length ? steps[idx] : null;
        highlightPhonemeTile(typeof step.phonemeIndex === 'number' ? step.phonemeIndex : (step && step.word && step.afterBlendPause ? 'all' : -1));
        var uri = clipUriForStep(step);
        var startedAt = Date.now();
        return playOneClip(uri, run, opts).then(function (ok) {
          if (ok) playedAny = true;
          var gap = stepGapMs(step, nextStep, Date.now() - startedAt, ui.slow);
          return waitMs(gap, run);
        }).then(function (alive) {
          return alive ? next() : false;
        });
      }
      return next();
    });
  }

  function playFullSequence(model) {
    var run = ++playRun;
    if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = false;
    var labelName = model.kind === 'word' ? ('"' + model.word + '"') : model.display;
    setStatus('Loading clips for ' + labelName + '\u2026');
    return ensureAudioFor(model).then(function () {
      if (run !== playRun) return false;
      var beatList = [model.beats.watch, model.beats.together, model.beats.turn];
      var bi = 0;
      var playedAny = false;
      function nextBeat() {
        if (run !== playRun) return Promise.resolve(false);
        if (bi >= beatList.length) {
          highlightBeat('');
          highlightPhonemeTile(-1);
          if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = true;
          if (model.kind === 'word') markWordPracticed(model);
          else markSoundPracticed(model.target);
          setStatus(playedAny
            ? ('Finished Watch, Say it with me, and Your turn for ' + labelName + '.')
            : ('Recorded audio is not loaded yet; read the 3 beats aloud for ' + labelName + '.'));
          return Promise.resolve(playedAny);
        }
        var b = beatList[bi++];
        highlightBeat(b.id);
        setStatus('Beat ' + b.number + ' (' + b.title + '): ' + labelName);
        var si = 0;
        function nextStep() {
          if (run !== playRun) return Promise.resolve(false);
          if (si >= b.steps.length) {
            highlightPhonemeTile(-1);
            return waitMs(ui.slow ? 820 : 620, run).then(function (alive) { return alive ? nextBeat() : false; });
          }
          var step = b.steps[si++];
          var nextStep = si < b.steps.length ? b.steps[si] : null;
          highlightPhonemeTile(typeof step.phonemeIndex === 'number' ? step.phonemeIndex : (step && step.word && step.afterBlendPause ? 'all' : -1));
          var uri = clipUriForStep(step);
          var startedAt = Date.now();
          return playOneClip(uri, run, opts).then(function (ok) {
            if (ok) playedAny = true;
            var gap = stepGapMs(step, nextStep, Date.now() - startedAt, ui.slow);
            return waitMs(gap, run);
          }).then(function (alive) {
            return alive ? nextStep() : false;
          });
        }
        return nextStep();
      }
      return nextBeat();
    });
  }

  function currentModel() {
    if (ui.mode === 'words' && ui.wordModels.length) {
      return ui.wordModels[ui.wordIdx] || ui.wordModels[0];
    }
    var opts = {
      l1Lang: ui.l1Lang,
      swapChoices: ui.swapChoices
    };
    if (ui.contrastTouched) opts.contrast = ui.contrast;
    else if (ui.sourceState && ui.sourceState.confused && cleanLabel(ui.sourceState.sound) === ui.target) {
      opts.confused = ui.sourceState.confused;
    }
    return buildBeatModel(ui.target, opts);
  }

  // Builds a complete standalone offline HTML deck for Classroom Bundle (.zip) export.
  function buildBundleTeachHtml(given) {
    var st = given || {};
    var l1Code = String(st.l1Lang || '').trim().toLowerCase();
    var extracted = extractSoundsFromState(st);
    var wordModels = extractLessonWords(st).slice(0, 12).map(function (wm) {
      var l1List = wordL1Notes(wm, l1Code);
      return l1List.length ? Object.assign({}, wm, { l1Notes: l1List }) : wm;
    });
    var targets = extracted.sounds.length ? extracted.sounds.slice(0, 12) : [extracted.primary || 'sh'];
    wordModels.forEach(function (wm) {
      (wm.phonemes || []).forEach(function (p) {
        if (p && p.sound && targets.indexOf(p.sound) < 0 && targets.length < 18) targets.push(p.sound);
      });
    });
    var models = targets.map(function (snd) {
      var opts = { l1Lang: l1Code };
      if (st.confused && cleanLabel(st.sound) === snd) opts.confused = st.confused;
      return buildBeatModel(snd, opts);
    });
    var picWords = [];
    models.forEach(function (m) { picWords.push(m.key); if (m.contrastKey) picWords.push(m.contrastKey); });
    wordModels.forEach(function (wm) { picWords.push(wm.wordKey); });

    var tasks = models.map(function (m) { return ensureAudioFor(m, st); })
      .concat(wordModels.map(function (wm) { return ensureAudioFor(wm, st); }))
      .concat([ensurePictures(picWords, st)]);

    return Promise.all(tasks).then(function () {
      var pics = Object.create(null);
      picWords.forEach(function (w) {
        var low = String(w || '').trim().toLowerCase();
        var uri = lookupPictureSync(low, st);
        if (uri) pics[low] = uri;
      });
      var title = (st.title ? (st.title + ' \u2014 ') : '') + 'Sound Teaching Sequences';
      return buildOfflineTeachHtml(models, {
        teach: ui.teachClips || {},
        phonemes: ui.phonemeClips,
        words: ui.wordClips,
        pictures: pics
      }, { title: title, wordModels: wordModels, cvdPalette: !!st.cvdPalette });
    });
  }

  function downloadOfflineDeck(includeQueue) {
    var st = ui.sourceState || {};
    var wordModels = (includeQueue || ui.mode === 'words')
      ? ui.wordModels.slice(0, 12).map(function (wm) {
          var l1List = wordL1Notes(wm, ui.l1Lang);
          return l1List.length ? Object.assign({}, wm, { l1Notes: l1List }) : wm;
        })
      : [];
    var targets = includeQueue && ui.lessonSounds.length > 1 ? ui.lessonSounds.slice(0, 12) : [ui.target];
    if (targets.indexOf(ui.target) < 0) targets.unshift(ui.target);
    wordModels.forEach(function (wm) {
      (wm.phonemes || []).forEach(function (p) {
        if (p && p.sound && targets.indexOf(p.sound) < 0 && targets.length < 18) targets.push(p.sound);
      });
    });
    var models = targets.map(function (snd) {
      var opts = { l1Lang: ui.l1Lang };
      if (snd === ui.target && ui.contrastTouched) opts.contrast = ui.contrast;
      else if (st.confused && cleanLabel(st.sound) === snd) opts.confused = st.confused;
      return buildBeatModel(snd, opts);
    });
    var picWords = [];
    models.forEach(function (m) { picWords.push(m.key); if (m.contrastKey) picWords.push(m.contrastKey); });
    wordModels.forEach(function (wm) { picWords.push(wm.wordKey); });

    setStatus('Preparing offline teaching file\u2026');
    var tasks = models.map(function (m) { return ensureAudioFor(m); })
      .concat(wordModels.map(function (wm) { return ensureAudioFor(wm); }))
      .concat([ensurePictures(picWords)]);

    return Promise.all(tasks).then(function () {
      var pics = Object.create(null);
      picWords.forEach(function (w) {
        var low = String(w || '').trim().toLowerCase();
        var uri = lookupPictureSync(low);
        if (uri) pics[low] = uri;
      });
      var title = (st.title ? (st.title + ' \u2014 ') : '') + (models.length === 1 && !wordModels.length ? ('Teach ' + models[0].display) : ('Teach ' + models.length + ' sounds'));
      var html = buildOfflineTeachHtml(models, {
        teach: ui.teachClips || {},
        phonemes: ui.phonemeClips,
        words: ui.wordClips,
        pictures: pics
      }, { title: title, wordModels: wordModels, initialMode: ui.mode === 'words' ? 'words' : 'sounds', cvdPalette: !!ui.cvdPalette });
      var d = docRef();
      if (!root || typeof root.Blob !== 'function' || !root.URL || typeof root.URL.createObjectURL !== 'function' || !d) {
        setStatus('Download unavailable in this browser.');
        return html;
      }
      try {
        var blob = new root.Blob([html], { type: 'text/html;charset=utf-8' });
        var url = root.URL.createObjectURL(blob);
        var a = mk('a', '', '');
        a.href = url;
        var slug = models.length === 1 && !wordModels.length ? ('teach-sound-' + models[0].target) : ('teach-' + models.length + '-sounds');
        a.download = slug + '.html';
        a.hidden = true;
        var okD = false;
        try {
          d.body.appendChild(a);
          a.click();
          okD = true;
        } finally {
          if (a.parentNode) a.parentNode.removeChild(a);
          root.setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 10000 : 0);
        }
        if (okD) setStatus('Saved offline teaching file (' + a.download + ').');
      } catch (_) {
        setStatus('Download unavailable in this browser; use Print.');
      }
      return html;
    });
  }

  function navigateToolbarGroup(tgt, key) {
    if (!tgt || typeof tgt.closest !== 'function') return false;
    var group = tgt.closest('.sts-top-actions, .sts-mode-tabs, .sts-queue-pills, .sts-nav-row, .sts-hero-actions');
    if (!group || typeof group.querySelectorAll !== 'function') return false;
    var items = Array.prototype.filter.call(group.querySelectorAll('button, a[href]'), function (el) {
      return el && !el.hidden && !el.disabled && !el.closest('[hidden]');
    });
    var idx = items.indexOf(tgt);
    if (idx < 0 || items.length < 2) return false;
    var nextIdx = idx;
    if (key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
    else if (key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
    else if (key === 'Home') nextIdx = 0;
    else if (key === 'End') nextIdx = items.length - 1;
    else return false;
    if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
    return true;
  }

  function onDocKeyDown(ev) {
    if (!ev || !view || view.hidden) return;
    if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
    var k = ev.key || '';
    var t = ev.target;
    if (k === 'Escape') {
      ev.preventDefault();
      if (ui.projector) {
        ui.projector = false;
        syncProjectorUi();
        setStatus('Exited board view.');
        return;
      }
      var openDet = (t && typeof t.closest === 'function' && t.closest('details[open]')) || view.querySelector('details[open]');
      if (openDet) {
        openDet.open = false;
        var sumEl = openDet.querySelector('summary');
        if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
        announce('Closed panel.');
        return;
      }
      close();
      return;
    }
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'Home' || k === 'End') {
      if (navigateToolbarGroup(t, k)) {
        ev.preventDefault();
        return;
      }
    }
    var isButtonLike = !!(t && (/^(BUTTON|A|SUMMARY)$/.test(t.tagName) || (t.getAttribute && /^(button|link|tab)$/i.test(String(t.getAttribute('role') || '')))));
    var model = currentModel();
    if (k === 'ArrowLeft') {
      ev.preventDefault();
      stepItem(-1);
    } else if (k === 'ArrowRight') {
      ev.preventDefault();
      stepItem(1);
    } else if (k === '1' && model && model.beats && model.beats.watch) {
      ev.preventDefault();
      playBeatSteps(model, model.beats.watch.steps, 'watch', 'Beat 1 (Watch & listen)');
    } else if (k === '2' && model && model.beats && model.beats.together) {
      ev.preventDefault();
      playBeatSteps(model, model.beats.together.steps, 'together', 'Beat 2 (Say it with me)');
    } else if (k === '3' && model && model.beats && model.beats.turn) {
      ev.preventDefault();
      playBeatSteps(model, model.beats.turn.steps, 'turn', 'Beat 3 (Your turn)');
    } else if (k === 's' || k === 'S' || k === 'l' || k === 'L') {
      ev.preventDefault();
      if (nodes && nodes.slowBtn) nodes.slowBtn.click();
    } else if ((k === 'h' || k === 'H') && ui.mode === 'words' && ui.wordModels.length) {
      ev.preventDefault();
      ui.revealWord = !ui.revealWord;
      renderStage();
      setStatus(ui.revealWord ? 'Word revealed.' : 'Word hidden (Blend mode).');
    } else if ((k === 't' || k === 'T') && ui.mode === 'words' && model && model.kind === 'word') {
      ev.preventDefault();
      tapNextSound(model);
    } else if ((k === 'b' || k === 'B') && ui.mode === 'words' && model && model.kind === 'word') {
      ev.preventDefault();
      sweepBlendWord(model);
    } else if ((k === 'x' || k === 'X') && ui.mode === 'words' && model && model.kind === 'word') {
      ev.preventDefault();
      ui.tappedPhonemes = Object.create(null);
      syncTapUi(model);
      setStatus('Cleared sound taps.');
    } else if ((k === 'w' || k === 'W') && model) {
      ev.preventDefault();
      if (model.kind === 'word') {
        playBeatSteps(model, [{ kind: 'word', word: model.wordKey }], 'watch', 'Playing "' + model.word + '"', { userInitiated: true });
      } else {
        playBeatSteps(model, [{ kind: 'sound', sound: model.target }], 'watch', 'Playing ' + model.display, { userInitiated: true });
      }
    } else if (k === 'c' && !ev.shiftKey && nodes && nodes.cvdBtn) {
      ev.preventDefault();
      nodes.cvdBtn.click();
    } else if ((k === 'C' || (k === 'c' && ev.shiftKey)) && model && model.kind === 'sound' && model.contrast) {
      ev.preventDefault();
      playBeatSteps(model, [{ kind: 'sound', sound: model.contrast }], 'watch', 'Playing ' + model.contrastDisplay, { userInitiated: true });
    } else if ((k === 'v' || k === 'V') && ui.mode === 'sounds' && model && model.kind === 'sound') {
      ev.preventDefault();
      ui.swapChoices = !ui.swapChoices;
      renderStage();
      setStatus('Swapped choice order.');
    } else if (k === 'p' || k === 'P') {
      ev.preventDefault();
      if (nodes && nodes.picBtn) nodes.picBtn.click();
    } else if (k === 'm' || k === 'M') {
      ev.preventDefault();
      toggleCurrentMissed();
    } else if (k === 'n' || k === 'N') {
      ev.preventDefault();
      jumpNextUnpracticed();
    } else if (k === 'f' || k === 'F') {
      ev.preventDefault();
      if (nodes && nodes.projectorBtn) nodes.projectorBtn.click();
    } else if ((k === ' ' || ev.code === 'Space') && !isButtonLike && model) {
      ev.preventDefault();
      playFullSequence(model);
    }
  }

  function syncProjectorUi() {
    if (!view || !nodes) return;
    view.classList.toggle('sts-projector-mode', !!ui.projector);
    if (nodes.projectorBtn) {
      nodes.projectorBtn.setAttribute('aria-pressed', ui.projector ? 'true' : 'false');
      nodes.projectorBtn.textContent = ui.projector ? 'Exit board view' : 'Board view';
    }
  }

  function populateSoundSelect(selectEl) {
    selectEl.textContent = '';
    SOUND_GROUPS.forEach(function (group) {
      var og = mk('optgroup', '', '');
      og.label = group[0];
      group[1].forEach(function (pair) {
        var opt = mk('option', '', soundDisplay(pair[0]) + ' \u2014 ' + pair[1]);
        opt.value = pair[0];
        og.appendChild(opt);
      });
      selectEl.appendChild(og);
    });
  }

  function populateContrastSelect(selectEl, target) {
    selectEl.textContent = '';
    var noneOpt = mk('option', '', 'None (teach this sound alone)');
    noneOpt.value = '';
    selectEl.appendChild(noneOpt);
    var conf = getConfusions();
    var usual = (own(conf, target) && Array.isArray(conf[target])) ? conf[target].slice() : [];
    if (usual.length) {
      var ogUsual = mk('optgroup', '', '');
      ogUsual.label = 'Often confused with ' + soundDisplay(target);
      var lines = getLines() || {};
      usual.forEach(function (k) {
        if (k === target || !isKnownSound(k)) return;
        var kw = own(lines, k) ? lines[k].key : k;
        var opt = mk('option', '', soundDisplay(k) + ' \u2014 ' + kw);
        opt.value = k;
        ogUsual.appendChild(opt);
      });
      selectEl.appendChild(ogUsual);
    }
    SOUND_GROUPS.forEach(function (group) {
      var og = mk('optgroup', '', '');
      og.label = group[0];
      group[1].forEach(function (pair) {
        if (pair[0] === target) return;
        var opt = mk('option', '', soundDisplay(pair[0]) + ' \u2014 ' + pair[1]);
        opt.value = pair[0];
        og.appendChild(opt);
      });
      selectEl.appendChild(og);
    });
  }

  function populateL1Select(selectEl) {
    selectEl.textContent = '';
    var none = mk('option', '', 'None (English only)');
    none.value = '';
    selectEl.appendChild(none);
    var api = getL1Api();
    if (!api || typeof api.listLanguages !== 'function') return;
    api.listLanguages().forEach(function (lang) {
      var opt = mk('option', '', lang.name + (lang.nativeName && lang.nativeName !== lang.name ? ' (' + lang.nativeName + ')' : ''));
      opt.value = lang.code;
      selectEl.appendChild(opt);
    });
  }

  function buildView() {
    var d = docRef();
    view = mk('section', 'pc sts-view');
    view.id = 'sound-teach-studio-view';
    view.setAttribute('role', 'region');
    view.setAttribute('aria-labelledby', 'sts-heading');
    view.hidden = true;

    var bar = mk('div', 'pc-bar sts-bar no-print');
    var heading = mk('h1', '', 'Sound Teaching Sequences');
    heading.id = 'sts-heading';
    heading.tabIndex = -1;

    var intro = mk('p', 'pc-hint', 'Direct 3-beat teaching (Watch & listen, Say it with me, Your turn) for any sound in your lesson, all 46 English sounds, or whole-word blending & breaking. Runs offline with recorded audio.');
    var contextBar = mk('div', 'sts-context-bar no-print');
    contextBar.id = 'sts-context-bar';
    contextBar.setAttribute('data-sts-context-bar', '1');
    contextBar.hidden = true;
    var status = mk('p', 'pc-said sts-status', '');
    status.id = 'sts-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    ensureSrStatus();

    var actions = mk('div', 'pc-actions sts-top-actions');
    var backBtn = mk('button', 'btn', 'Back to maker');
    backBtn.type = 'button';
    backBtn.id = 'sts-close';
    backBtn.addEventListener('click', close);

    var playAllBtn = mk('button', 'btn btn-primary', 'Play full sequence (Watch \u00b7 Say \u00b7 Try)');
    playAllBtn.type = 'button';
    playAllBtn.id = 'sts-play-full';
    playAllBtn.addEventListener('click', function () { playFullSequence(currentModel()); });

    var stopBtn = mk('button', 'btn', 'Stop audio');
    stopBtn.type = 'button';
    stopBtn.id = 'sts-stop';
    stopBtn.disabled = true;
    stopBtn.addEventListener('click', function () { stopPlayback(); setStatus('Audio stopped.'); });

    var slowBtn = mk('button', 'btn', '0.75\u00d7 slow');
    slowBtn.type = 'button';
    slowBtn.id = 'sts-slow';
    slowBtn.setAttribute('aria-pressed', 'false');
    slowBtn.addEventListener('click', function () {
      ui.slow = !ui.slow;
      slowBtn.setAttribute('aria-pressed', ui.slow ? 'true' : 'false');
      setStatus(ui.slow ? 'Slow speed on (0.75\u00d7).' : 'Normal speed on.');
    });

    var spellBtn = mk('button', 'btn', 'Show spellings');
    spellBtn.type = 'button';
    spellBtn.id = 'sts-spellings';
    spellBtn.setAttribute('aria-pressed', 'true');
    spellBtn.addEventListener('click', function () {
      ui.showSpellings = !ui.showSpellings;
      spellBtn.setAttribute('aria-pressed', ui.showSpellings ? 'true' : 'false');
      renderStage();
    });

    var picBtn = mk('button', 'btn', 'Show pictures');
    picBtn.type = 'button';
    picBtn.id = 'sts-pictures';
    picBtn.setAttribute('aria-pressed', 'true');
    picBtn.addEventListener('click', function () {
      ui.showPictures = !ui.showPictures;
      picBtn.setAttribute('aria-pressed', ui.showPictures ? 'true' : 'false');
      renderStage();
    });

    var projectorBtn = mk('button', 'btn', 'Board view');
    projectorBtn.type = 'button';
    projectorBtn.id = 'sts-projector';
    projectorBtn.setAttribute('aria-pressed', 'false');
    projectorBtn.addEventListener('click', function () {
      ui.projector = !ui.projector;
      syncProjectorUi();
      setStatus(ui.projector ? 'Board view on (large projector layout).' : 'Board view off.');
    });

    var cvdBtn = mk('button', 'btn', 'Colorblind palette (C)');
    cvdBtn.type = 'button';
    cvdBtn.id = 'sts-cvd-toggle';
    cvdBtn.setAttribute('data-cvd-toggle', '1');
    cvdBtn.setAttribute('aria-pressed', ui.cvdPalette ? 'true' : 'false');
    cvdBtn.addEventListener('click', function () {
      ui.cvdPalette = !ui.cvdPalette;
      syncCvdUi();
      renderStage();
      setStatus(ui.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    });

    var saveOneBtn = mk('button', 'btn', 'Save offline teaching file (.html)');
    saveOneBtn.type = 'button';
    saveOneBtn.id = 'sts-save-html';
    saveOneBtn.addEventListener('click', function () { downloadOfflineDeck(false); });

    var saveAllBtn = mk('button', 'btn', 'Save all lesson sounds (.html)');
    saveAllBtn.type = 'button';
    saveAllBtn.id = 'sts-save-all-html';
    saveAllBtn.hidden = true;
    saveAllBtn.addEventListener('click', function () { downloadOfflineDeck(true); });

    var printBtn = mk('button', 'btn', 'Print');
    printBtn.type = 'button';
    printBtn.id = 'sts-print';
    printBtn.addEventListener('click', function () {
      announce('Opening print dialog.');
      if (root && typeof root.print === 'function') root.print();
    });

    var openScriptBtn = mk('button', 'btn', 'Open Teacher script');
    openScriptBtn.type = 'button';
    openScriptBtn.id = 'sts-open-script';
    openScriptBtn.hidden = true;
    openScriptBtn.addEventListener('click', function () {
      var cb = ui.sourceState && ui.sourceState.onOpenScript;
      close();
      if (typeof cb === 'function') cb();
    });

    // 2026-12-14: hand the sounds taught here to the maker, as the warm-up of the student's practice file.
    var useSoundsBtn = mk('button', 'btn', 'Warm up taught sounds in the practice file');
    useSoundsBtn.type = 'button';
    useSoundsBtn.id = 'sts-use-sounds';
    useSoundsBtn.hidden = true;
    useSoundsBtn.addEventListener('click', function () {
      var cb = ui.sourceState && ui.sourceState.onUseSounds;
      var list = taughtSoundsForWarmup();
      if (typeof cb !== 'function' || !list.length) return;
      cb(list);
      setStatus('The practice file will warm up ' + list.map(soundDisplay).join(', ') + ' before Question 1. Choose Back to maker to make the file.');
    });

    var returnWordBtn = mk('button', 'btn btn-primary', '');
    returnWordBtn.type = 'button';
    returnWordBtn.id = 'sts-return-word';
    returnWordBtn.hidden = true;
    returnWordBtn.addEventListener('click', function () {
      if (ui.returnWordIdx >= 0 && ui.wordModels[ui.returnWordIdx]) {
        stopPlayback();
        ui.wordIdx = ui.returnWordIdx;
        ui.returnWordIdx = -1;
        ui.mode = 'words';
        renderStage();
      }
    });

    actions.append(backBtn, returnWordBtn, playAllBtn, stopBtn, slowBtn, spellBtn, picBtn, projectorBtn, cvdBtn, saveOneBtn, saveAllBtn, printBtn, openScriptBtn, useSoundsBtn);

    // Mode tabs: Single sounds (46) | Lesson words (Blend & Break)
    var modeTabs = mk('div', 'sts-mode-tabs');
    modeTabs.id = 'sts-mode-tabs';
    modeTabs.setAttribute('role', 'tablist');
    modeTabs.setAttribute('aria-label', 'Teaching sequence focus');
    modeTabs.hidden = true;

    var tabSounds = mk('button', 'btn btn-small sts-mode-tab', 'Single sounds (46)');
    tabSounds.type = 'button';
    tabSounds.id = 'sts-mode-sounds';
    tabSounds.setAttribute('role', 'tab');
    tabSounds.setAttribute('aria-selected', 'true');
    tabSounds.addEventListener('click', function () {
      stopPlayback();
      ui.mode = 'sounds';
      renderStage();
    });

    var tabWords = mk('button', 'btn btn-small sts-mode-tab', 'Lesson words (Blend & Break)');
    tabWords.type = 'button';
    tabWords.id = 'sts-mode-words';
    tabWords.setAttribute('role', 'tab');
    tabWords.setAttribute('aria-selected', 'false');
    tabWords.addEventListener('click', function () {
      stopPlayback();
      ui.returnWordIdx = -1;
      ui.mode = 'words';
      renderStage();
    });
    modeTabs.append(tabSounds, tabWords);

    var controls = mk('div', 'sts-controls');
    var queueWrap = mk('div', 'sts-queue-wrap');
    queueWrap.id = 'sts-queue-wrap';
    queueWrap.hidden = true;
    var queueLabel = mk('span', 'sts-queue-label', 'Sounds in this lesson:');
    var queuePills = mk('div', 'sts-queue-pills');
    queuePills.id = 'sts-queue-pills';
    queuePills.setAttribute('role', 'group');
    queuePills.setAttribute('aria-label', 'Lesson items');
    queueWrap.append(queueLabel, queuePills);

    var pickerGrid = mk('div', 'sts-picker-grid');
    pickerGrid.id = 'sts-picker-grid';

    var soundField = mk('div', 'pc-cust-field');
    var soundLab = mk('label', '', 'Sound to teach (all 46 English sounds)');
    soundLab.setAttribute('for', 'sts-sound-select');
    var soundSel = mk('select', 'pc-cust-select');
    soundSel.id = 'sts-sound-select';
    populateSoundSelect(soundSel);
    soundSel.addEventListener('change', function () {
      stopPlayback();
      ui.target = cleanLabel(soundSel.value) || 'sh';
      ui.contrastTouched = false;
      ui.contrast = '';
      ui.swapChoices = false;
      renderStage();
    });
    soundField.append(soundLab, soundSel);

    var contrastField = mk('div', 'pc-cust-field');
    var contrastLab = mk('label', '', 'Compare with (optional contrast sound)');
    contrastLab.setAttribute('for', 'sts-contrast-select');
    var contrastSel = mk('select', 'pc-cust-select');
    contrastSel.id = 'sts-contrast-select';
    contrastSel.addEventListener('change', function () {
      stopPlayback();
      ui.contrastTouched = true;
      ui.contrast = cleanLabel(contrastSel.value);
      renderStage();
    });
    contrastField.append(contrastLab, contrastSel);

    var l1Field = mk('div', 'pc-cust-field');
    var l1Lab = mk('label', '', 'Home-language sound bridge (optional)');
    l1Lab.setAttribute('for', 'sts-l1-select');
    var l1Sel = mk('select', 'pc-cust-select');
    l1Sel.id = 'sts-l1-select';
    populateL1Select(l1Sel);
    l1Sel.addEventListener('change', function () {
      stopPlayback();
      ui.l1Lang = String(l1Sel.value || '').trim().toLowerCase();
      ui.contrastTouched = false;
      ui.contrast = '';
      renderStage();
    });
    l1Field.append(l1Lab, l1Sel);

    pickerGrid.append(soundField, contrastField, l1Field);

    var navRow = mk('div', 'sts-nav-row');
    var prevSoundBtn = mk('button', 'btn btn-small', 'Previous sound');
    prevSoundBtn.type = 'button';
    prevSoundBtn.id = 'sts-prev-sound';
    prevSoundBtn.addEventListener('click', function () { stepItem(-1); });
    var nextSoundBtn = mk('button', 'btn btn-small', 'Next sound');
    nextSoundBtn.type = 'button';
    nextSoundBtn.id = 'sts-next-sound';
    nextSoundBtn.addEventListener('click', function () { stepItem(1); });
    var nextUnpracticedBtn = mk('button', 'btn btn-small no-print', 'Next unpracticed');
    nextUnpracticedBtn.type = 'button';
    nextUnpracticedBtn.id = 'sts-next-unpracticed';
    nextUnpracticedBtn.hidden = true;
    nextUnpracticedBtn.addEventListener('click', jumpNextUnpracticed);
    var posNote = mk('span', 'sts-pos-note', '');
    posNote.id = 'sts-pos-note';
    var progressBar = mk('progress', 'sts-progress no-print');
    progressBar.id = 'sts-progress';
    progressBar.max = 1;
    progressBar.value = 0;
    progressBar.hidden = true;
    progressBar.setAttribute('aria-label', 'Practiced lesson progress');
    navRow.append(prevSoundBtn, nextSoundBtn, nextUnpracticedBtn, posNote, progressBar);

    var keyHint = mk('p', 'sts-key-hint no-print', 'Keys: Space play · 1/2/3 beats · \u2190/\u2192 prev/next · N next unpracticed · T tap/blend · B sweep-blend · X clear taps · W hear · C colorblind (Shift+C contrast) · V swap choices · S/L slow · H hide word · P pictures · M ask again · F board view · Esc close');
    controls.append(modeTabs, queueWrap, pickerGrid, navRow, keyHint);
    bar.append(heading, intro, contextBar, actions, controls, status);

    var stageHost = mk('div', 'sts-stage-host');
    stageHost.id = 'sts-stage-host';

    view.append(bar, stageHost);
    d.body.appendChild(view);

    nodes = {
      heading: heading,
      contextBar: contextBar,
      status: status,
      stopBtn: stopBtn,
      slowBtn: slowBtn,
      spellBtn: spellBtn,
      picBtn: picBtn,
      projectorBtn: projectorBtn,
      cvdBtn: cvdBtn,
      printBtn: printBtn,
      returnWordBtn: returnWordBtn,
      saveAllBtn: saveAllBtn,
      openScriptBtn: openScriptBtn,
      useSoundsBtn: useSoundsBtn,
      modeTabs: modeTabs,
      tabSounds: tabSounds,
      tabWords: tabWords,
      queueWrap: queueWrap,
      queueLabel: queueLabel,
      queuePills: queuePills,
      pickerGrid: pickerGrid,
      soundField: soundField,
      contrastField: contrastField,
      soundSel: soundSel,
      contrastSel: contrastSel,
      l1Sel: l1Sel,
      prevSoundBtn: prevSoundBtn,
      nextSoundBtn: nextSoundBtn,
      nextUnpracticedBtn: nextUnpracticedBtn,
      posNote: posNote,
      progressBar: progressBar,
      stageHost: stageHost
    };
  }

  function activeSoundOrder() {
    if (ui.lessonSounds.length > 1 && ui.lessonSounds.indexOf(ui.target) >= 0) return ui.lessonSounds;
    return ALL_SOUND_LABELS;
  }

  function stepItem(delta) {
    stopPlayback();
    if (ui.mode === 'words' && ui.wordModels.length) {
      var nextW = ui.wordIdx + delta;
      if (nextW < 0 || nextW >= ui.wordModels.length) return;
      ui.wordIdx = nextW;
      ui.tappedPhonemes = Object.create(null);
      renderStage();
      announce('Word ' + (ui.wordIdx + 1) + ' of ' + ui.wordModels.length + ': ' + ui.wordModels[ui.wordIdx].word + '.');
      return;
    }
    var list = activeSoundOrder();
    var idx = list.indexOf(ui.target);
    if (idx < 0) idx = 0;
    var nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= list.length) return;
    ui.target = list[nextIdx];
    ui.contrastTouched = false;
    ui.contrast = '';
    ui.swapChoices = false;
    renderStage();
    announce('Sound ' + soundDisplay(ui.target) + '.');
  }

  function practicedWordCount() {
    var cnt = 0;
    ui.wordModels.forEach(function (item) {
      if (item && ui.practicedWords[item.wordKey]) cnt++;
    });
    return cnt;
  }

  function syncUseSoundsBtn() {
    if (!nodes || !nodes.useSoundsBtn) return;
    var warmList = taughtSoundsForWarmup();
    nodes.useSoundsBtn.hidden = !(ui.sourceState && typeof ui.sourceState.onUseSounds === 'function') || !warmList.length;
    nodes.useSoundsBtn.textContent = 'Warm up ' + warmList.map(soundDisplay).join(', ') + ' in the practice file';
  }

  function syncPracticeProgress() {
    if (!nodes) return;
    syncUseSoundsBtn();
    if (ui.mode === 'words' && ui.wordModels.length) {
      var wTotal = ui.wordModels.length;
      var wDone = practicedWordCount();
      if (nodes.progressBar) {
        nodes.progressBar.hidden = wTotal <= 1;
        nodes.progressBar.max = wTotal;
        nodes.progressBar.value = wDone;
      }
      if (nodes.nextUnpracticedBtn) {
        var hasOtherW = false;
        for (var wi = 0; wi < wTotal; wi++) {
          if (wi !== ui.wordIdx && !ui.practicedWords[ui.wordModels[wi].wordKey]) { hasOtherW = true; break; }
        }
        nodes.nextUnpracticedBtn.hidden = wTotal <= 1 || !hasOtherW;
        nodes.nextUnpracticedBtn.textContent = 'Next unpracticed word';
      }
      if (nodes.posNote) {
        var wTail = wDone >= wTotal && wTotal > 1 ? (' \u00b7 All ' + wTotal + ' practiced') : (wDone ? (' \u00b7 ' + wDone + ' practiced') : '');
        nodes.posNote.textContent = 'Word ' + (ui.wordIdx + 1) + ' of ' + wTotal + wTail;
      }
      return;
    }
    var navList = activeSoundOrder();
    var navIdx = navList.indexOf(ui.target);
    var sTotal = navList.length;
    var sDone = practicedSoundCount();
    var isLessonSet = ui.lessonSounds.length > 1 && ui.lessonSounds.indexOf(ui.target) >= 0;
    if (nodes.progressBar) {
      nodes.progressBar.hidden = !isLessonSet;
      nodes.progressBar.max = Math.max(1, sTotal);
      nodes.progressBar.value = sDone;
    }
    if (nodes.nextUnpracticedBtn) {
      var hasOtherS = false;
      if (isLessonSet) {
        for (var si = 0; si < sTotal; si++) {
          if (navList[si] !== ui.target && !ui.practicedSounds[navList[si]]) { hasOtherS = true; break; }
        }
      }
      nodes.nextUnpracticedBtn.hidden = !isLessonSet || !hasOtherS;
      nodes.nextUnpracticedBtn.textContent = 'Next unpracticed sound';
    }
    if (nodes.posNote) {
      var base = isLessonSet
        ? ('Lesson sound ' + (navIdx + 1) + ' of ' + sTotal)
        : ('Sound ' + (navIdx + 1) + ' of ' + sTotal);
      var sTail = (isLessonSet && sDone >= sTotal) ? (' \u00b7 All ' + sTotal + ' practiced') : (sDone ? (' \u00b7 ' + sDone + ' practiced') : '');
      nodes.posNote.textContent = base + sTail;
    }
  }

  function jumpNextUnpracticed() {
    stopPlayback();
    if (ui.mode === 'words' && ui.wordModels.length > 1) {
      var totalW = ui.wordModels.length;
      for (var step = 1; step < totalW; step++) {
        var idxW = (ui.wordIdx + step) % totalW;
        if (!ui.practicedWords[ui.wordModels[idxW].wordKey]) {
          ui.wordIdx = idxW;
          ui.tappedPhonemes = Object.create(null);
          renderStage();
          setStatus('Moved to next unpracticed word: "' + ui.wordModels[idxW].word + '".');
          return;
        }
      }
      setStatus(ui.practicedWords[ui.wordModels[ui.wordIdx].wordKey] ? 'All lesson words are practiced.' : 'This is the last unpracticed word.');
      return;
    }
    var list = activeSoundOrder();
    if (list.length <= 1) return;
    var cur = Math.max(0, list.indexOf(ui.target));
    for (var s = 1; s < list.length; s++) {
      var nextS = list[(cur + s) % list.length];
      if (!ui.practicedSounds[nextS]) {
        ui.target = nextS;
        ui.contrastTouched = false;
        ui.contrast = '';
        ui.swapChoices = false;
        renderStage();
        setStatus('Moved to next unpracticed sound: ' + soundDisplay(nextS) + '.');
        return;
      }
    }
    setStatus(ui.practicedSounds[ui.target] ? 'All lesson sounds are practiced.' : 'This is the last unpracticed sound.');
  }

  function markWordPracticed(wm) {
    if (!wm || !wm.wordKey) return;
    ui.practicedWords[wm.wordKey] = true;
    if (view) {
      var pill = view.querySelector('.sts-queue-pill[data-sts-word="' + wm.wordKey + '"]');
      if (pill) {
        pill.setAttribute('data-sts-word-done', 'true');
        pill.textContent = (ui.missedWords[wm.wordKey] ? '! ' : '\u2713 ') + wm.word;
      }
      var prNode = view.querySelector('[data-sts-print-word="' + wm.wordKey + '"]');
      if (prNode) {
        prNode.textContent = (ui.missedWords[wm.wordKey] ? '! ' : '\u2713 ') + wm.word + (ui.missedWords[wm.wordKey] ? ' [Ask again]' : '');
      }
    }
    syncPracticeProgress();
  }

  // The sounds to warm up in the student's file: flagged Ask again first, then the practiced ones, else the
  // sound on screen. 4 at most (the practice file's limit).
  function taughtSoundsForWarmup() {
    var out = [];
    var add = function (raw) {
      var s = cleanLabel(raw);
      if (s && out.indexOf(s) < 0 && out.length < 4) out.push(s);
    };
    Object.keys(ui.missedSounds || {}).forEach(add);
    Object.keys(ui.practicedSounds || {}).forEach(add);
    if (!out.length) add(ui.target);
    return out;
  }

  function practicedSoundCount() {
    var list = activeSoundOrder();
    var cnt = 0;
    list.forEach(function (snd) {
      if (snd && ui.practicedSounds[snd]) cnt++;
    });
    return cnt;
  }

  function markSoundPracticed(snd) {
    var key = cleanLabel(snd);
    if (!key) return;
    ui.practicedSounds[key] = true;
    if (view) {
      var pill = view.querySelector('.sts-queue-pill[data-sts-sound="' + key + '"]');
      if (pill) {
        pill.setAttribute('data-sts-sound-done', 'true');
        pill.textContent = (ui.missedSounds[key] ? '! ' : '\u2713 ') + soundDisplay(key);
      }
    }
    syncPracticeProgress();
  }

  function toggleCurrentMissed() {
    if (ui.mode === 'words' && ui.wordModels.length) {
      var wm = ui.wordModels[ui.wordIdx] || ui.wordModels[0];
      if (!wm || !wm.wordKey) return;
      if (ui.missedWords[wm.wordKey]) {
        delete ui.missedWords[wm.wordKey];
        setStatus('Cleared ask-again flag for "' + wm.word + '".');
      } else {
        ui.missedWords[wm.wordKey] = wm.word;
        setStatus('Flagged "' + wm.word + '" to ask again.');
      }
      renderStage();
      return;
    }
    var snd = cleanLabel(ui.target);
    if (!snd) return;
    if (ui.missedSounds[snd]) {
      delete ui.missedSounds[snd];
      setStatus('Cleared ask-again flag for ' + soundDisplay(snd) + '.');
    } else {
      ui.missedSounds[snd] = soundDisplay(snd);
      setStatus('Flagged ' + soundDisplay(snd) + ' to ask again.');
    }
    renderStage();
  }

  function buildMissedBar() {
    var missedWordKeys = Object.keys(ui.missedWords);
    var missedSoundKeys = Object.keys(ui.missedSounds);
    var total = missedWordKeys.length + missedSoundKeys.length;
    if (!total) return null;
    var d = docRef();
    var bar = mk('section', 'sts-missed-bar no-print');
    bar.setAttribute('data-sts-missed-bar', '1');
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.appendChild(mk('strong', '', 'Ask again before closing (' + total + '): '));
    var jumps = mk('span', 'sts-missed-jumps');
    missedWordKeys.forEach(function (wk) {
      var wLabel = ui.missedWords[wk] || wk;
      var jb = mk('button', 'btn btn-small', wLabel);
      jb.type = 'button';
      jb.setAttribute('data-sts-jump-word', wk);
      jb.addEventListener('click', function () {
        stopPlayback();
        for (var i = 0; i < ui.wordModels.length; i++) {
          if (ui.wordModels[i].wordKey === wk) {
            ui.mode = 'words';
            ui.wordIdx = i;
            ui.tappedPhonemes = Object.create(null);
            renderStage();
            return;
          }
        }
      });
      jumps.appendChild(jb);
    });
    missedSoundKeys.forEach(function (sk) {
      var sLabel = ui.missedSounds[sk] || soundDisplay(sk);
      var sb = mk('button', 'btn btn-small', sLabel);
      sb.type = 'button';
      sb.setAttribute('data-sts-jump-sound', sk);
      sb.addEventListener('click', function () {
        stopPlayback();
        ui.mode = 'sounds';
        ui.target = sk;
        ui.contrastTouched = false;
        ui.contrast = '';
        renderStage();
      });
      jumps.appendChild(sb);
    });
    bar.appendChild(jumps);

    var actRow = mk('div', 'sts-hero-actions');
    var missedWordsArr = missedWordKeys.map(function (k) { return ui.missedWords[k] || k; });
    var missedSoundsArr = missedSoundKeys.map(function (k) { return ui.missedSounds[k] || soundDisplay(k); });
    var copyBtn = mk('button', 'btn btn-small', 'Copy missed');
    copyBtn.type = 'button';
    copyBtn.setAttribute('data-sts-copy-missed', '1');
    copyBtn.addEventListener('click', function () {
      var summary = 'Sound Teaching Studio \u2014 Ask again: ' + missedWordsArr.concat(missedSoundsArr).join(', ') + '.';
      var onOk = function () { setStatus('Copied ask-again list.'); };
      var onFail = function () { setStatus(summary); };
      var viaTa = function () {
        try {
          if (!d || !d.body || typeof d.execCommand !== 'function') return false;
          var prev = d.activeElement;
          var ta = d.createElement('textarea');
          ta.value = summary;
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          d.body.appendChild(ta);
          ta.focus();
          ta.select();
          var ok = false;
          try { ok = !!d.execCommand('copy'); } catch (_) { ok = false; }
          d.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
          return ok;
        } catch (_) { return false; }
      };
      var fb = function () { if (viaTa()) onOk(); else onFail(); };
      if (root && root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
        root.navigator.clipboard.writeText(summary).then(onOk, fb);
      } else {
        fb();
      }
    });
    actRow.appendChild(copyBtn);

    var csvBtn = mk('button', 'btn btn-small', 'Download tally (.csv)');
    csvBtn.type = 'button';
    csvBtn.setAttribute('data-sts-csv-missed', '1');
    csvBtn.addEventListener('click', function () {
      var nowD = new Date();
      var day = soundTodayIso(nowD);
      var rows = [['date', 'studio_mode', 'item', 'status'].map(soundCsvCell).join(',')];
      missedWordKeys.forEach(function (wk) {
        rows.push([day, 'words', ui.missedWords[wk] || wk, 'Ask again'].map(soundCsvCell).join(','));
      });
      Object.keys(ui.practicedWords).forEach(function (wk) {
        if (ui.missedWords[wk]) return;
        rows.push([day, 'words', wk, 'Got it'].map(soundCsvCell).join(','));
      });
      missedSoundKeys.forEach(function (sk) {
        rows.push([day, 'sounds', ui.missedSounds[sk] || soundDisplay(sk), 'Ask again'].map(soundCsvCell).join(','));
      });
      Object.keys(ui.practicedSounds).forEach(function (sk) {
        if (ui.missedSounds[sk]) return;
        rows.push([day, 'sounds', soundDisplay(sk), 'Got it'].map(soundCsvCell).join(','));
      });
      var csvText = '\ufeff' + rows.join('\r\n') + '\r\n';
      if (typeof downloadSoundCsv === 'function') {
        downloadSoundCsv(d, 'sound-teach-tally-' + day + '.csv', csvText);
        setStatus('Downloaded Sound Teaching Studio tally CSV.');
      } else {
        var UrlApi = (root && root.URL) || URL;
        var BlobCtor = (root && root.Blob) || Blob;
        var u = '';
        try { u = UrlApi.createObjectURL(new BlobCtor([csvText], { type: 'text/csv;charset=utf-8' })); } catch (_) { u = ''; }
        if (u && d && d.body) {
          var a = d.createElement('a');
          a.href = u;
          a.download = 'sound-teach-tally-' + day + '.csv';
          var okD = false;
          try {
            d.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            if (root && typeof root.setTimeout === 'function') {
              root.setTimeout(function () { try { UrlApi.revokeObjectURL(u); } catch (_) {} }, okD ? 15000 : 0);
            } else {
              try { UrlApi.revokeObjectURL(u); } catch (_) {}
            }
          }
          if (okD) setStatus('Downloaded Sound Teaching Studio tally CSV.');
        }
      }
    });
    actRow.appendChild(csvBtn);

    var resCsvBtn = mk('button', 'btn btn-small', 'Download Results CSV');
    resCsvBtn.type = 'button';
    resCsvBtn.setAttribute('data-sts-results-csv', '1');
    resCsvBtn.addEventListener('click', function () {
      var day = soundTodayIso(new Date());
      var fname = 'Packets-sound-teach-' + day + '.csv';
      var csvText = buildResultsCsv(buildLiveResultsSummary(), { title: (ui.sourceState && ui.sourceState.title) || 'Sound Teaching Studio' });
      downloadSoundCsv(d, fname, csvText);
      setStatus('Downloaded ' + fname + ' (readable by Add up results).');
    });
    actRow.appendChild(resCsvBtn);

    var openResBtn = mk('button', 'btn btn-small', 'Send to Add Up Results');
    openResBtn.type = 'button';
    openResBtn.setAttribute('data-sts-open-results', '1');
    openResBtn.setAttribute('data-studio-send-results', '1');
    openResBtn.addEventListener('click', function () {
      var day = soundTodayIso(new Date());
      var fname = 'Packets-sound-teach-' + day + '.csv';
      var csvText = buildResultsCsv(buildLiveResultsSummary(), { title: (ui.sourceState && ui.sourceState.title) || 'Sound Teaching Studio' });
      var core = root && root.AlloPacketTeachCore;
      if (core && typeof core.sendCsvToAddUpResults === 'function') {
        core.sendCsvToAddUpResults(d, root, { csv: csvText, name: fname });
        setStatus('Sent ' + fname + ' to Add up results.');
        return;
      }
      if (root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.redirect === 'function') {
        try {
          var Enc = (root && typeof root.TextEncoder === 'function' && root.TextEncoder) || (typeof TextEncoder === 'function' ? TextEncoder : null);
          if (Enc) {
            var bytes = new Enc().encode(csvText);
            root.AlloPacketHandoff.redirect(
              { name: fname, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
              'packets-results.html', '#import-results'
            ).catch(function () { downloadSoundCsv(d, fname, csvText); });
            setStatus('Sent ' + fname + ' to Add up results.');
            return;
          }
        } catch (_) {}
      }
      downloadSoundCsv(d, fname, csvText);
      setStatus('Saved ' + fname + ' (open in Add up results).');
    });
    actRow.appendChild(openResBtn);

    var firmBtn = mk('button', 'btn btn-small', 'Log to 1-Min Firm-Up Queue');
    firmBtn.type = 'button';
    firmBtn.setAttribute('data-sts-log-firmup', '1');
    firmBtn.addEventListener('click', function () {
      var storage = root && root.localStorage;
      var outcomes = [];
      missedWordKeys.forEach(function (wk) {
        outcomes.push({ entry: { key: 'word:' + wk, word: ui.missedWords[wk] || wk, note: 'Sound Teaching Studio word' }, firstTryGotIt: false });
      });
      missedSoundKeys.forEach(function (sk) {
        outcomes.push({ entry: { key: 'sound:' + sk, word: ui.missedSounds[sk] || soundDisplay(sk), note: 'Sound Teaching Studio phoneme' }, firstTryGotIt: false });
      });
      Object.keys(ui.practicedWords).forEach(function (wk) {
        if (ui.missedWords[wk]) return;
        outcomes.push({ entry: { key: 'word:' + wk, word: wk, note: 'Sound Teaching Studio word' }, firstTryGotIt: true });
      });
      Object.keys(ui.practicedSounds).forEach(function (sk) {
        if (ui.missedSounds[sk]) return;
        outcomes.push({ entry: { key: 'sound:' + sk, word: soundDisplay(sk), note: 'Sound Teaching Studio phoneme' }, firstTryGotIt: true });
      });
      var curStore = loadFirmUpStore(storage);
      var nextStore = applyOutcomesToFirmUp(curStore, outcomes);
      var saved = saveFirmUpStore(storage, nextStore);
      var activeCount = activeFirmUpEntries(nextStore).length;
      setStatus(saved
        ? ('Logged ' + activeCount + ' anonymous sound/word item' + (activeCount === 1 ? '' : 's') + ' to 1-Minute Firm-Up Queue (no student names).')
        : 'Browser storage unavailable; Firm-Up Queue not saved.');
    });
    actRow.appendChild(firmBtn);

    if (missedWordsArr.length) {
      var wcLink = mk('a', 'btn btn-small', 'Word-Card DI drill');
      wcLink.setAttribute('data-sts-word-cards-drill', '1');
      wcLink.href = 'packets-present-export.html#words=' + encodeURIComponent(missedWordsArr.slice(0, 12).join(',')) + '&script=1';
      wcLink.target = '_blank';
      wcLink.rel = 'noopener';
      actRow.appendChild(wcLink);

      var phLink = mk('a', 'btn btn-small', 'Phonics practice (missed)');
      phLink.setAttribute('data-sts-phonics-drill', '1');
      phLink.href = 'packets-make.html#rehearse=' + encodeURIComponent(missedWordsArr.slice(0, 12).join(',')) + '&script=1';
      phLink.target = '_blank';
      phLink.rel = 'noopener';
      actRow.appendChild(phLink);
    }

    var clrBtn = mk('button', 'btn btn-text btn-small', 'Clear');
    clrBtn.type = 'button';
    clrBtn.setAttribute('data-sts-clear-missed', '1');
    clrBtn.addEventListener('click', function () {
      ui.missedWords = Object.create(null);
      ui.missedSounds = Object.create(null);
      renderStage();
    });
    actRow.appendChild(clrBtn);
    bar.appendChild(actRow);
    return bar;
  }

  function tapNextSound(wm) {
    if (!wm || !Array.isArray(wm.phonemes) || !wm.phonemes.length) return;
    var nextPh = null;
    for (var i = 0; i < wm.phonemes.length; i++) {
      if (!ui.tappedPhonemes[wm.phonemes[i].index]) { nextPh = wm.phonemes[i]; break; }
    }
    if (nextPh) {
      ui.tappedPhonemes[nextPh.index] = true;
      syncTapUi(wm);
      playBeatSteps(wm, [{ kind: 'sound', sound: nextPh.sound, phonemeIndex: nextPh.index }], 'turn', 'Sound ' + (nextPh.index + 1) + ' of ' + wm.phonemes.length + ': ' + nextPh.display);
      return;
    }
    ui.tappedPhonemes = Object.create(null);
    markWordPracticed(wm);
    if (!ui.revealWord && ui.mode === 'words') {
      ui.revealWord = true;
      renderStage();
    } else {
      syncTapUi(wm);
    }
    setStatus('Blended: "' + wm.word + '". Press T to tap through again.');
    playBeatSteps(wm, [{ kind: 'word', word: wm.wordKey, afterBlendPause: true }], 'watch', 'Blending "' + wm.word + '"');
  }

  function sweepBlendWord(wm) {
    if (!wm || !Array.isArray(wm.phonemes) || !wm.phonemes.length) return;
    wm.phonemes.forEach(function (p) { ui.tappedPhonemes[p.index] = true; });
    syncTapUi(wm);
    markWordPracticed(wm);
    var steps = wm.phonemes.map(function (p) {
      return { kind: 'sound', sound: p.sound, phonemeIndex: p.index };
    });
    steps.push({ kind: 'word', word: wm.wordKey, afterBlendPause: true });
    playBeatSteps(wm, steps, 'watch', 'Blending "' + wm.word + '" (' + wm.soundRow + ' \u2192 ' + wm.word + ')').then(function (ok) {
      if (ok && !ui.revealWord && ui.mode === 'words') {
        ui.revealWord = true;
        renderStage();
        setStatus('Blended: "' + wm.word + '".');
      }
    });
  }

  function syncTapUi(wm) {
    if (!view || !wm || !Array.isArray(wm.phonemes)) return;
    var tappedCount = 0;
    wm.phonemes.forEach(function (p) {
      var done = !!ui.tappedPhonemes[p.index];
      if (done) tappedCount++;
      var tileBtn = view.querySelector('.sts-phoneme-tile[data-sts-phoneme-index="' + p.index + '"]');
      if (tileBtn) tileBtn.setAttribute('data-sts-tapped', done ? 'true' : 'false');
      var dot = view.querySelector('.sts-tap-dot[data-sts-dot-index="' + p.index + '"]');
      if (dot) dot.setAttribute('data-sts-tapped', done ? 'true' : 'false');
    });
    var allTapped = wm.phonemes.length > 0 && tappedCount === wm.phonemes.length;
    var hearBtn = view.querySelector('#sts-hear-word');
    if (hearBtn) {
      hearBtn.setAttribute('data-sts-blend-ready', allTapped ? 'true' : 'false');
      hearBtn.textContent = allTapped ? 'Blend it! (Hear whole word)' : 'Hear whole word';
    }
    var tapNextBtn = view.querySelector('#sts-tap-next');
    if (tapNextBtn) {
      tapNextBtn.setAttribute('data-sts-blend-ready', allTapped ? 'true' : 'false');
      tapNextBtn.textContent = allTapped ? 'Blend it!' : 'Tap next sound';
    }
    var tapLabel = view.querySelector('#sts-tap-progress');
    if (tapLabel) {
      tapLabel.textContent = allTapped
        ? ('All ' + wm.phonemes.length + ' sounds tapped \u2014 blend into "' + (ui.revealWord ? wm.word : 'the word') + '".')
        : (tappedCount + ' of ' + wm.phonemes.length + ' sounds tapped');
    }
    var clearBtn = view.querySelector('#sts-clear-taps');
    if (clearBtn) clearBtn.hidden = tappedCount === 0;
  }

  function renderWordStage(wm) {
    nodes.pickerGrid.hidden = false;
    if (nodes.soundField) nodes.soundField.hidden = true;
    if (nodes.contrastField) nodes.contrastField.hidden = true;
    if (nodes.l1Sel) nodes.l1Sel.value = ui.l1Lang || '';
    nodes.queueLabel.textContent = 'Lesson words (' + ui.wordModels.length + '):';
    nodes.queueWrap.hidden = false;
    nodes.queuePills.textContent = '';
    ui.wordModels.forEach(function (item, i) {
      var done = !!ui.practicedWords[item.wordKey];
      var missedW = !!ui.missedWords[item.wordKey];
      var pBtn = mk('button', 'btn btn-small sts-queue-pill', (missedW ? '! ' : (done ? '\u2713 ' : '')) + item.word);
      pBtn.type = 'button';
      pBtn.setAttribute('data-sts-word', item.wordKey);
      pBtn.setAttribute('data-sts-word-done', done ? 'true' : 'false');
      if (missedW) pBtn.setAttribute('data-sts-missed', 'true');
      pBtn.setAttribute('aria-pressed', i === ui.wordIdx ? 'true' : 'false');
      pBtn.addEventListener('click', function () {
        stopPlayback();
        ui.wordIdx = i;
        ui.tappedPhonemes = Object.create(null);
        renderStage();
      });
      nodes.queuePills.appendChild(pBtn);
    });

    nodes.prevSoundBtn.textContent = 'Previous word';
    nodes.nextSoundBtn.textContent = 'Next word';
    nodes.prevSoundBtn.disabled = ui.wordIdx <= 0;
    nodes.nextSoundBtn.disabled = ui.wordIdx >= ui.wordModels.length - 1;
    syncPracticeProgress();

    nodes.stageHost.textContent = '';
    var sheet = mk('article', 'sts-sheet');
    var hero = mk('header', 'sts-hero');
    var tile = mk('div', 'sts-tile' + (ui.revealWord ? '' : ' sts-word-hidden'), ui.revealWord ? wm.word : '?');
    tile.setAttribute('data-sts-word-tile', wm.wordKey);
    hero.appendChild(tile);

    var picUri = ui.showPictures ? lookupPictureSync(wm.wordKey) : '';
    if (picUri) {
      var img = mk('img', 'sts-hero-pic');
      img.src = picUri;
      img.alt = '';
      hero.appendChild(img);
    }

    var heroBody = mk('div', 'sts-hero-body');
    heroBody.appendChild(mk('h2', 'sts-hero-title', (ui.revealWord ? wm.word : 'Blend the sounds') + ' (' + wm.soundCount + ' sounds)'));
    heroBody.appendChild(mk('p', 'sts-hero-say', wm.soundRow));

    var tileStrip = mk('div', 'sts-word-tiles');
    tileStrip.setAttribute('role', 'group');
    tileStrip.setAttribute('aria-label', 'Individual sounds in ' + wm.word);
    wm.phonemes.forEach(function (p) {
      var tb = mk('button', 'btn sts-phoneme-tile', p.tile);
      tb.type = 'button';
      tb.setAttribute('data-sts-phoneme-index', String(p.index));
      tb.setAttribute('data-sts-tapped', ui.tappedPhonemes[p.index] ? 'true' : 'false');
      tb.setAttribute('aria-label', 'Hear sound ' + p.display);
      tb.addEventListener('click', function () {
        ui.tappedPhonemes[p.index] = true;
        syncTapUi(wm);
        playBeatSteps(wm, [{ kind: 'sound', sound: p.sound, phonemeIndex: p.index }], 'turn', 'Playing ' + p.display, { userInitiated: true });
      });
      tileStrip.appendChild(tb);
    });
    heroBody.appendChild(tileStrip);

    var tapRow = mk('div', 'sts-tap-row no-print');
    var tapDots = mk('span', 'sts-tap-dots');
    tapDots.setAttribute('aria-hidden', 'true');
    wm.phonemes.forEach(function (p) {
      var dot = mk('span', 'sts-tap-dot', '');
      dot.setAttribute('data-sts-dot-index', String(p.index));
      dot.setAttribute('data-sts-tapped', ui.tappedPhonemes[p.index] ? 'true' : 'false');
      tapDots.appendChild(dot);
    });
    var tapProgress = mk('span', 'sts-tap-progress', '');
    tapProgress.id = 'sts-tap-progress';
    var clearTapsBtn = mk('button', 'btn btn-text btn-small', 'Reset taps');
    clearTapsBtn.type = 'button';
    clearTapsBtn.id = 'sts-clear-taps';
    clearTapsBtn.hidden = true;
    clearTapsBtn.addEventListener('click', function () {
      ui.tappedPhonemes = Object.create(null);
      syncTapUi(wm);
    });
    tapRow.append(tapDots, tapProgress, clearTapsBtn);
    heroBody.appendChild(tapRow);

    var quickRow = mk('div', 'sts-hero-actions no-print');
    var tapNextBtn = mk('button', 'btn btn-small', 'Tap next sound');
    tapNextBtn.type = 'button';
    tapNextBtn.id = 'sts-tap-next';
    tapNextBtn.addEventListener('click', function () {
      tapNextSound(wm);
    });
    var sweepBtn = mk('button', 'btn btn-small btn-primary', 'Say slow \u2192 Blend fast');
    sweepBtn.type = 'button';
    sweepBtn.id = 'sts-sweep-blend';
    sweepBtn.addEventListener('click', function () {
      sweepBlendWord(wm);
    });
    var hearWordBtn = mk('button', 'btn btn-small', 'Hear whole word');
    hearWordBtn.type = 'button';
    hearWordBtn.id = 'sts-hear-word';
    hearWordBtn.addEventListener('click', function () {
      playBeatSteps(wm, [{ kind: 'word', word: wm.wordKey }], 'watch', 'Playing "' + wm.word + '"', { userInitiated: true });
    });
    var revealBtn = mk('button', 'btn btn-small', ui.revealWord ? 'Hide word (Blend mode)' : 'Reveal word');
    revealBtn.type = 'button';
    revealBtn.id = 'sts-toggle-word';
    revealBtn.setAttribute('aria-pressed', ui.revealWord ? 'false' : 'true');
    revealBtn.addEventListener('click', function () {
      ui.revealWord = !ui.revealWord;
      renderStage();
    });
    var wFlagged = !!ui.missedWords[wm.wordKey];
    var flagWordBtn = mk('button', 'btn btn-small', wFlagged ? 'Ask again \u2713 (M)' : 'Ask again (M)');
    flagWordBtn.type = 'button';
    flagWordBtn.id = 'sts-flag-missed';
    flagWordBtn.setAttribute('data-sts-flag-missed', '1');
    flagWordBtn.setAttribute('aria-pressed', wFlagged ? 'true' : 'false');
    flagWordBtn.addEventListener('click', toggleCurrentMissed);
    quickRow.append(tapNextBtn, sweepBtn, hearWordBtn, revealBtn, flagWordBtn);
    heroBody.appendChild(quickRow);

    var uniqueSounds = [];
    var seenDrill = Object.create(null);
    wm.phonemes.forEach(function (p) {
      if (seenDrill[p.sound]) return;
      seenDrill[p.sound] = true;
      uniqueSounds.push(p);
    });
    if (uniqueSounds.length) {
      var drillRow = mk('div', 'sts-drill-sounds no-print');
      drillRow.appendChild(mk('span', 'sts-drill-label', 'Drill a sound:'));
      uniqueSounds.forEach(function (p) {
        var db = mk('button', 'btn btn-text btn-small sts-drill-btn', 'Teach ' + p.tile);
        db.type = 'button';
        db.setAttribute('data-sts-drill-sound', p.sound);
        db.setAttribute('aria-label', 'Teach sound ' + p.display + ' from ' + wm.word);
        db.addEventListener('click', function () {
          stopPlayback();
          ui.returnWordIdx = ui.wordIdx;
          ui.mode = 'sounds';
          ui.target = p.sound;
          ui.contrastTouched = false;
          ui.contrast = '';
          ui.swapChoices = false;
          renderStage();
          setStatus('Drilling ' + p.display + ' from "' + wm.word + '". Press Back to word when ready.');
        });
        drillRow.appendChild(db);
      });
      heroBody.appendChild(drillRow);
    }

    hero.appendChild(heroBody);
    sheet.appendChild(hero);
    if (ui.cvdPalette && docRef()) {
      var wCvdCue = mk('div', 'sts-cvd-cue no-print');
      wCvdCue.id = 'sts-cvd-cue';
      wCvdCue.appendChild(buildSoundCvdLegendSvg(docRef(), 'words'));
      sheet.appendChild(wCvdCue);
    }

    var wL1Notes = wordL1Notes(wm, ui.l1Lang);
    if (wL1Notes.length) {
      var l1WordBox = mk('aside', 'sts-l1-box sts-l1-word-box');
      l1WordBox.setAttribute('data-sts-word-l1', '1');
      l1WordBox.appendChild(mk('h3', 'sts-l1-title', 'Home-language sound bridge (' + wL1Notes[0].langName + ') \u2014 sounds in ' + (ui.revealWord ? ('"' + wm.word + '"') : 'this word')));
      var l1List = mk('ul', 'sts-l1-word-list');
      wL1Notes.forEach(function (item) {
        var li = mk('li', 'sts-l1-word-item');
        var txt = mk('span', 'sts-l1-word-text', '');
        txt.appendChild(mk('strong', '', item.display));
        txt.appendChild(docRef().createTextNode(' \u2014 ' + item.note));
        var dBtn = mk('button', 'btn btn-text btn-small sts-drill-btn no-print', 'Teach ' + item.tile);
        dBtn.type = 'button';
        dBtn.setAttribute('data-sts-l1-drill', item.sound);
        dBtn.addEventListener('click', function () {
          stopPlayback();
          ui.returnWordIdx = ui.wordIdx;
          ui.mode = 'sounds';
          ui.target = item.sound;
          ui.contrastTouched = false;
          ui.contrast = '';
          ui.swapChoices = false;
          renderStage();
          setStatus('Drilling ' + item.display + ' (' + item.langName + ' bridge) from "' + wm.word + '".');
        });
        li.append(txt, dBtn);
        l1List.appendChild(li);
      });
      l1WordBox.appendChild(l1List);
      sheet.appendChild(l1WordBox);
    }

    var grid = mk('div', 'sts-beats');
    [wm.beats.watch, wm.beats.together, wm.beats.turn].forEach(function (b) {
      var sec = mk('section', 'sts-beat');
      sec.setAttribute('data-sts-beat', b.id);
      var bh = mk('div', 'sts-beat-head');
      bh.appendChild(mk('span', 'sts-beat-kicker', 'Beat ' + b.number + ' \u00b7 ' + b.role));
      var pb = mk('button', 'btn btn-small no-print', 'Play ' + b.title);
      pb.type = 'button';
      pb.id = 'sts-word-play-' + b.id;
      pb.addEventListener('click', function () {
        playBeatSteps(wm, b.steps, b.id, 'Beat ' + b.number + ' (' + b.title + '): "' + wm.word + '"');
      });
      bh.appendChild(pb);
      sec.append(bh, mk('h3', 'sts-beat-title', b.title));
      if (b.id === 'watch') {
        sec.appendChild(mk('p', 'sts-beat-note', 'Listen to each sound in order (' + wm.soundRow + '), then hear them blended into "' + (ui.revealWord ? wm.word : 'the word') + '".'));
      } else if (b.id === 'together') {
        sec.appendChild(mk('p', 'sts-beat-cue', '\u201c' + wm.frame.sayWithMe + '\u201d'));
        sec.appendChild(mk('p', 'sts-beat-note', 'Say each sound together (' + wm.soundRow + '), pause, then blend together.'));
      } else {
        sec.appendChild(mk('p', 'sts-beat-note', b.promptText));
        var countStart = wm.soundCount <= 2 ? 1 : wm.soundCount <= 4 ? 2 : Math.max(2, wm.soundCount - 2);
        var countLabel = mk('p', 'sts-drill-label no-print', 'How many sounds?');
        var countRow = mk('div', 'sts-count-row no-print');
        countRow.setAttribute('role', 'group');
        countRow.setAttribute('aria-label', 'How many sounds in ' + (ui.revealWord ? wm.word : 'this word') + '?');
        var countFb = mk('p', 'sts-ear-feedback', '');
        countFb.setAttribute('role', 'status');
        countFb.setAttribute('aria-live', 'polite');
        countFb.setAttribute('data-sts-count-feedback', '1');
        [countStart, countStart + 1, countStart + 2, countStart + 3].forEach(function (n) {
          var cb = mk('button', 'btn sts-count-btn', String(n));
          cb.type = 'button';
          cb.setAttribute('data-sts-count-choice', String(n));
          cb.setAttribute('aria-label', n + (n === 1 ? ' sound' : ' sounds'));
          cb.addEventListener('click', function () {
            Array.prototype.forEach.call(countRow.children, function (x) { x.classList.remove('is-right', 'is-wrong'); });
            var ok = n === wm.soundCount;
            cb.classList.add(ok ? 'is-right' : 'is-wrong');
            var letters = String(wm.word || '').replace(/[^a-zA-Z]/g, '').length;
            if (ok) {
              markWordPracticed(wm);
              var msg = (ui.revealWord && letters > 0 && letters !== wm.soundCount)
                ? ('Yes! "' + wm.word + '" has ' + wm.soundCount + ' sounds (' + wm.soundRow + ') from ' + letters + ' letters.')
                : ('Yes! ' + (ui.revealWord ? ('"' + wm.word + '"') : 'This word') + ' has ' + wm.soundCount + ' sounds (' + wm.soundRow + ').');
              countFb.textContent = msg;
              setStatus(msg);
              playBeatSteps(wm, wm.phonemes.map(function (p) { return { kind: 'sound', sound: p.sound, phonemeIndex: p.index }; }), 'turn', msg);
            } else {
              var retry = 'Listen and tap each sound box together \u2014 count the sounds, not just the letters.';
              countFb.textContent = retry;
              setStatus(retry);
            }
          });
          countRow.appendChild(cb);
        });
        sec.append(countLabel, countRow, countFb);
      }
      grid.appendChild(sec);
    });
    sheet.appendChild(grid);
    if (ui.wordModels.length > 1) {
      var printSheet = mk('section', 'sts-print-word-grid');
      printSheet.setAttribute('aria-label', 'All lesson words Elkonin sound boxes');
      printSheet.appendChild(mk('h3', 'sts-print-grid-title', 'Lesson words \u2014 Elkonin sound boxes (' + ui.wordModels.length + ' words)'));
      var pList = mk('div', 'sts-print-grid-rows');
      ui.wordModels.forEach(function (item) {
        var row = mk('div', 'sts-print-word-row');
        var isMissW = !!ui.missedWords[item.wordKey], isDoneW = !!ui.practicedWords[item.wordKey];
        if (isMissW) row.setAttribute('data-sts-print-missed', 'true');
        var printTerm = (isMissW ? '! ' : (isDoneW ? '\u2713 ' : '')) + item.word + (isMissW ? ' [Ask again]' : '');
        var termNode = mk('strong', 'sts-print-word-term', printTerm);
        termNode.setAttribute('data-sts-print-word', item.wordKey);
        row.appendChild(termNode);
        var boxes = mk('span', 'sts-print-boxes');
        item.phonemes.forEach(function (p) {
          boxes.appendChild(mk('span', 'sts-print-box', p.tile));
        });
        row.appendChild(boxes);
        pList.appendChild(row);
      });
      printSheet.appendChild(pList);
      sheet.appendChild(printSheet);
    }
    var wMissedBar = buildMissedBar();
    if (wMissedBar) sheet.appendChild(wMissedBar);
    nodes.stageHost.appendChild(sheet);
    syncTapUi(wm);

    ensureAudioFor(wm);
    if (ui.showPictures) ensurePictures([wm.wordKey]);
  }

  function renderStage() {
    if (!nodes) return;

    var hasWords = ui.wordModels.length > 0;
    if (!hasWords && ui.mode === 'words') ui.mode = 'sounds';
    nodes.modeTabs.hidden = !hasWords;
    if (hasWords) {
      nodes.tabWords.textContent = 'Lesson words (' + ui.wordModels.length + ')';
      nodes.tabSounds.setAttribute('aria-selected', ui.mode === 'sounds' ? 'true' : 'false');
      nodes.tabWords.setAttribute('aria-selected', ui.mode === 'words' ? 'true' : 'false');
    }

    nodes.slowBtn.setAttribute('aria-pressed', ui.slow ? 'true' : 'false');
    nodes.spellBtn.setAttribute('aria-pressed', ui.showSpellings ? 'true' : 'false');
    nodes.picBtn.setAttribute('aria-pressed', ui.showPictures ? 'true' : 'false');
    syncProjectorUi();
    syncCvdUi();
    nodes.saveAllBtn.hidden = ui.lessonSounds.length <= 1 && !hasWords;
    if (!nodes.saveAllBtn.hidden) {
      nodes.saveAllBtn.textContent = 'Save full lesson deck (.html)';
    }
    if (nodes.printBtn) {
      nodes.printBtn.textContent = (ui.mode === 'words' && hasWords) ? 'Print Elkonin sheet' : 'Print sequence';
    }
    nodes.openScriptBtn.hidden = !(ui.sourceState && typeof ui.sourceState.onOpenScript === 'function' && ui.sourceState.canOpenScript !== false);
    syncUseSoundsBtn();
    if (nodes.returnWordBtn) {
      var retWord = (ui.mode === 'sounds' && ui.returnWordIdx >= 0 && ui.wordModels[ui.returnWordIdx]) ? ui.wordModels[ui.returnWordIdx] : null;
      nodes.returnWordBtn.hidden = !retWord;
      if (retWord) nodes.returnWordBtn.textContent = '\u2190 Back to word "' + retWord.word + '"';
    }

    if (ui.mode === 'words' && hasWords) {
      renderWordStage(ui.wordModels[ui.wordIdx] || ui.wordModels[0]);
      return;
    }

    nodes.pickerGrid.hidden = false;
    if (nodes.soundField) nodes.soundField.hidden = false;
    if (nodes.contrastField) nodes.contrastField.hidden = false;
    nodes.queueLabel.textContent = 'Sounds in this lesson:';
    nodes.prevSoundBtn.textContent = 'Previous sound';
    nodes.nextSoundBtn.textContent = 'Next sound';

    var model = currentModel();
    nodes.soundSel.value = model.target;
    populateContrastSelect(nodes.contrastSel, model.target);
    nodes.contrastSel.value = model.contrast || '';
    nodes.l1Sel.value = ui.l1Lang || '';

    nodes.queuePills.textContent = '';
    if (ui.lessonSounds.length) {
      nodes.queueWrap.hidden = false;
      ui.lessonSounds.forEach(function (snd) {
        var doneS = !!ui.practicedSounds[snd];
        var missedS = !!ui.missedSounds[snd];
        var pBtn = mk('button', 'btn btn-small sts-queue-pill', (missedS ? '! ' : (doneS ? '\u2713 ' : '')) + soundDisplay(snd));
        pBtn.type = 'button';
        pBtn.setAttribute('data-sts-sound', snd);
        pBtn.setAttribute('data-sts-sound-done', doneS ? 'true' : 'false');
        if (missedS) pBtn.setAttribute('data-sts-missed', 'true');
        pBtn.setAttribute('aria-pressed', snd === model.target ? 'true' : 'false');
        pBtn.addEventListener('click', function () {
          stopPlayback();
          ui.target = snd;
          ui.contrastTouched = false;
          ui.contrast = '';
          ui.swapChoices = false;
          renderStage();
        });
        nodes.queuePills.appendChild(pBtn);
      });
    } else {
      nodes.queueWrap.hidden = true;
    }

    var navList = activeSoundOrder();
    var navIdx = navList.indexOf(model.target);
    nodes.prevSoundBtn.disabled = navIdx <= 0;
    nodes.nextSoundBtn.disabled = navIdx < 0 || navIdx >= navList.length - 1;
    syncPracticeProgress();

    nodes.stageHost.textContent = '';
    var sheet = mk('article', 'sts-sheet');

    var hero = mk('header', 'sts-hero');
    var tile = mk('div', 'sts-tile', model.tile);
    tile.setAttribute('data-sts-tile', model.target);
    hero.appendChild(tile);

    var keyPicUri = ui.showPictures ? lookupPictureSync(model.key) : '';
    if (keyPicUri) {
      var kImg = mk('img', 'sts-hero-pic');
      kImg.setAttribute('data-sts-key-pic', model.key);
      kImg.src = keyPicUri;
      kImg.alt = '';
      hero.appendChild(kImg);
    }

    var heroBody = mk('div', 'sts-hero-body');
    var heroTitle = mk('h2', 'sts-hero-title', model.display + ' \u2014 like "' + model.key + '"');
    var heroSay = mk('p', 'sts-hero-say', model.say);
    heroBody.append(heroTitle, heroSay);
    if (ui.showSpellings && model.spellings.length) {
      heroBody.appendChild(mk('p', 'sts-hero-spell', 'Common spellings: ' + model.spellings.join(', ')));
    }
    if (model.articulation) {
      var articRow = mk('div', 'sts-artic-row');
      var articPill = mk('span', 'sts-artic-pill', model.articulation.badge);
      articPill.setAttribute('data-sts-manner', model.articulation.manner);
      articRow.append(articPill, mk('span', 'sts-artic-cue', model.articulation.cue));
      heroBody.appendChild(articRow);
      if (model.articulation.voicePairNote) {
        var vpNote = mk('p', 'sts-voice-pair-note', model.articulation.voicePairNote);
        vpNote.setAttribute('data-sts-voice-pair', 'true');
        heroBody.appendChild(vpNote);
      }
    }
    if (model.contrast) {
      heroBody.appendChild(mk('p', 'sts-hero-contrast', 'Contrast pair: ' + model.display + ' (' + model.key + ') vs. ' + model.contrastDisplay + ' (' + model.contrastKey + ')'));
    }
    var quickAudio = mk('div', 'sts-hero-actions no-print');
    var hearTargetBtn = mk('button', 'btn btn-small', 'Hear ' + model.display);
    hearTargetBtn.type = 'button';
    hearTargetBtn.id = 'sts-hear-target';
    hearTargetBtn.addEventListener('click', function () {
      playBeatSteps(model, [{ kind: 'sound', sound: model.target }], 'watch', 'Playing ' + model.display, { userInitiated: true });
    });
    quickAudio.appendChild(hearTargetBtn);
    if (model.contrast) {
      var hearContrastBtn = mk('button', 'btn btn-small', 'Hear ' + model.contrastDisplay);
      hearContrastBtn.type = 'button';
      hearContrastBtn.id = 'sts-hear-contrast';
      hearContrastBtn.addEventListener('click', function () {
        playBeatSteps(model, [{ kind: 'sound', sound: model.contrast }], 'watch', 'Playing ' + model.contrastDisplay, { userInitiated: true });
      });
      quickAudio.appendChild(hearContrastBtn);
    }
    var sFlagged = !!ui.missedSounds[cleanLabel(model.target)];
    var flagSoundBtn = mk('button', 'btn btn-small', sFlagged ? 'Ask again \u2713 (M)' : 'Ask again (M)');
    flagSoundBtn.type = 'button';
    flagSoundBtn.id = 'sts-flag-missed';
    flagSoundBtn.setAttribute('data-sts-flag-missed', '1');
    flagSoundBtn.setAttribute('aria-pressed', sFlagged ? 'true' : 'false');
    flagSoundBtn.addEventListener('click', toggleCurrentMissed);
    quickAudio.appendChild(flagSoundBtn);
    heroBody.appendChild(quickAudio);
    hero.appendChild(heroBody);
    sheet.appendChild(hero);
    if (ui.cvdPalette && docRef()) {
      var sCvdCue = mk('div', 'sts-cvd-cue no-print');
      sCvdCue.id = 'sts-cvd-cue';
      sCvdCue.appendChild(buildSoundCvdLegendSvg(docRef(), 'sounds'));
      sheet.appendChild(sCvdCue);
    }

    if (model.l1Note) {
      var l1Box = mk('aside', 'sts-l1-box');
      l1Box.setAttribute('data-sts-l1-box', model.l1Note.langCode);
      l1Box.appendChild(mk('h3', 'sts-l1-title', 'Home-language sound bridge (' + model.l1Note.langName + ')'));
      l1Box.appendChild(mk('p', 'sts-l1-note', model.l1Note.note));
      if (model.l1Note.examplePair) l1Box.appendChild(mk('p', 'sts-l1-pair', 'Example pair: ' + model.l1Note.examplePair));
      if (model.l1Note.guardrail) l1Box.appendChild(mk('p', 'sts-l1-guard', model.l1Note.guardrail));
      sheet.appendChild(l1Box);
    }

    var grid = mk('div', 'sts-beats');

    var b1 = mk('section', 'sts-beat');
    b1.setAttribute('data-sts-beat', 'watch');
    var b1Head = mk('div', 'sts-beat-head');
    b1Head.appendChild(mk('span', 'sts-beat-kicker', 'Beat 1 \u00b7 I do'));
    var b1Play = mk('button', 'btn btn-small no-print', 'Play Watch');
    b1Play.type = 'button';
    b1Play.id = 'sts-play-watch';
    b1Play.addEventListener('click', function () {
      playBeatSteps(model, model.beats.watch.steps, 'watch', 'Beat 1 (Watch & listen): ' + model.display);
    });
    b1Head.appendChild(b1Play);
    b1.append(b1Head, mk('h3', 'sts-beat-title', 'Watch & listen'));
    var b1List = mk('ol', 'sts-beat-lines');
    b1List.appendChild(mk('li', '', '\u201c' + model.frame.learnSound + '\u201d'));
    if (model.contrast && model.studentPicked) {
      b1List.appendChild(mk('li', '', '\u201c' + model.frame.picked + ' ' + model.contrastDisplay + '. ' + model.frame.listen + '\u201d'));
    }
    b1List.appendChild(mk('li', '', 'Model ' + model.display + ': \u201c' + model.say + '\u201d'));
    b1List.appendChild(mk('li', '', model.display + ' ' + model.frame.like + ' \u201c' + model.key + '\u201d.'));
    b1.appendChild(b1List);

    var b2 = mk('section', 'sts-beat');
    b2.setAttribute('data-sts-beat', 'together');
    var b2Head = mk('div', 'sts-beat-head');
    b2Head.appendChild(mk('span', 'sts-beat-kicker', 'Beat 2 \u00b7 We do'));
    var b2Play = mk('button', 'btn btn-small no-print', 'Play Say it with me');
    b2Play.type = 'button';
    b2Play.id = 'sts-play-together';
    b2Play.addEventListener('click', function () {
      playBeatSteps(model, model.beats.together.steps, 'together', 'Beat 2 (Say it with me): ' + model.display);
    });
    b2Head.appendChild(b2Play);
    b2.append(b2Head, mk('h3', 'sts-beat-title', 'Say it with me'));
    b2.appendChild(mk('p', 'sts-beat-cue', '\u201c' + model.frame.sayWithMe + '\u201d'));
    b2.appendChild(mk('p', 'sts-beat-big', model.tile));
    b2.appendChild(mk('p', 'sts-beat-note', 'Say ' + model.display + ' together with the group (plays twice with a choral pause).'));

    var b3 = mk('section', 'sts-beat');
    b3.setAttribute('data-sts-beat', 'turn');
    var b3Head = mk('div', 'sts-beat-head');
    b3Head.appendChild(mk('span', 'sts-beat-kicker', 'Beat 3 \u00b7 You do'));
    var b3Play = mk('button', 'btn btn-small no-print', 'Play Your turn');
    b3Play.type = 'button';
    b3Play.id = 'sts-play-turn';
    b3Play.addEventListener('click', function () {
      playBeatSteps(model, model.beats.turn.steps, 'turn', 'Beat 3 (Your turn): ' + model.display);
    });
    b3Head.appendChild(b3Play);
    b3.append(b3Head, mk('h3', 'sts-beat-title', 'Your turn'));
    b3.appendChild(mk('p', 'sts-beat-note', model.beats.turn.promptText));

    var choicesWrap = mk('div', 'sts-choices');
    choicesWrap.setAttribute('role', 'group');
    choicesWrap.setAttribute('aria-label', 'Sound choices');
    var earFeedback = mk('p', 'sts-ear-feedback', '');
    earFeedback.id = 'sts-ear-feedback';
    earFeedback.setAttribute('role', 'status');
    earFeedback.setAttribute('aria-live', 'polite');

    model.beats.turn.choices.forEach(function (ch) {
      var cb = mk('button', 'sts-choice-btn');
      cb.type = 'button';
      cb.setAttribute('data-sts-choice', ch.sound);
      cb.setAttribute('data-sts-correct', ch.correct ? '1' : '0');
      cb.appendChild(mk('span', 'sts-choice-tile', ch.tile));
      cb.appendChild(mk('span', 'sts-choice-sub', 'like ' + ch.key));
      cb.addEventListener('click', function () {
        Array.prototype.forEach.call(choicesWrap.children, function (x) {
          x.classList.remove('is-right', 'is-wrong');
          x.setAttribute('aria-pressed', 'false');
        });
        cb.setAttribute('aria-pressed', 'true');
        cb.classList.add(ch.correct ? 'is-right' : 'is-wrong');
        if (ch.correct) markSoundPracticed(model.target);
        var msg = ch.correct
          ? ('Yes! That is ' + model.display + ' like "' + model.key + '".')
          : ('That was ' + ch.display + ' like "' + ch.key + '". Listen again for ' + model.display + '.');
        earFeedback.textContent = msg;
        setStatus(msg);
        playBeatSteps(model, [{ kind: 'sound', sound: ch.sound }], 'turn', msg);
      });
      choicesWrap.appendChild(cb);
    });

    var turnTools = mk('div', 'sts-turn-tools no-print');
    var swapBtn = mk('button', 'btn btn-text btn-small', 'Swap choice order');
    swapBtn.type = 'button';
    swapBtn.id = 'sts-swap-choices';
    swapBtn.addEventListener('click', function () {
      ui.swapChoices = !ui.swapChoices;
      renderStage();
    });
    turnTools.appendChild(swapBtn);

    b3.append(choicesWrap, earFeedback, turnTools);

    grid.append(b1, b2, b3);
    sheet.appendChild(grid);
    if (ui.wordModels.length > 1) {
      var printSheet = mk('section', 'sts-print-word-grid');
      printSheet.setAttribute('aria-label', 'All lesson words Elkonin sound boxes');
      printSheet.appendChild(mk('h3', 'sts-print-grid-title', 'Lesson words \u2014 Elkonin sound boxes (' + ui.wordModels.length + ' words)'));
      var pList = mk('div', 'sts-print-grid-rows');
      ui.wordModels.forEach(function (item) {
        var row = mk('div', 'sts-print-word-row');
        var isMissW = !!ui.missedWords[item.wordKey], isDoneW = !!ui.practicedWords[item.wordKey];
        if (isMissW) row.setAttribute('data-sts-print-missed', 'true');
        var printTerm = (isMissW ? '! ' : (isDoneW ? '\u2713 ' : '')) + item.word + (isMissW ? ' [Ask again]' : '');
        var termNode = mk('strong', 'sts-print-word-term', printTerm);
        termNode.setAttribute('data-sts-print-word', item.wordKey);
        row.appendChild(termNode);
        var boxes = mk('span', 'sts-print-boxes');
        item.phonemes.forEach(function (p) {
          boxes.appendChild(mk('span', 'sts-print-box', p.tile));
        });
        row.appendChild(boxes);
        pList.appendChild(row);
      });
      printSheet.appendChild(pList);
      sheet.appendChild(printSheet);
    }
    var sMissedBar = buildMissedBar();
    if (sMissedBar) sheet.appendChild(sMissedBar);
    nodes.stageHost.appendChild(sheet);

    ensureAudioFor(model);
    if (ui.showPictures) ensurePictures([model.key, model.contrastKey].filter(Boolean));
  }

  var SAFE_RETURN_HREFS = Object.freeze({
    console: { key: 'console', href: 'packets-district-console.html', label: 'Classroom Console' },
    results: { key: 'results', href: 'packets-results.html', label: 'Add up results' },
    'week-planner': { key: 'week-planner', href: 'packets-week-planner.html', label: 'Weekly Rotation Planner' },
    planner: { key: 'week-planner', href: 'packets-week-planner.html', label: 'Weekly Rotation Planner' },
    'lesson-block': { key: 'lesson-block', href: 'packets-lesson-block.html', label: 'Lesson Block Runner' },
    block: { key: 'lesson-block', href: 'packets-lesson-block.html', label: 'Lesson Block Runner' },
    pathway: { key: 'pathway', href: 'packets-pathway.html', label: 'Guided Reading Pathway' }
  });

  function sanitizeStudioLearners(raw) {
    var list = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length && out.length < 40; i++) {
      var s = String(list[i] == null ? '' : list[i]);
      try {
        s = (s.normalize ? s.normalize('NFC') : s).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
      } catch (_) {
        s = s.replace(/[^\w .-]+/g, '');
      }
      s = s.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
      if (!s || s.toLowerCase() === 'smallgroup') continue;
      var low = s.toLowerCase();
      if (!seen[low]) {
        seen[low] = true;
        out.push(s);
      }
    }
    return out;
  }

  function resolveStudioFromCtx(rawCtx) {
    if (!rawCtx) return null;
    var key = typeof rawCtx === 'string'
      ? String(rawCtx).trim().toLowerCase()
      : String((rawCtx && rawCtx.key) || '').trim().toLowerCase();
    if (key && own(SAFE_RETURN_HREFS, key)) return SAFE_RETURN_HREFS[key];
    var href = rawCtx && typeof rawCtx === 'object' ? String(rawCtx.href || '').trim() : '';
    if (href) {
      var keys = Object.keys(SAFE_RETURN_HREFS);
      for (var i = 0; i < keys.length; i++) {
        if (SAFE_RETURN_HREFS[keys[i]].href === href) return SAFE_RETURN_HREFS[keys[i]];
      }
    }
    return null;
  }

  function renderStudioContextBar() {
    if (!nodes || !nodes.contextBar) return;
    var barEl = nodes.contextBar;
    barEl.textContent = '';
    var list = Array.isArray(ui.learners) ? ui.learners : [];
    var ctx = ui.fromCtx || null;
    if (!list.length && !ctx) {
      barEl.hidden = true;
      return;
    }
    barEl.hidden = false;
    if (list.length) {
      var groupSpan = mk('span', 'sts-context-learners', 'Small group (' + list.length + '): ' + list.slice(0, 12).join(', ') + (list.length > 12 ? ', +' + (list.length - 12) + ' more' : ''));
      groupSpan.setAttribute('data-sts-learners', '1');
      barEl.appendChild(groupSpan);
    }
    if (ctx) {
      if (list.length) barEl.appendChild(docRef().createTextNode(' '));
      var retLink = mk('a', 'btn btn-small sts-return-link', 'Return to ' + ctx.label);
      retLink.setAttribute('data-return-context-link', ctx.key);
      retLink.setAttribute('href', ctx.href);
      barEl.appendChild(retLink);
    }
  }

  function open(given) {
    var d = docRef();
    if (!d || !d.body) return false;
    var st = typeof given === 'function' ? (given() || {}) : (given || {});
    if (!view) buildView();

    Array.prototype.forEach.call(d.querySelectorAll('.pc'), function (other) {
      if (other !== view && !other.hidden) other.hidden = true;
    });

    ui.sourceState = st;
    ui.learners = sanitizeStudioLearners(st.learners);
    ui.fromCtx = resolveStudioFromCtx(st.fromCtx || st.from);
    renderStudioContextBar();
    var extracted = extractSoundsFromState(st);
    ui.lessonSounds = extracted.sounds;
    ui.wordModels = extractLessonWords(st);
    ui.wordIdx = 0;
    if (st.focusWord && ui.wordModels.length) {
      var wantW = String(st.focusWord).trim().toLowerCase();
      for (var wi = 0; wi < ui.wordModels.length; wi++) {
        if (ui.wordModels[wi].wordKey === wantW) { ui.wordIdx = wi; break; }
      }
    }
    ui.returnWordIdx = -1;
    ui.revealWord = true;
    ui.tappedPhonemes = Object.create(null);
    ui.practicedWords = Object.create(null);
    ui.practicedSounds = Object.create(null);
    ui.missedWords = Object.create(null);
    ui.missedSounds = Object.create(null);
    ui.mode = (st.initialMode === 'words' && ui.wordModels.length) ? 'words' : 'sounds';
    ui.target = extracted.primary;
    ui.contrastTouched = false;
    ui.contrast = '';
    ui.l1Lang = String(st.l1Lang || '').trim().toLowerCase();
    ui.swapChoices = false;
    ui.projector = false;
    ui.cvdPalette = isCvdActive(d);

    if (d.activeElement && d.activeElement !== d.body && !view.contains(d.activeElement)) {
      opener = d.activeElement;
    }

    renderStage();
    view.hidden = false;
    d.body.classList.add('pc-on');
    if (!docEscBound) {
      d.addEventListener('keydown', onDocKeyDown);
      var wBind = (d && d.defaultView) || root;
      if (wBind && typeof wBind.addEventListener === 'function') {
        wBind.addEventListener('pagehide', stopPlayback);
        wBind.addEventListener('alloflow-udl-change', onStsUdlChange);
        wBind.addEventListener('alloflow:udl-change', onStsUdlChange);
      }
      docEscBound = true;
    }
    if (root && typeof root.scrollTo === 'function') {
      try { root.scrollTo(0, 0); } catch (_) {}
    }
    scrollIntoViewRespectingMotion(root, view, { block: 'start' });
    setStatus(ui.mode === 'words' && ui.wordModels.length
      ? ('Ready to blend "' + (ui.wordModels[ui.wordIdx] || ui.wordModels[0]).word + '".')
      : ('Ready to teach ' + soundDisplay(ui.target) + '.'));
    nodes.heading.focus();
    return true;
  }

  function close() {
    var d = docRef();
    if (!view || view.hidden) return false;
    var onCloseCb = ui.sourceState && typeof ui.sourceState.onClose === 'function' ? ui.sourceState.onClose : null;
    stopPlayback();
    view.hidden = true;
    if (d && docEscBound) {
      d.removeEventListener('keydown', onDocKeyDown);
      var wUnbind = (d && d.defaultView) || root;
      if (wUnbind && typeof wUnbind.removeEventListener === 'function') {
        wUnbind.removeEventListener('pagehide', stopPlayback);
        wUnbind.removeEventListener('alloflow-udl-change', onStsUdlChange);
        wUnbind.removeEventListener('alloflow:udl-change', onStsUdlChange);
      }
      docEscBound = false;
    }
    if (d && d.body) d.body.classList.remove('pc-on');
    if (onCloseCb) {
      try { onCloseCb(); } catch (_) {}
    } else if (opener && typeof opener.focus === 'function' && d && d.contains(opener)) {
      try { opener.focus(); } catch (_) {}
    }
    return true;
  }

  function wireButton(button, getState) {
    if (!button || typeof getState !== 'function') return false;
    button.hidden = false;
    button.addEventListener('click', function () {
      opener = button;
      open(getState());
    });
    return true;
  }

  var FIRMUP_KEY = 'alloflow-sound-teach-firmup/1';
  var SOUND_ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  var SOUND_PROTO_BLOCK = { __proto__: 1, constructor: 1, prototype: 1 };

  function soundTodayIso(d) {
    var dt = d instanceof Date ? d : new Date();
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }

  function soundLocalIso(d) {
    var dt = d instanceof Date ? d : new Date();
    return soundTodayIso(dt) + 'T' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0') + ':' + String(dt.getSeconds()).padStart(2, '0');
  }

  function soundCsvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function downloadSoundCsv(d, fname, csvText) {
    var UrlApi = (root && root.URL) || (typeof URL !== 'undefined' ? URL : null);
    var BlobCtor = (root && root.Blob) || (typeof Blob !== 'undefined' ? Blob : null);
    if (!UrlApi || !BlobCtor || !d || !d.body) return false;
    var u = '';
    try { u = UrlApi.createObjectURL(new BlobCtor([csvText], { type: 'text/csv;charset=utf-8' })); } catch (_) { u = ''; }
    if (!u) return false;
    var a = d.createElement('a');
    a.href = u;
    a.download = fname;
    d.body.appendChild(a);
    a.click();
    a.remove();
    if (root && typeof root.setTimeout === 'function') {
      root.setTimeout(function () { try { UrlApi.revokeObjectURL(u); } catch (_) {} }, 15000);
    }
    return true;
  }

  function createLocalSoundFirmUp() {
    if (root && root.AlloPacketTeachCore && typeof root.AlloPacketTeachCore.createFirmUpQueueHelpers === 'function') {
      return root.AlloPacketTeachCore.createFirmUpQueueHelpers({
        storeKey: FIRMUP_KEY,
        kind: FIRMUP_KEY,
        mode: 'items',
        defaultMoveOnDays: 2,
        keyOf: function (entry) {
          return String((entry && (entry.key || entry.word || entry.sound || '')) || '').trim().toLowerCase().slice(0, 80);
        }
      });
    }
    function normalizeDays(rawDays) {
      var list = Array.isArray(rawDays) ? rawDays : [];
      var seen = Object.create(null);
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var d = String(list[i] || '');
        if (!SOUND_ISO_DAY_RE.test(d) || seen[d]) continue;
        seen[d] = true;
        out.push(d);
      }
      return out.sort();
    }
    function keyOf(entry) {
      return String((entry && (entry.key || entry.word || entry.sound || '')) || '').trim().toLowerCase().slice(0, 80);
    }
    function normalizeFirmUpStore(raw) {
      var parsed = raw;
      if (typeof raw === 'string') {
        try { parsed = JSON.parse(raw); } catch (_) { parsed = null; }
      }
      var src = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      var moveDays = Math.max(1, Math.min(3, Math.floor(Number(src.moveOnDays) || 2)));
      var map = Object.create(null);
      var srcItems = src.items && typeof src.items === 'object' && !Array.isArray(src.items) ? src.items : null;
      if (srcItems) {
        Object.keys(srcItems).forEach(function (k) {
          if (Object.prototype.hasOwnProperty.call(SOUND_PROTO_BLOCK, k)) return;
          var item = srcItems[k];
          if (!item || typeof item !== 'object' || Array.isArray(item)) return;
          var w = String(item.word || '').trim().slice(0, 64);
          if (!w) return;
          var rk = keyOf(item) || k.toLowerCase();
          if (!rk || Object.prototype.hasOwnProperty.call(SOUND_PROTO_BLOCK, rk)) return;
          map[rk] = {
            word: w,
            note: String(item.note || '').trim().slice(0, 180),
            firstTryDays: normalizeDays(item.firstTryDays),
            active: item.active !== false
          };
        });
      }
      return { kind: FIRMUP_KEY, moveOnDays: moveDays, items: map };
    }
    function applyOutcomesToFirmUp(store, outcomes, opts) {
      var st = normalizeFirmUpStore(store);
      var o = opts || {};
      var day = SOUND_ISO_DAY_RE.test(String(o.day || '')) ? String(o.day) : soundTodayIso();
      var moveDays = Math.max(1, Math.min(3, Math.floor(Number(o.moveOnDays || st.moveOnDays) || 2)));
      st.moveOnDays = moveDays;
      (Array.isArray(outcomes) ? outcomes : []).forEach(function (out) {
        if (!out || typeof out !== 'object') return;
        var entry = out.entry || out;
        var k = keyOf(entry);
        if (!k || Object.prototype.hasOwnProperty.call(SOUND_PROTO_BLOCK, k)) return;
        if (out.firstTryGotIt === false) {
          st.items[k] = {
            word: String(entry.word || entry.sound || k).trim().slice(0, 64),
            note: String(entry.note || '').trim().slice(0, 180),
            firstTryDays: [],
            active: true
          };
        } else if (out.firstTryGotIt === true && st.items[k] && st.items[k].active !== false) {
          var days = normalizeDays((st.items[k].firstTryDays || []).concat([day]));
          st.items[k].firstTryDays = days;
          if (days.length >= moveDays) st.items[k].active = false;
        }
      });
      return st;
    }
    function activeFirmUpEntries(store) {
      var st = normalizeFirmUpStore(store);
      return Object.keys(st.items).map(function (k) { return st.items[k]; }).filter(function (r) { return r && r.active !== false; });
    }
    function loadFirmUpStore(storage) {
      if (!storage || typeof storage.getItem !== 'function') return normalizeFirmUpStore(null);
      try { return normalizeFirmUpStore(storage.getItem(FIRMUP_KEY)); } catch (_) { return normalizeFirmUpStore(null); }
    }
    function saveFirmUpStore(storage, store) {
      if (!storage || typeof storage.setItem !== 'function') return false;
      try { storage.setItem(FIRMUP_KEY, JSON.stringify(normalizeFirmUpStore(store))); return true; } catch (_) { return false; }
    }
    return {
      normalizeFirmUpStore: normalizeFirmUpStore,
      applyOutcomesToFirmUp: applyOutcomesToFirmUp,
      activeFirmUpEntries: activeFirmUpEntries,
      loadFirmUpStore: loadFirmUpStore,
      saveFirmUpStore: saveFirmUpStore
    };
  }

  var SOUND_FIRMUP = createLocalSoundFirmUp();
  function normalizeFirmUpStore(raw) { return SOUND_FIRMUP.normalizeFirmUpStore(raw); }
  function applyOutcomesToFirmUp(store, outcomes, opts) { return SOUND_FIRMUP.applyOutcomesToFirmUp(store, outcomes, opts); }
  function activeFirmUpEntries(store) { return SOUND_FIRMUP.activeFirmUpEntries(store); }
  function loadFirmUpStore(storage) { return SOUND_FIRMUP.loadFirmUpStore(storage); }
  function saveFirmUpStore(storage, store) { return SOUND_FIRMUP.saveFirmUpStore(storage, store); }

  function buildLiveResultsSummary() {
    var items = [];
    var seenW = Object.create(null);
    Object.keys(ui.missedWords || {}).forEach(function (wk) {
      seenW[wk] = true;
      items.push({ mode: 'words', word: ui.missedWords[wk] || wk, target: wk, gotIt: false });
    });
    Object.keys(ui.practicedWords || {}).forEach(function (wk) {
      if (seenW[wk]) return;
      items.push({ mode: 'words', word: wk, target: wk, gotIt: true });
    });
    var seenS = Object.create(null);
    Object.keys(ui.missedSounds || {}).forEach(function (sk) {
      seenS[sk] = true;
      items.push({ mode: 'sounds', word: ui.missedSounds[sk] || soundDisplay(sk), target: sk, gotIt: false });
    });
    Object.keys(ui.practicedSounds || {}).forEach(function (sk) {
      if (seenS[sk]) return;
      items.push({ mode: 'sounds', word: soundDisplay(sk), target: sk, gotIt: true });
    });
    var rawLearners = (ui.sourceState && Array.isArray(ui.sourceState.learners) && ui.sourceState.learners.length)
      ? ui.sourceState.learners
      : ['SmallGroup'];
    return { learners: rawLearners, items: items };
  }

  function buildResultsCsv(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : buildLiveResultsSummary();
    var o = opts || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var items = Array.isArray(sum.items) ? sum.items : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = soundLocalIso(new Date(sum.startedAt || now.getTime()));
    var finished = soundLocalIso(new Date(sum.finishedAt || now.getTime()));
    var dur = Math.max(1, Number(sum.durationSec) || 60);
    var baseSid = 'sound-teach-' + soundTodayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'sound-teach-' + String(o.title || sum.title || 'session').slice(0, 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];
    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSid + '-s' + (li + 1)) : baseSid;
      items.forEach(function (it, idx) {
        var passed = !!(it && it.gotIt !== false);
        var mode = (it && it.mode === 'sounds') ? 'sounds' : 'words';
        var act = mode === 'sounds' ? 'sound_discrimination' : 'sound_blending';
        var actTitle = mode === 'sounds' ? 'Sound Teaching Studio (Phonemes)' : 'Sound Teaching Studio (Words)';
        var w = String((it && (it.word || it.target)) || '').trim();
        var tgt = String((it && (it.target || it.word)) || '').trim();
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'sound-teach', 'practice', String(code || 'SmallGroup'),
          started, finished, dur,
          idx + 1, act + '-' + String(idx + 1).padStart(2, '0'), act, actTitle, '1',
          w, tgt,
          passed ? 'got_it' : 'ask_again',
          passed ? '1' : '0',
          passed ? '1' : '0',
          '1',
          '1000',
          mode === 'sounds' ? 'mouth_articulation' : 'elkonin_blend',
          passed ? '' : 'firm_up'
        ].map(soundCsvCell).join(','));
      });
    });
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  var api = {
    FIRMUP_KEY: FIRMUP_KEY,
    STORE_KEY: FIRMUP_KEY,
    SOUND_GROUPS: SOUND_GROUPS,
    ALL_SOUND_LABELS: ALL_SOUND_LABELS,
    isKnownSound: isKnownSound,
    soundDisplay: soundDisplay,
    soundTile: soundTile,
    spellingsFor: spellingsFor,
    articulationInfo: articulationInfo,
    svgToDataUri: svgToDataUri,
    l1NoteFor: l1NoteFor,
    wordL1Notes: wordL1Notes,
    defaultContrastFor: defaultContrastFor,
    extractSoundsFromState: extractSoundsFromState,
    extractLessonWords: extractLessonWords,
    buildBeatModel: buildBeatModel,
    buildWordBeatModel: buildWordBeatModel,
    stepGapMs: stepGapMs,
    buildOfflineTeachHtml: buildOfflineTeachHtml,
    buildBundleTeachHtml: buildBundleTeachHtml,
    normalizeFirmUpStore: normalizeFirmUpStore,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    activeFirmUpEntries: activeFirmUpEntries,
    loadFirmUpStore: loadFirmUpStore,
    saveFirmUpStore: saveFirmUpStore,
    buildResultsCsv: buildResultsCsv,
    open: open,
    close: close,
    wireButton: wireButton
  };

  if (root) root.AlloSoundTeachStudio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
