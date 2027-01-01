// Standalone Present & Export on AlloFlow Packets (packets-present-export.html).
(function (root) {
  'use strict';

  var doc = root.document, $ = function (id) { return doc.getElementById(id); };
  function isFn(f) { return typeof f === 'function'; }
  function studioHelpers() { return root && root.AlloPacketStudioHelpers ? root.AlloPacketStudioHelpers : null; }
  function escHtml(s) {
    var h = studioHelpers();
    if (h && isFn(h.escHtml)) return h.escHtml(s);
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  var statusEl = $('pe-status'), clearStatusEl = $('pe-clear-status'), host = $('present-export-host');
  var wordSourceSelect = $('pe-word-source'), savedGroupEl = $('pe-saved-group'), myWordsOpt = $('pe-load-my-words');
  var vocabWordsOpt = $('pe-load-vocab-words'), wsWordsOpt = $('pe-load-ws-words'), customWordOpt = $('pe-custom-opt');
  var sheetTypeSelect = $('pe-sheet-type'), sheetDownloadBtn = $('pe-sheet-download'), openSrBtn = $('pe-open-symbol-runner');
  var findOnlineLink = $('pe-find-online'), moreNowEl = $('pe-more-now'), presentFontSelect = $('f-present-font');
  var PRESENT_FONT_KEY = 'alloflow-packets-present-font/1', SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var PRESENT_FONTS = {
    arial: { id: 'arial', label: 'Default Arial', docx: 'Arial', css: 'Arial, Helvetica, sans-serif' },
    lexend: { id: 'lexend', label: 'Lexend', docx: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', docx: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', docx: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif' },
    andika: { id: 'andika', label: 'Andika', docx: 'Andika', css: 'Andika, Verdana, sans-serif' },
  };
  function normalizePresentFont(val) {
    var s = String(val == null ? '' : val).trim().toLowerCase().replace(/[\s_-]+/g, '');
    return s === 'lexend' ? 'lexend' : (s === 'atkinson' || s === 'atkinsonhyperlegible') ? 'atkinson' : s === 'opendyslexic' ? 'opendyslexic' : (s === 'andika' || s === 'andikasil') ? 'andika' : 'arial';
  }
  function seedPresentFont() {
    var own = readLocalJson(PRESENT_FONT_KEY);
    if (typeof own === 'string' && own.trim()) return normalizePresentFont(own);
    if (own && typeof own === 'object' && own.fontFamily) return normalizePresentFont(own.fontFamily);
    var sh = readLocalJson(SHARED_UDL_KEY);
    if (sh && typeof sh === 'object' && !Array.isArray(sh)) {
      var rf = sh.fontFamily != null ? sh.fontFamily : sh.font;
      if (typeof rf === 'string' && rf.trim()) return normalizePresentFont(rf);
    }
    return 'arial';
  }
  function currentPresentFont() { return normalizePresentFont(presentFontSelect ? presentFontSelect.value : 'arial'); }
  function savePresentFont(id) { try { if (root.localStorage) root.localStorage.setItem(PRESENT_FONT_KEY, JSON.stringify({ fontFamily: normalizePresentFont(id) })); } catch (_) {} }
  function applyLivePresentFont() {
    var id = currentPresentFont(), f = PRESENT_FONTS[id] || PRESENT_FONTS.arial;
    if (host) { host.setAttribute('data-present-font', id); if (host.style) host.style.fontFamily = f.css; }
  }
  function syncSavedGroup() {
    if (savedGroupEl) savedGroupEl.hidden = !((myWordsOpt && !myWordsOpt.hidden) || (vocabWordsOpt && !vocabWordsOpt.hidden) || (wsWordsOpt && !wsWordsOpt.hidden));
  }
  function syncWordSource(value, customLabel) {
    if (!wordSourceSelect) return;
    if (value === 'custom') {
      if (customWordOpt) { customWordOpt.textContent = customLabel || 'Custom word list'; customWordOpt.hidden = false; }
      wordSourceSelect.value = 'custom'; return;
    }
    if (customWordOpt) customWordOpt.hidden = true;
    if (value) wordSourceSelect.value = value;
  }
  function unpicturedWordsOf(packArg) {
    var pack = activePack(packArg), items = (pack && (Array.isArray(pack.items) ? pack.items : pack.words)) || [], seen = Object.create(null), missing = [];
    items.forEach(function (it) {
      if (!it || typeof it !== 'object' || it.pictureNone || it.image || (it.picture && it.picture.src) || (typeof it.picture === 'string' && it.picture)) return;
      var w = String(it.word || '').trim().toLowerCase();
      if (!/^[a-z]{2,24}$/.test(w) || seen[w] || missing.length >= 50) return;
      seen[w] = true; missing.push(w);
    });
    return missing;
  }
  function syncFindOnlineAndMore(packArg) {
    var missing = unpicturedWordsOf(packArg);
    if (findOnlineLink) {
      findOnlineLink.setAttribute('href', missing.length ? 'packets-pictures.html#from=present&word=' + encodeURIComponent(missing[0]) + (missing.length > 1 ? '&more=' + encodeURIComponent(missing.slice(1).join(',')) : '') : 'packets-pictures.html#from=present');
      findOnlineLink.textContent = missing.length ? 'Find pictures online (' + missing.length + ' missing)' : 'Find more pictures online';
    }
    if (moreNowEl) {
      var sl = sheetTypeSelect && sheetTypeSelect.selectedIndex >= 0 && sheetTypeSelect.options[sheetTypeSelect.selectedIndex] ? sheetTypeSelect.options[sheetTypeSelect.selectedIndex].textContent : 'Classroom sheets';
      moreNowEl.textContent = missing.length ? sl + ' \u00b7 ' + missing.length + (missing.length === 1 ? ' word needs a picture' : ' words need pictures') : sl;
    }
  }
  function ensureSrStatus() {
    var n = $('pe-sr-status');
    if (!n && doc && doc.body) { n = doc.createElement('div'); n.id = 'pe-sr-status'; n.className = 'sr-only'; ($('main') || doc.body).appendChild(n); }
    if (n) { n.setAttribute('role', 'status'); n.setAttribute('aria-live', 'polite'); n.setAttribute('aria-atomic', 'true'); }
    return n;
  }
  function announce(msg) { var sr = ensureSrStatus(); if (sr) sr.textContent = String(msg == null ? '' : msg); }
  function prefersReducedMotion() { try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return false; } }
  var cvdOn = !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (doc && doc.documentElement) { if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito'); else doc.documentElement.removeAttribute('data-cvd-palette'); }
    var b = $('pe-cvd-toggle');
    if (b) { b.setAttribute('aria-pressed', cvdOn ? 'true' : 'false'); b.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette'; }
  }
  function toggleCvdPalette() { applyCvdPalette(!cvdOn); announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.'); }
  function wireRovingBar(box, sel) {
    if (!box || box.getAttribute('data-pe-roving') === '1') return;
    box.setAttribute('data-pe-roving', '1');
    box.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var ls = Array.prototype.slice.call(box.querySelectorAll(sel)).filter(function (n) { return !n.hidden && !n.disabled && !(n.closest && n.closest('[hidden]')); });
      if (ls.length < 2) return;
      var idx = ls.indexOf(doc.activeElement); if (idx < 0 && ev.target) idx = ls.indexOf(ev.target); if (idx < 0) return;
      ev.preventDefault();
      var ni = k === 'Home' ? 0 : k === 'End' ? ls.length - 1 : (idx + (k === 'ArrowRight' ? 1 : -1) + ls.length) % ls.length;
      if (ls[ni] && isFn(ls[ni].focus)) ls[ni].focus();
    });
  }
  function say(text) { var msg = text || ''; if (statusEl) statusEl.textContent = msg; if (msg) announce(msg); }

  var STARTERS = (function () {
    var mod = root.AlloPacketWordStarters;
    var map = Object.create(null);
    if (mod && mod.BY_ID && typeof mod.BY_ID === 'object') {
      Object.keys(mod.BY_ID).forEach(function (k) { map[k] = mod.BY_ID[k]; });
    } else if (mod && Array.isArray(mod.LIST)) {
      mod.LIST.forEach(function (set) { if (set && set.id) map[set.id] = set; });
    } else {
      var raw = {
        'short-vowels': ['Short vowels with pictures', 'cat dog sun bed fish frog ship cup'],
        'blends-digraphs': ['Blends and digraphs', 'train cloud plant brush shell whale clock star'],
        'science-math': ['Science and math vocabulary', 'habitat evaporate magnet fraction perimeter symmetry'],
        academic: ['Academic study words', 'observe predict compare pattern evidence solution'],
        'earth-space': ['Earth and space', 'volcano glacier orbit eclipse fossil atmosphere erosion weathering'],
        'civics-geography': ['Civics and geography', 'democracy constitution citizen peninsula equator hemisphere continent climate'],
        'literary-craft': ['Story and poetry craft', 'metaphor simile personification hyperbole alliteration foreshadowing stanza theme'],
      };
      Object.keys(raw).forEach(function (k) { map[k] = { id: k, title: raw[k][0], words: raw[k][1].split(' ').map(function (w) { return { word: w }; }) }; });
    }
    var extraLiteracy = {
      'heart-words': ['Heart Words (irregular high-frequency)', 'the said was from have they what were your come some could would should friend people'],
      'academic-cognates': ['Academic Cognates (multilingual bridges)', 'analyze observe energy evidence habitat organize predict compare structure economy history biology'],
      'multisyllabic-roots': ['Greek & Latin Roots & Affixes', 'aquatic biography chronology predict geography autograph symphony transport interrupt inspect construct telescope'],
    };
    // Use related words to help a student notice a shared part in context.
    var rootExamples = {
      aquatic: ['Living or growing in water.', 'aqua · aquarium', 'A pond is home to aquatic plants.'],
      biography: ['A true account of someone’s life.', 'bio · biology', 'Our class read a biography of a scientist.'],
      chronology: ['The order in which events happened.', 'chron · chronological', 'The timeline shows the chronology of the trip.'],
      predict: ['To say what you think will happen.', 'pre · preview', 'Use the graph to predict next week’s total.'],
      geography: ['The study of places and how people and the land shape each other.', 'geo · geology', 'In geography we mapped rivers and nearby towns.'],
      autograph: ['A signature someone writes by hand.', 'graph · graphic', 'The author wrote an autograph in my book.'],
      symphony: ['A long piece of music written for an orchestra.', 'phon · microphone', 'The orchestra played a symphony.'],
      transport: ['To move people or things from one place to another.', 'port · portable', 'Trucks transport food to the market.'],
      interrupt: ['To stop someone or something briefly.', 'rupt · rupture', 'I wrote down my question so I would not interrupt the speaker.'],
      inspect: ['To look at something closely.', 'spect · spectator', 'Inspect both shapes and count their sides.'],
      construct: ['To build or make something.', 'struct · structure', 'Use a ruler to construct a square.'],
      telescope: ['A tool that makes distant objects appear closer.', 'tele · telephone', 'I saw the Moon’s craters through a telescope.'],
    };
    Object.keys(extraLiteracy).forEach(function (k) {
      if (map[k]) return;
      var entries = extraLiteracy[k][1].split(' ').map(function (w) {
        var info = k === 'multisyllabic-roots' && hasOwn(rootExamples, w) ? rootExamples[w] : null;
        return info ? { word: w, definition: info[0], parts: info[1], example: info[2] } : { word: w };
      });
      map[k] = { id: k, title: extraLiteracy[k][0], words: entries };
    });
    return map;
  })();

  var dictionary = isFn(root.createWordSoundsPhonemeData) ? root.createWordSoundsPhonemeData() : null;
  var wsCore = isFn(root.createWordSoundsCore) ? root.createWordSoundsCore({ phonemes: dictionary }) : null;
  var vocabBank = root.AlloVocabBank || null, symbols = root.AlloModules && root.AlloModules.WordSoundsSymbols ? root.AlloModules.WordSoundsSymbols : null;
  var media = root.AlloVocabMedia || null, myWords = root.AlloPacketMyWords || null;
  var wp = root.AlloModules && root.AlloModules.WordPractice ? root.AlloModules.WordPractice : null;
  var phonemeBank = Object.create(null), symbolPngCache = Object.create(null), controller = null, lastPack = null, lastPackItemsByWord = Object.create(null), pptxPromise = null, symbolsLoadPromise = null, matchRun = 0;

  // On-demand local script loader (strict CSP 'self' allowlist; supports http/https/file).
  var OPTIONAL_PE_LOADS = Object.create(null);
  var OPTIONAL_PE_SCRIPTS = {
    'word_sounds_take_home_loader.js': function () { return root.AlloWordSoundsTakeHome || null; },
    'word_sounds_pronunciations.js': function () { return (root.AlloModules && root.AlloModules.WordSoundsPronunciations) || null; }
  };
  function ensureOptionalPeScript(file) {
    var getter = Object.prototype.hasOwnProperty.call(OPTIONAL_PE_SCRIPTS, file) ? OPTIONAL_PE_SCRIPTS[file] : null;
    if (!getter) return Promise.resolve(null);
    var ready = getter();
    if (ready) return Promise.resolve(ready);
    if (!doc || !doc.head) return Promise.resolve(null);
    if (!OPTIONAL_PE_LOADS[file]) {
      OPTIONAL_PE_LOADS[file] = new Promise(function (resolve) {
        var settled = false;
        var sc = doc.createElement('script');
        function finish() {
          if (settled) return;
          settled = true;
          if (timer && root.clearTimeout) root.clearTimeout(timer);
          sc.onload = sc.onerror = null;
          if (sc.parentNode) sc.parentNode.removeChild(sc);
          var val = getter();
          if (!val) delete OPTIONAL_PE_LOADS[file];
          resolve(val || null);
        }
        var timer = root.setTimeout ? root.setTimeout(finish, 12000) : 0;
        sc.src = file;
        sc.onload = sc.onerror = finish;
        try { doc.head.appendChild(sc); } catch (_) { finish(); }
      });
    }
    return OPTIONAL_PE_LOADS[file];
  }

  function setControllerPack(packConfig) {
    matchRun += 1;
    lastPack = packConfig || null; lastPackItemsByWord = Object.create(null);
    (packConfig && Array.isArray(packConfig.words) ? packConfig.words : []).forEach(function (it) { if (it && it.word) lastPackItemsByWord[String(it.word).toLowerCase()] = it; });
    if (controller && isFn(controller.setPack)) controller.setPack(packConfig);
    syncFindOnlineAndMore(packConfig);
  }
  function safeJsonParse(raw) {
    var h = studioHelpers();
    if (h && isFn(h.safeJsonParse)) return h.safeJsonParse(raw, { throwOnError: true });
    var text = String(raw == null ? '' : raw);
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    return JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  }
  function loadJson(url) {
    if (!isFn(root.fetch)) return Promise.reject(new Error('fetch unavailable'));
    var ctrl = isFn(root.AbortController) ? new root.AbortController() : null, timer = 0;
    return new Promise(function (resolve, reject) {
      timer = isFn(root.setTimeout) ? root.setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (_) {} } reject(new Error(url + ' timed out')); }, 15000) : 0;
      Promise.resolve().then(function () { return ctrl ? root.fetch(url, { signal: ctrl.signal }) : root.fetch(url); }).then(function (res) {
        if (!res || !res.ok) throw new Error(url + ' ' + (res ? res.status : 0));
        return isFn(res.text) ? res.text().then(safeJsonParse) : res.json();
      }).then(function (data) { if (timer && root.clearTimeout) root.clearTimeout(timer); resolve(data); }, function (err) { if (timer && root.clearTimeout) root.clearTimeout(timer); reject(err); });
    });
  }
  function ensurePhonemeClips() {
    return loadJson('audio_bank/phonemes.json').then(function (data) {
      if (!data || typeof data !== 'object') return;
      Object.keys(data).forEach(function (k) { if (typeof data[k] === 'string' && /^data:audio\//i.test(data[k])) phonemeBank[k] = data[k]; });
    }).catch(function () { return null; });
  }
  function ensureVocabBankLoaded() { return (!vocabBank || !isFn(vocabBank.load)) ? Promise.resolve(null) : vocabBank.load().catch(function () { return null; }); }
  function ensureVocabBankFor(wordList) {
    return ensureVocabBankLoaded().then(function () {
      if (!vocabBank || !isFn(vocabBank.ensureForWords) || !isFn(vocabBank.ready) || !vocabBank.ready()) return null;
      var list = (wordList || []).map(function (w) { return String(w && typeof w === 'object' ? w.word : w == null ? '' : w).trim(); }).filter(Boolean);
      if (!list.length) return null;
      var s = null;
      try { s = vocabBank.ensureForWords(list); } catch (_) {}
      return Promise.resolve(s).catch(function () { return null; });
    });
  }
  function ensureSymbolsLoaded() {
    if (!symbols) return Promise.resolve(null);
    if (symbols.ready()) return Promise.resolve(symbols);
    if (!symbolsLoadPromise) {
      symbolsLoadPromise = (media && isFn(media.pictures))
        ? media.pictures(symbols).catch(function () { symbolsLoadPromise = null; return null; })
        : Promise.all((symbols.shards || []).map(function (sh) { return loadJson(sh.url).then(function (d) { symbols.add(d); }); })).then(function () { return symbols; }, function () { symbolsLoadPromise = null; return null; });
    }
    return symbolsLoadPromise;
  }
  if (!isFn(root.getWordShardAudio) && media && isFn(media.clips)) {
    root.getWordShardAudio = function (word) {
      var clean = String(word == null ? '' : word).trim().toLowerCase();
      if (!clean) return Promise.resolve('');
      return ensureOptionalPeScript('word_sounds_take_home_loader.js').then(function (loaded) {
        var activeLoader = loaded || root.AlloWordSoundsTakeHome || null;
        if (!activeLoader) return '';
        return media.clips([clean], activeLoader).then(function (out) { return out && out[clean] ? out[clean] : ''; });
      }).catch(function () { return ''; });
    };
  }
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isAudioUri(u) { return typeof u === 'string' && /^data:audio\//i.test(u); }
  function ensurePptx() {
    if (isFn(root.PptxGenJS)) return Promise.resolve(root.PptxGenJS);
    if (pptxPromise) return pptxPromise;
    pptxPromise = new Promise(function (resolve, reject) {
      if (!doc || !doc.head) { pptxPromise = null; reject(new Error('Document unavailable')); return; }
      var script = doc.createElement('script'), done = false;
      var stop = function (err) {
        if (done) return; done = true;
        if (timer && root.clearTimeout) root.clearTimeout(timer);
        if (err) { try { script.remove(); } catch (_) {} pptxPromise = null; reject(err); } else resolve(root.PptxGenJS);
      };
      var timer = root.setTimeout ? root.setTimeout(function () { stop(new Error('Timed out loading vendor/pptxgenjs-3.12.0.bundle.js.')); }, 20000) : 0;
      script.src = 'vendor/pptxgenjs-3.12.0.bundle.js'; script.async = true;
      script.onload = function () { stop(isFn(root.PptxGenJS) ? null : new Error('Could not start PowerPoint export.')); };
      script.onerror = function () { stop(new Error('Could not load vendor/pptxgenjs-3.12.0.bundle.js.')); };
      doc.head.appendChild(script);
    });
    return pptxPromise;
  }
  function formatPictureCredit(credit, fallback) {
    if (typeof credit === 'string') return credit.trim() || (fallback || '');
    if (credit && typeof credit === 'object' && !Array.isArray(credit)) {
      if (typeof credit.set === 'string' && credit.set.trim()) {
        var sp = ['set', 'author', 'license'].map(function (k) { return typeof credit[k] === 'string' ? credit[k].trim() : ''; }).filter(Boolean);
        if (sp.length) return sp.join(' \u00b7 ');
      }
      if (myWords && isFn(myWords.creditLine)) { var line = myWords.creditLine(credit); if (line) return line; }
      if (credit.own === true) return "The teacher's own picture.";
      var ps = ['title', 'author', 'license', 'source'].map(function (k) { return typeof credit[k] === 'string' ? credit[k].trim() : ''; }).filter(Boolean);
      if (ps.length) return ps.join(' \u00b7 ');
    }
    return fallback || '';
  }
  function applyPictureRecord(rec, src, alt, creditObjOrStr, fallbackCredit) {
    var ct = formatPictureCredit(creditObjOrStr, fallbackCredit);
    rec.image = src; rec.imageAlt = alt; rec.imageCredit = ct;
    rec.picture = { src: src, alt: alt, decorative: false, credit: ct };
    if (creditObjOrStr && typeof creditObjOrStr === 'object' && !Array.isArray(creditObjOrStr)) rec.imageAttribution = creditObjOrStr;
    else if (ct) rec.imageAttribution = { set: ct };
  }
  function clearPictureRecord(rec) { delete rec.image; delete rec.imageAlt; delete rec.imageAttribution; delete rec.imageCredit; delete rec.picture; }
  function creditForSet(setName) {
    if (setName === 'diagram') return { set: 'AlloFlow Curriculum Diagram', license: 'Built-in curriculum diagram' };
    if (symbols && symbols.credits && symbols.credits[setName]) return symbols.credits[setName];
    return setName === 'openmoji' ? { set: 'OpenMoji', license: 'CC BY-SA 4.0' } : { set: 'Mulberry Symbols', author: 'Steve Lee', license: 'CC BY-SA 4.0' };
  }
  function resolveEntry(word) {
    var raw = String(word == null ? '' : word).trim();
    if (!raw) return null;
    var key = raw.toLowerCase(), out = {};
    if (vocabBank && vocabBank.ready && vocabBank.ready()) {
      var senses = isFn(vocabBank.senses) ? vocabBank.senses(raw) : [];
      if ((!senses || !senses.length) && isFn(vocabBank.head)) { var hw = vocabBank.head(raw); if (hw) senses = vocabBank.senses(hw); }
      if (senses && senses.length) { out.definition = senses[0].def || ''; out.example = senses[0].example || ''; }
    }
    if (wsCore && isFn(wsCore.dictionarySounds)) {
      var dict = wsCore.dictionarySounds(key);
      if (dict && Array.isArray(dict.sounds) && dict.sounds.length) {
        var an = isFn(wsCore.soundAnalysis) ? wsCore.soundAnalysis(key, dict.sounds) : null;
        out.phonemes = (an && Array.isArray(an.chunks) && an.chunks.length)
          ? an.chunks.map(function (c, i) { return { label: c.text || dict.sounds[i] || '', soundKey: c.soundKey || dict.sounds[i] || '' }; })
          : dict.sounds.map(function (s) { return { label: s, soundKey: s }; });
      }
    }
    if (symbolPngCache[key] && symbolPngCache[key].none === true) out.pictureNone = true;
    else if (symbolPngCache[key] && symbolPngCache[key].src) applyPictureRecord(out, symbolPngCache[key].src, symbolPngCache[key].alt, symbolPngCache[key].credit, '');
    return out;
  }
  function searchSymbols(query) {
    var matcher = root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher);
    if (matcher && isFn(matcher.searchSymbols)) {
      return ensureSymbolsLoaded().catch(function () { return null; }).then(function () {
        return matcher.searchSymbols(query, { symbols: symbols, creditForSet: creditForSet, preferDiagrams: true, allowOnlineGlobalSymbols: false, limit: 24 });
      });
    }
    if (!symbols) return Promise.resolve([]);
    return ensureSymbolsLoaded().then(function () {
      if (!symbols || !isFn(symbols.words)) return [];
      var q = String(query || '').trim().toLowerCase(), hits = [], words = symbols.words();
      for (var i = 0; i < words.length && hits.length < 24; i++) {
        var w = words[i], entry = symbols.get(w);
        if (!entry || !entry.svg) continue;
        var label = String(entry.label || w).toLowerCase();
        if (q && w.toLowerCase().indexOf(q) < 0 && label.indexOf(q) < 0) continue;
        hits.push({ word: w, label: entry.label || w, svg: entry.svg, set: entry.set, credit: creditForSet(entry.set) });
      }
      return hits;
    });
  }
  function enrichItems(title, rawWords) {
    return (rawWords || []).map(function (item) {
      var rec = typeof item === 'string' ? { word: item } : Object.assign({}, item), enr = resolveEntry(rec.word);
      if (enr) {
        if (!rec.definition && enr.definition) rec.definition = enr.definition;
        if (!rec.example && enr.example) rec.example = enr.example;
        if ((!rec.phonemes || !rec.phonemes.length) && enr.phonemes) rec.phonemes = enr.phonemes;
        if (rec.pictureNone || enr.pictureNone) { clearPictureRecord(rec); rec.pictureNone = true; return rec; }
        if (!(rec.image || (rec.picture && rec.picture.src) || (typeof rec.picture === 'string' && rec.picture)) && enr.image) {
          applyPictureRecord(rec, enr.image, enr.imageAlt || rec.word, enr.imageAttribution || enr.imageCredit, '');
        }
      }
      return rec;
    });
  }
  var sourceLoadRun = 0;
  function applyStarter(id) {
    var starter = hasOwn(STARTERS, id) ? STARTERS[id] : null;
    if (!starter || !controller) return;
    sourceLoadRun++;
    var words = enrichItems(starter.title, starter.words);
    setControllerPack({ title: starter.title, language: 'en', words: words, options: { mode: 'vocabulary', includePictures: true } });
    syncWordSource('starter:' + id);
    say('Loaded "' + starter.title + '" (' + words.length + ' words).');
    matchBuiltInPictures({ quiet: true });
  }
  function currentHostTitle() {
    var input = host && host.querySelector('.awp-grid .awp-fields input:not([type="file"])');
    return (input && input.value.trim()) || 'Word Fluency Pop-Up';
  }
  function currentHostWords() {
    var area = host && host.querySelector('.awp-grid .awp-fields textarea');
    return (!area || !area.value) ? [] : area.value.split(/[\r\n,]+/).map(function (w) { return w.trim(); }).filter(Boolean);
  }
  function mergeMyWordsEntries(wordsList) {
    return (!myWords || !isFn(myWords.getMany) || !wordsList.length) ? Promise.resolve({}) : myWords.getMany(wordsList).catch(function () { return {}; });
  }
  function matchBuiltInPictures(opts) {
    var quiet = !!(opts && opts.quiet), matcher = root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher);
    if ((!symbols && !(matcher && isFn(matcher.matchWord))) || !wp || !isFn(wp.rasterizeImage) || !controller) { if (!quiet) say('Built-in picture matching is unavailable here.'); return Promise.resolve(); }
    var list = currentHostWords();
    if (!list.length) { if (!quiet) say('Type at least one word below before matching pictures.'); return Promise.resolve(); }
    var mine = ++matchRun;
    var listKey = list.join('\n').toLowerCase();
    if (!quiet) say('Loading built-in pictures...');
    return Promise.all([ensureSymbolsLoaded().catch(function () { return null; }), ensureVocabBankFor(list), mergeMyWordsEntries(list)]).then(function (results) {
      if (mine !== matchRun) return;
      var savedByWord = results[2] || {}, matched = 0;
      return Promise.all(list.map(function (word) {
        var key = word.toLowerCase(), saved = savedByWord[word] || savedByWord[key];
        if (saved && saved.picture && saved.picture.none === true) { symbolPngCache[key] = { none: true }; return null; }
        if (symbolPngCache[key] && symbolPngCache[key].none === true) delete symbolPngCache[key];
        if (saved && saved.picture && isAllowedCustomPicture(saved.picture.dataUri)) {
          symbolPngCache[key] = { src: saved.picture.dataUri, alt: word, credit: formatPictureCredit(saved.picture.credit, 'Saved in My words') };
          matched++; return null;
        }
        var fresh = resolveEntry(word), existing = lastPackItemsByWord[key] || fresh, defForMatch = (existing && existing.definition) || (fresh && fresh.definition) || '';
        var match = matcher && isFn(matcher.matchWord) ? matcher.matchWord({ word: word, definition: defForMatch }, { symbols: symbols, creditForSet: creditForSet, preferDiagrams: true }) : null;
        var entry = match && match.svg ? match : (symbols && isFn(symbols.get) ? (symbols.get(key) || (vocabBank && vocabBank.head ? symbols.get(vocabBank.head(key)) : null)) : null);
        if (!entry || !entry.svg) return null;
        return wp.rasterizeImage(entry.svg, doc).then(function (png) {
          if (!png) return;
          symbolPngCache[key] = { src: png, alt: (match && match.alt) || entry.label || word, credit: (match && match.credit) || creditForSet(entry.set) };
          matched++;
        }).catch(function () { return null; });
      })).then(function () {
        if (mine !== matchRun) return;
        if (currentHostWords().join('\n').toLowerCase() !== listKey) return;
        var existingPack = isFn(controller.getPack) ? controller.getPack() : lastPack, byWord = Object.create(null);
        ((existingPack && (Array.isArray(existingPack.items) ? existingPack.items : existingPack.words)) || []).forEach(function (it) { if (it && it.word) byWord[String(it.word).toLowerCase()] = it; });
        var words = list.map(function (word) {
          var k = word.toLowerCase(), prev = byWord[k] || lastPackItemsByWord[k], saved = savedByWord[word] || savedByWord[k];
          var rec = prev ? Object.assign({}, prev, { word: word }) : { word: word };
          // Picture matching returns fresh editor rows without the word-part cue.
          var source = lastPackItemsByWord[k];
          if (source && !rec.parts) rec.parts = source.parts || source.wordParts || source.cognate || '';
          if (saved && saved.clip && isAudioUri(saved.clip.dataUri) && !rec.wordAudio) rec.wordAudio = saved.clip.dataUri;
          if (saved && saved.sounds && Array.isArray(saved.sounds.sounds) && (!rec.phonemes || !rec.phonemes.length)) rec.phonemes = saved.sounds.sounds;
          if (saved && saved.picture && saved.picture.none === true) { clearPictureRecord(rec); rec.pictureNone = true; }
          else {
            delete rec.pictureNone;
            if (saved && saved.picture && isAllowedCustomPicture(saved.picture.dataUri) && !rec.image && !(rec.picture && rec.picture.src)) applyPictureRecord(rec, saved.picture.dataUri, word, saved.picture.credit, 'Saved in My words');
          }
          return rec;
        });
        var prevMeta = lastPack || existingPack || {};
        var prevOpts = prevMeta.options && typeof prevMeta.options === 'object' ? prevMeta.options : {};
        var nextOpts = Object.assign({}, prevOpts, { mode: 'vocabulary', includePictures: true });
        var nextPack = { title: currentHostTitle(), language: 'en', words: enrichItems(currentHostTitle(), words), options: nextOpts };
        if (prevMeta.packetMode) nextPack.packetMode = prevMeta.packetMode;
        if (prevMeta.bilingualGlossary) nextPack.bilingualGlossary = prevMeta.bilingualGlossary;
        if (prevMeta.homeLanguages) nextPack.homeLanguages = prevMeta.homeLanguages;
        setControllerPack(nextPack);
        if (!quiet) say(matched ? ('Matched ' + matched + ' of ' + list.length + ' words to built-in pictures.') : 'No built-in symbol matched those words. Use Import images below to add your own.');
      });
    });
  }

  function svgRefusalFallback(svg) {
    var t = typeof svg === 'string' ? svg : '';
    if (!/^\s*<svg[\s>]/i.test(t) || !/<\/svg>\s*$/i.test(t)) return 'not an SVG drawing';
    if (t.length > 300000 || t.indexOf('\\') >= 0) return 'invalid drawing';
    if (/<!(?:doctype|entity)/i.test(t) || /<\?(?!xml\s)/i.test(t)) return 'declaration';
    var p = t.replace(/&#x([0-9a-f]+);?/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16) & 0xFFFF); })
      .replace(/&#(\d+);?/g, function (_, d) { return String.fromCharCode(Number(d) & 0xFFFF); })
      .replace(/&(colon|newline|tab);/gi, function (_, n) { return n.toLowerCase() === 'colon' ? ':' : ''; });
    if (/<\s*(?:[\w-]+:)?(?:script|foreignObject|iframe|embed|object|audio|video|animate\w*|set|handler|listener)\b/i.test(p)) return 'active element';
    if (/[\s"'\/]on[a-z]+\s*=/i.test(p) || /(?:java|vb|live)script:/i.test(p.replace(/[\x00-\x20]+/g, '')) || /xml:base\s*=/i.test(p) || /[\s"'\/]src\s*=/i.test(p)) return 'active attribute';
    var m, re1 = /(?:[\s"'\/])(?:[\w-]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi, re2 = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((m = re1.exec(p))) if (String(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3] || '').replace(/[\x00-\x20]+/g, '').charAt(0) !== '#') return 'external link';
    while ((m = re2.exec(p))) if (String(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3] || '').replace(/[\x00-\x20]+/g, '').charAt(0) !== '#') return 'external url';
    return /@import|@font-face|@namespace|expression\s*\(/i.test(p) ? 'disallowed style' : '';
  }
  function isAllowedCustomPicture(uri) {
    if (typeof uri !== 'string' || uri.length > 450000) return false;
    var m = /^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i.exec(uri);
    if (!m) return false;
    if (m[1].toLowerCase() !== 'svg+xml') return true;
    var s = '';
    try {
      var bin = root.atob(m[2]);
      if (isFn(root.TextDecoder)) { try { var b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); s = new root.TextDecoder('utf-8').decode(b); } catch (_) { s = bin; } } else s = bin;
    } catch (_) { return false; }
    return !((myWords && isFn(myWords.svgRefusal)) ? myWords.svgRefusal : svgRefusalFallback)(s);
  }
  var BI_RE = /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/;
  function cleanPresentGlossary(raw) {
    var out = Object.create(null);
    var isProto = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
    var addPair = function (map, seg) {
      var m = /^([a-z]{2,3}(?:[-_][a-z0-9]{2,8})?)\s*[:=]\s*(.+)$/i.exec(String(seg || '').trim());
      var code = m ? m[1].toLowerCase().split(/[-_]/)[0] : '';
      if (m && BI_RE.test(code)) { var val = m[2].trim().slice(0, 180); if (val) map[code] = val; }
    };
    if (typeof raw === 'string' && raw.trim()) {
      raw.split(/\r?\n/).forEach(function (line) {
        var trimmed = line.trim();
        if (!trimmed) return;
        var term = '', map = Object.create(null);
        if (trimmed.indexOf('|') > 0) {
          var cols = trimmed.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
          if (cols.length < 2) return;
          term = cols[0].slice(0, 80).trim();
          cols.slice(1).forEach(function (pair) { addPair(map, pair); });
        } else {
          var idx = trimmed.indexOf(':');
          if (idx <= 0) return;
          term = trimmed.slice(0, idx).trim().slice(0, 80).trim();
          trimmed.slice(idx + 1).split(/[;,]+/).forEach(function (seg) { addPair(map, seg); });
        }
        if (term && !isProto(term) && Object.keys(map).length) out[term] = map;
      });
      return out;
    }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 80).forEach(function (rawTerm) {
      var term = rawTerm && !isProto(rawTerm) ? String(rawTerm).trim().slice(0, 80).trim() : '';
      var map = term && !isProto(term) ? raw[rawTerm] : null;
      if (!map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = Object.create(null);
      Object.keys(map).forEach(function (code) {
        var c = code && !isProto(code) ? String(code).trim().toLowerCase().split(/[-_]/)[0] : '';
        if (c && !isProto(c) && BI_RE.test(c) && typeof map[code] === 'string' && map[code].trim()) kept[c] = map[code].trim().slice(0, 180);
      });
      if (Object.keys(kept).length) out[term] = kept;
    });
    return out;
  }
  function cleanPresentLangs(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null), out = [];
    raw.forEach(function (code) {
      var c = String(code || '').trim().toLowerCase().split(/[-_]/)[0];
      if (BI_RE.test(c) && !seen[c]) { seen[c] = true; out.push(c); }
    });
    return out;
  }
  function glossaryListItems(glossary, homeLanguages) {
    var gloss = cleanPresentGlossary(glossary), terms = Object.keys(gloss);
    if (!terms.length) return [];
    var langs = cleanPresentLangs(homeLanguages), esc = escHtml, items = [];
    terms.forEach(function (term) {
      var map = gloss[term], codes = langs.length ? langs.filter(function (c) { return !!map[c]; }) : Object.keys(map);
      if (!codes.length) codes = Object.keys(map);
      if (!codes.length) return;
      var vals = codes.map(function (c) {
        var rtl = /^(ar|fa|ps|ur)$/.test(c) ? ' dir="rtl"' : '';
        return '<span lang="' + esc(c) + '"' + rtl + '>' + esc(map[c]) + '</span>';
      }).join(' / ');
      items.push('<li class="paper-glossary-item"><strong>' + esc(term) + '</strong> \u2014 ' + vals + '</li>');
    });
    return items;
  }
  function injectPresentGlossaryHtml(rawHtml, glossary, homeLanguages) {
    var html = String(rawHtml || '');
    if (!html || html.indexOf('data-paper-glossary="1"') >= 0) return html;
    var items = glossaryListItems(glossary, homeLanguages);
    if (!items.length) return html;
    var glossCss = '.paper-glossary{margin:12px 0;padding:10px 12px;border:1.5px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}'
      + '.paper-glossary-head{margin:0 0 6px;font-size:14px;font-weight:700;color:#000000}'
      + '.paper-glossary-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 16px;font-size:13px}'
      + '.paper-glossary-item{break-inside:avoid;page-break-inside:avoid}';
    var box = '<aside class="paper-glossary" data-paper-glossary="1" aria-label="Key vocabulary bilingual glossary">'
      + '<p class="paper-glossary-head">Key Vocabulary / Bilingual Glossary</p>'
      + '<ul class="paper-glossary-grid">' + items.join('') + '</ul></aside>';
    var out = html;
    var styleEnd = out.indexOf('</style>');
    if (styleEnd >= 0) out = out.slice(0, styleEnd) + '\n' + glossCss + '\n' + out.slice(styleEnd);
    var headEnd = out.indexOf('</header>');
    if (headEnd >= 0) out = out.slice(0, headEnd + 9) + '\n' + box + '\n' + out.slice(headEnd + 9);
    else {
      var bodyEnd = out.lastIndexOf('</body>');
      out = bodyEnd >= 0 ? (out.slice(0, bodyEnd) + '\n' + box + '\n' + out.slice(bodyEnd)) : (out + '\n' + box);
    }
    return out;
  }
  function injectPresentWorkedExamplesHtml(html, examples) {
    if (typeof html !== 'string' || !html || html.indexOf('data-paper-examples="1"') >= 0) return html;
    var list = (Array.isArray(examples) ? examples : []).filter(function (ex) { return ex && ex.text; }).slice(0, 3);
    if (!list.length) return html;
    var esc = escHtml;
    var exCss = '.paper-examples{margin:10px 0 12px;padding:9px 12px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}'
      + '.paper-examples-head{margin:0 0 5px;font-size:13.5px;font-weight:700;color:#000000}'
      + '.paper-examples-list{margin:0;padding-left:18px;font-size:13px;line-height:1.4}'
      + '.paper-examples-item{margin:2px 0;break-inside:avoid}';
    var box = '<aside class="paper-examples" data-paper-examples="1" aria-label="Worked example reference">'
      + '<p class="paper-examples-head">Worked Example Reference (Practice)</p>'
      + '<ul class="paper-examples-list">'
      + list.map(function (ex) { return '<li class="paper-examples-item"><strong>' + esc(ex.label || 'Strategy') + ':</strong> ' + esc(ex.text) + '</li>'; }).join('')
      + '</ul></aside>';
    var out = html;
    var styleEnd = out.indexOf('</style>');
    if (styleEnd >= 0) out = out.slice(0, styleEnd) + '\n' + exCss + '\n' + out.slice(styleEnd);
    var glossEnd = out.indexOf('</aside>');
    var headEnd = out.indexOf('</header>');
    if (glossEnd >= 0 && out.indexOf('data-paper-glossary="1"') >= 0 && glossEnd > out.indexOf('data-paper-glossary="1"')) {
      out = out.slice(0, glossEnd + 8) + '\n' + box + '\n' + out.slice(glossEnd + 8);
    } else if (headEnd >= 0) {
      out = out.slice(0, headEnd + 9) + '\n' + box + '\n' + out.slice(headEnd + 9);
    } else {
      var bodyEnd = out.lastIndexOf('</body>');
      out = bodyEnd >= 0 ? (out.slice(0, bodyEnd) + '\n' + box + '\n' + out.slice(bodyEnd)) : (out + '\n' + box);
    }
    return out;
  }
  function readLocalJson(key) {
    try { var st = root.localStorage, raw = st && isFn(st.getItem) ? st.getItem(key) : null; return raw ? safeJsonParse(raw) : null; } catch (_) { return null; }
  }
  function readVocabMakerSaved() {
    var saved = (root.AlloPacketTeacherDrafts && root.AlloPacketTeacherDrafts.selectedList('vocab')) || readLocalJson('alloflow-packets-vocab/1');
    if (!saved || typeof saved !== 'object') return null;
    var edits = saved.edits || readLocalJson('alloflow-packets-vocab-edits/1');
    var rawWords = Array.isArray(saved.words) ? saved.words.map(function (it) { return it && typeof it === 'object' ? String(it.word || '').trim() : String(it == null ? '' : it).trim(); }) : String(saved.words == null ? '' : saved.words).split(/[\r\n,;]+/).map(function (w) { return w.trim(); });
    var we = edits && edits.words && typeof edits.words === 'object' ? edits.words : {}, se = edits && edits.senses && typeof edits.senses === 'object' ? edits.senses : {};
    var seen = Object.create(null), items = [], vbr = !!(vocabBank && isFn(vocabBank.ready) && vocabBank.ready() && isFn(vocabBank.senses));
    rawWords.forEach(function (word) {
      if (!word) return;
      var k = word.toLowerCase(); if (seen[k]) return; seen[k] = true;
      var wE = (hasOwn(we, k) ? we[k] : null) || (hasOwn(we, word) ? we[word] : null), sn = vbr ? (vocabBank.senses(word) || []) : [];
      if ((!sn || !sn.length) && vbr && isFn(vocabBank.head)) { var hw = vocabBank.head(word); if (hw) sn = vocabBank.senses(hw) || []; }
      var ch = null;
      if (sn.length) { if (wE && wE.sense) { for (var i = 0; i < sn.length; i++) if (sn[i] && sn[i].id === wE.sense) { ch = sn[i]; break; } } if (!ch) ch = sn[0]; }
      var sid = (ch && ch.id) || (wE && wE.sense) || '', sE = sid && hasOwn(se, sid) ? se[sid] : null;
      var def = (wE && wE.def) || (sE && sE.def) || (ch && ch.def) || '', ex = (wE && wE.example) || (sE && sE.example) || (ch && ch.example) || '', rec = { word: word };
      if (def) rec.definition = String(def);
      if (ex) rec.example = String(ex);
      var cu = wE && wE.customPicture ? (typeof wE.customPicture === 'string' ? wE.customPicture : wE.customPicture.dataUri) : '';
      if (typeof cu === 'string' && isAllowedCustomPicture(cu)) applyPictureRecord(rec, cu, word, 'Added in Vocabulary maker', 'Added in Vocabulary maker');
      items.push(rec);
    });
    var isCheck = saved.mode === 'check' || saved.mode === 'probe';
    var savedGloss = isCheck ? {} : cleanPresentGlossary(saved.bilingualGlossary || saved.glossaryText);
    var savedLangs = cleanPresentLangs(saved.homeLanguages);
    return items.length ? {
      title: (saved.title && String(saved.title).trim()) || 'Vocabulary packet words',
      words: items,
      packetMode: isCheck ? 'check' : 'practice',
      bilingualGlossary: Object.keys(savedGloss).length ? savedGloss : undefined,
      homeLanguages: savedLangs.length ? savedLangs : undefined,
    } : null;
  }
  function applyVocabMakerWords(opts) {
    var quiet = !!(opts && opts.quiet);
    var myRun = ++sourceLoadRun;
    return ensureVocabBankLoaded().then(function () {
      if (myRun !== sourceLoadRun) return false;
      var f = readVocabMakerSaved();
      return ensureVocabBankFor(f && f.words ? f.words : []);
    }).then(function () {
      if (myRun !== sourceLoadRun) return false;
      var data = readVocabMakerSaved();
      if (!data || !data.words || !data.words.length) { if (!quiet) say('No saved Vocabulary maker words found in this browser yet.'); return false; }
      var enriched = enrichItems(data.title, data.words);
      setControllerPack({
        title: data.title,
        language: 'en',
        words: enriched,
        packetMode: data.packetMode || 'practice',
        bilingualGlossary: data.bilingualGlossary,
        homeLanguages: data.homeLanguages,
        options: { mode: 'vocabulary', packetMode: data.packetMode || 'practice', includePictures: true, bilingualGlossary: data.bilingualGlossary, homeLanguages: data.homeLanguages },
      });
      syncWordSource('saved:vocab'); say('Loaded ' + enriched.length + ' words from Vocabulary maker.');
      return matchBuiltInPictures({ quiet: true }).then(function () { return myRun === sourceLoadRun; });
    });
  }
  function readWordSoundsMakerSaved() {
    var saved = (root.AlloPacketTeacherDrafts && root.AlloPacketTeacherDrafts.selectedList('make')) || readLocalJson('alloflow-packets-maker/1');
    if (!saved || typeof saved !== 'object') return null;
    var raw = Array.isArray(saved.words) && saved.words.length ? saved.words : (saved.mode === 'own' ? String(saved.own || '').split(/[\s,;]+/) : (Array.isArray(saved.chosen) ? saved.chosen : []));
    var seen = Object.create(null), items = [];
    (raw || []).forEach(function (w) { var wd = String(w == null ? '' : w).trim().toLowerCase(); if (wd && !seen[wd]) { seen[wd] = true; items.push({ word: wd }); } });
    if (!items.length) return null;
    var isCheck = saved.helpMode === 'check' || saved.mode === 'check' || saved.mode === 'probe';
    var wsGloss = isCheck ? {} : cleanPresentGlossary(saved.bilingualGlossary || saved.glossaryText);
    var wsLangs = cleanPresentLangs(saved.homeLanguages);
    return {
      title: (typeof saved.title === 'string' ? saved.title.trim().slice(0, 80) : '') || 'Word Sounds packet words',
      words: items,
      packetMode: isCheck ? 'check' : 'practice',
      activities: Array.isArray(saved.activities) && saved.activities.length ? saved.activities.slice() : null,
      tracing: saved.tracing || 'both',
      bilingualGlossary: Object.keys(wsGloss).length ? wsGloss : undefined,
      homeLanguages: wsLangs.length ? wsLangs : undefined,
    };
  }
  function applyWordSoundsMakerWords(opts) {
    var quiet = !!(opts && opts.quiet);
    var myRun = ++sourceLoadRun;
    return ensureVocabBankLoaded().then(function () {
      if (myRun !== sourceLoadRun) return false;
      var f = readWordSoundsMakerSaved();
      return ensureVocabBankFor(f && f.words ? f.words : []);
    }).then(function () {
      if (myRun !== sourceLoadRun) return false;
      var data = readWordSoundsMakerSaved();
      if (!data || !data.words || !data.words.length) { if (!quiet) say('No saved phonics and sound maker words found in this browser yet.'); return false; }
      return mergeMyWordsEntries(data.words.map(function (w) { return w.word; })).then(function (savedByWord) {
        if (myRun !== sourceLoadRun) return false;
        var list = data.words.map(function (item) {
          var e = (savedByWord && (savedByWord[item.word] || savedByWord[item.word.toLowerCase()])) || null, rec = { word: item.word };
          if (e && e.sounds && Array.isArray(e.sounds.sounds)) rec.phonemes = e.sounds.sounds;
          if (e && e.clip && isAudioUri(e.clip.dataUri)) rec.wordAudio = e.clip.dataUri;
          if (e && e.picture && e.picture.none === true) { symbolPngCache[item.word.toLowerCase()] = { none: true }; rec.pictureNone = true; }
          else if (e && e.picture && isAllowedCustomPicture(e.picture.dataUri)) applyPictureRecord(rec, e.picture.dataUri, item.word, e.picture.credit, 'Saved in My words');
          return rec;
        });
        var enriched = enrichItems(data.title, list);
        setControllerPack({
          title: data.title,
          language: 'en',
          words: enriched,
          packetMode: data.packetMode || 'practice',
          bilingualGlossary: data.bilingualGlossary,
          homeLanguages: data.homeLanguages,
          options: { mode: 'vocabulary', packetMode: data.packetMode || 'practice', includePictures: true, wsActivities: data.activities || null, wsTracing: data.tracing || 'both', bilingualGlossary: data.bilingualGlossary, homeLanguages: data.homeLanguages },
        });
        syncWordSource('saved:word-sounds'); say('Loaded ' + enriched.length + ' words from the phonics and sound maker.');
        return matchBuiltInPictures({ quiet: true }).then(function () { return myRun === sourceLoadRun; });
      });
    });
  }

  function isPresentCheckMode(pack, extraOpts) {
    var m = (extraOpts && (extraOpts.packetMode || extraOpts.mode))
      || (pack && (pack.packetMode || pack.checkMode))
      || (pack && pack.options && (pack.options.packetMode || pack.options.checkMode))
      || '';
    if (m === 'check' || m === 'probe' || m === true) return true;
    if (pack && (pack.mode === 'check' || pack.mode === 'probe')) return true;
    return false;
  }
  function activePack(packArg) {
    if (packArg) return packArg;
    var live = controller && isFn(controller.getPack) ? controller.getPack() : null;
    if (live && lastPack) {
      var merged = Object.assign({}, live);
      if (merged.packetMode == null && lastPack.packetMode) merged.packetMode = lastPack.packetMode;
      if (merged.bilingualGlossary == null && lastPack.bilingualGlossary) merged.bilingualGlossary = lastPack.bilingualGlossary;
      if (merged.homeLanguages == null && lastPack.homeLanguages) merged.homeLanguages = lastPack.homeLanguages;
      return merged;
    }
    return live || lastPack || { title: 'Word Cards', words: [] };
  }
  function packItemsOf(pack) { return enrichItems((pack && pack.title) || 'Word Cards', (pack && (Array.isArray(pack.items) ? pack.items : pack.words)) || []); }
  // Print and Word use the same rows. Check files keep only the prompt word.
  function studyCardRows(items, blank, pack) {
    return items.filter(function (item) {
      return item && String(item.word || '').trim();
    }).map(function (item) {
      var word = String(item.word).trim();
      if (blank) return { word: word };
      // The word editor retains definitions and examples but omits the source word parts.
      var source = lastPack && pack.title === lastPack.title && lastPackItemsByWord[word.toLowerCase()];
      return {
        word: word,
        def: item.definition || item.meaning || item.def || '',
        parts: item.parts || item.wordParts || item.cognate || (source && (source.parts || source.wordParts || source.cognate)) || '',
        example: item.example || item.sentence || '',
      };
    });
  }
  function sheetReadingOpts() { return { syllables: !!($('pe-opt-syllables') && $('pe-opt-syllables').checked), bold: !!($('pe-opt-bold') && $('pe-opt-bold').checked) }; }
  function sheetInput(packArg, fallbackTitle) { var p = activePack(packArg), items = packItemsOf(p), o = p.options || {}; return [{ title: String(p.title || fallbackTitle), language: p.language || 'en', items: items, words: items, options: o }, o]; }
  function bSheet(p, t, m) { var a = sheetInput(p, t); return root.AlloWordPracticeMedia[m](a[0], a[1]); }
  var PRESENT_BI_DIRS = {
    es: { dir: 'ltr', heading: 'Instrucciones (Espa\u00f1ol)', text: 'Sigue cada secci\u00f3n en orden, escribe tus respuestas con claridad y marca cada casilla al terminar.' },
    fr: { dir: 'ltr', heading: 'Consignes (Fran\u00e7ais)', text: 'Suis chaque section dans l\u2019ordre, \u00e9cris tes r\u00e9ponses proprement et coche chaque case au fur et \u00e0 mesure.' },
    zh: { dir: 'ltr', heading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u5b8c\u6210\u6bcf\u4e2a\u90e8\u5206\uff0c\u5de5\u6574\u5199\u51fa\u7b54\u6848\uff0c\u5e76\u5728\u5b8c\u6210\u540e\u52fe\u9009\u5bf9\u5e94\u65b9\u6846\u3002' },
    ar: { dir: 'rtl', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u062a\u0651\u0628\u0639 \u0643\u0644 \u0642\u0633\u0645 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628\u060c \u0648\u0627\u0643\u062a\u0628 \u0625\u062c\u0627\u0628\u0627\u062a\u0643 \u0628\u062e\u0637 \u0645\u0631\u062a\u0628\u060c \u0648\u0636\u0639 \u0639\u0644\u0627\u0645\u0629 \u0641\u064a \u0643\u0644 \u0645\u0631\u0628\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0646\u062a\u0647\u0627\u0621.' },
    vi: { dir: 'ltr', heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'L\u00e0m t\u1eebng ph\u1ea7n theo th\u1ee9 t\u1ef1, vi\u1ebft c\u00e2u tr\u1ea3 l\u1eddi g\u1ecdn g\u00e0ng v\u00e0 \u0111\u00e1nh d\u1ea5u v\u00e0o m\u1ed7i \u00f4 khi ho\u00e0n th\u00e0nh.' },
    pt: { dir: 'ltr', heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Siga cada se\u00e7\u00e3o em ordem, escreva suas respostas com capricho e marque cada quadro ao terminar.' },
    so: { dir: 'ltr', heading: 'Tilmaamaha (Soomaali)', text: 'Qayb kasta siday u kala horreeyaan u raac, jawaabahaaga si nadiif ah u qor, oo sax sanduuq kasta marka aad dhammayso.' },
    ht: { dir: 'ltr', heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Swiv chak seksyon nan l\u00f2d, ekri repons ou yo pw\u00f2p, epi tcheke chak kare pandan ou ap fini.' },
    sw: { dir: 'ltr', heading: 'Maelekezo (Kiswahili)', text: 'Fuata kila sehemu kwa mpangilio, andika majibu yako kwa unadhifu, na weka alama kwenye kila kisanduku ukimaliza.' },
    fa: { dir: 'rtl', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0628\u062e\u0634 \u0631\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0627\u0646\u062c\u0627\u0645 \u062f\u0647\u06cc\u062f\u060c \u067e\u0627\u0633\u062e\u200c\u0647\u0627\u06cc \u062e\u0648\u062f \u0631\u0627 \u062e\u0648\u0627\u0646\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f \u0648 \u067e\u0633 \u0627\u0632 \u067e\u0627\u06cc\u0627\u0646 \u0647\u0631 \u0642\u0633\u0645\u062a \u0622\u0646 \u0631\u0627 \u062a\u06cc\u06a9 \u0628\u0632\u0646\u06cc\u062f.' },
    ln: { dir: 'ltr', heading: 'Malako (Ling\u00e1la)', text: 'Land\u00e1 eteni mokomoko na mol\u0254ng\u0254, kom\u00e1 biyano na yo polele, mpe ty\u00e1 elembo na kare mokomoko soki osilisi yango.' },
    rw: { dir: 'ltr', heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kurikiza buri gice ukurikije uko bikurikirana, wandike ibisubizo byawe neza, kandi ushyire akamenyetso muri buri gasanduku urangije.' },
    rn: { dir: 'ltr', heading: 'Amabwirizwa (Ikirundi)', text: 'Kurikiza igice cose ukurikije urutonde, wandike inyishu zawe neza, kandi ushire akamenyetso mu gasandugu kose uhejeje.' },
    ps: { dir: 'rtl', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u062a\u0631\u0633\u0631\u0647 \u06a9\u0693\u0626\u060c \u062e\u067e\u0644 \u0681\u0648\u0627\u0628\u0648\u0646\u0647 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u0648\u0644\u06cc\u06a9\u0626\u060c \u0627\u0648 \u06a9\u0644\u0647 \u0686\u06d0 \u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626\u060c \u062e\u0627\u0646\u0647 \u06cc\u06d0 \u0646\u069a\u0647 \u06a9\u0693\u0626.' },
    uk: { dir: 'ltr', heading: "Вказівки (Українська)", text: "Виконуй кожен розділ по порядку, охайно записуй відповіді та позначай клітинки після завершення." },
    ru: { dir: 'ltr', heading: "Инструкции (Русский)", text: "Выполняй каждый раздел по порядку, аккуратно записывай ответы и отмечай выполненные пункты." },
    hi: { dir: 'ltr', heading: "निर्देश (हिन्दी)", text: "हर भाग को क्रम से पूरा करो, अपने उत्तर साफ़-साफ़ लिखो और पूरा होने पर हर बॉक्स पर निशान लगाओ।" },
    bn: { dir: 'ltr', heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি অংশ ক্রম অনুযায়ী সম্পন্ন করো, পরিষ্কার করে উত্তর লেখো এবং শেষ হলে প্রতিটি ঘরে চিহ্ন দাও।" },
    ur: { dir: 'rtl', heading: "ہدایات (اردو)", text: "ہر حصہ ترتیب سے مکمل کرو، اپنے جوابات صفائی سے لکھو اور مکمل ہونے پر ہر خانے پر نشان لگاؤ۔" },
    ne: { dir: 'ltr', heading: "निर्देशन (नेपाली)", text: "हरेक खण्ड क्रमशः पूरा गर, उत्तर सफासँग लेख अनि सकिएपछि हरेक कोठामा चिन्ह लगाऊ।" },
    ko: { dir: 'ltr', heading: "안내 (한국어)", text: "각 부분을 순서대로 완료하고 답을 또렷하게 쓴 뒤 마칠 때마다 확인란에 표시하세요." },
    tl: { dir: 'ltr', heading: "Mga tagubilin (Tagalog)", text: "Sundan ang bawat bahagi nang sunod-sunod, isulat nang malinaw ang mga sagot, at lagyan ng tsek ang bawat kahon pagkatapos." },
  };

  function applyPresentHtmlUdl(rawHtml, pack, extraOpts) {
    var html = String(rawHtml || '');
    if (!html) return html;
    var eo = extraOpts && typeof extraOpts === 'object' ? extraOpts : {};
    var udl = readSharedPresentUdl();
    var fontId = normalizePresentFont(eo.fontId || eo.fontFamily || currentPresentFont());
    var fontEntry = PRESENT_FONTS[fontId] || PRESENT_FONTS.arial;
    var pageSize = eo.pageSize === 'a4' ? 'a4' : (eo.pageSize === 'letter' ? 'letter' : udl.pageSize);
    var isCheck = isPresentCheckMode(pack, eo);
    var langs = cleanPresentLangs((eo.homeLanguages) || (pack && pack.homeLanguages) || (pack && pack.options && pack.options.homeLanguages));
    var biLang = isCheck ? '' : (eo.bilingualLang !== undefined ? String(eo.bilingualLang || '').trim().toLowerCase() : (udl.bilingualLang || (langs[0] || '')));
    var selfReflection = !isCheck && (eo.selfReflection !== undefined ? !!eo.selfReflection : !!udl.selfReflection);
    var esc = escHtml;

    var useCvd = !!(eo.cvdPalette === true) || (!(eo.cvdPalette === false) && cvdOn);
    var extraCss = [];
    extraCss.push('@page{size:' + (pageSize === 'a4' ? 'A4' : 'letter') + ';margin:12mm}');
    if (fontId !== 'arial') {
      var spacing = fontId === 'opendyslexic' ? 'letter-spacing:0.03em;word-spacing:0.1em;line-height:1.55;' : '';
      extraCss.push('body{font-family:' + fontEntry.css + '!important;' + spacing + '}');
    }
    if (useCvd) extraCss.push(':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-amber:#E69F00;--cvd-purple:#CC79A7}');
    extraCss.push(':focus-visible{outline:3px solid ' + (useCvd ? '#0072B2' : '#000000') + ';outline-offset:2px}');
    extraCss.push('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none;transition:none;scroll-behavior:auto}}');
    extraCss.push('@media (forced-colors:active){body{background:Canvas;color:CanvasText}}');

    var biHtml = '';
    if (biLang && html.indexOf('ws-bilingual-box') < 0) {
      var biCode = String(biLang).split(/[-_]/)[0];
      if (root.AlloPacketHandoff && typeof root.AlloPacketHandoff.renderBilingualDirectionsHtml === 'function') {
        biHtml = root.AlloPacketHandoff.renderBilingualDirectionsHtml(biCode, 'general', { mode: isCheck ? 'probe' : 'practice' });
      } else if (Object.prototype.hasOwnProperty.call(PRESENT_BI_DIRS, biCode)) {
        var bPack = PRESENT_BI_DIRS[biCode];
        biHtml = '<div class="ws-bilingual-box" lang="' + esc(biCode) + '" dir="' + bPack.dir + '" data-bilingual-lang="' + esc(biCode) + '">'
          + '<p class="ws-bilingual-head">' + esc(bPack.heading) + '</p>'
          + '<p class="ws-bilingual-text">' + esc(bPack.text) + '</p>'
          + '</div>';
      }
      if (biHtml) {
        extraCss.push('.ws-bilingual-box{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}');
        extraCss.push('.ws-bilingual-box[dir="rtl"]{direction:rtl;text-align:right;border-left:1.5px solid #000000;border-right:4px solid #000000}');
        extraCss.push('.ws-bilingual-head{margin:0 0 3px;font-weight:700;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}');
        extraCss.push('.ws-bilingual-text{margin:0;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}');
      }
    }

    var reflectHtml = '';
    if (selfReflection && html.indexOf('data-self-reflection="true"') < 0) {
      extraCss.push('.ws-self-reflect{margin:14px 0 10px;padding:10px 12px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}');
      extraCss.push('.ws-self-reflect-head{margin:0 0 6px;font-size:13.5px;font-weight:700;color:#000000}');
      extraCss.push('.ws-self-reflect-checks{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;color:#000000;margin-bottom:8px}');
      extraCss.push('.ws-check-item{display:inline-flex;align-items:center;gap:6px}');
      extraCss.push('.ws-checkbox{display:inline-block;width:14px;height:14px;border:1.5px solid #000000;background:#ffffff}');
      extraCss.push('.ws-self-reflect-prompt{margin:0 0 4px;font-size:12.5px;font-weight:700;color:#000000}');
      extraCss.push('.ws-self-reflect-line{height:24px;border-bottom:1.5px solid #000000}');
      reflectHtml = '<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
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

    var out = html;
    if (useCvd && out.indexOf('data-cvd-palette="okabe-ito"') < 0) out = out.replace(/<html\b/i, '<html data-cvd-palette="okabe-ito"');
    var styleEnd = out.lastIndexOf('</style>');
    if (styleEnd >= 0) out = out.slice(0, styleEnd) + '\n' + extraCss.join('\n') + '\n' + out.slice(styleEnd);
    out = out.replace(/<body([^>]*)>/i, function (match, attrs) {
      var a = attrs || '';
      if (a.indexOf('data-font=') < 0) a += ' data-font="' + esc(fontId) + '"';
      if (a.indexOf('data-page-size=') < 0) a += ' data-page-size="' + esc(pageSize) + '"';
      if (biLang && a.indexOf('data-bilingual-lang=') < 0) a += ' data-bilingual-lang="' + esc(biLang) + '"';
      return '<body' + a + '>';
    });
    if (biHtml) {
      var headEnd = out.indexOf('</header>');
      if (headEnd >= 0) out = out.slice(0, headEnd + 9) + '\n' + biHtml + '\n' + out.slice(headEnd + 9);
      else {
        var bodyStart = out.search(/<body[^>]*>/i);
        if (bodyStart >= 0) {
          var closeTag = out.indexOf('>', bodyStart);
          out = out.slice(0, closeTag + 1) + '\n' + biHtml + '\n' + out.slice(closeTag + 1);
        }
      }
    }
    if (reflectHtml) {
      var mainEnd = out.lastIndexOf('</main>');
      var bodyEnd = out.lastIndexOf('</body>');
      var cut = mainEnd >= 0 ? mainEnd : bodyEnd;
      out = cut >= 0 ? (out.slice(0, cut) + '\n' + reflectHtml + '\n' + out.slice(cut)) : (out + '\n' + reflectHtml);
    }
    return out;
  }

  function finishSheetHtml(html, pack, extraOpts, examples) {
    if (!isPresentCheckMode(pack, extraOpts)) {
      var g = (extraOpts && extraOpts.bilingualGlossary) || (pack && pack.bilingualGlossary) || (pack && pack.options && pack.options.bilingualGlossary);
      var l = (extraOpts && extraOpts.homeLanguages) || (pack && pack.homeLanguages) || (pack && pack.options && pack.options.homeLanguages);
      html = injectPresentGlossaryHtml(html, g, l);
      if (examples) html = injectPresentWorkedExamplesHtml(html, examples);
    }
    return applyPresentHtmlUdl(html, pack, extraOpts);
  }
  function buildFlashcardsHtml(p, extraOpts) {
    var pack = activePack(p);
    var html = bSheet(p, 'Word Flashcards', 'buildFlashcardsHtml');
    return finishSheetHtml(html, pack, extraOpts);
  }
  function stripCheckPackItems(pack, clearDefs) {
    var base = activePack(pack), srcList = Array.isArray(base.items) ? base.items : (Array.isArray(base.words) ? base.words : []);
    var stripped = srcList.map(function (it) {
      var c = typeof it === 'string' ? { word: it } : Object.assign({}, it);
      c.sounds = []; c.phonemes = [];
      if (clearDefs) { c.definition = ''; c.example = ''; }
      return c;
    });
    return Object.assign({}, base, { items: stripped, words: stripped, bilingualGlossary: undefined });
  }
  function buildFrayerHtml(p, extraOpts) {
    var pack = activePack(p), isCheck = isPresentCheckMode(pack, extraOpts);
    var html = bSheet(isCheck ? stripCheckPackItems(pack, true) : p, 'Frayer Study Sheets', 'buildFrayerHtml');
    return finishSheetHtml(html, pack, extraOpts, [{ label: 'Frayer Model Example (Practice)', text: 'Parallel example for "habitat": Definition = the natural home of a plant or animal | Characteristics = provides food, water, and shelter | Example = coral reef | Non-Example = plastic display case.' }]);
  }
  function buildSortingCardsHtml(p, extraOpts) {
    var pack = activePack(p);
    var html = bSheet(p, 'Word Sorting Cards', 'buildSortingCardsHtml');
    return finishSheetHtml(html, pack, extraOpts);
  }
  function buildWorksheetHtml(p, extraOpts) {
    var pack = activePack(p), isCheck = isPresentCheckMode(pack, extraOpts);
    var html = bSheet(isCheck ? stripCheckPackItems(pack, false) : p, 'Vocabulary Study Worksheet', 'buildWorksheetHtml');
    if (isCheck) html = String(html || '').replace(/<section class="ws-word-bank">[\s\S]*?<\/section>/gi, '');
    return finishSheetHtml(html, pack, extraOpts, [
      { label: 'Match Word to Meaning', text: 'Parallel example: Look for key clue words in the definition ("a huge area of salt water" -> "ocean") and check the part of speech.' },
      { label: 'Context Clues (Fill in the Blank)', text: 'Parallel example: "The desert is very ____ because rain rarely falls." Clue: "rain rarely falls" -> "arid" fits best.' }
    ]);
  }
  function buildWordSoundsWorksheetHtml(packArg, extraOpts) {
    var a = sheetInput(packArg, 'Word Sounds Activity Worksheet'), p = activePack(packArg), isCheck = isPresentCheckMode(p, extraOpts);
    var wsBuildOpts = Object.assign({ pictures: true, answerKey: true, hints: !isCheck, syllables: !isCheck && sheetReadingOpts().syllables, symbols: symbols, matcher: root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher) || null, core: wsCore, dictionary: dictionary, activities: (p && p.options && Array.isArray(p.options.wsActivities) && p.options.wsActivities.length) ? p.options.wsActivities : undefined, tracing: (p && p.options && p.options.wsTracing) || 'both' }, extraOpts || {});
    if (isCheck) { wsBuildOpts.hints = false; wsBuildOpts.syllables = false; }
    var html = root.AlloWordPracticeMedia.buildWordSoundsWorksheetHtml(a[0], wsBuildOpts);
    return finishSheetHtml(html, p, extraOpts, [
      { label: 'Sound-to-Letter Mapping', text: 'Parallel example: Say "ship" slowly -> /sh/ /i/ /p/ (3 sounds, 3 boxes: [sh] [i] [p]).' },
      { label: 'Blending & Syllables', text: 'Parallel example: Slide sounds smoothly (/m/-/a/-/p/ -> "map") or clap each vowel beat ("bas-ket" = 2 syllables).' }
    ]);
  }
  function buildBingoHtml(p, extraOpts) {
    var pack = activePack(p);
    var html = bSheet(p, 'Vocabulary Classroom Bingo', 'buildBingoHtml');
    return finishSheetHtml(html, pack, extraOpts);
  }
  function buildLoopGameHtml(p, extraOpts) {
    var pack = activePack(p);
    var html = bSheet(p, 'I Have, Who Has Loop Cards', 'buildLoopGameHtml');
    return finishSheetHtml(html, pack, extraOpts);
  }
  function buildWordWallHtml(p, extraOpts) {
    var pack = activePack(p);
    var html = bSheet(p, 'Classroom Word Wall Cards', 'buildWordWallHtml');
    return finishSheetHtml(html, pack, extraOpts);
  }
  function goHref(h, dl) { var a = doc.createElement('a'); a.href = h; if (dl) a.download = dl; a.hidden = true; try { doc.body.appendChild(a); a.click(); } finally { if (a.parentNode) a.parentNode.removeChild(a); } return h; }
  function collectWords(p, re, lim) {
    var seen = Object.create(null), out = [];
    packItemsOf(activePack(p)).forEach(function (it) { var w = String((it && it.word) || '').trim(), k = w.toLowerCase(); if (re.test(w) && !seen[k] && out.length < lim) { seen[k] = true; out.push(w); } });
    return out;
  }
  function buildSoundTeachHref(p) { var w = collectWords(p, /^[A-Za-z][A-Za-z'-]{0,23}$/, 24); return w.length ? ('packets-make.html#rehearse=' + encodeURIComponent(w.join(',')) + '&teach=words') : 'packets-make.html#teach=1'; }
  function openInSoundTeach(p) {
    if (isPresentCheckMode(activePack(p))) { say('Teacher scripts are for practice drills, not Check mode.'); return false; }
    return goHref(buildSoundTeachHref(p));
  }
  function buildVocabScriptHref(p) { var w = collectWords(p, /^[A-Za-z][A-Za-z' -]{0,30}$/, 24); return w.length ? ('packets-vocab.html#rehearse=' + encodeURIComponent(w.join(',')) + '&script=1') : 'packets-vocab.html#practice-mode&script=1'; }
  function openInVocabScript(p) {
    if (isPresentCheckMode(activePack(p))) { say('Teacher scripts are for practice drills, not Check mode.'); return false; }
    return goHref(buildVocabScriptHref(p));
  }
  function buildVocabLiveHref(p) { var w = collectWords(p, /^[A-Za-z][A-Za-z'-]{1,23}$/, 20); return w.length ? ('packets-vocab-teach.html#words=' + encodeURIComponent(w.join(','))) : 'packets-vocab-teach.html'; }
  function openInVocabLive(p) {
    if (isPresentCheckMode(activePack(p))) { say('Teacher scripts are for practice drills, not Check mode.'); return false; }
    return goHref(buildVocabLiveHref(p));
  }
  function buildSpellingLiveHref(p) { var w = collectWords(p, /^[A-Za-z][A-Za-z'-]{1,23}$/, 20); return w.length ? ('packets-spelling-teach.html#words=' + encodeURIComponent(w.join(','))) : 'packets-spelling-teach.html'; }
  function openInSpellingLive(p) {
    if (isPresentCheckMode(activePack(p))) { say('Teacher scripts are for practice drills, not Check mode.'); return false; }
    return goHref(buildSpellingLiveHref(p));
  }
  function openInSymbolRunner(p) {
    var sw = collectWords(p, /^[A-Za-z0-9]{1,20}$/, 30);
    if (sw.length < 2) { say('Need at least 2 words (1 to 20 letters or digits, no spaces) to open in Quick Naming.'); return false; }
    goHref('packets-symbol-runner.html#symbols=' + encodeURIComponent(sw.join(','))); return true;
  }
  function downloadHtmlFile(html, filename) {
    var h = studioHelpers();
    if (h && isFn(h.downloadBlob)) {
      h.downloadBlob(doc, root, filename, html, 'text/html;charset=utf-8', { revokeMs: 15000 });
      return;
    }
    if (!isFn(root.Blob) || !root.URL || !isFn(root.URL.createObjectURL)) return;
    var url = root.URL.createObjectURL(new root.Blob([html], { type: 'text/html;charset=utf-8' }));
    goHref(url, filename);
    setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
  }
  function slugTitle(t) { return String(t || 'word-cards').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'word-cards'; }

  function enhancePresentationHtml(rawHtml, opts) {
    var h = String(rawHtml || '');
    if (!h || h.indexOf('data-pe-projector="1"') >= 0) return h;
    var fid = normalizePresentFont((opts && opts.fontId) || currentPresentFont()), fcss = (PRESENT_FONTS[fid] || PRESENT_FONTS.arial).css;
    var useCvd = !!(opts && opts.cvdPalette === true) || (!(opts && opts.cvdPalette === false) && cvdOn);
    if (h.indexOf('Content-Security-Policy') >= 0 && h.indexOf('connect-src') < 0) h = h.replace(/(<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]*)(")/i, "$1; connect-src 'none'$2");
    h = h.replace(/<html\b/i, '<html data-present-font="' + fid + '" data-pe-projector="1"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : ''));
    var css = ':root{--pe-font:' + fcss + '}'
      + (useCvd ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-amber:#E69F00;--cvd-purple:#CC79A7}.pe-proj-bar button[aria-pressed=true]{background:var(--cvd-blue);border-color:var(--cvd-blue)}.pe-curtain-mask{border-color:var(--cvd-blue);color:var(--cvd-blue)}.pe-missed-pill{border-color:var(--cvd-vermillion);color:var(--cvd-vermillion)}' : '')
      + 'body,.awp,.awp-stage,.awp-card,.awp-word,.awp-detail,.awp-phonemes,.awp-choices button,.awp-feedback,.awp-note{font-family:var(--pe-font)!important}'
      + ':focus-visible{outline:3px solid #0072B2;outline-offset:2px}'
      + '.pe-proj-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:.4rem 0}.pe-proj-bar button{display:inline-flex;align-items:center;justify-content:center;font-weight:600;min-height:2.45rem;padding:.32rem .72rem;font-size:.9rem;border-radius:.8rem;box-shadow:0 1px 2px rgb(20 33 61 / 8%)}.pe-proj-bar button[aria-pressed=true]{background:#1e3a8a;color:#ffffff;border-color:#1e3a8a}'
      + '.pe-di-cue-box{margin:.35rem 0 .65rem;padding:.55rem .85rem;border:1px solid #c7d5f5;border-radius:.85rem;background:#f4f7ff;color:#1b3680;font-size:.92rem;line-height:1.45;box-shadow:0 4px 12px -8px rgb(20 33 61 / 18%)}'
      + '.pe-missed-pill{display:inline-flex;flex-wrap:wrap;align-items:center;gap:.4rem;font-size:.9rem;font-weight:600;padding:.25rem .65rem;border-radius:999px;background:#fff4e5;color:#7a3e00;border:1px solid #f0c38e}.pe-missed-pill button{min-height:2rem;padding:.2rem .55rem;font-size:.85rem}'
      + '.pe-curtain-masked{display:none!important}.pe-curtain-mask{font-size:.88rem;font-weight:600;margin-inline-end:auto;padding:.28rem .72rem;border-radius:999px;background:#e8eefc;color:#1b3680;border:1px solid #c7d5f5}'
      + '.pe-curtain-revealed{animation:peCurtainFade .22s cubic-bezier(.22,1,.36,1) both}@keyframes peCurtainFade{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}'
      + '.awp-stage[data-awp-transition=none] .pe-curtain-revealed{animation:none!important}'
      + ':is(.awp-player:has(.awp-stage[data-awp-card-theme=midnight]),.awp-player[data-reading-theme=dark],.theme-dark .awp-player) .pe-curtain-mask{background:#172554;color:#dbeafe;border-color:#3b82f6}'
      + ':is(.awp-player:has(.awp-stage[data-awp-card-theme=midnight]),.awp-player[data-reading-theme=dark],.theme-dark .awp-player) .pe-di-cue-box{background:#162033;color:#e2e8f0;border-color:#334155}'
      + ':is(.awp-player:has(.awp-stage[data-awp-card-theme=midnight]),.awp-player[data-reading-theme=dark],.theme-dark .awp-player) .pe-missed-pill{background:#451a03;color:#fde68a;border-color:#b45309}'
      + ':is(.awp-player[data-reading-theme=highContrast],.theme-contrast .awp-player) :is(.pe-curtain-mask,.pe-di-cue-box,.pe-missed-pill){background:#000;color:#ff0;border:2px solid #ff0}'
      + '.awp-player .pe-proj-bar button:disabled,.awp-player .awp-controls .awp-reveal:disabled{display:none}.pe-proj-bar:not(:has(button:not([hidden]):enabled,.pe-curtain-mask:not([hidden],.awp-sr))){margin:0}'
      + '@media (prefers-reduced-motion:reduce){.pe-curtain-revealed,*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){.pe-curtain-mask,.pe-di-cue-box,.pe-missed-pill{background:Canvas;color:CanvasText;border-color:CanvasText}}'
      + '@media print{body,.awp,.awp-stage,.pe-curtain-mask{background:#ffffff!important;color:#000000!important;border-color:#000000!important;box-shadow:none!important}.pe-proj-bar,.pe-di-cue-box{display:none!important}}';
    var si = h.indexOf('</style>');
    if (si >= 0) h = h.slice(0, si) + css + h.slice(si);
    var rt = '<script>(function(){"use strict";var d=document,m=d.getElementById("practice")||d.body;if(!m||d.getElementById("pe-curtain-toggle"))return;'
      + 'var st=m.querySelector(".awp-stage")||m,cd=m.querySelector(".awp-card")||st,bar=d.createElement("div");bar.className="pe-proj-bar";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Projector controls");'
      + 'function mb(id,a,t){var b=d.createElement("button");b.type="button";b.id=id;b.setAttribute(a,"true");b.textContent=t;bar.appendChild(b);return b;}'
      + 'var cb=mb("pe-curtain-toggle","data-pe-curtain-toggle","Show Answer"),rb=mb("pe-read-aloud","data-pe-read-aloud","Read slide aloud"),sb=mb("pe-read-slow","data-pe-read-slow","0.75\\u00d7 slow"),fb=mb("pe-flag-missed","data-pe-flag-missed","Ask again (M)"),db=mb("pe-di-cue-toggle","data-pe-di-cue-toggle","DI Cue"),nt=d.createElement("span");'
      + 'cb.setAttribute("aria-pressed","false");sb.setAttribute("aria-pressed","false");fb.setAttribute("aria-pressed","false");db.setAttribute("aria-expanded","false");nt.id="pe-speech-note";nt.className="awp-note";nt.setAttribute("role","status");bar.appendChild(nt);'
      + 'var mp=d.createElement("span");mp.id="pe-missed-pill";mp.className="pe-missed-pill";mp.setAttribute("data-pe-missed-pill","1");mp.hidden=true;var mt=d.createElement("span");var cm=d.createElement("button");cm.type="button";cm.id="pe-copy-missed";cm.setAttribute("data-pe-copy-missed","1");cm.textContent="Copy missed";var cv=d.createElement("button");cv.type="button";cv.id="pe-csv-missed";cv.setAttribute("data-pe-csv-missed","1");cv.textContent="Download CSV";var cl=d.createElement("button");cl.type="button";cl.id="pe-clear-missed";cl.textContent="Clear";mp.appendChild(mt);mp.appendChild(cm);mp.appendChild(cv);mp.appendChild(cl);bar.appendChild(mp);'
      + 'var dbox=d.createElement("div");dbox.id="pe-di-cue-box";dbox.className="pe-di-cue-box";dbox.setAttribute("data-pe-di-cue-box","1");dbox.hidden=true;dbox.textContent="Direct Instruction \\u2014 I Do: Model the word/sounds clearly \\u00b7 We Do: Read it together \\u00b7 You Do: Group reads alone \\u00b7 Fix a miss: Model \\u2192 Together \\u2192 Solo \\u2192 press M to flag Ask again and return after 2 words.";'
      + 'var controls=m.querySelector(".awp-controls"),reveal=m.querySelector(".awp-reveal");'
      + 'if(controls&&reveal){controls.insertBefore(cb,reveal);controls.after(bar);}else if(st.parentNode)st.parentNode.insertBefore(bar,st);else m.appendChild(bar);'
      + 'if(bar.parentNode)bar.parentNode.insertBefore(dbox,bar.nextSibling);'
      + 'var help=m.querySelector(".awp-key-help p");if(help)help.textContent=help.textContent.replace(/Space: [^·]+/,"A or Space: show or hide answer ").replace(/H\\/S(?:\\/B)?: [^·]+/,function(mt){return mt.trim()+" \\u00b7 D: read aloud ";});'
      + 'var mk=d.createElement("div");mk.className="pe-curtain-mask";mk.setAttribute("data-pe-curtain","true");mk.textContent="Answer hidden \\u2014 press A or Space to reveal";'
      + 'var hd=true,sl=false,sp=false,bs=false,ms=[],msMap={},AS=".awp-definition,.awp-example,.awp-origin,.awp-feedback,.awp-translation,.awp-answer,[data-answer-block]";'
      + 'function curWord(){var w=cd.querySelector(".awp-word")||cd.querySelector(".awp-prompt")||cd.querySelector("h2");return w?String(w.textContent||"").replace(/\\s+/g," ").trim().slice(0,60):"";}'
      + 'function syncMs(){var w=curWord(),k=w.toLowerCase(),on=!!(k&&msMap[k]);fb.setAttribute("aria-pressed",on?"true":"false");fb.textContent=on?"Ask again \\u2713 (M)":"Ask again (M)";fb.disabled=!w;mp.hidden=!ms.length;if(ms.length)mt.textContent="Ask again ("+ms.length+"): "+ms.join(", ");}'
      + 'fb.addEventListener("click",function(){var w=curWord(),k=w.toLowerCase();if(!k)return;if(msMap[k]){delete msMap[k];ms=ms.filter(function(x){return x.toLowerCase()!==k;});}else{msMap[k]=w;ms.push(w);}syncMs();});'
      + 'db.addEventListener("click",function(){var open=dbox.hidden;dbox.hidden=!open;db.setAttribute("aria-expanded",open?"true":"false");db.setAttribute("aria-pressed",open?"true":"false");});'
      + 'cm.addEventListener("click",function(){if(!ms.length)return;var txt=ms.join(", "),okC=function(){nt.classList.remove("awp-sr");nt.textContent="Copied missed words: "+txt;},noC=function(){nt.classList.remove("awp-sr");nt.textContent="Missed words: "+txt;},viaT=function(){try{if(!d.body||typeof d.execCommand!=="function")return false;var pr=d.activeElement,ta=d.createElement("textarea");ta.value=txt;ta.readOnly=true;ta.style.position="fixed";ta.style.top="-9999px";ta.style.left="-9999px";ta.style.opacity="0";d.body.appendChild(ta);ta.focus();ta.select();var c=false;try{c=!!d.execCommand("copy");}catch(_){c=false;}d.body.removeChild(ta);if(pr&&typeof pr.focus==="function"){try{pr.focus();}catch(_){}}return c;}catch(_){return false;}},fbC=function(){if(viaT())okC();else noC();};if(window.navigator&&window.navigator.clipboard&&typeof window.navigator.clipboard.writeText==="function"){window.navigator.clipboard.writeText(txt).then(okC,fbC);}else{fbC();}});'
      + 'cv.addEventListener("click",function(){if(!ms.length)return;var Q=String.fromCharCode(34),cc=function(v){var s=String(v==null?"":v);if(/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s))s="\\x27"+s;return Q+s.split(Q).join(Q+Q)+Q;};var nowD=new Date(),day=nowD.getFullYear()+"-"+String(nowD.getMonth()+1).padStart(2,"0")+"-"+String(nowD.getDate()).padStart(2,"0"),tt=String(d.title||"Word Cards").trim(),rows=[[cc("date"),cc("script"),cc("item"),cc("status")].join(",")];for(var i=0;i<ms.length;i++)rows.push([cc(day),cc(tt),cc(ms[i]),cc("Ask again")].join(","));var csv="\\ufeff"+rows.join("\\r\\n")+"\\r\\n",u="";try{u=(window.URL||URL).createObjectURL(new (window.Blob||Blob)([csv],{type:"text/csv;charset=utf-8"}));}catch(_){u="";}if(u&&d.body){var a=d.createElement("a");a.href=u;a.download="word-cards-missed-"+day+".csv";var okD=false;try{d.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);if(typeof window.setTimeout==="function")window.setTimeout(function(){try{(window.URL||URL).revokeObjectURL(u);}catch(_){}},okD?15000:0);else{try{(window.URL||URL).revokeObjectURL(u);}catch(_){}}}if(okD){nt.classList.remove("awp-sr");nt.textContent="Downloaded missed words CSV.";}}});'
      + 'cl.addEventListener("click",function(){ms=[];msMap={};syncMs();if(fb&&!fb.disabled&&typeof fb.focus==="function"){try{fb.focus();}catch(_){}}});'
      + 'function fR(){if(reveal)return reveal;var b=m.querySelectorAll(".awp-row button");for(var i=0;i<b.length;i++)if(/^(Reveal answer|Show meaning|Show word)$/i.test((b[i].textContent||"").trim()))return b[i];return null;}'
      + 'function hasRecWord(){var b=m.querySelectorAll(".awp-controls button.awp-audio");if(!b.length)return false;for(var i=0;i<b.length;i++){var txt=(b[i].textContent||"").trim();if(!b[i].hidden&&!b[i].disabled&&!/sound/i.test(txt))return true;}return false;}'
      + 'function hasRecSounds(){var b=m.querySelectorAll(".awp-controls button.awp-audio");for(var i=0;i<b.length;i++){var txt=(b[i].textContent||"").trim();if(!b[i].hidden&&!b[i].disabled&&/sound/i.test(txt))return true;}return false;}'
      + 'function hasExtraText(){var n=cd.querySelectorAll(".awp-definition,.awp-example,.awp-origin,.awp-translation,.awp-detail,.awp-answer,[data-answer-block]");for(var i=0;i<n.length;i++){if(n[i].hidden||n[i].getAttribute("aria-hidden")==="true"||(n[i].classList&&n[i].classList.contains("pe-curtain-masked")))continue;if(String(n[i].textContent||"").trim())return true;}return false;}'
      + 'function rbLabel(){return hasRecWord()&&hasExtraText()?"Read meaning aloud":"Read slide aloud";}'
      + 'function ap(){if(bs)return;bs=true;try{st.setAttribute("data-answer-curtain",hd?"hidden":"shown");cb.textContent=hd?"Show Answer":"Hide Answer";cb.setAttribute("aria-pressed",hd?"false":"true");var n=cd.querySelectorAll(AS);for(var i=0;i<n.length;i++){n[i].classList.toggle("pe-curtain-masked",hd);n[i].classList.toggle("pe-curtain-revealed",!hd);hd?n[i].setAttribute("aria-hidden","true"):n[i].removeAttribute("aria-hidden");}if(!mk.parentNode)bar.insertBefore(mk,bar.firstChild);mk.hidden=!hd;cb.hidden=!!(reveal&&!reveal.disabled);mk.classList.toggle("awp-sr",cb.hidden);syncMs();rfS();}finally{bs=false;}}'
      + 'function tg(){hd=!hd;if(!hd){var r=fR();if(r&&!r.hidden&&!r.disabled)r.click();}ap();}'
      + 'cb.addEventListener("click",tg);'
      + 'm.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest("button"):null;if(!b||b===cb||b===rb||b===sb||b===fb||b===db||b===cm||b===cv||b===cl)return;if(b===fR()||(b.closest&&b.closest(".awp-choices"))){hd=false;ap();}},true);'
      + 'm.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest("button"):null;if(!b||b===cb||b===rb||b===sb||b===fb||b===db||b===cm||b===cv||b===cl)return;if(b===fR()||(b.closest&&b.closest(".awp-choices"))){hd=false;ap();}},false);'
      + 'd.addEventListener("keydown",function(e){if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.keyCode===229)return;if(st&&(st.getAttribute("data-awp-blank-screen")==="true"||st.getAttribute("data-awp-overview-open")==="true"||st.getAttribute("data-awp-shortcuts-open")==="true"||st.getAttribute("data-awp-lightbox-open")==="true"||st.getAttribute("data-awp-board-open")==="true"))return;var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||(t.closest&&(t.closest("[role=\\"dialog\\"]")||t.closest(".allo-anno-scope")||t.closest(".awp-appearance-panel,.awp-key-help")))))return;var k=e.key||"";if(k==="Escape"&&sp){e.preventDefault();stS();return;}var isInter=!!(t&&(/^(BUTTON|A|SUMMARY)$/.test(t.tagName)||(t.getAttribute&&/^(button|link|checkbox|switch|tab|menuitem)$/i.test(String(t.getAttribute("role")||"")))));if((k==="l"||k==="L")&&!sb.hidden&&!sb.disabled){e.preventDefault();e.stopImmediatePropagation();sb.click();return;}if((k==="m"||k==="M")&&!fb.hidden&&!fb.disabled){e.preventDefault();fb.click();return;}if((k==="d"||k==="D")&&!rb.hidden&&!rb.disabled){e.preventDefault();rb.click();return;}if((k==="r"||k==="R")&&hd){hd=false;ap();return;}if(k==="a"||k==="A"||((k===" "||e.code==="Space")&&!isInter)){e.preventDefault();e.stopImmediatePropagation();tg();}},true);'
      + 'var ss=window.speechSynthesis,spWd=0;'
      + 'function lv(){if(!ss||typeof ss.getVoices!=="function"||typeof window.SpeechSynthesisUtterance!=="function")return null;var v=[];try{v=ss.getVoices()||[];}catch(_){}var l=v.filter(function(x){return x&&x.localService===true;});if(!l.length)return null;var lg=(d.documentElement.lang||"en").toLowerCase().split("-")[0];return l.find(function(x){return x.default&&String(x.lang||"").toLowerCase().indexOf(lg)===0;})||l.find(function(x){return String(x.lang||"").toLowerCase().indexOf(lg)===0;})||l[0];}'
      + 'function stS(){if(spWd){clearTimeout(spWd);spWd=0;}sp=false;if(ss&&ss.cancel)try{ss.cancel();}catch(_){}rb.textContent=rbLabel();}'
      + 'function rfS(){var ok=!!lv(),rec=hasRecWord()||hasRecSounds(),redundant=(hasRecWord()&&!hasExtraText())||(hasRecSounds()&&!!cd.querySelector(".awp-phonemes")&&!hasExtraText()),canSlow=(ok&&!redundant)||rec;rb.disabled=!ok;rb.hidden=redundant;sb.disabled=!canSlow;sb.hidden=!canSlow;if(!sp)rb.textContent=rbLabel();nt.classList.toggle("awp-sr",!ok||redundant);nt.textContent=(ok||redundant)?"":"No on-device voice available.";if((!ok||redundant)&&sp)stS();}'
      + 'function sT(extraOnly){var p=[];(function w(n){if(!n)return;if(n.nodeType===3){var s=String(n.nodeValue||"").trim();if(s)p.push(s);return;}if(n.nodeType!==1||n.hidden||n.getAttribute("aria-hidden")==="true"||(n.classList&&(n.classList.contains("pe-curtain-masked")||n.classList.contains("pe-curtain-mask")||(extraOnly&&n.classList.contains("awp-word")))))return;for(var c=n.firstChild;c;c=c.nextSibling)w(c);})(cd);return p.join(". ");}'
      + 'sb.addEventListener("click",function(){if(!sb.disabled){sl=!sl;sb.setAttribute("aria-pressed",sl?"true":"false");m.setAttribute("data-awp-slow",sl?"true":"false");nt.classList.remove("awp-sr");nt.textContent=sl?"Slow playback (0.75\\u00d7) on.":"Standard playback (1.0\\u00d7).";}});'
      + 'rb.addEventListener("click",function(){if(rb.disabled)return;if(sp){stS();return;}var v=lv();if(!v){rfS();return;}var t=sT(hasRecWord()&&hasExtraText());if(!t)return;stS();var u=new window.SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang||d.documentElement.lang||"en-US";u.rate=sl?0.75:1;sp=true;rb.textContent="Stop reading";var doneSp=function(){if(spWd){clearTimeout(spWd);spWd=0;}sp=false;rb.textContent=rbLabel();};u.onend=u.onerror=doneSp;spWd=setTimeout(function(){spWd=0;if(sp)stS();},Math.max(8000,Math.min(45000,Math.ceil((t.length*95)/(sl?0.75:1))+3000)));ss.speak(u);});'
      + 'if(ss){if(ss.addEventListener)ss.addEventListener("voiceschanged",rfS);else try{ss.onvoiceschanged=rfS;}catch(_){}}'
      + 'window.addEventListener("pagehide",stS);var pg=m.querySelector(".awp-progress");if(typeof MutationObserver==="function"){if(pg)new MutationObserver(function(){hd=true;stS();ap();}).observe(pg,{childList:true,characterData:true,subtree:true});if(cd)new MutationObserver(function(){if(!bs)ap();}).observe(cd,{childList:true,subtree:true});if(reveal)new MutationObserver(function(){if(reveal.disabled&&!reveal.hidden)hd=false;ap();}).observe(reveal,{attributes:true,attributeFilter:["disabled"]});}'
      + 'ap();rfS();})();</script>';
    var bi = h.lastIndexOf('</body>');
    return bi >= 0 ? h.slice(0, bi) + rt + h.slice(bi) : h + rt;
  }

  function injectPresentSlideGlossaryHtml(rawHtml, glossary, homeLanguages) {
    var html = String(rawHtml || '');
    if (!html || html.indexOf('data-paper-glossary="1"') >= 0) return html;
    var items = glossaryListItems(glossary, homeLanguages);
    if (!items.length) return html;
    var css = '.pe-slide-glossary{margin:12px auto;max-width:46rem;padding:8px 12px;border:1.5px solid #000000;border-radius:8px;background:#ffffff;color:#000000}'
      + '.pe-slide-glossary summary{cursor:pointer;font-weight:700;font-size:14px;color:#000000}'
      + '.pe-slide-glossary .paper-glossary-grid{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 16px;font-size:13px}';
    var box = '<details class="paper-glossary pe-slide-glossary" data-paper-glossary="1">'
      + '<summary>Key Vocabulary / Bilingual Glossary</summary>'
      + '<ul class="paper-glossary-grid">' + items.join('') + '</ul></details>';
    var out = html;
    var si = out.indexOf('</style>');
    if (si >= 0) out = out.slice(0, si) + '\n' + css + '\n' + out.slice(si);
    var bi = out.lastIndexOf('</body>');
    return bi >= 0 ? (out.slice(0, bi) + '\n' + box + '\n' + out.slice(bi)) : (out + '\n' + box);
  }

  var rawBuildHtml = wp && isFn(wp.buildHtml) ? wp.buildHtml : null;
  function buildPresentationHtml(packArg, opts) {
    var p = activePack(packArg), items = packItemsOf(p), po = Object.assign({}, p.options || {}, (opts && opts.options) || {});
    var fid = normalizePresentFont((opts && opts.fontId) || currentPresentFont()), fn = rawBuildHtml || (wp && isFn(wp.buildHtml) ? wp.buildHtml : null);
    var html = fn ? enhancePresentationHtml(fn.call(wp, { title: String(p.title || 'Word Cards'), language: p.language || 'en', items: items, words: items, options: po }, po), { fontId: fid, cvdPalette: opts && opts.cvdPalette }) : '';
    if (!html || isPresentCheckMode(p, opts)) return html;
    var gloss = (opts && opts.bilingualGlossary) || (p && p.bilingualGlossary) || (po && po.bilingualGlossary);
    var langs = (opts && opts.homeLanguages) || (p && p.homeLanguages) || (po && po.homeLanguages);
    return injectPresentSlideGlossaryHtml(html, gloss, langs);
  }

  // Keep the exact text area (including unfinished lines) separately from the normalized cards.
  function setupCardDraft() {
    var h = root.AlloPacketTeacherDrafts, core = root.AlloWordPracticeCore;
    if (!h || !core || !controller) return;
    var title = host.querySelector('.awp-grid .awp-fields input:not([type="file"])');
    var area = host.querySelector('.awp-grid .awp-fields textarea');
    if (!title || !area) return;
    var held = Object.create(null);
    function capture(media) {
      var pack = activePack(), selected = area.value.split(/[\r\n]+/).map(core.key);
      var clips = Object.create(null);
      function recording(label, uri, missing) {
        if (!uri && !missing) return -1;
        if (uri && hasOwn(clips, uri)) return clips[uri];
        var ref = media.add('recording', label, /^data:audio\//i.test(uri || '') ? uri : '');
        if (uri) clips[uri] = ref;
        return ref;
      }
      var cards = (pack.items || []).filter(function (c) { return selected.indexOf(core.key(c.word)) >= 0; }).map(function (c) {
        var old = held[c.id] || {};
        var pic = c.picture || old.picture || null;
        return {
          card: h.pick(c, 'id entryId word termLanguage definitionLanguage exampleLanguage definition example origin originLanguage annotations annotationViewport translations sentenceActivity'),
          picture: pic ? { alt: pic.alt, decorative: !!pic.decorative, credit: pic.credit,
            ref: media.add('picture', c.word + ' — picture', /^data:image\//i.test(pic.src || '') ? pic.src : '') } : null,
          audio: recording(c.word + ' — pronunciation', c.wordAudio, old.audio),
          sounds: (c.phonemes || []).map(function (s, i) {
            return { label: s.label, soundKey: s.soundKey, ref: recording(c.word + ' — ' + s.label, s.audio, old.sounds && old.sounds[i]) };
          })
        };
      });
      if (pack.picturesOmitted) media.omit('Pictures over the card limit');
      return { title: title.value, text: area.value, language: pack.language || 'en', mode: isPresentCheckMode(pack) ? 'check' : 'practice',
        options: core.normalizeOptions(pack.options), languages: cleanPresentLangs(pack.homeLanguages),
        glossary: cleanPresentGlossary(pack.bilingualGlossary), cards: cards };
    }
    function unpack(data, refs, absent) {
      h.check(h.exact(data, 'title text language mode options languages glossary cards') &&
        typeof data.title === 'string' && typeof data.text === 'string' && typeof data.language === 'string' &&
        /^(practice|check)$/.test(data.mode) && h.shape(data.options, core.normalizeOptions({})) &&
        Array.isArray(data.languages) && h.object(data.glossary) && Array.isArray(data.cards));
      var selected = data.text.split(/[\r\n]+/).map(core.key);
      var words = data.cards.map(function (row) {
        h.check(h.exact(row, 'card picture audio sounds') && h.object(row.card) &&
          typeof row.card.id === 'string' && typeof row.card.word === 'string' && selected.indexOf(core.key(row.card.word)) >= 0 &&
          Object.keys(row.card).every(function (k) {
            return 'id entryId word termLanguage definitionLanguage exampleLanguage definition example origin originLanguage annotations annotationViewport translations sentenceActivity'.split(' ').indexOf(k) >= 0;
          }) && Array.isArray(row.sounds));
        var card = Object.assign({}, row.card), empty = { sounds: [] };
        if (row.picture !== null) {
          h.check(h.shape(row.picture, { alt: '', decorative: false, credit: '', ref: 0 }));
          var src = refs.get(row.picture.ref, 'picture');
          if (src) {
            h.check(!!core.safePicture(src));
            card.picture = Object.assign({}, row.picture, { src: src });
          } else empty.picture = row.picture;
        }
        if (row.audio !== -1) {
          card.wordAudio = refs.get(row.audio, 'recording');
          if (card.wordAudio) h.check(!!core.safeAudio(card.wordAudio));
          else empty.audio = true;
        }
        card.phonemes = row.sounds.map(function (s, i) {
          h.check(h.shape(s, { label: '', soundKey: '', ref: 0 }));
          var clip = s.ref === -1 ? '' : refs.get(s.ref, 'recording');
          if (clip) h.check(!!core.safeAudio(clip));
          else if (s.ref !== -1) empty.sounds[i] = true;
          return { label: s.label, soundKey: s.soundKey, audio: clip || '' };
        });
        absent[card.id] = empty;
        return card;
      });
      var pack = { title: data.title, language: data.language, packetMode: data.mode, options: data.options,
        words: words, homeLanguages: cleanPresentLangs(data.languages), bilingualGlossary: cleanPresentGlossary(data.glossary) };
      if (words.length) core.normalizeInput(pack);
      return pack;
    }
    var draft = h.mount({ editor: 'present-export', fields: 'f-present-font pe-sheet-type pe-opt-syllables pe-opt-bold',
      capture: capture, validate: function (data, refs) { unpack(data, refs, Object.create(null)); return true; },
      apply: function (data, refs) {
        var absent = Object.create(null), pack = unpack(data, refs, absent);
        ++sourceLoadRun;
        setControllerPack(pack);
        held = absent;
        title.value = data.title;
        area.value = data.text;
        syncWordSource('custom', 'Teacher draft');
        applyLivePresentFont();
      },
      note: 'Only the listed cards are included. Online-only pictures and unavailable recordings are marked missing.' });
    if (draft) host.addEventListener('input', draft.changed);
  }
  function init() {
    if (!host || !wp || !isFn(wp.mount)) { say('Could not start Present and Export.'); return; }
    var initial = hasOwn(STARTERS, 'short-vowels') ? STARTERS['short-vowels'] : { title: 'Word cards', words: [] };
    var initialWords = Array.isArray(initial.words) ? initial.words : [], initialTitle = initial.title || 'Word cards';
    var startWords = enrichItems(initialTitle, initialWords);
    var annoAssets = root.AlloWordPracticeAnnotationAssets;
    if (!(root.AlloModules && root.AlloModules.AnnotationSuite) && annoAssets && isFn(annoAssets.run)) {
      try { annoAssets.run(); } catch (annoError) {}
    }
    if (wp && isFn(wp.buildHtml) && !wp.buildHtml._peWrapped) {
      rawBuildHtml = wp.buildHtml;
      var wb = function (i, v, s, l, r, u) {
        var html = enhancePresentationHtml(rawBuildHtml.call(wp, i, v, s, l, r, u), { fontId: currentPresentFont() });
        var base = activePack();
        var samePack = !!(i && typeof i === 'object' && base && String(i.title || '') === String(base.title || ''));
        var curPack = (i && typeof i === 'object')
          ? (samePack ? Object.assign({}, base, i, { options: Object.assign({}, base.options || {}, i.options || {}) }) : i)
          : base;
        if (!html || isPresentCheckMode(curPack, v)) return html;
        var gloss = (curPack && curPack.bilingualGlossary) || (curPack && curPack.options && curPack.options.bilingualGlossary);
        var langs = (curPack && curPack.homeLanguages) || (curPack && curPack.options && curPack.options.homeLanguages);
        return injectPresentSlideGlossaryHtml(html, gloss, langs);
      };
      wb._peWrapped = true; wp.buildHtml = wb;
    }
    if (presentFontSelect) {
      presentFontSelect.value = seedPresentFont();
      presentFontSelect.addEventListener('change', function () {
        savePresentFont(presentFontSelect.value); applyLivePresentFont();
        var pf = PRESENT_FONTS[currentPresentFont()];
        announce('Presentation font changed to ' + ((pf && pf.label) || currentPresentFont()) + '.');
      });
    }
    ensureSrStatus();
    var peBar = doc.querySelector('.pe-bar');
    if (peBar && !$('pe-cvd-toggle')) {
      var cb = doc.createElement('button'); cb.type = 'button'; cb.className = 'btn btn-small'; cb.id = 'pe-cvd-toggle';
      cb.setAttribute('data-cvd-toggle', '1'); cb.setAttribute('data-cvd-cue', 'palette-toggle'); cb.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      cb.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette'; cb.addEventListener('click', toggleCvdPalette); peBar.appendChild(cb);
    }
    if (peBar) {
      Array.prototype.forEach.call(peBar.querySelectorAll(':scope > button'), function (b) { if (!b.getAttribute('data-cvd-cue')) b.setAttribute('data-cvd-cue', 'action-' + (b.id || 'btn')); });
      wireRovingBar(peBar, ':scope > button');
    }
    if ($('pe-more')) $('pe-more').setAttribute('data-cvd-cue', 'export-sheets');
    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable) || (t && t.closest && t.closest('[role="dialog"], dialog[open], .allo-anno-scope'))) return;
      var k = String(ev.key || '');
      if (k === 'c' || k === 'C') { ev.preventDefault(); toggleCvdPalette(); return; }
      if (k === 'Escape') {
        var fold = ($('pe-more') && $('pe-more').open && $('pe-more')) || ($('about-page') && $('about-page').open && $('about-page'));
        if (fold) { ev.preventDefault(); fold.open = false; var s = fold.querySelector('summary'); if (s && isFn(s.focus)) s.focus(); announce('Closed panel.'); }
      }
    });
    applyLivePresentFont();
    controller = wp.mount(host, {
      title: initialTitle, language: 'en', words: startWords, options: { mode: 'vocabulary', includePictures: true },
      phonemeBank: phonemeBank, resolveEntry: resolveEntry, searchSymbols: searchSymbols, ensurePptx: ensurePptx,
      hideInlineSheetButtons: true, onToast: function (msg) { say(msg); },
    });
    if (host) {
      host.setAttribute('data-cvd-cue', 'present-host');
      Array.prototype.forEach.call(host.querySelectorAll('.awp-delivery button, .awp-card, .awp-stage'), function (n) {
        if (!n.getAttribute('data-cvd-cue')) n.setAttribute('data-cvd-cue', n.classList.contains('awp-card') ? 'slide-card' : n.classList.contains('awp-stage') ? 'slide-stage' : 'export-action');
      });
    }
    function syncAwpShellTheme() {
      var de = doc && doc.documentElement; if (!de || !host) return;
      var dt = String(de.getAttribute('data-theme') || '').toLowerCase(), rt = String(de.getAttribute('data-reading-theme') || '').toLowerCase(), cls = de.classList;
      var shell = (dt === 'contrast' || rt === 'highcontrast' || (cls && cls.contains('theme-contrast'))) ? 'highContrast' : (dt === 'dark' || rt === 'dark' || (cls && (cls.contains('dark') || cls.contains('theme-dark')))) ? 'dark' : '';
      var nodes = host.querySelectorAll('.awp');
      for (var i = 0; i < nodes.length; i++) { if (shell) nodes[i].setAttribute('data-awp-shell-theme', shell); else nodes[i].removeAttribute('data-awp-shell-theme'); }
    }
    syncAwpShellTheme();
    if (doc && doc.documentElement && isFn(root.MutationObserver)) {
      var themeObs = new root.MutationObserver(syncAwpShellTheme);
      themeObs.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-reading-theme', 'class'] });
      if (isFn(root.addEventListener)) root.addEventListener('pagehide', function () { themeObs.disconnect(); });
    }
    lastPack = { title: initialTitle, language: 'en', words: startWords, options: { mode: 'vocabulary', includePictures: true } };
    startWords.forEach(function (it) { if (it && it.word) lastPackItemsByWord[String(it.word).toLowerCase()] = it; });
    syncFindOnlineAndMore(lastPack);
    setupCardDraft();
    if (host) {
      host.addEventListener('click', function (ev) {
        var btn = ev && ev.target && ev.target.closest ? ev.target.closest('.awp-delivery button') : null;
        if (!btn || !/Download HTML/i.test(String(btn.textContent || ''))) return;
        ev.preventDefault(); ev.stopImmediatePropagation();
        var pack = activePack(), items = packItemsOf(pack);
        if (!items.length) { say('Add at least one word to begin.'); return; }
        var html = buildPresentationHtml(pack, { fontId: currentPresentFont() });
        if (!html) return;
        var fname = slugTitle(pack.title) + '.html';
        downloadHtmlFile(html, fname);
        say('HTML downloaded (' + fname + '). Open the file in a browser to present offline.');
      }, true);
      var hostEditTimer = 0;
      host.addEventListener('input', function (ev) {
        var t = ev && ev.target;
        if (t && t.tagName === 'TEXTAREA' && t.closest && t.closest('.awp-fields')) {
          syncWordSource('custom', 'Custom word list');
          if (root.clearTimeout) root.clearTimeout(hostEditTimer);
          hostEditTimer = root.setTimeout ? root.setTimeout(function () { syncFindOnlineAndMore(); }, 180) : 0;
        }
      });
    }

    function applyMyWords() {
      if (!myWords || !isFn(myWords.list)) { say('No saved My words found in this browser yet.'); return Promise.resolve(false); }
      var myRun = ++sourceLoadRun;
      return myWords.list().then(function (rows) {
        if (myRun !== sourceLoadRun) return false;
        if (!rows || !rows.length) { say('No saved My words found in this browser yet.'); return false; }
        var words = rows.map(function (r) { return r.word; });
        return Promise.all([myWords.getMany(words), ensureVocabBankFor(words)]).then(function (res) {
          if (myRun !== sourceLoadRun) return false;
          var entries = res[0] || {};
          var list = words.map(function (w) {
            var e = entries[w] || {}, rec = { word: w, phonemes: e.sounds && Array.isArray(e.sounds.sounds) ? e.sounds.sounds : undefined, wordAudio: e.clip && isAudioUri(e.clip.dataUri) ? e.clip.dataUri : undefined };
            if (e.picture && e.picture.none === true) { symbolPngCache[String(w).toLowerCase()] = { none: true }; rec.pictureNone = true; }
            else if (e.picture && isAllowedCustomPicture(e.picture.dataUri)) applyPictureRecord(rec, e.picture.dataUri, w, e.picture.credit, 'Saved in My words');
            return rec;
          });
          setControllerPack({ title: 'My saved words', language: 'en', words: enrichItems('My saved words', list), options: { mode: 'vocabulary', includePictures: true } });
          syncWordSource('saved:my-words'); say('Loaded ' + list.length + ' words from My words.');
          return matchBuiltInPictures({ quiet: true }).then(function () { return myRun === sourceLoadRun; });
        });
      }).catch(function () { return false; });
    }
    if (wordSourceSelect) wordSourceSelect.addEventListener('change', function () {
      var val = String(wordSourceSelect.value || '');
      if (val.indexOf('starter:') === 0) applyStarter(val.slice(8));
      else if (val === 'saved:my-words') applyMyWords();
      else if (val === 'saved:vocab') applyVocabMakerWords({ quiet: false });
      else if (val === 'saved:word-sounds') applyWordSoundsMakerWords({ quiet: false });
    });
    if (myWords && isFn(myWords.available) && myWordsOpt) {
      myWords.available().then(function (ok) { return ok ? myWords.list() : []; }).then(function (rows) { if (rows && rows.length) { myWordsOpt.hidden = false; syncSavedGroup(); } }).catch(function () { return null; });
    }
    if (vocabWordsOpt) { var sv = readVocabMakerSaved(); if (sv && sv.words && sv.words.length) { vocabWordsOpt.hidden = false; syncSavedGroup(); } }
    if (wsWordsOpt) { var sw = readWordSoundsMakerSaved(); if (sw && sw.words && sw.words.length) { wsWordsOpt.hidden = false; syncSavedGroup(); } }

    var SHEET_SPECS = {
      flashcards: { suffix: '-flashcards.html', label: '2-sided printable flashcards', build: buildFlashcardsHtml },
      frayer: { suffix: '-frayer.html', label: 'Frayer study sheets', build: buildFrayerHtml },
      'sorting-cards': { suffix: '-sorting-cards.html', label: 'cut-out sorting cards', build: buildSortingCardsHtml },
      worksheet: { suffix: '-worksheet.html', label: 'cloze and matching worksheet', build: buildWorksheetHtml },
      'word-sounds-worksheet': { suffix: '-word-sounds-worksheet.html', label: 'Word Sounds activity worksheet', build: buildWordSoundsWorksheetHtml },
      bingo: { suffix: '-bingo.html', label: 'classroom Bingo boards', build: buildBingoHtml },
      'loop-cards': { suffix: '-loop-cards.html', label: 'I Have, Who Has cards', build: buildLoopGameHtml },
      'word-wall': { suffix: '-word-wall.html', label: 'classroom Word Wall cards', build: buildWordWallHtml },
    };
    var mSup = root.AlloWordPracticeMedia;
    if ($('pe-opt-syllables')) $('pe-opt-syllables').addEventListener('change', function () {
      if (this.parentNode && this.parentNode.classList) this.parentNode.classList.toggle('is-on', !!this.checked);
      if (this.checked && mSup && mSup.ensureSyllableTableLoaded) mSup.ensureSyllableTableLoaded(doc);
    });
    if ($('pe-opt-bold')) $('pe-opt-bold').addEventListener('change', function () { if (this.parentNode && this.parentNode.classList) this.parentNode.classList.toggle('is-on', !!this.checked); });
    if (sheetTypeSelect) sheetTypeSelect.addEventListener('change', function () { syncFindOnlineAndMore(); });
    function mkPeBtn(id, cls, text, attr, fn) {
      var b = doc.createElement('button'); b.type = 'button'; b.id = id; b.className = cls; b.textContent = text;
      if (attr) b.setAttribute(attr, '1');
      b.addEventListener('click', function () { fn(b); });
      return b;
    }
    if (sheetDownloadBtn && sheetTypeSelect) {
      sheetDownloadBtn.addEventListener('click', function () {
        var key = sheetTypeSelect.value, pack = activePack(), items = packItemsOf(pack);
        if (!items.length) { say('Add at least one word below before downloading a printable sheet.'); return; }
        if (key === 'elkonin-boxes' || key === 'frayer-cards') {
          sheetDownloadBtn.disabled = true;
          var ensureDesk = function () {
            if (root.AlloPacketLiteracyDeskCards && typeof root.AlloPacketLiteracyDeskCards.buildElkoninCardsHtml === 'function') {
              return Promise.resolve(root.AlloPacketLiteracyDeskCards);
            }
            return new Promise(function (resolve, reject) {
              var s = doc.createElement('script');
              s.src = 'packets_literacy_desk_cards.js';
              s.async = true;
              s.onload = function () {
                if (root.AlloPacketLiteracyDeskCards && typeof root.AlloPacketLiteracyDeskCards.buildElkoninCardsHtml === 'function') resolve(root.AlloPacketLiteracyDeskCards);
                else reject(new Error('Literacy card builder did not load.'));
              };
              s.onerror = function () { reject(new Error('Could not load packets_literacy_desk_cards.js')); };
              (doc.head || doc.body || doc.documentElement).appendChild(s);
            });
          };
          ensureDesk().then(function (dcApi) {
            var fontVal = presentFontSelect ? presentFontSelect.value : 'arial';
            if (key === 'frayer-cards') {
              var rows = studyCardRows(items, isPresentCheckMode(pack), pack);
              if (!rows.length) { say('Add a word to make a Frayer card.'); return; }
              var fRes = dcApi.buildFrayerVocabCardsHtml({
                title: pack.title || 'Frayer Vocabulary Study Cards', rows: rows, font: fontVal, allRows: true,
              });
              if (fRes.cardCount !== rows.length) {
                say('The card set is incomplete. Reload the page and try again. Your words are still here.');
                return;
              }
              downloadHtmlFile(fRes.html, fRes.fileName);
              say('Download started for ' + fRes.cardCount + (fRes.cardCount === 1 ? ' Frayer card.' : ' Frayer cards.'));
            } else {
              var res = dcApi.buildElkoninCardsHtml({ title: pack.title || 'Elkonin Sound-Box Cards', words: items, font: fontVal });
              downloadHtmlFile(res.html, res.fileName);
              say('Saved Elkonin sound-box cards (' + res.fileName + ', ' + res.wordCount + ' words + Page 2 teacher key).');
            }
          }).catch(function (err) {
            say('Could not build printable literacy cards: ' + String((err && err.message) || err));
          }).finally(function () { sheetDownloadBtn.disabled = false; });
          return;
        }
        var spec = hasOwn(SHEET_SPECS, key) ? SHEET_SPECS[key] : SHEET_SPECS.flashcards;
        if (key === 'loop-cards' && items.length < 2) { say('Add at least 2 words to make an I Have, Who Has loop.'); return; }
        var isCheck = isPresentCheckMode(pack), opts = isCheck ? { syllables: false, bold: false } : sheetReadingOpts();
        var go = function () {
          var fname = slugTitle(pack.title) + spec.suffix, rawHtml = spec.build(pack), supOpts = key === 'word-sounds-worksheet' ? { syllables: false, bold: opts.bold } : opts;
          downloadHtmlFile(!isCheck && mSup && mSup.applySheetReadingSupports ? mSup.applySheetReadingSupports(rawHtml, supOpts) : rawHtml, fname);
          say(key === 'bingo' && items.length < 8 ? 'Saved ' + spec.label + ' (' + fname + '). Fewer than 8 words, so words repeat on each 3x3 board — add 8 or more words for unique squares.' : 'Saved ' + spec.label + ' (' + fname + ').');
        };
        if (!isCheck && opts.syllables && !(root.AlloModules && root.AlloModules.SyllableTableEn) && mSup && mSup.ensureSyllableTableLoaded) mSup.ensureSyllableTableLoaded(doc).then(go, go); else go();
      });
      if (!$('pe-sheet-download-docx') && sheetDownloadBtn.parentNode) sheetDownloadBtn.parentNode.insertBefore(mkPeBtn('pe-sheet-download-docx', 'btn btn-small', 'Word (.docx)', 'data-pe-sheet-docx', function (b) { downloadPresentSheetDocx(sheetTypeSelect.value, null, null, b); }), sheetDownloadBtn.nextSibling);
      if (!$('pe-sheet-send-drive') && sheetDownloadBtn.parentNode) { var afterEl = $('pe-sheet-download-docx') || sheetDownloadBtn; sheetDownloadBtn.parentNode.insertBefore(mkPeBtn('pe-sheet-send-drive', 'btn btn-small', 'Send to Google Docs', 'data-pe-sheet-drive', function (b) { handoffPresentSheetDocxToDrive(sheetTypeSelect.value, null, null, b); }), afterEl.nextSibling); }
    }
    if (openSrBtn) {
      openSrBtn.addEventListener('click', function () { openInSymbolRunner(); });
      if (openSrBtn.parentNode) {
        if (!$('pe-open-vocab-script')) openSrBtn.parentNode.appendChild(mkPeBtn('pe-open-vocab-script', 'btn btn-text btn-small', 'Open Vocab Teacher script', 'data-pe-vocab-script', function () { openInVocabScript(); }));
        if (!$('pe-open-vocab-live')) openSrBtn.parentNode.appendChild(mkPeBtn('pe-open-vocab-live', 'btn btn-text btn-small', 'Teach vocab live', 'data-pe-vocab-live', function () { openInVocabLive(); }));
        if (!$('pe-open-spelling-live')) openSrBtn.parentNode.appendChild(mkPeBtn('pe-open-spelling-live', 'btn btn-text btn-small', 'Teach spelling live', 'data-pe-spelling-live', function () { openInSpellingLive(); }));
      }
    }
    if ($('pe-di-script')) $('pe-di-script').addEventListener('click', function () { openWordCardsDiScript(); });
    if ($('pe-di-download')) $('pe-di-download').addEventListener('click', function () { downloadWordCardsDiScript(); });
    if ($('pe-teach-sounds')) $('pe-teach-sounds').addEventListener('click', function () { openInSoundTeach(); });
    var clearBtn = $('pe-clear-local');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        try {
          root.localStorage.removeItem('alloflow_word_practice_setup');
          root.localStorage.removeItem('alloflow-word-practice-setup-v1');
          root.localStorage.removeItem(PRESENT_FONT_KEY);
          if (presentFontSelect) presentFontSelect.value = 'arial';
          applyLivePresentFont();
          if (clearStatusEl) clearStatusEl.textContent = 'Cleared saved choices on this browser.';
        } catch (_) { if (clearStatusEl) clearStatusEl.textContent = 'Browser storage could not be cleared here.'; }
      });
    }
    if (myWords && isFn(myWords.onChange)) {
      myWords.onChange(function () {
        if (myWordsOpt && isFn(myWords.list)) myWords.list().then(function (rows) { if (rows && rows.length) { myWordsOpt.hidden = false; syncSavedGroup(); } }).catch(function () {});
        matchBuiltInPictures({ quiet: true });
      });
    }
    var rawHash = (root.location && root.location.hash) || '';
    var fromVocabHash = false, fromWsHash = false, hashWordsRaw = '', wantAutoScript = false, wantCheckMode = false, hashWords = [];
    if (rawHash && rawHash.charAt(0) === '#') {
      rawHash.slice(1).split('&').forEach(function (seg) {
        var trimmed = String(seg || '').trim();
        if (!trimmed) return;
        var low = trimmed.toLowerCase();
        if (low === 'from-vocab') { fromVocabHash = true; return; }
        if (low === 'from-word-sounds') { fromWsHash = true; return; }
        if (low === 'check-mode') { wantCheckMode = true; return; }
        if (low === 'practice-mode') { wantCheckMode = false; return; }
        var eq = trimmed.indexOf('=');
        if (eq <= 0) return;
        var k = trimmed.slice(0, eq).trim().toLowerCase();
        var v = trimmed.slice(eq + 1);
        if ((k === 'words' || k === 'rehearse') && !hashWordsRaw) hashWordsRaw = v;
        else if (k === 'script' && String(v).trim() === '1') wantAutoScript = true;
      });
    }
    var blockedHashScript = !!(wantCheckMode && wantAutoScript);
    if (wantCheckMode) wantAutoScript = false;
    if (hashWordsRaw) {
      try {
        var seenHash = Object.create(null);
        decodeURIComponent(hashWordsRaw.slice(0, 4000)).split(/[,;\r\n]+/).forEach(function (w) {
          var clean = String(w || '').replace(/\s+/g, ' ').trim().slice(0, 80), key = clean.toLowerCase();
          if (!clean || seenHash[key] || hashWords.length >= 60) return;
          seenHash[key] = true; hashWords.push(clean);
        });
      } catch (_) { hashWords = []; }
      try { if (root.history && isFn(root.history.replaceState) && root.location) root.history.replaceState(null, '', root.location.pathname + root.location.search); } catch (_) {}
    } else if (wantAutoScript || wantCheckMode) {
      try { if (root.history && isFn(root.history.replaceState) && root.location) root.history.replaceState(null, '', root.location.pathname + root.location.search); } catch (_) {}
    }
    ensureVocabBankLoaded().then(function () {
      var savedNow = readVocabMakerSaved(), savedWsNow = readWordSoundsMakerSaved();
      if (vocabWordsOpt && savedNow && savedNow.words && savedNow.words.length) { vocabWordsOpt.hidden = false; syncSavedGroup(); }
      if (wsWordsOpt && savedWsNow && savedWsNow.words && savedWsNow.words.length) { wsWordsOpt.hidden = false; syncSavedGroup(); }
      var finishHashScript = function () {
        if (wantCheckMode) {
          if (lastPack && typeof lastPack === 'object') lastPack.packetMode = 'check';
          if (blockedHashScript) say('Teacher scripts are for practice drills, not Check mode.');
          return;
        }
        if (wantAutoScript) { wantAutoScript = false; openWordCardsDiScript(); }
      };
      if (hashWords.length) {
        return ensureVocabBankFor(hashWords).then(function () {
          var enrichedHash = enrichItems('Practice missed words', hashWords);
          setControllerPack({ title: 'Practice missed words', language: 'en', packetMode: wantCheckMode ? 'check' : undefined, words: enrichedHash, options: { mode: 'vocabulary', includePictures: true } });
          syncWordSource('custom', 'Words from link (' + enrichedHash.length + ')'); say('Loaded ' + enrichedHash.length + ' words to practice.');
          finishHashScript();
          return matchBuiltInPictures({ quiet: true });
        });
      }
      if (fromVocabHash && savedNow && savedNow.words && savedNow.words.length) {
        if (wordSourceSelect) wordSourceSelect.value = 'saved:vocab';
        return Promise.resolve(applyVocabMakerWords({ quiet: false })).then(function (r) { finishHashScript(); return r; });
      }
      if (fromWsHash && savedWsNow && savedWsNow.words && savedWsNow.words.length) {
        if (wordSourceSelect) wordSourceSelect.value = 'saved:word-sounds';
        return Promise.resolve(applyWordSoundsMakerWords({ quiet: false })).then(function (r) { finishHashScript(); return r; });
      }
      finishHashScript();
      return matchBuiltInPictures({ quiet: true });
    });
    ensurePhonemeClips();
  }

  var presentDocxPromise = null, presentPrintCardsPromise = null;
  function ensurePresentPrintCards() {
    if (doc && doc.head && isFn(doc.createElement) && !(doc.querySelector && doc.querySelector('link[href="packets-print-cards.css"]'))) {
      try { var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = 'packets-print-cards.css'; l.setAttribute('data-allo-print-cards-css', '1'); doc.head.appendChild(l); } catch (_) {}
    }
    var hasCards = function () { return !!(root.AlloPacketPrintCards && isFn(root.AlloPacketPrintCards.openWordCardsDiScript)); };
    if (hasCards()) return Promise.resolve(root.AlloPacketPrintCards);
    if (presentPrintCardsPromise) return presentPrintCardsPromise;
    return (presentPrintCardsPromise = loadLocalPresentScript('packets-print-cards.js', hasCards).then(function (ok) { if (!ok) { presentPrintCardsPromise = null; return null; } return root.AlloPacketPrintCards || null; }));
  }
  function wordCardsDiScriptState(packArg) {
    var pack = activePack(packArg), items = packItemsOf(pack), sylTbl = (root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    return {
      kind: 'word_cards_di_script', title: String((pack && pack.title) || '').trim() || 'Word Cards', mode: isPresentCheckMode(pack) ? 'probe' : 'practice',
      entries: items.map(function (it) {
        var w = String((it && it.word) || '').trim(), phs = Array.isArray(it && it.phonemes) && it.phonemes.length ? it.phonemes : (Array.isArray(it && it.sounds) ? it.sounds : []), syl = '';
        if (w && sylTbl && isFn(sylTbl.lookup)) {
          try { var f = sylTbl.lookup(w.toLowerCase()), ps = Array.isArray(f) ? f : (f && !f.check && Array.isArray(f.parts) ? f.parts : null); if (ps && ps.length > 1) syl = ps.join('\u00b7'); } catch (_) {}
        }
        return { word: w, phonemes: phs, definition: String((it && (it.definition || it.meaning)) || '').trim(), example: String((it && it.example) || '').trim(), syllables: syl };
      }).filter(function (e) { return !!e.word; }),
    };
  }
  function openWordCardsDiScript(packArg) {
    var st = wordCardsDiScriptState(packArg);
    if (st.mode === 'probe') { say('Teacher scripts are for practice drills, not Check mode.'); return Promise.resolve(false); }
    if (!st.entries.length) { say('Add at least one word below before opening the Teacher script.'); return Promise.resolve(false); }
    return ensurePresentPrintCards().then(function (pc) {
      if (pc && isFn(pc.openWordCardsDiScript)) { pc.openWordCardsDiScript(st); return true; }
      say('Could not open the Teacher script on this browser.'); return false;
    }).catch(function () { say('Could not open the Teacher script on this browser.'); return false; });
  }
  function downloadWordCardsDiScript(packArg) {
    var st = wordCardsDiScriptState(packArg);
    if (st.mode === 'probe') { say('Teacher scripts are for practice drills, not Check mode.'); return Promise.resolve(false); }
    if (!st.entries.length) { say('Add at least one word below before downloading the Teacher script.'); return Promise.resolve(false); }
    return ensurePresentPrintCards().then(function (pc) {
      var html = pc && isFn(pc.buildWordCardsDiScriptHtml) ? pc.buildWordCardsDiScriptHtml(st) : '';
      if (!html) { say('Could not build the printable Teacher script on this browser.'); return false; }
      var stem = slugTitle(st.title || 'word-cards');
      downloadHtmlFile(html, stem + '-teacher-di-script.html');
      say('Downloaded ' + stem + '-teacher-di-script.html.'); return true;
    }).catch(function () { say('Could not build the printable Teacher script on this browser.'); return false; });
  }
  function loadLocalPresentScript(file, isReady) {
    if (isReady()) return Promise.resolve(true);
    return new Promise(function (resolve) {
      var settled = false, timer = 0, sc = null;
      var finish = function (ok) { if (settled) return; settled = true; if (timer) { try { root.clearTimeout(timer); } catch (_) {} timer = 0; } if (!ok) { try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {} } resolve(!!ok); };
      try {
        sc = doc.createElement('script'); sc.src = file; sc.async = true;
        sc.onload = function () { finish(!!isReady()); }; sc.onerror = function () { finish(false); };
        if (isFn(root.setTimeout)) timer = root.setTimeout(function () { finish(!!isReady()); }, 12000);
        (doc.head || doc.body || doc.documentElement).appendChild(sc);
      } catch (_) { finish(false); }
    });
  }
  function ensurePresentDocxTools() {
    var ready = function () { return !!(root.AlloPacketZip && (root.AlloPacketDocx || root.AlloPacketsDocx)); };
    if (ready()) return Promise.resolve(root.AlloPacketDocx || root.AlloPacketsDocx);
    if (presentDocxPromise) return presentDocxPromise;
    return (presentDocxPromise = loadLocalPresentScript('packets_zip.js', function () { return !!root.AlloPacketZip; })
      .then(function (ok) { return ok ? loadLocalPresentScript('packets_docx.js', function () { return !!(root.AlloPacketDocx || root.AlloPacketsDocx); }) : false; })
      .then(function (ok) { if (!ok) { presentDocxPromise = null; return null; } return root.AlloPacketDocx || root.AlloPacketsDocx || null; }));
  }
  function readSharedPresentUdl() {
    var sh = readLocalJson(SHARED_UDL_KEY);
    if (!sh || typeof sh !== 'object' || Array.isArray(sh)) return { pageSize: 'letter', bilingualLang: '', selfReflection: false };
    return { pageSize: String(sh.pageSize || '').trim().toLowerCase() === 'a4' ? 'a4' : 'letter', bilingualLang: typeof sh.bilingualLang === 'string' ? sh.bilingualLang.trim().toLowerCase() : '', selfReflection: !!sh.selfReflection };
  }
  function itemPictureUriOf(it) {
    if (!it || typeof it !== 'object' || it.pictureNone) return '';
    return typeof it.image === 'string' && it.image ? it.image : (it.picture && typeof it.picture === 'object' && typeof it.picture.src === 'string') ? it.picture.src : (typeof it.picture === 'string' && it.picture) ? it.picture : '';
  }
  function presentCreditsOf(items) {
    var seen = Object.create(null), out = [];
    (items || []).forEach(function (it) { var c = it && it.imageCredit ? String(it.imageCredit).trim() : ''; if (c && !seen[c]) { seen[c] = true; out.push(c); } });
    return out;
  }
  function buildSheetDocxSpec(sheetKey, packArg, extraOpts) {
    var key = String(sheetKey || (sheetTypeSelect && sheetTypeSelect.value) || 'flashcards').trim();
    var pack = activePack(packArg);
    var items = packItemsOf(pack);
    if (!items.length) return null;
    if (key === 'loop-cards' && items.length < 2) return null;
    var udl = readSharedPresentUdl();
    var eo = extraOpts && typeof extraOpts === 'object' ? extraOpts : {};
    var fontEntry = PRESENT_FONTS[normalizePresentFont(eo.fontId || currentPresentFont())] || PRESENT_FONTS.arial;
    var pageSize = eo.pageSize === 'a4' ? 'a4' : (eo.pageSize === 'letter' ? 'letter' : udl.pageSize);
    var isCheck = isPresentCheckMode(pack, eo);
    var readOpts = sheetReadingOpts();
    var syllablesOn = isCheck ? false : (eo.syllables !== undefined ? !!eo.syllables : !!readOpts.syllables);
    var gloss = isCheck ? undefined : ((eo.bilingualGlossary) || (pack && pack.bilingualGlossary) || (pack && pack.options && pack.options.bilingualGlossary));
    var langs = isCheck ? undefined : ((eo.homeLanguages) || (pack && pack.homeLanguages) || (pack && pack.options && pack.options.homeLanguages));
    var biLang = isCheck ? '' : (eo.bilingualLang !== undefined ? String(eo.bilingualLang || '') : (udl.bilingualLang || (Array.isArray(langs) && langs[0] ? String(langs[0]) : '')));
    var selfReflection = !isCheck && (eo.selfReflection !== undefined ? !!eo.selfReflection : !!udl.selfReflection);
    var titleBase = String((pack && pack.title) || 'Word Cards').trim() || 'Word Cards';
    var baseSlug = slugTitle(titleBase);
    var credits = presentCreditsOf(items);
    var commonOpts = {
      fontFamily: fontEntry.docx,
      pageSize: pageSize,
      syllablesOn: syllablesOn,
      mode: isCheck ? 'probe' : 'practice',
      selfReflection: selfReflection,
      bilingualLang: biLang || undefined,
      homeLanguages: langs,
      bilingualGlossary: gloss,
      credits: credits,
    };

    var baseModel = {
      mode: isCheck ? 'probe' : 'practice',
      bilingualLang: biLang || undefined,
      homeLanguages: langs,
      bilingualGlossary: gloss,
      credits: credits,
    };

    if (key === 'flashcards' || key === 'sorting-cards' || key === 'word-wall') {
      var isDuplexCards = key === 'flashcards';
      var perPage = key === 'sorting-cards' ? 6 : 4;
      var pagesMode = isDuplexCards ? 'both' : 'cards';
      var cardTitle = key === 'word-wall' ? (titleBase + ' \u2014 Classroom Word Wall')
        : (key === 'sorting-cards' ? (titleBase + ' \u2014 Cut-Out Sorting Cards') : (titleBase + ' \u2014 2-Sided Flashcards'));
      var suffix = key === 'word-wall' ? '-word-wall.docx' : (key === 'sorting-cards' ? '-sorting-cards.docx' : '-flashcards.docx');
      return {
        method: 'buildWordCardsDocx',
        label: key === 'word-wall' ? 'classroom Word Wall (.docx)' : (key === 'sorting-cards' ? 'cut-out sorting cards (.docx)' : '2-sided flashcards (.docx)'),
        filename: baseSlug + suffix,
        model: Object.assign({}, baseModel, {
          title: cardTitle,
          duplex: isDuplexCards,
          cards: items.map(function (it) {
            return {
              word: String(it.word || '').trim(),
              displayWord: String(it.word || '').trim(),
              pictureUri: itemPictureUriOf(it),
              definition: isDuplexCards ? String(it.definition || it.meaning || '').trim() : '',
              example: isDuplexCards ? String(it.example || '').trim() : '',
              pos: isDuplexCards ? String(it.pos || '').trim() : '',
            };
          }),
        }),
        opts: Object.assign({}, commonOpts, { size: perPage, pages: pagesMode, lines: true, duplex: isDuplexCards, filename: baseSlug + suffix }),
      };
    }

    if (key === 'frayer-cards') {
      var studyRows = studyCardRows(items, isCheck, pack);
      if (!studyRows.length) return null;
      var cardFile = baseSlug + '-frayer-cards.docx';
      return {
        method: 'buildGeneralHandoutDocx',
        label: 'Frayer vocabulary cards (.docx)',
        filename: cardFile,
        model: Object.assign({}, baseModel, {
          title: titleBase + ' · Frayer vocabulary cards',
          sections: studyRows.map(function (row, index) {
            return {
              type: 'boxes', columns: 2, heading: (index + 1) + '. ' + row.word,
              items: [
                { title: 'Meaning', detail: row.def || '', writeLines: row.def ? 0 : 2 },
                { title: 'Word part or related word', detail: row.parts || '', writeLines: row.parts ? 0 : 2 },
                { title: 'Real-life example', detail: row.example || '', writeLines: row.example ? 0 : 2 },
                { title: 'What does not fit?', detail: 'Give a non-example and write your own sentence.', writeLines: 2 },
              ],
            };
          }),
        }),
        opts: Object.assign({}, commonOpts, { answerKeyOn: false, filename: cardFile }),
      };
    }

    if (key === 'frayer') {
      return {
        method: 'buildVocabFrayerDocx',
        label: 'Frayer study sheets (.docx)',
        filename: baseSlug + '-frayer.docx',
        model: Object.assign({}, baseModel, {
          title: titleBase,
          workedExamples: isCheck ? [] : [{ label: 'Frayer Model Example (Practice)', text: 'Parallel example for "habitat": Definition = natural home of a plant or animal | Characteristics = provides food, water, and shelter | Example = coral reef | Non-Example = plastic display case.' }],
          words: items.map(function (it) {
            return {
              word: String(it.word || '').trim(),
              definition: isCheck ? '' : String(it.definition || it.meaning || '').trim(),
              example: isCheck ? '' : String(it.example || '').trim(),
              pictureUri: itemPictureUriOf(it),
            };
          }),
        }),
        opts: Object.assign({}, commonOpts, { filename: baseSlug + '-frayer.docx' }),
      };
    }

    if (key === 'worksheet') {
      var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      var alphaLabel = function (idx) {
        var n = Math.max(0, Math.floor(Number(idx) || 0)), out = '';
        do { out = letters.charAt(n % 26) + out; n = Math.floor(n / 26) - 1; } while (n >= 0);
        return out;
      };
      var withDefs = items.filter(function (it) { return String(it.definition || it.meaning || '').trim(); });
      var matchSource = withDefs.length ? withDefs : items;
      var defOrder = matchSource.map(function (it, idx) { return { idx: idx, def: String(it.definition || it.meaning || ('Meaning for ' + it.word)).trim() }; });
      if (defOrder.length > 1) defOrder.push(defOrder.shift());
      var letterByIdx = Object.create(null);
      var matchDefs = defOrder.map(function (dRow, di) { var ltr = alphaLabel(di); letterByIdx[dRow.idx] = ltr; return { letter: ltr, meaning: dRow.def }; });
      var matchWords = matchSource.map(function (it, idx) { return { word: String(it.word || '').trim(), meaning: String(it.definition || it.meaning || '').trim(), answerLetter: letterByIdx[idx] || 'A' }; });
      var clozeItems = items.map(function (it, idx) {
        var w = String(it.word || '').trim(), ex = String(it.example || '').trim();
        if (!w || !ex) return null;
        var esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), reFirst = new RegExp('\\b' + esc + '\\b', 'i'), reAll = new RegExp('\\b' + esc + '\\b', 'gi'), m = reFirst.exec(ex);
        return { num: idx + 1, word: w, answer: w, hasCloze: true, before: m ? ex.slice(0, m.index) : (ex + ' ('), after: m ? ex.slice(m.index + m[0].length).replace(reAll, '__________') : ')', sentence: m ? ex.replace(reAll, '__________') : (ex + ' (__________)'), completed: m ? ex : (ex + ' (' + w + ')') };
      }).filter(Boolean);
      return {
        method: 'buildVocabDocx',
        label: 'vocabulary study worksheet (.docx)',
        filename: baseSlug + '-worksheet.docx',
        model: Object.assign({}, baseModel, {
          title: titleBase + ' \u2014 Vocabulary Study Worksheet',
          wordBank: items.map(function (it) { return String(it.word || '').trim(); }).filter(Boolean),
          matchWords: matchWords, matchDefs: matchDefs, clozeItems: clozeItems,
          entries: items.map(function (it) { return { word: String(it.word || '').trim(), meaning: String(it.definition || it.meaning || '').trim(), example: String(it.example || '').trim() }; }),
          workedExamples: isCheck ? [] : [
            { label: 'Match Word to Meaning', text: 'Parallel example: Look for key clue words in the definition ("a huge area of salt water" -> "ocean") and check the part of speech.' },
            { label: 'Context Clues (Fill in the Blank)', text: 'Parallel example: "The desert is very ____ because rain rarely falls." Clue: "rain rarely falls" -> "arid" fits best.' }
          ],
        }),
        opts: Object.assign({}, commonOpts, { answerKeyOn: true, filename: baseSlug + '-worksheet.docx' }),
      };
    }

    if (key === 'word-sounds-worksheet') {
      var mapItems = items.map(function (it) {
        var w = String(it.word || '').trim(), ph = Array.isArray(it.phonemes) && it.phonemes.length ? it.phonemes : w.split('');
        return { word: w, soundCount: ph.length || w.length || 3, phonemes: ph.map(function (p) { return typeof p === 'string' ? p : String((p && (p.label || p.soundKey)) || ''); }).filter(Boolean), pictureUri: itemPictureUriOf(it) };
      });
      var decItems = items.map(function (it) { return { word: String(it.word || '').trim(), pictureUri: itemPictureUriOf(it) }; });
      return {
        method: 'buildWordSoundsDocx',
        label: 'Word Sounds activity worksheet (.docx)',
        filename: baseSlug + '-word-sounds-worksheet.docx',
        model: Object.assign({}, baseModel, {
          title: titleBase + ' \u2014 Word Sounds Worksheet',
          workedExamples: isCheck ? [] : [
            { label: 'Sound-to-Letter Mapping', text: 'Parallel example: Say "ship" slowly -> /sh/ /i/ /p/ (3 sounds, 3 boxes: [sh] [i] [p]).' },
            { label: 'Blending & Syllables', text: 'Parallel example: Slide sounds smoothly (/m/-/a/-/p/ -> "map") or clap each vowel beat ("bas-ket" = 2 syllables).' }
          ],
          sections: [
            { activity: 'mapping', label: 'Part 1 \u2014 Sound Boxes', directions: 'Say each word slowly and write one sound in each box.', items: mapItems },
            { activity: 'decoding', label: 'Part 2 \u2014 Read Each Word Aloud', directions: 'Read each word aloud clearly and check off both boxes.', items: decItems },
          ],
        }),
        opts: Object.assign({}, commonOpts, { answerKeyOn: true, hints: !isCheck, filename: baseSlug + '-word-sounds-worksheet.docx' }),
      };
    }

    if (key === 'bingo') {
      var words = items.map(function (it) { return String(it.word || '').trim(); }).filter(Boolean), boardSections = [];
      for (var bi = 0; bi < 4; bi++) {
        var grid = [];
        for (var r = 0; r < 3; r++) {
          var row = [];
          for (var c = 0; c < 3; c++) {
            if (r === 1 && c === 1) { row.push('FREE'); continue; }
            var slot = r * 3 + c;
            row.push(words[(slot + bi * 3 + (slot > 4 ? -1 : 0)) % words.length]);
          }
          grid.push(row);
        }
        boardSections.push({ type: 'table', heading: 'Bingo Board ' + (bi + 1), directions: 'Listen for the word or definition and mark the matching square. Three in a row wins.', columns: ['B', 'I', 'N'], rows: grid });
      }
      boardSections.push({ type: 'table', heading: 'Teacher Caller List', columns: ['Word', 'Definition / Clue'], rows: items.map(function (it) { return [String(it.word || '').trim(), String(it.definition || it.meaning || it.example || 'Read word aloud').trim()]; }) });
      return {
        method: 'buildGeneralHandoutDocx',
        label: 'classroom Bingo boards (.docx)',
        filename: baseSlug + '-bingo.docx',
        model: Object.assign({}, baseModel, { title: titleBase + ' \u2014 Classroom Bingo Boards', subtitle: '4 printable 3\u00d73 classroom boards + teacher caller list.', sections: boardSections }),
        opts: Object.assign({}, commonOpts, { answerKeyOn: false, filename: baseSlug + '-bingo.docx' }),
      };
    }

    var loopRows = items.map(function (it, idx) {
      var next = items[(idx + 1) % items.length], clue = String(next.definition || next.meaning || next.example || ('the word "' + next.word + '"')).trim();
      return ['Card ' + (idx + 1) + (idx === 0 ? ' (START)' : ''), 'I have: ' + String(it.word || '').trim(), 'Who has: ' + clue + '?'];
    });
    return {
      method: 'buildGeneralHandoutDocx',
      label: 'I Have, Who Has loop cards (.docx)',
      filename: baseSlug + '-loop-cards.docx',
      model: Object.assign({}, baseModel, {
        title: titleBase + ' \u2014 I Have, Who Has Loop Cards',
        subtitle: 'Cut along rows. Card 1 starts the loop and connects all ' + items.length + ' cards back to the beginning.',
        sections: [{ type: 'table', heading: 'Cut-Out Loop Strips', columns: ['Card', 'I Have...', 'Who Has...?'], rows: loopRows }],
      }),
      opts: Object.assign({}, commonOpts, { answerKeyOn: false, filename: baseSlug + '-loop-cards.docx' }),
    };
  }
  function ensurePresentHandoff() {
    if (root.AlloPacketHandoff && typeof root.AlloPacketHandoff.redirect === 'function') return Promise.resolve(root.AlloPacketHandoff);
    return loadLocalPresentScript('packets_handoff.js', function () { return !!(root.AlloPacketHandoff && typeof root.AlloPacketHandoff.redirect === 'function'); }).then(function (ok) { return ok ? root.AlloPacketHandoff : null; });
  }
  function runPresentSheetDocx(sheetKey, packArg, extraOpts, btn, toDrive) {
    var key = String(sheetKey || (sheetTypeSelect && sheetTypeSelect.value) || 'flashcards').trim(), pack = activePack(packArg), items = packItemsOf(pack);
    if (!items.length) { say(toDrive ? 'Add at least one word below before sending a Word sheet to Google Docs.' : 'Add at least one word below before downloading a Word sheet.'); return Promise.resolve(false); }
    if (key === 'loop-cards' && items.length < 2) { say('Add at least 2 words to make an I Have, Who Has loop.'); return Promise.resolve(false); }
    if (btn) btn.disabled = true;
    say(toDrive ? 'Preparing Word sheet for Send to Google Drive...' : 'Preparing Word sheet (.docx)...');
    var needSyl = sheetReadingOpts().syllables && !(root.AlloModules && root.AlloModules.SyllableTableEn) && root.AlloWordPracticeMedia && isFn(root.AlloWordPracticeMedia.ensureSyllableTableLoaded);
    var preLoad = needSyl ? root.AlloWordPracticeMedia.ensureSyllableTableLoaded(doc).catch(function () {}) : Promise.resolve();
    return preLoad.then(function () { return Promise.all([ensurePresentDocxTools(), toDrive ? ensurePresentHandoff() : Promise.resolve(null)]); }).then(function (pair) {
      var docxLib = pair[0], handoff = pair[1];
      if (!docxLib || !root.AlloPacketZip || (toDrive && !handoff)) { say(toDrive ? 'Could not prepare the Google Docs handoff. Use Word (.docx) instead.' : 'Could not load the Word sheet builder. Use Download (.html) instead.'); return false; }
      var spec = buildSheetDocxSpec(key, pack, extraOpts);
      if (!spec || typeof docxLib[spec.method] !== 'function') { say('Could not prepare that Word sheet.'); return false; }
      var prep = typeof docxLib.prepareImagesAsync === 'function' ? docxLib.prepareImagesAsync(spec.model, root, doc).catch(function () { return spec.model; }) : Promise.resolve(spec.model);
      return Promise.resolve(prep).then(function (readyModel) {
        var res = docxLib[spec.method](readyModel || spec.model, Object.assign({ zip: root.AlloPacketZip }, spec.opts));
        if (toDrive) {
          if (!res || !res.bytes) { say('Could not create the Word sheet (.docx).'); return false; }
          var raw = res.bytes, buf = raw.buffer.slice(raw.byteOffset || 0, (raw.byteOffset || 0) + raw.byteLength);
          return handoff.redirect({ name: res.filename || spec.filename || 'word-sheet.docx', bytes: buf }, 'packets-drive.html', '#deliver-file').then(function () { return true; });
        }
        if (typeof docxLib.downloadDocx === 'function' && docxLib.downloadDocx(res, root, doc)) { say('Saved ' + spec.label + ' (' + res.filename + ').'); return true; }
        say('This browser could not save the Word sheet.'); return false;
      });
    }).catch(function () { say(toDrive ? 'Could not hand off to Send to Google Drive. Use Word (.docx) instead.' : 'Could not create the Word sheet (.docx).'); return false; }).then(function (ok) { if (btn) btn.disabled = false; return ok; });
  }
  function handoffPresentSheetDocxToDrive(sheetKey, packArg, extraOpts, btn) { return runPresentSheetDocx(sheetKey, packArg, extraOpts, btn, true); }
  function downloadPresentSheetDocx(sheetKey, packArg, extraOpts, btn) { return runPresentSheetDocx(sheetKey, packArg, extraOpts, btn, false); }

  init();
  root.AlloPacketsPresentExport = {
    applyStarter: applyStarter, matchBuiltInPictures: matchBuiltInPictures, loadVocabMakerWords: applyVocabMakerWords, loadWordSoundsMakerWords: applyWordSoundsMakerWords,
    buildFlashcardsHtml: buildFlashcardsHtml, buildFrayerHtml: buildFrayerHtml, buildSortingCardsHtml: buildSortingCardsHtml, buildWorksheetHtml: buildWorksheetHtml,
    buildWordSoundsWorksheetHtml: buildWordSoundsWorksheetHtml, buildBingoHtml: buildBingoHtml, buildLoopGameHtml: buildLoopGameHtml, buildWordWallHtml: buildWordWallHtml,
    buildSheetDocxSpec: buildSheetDocxSpec, downloadSheetDocx: downloadPresentSheetDocx,
    wordCardsDiScriptState: wordCardsDiScriptState, openDiScript: openWordCardsDiScript,
    buildPresentationHtml: buildPresentationHtml, enhancePresentationHtml: enhancePresentationHtml, getPresentFont: currentPresentFont, PRESENT_FONTS: PRESENT_FONTS,
    openInSymbolRunner: openInSymbolRunner, buildSoundTeachHref: buildSoundTeachHref, openInSoundTeach: openInSoundTeach, buildVocabScriptHref: buildVocabScriptHref, openInVocabScript: openInVocabScript, buildVocabLiveHref: buildVocabLiveHref, openInVocabLive: openInVocabLive, buildSpellingLiveHref: buildSpellingLiveHref, openInSpellingLive: openInSpellingLive, resolveEntry: resolveEntry, searchSymbols: searchSymbols,
    prefersReducedMotion: prefersReducedMotion,
    getPack: function () { return lastPack; }, getController: function () { return controller; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
