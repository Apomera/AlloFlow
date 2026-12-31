// The vocabulary maker (packets-vocab.html): type the words, check the questions, make one file.
// Everything happens in this tab. The page loads its own scripts and the word list (packets_vocab_bank_en.js and its
// data files, all from this site, the same files whatever words are typed); its rule (connect-src 'self') makes the
// browser refuse anything else. The page runs without AI, and there is no account and no cookie. What it keeps on the
// device is listed under "About this page": the last choices (STORE_KEY) and the teacher's changes to the questions
// (EDITS_KEY), both in this browser's local storage. The teacher code is never kept.
// The questions, their wrong answers and the checks on them come from packet_vocab_builder.js; this page shows them,
// keeps the teacher's changes and passes everything on.
// 2026-11-12: recordings made ahead of time for the words (the Word Sounds word store) and pictures (the Word Sounds
// picture set), both from this site through packets_vocab_media.js; and meanings found online on a page of their own
// (packets-vocab-lookup.html, the only Packets vocabulary page that may reach another site), read back from EDITS_KEY.
(function () {
  'use strict';

  var LOOKUP_PAGE = 'packets-vocab-lookup.html';
  var PICTURES_PAGE = 'packets-pictures.html';
  var VOICE_PAGE = 'packets-voice.html';
  var STORE_KEY = 'alloflow-packets-vocab/1';
  var EDITS_KEY = 'alloflow-packets-vocab-edits/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_TYPED = 2400;
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  var MAX_ROSTER_BYTES = 256 * 1024;
  var MAX_CLIP_CHARS = 2 * 1024 * 1024;
  var MAX_KEPT = 2000;     // words whose changes are kept; the oldest go first
  var READY_AUDIO_RE = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3);base64,[A-Za-z0-9+/]+={0,2}$/i;
  var WAV_AUDIO_RE = /^data:audio\/(?:wav|x-wav|wave);base64,[A-Za-z0-9+/]+={0,2}$/i;
  var ANY_AUDIO_RE = /^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/]+={0,2}$/i;
  var LARGE_FILE_BYTES = 10e6;
  var LARGE_FILE_SAID = 'This file is over 10 MB. Some email and school platforms block large files, and older phones open them slowly. Choose fewer words, turn off Recordings of the words, or leave out picture questions to make it smaller.';
  // BEGIN TYPE EXAMPLES (2026-11-18): one worked example under each kind of question, so a teacher sees what the student
  // is asked. q holds the question as the file asks it (word_sounds_take_home/check_adapters/vocab_*.js) and the items are
  // the builder's own sample questions (packet_vocab_builder.js SAMPLES); tests/packets_maker_examples.test.js checks both.
  var TYPE_EXAMPLES = {
    meaning: { shown: 'The word is apple.', q: 'What does this word mean?', a: 'a round fruit that grows on trees' },
    word: { shown: 'The meaning is "a seat for one person, with a back and four legs."', q: 'Which word has this meaning?', a: 'chair' },
    blank: { shown: 'The ___ barked at the cat.', q: 'Which word fits in the blank?', a: 'dog' },
    picture: { shown: 'The word is dog.', q: 'Which picture shows this word?', a: 'the picture of a dog' },
    picword: { shown: 'A picture of a dog is shown.', q: 'Which word goes with this picture?', a: 'dog' }
  };
  var typeExampleText = function (id) {
    var row = TYPE_EXAMPLES[id];
    return row ? 'Example: ' + row.shown + ' ' + row.q + ' Answer: ' + row.a + '.' : '';
  };
  // END TYPE EXAMPLES

  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  var add = function (parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var isObject = function (value) { return !!value && typeof value === 'object' && !Array.isArray(value); };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var listed = function (names) { return names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names.join(''); };
  var capital = function (text) { return text.charAt(0).toUpperCase() + text.slice(1); };
  var fileSize = function (bytes) { return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB'; };
  var productName = function () { var node = $('product-name'); return node ? String(node.textContent || '').trim() : ''; };
  var said = function (error) { return String((error && error.message) || error || ''); };
  var button = function (text, className, onClick, label) {
    var b = el('button', 'btn ' + (className || 'btn-small'), text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  };
  function ensureSrStatus() {
    var node = $('packets-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'packets-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    }
    if (node) {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    var mkSaid = $('making-said');
    if (mkSaid) {
      if (!mkSaid.getAttribute('aria-live')) mkSaid.setAttribute('aria-live', 'polite');
      mkSaid.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announce(msg) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(msg == null ? '' : msg);
  }
  function prefersReducedMotion() {
    try {
      return !!(window && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'start';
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
  function isCvdActive() {
    return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }
  function applyCvdPalette(on) {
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
  function toggleCvdPalette() {
    var next = !isCvdActive();
    applyCvdPalette(next);
    announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdPaletteToggle() {
    if ($('vocab-cvd-toggle')) return $('vocab-cvd-toggle');
    var host = doc.querySelector('.maker-tools') || $('step-1');
    if (!host) return null;
    var active = isCvdActive();
    var btn = el('button', 'btn btn-small', active ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'vocab-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(active);
    return btn;
  }

  var loader, builder, bank = null, bankState = 'loading';
  var extAsked = Object.create(null), extDone = Object.create(null);   // letters of the extended list asked for, and loaded or failed
  var pendingStarterSet = null;   // starter set picked while the core bank was still loading
  var state = null, edits = null, rows = [], step = 1;
  var editing = null;      // the one text box open on the check screens: { key, what: 'def' | 'example' | 'wrong', i }
  var focusAfter = '';     // a selector to focus once the rows are drawn again
  var openMenus = Object.create(null);      // the words whose Change meaning menu is open, kept open when the rows are drawn again
  // Keep open reviews through edits and reordering, on every screen size.
  var changing = Object.create(null);
  var buildTimer = 0, buildRun = 0, built = null, fileUrl = '';
  // Meaning recordings of the last make (text -> MP3 address, or null), and its meanings with none: see meaningsFor in make().
  var meaningClipsNow = null, meaningsMissingNow = [], blankMissingNow = [];
  var heartDefBusy = false;

  // On-demand local script loader (strict CSP 'self' allowlist; supports http/https/file).
  var OPTIONAL_VOCAB_LOADS = Object.create(null);
  var OPTIONAL_VOCAB_SCRIPTS = {
    'packets_check_directions.js': function () { return window.AlloPacketCheckDirections || null; },
    'packets-print-cards.js': function () { return window.AlloPacketPrintCards || window.AlloPacketsPrintCards || null; }
  };
  function getPrintCards() {
    return window.AlloPacketPrintCards || window.AlloPacketsPrintCards || null;
  }
  function canLazyScript() {
    return !!(doc && doc.head && typeof doc.createElement === 'function');
  }
  function ensureVocabOptionalScript(file) {
    var getter = Object.prototype.hasOwnProperty.call(OPTIONAL_VOCAB_SCRIPTS, file) ? OPTIONAL_VOCAB_SCRIPTS[file] : null;
    if (!getter) return Promise.resolve(null);
    var ready = getter();
    if (ready) return Promise.resolve(ready);
    if (!canLazyScript()) return Promise.resolve(null);
    if (!OPTIONAL_VOCAB_LOADS[file]) {
      OPTIONAL_VOCAB_LOADS[file] = new Promise(function (resolve) {
        var settled = false;
        var sc = doc.createElement('script');
        function finish() {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          sc.onload = sc.onerror = null;
          if (sc.parentNode) sc.parentNode.removeChild(sc);
          var val = getter();
          if (!val) delete OPTIONAL_VOCAB_LOADS[file];
          resolve(val || null);
        }
        var timer = setTimeout(finish, 12000);
        sc.src = file;
        sc.onload = sc.onerror = finish;
        try { doc.head.appendChild(sc); } catch (_) { finish(); }
      });
    }
    return OPTIONAL_VOCAB_LOADS[file];
  }
  function ensurePrintCards() {
    return ensureVocabOptionalScript('packets-print-cards.js');
  }

  function vocabVoiceEngine() {
    return window.AlloPacketVoiceEngine || null;
  }

  function bytesToVocabAudioUri(bytes, mime) {
    var ve = vocabVoiceEngine();
    if (ve && typeof ve.toDataUri === 'function') {
      try { return ve.toDataUri(bytes, mime); } catch (_) {}
    }
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
    var bin = '';
    for (var i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
    var b64 = typeof window.btoa === 'function' ? window.btoa(bin) : '';
    return b64 ? ('data:' + mime + ';base64,' + b64) : '';
  }

  function synthesizeHeartFastDefinition(text) {
    var ve = vocabVoiceEngine();
    if (!ve || typeof ve.get !== 'function' || typeof ve.speak !== 'function') {
      return Promise.reject(new Error('Local Heart Fast voice engine is not loaded on this page.'));
    }
    var clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 320);
    if (!clean) return Promise.reject(new Error('Missing definition text.'));
    return ve.get(function (prog) {
      if (prog && typeof prog.message === 'string') setText('vocab-heart-audio-status', prog.message);
    }, 'af_heart_fast').then(function () {
      return ve.speak(clean, 'af_heart_fast', { word: false, timeoutMs: 45000 });
    }).then(function (wavBytes) {
      var tryMp3 = typeof ve.getMp3 === 'function' ? ve.getMp3().catch(function () { return false; }) : Promise.resolve(false);
      return tryMp3.then(function (mp3Ready) {
        var uri = '';
        if (mp3Ready && typeof ve.wavToMp3 === 'function') {
          try {
            var mp3 = ve.wavToMp3(wavBytes);
            if (mp3 && mp3.length) uri = bytesToVocabAudioUri(mp3, 'audio/mpeg');
          } catch (_) {}
        }
        var ensureMp3 = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/]+={0,2}$/i.test(uri)
          ? Promise.resolve(uri)
          : loadVocabAudioKit().then(function (kit) {
            var wavUri = bytesToVocabAudioUri(wavBytes, 'audio/wav');
            if (kit && typeof kit.wavUriToMp3Uri === 'function' && wavUri) {
              try {
                var encoded = kit.wavUriToMp3Uri(wavUri);
                if (typeof encoded === 'string' && /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/]+={0,2}$/i.test(encoded)) return encoded;
              } catch (_) {}
            }
            return '';
          });
        return ensureMp3.then(function (mp3Uri) {
          if (!/^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/]+={0,2}$/i.test(mp3Uri) || mp3Uri.length > MAX_CLIP_CHARS) {
            throw new Error('Could not encode definition audio as MP3.');
          }
          var ms = 0;
          if (typeof ve.wavMs === 'function') {
            try { ms = Math.round(Number(ve.wavMs(wavBytes)) || 0); } catch (_) { ms = 0; }
          }
          return { dataUri: mp3Uri, ms: ms };
        });
      });
    });
  }

  function syncHeartDefButton(missingList) {
    var row = $('vocab-heart-audio-row');
    var btn = $('vocab-gen-heart-audio');
    if (!row || !btn) return;
    var ve = vocabVoiceEngine();
    var list = Array.isArray(missingList) ? missingList : [];
    var canShow = !!(ve && effectiveReadAloud() && state.voices && list.length > 0);
    var statusText = $('vocab-heart-audio-status') ? String($('vocab-heart-audio-status').textContent || '').trim() : '';
    row.hidden = !canShow && !heartDefBusy && !statusText;
    btn.hidden = !canShow && !heartDefBusy;
    btn.disabled = heartDefBusy || !canShow;
    btn.textContent = heartDefBusy
      ? 'Generating offline voice...'
      : (list.length ? ('Generate offline voice for missing definitions (' + list.length + ')') : 'Generate offline voice for missing definitions');
  }

  function generateHeartFastMissingDefinitions() {
    if (heartDefBusy) return Promise.resolve(0);
    var ve = vocabVoiceEngine();
    if (!ve) {
      setText('vocab-heart-audio-status', 'Local Heart Fast voice engine is unavailable on this page.');
      return Promise.resolve(0);
    }
    var targets = (Array.isArray(meaningsMissingNow) ? meaningsMissingNow : []).filter(Boolean).slice(0, 60);
    if (!targets.length) {
      setText('vocab-heart-audio-status', 'All definitions in this file already have recordings.');
      syncHeartDefButton([]);
      return Promise.resolve(0);
    }
    heartDefBusy = true;
    syncHeartDefButton(targets);
    setText('vocab-heart-audio-status', 'Loading local Heart Fast voice on this device (0 of ' + targets.length + ')...');
    var madeCount = 0;
    var failCount = 0;
    var chain = Promise.resolve();
    targets.forEach(function (defText, idx) {
      chain = chain.then(function () {
        if (draftSpeech[defText]) { madeCount++; return; }
        setText('vocab-heart-audio-status', 'Generating offline voice (' + (idx + 1) + ' of ' + targets.length + ') on this device...');
        return synthesizeHeartFastDefinition(defText).then(function (clip) {
          draftSpeech[defText] = clip.dataUri;
          madeCount++;
          if (myWords && typeof myWords.putMeaningClip === 'function') {
            return Promise.resolve(myWords.putMeaningClip(defText, {
              dataUri: clip.dataUri,
              voice: 'af_heart_fast',
              ms: clip.ms || 0,
            })).catch(function () {});
          }
        }).catch(function () {
          failCount++;
        });
      });
    });
    return chain.then(function () {
      heartDefBusy = false;
      if (madeCount > 0) {
        setText('vocab-heart-audio-status', 'Generated offline Heart Fast voice for ' + count(madeCount, 'definition') + (failCount ? (' (' + failCount + ' skipped).') : '.') + ' Updating the file...');
        return make().then(function () {
          setText('vocab-heart-audio-status', 'Added offline Heart Fast voice for ' + count(madeCount, 'definition') + ' to this file.');
          syncHeartDefButton(meaningsMissingNow);
          return madeCount;
        });
      }
      setText('vocab-heart-audio-status', 'Could not generate offline Heart Fast voice right now. The built-in device voice will still read missing definitions.');
      syncHeartDefButton(meaningsMissingNow);
      return 0;
    });
  }
  function picturesQueueInfo(wordList) {
    var clean = [], seen = Object.create(null);
    (Array.isArray(wordList) ? wordList : []).forEach(function (raw) {
      var w = myWords && typeof myWords.normalizeWord === 'function'
        ? myWords.normalizeWord(raw)
        : (function (s) { return /^[a-z]{2,24}$/.test(s) ? s : ''; }(String(raw == null ? '' : raw).trim().toLowerCase()));
      if (w && !seen[w]) { seen[w] = true; clean.push(w); }
    });
    if (!clean.length) return { href: '', count: 0 };
    var first = clean[0], rest = clean.slice(1, 50);
    return {
      href: PICTURES_PAGE + '#word=' + encodeURIComponent(first)
        + (rest.length ? '&more=' + rest.map(encodeURIComponent).join(',') : ''),
      count: clean.length
    };
  }
  function voiceMeaningsHref(list) {
    var clean = (Array.isArray(list) ? list : []).slice(0, 120);
    return clean.length ? VOICE_PAGE + '#meanings=' + encodeURIComponent(JSON.stringify(clean)) : VOICE_PAGE;
  }
  function vocabMissingPictureWords() {
    return rows.filter(function (r) {
      return r && !r.picture && !r.customPicture && !r.pictureOff;
    }).map(function (r) { return r.word; });
  }
  function syncVocabMissingPicturesLink() {
    var link = $('vocab-find-missing-pics');
    if (!link) return;
    var missing = vocabMissingPictureWords();
    var q = picturesQueueInfo(missing);
    setText('picture-more-now', missing.length ? count(missing.length, 'word') + ' without a picture' : '');
    if (q.href) {
      link.href = q.href;
      link.textContent = q.count === 1
        ? 'Find a picture for the 1 missing word'
        : 'Find pictures for the ' + q.count + ' missing words';
      link.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
      link.hidden = false;
      show('vocab-find-missing-pics-row', true);
    } else {
      link.href = PICTURES_PAGE;
      link.hidden = true;
      show('vocab-find-missing-pics-row', false);
    }
  }
  function usableBlankSentences() {
    var squeeze = function (t) { return String(t).replace(/\s+/g, ' ').trim(); };
    var out = [];
    rows.forEach(function (r) {
      if (!r || !r.blank || !r.blank.ask || builder.rowStop(r, 'blank')) return;
      var s = squeeze(r.blank.ask);
      if (s && out.indexOf(s) < 0) out.push(s);
    });
    return out;
  }
  function drawBlankKokoroCallout() {
    var box = $('blank-kokoro-callout');
    if (!box) return;
    var on = state && state.types.indexOf('blank') >= 0 && state.readAloud && state.voices;
    var missing = on ? blankMissingNow.slice(0, 120) : [];
    if (!missing.length) {
      box.hidden = true;
      box.textContent = '';
      return;
    }
    box.textContent = '';
    var n = missing.length;
    var msg = n === 1
      ? '1 fill-in-the-blank sentence uses the device voice right now \u2014 generate Kokoro voices in 1 click. '
      : n + ' fill-in-the-blank sentences use the device voice right now \u2014 generate Kokoro voices in 1 click. ';
    box.appendChild(doc.createTextNode(msg));
    var link = el('a', 'btn btn-small', 'Generate Kokoro voices');
    link.id = 'blank-kokoro-link';
    link.href = voiceMeaningsHref(missing);
    link.target = '_blank';
    link.rel = 'noopener';
    link.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
    box.appendChild(link);
    box.hidden = false;
  }
  var wordsTimer = 0;
  // Recordings and pictures (packets_vocab_media.js, word_sounds_symbols_en.js, reading_symbols_ext_en.js, word_picture_semantic_en.js, word_sounds_packet_builder.js, word_picture_matcher.js, packets_my_words.js).
  var media = null, symbols = null, extSymbols = null, semantic = null, art = null, matcher = null, myWords = null, pictureState = 'idle', heard = null, pendingPicWord = '';
  function getSymbolEntry(word) {
    var got = null;
    if (symbols && pictureState === 'ready') { try { got = symbols.get(word); } catch (_) { got = null; } }
    if (!got && extSymbols && typeof extSymbols.get === 'function') { try { got = extSymbols.get(word); } catch (_) { got = null; } }
    return got;
  }
  var myPictures = Object.create(null), myClips = Object.create(null), myClipPortable = Object.create(null), myPicSyncRun = 0, vocabAudioKitWait = null;
  var previewOmit = Object.create(null), previewSlot = Object.create(null), previewSession = null, inPreviewAction = false;
  function readJsonSafe(raw) {
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    if (_h && typeof _h.safeJsonParse === 'function') return _h.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(raw, function (k, v) {
      return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
    });
  }
  function stopPreviewSession() {
    if (previewSession) { try { previewSession.stop(); } catch (_) {} previewSession = null; }
  }
  function resetPreview(stopSession) {
    previewOmit = Object.create(null);
    previewSlot = Object.create(null);
    if (stopSession) stopPreviewSession();
  }
  function activePreviewOmits() {
    var activeActs = Object.create(null);
    typesNow().forEach(function (id) {
      var t = builder.TYPES.filter(function (x) { return x.id === id; })[0];
      if (t) activeActs[t.activity] = true;
    });
    var rowKeys = Object.create(null);
    rows.forEach(function (r) { if (r && r.key) rowKeys[r.key] = true; });
    return Object.keys(previewOmit).filter(function (k) {
      var bar = k.indexOf('|');
      if (bar < 0) return false;
      return !!activeActs[k.slice(0, bar)] && !!rowKeys[k.slice(bar + 1)];
    });
  }

  function defaults() { return { words: '', starterId: '', types: ['meaning', 'word'], mode: 'practice', title: '', readAloud: true, allowReadAloudInCheck: false, stationMode: false, homeLanguages: [], bilingualGlossary: {}, voices: true, diagrams: false, repeatMissed: false, teachMissed: true, previewWords: false, mix: true, mixSeed: null, codeName: '' }; }
  function cleanHomeLanguages(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (c) {
      var code = String(c || '').trim().toLowerCase();
      if (/^[a-z]{2,8}$/.test(code) && out.indexOf(code) < 0) out.push(code);
    });
    return out;
  }
  function cleanGlossaryObj(raw) {
    var out = {};
    if (!isObject(raw)) return out;
    Object.keys(raw).slice(0, 60).forEach(function (rawTerm) {
      var term = String(rawTerm || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var map = raw[rawTerm];
      if (!isObject(map)) return;
      var kept = {};
      Object.keys(map).slice(0, 12).forEach(function (code) {
        var lc = String(code || '').trim().toLowerCase();
        var val = typeof map[code] === 'string' ? map[code].replace(/\s+/g, ' ').trim().slice(0, 160) : '';
        if (/^[a-z]{2,8}$/.test(lc) && lc !== '__proto__' && lc !== 'constructor' && lc !== 'prototype' && val) kept[lc] = val;
      });
      if (Object.keys(kept).length) out[term] = kept;
    });
    return out;
  }
  function parseGlossaryText(text) {
    var out = {};
    String(text || '').replace(/\r\n?/g, '\n').split('\n').slice(0, 60).forEach(function (rawLine) {
      var parts = rawLine.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length < 2) return;
      var term = parts[0].replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var map = {};
      parts.slice(1).forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx <= 0) return;
        var code = pair.slice(0, idx).trim().toLowerCase();
        var val = pair.slice(idx + 1).replace(/\s+/g, ' ').trim().slice(0, 160);
        if (/^[a-z]{2,8}$/.test(code) && val) map[code] = val;
      });
      if (Object.keys(map).length) out[term] = map;
    });
    return out;
  }
  function formatGlossaryText(glossary) {
    var clean = cleanGlossaryObj(glossary);
    return Object.keys(clean).map(function (term) {
      var map = clean[term];
      var pairs = Object.keys(map).map(function (code) { return code + ':' + map[code]; });
      return [term].concat(pairs).join(' | ');
    }).join('\n');
  }
  function effectiveReadAloud() {
    return state && state.mode === 'check' ? !!state.allowReadAloudInCheck : !!(state && state.readAloud);
  }
  var FALLBACK_BI_LANGS = [
    { code: 'es', label: 'Spanish (Espa\u00f1ol)' },
    { code: 'fr', label: 'French (Fran\u00e7ais)' },
    { code: 'zh', label: 'Chinese (\u4e2d\u6587)' },
    { code: 'ar', label: 'Arabic (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)' },
    { code: 'vi', label: 'Vietnamese (Ti\u1ebfng Vi\u1ec7t)' },
    { code: 'pt', label: 'Portuguese (Portugu\u00eas)' },
    { code: 'so', label: 'Somali (Soomaali)' },
    { code: 'ht', label: 'Haitian Creole (Krey\u00f2l Ayisyen)' },
    { code: 'sw', label: 'Swahili (Kiswahili)' },
    { code: 'fa', label: 'Farsi / Dari (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)' },
    { code: 'ln', label: 'Lingala (Ling\u00e1la)' },
    { code: 'rw', label: 'Kinyarwanda (Ikinyarwanda)' },
    { code: 'rn', label: 'Kirundi (Ikirundi)' },
    { code: 'ps', label: 'Pashto (\u067e\u069a\u062a\u0648)' }
  ];
  function syncStationBilingualUi() {
    var box = $('f-station-mode');
    if (box) {
      box.checked = !!(state && state.stationMode);
      if (box.parentNode) box.parentNode.classList.toggle('is-on', box.checked);
    }
    var host = $('bilingual-langs');
    if (!host) return;
    var selected = cleanHomeLanguages(state && state.homeLanguages);
    Array.prototype.forEach.call(host.querySelectorAll('input[type="checkbox"]'), function (cb) {
      cb.checked = selected.indexOf(String(cb.value || '').toLowerCase()) >= 0;
      if (cb.parentNode && cb.parentNode.classList) cb.parentNode.classList.toggle('is-on', cb.checked);
    });
    var sb = window.AlloPacketStationBilingual;
    if (sb && typeof sb.renderBilingualPreview === 'function') sb.renderBilingualPreview(doc, host, selected);
    var glossInput = $('f-glossary');
    if (glossInput) {
      var glossText = formatGlossaryText(state && state.bilingualGlossary);
      if (doc.activeElement !== glossInput && glossInput.value !== glossText) glossInput.value = glossText;
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') {
        window.AlloPacketHandoff.mountGlossaryEditor(glossInput);
      }
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
        window.AlloPacketHandoff.mountStarterGlossaryButton(glossInput, {
          buttonId: 'voc-load-starter-glossary',
          getLabel: function (n) { return 'Load list glossary (' + n + ' terms)'; },
          getGlossary: function () {
            var api = window.AlloPacketWordStarters;
            if (!api || !Array.isArray(api.LIST)) return null;
            var picked = state && state.starterId && typeof api.get === 'function' ? api.get(state.starterId) : null;
            if (picked && picked.suggestedGlossary) return picked.suggestedGlossary;
            var rowKeys = Object.create(null);
            (rows || []).forEach(function (r) { if (r && r.key) rowKeys[r.key] = true; });
            var best = null, bestHits = 0;
            api.LIST.forEach(function (set) {
              if (!set || !set.suggestedGlossary || !Array.isArray(set.words)) return;
              var hits = 0;
              set.words.forEach(function (it) {
                var k = it && it.word && builder && typeof builder.keyOf === 'function' ? builder.keyOf(it.word) : '';
                if (k && rowKeys[k]) hits++;
              });
              if (hits >= 3 && hits > bestHits) { bestHits = hits; best = set; }
            });
            return best && best.suggestedGlossary ? best.suggestedGlossary : null;
          },
          getSelectedLanguages: function () {
            return cleanHomeLanguages(state && state.homeLanguages);
          },
          onLoad: function (picked, loadedCodes) {
            var cur = cleanHomeLanguages(state && state.homeLanguages);
            loadedCodes.forEach(function (c) { if (cur.indexOf(c) < 0) cur.push(c); });
            state.homeLanguages = cur;
            state.bilingualGlossary = cleanGlossaryObj(picked);
            syncStationBilingualUi();
            remember();
            if (step === 3) makeSoon(30);
          },
        });
      }
    }
  }
  function mountStationBilingualUi() {
    var host = $('bilingual-langs');
    if (!host) return;
    host.textContent = '';
    var onBiChange = function (langs) {
      state.homeLanguages = cleanHomeLanguages(langs);
      remember();
      if (step === 3) makeSoon(30);
    };
    var sb = window.AlloPacketStationBilingual;
    if (sb && typeof sb.createBilingualPickerControl === 'function') {
      var picker = sb.createBilingualPickerControl(doc, {
        selected: cleanHomeLanguages(state && state.homeLanguages),
        onChange: onBiChange
      });
      host.appendChild(picker && picker.node ? picker.node : picker);
    } else {
      var fs = el('fieldset', 'block');
      fs.appendChild(el('legend', '', 'Optional home-language bridge (ready-made offline directions)'));
      var row = el('div', 'radios');
      FALLBACK_BI_LANGS.forEach(function (lang) {
        var lbl = el('label', 'radio');
        var cb = doc.createElement('input');
        cb.type = 'checkbox';
        cb.value = lang.code;
        cb.checked = state && Array.isArray(state.homeLanguages) && state.homeLanguages.indexOf(lang.code) >= 0;
        cb.addEventListener('change', function () {
          var chosen = [];
          Array.prototype.forEach.call(row.querySelectorAll('input[type="checkbox"]'), function (c) {
            if (c.checked) chosen.push(c.value);
          });
          onBiChange(chosen);
        });
        lbl.appendChild(cb);
        lbl.appendChild(doc.createTextNode(' ' + lang.label));
        row.appendChild(lbl);
      });
      fs.appendChild(row);
      host.appendChild(fs);
    }
    syncStationBilingualUi();
  }

  // ---------------------------------------------------------------------------
  // What this page keeps, in this browser only
  // ---------------------------------------------------------------------------
  var teacherDraft = null, draftEdits = false, draftWords = Object.create(null);
  var draftSpeech = Object.create(null), unfinished = Object.create(null), loadingMediaFailed = false;
  function editKey(key, what, i) { return JSON.stringify([key, what, i]); }
  function setupVocabDraft() {
    var h = window.AlloPacketTeacherDrafts;
    if (!h) return;
    var initial = defaults();
    delete initial.codeName;
    var wordProps = 'def example pos sense wrong wrongFor blank blankFor noPicture noPictureLocal';
    function keys(text) { return builder.parseWords(text).words.map(function (w) { return w.key || builder.keyOf(w); }); }
    function senseIds(k) { return Object.keys(edits.senses).filter(function (s) { return s.indexOf(k + '|') === 0; }); }
    function phrases(selected) {
      var texts = [];
      function addText(t) {
        var s = String(t || '').replace(/\s+/g, ' ').trim();
        if (s && texts.indexOf(s) < 0) texts.push(s);
      }
      rows.forEach(function (r) {
        if (selected.indexOf(r.key) < 0) return;
        if (state.types.indexOf('word') >= 0 || state.types.indexOf('meaning') >= 0) addText(r.def);
        if (state.types.indexOf('meaning') >= 0) (r.wrong || []).forEach(function (c) { addText(c.def); });
      });
      if (state.types.indexOf('blank') >= 0 && selected.join('|') === rows.map(function (r) { return r.key; }).join('|')) {
        usableBlankSentences().forEach(addText);
      }
      return texts;
    }
    function beforeReview() {
      redraft();
      return syncMyPictures().then(function () {
        var wanted = phrases(keys(state.words));
        if (!myWords || !myWords.getMeaningClips || !wanted.length) return;
        return myWords.getMeaningClips(wanted).then(function (found) {
          wanted.forEach(function (t) {
            if (found && found[t] && found[t].dataUri && !Object.prototype.hasOwnProperty.call(draftSpeech, t)) draftSpeech[t] = found[t].dataUri;
          });
        }, function () { loadingMediaFailed = true; });
      });
    }
    function capture(media) {
      var selected = keys(state.words);
      var words = selected.map(function (k) {
        var change = h.pick(edits.words[k] || {}, wordProps);
        var old = draftWords[k] || {};
        var e = { picture: change.noPicture ? { none: true } : myPictures[k], clip: myClips[k],
          missingPicture: old.missingPicture, missingClip: old.missingClip };
        return { asset: h.wordAsset(media, k, e), change: change,
          senses: senseIds(k).map(function (s) { return { id: s, edit: h.pick(edits.senses[s], 'def example') }; }) };
      });
      var speech = [];
      phrases(selected).forEach(function (t) {
        var imported = Object.prototype.hasOwnProperty.call(draftSpeech, t);
        var uri = imported ? draftSpeech[t] : meaningClipsNow && meaningClipsNow[t];
        if (imported || uri) speech.push({ text: t, ref: media.add('recording', 'Read aloud — ' + t, uri) });
      });
      if (loadingMediaFailed && selected.length) media.omit('My words could not be checked for pictures and recordings');
      var pending = Object.keys(unfinished).map(function (id) { return unfinished[id]; }).filter(function (p) { return selected.indexOf(p.key) >= 0; });
      return { options: h.pick(state, Object.keys(initial)), words: words, pending: pending, speech: speech };
    }
    function validEdit(e) {
      return h.object(e) && Object.keys(e).every(function (prop) {
        var v = e[prop];
        if (wordProps.split(' ').indexOf(prop) < 0) return false;
        if (/^noPicture/.test(prop)) return typeof v === 'boolean';
        if (prop === 'blank') return Array.isArray(v) && v.every(function (s) { return typeof s === 'string'; });
        if (prop === 'wrong') return Array.isArray(v) && v.every(function (c) {
          return h.object(c) && typeof c.word === 'string' && typeof c.def === 'string' &&
            Object.keys(c).every(function (k) { return /^(?:id|word|def|from)$/.test(k) && typeof c[k] === 'string'; });
        });
        return typeof v === 'string';
      });
    }
    function valid(data, refs) {
      if (!h.exact(data, 'options words pending speech') || !h.object(data.options)) return false;
      var opts = data.options;
      if (!h.shape(Object.assign({}, opts, { mixSeed: null }), initial) ||
          !(opts.mixSeed === null || Number.isSafeInteger(opts.mixSeed)) ||
          !/^(check|practice)$/.test(opts.mode) || !opts.types.every(function (id) { return builder.TYPES.some(function (t) { return id === t.id; }); }) ||
          !opts.homeLanguages.every(function (lang) { return typeof lang === 'string'; })) return false;
      var selected = keys(opts.words);
      return Array.isArray(data.words) && data.words.length === selected.length && data.words.every(function (r, i) {
        if (!h.exact(r, 'asset change senses') || !validEdit(r.change)) return false;
        var k = h.readWordAsset(refs, r.asset).word;
        return k === selected[i] && !r.asset.sounds.length && Array.isArray(r.senses) && r.senses.every(function (s) {
          return h.exact(s, 'id edit') && typeof s.id === 'string' && s.id.indexOf(k + '|') === 0 && validEdit(s.edit);
        });
      }) && Array.isArray(data.pending) && data.pending.every(function (p) {
        return h.exact(p, 'key what i values') && selected.indexOf(p.key) >= 0 && /^(def|example|wrong)$/.test(p.what) &&
          Number.isInteger(p.i) && p.i >= 0 && p.i < 20 && Array.isArray(p.values) &&
          p.values.length === (p.what === 'wrong' ? 2 : 1) && p.values.every(function (v) { return typeof v === 'string'; });
      }) && Array.isArray(data.speech) && data.speech.every(function (p) {
        if (!h.exact(p, 'text ref') || typeof p.text !== 'string') return false;
        refs.get(p.ref, 'recording');
        return true;
      });
    }
    function apply(data, refs, startup) {
      ++myPicSyncRun;
      state = Object.assign(defaults(), data.options);
      if (!startup) {
        draftEdits = true;
        edits = freshEdits();
        myPictures = Object.create(null);
        myClips = Object.create(null);
      }
      draftWords = Object.create(null);
      unfinished = Object.create(null);
      draftSpeech = Object.create(null);
      changing = Object.create(null);
      meaningClipsNow = null;
      data.words.forEach(function (r) {
        var entry = h.readWordAsset(refs, r.asset), k = entry.word;
        draftWords[k] = entry;
        edits.words[k] = r.change;
        r.senses.forEach(function (s) { edits.senses[s.id] = s.edit; });
        if (entry.picture && entry.picture.dataUri) myPictures[k] = entry.picture;
        if (entry.clip) myClips[k] = entry.clip.dataUri;
      });
      data.pending.forEach(function (p) {
        unfinished[editKey(p.key, p.what, p.i)] = p;
        changing[p.key] = true;
      });
      data.speech.forEach(function (p) { draftSpeech[p.text] = refs.get(p.ref, 'recording'); });
      if (!startup) {
        pendingStarterSet = null;
        pendingDraftStep = 0;
        $('rows').textContent = '';
        $('blank-rows').textContent = '';
        syncMode();
        syncStationBilingualUi();
        goTo(1, true);
        syncMyPictures();
      }
    }
    var followupMode = !!(window.AlloPacketHandoff && window.AlloPacketHandoff.followup && window.AlloPacketHandoff.followup.isEditor());
    teacherDraft = h.mount({ editor: 'vocab', local: !followupMode,
      fields: 'f-prior-words', beforeReview: beforeReview, capture: capture, validate: valid, apply: apply,
      picture: function (uri) { return !!art && !!normalizeDraftImgUri(uri); },
      note: 'Only words in this lesson and their selected materials are included. The rest of My words stays on this device. Review unfinished definitions in step 2 and sentences in step 3.' });
    if (teacherDraft && !followupMode) teacherDraft.loadLocal();
  }
  function remember() {
    if (teacherDraft) return teacherDraft.saveLocal();
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, words: state.words, starterId: String(state.starterId || '').slice(0, 60), types: state.types, mode: state.mode, title: state.title, readAloud: state.readAloud, allowReadAloudInCheck: !!state.allowReadAloudInCheck, stationMode: !!state.stationMode, homeLanguages: cleanHomeLanguages(state.homeLanguages), bilingualGlossary: cleanGlossaryObj(state.bilingualGlossary), voices: state.voices, diagrams: !!state.diagrams, repeatMissed: !!state.repeatMissed, teachMissed: state.teachMissed !== false, previewWords: !!state.previewWords, mix: state.mix !== false, mixSeed: typeof state.mixSeed === 'number' && isFinite(state.mixSeed) ? Math.floor(state.mixSeed) : null }));
    } catch (_) { /* a browser that cannot keep them still works */ }
  }
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      if (!window.localStorage || typeof window.localStorage.getItem !== 'function') return empty;
      var raw = window.localStorage.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = readJsonSafe(raw);
      if (!isObject(parsed) || Array.isArray(parsed)) return empty;
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: '',
        pageSize: '',
        form: '',
        bilingualLang: (bi === 'es' || bi === 'fr' || bi === 'zh' || bi === 'ar' || bi === 'vi' || bi === 'pt' || bi === 'so' || bi === 'ht' || bi === 'sw' || bi === 'fa' || bi === 'ln' || bi === 'rw' || bi === 'rn' || bi === 'ps') ? bi : ''
      };
    } catch (_) {
      return empty;
    }
  }
  function recall() {
    var fresh = defaults(), saved = null;
    try { saved = readJsonSafe(window.localStorage.getItem(STORE_KEY) || 'null'); } catch (_) { saved = null; }
    if (!isObject(saved) || saved.v !== 1) {
      var udl = readSharedUdlDefaults();
      if (udl.bilingualLang) fresh.homeLanguages = [udl.bilingualLang];
      return fresh;
    }
    if (typeof saved.words === 'string') fresh.words = saved.words.slice(0, MAX_TYPED);
    if (typeof saved.starterId === 'string') fresh.starterId = saved.starterId.slice(0, 60);
    if (Array.isArray(saved.types)) fresh.types = builder.TYPES.map(function (t) { return t.id; }).filter(function (id) { return saved.types.indexOf(id) >= 0; });
    if (saved.mode === 'practice' || saved.mode === 'check') fresh.mode = saved.mode;
    if (typeof saved.title === 'string') fresh.title = saved.title.slice(0, 80);
    if (typeof saved.readAloud === 'boolean') fresh.readAloud = saved.readAloud;
    if (saved.allowReadAloudInCheck === true) fresh.allowReadAloudInCheck = true;
    if (saved.stationMode === true) fresh.stationMode = true;
    if (Array.isArray(saved.homeLanguages)) fresh.homeLanguages = cleanHomeLanguages(saved.homeLanguages);
    if (isObject(saved.bilingualGlossary)) fresh.bilingualGlossary = cleanGlossaryObj(saved.bilingualGlossary);
    if (typeof saved.voices === 'boolean') fresh.voices = saved.voices;
    if (typeof saved.diagrams === 'boolean') fresh.diagrams = saved.diagrams;
    if (saved.repeatMissed === true) fresh.repeatMissed = true;
    if (saved.teachMissed === false) fresh.teachMissed = false;
    if (saved.previewWords === true) fresh.previewWords = true;
    if (typeof saved.mix === 'boolean') fresh.mix = saved.mix;
    if (typeof saved.mixSeed === 'number' && isFinite(saved.mixSeed)) fresh.mixSeed = Math.floor(saved.mixSeed);
    return fresh;
  }
  function freshEdits() { return { v: 1, words: Object.create(null), senses: Object.create(null) }; }
  function recallEdits() {
    var saved = null;
    try { saved = readJsonSafe(window.localStorage.getItem(EDITS_KEY) || 'null'); } catch (_) { saved = null; }
    if (!isObject(saved) || saved.v !== 1) return freshEdits();
    var wordsMap = Object.create(null), sensesMap = Object.create(null);
    if (isObject(saved.words)) Object.keys(saved.words).forEach(function (k) { wordsMap[k] = saved.words[k]; });
    if (isObject(saved.senses)) Object.keys(saved.senses).forEach(function (k) { sensesMap[k] = saved.senses[k]; });
    var out = { v: 1, words: wordsMap, senses: sensesMap };
    Object.keys(out.words).forEach(function (k) {
      var w = out.words[k];
      if (isObject(w) && w.customPicture) {
        var uri = typeof w.customPicture === 'string' ? w.customPicture : (isObject(w.customPicture) && typeof w.customPicture.dataUri === 'string' ? w.customPicture.dataUri : '');
        if (uri && !myPictures[k]) myPictures[k] = { dataUri: uri, credit: { own: true }, legacy: true };
      }
    });
    return out;
  }
  function keepEdits() {
    // A portable lesson never overwrites unrelated dictionary entries on this device.
    if (teacherDraft) teacherDraft.saveLocal();
    if (draftEdits) return;
    var keys = Object.keys(edits.words);
    if (keys.length > MAX_KEPT) keys.sort(function (a, b) { return (edits.words[a].at || 0) - (edits.words[b].at || 0); }).slice(0, keys.length - MAX_KEPT).forEach(function (k) { delete edits.words[k]; });
    // Keep only lightweight text edits in localStorage; binary pictures live in AlloPacketMyWords IndexedDB.
    var cleanWords = {};
    Object.keys(edits.words).forEach(function (k) {
      var src = edits.words[k];
      if (!isObject(src)) return;
      var copy = {};
      Object.keys(src).forEach(function (field) { if (field !== 'customPicture') copy[field] = src[field]; });
      if (Object.keys(copy).length) cleanWords[k] = copy;
    });
    try { window.localStorage.setItem(EDITS_KEY, JSON.stringify({ v: 1, words: cleanWords, senses: edits.senses })); } catch (_) { /* kept for this visit only */ }
  }
  function wordEdit(key) {
    if (!isObject(edits.words[key])) edits.words[key] = {};
    edits.words[key].at = Date.now();
    return edits.words[key];
  }
  function senseEdit(id) { if (!isObject(edits.senses[id])) edits.senses[id] = {}; return edits.senses[id]; }
  function effectiveEdits() {
    var mergedWords = {};
    Object.keys(edits.words).forEach(function (k) {
      var src = edits.words[k];
      if (!isObject(src)) return;
      var copy = Object.assign({}, src);
      delete copy.customPicture;
      mergedWords[k] = copy;
    });
    Object.keys(myPictures).forEach(function (k) {
      var pic = myPictures[k];
      if (!pic || !pic.dataUri) return;
      mergedWords[k] = Object.assign({}, mergedWords[k] || {}, { customPicture: { dataUri: pic.dataUri, credit: pic.credit } });
    });
    return { v: 1, words: mergedWords, senses: edits.senses };
  }
  function migrateLegacyPictures() {
    if (!myWords || typeof myWords.available !== 'function' || typeof myWords.putMedia !== 'function') return;
    var legacyKeys = Object.keys(myPictures).filter(function (k) { return myPictures[k] && myPictures[k].legacy; });
    if (!legacyKeys.length) return;
    myWords.available().then(function (ok) {
      if (!ok) return;
      var migrated = false;
      return Promise.all(legacyKeys.map(function (k) {
        var pic = myPictures[k];
        return myWords.putMedia(k, { picture: { dataUri: pic.dataUri, credit: { own: true } } }).then(function () {
          if (myPictures[k]) delete myPictures[k].legacy;
          if (edits && edits.words && edits.words[k]) delete edits.words[k].customPicture;
          migrated = true;
        }, function () {});
      })).then(function () { if (migrated) keepEdits(); });
    });
  }
  function clipUriFromEntry(entry) {
    if (!isObject(entry)) return '';
    var src = (isObject(entry.clip) && typeof entry.clip.dataUri === 'string' && entry.clip.dataUri)
      ? entry.clip
      : (isObject(entry.recording) && typeof entry.recording.dataUri === 'string' && entry.recording.dataUri ? entry.recording : null);
    if (!src || src.none) return '';
    var uri = String(src.dataUri || '').trim();
    return ANY_AUDIO_RE.test(uri) ? uri : '';
  }
  function readMyMedia(keys) {
    if (!myWords || !Array.isArray(keys) || !keys.length) return Promise.resolve({});
    var fn = typeof myWords.getManyMedia === 'function' ? myWords.getManyMedia
      : (typeof myWords.getMany === 'function' ? myWords.getMany : null);
    if (!fn) return Promise.resolve({});
    try {
      return Promise.resolve(fn.call(myWords, keys)).then(function (found) {
        loadingMediaFailed = false;
        return isObject(found) ? found : {};
      }, function () { loadingMediaFailed = true; return {}; });
    } catch (_) { loadingMediaFailed = true; return Promise.resolve({}); }
  }
  function loadVocabAudioKit() {
    var ready = function (kit) {
      if (!kit || typeof kit.wavUriToMp3Uri !== 'function') return Promise.resolve(null);
      if (typeof kit.getMp3 !== 'function') return Promise.resolve(kit);
      var timer = null;
      var cap = new Promise(function (resolve) { timer = setTimeout(function () { resolve(false); }, 800); });
      return Promise.race([kit.getMp3().catch(function () { return false; }), cap]).then(function (ok) {
        if (timer != null) clearTimeout(timer);
        return ok ? kit : (window.lamejs && window.lamejs.Mp3Encoder ? kit : null);
      });
    };
    if (window.AlloPacketAudioKit && typeof window.AlloPacketAudioKit.wavUriToMp3Uri === 'function') {
      return ready(window.AlloPacketAudioKit);
    }
    if (vocabAudioKitWait) return vocabAudioKitWait;
    if (!doc || !doc.createElement) return Promise.resolve(null);
    vocabAudioKitWait = new Promise(function (resolve) {
      var settled = false;
      var finish = function () {
        if (settled) return;
        settled = true;
        ready(window.AlloPacketAudioKit).then(resolve, function () { resolve(null); });
      };
      var existing = doc.querySelector && doc.querySelector('script[data-allo-audio-kit="1"]');
      if (existing) {
        setTimeout(finish, 400);
        return;
      }
      try {
        var sc = doc.createElement('script');
        sc.src = 'packets_audio_kit.js';
        sc.async = true;
        sc.setAttribute('data-allo-audio-kit', '1');
        sc.onload = finish;
        sc.onerror = finish;
        (doc.head || doc.documentElement).appendChild(sc);
        setTimeout(finish, 800);
      } catch (_) { finish(); }
    });
    return vocabAudioKitWait;
  }
  function prepareOneMyClip(rawUri) {
    if (!rawUri || !ANY_AUDIO_RE.test(rawUri)) return Promise.resolve('');
    if (Object.prototype.hasOwnProperty.call(myClipPortable, rawUri)) return Promise.resolve(myClipPortable[rawUri]);
    if (READY_AUDIO_RE.test(rawUri) && !WAV_AUDIO_RE.test(rawUri)) {
      var direct = rawUri.length <= MAX_CLIP_CHARS ? rawUri : '';
      myClipPortable[rawUri] = direct;
      return Promise.resolve(direct);
    }
    var encodeWav = function (wavUri) {
      if (!wavUri || !WAV_AUDIO_RE.test(wavUri)) return Promise.resolve('');
      return loadVocabAudioKit().then(function (kit) {
        if (kit && typeof kit.wavUriToMp3Uri === 'function') {
          try {
            var mp3 = kit.wavUriToMp3Uri(wavUri, 48);
            if (typeof mp3 === 'string' && READY_AUDIO_RE.test(mp3) && mp3.length <= MAX_CLIP_CHARS) {
              myClipPortable[rawUri] = mp3;
              return mp3;
            }
          } catch (_) {}
        }
        var ok = wavUri.length <= MAX_CLIP_CHARS ? wavUri : '';
        myClipPortable[rawUri] = ok;
        return ok;
      });
    };
    if (WAV_AUDIO_RE.test(rawUri)) return encodeWav(rawUri);
    var OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (loader && typeof loader.portableAudio === 'function' && OfflineCtx) {
      var todo = { audio: { clip: rawUri } };
      return Promise.resolve().then(function () {
        return loader.portableAudio(todo, { AudioContext: function () { return new OfflineCtx(1, 1, 22050); } });
      }).then(function () {
        var converted = todo.audio.clip;
        if (typeof converted === 'string' && WAV_AUDIO_RE.test(converted)) return encodeWav(converted);
        if (typeof converted === 'string' && READY_AUDIO_RE.test(converted) && converted.length <= MAX_CLIP_CHARS) {
          myClipPortable[rawUri] = converted;
          return converted;
        }
        return '';
      }, function () { return ''; });
    }
    return Promise.resolve('');
  }
  function loadMyClipsFor(words) {
    if (!Array.isArray(words) || !words.length) return Promise.resolve({});
    var keys = [];
    words.forEach(function (w) {
      var k = builder.keyOf(w);
      if (k && keys.indexOf(k) < 0) keys.push(k);
    });
    if (!keys.length) return Promise.resolve({});
    return readMyMedia(keys).then(function (found) {
      var pairs = [];
      keys.forEach(function (k) {
        var mk = myWords && typeof myWords.normalizeMediaKey === 'function' ? myWords.normalizeMediaKey(k) : k;
        var entry = found[mk] || found[k] || null;
        var uri = draftEdits && draftWords[k] ? myClips[k] : clipUriFromEntry(entry);
        if (uri) pairs.push([k, uri]);
      });
      if (!pairs.length) return {};
      var out = Object.create(null);
      return Promise.all(pairs.map(function (pair) {
        return prepareOneMyClip(pair[1]).then(function (ready) {
          if (ready) out[pair[0]] = ready;
        });
      })).then(function () { return out; });
    });
  }
  function syncMyPictures() {
    if (!myWords) return Promise.resolve();
    var words = listNow().words;
    var keys = words.map(function (w) { return w.key || builder.keyOf(w); }).filter(Boolean);
    if (!keys.length) return Promise.resolve();
    var run = ++myPicSyncRun;
    return readMyMedia(keys).then(function (found) {
      if (run !== myPicSyncRun || loadingMediaFailed || !isObject(found)) return;
      var changedPic = false, changedClip = false;
      keys.forEach(function (k) {
        var mk = typeof myWords.normalizeMediaKey === 'function' ? myWords.normalizeMediaKey(k) : k;
        var entry = found[mk] || found[k] || null;
        if (draftEdits && draftWords[k]) return;
        var isNone = !!(entry && entry.picture && entry.picture.none === true);
        var hasPic = !!(entry && entry.picture && !entry.picture.none && typeof entry.picture.dataUri === 'string' && entry.picture.dataUri);
        if (isNone) {
          if (myPictures[k]) { delete myPictures[k]; changedPic = true; }
          if (!(edits.words[k] && edits.words[k].noPicture) && !(edits.words[k] && edits.words[k].noPictureLocal === false)) {
            wordEdit(k).noPicture = true;
            changedPic = true;
          }
        } else if (hasPic) {
          if (!myPictures[k] || myPictures[k].dataUri !== entry.picture.dataUri) {
            myPictures[k] = { dataUri: entry.picture.dataUri, credit: entry.picture.credit || { own: true }, stored: true };
            changedPic = true;
          }
          if (edits.words[k] && edits.words[k].noPicture && edits.words[k].noPictureLocal !== true) {
            delete edits.words[k].noPicture;
            changedPic = true;
          }
        } else if (myPictures[k] && myPictures[k].stored) {
          delete myPictures[k];
          changedPic = true;
        }
        var clipUri = clipUriFromEntry(entry);
        if (clipUri) {
          if (myClips[k] !== clipUri) { myClips[k] = clipUri; changedClip = true; }
        } else if (myClips[k]) {
          delete myClips[k];
          changedClip = true;
        }
      });
      if (changedPic) redraft();
      if (teacherDraft && (changedPic || changedClip)) teacherDraft.refreshLocal();
      if ((changedPic || changedClip) && step === 3) { drawStep3(); makeSoon(30); }
    }, function () {});
  }

  // ---------------------------------------------------------------------------
  // The rows: one for each word, made again after every change
  // ---------------------------------------------------------------------------
  function listNow() { return builder.parseWords(state.words); }
  function redraft() { rows = builder.draftRows({ words: listNow().words, bank: bankState === 'ready' ? bank : null, edits: effectiveEdits(), pictures: symbols, readingSymbolsExt: extSymbols, semantic: semantic, diagrams: !!state.diagrams, matcher: matcher, art: art }); lookFurther(); }
  // 2026-11-28: a word the core list does not have is looked up in the extended list (packets_vocab_ext/<letter>.json,
  // about 13,000 more words, from this site), one letter's file at a time. While its letter loads, the word says Looking it up.
  function extLetter(word) { var k = builder.keyOf(word); return k.indexOf(' ') < 0 && /^[a-z]$/.test(k.charAt(0)) ? k.charAt(0) : ''; }
  function stillLooking(row) { var ch = row && !row.inBank && !row.asName ? extLetter(row.word) : ''; return !!ch && !!extAsked[ch] && !extDone[ch]; }
  function rowsSaid() { return rows.map(function (r) { return r.key + '|' + r.senseId + '|' + r.def; }).join('\n'); }
  function lookFurther() {
    if (bankState !== 'ready' || !bank || typeof bank.ensureForWords !== 'function') return;
    var want = [], letters = [];
    rows.forEach(function (row) {
      var ch = row.inBank || row.asName ? '' : extLetter(row.word);
      if (!ch || extAsked[ch]) return;
      want.push(row.word);
      if (letters.indexOf(ch) < 0) letters.push(ch);
    });
    if (!letters.length) return;
    letters.forEach(function (ch) { extAsked[ch] = true; });
    var started;
    try { started = bank.ensureForWords(want); } catch (_) { started = null; }
    var after = function () {
      letters.forEach(function (ch) { extDone[ch] = true; });
      var before = rowsSaid();
      redraft();
      var moved = rowsSaid() !== before;
      if (moved) clearBuilt();
      if (pendingDraftStep >= 2 && !rows.some(stillLooking)) {
        var readyNow = rows.filter(function (r) { return !!r.def; }).length;
        var dstStep = rows.length >= 4 ? (readyNow >= 4 ? Math.min(pendingDraftStep, 3) : 2) : 1;
        pendingDraftStep = 0;
        setText('step-1-problem', '');
        goTo(dstStep, true);
        return;
      }
      if (step === 1) drawWords();
      if (step === 2 && moved) drawRows();
      if (step === 3 && moved) { drawStep3(); makeSoon(30); }
    };
    Promise.resolve(started).then(after, after);
  }
  function rowOf(key) { return rows.filter(function (r) { return r.key === key; })[0] || null; }
  function changed() {
    keepEdits();
    redraft();
    clearBuilt();
    if (step === 2) drawRows();
    if (step === 3) { drawStep3(); makeSoon(250); }
  }

  // ---------------------------------------------------------------------------
  // Step 1: the words
  // ---------------------------------------------------------------------------
  function removeWordFromList(targetWord) {
    var targetKey = builder.keyOf(targetWord);
    var parsed = listNow();
    var kept = parsed.words.filter(function (entry) {
      var k = entry && entry.key ? entry.key : builder.keyOf(entry && entry.word ? entry.word : entry);
      return k !== targetKey;
    }).map(function (entry) { return entry && entry.word ? entry.word : String(entry || ''); });
    pendingStarterSet = null;
    state.words = kept.join('\n').slice(0, MAX_TYPED);
    if ($('f-words')) $('f-words').value = state.words;
    remember();
    setText('step-1-problem', '');
    drawWords();
  }
  function appendQuickWords(rawText) {
    var incoming = builder.parseWords(rawText).words;
    if (!incoming.length) return false;
    var existing = listNow().words;
    var seen = Object.create(null);
    var merged = [];
    existing.forEach(function (entry) {
      var w = entry && entry.word ? entry.word : String(entry || '');
      var k = entry && entry.key ? entry.key : builder.keyOf(w);
      if (k && !seen[k]) {
        seen[k] = true;
        merged.push(w);
      }
    });
    incoming.forEach(function (entry) {
      var w = entry && entry.word ? entry.word : String(entry || '');
      var k = entry && entry.key ? entry.key : builder.keyOf(w);
      if (k && !seen[k] && merged.length < builder.MAX_WORDS) {
        seen[k] = true;
        merged.push(w);
      }
    });
    pendingStarterSet = null;
    state.words = merged.join('\n').slice(0, MAX_TYPED);
    if ($('f-words')) $('f-words').value = state.words;
    remember();
    setText('step-1-problem', '');
    drawWords();
    return true;
  }
  function mountQuickAddWordBar() {
    var area = $('f-words');
    if (!area || !area.parentNode || $('v-quick-word')) return;
    var row = el('div', 'v-quick-row');
    var inp = el('input');
    inp.type = 'text';
    inp.id = 'v-quick-word';
    inp.maxLength = 120;
    inp.autocomplete = 'off';
    inp.placeholder = 'Quick add a word (press Enter)';
    inp.setAttribute('aria-label', 'Quick add a word');
    var addBtn = el('button', 'btn btn-small', '+ Add word');
    addBtn.type = 'button';
    addBtn.id = 'v-quick-add';
    var commit = function () {
      var val = String(inp.value || '').trim();
      if (!val) { inp.focus(); return; }
      appendQuickWords(val);
      inp.value = '';
      inp.focus();
    };
    addBtn.addEventListener('click', commit);
    inp.addEventListener('keydown', function (ev) {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        commit();
      }
    });
    row.appendChild(inp);
    row.appendChild(addBtn);
    area.parentNode.insertBefore(row, area);
  }
  function drawWords() {
    clearTimeout(wordsTimer);
    var list = listNow(), host = $('words-list');
    redraft();
    host.textContent = '';
    rows.forEach(function (row) {
      var item = el('li', row.inBank ? 'is-ok' : '');
      var wordCue = bankState === 'loading' || stillLooking(row) ? 'loading'
        : row.keptOwn ? 'kept-own'
        : row.inBank ? 'found'
        : row.asName ? 'name'
        : row.def ? 'custom' : 'missing';
      item.setAttribute('data-cvd-cue', wordCue);
      item.appendChild(el('span', 'w', row.word));
      var line = bankState === 'loading' || stillLooking(row) ? 'Looking it up.'
        : row.keptOwn ? 'Found in the word list. The meaning you have for it is kept, and you can change it in step 2.'
        : row.inBank
        ? (row.base ? 'Found as a form of ' + row.base + ': ' : 'Found: ') + (row.senses.length === 1 ? '1 meaning.' : row.senses.length + ' meanings. The usual school meaning is used first.')
        : row.asName ? 'Taken as a name, so no meaning was looked up. ' + (row.def ? 'You typed a meaning for it.' : 'You can type what it means in step 2.') + ' For the meaning of ' + row.asName + ', type ' + row.word.toLowerCase() + ' without the capital letter.'
        : row.def ? 'Not in the word list. You typed a meaning for it.' : 'Not in the word list. You can type what it means in step 2.';
      item.appendChild(el('span', 's', line));
      var rmBtn = el('button', 'btn btn-text btn-small v-word-rm', 'Remove');
      rmBtn.type = 'button';
      rmBtn.setAttribute('data-remove-word', row.word);
      rmBtn.setAttribute('aria-label', 'Remove ' + row.word);
      rmBtn.addEventListener('click', function () { removeWordFromList(row.word); });
      item.appendChild(rmBtn);
      var activeDef = String(row.def || (row.sense && row.sense.def) || '').replace(/\s+/g, ' ').trim();
      if (activeDef && bankState !== 'loading' && !stillLooking(row)) {
        var snip = activeDef.length > 110 ? activeDef.slice(0, 109).trim() + '\u2026' : activeDef;
        item.appendChild(el('span', 'v-def-preview', 'Meaning: ' + snip));
      }
      host.appendChild(item);
    });
    list.unusable.forEach(function (text) {
      var item = el('li', 'is-out');
      item.setAttribute('data-cvd-cue', 'unusable');
      item.appendChild(el('span', 'w', text));
      item.appendChild(el('span', 's', 'Not used: a word needs letters, and at most 40 characters.'));
      host.appendChild(item);
    });
    var found = rows.filter(function (r) { return r.inBank; }).length;
    var parts = [];
    if (!rows.length) parts.push('Type or paste your words above.');
    else parts.push(bankState === 'loading' || rows.some(stillLooking) ? count(rows.length, 'word') + '.' : found + ' of ' + count(rows.length, 'word') + ' found in the word list.');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    if (list.over) parts.push('Not used: ' + count(list.over, 'more word') + '. A file holds ' + builder.MAX_WORDS + ' words at most.');
    setText('words-line', parts.join(' '));
  }
  function stopAtStep1() {
    if (!rows.length) return 'Type at least one word to go on.';
    if (bankState === 'loading') return 'The word list is still loading. Wait a moment, then press Next again.';
    if (rows.some(stillLooking)) return 'Some words are still being looked up. Wait a moment, then press Next again.';
    if (rows.length < 4) return 'A question has 4 answers to choose from, so the list needs at least 4 words. Add ' + (4 - rows.length) + ' more.';
    return '';
  }

  // ---------------------------------------------------------------------------
  // Step 2: check the questions
  // ---------------------------------------------------------------------------
  function editBox(row, what, i, values, labels, onSave) {
    var box = el('div', 'v-edit'), idKey = editKey(row.key, what, i);
    var held = unfinished[idKey];
    var fields = values.map(function (value, k) {
      var id = 'edit-' + row.key.replace(/[^a-z0-9]+/gi, '-') + '-' + what + '-' + i + '-' + k;
      var label = el('label', '', labels[k]);
      label.htmlFor = id;
      var field = el(k === values.length - 1 ? 'textarea' : 'input', '');
      if (field.tagName === 'INPUT') field.type = 'text';
      field.id = id;
      field.defaultValue = value || '';
      field.value = held ? held.values[k] : field.defaultValue;
      field.addEventListener('input', function () {
        unfinished[idKey] = { key: row.key, what: what, i: i, values: fields.map(function (f) { return f.value; }) };
        if (teacherDraft) teacherDraft.saveLocal();
      });
      field.maxLength = k === values.length - 1 ? 300 : 60;
      add(box, label, field);
      return field;
    });
    var row2 = el('div', 'row');
    add(row2, button('Save', 'btn-small btn-primary', function () { delete unfinished[idKey]; onSave(fields.map(function (f) { return f.value; })); }),
      button('Cancel', 'btn-small', function () {
        delete unfinished[idKey];
        fields.forEach(function (field) { field.value = field.defaultValue; });
        if (teacherDraft) teacherDraft.saveLocal();
        editing = null;
        focusAfter = '[data-edit="' + row.key + '|' + what + '|' + i + '"]';
        drawRowsHere();
      }));
    box.appendChild(row2);
    if (isEditing(row, what, i)) focusAfter = focusAfter || '#' + fields[0].id;
    return box;
  }
  function isEditing(row, what, i) { return !!unfinished[editKey(row.key, what, i)] || !!editing && editing.key === row.key && editing.what === what && editing.i === i; }
  // Keep an unfinished edit visible when the teacher uses Close, Next, or a step tab.
  function pendingReview(root) {
    var field = Array.prototype.find.call(root.querySelectorAll('.v-edit input, .v-edit textarea'), function (f) { return f.value !== f.defaultValue; });
    if (!field) return false;
    var editor = field.closest('.v-edit');
    if (!editor.querySelector('.v-warn')) {
      var note = el('p', 'v-warn');
      note.setAttribute('role', 'alert');
      editor.appendChild(note);
      note.textContent = 'Save this change or choose Cancel before moving on.';
    }
    field.focus();
    scrollIntoViewRespectingMotion(field, { block: 'center' });
    return true;
  }
  function openEdit(row, what, i) {
    if (step === 2 && pendingReview($('rows'))) return;
    if (step === 2) changing[row.key] = true;
    editing = { key: row.key, what: what, i: i };
    focusAfter = '';
    drawRowsHere();
  }
  function drawRowsHere() { if (step === 2) drawRows(); else if (step === 3) drawBlankRows(); }
  function editButton(row, what, i, label) {
    var b = button('Edit', 'btn-small', function () { openEdit(row, what, i); }, label);
    b.setAttribute('data-edit', row.key + '|' + what + '|' + i);
    return b;
  }
  function saveRight(row, value) {
    changing[row.key] = true;
    var text = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (row.own) { var w = wordEdit(row.key); if (text) w.def = text; else delete w.def; }
    else if (text && text !== String(row.sense.def || '').trim()) senseEdit(row.senseId).def = text;
    else if (edits.senses[row.senseId]) delete edits.senses[row.senseId].def;
    editing = null;
    focusAfter = '[data-edit="' + row.key + '|def|0"]';
    changed(row.key);
  }
  function saveExample(row, value) {
    var text = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (row.own) { var w = wordEdit(row.key); if (text) w.example = text; else delete w.example; }
    else if (text !== String(row.sense.example || '').trim()) senseEdit(row.senseId).example = text;
    else if (edits.senses[row.senseId]) delete edits.senses[row.senseId].example;
    editing = null;
    focusAfter = '[data-edit="' + row.key + '|example|0"]';
    changed(row.key);
  }
  function setWrong(row, list) {
    var w = wordEdit(row.key);
    w.wrong = list.map(function (c) { return { id: c.id || '', word: c.word, def: c.def, from: c.from || 'bank' }; });
    w.wrongFor = row.senseId;
  }
  function drawRow(row, index, priority) {
    var box = el('div', 'v-row');
    box.setAttribute('data-row', row.key);
    box.setAttribute('data-cvd-cue', priority === 0 ? 'needs-look' : priority === 1 ? 'unchecked' : 'ready');
    box.setAttribute('role', 'listitem');
    var head = el('div', 'v-head');
    var brief = el('p', 'v-brief', row.def || 'Add a meaning for this word.');
    var panel = el('div', 'v-review');
    panel.id = 'v-review-' + index;
    var change = button('Review', 'btn-small v-change', function () {
      if (!panel.hidden && pendingReview(panel)) return;
      changing[row.key] = panel.hidden;
      if (!panel.hidden && editing && editing.key === row.key) editing = null;
      showReview(panel.hidden);
      if (!panel.hidden && box.scrollIntoView) {
        var footer = $('next-2').parentNode;
        var height = window.innerHeight - footer.offsetHeight;
        if (box.getBoundingClientRect().bottom > height) scrollIntoViewRespectingMotion(box, { block: box.offsetHeight > height ? 'start' : 'nearest' });
      }
    });
    change.setAttribute('aria-controls', panel.id);
    function showReview(on) {
      panel.hidden = !on;
      brief.hidden = on;
      box.classList.toggle('is-changing', on);
      change.textContent = on ? 'Close' : 'Review';
      change.setAttribute('aria-label', change.textContent + ' answers for ' + row.word);
      change.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    showReview(!!changing[row.key] || (priority === 0 && changing[row.key] !== false) || !!(editing && editing.key === row.key));
    var posBadge = row.pos ? el('span', 'v-pos', row.pos) : null;
    if (posBadge) posBadge.setAttribute('data-cvd-cue', 'pos');
    var markBadge = row.own
      ? el('span', 'v-mark v-mark-not', row.net ? (row.net.changed ? 'from the internet, changed by you' : 'from the internet, not checked') : row.keptOwn ? 'your meaning' : 'not in the word list')
      : row.checked ? el('span', 'v-mark', 'AI-checked') : el('span', 'v-mark v-mark-not', 'not checked');
    markBadge.setAttribute('data-cvd-cue', row.own ? 'own' : (row.checked ? 'checked' : 'unchecked'));
    var editedBadge = row.edited && !row.own ? el('span', 'v-pos', 'you changed it') : null;
    if (editedBadge) editedBadge.setAttribute('data-cvd-cue', 'edited');
    var attnBadge = priority === 0 ? el('span', 'v-attention', row.def ? 'Check choices' : 'Needs a meaning') : null;
    if (attnBadge) attnBadge.setAttribute('data-cvd-cue', 'attention');
    add(head, el('h3', '', row.word), posBadge, markBadge, editedBadge, makeHomographBadge(row), attnBadge);
    add(box, head, change, brief, panel);
    // "cats" is looked up as "cat": the meaning is for that word, and the student sees the word as typed. 2026-11-13.
    // 2026-11-13: in Meaning to word the wrong words are written the same way ("dogs"), or, when they cannot all be, the
    // question asks for the word the meaning is for (builder.wordQuestion).
    if (row.base) {
      var asked = row.wordAsk || {};
      panel.appendChild(el('p', 'v-out', 'The meaning is for ' + row.base + '. Students see ' + row.word + ' as you typed it'
        + (asked.base ? ', except in Meaning to word: there the answer is ' + asked.answer + ', because its wrong words cannot all be written like ' + row.word : '')
        + '. To ask about ' + row.base + ', type ' + row.base + ' in step 1.'
        + (asked.form && asked.wrong && asked.wrong.length ? ' In Meaning to word the wrong words are written the same way: ' + listed(asked.wrong) + '.' : '')));
    }
    // The right answer.
    var right = el('div', 'v-line v-right');
    if (isEditing(row, 'def', 0) || (row.own && !row.def)) {
      if (row.own && !row.def) panel.appendChild(el('p', 'v-out', 'This word is not in the word list. Type what it means, in words a student knows.'));
      right.appendChild(editBox(row, 'def', 0, [row.def], ['What ' + row.word + ' means'], function (v) { saveRight(row, v[0]); }));
    } else {
      var p = el('p', 'v-text');
      add(p, el('span', 'v-tag', 'Right answer '), doc.createElement('br'), doc.createTextNode(row.def));
      add(right, p, add(el('div', 'v-tools'), editButton(row, 'def', 0, 'Edit the right answer for ' + row.word)));
    }
    panel.appendChild(right);
    // A word the word list does not have: its meaning can be looked up online, on a page of its own (the only one that may).
    if (row.own && !row.keptOwn) {
      // "again" only after a lookup: a meaning the teacher typed was not looked up (2026-11-13, teacher-journey pass).
      var look = el('a', 'btn btn-small', row.net ? 'Look it up online again' : 'Look it up online');
      var otherMissing = rows.filter(function (r) { return r.own && !r.def && r.key !== row.key; }).map(function (r) { return r.word; });
      look.href = LOOKUP_PAGE + '#word=' + encodeURIComponent(row.word) + (otherMissing.length ? '&more=' + encodeURIComponent(otherMissing.join(',')) : '');
      look.setAttribute('data-lookup', row.key);
      panel.appendChild(add(el('p', 'v-own'), look, el('span', 'hint', ' Opens a page that sends only this word to a free online dictionary, after you allow it.')));
    }
    // The word's other meanings: the school meaning first. The teacher never has to choose one.
    // 2026-11-28: a word whose own meaning is kept (row.keptOwn) also offers the word list's meanings, even just one.
    if (row.senses.length > 1 || (row.keptOwn && row.senses.length)) {
      var more = el('details', 'v-meanings');
      if (openMenus[row.key] || (editing && editing.key === row.key && editing.what === 'sense')) more.open = true;
      more.addEventListener('toggle', function () { if (more.open) openMenus[row.key] = true; else delete openMenus[row.key]; });
      more.appendChild(el('summary', '', row.keptOwn ? 'Use a meaning from the word list (' + count(row.senses.length, 'meaning') + ')' : 'Change meaning (' + row.senses.length + ' meanings)'));
      var group = el('div', 'radios radios-stack');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', 'Meaning of ' + row.word);
      row.senses.forEach(function (s, k) {
        var label = el('label', 'radio'), radio = el('input');
        radio.type = 'radio';
        radio.name = 'sense-' + row.key;
        radio.value = s.id;
        radio.checked = s.id === row.senseId;
        radio.addEventListener('change', function () {
          if (!radio.checked) return;
          var mine = wordEdit(row.key);
          mine.sense = s.id;
          if (row.keptOwn) { delete mine.def; delete mine.example; delete mine.pos; }
          editing = { key: row.key, what: 'sense', i: 0 };
          focusAfter = 'input[name="sense-' + row.key + '"][value="' + s.id.replace(/"/g, '') + '"]';
          changed(row.key);
        });
        var words = el('span', '');
        words.appendChild(doc.createTextNode((s.pos ? s.pos + ': ' : '') + s.def));
        if (k === 0) words.appendChild(el('span', 'radio-sub', 'The usual school meaning.' + (s.checked ? ' ' + 'AI-checked' + '.' : '')));
        else if (s.checked) words.appendChild(el('span', 'radio-sub', 'AI-checked' + '.'));
        add(label, radio, words);
        label.classList.toggle('is-on', radio.checked);
        group.appendChild(label);
      });
      more.appendChild(group);
      panel.appendChild(more);
    }
    // Edit choices: correct answer (locked) + 2 to 4 wrong answers with pick dropdown, swap, edit, remove, and add.
    if (row.def) {
      var minW = Number(builder.MIN_WRONG) || 2;
      var maxW = Number(builder.MAX_WRONG) || 4;
      var correctLock = el('p', 'v-correct-lock', 'Other answer choices');
      correctLock.setAttribute('data-correct-choice', row.key);
      panel.appendChild(correctLock);
      var list = el('ul', 'v-wrong');
      list.setAttribute('aria-label', 'Wrong answers for ' + row.word);
      row.wrong.forEach(function (c, i) {
        var item = el('li', 'v-line');
        if (isEditing(row, 'wrong', i)) {
          item.appendChild(editBox(row, 'wrong', i, [c.word, c.def], ['Wrong answer ' + (i + 1) + ': the word', 'Its meaning'], function (v) {
            var next = row.wrong.slice();
            var word = String(v[0] || '').replace(/\s+/g, ' ').trim().slice(0, 60), def = String(v[1] || '').replace(/\s+/g, ' ').trim().slice(0, 300);
            if (!word || !def) { focusAfter = ''; return; }
            next[i] = { id: '', word: word, def: def, from: 'teacher' };
            setWrong(row, next);
            editing = null;
            focusAfter = '[data-edit="' + row.key + '|wrong|' + i + '"]';
            changed(row.key);
          }));
        } else {
          var text = el('p', 'v-text');
          add(text, el('span', 'v-word', c.word), doc.createTextNode(c.def));
          var tools = el('div', 'v-tools');
          var otherKeys = Object.create(null);
          otherKeys[builder.keyOf(row.word)] = true;
          row.wrong.forEach(function (wItem, j) { if (j !== i) otherKeys[builder.keyOf(wItem.word)] = true; });
          var pickOpts = [c].concat((row.pool || []).filter(function (cand) {
            var k = builder.keyOf(cand.word);
            return k && k !== builder.keyOf(c.word) && !otherKeys[k];
          }));
          if (pickOpts.length > 1) {
            var pickSel = el('select', 'v-pick-wrong');
            pickSel.setAttribute('aria-label', 'Choose wrong answer ' + (i + 1) + ' for ' + row.word);
            pickSel.setAttribute('data-pick-wrong', row.key + '|' + i);
            pickOpts.forEach(function (cand, pi) {
              var opt = el('option', '', cand.word);
              opt.value = String(pi);
              if (pi === 0) opt.selected = true;
              pickSel.appendChild(opt);
            });
            pickSel.addEventListener('change', function () {
              var chosen = pickOpts[Number(pickSel.value)];
              if (!chosen) return;
              var list2 = row.wrong.slice();
              list2[i] = chosen;
              setWrong(row, list2);
              focusAfter = '[data-pick-wrong="' + row.key + '|' + i + '"]';
              changed(row.key);
            });
            tools.appendChild(pickSel);
          }
          var swap = button('Swap', 'btn-small', function () {
            var next = builder.swap(row, i);
            if (!next) return;
            var list2 = row.wrong.slice(); list2[i] = next;
            setWrong(row, list2);
            focusAfter = '[data-swap="' + row.key + '|' + i + '"]';
            changed(row.key);
          }, 'Swap wrong answer ' + (i + 1) + ' for ' + row.word);
          swap.setAttribute('data-swap', row.key + '|' + i);
          if (row.pool.length <= row.wrong.length) swap.disabled = true;
          add(tools, swap, editButton(row, 'wrong', i, 'Edit wrong answer ' + (i + 1) + ' for ' + row.word));
          var rmBtn = button('Remove', 'btn-small btn-text', function () {
            if (row.wrong.length <= minW) return;
            var list2 = row.wrong.slice();
            list2.splice(i, 1);
            setWrong(row, list2);
            focusAfter = '[data-row="' + row.key + '"] h3';
            changed(row.key);
          }, 'Remove wrong answer ' + (i + 1) + ' for ' + row.word);
          rmBtn.setAttribute('data-remove-wrong', row.key + '|' + i);
          if (row.wrong.length <= minW) rmBtn.disabled = true;
          tools.appendChild(rmBtn);
          add(item, text, tools);
        }
        if (row.problems[i]) item.appendChild(el('p', 'v-warn', row.problems[i]));
        list.appendChild(item);
      });
      panel.appendChild(list);
      if (row.wrong.length < maxW) {
        var usedKeys = Object.create(null);
        usedKeys[builder.keyOf(row.word)] = true;
        row.wrong.forEach(function (wItem) { usedKeys[builder.keyOf(wItem.word)] = true; });
        var nextCand = (row.pool || []).find(function (cand) { return !usedKeys[builder.keyOf(cand.word)]; }) || null;
        if (nextCand) {
          var addBtn = button('Add a choice', 'btn-small', function () {
            if (row.wrong.length >= maxW) return;
            var list2 = row.wrong.concat([nextCand]);
            setWrong(row, list2);
            focusAfter = '[data-row="' + row.key + '"] [data-add-wrong]';
            changed(row.key);
          }, 'Add another wrong choice for ' + row.word);
          addBtn.setAttribute('data-add-wrong', row.key);
          panel.appendChild(add(el('p', 'v-add-wrong'), addBtn));
        }
      }
      var reqWrong = row.customWrong ? minW : builder.WRONG;
      if (row.wrong.length < reqWrong) panel.appendChild(el('p', 'v-warn', 'There are not enough wrong answers for this word. Add more words to your list: their meanings can be used.'));
    }
    var mine = edits.words[row.key], theirs = row.senseId && edits.senses[row.senseId];
    if ((mine && (mine.sense || mine.wrong || mine.def || mine.example || mine.blank)) || (theirs && (theirs.def || theirs.example != null))) {
      var undo = button('Undo my changes to ' + row.word, 'btn-small btn-text', function () {
        delete edits.words[row.key];
        if (row.senseId) delete edits.senses[row.senseId];
        focusAfter = '[data-row="' + row.key + '"] h3';
        changed(row.key);
      });
      panel.appendChild(add(el('p', 'v-undo'), undo));
    }
    return box;
  }
  function rowMinWrong(r) {
    return r && r.customWrong ? (Number(builder.MIN_WRONG) || 2) : builder.WRONG;
  }
  function rowPriority(r) {
    if (r.problems.some(Boolean) || !r.def || r.wrong.length < rowMinWrong(r)) return 0;
    if ((!r.own && !r.checked) || (r.own && r.net && !r.net.changed)) return 1;
    return 2;
  }
  function drawRows() {
    var host = $('rows');
    // Several new words can need definitions at once. Saving one redraws every row.
    var drafts = Array.prototype.filter.call(host.querySelectorAll('.v-edit input, .v-edit textarea'), function (f) { return f.value !== f.defaultValue; });
    host.textContent = '';
    // Float rows needing a look and unchecked meanings to the top ("Read these first"), preserving list order within each group.
    var ordered = rows.map(function (row, idx) { return { row: row, prio: rowPriority(row), idx: idx }; })
      .sort(function (a, b) { return a.prio - b.prio || a.idx - b.idx; });
    ordered.forEach(function (entry) { host.appendChild(drawRow(entry.row, entry.idx, entry.prio)); });
    drafts.forEach(function (field) {
      var current = $(field.id);
      if (current && current.defaultValue === field.defaultValue) current.value = field.value;
    });
    var notYet = rows.filter(function (r) { return !r.own && !r.checked; }).length;
    var look = rows.filter(function (r) { return r.problems.some(Boolean) || !r.def || r.wrong.length < rowMinWrong(r); }).length;
    var parts = [capital(count(rows.length, 'word')) + '.'];
    if (notYet) parts.push(notYet + ' not checked yet.');
    if (look) parts.push(count(look, 'word needs', 'words need') + ' a look.');
    setText('rows-line', parts.join(' '));
    settleFocus();
  }
  function settleFocus() {
    if (!focusAfter) return;
    var target = null;
    try { target = doc.querySelector(focusAfter); } catch (_) { target = null; }
    focusAfter = '';
    if (target) { if (target.tagName === 'H3') target.tabIndex = -1; target.focus(); }
  }

  // ---------------------------------------------------------------------------
  // Step 3: what goes in the file, and the file
  // ---------------------------------------------------------------------------
  // Picture questions are offered when at least builder.MIN_PICTURES list words have a picture: with fewer, the
  // pictures to choose from would mostly be words the student has not met in this list.
  function hasCustomPictures() { return rows.some(function (r) { return !!(r && r.customPicture); }); }
  function picturesOffered() { return (!!symbols || !!state.diagrams || hasCustomPictures()) && typeof builder.pictureCount === 'function' && builder.pictureCount(rows).offered; }
  function typesNow() { return state.types.filter(function (id) { var t = builder.TYPES.filter(function (x) { return x.id === id; })[0]; return !!t && (!t.pictures || picturesOffered()) && (!t.practiceOnly || state.mode !== 'check'); }); }
  function drawTypes() {
    var host = $('types');
    host.textContent = '';
    var pics = (symbols || state.diagrams || hasCustomPictures()) && typeof builder.pictureCount === 'function' ? builder.pictureCount(rows) : null;
    builder.TYPES.forEach(function (t) {
      if (t.pictures && !pics) return;
      var label = el('label', 'choice'), box = el('input');
      box.type = 'checkbox';
      box.value = t.id;
      box.checked = state.types.indexOf(t.id) >= 0;
      box.setAttribute('data-type', t.id);
      var closed = (!!t.pictures && !pics.offered) || (!!t.practiceOnly && state.mode === 'check');
      if (closed) { box.disabled = true; box.checked = false; label.classList.add('is-off'); }
      box.addEventListener('change', function () {
        state.types = builder.TYPES.map(function (x) { return x.id; }).filter(function (id) { return id === t.id ? box.checked : state.types.indexOf(id) >= 0; });
        remember();
        label.classList.toggle('is-on', box.checked);
        syncMix();
        drawBlankRows();
        drawPictureRows();
        makeSoon(30);
      });
      var usable = rows.filter(function (r) { return !builder.rowStop(r, t.id); }).length;
      var note = t.id === 'blank' ? usable + ' of ' + count(rows.length, 'word') + ' have a sentence that works.'
        : !t.pictures ? usable + ' of ' + count(rows.length, 'word') + ' can be asked this way.'
        // 2026-11-13 (teacher-journey pass): "None of the 12 words" rather than "Only 0 of 12 words"; "1 word has".
        : closed ? (pics.withPicture ? 'Only ' + pics.withPicture + ' of ' + count(rows.length, 'word') + ' have a picture.' : 'None of the ' + rows.length + ' words has a picture.') + ' Picture questions need at least ' + pics.need + ', so that the other pictures are mostly words from your list.'
        : usable + ' of ' + count(rows.length, 'word') + ' can be asked this way. ' + capital(count(pics.withPicture, 'word')) + (pics.withPicture === 1 ? ' has' : ' have') + ' a picture.';
      add(label, box, el('span', 'choice-name', t.name), el('span', 'choice-line', t.line + (t.on ? '' : ' Off unless you choose it.') + (t.pictures ? ' Cannot be answered with a screen reader.' : '')),
        typeExampleText(t.id) ? el('span', 'choice-example', typeExampleText(t.id)) : null, el('span', 'choice-note', note));
      label.classList.toggle('is-on', box.checked);
      host.appendChild(label);
    });
  }
  var HOMOGRAPH_NOTE = 'This word has more than one meaning \u2014 double-check the picture or replace it.';
  var SKETCH_FALLBACK_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var SKETCH_SWATCHES = [
    { name: 'Black', hex: '#111111' },
    { name: 'Navy', hex: '#1d4ed8' },
    { name: 'Red', hex: '#b91c1c' },
    { name: 'Green', hex: '#15803d' }
  ];
  var SKETCH_BRUSHES = [
    { name: 'Thin', size: 4 },
    { name: 'Medium', size: 8 },
    { name: 'Thick', size: 16 }
  ];
  var vocabActiveSketchClose = null;
  function isHomographAutoPicture(row) {
    if (!row || !row.word) return false;
    var isSuppressed = !!(row.pictureOff || (edits && edits.words && edits.words[row.key] && edits.words[row.key].noPicture === true));
    if (isSuppressed || row.customPicture || (myPictures[row.key] && myPictures[row.key].dataUri)) return false;
    if (!row.picture) return false;
    if (matcher && typeof matcher.isHomograph === 'function') {
      try {
        if (matcher.isHomograph(row.word) || (row.base && matcher.isHomograph(row.base))) return true;
      } catch (_) {}
    }
    if (matcher && typeof matcher.matchWord === 'function') {
      try {
        var hit = matcher.matchWord({ word: row.word, lemma: row.base || '', definition: row.def || '' }, { symbols: symbols, readingSymbolsExt: extSymbols, semantic: semantic, preferDiagrams: !!state.diagrams });
        if (hit && hit.homograph) return true;
      } catch (_) {}
    }
    return false;
  }
  function makeHomographBadge(row) {
    if (!isHomographAutoPicture(row)) return null;
    var badge = el('span', 'chip-tag');
    badge.setAttribute('data-homograph-warn', 'true');
    badge.setAttribute('data-homograph-word', row.key);
    badge.title = HOMOGRAPH_NOTE;
    badge.appendChild(doc.createTextNode('Multiple meanings'));
    badge.appendChild(el('span', 'sr-only', ' \u2014 ' + HOMOGRAPH_NOTE));
    badge.style.backgroundColor = '#fef3c7';
    badge.style.borderColor = '#b45309';
    badge.style.color = '#78350f';
    return badge;
  }
  function saveCustomPicture(targetKey, rawUri, notePrefix) {
    var safe = typeof builder.validCustomDataUri === 'function'
      ? builder.validCustomDataUri(rawUri, art)
      : (/^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/]+=*$/i.test(String(rawUri || '')) ? String(rawUri) : '');
    if (!safe) {
      setText('custom-pic-said', 'Could not use that image. Choose a PNG, JPEG, GIF, WebP or SVG file.');
      return Promise.resolve(false);
    }
    var picObj = { dataUri: safe, credit: { own: true } };
    myPictures[targetKey] = { dataUri: safe, credit: { own: true } };
    if (edits.words[targetKey]) {
      delete edits.words[targetKey].customPicture;
      delete edits.words[targetKey].noPicture;
      delete edits.words[targetKey].noPictureLocal;
    }
    var row = rowOf(targetKey);
    var label = row ? row.word : targetKey;
    var persist = Promise.resolve();
    if (myWords) {
      try {
        if (typeof myWords.putMedia === 'function') {
          persist = Promise.resolve(myWords.putMedia(targetKey, { picture: picObj })).then(function () {
            if (myPictures[targetKey]) myPictures[targetKey].stored = true;
          }, function () {});
        } else if (typeof myWords.save === 'function') {
          persist = Promise.resolve(myWords.save({ word: targetKey, picture: picObj })).then(function () {
            if (myPictures[targetKey]) myPictures[targetKey].stored = true;
          }, function () {});
        } else if (typeof myWords.put === 'function') {
          var nwKey = typeof myWords.normalizeWord === 'function' ? myWords.normalizeWord(targetKey) : targetKey;
          if (nwKey) {
            persist = Promise.resolve(myWords.put(nwKey, { picture: picObj })).then(function () {
              if (myPictures[targetKey]) myPictures[targetKey].stored = true;
            }, function () {});
          }
        }
      } catch (_) {}
    }
    return persist.then(function () {
      setText('custom-pic-said', (notePrefix || 'Added picture for ') + label + '.');
      changed();
      return true;
    });
  }
  function exportSketchCanvasPng(canvas) {
    var uri = '';
    try {
      if (canvas && typeof canvas.toDataURL === 'function') uri = String(canvas.toDataURL('image/png') || '');
    } catch (_) { uri = ''; }
    if (!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/i.test(uri)) return SKETCH_FALLBACK_PNG;
    if (uri.length > 260000) {
      try {
        var small = doc.createElement('canvas');
        small.width = 256;
        small.height = 256;
        var sctx = small.getContext && small.getContext('2d');
        if (sctx) {
          sctx.fillStyle = '#ffffff';
          sctx.fillRect(0, 0, 256, 256);
          sctx.drawImage(canvas, 0, 0, 256, 256);
          var smaller = String(small.toDataURL('image/png') || '');
          if (/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/i.test(smaller)) uri = smaller;
        }
      } catch (_) {}
    }
    return uri;
  }
  function openPictureSketchModal(row, triggerEl) {
    if (!row) return;
    if (typeof vocabActiveSketchClose === 'function') vocabActiveSketchClose(false);
    var returnFocus = triggerEl || doc.activeElement;
    var word = row.word;
    var targetKey = row.key;
    var initialDataUri = row.customPicture || (myPictures[targetKey] && myPictures[targetKey].dataUri) || '';

    var backdrop = el('div', '');
    backdrop.setAttribute('data-pic-sketch-backdrop', 'true');
    backdrop.style.position = 'fixed';
    backdrop.style.inset = '0';
    backdrop.style.zIndex = '1000';
    backdrop.style.backgroundColor = 'rgba(15, 23, 42, 0.58)';
    backdrop.style.display = 'flex';
    backdrop.style.alignItems = 'center';
    backdrop.style.justifyContent = 'center';
    backdrop.style.padding = '1rem';
    backdrop.style.overflowY = 'auto';

    var dialog = el('div', 'sheet');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'vocab-sketch-title');
    dialog.setAttribute('data-pic-sketch-modal', 'true');
    dialog.setAttribute('data-sketch-word', targetKey);
    dialog.style.width = 'min(34rem, 100%)';
    dialog.style.maxHeight = '92vh';
    dialog.style.overflowY = 'auto';
    dialog.style.margin = '0';
    dialog.style.padding = '1.1rem';
    dialog.style.backgroundColor = 'var(--surface, #ffffff)';
    dialog.style.color = 'var(--ink, #0f172a)';
    dialog.style.borderRadius = '12px';
    dialog.style.border = '1px solid var(--line-strong, #64748b)';

    var head = el('div', 'row');
    head.style.display = 'flex';
    head.style.alignItems = 'center';
    head.style.justifyContent = 'space-between';
    head.style.gap = '0.5rem';
    var title = el('h2', '', 'Draw or crop picture: ' + word);
    title.id = 'vocab-sketch-title';
    title.tabIndex = -1;
    title.style.fontSize = '1.15rem';
    title.style.margin = '0';
    var closeBtn = el('button', 'btn btn-small', 'Close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('data-sketch-close', 'true');
    closeBtn.setAttribute('aria-label', 'Close picture studio');
    head.appendChild(title);
    head.appendChild(closeBtn);
    dialog.appendChild(head);

    var tabs = el('div', 'row');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Picture studio mode');
    tabs.style.display = 'flex';
    tabs.style.gap = '0.45rem';
    tabs.style.marginTop = '0.75rem';
    var drawTab = el('button', 'btn btn-small', 'Draw');
    drawTab.type = 'button';
    drawTab.id = 'vocab-sketch-tab-draw';
    drawTab.setAttribute('role', 'tab');
    drawTab.setAttribute('aria-selected', 'true');
    drawTab.setAttribute('aria-controls', 'vocab-sketch-panel-draw');
    drawTab.setAttribute('data-sketch-tab', 'draw');
    var cropTab = el('button', 'btn btn-small', 'Crop / Frame');
    cropTab.type = 'button';
    cropTab.id = 'vocab-sketch-tab-crop';
    cropTab.setAttribute('role', 'tab');
    cropTab.setAttribute('aria-selected', 'false');
    cropTab.setAttribute('aria-controls', 'vocab-sketch-panel-crop');
    cropTab.setAttribute('data-sketch-tab', 'crop');
    tabs.appendChild(drawTab);
    tabs.appendChild(cropTab);
    dialog.appendChild(tabs);

    var statusEl = el('p', 'hint', '');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('data-sketch-status', 'true');
    statusEl.style.marginTop = '0.5rem';
    statusEl.style.minHeight = '1.25rem';
    dialog.appendChild(statusEl);

    var drawPanel = el('div', '');
    drawPanel.id = 'vocab-sketch-panel-draw';
    drawPanel.setAttribute('role', 'tabpanel');
    drawPanel.setAttribute('aria-labelledby', 'vocab-sketch-tab-draw');
    drawPanel.setAttribute('data-sketch-panel', 'draw');

    var drawCanvas = doc.createElement('canvas');
    drawCanvas.width = 360;
    drawCanvas.height = 360;
    drawCanvas.setAttribute('data-sketch-canvas', 'draw');
    drawCanvas.setAttribute('aria-label', 'Drawing canvas for ' + word);
    drawCanvas.style.display = 'block';
    drawCanvas.style.width = '100%';
    drawCanvas.style.maxWidth = '360px';
    drawCanvas.style.aspectRatio = '1 / 1';
    drawCanvas.style.margin = '0.5rem auto';
    drawCanvas.style.backgroundColor = '#ffffff';
    drawCanvas.style.border = '2px solid #0f172a';
    drawCanvas.style.borderRadius = '8px';
    drawCanvas.style.touchAction = 'none';
    drawCanvas.style.cursor = 'crosshair';
    drawPanel.appendChild(drawCanvas);

    var strokes = [], activeStroke = null;
    var activeColor = SKETCH_SWATCHES[0].hex, activeSize = 8, activeTool = 'pen';
    var getCtx = function (c) {
      try { return c && typeof c.getContext === 'function' ? c.getContext('2d') : null; } catch (_) { return null; }
    };
    var paintStroke = function (ctx, s) {
      if (!ctx || !s || !s.points || !s.points.length) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = s.tool === 'eraser' ? '#ffffff' : s.color;
      ctx.fillStyle = s.tool === 'eraser' ? '#ffffff' : s.color;
      ctx.lineWidth = s.tool === 'eraser' ? Math.max(s.size * 1.8, 12) : s.size;
      if (s.points.length === 1) {
        ctx.beginPath();
        ctx.arc(s.points[0].x, s.points[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (var i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i].x, s.points[i].y);
        ctx.stroke();
      }
      ctx.restore();
    };
    var redrawCanvas = function () {
      var ctx = getCtx(drawCanvas);
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 360, 360);
        for (var i = 0; i < strokes.length; i++) paintStroke(ctx, strokes[i]);
        if (activeStroke) paintStroke(ctx, activeStroke);
      }
      undoBtn.disabled = strokes.length === 0;
      undoBtn.setAttribute('data-stroke-count', String(strokes.length));
      drawCanvas.setAttribute('data-stroke-count', String(strokes.length));
    };
    var canvasPoint = function (canvas, ev) {
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: 360, height: 360 };
      var rw = rect.width > 0 ? rect.width : 360;
      var rh = rect.height > 0 ? rect.height : 360;
      var cx = typeof ev.clientX === 'number' ? ev.clientX : 0;
      var cy = typeof ev.clientY === 'number' ? ev.clientY : 0;
      return {
        x: Math.max(0, Math.min(360, ((cx - (rect.left || 0)) / rw) * 360)),
        y: Math.max(0, Math.min(360, ((cy - (rect.top || 0)) / rh) * 360))
      };
    };
    var beginDraw = function (ev) {
      if (ev.type === 'mousedown' && activeStroke) return;
      activeStroke = { tool: activeTool, color: activeColor, size: activeSize, points: [canvasPoint(drawCanvas, ev)] };
      redrawCanvas();
    };
    var moveDraw = function (ev) {
      if (!activeStroke) return;
      activeStroke.points.push(canvasPoint(drawCanvas, ev));
      redrawCanvas();
    };
    var endDraw = function () {
      if (!activeStroke) return;
      strokes.push(activeStroke);
      activeStroke = null;
      redrawCanvas();
    };
    drawCanvas.addEventListener('pointerdown', beginDraw);
    drawCanvas.addEventListener('pointermove', moveDraw);
    drawCanvas.addEventListener('pointerup', endDraw);
    drawCanvas.addEventListener('pointercancel', endDraw);
    drawCanvas.addEventListener('mousedown', beginDraw);
    drawCanvas.addEventListener('mousemove', moveDraw);
    drawCanvas.addEventListener('mouseup', endDraw);

    var toolRow = el('div', 'row');
    toolRow.style.display = 'flex';
    toolRow.style.flexWrap = 'wrap';
    toolRow.style.gap = '0.4rem';
    toolRow.style.marginTop = '0.5rem';
    toolRow.style.alignItems = 'center';

    var swatchBtns = [];
    var eraserBtn = el('button', 'btn btn-small', 'Eraser');
    eraserBtn.type = 'button';
    eraserBtn.setAttribute('data-sketch-eraser', 'true');
    eraserBtn.setAttribute('aria-pressed', 'false');

    var syncToolButtons = function () {
      swatchBtns.forEach(function (sb) {
        var on = activeTool === 'pen' && sb.getAttribute('data-sketch-color') === activeColor;
        sb.setAttribute('aria-pressed', on ? 'true' : 'false');
        sb.style.outline = on ? '3px solid var(--accent, #3730a3)' : '';
      });
      eraserBtn.setAttribute('aria-pressed', activeTool === 'eraser' ? 'true' : 'false');
    };
    SKETCH_SWATCHES.forEach(function (sw) {
      var b = el('button', 'btn btn-small', sw.name);
      b.type = 'button';
      b.setAttribute('data-sketch-color', sw.hex);
      b.setAttribute('aria-label', 'Ink color ' + sw.name);
      b.style.borderLeftWidth = '8px';
      b.style.borderLeftStyle = 'solid';
      b.style.borderLeftColor = sw.hex;
      b.addEventListener('click', function () {
        activeColor = sw.hex;
        activeTool = 'pen';
        syncToolButtons();
        statusEl.textContent = 'Ink color: ' + sw.name + '.';
      });
      swatchBtns.push(b);
      toolRow.appendChild(b);
    });
    eraserBtn.addEventListener('click', function () {
      activeTool = 'eraser';
      syncToolButtons();
      statusEl.textContent = 'Eraser selected.';
    });
    toolRow.appendChild(eraserBtn);
    drawPanel.appendChild(toolRow);

    var brushRow = el('div', 'row');
    brushRow.style.display = 'flex';
    brushRow.style.flexWrap = 'wrap';
    brushRow.style.gap = '0.4rem';
    brushRow.style.marginTop = '0.45rem';
    brushRow.style.alignItems = 'center';
    var brushBtns = [];
    var syncBrushButtons = function () {
      brushBtns.forEach(function (bb) {
        var on = Number(bb.getAttribute('data-sketch-size')) === activeSize;
        bb.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    };
    SKETCH_BRUSHES.forEach(function (br) {
      var b = el('button', 'btn btn-small', br.name);
      b.type = 'button';
      b.setAttribute('data-sketch-size', String(br.size));
      b.setAttribute('aria-label', 'Brush size ' + br.name);
      b.addEventListener('click', function () {
        activeSize = br.size;
        syncBrushButtons();
        statusEl.textContent = 'Brush size: ' + br.name + '.';
      });
      brushBtns.push(b);
      brushRow.appendChild(b);
    });
    var undoBtn = el('button', 'btn btn-small', 'Undo');
    undoBtn.type = 'button';
    undoBtn.setAttribute('data-sketch-undo', 'true');
    undoBtn.disabled = true;
    undoBtn.addEventListener('click', function () {
      if (!strokes.length) return;
      strokes.pop();
      redrawCanvas();
      statusEl.textContent = 'Undid last stroke.';
    });
    var clearBtn = el('button', 'btn btn-small', 'Clear');
    clearBtn.type = 'button';
    clearBtn.setAttribute('data-sketch-clear', 'true');
    clearBtn.addEventListener('click', function () {
      strokes = [];
      activeStroke = null;
      redrawCanvas();
      statusEl.textContent = 'Canvas cleared.';
    });
    brushRow.appendChild(undoBtn);
    brushRow.appendChild(clearBtn);
    drawPanel.appendChild(brushRow);

    var drawActions = el('div', 'row');
    drawActions.style.display = 'flex';
    drawActions.style.justifyContent = 'flex-end';
    drawActions.style.gap = '0.5rem';
    drawActions.style.marginTop = '0.75rem';
    var saveDrawBtn = el('button', 'btn btn-primary btn-small', 'Save picture');
    saveDrawBtn.type = 'button';
    saveDrawBtn.setAttribute('data-sketch-save-draw', 'true');
    saveDrawBtn.addEventListener('click', function () {
      var uri = exportSketchCanvasPng(drawCanvas);
      saveCustomPicture(targetKey, uri, 'Saved drawing for ').then(function () {
        closeModal(true);
      });
    });
    drawActions.appendChild(saveDrawBtn);
    drawPanel.appendChild(drawActions);
    dialog.appendChild(drawPanel);

    var cropPanel = el('div', '');
    cropPanel.id = 'vocab-sketch-panel-crop';
    cropPanel.setAttribute('role', 'tabpanel');
    cropPanel.setAttribute('aria-labelledby', 'vocab-sketch-tab-crop');
    cropPanel.setAttribute('data-sketch-panel', 'crop');
    cropPanel.hidden = true;

    var cropCanvas = doc.createElement('canvas');
    cropCanvas.width = 360;
    cropCanvas.height = 360;
    cropCanvas.setAttribute('data-sketch-canvas', 'crop');
    cropCanvas.setAttribute('aria-label', 'Crop preview canvas for ' + word);
    cropCanvas.style.display = 'block';
    cropCanvas.style.width = '100%';
    cropCanvas.style.maxWidth = '360px';
    cropCanvas.style.aspectRatio = '1 / 1';
    cropCanvas.style.margin = '0.5rem auto';
    cropCanvas.style.backgroundColor = '#ffffff';
    cropCanvas.style.border = '2px solid #0f172a';
    cropCanvas.style.borderRadius = '8px';
    cropCanvas.style.touchAction = 'none';
    cropCanvas.style.cursor = 'grab';
    cropPanel.appendChild(cropCanvas);

    var cropImg = null, cropLoaded = false, cropZoom = 1, cropPanX = 0, cropPanY = 0, cropDrag = null;
    var cropFile = doc.createElement('input');
    cropFile.type = 'file';
    cropFile.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml';
    cropFile.hidden = true;
    cropFile.setAttribute('data-sketch-crop-file', 'true');
    cropFile.setAttribute('aria-label', 'Choose an image to crop for ' + word);
    var cropPickRow = el('div', 'row');
    cropPickRow.style.display = 'flex';
    cropPickRow.style.flexWrap = 'wrap';
    cropPickRow.style.gap = '0.45rem';
    cropPickRow.style.alignItems = 'center';
    var cropPickBtn = el('button', 'btn btn-small', 'Choose image file');
    cropPickBtn.type = 'button';
    cropPickBtn.setAttribute('data-sketch-crop-pick', 'true');
    cropPickBtn.addEventListener('click', function () { cropFile.value = ''; cropFile.click(); });
    var cropResetBtn = el('button', 'btn btn-small', 'Reset frame');
    cropResetBtn.type = 'button';
    cropResetBtn.setAttribute('data-sketch-crop-reset', 'true');
    cropPickRow.appendChild(cropPickBtn);
    cropPickRow.appendChild(cropResetBtn);
    cropPickRow.appendChild(cropFile);
    cropPanel.appendChild(cropPickRow);

    var makeRange = function (id, labelText, min, max, stepVal, initVal, attr) {
      var wrap = el('div', 'field');
      wrap.style.marginTop = '0.45rem';
      var lbl = el('label', '', labelText + ' ');
      lbl.htmlFor = id;
      var readout = el('span', 'hint', '');
      lbl.appendChild(readout);
      var inp = doc.createElement('input');
      inp.type = 'range';
      inp.id = id;
      inp.min = String(min);
      inp.max = String(max);
      inp.step = String(stepVal);
      inp.value = String(initVal);
      inp.setAttribute(attr, 'true');
      inp.style.width = '100%';
      wrap.appendChild(lbl);
      wrap.appendChild(inp);
      return { wrap: wrap, input: inp, readout: readout };
    };
    var zoomCtl = makeRange('vocab-sketch-zoom', 'Zoom', 1, 3, 0.05, 1, 'data-sketch-zoom');
    var panXCtl = makeRange('vocab-sketch-pan-x', 'Pan X', -100, 100, 1, 0, 'data-sketch-pan-x');
    var panYCtl = makeRange('vocab-sketch-pan-y', 'Pan Y', -100, 100, 1, 0, 'data-sketch-pan-y');
    cropPanel.appendChild(zoomCtl.wrap);
    cropPanel.appendChild(panXCtl.wrap);
    cropPanel.appendChild(panYCtl.wrap);

    var renderCropCanvas = function () {
      zoomCtl.readout.textContent = cropZoom.toFixed(1) + '\u00d7';
      panXCtl.readout.textContent = String(Math.round(cropPanX));
      panYCtl.readout.textContent = String(Math.round(cropPanY));
      cropCanvas.setAttribute('data-zoom', cropZoom.toFixed(2));
      cropCanvas.setAttribute('data-pan-x', String(Math.round(cropPanX)));
      cropCanvas.setAttribute('data-pan-y', String(Math.round(cropPanY)));
      var ctx = getCtx(cropCanvas);
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 360, 360);
      if (cropImg && (cropImg.naturalWidth || cropImg.width) > 0 && (cropImg.naturalHeight || cropImg.height) > 0) {
        var iw = cropImg.naturalWidth || cropImg.width;
        var ih = cropImg.naturalHeight || cropImg.height;
        var baseScale = Math.min(360 / iw, 360 / ih);
        var dw = iw * baseScale * cropZoom;
        var dh = ih * baseScale * cropZoom;
        var dx = (360 - dw) / 2 + (cropPanX / 100) * 180;
        var dy = (360 - dh) / 2 + (cropPanY / 100) * 180;
        ctx.drawImage(cropImg, dx, dy, dw, dh);
      }
    };
    var loadCropUri = function (uri) {
      if (!uri || String(uri).slice(0, 11).toLowerCase() !== 'data:image/') return;
      cropLoaded = true;
      cropCanvas.setAttribute('data-crop-loaded', 'true');
      if (typeof window.Image === 'function') {
        var img = new window.Image();
        img.onload = function () { cropImg = img; renderCropCanvas(); };
        img.src = uri;
      }
      renderCropCanvas();
      statusEl.textContent = 'Image ready to frame and crop.';
    };
    cropFile.addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (!file) return;
      if (typeof file.size === 'number' && file.size > 12 * 1024 * 1024) {
        statusEl.textContent = 'That image file is over 12 MB. Choose a smaller photo.';
        return;
      }
      if (typeof FileReader !== 'function') {
        statusEl.textContent = 'This browser cannot read local image files.';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () { loadCropUri(String(reader.result || '')); };
      reader.onerror = function () { statusEl.textContent = 'Could not read that image file.'; };
      reader.readAsDataURL(file);
    });
    zoomCtl.input.addEventListener('input', function () {
      cropZoom = Math.max(1, Math.min(3, Number(this.value) || 1));
      renderCropCanvas();
    });
    panXCtl.input.addEventListener('input', function () {
      cropPanX = Math.max(-100, Math.min(100, Number(this.value) || 0));
      renderCropCanvas();
    });
    panYCtl.input.addEventListener('input', function () {
      cropPanY = Math.max(-100, Math.min(100, Number(this.value) || 0));
      renderCropCanvas();
    });
    cropResetBtn.addEventListener('click', function () {
      cropZoom = 1; cropPanX = 0; cropPanY = 0;
      zoomCtl.input.value = '1';
      panXCtl.input.value = '0';
      panYCtl.input.value = '0';
      renderCropCanvas();
      statusEl.textContent = 'Frame reset.';
    });
    var beginCropDrag = function (ev) {
      if (ev.type === 'mousedown' && cropDrag) return;
      cropDrag = { x: typeof ev.clientX === 'number' ? ev.clientX : 0, y: typeof ev.clientY === 'number' ? ev.clientY : 0, px: cropPanX, py: cropPanY };
    };
    var moveCropDrag = function (ev) {
      if (!cropDrag) return;
      var cx = typeof ev.clientX === 'number' ? ev.clientX : cropDrag.x;
      var cy = typeof ev.clientY === 'number' ? ev.clientY : cropDrag.y;
      cropPanX = Math.max(-100, Math.min(100, Math.round(cropDrag.px + (cx - cropDrag.x) * 0.5)));
      cropPanY = Math.max(-100, Math.min(100, Math.round(cropDrag.py + (cy - cropDrag.y) * 0.5)));
      panXCtl.input.value = String(cropPanX);
      panYCtl.input.value = String(cropPanY);
      renderCropCanvas();
    };
    var endCropDrag = function () { cropDrag = null; };
    cropCanvas.addEventListener('pointerdown', beginCropDrag);
    cropCanvas.addEventListener('pointermove', moveCropDrag);
    cropCanvas.addEventListener('pointerup', endCropDrag);
    cropCanvas.addEventListener('pointercancel', endCropDrag);
    cropCanvas.addEventListener('mousedown', beginCropDrag);
    cropCanvas.addEventListener('mousemove', moveCropDrag);
    cropCanvas.addEventListener('mouseup', endCropDrag);

    var cropActions = el('div', 'row');
    cropActions.style.display = 'flex';
    cropActions.style.justifyContent = 'flex-end';
    cropActions.style.gap = '0.5rem';
    cropActions.style.marginTop = '0.75rem';
    var saveCropBtn = el('button', 'btn btn-primary btn-small', 'Save cropped square');
    saveCropBtn.type = 'button';
    saveCropBtn.setAttribute('data-sketch-save-crop', 'true');
    saveCropBtn.addEventListener('click', function () {
      if (!cropLoaded) {
        statusEl.textContent = 'Choose an image first to crop and save.';
        return;
      }
      renderCropCanvas();
      var uri = exportSketchCanvasPng(cropCanvas);
      saveCustomPicture(targetKey, uri, 'Saved cropped picture for ').then(function () {
        closeModal(true);
      });
    });
    cropActions.appendChild(saveCropBtn);
    cropPanel.appendChild(cropActions);
    dialog.appendChild(cropPanel);

    var selectTab = function (which) {
      var isDraw = which !== 'crop';
      drawTab.setAttribute('aria-selected', isDraw ? 'true' : 'false');
      cropTab.setAttribute('aria-selected', isDraw ? 'false' : 'true');
      drawPanel.hidden = !isDraw;
      cropPanel.hidden = isDraw;
      if (!isDraw) renderCropCanvas();
    };
    drawTab.addEventListener('click', function () { selectTab('draw'); });
    cropTab.addEventListener('click', function () { selectTab('crop'); });

    var onKeyDown = function (ev) {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Escape') {
        if (ev.repeat) return;
        ev.preventDefault();
        closeModal(true);
        return;
      }
      if (ev.key === 'Tab') {
        var focusable = Array.prototype.filter.call(dialog.querySelectorAll('button:not([disabled]), input:not([hidden]):not([disabled]), [tabindex="0"]'), function (n) {
          return !n.closest('[hidden]');
        });
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (ev.shiftKey && doc.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && doc.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    };
    var closeModal = function (restoreFocus) {
      doc.removeEventListener('keydown', onKeyDown);
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      if (vocabActiveSketchClose === closeModal) vocabActiveSketchClose = null;
      if (restoreFocus && returnFocus && typeof returnFocus.focus === 'function' && doc.body && doc.body.contains(returnFocus)) {
        returnFocus.focus();
      }
    };
    vocabActiveSketchClose = closeModal;
    closeBtn.addEventListener('click', function () { closeModal(true); });
    backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) closeModal(true); });
    doc.addEventListener('keydown', onKeyDown);

    backdrop.appendChild(dialog);
    if (doc.body) doc.body.appendChild(backdrop);
    syncToolButtons();
    syncBrushButtons();
    redrawCanvas();
    if (initialDataUri) loadCropUri(initialDataUri);
    else renderCropCanvas();
    title.focus();
  }
  function makeSketchButton(row) {
    var b = button('Draw / Crop', 'btn-small', function () {
      openPictureSketchModal(row, b);
    }, 'Draw or crop picture for ' + row.word);
    b.setAttribute('data-pic-sketch', 'true');
    b.setAttribute('data-pic-sketch-word', row.key);
    return b;
  }
  function drawCustomPicRows() {
    var host = $('custom-pic-rows');
    if (!host) return;
    host.textContent = '';
    var persistPic = function (key, patch) {
      if (!myWords) return;
      try {
        if (typeof myWords.save === 'function') {
          Promise.resolve(myWords.save({ word: key, picture: patch })).catch(function () {});
        } else if (typeof myWords.putMedia === 'function') {
          Promise.resolve(myWords.putMedia(key, { picture: patch })).catch(function () {});
        } else if (typeof myWords.put === 'function') {
          var nwKey = typeof myWords.normalizeWord === 'function' ? myWords.normalizeWord(key) : key;
          if (nwKey) Promise.resolve(myWords.put(nwKey, { picture: patch })).catch(function () {});
        }
      } catch (_) {}
    };
    rows.forEach(function (row) {
      var box = el('div', 'v-row');
      box.setAttribute('data-custom-pic-row', row.key);
      var line = el('div', 'v-line');
      var isSuppressed = !!(row.pictureOff || (edits.words[row.key] && edits.words[row.key].noPicture === true));
      var status = row.customPicture ? 'Your picture is set.'
        : isSuppressed ? 'Picture removed.'
        : row.pictureSource === 'diagram' ? 'School concept diagram.'
        : row.picture ? 'Picture from the picture set.'
        : 'No picture yet.';
      var tools = el('div', 'v-tools');
      var chooseBtn = button(row.customPicture ? 'Change picture' : 'Choose a picture', 'btn-small', function () {
        pendingPicWord = row.key;
        var inp = $('f-custom-pic');
        if (inp) { inp.value = ''; inp.click(); }
      }, (row.customPicture ? 'Change picture for ' : 'Choose a picture for ') + row.word);
      chooseBtn.setAttribute('data-choose-pic', row.key);
      tools.appendChild(chooseBtn);
      tools.appendChild(makeSketchButton(row));
      var nw = myWords && typeof myWords.normalizeWord === 'function' ? myWords.normalizeWord(row.word) : '';
      if (nw) {
        var findLink = el('a', 'btn btn-small', 'Find a picture');
        findLink.href = PICTURES_PAGE + '#word=' + encodeURIComponent(nw) + '&from=vocab';
        findLink.target = '_blank';
        findLink.rel = 'noopener';
        findLink.setAttribute('data-find-pic', row.key);
        findLink.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
        tools.appendChild(findLink);
      }
      if (row.customPicture) {
        var rmBtn = button('Remove my picture', 'btn-small', function () {
          delete myPictures[row.key];
          if (edits.words[row.key]) delete edits.words[row.key].customPicture;
          persistPic(row.key, null);
          setText('custom-pic-said', 'Removed your picture for ' + row.word + '.');
          changed();
        }, 'Remove my picture for ' + row.word);
        rmBtn.setAttribute('data-remove-pic', row.key);
        tools.appendChild(rmBtn);
      } else if (row.picture && !isSuppressed) {
        var hideBtn = button('Remove picture', 'btn-small', function () {
          delete myPictures[row.key];
          var weHide = wordEdit(row.key);
          weHide.noPicture = true;
          delete weHide.noPictureLocal;
          persistPic(row.key, { none: true });
          setText('custom-pic-said', 'Removed picture for ' + row.word + '.');
          changed();
        }, 'Remove picture for ' + row.word);
        hideBtn.setAttribute('data-hide-pic', row.key);
        tools.appendChild(hideBtn);
      } else if (isSuppressed) {
        var restoreBtn = button('Restore picture', 'btn-small', function () {
          var wasLocalHide = !!(edits.words[row.key] && edits.words[row.key].noPictureLocal === true);
          if (edits.words[row.key]) {
            delete edits.words[row.key].noPicture;
            edits.words[row.key].noPictureLocal = false;
          }
          if (!wasLocalHide) persistPic(row.key, null);
          setText('custom-pic-said', 'Restored picture for ' + row.word + '.');
          changed();
        }, 'Restore picture for ' + row.word);
        restoreBtn.setAttribute('data-restore-pic', row.key);
        tools.appendChild(restoreBtn);
      }
      add(line, add(el('p', 'v-text'), el('span', 'v-word', row.word), makeHomographBadge(row), doc.createTextNode(' \u2014 ' + status)), tools);
      box.appendChild(line);
      host.appendChild(box);
    });
    syncVocabMissingPicturesLink();
  }
  // The picture questions, to look at before the file is made: each word with its picture and the 3 others, and a box to
  // leave a word out (a picture can show another meaning of the word: a bat for baseball, not the animal).
  function drawPictureRows() {
    var on = typesNow().some(function (id) { return id === 'picture' || id === 'picword'; });
    show('picture-panel', on);
    var host = $('picture-rows');
    if (!host) return;
    host.textContent = '';
    if (!on) return;
    var needsSymbols = rows.some(function (r) { return r.picture && r.pictureSource === 'symbol'; });
    if (pictureState !== 'ready') {
      if (pictureState !== 'failed' && symbols && needsSymbols) {
        setText('picture-line', 'Getting the pictures' + (symbols.bytes > 0 ? ', about ' + fileSize(symbols.bytes) : '') + '. They come from this site, the same files whatever words you type.');
        getPictures();
        return;
      }
      if (pictureState === 'failed' && !state.diagrams && !hasCustomPictures()) {
        setText('picture-line', 'The pictures could not be downloaded. Check the connection, then load the page again.');
        getPictures();
        return;
      }
      setText('picture-line', pictureState === 'failed' && needsSymbols
        ? 'The everyday picture set could not be downloaded. Using school concept diagrams and your own pictures.'
        : '');
    } else {
      setText('picture-line', '');
    }
    var thumb = function (word, main) {
      var r = rowOf(builder.keyOf(word));
      var src = '';
      if (r && r.customPicture) {
        src = r.customPicture;
      } else {
        var got = null;
        if (pictureState === 'ready') {
          got = getSymbolEntry(word) || (r && r.pictureLookupWord ? getSymbolEntry(r.pictureLookupWord) : null);
        }
        if (got && typeof got.svg === 'string' && !(art && art.svgRefusal(got.svg))) {
          src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(got.svg)));
        } else {
          var dSvg = (r && r.diagramSvg) || '';
          if (!dSvg && state.diagrams && matcher && typeof matcher.getDiagram === 'function') {
            try {
              var dg = matcher.getDiagram(word, (r && r.base) || '', word);
              if (!dg && typeof matcher.matchWord === 'function') {
                var dm = matcher.matchWord({ word: word, lemma: (r && r.base) || '', definition: (r && r.def) || '' }, { symbols: symbols, readingSymbolsExt: extSymbols, semantic: semantic, preferDiagrams: true });
                if (dm && dm.svg) dg = dm;
              }
              if (dg && dg.svg) dSvg = dg.svg;
            } catch (_) { dSvg = ''; }
          }
          if (dSvg && !(art && art.svgRefusal(dSvg))) {
            src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(dSvg)));
          }
        }
      }
      var fig = el('figure', main ? 'v-pic v-pic-main' : 'v-pic');
      if (src) {
        var img = el('img');
        img.src = src;
        img.alt = '';
        img.width = 64; img.height = 64;
        fig.appendChild(img);
      }
      fig.appendChild(el('figcaption', '', word));
      return fig;
    };
    rows.forEach(function (row) {
      if (!row.picture && !row.pictureOff) return;
      var box = el('div', 'v-row');
      box.setAttribute('data-picture-row', row.key);
      box.appendChild(add(el('div', 'v-head'), el('h3', '', row.word), makeHomographBadge(row), makeSketchButton(row)));
      if (row.picture) {
        var strip = el('div', 'v-pics');
        strip.appendChild(thumb(row.word, true));
        row.pictureWrong.forEach(function (c) { strip.appendChild(thumb(c.word, false)); });
        box.appendChild(strip);
        var why = builder.rowStop(row, 'picture');
        if (why) box.appendChild(el('p', 'v-out', 'Left out: ' + why.charAt(0).toLowerCase() + why.slice(1)));
      }
      var leave = el('label', 'radio'), omit = el('input');
      omit.type = 'checkbox';
      omit.checked = row.pictureOff;
      omit.setAttribute('data-no-picture', row.key);
      omit.addEventListener('change', function () {
        var w = wordEdit(row.key);
        if (omit.checked) { w.noPicture = true; w.noPictureLocal = true; }
        else { delete w.noPicture; w.noPictureLocal = false; }
        focusAfter = '[data-no-picture="' + row.key + '"]';
        changed(row.key);
      });
      add(leave, omit, el('span', '', 'Leave ' + row.word + ' out of the picture questions'));
      box.appendChild(leave);
      host.appendChild(box);
    });
    var none = rows.filter(function (r) { return !r.picture && !r.pictureOff; }).map(function (r) { return r.word; });
    if (none.length) host.appendChild(el('p', 'v-out', 'No picture in the picture set: ' + none.join(', ') + '.'));
    syncVocabMissingPicturesLink();
    settleFocus();
  }
  function loadExtSymbols() {
    if (!extSymbols) return Promise.resolve(false);
    if (typeof extSymbols.ready === 'function' && extSymbols.ready()) return Promise.resolve(true);
    if (media && typeof media.extPictures === 'function') {
      return media.extPictures(extSymbols).then(function (ok) { return !!ok; }, function () { return false; });
    }
    if (typeof extSymbols.load === 'function') {
      return extSymbols.load().then(function (ok) { return !!ok; }, function () { return false; });
    }
    return Promise.resolve(false);
  }
  function getPictures() {
    if (!media || !symbols || pictureState === 'loading' || pictureState === 'ready') return;
    pictureState = 'loading';
    Promise.all([media.pictures(symbols), loadExtSymbols()]).then(function (res) {
      pictureState = res[0] ? 'ready' : 'failed';
      if (pictureState === 'ready') redraft();
      if (step === 3) { drawStep3(); makeSoon(30); }
    }, function () {
      pictureState = 'failed';
      if (step === 3) { drawPictureRows(); makeSoon(30); }
    });
  }
  var blankLeftOpen = false;
  function drawBlankRows() {
    var on = state.types.indexOf('blank') >= 0;
    show('blank-panel', on);
    var host = $('blank-rows');
    host.textContent = '';
    if (!on) return;
    // Words that cannot be asked this way go in a fold under the others (2026-11-16): their reasons ("needs 3 other
    // verbs from your list") were mixed in with the sentences to check. The fold keeps Edit, so a sentence can be fixed.
    var left = rows.filter(function (row) { return !row.def || !!row.blank.why; });
    var fold = null, foldBody = null;
    if (left.length) {
      fold = el('details', 'why v-left');
      fold.id = 'blank-left';
      fold.open = blankLeftOpen || left.length === rows.length || left.some(function (row) { return isEditing(row, 'example', 0); });
      fold.appendChild(el('summary', '', left.length === rows.length ? 'None of your words can be asked this way yet. See why.'
        : capital(count(left.length, 'word')) + (left.length === 1 ? ' is' : ' are') + ' left out of Fill the blank. See why.'));
      fold.addEventListener('toggle', function () { blankLeftOpen = fold.open; });
      foldBody = fold.appendChild(el('div', 'v-rows'));
    }
    rows.forEach(function (row) {
      var box = el('div', 'v-row');
      box.setAttribute('data-blank-row', row.key);
      box.appendChild(add(el('div', 'v-head'), el('h3', '', row.word)));
      var line = el('div', 'v-line');
      if (isEditing(row, 'example', 0)) {
        line.appendChild(editBox(row, 'example', 0, [row.example], ['A sentence with the word ' + row.word + ' in it'], function (v) { saveExample(row, v[0]); }));
      } else {
        add(line, el('p', 'v-text', row.blank.ask || row.example || 'No sentence.'), add(el('div', 'v-tools'), editButton(row, 'example', 0, 'Edit the sentence for ' + row.word)));
      }
      box.appendChild(line);
      // The sentence has another form of the word ("predators"): that form is the answer, and the wrong words are written the same way. 2026-11-13.
      if (row.blank.ask && row.blank.answer && builder.keyOf(row.blank.answer) !== row.key) box.appendChild(el('p', 'v-out', 'The sentence has ' + row.blank.answer + ', so the answer is ' + row.blank.answer + (row.blank.why ? '.' : ', and the wrong words are written the same way.')));
      if (!row.def) box.appendChild(el('p', 'v-out', 'Left out: it has no meaning yet (step 2).'));
      else if (row.blank.why) box.appendChild(el('p', 'v-out', 'Left out: ' + row.blank.why.charAt(0).toLowerCase() + row.blank.why.slice(1)));
      else {
        var list = el('ul', 'v-wrong');
        list.setAttribute('aria-label', 'Wrong answers in the sentence for ' + row.word);
        row.blank.wrong.forEach(function (w, i) {
          var item = el('li', 'v-line');
          var swap = button('Swap', 'btn-small', function () {
            var next = builder.swap(row, i, 'blank');
            if (!next) return;
            var words = row.blank.wrong.slice(); words[i] = next;
            var e = wordEdit(row.key);
            e.blank = words; e.blankFor = row.senseId + '|' + row.blank.ask;
            focusAfter = '[data-blank-swap="' + row.key + '|' + i + '"]';
            changed(row.key);
          }, 'Swap wrong word ' + (i + 1) + ' for ' + row.word);
          swap.setAttribute('data-blank-swap', row.key + '|' + i);
          if (row.blank.pool.length <= builder.WRONG) swap.disabled = true;
          add(item, add(el('p', 'v-text'), el('span', 'v-word', w)), add(el('div', 'v-tools'), swap));
          if (row.blank.problems[i]) item.appendChild(el('p', 'v-warn', row.blank.problems[i]));
          list.appendChild(item);
        });
        box.appendChild(list);
      }
      (left.indexOf(row) >= 0 ? foldBody : host).appendChild(box);
    });
    if (fold) host.appendChild(fold);
    drawBlankKokoroCallout();
    settleFocus();
  }
  function drawMoreSummary() {
    var parts = [];
    var readOn = effectiveReadAloud();
    if (state.mode === 'check') {
      if (!readOn) parts.push('Read aloud: off in Check mode');
      else parts.push(state.voices ? 'Read aloud accommodation + recordings' : 'Read aloud accommodation: device voice only');
    } else if (!readOn) parts.push('Read aloud: off');
    else parts.push(state.voices ? 'Read aloud + recordings' : 'Read aloud: device voice only');
    if (state.mode !== 'check' && state.repeatMissed) parts.push('repeat missed');
    if (state.mode !== 'check' && state.teachMissed === false) parts.push('no teaching after a miss');
    if (state.mode !== 'check' && state.previewWords) parts.push('word preview first');
    setText('more-now', parts.join(' \u00b7 '));
  }
  function syncSymbolRunnerLink() {
    var srLink = $('open-symbol-runner');
    var tpLink = $('open-typing-practice');
    var words = rows.map(function (r) { return String(r.word || '').trim(); })
      .filter(function (w) { return /^[A-Za-z0-9]{1,20}$/.test(w); }).slice(0, 30);
    if (srLink) {
      if (words.length >= 2) {
        srLink.setAttribute('href', 'packets-symbol-runner.html#symbols=' + encodeURIComponent(words.join(',')));
        srLink.hidden = false;
      } else {
        srLink.setAttribute('href', 'packets-symbol-runner.html');
        srLink.hidden = true;
      }
    }
    if (tpLink) {
      var typingWords = rows.map(function (r) { return String(r.word || '').trim(); }).filter(Boolean).slice(0, 40);
      var joined = typingWords.join(' ').slice(0, 500).trim();
      if (typingWords.length >= 2 && joined.length >= 5) {
        var listTitle = String(($('v-title') && $('v-title').value) || 'Vocabulary words').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Vocabulary words';
        tpLink.setAttribute('href', 'packets-typing.html#custom=' + encodeURIComponent(joined) + '&customLabel=' + encodeURIComponent(listTitle) + '&zen=1');
        tpLink.hidden = false;
      } else {
        tpLink.setAttribute('href', 'packets-typing.html');
        tpLink.hidden = true;
      }
    }
  }
  function syncMix() {
    var types = typesNow();
    var names = builder.TYPES.filter(function (t) { return types.indexOf(t.id) >= 0; }).map(function (t) { return t.name; });
    setText('question-choices-now', names.length ? listed(names) : 'Choose at least one');
    if (!names.length && $('question-choices')) $('question-choices').open = true;
    var mixable = state.mode !== 'check' && types.length >= 2;
    show('v-mix-field', mixable);
    var box = $('v-mix');
    if (box) {
      box.checked = state.mix !== false;
      box.disabled = !mixable;
      box.parentNode.classList.toggle('is-on', box.checked);
    }
    show('v-mix-again', mixable && state.mix !== false);
    drawBatch();
  }
  function syncMode() {
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (radio) {
      radio.checked = radio.value === state.mode;
      radio.parentNode.classList.toggle('is-on', radio.checked);
    });
    setText('mode-choices-now', state.mode === 'check' ? 'Check (1 try)' : 'Practice (2 tries)');
    show('code-panel', state.mode === 'check');
    // 2026-12-07: a check has no second pass and no teaching, so both switches lock the moment the kind changes.
    if ($('f-repeat-missed')) $('f-repeat-missed').disabled = state.mode === 'check';
    if ($('f-teach-missed')) { $('f-teach-missed').checked = state.mode !== 'check' && state.teachMissed !== false; $('f-teach-missed').disabled = state.mode === 'check'; }
    if ($('f-preview-words')) { $('f-preview-words').checked = state.mode !== 'check' && !!state.previewWords; $('f-preview-words').disabled = state.mode === 'check'; }
    if (state.mode === 'check' && !window.AlloPacketCheckDirections) {
      ensureVocabOptionalScript('packets_check_directions.js').then(function (dir) {
        if (dir && state && state.mode === 'check' && step === 3 && built) makeSoon(0);
      });
    }
    if ($('print-vocab-di-script')) {
      var pcNow = getPrintCards();
      var hasVocabScript = !!(pcNow ? typeof pcNow.openVocabDiScript === 'function' : canLazyScript());
      $('print-vocab-di-script').hidden = state.mode === 'check' || !built || !hasVocabScript;
    }
    syncVocabPreteachLinks();
    if ($('f-check-read-aloud')) {
      $('f-check-read-aloud').checked = !!state.allowReadAloudInCheck;
      if ($('f-check-read-aloud').parentNode) $('f-check-read-aloud').parentNode.classList.toggle('is-on', !!state.allowReadAloudInCheck);
    }
    // 2026-11-23: the page heading says which kind of file is being made ("Make a vocabulary check" opened a page
    // headed "Make vocabulary practice", and the choice itself is in step 3).
    var heading = doc.querySelector('main h1');
    if (heading) heading.textContent = state.mode === 'check' ? 'Make a vocabulary check' : 'Make vocabulary practice';
    if ($('f-repeat-missed')) $('f-repeat-missed').disabled = state.mode === 'check';
    if ($('f-voices')) $('f-voices').disabled = !effectiveReadAloud();
    syncMix();
    drawMoreSummary();
  }
  function drawStep3() {
    drawTypes();
    if ($('f-diagrams')) $('f-diagrams').checked = !!state.diagrams;
    drawCustomPicRows();
    drawBlankRows();
    drawPictureRows();
    syncMode();
    if ($('f-title').value !== state.title) $('f-title').value = state.title;
    $('f-read').checked = state.readAloud;
    if ($('f-repeat-missed')) { $('f-repeat-missed').checked = !!state.repeatMissed; $('f-repeat-missed').disabled = state.mode === 'check'; }
    if ($('f-teach-missed')) { $('f-teach-missed').checked = state.mode !== 'check' && state.teachMissed !== false; $('f-teach-missed').disabled = state.mode === 'check'; }
    if ($('f-preview-words')) { $('f-preview-words').checked = state.mode !== 'check' && !!state.previewWords; $('f-preview-words').disabled = state.mode === 'check'; }
    if ($('f-voices')) { $('f-voices').checked = state.voices; $('f-voices').disabled = !effectiveReadAloud(); }
    syncStationBilingualUi();
    drawMoreSummary();
    syncSymbolRunnerLink();
  }
  function clearBuilt() {
    buildRun++;
    built = null;
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    show('summary', false);
    show('size-warn', false);
    show('try', false);
    show('save', false);
    show('download-bundle', false);
    show('download-week-zip', false);
    show('download-deep-week-zip', false);
    show('btn-cognate-detective', false);
    show('btn-vocab-cognate-poster', false);
    show('btn-vocab-frayer-cards', false);
    show('btn-vocab-family-slip', false);
    show('week-prior-fold', false);
    show('send-to-playlist', false);
    show('print-vocab-di-script', false);
    if ($('vocab-preteach-links')) $('vocab-preteach-links').hidden = true;
    show('worksheet-audio', false);
    show('after-save', false);
    show('build-problem', false);
  }
  function making(text) { show('making', true); setText('making-line', text); }
  function problem(text) {
    show('making', false);
    setText('build-problem-text', text);
    setText('fix-rows', typesNow().length ? 'Check the questions' : 'Choose question types');
    show('build-problem', true);
    setText('making-said', text);
  }
  function makeSoon(delay) {
    clearTimeout(buildTimer);
    clearBuilt();
    making('Putting the file together.');
    buildTimer = setTimeout(make, delay);
  }
  function codeNow() { return String($('f-code').value || '').trim(); }
  function buildWith(learner, types, clips, overrideOrderSeed) {
    var sylTbl = (window.AlloModules && window.AlloModules.SyllableTableEn) || null;
    var useMix = state.mode !== 'check' && state.mix !== false && types.length >= 2;
    var orderMode = state.mode === 'check' ? undefined : (useMix ? 'mix' : 'blocks');
    var orderSeed = useMix
      ? (typeof overrideOrderSeed === 'number' && isFinite(overrideOrderSeed)
        ? Math.floor(overrideOrderSeed)
        : (typeof state.mixSeed === 'number' && isFinite(state.mixSeed) ? Math.floor(state.mixSeed) : null))
      : null;
    var readOn = effectiveReadAloud();
    var vocabOpts = { loader: loader, rows: rows, types: types, mode: state.mode, title: state.title, readAloud: readOn,
      voices: state.voices, clips: clips || null, pictures: pictureState === 'ready' ? symbols : null, readingSymbolsExt: pictureState === 'ready' ? extSymbols : null, semantic: semantic, diagrams: !!state.diagrams, matcher: matcher, art: art, syllables: sylTbl };
    if (state.mode === 'check') vocabOpts.allowReadAloudInCheck = !!state.allowReadAloudInCheck;
    if (meaningClipsNow) vocabOpts.meaningClips = meaningClipsNow;
    if (orderMode) vocabOpts.order = orderMode;
    if (orderSeed !== null) vocabOpts.orderSeed = orderSeed;
    if (Object.keys(previewOmit).length) vocabOpts.omitItems = previewOmit;
    var lesson = builder.lessonFromVocab(vocabOpts);
    var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
    var packetOpts = { lesson: lesson, loader: activeLoader, rows: rows, bank: bankState === 'ready' ? bank : null, teacherCode: state.mode === 'check' ? codeNow() : '', learner: learner || '', voices: state.voices, diagrams: !!state.diagrams, repeatMissed: state.mode !== 'check' && !!state.repeatMissed, teachMissed: state.mode !== 'check' && state.teachMissed !== false, previewWords: state.mode !== 'check' && !!state.previewWords };
    if (state.mode === 'check') packetOpts.allowReadAloudInCheck = !!state.allowReadAloudInCheck;
    // 2026-11-30: a check gets "Hear the directions" when packets_check_directions.js holds its Get ready lines.
    if (state.mode === 'check' && window.AlloPacketCheckDirections) packetOpts.directions = window.AlloPacketCheckDirections;
    if (state.stationMode) packetOpts.stationMode = true;
    var homeLangs = cleanHomeLanguages(state.homeLanguages);
    if (homeLangs.length) packetOpts.homeLanguages = homeLangs;
    if (state.mode !== 'check' && state.bilingualGlossary && typeof state.bilingualGlossary === 'object' && Object.keys(state.bilingualGlossary).length) {
      packetOpts.bilingualGlossary = state.bilingualGlossary;
    }
    if ((packetOpts.stationMode || packetOpts.homeLanguages || packetOpts.bilingualGlossary) && window.AlloPacketStationBilingual) {
      packetOpts.stationBilingual = window.AlloPacketStationBilingual;
    }
    if (orderMode) packetOpts.order = orderMode;
    if (orderSeed !== null) packetOpts.orderSeed = orderSeed;
    return builder.buildVocabPacket(packetOpts);
  }
  var autoQrCtrl = null;
  function isPictureType(id) { return id === 'picture' || id === 'picword'; }
  function make() {
    clearTimeout(buildTimer);
    clearBuilt();
    var run = buildRun, types = typesNow(), notes = [];
    if (!types.length) { problem('Choose at least one kind of question.'); return Promise.resolve({ html: null, said: 'Choose at least one kind of question.' }); }
    var code = codeNow();
    if (state.mode === 'check' && code && code.length < 4) { show('making', false); setText('code-line', 'The teacher code needs 4 or more characters. Leave it empty for no code.'); return Promise.resolve({ html: null, said: 'The teacher code needs 4 or more characters.' }); }
    setText('code-line', '');
    // Picture questions wait for the pictures (getPictures makes the file again when they are here).
    if (types.some(isPictureType)) {
      var needsSymbols = rows.some(function (r) { return r.picture && r.pictureSource === 'symbol'; });
      var localReady = rows.filter(function (r) { return r.picture && (r.pictureSource === 'diagram' || r.pictureSource === 'own'); }).length >= (builder.MIN_PICTURES || 4);
      if (needsSymbols && pictureState !== 'ready' && pictureState !== 'failed') { making('Getting the pictures.'); getPictures(); return Promise.resolve({ html: null, said: 'Getting the pictures.' }); }
      if (pictureState === 'failed' && !localReady) { types = types.filter(function (id) { return !isPictureType(id); }); notes.push('The pictures could not be downloaded, so the file has no picture questions.'); }
      if (!types.length) { problem('The pictures could not be downloaded. Choose another kind of question, or load the page again.'); return Promise.resolve({ html: null, said: 'The pictures could not be downloaded.' }); }
    }
    var go = function (clips) {
      if (run !== buildRun) return { html: null, said: 'Cancelled.' };
      var result;
      try { result = buildWith('', types, clips); } catch (error) {
        var msg = 'The file could not be put together (' + (said(error) || 'no reason was given') + '). Your words and changes are still here.';
        problem(msg);
        return { html: null, said: msg };
      }
      drawResult(result, types, notes, clips);
      return built && built.html ? { html: built.html, url: fileUrl } : { html: null, said: 'Could not update the file.' };
    };
    // Recordings made ahead of time, for the words the file says out loud (Read aloud on, recordings not turned off).
    // Teacher recordings in My words are merged with priority over built-in recordings, and work even offline.
    if (!effectiveReadAloud() || !state.voices) { meaningClipsNow = null; meaningsMissingNow = []; blankMissingNow = []; drawBlankKokoroCallout(); return Promise.resolve(go(null)); }
    var wordsToHear = typeof builder.wordsToHear === 'function' ? builder.wordsToHear(rows, types) : rows.map(function (r) { return r.word; });
    var canMedia = !!(media && typeof loader.portableAudio === 'function');
    // Meanings recorded ahead of time (2026-11-23), where this site has them: each word's meaning, and with Word to
    // meaning its 3 wrong answers. A question gets them only when all its choices have one (packet_vocab_builder.js).
    // Those this site does not have may be in My words, made on the computer-voice page (packets_voice_meanings.js);
    // the rest are named under the file, with a link to make them there (meaningsMissingNow).
    var meaningsFor = function () {
      var texts = [], squeeze = function (t) { return String(t).replace(/\s+/g, ' ').trim(); };
      meaningsMissingNow = [];
      blankMissingNow = [];
      if (types.indexOf('meaning') >= 0 || types.indexOf('word') >= 0) {
        rows.forEach(function (r) {
          if (!r || !r.def) return;
          texts.push(squeeze(r.def));
          if (types.indexOf('meaning') >= 0) (r.wrong || []).forEach(function (c) { if (c && c.def) texts.push(squeeze(c.def)); });
        });
      }
      var blankTexts = types.indexOf('blank') >= 0 ? usableBlankSentences() : [];
      blankTexts.forEach(function (s) { texts.push(s); });
      texts = texts.filter(function (t, i) { return t && texts.indexOf(t) === i; });
      if (!texts.length) return Promise.resolve(null);
      var fromSite = media && typeof media.meaningClips === 'function'
        ? media.meaningClips(texts, function (text) { if (run === buildRun) making(text); }).then(null, function () { return {}; }) : Promise.resolve({});
      return fromSite.then(function (got) {
        var have = Object.assign(Object.create(null), isObject(got) ? got : {});
        texts.forEach(function (t) { if (draftSpeech[t]) have[t] = draftSpeech[t]; });
        var left = texts.filter(function (t) { return !have[t]; });
        var mine = left.length && myWords && typeof myWords.getMeaningClips === 'function' ? myWords.getMeaningClips(left).then(null, function () { return {}; }) : Promise.resolve({});
        return mine.then(function (found) {
          Object.keys(found || {}).forEach(function (t) { var c = found[t]; if (c && typeof c.dataUri === 'string') have[t] = c.dataUri; });
          meaningsMissingNow = texts.filter(function (t) { return !have[t]; });
          blankMissingNow = blankTexts.filter(function (s) { return !have[s]; });
          return Object.keys(have).length ? have : null;
        });
      }, function () { return null; });
    };
    making('Getting the recordings.');
    return meaningsFor().then(function (gotMeanings) {
      meaningClipsNow = gotMeanings;
      if (run !== buildRun) return { html: null, said: 'Cancelled.' };
      drawBlankKokoroCallout();
      if (!canMedia && !myWords) return go(null);
      return wordRecordings();
    });
    function wordRecordings() {
    return loadMyClipsFor(wordsToHear).then(function (ownClips) {
      if (run !== buildRun) return { html: null, said: 'Cancelled.' };
      var ownKeys = Object.keys(ownClips);
      var remaining = wordsToHear.filter(function (w) { return !ownClips[builder.keyOf(w)]; });
      if (!canMedia || !remaining.length) {
        return go(ownKeys.length ? ownClips : null);
      }
      return media.clips(remaining, loader, function (text) { if (run === buildRun) making(text); }).then(function (bankClips) {
        var merged = Object.create(null);
        if (isObject(bankClips)) Object.keys(bankClips).forEach(function (k) { merged[k] = bankClips[k]; });
        ownKeys.forEach(function (k) { merged[k] = ownClips[k]; });
        return go(Object.keys(merged).length ? merged : null);
      }, function () {
        notes.push(ownKeys.length
          ? 'The built-in recordings could not be downloaded, so the device voice reads the words without your own recording.'
          : 'The recordings could not be downloaded, so the device voice reads every word.');
        return go(ownKeys.length ? ownClips : null);
      });
    });
    }
  }
  function rowForPreviewItem(lesson, t, item) {
    var id = String((item && item.id) || '');
    var senseAt = id.lastIndexOf('@');
    if (senseAt >= 0) {
      var sid = id.slice(senseAt + 1);
      var bySense = rows.filter(function (r) { return r.senseId === sid; })[0];
      if (bySense) return bySense;
    }
    var byWord = item && item.word ? rowOf(builder.keyOf(String(item.word))) : null;
    if (byWord) return byWord;
    var stem = String((item && (item.ask || item.word)) || '');
    if (t && t.id === 'word') {
      var byDef = rows.filter(function (r) { return r.def && r.def.slice(0, 120) === stem.slice(0, 120); })[0];
      if (byDef) return byDef;
    }
    if (t && t.id === 'blank') {
      var byBlank = rows.filter(function (r) { return r.blank && r.blank.ask.slice(0, 120) === stem.slice(0, 120); })[0];
      if (byBlank) return byBlank;
    }
    if (t && t.id === 'picword' && item && item.image && lesson && lesson.images) {
      var imgUri = lesson.images[item.image] || item.image;
      var byImg = rows.filter(function (r) {
        try {
          if (r.customPicture && r.customPicture === imgUri) return true;
          if (r.diagramSvg && ('data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(r.diagramSvg)))) === imgUri) return true;
          if (pictureState === 'ready') {
            var s = getSymbolEntry(r.word) || (r.pictureLookupWord ? getSymbolEntry(r.pictureLookupWord) : null);
            return s && typeof s.svg === 'string' && ('data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s.svg)))) === imgUri;
          }
          return false;
        } catch (_) { return false; }
      })[0];
      if (byImg) return byImg;
    }
    return null;
  }
  function describePreview(lesson) {
    var out = [], blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    blocks.forEach(function (block) {
      var t = builder.TYPES.filter(function (x) { return x.activity === block.activity; })[0] || null;
      (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
        var row = item.practice ? null : rowForPreviewItem(lesson, t, item);
        var word = row ? row.word : String(item.word || '');
        var typeId = t ? t.id : '';
        out.push({
          itemId: String(item.id || ''),
          activity: String(block.activity || ''),
          typeId: typeId,
          rowKey: row ? row.key : (word ? builder.keyOf(word) : ''),
          word: word,
          sample: !!item.practice,
          label: (t ? t.name + ' — ' : '') + (word || String(item.id || '')),
          canSwap: !item.practice && !!row && (typeId === 'meaning' || typeId === 'word' || typeId === 'blank'),
          canTogglePicture: !item.practice && !!row && !!(t && t.pictures),
          noPicture: !!(row && edits.words[row.key] && edits.words[row.key].noPicture),
        });
      });
    });
    return out;
  }
  function onPreviewAction(req) {
    var act = req && req.action, item = req && req.item;
    if (!item || item.sample) return { said: 'Sample questions stay in checks.' };
    var key = String(item.rowKey || ''), row = key ? rowOf(key) : null;
    var rollback = null, saidAction = '';
    if (act === 'remove') {
      if (!key) return { said: 'This question could not be matched.' };
      var omitKey = String(item.activity || '') + '|' + key;
      if (!previewOmit[omitKey]) { previewOmit[omitKey] = true; rollback = function () { delete previewOmit[omitKey]; }; }
      saidAction = 'Removed from this file.';
    } else if (act === 'swap') {
      if (!row) return { said: 'This word could not be matched.' };
      var activeWrong = item.typeId === 'blank' ? (row.blank && row.blank.wrong) : row.wrong;
      var countSlots = (Array.isArray(activeWrong) && activeWrong.length) || builder.WRONG || 3;
      var slotKey = item.typeId + '|' + key;
      var startSlot = Number(previewSlot[slotKey]) || 0;
      var usedSlot = -1, next = null;
      for (var k = 0; k < countSlots; k++) {
        var trySlot = (startSlot + k) % countSlots;
        var candidate = builder.swap(row, trySlot, item.typeId === 'blank' ? 'blank' : undefined);
        if (candidate) { usedSlot = trySlot; next = candidate; break; }
      }
      if (!next) return { said: 'No other wrong answers available for this word.' };
      previewSlot[slotKey] = (usedSlot + 1) % countSlots;
      if (item.typeId === 'blank') {
        var e = wordEdit(key), prevBlank = e.blank ? e.blank.slice() : null, prevFor = e.blankFor;
        var words = row.blank.wrong.slice(); words[usedSlot] = next;
        e.blank = words; e.blankFor = row.senseId + '|' + row.blank.ask;
        rollback = function () { if (prevBlank) { e.blank = prevBlank; e.blankFor = prevFor; } else { delete e.blank; delete e.blankFor; } keepEdits(); redraft(); };
      } else {
        var we = wordEdit(key), prevWrong = we.wrong ? we.wrong.slice() : null, prevWFor = we.wrongFor;
        var list2 = row.wrong.slice(); list2[usedSlot] = next;
        setWrong(row, list2);
        rollback = function () { if (prevWrong) { we.wrong = prevWrong; we.wrongFor = prevWFor; } else { delete we.wrong; delete we.wrongFor; } keepEdits(); redraft(); };
      }
      keepEdits();
      redraft();
      saidAction = 'Changed wrong answers.';
    } else if (act === 'picture') {
      if (!key) return { said: 'This word could not be matched.' };
      var wp = wordEdit(key), wasOff = !!wp.noPicture, prevLocal = wp.noPictureLocal;
      if (wasOff) { delete wp.noPicture; wp.noPictureLocal = false; }
      else { wp.noPicture = true; wp.noPictureLocal = true; }
      keepEdits();
      redraft();
      drawPictureRows();
      rollback = function () {
        if (wasOff) wp.noPicture = true; else delete wp.noPicture;
        if (prevLocal === undefined) delete wp.noPictureLocal; else wp.noPictureLocal = prevLocal;
        keepEdits(); redraft(); drawPictureRows();
      };
      saidAction = wasOff ? 'Picture included.' : 'Picture left out.';
    } else {
      return { said: 'Nothing changed.' };
    }
    inPreviewAction = true;
    return make().then(function (res) {
      inPreviewAction = false;
      if (!res || !res.html) {
        if (rollback) rollback();
        return make().then(function () { return { said: (res && res.said) || 'Could not update the file with that change.' }; });
      }
      return { html: res.html, url: res.url, said: saidAction };
    }, function (err) {
      inPreviewAction = false;
      if (rollback) rollback();
      return { said: String((err && err.message) || 'Could not update the file.') };
    });
  }
  function fileName(title, tail) {
    var safe = String(title || 'vocabulary').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'vocabulary';
    return safe + tail;
  }
  function drawSummaryRows() {
    if (!built || !built.summaryBase) return;
    var data = built.summaryBase.slice();
    if (built.codeName) data.push(['Code name', built.codeName]);
    data.push(['File', built.name + ', ' + fileSize(built.bytes) + '.']);
    var host = $('summary-rows');
    host.textContent = '';
    data.forEach(function (row) { host.appendChild(el('dt', '', row[0])); host.appendChild(el('dd', '', row[1])); });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
      window.AlloPacketHandoff.mountSummaryCopyButton(host, {
        id: 'voc-copy-summary',
        getText: function () {
          if (!built) return '';
          var langs = cleanHomeLanguages(state.homeLanguages);
          var langTxt = langs.length ? langs.join(', ').toUpperCase() : 'English only';
          var qrOn = !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn());
          var lines = [
            'AlloFlow Vocabulary \u2014 ' + ((built.lesson && built.lesson.title) || state.title || 'Vocabulary'),
            'Mode: ' + (state.mode === 'check' ? 'Check' : 'Practice') + ' \u00b7 ' + count(built.total, 'question') + ' \u00b7 ' + fileSize(built.bytes),
          ];
          (built.summaryBase || []).forEach(function (pair) {
            lines.push(pair[0] + ': ' + pair[1]);
          });
          if (built.codeName) lines.push('Code name: ' + built.codeName);
          if (state.mode === 'check') {
            lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
          } else {
            lines.push('Practice scaffolds: worked examples and optional hints available.');
          }
          lines.push('File: ' + (built.name || 'vocabulary.html'));
          var glossN = state.mode !== 'check' ? Object.keys(cleanGlossaryObj(state.bilingualGlossary)).length : 0;
          lines.push('Home languages: ' + langTxt + (glossN ? (' \u00b7 Glossary: ' + count(glossN, 'term')) : '') + ' \u00b7 Station Mode: ' + (state.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (qrOn ? 'Enabled' : 'Off'));
          lines.push('Runs offline in any browser with no internet connection.');
          return lines.join('\n');
        },
      });
    }
  }
  function syncVocabStoryTrailLink() {
    var tryEl = $('try');
    if (!tryEl || !tryEl.parentNode) return;
    var link = $('vocab-story-trail-link');
    var isPractice = !!(state && state.mode !== 'check');
    var pairs = [];
    if (isPractice && Array.isArray(rows)) {
      rows.forEach(function (r) {
        if (!r || !r.word || pairs.length >= 16) return;
        var def = String(r.def || (r.sense && r.sense.def) || '').replace(/[\r\n|]+/g, ' ').replace(/\s+/g, ' ').trim();
        if (!def) return;
        pairs.push(String(r.word).trim() + ' | ' + def.slice(0, 120));
      });
    }
    if (!isPractice || pairs.length < 2) {
      if (link) link.hidden = true;
      return;
    }
    if (!link) {
      link = el('a', 'btn', 'Open in Story Trail');
      link.id = 'vocab-story-trail-link';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('data-vocab-story-trail', '1');
      if (tryEl.nextSibling) tryEl.parentNode.insertBefore(link, tryEl.nextSibling);
      else tryEl.parentNode.appendChild(link);
    }
    var titleStr = (built && built.lesson && built.lesson.title) || (state && state.title) || 'Vocabulary Practice';
    link.href = 'packets-story-trail.html#subject=vocab&title=' + encodeURIComponent(String(titleStr).slice(0, 64)) + '&words=' + encodeURIComponent(pairs.join('\n'));
    link.hidden = false;
  }
  function applySingleCodeName() {
    if (!built || !built.baseHtml) return;
    var single = activeSingleCode();
    state.codeName = single;
    var html = single ? builder.withCodeName(built.baseHtml, single) : built.baseHtml;
    var blob = new Blob([html], { type: 'text/html' });
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    built.html = html;
    built.codeName = single;
    built.name = fileName(built.lesson.title, (single ? '__' + single : '') + '.html');
    built.bytes = blob.size;
    try { fileUrl = URL.createObjectURL(blob); } catch (_) { fileUrl = ''; }
    drawSummaryRows();
    setText('summary-facts', capital(count(built.total, 'question')) + '. ' + (state.mode === 'check' ? 'A check.' : 'Practice.') + ' ' + fileSize(built.bytes) + '.');
    if ($('summary')) $('summary').setAttribute('data-cvd-cue', state.mode === 'check' ? 'check-ready' : 'practice-ready');
    announce('File ready: ' + capital(count(built.total, 'question')) + '. ' + (state.mode === 'check' ? 'A check.' : 'Practice.'));
    setText('size-warn', built.bytes >= LARGE_FILE_BYTES ? LARGE_FILE_SAID : '');
    show('size-warn', built.bytes >= LARGE_FILE_BYTES);
    if (fileUrl) {
      $('try').setAttribute('href', TRY_PAGE + '#' + fileUrl);
      show('try', true);
      var handoff = window.AlloPacketHandoff;
      if (!inPreviewAction && handoff && typeof handoff.hostPreview === 'function') {
        if (previewSession) previewSession.update({ url: fileUrl, html: built.html });
        else previewSession = handoff.hostPreview({ url: fileUrl, html: built.html, describe: describePreview, onAction: onPreviewAction });
      }
    }
    setText('practice-now', state.mode === 'check' ? 'Open check' : 'Practice now');
    syncVocabStoryTrailLink();
    var vocActionsRow = $('save') && $('save').parentNode;
    if (vocActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
      var vocPlBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(vocActionsRow, function () {
        return built && built.html ? { name: built.name || 'vocab-practice.html', bytes: built.html } : null;
      });
      if (vocPlBtn) vocPlBtn.hidden = false;
    }
    if (vocActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
      var glossObj = state.mode === 'check' ? {} : cleanGlossaryObj(state.bilingualGlossary);
      var glossCount = Object.keys(glossObj).length;
      var effectiveLangs = cleanHomeLanguages(state.homeLanguages);
      Object.keys(glossObj).forEach(function (t) {
        Object.keys(glossObj[t]).forEach(function (c) { if (effectiveLangs.indexOf(c) < 0) effectiveLangs.push(c); });
      });
      // The summary above already names the mode, number of questions and file size.
      window.AlloPacketHandoff.renderReadinessBar(vocActionsRow, {
        homeLanguages: effectiveLangs,
        stationMode: !!state.stationMode,
        qrSealed: !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn()),
        extra: glossCount ? count(glossCount, 'glossary term') : '',
      });
    }
  }
  function drawResult(result, types, notes, clipsUsed) {
    types = types || state.types;
    show('making', false);
    var lesson = result.lesson;
    var q = builder.questions(rows, types);
    // A check's sample question (2026-11-13) is not one of the questions: it is not scored.
    var scored = function (b) { return b.items.filter(function (it) { return !it.practice; }).length; };
    var samples = lesson.blocks.reduce(function (n, b) { return n + b.items.length - scored(b); }, 0);
    var total = lesson.blocks.reduce(function (n, b) { return n + scored(b); }, 0);
    var kinds = lesson.blocks.map(function (b) { var t = builder.TYPES.filter(function (x) { return x.activity === b.activity; })[0]; return scored(b) + ' ' + t.name; });
    var mixedOrderOn = Array.isArray(lesson.sequence) && lesson.sequence.length > 0;
    var data = [['Questions', capital(count(total, 'question')) + ': ' + listed(kinds) + '. Each has 4 answers to choose from, in a mixed order.'
      + (mixedOrderOn ? ' Question types are mixed, with Meaning to word before Word to meaning for each word.'
        : lesson.blocks.length > 1 && types.indexOf('meaning') >= 0 && types.indexOf('word') >= 0 ? ' Meaning to word comes first, so no meaning is shown as a choice before it is asked.' : '')]];
    var left = q.left.map(function (l) { var t = builder.TYPES.filter(function (x) { return x.id === l.type; })[0]; return l.word + ' (' + t.name + '): ' + l.why; });
    data.push(['Left out', left.length ? left.join(' ') : 'Nothing.']);
    data.push(['How', state.mode === 'check' ? 'A check: one try for each question, no right or wrong shown, no clock. The score is the number right.' + (codeNow() ? ' The answers screen opens with your teacher code.' : ' With no teacher code the screen at the end shows only the score.')
      : 'Practice: right or wrong after each answer, and a second try after a wrong one. No clock.']);
    // "practice question", as the math check page and the file itself ("Practice 1 of 1") call it (2026-11-13, teacher-journey pass).
    if (state.mode === 'check') data.push(['Practice first', samples ? count(samples, 'practice question') + ', with right or wrong shown, not scored. Its words are not in your list.' : 'None: every practice question shares a word with your list.']);
    // The recordings in the file: how many words, and what they add to its size.
    var clips = Object.keys(lesson.audio || {}), clipBytes = clips.reduce(function (n, id) { return n + String(lesson.audio[id]).length; }, 0);
    // Meaning recordings have ids that start with m (packet_vocab_builder.js meaningClipOf); word recordings with w.
    var meaningIds = clips.filter(function (id) { return id.charAt(0) === 'm'; }), wordIds = clips.filter(function (id) { return id.charAt(0) !== 'm'; });
    var heardWhat = [wordIds.length ? count(wordIds.length, 'word') : '', meaningIds.length ? count(meaningIds.length, 'meaning') : ''].filter(Boolean).join(' and ');
    var pictureIds = Object.keys(lesson.images || {}), pictureBytes = pictureIds.reduce(function (n, id) { return n + String(lesson.images[id]).length; }, 0);
    var readOn = effectiveReadAloud();
    var missingMeanings = readOn && state.voices && myWords && typeof myWords.getMeaningClips === 'function' ? meaningsMissingNow.slice(0, 120) : [];
    data.push(['Read aloud', (!readOn ? (state.mode === 'check' ? 'Off in Check mode.' : 'Off.') : clips.length
      ? 'On' + (state.mode === 'check' ? ' (accommodation)' : '') + '. ' + capital(heardWhat) + ' have a recording made ahead of time (a machine voice), about ' + fileSize(clipBytes) + ' of the file. The device voice reads the rest, where the device has a voice that runs on it.'
      : 'On' + (state.mode === 'check' ? ' (accommodation)' : '') + ', where the device has a voice that runs on it.')
      + (missingMeanings.length ? ' ' + capital(count(missingMeanings.length, 'meaning')) + (missingMeanings.length === 1 ? ' has' : ' have') + ' no recording yet: More options has a link to make them with the computer voice.' : '')]);
    if (pictureIds.length) data.push(['Pictures', (!state.diagrams && !hasCustomPictures())
      ? capital(count(pictureIds.length, 'picture')) + ' from the phonics and sound practice picture set, about ' + fileSize(pictureBytes) + ' of the file. Their credits are under About this file.'
      : capital(count(pictureIds.length, 'picture')) + ', about ' + fileSize(pictureBytes) + ' of the file. Their credits are under About this file.']);
    if (notes && notes.length) data.push(['Note', notes.join(' ')]);
    setText('voices-line', !readOn ? 'Read aloud is off, so the file has no recordings.' : !state.voices ? 'Off: the device voice reads every word.'
      : clips.length ? capital(heardWhat) + ' in this file have a recording, about ' + fileSize(clipBytes) + '.' : 'No word in this file has a recording made ahead of time.');
    var vLine = $('voices-line');
    if (vLine && vLine.parentNode) {
      var vWrap = $('voices-missing-wrap');
      var missingVoiceWords = [];
      if (readOn && state.voices) {
        rows.forEach(function (r) {
          if (!r || !r.word || !r.key) return;
          if (clipsUsed && Object.prototype.hasOwnProperty.call(clipsUsed, r.key) && clipsUsed[r.key]) return;
          if (missingVoiceWords.indexOf(r.word) < 0 && missingVoiceWords.length < 24) missingVoiceWords.push(r.word);
        });
      }
      if (missingVoiceWords.length) {
        if (!vWrap) {
          vWrap = el('span', 'hint');
          vWrap.id = 'voices-missing-wrap';
          vLine.parentNode.insertBefore(vWrap, vLine.nextSibling);
        }
        vWrap.textContent = (missingVoiceWords.length === rows.length ? 'No recording yet for these words. ' : capital(count(missingVoiceWords.length, 'word')) + ' without a recording yet. ');
        var vLink = el('a', '', 'Record or make a voice clip');
        vLink.id = 'voices-add-link';
        vLink.href = VOICE_PAGE + '#words=' + encodeURIComponent(missingVoiceWords.join(','));
        vLink.target = '_blank';
        vLink.rel = 'noopener';
        vLink.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
        vWrap.appendChild(vLink);
        vWrap.hidden = false;
      } else if (vWrap) {
        vWrap.hidden = true;
        vWrap.textContent = '';
      }
      // 2026-11-23: meanings of this file with no recording (a teacher's own or changed meaning, a wrong answer written
      // here, or any meaning where this site has none): made on the computer-voice page, kept in My words, used here by
      // itself (myWords.onChange below makes the file again). A question plays meaning recordings only when all its
      // answers have one.
      var mWrap = $('meanings-missing-wrap');
      if (missingMeanings.length) {
        if (!mWrap) {
          mWrap = el('span', 'hint');
          mWrap.id = 'meanings-missing-wrap';
          (vWrap || vLine).parentNode.insertBefore(mWrap, (vWrap || vLine).nextSibling);
        }
        mWrap.textContent = capital(count(missingMeanings.length, 'meaning')) + (missingMeanings.length === 1 ? ' in this file has' : ' in this file have') + ' no recording yet. ';
        var mLink = el('a', '', 'Make them with the computer voice');
        mLink.id = 'meanings-add-link';
        mLink.href = voiceMeaningsHref(missingMeanings);
        mLink.target = '_blank';
        mLink.rel = 'noopener';
        mLink.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
        mWrap.appendChild(mLink);
        mWrap.hidden = false;
      } else if (mWrap) {
        mWrap.hidden = true;
        mWrap.textContent = '';
      }
      syncHeartDefButton(readOn && state.voices ? meaningsMissingNow : []);
    }
    data.push(['Title', lesson.title]);
    built = { baseHtml: result.html, html: result.html, name: fileName(lesson.title, '.html'), bytes: 0, lesson: lesson, total: total, summaryBase: data, codeName: '',
      coded: state.mode === 'check' && codeNow().length >= 4, types: types.slice(), clips: clipsUsed || null };
    applySingleCodeName();
    // The list of what is in the file sits under the choices (2026-11-16), so questions left out are said here too, by the Save button.
    setText('left-note-text', left.length ? capital(count(left.length, 'question')) + (left.length === 1 ? ' was' : ' were') + ' left out.' : '');
    show('left-note', left.length > 0);
    var sumBox = $('summary');
    var pNote = $('preview-note');
    var omitCount = activePreviewOmits().length;
    if (omitCount > 0 && sumBox) {
      if (!pNote) {
        pNote = el('p', 'note');
        pNote.id = 'preview-note';
        sumBox.appendChild(pNote);
      }
      pNote.textContent = capital(count(omitCount, 'question')) + ' removed in Preview. ';
      var restore = el('button', 'btn btn-text btn-small', 'Restore');
      restore.type = 'button';
      restore.id = 'preview-restore';
      restore.addEventListener('click', function () { resetPreview(false); make(); });
      pNote.appendChild(restore);
      pNote.hidden = false;
    } else if (pNote) {
      pNote.hidden = true;
      pNote.textContent = '';
    }
    show('summary', true);
    show('save', true);
    var pcCur = getPrintCards();
    var canBundleCards = !!(pcCur ? typeof pcCur.buildVocabWorksheetHtml === 'function' : canLazyScript());
    var canDiScript = !!(pcCur ? typeof pcCur.openVocabDiScript === 'function' : canLazyScript());
    var canAudioCards = !!(pcCur ? typeof pcCur.openVocabAudio === 'function' : canLazyScript());
    show('download-bundle', !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function' && canBundleCards));
    var canWeek = !!(state.mode !== 'check' && window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function' && rows && rows.length);
    show('download-week-zip', canWeek);
    show('download-deep-week-zip', canWeek && typeof builder.buildDeepVocabCycleZip === 'function');
    show('btn-cognate-detective', state.mode !== 'check');
    show('btn-vocab-cognate-poster', state.mode !== 'check');
    show('btn-vocab-frayer-cards', !!(state.mode !== 'check' && rows && rows.length));
    show('btn-vocab-family-slip', !!(state.mode !== 'check' && rows && rows.length));
    show('week-prior-fold', canWeek);
    show('send-to-playlist', !!(window.AlloPacketHandoff && typeof window.AlloPacketHandoff.sendToPlaylist === 'function'));
    show('print-vocab-di-script', !!(state.mode !== 'check' && canDiScript));
    syncVocabPreteachLinks();
    show('worksheet-audio', !!(clips.length && canAudioCards));
    setText('making-said', 'The file is ready: ' + count(total, 'question') + ', ' + fileSize(built.bytes) + '.');
    drawBatch();
    openPendingVocabScript();
  }
  function syncVocabPreteachLinks() {
    var anchor = $('print-vocab-di-script');
    if (!anchor || !anchor.parentNode) return;
    var bar = $('vocab-preteach-links');
    var isPractice = !!(state && state.mode !== 'check' && built);
    var words = [];
    var quizEntries = [];
    var seen = Object.create(null);
    if (isPractice) {
      var ws = typeof getVocabScriptState === 'function' ? getVocabScriptState() : null;
      var entries = ws && Array.isArray(ws.entries) ? ws.entries : [];
      entries.forEach(function (it) {
        var clean = String((it && it.word) || '').trim().replace(/\s+/g, ' ');
        var low = clean.toLowerCase();
        if (!clean || !/^[A-Za-z][A-Za-z\u0027 -]{1,30}$/.test(clean) || seen[low] || words.length >= 16) return;
        seen[low] = true;
        words.push(clean);
        var defTxt = String((it && (it.meaning || it.definition || it.def)) || '').replace(/\|/g, '-').replace(/\s+/g, ' ').trim().slice(0, 140);
        if (defTxt) quizEntries.push({ word: clean, def: defTxt });
      });
    }
    if (!isPractice || !words.length) {
      if (bar) bar.hidden = true;
      return;
    }
    if (!bar) {
      bar = el('span', 'vocab-preteach-links no-print');
      bar.id = 'vocab-preteach-links';
      bar.setAttribute('data-vocab-preteach', '1');
      if (anchor.nextSibling) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      else anchor.parentNode.appendChild(bar);
    }
    bar.hidden = false;
    bar.textContent = '';
    var mkLink = function (label, href, attr) {
      var a = el('a', 'btn btn-small', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute(attr, '1');
      return a;
    };
    bar.appendChild(mkLink('Teach vocab live on screen', 'packets-vocab-teach.html#words=' + encodeURIComponent(words.join(',')), 'data-vocab-preteach-live'));
    bar.appendChild(mkLink('Word-Card DI drill', 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1', 'data-vocab-preteach-cards'));
    var singleWords = words.filter(function (wTxt) { return /^[A-Za-z][A-Za-z\u0027-]{1,23}$/.test(wTxt); }).slice(0, 12);
    var rawL1 = (state && Array.isArray(state.homeLanguages) && state.homeLanguages.length === 1) ? String(state.homeLanguages[0] || '').trim().toLowerCase() : '';
    var l1Part = rawL1 && rawL1 !== 'en' && /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(rawL1) ? ('&l1=' + encodeURIComponent(rawL1)) : '';
    if (singleWords.length) {
      bar.appendChild(mkLink('Teach & blend words', 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + l1Part + '&teach=words', 'data-vocab-preteach-blend'));
      if (singleWords.some(function (wTxt) { return wTxt.length >= 6; })) {
        bar.appendChild(mkLink('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(singleWords.join(',')), 'data-vocab-preteach-morphology'));
      }
    }
    if (singleWords.length >= 2) {
      bar.appendChild(mkLink('Quick Naming DI script', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + '&script=1', 'data-vocab-preteach-qn'));
    }
    var vLbTitle = String((state && state.title) || 'Vocabulary DI Lesson Block').replace(/\|/g, '-').slice(0, 90);
    var vLbSteps = [
      '6 | Explicit Vocabulary Teaching | vocab | Say & see -> partner talk -> 3s meaning check',
      '5 | Morpheme & Word-Part Peel | morphology | Connect prefixes, roots, and suffixes',
      '4 | Sentence Application | sentence | Use target words in complete oral & written sentences'
    ];
    var vLbHref = 'packets-lesson-block.html#title=' + encodeURIComponent(vLbTitle) + '&steps=' + encodeURIComponent(vLbSteps.join('\n'))
      + (singleWords.length ? ('&words=' + encodeURIComponent(singleWords.join(','))) : '');
    bar.appendChild(mkLink('Launch Vocab Lesson Block', vLbHref, 'data-vocab-preteach-lesson-block'));
    if (quizEntries.length >= 2) {
      var fallbackDefs = [
        'a tool used only to measure temperature',
        'moving backwards without stopping',
        'an object made completely out of glass'
      ];
      var qLines = quizEntries.slice(0, 12).map(function (entry, idx) {
        var dists = [];
        for (var j = 1; j < quizEntries.length && dists.length < 3; j++) {
          var cand = quizEntries[(idx + j) % quizEntries.length].def;
          if (cand && cand.toLowerCase() !== entry.def.toLowerCase() && dists.indexOf(cand) < 0) dists.push(cand);
        }
        for (var fk = 0; fk < fallbackDefs.length && dists.length < 3; fk++) {
          if (dists.indexOf(fallbackDefs[fk]) < 0) dists.push(fallbackDefs[fk]);
        }
        return 'What does "' + entry.word + '" mean? | *' + entry.def + ' | ' + dists.join(' | ');
      }).join('\n');
      var oqTitle = String((state && state.title) || 'Vocabulary Quick Check').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 100);
      var oqHref = 'packets-quiz-export.html#form-title=' + encodeURIComponent(oqTitle) + '&form-lines=' + encodeURIComponent(qLines);
      bar.appendChild(mkLink('Offline / paper check', oqHref, 'data-vocab-preteach-offline-quiz'));
    }
  }
  function download(url, name) {
    var link = doc.createElement('a');
    link.href = url;
    link.download = name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
  }
  function saveFile() {
    if (!built) return;
    var url = fileUrl;
    var tempUrl = false;
    if (!url) { try { url = URL.createObjectURL(new Blob([built.html], { type: 'text/html' })); tempUrl = !!url; } catch (_) { url = ''; } }
    if (!url) return problem('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
    download(url, built.name);
    if (tempUrl) window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
    show('after-code', !!built.coded);
    show('after-save', true);
    announce('Saved ' + (built.name || 'the vocabulary file') + '.');
    $('after-save').focus();
  }

  // Unified code-name / batch .zip fold: 1 line puts that code name in the single file above; 2-40 lines saves a .zip in 1 click.
  function cleanRosterLine(raw) {
    var s = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (!s) return '';
    s = s.replace(/^(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*\u2013\u2014-])\s+/, '').trim();
    var col = s.indexOf('\t') >= 0 ? s.split('\t')[0] : (s.indexOf(',') >= 0 ? s.split(',')[0] : s);
    return col.trim().replace(/^["']+|["']+$/g, '').trim();
  }
  function batchList() {
    var seen = Object.create(null), out = { names: [], twice: [], unusable: [], over: 0 };
    String(($('f-batch-names') && $('f-batch-names').value) || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var cleaned = cleanRosterLine(line);
      var name = builder.codeName(cleaned);
      if (!name) { out.unusable.push((cleaned || line.trim()).slice(0, 40)); return; }
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }
  function activeSingleCode() {
    var list = batchList();
    return list.names.length === 1 ? list.names[0] : '';
  }
  function canRotateBatch(n) {
    return n >= 2 && state.mode !== 'check' && state.mix !== false && typesNow().length >= 2;
  }
  function drawBatch() {
    var classInput = $('f-batch-names');
    if (classInput && classInput._packetClassList) classInput._packetClassList.sync();
    var list = batchList(), n = list.names.length, parts = [];
    var btn = $('batch-make');
    var canRotate = canRotateBatch(n);
    show('batch-rotate-wrap', canRotate);
    if ($('f-batch-rotate') && $('f-batch-rotate').parentNode) {
      $('f-batch-rotate').parentNode.classList.toggle('is-on', canRotate && $('f-batch-rotate').checked);
    }
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above' + (built ? ' (' + built.name + ')' : '') + '. Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      parts.push(count(n, 'file') + (built ? ', about ' + fileSize(n * built.bytes) + ' in all.' : '. The size shows here once the file above is ready.'));
      if (canRotate && $('f-batch-rotate') && $('f-batch-rotate').checked) parts.push('Each student gets a different question order.');
      if (btn) {
        btn.hidden = false;
        btn.textContent = 'Save .zip for ' + n + ' students';
      }
    }
    if (list.over) parts.push('Not used: ' + count(list.over, 'more code name') + '. At most ' + MAX_STUDENTS + ' go in one .zip file.');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    if (list.unusable.length) parts.push('Not used, because a code name needs a letter or a number: ' + list.unusable.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }
  function saveBatchZip() {
    setText('batch-problem', '');
    var list = batchList();
    if (list.names.length < 2) { setText('batch-problem', 'Type at least 2 code names to save a .zip file.'); return; }
    if (!built || !built.baseHtml) { setText('batch-problem', 'The file above is not ready yet.'); return; }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') { setText('batch-problem', 'This page could not load the part that makes .zip files. Load the page again.'); return; }
    try {
      var zip = window.AlloPacketZip.create(), encoder = new TextEncoder();
      var rotate = canRotateBatch(list.names.length) && !!($('f-batch-rotate') && $('f-batch-rotate').checked);
      var baseSeed = typeof state.mixSeed === 'number' && isFinite(state.mixSeed) ? Math.floor(state.mixSeed) : 0;
      list.names.forEach(function (name, idx) {
        var html = rotate
          ? buildWith(name, built.types || typesNow(), built.clips || null, baseSeed + idx + 1).html
          : builder.withCodeName(built.baseHtml, name);
        zip.add(fileName(built.lesson.title, '__' + name + '.html'), encoder.encode(html));
      });
      var parts = zip.finish();
      var zipName = fileName(built.lesson.title, '__' + list.names.length + '-students.zip');
      var url = URL.createObjectURL(new Blob(parts, { type: 'application/zip' }));
      download(url, zipName);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
      setText('batch-said', 'Saved ' + zipName + ' (' + fileSize(zip.bytes) + '). Each file\'s name ends with the student\'s code name. Send each student their own file.');
    } catch (error) {
      setText('batch-problem', 'The .zip file could not be made (' + said(error) + ').');
    }
  }
  function loadRosterFile(file) {
    setText('batch-problem', '');
    if (!file) return;
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_ROSTER_BYTES) : file.size > MAX_ROSTER_BYTES) { setText('batch-problem', 'That text file is too large. Choose a plain .txt list of code names.'); return; }
    if (typeof FileReader !== 'function') { setText('batch-problem', 'This browser cannot read local files here.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var input = $('f-batch-names');
      if (input) input.value = String(reader.result || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
      applySingleCodeName();
      drawBatch();
    };
    reader.onerror = function () { setText('batch-problem', 'This browser could not read that file.'); };
    reader.readAsText(file);
  }

  // ---------------------------------------------------------------------------
  // "Open a file I made"
  // ---------------------------------------------------------------------------
  var reopenPending = null;
  function reopenNote(line, notes, page) {
    setText('reopen-line', line);
    var list = $('reopen-list');
    list.textContent = '';
    (notes || []).forEach(function (text) { list.appendChild(el('li', '', text)); });
    var link = $('reopen-page');
    if (link) {
      if (page && page.href) { link.setAttribute('href', page.href); link.textContent = 'Open ' + page.name; }
      link.hidden = !(page && page.href);
    }
    show('reopen-note', true);
    $('reopen-note').focus();
  }
  function reopen(textOfFile, sourceName, rawBytes) {
    reopenPending = null;
    var verify = window.AlloPacketVerify;
    var reopenKit = window.AlloPacketReopen;
    var handoff = window.AlloPacketHandoff;
    var bytes = rawBytes || (typeof TextEncoder === 'function' ? new TextEncoder().encode(String(textOfFile || '')).buffer : null);
    var fileName = String(sourceName || 'the file').slice(0, 120);
    if (reopenKit && typeof reopenKit.readVocab === 'function') {
      if (bankState === 'loading') { reopenNote('The word list is still loading. Wait a moment, then open the file again.'); return; }
      var checked = reopenKit.readVocab(bytes || textOfFile, { verify: verify, builder: builder, codeName: builder.codeName });
      if (!checked.ok) {
        var pageHref = checked.page ? checked.page.href : '';
        if (pageHref && bytes) {
          reopenPending = {
            file: { name: fileName, bytes: bytes },
            href: pageHref,
            hash: pageHref === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file'),
          };
        }
        reopenNote(checked.why || 'This is not a file made with this page. Choose the .html file you saved in step 3.', [], checked.page);
        return;
      }
      var back = checked.vocab;
    } else {
      var parts = verify && typeof verify.readParts === 'function' ? verify.readParts(textOfFile) : null;
      if (!parts) { reopenNote('This page could not read the file. Load the page again.'); return; }
      if (parts.kind === 'results') { reopenNote('This is a results file, not a file made here. Add up results reads it.'); return; }
      if (bankState === 'loading') { reopenNote('The word list is still loading. Wait a moment, then open the file again.'); return; }
      var back = builder.readBack(parts);
      if (!back.ok) { reopenNote(parts.ok ? 'This file was not made on this page. Open it on the page that made it.' : 'This is not a file made with this page. Choose the .html file you saved in step 3.'); return; }
    }
    resetPreview(true);
    state.words = back.words.join('\n');
    if (back.types.length) state.types = back.types;
    state.mode = back.mode;
    state.title = back.title;
    state.readAloud = back.readAloud;
    state.allowReadAloudInCheck = back.mode === 'check' && !!back.allowReadAloudInCheck;
    state.stationMode = !!back.stationMode;
    state.homeLanguages = cleanHomeLanguages(back.homeLanguages);
    state.bilingualGlossary = cleanGlossaryObj(back.bilingualGlossary);
    if ((state.stationMode || state.homeLanguages.length || Object.keys(state.bilingualGlossary).length) && $('station-bilingual-fold')) $('station-bilingual-fold').open = true;
    syncStationBilingualUi();
    state.voices = back.voices !== false;
    state.diagrams = !!back.diagrams;
    state.repeatMissed = back.mode !== 'check' && !!back.repeatMissed;
    state.teachMissed = back.teachMissed !== false;
    state.previewWords = back.mode !== 'check' && !!back.previewWords;
    if (back.mode !== 'check' && back.types.length >= 2) {
      state.mix = back.order === 'mix';
      state.mixSeed = typeof back.orderSeed === 'number' && isFinite(back.orderSeed) ? Math.floor(back.orderSeed) : null;
    } else {
      state.mix = true;
      state.mixSeed = null;
    }
    var noPicSet = {};
    (back.noPicture || []).forEach(function (word) { noPicSet[builder.keyOf(word)] = true; });
    (back.words || []).forEach(function (word) {
      var key = builder.keyOf(word);
      if (noPicSet[key]) { wordEdit(key).noPicture = true; wordEdit(key).noPictureLocal = true; }
      else if (edits.words && edits.words[key]) { delete edits.words[key].noPicture; delete edits.words[key].noPictureLocal; }
    });
    state.codeName = back.learner;
    if ($('f-batch-names')) $('f-batch-names').value = back.learner || '';
    Object.keys(back.senses).forEach(function (key) { if (!/^own:/.test(back.senses[key])) wordEdit(key).sense = back.senses[key]; });
    back.rows.forEach(function (r) {
      var key = builder.keyOf(r.word), w = wordEdit(key);
      var s = !r.own && bankState === 'ready' && bank ? bank.sense(r.sense) : null;
      if (r.own || !s) { w.def = r.def; if (r.example) w.example = r.example; if (r.pos) w.pos = r.pos; }
      else {
        if (r.def && r.def !== String(s.def || '').trim()) senseEdit(r.sense).def = r.def;
        if (r.example !== String(s.example || '').trim()) senseEdit(r.sense).example = r.example;
      }
      var minW = Number(builder.MIN_WRONG) || 2;
      var maxW = Number(builder.MAX_WRONG) || 4;
      if (r.wrong.length >= minW && r.wrong.length <= maxW) { w.wrong = r.wrong; w.wrongFor = r.own || !s ? 'own:' + key : r.sense; }
      if (r.blank.length >= minW && r.blank.length <= maxW) { w.blank = r.blank; w.blankFor = (r.own || !s ? 'own:' + key : r.sense) + '|' + builder.blankSentence(r.example, r.word, { bank: bankState === 'ready' ? bank : null, pos: r.pos }).ask; }
    });
    keepEdits();
    remember();
    $('f-words').value = state.words;
    syncMyPictures();
    var notes = [capital(count(back.words.length, 'word')) + ', ' + (back.mode === 'check' ? 'a check' : 'practice') + '.'];
    if (back.mode === 'check') notes.push('A check keeps its wrong answers sealed, so they come from your changes kept on this device, or from the word list.');
    if (back.mode === 'check' && !back.words.length) notes.push('Target words are sealed inside check files to protect answers. Re-enter your word list in step 1 to rebuild.');
    if (back.teacherCode) notes.push('A teacher code cannot be read back from a file. Set it again in step 3.');
    if (back.learner) { notes.push('It was made for ' + back.learner + '. That code name is filled in at step 3.'); if ($('batch')) $('batch').open = true; }
    reopenNote('Opened ' + (back.title || 'the file') + '.', notes);
    goTo(1, true);
  }

  // ---------------------------------------------------------------------------
  // Moving between the steps
  // ---------------------------------------------------------------------------
  function goTo(wanted, quiet) {
    if (step === 2 && !quiet && pendingReview($('rows'))) return;
    var target = wanted, stop = '';
    if (target >= 2) {
      drawWords();
      stop = stopAtStep1();
      if (stop) { target = 1; setText('step-1-problem', stop); }
    }
    if (target !== 3) { clearTimeout(buildTimer); stopPreviewSession(); clearBuilt(); show('making', false); }
    var stayed = target !== wanted && target === step;
    step = target;
    editing = null;
    [1, 2, 3].forEach(function (n) { show('step-' + n, n === step); });
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      var n = Number(tab.getAttribute('data-go'));
      if (n === step) tab.setAttribute('aria-current', 'step'); else tab.removeAttribute('aria-current');
      tab.classList.toggle('is-done', n < step);
      tab.setAttribute('data-cvd-cue', n === step ? 'step-current' : (n < step ? 'step-done' : 'step-pending'));
    });
    var name = productName();
    doc.title = (name ? name + ': ' : '') + 'Make vocabulary practice, step ' + step + ' of 3';
    if (step === 1) { if ($('f-words').value !== state.words) $('f-words').value = state.words; drawWords(); }
    if (step === 2) { redraft(); drawRows(); setText('step-2-problem', ''); }
    if (step === 3) { redraft(); drawStep3(); syncMyPictures(); makeSoon(30); }
    if (!quiet && !stayed) {
      var heading = $('step-' + step + '-title');
      if (heading) { heading.focus(); scrollIntoViewRespectingMotion(heading, { block: 'start' }); }
      announce('Step ' + step + ' of 3' + (heading && heading.textContent ? ': ' + heading.textContent : '') + '.');
    }
  }

  function drawCredits() {
    var host = $('credits');
    host.textContent = '';
    (bank && Array.isArray(bank.credits) ? bank.credits : []).forEach(function (c) {
      if (!isObject(c) || !c.set) return;
      var bare = function (a) { return String(a || '').replace(/^https?:\/\//i, ''); };
      host.appendChild(el('li', '', String(c.set) + (c.author ? ', by ' + c.author : '') + (c.license ? ', license ' + c.license : '') + (c.deed ? ' (' + bare(c.deed) + ')' : '') + (c.url ? '. Source: ' + bare(c.url) : '') + '.'));
    });
  }
  // A file handed over by "Change this file" on Open a practice file (packets-open.html, packets_handoff.js): taken
  // once and deleted, then opened as if chosen here, when the word list is no longer loading.
  var handed = null;
  var handedDraft = null;
  var pendingRehearseStep2 = false;
  var pendingAutoScript = false;
  var getVocabScriptState = null;
  var pendingDraftStep = 0;
  function openPendingVocabScript() {
    if (!pendingAutoScript) return;
    pendingAutoScript = false;
    if (!state || state.mode === 'check') return;
    var pc = getPrintCards();
    if (pc && typeof pc.openVocabDiScript === 'function' && typeof getVocabScriptState === 'function') {
      pc.openVocabDiScript(getVocabScriptState());
    } else if (canLazyScript()) {
      ensurePrintCards().then(function (loaded) {
        if (loaded && typeof loaded.openVocabDiScript === 'function' && typeof getVocabScriptState === 'function') {
          loaded.openVocabDiScript(getVocabScriptState());
        }
      });
    } else {
      var btn = $('print-vocab-di-script');
      if (btn && !btn.hidden && typeof btn.click === 'function') btn.click();
    }
  }
  function normalizeDraftImgUri(uri) {
    if (typeof uri !== 'string') return '';
    var s = uri.trim();
    if (!s || s.length > 1572864) return '';
    if (/^data:image\/svg\+xml(?:;charset=[^;,]+)?,/i.test(s) && !/;base64,/i.test(s)) {
      var comma = s.indexOf(',');
      var rawSvg = comma >= 0 ? s.slice(comma + 1) : '';
      try { rawSvg = decodeURIComponent(rawSvg); } catch (_) {}
      if (!rawSvg) return '';
      try {
        s = 'data:image/svg+xml;base64,' + window.btoa(unescape(encodeURIComponent(rawSvg)));
      } catch (_) { return ''; }
    }
    if (/^data:image\/(?:png|jpeg|jpg|svg\+xml);base64,/i.test(s)) {
      if (typeof builder.validCustomDataUri === 'function') return builder.validCustomDataUri(s, art) || '';
      return /^data:image\/(?:png|jpeg|svg\+xml);base64,[A-Za-z0-9+/]+=*$/i.test(s) ? s : '';
    }
    if (/^data:image\/(?:webp|gif);base64,[A-Za-z0-9+/]+=*$/i.test(s)) return s;
    return '';
  }
  function applyVocabDraft(draft) {
    if (!draft || draft.kind !== 'vocab' || !Array.isArray(draft.entries) || !draft.entries.length) {
      reopenNote('The draft is not here any more. Type your words below to start.');
      return;
    }
    var seen = Object.create(null);
    var cleanEntries = [];
    var maxWords = builder.MAX_WORDS || 40;
    draft.entries.forEach(function (entry) {
      if (!entry || typeof entry !== 'object' || cleanEntries.length >= maxWords) return;
      var rawWord = typeof entry.word === 'string' ? entry.word.trim() : '';
      var word = typeof builder.normalizeWord === 'function' ? builder.normalizeWord(rawWord) : rawWord;
      if (!word) return;
      var key = builder.keyOf(word);
      if (!key || seen[key]) return;
      seen[key] = true;
      cleanEntries.push({
        word: word,
        key: key,
        meaning: typeof entry.meaning === 'string' ? entry.meaning.replace(/\s+/g, ' ').trim().slice(0, 300) : '',
        example: typeof entry.example === 'string' ? entry.example.replace(/\s+/g, ' ').trim().slice(0, 300) : '',
        pos: typeof entry.pos === 'string' ? entry.pos.replace(/\s+/g, ' ').trim().slice(0, 20) : '',
        sense: typeof entry.sense === 'string' ? entry.sense.trim().slice(0, 40) : '',
        imgUri: normalizeDraftImgUri(entry.imgUri),
        alt: typeof entry.alt === 'string' ? entry.alt.replace(/\s+/g, ' ').trim().slice(0, 120) : '',
      });
    });
    if (!cleanEntries.length) {
      reopenNote('No usable words were found in that draft. Type your words below to start.');
      return;
    }
    resetPreview(true);
    state.words = cleanEntries.map(function (e) { return e.word; }).join('\n').slice(0, MAX_TYPED);
    if (typeof draft.title === 'string' && draft.title.trim()) {
      state.title = draft.title.trim().slice(0, 80);
      if ($('f-title')) $('f-title').value = state.title;
    }
    if (draft.mode === 'practice' || draft.mode === 'check') {
      state.mode = draft.mode;
    }
    if (state.mode !== 'check') {
      if (typeof draft.repeatMissed === 'boolean') state.repeatMissed = draft.repeatMissed;
      if (typeof draft.teachMissed === 'boolean') state.teachMissed = draft.teachMissed;
      if (typeof draft.previewWords === 'boolean') state.previewWords = draft.previewWords;
      if (draft.openScript === true) pendingAutoScript = true;
    } else {
      pendingAutoScript = false;
    }
    syncMode();
    if ($('f-repeat-missed')) $('f-repeat-missed').checked = state.mode !== 'check' && !!state.repeatMissed;
    drawMoreSummary();
    var draftLangs = cleanHomeLanguages(draft.homeLanguages);
    if (draftLangs.length) state.homeLanguages = draftLangs;
    state.bilingualGlossary = cleanGlossaryObj(draft.bilingualGlossary);
    if (draftLangs.length || Object.keys(state.bilingualGlossary).length) {
      syncStationBilingualUi();
      if ($('station-bilingual-fold')) $('station-bilingual-fold').open = true;
    }
    if ($('f-words')) $('f-words').value = state.words;
    cleanEntries.forEach(function (e) {
      if (!e.sense) return;
      var full = e.sense.indexOf('|') >= 0 ? e.sense : (function (s) {
        var at = s.match(/^([a-z])([a-z0-9]+)$/);
        return at ? (e.key + '|' + at[1] + '|' + at[2]) : '';
      })(e.sense);
      if (full) wordEdit(e.key).sense = full;
    });
    redraft();
    cleanEntries.forEach(function (e) {
      var row = rowOf(e.key);
      if (e.meaning) {
        if (row && !row.own && row.senseId) senseEdit(row.senseId).def = e.meaning;
        else wordEdit(e.key).def = e.meaning;
      }
      if (e.example) {
        if (row && !row.own && row.senseId) senseEdit(row.senseId).example = e.example;
        else wordEdit(e.key).example = e.example;
      }
      if (e.pos && (!row || row.own)) wordEdit(e.key).pos = e.pos;
      if (e.imgUri) {
        var picCredit = { own: true };
        if (e.alt) picCredit.alt = e.alt;
        myPictures[e.key] = { dataUri: e.imgUri, credit: picCredit };
        if (edits.words[e.key]) { delete edits.words[e.key].noPicture; delete edits.words[e.key].noPictureLocal; }
      }
    });
    keepEdits();
    remember();
    redraft();
    var readyCount = rows.filter(function (r) { return !!r.def; }).length;
    var targetStep = rows.length >= 4 ? (readyCount >= 4 ? 3 : 2) : 1;
    if (targetStep >= 2 && rows.some(stillLooking)) {
      pendingDraftStep = targetStep;
      goTo(1, true);
    } else {
      pendingDraftStep = 0;
      goTo(targetStep, true);
      if (pendingAutoScript && state.mode !== 'check' && targetStep < 3 && rows.length) {
        openPendingVocabScript();
      }
    }
    var vocCodes = (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.cleanStudentCodes === 'function')
      ? window.AlloPacketHandoff.cleanStudentCodes(draft.studentCodes) : [];
    if (vocCodes.length && $('f-batch-names')) {
      $('f-batch-names').value = vocCodes.join('\n');
      drawBatch();
    }
    var notes = [];
    if (vocCodes.length) notes.push('Students (' + vocCodes.length + ' pre-filled in batch list): ' + vocCodes.join(', ') + '.');
    if (rows.length < 4) notes.push('Add ' + count(4 - rows.length, 'more word') + ' so each question has 4 choices.');
    reopenNote('Loaded ' + count(rows.length, 'word') + ' from AlloFlow.', notes);
  }
  function openHandedDraft() {
    if (handedDraft === null || bankState === 'loading') return;
    var draft = handedDraft;
    handedDraft = null;
    applyVocabDraft(draft);
  }
  function openHanded() {
    if (handed === null || bankState === 'loading') return;
    var item = handed;
    handed = null;
    reopen(item.text, item.name, item.bytes);
    if (item.openScript === true && state.mode !== 'check' && listNow().words.length >= 4) {
      pendingAutoScript = true;
      redraft();
      var readyHanded = rows.filter(function (r) { return !!r.def; }).length;
      if (readyHanded >= 4) goTo(3, true);
      else { goTo(2, true); openPendingVocabScript(); }
    }
  }
  function takeHanded() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) return;
    if (handoff.followup && typeof handoff.followup.isEditor === 'function' && handoff.followup.isEditor() && typeof handoff.followup.mount === 'function') {
      handoff.followup.mount(doc, 'vocab', function (draft) {
        if (!draft || draft.kind !== 'vocab' || !Array.isArray(draft.entries) || !draft.entries.length) return false;
        handedDraft = draft;
        openHandedDraft();
        return true;
      });
      return;
    }
    var draftHash = handoff.DRAFT_HASH || '#import-draft';
    if (typeof handoff.takeDraft === 'function' && window.location.hash === draftHash) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (!draft || draft.kind !== 'vocab' || !Array.isArray(draft.entries) || !draft.entries.length) {
          reopenNote('The draft is not here any more. Type your words below to start.');
          return;
        }
        handedDraft = draft;
        openHandedDraft();
      }, function () { reopenNote('This browser could not hand the draft over. Type your words below to start.'); });
      return;
    }
    if (typeof handoff.take !== 'function' || window.location.hash !== handoff.HASH) return;
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.take().then(function (file) {
      if (!file) { reopenNote('The file is not here any more. Choose it with Open a file I made.'); return; }
      handed = { text: new TextDecoder('utf-8').decode(file.bytes), name: file.name, bytes: file.bytes, openScript: file.openScript === true };
      openHanded();
    }, function () { reopenNote('This browser could not hand the file over. Choose it with Open a file I made.'); });
  }
  function applyStarterFallbacks(pickedSet) {
    if (!pickedSet || !Array.isArray(pickedSet.words) || bankState !== 'ready') return;
    pickedSet.words.forEach(function (it) {
      if (!it || !it.word) return;
      var key = builder.keyOf(it.word);
      var row = rowOf(key);
      if (!row || !(row.own || (row.senses.length && row.senses.every(function (s) { return s.ext === true; })))) return;
      var mine = isObject(edits.words[key]) ? edits.words[key] : {};
      if (it.definition && !mine.def) wordEdit(key).def = String(it.definition).slice(0, 300);
      if (it.example && !mine.example) wordEdit(key).example = String(it.example).slice(0, 300);
    });
    redraft();
    keepEdits();
  }
  function startBank() {
    var given = window.AlloVocabBank;
    if (!given || typeof given.load !== 'function' || typeof given.senses !== 'function') {
      bankState = 'missing';
      setText('bank-line', 'The word list could not be loaded. You can still type the meaning of each word yourself in step 2.');
      openHanded();
      openHandedDraft();
      return;
    }
    bank = given;
    bankState = 'loading';
    setText('bank-line', 'Getting the word list' + (bank.bytes > 0 ? ', about ' + fileSize(bank.bytes) : '') + '. It comes from this site and stays on this device.');
    var done = function (ok) {
      bankState = ok ? 'ready' : 'failed';
      setText('bank-line', ok ? 'The word list is ready.' : 'The word list could not be loaded. Check the connection and load the page again, or type the meaning of each word yourself in step 2.');
      if (ok) drawCredits();
      if (ok && pendingStarterSet) {
        var ps = pendingStarterSet;
        pendingStarterSet = null;
        redraft();
        applyStarterFallbacks(ps);
      }
      if (step === 1) drawWords();
      if (step === 2) { redraft(); drawRows(); }
      if (pendingRehearseStep2) {
        pendingRehearseStep2 = false;
        redraft();
        if (pendingAutoScript && state.mode !== 'check') {
          var readyCount = rows.filter(function (r) { return !!r.def; }).length;
          if (rows.length >= 4 && readyCount >= 4) goTo(3, true);
          else { goTo(rows.length >= 4 ? 2 : 1, true); openPendingVocabScript(); }
        } else {
          goTo(2, true);
        }
      } else if (pendingAutoScript && state.mode !== 'check') {
        redraft();
        if (rows.length) openPendingVocabScript();
      }
      openHanded();
      openHandedDraft();
    };
    var started;
    try { started = bank.load(); } catch (_) { started = null; }
    if (!started || typeof started.then !== 'function') { done(false); return; }
    started.then(function () { done(true); }, function () { done(false); });
  }

  var VOCAB_SIMPLE_KEY = 'alloflow-packets-vocab-simple/1';
  var VOCAB_QUICK_RECIPES = [
    { id: 'k2-picture', label: 'K–2 Core Picture Words', sub: 'Ten concrete picture-backed nouns with picture and meaning questions.',
      words: ['cat', 'dog', 'sun', 'hat', 'pig', 'bus', 'cup', 'ball', 'tree', 'fish'], types: ['picture', 'picword', 'meaning'], title: 'K–2 Core Picture Words' },
    { id: 'g35-science', label: 'Gr 3–5 Science Unit', sub: 'Eight science words with meaning and fill-the-blank questions.',
      words: ['habitat', 'predator', 'evaporate', 'gravity', 'magnet', 'weather', 'solid', 'liquid'], types: ['meaning', 'blank'], title: 'Gr 3–5 Science Unit' },
    { id: 'g48-academic', label: 'Gr 4–8 Academic Verbs', sub: 'Eight high-use school verbs with meaning, word, and blank questions.',
      words: ['analyze', 'compare', 'contrast', 'describe', 'explain', 'infer', 'predict', 'summarize'], types: ['meaning', 'word', 'blank'], title: 'Gr 4–8 Academic Verbs' },
    { id: 'el-visual', label: 'EL Visual + Bilingual Support', sub: 'Everyday picture words with picture and meaning questions plus a Spanish home-language bridge.',
      words: ['apple', 'water', 'house', 'school', 'book', 'family', 'friend', 'teacher'], types: ['picture', 'picword', 'meaning'], title: 'EL Visual Vocabulary', homeLanguages: ['es'] }
  ];
  function applyVocabSimpleView(on) {
    var mainEl = doc.querySelector('main');
    if (mainEl) mainEl.classList.toggle('vocab-simple-view', !!on);
    var btn = $('vocab-simple-view-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(!!on));
      btn.textContent = on ? 'Simple view: on' : 'Simple view: off';
    }
    if (on) {
      ['question-choices', 'picture-more', 'mode-choices', 'more', 'week-prior-fold', 'paper-more', 'station-bilingual-fold', 'batch'].forEach(function (id) {
        var fold = $(id);
        if (fold && fold.tagName === 'DETAILS') fold.open = false;
      });
    }
  }
  function mountVocabQuickRecipes() {
    var step1 = $('step-1');
    if (!step1 || $('vocab-quick-recipes')) return;
    var anchor = $('starter-row') || step1.querySelector('.field');
    var wrap = el('div', 'quick-classroom-recipes vocab-quick-recipes');
    wrap.id = 'vocab-quick-recipes';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Quick-start classroom recipes');
    var top = el('div', 'quick-classroom-recipes-top');
    top.appendChild(el('span', 'quick-classroom-recipes-head', 'Quick-start classroom recipes'));
    var simple = el('button', 'btn btn-small make-simple-toggle', 'Simple view: off');
    simple.type = 'button';
    simple.id = 'vocab-simple-view-toggle';
    simple.setAttribute('aria-pressed', 'false');
    top.appendChild(simple);
    var row = el('div', 'quick-classroom-recipes-row');
    var status = el('p', 'hint quick-classroom-recipes-status');
    status.id = 'vocab-quick-recipes-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    var btns = [];
    VOCAB_QUICK_RECIPES.forEach(function (rec) {
      var btn = el('button', 'btn btn-small', rec.label);
      btn.type = 'button';
      btn.setAttribute('data-vocab-recipe', rec.id);
      btn.setAttribute('data-cvd-cue', 'recipe');
      btn.setAttribute('aria-pressed', 'false');
      btn.title = rec.sub;
      btn.addEventListener('click', function () {
        pendingStarterSet = null;
        state.starterId = '';
        state.words = rec.words.join('\n').slice(0, MAX_TYPED);
        if ($('f-words')) $('f-words').value = state.words;
        var allowed = builder.TYPES.map(function (t) { return t.id; });
        state.types = allowed.filter(function (id) { return rec.types.indexOf(id) >= 0; });
        if (state.mode !== 'practice') { state.mode = 'practice'; try { syncMode(); } catch (_) {} }
        state.title = rec.title;
        if (rec.homeLanguages) {
          state.homeLanguages = cleanHomeLanguages(rec.homeLanguages);
          try { mountStationBilingualUi(); } catch (_) {}
        }
        remember();
        setText('step-1-problem', '');
        redraft();
        drawWords();
        btns.forEach(function (other) {
          var active = other === btn;
          other.setAttribute('aria-pressed', String(active));
          other.setAttribute('data-cvd-cue', active ? 'recipe-active' : 'recipe');
        });
        status.textContent = 'Loaded recipe: ' + rec.label + ' (' + rec.words.length + ' words). ' + rec.sub + (rec.homeLanguages ? ' Spanish home-language directions are on in Step 3.' : '') + ' Press Next to check the questions.';
        announce(status.textContent);
      });
      btns.push(btn);
      row.appendChild(btn);
    });
    wireRovingButtons(row, 'button');
    simple.addEventListener('click', function () {
      var on = simple.getAttribute('aria-pressed') !== 'true';
      applyVocabSimpleView(on);
      try { if (window.localStorage) { if (on) window.localStorage.setItem(VOCAB_SIMPLE_KEY, '1'); else window.localStorage.removeItem(VOCAB_SIMPLE_KEY); } } catch (_) {}
      status.textContent = on ? 'Simple view on: showing core 3-step controls only.' : 'Simple view off: showing all controls.';
    });
    wrap.appendChild(top);
    wrap.appendChild(row);
    wrap.appendChild(status);
    if (anchor && anchor.parentNode === step1) step1.insertBefore(wrap, anchor);
    else step1.appendChild(wrap);
    var savedSimple = false;
    try { savedSimple = !!(window.localStorage && window.localStorage.getItem(VOCAB_SIMPLE_KEY) === '1'); } catch (_) { savedSimple = false; }
    if (savedSimple) applyVocabSimpleView(true);
  }

  function vocabGlossaryTextFor(word) {
    var g = state && isObject(state.bilingualGlossary) ? state.bilingualGlossary : null;
    if (!g) return '';
    var lk = String(word || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!lk) return '';
    var keys = Object.keys(g);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].replace(/\s+/g, ' ').trim().toLowerCase() === lk && isObject(g[keys[i]])) {
        var pairs = Object.keys(g[keys[i]]).map(function (c) {
          var v = String(g[keys[i]][c] || '').replace(/\s+/g, ' ').trim();
          return v ? (c.toUpperCase() + ': ' + v) : '';
        }).filter(Boolean);
        if (pairs.length) return pairs.join(' \u00b7 ');
      }
    }
    return '';
  }
  function formatVocabWordListText() {
    var list = Array.isArray(rows) ? rows.filter(function (r) { return r && r.word; }) : [];
    if (!list.length) return '';
    var heading = String((state && state.title) || '').replace(/\s+/g, ' ').trim() || 'Vocabulary Word List';
    var lines = [heading, ''];
    list.forEach(function (r, idx) {
      var word = String(r.word || '').replace(/\s+/g, ' ').trim();
      var pos = String(r.pos || '').replace(/\s+/g, ' ').trim();
      var def = String(r.def || (r.sense && r.sense.def) || '').replace(/\s+/g, ' ').trim();
      var gloss = vocabGlossaryTextFor(word);
      var line = (idx + 1) + '. ' + word + (pos ? (' (' + pos + ')') : '');
      if (def) line += ': ' + def;
      if (gloss) line += ' [' + gloss + ']';
      lines.push(line);
    });
    return lines.join('\n');
  }
  function copyVocabTextOffline(text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var helpers = window.AlloPacketStudioHelpers;
    if (helpers && typeof helpers.copyTextSafe === 'function') {
      return helpers.copyTextSafe(payload, doc, window, { onOk: onOk, onFail: onFail });
    }
    var runFallback = function () {
      var ok = false;
      if (doc && doc.body && typeof doc.execCommand === 'function') {
        var prev = doc.activeElement || null;
        var ta = doc.createElement('textarea');
        ta.value = payload;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        try {
          doc.body.appendChild(ta);
          if (typeof ta.focus === 'function') ta.focus();
          if (typeof ta.select === 'function') ta.select();
          try { if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, ta.value.length); } catch (_) {}
          ok = !!doc.execCommand('copy');
        } catch (_) {
          ok = false;
        } finally {
          if (ta.parentNode) ta.parentNode.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
        }
      }
      if (ok) { if (typeof onOk === 'function') onOk(); }
      else if (typeof onFail === 'function') { onFail(); }
      return ok;
    };
    var cb = window.navigator && window.navigator.clipboard;
    if (cb && typeof cb.writeText === 'function') {
      try {
        var pr = cb.writeText(payload);
        if (pr && typeof pr.then === 'function') return pr.then(function () { if (typeof onOk === 'function') onOk(); }, runFallback);
      } catch (_) {}
    }
    return runFallback();
  }
  function handleCopyWordList(statusNode) {
    var activeCount = Array.isArray(rows) ? rows.filter(function (r) { return r && r.word; }).length : 0;
    var text = formatVocabWordListText();
    var announce = function (msg) {
      if (statusNode) statusNode.textContent = msg;
      var other = statusNode && statusNode.id === 'vocab-copy-list-status'
        ? $('vocab-copy-list-build-status')
        : $('vocab-copy-list-status');
      if (other && other !== statusNode) other.textContent = msg;
    };
    if (!text || !activeCount) {
      announce('Add words first to copy a word list.');
      return;
    }
    copyVocabTextOffline(text, function () {
      announce('Copied word list (' + count(activeCount, 'word') + ') as plain text.');
    }, function () {
      announce('Copy is not available in this browser.');
    });
  }
  function mountVocabCopyListControls() {
    var step2 = $('step-2');
    var rowsHost = $('rows');
    if (step2 && rowsHost && rowsHost.parentNode && !$('vocab-copy-list')) {
      var bar = el('div', 'row');
      bar.id = 'vocab-copy-list-bar';
      var copyBtn = el('button', 'btn btn-small', 'Copy word list');
      copyBtn.type = 'button';
      copyBtn.id = 'vocab-copy-list';
      copyBtn.setAttribute('data-vocab-copy-list', 'true');
      var status = el('span', 'hint', '');
      status.id = 'vocab-copy-list-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      copyBtn.addEventListener('click', function () { handleCopyWordList(status); });
      add(bar, copyBtn, status);
      rowsHost.parentNode.insertBefore(bar, rowsHost);
    }
    var paper = $('paper');
    var paperRow = paper ? paper.querySelector('.paper-row') : null;
    if (paper && paperRow && !$('vocab-copy-list-build')) {
      var buildBtn = el('button', 'btn btn-small', 'Copy word list');
      buildBtn.type = 'button';
      buildBtn.id = 'vocab-copy-list-build';
      buildBtn.setAttribute('data-vocab-copy-list', 'true');
      var buildStatus = el('p', 'hint', '');
      buildStatus.id = 'vocab-copy-list-build-status';
      buildStatus.setAttribute('role', 'status');
      buildStatus.setAttribute('aria-live', 'polite');
      buildBtn.addEventListener('click', function () { handleCopyWordList(buildStatus); });
      paperRow.appendChild(buildBtn);
      if (paperRow.nextSibling) paper.insertBefore(buildStatus, paperRow.nextSibling);
      else paper.appendChild(buildStatus);
    }
  }

  function wire() {
    ensureSrStatus();
    mountCvdPaletteToggle();
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      tab.addEventListener('click', function () { goTo(Number(tab.getAttribute('data-go'))); });
    });
    wireRovingButtons(doc.querySelector('.steps'), '.step-tab');
    Array.prototype.forEach.call(doc.querySelectorAll('.paper-row'), function (pr) { wireRovingButtons(pr, 'button, a'); });
    Array.prototype.forEach.call(doc.querySelectorAll('#modes input[name="mode"]'), function (r) {
      if (r.parentNode && r.parentNode.setAttribute) r.parentNode.setAttribute('data-cvd-cue', r.value === 'check' ? 'mode-check' : 'mode-practice');
    });
    if (doc && doc.documentElement && doc.documentElement.getAttribute('data-vocab-keys-wired') !== '1') {
      doc.documentElement.setAttribute('data-vocab-keys-wired', '1');
      doc.addEventListener('keydown', function (ev) {
        if (!ev || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (!ev.shiftKey && !ev.repeat && (ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
          ev.preventDefault();
          toggleCvdPalette();
          return;
        }
        if (ev.key === 'Escape') {
          if (typeof vocabActiveSketchClose === 'function') return;
          var rNote = $('reopen-note');
          if (rNote && !rNote.hidden) {
            ev.preventDefault();
            show('reopen-note', false);
            reopenPending = null;
            announce('Closed file notice.');
            if ($('reopen-choose')) $('reopen-choose').focus();
            return;
          }
          var reh = $('rehearse-note');
          if (reh && !reh.hidden) {
            ev.preventDefault();
            show('rehearse-note', false);
            announce('Dismissed notice.');
            return;
          }
          var proof = doc.querySelector('details.proof[open]');
          if (proof) {
            ev.preventDefault();
            proof.open = false;
            announce('Closed page details.');
            var sum = proof.querySelector('summary');
            if (sum && typeof sum.focus === 'function') sum.focus();
          }
        }
      });
    }
    mountQuickAddWordBar();
    mountVocabQuickRecipes();
    mountVocabCopyListControls();
    $('f-words').addEventListener('input', function () {
      pendingStarterSet = null;
      pendingDraftStep = 0;
      state.starterId = '';
      state.words = this.value.slice(0, MAX_TYPED);
      remember();
      setText('step-1-problem', '');
      clearTimeout(wordsTimer);
      wordsTimer = setTimeout(drawWords, 250);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.mode = radio.value; remember(); syncMode(); makeSoon(30); });
    });
    $('f-title').addEventListener('input', function () { state.title = this.value.slice(0, 80); remember(); makeSoon(400); });
    if ($('v-mix')) $('v-mix').addEventListener('change', function () {
      state.mix = this.checked;
      state.mixSeed = null;
      remember();
      syncMix();
      makeSoon(30);
    });
    if ($('v-mix-again')) $('v-mix-again').addEventListener('click', function () {
      state.mixSeed = (typeof state.mixSeed === 'number' && isFinite(state.mixSeed) ? Math.floor(state.mixSeed) : 0) + 1;
      remember();
      setText('v-mix-said', 'Mixed the questions again.');
      makeSoon(30);
    });
    if ($('f-starter')) {
      var starterApi = window.AlloPacketWordStarters;
      var starterList = starterApi && Array.isArray(starterApi.LIST) ? starterApi.LIST : [];
      if (starterList.length) {
        // 2026-11-28: sets are grouped (Phonics, Science and math ...) and show their grade band.
        var starterGroups = Object.create(null);
        starterList.forEach(function (set) {
          if (!set || !set.id || !Array.isArray(set.words) || !set.words.length) return;
          var label = set.title + (set.grades ? ', grades ' + set.grades : '') + ' (' + set.words.length + ' words)';
          var opt = el('option', '', label);
          opt.value = set.id;
          var parent = $('f-starter');
          if (set.group) {
            if (!starterGroups[set.group]) {
              starterGroups[set.group] = document.createElement('optgroup');
              starterGroups[set.group].label = set.group;
              $('f-starter').appendChild(starterGroups[set.group]);
            }
            parent = starterGroups[set.group];
          }
          parent.appendChild(opt);
        });
        show('starter-row', true);
      }
      $('f-starter').addEventListener('change', function () {
        var val = this.value;
        this.value = '';
        if (!val || !starterApi || typeof starterApi.get !== 'function') return;
        var pickedSet = starterApi.get(val);
        if (!pickedSet || !Array.isArray(pickedSet.words) || !pickedSet.words.length) return;
        state.starterId = pickedSet.id;
        state.words = pickedSet.words.map(function (it) { return it.word; }).join('\n').slice(0, MAX_TYPED);
        if (!String(state.title || '').trim()) state.title = String(pickedSet.title || '').slice(0, 80);
        $('f-words').value = state.words;
        // 2026-11-28: a set word can name the bank meaning to use (sense, when the bank lists another meaning
        // first), and a set word the core bank does not have (or has only in the extended list) keeps the set's own
        // meaning and example, so it is not left out at step 3. A choice or text the teacher already made for a word is never replaced.
        pickedSet.words.forEach(function (it) {
          if (!it || !it.word || !it.sense) return;
          var key = builder.keyOf(it.word);
          var at = String(it.sense).match(/^([a-z])([a-z0-9]+)$/);
          if (!key || !at || (isObject(edits.words[key]) && edits.words[key].sense)) return;
          wordEdit(key).sense = key + '|' + at[1] + '|' + at[2];
        });
        redraft();
        if (bankState === 'ready') {
          pendingStarterSet = null;
          applyStarterFallbacks(pickedSet);
        } else {
          pendingStarterSet = pickedSet;
          keepEdits();
        }
        setText('step-1-problem', '');
        remember();
        drawWords();
      });
    }
    if ($('f-repeat-missed')) $('f-repeat-missed').addEventListener('change', function () { state.repeatMissed = this.checked; remember(); drawMoreSummary(); makeSoon(30); });
    if ($('f-teach-missed')) $('f-teach-missed').addEventListener('change', function () { state.teachMissed = this.checked; remember(); drawMoreSummary(); makeSoon(30); });
    if ($('f-preview-words')) $('f-preview-words').addEventListener('change', function () { state.previewWords = this.checked; remember(); drawMoreSummary(); makeSoon(30); });
    if ($('f-check-read-aloud')) $('f-check-read-aloud').addEventListener('change', function () {
      state.allowReadAloudInCheck = this.checked;
      if (this.parentNode) this.parentNode.classList.toggle('is-on', this.checked);
      remember();
      if ($('f-voices')) $('f-voices').disabled = !effectiveReadAloud();
      drawMoreSummary();
      if (step === 3) makeSoon(30);
    });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () {
      state.stationMode = this.checked;
      if (this.parentNode) this.parentNode.classList.toggle('is-on', this.checked);
      remember();
      if (step === 3) makeSoon(30);
    });
    if ($('f-glossary')) $('f-glossary').addEventListener('input', function () {
      state.bilingualGlossary = parseGlossaryText(this.value);
      remember();
      if (step === 3) makeSoon(250);
    });
    mountStationBilingualUi();
    $('f-read').addEventListener('change', function () { state.readAloud = this.checked; remember(); if ($('f-voices')) $('f-voices').disabled = !effectiveReadAloud(); drawMoreSummary(); makeSoon(30); });
    if ($('f-voices')) $('f-voices').addEventListener('change', function () { state.voices = this.checked; remember(); drawMoreSummary(); makeSoon(30); });
    if ($('vocab-gen-heart-audio')) $('vocab-gen-heart-audio').addEventListener('click', function () { generateHeartFastMissingDefinitions(); });
    if ($('f-diagrams')) $('f-diagrams').addEventListener('change', function () {
      state.diagrams = this.checked;
      remember();
      if (state.diagrams && pictureState === 'idle') getPictures();
      redraft();
      drawStep3();
      makeSoon(30);
    });
    if ($('f-custom-pic')) $('f-custom-pic').addEventListener('change', function () {
      var file = this.files && this.files[0];
      var targetKey = pendingPicWord;
      pendingPicWord = '';
      this.value = '';
      if (!file || !targetKey) return;
      var finish = function (safe) {
        saveCustomPicture(targetKey, safe, 'Added picture for ');
      };
      var fallbackRead = function () {
        var _h = window.AlloPacketStudioHelpers;
        if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, 300 * 1024) : file.size > 300 * 1024) {
          setText('custom-pic-said', 'That picture is too large. Choose a smaller picture.');
          return;
        }
        if (typeof FileReader !== 'function') {
          setText('custom-pic-said', 'This browser cannot read local image files.');
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          var uri = String(reader.result || '');
          var safe = typeof builder.validCustomDataUri === 'function' ? builder.validCustomDataUri(uri, art) : (/^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/]+=*$/i.test(uri) ? uri : '');
          finish(safe);
        };
        reader.onerror = function () { setText('custom-pic-said', 'This browser could not read that image.'); };
        reader.readAsDataURL(file);
      };
      if (myWords && typeof myWords.resizeToDataUri === 'function' && typeof file.slice === 'function') {
        myWords.resizeToDataUri(file).then(function (uri) {
          var safe = typeof builder.validCustomDataUri === 'function' ? builder.validCustomDataUri(uri, art) : uri;
          finish(safe);
        }, function (err) {
          if (err && (err.code === 'not_a_picture' || err.code === 'picture_too_big')) {
            setText('custom-pic-said', said(err) || 'Could not use that image.');
          } else {
            fallbackRead();
          }
        });
      } else {
        fallbackRead();
      }
    });
    // A meaning saved on the lookup page in another tab: read the changes again.
    window.addEventListener('storage', function (e) { if (draftEdits || e.key !== EDITS_KEY) return; edits = recallEdits(); redraft(); if (step === 1) drawWords(); if (step === 2) drawRows(); if (step === 3) { drawStep3(); makeSoon(30); } });
    $('f-code').addEventListener('input', function () { makeSoon(400); });
    if ($('code-show')) $('code-show').addEventListener('click', function () {
      var input = $('f-code'), shown = input.type === 'text';
      input.type = shown ? 'password' : 'text';
      this.setAttribute('aria-pressed', String(!shown));
      this.textContent = shown ? 'Show' : 'Hide';
      this.setAttribute('aria-label', shown ? 'Show the teacher code' : 'Hide the teacher code');
    });
    $('f-batch-names').addEventListener('input', function () { setText('batch-problem', ''); applySingleCodeName(); drawBatch(); });
    if ($('f-batch-rotate')) $('f-batch-rotate').addEventListener('change', drawBatch);
    $('batch-make').addEventListener('click', saveBatchZip);
    if ($('batch-load') && $('batch-file')) {
      if (window.AlloPacketHandoff && window.AlloPacketHandoff.mountClassList) {
        window.AlloPacketHandoff.mountClassList($('f-batch-names'), $('batch-load').parentNode);
      }
      $('batch-load').addEventListener('click', function () { $('batch-file').value = ''; $('batch-file').click(); });
      $('batch-file').addEventListener('change', function () {
        var file = this.files && this.files[0];
        this.value = '';
        loadRosterFile(file);
      });
    }
    $('next-1').addEventListener('click', function () { goTo(2); });
    $('back-2').addEventListener('click', function () { goTo(1); });
    $('next-2').addEventListener('click', function () { goTo(3); });
    $('back-3').addEventListener('click', function () { goTo(2); });
    $('fix-rows').addEventListener('click', function () {
      if (typesNow().length) { goTo(2); return; }
      $('question-choices').open = true;
      var first = $('types').querySelector('input:not(:disabled)');
      if (first) first.focus();
    });
    $('save').addEventListener('click', saveFile);
    var cards = getPrintCards();
    var printCardsWired = false;
    var loadVocabPictures = symbols && media ? function () {
      if (pictureState === 'ready') return Promise.resolve(true);
      pictureState = 'loading';
      return Promise.all([media.pictures(symbols), loadExtSymbols()]).then(function (res) {
        pictureState = res[0] ? 'ready' : 'failed';
        if (pictureState === 'ready') redraft();
        return !!res[0];
      }, function () {
        pictureState = 'failed';
        return false;
      });
    } : null;
    var ownVocabPictures = function (wordList) {
      var map = Object.create(null);
      (Array.isArray(wordList) ? wordList : []).forEach(function (w) {
        var k = builder.keyOf(w);
        var wEdit = edits && edits.words && isObject(edits.words[k]) ? edits.words[k] : null;
        if (wEdit && wEdit.noPicture === true) { map[w] = { picture: { none: true } }; return; }
        var pic = myPictures[k];
        if (pic && pic.dataUri) map[w] = { picture: { dataUri: pic.dataUri, credit: pic.credit || { own: true } } };
      });
      return Promise.resolve(map);
    };
    var vocabCardsState = function () {
      return {
        words: rows.map(function (r) { return r.word; }),
        title: state.title || 'Vocabulary words',
        mode: state.mode === 'check' ? 'probe' : 'practice',
        homeLanguages: cleanHomeLanguages(state.homeLanguages),
        bilingualGlossary: state.mode !== 'check' ? cleanGlossaryObj(state.bilingualGlossary) : null,
        pictures: true,
        symbols: symbols,
        readingSymbolsExt: extSymbols,
        semantic: semantic,
        matcher: state.diagrams ? matcher : null,
        syllables: (window.AlloModules && window.AlloModules.SyllableTableEn) || null,
        loadPictures: loadVocabPictures,
        own: ownVocabPictures
      };
    };
    var vocabWorksheetState = function () {
      return {
        title: state.title || 'Vocabulary practice',
        entries: rows.map(function (r) {
          var wEdit = edits && edits.words && isObject(edits.words[r.key]) ? edits.words[r.key] : null;
          var noPic = !!(r.pictureOff || (wEdit && wEdit.noPicture === true));
          var picUri = '';
          var picSet = '';
          var picCredit = null;
          if (!noPic) {
            if (r.customPicture) {
              picUri = r.customPicture;
              picSet = 'own';
              picCredit = (myPictures[r.key] && myPictures[r.key].credit) || { own: true };
            } else if (myPictures[r.key] && myPictures[r.key].dataUri) {
              picUri = myPictures[r.key].dataUri;
              picSet = 'own';
              picCredit = myPictures[r.key].credit || { own: true };
            } else if (r.diagramSvg && !(art && art.svgRefusal(r.diagramSvg))) {
              picUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.diagramSvg);
              picSet = 'diagram';
            } else if (pictureState === 'ready') {
              var got = getSymbolEntry(r.word) || (r.pictureLookupWord ? getSymbolEntry(r.pictureLookupWord) : null);
              if (!got && matcher && typeof matcher.matchWord === 'function') {
                try {
                  var matched = matcher.matchWord({ word: r.word, lemma: r.base || '', definition: r.def || '' }, { symbols: symbols, readingSymbolsExt: extSymbols, semantic: semantic, preferDiagrams: !!state.diagrams });
                  if (matched && typeof matched.svg === 'string') got = matched;
                } catch (_) {}
              }
              if (got && typeof got.svg === 'string' && !(art && art.svgRefusal(got.svg))) {
                picUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(got.svg);
                picSet = got.set || 'mulberry';
              }
            }
          }
          return {
            word: r.word,
            meaning: r.def || '',
            example: r.example || '',
            blank: r.blank && r.blank.ask ? r.blank.ask : '',
            blankAnswer: r.blank && r.blank.answer ? r.blank.answer : r.word,
            picture: picUri,
            pictureSet: picSet,
            pictureCredit: picCredit,
            noPicture: noPic
          };
        }),
        pictures: true,
        symbols: symbols,
        readingSymbolsExt: extSymbols,
        semantic: semantic,
        matcher: state.diagrams ? matcher : null,
        syllablesTable: (window.AlloModules && window.AlloModules.SyllableTableEn) || null,
        loadPictures: loadVocabPictures,
        own: ownVocabPictures,
        homeLanguages: cleanHomeLanguages(state.homeLanguages),
        mode: state.mode === 'check' ? 'probe' : 'practice',
        teachMissed: state.mode !== 'check' && state.teachMissed !== false,
        bilingualGlossary: state.mode !== 'check' ? cleanGlossaryObj(state.bilingualGlossary) : null,
        creditLine: myWords && typeof myWords.creditLine === 'function' ? myWords.creditLine : null,
        lesson: built && built.lesson ? built.lesson : null,
        wordClips: built && built.clips ? built.clips : myClips,
        meaningClips: meaningClipsNow || null
      };
    };
    getVocabScriptState = vocabWorksheetState;
    function wirePrintCardsButtons(c) {
      if (!c || printCardsWired) return;
      printCardsWired = true;
      cards = c;
      if (typeof c.wire === 'function' && $('print-cards')) c.wire($('print-cards'), vocabCardsState);
      if (typeof c.wireVocabWorksheet === 'function' && $('print-worksheet')) c.wireVocabWorksheet($('print-worksheet'), vocabWorksheetState);
      if (typeof c.wireVocabDiScript === 'function' && $('print-vocab-di-script')) c.wireVocabDiScript($('print-vocab-di-script'), vocabWorksheetState);
      if (typeof c.wireVocabAudio === 'function' && $('worksheet-audio')) c.wireVocabAudio($('worksheet-audio'), vocabWorksheetState);
    }
    if (cards) {
      wirePrintCardsButtons(cards);
    } else if (canLazyScript()) {
      ['print-cards', 'print-worksheet', 'print-vocab-di-script', 'worksheet-audio'].forEach(function (btnId) {
        var btnEl = $(btnId);
        if (!btnEl) return;
        if (btnId === 'print-cards' || btnId === 'print-worksheet') btnEl.hidden = false;
        var onFirst = function () {
          btnEl.removeEventListener('click', onFirst);
          if (printCardsWired) return;
          ensurePrintCards().then(function (loaded) {
            if (!loaded) return;
            wirePrintCardsButtons(loaded);
            if (typeof btnEl.click === 'function') btnEl.click();
          });
        };
        btnEl.addEventListener('click', onFirst);
      });
    }
    var activeVocabPrintOpts = function () {
      var udl = { fontFamily: 'arial', pageSize: 'letter', bilingualLang: '' };
      try {
        var rawUdl = window.localStorage && typeof window.localStorage.getItem === 'function' ? window.localStorage.getItem(SHARED_UDL_KEY) : '';
        if (rawUdl) {
          var parsedUdl = readJsonSafe(rawUdl);
          if (isObject(parsedUdl)) {
            var ff = typeof parsedUdl.fontFamily === 'string' ? parsedUdl.fontFamily.trim().toLowerCase() : '';
            if (ff === 'arial' || ff === 'lexend' || ff === 'atkinson' || ff === 'opendyslexic' || ff === 'andika') udl.fontFamily = ff;
            var ps = typeof parsedUdl.pageSize === 'string' ? parsedUdl.pageSize.trim().toLowerCase() : '';
            if (ps === 'a4' || ps === 'letter') udl.pageSize = ps;
            var bi = typeof parsedUdl.bilingualLang === 'string' ? parsedUdl.bilingualLang.trim().toLowerCase() : '';
            if (bi === 'es' || bi === 'fr' || bi === 'zh' || bi === 'ar' || bi === 'vi' || bi === 'pt' || bi === 'so' || bi === 'ht' || bi === 'sw' || bi === 'fa' || bi === 'ln' || bi === 'rw' || bi === 'rn' || bi === 'ps') udl.bilingualLang = bi;
          }
        }
      } catch (_) {}
      var liveCust = null;
      if (cards && typeof cards.getCustomizerOptions === 'function') {
        try { liveCust = cards.getCustomizerOptions('vocab'); } catch (_) {}
      }
      var homeLang = (liveCust && liveCust.bilingualLang)
        || ((state && Array.isArray(state.homeLanguages) && state.homeLanguages[0]) ? state.homeLanguages[0] : udl.bilingualLang);
      var reflectOn = false;
      var refEl = $('pc-vocab-cust-reflection');
      if (refEl && typeof refEl.checked === 'boolean') reflectOn = !!refEl.checked;
      else if (liveCust && typeof liveCust.selfReflection === 'boolean') reflectOn = !!liveCust.selfReflection;
      else if (cards && typeof cards.vocabWorksheetOptions === 'function') {
        try {
          var vOpts = cards.vocabWorksheetOptions();
          if (vOpts && vOpts.selfReflection === true) reflectOn = true;
        } catch (_) {}
      }
      return {
        fontFamily: (liveCust && liveCust.fontFamily) || udl.fontFamily,
        pageSize: (liveCust && liveCust.pageSize) || udl.pageSize,
        bilingualLang: homeLang || '',
        selfReflection: reflectOn
      };
    };
    var saveTextHtmlDownload = function (html, filename) {
      if (!html || typeof Blob !== 'function' || !window.URL || typeof window.URL.createObjectURL !== 'function') return false;
      var url = '';
      try { url = URL.createObjectURL(new Blob([html], { type: 'text/html' })); } catch (_) { url = ''; }
      if (!url) return false;
      download(url, filename);
      window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      return true;
    };
    var withVocabPicturesReady = function (fn) {
      if (pictureState !== 'ready' && symbols && typeof symbols.ready === 'function' && symbols.ready()) {
        pictureState = 'ready';
      }
      if (pictureState === 'ready' || pictureState === 'failed' || typeof loadVocabPictures !== 'function') {
        fn();
        return;
      }
      Promise.resolve(loadVocabPictures()).then(function () { fn(); }, function () { fn(); });
    };
    var vocabDocxPromise = null;
    function ensureVocabDocx() {
      if (window.AlloPacketDocx && typeof window.AlloPacketDocx.buildVocabDocx === 'function' && typeof window.AlloPacketDocx.exportBraillePrepText === 'function') {
        return Promise.resolve(window.AlloPacketDocx);
      }
      if (vocabDocxPromise) return vocabDocxPromise;
      vocabDocxPromise = new Promise(function (resolve, reject) {
        var existing = doc.querySelector('script[src="packets_docx.js"]');
        if (existing && existing.getAttribute('data-loaded') === '1') {
          if (window.AlloPacketDocx) resolve(window.AlloPacketDocx);
          else reject(new Error('The worksheet tools did not load.'));
          return;
        }
        var s = doc.createElement('script');
        s.src = 'packets_docx.js';
        s.async = false;
        s.onload = function () {
          s.setAttribute('data-loaded', '1');
          if (window.AlloPacketDocx) resolve(window.AlloPacketDocx);
          else reject(new Error('The worksheet tools did not load.'));
        };
        s.onerror = function () {
          vocabDocxPromise = null;
          reject(new Error('Could not load packets_docx.js'));
        };
        (doc.head || doc.documentElement).appendChild(s);
      });
      return vocabDocxPromise;
    }

    function buildVocabStudentTviData() {
      var wsState = vocabWorksheetState();
      var entries = Array.isArray(wsState.entries) ? wsState.entries.filter(function (e) { return e && e.word; }) : [];
      var isCheck = wsState.mode === 'probe';
      var sortedWords = entries.map(function (e) { return String(e.word); }).sort(function (a, b) { return a.localeCompare(b); });
      var defList = entries.map(function (e, i) { return { text: String(e.meaning || ''), idx: i }; }).filter(function (d) { return d.text; });
      // Deterministic non-aligned order for student matching (rotate by 1 or sort by definition text).
      defList.sort(function (a, b) { return a.text.localeCompare(b.text); });
      var matchWords = entries.map(function (e) { return { word: String(e.word) }; });
      var matchDefs = defList.map(function (d, idx) {
        return { letter: String.fromCharCode(65 + (idx % 26)), text: d.text };
      });
      var clozeItems = entries.map(function (e, idx) {
        if (e.blank) {
          return { num: idx + 1, sentence: String(e.blank), hasCloze: true };
        }
        return { num: idx + 1, word: String(e.word), hasCloze: false, prompt: 'Write a sentence using "' + String(e.word) + '":' };
      });
      var title = String(wsState.title || state.title || 'Vocabulary practice').trim() || 'Vocabulary practice';
      var subtitle = isCheck ? 'Student Copy' : 'Vocabulary Practice (Student Copy)';
      return {
        title: title,
        subtitle: subtitle,
        isCheck: isCheck,
        docxModel: {
          title: title,
          subtitle: subtitle,
          mode: wsState.mode,
          wordBankOn: !isCheck,
          wordBank: isCheck ? [] : sortedWords,
          matchWords: matchDefs.length ? matchWords : [],
          matchDefs: matchDefs,
          clozeItems: clozeItems,
          entries: entries.map(function (e) { return { word: String(e.word) }; }),
          answerKeyOn: false,
          answerKey: false,
          selfReflection: false
        },
        textPayload: {
          title: title,
          subtitle: subtitle,
          directions: 'Match each vocabulary word to its meaning, then complete each sentence.',
          sections: (isCheck ? [] : [{
            heading: 'Word Bank',
            items: [sortedWords.join(', ')]
          }]).concat([
            {
              heading: 'Part 1 \u2014 Vocabulary Words',
              directions: 'Write the letter of the matching meaning next to each word.',
              items: entries.map(function (e) { return String(e.word) + ' \u2014 ____'; })
            },
            {
              heading: 'Meanings',
              items: matchDefs.map(function (d) { return d.letter + '. ' + d.text; })
            },
            {
              heading: 'Part 2 \u2014 Fill in the Blank',
              directions: 'Complete each sentence with the best vocabulary word.',
              items: clozeItems.map(function (it) { return it.hasCloze ? it.sentence : it.prompt; })
            }
          ])
        }
      };
    }

    function saveVocabTviCopy(format) {
      var status = $('vocab-tvi-status');
      if (status && status.getAttribute('aria-busy') === 'true') return;
      var data = buildVocabStudentTviData();
      if (!data.docxModel.entries.length) {
        if (status) status.textContent = 'Add vocabulary words first.';
        return;
      }
      var large = format === 'large';
      if (status) {
        status.setAttribute('aria-busy', 'true');
        status.textContent = 'Preparing the worksheet\u2026';
      }
      ensureVocabDocx().then(function (api) {
        var baseName = fileName(data.title, '').replace(/\.html$/i, '') || 'vocabulary';
        var filename, started;
        if (format === 'text') {
          filename = baseName + '-braille-prep.txt';
          started = api.downloadText(api.exportBraillePrepText(data.textPayload), filename, window, doc);
        } else {
          var density = large ? 'largePrintAPH' : 'braillePrep';
          filename = baseName + (large ? '-large-print.docx' : '-braille-prep.docx');
          var res = api.buildVocabDocx(data.docxModel, {
            zip: window.AlloPacketZip,
            density: density,
            answerKeyOn: false,
            answerKey: false,
            selfReflection: false,
            filename: filename
          });
          filename = res.filename;
          started = api.downloadDocx(res, window, doc);
        }
        if (!started) throw new Error('This browser could not start the download. Try another browser.');
        if (status) status.textContent = 'Download started for ' + filename + '.';
        announce('Download started for ' + filename + '.');
      }).catch(function (err) {
        if (status) status.textContent = 'Could not make the worksheet. ' + said(err);
      }).then(function () {
        if (status) status.removeAttribute('aria-busy');
      });
    }

    function mountVocabTviExports() {
      if ($('vocab-tvi-exports')) return;
      var host = $('paper');
      if (!host) return;
      var sec = el('section', 'field');
      sec.id = 'vocab-tvi-exports';
      sec.setAttribute('aria-labelledby', 'vocab-accessible-copies');
      var h = el('h4', '', 'Student copies for large print or braille preparation');
      h.id = 'vocab-accessible-copies';
      var hint = el('p', 'hint', 'These files contain the vocabulary practice items only. The answer key and teacher notes stay in the teacher copy. Ask a teacher of students with visual impairments to review the linear files before braille transcription.');
      var row = el('div', 'actions');
      [
        ['large', 'APH Large Print \u00b7 20 pt (.docx)'],
        ['braille', 'Braille-Prep Linear (.docx)'],
        ['text', 'Braille-Prep Linear (.txt)']
      ].forEach(function (pair) {
        var b = el('button', 'btn btn-small', pair[1]);
        b.type = 'button';
        b.setAttribute('data-tvi-copy', pair[0]);
        b.addEventListener('click', function () { saveVocabTviCopy(pair[0]); });
        row.appendChild(b);
      });
      var st = el('p', 'actions-note');
      st.id = 'vocab-tvi-status';
      st.setAttribute('role', 'status');
      st.setAttribute('aria-atomic', 'true');
      sec.appendChild(h);
      sec.appendChild(hint);
      sec.appendChild(row);
      sec.appendChild(st);
      var anchor = $('bundle-hint');
      if (anchor && anchor.parentNode === host) host.insertBefore(sec, anchor);
      else host.appendChild(sec);
    }
    mountVocabTviExports();

    if ((cards ? typeof cards.buildVocabFrayerHtml === 'function' : canLazyScript()) && $('print-frayer')) {
      $('print-frayer').hidden = false;
      $('print-frayer').addEventListener('click', function () {
        ensurePrintCards().then(function (c) {
          if (!c || typeof c.buildVocabFrayerHtml !== 'function') return;
          wirePrintCardsButtons(c);
          withVocabPicturesReady(function () {
            var wsState = vocabWorksheetState();
            if (!wsState.entries || !wsState.entries.length) return;
            var po = activeVocabPrintOpts();
            var html = c.buildVocabFrayerHtml(wsState, {
              pictures: true,
              mode: wsState.mode,
              fontFamily: po.fontFamily,
              pageSize: po.pageSize,
              bilingualLang: po.bilingualLang,
              homeLanguages: wsState.homeLanguages,
              bilingualGlossary: wsState.bilingualGlossary,
              selfReflection: po.selfReflection
            });
            saveTextHtmlDownload(html, fileName(wsState.title || state.title || 'vocabulary', '-frayer-models.html'));
          });
        });
      });
    }
    if ((cards || canLazyScript()) && $('download-frayer-docx')) {
      $('download-frayer-docx').hidden = false;
      $('download-frayer-docx').addEventListener('click', function () {
        var btn = $('download-frayer-docx');
        var prevText = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = 'Preparing Word file...'; }
        var restore = function () {
          if (btn) { btn.disabled = false; btn.textContent = prevText || 'Frayer Model (.docx)'; }
        };
        ensurePrintCards().then(function (c) {
          if (!c) { restore(); return; }
          wirePrintCardsButtons(c);
          try {
            withVocabPicturesReady(function () {
              try {
                var wsState = vocabWorksheetState();
                if (!wsState.entries || !wsState.entries.length) { restore(); return; }
                var po = activeVocabPrintOpts();
                var frayerModel = {
                  title: wsState.title || state.title || 'Vocabulary Frayer Models',
                  words: wsState.entries.map(function (e) {
                    return {
                      word: e.word,
                      meaning: e.meaning || '',
                      definition: e.meaning || '',
                      example: e.example || '',
                      picture: e.picture || '',
                      pictureUri: e.picture || ''
                    };
                  }),
                  mode: wsState.mode,
                  fontFamily: po.fontFamily,
                  pageSize: po.pageSize,
                  bilingualLang: po.bilingualLang,
                  homeLanguages: wsState.homeLanguages,
                  bilingualGlossary: wsState.bilingualGlossary,
                  workedExamples: wsState.mode !== 'probe' ? [
                    { label: 'Frayer Model Example ("Mammal")', text: 'Definition: Warm-blooded animal with hair or fur. Characteristics: Feeds milk to its young. Examples: Dog, whale, bat. Non-Examples: Frog, snake, robin.' }
                  ] : undefined,
                  selfReflection: po.selfReflection
                };
                var loadDocx = typeof c.ensureDocx === 'function'
                  ? c.ensureDocx()
                  : Promise.resolve(window.AlloPacketDocx || window.AlloPacketsDocx || null);
                Promise.resolve(loadDocx).then(function (docxMod) {
                  if (!docxMod || typeof docxMod.buildVocabFrayerDocx !== 'function') return;
                  var prep = typeof c.prepareDocxModelAsync === 'function'
                    ? c.prepareDocxModelAsync(docxMod, frayerModel)
                    : Promise.resolve(frayerModel);
                  return Promise.resolve(prep).then(function (prepared) {
                    var outName = fileName(frayerModel.title, '-frayer-models.docx');
                    var res = docxMod.buildVocabFrayerDocx(prepared || frayerModel, {
                      zip: window.AlloPacketZip,
                      filename: outName
                    });
                    if (res && typeof docxMod.downloadDocx === 'function') {
                      docxMod.downloadDocx(res, window, doc);
                    } else if (res && res.bytes && typeof Blob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
                      var u = URL.createObjectURL(new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
                      download(u, res.filename || outName);
                      window.setTimeout(function () { try { URL.revokeObjectURL(u); } catch (_) {} }, 10000);
                    }
                  });
                }).catch(function () {}).then(restore, restore);
              } catch (_) {
                restore();
              }
            });
          } catch (_) {
            restore();
          }
        }, restore);
      });
    }
    if ((cards ? typeof cards.buildVocabDuplexFlashcardsHtml === 'function' : canLazyScript()) && $('print-flashcards')) {
      $('print-flashcards').hidden = false;
      $('print-flashcards').addEventListener('click', function () {
        ensurePrintCards().then(function (c) {
          if (!c || typeof c.buildVocabDuplexFlashcardsHtml !== 'function') return;
          wirePrintCardsButtons(c);
          withVocabPicturesReady(function () {
            var wsState = vocabWorksheetState();
            if (!wsState.entries || !wsState.entries.length) return;
            var po = activeVocabPrintOpts();
            var html = c.buildVocabDuplexFlashcardsHtml(wsState, {
              pictures: true,
              mode: wsState.mode,
              fontFamily: po.fontFamily,
              pageSize: po.pageSize,
              bilingualLang: po.bilingualLang,
              homeLanguages: wsState.homeLanguages,
              bilingualGlossary: wsState.bilingualGlossary
            });
            saveTextHtmlDownload(html, fileName(wsState.title || state.title || 'vocabulary', '-study-flashcards.html'));
          });
        });
      });
    }
    if ($('send-to-playlist')) $('send-to-playlist').addEventListener('click', function () {
      if (!built || !built.html || !window.AlloPacketHandoff || typeof window.AlloPacketHandoff.sendToPlaylist !== 'function') return;
      try {
        var bytes = new TextEncoder().encode(built.html);
        window.AlloPacketHandoff.sendToPlaylist({ name: built.name || 'vocabulary.html', bytes: bytes.buffer });
      } catch (_) {}
    });
    if ($('btn-cognate-detective')) $('btn-cognate-detective').addEventListener('click', function () {
      var btn = $('btn-cognate-detective');
      if (btn) btn.disabled = true;
      var loadScript = function (src) {
        return new Promise(function (resolve, reject) {
          var ex = doc.querySelector('script[src="' + src + '"]');
          if (ex && ex.getAttribute('data-loaded') === '1') { resolve(); return; }
          var s = doc.createElement('script');
          s.src = src; s.async = false;
          s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
          s.onerror = function () { reject(new Error('Could not load ' + src)); };
          doc.head.appendChild(s);
        });
      };
      loadScript('packets_cognate_bridge.js').then(function () {
        var api = window.AlloPacketCognateBridge;
        if (!api || typeof api.buildCognateBridgePacket !== 'function') throw new Error('Cognate bridge did not load.');
        var langs = cleanHomeLanguages(state.homeLanguages);
        var pickLang = langs.indexOf('fr') >= 0 ? 'fr' : (langs.indexOf('pt') >= 0 ? 'pt' : 'es');
        var listWords = (rows || []).map(function (r) { return r && r.word; }).filter(Boolean);
        var res = api.buildCognateBridgePacket({ loader: loader, lang: pickLang, words: listWords });
        var url = URL.createObjectURL(new Blob([res.html], { type: 'text/html;charset=utf-8' }));
        var link = doc.createElement('a');
        link.href = url; link.download = res.fileName;
        doc.body.appendChild(link);
        link.click();
        doc.body.removeChild(link);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
        say('Saved ' + res.fileName + ' (' + res.itemCount + ' bilingual cognate & false-friend items).');
      }).catch(function (err) {
        problem('Could not build Cognate Detective: ' + (said(err) || 'try again.'));
      }).finally(function () { if (btn) btn.disabled = false; });
    });
    if ($('btn-vocab-frayer-cards')) $('btn-vocab-frayer-cards').addEventListener('click', function () {
      var btn = $('btn-vocab-frayer-cards');
      if (btn) btn.disabled = true;
      var loadScript = function (src) {
        return new Promise(function (resolve, reject) {
          var ex = doc.querySelector('script[src="' + src + '"]');
          if (ex && ex.getAttribute('data-loaded') === '1') { resolve(); return; }
          var s = doc.createElement('script');
          s.src = src; s.async = false;
          s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
          s.onerror = function () { reject(new Error('Could not load ' + src)); };
          doc.head.appendChild(s);
        });
      };
      loadScript('packets_literacy_desk_cards.js').then(function () {
        var api = window.AlloPacketLiteracyDeskCards;
        if (!api || typeof api.buildFrayerVocabCardsHtml !== 'function') throw new Error('Frayer card builder did not load.');
        var activeRows = (state.rows || []).map(function (r) {
          var wp = (builder && typeof builder.analyzeWordParts === 'function') ? builder.analyzeWordParts(r.word) : null;
          return {
            word: r.word,
            def: r.def || '',
            parts: wp && wp.partsLabel ? wp.partsLabel : '',
            example: r.example || (Array.isArray(r.sentences) && r.sentences[0]) || ''
          };
        });
        var title = String(($('f-title') && $('f-title').value) || 'Vocabulary Frayer Study Cards').trim();
        var res = api.buildFrayerVocabCardsHtml({ title: title, rows: activeRows });
        var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement('a');
        a.href = url; a.download = res.fileName;
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
        setText('making-said', 'Downloaded ' + res.fileName + ' (' + res.cardCount + ' printable Frayer cards).');
      }).catch(function (err) {
        setText('making-said', 'Could not build Frayer Study Cards: ' + String((err && err.message) || err));
      }).finally(function () { if (btn) btn.disabled = false; });
    });
    if ($('btn-vocab-cognate-poster')) $('btn-vocab-cognate-poster').addEventListener('click', function () {
      var btn = $('btn-vocab-cognate-poster');
      if (btn) btn.disabled = true;
      var loadScript = function (src) {
        return new Promise(function (resolve, reject) {
          var ex = doc.querySelector('script[src="' + src + '"]');
          if (ex && ex.getAttribute('data-loaded') === '1') { resolve(); return; }
          var s = doc.createElement('script');
          s.src = src; s.async = false;
          s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
          s.onerror = function () { reject(new Error('Could not load ' + src)); };
          doc.head.appendChild(s);
        });
      };
      Promise.all([
        loadScript('packets_cognate_bridge.js'),
        loadScript('packets_literacy_desk_cards.js'),
      ]).then(function () {
        var api = window.AlloPacketLiteracyDeskCards;
        if (!api || typeof api.buildCognateAnchorPosterHtml !== 'function') throw new Error('Cognate anchor builder did not load.');
        var res = api.buildCognateAnchorPosterHtml({ cognateBridge: window.AlloPacketCognateBridge || null });
        var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement('a');
        a.href = url; a.download = res.fileName;
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
        setText('making-said', 'Downloaded ' + res.fileName + ' (' + res.cognateCount + ' academic cognates + ' + res.falseFriendCount + ' false-friend watchouts, zero scripts).');
      }).catch(function (err) {
        setText('making-said', 'Could not build Cognate Anchor Chart: ' + String((err && err.message) || err));
      }).finally(function () { if (btn) btn.disabled = false; });
    });
    if ($('btn-vocab-family-slip')) $('btn-vocab-family-slip').addEventListener('click', function () {
      var btn = $('btn-vocab-family-slip');
      if (btn) btn.disabled = true;
      var loadScript = function (src) {
        return new Promise(function (resolve, reject) {
          var ex = doc.querySelector('script[src="' + src + '"]');
          if (ex && ex.getAttribute('data-loaded') === '1') { resolve(); return; }
          var s = doc.createElement('script');
          s.src = src; s.async = false;
          s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
          s.onerror = function () { reject(new Error('Could not load ' + src)); };
          doc.head.appendChild(s);
        });
      };
      loadScript('packets_family_note.js').then(function () {
        var fnApi = window.AlloPacketFamilyNote;
        if (!fnApi || typeof fnApi.buildFamilyPracticeNoteHtml !== 'function') throw new Error('Family note builder did not load.');
        var items = (state.rows || []).slice(0, 8).map(function (r) {
          return { primary: r.word, secondary: r.def || '' };
        });
        var title = String(($('f-title') && $('f-title').value) || 'Unit Vocabulary').trim();
        var firstLang = (Array.isArray(state.homeLanguages) && state.homeLanguages[0]) || 'en';
        var html = fnApi.buildFamilyPracticeNoteHtml({
          title: title,
          studioLabel: 'AlloFlow Deep Vocabulary',
          homeLang: firstLang,
          literacySkill: 'deep_vocab',
          items: items,
          stationBilingual: window.AlloPacketStationBilingual,
        });
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'vocabulary';
        var fname = slug + '__family-vocab-slip.html';
        var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement('a');
        a.href = url; a.download = fname;
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
        setText('making-said', 'Downloaded ' + fname + ' (2-up zero-script Family Vocabulary Slip).');
      }).catch(function (err) {
        setText('making-said', 'Could not build Family Vocabulary Slip: ' + String((err && err.message) || err));
      }).finally(function () { if (btn) btn.disabled = false; });
    });
    if ($('download-deep-week-zip')) $('download-deep-week-zip').addEventListener('click', function () {
      var zipKit = window.AlloPacketZip;
      if (!zipKit || typeof zipKit.create !== 'function' || !built || !built.lesson || typeof builder.buildDeepVocabCycleZip !== 'function') return;
      var btn = $('download-deep-week-zip');
      var prevText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Building Deep 4-Day Cycle...'; }
      var restore = function () { if (btn) { btn.disabled = false; btn.textContent = prevText || 'Make a Deep 4-Day Cycle (.zip)'; } };
      var loadOpt = function (src) {
        return new Promise(function (resolve) {
          var ex = doc.querySelector('script[src="' + src + '"]');
          if (ex && ex.getAttribute('data-loaded') === '1') { resolve(); return; }
          var s = doc.createElement('script');
          s.src = src; s.async = false;
          s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
          s.onerror = function () { resolve(); };
          doc.head.appendChild(s);
        });
      };
      Promise.all([
        loadOpt('packets_cognate_bridge.js'),
        loadOpt('packets_family_note.js'),
      ]).then(function () {
        var readyRows = (rows || []).filter(function (r) { return r && r.def; });
        if (!readyRows.length) return;
        var baseTitle = (built.lesson && built.lesson.title) || state.title || 'Unit Vocabulary';
        var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
        var res = builder.buildDeepVocabCycleZip({
          zipApi: zipKit,
          loader: activeLoader,
          rows: readyRows,
          bank: bankState === 'ready' ? bank : null,
          title: baseTitle,
          clips: built.clips || null,
          meaningClips: meaningClipsNow || null,
          voices: state.voices,
          syllables: sylTbl,
          stationMode: !!state.stationMode,
          homeLanguages: cleanHomeLanguages(state.homeLanguages),
          stationBilingual: window.AlloPacketStationBilingual || null,
          cognateBridge: window.AlloPacketCognateBridge || null,
          familyNote: window.AlloPacketFamilyNote || null,
        });
        var zipName = fileName(baseTitle, '-deep-4day-cycle.zip');
        var url = URL.createObjectURL(new Blob(res.parts, { type: 'application/zip' }));
        var link = doc.createElement('a');
        link.href = url;
        link.download = zipName;
        doc.body.appendChild(link);
        link.click();
        doc.body.removeChild(link);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
        say('Saved ' + zipName + ' (' + res.files.length + ' files: 4-Day Spaced Cycle + Family Slip & bonus Cognate Detective when matched).');
      }).catch(function (err) {
        problem('Could not build Deep 4-Day Cycle: ' + (said(err) || 'try again.'));
      }).finally(restore);
    });
    if ($('download-week-zip')) $('download-week-zip').addEventListener('click', function () {
      if (!built || !built.html || state.mode === 'check') return;
      var zipKit = window.AlloPacketZip;
      if (!zipKit || typeof zipKit.create !== 'function') return;
      var btn = $('download-week-zip');
      var prevText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Building 4-day week...'; }
      var restore = function () {
        if (btn) { btn.disabled = false; btn.textContent = prevText || 'Make a 4-day week (.zip)'; }
      };
      var esc = function (s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
          return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;';
        }).replace(/\x27/g, '&#39;');
      };
      var glossFor = function (word) {
        var g = state.bilingualGlossary && typeof state.bilingualGlossary === 'object' ? state.bilingualGlossary : null;
        if (!g) return '';
        var lk = String(word || '').trim().toLowerCase();
        var keys = Object.keys(g);
        for (var i = 0; i < keys.length; i++) {
          if (keys[i].trim().toLowerCase() === lk && g[keys[i]] && typeof g[keys[i]] === 'object') {
            return Object.keys(g[keys[i]]).map(function (c) { return c.toUpperCase() + ': ' + g[keys[i]][c]; }).join(' · ');
          }
        }
        return '';
      };
      var buildTeacherWeekGuideHtml = function (weekRows, baseTitle, priorCount) {
        var cvdOn = isCvdActive();
        var csp = 'default-src \x27none\x27; style-src \x27unsafe-inline\x27; script-src \x27none\x27; connect-src \x27none\x27; form-action \x27none\x27; base-uri \x27none\x27';
        var cvdCss = cvdOn ? ':root{--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73}h2{border-bottom-color:#0072B2}.card{border-left:4px solid #0072B2}.di-fix{border-color:#D55E00}.di-paper-log{border-color:#009E73}' : '';
        var wordBlocks = weekRows.map(function (r, idx) {
          var gl = glossFor(r.word);
          var ex = r.example ? String(r.example) : ('Use ' + r.word + ' in a classroom sentence.');
          return '<article class="card"><div class="card-head"><h3>' + (idx + 1) + '. ' + esc(r.word) + (gl ? ' <span class="gloss">(' + esc(gl) + ')</span>' : '') + '</h3><span class="tally" aria-hidden="true">[ + ] [ &minus; ]</span></div>' +
            '<p><strong>Say:</strong> “Our word is <em>' + esc(r.word) + '</em>. Say it with me: <em>' + esc(r.word) + '</em>.”</p>' +
            '<p><strong>Plain meaning:</strong> “<em>' + esc(r.word) + '</em> means ' + esc(r.def || '') + '.”</p>' +
            '<p><strong>Example:</strong> “' + esc(ex) + '”</p>' +
            '<p><strong>Partner check:</strong> “Turn to a partner and give one example of <em>' + esc(r.word) + '</em> (or tell what it is not).”</p></article>';
        }).join('');
        return '<!doctype html><html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' + csp + '">' +
          '<title>Teacher Week Guide — ' + esc(baseTitle) + '</title>' +
          '<style>@page{size:letter;margin:0.5in}body{font-family:Arial,Helvetica,sans-serif;color:#111;max-width:740px;margin:0 auto;padding:18px;font-size:13px;line-height:1.45}h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:16px 0 6px;border-bottom:1px solid #ccc;padding-bottom:3px}h3{font-size:14px;margin:0 0 4px}.sub{color:#444;margin:0 0 10px}.card{border:1px solid #333;border-radius:8px;padding:10px 12px;margin:8px 0;break-inside:avoid}.card-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.tally{white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:12px}.di-fix{border:1px dashed #333;border-radius:6px;padding:8px 10px;margin:10px 0;break-inside:avoid}.di-paper-log{border:1px solid #333;border-radius:6px;padding:7px 10px;margin:12px 0 4px;font-size:12px;break-inside:avoid}.gloss{font-weight:400;color:#333}p{margin:3px 0}ol{margin:4px 0 8px;padding-left:20px}:focus-visible{outline:3px solid #0072B2;outline-offset:2px}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}@media (forced-colors: active){.card,.di-fix,.di-paper-log{border:1px solid CanvasText}}@media print{body{padding:0}}' + cvdCss + '</style></head><body><main>' +
          '<h1>Teacher Week Guide: ' + esc(baseTitle) + '</h1>' +
          '<p class="sub">' + weekRows.length + ' focus words' + (priorCount ? (' + ' + priorCount + ' earlier-week review words on Day 4') : '') + ' · Designed for explicit instruction across 4 to 5 short sittings (5–8 words/week recommended). Runs offline on this device.</p>' +
          '<h2>Weekly routine at a glance</h2><ol>' +
          '<li><strong>Day 1 — Meet the words:</strong> Introduce each word below first, then students open <code>01-Day1-Meet-the-Words.html</code> (word preview cards on before Question 1).</li>' +
          '<li><strong>Day 2 — Words in sentences:</strong> Review 2 tricky words aloud, then students open <code>02-Day2-Words-in-Sentences.html</code> (context blanks and meaning-to-word).</li>' +
          '<li><strong>Day 3 — Say it and write it (with people):</strong> Print <code>03-Day3-Say-It-and-Write-It-Half-Page.html</code>. Students explain each word aloud to a partner and finish the sentence frames on paper.</li>' +
          '<li><strong>Day 4 — Mixed review:</strong> Students open <code>04-Day4-Mixed-Review.html</code> (mixed types + missed items come back once' + (priorCount ? ' + earlier-week review words' : '') + ').</li>' +
          '<li><strong>Optional Day 5 — Informal check:</strong> Students open <code>05-Day5-Optional-Informal-Check.html</code> (1 try per item; informal classroom check only).</li></ol>' +
          '<div class="di-fix" data-week-di-fix="1"><p><strong>Fix a miss right away (4 steps):</strong> 1. <em>My turn</em> (restate the word &amp; crisp meaning immediately) &rarr; 2. <em>Together</em> (say it aloud together in a short sentence) &rarr; 3. <em>Your turn</em> (student gives an example or non-example alone) &rarr; 4. <em>Come back</em> (mark &minus; above and return after 2 words).</p></div>' +
          '<h2>Introduce each word (say the lines in quotes)</h2>' + wordBlocks +
          '<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div>' +
          '</main></body></html>';
      };
      var buildDay3HalfPageHtml = function (weekRows, baseTitle) {
        var cvdOn = isCvdActive();
        var csp = 'default-src \x27none\x27; style-src \x27unsafe-inline\x27; script-src \x27none\x27; connect-src \x27none\x27; form-action \x27none\x27; base-uri \x27none\x27';
        var cvdCss = cvdOn ? ':root{--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73}.half{border-left:4px solid #0072B2}th{border-bottom:2px solid #0072B2}.cut{border-top-color:#D55E00}' : '';
        var rowsHtml = weekRows.map(function (r, idx) {
          var gl = glossFor(r.word);
          return '<tr><td><strong>' + (idx + 1) + '. ' + esc(r.word) + '</strong>' + (gl ? '<br><span class="gloss">' + esc(gl) + '</span>' : '') + '</td>' +
            '<td>&#9744; Said it aloud<br>&#9744; Told a partner</td>' +
            '<td>I would use <em>' + esc(r.word) + '</em> when _____________________________.</td></tr>';
        }).join('');
        var half = '<article class="half"><h1>Day 3 — Say It &amp; Write It: ' + esc(baseTitle) + '</h1>' +
          '<p class="sub">Code name: ___________________ &nbsp; Date: _____________ &nbsp; Partner talk first, then finish each sentence frame.</p>' +
          '<table aria-label="Vocabulary partner talk and sentence practice"><thead><tr><th scope="col">Word</th><th scope="col">Partner talk</th><th scope="col">Finish the sentence in your own words</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
          '<p class="prompt"><strong>Partner prompt:</strong> Pick two words above and explain how they connect (or how they are different).</p></article>';
        return '<!doctype html><html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' + csp + '">' +
          '<title>Day 3 Say It &amp; Write It — ' + esc(baseTitle) + '</title>' +
          '<style>@page{size:letter;margin:0.4in}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0;padding:14px;font-size:11.5px;line-height:1.35}.half{border:1px solid #333;border-radius:8px;padding:10px 12px;margin-bottom:12px;break-inside:avoid}.cut{border-top:1px dashed #666;text-align:center;font-size:10px;color:#555;margin:8px 0;padding-top:2px}h1{font-size:14.5px;margin:0 0 2px}.sub{margin:0 0 6px;color:#444;font-size:10.5px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #555;padding:5px 6px;text-align:left;vertical-align:top}th{background:#f2f2f2}.gloss{color:#444;font-style:italic;font-size:10.5px}.prompt{margin:6px 0 0}:focus-visible{outline:3px solid #0072B2;outline-offset:2px}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}@media (forced-colors: active){.half,th,td{border:1px solid CanvasText}}@media print{body{padding:0}}' + cvdCss + '</style></head><body><main>' +
          half + '<div class="cut">&#9986; Cut along dashed line (2 half-pages per sheet)</div>' + half + '</main></body></html>';
      };
      var buildDayPacket = function (dayRows, cfg) {
        var sylTbl = (window.AlloModules && window.AlloModules.SyllableTableEn) || null;
        var mode = cfg.mode || 'practice';
        var useMix = mode !== 'check' && cfg.types.length >= 2;
        var vOpts = {
          loader: loader, rows: dayRows, types: cfg.types, mode: mode, title: cfg.title,
          readAloud: mode === 'check' ? !!state.allowReadAloudInCheck : effectiveReadAloud(),
          voices: state.voices, clips: built.clips || null,
          pictures: pictureState === 'ready' ? symbols : null,
          readingSymbolsExt: pictureState === 'ready' ? extSymbols : null,
          semantic: semantic, diagrams: !!state.diagrams, matcher: matcher, art: art, syllables: sylTbl
        };
        if (mode === 'check') vOpts.allowReadAloudInCheck = !!state.allowReadAloudInCheck;
        if (meaningClipsNow) vOpts.meaningClips = meaningClipsNow;
        if (useMix) vOpts.order = 'mix';
        var dayLesson = builder.lessonFromVocab(vOpts);
        var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
        var pOpts = {
          lesson: dayLesson, loader: activeLoader, rows: dayRows,
          bank: bankState === 'ready' ? bank : null,
          teacherCode: mode === 'check' ? codeNow() : '',
          learner: '', voices: state.voices, diagrams: !!state.diagrams,
          repeatMissed: mode !== 'check' && !!cfg.repeatMissed,
          teachMissed: mode !== 'check',
          previewWords: mode !== 'check' && !!cfg.previewWords
        };
        if (mode === 'check') pOpts.allowReadAloudInCheck = !!state.allowReadAloudInCheck;
        if (mode === 'check' && window.AlloPacketCheckDirections) pOpts.directions = window.AlloPacketCheckDirections;
        if (state.stationMode) pOpts.stationMode = true;
        var homeLangs = cleanHomeLanguages(state.homeLanguages);
        if (homeLangs.length) pOpts.homeLanguages = homeLangs;
        if (mode !== 'check' && state.bilingualGlossary && typeof state.bilingualGlossary === 'object' && Object.keys(state.bilingualGlossary).length) {
          pOpts.bilingualGlossary = state.bilingualGlossary;
        }
        if ((pOpts.stationMode || pOpts.homeLanguages || pOpts.bilingualGlossary) && window.AlloPacketStationBilingual) {
          pOpts.stationBilingual = window.AlloPacketStationBilingual;
        }
        if (useMix) pOpts.order = 'mix';
        return builder.buildVocabPacket(pOpts);
      };
      withVocabPicturesReady(function () {
        try {
          var baseTitle = (built.lesson && built.lesson.title) || state.title || 'Vocabulary Week';
          var readyRows = (rows || []).filter(function (r) { return r && r.def; });
          if (!readyRows.length) { restore(); return; }
          var priorWordsRaw = $('f-prior-words') ? String($('f-prior-words').value || '').trim() : '';
          var priorRows = [];
          if (priorWordsRaw && bankState === 'ready' && bank && typeof builder.draftRows === 'function') {
            var existingKeys = Object.create(null);
            readyRows.forEach(function (r) { existingKeys[r.key] = true; });
            var parsedPrior = priorWordsRaw.split(/[\n,;]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 12);
            if (parsedPrior.length) {
              var draftedPrior = builder.draftRows({ words: parsedPrior, bank: bank, edits: effectiveEdits(), pictures: symbols, readingSymbolsExt: extSymbols, semantic: semantic, diagrams: !!state.diagrams, matcher: matcher, art: art }) || [];
              draftedPrior.forEach(function (pr) {
                if (pr && pr.def && !existingKeys[pr.key] && priorRows.length < 8) {
                  existingKeys[pr.key] = true;
                  priorRows.push(pr);
                }
              });
            }
          }
          var day4Rows = readyRows.concat(priorRows);
          var hasPics = pictureState === 'ready' && readyRows.filter(function (r) { return r.picture; }).length >= (builder.MIN_PICTURES || 4);
          var hasBlanks = readyRows.filter(function (r) { return r.example && String(r.example).toLowerCase().indexOf(String(r.word || '').toLowerCase()) >= 0; }).length >= 3;
          var day1Types = hasPics ? ['meaning', 'picture'] : ['meaning'];
          var day2Types = hasBlanks ? ['blank', 'word'] : ['word', 'meaning'];
          var day4Types = hasBlanks ? ['meaning', 'word', 'blank'] : ['meaning', 'word'];

          var d1 = buildDayPacket(readyRows, { title: baseTitle + ' — Day 1: Meet the Words', types: day1Types, previewWords: true });
          var d2 = buildDayPacket(readyRows, { title: baseTitle + ' — Day 2: Words in Sentences', types: day2Types });
          var d4 = buildDayPacket(day4Rows, { title: baseTitle + ' — Day 4: Mixed Review', types: day4Types, repeatMissed: true });
          var d5 = buildDayPacket(readyRows, { title: baseTitle + ' — Day 5: Informal Check', types: ['meaning', 'word'], mode: 'check' });

          var zip = zipKit.create();
          var filesList = [
            { name: '00-Teacher-Week-Guide.html', role: 'Teacher guide', note: 'Day-by-day routine and original-wording script to introduce each word' },
            { name: '01-Day1-Meet-the-Words.html', role: 'Student Day 1', note: 'Practice with Preview Cards first, meanings, and home-language glossary' },
            { name: '02-Day2-Words-in-Sentences.html', role: 'Student Day 2', note: 'Practice with context sentences and meaning-to-word' },
            { name: '03-Day3-Say-It-and-Write-It-Half-Page.html', role: 'Student Day 3 (paper)', note: 'Printable 2-per-page partner talk and sentence frame half-page' },
            { name: '04-Day4-Mixed-Review.html', role: 'Student Day 4', note: 'Mixed review with missed-item retry' + (priorRows.length ? (' + ' + priorRows.length + ' earlier-week words') : '') },
            { name: '05-Day5-Optional-Informal-Check.html', role: 'Student Day 5 (optional)', note: 'Optional 1-try informal classroom check only' }
          ];
          zip.add('00-Teacher-Week-Guide.html', buildTeacherWeekGuideHtml(readyRows, baseTitle, priorRows.length));
          if (cards && typeof cards.buildVocabDiScriptHtml === 'function') {
            try {
              var weekScriptState = vocabWorksheetState();
              weekScriptState.mode = 'practice';
              weekScriptState.title = baseTitle + ' — Teacher Script (Direct Instruction)';
              var poWeek = activeVocabPrintOpts();
              var diWeekHtml = cards.buildVocabDiScriptHtml(weekScriptState, { pageSize: poWeek.pageSize });
              if (diWeekHtml) {
                zip.add('00b-Teacher-Script-DI.html', diWeekHtml);
                filesList.splice(1, 0, { name: '00b-Teacher-Script-DI.html', role: 'Teacher script', note: 'Direct Instruction Vocabulary Teacher script (I do, we do, you do)' });
              }
            } catch (_) {}
          }
          zip.add('01-Day1-Meet-the-Words.html', d1.html);
          zip.add('02-Day2-Words-in-Sentences.html', d2.html);
          zip.add('03-Day3-Say-It-and-Write-It-Half-Page.html', buildDay3HalfPageHtml(readyRows, baseTitle));
          zip.add('04-Day4-Mixed-Review.html', d4.html);
          zip.add('05-Day5-Optional-Informal-Check.html', d5.html);
          if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
            zip.add('00-README.txt', window.AlloPacketHandoff.buildBundleReadme({
              title: baseTitle + ' (4-Day Vocabulary Week)',
              maker: 'Vocabulary & Meaning Maker',
              mode: 'practice',
              homeLanguages: cleanHomeLanguages(state.homeLanguages),
              stationMode: !!(state && state.stationMode),
              files: filesList
            }));
          }
          var zipName = fileName(baseTitle, '-4-day-week.zip');
          var url = '';
          try { url = URL.createObjectURL(new Blob(zip.finish(), { type: 'application/zip' })); } catch (_) { url = ''; }
          if (url) {
            download(url, zipName);
            window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
          }
          setText('week-status', '4-day week ZIP downloaded (' + readyRows.length + ' words' + (priorRows.length ? ' + ' + priorRows.length + ' earlier-week review words on Day 4' : '') + ').');
        } catch (err) {
          setText('week-status', 'Could not build the 4-day week ZIP: ' + (said(err) || 'try again.'));
        } finally {
          restore();
        }
      });
    });
    if ($('download-bundle')) $('download-bundle').addEventListener('click', function () {
      if (!built || !built.html) return;
      var zipKit = window.AlloPacketZip;
      if (!zipKit || typeof zipKit.create !== 'function') return;
      var btn = $('download-bundle');
      var prevText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Building bundle...'; }
      var restore = function () {
        if (btn) { btn.disabled = false; btn.textContent = prevText || 'Download classroom bundle (.zip)'; }
      };
      ensurePrintCards().then(function (loadedCards) {
        cards = loadedCards || getPrintCards();
        if (!cards || typeof cards.buildVocabWorksheetHtml !== 'function') { restore(); return; }
        wirePrintCardsButtons(cards);
        withVocabPicturesReady(function () {
      try {
      var wsState = vocabWorksheetState();
      var po = activeVocabPrintOpts();
      var isVocCheckBundle = !!(wsState && (wsState.mode === 'probe' || wsState.mode === 'check')) || !!(state && state.mode === 'check');
      var effReflect = !isVocCheckBundle && !!po.selfReflection;
      var ext = '.html';
      var docxExt = '.docx';
      var finishZip = function (extraEntries) {
        try {
          var zip = zipKit.create();
          var bundleFiles = [
            { name: '01-Interactive-Packet' + ext, role: 'Student digital', note: 'Offline interactive Vocabulary packet (open in any browser)' },
          ];
          zip.add('01-Interactive-Packet' + ext, built.html);
          if (!isVocCheckBundle) {
            bundleFiles.push({ name: '02-Worksheet-Scaffolded' + ext, role: 'Student paper', note: 'Printable scaffolded worksheet (no answer key)' });
            zip.add('02-Worksheet-Scaffolded' + ext, cards.buildVocabWorksheetHtml(wsState, { showPictures: true, showWordBank: true, showSyllables: true, includeAnswerKey: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: effReflect }));
          }
          bundleFiles.push({ name: '03-Worksheet-Independent' + ext, role: 'Student paper', note: 'Printable independent worksheet (no word bank or answer key)' });
          bundleFiles.push({ name: '04-Teacher-Answer-Key' + ext, role: 'Teacher only', note: 'Printable worksheet with Teacher Answer Key' });
          zip.add('03-Worksheet-Independent' + ext, cards.buildVocabWorksheetHtml(wsState, { showPictures: true, showWordBank: false, showSyllables: false, includeAnswerKey: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: effReflect }));
          zip.add('04-Teacher-Answer-Key' + ext, cards.buildVocabWorksheetHtml(wsState, { showPictures: true, showWordBank: !isVocCheckBundle, showSyllables: !isVocCheckBundle, includeAnswerKey: true, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: effReflect }));
          (extraEntries || []).forEach(function (entry) {
            if (entry && entry.name && entry.data !== undefined && entry.data !== null) {
              zip.add(entry.name, entry.data);
              bundleFiles.push({ name: entry.name, role: 'Editable Word', note: 'Editable Word document (.docx)' });
            }
          });
          if (typeof cards.buildVocabAudioPlan === 'function') {
            try {
              var audioPlan = cards.buildVocabAudioPlan(wsState, {});
              if (audioPlan && audioPlan.clipCount > 0) {
                var audioHtml = typeof cards.buildAudioCompanionHtml === 'function'
                  ? cards.buildAudioCompanionHtml(audioPlan, { fontFamily: po.fontFamily, pageSize: po.pageSize })
                  : (typeof cards.buildVocabAudioCompanionHtml === 'function' ? cards.buildVocabAudioCompanionHtml(wsState, { fontFamily: po.fontFamily, pageSize: po.pageSize }) : '');
                if (audioHtml) {
                  zip.add('08-Offline-Audio-Companion' + ext, audioHtml);
                  bundleFiles.push({ name: '08-Offline-Audio-Companion' + ext, role: 'Teacher audio tool', note: 'Offline read-aloud companion with live scoring' });
                }
              }
            } catch (_) {}
          }
          if (!isVocCheckBundle && typeof cards.buildVocabFrayerHtml === 'function' && wsState.entries && wsState.entries.length) {
            try {
              var frayerHtml = cards.buildVocabFrayerHtml(wsState, {
                pictures: true,
                mode: wsState.mode,
                fontFamily: po.fontFamily,
                pageSize: po.pageSize,
                bilingualLang: po.bilingualLang,
                homeLanguages: wsState.homeLanguages,
                bilingualGlossary: wsState.bilingualGlossary,
                selfReflection: effReflect
              });
              if (frayerHtml) {
                zip.add('09-Frayer-Model' + ext, frayerHtml);
                bundleFiles.push({ name: '09-Frayer-Model' + ext, role: 'Student paper', note: 'Printable Frayer Model graphic organizers' });
              }
            } catch (_) {}
          }
          if (!isVocCheckBundle && typeof cards.buildVocabDuplexFlashcardsHtml === 'function' && wsState.entries && wsState.entries.length) {
            try {
              var flashHtml = cards.buildVocabDuplexFlashcardsHtml(wsState, {
                pictures: true,
                mode: wsState.mode,
                fontFamily: po.fontFamily,
                pageSize: po.pageSize,
                bilingualLang: po.bilingualLang,
                homeLanguages: wsState.homeLanguages,
                bilingualGlossary: wsState.bilingualGlossary
              });
              if (flashHtml) {
                zip.add('11-Study-Flashcards-2Sided' + ext, flashHtml);
                bundleFiles.push({ name: '11-Study-Flashcards-2Sided' + ext, role: 'Student paper', note: 'Printable 2-sided vocabulary flashcards' });
              }
            } catch (_) {}
          }
          if (!isVocCheckBundle && typeof cards.buildVocabDiScriptHtml === 'function' && wsState.entries && wsState.entries.length) {
            try {
              var diVocabHtml = cards.buildVocabDiScriptHtml(wsState, { pageSize: po.pageSize });
              if (diVocabHtml) {
                zip.add('12-Teacher-Script' + ext, diVocabHtml);
                bundleFiles.push({ name: '12-Teacher-Script' + ext, role: 'Teacher script', note: 'Direct Instruction Teacher script (I do, we do, you do)' });
              }
            } catch (_) {}
          }
          if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
            zip.add('00-README.txt', window.AlloPacketHandoff.buildBundleReadme({
              title: (built.lesson && built.lesson.title) || state.title || 'Vocabulary Packet',
              maker: 'Vocabulary & Meaning Maker',
              mode: wsState && wsState.mode ? wsState.mode : 'practice',
              fontFamily: po.fontFamily,
              pageSize: po.pageSize,
              homeLanguages: wsState && wsState.homeLanguages && wsState.homeLanguages.length ? wsState.homeLanguages : po.bilingualLang,
              selfReflection: effReflect,
              stationMode: !!(state && state.stationMode),
              files: bundleFiles,
            }));
          }
          var zipName = fileName((built.lesson && built.lesson.title) || state.title || 'vocabulary', '-classroom-bundle.zip');
          var url = '';
          try { url = URL.createObjectURL(new Blob(zip.finish(), { type: 'application/zip' })); } catch (_) { url = ''; }
          if (url) {
            download(url, zipName);
            window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
          }
        } finally {
          restore();
        }
      };
      var loadDocx = typeof cards.ensureDocx === 'function'
        ? Promise.resolve().then(function () { return cards.ensureDocx(); })
        : Promise.resolve(window.AlloPacketDocx || window.AlloPacketsDocx || null);
      Promise.resolve(loadDocx).then(function (docxMod) {
        if (!docxMod) { finishZip([]); return; }
        var prep = function (m) {
          if (typeof cards.prepareDocxModelAsync === 'function') return cards.prepareDocxModelAsync(docxMod, m);
          if (typeof docxMod.prepareImagesAsync === 'function') {
            return Promise.resolve().then(function () { return docxMod.prepareImagesAsync(m, window, doc); }).then(function (p) { return p || m; }, function () { return m; });
          }
          return Promise.resolve(m);
        };
        var jobs = [];
        if (typeof docxMod.buildVocabDocx === 'function' && typeof cards.normalizeVocabWorksheetModel === 'function' && typeof cards.buildVocabDocxModel === 'function') {
          try {
            var scaffModel = !isVocCheckBundle
              ? cards.normalizeVocabWorksheetModel(wsState, { wordBank: true, pictures: true, syllables: true, answerKey: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: effReflect })
              : null;
            if (scaffModel && scaffModel.entries && scaffModel.entries.length) {
              var scaffDoc = cards.buildVocabDocxModel(scaffModel);
              jobs.push(prep(scaffDoc).then(function (prepared) {
                var res = docxMod.buildVocabDocx(prepared, { zip: zipKit, filename: '05-Worksheet-Scaffolded' + docxExt });
                return res && res.bytes ? { name: '05-Worksheet-Scaffolded' + docxExt, data: res.bytes } : null;
              }).catch(function () { return null; }));
            }
            var indepModel = cards.normalizeVocabWorksheetModel(wsState, { wordBank: false, pictures: true, syllables: false, answerKey: false, fontFamily: po.fontFamily, pageSize: po.pageSize, bilingualLang: po.bilingualLang, selfReflection: effReflect });
            if (indepModel && indepModel.entries && indepModel.entries.length) {
              var indepDoc = cards.buildVocabDocxModel(indepModel);
              jobs.push(prep(indepDoc).then(function (prepared) {
                var res = docxMod.buildVocabDocx(prepared, { zip: zipKit, filename: '06-Worksheet-Independent' + docxExt });
                return res && res.bytes ? { name: '06-Worksheet-Independent' + docxExt, data: res.bytes } : null;
              }).catch(function () { return null; }));
            }
          } catch (_) {}
        }
        if (typeof docxMod.buildWordCardsDocx === 'function') {
          try {
            var rawEntries = Array.isArray(wsState.entries) ? wsState.entries : [];
            var cardWords = rawEntries.map(function (e) { return e && e.word; }).filter(Boolean);
            if (cardWords.length) {
              var pics = Object.create(null);
              rawEntries.forEach(function (e) {
                if (e && e.word && e.picture && !e.noPicture) {
                  pics[e.word] = { uri: e.picture, set: e.pictureSet || 'mulberry', credit: e.pictureCredit || null };
                }
              });
              var cardList = rawEntries.map(function (e) {
                if (!e || !e.word) return null;
                var p = pics[e.word];
                return { word: e.word, displayWord: e.word, pictureUri: p && p.uri ? p.uri : '' };
              }).filter(Boolean);
              var cardsModel = {
                title: wsState.title || 'Vocabulary Word Cards',
                mode: wsState.mode,
                cards: cardList,
                size: 6,
                shows: 'both',
                lines: true,
                pages: 'both',
                fontFamily: po.fontFamily,
                pageSize: po.pageSize,
                bilingualLang: po.bilingualLang,
                homeLanguages: wsState.homeLanguages,
                bilingualGlossary: wsState.bilingualGlossary,
                credits: typeof cards.creditsFor === 'function' ? cards.creditsFor(cardWords, pics, wsState.symbols, wsState.creditLine) : []
              };
              jobs.push(prep(cardsModel).then(function (prepared) {
                var res = docxMod.buildWordCardsDocx(prepared, {
                  zip: zipKit,
                  filename: '07-Word-Cards' + docxExt,
                  fontFamily: po.fontFamily,
                  pageSize: po.pageSize
                });
                return res && res.bytes ? { name: '07-Word-Cards' + docxExt, data: res.bytes } : null;
              }).catch(function () { return null; }));
            }
          } catch (_) {}
        }
        if (!isVocCheckBundle && typeof docxMod.buildVocabFrayerDocx === 'function' && wsState.entries && wsState.entries.length) {
          try {
            var bundleFrayerModel = {
              title: wsState.title || state.title || 'Vocabulary Frayer Models',
              words: wsState.entries.map(function (e) {
                return {
                  word: e.word,
                  meaning: e.meaning || '',
                  definition: e.meaning || '',
                  example: e.example || '',
                  picture: e.picture || '',
                  pictureUri: e.picture || ''
                };
              }),
              mode: wsState.mode,
              fontFamily: po.fontFamily,
              pageSize: po.pageSize,
              bilingualLang: po.bilingualLang,
              homeLanguages: wsState.homeLanguages,
              bilingualGlossary: wsState.bilingualGlossary,
              workedExamples: wsState.mode !== 'probe' && wsState.mode !== 'check' ? [
                { label: 'Frayer Model Example ("Mammal")', text: 'Definition: Warm-blooded animal with hair or fur. Characteristics: Feeds milk to its young. Examples: Dog, whale, bat. Non-Examples: Frog, snake, robin.' }
              ] : undefined,
              selfReflection: effReflect
            };
            jobs.push(prep(bundleFrayerModel).then(function (prepared) {
              var res = docxMod.buildVocabFrayerDocx(prepared || bundleFrayerModel, { zip: zipKit, filename: '10-Frayer-Model' + docxExt });
              return res && res.bytes ? { name: '10-Frayer-Model' + docxExt, data: res.bytes } : null;
            }).catch(function () { return null; }));
          } catch (_) {}
        }
        return Promise.all(jobs).then(function (entries) {
          finishZip(entries.filter(Boolean));
        }).catch(function () {
          finishZip([]);
        });
      }).catch(function () {
        finishZip([]);
      });
      } catch (_) {
        restore();
      }
      });
      }, restore);
    });
    if ($('print-worksheet') && $('print-cards') && $('print-cards').hidden) {
      $('print-worksheet').hidden = true;
      if ($('print-frayer')) $('print-frayer').hidden = true;
      if ($('download-frayer-docx')) $('download-frayer-docx').hidden = true;
      if ($('print-flashcards')) $('print-flashcards').hidden = true;
    }
    function readReopenFile(file) {
      if (!file) return;
      var _h = window.AlloPacketStudioHelpers;
      if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_REOPEN_BYTES) : file.size > MAX_REOPEN_BYTES) { reopenNote('This file is too large to be a file made here.'); return; }
      var done = function (buf) {
        var text = typeof TextDecoder === 'function' ? new TextDecoder('utf-8').decode(buf) : '';
        reopen(text, file.name, buf);
      };
      if (typeof file.arrayBuffer === 'function') {
        file.arrayBuffer().then(done, function () { reopenNote('This browser could not read the file.'); });
      } else {
        var reader = new FileReader();
        reader.onload = function () { reopen(String(reader.result || ''), file.name); };
        reader.onerror = function () { reopenNote('This browser could not read the file.'); };
        reader.readAsText(file);
      }
    }
    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      readReopenFile(file);
    });
    if ($('reopen-close')) $('reopen-close').addEventListener('click', function () {
      show('reopen-note', false);
      reopenPending = null;
      if ($('reopen-choose')) $('reopen-choose').focus();
    });
    var dropHost = doc.querySelector('main') || doc.body;
    if (dropHost) {
      var hasFiles = function (e) { return !!(e && e.dataTransfer && e.dataTransfer.types && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0); };
      dropHost.addEventListener('dragover', function (e) { if (!hasFiles(e) || $('reopen').hidden) return; e.preventDefault(); $('reopen').classList.add('is-dropping'); });
      dropHost.addEventListener('dragleave', function (e) { if (!e.relatedTarget || !dropHost.contains(e.relatedTarget)) $('reopen').classList.remove('is-dropping'); });
      dropHost.addEventListener('drop', function (e) {
        $('reopen').classList.remove('is-dropping');
        if (!hasFiles(e) || $('reopen').hidden) return;
        var file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (!file) return;
        e.preventDefault();
        readReopenFile(file);
      });
    }
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var handoff = window.AlloPacketHandoff;
        if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        handoff.redirect(target.file, target.href, target.hash).catch(function () { $('reopen-page').click(); });
      });
    }
    $('forget').addEventListener('click', function () {
      try { window.localStorage.removeItem(STORE_KEY); } catch (_) {}
      pendingDraftStep = 0;
      resetPreview(true);
      state = defaults();
      $('f-words').value = '';
      $('f-title').value = '';
      if ($('f-batch-names')) $('f-batch-names').value = '';
      if ($('f-diagrams')) $('f-diagrams').checked = false;
      if ($('f-check-read-aloud')) $('f-check-read-aloud').checked = false;
      syncStationBilingualUi();
      setText('custom-pic-said', '');
      show('rehearse-note', false);
      show('reopen-note', false);
      goTo(1, true);
      setText('forget-said', 'Done. Your choices are back to how they started.');
    });
    $('forget-edits').addEventListener('click', function () {
      try { window.localStorage.removeItem(EDITS_KEY); } catch (_) {}
      resetPreview(true);
      edits = freshEdits();
      unfinished = Object.create(null);
      if (teacherDraft) teacherDraft.saveLocal();
      redraft();
      if (step === 2) drawRows();
      if (step === 3) { drawStep3(); makeSoon(30); }
      setText('forget-said', 'Done. Your changes to the questions are gone. The questions are the ones the word list gives.');
    });
  }

  var VOCAB_FROM_MAP = {
    results: { label: 'Add up results', href: 'packets-results.html' },
    console: { label: 'District Console', href: 'packets-district-console.html' },
    'district-console': { label: 'District Console', href: 'packets-district-console.html' },
    'week-planner': { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    week: { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    'lesson-block': { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    block: { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    progress: { label: 'My Reading & Math Progress', href: 'packets-my-progress.html' },
    alloflow: { label: 'AlloFlow', href: 'packets.html' },
  };

  function showVocabFromBanner(fromKey, learners, extraMsg) {
    var fKey = String(fromKey || '').trim().toLowerCase();
    var ctx = fKey && Object.prototype.hasOwnProperty.call(VOCAB_FROM_MAP, fKey) ? VOCAB_FROM_MAP[fKey] : null;
    var codes = Array.isArray(learners) ? learners.filter(Boolean) : [];
    if (!ctx && !codes.length && !extraMsg) return;
    var step1 = $('step-1');
    if (!step1) return;
    var banner = $('vocab-handoff-banner');
    if (!banner) {
      banner = el('div', 'note');
      banner.id = 'vocab-handoff-banner';
      banner.setAttribute('data-handoff-banner', '');
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      var anchor = $('step-1-title');
      if (anchor && anchor.parentNode === step1 && anchor.nextSibling) step1.insertBefore(banner, anchor.nextSibling);
      else step1.appendChild(banner);
    }
    banner.textContent = '';
    var parts = [];
    if (ctx) parts.push('Launched from ' + ctx.label + (codes.length ? (' for ' + codes.join(', ')) : '') + '.');
    else if (codes.length) parts.push('Loaded code name' + (codes.length === 1 ? '' : 's') + ': ' + codes.join(', ') + '.');
    if (extraMsg) parts.push(extraMsg);
    if (parts.length) banner.appendChild(el('p', '', parts.join(' ')));
    if (ctx) {
      var retRow = el('div', 'actions');
      var retLink = el('a', 'btn btn-small', 'Return to ' + ctx.label);
      retLink.href = ctx.href;
      retLink.setAttribute('data-return-context-link', fKey);
      retRow.appendChild(retLink);
      banner.appendChild(retRow);
    }
    banner.hidden = false;
  }

  function parseVocabHashParts(rawHash) {
    var hash = String(rawHash || '');
    var out = { kind: '', rehearse: '', from: '', learners: '', script: false, step2: false, any: false };
    if (!hash || hash.charAt(0) !== '#') return out;
    hash.slice(1).split('&').forEach(function (part) {
      var trimmed = String(part || '').trim();
      if (!trimmed) return;
      var low = trimmed.toLowerCase();
      if (low === 'check-mode') { out.kind = 'check'; out.any = true; return; }
      if (low === 'practice-mode') { if (out.kind !== 'check') out.kind = 'practice'; out.any = true; return; }
      var eq = trimmed.indexOf('=');
      if (eq <= 0) return;
      var k = trimmed.slice(0, eq).trim().toLowerCase();
      var v = trimmed.slice(eq + 1);
      if ((k === 'rehearse' || k === 'words') && !out.rehearse) { out.rehearse = v; out.any = true; if (k === 'words' && !out.from) out.from = 'alloflow'; }
      else if (/^learners?$/i.test(k)) { out.learners = v; out.any = true; }
      else if (k === 'from') {
        var decF = v;
        try { decF = decodeURIComponent(String(v || '').replace(/\+/g, ' ')); } catch (_) {}
        out.from = String(decF || '').trim().toLowerCase().slice(0, 40);
        out.any = true;
      }
      else if (k === 'script' && String(v).trim() === '1') { out.script = true; out.any = true; }
      else if (k === 'step' && String(v).trim() === '2') { out.step2 = true; out.any = true; }
    });
    return out;
  }

  function applyLearnersHash(rawLearners) {
    if (!rawLearners) return [];
    var decoded = rawLearners;
    try { decoded = decodeURIComponent(String(rawLearners).replace(/\+/g, ' ')); } catch (_) {}
    var seen = Object.create(null);
    var out = [];
    decoded.split(/[\r\n,;]+/).forEach(function (tok) {
      var clean = String(tok || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!clean || /^smallgroup$/i.test(clean) || seen[clean.toLowerCase()] || out.length >= MAX_STUDENTS) return;
      seen[clean.toLowerCase()] = true;
      out.push(clean);
    });
    if (out.length && $('f-batch-names')) {
      $('f-batch-names').value = out.join('\n');
      if ($('batch')) $('batch').open = true;
    }
    return out;
  }

  function applyRehearseHash(hashParts) {
    var parts = hashParts || parseVocabHashParts(window.location && window.location.hash ? window.location.hash : '');
    if (!parts.rehearse) return 0;
    var wantScript = !!parts.script && parts.kind !== 'check';
    var parsed = '';
    try { parsed = decodeURIComponent(String(parts.rehearse).replace(/\+/g, ' ')); } catch (_) { parsed = parts.rehearse; }
    var unique = [];
    parsed.split(/[,;\r\n]+/).forEach(function (raw) {
      var word = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!word) return;
      var low = word.toLowerCase();
      if (unique.every(function (x) { return x.toLowerCase() !== low; }) && unique.length < 40) unique.push(word);
    });
    if (unique.length) {
      state.words = unique.join('\n').slice(0, MAX_TYPED);
      if ($('f-words')) $('f-words').value = state.words;
      if (parts.kind === 'check') {
        state.mode = 'check';
        syncMode();
      } else if (parts.kind === 'practice' || wantScript) {
        state.mode = 'practice';
        syncMode();
        if (wantScript) pendingAutoScript = true;
      }
      remember();
      drawWords();
    }
    try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
    return unique.length;
  }

  function start() {
    loader = window.AlloWordSoundsTakeHome;
    builder = window.AlloPacketVocab;
    var missing = [];
    var adapters = loader && loader.CHECK_ADAPTERS;
    if (!loader || typeof loader.buildHtml !== 'function' || !adapters || !adapters.vocab_meaning || !adapters.vocab_word || !adapters.vocab_blank) missing.push('the part that writes the file');
    if (!builder || typeof builder.draftRows !== 'function' || typeof builder.buildVocabPacket !== 'function') missing.push('the part that makes the questions');
    if (missing.length) {
      show('loading', false);
      setText('load-problem-text', 'Missing: ' + listed(missing) + '. Check the connection, then load the page again. Nothing has been lost.');
      show('load-problem', true);
      return;
    }
    state = recall();
    edits = recallEdits();
    // Recordings and pictures need the network (this site only); a browser without fetch makes files without them.
    media = window.AlloVocabMedia && typeof window.AlloVocabMedia.clips === 'function' && typeof window.fetch === 'function' ? window.AlloVocabMedia : null;
    var sym = window.AlloModules && window.AlloModules.WordSoundsSymbols;
    var extSym = window.AlloReadingSymbolsExt || (window.AlloModules && window.AlloModules.ReadingSymbolsExt) || null;
    semantic = window.AlloWordPictureSemantic || (window.AlloModules && window.AlloModules.WordPictureSemantic) || null;
    art = window.AlloPacketBuilder && typeof window.AlloPacketBuilder.svgRefusal === 'function' ? window.AlloPacketBuilder : null;
    matcher = window.AlloWordPictureMatcher || (window.AlloModules && window.AlloModules.WordPictureMatcher) || null;
    myWords = window.AlloPacketMyWords && (typeof window.AlloPacketMyWords.getManyMedia === 'function' || typeof window.AlloPacketMyWords.getMany === 'function') ? window.AlloPacketMyWords : null;
    symbols = media && art && sym && typeof sym.has === 'function' && typeof sym.file === 'function' && typeof sym.get === 'function' ? sym : null;
    extSymbols = symbols && extSym && typeof extSym.has === 'function' && typeof extSym.file === 'function' && typeof extSym.get === 'function' ? extSym : null;
    setupVocabDraft();
    if (loader.DEFAULT_LABELS && loader.DEFAULT_LABELS.save_work) setText('csv-label', loader.DEFAULT_LABELS.save_work);
    wire();
    var hashParts = parseVocabHashParts(window.location && window.location.hash ? window.location.hash : '');
    var hashLearners = applyLearnersHash(hashParts.learners);
    var rehearseCount = applyRehearseHash(hashParts);
    // "#check-mode" / "#practice-mode" (the front door's cards) start on that kind of file, whatever was remembered.
    if (!rehearseCount) {
      if (hashParts.kind === 'check') {
        state.mode = 'check';
        syncMode(); remember();
      } else if (hashParts.kind === 'practice' || hashParts.script) {
        state.mode = 'practice';
        if (hashParts.script) pendingAutoScript = true;
        syncMode(); remember();
      }
    }
    var wantStep2 = !!hashParts.step2;
    if (hashParts.any) {
      try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
    }
    if (hashLearners.length || hashParts.from) {
      showVocabFromBanner(hashParts.from, hashLearners, '');
    }
    if ($('batch') && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStep3AutoQrToggle === 'function') {
      autoQrCtrl = window.AlloPacketHandoff.mountStep3AutoQrToggle($('batch'), {
        onChange: function () { if (step === 3) makeSoon(0); },
      });
    }
    show('reopen', !!(window.AlloPacketVerify && typeof window.AlloPacketVerify.readParts === 'function' && typeof FileReader === 'function'));
    show('loading', false);
    drawMoreSummary();
    if (myWords) {
      migrateLegacyPictures();
      // A change made in another tab (a recording made on the computer-voice page, 2026-11-23): the file is made again
      // with it, so the teacher has nothing to press on coming back.
      if (typeof myWords.onChange === 'function') myWords.onChange(function (change) { if (!change || !change.here) { syncMyPictures(); if (step === 3 && built) makeSoon(300); } });
    }
    startBank();
    if (!(window.AlloModules && window.AlloModules.SyllableTableEn) && doc && doc.createElement && !(doc.querySelector && doc.querySelector('script[data-allo-syllable-table="1"]'))) {
      try {
        var sylSc = doc.createElement('script');
        sylSc.src = 'syllable_table_en.js';
        sylSc.async = true;
        sylSc.setAttribute('data-allo-syllable-table', '1');
        sylSc.onload = function () { if (step === 3 && built) makeSoon(60); };
        (doc.head || doc.documentElement).appendChild(sylSc);
      } catch (_) {}
    }
    if (rehearseCount >= 4) {
      var fromAllo = hashParts.from === 'alloflow';
      setText('rehearse-note', fromAllo
        ? ('Loaded ' + count(rehearseCount, 'glossary word') + ' from AlloFlow. Review the questions below, or change the word list in step 1.')
        : ('Loaded ' + count(rehearseCount, 'missed word') + ' from results. Review the questions below, or change the word list in step 1.'));
      show('rehearse-note', true);
      if (bankState === 'loading') { pendingRehearseStep2 = true; goTo(1, true); }
      else if (pendingAutoScript && state.mode !== 'check') {
        redraft();
        var readyCount = rows.filter(function (r) { return !!r.def; }).length;
        if (readyCount >= 4) goTo(3, true);
        else { goTo(2, true); openPendingVocabScript(); }
      } else goTo(2, true);
    } else if (pendingAutoScript && state.mode !== 'check' && listNow().words.length >= 4) {
      if (bankState === 'loading') { pendingRehearseStep2 = true; goTo(1, true); }
      else {
        redraft();
        var readyBare = rows.filter(function (r) { return !!r.def; }).length;
        if (readyBare >= 4) goTo(3, true);
        else { goTo(2, true); openPendingVocabScript(); }
      }
    } else if (wantStep2 && listNow().words.length >= 4) {
      if (bankState === 'loading') { pendingRehearseStep2 = true; goTo(1, true); }
      else goTo(2, true);
    } else {
      if (rehearseCount > 0) {
        var fromAlloSmall = hashParts.from === 'alloflow';
        reopenNote(fromAlloSmall
          ? ('Loaded ' + count(rehearseCount, 'glossary word') + ' from AlloFlow. Add ' + count(4 - rehearseCount, 'more word') + ' so each question has 4 choices.')
          : ('Loaded ' + count(rehearseCount, 'missed word') + ' from results. Add ' + count(4 - rehearseCount, 'more word') + ' so each question has 4 choices.'), []);
      }
      goTo(1, true);
      if (rehearseCount > 0 && pendingAutoScript && state.mode !== 'check' && bankState !== 'loading') {
        redraft();
        if (rows.length) openPendingVocabScript();
      }
    }
    syncMyPictures();
    takeHanded();
    window.addEventListener('pagehide', function () {
      if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
      try { stopPreviewSession(); } catch (_) {}
    });
  }

  try { start(); } catch (error) {
    show('loading', false);
    setText('load-problem-text', 'The page stopped while starting (' + said(error) + '). Load the page again. Nothing has been lost.');
    show('load-problem', true);
  }
})();
