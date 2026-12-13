// Direct interactive Sound Teaching Sequences studio for AlloFlow Packets (2026-12-12).
// Lets teachers open, play, present, print, and export the 3-beat interactive teaching sequences
// (Watch & listen -> Say it with me -> Your turn) for any sound in their lesson or any of the
// 46 English sounds directly — outside of Dynamic check and without waiting for a student miss.
// Runs offline in the browser. Zero AI. Zero external network. Zero inline styles or handlers.
// Exposes window.AlloSoundTeachStudio / module.exports.
(function (root) {
  'use strict';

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
    var k = String(raw == null ? '' : raw).trim().replace(/^\/+|\/+$/g, '').trim().toLowerCase();
    return k;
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

    // 1. Check built lesson blocks first (exact phonemes used in the lesson)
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

    // 2. Resolve from words list using core / dictionary
    var words = Array.isArray(st.words) ? st.words : [];
    var coreObj = st.core || (root && root.AlloWordSoundsCore) || null;
    var dictObj = st.dictionary || (root && root.AlloModules && root.AlloModules.WordSoundsPhonemes) || (root && root.WordSoundsPhonemes) || null;
    words.forEach(function (w) {
      var word = String(w || '').trim().toLowerCase();
      if (!word) return;
      var found = null;
      if (coreObj && typeof coreObj.dictionarySounds === 'function') {
        try {
          var res = coreObj.dictionarySounds(word);
          if (res && Array.isArray(res.sounds) && res.sounds.length) {
            found = res.sounds.map(function (p) {
              return typeof coreObj.phonemeLabel === 'function' ? coreObj.phonemeLabel(p, true) : String(p || '');
            });
          }
        } catch (_) {}
      }
      if ((!found || !found.length) && dictObj && typeof dictObj.lookup === 'function') {
        try {
          var hit = dictObj.lookup(word);
          if (Array.isArray(hit) && hit.length && Array.isArray(hit[0])) found = hit[0];
        } catch (_) {}
      }
      if (Array.isArray(found)) found.forEach(add);
    });

    var primary = focus && isKnownSound(focus) ? focus : (out[0] || 'sh');
    return {
      sounds: out,
      primary: primary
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

    // Beat 1: Watch & listen (I do) — matches word_sounds_take_home/help_ladder.js teachSequenceFor
    var watchSteps = [
      { kind: 'line', text: frame.learnSound, clipKey: frame.learnSound }
    ];
    if (contrast) {
      watchSteps.push({ kind: 'line', text: frame.picked, clipKey: frame.picked });
      watchSteps.push({ kind: 'sound', sound: contrast, text: soundDisplay(contrast) });
      watchSteps.push({ kind: 'line', text: frame.listen, clipKey: frame.listen });
    }
    watchSteps.push({ kind: 'sound', sound: k, text: soundDisplay(k) });
    watchSteps.push({ kind: 'tip', text: entry.say, clipKey: entry.say });
    watchSteps.push({ kind: 'line', text: frame.like, clipKey: frame.like });
    watchSteps.push({ kind: 'key', text: entry.key, clipKey: entry.key });

    // Beat 2: Say it with me (We do)
    var togetherSteps = [
      { kind: 'line', text: frame.sayWithMe, clipKey: frame.sayWithMe },
      { kind: 'sound', sound: k, text: soundDisplay(k), choralPause: true },
      { kind: 'sound', sound: k, text: soundDisplay(k) }
    ];

    // Beat 3: Your turn (You do — quick 2-choice ear check)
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
      target: k,
      tile: soundTile(k),
      display: soundDisplay(k),
      say: entry.say,
      key: entry.key,
      spellings: spellingsFor(k),
      contrast: contrast,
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
  function buildOfflineTeachHtml(models, clipBundle, meta) {
    var list = Array.isArray(models) && models.length ? models : [buildBeatModel('sh')];
    var clips = clipBundle || {};
    var teachClipsIn = (clips.teach && typeof clips.teach === 'object') ? clips.teach : {};
    var phonemeClipsIn = (clips.phonemes && typeof clips.phonemes === 'object') ? clips.phonemes : {};
    var title = String((meta && meta.title) || 'Sound Teaching Sequences').trim() || 'Sound Teaching Sequences';

    // Embed ONLY the clips needed by the included sound models.
    var usedTeach = Object.create(null);
    var usedPhonemes = Object.create(null);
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
    list.forEach(function (m) {
      keepPhoneme(m.target);
      if (m.contrast) keepPhoneme(m.contrast);
      ['watch', 'together', 'turn'].forEach(function (bk) {
        var b = m.beats && m.beats[bk];
        if (!b) return;
        (b.steps || []).forEach(function (st) {
          if (st.clipKey) keepTeach(st.clipKey);
          if (st.sound) keepPhoneme(st.sound);
        });
        (b.choices || []).forEach(function (c) { keepPhoneme(c.sound); });
      });
    });

    var payload = {
      title: title,
      models: list,
      audio: { teach: usedTeach, phonemes: usedPhonemes }
    };

    var csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      ':root{--bg:#f8fafc;--surface:#ffffff;--ink:#0f172a;--muted:#475569;--accent:#1d4ed8;--accent-soft:#eff6ff;--line:#cbd5e1;--ok:#15803d;--ok-bg:#f0fdf4;--warn:#b45309;--warn-bg:#fffbeb;}',
      '*{box-sizing:border-box;}',
      'body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5;}',
      'main{max-width:58rem;margin:0 auto;padding:1.25rem 1rem 2.5rem;}',
      'header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:1rem;padding-bottom:0.75rem;border-bottom:2px solid var(--line);}',
      'h1{margin:0;font-size:1.5rem;}',
      '.meta{margin:0.2rem 0 0;color:var(--muted);font-size:0.95rem;}',
      '.toolbar{display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:1rem;}',
      '.tabs{display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:1rem;}',
      'button{min-height:2.75rem;padding:0.45rem 0.9rem;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:600;cursor:pointer;}',
      'button:hover{border-color:var(--accent);background:var(--accent-soft);}',
      'button:focus-visible{outline:3px solid var(--accent);outline-offset:2px;}',
      'button.primary,button[aria-pressed="true"]{background:var(--accent);color:#fff;border-color:var(--accent);}',
      '.hero{background:var(--surface);border:2px solid var(--line);border-radius:16px;padding:1.25rem;margin-bottom:1rem;display:flex;flex-wrap:wrap;align-items:center;gap:1rem 1.5rem;}',
      '.tile{min-width:6.2rem;min-height:6.2rem;padding:0.6rem 1.1rem;border-radius:16px;background:var(--accent-soft);border:2.5px solid var(--accent);color:var(--accent);display:flex;align-items:center;justify-content:center;font-size:2.6rem;font-weight:800;}',
      '.hero-info{flex:1 1 16rem;}',
      '.hero-key{margin:0 0 0.25rem;font-size:1.25rem;font-weight:700;}',
      '.hero-say{margin:0;font-size:1.08rem;color:var(--ink);}',
      '.hero-spell{margin:0.35rem 0 0;font-size:0.95rem;color:var(--muted);}',
      '.l1-box{background:var(--warn-bg);border:1.5px solid var(--warn);border-radius:12px;padding:0.85rem 1rem;margin-bottom:1rem;}',
      '.l1-box p{margin:0.25rem 0;}',
      '.beats{display:grid;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr));gap:0.9rem;}',
      '.beat{background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:1rem;display:flex;flex-direction:column;gap:0.6rem;}',
      '.beat[data-active="true"]{border-color:var(--accent);background:var(--accent-soft);box-shadow:0 0 0 3px rgba(29,78,216,0.18);}',
      '.beat-head{display:flex;align-items:center;justify-content:space-between;gap:0.5rem;}',
      '.beat-num{font-size:0.8rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--accent);}',
      '.beat h2{margin:0;font-size:1.15rem;}',
      '.beat p{margin:0;font-size:0.98rem;}',
      '.choices{display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;margin-top:0.25rem;}',
      '.choice-btn{display:flex;flex-direction:column;align-items:center;gap:0.2rem;padding:0.75rem 0.5rem;font-size:1.35rem;font-weight:800;}',
      '.choice-sub{font-size:0.85rem;font-weight:600;color:var(--muted);}',
      '.choice-btn.is-right{border-color:var(--ok);background:var(--ok-bg);color:var(--ok);}',
      '.choice-btn.is-wrong{border-color:var(--warn);background:var(--warn-bg);color:var(--warn);}',
      '.status{margin-top:0.75rem;font-weight:700;min-height:1.5rem;}',
      '@media print{.toolbar,.tabs,button{display:none!important;}body{background:#fff;}.hero,.beat{break-inside:avoid;border-color:#000;}}'
    ].join('');

    var scriptBody = [
      '(function(){',
      '  "use strict";',
      '  var data = JSON.parse(document.getElementById("sts-data").textContent);',
      '  var idx = 0, slow = false, showSpellings = true, swapped = false, playRun = 0, audioEl = null;',
      '  var rootEl = document.getElementById("sts-root");',
      '  var statusEl = document.getElementById("sts-status");',
      '  function sayStatus(msg){ if (statusEl) statusEl.textContent = msg || ""; }',
      '  function stopAudio(){ playRun++; if (audioEl){ try { audioEl.pause(); audioEl.onended = audioEl.onerror = null; } catch(_){} } highlight(""); }',
      '  function highlight(beatId){ Array.prototype.forEach.call(document.querySelectorAll(".beat"), function(n){ n.setAttribute("data-active", n.getAttribute("data-beat") === beatId ? "true" : "false"); }); }',
      '  function wait(ms, run){ return new Promise(function(res){ setTimeout(function(){ res(run === playRun); }, ms); }); }',
      '  function clipFor(step){ if (!step) return ""; if (step.sound) return (data.audio.phonemes && data.audio.phonemes[step.sound]) || ""; if (step.clipKey) return (data.audio.teach && data.audio.teach[step.clipKey]) || ""; return ""; }',
      '  function playOne(uri, run){ return new Promise(function(resolve){ if (!uri || run !== playRun || typeof Audio !== "function"){ resolve(false); return; } if (!audioEl) audioEl = new Audio(); var a = audioEl, doneCalled = false; var done = function(ok){ if (doneCalled) return; doneCalled = true; a.onended = a.onerror = null; resolve(ok); }; a.onended = function(){ done(true); }; a.onerror = function(){ done(false); }; try { a.pause(); a.src = uri; a.preservesPitch = true; a.playbackRate = slow ? 0.75 : 1; var p = a.play(); if (p && typeof p.catch === "function") p.catch(function(){ done(false); }); } catch(_){ done(false); } }); }',
      '  function playSteps(steps, beatId){ var run = ++playRun; highlight(beatId); var i = 0, playedAny = false; function next(){ if (run !== playRun) return Promise.resolve(false); if (i >= steps.length){ highlight(""); if (!playedAny) sayStatus("No recorded clip for this step; read the lines aloud."); return Promise.resolve(true); } var st = steps[i++]; var uri = clipFor(st); var gap = st.choralPause ? (slow ? 1100 : 850) : (slow ? 460 : 340); return playOne(uri, run).then(function(ok){ if (ok) playedAny = true; return wait(gap, run); }).then(function(alive){ return alive ? next() : false; }); } return next(); }',
      '  function playFull(m){ var run = ++playRun; var seq = [m.beats.watch, m.beats.together, m.beats.turn]; var bi = 0; function nextBeat(){ if (run !== playRun || bi >= seq.length){ highlight(""); return Promise.resolve(); } var b = seq[bi++]; highlight(b.id); sayStatus(b.title + " (" + m.display + ")"); var si = 0; function nextStep(){ if (run !== playRun) return Promise.resolve(); if (si >= b.steps.length) return wait(slow ? 800 : 600, run).then(function(alive){ return alive ? nextBeat() : undefined; }); var st = b.steps[si++]; var uri = clipFor(st); var gap = st.choralPause ? (slow ? 1100 : 850) : (slow ? 460 : 340); return playOne(uri, run).then(function(){ return wait(gap, run); }).then(function(alive){ return alive ? nextStep() : undefined; }); } return nextStep(); } return nextBeat(); }',
      '  function el(tag, cls, txt){ var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }',
      '  function render(){',
      '    stopAudio();',
      '    var m = data.models[idx] || data.models[0];',
      '    rootEl.textContent = "";',
      '    if (data.models.length > 1){',
      '      var tabs = el("div", "tabs"); tabs.setAttribute("role", "tablist");',
      '      data.models.forEach(function(item, i){ var b = el("button", "", item.display + " (" + item.key + ")"); b.type = "button"; b.setAttribute("aria-pressed", i === idx ? "true" : "false"); b.addEventListener("click", function(){ idx = i; swapped = false; render(); }); tabs.appendChild(b); });',
      '      rootEl.appendChild(tabs);',
      '    }',
      '    var bar = el("div", "toolbar");',
      '    var fullBtn = el("button", "primary", "Play full sequence (Watch \u00b7 Say \u00b7 Try)"); fullBtn.type = "button"; fullBtn.addEventListener("click", function(){ playFull(m); });',
      '    var stopBtn = el("button", "", "Stop"); stopBtn.type = "button"; stopBtn.addEventListener("click", function(){ stopAudio(); sayStatus("Stopped."); });',
      '    var slowBtn = el("button", "", "0.75\u00d7 slow"); slowBtn.type = "button"; slowBtn.setAttribute("aria-pressed", slow ? "true" : "false"); slowBtn.addEventListener("click", function(){ slow = !slow; render(); });',
      '    var spBtn = el("button", "", showSpellings ? "Hide spellings" : "Show spellings"); spBtn.type = "button"; spBtn.addEventListener("click", function(){ showSpellings = !showSpellings; render(); });',
      '    bar.append(fullBtn, stopBtn, slowBtn, spBtn);',
      '    if (data.models.length > 1){',
      '      var prev = el("button", "", "Previous sound"); prev.type = "button"; prev.disabled = idx <= 0; prev.addEventListener("click", function(){ idx--; swapped = false; render(); });',
      '      var nxt = el("button", "", "Next sound"); nxt.type = "button"; nxt.disabled = idx >= data.models.length - 1; nxt.addEventListener("click", function(){ idx++; swapped = false; render(); });',
      '      bar.append(prev, nxt);',
      '    }',
      '    rootEl.appendChild(bar);',
      '    var hero = el("section", "hero");',
      '    hero.appendChild(el("div", "tile", m.tile));',
      '    var info = el("div", "hero-info");',
      '    info.appendChild(el("p", "hero-key", m.display + " \u2014 like \\"" + m.key + "\\"" + (m.contrast ? " (compare with " + m.contrastDisplay + ")" : "")));',
      '    info.appendChild(el("p", "hero-say", m.say));',
      '    if (showSpellings && m.spellings && m.spellings.length){ info.appendChild(el("p", "hero-spell", "Common spellings: " + m.spellings.join(", "))); }',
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
      '    if (m.contrast) b1.appendChild(el("p", "", "\\"" + m.frame.picked + " " + m.contrastDisplay + ". " + m.frame.listen + "\\""));',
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
      '      cb.appendChild(el("span", "", ch.tile));',
      '      cb.appendChild(el("span", "choice-sub", "like " + ch.key));',
      '      cb.addEventListener("click", function(){',
      '        Array.prototype.forEach.call(chWrap.children, function(x){ x.classList.remove("is-right", "is-wrong"); });',
      '        cb.classList.add(ch.correct ? "is-right" : "is-wrong");',
      '        playSteps([{ sound: ch.sound }], "turn");',
      '        sayStatus(ch.correct ? ("Yes! That is " + m.display + " like " + m.key + ".") : ("That was " + ch.display + " like " + ch.key + ". Listen again for " + m.display + "."));',
      '      });',
      '      chWrap.appendChild(cb);',
      '    });',
      '    var shuf = el("button", "", "Swap choice order"); shuf.type = "button"; shuf.addEventListener("click", function(){ swapped = !swapped; render(); });',
      '    b3.append(chWrap, shuf);',
      '    grid.append(b1, b2, b3);',
      '    rootEl.appendChild(grid);',
      '  }',
      '  render();',
      '})();'
    ].join('\n');

    return [
      '<!doctype html>',
      '<html lang="en">',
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
      '  <div><h1>' + escHtml(title) + '</h1><p class="meta">Direct Sound Teaching Sequences (Watch &middot; Say it with me &middot; Your turn). Offline, zero AI, zero network.</p></div>',
      '</header>',
      '<div id="sts-root"></div>',
      '<p id="sts-status" class="status" role="status" aria-live="polite"></p>',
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

  var ui = {
    sourceState: null,
    lessonSounds: [],
    target: 'sh',
    contrast: '',
    contrastTouched: false,
    l1Lang: '',
    slow: false,
    showSpellings: true,
    swapChoices: false,
    teachClips: null,
    phonemeClips: Object.create(null),
    audioStatus: 'idle' // idle | loading | ready | partial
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
    if (audioEl) {
      try { audioEl.pause(); audioEl.onended = audioEl.onerror = null; } catch (_) {}
    }
    highlightBeat('');
    if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = true;
  }

  function highlightBeat(beatId) {
    if (!view) return;
    Array.prototype.forEach.call(view.querySelectorAll('.sts-beat'), function (node) {
      node.setAttribute('data-sts-active', node.getAttribute('data-sts-beat') === beatId ? 'true' : 'false');
    });
  }

  function setStatus(msg) {
    if (nodes && nodes.status) nodes.status.textContent = msg || '';
  }

  function ensureAudioFor(model) {
    var st = ui.sourceState || {};
    var tasks = [];
    if (!ui.teachClips && typeof st.loadTeachClips === 'function') {
      ui.audioStatus = 'loading';
      tasks.push(Promise.resolve(st.loadTeachClips()).then(function (clips) {
        if (clips && typeof clips === 'object') ui.teachClips = clips;
      }, function () {}));
    }
    var wantedSounds = [model.target];
    if (model.contrast) wantedSounds.push(model.contrast);
    (model.beats.turn.choices || []).forEach(function (c) {
      if (c && c.sound && wantedSounds.indexOf(c.sound) < 0) wantedSounds.push(c.sound);
    });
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

  function playOneClip(uri, run) {
    return new Promise(function (resolve) {
      if (!uri || run !== playRun || !root || typeof root.Audio !== 'function') {
        resolve(false);
        return;
      }
      if (!audioEl) audioEl = new root.Audio();
      var a = audioEl;
      var settled = false;
      var done = function (ok) {
        if (settled) return;
        settled = true;
        if (audioEl === a) { a.onended = a.onerror = null; }
        resolve(ok);
      };
      a.onended = function () { done(true); };
      a.onerror = function () { done(false); };
      try {
        a.pause();
        a.src = uri;
        a.preservesPitch = true;
        a.playbackRate = ui.slow ? 0.75 : 1;
        var p = a.play();
        if (p && typeof p.catch === 'function') p.catch(function () { done(false); });
      } catch (_) {
        done(false);
      }
    });
  }

  function clipUriForStep(step) {
    if (!step) return '';
    if (step.sound) return own(ui.phonemeClips, step.sound) ? ui.phonemeClips[step.sound] : '';
    if (step.clipKey && ui.teachClips && own(ui.teachClips, step.clipKey)) return ui.teachClips[step.clipKey];
    return '';
  }

  function playBeatSteps(model, steps, beatId, announceLabel) {
    var run = ++playRun;
    if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = false;
    highlightBeat(beatId);
    setStatus('Loading clips for ' + model.display + '\u2026');
    return ensureAudioFor(model).then(function () {
      if (run !== playRun) return false;
      setStatus(announceLabel || ('Playing ' + model.display));
      var idx = 0;
      var playedAny = false;
      function next() {
        if (run !== playRun) return Promise.resolve(false);
        if (idx >= steps.length) {
          highlightBeat('');
          if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = true;
          if (!playedAny) {
            setStatus('Recorded audio is not loaded yet; read the lines aloud for ' + model.display + '.');
          } else {
            setStatus('Finished ' + (announceLabel || model.display) + '.');
          }
          return Promise.resolve(playedAny);
        }
        var step = steps[idx++];
        var uri = clipUriForStep(step);
        var gap = step.choralPause ? (ui.slow ? 1100 : 850) : (ui.slow ? 460 : 340);
        return playOneClip(uri, run).then(function (ok) {
          if (ok) playedAny = true;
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
    setStatus('Loading clips for ' + model.display + '\u2026');
    return ensureAudioFor(model).then(function () {
      if (run !== playRun) return false;
      var beatList = [model.beats.watch, model.beats.together, model.beats.turn];
      var bi = 0;
      var playedAny = false;
      function nextBeat() {
        if (run !== playRun) return Promise.resolve(false);
        if (bi >= beatList.length) {
          highlightBeat('');
          if (nodes && nodes.stopBtn) nodes.stopBtn.disabled = true;
          setStatus(playedAny
            ? ('Finished Watch, Say it with me, and Your turn for ' + model.display + '.')
            : ('Recorded audio is not loaded yet; read the 3 beats aloud for ' + model.display + '.'));
          return Promise.resolve(playedAny);
        }
        var b = beatList[bi++];
        highlightBeat(b.id);
        setStatus('Beat ' + b.number + ' (' + b.title + '): ' + model.display);
        var si = 0;
        function nextStep() {
          if (run !== playRun) return Promise.resolve(false);
          if (si >= b.steps.length) {
            return waitMs(ui.slow ? 820 : 620, run).then(function (alive) { return alive ? nextBeat() : false; });
          }
          var step = b.steps[si++];
          var uri = clipUriForStep(step);
          var gap = step.choralPause ? (ui.slow ? 1100 : 850) : (ui.slow ? 460 : 340);
          return playOneClip(uri, run).then(function (ok) {
            if (ok) playedAny = true;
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

  function downloadOfflineDeck(includeQueue) {
    var st = ui.sourceState || {};
    var targets = includeQueue && ui.lessonSounds.length > 1 ? ui.lessonSounds.slice(0, 12) : [ui.target];
    if (targets.indexOf(ui.target) < 0) targets.unshift(ui.target);
    var models = targets.map(function (snd) {
      var opts = { l1Lang: ui.l1Lang };
      if (snd === ui.target && ui.contrastTouched) opts.contrast = ui.contrast;
      else if (st.confused && cleanLabel(st.sound) === snd) opts.confused = st.confused;
      return buildBeatModel(snd, opts);
    });
    setStatus('Preparing offline teaching file\u2026');
    return Promise.all(models.map(ensureAudioFor)).then(function () {
      var title = (st.title ? (st.title + ' \u2014 ') : '') + (models.length === 1 ? ('Teach ' + models[0].display) : ('Teach ' + models.length + ' sounds'));
      var html = buildOfflineTeachHtml(models, { teach: ui.teachClips || {}, phonemes: ui.phonemeClips }, { title: title });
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
        var slug = models.length === 1 ? ('teach-sound-' + models[0].target) : ('teach-' + models.length + '-sounds');
        a.download = slug + '.html';
        a.hidden = true;
        d.body.appendChild(a);
        a.click();
        d.body.removeChild(a);
        root.setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, 10000);
        setStatus('Saved offline teaching file (' + a.download + ').');
      } catch (_) {
        setStatus('Download unavailable in this browser; use Print.');
      }
      return html;
    });
  }

  function onDocKeyDown(ev) {
    if (!ev || ev.key !== 'Escape') return;
    if (view && !view.hidden) {
      ev.preventDefault();
      close();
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

    var intro = mk('p', 'pc-hint', 'Direct 3-beat teaching (Watch & listen, Say it with me, Your turn) for any sound in your lesson or all 46 English sounds. Runs offline with recorded audio — no Dynamic check required.');
    var status = mk('p', 'pc-said sts-status', '');
    status.id = 'sts-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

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

    actions.append(backBtn, playAllBtn, stopBtn, slowBtn, spellBtn, saveOneBtn, saveAllBtn, printBtn, openScriptBtn);

    // Controls strip: lesson sound queue + all 46 sound picker + contrast + L1 bridge
    var controls = mk('div', 'sts-controls');
    var queueWrap = mk('div', 'sts-queue-wrap');
    queueWrap.id = 'sts-queue-wrap';
    queueWrap.hidden = true;
    var queueLabel = mk('span', 'sts-queue-label', 'Sounds in this lesson:');
    var queuePills = mk('div', 'sts-queue-pills');
    queuePills.id = 'sts-queue-pills';
    queuePills.setAttribute('role', 'group');
    queuePills.setAttribute('aria-label', 'Sounds in this lesson');
    queueWrap.append(queueLabel, queuePills);

    var pickerGrid = mk('div', 'sts-picker-grid');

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
    prevSoundBtn.addEventListener('click', function () { stepSound(-1); });
    var nextSoundBtn = mk('button', 'btn btn-small', 'Next sound');
    nextSoundBtn.type = 'button';
    nextSoundBtn.id = 'sts-next-sound';
    nextSoundBtn.addEventListener('click', function () { stepSound(1); });
    var posNote = mk('span', 'sts-pos-note', '');
    posNote.id = 'sts-pos-note';
    navRow.append(prevSoundBtn, nextSoundBtn, posNote);

    controls.append(queueWrap, pickerGrid, navRow);
    bar.append(heading, intro, actions, controls, status);

    var stageHost = mk('div', 'sts-stage-host');
    stageHost.id = 'sts-stage-host';

    view.append(bar, stageHost);
    d.body.appendChild(view);

    nodes = {
      heading: heading,
      status: status,
      stopBtn: stopBtn,
      slowBtn: slowBtn,
      spellBtn: spellBtn,
      saveAllBtn: saveAllBtn,
      openScriptBtn: openScriptBtn,
      queueWrap: queueWrap,
      queuePills: queuePills,
      soundSel: soundSel,
      contrastSel: contrastSel,
      l1Sel: l1Sel,
      prevSoundBtn: prevSoundBtn,
      nextSoundBtn: nextSoundBtn,
      posNote: posNote,
      stageHost: stageHost
    };
  }

  function activeSoundOrder() {
    if (ui.lessonSounds.length > 1 && ui.lessonSounds.indexOf(ui.target) >= 0) return ui.lessonSounds;
    return ALL_SOUND_LABELS;
  }

  function stepSound(delta) {
    stopPlayback();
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
  }

  function renderStage() {
    if (!nodes) return;
    var model = currentModel();

    // Sync controls
    nodes.soundSel.value = model.target;
    populateContrastSelect(nodes.contrastSel, model.target);
    nodes.contrastSel.value = model.contrast || '';
    nodes.l1Sel.value = ui.l1Lang || '';
    nodes.slowBtn.setAttribute('aria-pressed', ui.slow ? 'true' : 'false');
    nodes.spellBtn.setAttribute('aria-pressed', ui.showSpellings ? 'true' : 'false');
    nodes.saveAllBtn.hidden = ui.lessonSounds.length <= 1;
    if (ui.lessonSounds.length > 1) {
      nodes.saveAllBtn.textContent = 'Save all ' + Math.min(ui.lessonSounds.length, 12) + ' lesson sounds (.html)';
    }
    nodes.openScriptBtn.hidden = !(ui.sourceState && typeof ui.sourceState.onOpenScript === 'function' && ui.sourceState.canOpenScript !== false);

    // Lesson queue pills
    nodes.queuePills.textContent = '';
    if (ui.lessonSounds.length) {
      nodes.queueWrap.hidden = false;
      ui.lessonSounds.forEach(function (snd) {
        var pBtn = mk('button', 'btn btn-small sts-queue-pill', soundDisplay(snd));
        pBtn.type = 'button';
        pBtn.setAttribute('data-sts-sound', snd);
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
    nodes.posNote.textContent = (ui.lessonSounds.length > 1 && ui.lessonSounds.indexOf(model.target) >= 0)
      ? ('Lesson sound ' + (navIdx + 1) + ' of ' + navList.length)
      : ('Sound ' + (navIdx + 1) + ' of ' + navList.length);

    // Build main projector sheet
    nodes.stageHost.textContent = '';
    var sheet = mk('article', 'sts-sheet');

    // Hero card
    var hero = mk('header', 'sts-hero');
    var tile = mk('div', 'sts-tile', model.tile);
    tile.setAttribute('data-sts-tile', model.target);
    var heroBody = mk('div', 'sts-hero-body');
    var heroTitle = mk('h2', 'sts-hero-title', model.display + ' \u2014 like "' + model.key + '"');
    var heroSay = mk('p', 'sts-hero-say', model.say);
    heroBody.append(heroTitle, heroSay);
    if (ui.showSpellings && model.spellings.length) {
      var spellLine = mk('p', 'sts-hero-spell', 'Common spellings: ' + model.spellings.join(', '));
      heroBody.appendChild(spellLine);
    }
    if (model.contrast) {
      var contrastLine = mk('p', 'sts-hero-contrast', 'Contrast pair: ' + model.display + ' (' + model.key + ') vs. ' + model.contrastDisplay + ' (' + model.contrastKey + ')');
      heroBody.appendChild(contrastLine);
    }
    var quickAudio = mk('div', 'sts-hero-actions no-print');
    var hearTargetBtn = mk('button', 'btn btn-small', 'Hear ' + model.display);
    hearTargetBtn.type = 'button';
    hearTargetBtn.id = 'sts-hear-target';
    hearTargetBtn.addEventListener('click', function () {
      playBeatSteps(model, [{ kind: 'sound', sound: model.target }], 'watch', 'Playing ' + model.display);
    });
    quickAudio.appendChild(hearTargetBtn);
    if (model.contrast) {
      var hearContrastBtn = mk('button', 'btn btn-small', 'Hear ' + model.contrastDisplay);
      hearContrastBtn.type = 'button';
      hearContrastBtn.id = 'sts-hear-contrast';
      hearContrastBtn.addEventListener('click', function () {
        playBeatSteps(model, [{ kind: 'sound', sound: model.contrast }], 'watch', 'Playing ' + model.contrastDisplay);
      });
      quickAudio.appendChild(hearContrastBtn);
    }
    heroBody.appendChild(quickAudio);
    hero.append(tile, heroBody);
    sheet.appendChild(hero);

    // Optional L1 sound bridge note
    if (model.l1Note) {
      var l1Box = mk('aside', 'sts-l1-box');
      l1Box.setAttribute('data-sts-l1-box', model.l1Note.langCode);
      l1Box.appendChild(mk('h3', 'sts-l1-title', 'Home-language sound bridge (' + model.l1Note.langName + ')'));
      l1Box.appendChild(mk('p', 'sts-l1-note', model.l1Note.note));
      if (model.l1Note.examplePair) {
        l1Box.appendChild(mk('p', 'sts-l1-pair', 'Example pair: ' + model.l1Note.examplePair));
      }
      if (model.l1Note.guardrail) {
        l1Box.appendChild(mk('p', 'sts-l1-guard', model.l1Note.guardrail));
      }
      sheet.appendChild(l1Box);
    }

    // 3 Beats grid
    var grid = mk('div', 'sts-beats');

    // Beat 1: Watch & listen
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
    if (model.contrast) {
      b1List.appendChild(mk('li', '', '\u201c' + model.frame.picked + ' ' + model.contrastDisplay + '. ' + model.frame.listen + '\u201d'));
    }
    b1List.appendChild(mk('li', '', 'Model ' + model.display + ': \u201c' + model.say + '\u201d'));
    b1List.appendChild(mk('li', '', model.display + ' ' + model.frame.like + ' \u201c' + model.key + '\u201d.'));
    b1.appendChild(b1List);

    // Beat 2: Say it with me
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

    // Beat 3: Your turn (2-choice ear check)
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
    nodes.stageHost.appendChild(sheet);

    // Preload clips silently in background once opened
    ensureAudioFor(model);
  }

  function open(given) {
    var d = docRef();
    if (!d || !d.body) return false;
    var st = typeof given === 'function' ? (given() || {}) : (given || {});
    if (!view) buildView();

    // Hide any other pc-on overlay (e.g. Teacher script) before showing this studio
    Array.prototype.forEach.call(d.querySelectorAll('.pc'), function (other) {
      if (other !== view && !other.hidden) other.hidden = true;
    });

    ui.sourceState = st;
    var extracted = extractSoundsFromState(st);
    ui.lessonSounds = extracted.sounds;
    ui.target = extracted.primary;
    ui.contrastTouched = false;
    ui.contrast = '';
    ui.l1Lang = String(st.l1Lang || '').trim().toLowerCase();
    ui.swapChoices = false;

    if (d.activeElement && d.activeElement !== d.body && !view.contains(d.activeElement)) {
      opener = d.activeElement;
    }

    renderStage();
    view.hidden = false;
    d.body.classList.add('pc-on');
    if (!docEscBound) {
      d.addEventListener('keydown', onDocKeyDown);
      docEscBound = true;
    }
    if (root && typeof root.scrollTo === 'function') {
      try { root.scrollTo(0, 0); } catch (_) {}
    }
    setStatus('Ready to teach ' + soundDisplay(ui.target) + '.');
    nodes.heading.focus();
    return true;
  }

  function close() {
    var d = docRef();
    if (!view || view.hidden) return false;
    stopPlayback();
    view.hidden = true;
    if (d && docEscBound) {
      d.removeEventListener('keydown', onDocKeyDown);
      docEscBound = false;
    }
    if (d && d.body) d.body.classList.remove('pc-on');
    if (opener && typeof opener.focus === 'function' && d && d.contains(opener)) {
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

  var api = {
    SOUND_GROUPS: SOUND_GROUPS,
    ALL_SOUND_LABELS: ALL_SOUND_LABELS,
    isKnownSound: isKnownSound,
    soundDisplay: soundDisplay,
    soundTile: soundTile,
    spellingsFor: spellingsFor,
    l1NoteFor: l1NoteFor,
    defaultContrastFor: defaultContrastFor,
    extractSoundsFromState: extractSoundsFromState,
    buildBeatModel: buildBeatModel,
    buildOfflineTeachHtml: buildOfflineTeachHtml,
    open: open,
    close: close,
    wireButton: wireButton
  };

  if (root) root.AlloSoundTeachStudio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
