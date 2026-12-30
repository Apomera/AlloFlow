// AlloFlow Shared Offline Symbol Bank (window.AlloModules.SymbolBank / window.AlloSymbolBank / module.exports).
// Unifies the vendored CC BY-SA 4.0 picture sets (Mulberry Symbols 3.6.1 + OpenMoji 17.0.0) from
// word_sounds_symbols_en.js (kept untouched for Word Sounds phonics invariants) and reading_symbols_ext_en.js.
// Optional free-build ARASAAC fallback (CC BY-NC-SA 4.0) runs ONLY when ALLOFLOW_ALLOW_NC_SYMBOLS is true
// and the caller permits online miss lookup; commercial/offline packets never call it.
(function (root) {
  'use strict';

  var ARASAAC_CREDIT = Object.freeze({
    set: 'ARASAAC Pictograms',
    author: 'Sergio Palao / Government of Aragon (ARASAAC)',
    license: 'CC BY-NC-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    url: 'https://arasaac.org',
    nonCommercial: true,
    notice: 'Not for sale: contains ARASAAC pictures licensed for non-commercial use',
  });

  var IRREGULAR_LEMMAS = Object.freeze({
    men: 'man', women: 'woman', children: 'child', feet: 'foot', teeth: 'tooth',
    mice: 'mouse', geese: 'goose', leaves: 'leaf', calves: 'calf', halves: 'half',
    wolves: 'wolf', knives: 'knife', loaves: 'loaf', shelves: 'shelf',
    ate: 'eat', ran: 'run', swam: 'swim', flew: 'fly', grew: 'grow', drew: 'draw',
    blew: 'blow', threw: 'throw', knew: 'know', saw: 'see', sat: 'sit', stood: 'stand',
    slept: 'sleep', swept: 'sweep', kept: 'keep', felt: 'feel', fell: 'fall',
    built: 'build', caught: 'catch', taught: 'teach', bought: 'buy', brought: 'bring',
    thought: 'think', wrote: 'write', rode: 'ride', drove: 'drive', broke: 'break',
    woke: 'wake', spoke: 'speak', took: 'take', gave: 'give', came: 'come', went: 'go',
    made: 'make', sang: 'sing', drank: 'drink', sank: 'sink', dug: 'dig', hung: 'hang',
    held: 'hold', told: 'tell', sold: 'sell', met: 'meet', fed: 'feed', led: 'lead',
    better: 'good', best: 'good', worse: 'bad', worst: 'bad',
  });

  function getBaseBank() {
    if (root && root.AlloModules && root.AlloModules.WordSoundsSymbols) return root.AlloModules.WordSoundsSymbols;
    if (typeof require === 'function') {
      try { return require('./word_sounds_symbols_en.js'); } catch (_) {}
    }
    return null;
  }

  function getExtBank() {
    if (root && root.AlloReadingSymbolsExt) return root.AlloReadingSymbolsExt;
    if (root && root.AlloModules && root.AlloModules.ReadingSymbolsExt) return root.AlloModules.ReadingSymbolsExt;
    if (typeof require === 'function') {
      try { return require('./reading_symbols_ext_en.js'); } catch (_) {}
    }
    return null;
  }

  function normalizeWord(raw) {
    return String(raw == null ? '' : raw)
      .toLowerCase()
      .replace(/^[^a-z]+|[^a-z]+$/g, '')
      .trim();
  }

  function candidateForms(raw) {
    var w = normalizeWord(raw);
    if (!w || w.length < 2 || w.length > 32) return [];
    var out = [w];
    var add = function (s) { if (s && s.length >= 2 && out.indexOf(s) < 0) out.push(s); };
    if (Object.prototype.hasOwnProperty.call(IRREGULAR_LEMMAS, w)) add(IRREGULAR_LEMMAS[w]);
    if (w.endsWith('ies') && w.length > 4) add(w.slice(0, -3) + 'y');
    if (w.endsWith('ves') && w.length > 4) { add(w.slice(0, -3) + 'f'); add(w.slice(0, -3) + 'fe'); }
    if (w.endsWith('es') && w.length > 3) add(w.slice(0, -2));
    if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) add(w.slice(0, -1));
    if (w.endsWith('ing') && w.length > 5) {
      var stem = w.slice(0, -3);
      add(stem);
      add(stem + 'e');
      if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) add(stem.slice(0, -1));
    }
    if (w.endsWith('ied') && w.length > 4) add(w.slice(0, -3) + 'y');
    if (w.endsWith('ed') && w.length > 4) {
      var edStem = w.slice(0, -2);
      add(edStem);
      add(edStem + 'e');
      if (edStem.length >= 3 && edStem[edStem.length - 1] === edStem[edStem.length - 2]) add(edStem.slice(0, -1));
    }
    if (w.endsWith('ier') && w.length > 4) add(w.slice(0, -3) + 'y');
    if (w.endsWith('iest') && w.length > 5) add(w.slice(0, -4) + 'y');
    if (w.endsWith('er') && w.length > 4) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
    if (w.endsWith('est') && w.length > 5) { add(w.slice(0, -3)); add(w.slice(0, -2)); }
    return out;
  }

  function isSafeSvg(svg) {
    if (typeof svg !== 'string') return false;
    var s = svg.trim();
    if (!s || s.length > 512 * 1024 || s.indexOf('<svg') < 0 || s.indexOf('</svg>') < 0) return false;
    if (/<script\b|<foreignObject\b|<iframe\b|<object\b|<embed\b/i.test(s)) return false;
    if (/\son[a-z]+\s*=/i.test(s)) return false;
    if (/javascript\s*:|vbscript\s*:|data\s*:\s*text\/html/i.test(s)) return false;
    if (/(?:href|src)\s*=\s*['"]?\s*(?:https?:|\/\/)/i.test(s)) return false;
    if (/@import\b|url\(\s*['"]?\s*(?:https?:|\/\/)/i.test(s)) return false;
    return true;
  }

  function toDataUri(svg) {
    if (!isSafeSvg(svg)) return '';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
  }

  function creditForSet(set, bank) {
    if (set === 'arasaac') return ARASAAC_CREDIT;
    var b = bank || getBaseBank() || getExtBank();
    if (b && b.credits && b.credits[set]) return b.credits[set];
    if (set === 'openmoji') {
      return {
        set: 'OpenMoji',
        author: 'the OpenMoji project (HfG Schwaebisch Gmuend and contributors)',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
        url: 'https://openmoji.org',
        version: '17.0.0',
      };
    }
    return {
      set: 'Mulberry Symbols',
      author: 'Steve Lee',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      url: 'https://mulberrysymbols.org',
      version: '3.6.1',
    };
  }

  var DEFAULT_CDN_BASE = 'https://alloflow-cdn.pages.dev/';
  var SCRIPT_BASE = (function () {
    try {
      if (typeof document !== 'undefined' && document.currentScript && typeof document.currentScript.src === 'string') {
        var src = document.currentScript.src;
        if (/^https?:\/\//i.test(src)) return src.replace(/[^/?#]+(?:[?#].*)?$/, '');
      }
    } catch (_) {}
    return '';
  })();

  var shardPromises = Object.create(null);
  var loadedShardUrls = Object.create(null);

  function shardBaseCandidates(opts) {
    if (opts && typeof opts.base === 'string') return [opts.base];
    var list = [];
    var push = function (b) {
      if (typeof b !== 'string') return;
      if (list.indexOf(b) < 0) list.push(b);
    };
    if (root && typeof root.__alloSymbolBankBase === 'string' && root.__alloSymbolBankBase) push(root.__alloSymbolBankBase);
    if (SCRIPT_BASE) push(SCRIPT_BASE);
    var isSandboxedOrigin = false;
    try {
      var loc = (root && root.location) || (typeof window !== 'undefined' && window.location);
      var host = loc ? String(loc.hostname || loc.origin || loc.href || '') : '';
      if (/(?:googleusercontent|usercontent\.goog|scf\.usercontent|gemini\.google)/i.test(host)) isSandboxedOrigin = true;
    } catch (_) {}
    if (!isSandboxedOrigin) push('');
    var desktopOnly = !!(root && root._isDesktopBundledApp === true) || !!(opts && opts.localOnly === true);
    if (!desktopOnly) push(DEFAULT_CDN_BASE);
    if (isSandboxedOrigin) push('');
    return list;
  }

  function fetchShardInto(bank, shard, opts) {
    if (!bank || !shard || !shard.url) return Promise.resolve(false);
    var key = String(shard.url);
    if (loadedShardUrls[key]) return Promise.resolve(true);
    if (shardPromises[key]) return shardPromises[key];
    var fetchFn = (opts && opts.fetch) || (typeof fetch === 'function' ? fetch : null);
    if (!fetchFn) return Promise.resolve(false);
    var bases = shardBaseCandidates(opts);
    var tryAt = function (idx) {
      if (idx >= bases.length) return Promise.resolve(false);
      var fullUrl = bases[idx] + shard.url;
      return Promise.resolve(fetchFn(fullUrl, { credentials: 'omit' }))
        .then(function (r) { return r && r.ok ? r.text() : null; })
        .then(function (txt) {
          if (!txt || txt.length > 4 * 1024 * 1024) return false;
          var data = JSON.parse(txt, function (k, v) {
            return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
          });
          if (data && typeof bank.add === 'function') {
            bank.add(data);
            loadedShardUrls[key] = true;
            return true;
          }
          return false;
        })
        .catch(function () { return false; })
        .then(function (ok) { return ok ? true : tryAt(idx + 1); });
    };
    shardPromises[key] = tryAt(0).then(function (ok) {
      if (!ok) delete shardPromises[key];
      return ok;
    });
    return shardPromises[key];
  }

  // Shared User-Imported Offline Symbol Packs (used by both Symbol Studio and Packets)
  var customPacksById = Object.create(null);
  var customPackWordMap = Object.create(null);

  function rebuildCustomPackIndex() {
    customPackWordMap = Object.create(null);
    Object.keys(customPacksById).forEach(function (packId) {
      var entry = customPacksById[packId];
      if (!entry || !entry.symbols) return;
      var meta = entry.meta || {};
      var packName = String(meta.name || 'Custom Pack');
      var license = String(meta.license || 'Custom');
      var nonCommercial = Boolean(meta.nonCommercial || /\bby-nc\b/i.test(license));
      var attribution = String(meta.attribution || (packName + ' (' + license + ')'));
      var credit = {
        set: packName,
        author: attribution,
        license: license,
        url: String(meta.url || ''),
        nonCommercial: nonCommercial,
        notice: nonCommercial ? ('Not for sale: contains ' + packName + ' pictures licensed for non-commercial use (' + license + ')') : attribution,
      };
      Object.keys(entry.symbols).forEach(function (rawW) {
        var w = normalizeWord(rawW);
        if (!w || customPackWordMap[w]) return;
        var val = entry.symbols[rawW];
        var uri = '';
        if (typeof val === 'string') {
          if (/^data:image\//i.test(val)) uri = val;
          else if (isSafeSvg(val)) uri = toDataUri(val);
        }
        if (!uri) return;
        customPackWordMap[w] = {
          word: w,
          label: w,
          id: 'custom:' + packId + ':' + w,
          file: 'custom/' + packId + '/' + w,
          set: 'custom:' + packId,
          source: 'custom-pack',
          nonCommercial: nonCommercial,
          dataUri: uri,
          credit: credit,
        };
      });
    });
  }

  function registerCustomPack(meta, symbols) {
    if (!meta || !meta.id || !symbols || typeof symbols !== 'object') return false;
    customPacksById[String(meta.id)] = { meta: meta, symbols: symbols };
    rebuildCustomPackIndex();
    return true;
  }

  function unregisterCustomPack(packId) {
    if (packId && customPacksById[packId]) {
      delete customPacksById[packId];
      rebuildCustomPackIndex();
      return true;
    }
    return false;
  }

  function clearCustomPacks() {
    customPacksById = Object.create(null);
    customPackWordMap = Object.create(null);
  }

  function listCustomPacks() {
    return Object.keys(customPacksById).map(function (id) { return customPacksById[id].meta; });
  }

  function hydrateCustomPacksFromIndexedDB() {
    if (typeof localStorage === 'undefined' || typeof indexedDB === 'undefined') return Promise.resolve(0);
    var metas = [];
    try { metas = JSON.parse(localStorage.getItem('alloSymbolCustomPacksMeta') || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { metas = []; }
    if (!Array.isArray(metas) || !metas.length) return Promise.resolve(0);
    return new Promise(function (resolve) {
      try {
        var req = indexedDB.open('alloSymbolStudioMedia', 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('media')) db.createObjectStore('media');
        };
        req.onerror = function () { resolve(0); };
        req.onsuccess = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('media')) { db.close(); resolve(0); return; }
          var loadedCount = 0;
          var pending = metas.length;
          metas.forEach(function (meta) {
            if (!meta || !meta.id) { if (--pending === 0) { db.close(); resolve(loadedCount); } return; }
            try {
              var tx = db.transaction('media', 'readonly');
              var g = tx.objectStore('media').get('pack::' + meta.id);
              g.onsuccess = function () {
                try {
                  var raw = g.result;
                  var map = typeof raw === 'string' ? JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) : raw;
                  if (map && typeof map === 'object') { registerCustomPack(meta, map); loadedCount += 1; }
                } catch (_) {}
                if (--pending === 0) { db.close(); resolve(loadedCount); }
              };
              g.onerror = function () { if (--pending === 0) { db.close(); resolve(loadedCount); } };
            } catch (_) {
              if (--pending === 0) { db.close(); resolve(loadedCount); }
            }
          });
        };
      } catch (_) { resolve(0); }
    });
  }

  function checkCustomPack(word) {
    var forms = candidateForms(word);
    for (var i = 0; i < forms.length; i++) {
      if (customPackWordMap[forms[i]]) return customPackWordMap[forms[i]];
    }
    return null;
  }

  function findShardForWord(bank, word) {
    if (!bank || !bank.has || !bank.has(word)) return null;
    if (typeof bank.shardOf === 'function') {
      var exact = bank.shardOf(word);
      if (exact) return exact;
    }
    var shards = bank.shards || [];
    if (!shards.length) return null;
    var set = typeof bank.set === 'function' ? bank.set(word) : '';
    var matchingSet = set ? shards.filter(function (s) { return s.set === set; }) : shards;
    return matchingSet.length === 1 ? matchingSet[0] : null;
  }

  function loadWords(words, opts) {
    var list = Array.isArray(words) ? words : [words];
    var expanded = [];
    list.forEach(function (w) {
      candidateForms(w).forEach(function (f) { if (expanded.indexOf(f) < 0) expanded.push(f); });
    });
    var base = getBaseBank();
    var ext = getExtBank();
    var jobs = [];
    if (base) {
      var needBase = expanded.some(function (w) { return base.has && base.has(w) && !base.get(w); });
      if (needBase) jobs.push(loadBankShards(base, opts));
    }
    if (ext) {
      if (typeof ext.shardsFor === 'function') {
        var needed = ext.shardsFor(expanded);
        needed.forEach(function (sh) { jobs.push(fetchShardInto(ext, sh, opts)); });
      } else {
        var needExt = expanded.some(function (w) { return ext.has && ext.has(w) && !ext.get(w); });
        if (needExt) jobs.push(loadBankShards(ext, opts));
      }
    }
    return Promise.all(jobs).then(function () { return true; });
  }

  function loadBankShards(bank, opts) {
    if (!bank || !Array.isArray(bank.shards)) return Promise.resolve(false);
    if (typeof bank.ready === 'function' && bank.ready()) return Promise.resolve(true);
    return Promise.all(bank.shards.map(function (sh) { return fetchShardInto(bank, sh, opts); }))
      .then(function () { return typeof bank.ready === 'function' ? bank.ready() : true; });
  }

  function load(opts) {
    var base = getBaseBank();
    var ext = getExtBank();
    var jobs = [];
    if (base) jobs.push(loadBankShards(base, opts));
    if (ext) jobs.push(loadBankShards(ext, opts));
    return Promise.all(jobs).then(function () { return ready(); });
  }

  function ready() {
    var base = getBaseBank();
    var ext = getExtBank();
    var bOk = !base || (typeof base.ready === 'function' && base.ready());
    var eOk = !ext || (typeof ext.ready === 'function' && ext.ready());
    return !!(base || ext) && bOk && eOk;
  }

  function checkPrepared(word, opts) {
    var map = opts && (opts.preparedImages || opts.teacherImages);
    if (!map || typeof map !== 'object') return null;
    var forms = candidateForms(word);
    for (var i = 0; i < forms.length; i++) {
      var w = forms[i];
      if (!Object.prototype.hasOwnProperty.call(map, w)) continue;
      var entry = map[w];
      if (typeof entry === 'string' && /^data:image\//i.test(entry)) {
        return {
          word: w, label: w, id: 'teacher:' + w, file: '', set: 'teacher', source: 'teacher',
          dataUri: entry, credit: { set: 'Teacher-approved picture', license: 'Teacher provided' },
        };
      }
      if (entry && typeof entry === 'object' && typeof (entry.dataUri || entry.src || entry.url) === 'string') {
        var uri = entry.dataUri || entry.src || entry.url;
        if (/^data:image\//i.test(uri)) {
          return {
            word: w, label: entry.label || w, id: entry.id || ('teacher:' + w), file: entry.file || '',
            set: entry.set || 'teacher', source: entry.source || 'teacher',
            dataUri: uri, credit: entry.credit || { set: 'Teacher-approved picture', license: 'Teacher provided' },
          };
        }
      }
    }
    return null;
  }

  function formatHit(hit, matchedWord, bank) {
    if (!hit || !hit.svg || !isSafeSvg(hit.svg)) return null;
    var uri = toDataUri(hit.svg);
    if (!uri) return null;
    var set = hit.set || (String(hit.file || '').indexOf('openmoji/') === 0 ? 'openmoji' : 'mulberry');
    return {
      word: matchedWord,
      label: hit.label || matchedWord,
      id: set + ':' + hit.file,
      file: hit.file,
      set: set,
      source: set,
      svg: hit.svg,
      dataUri: uri,
      credit: creditForSet(set, bank),
    };
  }

  function hasWord(word) {
    var base = getBaseBank();
    var ext = getExtBank();
    var forms = candidateForms(word);
    for (var i = 0; i < forms.length; i++) {
      var w = forms[i];
      if (base && typeof base.has === 'function' && base.has(w)) return { bank: base, word: w, kind: 'base' };
      if (ext && typeof ext.has === 'function' && ext.has(w)) return { bank: ext, word: w, kind: 'ext' };
    }
    return null;
  }

  function pictureForWord(word, opts) {
    var prepared = checkPrepared(word, opts);
    if (prepared) return prepared;
    var custom = checkCustomPack(word);
    if (custom) return custom;
    var base = getBaseBank();
    var ext = getExtBank();
    var forms = candidateForms(word);
    for (var i = 0; i < forms.length; i++) {
      var w = forms[i];
      if (base && typeof base.has === 'function' && base.has(w)) {
        var bHit = base.get(w);
        if (bHit) return formatHit(bHit, w, base);
      }
      if (ext && typeof ext.has === 'function' && ext.has(w)) {
        var eHit = ext.get(w);
        if (eHit) return formatHit(eHit, w, ext);
      }
    }
    return null;
  }

  function arasaacAllowed(opts) {
    if (opts && opts.offlineOnly === true) return false;
    if (typeof root !== 'undefined' && root && root._isDesktopBundledApp === true) return false;
    if (opts && typeof opts.allowNcSymbols === 'boolean') return opts.allowNcSymbols;
    return !!(typeof root !== 'undefined' && root && root.ALLOFLOW_ALLOW_NC_SYMBOLS === true);
  }

  function fetchArasaacFallback(word, opts) {
    var w = normalizeWord(word);
    if (!w || !arasaacAllowed(opts)) return Promise.resolve(null);
    var fetchFn = (opts && opts.fetch) || (typeof fetch === 'function' ? fetch : null);
    if (!fetchFn) return Promise.resolve(null);
    var lang = String((opts && opts.lang) || 'en').toLowerCase().slice(0, 2) || 'en';
    var url = 'https://api.arasaac.org/v1/pictograms/' + encodeURIComponent(lang) + '/bestsearch/' + encodeURIComponent(w);
    return Promise.resolve(fetchFn(url, { credentials: 'omit', referrerPolicy: 'no-referrer' }))
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) return null;
        var forms = candidateForms(w);
        var kwMatches = function (row) {
          if (!row || !Array.isArray(row.keywords) || !row.keywords.length) return true;
          return row.keywords.some(function (kObj) {
            var kwText = String((kObj && kObj.keyword) || '').toLowerCase();
            if (!kwText) return false;
            var toks = kwText.split(/[^a-z]+/).filter(Boolean);
            for (var fi = 0; fi < forms.length; fi++) {
              if (toks.indexOf(forms[fi]) >= 0) return true;
            }
            return false;
          });
        };
        var best = rows.find(function (row) { return row && row._id && !row.violence && !row.sex && kwMatches(row); });
        if (!best) return null;
        var imgUrl = 'https://static.arasaac.org/pictograms/' + encodeURIComponent(String(best._id)) + '/' + encodeURIComponent(String(best._id)) + '_300.png';
        var kw = Array.isArray(best.keywords) && best.keywords[0] && best.keywords[0].keyword ? String(best.keywords[0].keyword) : w;
        return {
          word: w,
          label: kw,
          id: 'arasaac:' + best._id,
          file: 'arasaac/' + best._id + '.png',
          set: 'arasaac',
          source: 'arasaac',
          nonCommercial: true,
          url: imgUrl,
          dataUri: imgUrl,
          credit: ARASAAC_CREDIT,
        };
      })
      .catch(function () { return null; });
  }

  function pictureForWordAsync(word, opts) {
    var immediate = pictureForWord(word, opts);
    if (immediate) return Promise.resolve(immediate);
    var match = hasWord(word);
    if (match) {
      var single = findShardForWord(match.bank, match.word);
      var loader = single ? fetchShardInto(match.bank, single, opts) : loadBankShards(match.bank, opts);
      return loader.then(function () {
        var found = pictureForWord(word, opts);
        if (found) return found;
        return fetchArasaacFallback(word, opts);
      });
    }
    return fetchArasaacFallback(word, opts);
  }

  function allEntriesMeta() {
    var out = [];
    var seenFile = Object.create(null);
    [getBaseBank(), getExtBank()].forEach(function (bank) {
      if (!bank || typeof bank.words !== 'function') return;
      var words = bank.words();
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var f = typeof bank.file === 'function' ? bank.file(w) : '';
        if (!f) continue;
        var set = typeof bank.set === 'function' ? bank.set(w) : (f.indexOf('openmoji/') === 0 ? 'openmoji' : 'mulberry');
        if (!seenFile[f]) {
          seenFile[f] = { word: w, words: [w], file: f, set: set, bank: bank };
          out.push(seenFile[f]);
        } else {
          seenFile[f].words.push(w);
        }
      }
    });
    return out;
  }

  function search(query, opts) {
    var q = normalizeWord(query);
    if (!q) return [];
    var limit = Math.min(60, Math.max(1, Number(opts && opts.limit) || 24));
    var customOut = [];
    var cKeys = Object.keys(customPackWordMap);
    for (var ci = 0; ci < cKeys.length && customOut.length < limit; ci++) {
      var cw = cKeys[ci];
      if (cw === q || cw.indexOf(q) === 0 || cw.indexOf(q) >= 0) customOut.push(customPackWordMap[cw]);
    }
    var meta = allEntriesMeta();
    var scored = [];
    for (var i = 0; i < meta.length; i++) {
      var m = meta[i];
      var bestRank = 9;
      var bestWord = m.word;
      for (var j = 0; j < m.words.length; j++) {
        var w = m.words[j];
        var rank = w === q ? 0 : (w.indexOf(q) === 0 ? 1 : (w.indexOf(q) > 0 ? 2 : 9));
        if (rank < bestRank || (rank === bestRank && rank < 9 && w.length < bestWord.length)) {
          bestRank = rank;
          bestWord = w;
          if (rank === 0) break;
        }
      }
      if (bestRank < 9) {
        var hit = m.bank.get(bestWord);
        var formatted = hit ? formatHit(hit, bestWord, m.bank) : null;
        if (formatted) {
          formatted._rank = bestRank;
          scored.push(formatted);
        } else if (opts && opts.includeUnloaded) {
          scored.push({
            word: bestWord, label: bestWord, id: m.set + ':' + m.file, file: m.file,
            set: m.set, source: m.set, svg: null, dataUri: '', credit: creditForSet(m.set, m.bank), _rank: bestRank,
          });
        }
      }
    }
    scored.sort(function (a, b) {
      if (a._rank !== b._rank) return a._rank - b._rank;
      return a.word.localeCompare(b.word);
    });
    var builtIn = scored.slice(0, limit).map(function (r) { delete r._rank; return r; });
    if (!customOut.length) return builtIn;
    var seenW = Object.create(null);
    customOut.forEach(function (c) { seenW[normalizeWord(c.word || c.label)] = true; });
    return customOut.concat(builtIn.filter(function (b) { return !seenW[normalizeWord(b.word || b.label)]; })).slice(0, limit);
  }

  function searchAsync(query, opts) {
    var q = normalizeWord(query);
    if (!q) return Promise.resolve([]);
    var needLoad = !ready();
    var p = needLoad ? load(opts) : Promise.resolve(true);
    return p.then(function () { return search(q, opts); });
  }

  function getById(id) {
    var raw = String(id == null ? '' : id).trim();
    if (!raw) return null;
    var file = raw.replace(/^(?:mulberry|openmoji):/, '');
    var banks = [getBaseBank(), getExtBank()];
    for (var b = 0; b < banks.length; b++) {
      var bank = banks[b];
      if (!bank || typeof bank.words !== 'function') continue;
      var words = bank.words();
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (bank.file(w) === file) {
          var hit = bank.get(w);
          return hit ? formatHit(hit, w, bank) : null;
        }
      }
    }
    return null;
  }

  function creditsFor(items) {
    var list = Array.isArray(items) ? items : [items];
    var seen = Object.create(null);
    var out = [];
    list.forEach(function (item) {
      if (!item) return;
      var set = typeof item === 'string' ? item : (item.set || item.source || (item.credit && item.credit.set) || '');
      var key = String(set).toLowerCase();
      if (!key || key === 'teacher' || seen[key]) return;
      seen[key] = true;
      if (item && typeof item === 'object' && item.source === 'custom-pack' && item.credit) {
        var cc = item.credit;
        var cline = cc.nonCommercial
          ? (cc.notice || ('Not for sale: ' + cc.set + ' (' + cc.license + ')'))
          : (cc.set + ' (' + (cc.license || 'Custom') + ')');
        out.push({ set: cc.set, license: cc.license || 'Custom', url: cc.url || '', nonCommercial: !!cc.nonCommercial, line: cline, credit: cc });
        return;
      }
      var c = creditForSet(key === 'mulberry symbols' ? 'mulberry' : key === 'arasaac pictograms' ? 'arasaac' : key);
      var line = c.set === 'ARASAAC Pictograms'
        ? c.notice + ' (' + c.license + ', ' + c.url + ').'
        : c.set + (c.version ? ' ' + c.version : '') + ' by ' + c.author + ' (' + c.license + ', ' + c.url + ').';
      out.push({ set: c.set, license: c.license, url: c.url, nonCommercial: !!c.nonCommercial, line: line, credit: c });
    });
    return out;
  }

  function stats() {
    var base = getBaseBank();
    var ext = getExtBank();
    var words = new Set();
    var files = new Set();
    var bytes = 0;
    var shards = 0;
    [base, ext].forEach(function (b) {
      if (!b) return;
      if (typeof b.words === 'function') b.words().forEach(function (w) { words.add(w); if (typeof b.file === 'function') files.add(b.file(w)); });
      bytes += Number(b.bytes) || 0;
      shards += Array.isArray(b.shards) ? b.shards.length : 0;
    });
    return {
      words: words.size,
      symbols: files.size,
      shards: shards,
      bytes: bytes,
      megabytes: Number((bytes / (1024 * 1024)).toFixed(2)),
      ready: ready(),
    };
  }

  var api = Object.freeze({
    version: 1,
    ARASAAC_CREDIT: ARASAAC_CREDIT,
    normalizeWord: normalizeWord,
    candidateForms: candidateForms,
    isSafeSvg: isSafeSvg,
    toDataUri: toDataUri,
    hasWord: hasWord,
    pictureForWord: pictureForWord,
    pictureForWordAsync: pictureForWordAsync,
    search: search,
    searchAsync: searchAsync,
    getById: getById,
    creditsFor: creditsFor,
    load: load,
    loadWords: loadWords,
    registerCustomPack: registerCustomPack,
    unregisterCustomPack: unregisterCustomPack,
    clearCustomPacks: clearCustomPacks,
    listCustomPacks: listCustomPacks,
    hydrateCustomPacksFromIndexedDB: hydrateCustomPacksFromIndexedDB,
    ready: ready,
    stats: stats,
  });

  if (root) {
    root.AlloSymbolBank = api;
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.SymbolBank = api;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
