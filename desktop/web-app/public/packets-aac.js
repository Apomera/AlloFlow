// Educator, SLP, and family maker for packets-aac.html (Offline AAC Communication Boards).
// Browser-local, deterministic, zero DOM markup from strings, zero network requests.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-aac:v1';
  var loader = window.AlloWordSoundsTakeHome;
  var aac = window.AlloPacketAac;
  var verify = window.AlloPacketVerify;
  var bilingual = window.AlloPacketStationBilingual;
  var qrCrypto = window.AlloPacketQrCrypto;
  var zipLib = window.AlloPacketZip;
  function studioHelpers() { return window.AlloPacketStudioHelpers || null; }
  function safeLocalStorage() {
    var h = studioHelpers();
    if (h && typeof h.safeLocalStorage === 'function') return h.safeLocalStorage(window);
    try { return window.localStorage || null; } catch (_) { return null; }
  }
  function parseJsonHelper(raw, opts) {
    var h = studioHelpers();
    if (h && typeof h.safeJsonParse === 'function') return h.safeJsonParse(raw, opts);
    var fb = opts && Object.prototype.hasOwnProperty.call(opts, 'fallback') ? opts.fallback : null;
    var throwErr = !!(opts && opts.throwOnError);
    try {
      var text = String(raw == null ? '' : raw);
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (e) { if (throwErr) throw e; return fb; }
  }
  function isFileWithinLimit(f, maxBytes) {
    var h = studioHelpers();
    if (h && typeof h.isFileWithinLimit === 'function') return h.isFileWithinLimit(f, maxBytes);
    return !!(f && typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= maxBytes);
  }

  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  };

  var state = null;
  var activeFolderIdx = 0;
  var activeTileIdx = 0;
  var currentStep = 1;
  var builtResult = null;
  var previewUrl = '';
  var previewSession = null;
  var batchNames = [];
  var nextIdSeq = 0;
  var wordAudioIndexPromise = null;
  var wordAudioShardCache = Object.create(null);
  var audioHydrateSeq = 0;
  var heartAudioBusy = false;
  var WORD_AUDIO_INDEX_URL = 'word_audio_shards/index.json';
  var SAFE_SHARD_FILE_RE = /^[a-z0-9][a-z0-9._-]*\.json$/i;

  function voiceEngine() {
    return window.AlloPacketVoiceEngine || null;
  }

  function normalizeWordAudioKey(raw) {
    if (aac && typeof aac.normalizeAudioWordKey === 'function') return aac.normalizeAudioWordKey(raw);
    var clean = String(raw == null ? '' : raw).trim().toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
    return /^[a-z][a-z'-]{0,30}$/.test(clean) ? clean : '';
  }

  function effectiveTileLang(tile, folder) {
    var raw = (tile && tile.lang) || (folder && folder.lang) || (state && state.lang) || 'en';
    return String(raw).trim().toLowerCase() || 'en';
  }

  function isEnglishCode(lang) {
    var lc = String(lang || 'en').trim().toLowerCase();
    return lc === 'en' || lc.indexOf('en-') === 0;
  }

  function setAudioBankStatus(msg) {
    var node = $('aac-audio-bank-status');
    if (node) node.textContent = msg || '';
  }

  function fetchWordAudioIndex() {
    if (wordAudioIndexPromise) return wordAudioIndexPromise;
    if (typeof window.fetch !== 'function') return Promise.resolve(null);
    wordAudioIndexPromise = Promise.resolve().then(function () {
      return window.fetch(WORD_AUDIO_INDEX_URL, { cache: 'force-cache' });
    }).then(function (resp) {
      if (!resp || !resp.ok || typeof resp.text !== 'function') return null;
      return resp.text().then(function (txt) {
        var parsed = parseJsonHelper(txt, { fallback: null });
        return parsed && typeof parsed === 'object' && parsed.words && parsed.shards ? parsed : null;
      });
    }).catch(function () {
      wordAudioIndexPromise = null;
      return null;
    });
    return wordAudioIndexPromise;
  }

  function fetchWordAudioShard(fileName) {
    var cleanName = String(fileName || '').trim();
    if (!SAFE_SHARD_FILE_RE.test(cleanName)) return Promise.resolve(null);
    if (wordAudioShardCache[cleanName]) return wordAudioShardCache[cleanName];
    if (typeof window.fetch !== 'function') return Promise.resolve(null);
    wordAudioShardCache[cleanName] = Promise.resolve().then(function () {
      return window.fetch('word_audio_shards/' + cleanName, { cache: 'force-cache' });
    }).then(function (resp) {
      if (!resp || !resp.ok || typeof resp.text !== 'function') return null;
      return resp.text().then(function (txt) {
        var parsed = parseJsonHelper(txt, { fallback: null });
        return parsed && typeof parsed === 'object' ? parsed : null;
      });
    }).catch(function () {
      delete wordAudioShardCache[cleanName];
      return null;
    });
    return wordAudioShardCache[cleanName];
  }

  function lookupBundledWordClips(words) {
    var cleanList = [];
    var seen = Object.create(null);
    (Array.isArray(words) ? words : []).forEach(function (w) {
      var k = normalizeWordAudioKey(w);
      if (k && !seen[k]) { seen[k] = true; cleanList.push(k); }
    });
    if (!cleanList.length) return Promise.resolve(Object.create(null));
    return fetchWordAudioIndex().then(function (idx) {
      if (!idx || !idx.words || !idx.shards) return Object.create(null);
      var byShard = Object.create(null);
      cleanList.forEach(function (wordKey) {
        if (!Object.prototype.hasOwnProperty.call(idx.words, wordKey)) return;
        var shardId = idx.words[wordKey];
        var meta = shardId && Object.prototype.hasOwnProperty.call(idx.shards, shardId) ? idx.shards[shardId] : null;
        var file = meta && typeof meta.file === 'string' ? meta.file : '';
        if (!file || !SAFE_SHARD_FILE_RE.test(file)) return;
        if (!byShard[file]) byShard[file] = [];
        byShard[file].push(wordKey);
      });
      var files = Object.keys(byShard);
      if (!files.length) return Object.create(null);
      var clips = Object.create(null);
      return Promise.all(files.map(function (file) {
        return fetchWordAudioShard(file).then(function (shard) {
          if (!shard) return;
          byShard[file].forEach(function (wordKey) {
            if (!Object.prototype.hasOwnProperty.call(shard, wordKey)) return;
            var raw = shard[wordKey];
            var uri = typeof raw === 'string' ? raw : (raw && typeof raw.dataUri === 'string' ? raw.dataUri : '');
            var valid = uri ? aac.validateMediaDataUri(uri, 'audio') : null;
            if (valid) clips[wordKey] = valid;
          });
        });
      })).then(function () { return clips; });
    });
  }

  function studioAudioBank() {
    var b = window.AlloPacketAacAudioBank;
    return (b && b.clips && typeof b.clips === 'object') ? b : null;
  }

  function activeBoardLangs() {
    var seen = Object.create(null);
    var out = [];
    var add = function (code) {
      var lc = String(code || '').trim().toLowerCase().split(/[-_]/)[0];
      if (lc && !seen[lc]) { seen[lc] = true; out.push(lc); }
    };
    if (state) {
      add(state.lang || 'en');
      (Array.isArray(state.folders) ? state.folders : []).forEach(function (folder) {
        add(folder && folder.lang);
        (Array.isArray(folder && folder.tiles) ? folder.tiles : []).forEach(function (tile) {
          add(tile && tile.lang);
        });
      });
    }
    return out.length ? out : ['en'];
  }

  function ensureStudioAudioLangs() {
    var ldr = window.AlloPacketAacAudioLoader;
    if (ldr && typeof ldr.ensureLangs === 'function') {
      return ldr.ensureLangs(activeBoardLangs()).then(function () { return studioAudioBank(); }).catch(function () { return studioAudioBank(); });
    }
    return Promise.resolve(studioAudioBank());
  }

  function autoHydrateCoreAudio(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var silent = !!o.silent;
    if (!state || !Array.isArray(state.folders)) return Promise.resolve({ hydratedCount: 0, remaining: 0 });
    var token = ++audioHydrateSeq;
    var targetState = state;
    return ensureStudioAudioLangs().then(function (studioBank) {
      if (token !== audioHydrateSeq || state !== targetState) return { hydratedCount: 0, remaining: 0 };
      // 1. Hydrate all matching 6-language Gemini AAC studio clips from lazy language shards
      var studioHydrated = 0;
      if (studioBank && typeof aac.hydrateTilesAudio === 'function') {
        var preRes = aac.hydrateTilesAudio(state.folders, state.audio, null, { lang: state.lang, studioBank: studioBank });
        if (preRes.hydratedCount > 0) {
          studioHydrated = preRes.hydratedCount;
          state.folders = preRes.folders;
          state.audio = preRes.audio;
          remember();
          drawTileList();
          drawSelectedTileEditor();
        }
      }
      var wordsNeeded = [];
      var englishMissing = 0;
      var totalTiles = 0;
      var coveredAll = 0;
      state.folders.forEach(function (folder) {
        (Array.isArray(folder.tiles) ? folder.tiles : []).forEach(function (tile) {
          totalTiles++;
          var hasAud = !!(tile.audioId && state.audio && state.audio[tile.audioId]);
          if (hasAud) { coveredAll++; return; }
          if (!isEnglishCode(effectiveTileLang(tile, folder))) return;
          englishMissing++;
          var sk = normalizeWordAudioKey(tile.speak || tile.label);
          var lk = normalizeWordAudioKey(tile.label);
          if (sk) wordsNeeded.push(sk);
          if (lk && lk !== sk) wordsNeeded.push(lk);
        });
      });
      if (!englishMissing) {
        if (studioHydrated > 0 || !silent) {
          var doneMsg = coveredAll === totalTiles
            ? ('Studio offline AAC audio: all ' + totalTiles + ' buttons have voice clips attached (works with zero OS voices).')
            : ('Studio offline AAC audio: ' + coveredAll + ' of ' + totalTiles + ' buttons have voice clips attached.');
          setAudioBankStatus(doneMsg);
          if (!silent) announce(doneMsg);
        }
        return { hydratedCount: studioHydrated, coveredCount: coveredAll, remaining: Math.max(0, totalTiles - coveredAll) };
      }
      if (!wordsNeeded.length) {
        if (studioHydrated > 0 || !silent) {
          var customMsg = coveredAll > 0
            ? ('Studio offline AAC audio: ' + coveredAll + ' of ' + totalTiles + ' buttons have clips (' + englishMissing + ' custom phrase(s) left — use Generate Heart Fast voice or upload).')
            : 'No single-word English buttons matched the bundled word bank. Use Generate Heart Fast voice for custom phrases.';
          setAudioBankStatus(customMsg);
          if (!silent) announce(customMsg);
        }
        return { hydratedCount: studioHydrated, coveredCount: coveredAll, remaining: englishMissing };
      }
      if (!silent) setAudioBankStatus('Loading bundled offline word audio from this site...');
      return lookupBundledWordClips(wordsNeeded).then(function (clipMap) {
        if (token !== audioHydrateSeq || state !== targetState) return { hydratedCount: studioHydrated, remaining: 0 };
        var res = typeof aac.hydrateTilesAudio === 'function'
          ? aac.hydrateTilesAudio(state.folders, state.audio, clipMap, { lang: state.lang, studioBank: studioBank })
          : { folders: state.folders, audio: state.audio, hydratedCount: 0, englishTileCount: englishMissing, coveredCount: 0, totalTileCount: totalTiles, coveredAllCount: coveredAll, missingWords: [] };
        var totalHydrated = studioHydrated + res.hydratedCount;
        var covAll = typeof res.coveredAllCount === 'number' ? res.coveredAllCount : res.coveredCount;
        var totAll = typeof res.totalTileCount === 'number' ? res.totalTileCount : res.englishTileCount;
        var remaining = Math.max(0, totAll - covAll);
        if (res.hydratedCount > 0) {
          state.folders = res.folders;
          state.audio = res.audio;
          remember();
          drawTileList();
          drawSelectedTileEditor();
        }
        if (totalHydrated > 0 || !silent) {
          var msg = covAll > 0
            ? ('Offline AAC audio: ' + covAll + ' of ' + totAll + ' buttons have bundled clips' + (remaining > 0 ? (' (' + remaining + ' remaining — use Generate Heart Fast voice for custom words or phrases).') : '.'))
            : 'Bundled word audio did not match these buttons. Use Generate Heart Fast voice or upload clips.';
          setAudioBankStatus(msg);
          if (!silent) announce(msg);
        }
        return { hydratedCount: totalHydrated, coveredCount: covAll, remaining: remaining };
      }).catch(function () {
        if (!silent) setAudioBankStatus('Could not load bundled word audio right now. Buttons will still speak with local device voice.');
        return { hydratedCount: studioHydrated, remaining: englishMissing };
      });
    });
  }

  function bytesToAudioDataUri(bytes, mime) {
    var ve = voiceEngine();
    if (ve && typeof ve.toDataUri === 'function') {
      try { return ve.toDataUri(bytes, mime); } catch (_) {}
    }
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
    var bin = '';
    for (var i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
    var b64 = typeof window.btoa === 'function' ? window.btoa(bin) : '';
    return b64 ? ('data:' + mime + ';base64,' + b64) : '';
  }

  function synthesizeHeartFastClip(phrase) {
    var ve = voiceEngine();
    if (!ve || typeof ve.get !== 'function' || typeof ve.speak !== 'function') {
      return Promise.reject(new Error('Local Heart Fast voice engine is not loaded on this page.'));
    }
    var cleanPhrase = String(phrase || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!cleanPhrase) return Promise.reject(new Error('Enter a button label or spoken phrase first.'));
    var isSingleWord = /^[A-Za-z][A-Za-z'-]{0,30}$/.test(cleanPhrase);
    return ve.get(function (prog) {
      if (prog && typeof prog.message === 'string') setAudioBankStatus(prog.message);
    }, 'af_heart_fast').then(function () {
      return ve.speak(cleanPhrase, 'af_heart_fast', { word: isSingleWord, timeoutMs: 45000 });
    }).then(function (wavBytes) {
      var tryMp3 = typeof ve.getMp3 === 'function' ? ve.getMp3().catch(function () { return false; }) : Promise.resolve(false);
      return tryMp3.then(function (mp3Ready) {
        var uri = '';
        if (mp3Ready && typeof ve.wavToMp3 === 'function') {
          try {
            var mp3 = ve.wavToMp3(wavBytes);
            if (mp3 && mp3.length) uri = bytesToAudioDataUri(mp3, 'audio/mpeg');
          } catch (_) {}
        }
        if (!uri) uri = bytesToAudioDataUri(wavBytes, 'audio/wav');
        var valid = aac.validateMediaDataUri(uri, 'audio');
        if (!valid) throw new Error('Generated voice clip was larger than the 1 MB button limit.');
        return valid;
      });
    });
  }

  function setHeartButtonsBusy(busy) {
    heartAudioBusy = !!busy;
    if ($('t-audio-heart')) $('t-audio-heart').disabled = heartAudioBusy;
    if ($('gen-board-heart-audio')) $('gen-board-heart-audio').disabled = heartAudioBusy;
    if ($('hydrate-core-audio')) $('hydrate-core-audio').disabled = heartAudioBusy;
  }

  function generateHeartFastForTile() {
    var folder = currentFolder();
    var tile = currentTile();
    var statusEl = $('t-audio-status');
    if (!tile || heartAudioBusy) return;
    var ve = voiceEngine();
    if (!ve) {
      if (statusEl) statusEl.textContent = 'Local Heart Fast voice engine is unavailable on this page.';
      return;
    }
    var tLang = effectiveTileLang(tile, folder);
    if (!isEnglishCode(tLang)) {
      var langMsg = (typeof ve.isOfflineOnly === 'function' && ve.isOfflineOnly())
        ? 'Offline-only mode is active. Heart Fast local voice speaks English buttons; non-English cloud voices are turned off. Upload a clip or use the built-in device voice.'
        : 'Heart Fast local voice speaks English buttons. For other languages, upload a clip or use the built-in device voice.';
      if (statusEl) statusEl.textContent = langMsg;
      setAudioBankStatus(langMsg);
      return;
    }
    var phrase = String(tile.speak || tile.label || '').trim();
    if (!phrase) {
      if (statusEl) statusEl.textContent = 'Add a button label or spoken phrase before generating voice audio.';
      return;
    }
    setHeartButtonsBusy(true);
    if (statusEl) statusEl.textContent = 'Generating local Heart Fast voice for "' + phrase + '"...';
    setAudioBankStatus('Generating local Heart Fast voice for "' + phrase + '" on this device...');
    synthesizeHeartFastClip(phrase).then(function (uri) {
      var key = 'hf_' + tile.id + '_' + (++nextIdSeq) + '_' + Date.now().toString(36);
      state.audio[key] = uri;
      tile.audioId = key;
      remember();
      drawTileList();
      drawSelectedTileEditor();
      var okMsg = 'Generated offline Heart Fast voice clip for "' + phrase + '".';
      setAudioBankStatus(okMsg);
      announce(okMsg);
    }).catch(function (err) {
      var errMsg = (err && err.message) || 'Could not generate local Heart Fast voice clip.';
      if (statusEl) statusEl.textContent = errMsg;
      setAudioBankStatus(errMsg);
    }).finally(function () {
      setHeartButtonsBusy(false);
    });
  }

  function generateHeartFastForMissing() {
    if (!state || !Array.isArray(state.folders) || heartAudioBusy) return;
    var ve = voiceEngine();
    if (!ve) {
      setAudioBankStatus('Local Heart Fast voice engine is unavailable on this page.');
      return;
    }
    var queue = [];
    var skippedNonEn = 0;
    state.folders.forEach(function (folder) {
      (Array.isArray(folder.tiles) ? folder.tiles : []).forEach(function (tile) {
        if (tile.audioId && state.audio && state.audio[tile.audioId]) return;
        if (!isEnglishCode(effectiveTileLang(tile, folder))) { skippedNonEn++; return; }
        var phrase = String(tile.speak || tile.label || '').trim();
        if (phrase) queue.push({ tile: tile, phrase: phrase });
      });
    });
    if (!queue.length) {
      var noneMsg = skippedNonEn > 0
        ? ('All English buttons already have clips. (' + skippedNonEn + ' non-English buttons use device voice or uploaded clips.)')
        : 'Every button on this board already has an offline voice clip attached.';
      setAudioBankStatus(noneMsg);
      return;
    }
    setHeartButtonsBusy(true);
    var generated = 0;
    var failed = 0;
    var byPhrase = Object.create(null);
    var chain = Promise.resolve();
    queue.forEach(function (entry, idx) {
      chain = chain.then(function () {
        var norm = entry.phrase.toLowerCase();
        if (byPhrase[norm]) {
          entry.tile.audioId = byPhrase[norm];
          generated++;
          return;
        }
        setAudioBankStatus('Generating local Heart Fast voice (' + (idx + 1) + ' of ' + queue.length + '): "' + entry.phrase + '"...');
        return synthesizeHeartFastClip(entry.phrase).then(function (uri) {
          var key = 'hf_' + entry.tile.id + '_' + (++nextIdSeq) + '_' + Date.now().toString(36);
          state.audio[key] = uri;
          entry.tile.audioId = key;
          byPhrase[norm] = key;
          generated++;
        }).catch(function () {
          failed++;
        });
      });
    });
    chain.then(function () {
      if (generated > 0) {
        remember();
        drawTileList();
        drawSelectedTileEditor();
      }
      var doneMsg = generated > 0
        ? ('Generated offline Heart Fast voice for ' + generated + (generated === 1 ? ' button' : ' buttons') + (failed ? (' (' + failed + ' could not be generated).') : '.'))
        : 'Could not generate Heart Fast voice clips right now. Buttons will still use bundled word audio or local device voice.';
      setAudioBankStatus(doneMsg);
      announce(doneMsg);
    }).finally(function () {
      setHeartButtonsBusy(false);
    });
  }

  function stopPreview() {
    if (previewSession && typeof previewSession.stop === 'function') {
      try { previewSession.stop(); } catch (_) {}
    }
    previewSession = null;
    if (previewUrl) {
      try { URL.revokeObjectURL(previewUrl); } catch (_) {}
      previewUrl = '';
    }
  }

  var OKABE_ITO_FITZGERALD = {
    pronoun: { accent: '#E69F00', bg: '#FFF7DF', borderStyle: 'solid', tag: 'PRN', shape: '\u25cf', dash: '' },
    verb: { accent: '#009E73', bg: '#E3F7F0', borderStyle: 'dashed', tag: 'VRB', shape: '\u25b2', dash: '10 4' },
    noun: { accent: '#D55E00', bg: '#FFF0E6', borderStyle: 'double', tag: 'N', shape: '\u25a0', dash: '14 4 4 4' },
    descriptor: { accent: '#0072B2', bg: '#E6F4FA', borderStyle: 'dotted', tag: 'DESC', shape: '\u25c6', dash: '4 4' },
    social: { accent: '#CC79A7', bg: '#F9EAF3', borderStyle: 'dashed', tag: 'SOC', shape: '\u2605', dash: '8 4' },
    question: { accent: '#56B4E9', bg: '#EAF6FD', borderStyle: 'solid', tag: 'Q', shape: '?', dash: '12 3 3 3' },
  };
  var cvdPalette = false;

  function isCvdActive(opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(cvdPalette || (document && document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito'));
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  // Idempotent screen-reader live region (role="status" aria-live="polite" aria-atomic="true")
  function ensureLiveStatus() {
    var live = $('live-status');
    if (!live && document && document.body) {
      live = document.createElement('p');
      live.id = 'live-status';
      live.className = 'sr-only';
      document.body.appendChild(live);
    }
    if (live) {
      if (!live.classList.contains('sr-only')) live.classList.add('sr-only');
      live.setAttribute('role', 'status');
      live.setAttribute('aria-live', 'polite');
      live.setAttribute('aria-atomic', 'true');
    }
    return live;
  }

  function announce(msg) {
    var live = ensureLiveStatus();
    if (live) live.textContent = msg || '';
  }

  function applyCvdPalette(on) {
    cvdPalette = !!on;
    if (document && document.documentElement) {
      if (cvdPalette) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('aac-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
    }
    if (state) {
      drawTileList();
      renderPrintableBackup();
    }
  }

  function mountCvdToggle() {
    if ($('aac-cvd-toggle')) return $('aac-cvd-toggle');
    var host = (document.querySelector && document.querySelector('#reopen .reopen-row')) || $('reopen') || (document.querySelector && document.querySelector('main .wrap')) || document.body;
    if (!host) return null;
    var btn = el('button', 'btn btn-text btn-small', 'Colorblind palette (C)');
    btn.type = 'button';
    btn.id = 'aac-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', isCvdActive() ? 'true' : 'false');
    btn.addEventListener('click', function () {
      applyCvdPalette(!isCvdActive());
      announce(isCvdActive()
        ? 'Okabe-Ito colorblind palette turned on with Fitzgerald Key shapes and border cues.'
        : 'Okabe-Ito colorblind palette turned off.');
    });
    var hint = $('reopen-hint');
    if (hint && hint.parentNode === host) host.insertBefore(btn, hint);
    else host.appendChild(btn);
    applyCvdPalette(isCvdActive());
    return btn;
  }

  function formatGlossaryText(map) {
    if (!map || typeof map !== 'object') return '';
    return Object.keys(map).map(function (term) {
      var row = map[term] || {};
      var pairs = Object.keys(row).map(function (code) { return code + ':' + row[code]; });
      return pairs.length ? (term + ' | ' + pairs.join(' | ')) : '';
    }).filter(Boolean).join('\n');
  }

  function parseGlossaryText(text) {
    var out = {};
    String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).forEach(function (line) {
      var parts = line.split('|').map(function (s) { return s.trim(); });
      var term = parts[0];
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var entry = {};
      parts.slice(1).forEach(function (seg) {
        var c = seg.indexOf(':');
        if (c > 0) {
          var code = seg.slice(0, c).trim().toLowerCase();
          var val = seg.slice(c + 1).trim();
          if (/^[a-z]{2,8}$/.test(code) && code !== '__proto__' && code !== 'constructor' && code !== 'prototype' && val) entry[code] = val;
        }
      });
      if (Object.keys(entry).length) out[term] = entry;
    });
    return out;
  }

  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };

  function normalizePrintFont(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }

  function normalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }

  function fontEntryFor(value) {
    return WS_PRINT_FONTS[normalizePrintFont(value)] || WS_PRINT_FONTS.arial;
  }

  function htmlEsc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Symbol Studio Quick Board starter packs live in packet_aac_builder.js (single source of truth).
  function allStarters() {
    var base = aac && typeof aac.starters === 'function' ? aac.starters() : [];
    var qb = aac && typeof aac.quickBoards === 'function' ? aac.quickBoards() : [];
    return base.concat(qb);
  }

  function defaultState() {
    var first = aac.starterById('core_16_first_words');
    return {
      starterId: first.id,
      title: first.title,
      gridLayout: first.gridLayout,
      lang: first.lang || 'en',
      speakOnTap: true,
      defaultScanMode: 'auto',
      defaultScanMs: 1500,
      defaultRate: 1,
      tokenBoard: false,
      tokenTotal: 5,
      tokenPrompt: 'I am working for...',
      tokenReward: '',
      wsFont: 'arial',
      wsPageSize: 'letter',
      folders: first.folders,
      images: {},
      audio: {},
      homeLanguages: first.defaultHomeLanguages || [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
    };
  }

  var drafts = null;
  function setupBoardDraft() {
    var h = window.AlloPacketTeacherDrafts;
    if (!h) return;
    drafts = h.stateEditor({
      editor: 'aac', initial: defaultState(), get: function () { return state; },
      capture: function (data, media) {
        // Keep references to the exact buttons, including holes left by a smaller copy.
        data.images = Object.create(null);
        data.audio = Object.create(null);
        data.folders.forEach(function (folder, fi) {
          folder.tiles.forEach(function (tile, ti) {
            var where = 'Board ' + (fi + 1) + ', button ' + (ti + 1) + ' ' + tile.label;
            if (tile.imageId && !Object.prototype.hasOwnProperty.call(data.images, tile.imageId)) {
              data.images[tile.imageId] = media.add('picture', where + ' · picture', state.images[tile.imageId]);
            }
            if (tile.audioId && !Object.prototype.hasOwnProperty.call(data.audio, tile.audioId)) {
              data.audio[tile.audioId] = media.add('recording', where + ' · voice', state.audio[tile.audioId]);
            }
          });
        });
      },
      validate: function (s, media) {
        function validFile(map, id, type) {
          if (!id) return true;
          if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(map, id)) return false;
          var file = media.get(map[id], type === 'image' ? 'picture' : 'recording');
          return file === null || aac.validateMediaDataUri(file, type) === file;
        }
        return s.folders.length > 0 && s.folders.length <= 8 && s.folders.every(function (folder) {
          return h.object(folder) && typeof folder.name === 'string' && Array.isArray(folder.tiles) && folder.tiles.length <= 48
            && (!('pendingText' in folder) || typeof folder.pendingText === 'string')
            && folder.tiles.every(function (t) {
              return h.object(t) && typeof t.label === 'string' && typeof t.id === 'string'
                && validFile(s.images, t.imageId, 'image') && validFile(s.audio, t.audioId, 'audio');
            });
        });
      },
      apply: function (next, startup, media) {
        function files(map, kind) {
          var restored = Object.create(null);
          Object.keys(map).forEach(function (key) {
            var data = media.get(map[key], kind);
            if (data) restored[key] = data;
          });
          return restored;
        }
        next.images = files(next.images, 'picture');
        next.audio = files(next.audio, 'recording');
        state = next;
        activeFolderIdx = activeTileIdx = 0;
        if (startup) return;
        builtResult = null;
        batchNames = [];
        drawBilingualPills();
        goStep(2, true);
      }
    });
    if (drafts) drafts.loadLocal();
  }

  function remember() {
    if (drafts) return drafts.saveLocal();
    var light = Object.assign({}, state, { images: {}, audio: {} });
    var h = studioHelpers();
    if (h && typeof h.writeStorageItem === 'function') { h.writeStorageItem(window, STORE_KEY, JSON.stringify(light)); return; }
    try { var ls = safeLocalStorage(); if (ls) ls.setItem(STORE_KEY, JSON.stringify(light)); } catch (_) {}
  }

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var ls = safeLocalStorage();
      if (!ls || typeof ls.getItem !== 'function') return empty;
      var raw = ls.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = parseJsonHelper(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: '',
        bilingualLang: /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : '',
      };
    } catch (_) {
      return empty;
    }
  }
  function applySharedUdlDefaults(base) {
    var udl = readSharedUdlDefaults();
    if (udl.fontFamily) base.wsFont = normalizePrintFont(udl.fontFamily);
    if (udl.pageSize) base.wsPageSize = normalizePageSize(udl.pageSize);
    if (udl.bilingualLang && (!Array.isArray(base.homeLanguages) || !base.homeLanguages.length)) base.homeLanguages = [udl.bilingualLang];
    return base;
  }

  function recall() {
    var base = defaultState();
    try {
      var ls = safeLocalStorage();
      var raw = ls && typeof ls.getItem === 'function' ? ls.getItem(STORE_KEY) : null;
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = parseJsonHelper(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      var folders = aac.normalizeFolders(parsed.folders);
      return Object.assign(base, parsed, {
        folders: folders.length ? folders : base.folders,
        images: {},
        audio: {},
        tokenBoard: !!parsed.tokenBoard,
        tokenTotal: Number(parsed.tokenTotal) || 5,
        tokenPrompt: typeof parsed.tokenPrompt === 'string' && parsed.tokenPrompt.trim() ? parsed.tokenPrompt.trim() : 'I am working for...',
        tokenReward: typeof parsed.tokenReward === 'string' ? parsed.tokenReward.trim().slice(0, 60) : '',
        wsFont: normalizePrintFont(parsed.wsFont),
        wsPageSize: normalizePageSize(parsed.wsPageSize),
        homeLanguages: Array.isArray(parsed.homeLanguages) ? parsed.homeLanguages : [],
      });
    } catch (_) {
      return base;
    }
  }

  function applyStarter(starter) {
    if (!starter) return;
    state.starterId = starter.id;
    state.title = starter.title;
    state.gridLayout = starter.gridLayout;
    state.lang = starter.lang || 'en';
    state.tokenBoard = !!starter.tokenBoard;
    state.tokenTotal = Number(starter.tokenTotal) || 5;
    state.tokenPrompt = starter.tokenPrompt || 'I am working for...';
    state.tokenReward = starter.tokenReward || '';
    state.folders = aac.normalizeFolders(starter.folders);
    state.images = {};
    state.audio = {};
    state.homeLanguages = Array.isArray(starter.defaultHomeLanguages) ? starter.defaultHomeLanguages.slice() : [];
    activeFolderIdx = 0;
    activeTileIdx = 0;
    remember();
    autoHydrateCoreAudio({ silent: true });
  }

  function currentFolder() {
    if (!state.folders.length) {
      state.folders = [{ id: 'core', name: 'Core Words', kind: 'core', lang: state.lang || 'en', tiles: [{ id: 'c1', label: 'help', speak: 'help', category: 'verb', symbol: '' }] }];
    }
    activeFolderIdx = Math.max(0, Math.min(state.folders.length - 1, activeFolderIdx));
    return state.folders[activeFolderIdx];
  }

  function currentTile() {
    var f = currentFolder();
    if (!f.tiles.length) return null;
    activeTileIdx = Math.max(0, Math.min(f.tiles.length - 1, activeTileIdx));
    return f.tiles[activeTileIdx];
  }

  function drawStarters() {
    var host = $('starter-list');
    if (!host) return;
    host.textContent = '';
    allStarters().forEach(function (st) {
      var btn = el('button', 'template-card');
      btn.type = 'button';
      btn.setAttribute('data-starter-id', st.id);
      if (st.quickBoard) btn.setAttribute('data-quick-board', '1');
      btn.setAttribute('aria-pressed', state.starterId === st.id ? 'true' : 'false');
      var meta = el('span', 'template-meta');
      if (st.quickBoard) meta.appendChild(el('span', 'template-tag', 'Quick Board'));
      meta.appendChild(el('span', 'template-tag', st.gridLayout));
      meta.appendChild(el('span', 'template-tag', st.audience));
      var gCount = st.suggestedGlossary && typeof st.suggestedGlossary === 'object' ? Object.keys(st.suggestedGlossary).length : 0;
      if (gCount > 0) {
        var gTag = el('span', 'template-tag', gCount + '-term glossary');
        gTag.setAttribute('data-aac-glossary-cue', String(gCount));
        meta.appendChild(gTag);
      }
      btn.appendChild(meta);
      btn.appendChild(el('span', 'template-name', st.name));
      btn.appendChild(el('span', 'template-summary', st.summary));
      btn.addEventListener('click', function () {
        applyStarter(st);
        syncStep1();
        drawStarters();
        announce('Loaded starter board: ' + st.name);
      });
      host.appendChild(btn);
    });
  }

  function syncStep1() {
    if ($('f-grid-layout')) $('f-grid-layout').value = state.gridLayout || '4x4';
    if ($('f-board-lang')) $('f-board-lang').value = state.lang || 'en';
    if ($('f-default-rate')) $('f-default-rate').value = String(state.defaultRate || 1);
    if ($('f-scan-mode')) $('f-scan-mode').value = state.defaultScanMode === 'two_switch' ? 'two_switch' : 'auto';
    if ($('f-scan-ms')) $('f-scan-ms').value = String(state.defaultScanMs || 1500);
    if ($('f-speak-tap')) $('f-speak-tap').checked = state.speakOnTap !== false;
  }

  function drawBilingualPills() {
    var host = $('bilingual-langs');
    if (!host) return;
    host.textContent = '';
    var codes = bilingual && Array.isArray(bilingual.ALL_LANGUAGES)
      ? bilingual.ALL_LANGUAGES
      : (bilingual && Array.isArray(bilingual.SUPPORTED_LANGUAGES)
        ? bilingual.SUPPORTED_LANGUAGES
        : ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']);
    var map = (bilingual && bilingual.LANGUAGES) || {};
    codes.forEach(function (code) {
      var info = (bilingual && typeof bilingual.getLanguagePack === 'function' ? bilingual.getLanguagePack(code) : null) || map[code] || { code: code, name: code.toUpperCase(), nativeName: '' };
      var lbl = el('label', 'pill');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = code;
      cb.setAttribute('data-lang-code', code);
      cb.checked = state.homeLanguages.indexOf(code) >= 0;
      cb.addEventListener('change', function () {
        if (cb.checked) {
          if (state.homeLanguages.indexOf(code) < 0) state.homeLanguages.push(code);
        } else {
          state.homeLanguages = state.homeLanguages.filter(function (c) { return c !== code; });
        }
        remember();
        updateSupportsNow();
        if (bilingual && typeof bilingual.renderBilingualPreview === 'function') bilingual.renderBilingualPreview(document, host, state.homeLanguages);
        renderPrintableBackup();
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', '', info.name + (info.nativeName ? ' (' + info.nativeName + ')' : '')));
      host.appendChild(lbl);
    });
    updateSupportsNow();
    if (bilingual && typeof bilingual.renderBilingualPreview === 'function') bilingual.renderBilingualPreview(document, host, state.homeLanguages);
  }

  function updateSupportsNow() {
    var parts = [];
    if (state.homeLanguages.length) parts.push('Languages: ' + state.homeLanguages.join(', ').toUpperCase());
    var glossCount = Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push(glossCount + (glossCount === 1 ? ' glossary term' : ' glossary terms'));
    if (state.stationMode) parts.push('Station Mode');
    if (String(state.qrPublicKey || '').trim()) parts.push('Sealed QR');
    if ($('supports-now')) $('supports-now').textContent = parts.length ? parts.join(' + ') : 'English only';
  }

  function updateTokenStripNow() {
    var elNow = $('token-strip-now');
    if (!elNow) return;
    if (state.tokenBoard) {
      var n = Math.max(2, Math.min(10, Math.floor(Number(state.tokenTotal) || 5)));
      elNow.textContent = n + ' stars';
    } else {
      elNow.textContent = 'Off';
    }
  }

  function drawFolderEditor() {
    var bar = $('folder-bar');
    if (!bar) return;
    bar.textContent = '';
    var folder = currentFolder();
    state.folders.forEach(function (f, fi) {
      var b = el('button', 'btn btn-small', f.name + ' (' + f.tiles.length + ')');
      b.type = 'button';
      b.setAttribute('data-folder-idx', String(fi));
      b.setAttribute('aria-pressed', fi === activeFolderIdx ? 'true' : 'false');
      b.addEventListener('click', function () {
        activeFolderIdx = fi;
        activeTileIdx = 0;
        drawFolderEditor();
        announce('Switched to folder ' + f.name + ' (' + f.tiles.length + (f.tiles.length === 1 ? ' button).' : ' buttons).'));
      });
      bar.appendChild(b);
    });

    if ($('f-folder-name')) $('f-folder-name').value = folder.name;
    if ($('f-folder-kind')) $('f-folder-kind').value = folder.kind === 'core' ? 'core' : 'fringe';
    if ($('remove-folder')) $('remove-folder').disabled = state.folders.length <= 1;

    drawTileList();
    drawSelectedTileEditor();
    if ($('f-bulk-tiles')) $('f-bulk-tiles').value = typeof folder.pendingText === 'string' ? folder.pendingText : aac.formatTilesText(folder.tiles);
    if ($('bulk-count')) $('bulk-count').textContent = folder.tiles.length + (folder.tiles.length === 1 ? ' button' : ' buttons');
  }

  function drawTileList() {
    var host = $('tile-list');
    if (!host) return;
    host.textContent = '';
    var folder = currentFolder();
    var cvdOn = isCvdActive();
    folder.tiles.forEach(function (t, ti) {
      var cat = String(t.category || 'noun').replace(/[^a-z]/g, '') || 'noun';
      var cvdSpec = OKABE_ITO_FITZGERALD[cat] || OKABE_ITO_FITZGERALD.noun;
      var btn = el('button', 'maker-tile-btn maker-cat-' + cat);
      btn.type = 'button';
      btn.setAttribute('data-edit-tile', String(ti));
      btn.setAttribute('data-cat', cat);
      btn.setAttribute('data-cvd-cue', cvdSpec.shape + ' ' + cvdSpec.tag);
      if (cvdOn) {
        btn.setAttribute('data-cvd-palette', 'okabe-ito');
        btn.style.borderTopColor = cvdSpec.accent;
        btn.style.borderTopStyle = cvdSpec.borderStyle;
        btn.style.borderTopWidth = '6px';
      }
      btn.setAttribute('aria-pressed', ti === activeTileIdx ? 'true' : 'false');
      var imgUri = t.imageId && state.images[t.imageId];
      if (imgUri) {
        var img = document.createElement('img');
        img.className = 'maker-tile-img';
        img.src = imgUri;
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        btn.appendChild(img);
      } else if (t.symbol) {
        var sym = el('span', 'maker-tile-sym', t.symbol);
        sym.setAttribute('aria-hidden', 'true');
        btn.appendChild(sym);
      }
      btn.appendChild(el('span', 'maker-tile-lbl', t.label));
      var metaText = (cvdOn ? (cvdSpec.shape + ' ') : '') + t.category + (t.audioId && state.audio[t.audioId] ? ' | clip' : '');
      if (t.imageId && !imgUri) metaText += ' | missing picture';
      if (t.audioId && !state.audio[t.audioId]) metaText += ' | missing voice';
      btn.appendChild(el('span', 'maker-tile-meta', metaText));
      btn.addEventListener('click', function () {
        activeTileIdx = ti;
        drawTileList();
        drawSelectedTileEditor();
      });
      host.appendChild(btn);
    });
  }

  function drawSelectedTileEditor() {
    var box = $('tile-editor');
    if (!box) return;
    var folder = currentFolder();
    var tile = currentTile();
    if (!tile) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    if ($('tile-editor-heading')) $('tile-editor-heading').textContent = 'Edit button ' + (activeTileIdx + 1) + ' of ' + folder.tiles.length;
    if ($('t-label')) $('t-label').value = tile.label || '';
    if ($('t-speak')) $('t-speak').value = tile.speak || tile.label || '';
    if ($('t-cat')) $('t-cat').value = tile.category || 'noun';
    if ($('t-symbol')) $('t-symbol').value = tile.symbol || '';
    if ($('t-lang')) $('t-lang').value = tile.lang || '';

    var hasImg = !!(tile.imageId && state.images[tile.imageId]);
    if ($('t-img-status')) $('t-img-status').textContent = hasImg ? 'Picture attached on this device.' : tile.imageId ? 'Missing picture. Add a new picture or clear this slot.' : 'No picture uploaded (uses symbol or text).';
    if ($('t-img-clear')) $('t-img-clear').hidden = !tile.imageId;
    if ($('t-img-file')) $('t-img-file').value = '';

    var hasAud = !!(tile.audioId && state.audio[tile.audioId]);
    var audSourceMsg = hasAud
      ? (String(tile.audioId).indexOf('gem_') === 0
        ? 'Studio Gemini AAC voice clip attached (works offline in all 6 languages).'
        : (String(tile.audioId).indexOf('wb_') === 0
          ? 'Offline bundled word-bank voice clip attached (0 extra network calls).'
          : (String(tile.audioId).indexOf('hf_') === 0
            ? 'Local Heart Fast voice clip attached on this device.'
            : 'Voice clip attached on this device.')))
      : tile.audioId
        ? 'Missing voice. Add a recording, generate Heart Fast voice, or clear this slot.'
        : 'No clip attached (uses local device voice unless filled from word bank or Heart Fast).';
    if ($('t-audio-status')) $('t-audio-status').textContent = audSourceMsg;
    if ($('t-audio-clear')) $('t-audio-clear').hidden = !tile.audioId;
    if ($('t-audio-heart')) $('t-audio-heart').hidden = !voiceEngine();
    if ($('t-audio-file')) $('t-audio-file').value = '';

    if ($('t-move-up')) $('t-move-up').disabled = activeTileIdx <= 0;
    if ($('t-move-down')) $('t-move-down').disabled = activeTileIdx >= folder.tiles.length - 1;
    if ($('t-delete')) $('t-delete').disabled = folder.tiles.length <= 1;
  }

  function syncStep2() {
    drawFolderEditor();
    drawBilingualPills();
    if ($('f-token-board')) $('f-token-board').checked = !!state.tokenBoard;
    if ($('f-token-total')) $('f-token-total').value = String(Math.max(2, Math.min(10, Math.floor(Number(state.tokenTotal) || 5))));
    if ($('f-token-prompt')) $('f-token-prompt').value = state.tokenPrompt || 'I am working for...';
    if ($('f-token-reward')) $('f-token-reward').value = state.tokenReward || '';
    updateTokenStripNow();
    if ($('f-glossary')) $('f-glossary').value = state.glossaryText || '';
    var ho = window.AlloPacketHandoff;
    if ($('f-glossary') && ho && typeof ho.mountGlossaryEditor === 'function') ho.mountGlossaryEditor($('f-glossary'));
    if ($('f-glossary') && ho && typeof ho.mountStarterGlossaryButton === 'function') {
      ho.mountStarterGlossaryButton($('f-glossary'), {
        buttonId: 'aac-load-starter-glossary',
        getLabel: function (n) { return 'Load board glossary (' + n + ' terms)'; },
        getGlossary: function () {
          var st = aac.starterById(state.starterId);
          return st && st.suggestedGlossary ? st.suggestedGlossary : null;
        },
        getSelectedLanguages: function () {
          return Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [];
        },
        onLoad: function (_picked, loadedCodes, formatted, termCount) {
          loadedCodes.forEach(function (c) {
            if (state.homeLanguages.indexOf(c) < 0) state.homeLanguages.push(c);
          });
          state.glossaryText = formatted;
          drawBilingualPills();
          remember();
          updateSupportsNow();
          announce('Loaded ' + termCount + ' board glossary terms.');
        },
      });
    }
    if ($('f-station-mode')) $('f-station-mode').checked = !!state.stationMode;
    if ($('f-qr-key')) $('f-qr-key').value = state.qrPublicKey || '';
    if ($('f-qr-key') && ho && typeof ho.mountQrKeyHelper === 'function') ho.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto || qrCrypto });
    updateSupportsNow();
  }

  function validateStep2() {
    var normalized = aac.normalizeFolders(state.folders);
    if (!normalized.length) return 'Add at least 1 folder with at least 1 word button.';
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && qrCrypto && !qrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    return '';
  }

  function getPrintOpts(overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var fontSel = $('f-ws-font');
    var pageSel = $('f-ws-page-size');
    var fontId = normalizePrintFont(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (fontSel ? fontSel.value : (state && state.wsFont))));
    var pageSize = normalizePageSize(o.pageSize !== undefined ? o.pageSize : (pageSel ? pageSel.value : (state && state.wsPageSize)));
    return {
      fontId: fontId,
      font: fontEntryFor(fontId),
      pageSize: pageSize,
    };
  }

  var AAC_RTL_LANGS = { ar: 1, fa: 1, prs: 1, he: 1, yi: 1, ur: 1, ps: 1, ku: 1, ckb: 1, sd: 1, ug: 1, dv: 1 };
  function aacTileTranslations(label, glossMap, homeLanguages) {
    if (!label || !glossMap || typeof glossMap !== 'object') return [];
    var target = String(label).replace(/\s+/g, ' ').trim().toLowerCase();
    if (!target) return [];
    var entry = null;
    var keys = Object.keys(glossMap);
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i]).replace(/\s+/g, ' ').trim().toLowerCase() === target) {
        entry = glossMap[keys[i]];
        break;
      }
    }
    if (!entry || typeof entry !== 'object') return [];
    var codes = Object.keys(entry).filter(function (c) {
      return c !== '__proto__' && c !== 'constructor' && c !== 'prototype' && typeof entry[c] === 'string' && entry[c].trim();
    });
    if (!codes.length) return [];
    var pref = Array.isArray(homeLanguages)
      ? homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase().split(/[-_]/)[0]; }).filter(Boolean)
      : [];
    var matched = pref.length ? pref.filter(function (c) { return codes.indexOf(c) >= 0; }).slice(0, 2) : [];
    var useCodes = matched.length ? matched : codes.slice(0, 2);
    return useCodes.map(function (c) {
      var lc = String(c).trim().toLowerCase();
      return { code: lc, val: entry[c].trim(), rtl: !!AAC_RTL_LANGS[lc] };
    });
  }

  function renderPrintableBackup() {
    var sheet = $('print-board-sheet');
    var host = $('print-board-preview');
    if (!sheet || !host) return;
    var opts = getPrintOpts();
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    host.textContent = '';
    var cols = Number(String(state.gridLayout || '4x4').split('x')[0]) || 4;
    if (cols < 2 || cols > 6) cols = 4;
    var folders = aac.normalizeFolders(state.folders);
    var aacLiveGloss = parseGlossaryText(state && state.glossaryText);
    var aacLiveLangs = state && Array.isArray(state.homeLanguages) ? state.homeLanguages : [];
    if (state.tokenBoard) {
      var tokWrap = el('div', 'print-folder');
      tokWrap.setAttribute('data-token-board', '1');
      var tokRewardStr = state.tokenReward ? (' ' + state.tokenReward) : '   ____________________________';
      tokWrap.appendChild(el('h4', '', (state.tokenPrompt || 'I am working for...') + tokRewardStr));
      var tokGrid = el('div', 'print-grid print-cols-5');
      var tokCount = Math.max(2, Math.min(10, Number(state.tokenTotal) || 5));
      for (var ti = 1; ti <= tokCount; ti++) {
        var tokCell = el('div', 'print-cell');
        tokCell.appendChild(el('span', 'print-cell-sym', '\u2606'));
        tokCell.appendChild(el('span', 'print-cell-lbl', 'Star ' + ti));
        tokGrid.appendChild(tokCell);
      }
      tokWrap.appendChild(tokGrid);
      host.appendChild(tokWrap);
    }
    folders.forEach(function (f) {
      var wrap = el('div', 'print-folder');
      wrap.appendChild(el('h4', '', (state.title || 'AAC Board') + ' — ' + f.name));
      var grid = el('div', 'print-grid print-cols-' + cols);
      f.tiles.forEach(function (t) {
        var cat = String(t.category || 'noun').replace(/[^a-z]/g, '') || 'noun';
        var cvdOn = isCvdActive();
        var cvdSpec = OKABE_ITO_FITZGERALD[cat] || OKABE_ITO_FITZGERALD.noun;
        var cell = el('div', 'print-cell print-cat-' + cat);
        cell.setAttribute('data-cat', cat);
        cell.setAttribute('data-cvd-cue', cvdSpec.shape + ' ' + cvdSpec.tag);
        if (cvdOn) {
          cell.setAttribute('data-cvd-palette', 'okabe-ito');
          cell.style.borderTopColor = cvdSpec.accent;
          cell.style.borderTopStyle = cvdSpec.borderStyle;
          cell.style.borderTopWidth = '6px';
        }
        var imgUri = t.imageId && state.images[t.imageId];
        if (imgUri) {
          var img = document.createElement('img');
          img.className = 'print-cell-img';
          img.src = imgUri;
          img.alt = '';
          img.setAttribute('aria-hidden', 'true');
          cell.appendChild(img);
        } else if (t.symbol) {
          var sym = el('span', 'print-cell-sym', t.symbol);
          sym.setAttribute('aria-hidden', 'true');
          cell.appendChild(sym);
        }
        cell.appendChild(el('span', 'print-cell-lbl', t.label));
        var tileBi = aacTileTranslations(t.label, aacLiveGloss, aacLiveLangs);
        if (tileBi.length) {
          var biSpan = el('span', 'print-cell-bi');
          biSpan.setAttribute('data-aac-tile-bi', '1');
          tileBi.forEach(function (pair, pi) {
            if (pi > 0) biSpan.appendChild(document.createTextNode(' \u00b7 '));
            var seg = el('span', '', pair.val);
            seg.setAttribute('lang', pair.code);
            if (pair.rtl) seg.setAttribute('dir', 'rtl');
            biSpan.appendChild(seg);
          });
          cell.appendChild(biSpan);
        }
        cell.appendChild(el('span', 'print-cell-role', (cvdOn ? (cvdSpec.shape + ' ') : '') + (t.category || 'noun')));
        grid.appendChild(cell);
      });
      wrap.appendChild(grid);
      host.appendChild(wrap);
    });
    if (aacLiveGloss && Object.keys(aacLiveGloss).length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var aacLiveGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, aacLiveGloss, { homeLanguages: aacLiveLangs });
      if (aacLiveGlossCard) host.appendChild(aacLiveGlossCard);
    }
    var aacLiveEx = el('aside', 'paper-examples');
    aacLiveEx.setAttribute('data-paper-examples', '1');
    aacLiveEx.setAttribute('aria-label', 'How to use AAC board model example');
    aacLiveEx.appendChild(el('p', 'paper-examples-head', 'How to Use / Model Example'));
    var aacLiveList = el('ul', 'paper-examples-list');
    var aacLi1 = el('li', 'paper-examples-item');
    aacLi1.appendChild(el('strong', '', 'Model a Core + Fringe Phrase: '));
    aacLi1.appendChild(document.createTextNode('Point to 2\u20133 symbols in order ("I" + "want" + "help" or "more" + "break") while saying each word aloud naturally \u2014 no hand-over-hand required.'));
    var aacLi2 = el('li', 'paper-examples-item');
    aacLi2.appendChild(el('strong', '', 'Partner-Assisted Scanning Tip: '));
    aacLi2.appendChild(document.createTextNode('Sweep across Row 1 ("Row 1?"), pause for the communicator\'s yes signal, then name each symbol in that row calmly.'));
    aacLiveList.appendChild(aacLi1);
    aacLiveList.appendChild(aacLi2);
    aacLiveEx.appendChild(aacLiveList);
    host.appendChild(aacLiveEx);
    sheet.hidden = folders.length === 0;
  }

  function buildPrintableAacHtml(overrides) {
    var opts = getPrintOpts(overrides);
    var folders = aac.normalizeFolders(state ? state.folders : []);
    if (!folders.length) return '';
    var cols = Number(String((state && state.gridLayout) || '4x4').split('x')[0]) || 4;
    if (cols < 2 || cols > 6) cols = 4;
    var title = (state && state.title) || 'AAC Communication Board';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.4;';
    var css = [
      pageRule,
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-title { margin: 0; font-size: 1.45em; font-weight: 700; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-token-strip { border: 2px solid #000000; padding: 10px 12px; margin-bottom: 14px; background: #ffffff; break-inside: avoid; }',
      '.ws-token-prompt { margin: 0 0 8px; font-weight: 700; font-size: 1.05em; color: #000000; }',
      '.ws-token-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }',
      '.ws-token-slot { border: 2px dashed #000000; min-height: 54px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 700; color: #000000; background: #ffffff; }',
      '.ws-token-star { font-size: 1.5em; line-height: 1; }',
      '.ws-folder { margin-bottom: 16px; break-inside: avoid; }',
      '.ws-folder h2 { margin: 0 0 8px; font-size: 1.08em; border-bottom: 1px solid #808080; padding-bottom: 3px; color: #000000; }',
      '.ws-grid { display: grid; gap: 8px; grid-template-columns: repeat(' + cols + ', minmax(0, 1fr)); }',
      '.ws-cell { border: 2px solid #000000; padding: 10px 6px; min-height: 76px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 4px; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-img { max-width: 44px; max-height: 44px; object-fit: contain; }',
      '.ws-sym { font-size: 1.5em; line-height: 1.1; }',
      '.ws-lbl { font-weight: 700; font-size: 1.02em; color: #000000; }',
      '.ws-bi { font-size: 0.84em; color: #000000; line-height: 1.25; }',
      '.ws-role { font-size: 0.72em; text-transform: uppercase; letter-spacing: 0.04em; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary { margin: 10px 0 0; padding: 10px 12px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head { margin: 0 0 6px; font-size: 0.95em; font-weight: 700; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 16px; font-size: 0.88em; }',
      '.paper-glossary-item { break-inside: avoid; }',
      '.paper-examples { margin: 10px 0 0; padding: 9px 12px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-examples-head { margin: 0 0 4px; font-size: 0.94em; font-weight: 700; color: #000000; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; font-size: 0.88em; line-height: 1.4; }',
      '.paper-examples-item { margin: 2px 0; break-inside: avoid; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-cell, .ws-card, .ws-key { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-line, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } .ws-cell { background: #ffffff !important; color: #000000 !important; border-color: #000000 !important; } }'
    ];
    var ov = overrides && typeof overrides === 'object' ? overrides : {};
    var useCvd = isCvdActive(ov);
    if (useCvd) {
      css.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-pronoun: #E69F00; --cvd-verb: #009E73; --cvd-noun: #D55E00; --cvd-descriptor: #0072B2; --cvd-social: #CC79A7; --cvd-question: #56B4E9; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-cell[data-cat="pronoun"] { border-top: 6px solid var(--cvd-pronoun); background: #FFF7DF; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-cell[data-cat="verb"] { border-top: 6px dashed var(--cvd-verb); background: #E3F7F0; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-cell[data-cat="noun"] { border-top: 6px double var(--cvd-noun); background: #FFF0E6; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-cell[data-cat="descriptor"] { border-top: 6px dotted var(--cvd-descriptor); background: #E6F4FA; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-cell[data-cat="social"] { border-top: 6px dashed var(--cvd-social); background: #F9EAF3; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-cell[data-cat="question"] { border-top: 6px solid var(--cvd-question); background: #EAF6FD; }'
      );
    }
    css = css.join('\n');

    var aacPaperGloss = parseGlossaryText(state && state.glossaryText);
    var aacPaperLangs = Array.isArray(ov.homeLanguages) && ov.homeLanguages.length
      ? ov.homeLanguages
      : (ov.bilingualLang ? [ov.bilingualLang] : ((state && Array.isArray(state.homeLanguages) && state.homeLanguages.length) ? state.homeLanguages : (readSharedUdlDefaults().bilingualLang ? [readSharedUdlDefaults().bilingualLang] : [])));
    var aacBiBannerHtml = (aacPaperLangs.length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderBilingualDirectionsHtml === 'function')
      ? window.AlloPacketHandoff.renderBilingualDirectionsHtml(aacPaperLangs, 'aac')
      : '';
    var body = [];
    body.push('<main class="ws-sheet" data-font="' + htmlEsc(opts.fontId) + '" data-page-size="' + htmlEsc(opts.pageSize) + '"' + (aacPaperLangs.length ? (' data-bilingual-lang="' + htmlEsc(String(aacPaperLangs[0] || '').toLowerCase()) + '"') : '') + '>');
    body.push('<header class="ws-head"><h1 class="ws-title">' + htmlEsc(title) + '</h1><p class="ws-fields">Name / Code: ___________________ &nbsp; Date: ____________</p></header>');
    if (aacBiBannerHtml) body.push(aacBiBannerHtml);
    if (state && state.tokenBoard) {
      var tokCount = Math.max(2, Math.min(10, Number(state.tokenTotal) || 5));
      body.push('<section class="ws-token-strip" data-token-board="1">');
      var tokRewardHtml = state.tokenReward ? (' ' + htmlEsc(state.tokenReward)) : ' ________________________________';
      body.push('<p class="ws-token-prompt">' + htmlEsc(state.tokenPrompt || 'I am working for...') + tokRewardHtml + '</p>');
      body.push('<div class="ws-token-row">');
      for (var k = 1; k <= tokCount; k++) {
        body.push('<div class="ws-token-slot"><span class="ws-token-star" aria-hidden="true">&#9734;</span><span>Star ' + k + '</span></div>');
      }
      body.push('</div></section>');
    }
    folders.forEach(function (f) {
      body.push('<section class="ws-folder"><h2>' + htmlEsc(f.name) + '</h2><div class="ws-grid">');
      f.tiles.forEach(function (t) {
        var tCat = String(t.category || 'noun').replace(/[^a-z]/g, '') || 'noun';
        var cvdSpec = OKABE_ITO_FITZGERALD[tCat] || OKABE_ITO_FITZGERALD.noun;
        body.push('<div class="ws-cell" data-cat="' + htmlEsc(tCat) + '">');
        var imgUri = t.imageId && state.images && state.images[t.imageId];
        if (imgUri) {
          body.push('<img class="ws-img" src="' + htmlEsc(imgUri) + '" alt="">');
        } else if (t.symbol) {
          body.push('<span class="ws-sym" aria-hidden="true">' + htmlEsc(t.symbol) + '</span>');
        }
        body.push('<span class="ws-lbl">' + htmlEsc(t.label) + '</span>');
        var htmlBi = aacTileTranslations(t.label, aacPaperGloss, aacPaperLangs);
        if (htmlBi.length) {
          var biInner = htmlBi.map(function (pair) {
            return '<span lang="' + htmlEsc(pair.code) + '"' + (pair.rtl ? ' dir="rtl"' : '') + '>' + htmlEsc(pair.val) + '</span>';
          }).join(' &middot; ');
          body.push('<span class="ws-bi" data-aac-tile-bi="1">' + biInner + '</span>');
        }
        body.push('<span class="ws-role">' + (useCvd ? (htmlEsc(cvdSpec.shape) + ' ') : '') + htmlEsc(t.category || 'noun') + '</span>');
        body.push('</div>');
      });
      body.push('</div></section>');
    });
    if (aacPaperGloss && Object.keys(aacPaperGloss).length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var aacGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(aacPaperGloss, { homeLanguages: aacPaperLangs });
      if (aacGlossHtml) body.push(aacGlossHtml);
    }
    body.push('<aside class="paper-examples" data-paper-examples="1" aria-label="How to use AAC board model example">'
      + '<p class="paper-examples-head">How to Use / Model Example</p>'
      + '<ul class="paper-examples-list">'
      + '<li class="paper-examples-item"><strong>Model a Core + Fringe Phrase:</strong> Point to 2\u20133 symbols in order (&ldquo;I&rdquo; + &ldquo;want&rdquo; + &ldquo;help&rdquo; or &ldquo;more&rdquo; + &ldquo;break&rdquo;) while saying each word aloud naturally &mdash; no hand-over-hand required.</li>'
      + '<li class="paper-examples-item"><strong>Partner-Assisted Scanning Tip:</strong> Sweep across Row 1 (&ldquo;Row 1?&rdquo;), pause for the communicator\'s yes signal, then name each symbol in that row calmly.</li>'
      + '</ul></aside>');
    body.push('</main>');

    var docLang = String((state && state.lang) || 'en').trim().toLowerCase() || 'en';
    var docRtl = /^(ar|fa|he|ur|ps)(?:-|$)/i.test(docLang);
    return '<!doctype html>\n<html lang="' + htmlEsc(docLang) + '"' + (docRtl ? ' dir="rtl"' : '') + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + htmlEsc(title) + ' — Printable Board</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
      + body.join('\n')
      + '\n</body>\n</html>\n';
  }

  var lazyScriptPromises = Object.create(null);
  function loadLocalScript(file, attr, isReady) {
    if (isReady()) return Promise.resolve(true);
    if (lazyScriptPromises[file]) return lazyScriptPromises[file];
    if (!document || typeof document.createElement !== 'function') return Promise.resolve(false);
    lazyScriptPromises[file] = new Promise(function (resolve) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var finish = function () {
        if (settled) return;
        settled = true;
        if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; }
        var ok = !!isReady();
        if (!ok) {
          delete lazyScriptPromises[file];
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(ok);
      };
      try {
        var existing = document.querySelector && document.querySelector('script[' + attr + '="1"]');
        if (existing) {
          sc = existing;
          existing.addEventListener('load', finish);
          existing.addEventListener('error', finish);
          if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 4000);
          return;
        }
        sc = document.createElement('script');
        sc.setAttribute('src', file);
        sc.async = true;
        sc.setAttribute(attr, '1');
        sc.onload = finish;
        sc.onerror = finish;
        (document.head || document.documentElement || document.body).appendChild(sc);
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 12000);
      } catch (_) {
        if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; }
        delete lazyScriptPromises[file];
        resolve(false);
      }
    });
    return lazyScriptPromises[file];
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && typeof window.AlloPacketDocx.buildAacBoardDocx === 'function'
        && typeof window.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }

  var SVG_XMLNS = 'http:' + '/' + '/www.w3.org/2000/svg';
  var AAC_ACCENT_HEX = {
    pronoun: '#9e6c00',
    verb: '#1c743a',
    noun: '#b85000',
    descriptor: '#1a5a9e',
    social: '#a82460',
    question: '#663a99',
  };
  var AAC_BG_HEX = {
    pronoun: '#fff9c4',
    verb: '#dcfce7',
    noun: '#ffedd5',
    descriptor: '#dbeafe',
    social: '#fce7f3',
    question: '#ede9fe',
  };

  function svgEsc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (ch) {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      return '&apos;';
    });
  }

  function makeAacSymbolSvgUri(tile) {
    var cat = String((tile && tile.category) || 'noun').toLowerCase();
    var cvdOn = isCvdActive();
    var cvdSpec = OKABE_ITO_FITZGERALD[cat] || OKABE_ITO_FITZGERALD.noun;
    var stroke = cvdOn ? cvdSpec.accent : (AAC_ACCENT_HEX[cat] || '#334155');
    var fill = cvdOn ? cvdSpec.bg : (AAC_BG_HEX[cat] || '#f8fafc');
    var dashAttr = (cvdOn && cvdSpec.dash) ? (' stroke-dasharray="' + cvdSpec.dash + '"') : '';
    var glyph = String((tile && tile.symbol) || '').trim();
    if (!glyph) {
      var lbl = String((tile && tile.label) || '?').trim();
      glyph = lbl.slice(0, 2).toUpperCase();
    }
    var fontSize = glyph.length > 2 ? 42 : 66;
    var badge = cvdOn
      ? '<text x="156" y="36" text-anchor="end" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="' + stroke + '">' + svgEsc(cvdSpec.tag) + '</text>'
      : '';
    var tileLabel = String((tile && tile.label) || glyph || 'AAC symbol').trim();
    var markup = '<svg xmlns="' + SVG_XMLNS + '" width="180" height="180" viewBox="0 0 180 180" role="img" focusable="false" aria-label="' + svgEsc(tileLabel) + '"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>'
      + '<rect x="10" y="10" width="160" height="160" rx="28" fill="' + fill + '" stroke="' + stroke + '" stroke-width="8"' + dashAttr + '/>'
      + badge
      + '<text x="90" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-size="' + fontSize + '" font-weight="700" fill="#111827">'
      + svgEsc(glyph)
      + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
  }

  function buildAacDocxModel(overrides) {
    var folders = aac.normalizeFolders(state.folders);
    if (!folders.length) return null;
    var opts = getPrintOpts(overrides);
    var gridParts = String(state.gridLayout || '4x4').split('x');
    var cols = Math.max(2, Math.min(6, Number(gridParts[0]) || 4));
    var rows = Math.max(2, Math.min(6, Number(gridParts[1]) || 4));
    var multi = folders.length > 1;
    var cells = [];
    folders.forEach(function (folder) {
      var tiles = Array.isArray(folder.tiles) ? folder.tiles : [];
      if (!tiles.length) return;
      if (multi) {
        while (cells.length % cols !== 0) cells.push(null);
        cells.push({
          label: folder.name + (folder.kind === 'core' ? ' (Core)' : ' (Folder)'),
          category: '_header',
          folderHeader: true,
        });
        for (var pad = 1; pad < cols; pad++) cells.push(null);
      }
      tiles.forEach(function (t) {
        var uploaded = t.imageId && state.images[t.imageId] ? String(state.images[t.imageId]) : '';
        var imgUri = uploaded || makeAacSymbolSvgUri(t);
        cells.push({
          label: t.label || '',
          category: t.category || 'noun',
          lang: t.lang || state.lang || 'en',
          core: folder.kind === 'core',
          folderName: folder.name,
          picture: imgUri,
          imgUri: imgUri,
        });
      });
    });
    if (!cells.length) return null;
    var isToken = !!state.tokenBoard;
    var tokCount = Math.max(2, Math.min(10, Math.floor(Number(state.tokenTotal) || 5)));
    var folderSummary = folders.map(function (f) { return f.name; }).join(' \u00b7 ');
    var modelOut = {
      title: state.title || 'AAC Communication Board',
      subtitle: folderSummary + ' (' + (state.gridLayout || '4x4') + ' Fitzgerald-key layout)',
      lang: state.lang || 'en',
      columns: cols,
      rows: Math.max(rows, Math.ceil(cells.length / cols)),
      colorMode: 'fitzgerald',
      includeSentenceStrip: true,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      folders: folders.map(function (f) { return { id: f.id, name: f.name, kind: f.kind, tileCount: f.tiles.length }; }),
      cells: cells,
    };
    var aacDocxGloss = parseGlossaryText(state && state.glossaryText);
    if (aacDocxGloss && Object.keys(aacDocxGloss).length) modelOut.bilingualGlossary = aacDocxGloss;
    if (state && Array.isArray(state.homeLanguages) && state.homeLanguages.length) modelOut.homeLanguages = state.homeLanguages.slice();
    modelOut.modelExamples = [
      { label: 'Model a Core + Fringe Phrase', text: 'Point to 2-3 symbols in order ("I" + "want" + "help" or "more" + "break") while saying each word aloud naturally - no hand-over-hand required.' },
      { label: 'Partner-Assisted Scanning Tip', text: 'Sweep across Row 1 ("Row 1?"), pause for the communicator\'s yes signal, then name each symbol in that row calmly.' },
    ];
    if (isToken) {
      var starSlots = [];
      for (var si = 0; si < tokCount; si++) starSlots.push('[ \u2606 ]');
      var tokRewardText = state.tokenReward ? (' ' + state.tokenReward) : '  ____________________';
      modelOut.sentenceStripText = (state.tokenPrompt || 'I am working for...') + tokRewardText + '   ' + starSlots.join('  ');
    }
    return modelOut;
  }

  function downloadAacDocx(overrides) {
    if (!builtResult) buildPacket();
    var opts = getPrintOpts(overrides);
    var boardModel = buildAacDocxModel(overrides);
    if (!boardModel) {
      announce('Build a communication board with at least one button first.');
      return Promise.resolve(false);
    }
    var btn = $('download-docx');
    if (btn) btn.disabled = true;
    announce('Preparing Word communication board (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        announce('Could not load the Word board builder. Load the page again.');
        return false;
      }
      var prep = typeof docxLib.prepareImagesAsync === 'function'
        ? docxLib.prepareImagesAsync(boardModel, window, document)
        : Promise.resolve(boardModel);
      return Promise.resolve(prep).then(function (readyModel) {
        var res = docxLib.buildAacBoardDocx(readyModel || boardModel, {
          zip: window.AlloPacketZip,
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
        });
        if (docxLib.downloadDocx(res, window, document)) {
          announce('Downloaded ' + res.filename + '.');
          return true;
        }
        announce('This browser could not save the Word file.');
        return false;
      });
    }).catch(function () {
      announce('Could not create the Word communication board.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function collectAacCellsForScript() {
    var cells = [];
    (Array.isArray(state && state.folders) ? state.folders : []).forEach(function (f) {
      var list = (f && (f.tiles || f.cells || f.buttons)) || [];
      list.forEach(function (t) {
        if (!t) return;
        cells.push({
          label: t.label || t.text || t.word || '',
          category: t.category || t.pos || t.group || '',
        });
      });
    });
    return cells;
  }

  function downloadAacClassroomBundle(overrides) {
    if (!builtResult) buildPacket();
    var opts = getPrintOpts(overrides);
    var boardModel = buildAacDocxModel(overrides);
    var printableHtml = buildPrintableAacHtml(overrides);
    if (!builtResult || !builtResult.html || !printableHtml || !boardModel) {
      announce('Build a communication board with at least one button first.');
      return Promise.resolve(false);
    }
    var zipMod = window.AlloPacketZip || zipLib;
    if (!zipMod || typeof zipMod.create !== 'function') {
      announce('The zip helper did not load. Load the page again.');
      return Promise.resolve(false);
    }
    var btn = $('download-bundle');
    if (btn) btn.disabled = true;
    announce('Preparing classroom bundle (.zip)...');
    var finishBundle = function (docxEntry) {
      try {
        var zip = zipMod.create();
        var enc = new TextEncoder();
        var bundleFiles = [
          { name: '01-Interactive-AAC-Board.html', role: 'Student digital', note: 'Offline interactive AAC communication board (open in any browser)' },
          { name: '02-AAC-Board-Printable.html', role: 'Student paper', note: 'Black-and-white printable AAC communication board' },
        ];
        zip.add('01-Interactive-AAC-Board.html', enc.encode(builtResult.html));
        zip.add('02-AAC-Board-Printable.html', enc.encode(printableHtml));
        if (docxEntry && docxEntry.bytes) {
          zip.add(docxEntry.name, docxEntry.bytes);
          bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: 'Editable Word communication board (.docx)' });
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildAacPartnerScriptHtml === 'function') {
          var alsHtml = window.AlloPacketHandoff.buildAacPartnerScriptHtml({
            title: (state && state.title) || 'AAC Communication Board',
            cells: collectAacCellsForScript(),
            homeLanguages: (state && state.homeLanguages) || [],
          });
          if (alsHtml) {
            zip.add('04-Partner-Modeling-Script.html', enc.encode(alsHtml));
            bundleFiles.push({ name: '04-Partner-Modeling-Script.html', role: 'Partner script', note: 'Aided Language Stimulation (ALS) partner modeling guide' });
          }
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: (state && state.title) || 'AAC Communication Board',
            maker: 'AAC Communication Board Maker',
            mode: 'practice',
            modeLabel: 'Communication Board (offline interactive + printable paper)',
            fontFamily: opts.font.docx,
            pageSize: opts.pageSize,
            homeLanguages: state && state.homeLanguages,
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var zname = fileStem(state.title, '') + '-classroom-bundle.zip';
        triggerDownload(zname, new Blob(parts, { type: 'application/zip' }), 'application/zip');
        announce('Downloaded ' + zname + '.');
        return true;
      } catch (_) {
        announce('Could not create the classroom bundle.');
        return false;
      }
    };
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib) return finishBundle(null);
      var prep = typeof docxLib.prepareImagesAsync === 'function'
        ? docxLib.prepareImagesAsync(boardModel, window, document)
        : Promise.resolve(boardModel);
      return Promise.resolve(prep).then(function (readyModel) {
        var res = docxLib.buildAacBoardDocx(readyModel || boardModel, {
          zip: zipMod,
          filename: '03-AAC-Board-Editable.docx',
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
        });
        return finishBundle(res && res.bytes ? { name: '03-AAC-Board-Editable.docx', bytes: res.bytes } : null);
      });
    }).catch(function () {
      return finishBundle(null);
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function buildPacket() {
    var prob = $('build-problem');
    var sum = $('summary');
    var making = $('making');
    if (prob) prob.hidden = true;
    if (sum) sum.hidden = true;
    if ($('download-print-html')) $('download-print-html').hidden = true;
    if ($('view-di-script')) $('view-di-script').hidden = true;
    if ($('download-di-script')) $('download-di-script').hidden = true;
    if ($('download-docx')) $('download-docx').hidden = true;
    if ($('download-bundle')) $('download-bundle').hidden = true;
    if (making) {
      making.hidden = false;
      $('making-line').textContent = 'Assembling your offline communication board file...';
    }
    try {
      var gloss = parseGlossaryText(state.glossaryText);
      var singleName = batchNames.length === 1 ? batchNames[0] : '';
      builtResult = aac.buildAacPacket({
        title: state.title || 'AAC Communication Board',
        starterId: state.starterId,
        gridLayout: state.gridLayout,
        lang: state.lang || 'en',
        speakOnTap: state.speakOnTap !== false,
        defaultScanMode: state.defaultScanMode,
        defaultScanMs: state.defaultScanMs,
        defaultRate: state.defaultRate,
        tokenBoard: !!state.tokenBoard,
        tokenTotal: state.tokenTotal,
        tokenPrompt: state.tokenPrompt,
        tokenReward: state.tokenReward || undefined,
        folders: state.folders,
        images: state.images,
        audio: state.audio,
        homeLanguages: state.homeLanguages.length ? state.homeLanguages.slice() : undefined,
        bilingualGlossary: Object.keys(gloss).length ? gloss : undefined,
        stationMode: !!state.stationMode,
        qrPublicKey: String(state.qrPublicKey || '').trim() || undefined,
        learner: singleName || undefined,
        loader: loader,
        qrCrypto: qrCrypto,
        stationBilingual: bilingual,
      });

      if (making) making.hidden = true;
      var report = verify && typeof verify.verifyPacket === 'function' ? verify.verifyPacket(builtResult.html) : null;
      var kb = Math.max(1, Math.round(builtResult.html.length / 1024));
      var facts = builtResult.stats.folders + (builtResult.stats.folders === 1 ? ' folder, ' : ' folders, ')
        + builtResult.stats.tiles + (builtResult.stats.tiles === 1 ? ' button' : ' buttons')
        + ' (' + state.gridLayout + ' grid, ' + kb + ' KB). '
        + (report && report.result === 'closed' ? 'Verified offline: 0 network connections.' : 'Ready to save.');
      if ($('summary-facts')) $('summary-facts').textContent = facts;
      sizeWarning(builtResult.html.length);
      if (sum) sum.hidden = false;

      if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = ''; }
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(new Blob([builtResult.html], { type: 'text/html;charset=utf-8' }));
        var tryLink = $('try');
        if (tryLink) {
          tryLink.href = 'packets-try.html#' + previewUrl;
          tryLink.hidden = false;
        }
        var ho = window.AlloPacketHandoff;
        if (ho && typeof ho.hostPreview === 'function') {
          if (previewSession && typeof previewSession.update === 'function') {
            previewSession.update({ url: previewUrl, html: builtResult.html });
          } else {
            previewSession = ho.hostPreview({ url: previewUrl, html: builtResult.html });
          }
        }
      }
      if ($('save')) $('save').hidden = false;
      var aacActionsRow = $('save') && $('save').parentNode;
      if (aacActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        var aacPlBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(aacActionsRow, function () {
          return builtResult && builtResult.html ? { name: builtResult.name || 'aac-board.html', bytes: builtResult.html } : null;
        });
        if (aacPlBtn) aacPlBtn.hidden = false;
      }
      if (aacActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        var aacBytes = builtResult && (builtResult.bytes || (builtResult.html
          ? (typeof TextEncoder === 'function' ? new TextEncoder().encode(builtResult.html).length : builtResult.html.length)
          : 0));
        var aacTiles = builtResult && builtResult.stats ? builtResult.stats.tiles : 0;
        var aacFolders = builtResult && builtResult.stats ? builtResult.stats.folders : 0;
        var aacExtra = [];
        if (aacTiles) aacExtra.push(aacTiles + (aacTiles === 1 ? ' button' : ' buttons'));
        if (aacFolders > 1) aacExtra.push(aacFolders + ' folders');
        if (state.gridLayout) aacExtra.push(state.gridLayout + ' grid');
        aacExtra.push(state.defaultScanMode === 'two_switch' ? '2-switch scan' : 'Auto-scan');
        window.AlloPacketHandoff.renderReadinessBar(aacActionsRow, {
          bytes: aacBytes,
          homeLanguages: state.homeLanguages,
          stationMode: !!state.stationMode,
          qrSealed: !!String(state.qrPublicKey || '').trim(),
          nonScored: true,
          extra: aacExtra.join(' \u00b7 '),
        });
      }
      if ($('print-board')) $('print-board').hidden = false;
      if ($('download-print-html')) $('download-print-html').hidden = false;
      if ($('view-di-script')) $('view-di-script').hidden = false;
      if ($('download-di-script')) $('download-di-script').hidden = false;
      if ($('download-docx')) $('download-docx').hidden = false;
      if ($('download-bundle')) $('download-bundle').hidden = !((window.AlloPacketZip || zipLib) && typeof (window.AlloPacketZip || zipLib).create === 'function');

      renderSummaryRows();
      renderPrintableBackup();
      if ($('making-said')) $('making-said').textContent = 'The communication board file is ready.';
      announce('AAC communication board packet ready: ' + builtResult.stats.tiles + (builtResult.stats.tiles === 1 ? ' button.' : ' buttons.'));
    } catch (err) {
      if (making) making.hidden = true;
      buildProblem(err);
    }
  }

  function renderSummaryRows() {
    var dl = $('summary-rows');
    if (!dl || !builtResult) return;
    dl.textContent = '';
    var rows = [
      ['Board title', state.title || 'AAC Communication Board'],
      ['Grid layout', state.gridLayout + ' Fitzgerald-key layout'],
      ['Folders', state.folders.map(function (f) { return f.name + ' (' + f.tiles.length + ')'; }).join(', ')],
      ['Speech output', 'Local device voice (on-device only)' + (builtResult.stats.audioClips ? ' + ' + builtResult.stats.audioClips + ' uploaded audio clips' : '')],
      ['Switch scanning', state.defaultScanMode === 'two_switch' ? 'Two-switch step-scan (plus 1-switch auto-scan)' : 'Auto-scan row-column (' + (state.defaultScanMs / 1000) + ' s pace, plus 2-switch mode)'],
      ['Family directions', state.homeLanguages.length ? 'English + ' + state.homeLanguages.join(', ').toUpperCase() : 'English'],
      ['Carryover logging', 'Optional non-scored tap count summary (CSV, JSON' + (String(state.qrPublicKey || '').trim() ? ', Sealed QR' : '') + ')'],
    ];
    if (state.tokenBoard) {
      var tN = Math.max(2, Math.min(10, Math.floor(Number(state.tokenTotal) || 5)));
      rows.splice(3, 0, ['Token strip', tN + ' interactive stars (' + (state.tokenPrompt || 'I am working for...') + ')']);
    }
    rows.forEach(function (pair) {
      dl.appendChild(el('dt', '', pair[0]));
      dl.appendChild(el('dd', '', pair[1]));
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
      window.AlloPacketHandoff.mountSummaryCopyButton(dl, {
        id: 'aac-copy-summary',
        announce: announce,
        getText: function () {
          if (!builtResult) return '';
          var rawBytes = builtResult.bytes || (builtResult.html
            ? (typeof TextEncoder === 'function' ? new TextEncoder().encode(builtResult.html).length : builtResult.html.length)
            : 0);
          var sizeTxt = rawBytes >= 1048576 ? (rawBytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(rawBytes / 1024)) + ' KB';
          var langs = state.homeLanguages.length ? ('English + ' + state.homeLanguages.join(', ').toUpperCase()) : 'English only';
          var lines = [
            'AlloFlow Offline AAC Board \u2014 ' + (state.title || 'AAC Communication Board'),
            'Layout: ' + state.gridLayout + ' Fitzgerald-key grid \u00b7 ' + builtResult.stats.folders + (builtResult.stats.folders === 1 ? ' folder' : ' folders') + ' \u00b7 ' + builtResult.stats.tiles + (builtResult.stats.tiles === 1 ? ' button' : ' buttons') + ' (' + sizeTxt + ')',
            'Folders: ' + state.folders.map(function (f) { return f.name + ' (' + f.tiles.length + ')'; }).join(', '),
            'Switch scanning: ' + (state.defaultScanMode === 'two_switch' ? 'Two-switch step-scan (plus 1-switch auto-scan)' : ('Auto-scan row-column (' + (state.defaultScanMs / 1000) + ' s pace, plus 2-switch mode)')),
          ];
          if (state.tokenBoard) {
            var tn = Math.max(2, Math.min(10, Math.floor(Number(state.tokenTotal) || 5)));
            lines.push('Token strip: ' + tn + ' interactive stars (' + (state.tokenPrompt || 'I am working for...') + ')');
          }
          var glossN = Object.keys(parseGlossaryText(state.glossaryText)).length;
          lines.push('Family directions: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Non-scored communication support');
          lines.push('Printable support: includes paper communication backup and How-to-Use modeling guide.');
          lines.push('Runs offline on this device, with no network connections.');
          return lines.join('\n');
        },
      });
    }
  }

  function fileStem(title, learner) {
    var base = String(title || 'aac-board').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'aac-board';
    var who = String(learner || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24);
    return who ? (base + '__' + who) : base;
  }

  // Step 3 helpers shared with the other newer makers (packets_handoff.js): a plain message when the file cannot be
  // made or saved, the same large-file warning the older makers show, and the "Show QR code at end" switch. The
  // switch fills the Sealed QR box in step 2 and the box is what goes into the file, so the two cannot disagree.
  var CANNOT_SAVE_SAID = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
  function buildProblem(err, said) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showBuildProblem === 'function') { ho.showBuildProblem(document, err, said); return; }
    if ($('build-problem')) $('build-problem').hidden = false;
    if ($('build-problem-text')) $('build-problem-text').textContent = said || 'The file could not be made. Press Try again.';
  }
  function sizeWarning(bytes) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showSizeWarning === 'function') ho.showSizeWarning(document, bytes);
  }
  function syncQrSwitch() {
    var ho = window.AlloPacketHandoff;
    if (!ho || ho.QR_SWITCH_LINKS_BOX !== true || typeof ho.mountStep3AutoQrToggle !== 'function' || !$('batch') || !$('f-qr-key')) return;
    var sw = ho.mountStep3AutoQrToggle($('batch'), {
      qrCrypto: window.AlloPacketQrCrypto,
      input: $('f-qr-key'),
      onChange: function () { if (currentStep === 3) buildPacket(); },
    });
    if (sw && typeof sw.sync === 'function') sw.sync(String((state && state.qrPublicKey) || ''));
  }

  function triggerDownload(name, content, mime) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.startDownload === 'function') {
      if (!ho.startDownload(document, content, name, mime)) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var h = studioHelpers();
    if (h && typeof h.downloadBlob === 'function') {
      if (!h.downloadBlob(document, window, name, content, mime, { revokeMs: 60000 })) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    var ok = false;
    try {
      document.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, ok ? 60000 : 0);
    }
  }

  function parseBatchNames(raw) {
    var seen = Object.create(null);
    return String(raw || '').split(/\r?\n/).map(function (s) { return s.trim().slice(0, 60); }).filter(function (s) {
      if (!s) return false;
      var k = s.toLowerCase();
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    }).slice(0, 40);
  }

  function updateBatchUi() {
    var ta = $('f-batch-names');
    if (!ta) return;
    batchNames = parseBatchNames(ta.value);
    var said = $('batch-said');
    var btn = $('batch-make');
    if (batchNames.length === 0) {
      if (said) said.textContent = '';
      if (btn) btn.hidden = true;
    } else if (batchNames.length === 1) {
      if (said) said.textContent = '1 code name (' + batchNames[0] + ') will be placed inside the saved board file.';
      if (btn) btn.hidden = true;
    } else {
      if (said) said.textContent = batchNames.length + ' learner board files ready to package in one .zip.';
      if (btn) btn.hidden = false;
    }
    if (currentStep === 3 && builtResult) buildPacket();
  }

  function goStep(step, focusHeading) {
    if (step > 2) {
      var err2 = validateStep2();
      if (err2) {
        if ($('step-2-problem')) $('step-2-problem').textContent = err2;
        step = 2;
      } else if ($('step-2-problem')) {
        $('step-2-problem').textContent = '';
      }
    }
    currentStep = step;
    syncQrSwitch();
    [1, 2, 3].forEach(function (n) {
      var sec = $('step-' + n);
      if (sec) sec.hidden = n !== step;
      var tab = document.querySelector('.step-tab[data-go="' + n + '"]');
      if (tab) {
        if (n === step) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (step === 1) { syncStep1(); drawStarters(); }
    if (step === 2) syncStep2();
    if (step === 3) {
      if ($('f-title')) $('f-title').value = state.title || 'AAC Communication Board';
      if ($('f-ws-font')) $('f-ws-font').value = normalizePrintFont(state.wsFont);
      if ($('f-ws-page-size')) $('f-ws-page-size').value = normalizePageSize(state.wsPageSize);
      buildPacket();
    }
    if (focusHeading) {
      var h = $('step-' + step + '-title');
      if (h && typeof h.focus === 'function') {
        h.focus();
        scrollIntoViewRespectingMotion(h, { block: 'start' });
      }
    }
    announce('Step ' + step + ' of 3.');
  }

  var reopenPending = null;

  function decodeBytes(bytes) {
    if (typeof bytes === 'string') return bytes;
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(u8);
    var out = '';
    for (var i = 0; i < u8.length; i++) out += String.fromCharCode(u8[i]);
    return out;
  }

  function toArrayBuffer(bytes, fallbackText) {
    if (bytes instanceof ArrayBuffer) return bytes;
    if (bytes instanceof Uint8Array) return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(fallbackText || '')).buffer;
    return null;
  }

  function handleReopenText(text, fileName, rawBytes) {
    var verifyCore = window.AlloPacketVerify || verify;
    var res = aac.readAacPacket(text, verifyCore);
    var note = $('reopen-note');
    var line = $('reopen-line');
    var list = $('reopen-list');
    var link = $('reopen-page');
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(rawBytes || text, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-aac.html') ? owner : null;
      var buf = targetPage ? toArrayBuffer(rawBytes, text) : null;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && buf) {
        reopenPending = {
          file: { name: String(fileName || 'packet.html').slice(0, 120), bytes: buf },
          href: targetPage.href,
          hash: targetPage.hash || (targetPage.href === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file')),
        };
      } else {
        reopenPending = null;
      }
      if (line) line.textContent = res.error || 'Could not open that file as an AAC communication board.';
      if (list) list.textContent = '';
      if (link) {
        if (targetPage && targetPage.href) {
          link.href = targetPage.href;
          link.textContent = 'Open ' + (targetPage.name || 'that page');
          link.hidden = false;
        } else {
          link.hidden = true;
        }
      }
      if (note) { note.hidden = false; note.focus(); }
      return;
    }
    reopenPending = null;
    if (link) link.hidden = true;
    var prevFont = state && state.wsFont ? state.wsFont : 'arial';
    var prevPage = state && state.wsPageSize ? state.wsPageSize : 'letter';
    state = {
      starterId: res.starterId || '',
      title: res.title,
      gridLayout: res.gridLayout,
      lang: res.lang,
      speakOnTap: res.speakOnTap,
      defaultScanMode: res.defaultScanMode,
      defaultScanMs: res.defaultScanMs,
      defaultRate: res.defaultRate,
      tokenBoard: res.tokenBoard != null ? !!res.tokenBoard : (res.starterId === 'qb_token_economy'),
      tokenTotal: res.tokenTotal != null ? Number(res.tokenTotal) : 5,
      tokenPrompt: res.tokenPrompt || 'I am working for...',
      tokenReward: res.tokenReward || '',
      wsFont: normalizePrintFont(prevFont),
      wsPageSize: normalizePageSize(prevPage),
      folders: res.folders,
      images: res.images || {},
      audio: res.audio || {},
      homeLanguages: res.homeLanguages || [],
      glossaryText: formatGlossaryText(res.bilingualGlossary),
      stationMode: !!res.stationMode,
      qrPublicKey: res.qrPublicKey || '',
    };
    activeFolderIdx = 0;
    activeTileIdx = 0;
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    batchNames = parseBatchNames(res.learner || '');
    remember();
    if (line) line.textContent = 'Loaded "' + state.title + '" (' + state.folders.length + ' folders, ' + state.gridLayout + ' grid).';
    if (list) {
      list.textContent = '';
      state.folders.forEach(function (f) {
        list.appendChild(el('li', '', f.name + ': ' + f.tiles.length + ' buttons'));
      });
    }
    if (note) note.hidden = false;
    goStep(2, false);
    announce('Loaded existing AAC board file: ' + state.title);
  }

  function handleReopenFile(file) {
    if (!file) return;
    if (!isFileWithinLimit(file, 10 * 1024 * 1024)) {
      reopenPending = null;
      if ($('reopen-line')) $('reopen-line').textContent = 'That board file is over 10 MB. Choose a smaller AAC board HTML file.';
      if ($('reopen-list')) $('reopen-list').textContent = '';
      if ($('reopen-page')) $('reopen-page').hidden = true;
      if ($('reopen-note')) $('reopen-note').hidden = false;
      announce('That board file is over 10 MB. Choose a smaller AAC board HTML file.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      handleReopenText(String(reader.result || ''), file.name, null);
    };
    reader.onerror = function () {
      reopenPending = null;
      if ($('reopen-line')) $('reopen-line').textContent = 'This browser could not read that file.';
      if ($('reopen-list')) $('reopen-list').textContent = '';
      if ($('reopen-page')) $('reopen-page').hidden = true;
      if ($('reopen-note')) $('reopen-note').hidden = false;
      announce('This browser could not read that file.');
    };
    reader.readAsText(file);
  }

  function applyAacDraft(draft) {
    if (!draft || typeof draft !== 'object') return false;
    var st = (draft.starterId && typeof aac.starterById === 'function' ? aac.starterById(draft.starterId) : null) || null;
    if (st) {
      state.starterId = st.id;
      state.title = typeof draft.title === 'string' && draft.title.trim() ? draft.title.trim().slice(0, 120) : st.title;
      state.gridLayout = draft.gridLayout || st.gridLayout || state.gridLayout;
      state.lang = draft.lang || st.lang || state.lang;
      state.folders = Array.isArray(draft.folders) && draft.folders.length ? aac.normalizeFolders(draft.folders) : aac.normalizeFolders(st.folders);
    } else {
      state.starterId = '';
      if (typeof draft.title === 'string' && draft.title.trim()) state.title = draft.title.trim().slice(0, 120);
      if (draft.gridLayout) state.gridLayout = draft.gridLayout;
      if (draft.lang) state.lang = draft.lang;
      if (Array.isArray(draft.folders) && draft.folders.length) state.folders = aac.normalizeFolders(draft.folders);
    }
    state.images = {};
    state.audio = {};
    var defaultTokOn = !!(st && (st.tokenBoard === true || st.id === 'qb_token_economy'));
    state.tokenBoard = typeof draft.tokenBoard === 'boolean' ? draft.tokenBoard : defaultTokOn;
    var rawTokTotal = draft.tokenTotal != null ? draft.tokenTotal : (st && st.tokenTotal != null ? st.tokenTotal : 5);
    state.tokenTotal = Math.max(2, Math.min(10, Math.floor(Number(rawTokTotal) || 5)));
    state.tokenPrompt = (typeof draft.tokenPrompt === 'string' && draft.tokenPrompt.trim())
      ? draft.tokenPrompt.trim().slice(0, 120)
      : ((st && typeof st.tokenPrompt === 'string' && st.tokenPrompt.trim()) ? st.tokenPrompt.trim().slice(0, 120) : 'I am working for...');
    state.tokenReward = (typeof draft.tokenReward === 'string' && draft.tokenReward.trim())
      ? draft.tokenReward.trim().slice(0, 60)
      : ((st && typeof st.tokenReward === 'string' && st.tokenReward.trim()) ? st.tokenReward.trim().slice(0, 60) : '');
    if (Array.isArray(draft.homeLanguages)) {
      state.homeLanguages = draft.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c); });
    } else {
      state.homeLanguages = (st && Array.isArray(st.defaultHomeLanguages)) ? st.defaultHomeLanguages.slice() : [];
    }
    if (draft.bilingualGlossary && typeof draft.bilingualGlossary === 'object' && !Array.isArray(draft.bilingualGlossary)) {
      state.glossaryText = formatGlossaryText(draft.bilingualGlossary);
    } else {
      state.glossaryText = '';
    }
    state.stationMode = typeof draft.stationMode === 'boolean' ? draft.stationMode : false;
    if (typeof draft.qrPublicKey === 'string') state.qrPublicKey = draft.qrPublicKey.trim();
    if (typeof draft.fontFamily === 'string' && draft.fontFamily) state.wsFont = normalizePrintFont(draft.fontFamily);
    if (typeof draft.pageSize === 'string' && draft.pageSize) state.wsPageSize = normalizePageSize(draft.pageSize);
    if ($('f-batch-names') && Array.isArray(draft.studentCodes) && draft.studentCodes.length) {
      var joined = draft.studentCodes.filter(Boolean).join('\n');
      $('f-batch-names').value = joined;
      batchNames = parseBatchNames(joined);
    }
    activeFolderIdx = 0;
    activeTileIdx = 0;
    remember();
    goStep(2, false);
    announce('Loaded AAC board draft: ' + state.title);
    return true;
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) return;
    var h = window.location ? window.location.hash : '';
    if (h === (handoff.HASH || '#open-file') && typeof handoff.take === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.take().then(function (file) {
        if (file && file.bytes) handleReopenText(decodeBytes(file.bytes), file.name, file.bytes);
      }, function () {});
    } else if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (draft && (draft.kind === 'aac' || draft.kind === 'aac_board')) applyAacDraft(draft);
      }, function () {});
    } else if (/(?:^#|&)script=1(?:&|$)/i.test(h)) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      goStep(3, false);
      if ($('view-di-script') && !$('view-di-script').hidden) $('view-di-script').click();
    }
  }

  function bindMediaUpload(inputId, kind, maxBytes) {
    var inp = $(inputId);
    if (!inp) return;
    inp.addEventListener('change', function () {
      var file = inp.files && inp.files[0];
      if (!file) return;
      var targetTile = currentTile();
      if (!targetTile) {
        inp.value = '';
        return;
      }
      var statusEl = $(kind === 'image' ? 't-img-status' : 't-audio-status');
      if (!isFileWithinLimit(file, maxBytes)) {
        if (statusEl) statusEl.textContent = 'File is too large. Choose a file under ' + Math.round(maxBytes / 1024) + ' KB.';
        inp.value = '';
        return;
      }
      var reader = new FileReader();
      reader.onerror = reader.onabort = function () {
        if (statusEl) statusEl.textContent = 'Could not read that ' + kind + ' file.';
        inp.value = '';
      };
      reader.onload = function () {
        inp.value = '';
        var uri = aac.validateMediaDataUri(String(reader.result || ''), kind);
        if (!uri) {
          if (statusEl) statusEl.textContent = 'Unsupported file type for ' + kind + '.';
          return;
        }
        var key = kind + '_' + targetTile.id + '_' + (++nextIdSeq) + '_' + Date.now().toString(36);
        if (kind === 'image') {
          state.images[key] = uri;
          targetTile.imageId = key;
        } else {
          state.audio[key] = uri;
          targetTile.audioId = key;
        }
        drawTileList();
        drawSelectedTileEditor();
        remember();
        announce('Attached ' + kind + ' to ' + targetTile.label + '.');
      };
      reader.readAsDataURL(file);
    });
  }

  var initialized = false;
  function init() {
    if (initialized) return;
    initialized = true;
    if (!loader || !aac) {
      if ($('loading')) $('loading').hidden = true;
      if ($('load-problem')) $('load-problem').hidden = false;
      return;
    }

    state = recall();
    setupBoardDraft();
    ensureLiveStatus();
    if ($('loading')) $('loading').hidden = true;
    if ($('reopen')) $('reopen').hidden = false;
    mountCvdToggle();

    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName ? String(tgt.tagName).toUpperCase() : '';
      var k = String(ev.key || '').toLowerCase();
      if (k === 'escape') {
        if ($('t-sym-panel') && !$('t-sym-panel').hidden) {
          ev.preventDefault();
          $('t-sym-panel').hidden = true;
          if ($('t-sym-find')) {
            $('t-sym-find').setAttribute('aria-expanded', 'false');
            try { $('t-sym-find').focus(); } catch (_) {}
          }
          announce('Closed symbol search panel.');
          return;
        }
        if ($('reopen-note') && !$('reopen-note').hidden) {
          ev.preventDefault();
          reopenPending = null;
          $('reopen-note').hidden = true;
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') { try { $('reopen-choose').focus(); } catch (_) {} }
          announce('Closed file note.');
          return;
        }
        var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || document.querySelector('details[open]');
        if (openDetails) {
          ev.preventDefault();
          openDetails.open = false;
          var sumEl = openDetails.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          announce('Closed panel.');
        }
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      if (k === 'c' && !ev.shiftKey) {
        var btn = $('aac-cvd-toggle');
        if (btn) { ev.preventDefault(); btn.click(); }
        return;
      }
      if (k === 'arrowright' || k === 'arrowleft' || k === 'home' || k === 'end') {
        var group = tgt && typeof tgt.closest === 'function' && tgt.closest('#folder-bar');
        if (group) {
          var items = Array.prototype.filter.call(group.querySelectorAll('button'), function (elBtn) {
            return elBtn && !elBtn.hidden && !elBtn.disabled;
          });
          var idx = items.indexOf(tgt);
          if (idx >= 0 && items.length >= 2) {
            var nextIdx = k === 'arrowright' ? (idx + 1) % items.length
              : k === 'arrowleft' ? (idx - 1 + items.length) % items.length
              : k === 'home' ? 0 : items.length - 1;
            ev.preventDefault();
            if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
          }
        }
      }
    });

    // Step tabs
    document.querySelectorAll('.step-tab').forEach(function (tab) {
      tab.addEventListener('click', function () { goStep(Number(tab.getAttribute('data-go')) || 1, true); });
    });

    // Step 1 controls
    if ($('f-grid-layout')) $('f-grid-layout').addEventListener('change', function () { state.gridLayout = $('f-grid-layout').value; remember(); });
    if ($('f-board-lang')) $('f-board-lang').addEventListener('change', function () { state.lang = $('f-board-lang').value; remember(); });
    if ($('f-default-rate')) $('f-default-rate').addEventListener('change', function () { state.defaultRate = Number($('f-default-rate').value) || 1; remember(); });
    if ($('f-scan-mode')) $('f-scan-mode').addEventListener('change', function () { state.defaultScanMode = $('f-scan-mode').value; remember(); });
    if ($('f-scan-ms')) $('f-scan-ms').addEventListener('change', function () { state.defaultScanMs = Number($('f-scan-ms').value) || 1500; remember(); });
    if ($('f-speak-tap')) $('f-speak-tap').addEventListener('change', function () { state.speakOnTap = $('f-speak-tap').checked; remember(); });
    if ($('next-1')) $('next-1').addEventListener('click', function () { goStep(2, true); });

    // Step 2 folder controls
    if ($('f-folder-name')) $('f-folder-name').addEventListener('input', function () {
      currentFolder().name = $('f-folder-name').value.trim().slice(0, 40) || 'Folder';
      remember();
      var tabBtn = document.querySelector('[data-folder-idx="' + activeFolderIdx + '"]');
      if (tabBtn) tabBtn.textContent = currentFolder().name + ' (' + currentFolder().tiles.length + ')';
    });
    if ($('f-folder-kind')) $('f-folder-kind').addEventListener('change', function () {
      currentFolder().kind = $('f-folder-kind').value === 'core' ? 'core' : 'fringe';
      remember();
    });
    if ($('add-folder')) $('add-folder').addEventListener('click', function () {
      if (state.folders.length >= 8) return;
      var n = state.folders.length + 1;
      state.folders.push({
        id: 'folder-' + n,
        name: 'Topic ' + n,
        kind: 'fringe',
        lang: state.lang || 'en',
        tiles: [{ id: 'f' + n + '-1', label: 'hello', speak: 'hello', category: 'social', symbol: '' }],
      });
      activeFolderIdx = state.folders.length - 1;
      activeTileIdx = 0;
      remember();
      drawFolderEditor();
    });
    if ($('remove-folder')) $('remove-folder').addEventListener('click', function () {
      if (state.folders.length <= 1) return;
      state.folders.splice(activeFolderIdx, 1);
      activeFolderIdx = Math.max(0, activeFolderIdx - 1);
      activeTileIdx = 0;
      remember();
      drawFolderEditor();
      var focusEl = ($('remove-folder') && !$('remove-folder').disabled) ? $('remove-folder') : $('add-folder');
      if (focusEl && typeof focusEl.focus === 'function') { try { focusEl.focus(); } catch (_) {} }
    });

    // Step 2 tile controls
    if ($('add-tile')) $('add-tile').addEventListener('click', function () {
      var f = currentFolder();
      if (f.tiles.length >= 48) return;
      f.tiles.push({
        id: f.id + '-' + (++nextIdSeq) + '-' + Date.now().toString(36),
        label: 'new word',
        speak: 'new word',
        category: 'noun',
        symbol: '',
        lang: f.lang || '',
      });
      activeTileIdx = f.tiles.length - 1;
      remember();
      drawFolderEditor();
      if ($('t-label')) $('t-label').focus();
    });

    var syncTileField = function (field, inputId, maxLen) {
      var inp = $(inputId);
      if (!inp) return;
      var evName = inp.tagName === 'SELECT' ? 'change' : 'input';
      inp.addEventListener(evName, function () {
        var t = currentTile();
        if (!t) return;
        var prevLabel = t.label;
        var val = String(inp.value || '').slice(0, maxLen || 120);
        t[field] = val;
        delete currentFolder().pendingText;
        if (field === 'label' && (!t.speak || t.speak === prevLabel)) {
          t.speak = val;
          if ($('t-speak')) $('t-speak').value = val;
        }
        remember();
        drawTileList();
        if ($('f-bulk-tiles')) $('f-bulk-tiles').value = aac.formatTilesText(currentFolder().tiles);
      });
    };
    syncTileField('label', 't-label', 40);
    syncTileField('speak', 't-speak', 120);
    syncTileField('category', 't-cat', 20);
    syncTileField('symbol', 't-symbol', 12);
    syncTileField('lang', 't-lang', 12);

    bindMediaUpload('t-img-file', 'image', 400 * 1024);
    bindMediaUpload('t-audio-file', 'audio', 1024 * 1024);
    if ($('t-img-pick') && $('t-img-file')) $('t-img-pick').addEventListener('click', function () { $('t-img-file').click(); });
    if ($('t-audio-pick') && $('t-audio-file')) $('t-audio-pick').addEventListener('click', function () { $('t-audio-file').click(); });
    if ($('t-audio-heart')) $('t-audio-heart').addEventListener('click', generateHeartFastForTile);
    if ($('hydrate-core-audio')) $('hydrate-core-audio').addEventListener('click', function () { autoHydrateCoreAudio({ silent: false }); });
    if ($('gen-board-heart-audio')) $('gen-board-heart-audio').addEventListener('click', generateHeartFastForMissing);

    // 2026-11-27 (Item 2.7): Offline "Find a symbol" picker backed by AlloSymbolBank (Mulberry + OpenMoji CC BY-SA 4.0).
    var runSymbolSearch = function () {
      var bank = window.AlloSymbolBank || (window.AlloModules && window.AlloModules.SymbolBank);
      var q = String(($('t-sym-query') && $('t-sym-query').value) || '').trim();
      var statusEl = $('t-sym-status');
      var grid = $('t-sym-results');
      if (!grid) return;
      grid.textContent = '';
      if (!bank || typeof bank.searchAsync !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline symbol bank is not loaded on this page.';
        return;
      }
      if (!q) {
        if (statusEl) statusEl.textContent = 'Type a word above to search Mulberry and OpenMoji symbols.';
        return;
      }
      if (statusEl) statusEl.textContent = 'Searching offline symbols...';
      bank.searchAsync(q, { limit: 18 }).then(function (hits) {
        grid.textContent = '';
        if (!hits || !hits.length) {
          if (statusEl) statusEl.textContent = 'No offline symbol matched "' + q + '". Try a simpler root word or choose a picture file.';
          return;
        }
        if (statusEl) statusEl.textContent = hits.length + ' symbol' + (hits.length === 1 ? '' : 's') + ' found (Mulberry / OpenMoji, CC BY-SA 4.0). Select one to attach it to this button.';
        hits.forEach(function (hit) {
          var btn = el('button', 'aac-sym-btn');
          btn.type = 'button';
          btn.setAttribute('aria-label', 'Use symbol ' + hit.label + ' (' + hit.set + ')');
          var img = document.createElement('img');
          img.src = hit.dataUri;
          img.alt = '';
          img.width = 48;
          img.height = 48;
          btn.appendChild(img);
          btn.appendChild(el('span', 'aac-sym-lbl', hit.label));
          btn.addEventListener('click', function () {
            var t = currentTile();
            if (!t) return;
            var id = t.imageId || ('sym_' + (++nextIdSeq));
            state.images[id] = hit.dataUri;
            t.imageId = id;
            remember();
            if ($('t-sym-panel')) $('t-sym-panel').hidden = true;
            if ($('t-sym-find')) $('t-sym-find').setAttribute('aria-expanded', 'false');
            drawTileList();
            drawSelectedTileEditor();
            announce('Attached ' + hit.label + ' symbol (' + hit.set + ', CC BY-SA 4.0) to ' + (t.label || 'button') + '.');
          });
          grid.appendChild(btn);
        });
      }).catch(function () {
        if (statusEl) statusEl.textContent = 'Could not load offline symbol files right now.';
      });
    };
    if ($('t-sym-find') && $('t-sym-panel')) {
      $('t-sym-find').addEventListener('click', function () {
        var panel = $('t-sym-panel');
        var nextOpen = panel.hidden;
        panel.hidden = !nextOpen;
        this.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        if (nextOpen && $('t-sym-query')) {
          var t = currentTile();
          if (!$('t-sym-query').value.trim() && t && t.label) $('t-sym-query').value = t.label;
          $('t-sym-query').focus();
          if ($('t-sym-query').value.trim()) runSymbolSearch();
        }
      });
    }
    if ($('t-sym-go')) $('t-sym-go').addEventListener('click', runSymbolSearch);
    if ($('t-sym-query')) $('t-sym-query').addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); runSymbolSearch(); }
      else if (e.key === 'Escape' && $('t-sym-panel') && !$('t-sym-panel').hidden) {
        e.preventDefault();
        $('t-sym-panel').hidden = true;
        if ($('t-sym-find')) {
          $('t-sym-find').setAttribute('aria-expanded', 'false');
          $('t-sym-find').focus();
        }
      }
    });

    if ($('t-img-clear')) $('t-img-clear').addEventListener('click', function () {
      var t = currentTile();
      if (!t || !t.imageId) return;
      delete state.images[t.imageId];
      delete t.imageId;
      remember();
      drawTileList();
      drawSelectedTileEditor();
    });
    if ($('t-audio-clear')) $('t-audio-clear').addEventListener('click', function () {
      var t = currentTile();
      if (!t || !t.audioId) return;
      delete state.audio[t.audioId];
      delete t.audioId;
      remember();
      drawTileList();
      drawSelectedTileEditor();
    });

    if ($('t-move-up')) $('t-move-up').addEventListener('click', function () {
      var f = currentFolder();
      if (activeTileIdx <= 0) return;
      var tmp = f.tiles[activeTileIdx - 1];
      f.tiles[activeTileIdx - 1] = f.tiles[activeTileIdx];
      f.tiles[activeTileIdx] = tmp;
      activeTileIdx--;
      remember();
      drawFolderEditor();
      var focusEl = ($('t-move-up') && !$('t-move-up').disabled) ? $('t-move-up') : $('t-move-down');
      if (focusEl && typeof focusEl.focus === 'function') { try { focusEl.focus(); } catch (_) {} }
    });
    if ($('t-move-down')) $('t-move-down').addEventListener('click', function () {
      var f = currentFolder();
      if (activeTileIdx >= f.tiles.length - 1) return;
      var tmp = f.tiles[activeTileIdx + 1];
      f.tiles[activeTileIdx + 1] = f.tiles[activeTileIdx];
      f.tiles[activeTileIdx] = tmp;
      activeTileIdx++;
      remember();
      drawFolderEditor();
      var focusEl = ($('t-move-down') && !$('t-move-down').disabled) ? $('t-move-down') : $('t-move-up');
      if (focusEl && typeof focusEl.focus === 'function') { try { focusEl.focus(); } catch (_) {} }
    });
    if ($('t-delete')) $('t-delete').addEventListener('click', function () {
      var f = currentFolder();
      if (f.tiles.length <= 1) return;
      var removed = f.tiles.splice(activeTileIdx, 1)[0];
      if (removed && removed.imageId) delete state.images[removed.imageId];
      if (removed && removed.audioId) delete state.audio[removed.audioId];
      activeTileIdx = Math.max(0, activeTileIdx - 1);
      remember();
      drawFolderEditor();
      var focusEl = ($('t-delete') && !$('t-delete').disabled) ? $('t-delete') : ($('t-label') || $('add-tile'));
      if (focusEl && typeof focusEl.focus === 'function') { try { focusEl.focus(); } catch (_) {} }
    });

    if ($('f-bulk-tiles')) $('f-bulk-tiles').addEventListener('input', function () {
      currentFolder().pendingText = this.value;
      remember();
    });
    if ($('apply-bulk')) $('apply-bulk').addEventListener('click', function () {
      var f = currentFolder();
      var parsed = aac.parseTilesText($('f-bulk-tiles').value, f.id, f.tiles);
      if (!parsed.length) {
        if ($('step-2-problem')) $('step-2-problem').textContent = 'Enter at least 1 valid button line (Label | role | Spoken phrase).';
        return;
      }
      if ($('step-2-problem')) $('step-2-problem').textContent = '';
      f.tiles = parsed;
      delete f.pendingText;
      activeTileIdx = 0;
      remember();
      drawFolderEditor();
      announce('Updated ' + f.name + ' with ' + parsed.length + ' buttons.');
    });

    if ($('f-token-board')) $('f-token-board').addEventListener('change', function () { state.tokenBoard = $('f-token-board').checked; remember(); updateTokenStripNow(); });
    if ($('f-token-total')) $('f-token-total').addEventListener('change', function () { state.tokenTotal = Math.max(2, Math.min(10, Math.floor(Number($('f-token-total').value) || 5))); remember(); updateTokenStripNow(); });
    if ($('f-token-prompt')) $('f-token-prompt').addEventListener('input', function () { state.tokenPrompt = $('f-token-prompt').value.trim().slice(0, 120) || 'I am working for...'; remember(); });
    if ($('f-token-reward')) $('f-token-reward').addEventListener('input', function () { state.tokenReward = $('f-token-reward').value.trim().slice(0, 60); remember(); });

    if ($('f-glossary')) $('f-glossary').addEventListener('input', function () { state.glossaryText = $('f-glossary').value; remember(); updateSupportsNow(); renderPrintableBackup(); });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () { state.stationMode = $('f-station-mode').checked; remember(); updateSupportsNow(); });
    if ($('f-qr-key')) $('f-qr-key').addEventListener('input', function () { state.qrPublicKey = $('f-qr-key').value.trim(); remember(); updateSupportsNow(); });

    if ($('back-2')) $('back-2').addEventListener('click', function () { goStep(1, true); });
    if ($('next-2')) $('next-2').addEventListener('click', function () { goStep(3, true); });

    // Step 3 controls
    if ($('back-3')) $('back-3').addEventListener('click', function () { goStep(2, true); });
    if ($('fix-choices')) $('fix-choices').addEventListener('click', function () { goStep(2, true); });
    if ($('retry')) $('retry').addEventListener('click', buildPacket);
    if ($('f-title')) $('f-title').addEventListener('input', function () {
      state.title = $('f-title').value.trim().slice(0, 80) || 'AAC Communication Board';
      remember();
      buildPacket();
    });
    if ($('print-board')) $('print-board').addEventListener('click', function () {
      try { window.print(); } catch (_) {}
    });
    if ($('download-print-html')) $('download-print-html').addEventListener('click', function () {
      if (!builtResult) buildPacket();
      var html = buildPrintableAacHtml();
      if (!html) return;
      try {
        triggerDownload(fileStem(state.title, '') + '-printable.html', html, 'text/html;charset=utf-8');
        announce('Downloaded printable board sheet.');
      } catch (_) {
        buildProblem(null, CANNOT_SAVE_SAID);
        announce(CANNOT_SAVE_SAID);
      }
    });
    var refreshPrintOpts = function () {
      if ($('f-ws-font')) state.wsFont = normalizePrintFont($('f-ws-font').value);
      if ($('f-ws-page-size')) state.wsPageSize = normalizePageSize($('f-ws-page-size').value);
      remember();
      renderPrintableBackup();
    };
    if ($('f-ws-font')) $('f-ws-font').addEventListener('change', refreshPrintOpts);
    if ($('f-ws-page-size')) $('f-ws-page-size').addEventListener('change', refreshPrintOpts);
    if ($('view-di-script')) $('view-di-script').addEventListener('click', function () {
      if (!builtResult) buildPacket();
      var ho = window.AlloPacketHandoff;
      var payload = {
        title: (state && state.title) || 'AAC Communication Board',
        cells: collectAacCellsForScript(),
        homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
      };
      var openWith = function (pc) {
        if (pc && typeof pc.openAacPartnerScript === 'function') { pc.openAacPartnerScript(payload); return true; }
        return false;
      };
      if (openWith(window.AlloPacketPrintCards)) return;
      if (ho && typeof ho.ensurePrintCards === 'function') {
        ho.ensurePrintCards(document, window).then(function (pc) {
          if (!openWith(pc) && $('download-di-script')) $('download-di-script').click();
        }, function () {
          if ($('download-di-script')) $('download-di-script').click();
        });
      } else if ($('download-di-script')) {
        $('download-di-script').click();
      }
    });
    if ($('download-di-script')) $('download-di-script').addEventListener('click', function () {
      if (!builtResult) buildPacket();
      var ho = window.AlloPacketHandoff;
      if (!ho || typeof ho.buildAacPartnerScriptHtml !== 'function') return;
      var html = ho.buildAacPartnerScriptHtml({ title: (state && state.title) || 'AAC Communication Board', cells: collectAacCellsForScript(), homeLanguages: (state && state.homeLanguages) || [] });
      if (!html) return;
      triggerDownload(fileStem(state.title, '') + '-partner-modeling-script.html', html, 'text/html;charset=utf-8');
      announce('Downloaded Aided Language Stimulation partner modeling script.');
    });
    if ($('download-docx')) $('download-docx').addEventListener('click', function () {
      downloadAacDocx();
    });
    if ($('download-bundle')) $('download-bundle').addEventListener('click', function () {
      downloadAacClassroomBundle();
    });
    if ($('save')) $('save').addEventListener('click', function () {
      if (!builtResult) return;
      var who = batchNames.length === 1 ? batchNames[0] : '';
      try {
        triggerDownload(fileStem(state.title, who) + '.html', builtResult.html, 'text/html;charset=utf-8');
      } catch (_) {
        if ($('after-save')) $('after-save').hidden = true;
        buildProblem(null, CANNOT_SAVE_SAID);
        announce(CANNOT_SAVE_SAID);
        return;
      }
      if ($('after-save')) { $('after-save').hidden = false; $('after-save').focus(); }
      announce('Saved offline AAC communication board file.');
    });

    if ($('f-batch-names')) {
      $('f-batch-names').addEventListener('input', updateBatchUi);
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountBatchListHelper === 'function') {
        window.AlloPacketHandoff.mountBatchListHelper($('f-batch-names'), { maxNames: 40, announce: announce });
      }
    }
    if ($('batch-make')) $('batch-make').addEventListener('click', function () {
      if (!builtResult || batchNames.length < 2 || !zipLib || typeof zipLib.create !== 'function') return;
      try {
        var zip = zipLib.create();
        batchNames.forEach(function (name) {
          zip.add(fileStem(state.title, name) + '.html', aac.withCodeName(builtResult.html, name));
        });
        var parts = zip.finish();
        triggerDownload(fileStem(state.title, '') + '__boards.zip', new Blob(parts, { type: 'application/zip' }), 'application/zip');
        if ($('batch-problem')) $('batch-problem').textContent = '';
      } catch (err) {
        if ($('batch-problem')) $('batch-problem').textContent = (err && err.message) || 'Could not make the .zip file.';
      }
    });

    // Reopen file controls
    if ($('reopen-choose') && $('reopen-file')) {
      $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
      $('reopen-file').addEventListener('change', function () {
        var f = $('reopen-file').files && $('reopen-file').files[0];
        $('reopen-file').value = '';
        if (f) handleReopenFile(f);
      });
    }
    if ($('reopen-close') && $('reopen-note')) {
      $('reopen-close').addEventListener('click', function () { reopenPending = null; $('reopen-note').hidden = true; });
    }
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var handoff = window.AlloPacketHandoff;
        if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        handoff.redirect(target.file, target.href, target.hash).catch(function () { window.location.href = target.href; });
      });
    }
    if ($('reopen')) {
      $('reopen').addEventListener('dragover', function (e) { e.preventDefault(); });
      $('reopen').addEventListener('drop', function (e) {
        e.preventDefault();
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) handleReopenFile(f);
      });
    }

    // Forget saved draft
    if ($('forget')) $('forget').addEventListener('click', function () {
      try { var ls = safeLocalStorage(); if (ls && typeof ls.removeItem === 'function') ls.removeItem(STORE_KEY); } catch (_) {}
      var ho = window.AlloPacketHandoff;
      if (ho && typeof ho.clearSavedQrPublicKey === 'function') ho.clearSavedQrPublicKey();
      stopPreview();
      state = defaultState();
      batchNames = [];
      if ($('f-batch-names')) $('f-batch-names').value = '';
      if (typeof updateBatchUi === 'function') updateBatchUi();
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      activeFolderIdx = 0;
      activeTileIdx = 0;
      goStep(1, false);
      if ($('forget-said')) $('forget-said').textContent = 'Saved choices removed from this browser.';
    });

    // Hydrate any user-imported offline symbol packs from IndexedDB (shared with Symbol Studio)
    var sharedSymBank = window.AlloSymbolBank || (window.AlloModules && window.AlloModules.SymbolBank);
    if (sharedSymBank && typeof sharedSymBank.hydrateCustomPacksFromIndexedDB === 'function') {
      sharedSymBank.hydrateCustomPacksFromIndexedDB().catch(function () {});
    }

    var safeJsonParse = function (raw) {
      return parseJsonHelper(raw, { throwOnError: true });
    };

    // Import Open Board Format (.obf) board from Symbol Studio or Cboard directly into packets-aac.html
    var importObfBoard = function (rawText) {
      var obf = typeof rawText === 'string' ? safeJsonParse(rawText) : rawText;
      if (!obf || typeof obf !== 'object' || !Array.isArray(obf.buttons)) {
        throw new Error('Could not read this .obf file (expected Open Board Format JSON with buttons).');
      }
      var imagesById = Object.create(null);
      (Array.isArray(obf.images) ? obf.images : []).forEach(function (im) {
        if (im && im.id && typeof im.data === 'string' && /^data:image\/(?:png|jpeg|jpg|gif|webp|svg\+xml);/i.test(im.data)) {
          imagesById[String(im.id)] = im.data;
        }
      });
      var buttonsById = Object.create(null);
      obf.buttons.forEach(function (b) { if (b && b.id != null) buttonsById[String(b.id)] = b; });
      var orderedButtons = [];
      if (obf.grid && Array.isArray(obf.grid.order)) {
        obf.grid.order.forEach(function (row) {
          if (!Array.isArray(row)) return;
          row.forEach(function (bid) {
            if (bid != null && buttonsById[String(bid)]) orderedButtons.push(buttonsById[String(bid)]);
          });
        });
      }
      if (!orderedButtons.length) orderedButtons = obf.buttons.slice();
      var nextImages = Object.assign({}, state && state.images ? state.images : {});
      var tiles = orderedButtons.slice(0, 48).map(function (b, idx) {
        var lbl = String(b.label || b.vocalization || ('Word ' + (idx + 1))).trim().slice(0, 40);
        var spk = String(b.vocalization || lbl).trim().slice(0, 80);
        var tile = { id: 'obf_' + (++nextIdSeq), label: lbl, speak: spk, category: 'noun', symbol: '' };
        var imgUri = b.image_id ? imagesById[String(b.image_id)] : '';
        if (imgUri && imgUri.length <= 400 * 1024) {
          var imgId = 'obfimg_' + (++nextIdSeq);
          nextImages[imgId] = imgUri;
          tile.imageId = imgId;
        }
        return tile;
      });
      if (!tiles.length) throw new Error('This .obf file has no buttons to import.');
      var cols = Number(obf.grid && obf.grid.columns) || 4;
      var layout = cols <= 2 ? '2x2' : cols === 3 ? '3x3' : cols === 4 ? '4x4' : cols === 5 ? '5x4' : '6x5';
      state = defaultState();
      state.title = String(obf.name || 'Imported AAC Board').trim().slice(0, 80);
      state.gridLayout = layout;
      state.images = nextImages;
      state.folders = [{ id: 'core', name: state.title || 'Core Words', kind: 'core', tiles: tiles }];
      activeFolderIdx = 0;
      activeTileIdx = 0;
      remember();
      if (typeof drawStep1 === 'function') drawStep1();
      if (typeof drawFolderEditor === 'function') drawFolderEditor();
      goStep(2, false);
      announce('Imported Open Board Format board "' + state.title + '" (' + tiles.length + ' buttons).');
      return state;
    };

    // Import an offline custom symbol pack (.json) into shared AlloSymbolBank
    var importOfflineSymbolPack = function (rawText, fallbackName) {
      var bank = window.AlloSymbolBank || (window.AlloModules && window.AlloModules.SymbolBank);
      if (!bank || typeof bank.registerCustomPack !== 'function') {
        throw new Error('Offline symbol bank is not loaded on this page.');
      }
      var parsed = typeof rawText === 'string' ? safeJsonParse(rawText) : rawText;
      if (!parsed || typeof parsed !== 'object' || !parsed.symbols || typeof parsed.symbols !== 'object') {
        throw new Error('Symbol pack JSON must contain a "symbols" object.');
      }
      var clean = Object.create(null);
      var count = 0;
      Object.keys(parsed.symbols).forEach(function (rawW) {
        if (rawW === '__proto__' || rawW === 'constructor' || rawW === 'prototype') return;
        var val = parsed.symbols[rawW];
        if (typeof val !== 'string') return;
        var trimmed = val.trim();
        if (trimmed.indexOf('<svg') >= 0 && typeof bank.isSafeSvg === 'function' && bank.isSafeSvg(trimmed)) {
          clean[rawW] = bank.toDataUri(trimmed);
          count += 1;
        } else if (/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(trimmed) && trimmed.length <= 512 * 1024) {
          clean[rawW] = trimmed;
          count += 1;
        }
      });
      if (!count) throw new Error('No valid safe symbol images were found in this pack.');
      var license = String(parsed.license || 'Custom').trim().slice(0, 60);
      var meta = {
        id: 'pack-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        name: String(parsed.name || fallbackName || 'Custom Pack').trim().slice(0, 80),
        license: license,
        attribution: String(parsed.attribution || (parsed.name || 'Custom Pack')).trim().slice(0, 180),
        nonCommercial: Boolean(parsed.nonCommercial || /\bby-nc\b/i.test(license)),
        count: count,
      };
      bank.registerCustomPack(meta, clean);
      announce('Imported offline symbol pack "' + meta.name + '" (' + count + ' symbols).');
      return meta;
    };

    if ($('obf-import-btn') && $('obf-import-file')) {
      $('obf-import-btn').addEventListener('click', function () { $('obf-import-file').click(); });
      $('obf-import-file').addEventListener('change', function () {
        var f = $('obf-import-file').files && $('obf-import-file').files[0];
        $('obf-import-file').value = '';
        if (!f) return;
        if (!isFileWithinLimit(f, 10 * 1024 * 1024)) {
          announce('That .obf file is too large (max 10 MB).');
          return;
        }
        f.text().then(function (txt) {
          importObfBoard(txt);
        }).catch(function (err) {
          announce((err && err.message) || 'Could not import .obf file.');
        });
      });
    }
    if ($('t-sym-pack-btn') && $('t-sym-pack-file')) {
      $('t-sym-pack-btn').addEventListener('click', function () { $('t-sym-pack-file').click(); });
      $('t-sym-pack-file').addEventListener('change', function () {
        var f = $('t-sym-pack-file').files && $('t-sym-pack-file').files[0];
        $('t-sym-pack-file').value = '';
        if (!f) return;
        if (!isFileWithinLimit(f, 10 * 1024 * 1024)) {
          if ($('t-sym-status')) $('t-sym-status').textContent = 'That symbol pack file is too large (max 10 MB).';
          return;
        }
        f.text().then(function (txt) {
          var meta = importOfflineSymbolPack(txt, f.name.replace(/\.json$/i, ''));
          if ($('t-sym-status')) $('t-sym-status').textContent = 'Imported "' + meta.name + '" (' + meta.count + ' symbols, ' + meta.license + '). Search above to use them.';
        }).catch(function (err) {
          if ($('t-sym-status')) $('t-sym-status').textContent = (err && err.message) || 'Could not import symbol pack.';
        });
      });
    }

    if (window.AlloPacketAacMaker) {
      window.AlloPacketAacMaker.importObfBoard = importObfBoard;
      window.AlloPacketAacMaker.importOfflineSymbolPack = importOfflineSymbolPack;
      window.AlloPacketAacMaker.autoHydrateCoreAudio = autoHydrateCoreAudio;
      window.AlloPacketAacMaker.generateHeartFastForTile = generateHeartFastForTile;
      window.AlloPacketAacMaker.generateHeartFastForMissing = generateHeartFastForMissing;
    }

    window.addEventListener('pagehide', stopPreview);
    if ($('f-ws-font')) $('f-ws-font').value = normalizePrintFont(state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = normalizePageSize(state.wsPageSize);
    goStep(1, false);
    checkHandoff();
    autoHydrateCoreAudio({ silent: true });
  }

  window.AlloPacketAacMaker = {
    QUICK_BOARDS: aac && typeof aac.quickBoards === 'function' ? aac.quickBoards() : [],
    WS_PRINT_FONTS: WS_PRINT_FONTS,
    getPrintOpts: getPrintOpts,
    buildPrintableAacHtml: buildPrintableAacHtml,
    buildAacDocxModel: buildAacDocxModel,
    downloadAacDocx: downloadAacDocx,
    downloadClassroomBundle: downloadAacClassroomBundle,
    getState: function () { return state; },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
