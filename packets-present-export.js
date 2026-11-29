// Standalone Present & Export on AlloFlow Packets (packets-present-export.html).
(function (root) {
  'use strict';

  var doc = root.document, $ = function (id) { return doc.getElementById(id); };
  function isFn(f) { return typeof f === 'function'; }
  var statusEl = $('pe-status'), clearStatusEl = $('pe-clear-status'), host = $('present-export-host');
  var wordSourceSelect = $('pe-word-source'), savedGroupEl = $('pe-saved-group'), myWordsOpt = $('pe-load-my-words');
  var vocabWordsOpt = $('pe-load-vocab-words'), wsWordsOpt = $('pe-load-ws-words'), customWordOpt = $('pe-custom-opt');
  var sheetTypeSelect = $('pe-sheet-type'), sheetDownloadBtn = $('pe-sheet-download'), openSrBtn = $('pe-open-symbol-runner');
  var findOnlineLink = $('pe-find-online'), moreNowEl = $('pe-more-now'), presentFontSelect = $('f-present-font');
  var PRESENT_FONT_KEY = 'alloflow-packets-present-font/1', SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var PRESENT_FONTS = {
    arial: { id: 'arial', label: 'Default Arial', css: 'Arial, Helvetica, sans-serif' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif' },
    andika: { id: 'andika', label: 'Andika', css: 'Andika, Verdana, sans-serif' },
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
  function say(text) { if (statusEl) statusEl.textContent = text || ''; }

  var STARTERS = (function () {
    var mod = root.AlloPacketWordStarters;
    if (mod && mod.BY_ID && typeof mod.BY_ID === 'object') return mod.BY_ID;
    var map = Object.create(null);
    if (mod && Array.isArray(mod.LIST)) { mod.LIST.forEach(function (set) { if (set && set.id) map[set.id] = set; }); return map; }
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
    return map;
  })();

  var dictionary = isFn(root.createWordSoundsPhonemeData) ? root.createWordSoundsPhonemeData() : null;
  var wsCore = isFn(root.createWordSoundsCore) ? root.createWordSoundsCore({ phonemes: dictionary }) : null;
  var vocabBank = root.AlloVocabBank || null, symbols = root.AlloModules && root.AlloModules.WordSoundsSymbols ? root.AlloModules.WordSoundsSymbols : null;
  var loader = root.AlloWordSoundsTakeHome || null, media = root.AlloVocabMedia || null, myWords = root.AlloPacketMyWords || null;
  var wp = root.AlloModules && root.AlloModules.WordPractice ? root.AlloModules.WordPractice : null;
  var phonemeBank = Object.create(null), symbolPngCache = Object.create(null), controller = null, lastPack = null, lastPackItemsByWord = Object.create(null), pptxPromise = null, symbolsLoadPromise = null;

  function setControllerPack(packConfig) {
    lastPack = packConfig || null; lastPackItemsByWord = Object.create(null);
    (packConfig && Array.isArray(packConfig.words) ? packConfig.words : []).forEach(function (it) { if (it && it.word) lastPackItemsByWord[String(it.word).toLowerCase()] = it; });
    if (controller && isFn(controller.setPack)) controller.setPack(packConfig);
    syncFindOnlineAndMore(packConfig);
  }
  function safeJsonParse(raw) { return JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); }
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
  if (!isFn(root.getWordShardAudio) && media && isFn(media.clips) && loader) {
    root.getWordShardAudio = function (word) {
      var clean = String(word == null ? '' : word).trim().toLowerCase();
      return !clean ? Promise.resolve('') : media.clips([clean], loader).then(function (out) { return out && out[clean] ? out[clean] : ''; }).catch(function () { return ''; });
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
  function applyStarter(id) {
    var starter = hasOwn(STARTERS, id) ? STARTERS[id] : null;
    if (!starter || !controller) return;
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
    if (!quiet) say('Loading built-in pictures...');
    return Promise.all([ensureSymbolsLoaded().catch(function () { return null; }), ensureVocabBankFor(list), mergeMyWordsEntries(list)]).then(function (results) {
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
        var existingPack = isFn(controller.getPack) ? controller.getPack() : lastPack, byWord = Object.create(null);
        ((existingPack && (Array.isArray(existingPack.items) ? existingPack.items : existingPack.words)) || []).forEach(function (it) { if (it && it.word) byWord[String(it.word).toLowerCase()] = it; });
        var words = list.map(function (word) {
          var k = word.toLowerCase(), prev = byWord[k] || lastPackItemsByWord[k], saved = savedByWord[word] || savedByWord[k];
          var rec = prev ? Object.assign({}, prev, { word: word }) : { word: word };
          if (saved && saved.clip && isAudioUri(saved.clip.dataUri) && !rec.wordAudio) rec.wordAudio = saved.clip.dataUri;
          if (saved && saved.sounds && Array.isArray(saved.sounds.sounds) && (!rec.phonemes || !rec.phonemes.length)) rec.phonemes = saved.sounds.sounds;
          if (saved && saved.picture && saved.picture.none === true) { clearPictureRecord(rec); rec.pictureNone = true; }
          else {
            delete rec.pictureNone;
            if (saved && saved.picture && isAllowedCustomPicture(saved.picture.dataUri) && !rec.image && !(rec.picture && rec.picture.src)) applyPictureRecord(rec, saved.picture.dataUri, word, saved.picture.credit, 'Saved in My words');
          }
          return rec;
        });
        setControllerPack({ title: currentHostTitle(), language: 'en', words: enrichItems(currentHostTitle(), words), options: { mode: 'vocabulary', includePictures: true } });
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
  function readLocalJson(key) {
    try { var st = root.localStorage, raw = st && isFn(st.getItem) ? st.getItem(key) : null; return raw ? safeJsonParse(raw) : null; } catch (_) { return null; }
  }
  function readVocabMakerSaved() {
    var saved = readLocalJson('alloflow-packets-vocab/1');
    if (!saved || typeof saved !== 'object') return null;
    var edits = readLocalJson('alloflow-packets-vocab-edits/1');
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
    return items.length ? { title: (saved.title && String(saved.title).trim()) || 'Vocabulary packet words', words: items } : null;
  }
  function applyVocabMakerWords(opts) {
    var quiet = !!(opts && opts.quiet);
    return ensureVocabBankLoaded().then(function () { var f = readVocabMakerSaved(); return ensureVocabBankFor(f && f.words ? f.words : []); }).then(function () {
      var data = readVocabMakerSaved();
      if (!data || !data.words || !data.words.length) { if (!quiet) say('No saved Vocabulary maker words found in this browser yet.'); return false; }
      var enriched = enrichItems(data.title, data.words);
      setControllerPack({ title: data.title, language: 'en', words: enriched, options: { mode: 'vocabulary', includePictures: true } });
      syncWordSource('saved:vocab'); say('Loaded ' + enriched.length + ' words from Vocabulary maker.');
      return matchBuiltInPictures({ quiet: true }).then(function () { return true; });
    });
  }
  function readWordSoundsMakerSaved() {
    var saved = readLocalJson('alloflow-packets-maker/1');
    if (!saved || typeof saved !== 'object') return null;
    var raw = Array.isArray(saved.words) && saved.words.length ? saved.words : (saved.mode === 'own' ? String(saved.own || '').split(/[\s,;]+/) : (Array.isArray(saved.chosen) ? saved.chosen : []));
    var seen = Object.create(null), items = [];
    (raw || []).forEach(function (w) { var wd = String(w == null ? '' : w).trim().toLowerCase(); if (wd && !seen[wd]) { seen[wd] = true; items.push({ word: wd }); } });
    if (!items.length) return null;
    return { title: (typeof saved.title === 'string' ? saved.title.trim().slice(0, 80) : '') || 'Word Sounds packet words', words: items, activities: Array.isArray(saved.activities) && saved.activities.length ? saved.activities.slice() : null, tracing: saved.tracing || 'both' };
  }
  function applyWordSoundsMakerWords(opts) {
    var quiet = !!(opts && opts.quiet);
    return ensureVocabBankLoaded().then(function () { var f = readWordSoundsMakerSaved(); return ensureVocabBankFor(f && f.words ? f.words : []); }).then(function () {
      var data = readWordSoundsMakerSaved();
      if (!data || !data.words || !data.words.length) { if (!quiet) say('No saved Word Sounds maker words found in this browser yet.'); return false; }
      return mergeMyWordsEntries(data.words.map(function (w) { return w.word; })).then(function (savedByWord) {
        var list = data.words.map(function (item) {
          var e = (savedByWord && (savedByWord[item.word] || savedByWord[item.word.toLowerCase()])) || null, rec = { word: item.word };
          if (e && e.sounds && Array.isArray(e.sounds.sounds)) rec.phonemes = e.sounds.sounds;
          if (e && e.clip && isAudioUri(e.clip.dataUri)) rec.wordAudio = e.clip.dataUri;
          if (e && e.picture && e.picture.none === true) { symbolPngCache[item.word.toLowerCase()] = { none: true }; rec.pictureNone = true; }
          else if (e && e.picture && isAllowedCustomPicture(e.picture.dataUri)) applyPictureRecord(rec, e.picture.dataUri, item.word, e.picture.credit, 'Saved in My words');
          return rec;
        });
        var enriched = enrichItems(data.title, list);
        setControllerPack({ title: data.title, language: 'en', words: enriched, options: { mode: 'vocabulary', includePictures: true, wsActivities: data.activities || null, wsTracing: data.tracing || 'both' } });
        syncWordSource('saved:word-sounds'); say('Loaded ' + enriched.length + ' words from Word Sounds maker.');
        return matchBuiltInPictures({ quiet: true }).then(function () { return true; });
      });
    });
  }

  function activePack(packArg) { var live = controller && isFn(controller.getPack) ? controller.getPack() : null; return packArg || live || lastPack || { title: 'Word Cards', words: [] }; }
  function packItemsOf(pack) { return enrichItems((pack && pack.title) || 'Word Cards', (pack && (Array.isArray(pack.items) ? pack.items : pack.words)) || []); }
  function sheetReadingOpts() { return { syllables: !!($('pe-opt-syllables') && $('pe-opt-syllables').checked), bold: !!($('pe-opt-bold') && $('pe-opt-bold').checked) }; }
  function sheetInput(packArg, fallbackTitle) { var p = activePack(packArg), items = packItemsOf(p), o = p.options || {}; return [{ title: String(p.title || fallbackTitle), language: p.language || 'en', items: items, words: items, options: o }, o]; }
  function bSheet(p, t, m) { var a = sheetInput(p, t); return root.AlloWordPracticeMedia[m](a[0], a[1]); }
  function buildFlashcardsHtml(p) { return bSheet(p, 'Word Flashcards', 'buildFlashcardsHtml'); }
  function buildFrayerHtml(p) { return bSheet(p, 'Frayer Study Sheets', 'buildFrayerHtml'); }
  function buildSortingCardsHtml(p) { return bSheet(p, 'Word Sorting Cards', 'buildSortingCardsHtml'); }
  function buildWorksheetHtml(p) { return bSheet(p, 'Vocabulary Study Worksheet', 'buildWorksheetHtml'); }
  function buildWordSoundsWorksheetHtml(packArg, extraOpts) {
    var a = sheetInput(packArg, 'Word Sounds Activity Worksheet'), p = activePack(packArg);
    return root.AlloWordPracticeMedia.buildWordSoundsWorksheetHtml(a[0], Object.assign({
      pictures: true, answerKey: true, hints: true, syllables: sheetReadingOpts().syllables, symbols: symbols,
      matcher: root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher) || null,
      core: wsCore, dictionary: dictionary,
      activities: (p && p.options && Array.isArray(p.options.wsActivities) && p.options.wsActivities.length) ? p.options.wsActivities : undefined,
      tracing: (p && p.options && p.options.wsTracing) || 'both',
    }, extraOpts || {}));
  }
  function buildBingoHtml(p) { return bSheet(p, 'Vocabulary Classroom Bingo', 'buildBingoHtml'); }
  function buildLoopGameHtml(p) { return bSheet(p, 'I Have, Who Has Loop Cards', 'buildLoopGameHtml'); }
  function buildWordWallHtml(p) { return bSheet(p, 'Classroom Word Wall Cards', 'buildWordWallHtml'); }
  function openInSymbolRunner(packArg) {
    var seen = Object.create(null), sw = [];
    packItemsOf(activePack(packArg)).forEach(function (it) {
      var w = String((it && it.word) || '').trim(), k = w.toLowerCase();
      if (/^[A-Za-z0-9]{1,20}$/.test(w) && !seen[k] && sw.length < 30) { seen[k] = true; sw.push(w); }
    });
    if (sw.length < 2) { say('Need at least 2 words (1 to 20 letters or digits, no spaces) to open in Symbol Runner.'); return false; }
    var a = doc.createElement('a'); a.href = 'packets-symbol-runner.html#symbols=' + encodeURIComponent(sw.join(',')); a.hidden = true;
    doc.body.appendChild(a); a.click(); doc.body.removeChild(a); return true;
  }
  function downloadHtmlFile(html, filename) {
    if (!isFn(root.Blob) || !root.URL || !isFn(root.URL.createObjectURL)) return;
    var url = root.URL.createObjectURL(new root.Blob([html], { type: 'text/html;charset=utf-8' })), a = doc.createElement('a');
    a.href = url; a.download = filename; doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
    setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
  }
  function slugTitle(t) { return String(t || 'word-cards').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'word-cards'; }

  function enhancePresentationHtml(rawHtml, opts) {
    var h = String(rawHtml || '');
    if (!h || h.indexOf('data-pe-projector="1"') >= 0) return h;
    var fid = normalizePresentFont((opts && opts.fontId) || currentPresentFont()), fcss = (PRESENT_FONTS[fid] || PRESENT_FONTS.arial).css;
    if (h.indexOf('Content-Security-Policy') >= 0 && h.indexOf('connect-src') < 0) h = h.replace(/(<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]*)(")/i, "$1; connect-src 'none'$2");
    h = h.replace(/<html\b/i, '<html data-present-font="' + fid + '" data-pe-projector="1"');
    var css = ':root{--pe-font:' + fcss + '}body,.awp,.awp-stage,.awp-card,.awp-word,.awp-detail,.awp-phonemes,.awp-choices button,.awp-feedback,.awp-note{font-family:var(--pe-font)!important}'
      + '.pe-proj-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.5rem 0}.pe-proj-bar button[aria-pressed=true]{background:#1e3a8a;color:#ffffff;border-color:#1e3a8a}'
      + '.pe-curtain-masked{visibility:hidden!important}.pe-curtain-mask{margin:.85rem auto 0;padding:.75rem 1rem;max-width:28rem;border:2px dashed #808080;border-radius:10px;background:#ffffff;color:#000000;font-weight:700;text-align:center}'
      + '@media print{body,.awp,.awp-stage,.pe-curtain-mask{background:#ffffff!important;color:#000000!important;border-color:#000000!important}.pe-proj-bar{display:none!important}}';
    var si = h.indexOf('</style>');
    if (si >= 0) h = h.slice(0, si) + css + h.slice(si);
    var rt = '<script>(function(){"use strict";var d=document,m=d.getElementById("practice")||d.body;if(!m||d.getElementById("pe-curtain-toggle"))return;'
      + 'var st=m.querySelector(".awp-stage")||m,cd=m.querySelector(".awp-card")||st,bar=d.createElement("div");bar.className="pe-proj-bar";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Projector controls");'
      + 'function mb(id,a,t){var b=d.createElement("button");b.type="button";b.id=id;b.setAttribute(a,"true");b.textContent=t;bar.appendChild(b);return b;}'
      + 'var cb=mb("pe-curtain-toggle","data-pe-curtain-toggle","Show Answer"),rb=mb("pe-read-aloud","data-pe-read-aloud","Read slide aloud"),sb=mb("pe-read-slow","data-pe-read-slow","0.75\\u00d7 slow"),nt=d.createElement("span");'
      + 'cb.setAttribute("aria-pressed","false");sb.setAttribute("aria-pressed","false");nt.id="pe-speech-note";nt.className="awp-note";nt.setAttribute("role","status");bar.appendChild(nt);'
      + 'st.parentNode?st.parentNode.insertBefore(bar,st):m.appendChild(bar);'
      + 'var mk=d.createElement("div");mk.className="pe-curtain-mask";mk.setAttribute("data-pe-curtain","true");mk.textContent="Answer hidden \\u2014 press A or Space to reveal";'
      + 'var hd=true,sl=false,sp=false,bs=false,AS=".awp-definition,.awp-example,.awp-origin,.awp-feedback,.awp-translation,.awp-answer,[data-answer-block]";'
      + 'function fR(){var b=m.querySelectorAll(".awp-row button");for(var i=0;i<b.length;i++)if(/^(Reveal answer|Show meaning|Show word)$/i.test((b[i].textContent||"").trim()))return b[i];return null;}'
      + 'function ap(){if(bs)return;bs=true;try{st.setAttribute("data-answer-curtain",hd?"hidden":"shown");cb.textContent=hd?"Show Answer":"Hide Answer";cb.setAttribute("aria-pressed",hd?"false":"true");var n=cd.querySelectorAll(AS);for(var i=0;i<n.length;i++){n[i].classList.toggle("pe-curtain-masked",hd);hd?n[i].setAttribute("aria-hidden","true"):n[i].removeAttribute("aria-hidden");}if(!mk.parentNode&&st)st.appendChild(mk);mk.hidden=!hd;}finally{bs=false;}}'
      + 'function tg(){hd=!hd;if(!hd){var r=fR();if(r&&!r.hidden&&!r.disabled)r.click();}ap();}'
      + 'cb.addEventListener("click",tg);'
      + 'd.addEventListener("keydown",function(e){if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.keyCode===229)return;var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||(t.closest&&(t.closest("[role=\\"dialog\\"]")||t.closest(".allo-anno-scope")))))return;var k=e.key||"";if(k==="a"||k==="A"||((k===" "||e.code==="Space")&&(!t||t.tagName!=="BUTTON"))){e.preventDefault();e.stopImmediatePropagation();tg();}},true);'
      + 'var ss=window.speechSynthesis;'
      + 'function lv(){if(!ss||typeof ss.getVoices!=="function"||typeof window.SpeechSynthesisUtterance!=="function")return null;var v=[];try{v=ss.getVoices()||[];}catch(_){}var l=v.filter(function(x){return x&&x.localService===true;});if(!l.length)return null;var lg=(d.documentElement.lang||"en").toLowerCase().split("-")[0];return l.find(function(x){return x.default&&String(x.lang||"").toLowerCase().indexOf(lg)===0;})||l.find(function(x){return String(x.lang||"").toLowerCase().indexOf(lg)===0;})||l[0];}'
      + 'function stS(){sp=false;if(ss&&ss.cancel)try{ss.cancel();}catch(_){}rb.textContent="Read slide aloud";}'
      + 'function rfS(){var ok=!!lv();rb.disabled=!ok;sb.disabled=!ok;nt.textContent=ok?"":"No on-device voice available.";if(!ok&&sp)stS();}'
      + 'function sT(){var p=[];(function w(n){if(!n)return;if(n.nodeType===3){var s=String(n.nodeValue||"").trim();if(s)p.push(s);return;}if(n.nodeType!==1||n.hidden||n.getAttribute("aria-hidden")==="true"||(n.classList&&(n.classList.contains("pe-curtain-masked")||n.classList.contains("pe-curtain-mask"))))return;for(var c=n.firstChild;c;c=c.nextSibling)w(c);})(cd);return p.join(". ");}'
      + 'sb.addEventListener("click",function(){if(!sb.disabled){sl=!sl;sb.setAttribute("aria-pressed",sl?"true":"false");}});'
      + 'rb.addEventListener("click",function(){if(rb.disabled)return;if(sp){stS();return;}var v=lv();if(!v){rfS();return;}var t=sT();if(!t)return;stS();var u=new window.SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang||d.documentElement.lang||"en-US";u.rate=sl?0.75:1;sp=true;rb.textContent="Stop reading";u.onend=u.onerror=function(){sp=false;rb.textContent="Read slide aloud";};ss.speak(u);});'
      + 'if(ss){if(ss.addEventListener)ss.addEventListener("voiceschanged",rfS);else try{ss.onvoiceschanged=rfS;}catch(_){}}'
      + 'window.addEventListener("pagehide",stS);var pg=m.querySelector(".awp-progress");if(typeof MutationObserver==="function"){if(pg)new MutationObserver(function(){hd=true;stS();ap();}).observe(pg,{childList:true,characterData:true,subtree:true});if(cd)new MutationObserver(function(){if(!bs)ap();}).observe(cd,{childList:true,subtree:true});}'
      + 'ap();rfS();})();</script>';
    var bi = h.lastIndexOf('</body>');
    return bi >= 0 ? h.slice(0, bi) + rt + h.slice(bi) : h + rt;
  }

  var rawBuildHtml = wp && isFn(wp.buildHtml) ? wp.buildHtml : null;
  function buildPresentationHtml(packArg, opts) {
    var p = activePack(packArg), items = packItemsOf(p), po = Object.assign({}, p.options || {}, (opts && opts.options) || {});
    var fid = normalizePresentFont((opts && opts.fontId) || currentPresentFont()), fn = rawBuildHtml || (wp && isFn(wp.buildHtml) ? wp.buildHtml : null);
    return fn ? enhancePresentationHtml(fn.call(wp, { title: String(p.title || 'Word Cards'), language: p.language || 'en', items: items, words: items, options: po }, po), { fontId: fid }) : '';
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
      var wb = function (i, v, s, l, r, u) { return enhancePresentationHtml(rawBuildHtml.call(wp, i, v, s, l, r, u), { fontId: currentPresentFont() }); };
      wb._peWrapped = true; wp.buildHtml = wb;
    }
    if (presentFontSelect) {
      presentFontSelect.value = seedPresentFont();
      presentFontSelect.addEventListener('change', function () { savePresentFont(presentFontSelect.value); applyLivePresentFont(); });
    }
    applyLivePresentFont();
    controller = wp.mount(host, {
      title: initialTitle, language: 'en', words: startWords, options: { mode: 'vocabulary', includePictures: true },
      phonemeBank: phonemeBank, resolveEntry: resolveEntry, searchSymbols: searchSymbols, ensurePptx: ensurePptx,
      hideInlineSheetButtons: true, onToast: function (msg) { say(msg); },
    });
    lastPack = { title: initialTitle, language: 'en', words: startWords, options: { mode: 'vocabulary', includePictures: true } };
    startWords.forEach(function (it) { if (it && it.word) lastPackItemsByWord[String(it.word).toLowerCase()] = it; });
    syncFindOnlineAndMore(lastPack);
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
      return myWords.list().then(function (rows) {
        if (!rows || !rows.length) { say('No saved My words found in this browser yet.'); return false; }
        var words = rows.map(function (r) { return r.word; });
        return Promise.all([myWords.getMany(words), ensureVocabBankFor(words)]).then(function (res) {
          var entries = res[0] || {};
          var list = words.map(function (w) {
            var e = entries[w] || {}, rec = { word: w, phonemes: e.sounds && Array.isArray(e.sounds.sounds) ? e.sounds.sounds : undefined, wordAudio: e.clip && isAudioUri(e.clip.dataUri) ? e.clip.dataUri : undefined };
            if (e.picture && e.picture.none === true) { symbolPngCache[String(w).toLowerCase()] = { none: true }; rec.pictureNone = true; }
            else if (e.picture && isAllowedCustomPicture(e.picture.dataUri)) applyPictureRecord(rec, e.picture.dataUri, w, e.picture.credit, 'Saved in My words');
            return rec;
          });
          setControllerPack({ title: 'My saved words', language: 'en', words: enrichItems('My saved words', list), options: { mode: 'vocabulary', includePictures: true } });
          syncWordSource('saved:my-words'); say('Loaded ' + list.length + ' words from My words.');
          return matchBuiltInPictures({ quiet: true }).then(function () { return true; });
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
    if (sheetDownloadBtn && sheetTypeSelect) {
      sheetDownloadBtn.addEventListener('click', function () {
        var key = sheetTypeSelect.value, spec = hasOwn(SHEET_SPECS, key) ? SHEET_SPECS[key] : SHEET_SPECS.flashcards, pack = activePack(), items = packItemsOf(pack);
        if (!items.length) { say('Add at least one word below before downloading a printable sheet.'); return; }
        if (key === 'loop-cards' && items.length < 2) { say('Add at least 2 words to make an I Have, Who Has loop.'); return; }
        var opts = sheetReadingOpts();
        var go = function () {
          var fname = slugTitle(pack.title) + spec.suffix, rawHtml = spec.build(pack), supOpts = key === 'word-sounds-worksheet' ? { syllables: false, bold: opts.bold } : opts;
          downloadHtmlFile(mSup && mSup.applySheetReadingSupports ? mSup.applySheetReadingSupports(rawHtml, supOpts) : rawHtml, fname);
          say(key === 'bingo' && items.length < 8 ? 'Saved ' + spec.label + ' (' + fname + '). Fewer than 8 words, so words repeat on each 3x3 board — add 8 or more words for unique squares.' : 'Saved ' + spec.label + ' (' + fname + ').');
        };
        if (opts.syllables && !(root.AlloModules && root.AlloModules.SyllableTableEn) && mSup && mSup.ensureSyllableTableLoaded) mSup.ensureSyllableTableLoaded(doc).then(go); else go();
      });
    }
    if (openSrBtn) openSrBtn.addEventListener('click', function () { openInSymbolRunner(); });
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
    var rawHash = (root.location && root.location.hash) || '', fromVocabHash = rawHash === '#from-vocab', fromWsHash = rawHash === '#from-word-sounds';
    var wordsMatch = /^#words=(.+)$/i.exec(rawHash), hashWords = [];
    if (wordsMatch) {
      try {
        var seenHash = Object.create(null);
        decodeURIComponent(wordsMatch[1].slice(0, 4000)).split(/[,;\r\n]+/).forEach(function (w) {
          var clean = String(w || '').replace(/\s+/g, ' ').trim().slice(0, 80), key = clean.toLowerCase();
          if (!clean || seenHash[key] || hashWords.length >= 60) return;
          seenHash[key] = true; hashWords.push(clean);
        });
      } catch (_) { hashWords = []; }
      try { if (root.history && isFn(root.history.replaceState) && root.location) root.history.replaceState(null, '', root.location.pathname + root.location.search); } catch (_) {}
    }
    ensureVocabBankLoaded().then(function () {
      var savedNow = readVocabMakerSaved(), savedWsNow = readWordSoundsMakerSaved();
      if (vocabWordsOpt && savedNow && savedNow.words && savedNow.words.length) { vocabWordsOpt.hidden = false; syncSavedGroup(); }
      if (wsWordsOpt && savedWsNow && savedWsNow.words && savedWsNow.words.length) { wsWordsOpt.hidden = false; syncSavedGroup(); }
      if (hashWords.length) {
        return ensureVocabBankFor(hashWords).then(function () {
          var enrichedHash = enrichItems('Practice missed words', hashWords);
          setControllerPack({ title: 'Practice missed words', language: 'en', words: enrichedHash, options: { mode: 'vocabulary', includePictures: true } });
          syncWordSource('custom', 'Words from link (' + enrichedHash.length + ')'); say('Loaded ' + enrichedHash.length + ' words to practice.');
          return matchBuiltInPictures({ quiet: true });
        });
      }
      if (fromVocabHash && savedNow && savedNow.words && savedNow.words.length) { if (wordSourceSelect) wordSourceSelect.value = 'saved:vocab'; return applyVocabMakerWords({ quiet: false }); }
      if (fromWsHash && savedWsNow && savedWsNow.words && savedWsNow.words.length) { if (wordSourceSelect) wordSourceSelect.value = 'saved:word-sounds'; return applyWordSoundsMakerWords({ quiet: false }); }
      return matchBuiltInPictures({ quiet: true });
    });
    ensurePhonemeClips();
  }

  init();
  root.AlloPacketsPresentExport = {
    applyStarter: applyStarter, matchBuiltInPictures: matchBuiltInPictures, loadVocabMakerWords: applyVocabMakerWords, loadWordSoundsMakerWords: applyWordSoundsMakerWords,
    buildFlashcardsHtml: buildFlashcardsHtml, buildFrayerHtml: buildFrayerHtml, buildSortingCardsHtml: buildSortingCardsHtml, buildWorksheetHtml: buildWorksheetHtml,
    buildWordSoundsWorksheetHtml: buildWordSoundsWorksheetHtml, buildBingoHtml: buildBingoHtml, buildLoopGameHtml: buildLoopGameHtml, buildWordWallHtml: buildWordWallHtml,
    buildPresentationHtml: buildPresentationHtml, enhancePresentationHtml: enhancePresentationHtml, getPresentFont: currentPresentFont, PRESENT_FONTS: PRESENT_FONTS,
    openInSymbolRunner: openInSymbolRunner, resolveEntry: resolveEntry, searchSymbols: searchSymbols,
    getPack: function () { return lastPack; }, getController: function () { return controller; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
