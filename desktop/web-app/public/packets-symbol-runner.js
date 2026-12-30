// Interactive wiring for packets-symbol-runner.html. Runs locally in browser without AI or server calls.
// 2026-11-17: the shared maker layout (three steps, "The file is ready", Try it then Save the file, "Saved. What to do next",
// "Make one for each student" in its own fold). The microphone is off: the live round never starts the browser's speech
// recognition (enableVoice: false), because in Chrome and Edge it sends the child's voice to Google or Microsoft.
(function (root) {
  'use strict';

  var doc = root.document;
  if (!doc) return;

  var STORAGE_KEY = 'alloflow-packets-symbol-runner-v1';
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var runnerCore = root.AlloSymbolRunnerCore;
  var builder = root.AlloPacketSymbolRunner;
  var loader = root.AlloWordSoundsTakeHome;
  var symbols = root.AlloWordSoundsSymbols || (root.AlloModules && root.AlloModules.WordSoundsSymbols);
  var matcher = root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher);
  var verify = root.AlloPacketVerify;
  var reopenKit = root.AlloPacketReopen;
  var handoff = root.AlloPacketHandoff;
  var myWords = root.AlloPacketMyWords || null;
  var wpMedia = root.AlloWordPracticeMedia;
  var wpUi = root.AlloModules && root.AlloModules.WordPractice;
  var PICTURES_PAGE = 'packets-pictures.html';
  var VOICE_PAGE = 'packets-voice.html';
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  var MAX_ROSTER_BYTES = 256 * 1024;
  var MAX_CLIP_CHARS = 2 * 1024 * 1024;

  function $(id) { return doc.getElementById(id); }

  var modeSelect = $('sr-mode');
  var customInput = $('sr-custom');
  var rehearsalCheck = $('sr-rehearsal');
  var rehearsalBox = $('sr-rehearsal-box');
  var knownInput = $('sr-known');
  var hcCheck = $('sr-hc');
  var titleInput = $('sr-title');
  var learnersInput = $('sr-learners');
  var modeLineEl = $('sr-mode-line');
  var liveHost = $('sr-live-host');
  var picListEl = $('sr-pic-list');
  var picFileEl = $('sr-pic-file');
  var autoPicsBtn = $('sr-auto-pics');
  var startLiveBtn = $('sr-start-live');
  var saveHtmlBtn = $('sr-save-html');
  var savePptxBtn = $('sr-save-pptx');
  var saveRanGridBtn = $('sr-save-ran-grid');
  var saveFlashcardsBtn = $('sr-save-flashcards');
  var saveCccBtn = $('sr-save-ccc');
  var saveDocxBtn = $('sr-save-docx');
  var downloadBundleBtn = $('download-bundle');
  var diScriptBtn = $('sr-di-script');
  var teachMathLiveBtn = $('sr-teach-math-live');
  var stationModeCheck = $('f-station-mode');
  var bilingualHost = $('bilingual-langs');
  var glossaryBlock = $('sr-glossary-block');
  var glossaryInput = $('f-glossary');
  var loadStarterGlossBtn = $('sr-load-starter-glossary');
  var wsFontSelect = $('f-ws-font');
  var wsPageSizeSelect = $('f-ws-page-size');
  var openPeBtn = $('sr-open-present-export');
  var reopenBtn = $('sr-reopen-btn');
  var reopenFile = $('sr-reopen-file');
  var reopenStatusEl = $('sr-reopen-status');
  var checkOptionsBox = $('sr-check-options');
  var untimedCheck = $('sr-untimed');
  var teacherCodeInput = $('sr-teacher-code');
  var includeAudioCheck = $('sr-include-audio');
  var audioModeSelect = $('sr-audio-mode');
  var audioWrap = $('sr-audio-wrap');
  var tryPacketBtn = $('sr-try-packet');
  var clearBtn = $('sr-clear-local');
  var statusEl = $('sr-status');
  var clearStatusEl = $('sr-clear-status');

  var pictures = Object.create(null);
  var phonemeAudio = Object.create(null);
  var letterAudio = Object.create(null);
  var wordAudio = Object.create(null);
  var myWordAudio = Object.create(null);
  var lastMyMediaSig = '';
  var wordAudioPromise = null;
  function mergedWordAudio(wBank) {
    return Object.assign(Object.create(null), wBank || wordAudio, myWordAudio);
  }
  function safeJsonParse(raw) {
    var _h = root && root.AlloPacketStudioHelpers;
    if (_h && typeof _h.safeJsonParse === 'function') return _h.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(raw, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }
  function withFetchTimeout(reqPromise, ctrl, ms) {
    var limit = ms || 15000;
    var timer = 0;
    return new Promise(function (resolve, reject) {
      timer = root.setTimeout(function () {
        if (ctrl) { try { ctrl.abort(); } catch (_) {} }
        reject(new Error('Request timed out'));
      }, limit);
      Promise.resolve(reqPromise).then(function (res) {
        root.clearTimeout(timer);
        resolve(res);
      }, function (err) {
        root.clearTimeout(timer);
        reject(err);
      });
    });
  }
  function fetchWithTimeout(url, ms) {
    var ctrl = typeof root.AbortController === 'function' ? new root.AbortController() : null;
    try {
      return withFetchTimeout(ctrl ? root.fetch(url, { signal: ctrl.signal }) : root.fetch(url), ctrl, ms);
    } catch (err) {
      return Promise.reject(err);
    }
  }
  var wordsJsonPromise = null;
  var shardIndexData = null;
  var shardIndexPromise = null;
  var shardFileCache = Object.create(null);
  var shardFilePromises = Object.create(null);
  var NON_WORD_PHONICS = {
    sh: 1, ch: 1, th: 1, wh: 1, ck: 1, ng: 1, ph: 1,
    ee: 1, oo: 1, oo_short: 1, ar: 1, or: 1, er: 1, ir: 1, ur: 1,
    ay: 1, ow: 1, oy: 1, oa: 1, ie: 1, ue: 1, aw: 1, air: 1, ear: 1,
    dh: 1, zh: 1, st: 1, tr: 1, at: 1, an: 1, ing: 1,
    un: 1, re: 1, pre: 1, dis: 1, non: 1, mis: 1, ed: 1, est: 1, ful: 1, less: 1, ness: 1, ment: 1,
  };
  var previewBlobUrl = '';
  var previewSession = null;
  var importTargetAnswer = '';
  var activeRunner = null;
  var symbolReadyPromise = null;
  var step = 1;
  var MAX_STUDENTS = 40;
  var TRY_PAGE = 'packets-try.html';
  var SUPPORTED_HOME_LANGS = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];

  function udlPlaybackRate() {
    try {
      if (root.AlloPacketUdl && typeof root.AlloPacketUdl.getPlaybackRate === 'function') {
        var r = Number(root.AlloPacketUdl.getPlaybackRate());
        if (isFinite(r) && r > 0) return r;
      }
      if (doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.udlSlow === '1') return 0.85;
    } catch (_) {}
    return 1;
  }

  function syncUdlPlaybackRate() {
    var rate = udlPlaybackRate();
    root.__alloPlaybackRate = rate < 1 ? rate : 1;
  }

  if (typeof root.Audio === 'function' && !root.Audio.__alloSrUdlWrapped) {
    var NativeAudio = root.Audio;
    var WrappedAudio = function (src) {
      var inst = arguments.length ? new NativeAudio(src) : new NativeAudio();
      var r = udlPlaybackRate();
      if (r < 1) {
        try {
          if ('preservesPitch' in inst) inst.preservesPitch = true;
          else if ('mozPreservesPitch' in inst) inst.mozPreservesPitch = true;
          else if ('webkitPreservesPitch' in inst) inst.webkitPreservesPitch = true;
          inst.defaultPlaybackRate = r;
          inst.playbackRate = r;
        } catch (_) {}
      }
      return inst;
    };
    WrappedAudio.prototype = NativeAudio.prototype;
    WrappedAudio.__alloSrUdlWrapped = true;
    try { root.Audio = WrappedAudio; } catch (_) {}
  }
  syncUdlPlaybackRate();
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('alloflow-udl-change', syncUdlPlaybackRate);
  }
  var FALLBACK_LANG_NAMES = [
    { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas' },
    { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais' },
    { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629' },
    { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t' },
    { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali' },
    { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen' },
    { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili' },
    { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc' },
    { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la' },
    { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda' },
    { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi' },
    { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648' },
  ];
  var selectedHomeLangs = [];
  var bilingualGlossary = {};

  var STARTER_GLOSSARIES = {
    letters: {
      Letter: { es: 'Letra', ar: '\u062d\u0631\u0641' },
      Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
      Lowercase: { es: 'Min\u00fascula', ar: '\u062d\u0631\u0641 \u0635\u063a\u064a\u0631' },
      Uppercase: { es: 'May\u00fascula', ar: '\u062d\u0631\u0641 \u0643\u0628\u064a\u0631' },
      Vowel: { es: 'Vocal', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629' },
      Consonant: { es: 'Consonante', ar: '\u062d\u0631\u0641 \u0633\u0627\u0643\u0646' },
    },
    words: {
      Word: { es: 'Palabra', ar: '\u0643\u0644\u0645\u0629' },
      Syllable: { es: 'S\u00edlaba', ar: '\u0645\u0642\u0637\u0639 \u0644\u0641\u0638\u064a' },
      Prefix: { es: 'Prefijo', ar: '\u0628\u0627\u062f\u0626\u0629' },
      Suffix: { es: 'Sufijo', ar: '\u0644\u0627\u062d\u0642\u0629' },
      'Sight word': { es: 'Palabra de uso frecuente', ar: '\u0643\u0644\u0645\u0629 \u0634\u0627\u0626\u0639\u0629' },
      Read: { es: 'Leer', ar: '\u0627\u0642\u0631\u0623' },
    },
    math: {
      Number: { es: 'N\u00famero', pt: 'N\u00famero', fr: 'Nombre', ar: '\u0631\u0642\u0645', vi: 'S\u1ed1', zh: '\u6570\u5b57', so: 'Lambar', ht: 'Nimewo', sw: 'Namba', fa: '\u0639\u062f\u062f', ln: 'Motango', rw: 'Umubare', rn: 'Igiharuro', ps: '\u0634\u0645\u06d0\u0631\u0647' },
      Sum: { es: 'Suma', pt: 'Soma', fr: 'Somme', ar: '\u0645\u062c\u0645\u0648\u0639', vi: 'T\u1ed5ng', zh: '\u548c', so: 'Wadarta', ht: 'S\u00f2m', sw: 'Jumla', fa: '\u062d\u0627\u0635\u0644 \u062c\u0645\u0639', ln: 'Mosangani', rw: 'Igiteranyo', rn: 'Igiteranyo', ps: '\u0645\u062c\u0645\u0648\u0639\u0647' },
      Double: { es: 'Doble', pt: 'Dobro', fr: 'Double', ar: '\u0636\u0639\u0641', vi: 'G\u1ea5p \u0111\u00f4i', zh: '\u53cc\u500d', so: 'Laba-laab', ht: 'Doub', sw: 'Maradufu', fa: '\u062f\u0648 \u0628\u0631\u0627\u0628\u0631', ln: 'Mbala mibale', rw: 'Gukuba kabiri', rn: 'Gukuba kabiri', ps: '\u062f\u0648\u0647 \u0686\u0646\u062f\u0647' },
      Product: { es: 'Producto', pt: 'Produto', fr: 'Produit', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628', vi: 'T\u00edch', zh: '\u79ef', so: 'Natiijada isku-dhufashada', ht: 'Pwodwi', sw: 'Zao', fa: '\u062d\u0627\u0635\u0644 \u0636\u0631\u0628', ln: 'Mbano ya kobakisa', rw: 'Igikubwa', rn: 'Igikubwa', ps: '\u062d\u0627\u0635\u0644 \u0636\u0631\u0628' },
      Pattern: { es: 'Patr\u00f3n', pt: 'Padr\u00e3o', fr: 'Motif', ar: '\u0646\u0645\u0637', vi: 'Quy lu\u1eadt', zh: '\u89c4\u5f8b', so: 'Qaab', ht: 'Mod\u00e8l', sw: 'Mfumo', fa: '\u0627\u0644\u06af\u0648', ln: 'Lolenge', rw: 'Uburyo', rn: 'Uburyo', ps: '\u0628\u06d0\u0644\u06ab\u0647' },
      'Make 10': { es: 'Formar 10', pt: 'Fazer 10', fr: 'Faire 10', ar: '\u062a\u0643\u0648\u064a\u0646 10', vi: 'T\u1ea1o th\u00e0nh 10', zh: '\u51d1\u5341', so: 'Samee 10', ht: 'F\u00e8 10', sw: 'Tengeneza 10', fa: '\u0633\u0627\u062e\u062a\u0646 10', ln: 'Kosala 10', rw: 'Kugira 10', rn: 'Gushitsa 10', ps: '10 \u062c\u0648\u0693\u0648\u0644' },
    },
    focus: {
      Focus: { es: 'Enfoque', ar: '\u062a\u0631\u0643\u064a\u0632' },
      Switch: { es: 'Cambiar', ar: '\u062a\u0628\u062f\u064a\u0644' },
      Middle: { es: 'Centro', ar: '\u0627\u0644\u0648\u0633\u0637' },
      Count: { es: 'Contar', ar: '\u0639\u062f\u0651' },
      Bigger: { es: 'Mayor', ar: '\u0623\u0643\u0628\u0631' },
      Color: { es: 'Color', ar: '\u0644\u0648\u0646' },
    },
  };

  function cleanHomeLanguages(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (c) {
      var code = String(c || '').trim().toLowerCase().slice(0, 8);
      if (SUPPORTED_HOME_LANGS.indexOf(code) >= 0 && out.indexOf(code) < 0) out.push(code);
    });
    return out;
  }

  function cleanGlossaryObj(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (term) {
      var t = String(term || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!t || t === '__proto__' || t === 'constructor' || t === 'prototype') return;
      var entry = raw[term];
      if (!entry || typeof entry !== 'object') return;
      var map = {};
      Object.keys(entry).forEach(function (lc) {
        var code = String(lc || '').trim().toLowerCase();
        var val = String(entry[lc] || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        if (SUPPORTED_HOME_LANGS.indexOf(code) >= 0 && val) map[code] = val;
      });
      if (Object.keys(map).length) out[t] = map;
    });
    return out;
  }

  function parseGlossaryText(text) {
    var out = {};
    String(text || '').replace(/\r\n?/g, '\n').split('\n').forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var parts = trimmed.split('|').map(function (p) { return p.trim(); }).filter(Boolean);
      if (parts.length < 2) return;
      var term = parts[0].replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var map = out[term] || {};
      parts.slice(1).forEach(function (seg) {
        var idx = seg.indexOf(':');
        if (idx <= 0) return;
        var code = seg.slice(0, idx).trim().toLowerCase();
        var val = seg.slice(idx + 1).replace(/\s+/g, ' ').trim().slice(0, 120);
        if (SUPPORTED_HOME_LANGS.indexOf(code) >= 0 && val) map[code] = val;
      });
      if (Object.keys(map).length) out[term] = map;
    });
    return out;
  }

  function formatGlossaryText(gloss) {
    var clean = cleanGlossaryObj(gloss);
    return Object.keys(clean).map(function (term) {
      var map = clean[term];
      var pairs = Object.keys(map).map(function (c) { return c + ':' + map[c]; });
      return term + ' | ' + pairs.join(' | ');
    }).join('\n');
  }

  function activeGlossaryObj() {
    if (packetModeValue() === 'check') return {};
    return cleanGlossaryObj(glossaryInput ? parseGlossaryText(glossaryInput.value) : bilingualGlossary);
  }

  function starterGlossaryForMode(modeId) {
    var m = String(modeId || '').toLowerCase();
    if (/^(digits_|math_|subitize_)/.test(m)) return STARTER_GLOSSARIES.math;
    if (/^(sight_words|multisyllable|morpheme)/.test(m)) return STARTER_GLOSSARIES.words;
    if (/^(ras_|flanker_|quantity_stroop|number_size_stroop|color_word_stroop)/.test(m)) return STARTER_GLOSSARIES.focus;
    return STARTER_GLOSSARIES.letters;
  }

  function syncGlossaryUi() {
    var isCheck = packetModeValue() === 'check';
    if (glossaryBlock) glossaryBlock.hidden = isCheck;
    if (glossaryInput) {
      var formatted = formatGlossaryText(bilingualGlossary);
      if (glossaryInput.value !== formatted) glossaryInput.value = formatted;
    }
  }

  function syncStationBilingualUi() {
    if (stationModeCheck && stationModeCheck.parentNode && stationModeCheck.parentNode.classList) {
      stationModeCheck.parentNode.classList.toggle('is-on', !!stationModeCheck.checked);
    }
    var host = bilingualHost || $('bilingual-langs');
    if (!host) return;
    var chosen = cleanHomeLanguages(selectedHomeLangs);
    Array.prototype.forEach.call(host.querySelectorAll('input[type="checkbox"]'), function (cb) {
      cb.checked = chosen.indexOf(String(cb.value || '').toLowerCase()) >= 0;
      if (cb.parentNode && cb.parentNode.classList) cb.parentNode.classList.toggle('is-on', cb.checked);
    });
    var sb = window.AlloPacketStationBilingual;
    if (sb && typeof sb.renderBilingualPreview === 'function') sb.renderBilingualPreview(doc, host, chosen);
  }

  function mountStationBilingualUi() {
    var host = bilingualHost || $('bilingual-langs');
    if (!host) return;
    host.textContent = '';
    var onBiChange = function (langs) {
      selectedHomeLangs = cleanHomeLanguages(langs);
      syncStationBilingualUi();
      savePreferences();
      choicesChanged();
    };
    var sb = root.AlloPacketStationBilingual;
    if (sb && typeof sb.createBilingualPickerControl === 'function') {
      var picker = sb.createBilingualPickerControl(doc, {
        selected: cleanHomeLanguages(selectedHomeLangs),
        onChange: onBiChange,
      });
      host.appendChild(picker && picker.node ? picker.node : picker);
    } else {
      var fs = doc.createElement('fieldset');
      fs.className = 'bi-picker';
      var leg = doc.createElement('legend');
      leg.textContent = 'Optional home-language bridge (ready-made offline directions)';
      fs.appendChild(leg);
      FALLBACK_LANG_NAMES.forEach(function (lang) {
        var lbl = doc.createElement('label');
        lbl.className = 'bi-picker-opt';
        var cb = doc.createElement('input');
        cb.type = 'checkbox';
        cb.value = lang.code;
        cb.checked = selectedHomeLangs.indexOf(lang.code) >= 0;
        cb.addEventListener('change', function () {
          var next = [];
          Array.prototype.forEach.call(fs.querySelectorAll('input[type="checkbox"]'), function (c) {
            if (c.checked) next.push(c.value);
          });
          onBiChange(next);
        });
        lbl.appendChild(cb);
        lbl.appendChild(doc.createTextNode(' ' + lang.name + ' (' + lang.nativeName + ')'));
        fs.appendChild(lbl);
      });
      host.appendChild(fs);
    }
    syncStationBilingualUi();
  }

  function loadAudioJson(url, targetMap, onLoaded) {
    if (typeof root.fetch !== 'function') return Promise.resolve(targetMap);
    return fetchWithTimeout(url, 15000).then(function (res) {
      if (!res || !res.ok) return targetMap;
      return typeof res.text === 'function'
        ? res.text().then(function (txt) { return safeJsonParse(txt.charCodeAt(0) === 0xFEFF ? txt.slice(1) : txt); })
        : res.json();
    }).then(function (data) {
      if (data && typeof data === 'object') {
        var srcMap = data.clips && typeof data.clips === 'object' ? data.clips : data;
        Object.keys(srcMap).forEach(function (k) {
          var val = srcMap[k];
          if (typeof val === 'string' && /^data:audio\//i.test(val)) {
            targetMap[String(k).toLowerCase()] = val;
          } else if (val && typeof val === 'object' && typeof val.base64 === 'string' && val.base64) {
            var mime = typeof val.mime === 'string' && /^audio\/[a-z0-9.+-]+$/i.test(val.mime.trim())
              ? val.mime.trim().toLowerCase() : 'audio/wav';
            targetMap[String(k).toLowerCase()] = 'data:' + mime + ';base64,' + val.base64.replace(/\s+/g, '');
          }
        });
        if (typeof onLoaded === 'function') onLoaded(targetMap);
      }
      return targetMap;
    }).catch(function () { return targetMap; });
  }

  function loadPhonemeAudio() {
    return loadAudioJson('audio_bank/phonemes.json', phonemeAudio, function () {
      if (activeRunner && typeof activeRunner.setPhonemeAudio === 'function') {
        activeRunner.setPhonemeAudio(phonemeAudio);
      }
    });
  }

  function loadLetterAudio() {
    return loadAudioJson('audio_bank/letters.json', letterAudio, function () {
      if (activeRunner && typeof activeRunner.setLetterAudio === 'function') {
        activeRunner.setLetterAudio(letterAudio);
      }
    });
  }

  function loadWordAudio() {
    if (wordsJsonPromise) return wordsJsonPromise;
    wordsJsonPromise = loadAudioJson('audio_bank/words.json', wordAudio, function () {
      if (activeRunner && typeof activeRunner.setWordAudio === 'function') {
        activeRunner.setWordAudio(mergedWordAudio(wordAudio));
      }
    }).then(function (out) {
      if (!Object.keys(wordAudio).length) wordsJsonPromise = null;
      return out;
    }).catch(function () {
      wordsJsonPromise = null;
      return wordAudio;
    });
    return wordsJsonPromise;
  }

  var FIXED_SPOKEN_WORDS = {
    '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five',
    '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten',
    '11': 'eleven', '12': 'twelve', '13': 'thirteen', '14': 'fourteen', '15': 'fifteen',
    '16': 'sixteen', '17': 'seventeen', '18': 'eighteen', '19': 'nineteen', '20': 'twenty',
    '24': 'twenty-four', '25': 'twenty-five', '30': 'thirty', '35': 'thirty-five', '36': 'thirty-six',
    '40': 'forty', '49': 'forty-nine', '50': 'fifty', '60': 'sixty', '64': 'sixty-four',
    '70': 'seventy', '80': 'eighty', '81': 'eighty-one', '90': 'ninety', '100': 'one hundred',
    red: 'red', blue: 'blue', green: 'green', yellow: 'yellow', orange: 'orange', purple: 'purple', gold: 'gold',
    up: 'up', down: 'down', left: 'left', right: 'right',
  };

  function spokenWordForItem(item) {
    if (!item) return '';
    var ans = String(item.answer || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(FIXED_SPOKEN_WORDS, ans) ? FIXED_SPOKEN_WORDS[ans] : '';
  }

  function poolWordTargets(pool, resolvedMode) {
    var out = [];
    var seen = Object.create(null);
    (pool || []).forEach(function (item) {
      if (!item) return;
      var fixedWord = spokenWordForItem(item);
      if (fixedWord && !seen[fixedWord]) {
        seen[fixedWord] = true;
        out.push(fixedWord);
        return;
      }
      if (item.dots > 0) return;
      var cat = String(item.category || '').toLowerCase();
      var key = String(item.phonemeKey || item.answer || '').trim().toLowerCase();
      if (!/^[a-z]{2,24}$/.test(key) || seen[key]) return;
      if (cat === 'word' || (resolvedMode === 'custom' && cat !== 'chunk' && cat !== 'number' && !Object.prototype.hasOwnProperty.call(NON_WORD_PHONICS, key))) {
        seen[key] = true;
        out.push(key);
      }
    });
    return out;
  }

  function loadShardIndex() {
    if (shardIndexData) return Promise.resolve(shardIndexData);
    if (typeof root.fetch !== 'function') return Promise.resolve(null);
    if (!shardIndexPromise) {
      var idxCtrl = typeof root.AbortController === 'function' ? new root.AbortController() : null;
      var idxReq = root.fetch('word_audio_shards/index.json', idxCtrl ? { signal: idxCtrl.signal } : undefined);
      shardIndexPromise = withFetchTimeout(idxReq, idxCtrl, 15000).then(function (res) {
        if (!res || !res.ok) return null;
        return typeof res.text === 'function' ? res.text().then(function (txt) {
          return safeJsonParse(txt.charCodeAt(0) === 0xFEFF ? txt.slice(1) : txt);
        }) : res.json();
      }).then(function (data) {
        if (data && data.format === 'alloflow-word-audio-index/1' && data.words && data.shards) {
          shardIndexData = data;
          return data;
        }
        shardIndexPromise = null;
        return null;
      }).catch(function () {
        shardIndexPromise = null;
        return null;
      });
    }
    return shardIndexPromise;
  }

  function loadShardWordAudio(words) {
    var missing = (words || []).filter(function (w) {
      return /^[a-z]{2,24}$/.test(w) && !(/^data:audio\//i.test(wordAudio[w] || ''));
    });
    if (!missing.length || typeof root.fetch !== 'function') return Promise.resolve(wordAudio);
    return loadShardIndex().then(function (idx) {
      if (!idx) return wordAudio;
      var shardUrls = [];
      var wantedByUrl = Object.create(null);
      missing.forEach(function (w) {
        var sKey = Object.prototype.hasOwnProperty.call(idx.words, w) ? idx.words[w] : '';
        var info = sKey && Object.prototype.hasOwnProperty.call(idx.shards, sKey) ? idx.shards[sKey] : null;
        if (!info || typeof info.file !== 'string' || !/^[a-z0-9_][a-z0-9_-]*\.json$/.test(info.file)) return;
        var url = 'word_audio_shards/' + info.file;
        if (!wantedByUrl[url]) {
          wantedByUrl[url] = [];
          shardUrls.push(url);
        }
        wantedByUrl[url].push(w);
      });
      var toFetch = shardUrls.filter(function (u) { return !shardFileCache[u]; });
      var cursor = 0;
      var fetchOneShard = function (url) {
        if (shardFileCache[url]) return Promise.resolve(shardFileCache[url]);
        if (!shardFilePromises[url]) {
          shardFilePromises[url] = fetchWithTimeout(url, 15000).then(function (res) {
            if (!res || !res.ok) return null;
            return typeof res.text === 'function' ? res.text().then(function (txt) {
              return safeJsonParse(txt.charCodeAt(0) === 0xFEFF ? txt.slice(1) : txt);
            }) : res.json();
          }).then(function (data) {
            if (data && typeof data === 'object') shardFileCache[url] = data;
            return shardFileCache[url] || null;
          }).catch(function () { return null; }).then(function (out) {
            delete shardFilePromises[url];
            return out;
          });
        }
        return shardFilePromises[url];
      };
      var workers = Array.from({ length: Math.min(6, toFetch.length) }, function () {
        return (function next() {
          if (cursor >= toFetch.length) return Promise.resolve();
          var url = toFetch[cursor++];
          return fetchOneShard(url).then(next);
        })();
      });
      return Promise.all(workers).then(function () {
        var addedAny = false;
        shardUrls.forEach(function (url) {
          var sData = shardFileCache[url];
          if (!sData || typeof sData !== 'object') return;
          var wMap = sData.words && typeof sData.words === 'object' ? sData.words : sData;
          wantedByUrl[url].forEach(function (w) {
            var clip = Object.prototype.hasOwnProperty.call(wMap, w) ? wMap[w] : '';
            if (typeof clip === 'string' && /^data:audio\//i.test(clip) && !wordAudio[w]) {
              wordAudio[w] = clip;
              addedAny = true;
            }
          });
        });
        if (addedAny && activeRunner && typeof activeRunner.setWordAudio === 'function') {
          activeRunner.setWordAudio(mergedWordAudio(wordAudio));
        }
        return wordAudio;
      });
    });
  }

  var portableClipCache = Object.create(null);
  function getAudioKitReady() {
    var kit = root.AlloPacketAudioKit || null;
    if (!kit || typeof kit.wavUriToMp3Uri !== 'function') return Promise.resolve(null);
    if (typeof kit.getMp3 !== 'function') return Promise.resolve(kit);
    var timer = null;
    var cap = new Promise(function (resolve) {
      timer = (typeof root.setTimeout === 'function' ? root.setTimeout : setTimeout)(function () { resolve(false); }, 1500);
    });
    return Promise.race([kit.getMp3().catch(function () { return false; }), cap]).then(function (ok) {
      if (timer != null && typeof (root.clearTimeout || clearTimeout) === 'function') (root.clearTimeout || clearTimeout)(timer);
      return ok ? kit : null;
    });
  }

  // Transcodes any WebM clips to WAV via loader.portableAudio (Safari/iPad compatibility) and shrinks WAV to 48 kbps MP3 when available.
  function makeClipsPortable(clipMap) {
    if (!clipMap || typeof clipMap !== 'object') return Promise.resolve(clipMap || Object.create(null));
    var out = Object.create(null);
    var todoAudio = Object.create(null);
    var todoKeys = [];
    Object.keys(clipMap).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var uri = clipMap[k];
      if (typeof uri !== 'string' || !/^data:audio\//i.test(uri)) return;
      if (portableClipCache[uri]) {
        if (portableClipCache[uri].length <= MAX_CLIP_CHARS) out[k] = portableClipCache[uri];
        return;
      }
      if (/^data:audio\/(?:webm|wav|x-wav|wave)[;,]/i.test(uri)) {
        if (uri.length <= MAX_CLIP_CHARS) out[k] = uri;
        todoAudio[k] = uri;
        todoKeys.push(k);
      } else if (uri.length <= MAX_CLIP_CHARS) {
        out[k] = uri;
      }
    });
    if (!todoKeys.length) return Promise.resolve(out);
    var OfflineCtx = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    var needsDecode = todoKeys.some(function (k) { return /^data:audio\/webm/i.test(todoAudio[k]); });
    var decodeStep = (needsDecode && loader && typeof loader.portableAudio === 'function' && OfflineCtx)
      ? loader.portableAudio({ audio: todoAudio }, {
        AudioContext: function () { return new OfflineCtx(1, 1, 22050); },
      }).catch(function () {})
      : Promise.resolve();
    return decodeStep.then(function () {
      return getAudioKitReady();
    }).then(function (kit) {
      todoKeys.forEach(function (k) {
        var orig = clipMap[k];
        var cur = todoAudio[k];
        if (typeof cur !== 'string') return;
        if (/^data:audio\/(?:wav|x-wav|wave)[;,]/i.test(cur) && kit && typeof kit.wavUriToMp3Uri === 'function') {
          var mp3 = kit.wavUriToMp3Uri(cur, 48);
          if (mp3) cur = mp3;
        }
        // Only cache/replace when actually portable (not raw WebM) and within size cap; keep out[k] synced.
        if (!/^data:audio\/webm/i.test(cur)) {
          if (cur.length <= MAX_CLIP_CHARS) {
            portableClipCache[orig] = cur;
            out[k] = cur;
          } else {
            delete out[k];
          }
        } else if (OfflineCtx && loader && typeof loader.portableAudio === 'function') {
          // Decoding failed on a WebM clip: drop non-portable WebM so Safari does not receive broken audio.
          delete out[k];
        } else if (cur.length > MAX_CLIP_CHARS) {
          delete out[k];
        }
      });
      return out;
    }).catch(function () { return out; });
  }

  function ensurePoolWordAudio(pool, resolvedMode, convertToPortable) {
    var targets = poolWordTargets(pool, resolvedMode);
    if (!targets.length || typeof root.fetch !== 'function') return Promise.resolve(wordAudio);
    // Prefer lightweight word_audio_shards/ first; only fall back to the 11.3 MB audio_bank/words.json if a sight word is absent from shards.
    return loadShardWordAudio(targets).then(function () {
      if (resolvedMode !== 'sight_words') return wordAudio;
      var stillMissing = targets.some(function (w) { return !/^data:audio\//i.test(wordAudio[w] || ''); });
      return stillMissing ? loadWordAudio() : wordAudio;
    }).then(function () {
      if (!convertToPortable) return wordAudio;
      var todo = Object.create(null);
      targets.forEach(function (w) {
        if (typeof wordAudio[w] === 'string' && /^data:audio\//i.test(wordAudio[w])) todo[w] = wordAudio[w];
      });
      return makeClipsPortable(todo).then(function (converted) {
        Object.keys(converted).forEach(function (w) { wordAudio[w] = converted[w]; });
        return wordAudio;
      });
    });
  }

  function audioModeValue() {
    var v = audioModeSelect ? audioModeSelect.value : 'auto';
    return v === 'name' || v === 'sound' ? v : 'auto';
  }

  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7',
  };
  var OKABE_ITO_LANE_CUES = [
    { accent: OKABE_ITO.blue, borderStyle: 'solid', tag: 'LANE 1' },
    { accent: OKABE_ITO.orange, borderStyle: 'dashed', tag: 'LANE 2' },
    { accent: OKABE_ITO.green, borderStyle: 'double', tag: 'LANE 3' },
    { accent: OKABE_ITO.vermillion, borderStyle: 'dotted', tag: 'LANE 4' },
    { accent: OKABE_ITO.purple, borderStyle: 'dashed', tag: 'LANE 5' },
  ];
  var cvdPalette = false;

  function isCvdActive(opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(cvdPalette || (doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito'));
  }

  function prefersReducedMotion() {
    try {
      return !!(root && typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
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
  function ensureSrA11yStatus() {
    var node = $('sr-a11y-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'sr-a11y-status';
      node.className = 'sr-only';
      doc.body.appendChild(node);
    }
    if (node) {
      if (node.classList && !node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announce(msg) {
    var sr = ensureSrA11yStatus();
    if (sr) sr.textContent = String(msg || '');
  }

  function syncSrCvdCues() {
    var on = isCvdActive();
    Array.prototype.forEach.call(doc.querySelectorAll('#sr-sets .sr-set-group'), function (box, idx) {
      var cue = OKABE_ITO_LANE_CUES[idx % OKABE_ITO_LANE_CUES.length];
      box.setAttribute('data-cvd-cue', cue.tag);
      if (on) {
        box.setAttribute('data-cvd-palette', 'okabe-ito');
        box.style.borderColor = cue.accent;
        box.style.borderStyle = cue.borderStyle;
      } else {
        box.removeAttribute('data-cvd-palette');
        box.style.borderColor = '';
        box.style.borderStyle = '';
      }
    });
    if (liveHost) {
      if (on) {
        liveHost.setAttribute('data-cvd-palette', 'okabe-ito');
        liveHost.setAttribute('data-cvd-cue', 'Okabe-Ito lanes');
      } else {
        liveHost.removeAttribute('data-cvd-palette');
        liveHost.removeAttribute('data-cvd-cue');
      }
      Array.prototype.forEach.call(liveHost.querySelectorAll('.sr-lane, .sr-card, [data-lane]'), function (lane, li) {
        var cue = OKABE_ITO_LANE_CUES[li % OKABE_ITO_LANE_CUES.length];
        lane.setAttribute('data-cvd-cue', cue.tag);
        if (on) {
          lane.style.borderColor = cue.accent;
          lane.style.borderStyle = cue.borderStyle;
        } else {
          lane.style.borderColor = '';
          lane.style.borderStyle = '';
        }
      });
    }
  }

  function applyCvdPalette(on) {
    cvdPalette = !!on;
    if (doc && doc.documentElement) {
      if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('sr-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
    }
    syncSrCvdCues();
  }

  function mountCvdToggle() {
    if ($('sr-cvd-toggle')) return $('sr-cvd-toggle');
    var host = (doc.querySelector && doc.querySelector('#reopen .reopen-row')) || $('reopen') || (doc.querySelector && doc.querySelector('main .wrap')) || doc.body;
    if (!host) return null;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = 'sr-cvd-toggle';
    btn.className = 'btn btn-text btn-small';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', isCvdActive() ? 'true' : 'false');
    btn.textContent = isCvdActive() ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
    btn.addEventListener('click', function () {
      applyCvdPalette(!isCvdActive());
      announce(isCvdActive() ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    });
    var hint = $('sr-reopen-hint');
    if (hint && hint.parentNode === host) host.insertBefore(btn, hint);
    else host.appendChild(btn);
    applyCvdPalette(isCvdActive());
    return btn;
  }

  function say(msg) {
    var text = String(msg || '');
    if (statusEl) statusEl.textContent = text;
    if (text) announce(text);
  }

  function setReopenStatus(msg, linkInfo) {
    if (!reopenStatusEl) return;
    var text = String(msg || '');
    reopenStatusEl.textContent = text;
    var noteBox = $('reopen-note');
    if (noteBox) noteBox.hidden = !text.trim();
    if (linkInfo && linkInfo.href) {
      reopenStatusEl.appendChild(doc.createTextNode(' '));
      var goBtn = doc.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'btn btn-small';
      goBtn.setAttribute('data-handoff-href', linkInfo.href);
      goBtn.textContent = 'Open in ' + (linkInfo.name || 'maker');
      goBtn.addEventListener('click', function () {
        function nav(url) {
          var a = doc.createElement('a');
          a.href = url;
          a.hidden = true;
          try {
            doc.body.appendChild(a);
            a.click();
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
          }
        }
        var h = root.AlloPacketHandoff || handoff;
        var targetHash = linkInfo.href === 'packets-results.html'
          ? ((h && h.RESULTS_HASH) || '#import-results')
          : ((h && h.HASH) || '#open-file');
        var rawBuf = linkInfo.bytes && linkInfo.bytes.buffer ? linkInfo.bytes.buffer : linkInfo.bytes;
        if (h && typeof h.put === 'function' && rawBuf) {
          h.put({ name: linkInfo.fileName || 'packet.html', bytes: rawBuf }).then(function (ok) {
            nav(ok ? (linkInfo.href + targetHash) : linkInfo.href);
          }, function () { nav(linkInfo.href); });
        } else if (h && typeof h.redirect === 'function' && rawBuf) {
          h.redirect({ name: linkInfo.fileName || 'packet.html', bytes: rawBuf }, linkInfo.href, targetHash).catch(function () { nav(linkInfo.href); });
        } else {
          nav(linkInfo.href);
        }
      });
      reopenStatusEl.appendChild(goBtn);
    }
  }

  function controlValue() {
    var checked = doc.querySelector('input[name="sr-control"]:checked');
    return checked && checked.value === 'lockon' ? 'lockon' : 'direct';
  }

  function viewValue() {
    var checked = doc.querySelector('input[name="sr-view"]:checked');
    if (checked && (checked.value === '2d' || checked.value === 'grid')) return checked.value;
    return '3d';
  }

  function packetModeValue() {
    var checked = doc.querySelector('input[name="sr-packet-mode"]:checked');
    return checked && checked.value === 'check' ? 'check' : 'practice';
  }

  function syncPacketModeUi() {
    var isCheck = packetModeValue() === 'check';
    // 2026-11-23: the page heading says which kind of file is being made.
    var heading = doc.querySelector('main h1');
    if (heading) heading.textContent = isCheck ? 'Make a quick-naming check' : 'Make quick-naming practice';
    if (checkOptionsBox) checkOptionsBox.hidden = !isCheck;
    if (rehearsalCheck) {
      rehearsalCheck.disabled = isCheck;
      if (rehearsalBox) rehearsalBox.hidden = isCheck || !rehearsalCheck.checked;
    }
    if (includeAudioCheck) includeAudioCheck.disabled = isCheck;
    if (audioModeSelect) audioModeSelect.disabled = isCheck;
    if (audioWrap) audioWrap.hidden = isCheck;
    var practiceBox = $('sr-practice-options');
    if (practiceBox) practiceBox.hidden = isCheck;
    var picsPanel = doc.querySelector('.sr-pics-panel');
    if (picsPanel) picsPanel.hidden = isCheck;
    if (glossaryBlock) glossaryBlock.hidden = isCheck;
    if (diScriptBtn) diScriptBtn.hidden = isCheck;
    syncMathTeachLiveLink();
    markChoices();
    syncMissingAudioLink();
  }

  // The chosen card or chip is outlined, as on the other makers (packets.css .choice.is-on, .radio.is-on).
  function markChoices() {
    Array.prototype.forEach.call(doc.querySelectorAll('label.choice, label.radio'), function (label) {
      var input = label.querySelector('input');
      if (input && label.classList) label.classList.toggle('is-on', !!input.checked);
    });
  }

  // One short line under the set of symbols says what the chosen set is (the option's data-line).
  // The sets as grouped choices, drawn from the dropdown (still the one source of truth, now hidden). Each group
  // opens when it holds the chosen set; choosing one sets the dropdown and fires its own change handler.
  function drawSetChooser() {
    var host = doc.getElementById('sr-sets');
    if (!host || !modeSelect) return;
    host.textContent = '';
    Array.prototype.forEach.call(modeSelect.querySelectorAll('optgroup'), function (group, gi) {
      var box = doc.createElement('details'); box.className = 'strand sr-set-group';
      var head = doc.createElement('summary'); head.className = 'strand-head';
      var title = doc.createElement('h3'); title.id = 'sr-set-group-' + gi; title.textContent = group.label;
      box.setAttribute('aria-labelledby', title.id);
      head.appendChild(title);
      var count = doc.createElement('span'); count.className = 'strand-count'; head.appendChild(count);
      if (group.getAttribute('data-line')) { var gl = doc.createElement('span'); gl.className = 'strand-line'; gl.textContent = group.getAttribute('data-line'); head.appendChild(gl); }
      box.appendChild(head);
      var list = doc.createElement('div'); list.className = 'choices';
      Array.prototype.forEach.call(group.querySelectorAll('option'), function (opt) {
        var label = doc.createElement('label'); label.className = 'choice';
        var radio = doc.createElement('input'); radio.type = 'radio'; radio.name = 'sr-set'; radio.value = opt.value;
        radio.addEventListener('change', function () {
          if (!radio.checked) return;
          if (opt.value !== 'custom' && customInput && customInput.value) customInput.value = '';
          if (modeSelect.value !== opt.value) {
            modeSelect.value = opt.value;
            modeSelect.dispatchEvent(new Event('change', { bubbles: true }));
          } else {
            drawModeLine();
          }
          if (opt.value === 'custom' && customInput && typeof customInput.focus === 'function') customInput.focus();
        });
        var name = doc.createElement('span'); name.className = 'choice-name'; name.textContent = String(opt.textContent || '').trim();
        var line = doc.createElement('span'); line.className = 'choice-line'; line.textContent = String(opt.getAttribute('data-line') || '');
        label.appendChild(radio); label.appendChild(name); if (line.textContent) label.appendChild(line);
        list.appendChild(label);
      });
      box.appendChild(list);
      host.appendChild(box);
    });
    syncSetChooser();
  }
  function syncSetChooser() {
    var host = doc.getElementById('sr-sets');
    if (!host || !modeSelect) return;
    Array.prototype.forEach.call(host.querySelectorAll('details.sr-set-group'), function (box) {
      var on = false;
      Array.prototype.forEach.call(box.querySelectorAll('input[name="sr-set"]'), function (radio) {
        radio.checked = radio.value === modeSelect.value;
        radio.parentNode.classList.toggle('is-on', radio.checked);
        if (radio.checked) on = true;
      });
      var count = box.querySelector('.strand-count');
      var sets = box.querySelectorAll('input[name="sr-set"]').length;
      if (count) count.textContent = on ? 'chosen' : sets === 1 ? '1 set' : sets + ' sets';
      if (on) box.open = true;
    });
  }
  var titleEdited = false;
  function autoTitle() {
    var pMode = packetModeValue();
    var suffix = pMode === 'check' ? ' check' : ' practice';
    var customVal = customInput ? customInput.value.trim() : '';
    if (customVal || (modeSelect && modeSelect.value === 'custom')) {
      return pMode === 'check' ? 'My symbols check' : 'My symbols practice';
    }
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var label = modeName(modeId) || 'Symbol Runner';
    return (label + suffix).slice(0, 120);
  }
  function syncAutoTitle(force) {
    if (!titleInput) return;
    var cur = titleInput.value.trim();
    if (force || !titleEdited || !cur || cur === 'Symbol Runner Practice') {
      titleInput.value = autoTitle();
      if (force) titleEdited = false;
    }
  }
  var SR_SECONDARY_MATH_PRESETS = {
    sec_frac_pct: {
      id: 'sec_frac_pct',
      label: 'Benchmark fractions & percents',
      title: 'Benchmark fractions and percents',
      strand: 'rational',
      unit: 'ms_rat_u4',
      items: '1/2|50%, 1/4|25%, 3/4|75%, 1/5|20%, 2/5|40%, 3/5|60%, 4/5|80%, 1/10|10%, 3/10|30%, 1/8|12.5%',
      workedExamples: [
        { label: 'Benchmark Fraction to Percent', text: 'Parallel example: Think of percent as parts per 100. Since 1/4 = 25/100, 1/4 = 25% and 3/4 = 75%.' },
        { label: 'Halves, Fifths & Tenths Anchors', text: 'Parallel example: 1/10 = 10%, so 3/10 = 30%; 1/5 = 20%, so 2/5 = 40% and 4/5 = 80%.' },
      ],
    },
    sec_signed_int: {
      id: 'sec_signed_int',
      label: 'Signed integer operations',
      title: 'Signed integer operations',
      strand: 'rational',
      unit: 'ms_rat_u1',
      items: '-7 + 12|5, -8 + 3|-5, 4 - 11|-7, -6 - 4|-10, 5 - (-3)|8, -9 + 9|0, -4 \u00d7 3|-12, -6 \u00d7 (-2)|12, -24 \u00f7 6|-4, -15 \u00f7 (-3)|5',
      workedExamples: [
        { label: 'Zero Pairs & Number-Line Direction', text: 'Parallel example: For -7 + 12, picture 7 negative chips canceling 7 positive chips (zero pairs), leaving +5.' },
        { label: 'Subtracting a Negative & Product Signs', text: 'Parallel example: 5 - (-3) = 5 + 3 = 8; same signs multiply or divide to a positive, opposite signs to a negative.' },
      ],
    },
    sec_squares_roots: {
      id: 'sec_squares_roots',
      label: 'Squares, roots & exponents',
      title: 'Squares, roots and exponents',
      strand: 'rational',
      unit: 'ms_rat_u6',
      items: '\u221a16|4, \u221a25|5, \u221a36|6, \u221a49|7, \u221a64|8, \u221a81|9, \u221a100|10, \u221a144|12, 2^3|8, 3^2|9, 10^2|100, 10^3|1000',
      workedExamples: [
        { label: 'Square Roots Undo Squaring', text: 'Parallel example: Ask "Which positive number times itself gives the value inside the root?" Since 8 \u00d7 8 = 64, \u221a64 = 8.' },
        { label: 'Repeated Multiplication for Exponents', text: 'Parallel example: 2^3 means 2 \u00d7 2 \u00d7 2 = 8 (not 2 \u00d7 3); 10^3 has 3 zeros (1000).' },
      ],
    },
    sec_one_step_eq: {
      id: 'sec_one_step_eq',
      label: '1-step equation inverse moves',
      title: '1-step equation inverse moves',
      strand: 'algebra',
      unit: 'ms_alg_u5',
      items: 'x + 7 = 15|8, x - 6 = 9|15, 3x = 24|8, 5x = 45|9, x/4 = 6|24, x/3 = 7|21, x + 9 = 4|-5, 2x = -14|-7, -4x = 20|-5, x - 8 = -2|6',
      workedExamples: [
        { label: 'Undo with the Inverse Operation', text: 'Parallel example: In x + 7 = 15, subtract 7 from both sides to get x = 8. In 3x = 24, divide both sides by 3 to get x = 8.' },
        { label: 'Check by Substitution', text: 'Parallel example: Plug your value back into the equation (3 \u00d7 8 = 24) to verify both sides match.' },
      ],
    },
    sec_rates_pct: {
      id: 'sec_rates_pct',
      label: 'Unit rates & benchmark percents',
      title: 'Unit rates and benchmark percents',
      strand: 'algebra',
      unit: 'ms_alg_u1',
      items: '24 mi in 3 hr|8, 18 in 6 packs|3, 35 in 5 min|7, 48 in 4 boxes|12, 10% of 80|8, 25% of 60|15, 50% of 90|45, 20% of 50|10, 75% of 40|30, 10% of 120|12',
      workedExamples: [
        { label: 'Divide for 1 Unit (Unit Rate)', text: 'Parallel example: 24 miles in 3 hours means 24 \u00f7 3 = 8 miles per 1 hour.' },
        { label: 'Benchmark Percent Splits', text: 'Parallel example: Find 10% by dividing by 10 (10% of 80 = 8); find 25% by dividing by 4 (25% of 60 = 15).' },
      ],
    },
  };
  var activeSecondaryPreset = '';

  function detectSecondaryMathMeta(rawCustom) {
    var val = String(rawCustom || '').trim();
    if (!val) return null;
    if (activeSecondaryPreset && Object.prototype.hasOwnProperty.call(SR_SECONDARY_MATH_PRESETS, activeSecondaryPreset)) {
      return SR_SECONDARY_MATH_PRESETS[activeSecondaryPreset];
    }
    if (val.indexOf('|') < 0) return null;
    if (/x\s*[+\-\u2212=/*]|[0-9]x\b|in\s+\d+\s*(?:hr|min|packs|boxes)/i.test(val)) {
      return { id: 'sec_one_step_eq', strand: 'algebra', unit: 'ms_alg_u5', workedExamples: SR_SECONDARY_MATH_PRESETS.sec_one_step_eq.workedExamples };
    }
    if (/[\u221a^%]|\d+\/\d+|(?:^|[,;\s])-\d/.test(val)) {
      var unit = /\u221a|\^/.test(val) ? 'ms_rat_u6' : (/%|\d+\/\d+/.test(val) ? 'ms_rat_u4' : 'ms_rat_u1');
      var exKey = /\u221a|\^/.test(val) ? 'sec_squares_roots' : (/%|\d+\/\d+/.test(val) ? 'sec_frac_pct' : 'sec_signed_int');
      return { id: exKey, strand: 'rational', unit: unit, workedExamples: SR_SECONDARY_MATH_PRESETS[exKey].workedExamples };
    }
    return null;
  }

  function applySecondaryMathPreset(presetId) {
    var preset = Object.prototype.hasOwnProperty.call(SR_SECONDARY_MATH_PRESETS, presetId)
      ? SR_SECONDARY_MATH_PRESETS[presetId]
      : null;
    if (!preset) return false;
    activeSecondaryPreset = preset.id;
    if (modeSelect) modeSelect.value = 'custom';
    if (customInput) customInput.value = preset.items;
    var pMode = packetModeValue();
    if (titleInput) {
      titleInput.value = (preset.title + (pMode === 'check' ? ' check' : ' practice')).slice(0, 120);
      titleEdited = true;
    }
    drawModeLine();
    drawCustomChips();
    choicesChanged();
    savePreferences();
    renderPictureList();
    startLive();
    say('Loaded secondary math set: ' + preset.label + '.');
    return true;
  }

  var SR_LITERACY_PRESETS = {
    lit_heart_words_k: {
      id: 'lit_heart_words_k',
      label: 'Heart Words Set A',
      title: 'Heart Words Set A Quick Naming',
      items: 'the, said, was, from, have, they, what, were, your, come, some, could, would, should, one, two',
    },
    lit_heart_words_12: {
      id: 'lit_heart_words_12',
      label: 'Heart Words Set B/C',
      title: 'Heart Words Set B and C Quick Naming',
      items: 'friend, people, because, through, thought, enough, laugh, island, answer, build, earth, heart, busy, guess, minute, ocean',
    },
    lit_vowel_teams: {
      id: 'lit_vowel_teams',
      label: 'Vowel Teams & R-Controlled Graphemes',
      title: 'Vowel Teams and R-Controlled Graphemes',
      items: 'ai, ay, ee, ea, oa, ow, oi, oy, ou, oo, ar, or, er, ir, ur, igh',
    },
    lit_greek_latin_roots: {
      id: 'lit_greek_latin_roots',
      label: 'Greek & Latin Roots',
      title: 'Greek and Latin Roots Quick Naming',
      items: 'aqua | water\nbio | life\nchron | time\ndict | say or speak\ngeo | earth\ngraph | write\nphon | sound\nport | carry\nrupt | break\nspect | look or see\nstruct | build\ntele | far',
    },
    lit_acad_cognates: {
      id: 'lit_acad_cognates',
      label: 'Academic Cognates (EN to ES)',
      title: 'Academic Cognates EN to ES Quick Naming',
      items: 'analyze | analizar\nenergy | energ\u00eda\nevidence | evidencia\nobserve | observar\ncompare | comparar\npredict | predecir\nstructure | estructura\necosystem | ecosistema\ndemocracy | democracia\nconclusion | conclusi\u00f3n\nexperiment | experimento\nfraction | fracci\u00f3n',
    },
  };

  function applyLiteracyPreset(presetId) {
    var preset = Object.prototype.hasOwnProperty.call(SR_LITERACY_PRESETS, presetId)
      ? SR_LITERACY_PRESETS[presetId]
      : null;
    if (!preset) return false;
    activeSecondaryPreset = '';
    if (modeSelect) modeSelect.value = 'custom';
    if (customInput) customInput.value = preset.items;
    var pMode = packetModeValue();
    if (titleInput) {
      titleInput.value = (preset.title + (pMode === 'check' ? ' check' : ' practice')).slice(0, 120);
      titleEdited = true;
    }
    drawModeLine();
    drawCustomChips();
    startLive();
    say('Loaded structured literacy set: ' + preset.label + '.');
    return true;
  }

  function splitCustomTokens(raw) {
    var seen = Object.create(null);
    var out = [];
    var s = String(raw || '');
    var parts = s.indexOf('|') >= 0 ? s.split(/[,;\r\n]+/) : s.split(/[\s,;\r\n]+/);
    parts.forEach(function (part) {
      var tok = String(part || '').trim();
      if (!tok || seen[tok] || out.length >= 40) return;
      seen[tok] = true;
      out.push(tok);
    });
    return out;
  }
  function drawCustomChips() {
    var list = $('sr-custom-chips');
    if (!list || !customInput) return;
    var tokens = splitCustomTokens(customInput.value);
    list.textContent = '';
    if (!tokens.length) {
      list.hidden = true;
      return;
    }
    list.hidden = false;
    tokens.forEach(function (tok, idx) {
      var li = doc.createElement('li');
      li.className = 'sr-chip';
      var span = doc.createElement('span');
      span.textContent = tok;
      var rm = doc.createElement('button');
      rm.type = 'button';
      rm.setAttribute('data-remove-sr-sym', String(idx));
      rm.setAttribute('aria-label', 'Remove ' + tok);
      rm.textContent = '\u00d7';
      rm.addEventListener('click', function () {
        var next = tokens.filter(function (_, i) { return i !== idx; });
        customInput.value = next.join(', ').slice(0, 400);
        customInput.dispatchEvent(new window.Event('input', { bubbles: true }));
        customInput.dispatchEvent(new window.Event('change', { bubbles: true }));
        var rem = list.querySelectorAll('[data-remove-sr-sym]');
        var targetFocus = rem[Math.min(idx, rem.length - 1)] || $('sr-quick-sym') || customInput;
        if (targetFocus && typeof targetFocus.focus === 'function') { try { targetFocus.focus(); } catch (_) {} }
      });
      li.appendChild(span);
      li.appendChild(rm);
      list.appendChild(li);
    });
  }
  function mountQuickSymbolBar() {
    if (!customInput || !customInput.parentNode || $('sr-quick-sym')) return;
    var row = doc.createElement('div');
    row.className = 'v-quick-row';
    var inp = doc.createElement('input');
    inp.type = 'text';
    inp.id = 'sr-quick-sym';
    inp.maxLength = 60;
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.autocapitalize = 'none';
    inp.placeholder = 'Quick add letters, numbers, or words (press Enter)';
    inp.setAttribute('aria-label', 'Quick add symbols to your custom list');
    var addBtn = doc.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-small';
    addBtn.id = 'sr-quick-add';
    addBtn.textContent = '+ Add symbol';
    var commit = function () {
      var incoming = splitCustomTokens(inp.value);
      if (!incoming.length) { inp.focus(); return; }
      var sep = (customInput.value.indexOf('|') >= 0 || inp.value.indexOf('|') >= 0) ? ', ' : ' ';
      var merged = splitCustomTokens(customInput.value + sep + incoming.join(', '));
      customInput.value = merged.join(', ').slice(0, 400);
      inp.value = '';
      customInput.dispatchEvent(new window.Event('input', { bubbles: true }));
      customInput.dispatchEvent(new window.Event('change', { bubbles: true }));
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
    customInput.parentNode.insertBefore(row, customInput);

    var chips = doc.createElement('ul');
    chips.id = 'sr-custom-chips';
    chips.className = 'sr-chip-list';
    chips.setAttribute('aria-label', 'Symbols in your list');
    chips.hidden = true;
    customInput.parentNode.insertBefore(chips, customInput.nextSibling);
    drawCustomChips();
  }
  function syncCustomField() {
    var field = $('sr-custom-field');
    if (!field) return;
    var isCustom = (modeSelect && modeSelect.value === 'custom') || !!(customInput && customInput.value.trim());
    field.hidden = !isCustom;
    drawCustomChips();
  }
  var SR_MATH_TEACH_HREFS = {
    digits_single: 'packets-place-value-teach.html',
    digits_teen_decade: 'packets-place-value-teach.html',
    subitize_dots: 'packets-math-routines.html',
    math_make_10: 'packets-math-teach.html#family=add-make-10',
    math_doubles: 'packets-math-teach.html#family=add-doubles',
    math_mult_2_5_10: 'packets-math-teach.html#family=mul-5',
    math_squares: 'packets-math-teach.html#family=mul-squares',
    quantity_stroop: 'packets-math-routines.html',
    number_size_stroop: 'packets-number-line-teach.html',
  };
  var SR_MATH_TEACH_LABELS = {
    digits_single: 'Teach place value live first',
    digits_teen_decade: 'Teach place value live first',
    subitize_dots: 'Open visual math routines first',
    quantity_stroop: 'Open visual math routines first',
    number_size_stroop: 'Teach open number lines live first',
  };
  var SR_LITERACY_MODES = {
    confusable_letters: 1, letters_lower: 1, letters_upper: 1, letter_sounds: 1,
    bigrams_rimes: 1, vowel_teams_r: 1, sight_words: 1, sight_words_g1: 1,
    sight_words_g2_3: 1, multisyllable_words: 1, morpheme_chunks: 1, custom: 1
  };
  function syncLiteracyDiLinks() {
    if (!diScriptBtn || !diScriptBtn.parentNode) return;
    var isCheck = packetModeValue() === 'check';
    var hasCustom = !!(customInput && customInput.value && customInput.value.trim());
    var modeId = !hasCustom && modeSelect ? String(modeSelect.value || '') : 'custom';
    var isLiteracyMode = !!(modeId && Object.prototype.hasOwnProperty.call(SR_LITERACY_MODES, modeId));
    var blendLink = $('sr-teach-blend');
    var cardsLink = $('sr-word-cards-di');
    if (isCheck || !isLiteracyMode) {
      if (blendLink) blendLink.hidden = true;
      if (cardsLink) cardsLink.hidden = true;
      return;
    }
    var pool = currentPool();
    var words = [];
    var seen = Object.create(null);
    var alphaCount = 0;
    var mathLike = false;
    pool.forEach(function (sym) {
      var cand = String((sym && (sym.answer || sym.display)) || '').trim();
      if (!cand) return;
      if (/[0-9+\-\u2212\u00d7\u00f7=<>]/.test(cand)) { mathLike = true; return; }
      if (/^[A-Za-z][A-Za-z'-]{0,23}$/.test(cand)) alphaCount++;
      if (/^[A-Za-z][A-Za-z'-]{1,23}$/.test(cand)) {
        var low = cand.toLowerCase();
        if (!seen[low] && words.length < 16) {
          seen[low] = true;
          words.push(cand);
        }
      }
    });
    if (mathLike && !alphaCount) {
      if (blendLink) blendLink.hidden = true;
      if (cardsLink) cardsLink.hidden = true;
      return;
    }
    if (!blendLink) {
      blendLink = doc.createElement('a');
      blendLink.id = 'sr-teach-blend';
      blendLink.className = 'btn btn-small no-print';
      blendLink.target = '_blank';
      blendLink.rel = 'noopener';
      blendLink.setAttribute('data-sr-teach-blend', '1');
      if (diScriptBtn.nextSibling) diScriptBtn.parentNode.insertBefore(blendLink, diScriptBtn.nextSibling);
      else diScriptBtn.parentNode.appendChild(blendLink);
    }
    if (words.length >= 2) {
      blendLink.hidden = false;
      blendLink.textContent = 'Teach & blend words';
      blendLink.href = 'packets-make.html#rehearse=' + encodeURIComponent(words.slice(0, 12).join(',')) + '&teach=words';
    } else if (alphaCount > 0) {
      blendLink.hidden = false;
      blendLink.textContent = 'Teach sounds (Watch \u00b7 Say \u00b7 Try)';
      blendLink.href = 'packets-make.html#teach=1';
    } else {
      blendLink.hidden = true;
    }
    if (!cardsLink) {
      cardsLink = doc.createElement('a');
      cardsLink.id = 'sr-word-cards-di';
      cardsLink.className = 'btn btn-small no-print';
      cardsLink.target = '_blank';
      cardsLink.rel = 'noopener';
      cardsLink.setAttribute('data-sr-word-cards-di', '1');
      cardsLink.textContent = 'Word-Card DI drill';
      if (blendLink.nextSibling) diScriptBtn.parentNode.insertBefore(cardsLink, blendLink.nextSibling);
      else diScriptBtn.parentNode.appendChild(cardsLink);
    }
    if (words.length >= 2) {
      cardsLink.hidden = false;
      cardsLink.href = 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1';
    } else {
      cardsLink.hidden = true;
    }
  }
  function syncMathTeachLiveLink() {
    syncLiteracyDiLinks();
    if (!teachMathLiveBtn) return;
    var isCheck = packetModeValue() === 'check';
    var customVal = customInput && customInput.value ? customInput.value.trim() : '';
    var hasCustom = !!customVal;
    var modeId = !hasCustom && modeSelect ? String(modeSelect.value || '') : '';
    var secMeta = hasCustom ? detectSecondaryMathMeta(customVal) : null;
    var href = modeId && Object.prototype.hasOwnProperty.call(SR_MATH_TEACH_HREFS, modeId)
      ? SR_MATH_TEACH_HREFS[modeId]
      : (secMeta ? ('packets-math-secondary.html#strand=' + encodeURIComponent(secMeta.strand) + '&unit=' + encodeURIComponent(secMeta.unit)) : '');
    teachMathLiveBtn.hidden = isCheck || !href;
    teachMathLiveBtn.href = href || 'packets-math-teach.html';
    teachMathLiveBtn.textContent = secMeta
      ? 'Practice multi-step secondary math'
      : ((modeId && Object.prototype.hasOwnProperty.call(SR_MATH_TEACH_LABELS, modeId)) ? SR_MATH_TEACH_LABELS[modeId] : 'Teach math facts live first');
    var srLbLink = $('sr-lesson-block-link');
    if (!srLbLink && !isCheck && href && teachMathLiveBtn.parentNode) {
      srLbLink = document.createElement('a');
      srLbLink.id = 'sr-lesson-block-link';
      srLbLink.className = 'btn';
      srLbLink.target = '_blank';
      srLbLink.rel = 'noopener';
      srLbLink.setAttribute('data-sr-lesson-block', '1');
      srLbLink.textContent = 'Launch Math Fluency Block';
      teachMathLiveBtn.parentNode.insertBefore(srLbLink, teachMathLiveBtn.nextSibling);
    }
    if (srLbLink) {
      srLbLink.hidden = isCheck || !href;
      if (!isCheck && href) {
        var srSteps = [
          '5 | Explicit Math Fact Teaching | math | Model derived strategy + 3s Cover & Ask',
          '5 | Open Number Line Visual | number_line | Connect rapid facts to number-line jumps',
          '5 | 1-Minute Math Quick Check | math_check | Independent fluency check'
        ];
        srLbLink.href = 'packets-lesson-block.html#title=' + encodeURIComponent('Quick Naming Math Fluency Block') + '&steps=' + encodeURIComponent(srSteps.join('\n'));
      }
    }
    var srOqLink = $('sr-offline-quiz-link');
    if (!srOqLink && !isCheck && teachMathLiveBtn.parentNode) {
      srOqLink = document.createElement('a');
      srOqLink.id = 'sr-offline-quiz-link';
      srOqLink.className = 'btn';
      srOqLink.target = '_blank';
      srOqLink.rel = 'noopener';
      srOqLink.setAttribute('data-sr-offline-quiz', '1');
      srOqLink.textContent = 'Offline / paper exit ticket';
      var srOqAfter = srLbLink || teachMathLiveBtn;
      srOqAfter.parentNode.insertBefore(srOqLink, srOqAfter.nextSibling);
    }
    if (srOqLink) {
      srOqLink.hidden = isCheck;
      if (!isCheck) {
        var SR_MODE_EXIT_TICKETS = {
          math_make_10: [
            'Which number makes 10: 6 + ? = 10 | *4 | 3 | 5 | 6',
            'Which number makes 10: 7 + ? = 10 | *3 | 2 | 4 | 5',
            'Which number makes 10: 8 + ? = 10 | *2 | 1 | 3 | 4',
          ],
          math_doubles: [
            'What is the double 6 + 6? | *12 | 11 | 13 | 14',
            'Use a double to find 6 + 7. | *13 | 12 | 14 | 15',
            'Use a double to find 7 + 8. | *15 | 14 | 16 | 13',
          ],
          math_mult_2_5_10: [
            'What is 2 \u00d7 7? | *14 | 12 | 16 | 9',
            'What is 5 \u00d7 6? | *30 | 25 | 35 | 11',
            'What is 10 \u00d7 8? | *80 | 18 | 800 | 70',
          ],
          math_squares: [
            'What is 4 \u00d7 4? | *16 | 8 | 12 | 20',
            'What is 6 \u00d7 6? | *36 | 12 | 30 | 42',
            'What is 9 \u00d7 9? | *81 | 18 | 72 | 90',
          ],
          subitize_dots: [
            'If a ten-frame has 5 dots on top and 2 dots on the bottom, how many dots in all? | *7 | 6 | 8 | 5',
            'If you see a group of 4 dots and a group of 3 dots, how many dots in all? | *7 | 6 | 8 | 9',
            'How many empty spaces remain in a ten-frame with 8 dots? | *2 | 3 | 1 | 4',
          ],
          digits_single: [
            'Which digit comes right after 6? | *7 | 5 | 8 | 9',
            'Which digit is larger: 4 or 9? | *9 | 4',
            'Write the digits 0 to 9 in order and circle 6 and 9.',
          ],
          digits_teen_decade: [
            'Which number means 1 ten and 3 ones? | *13 | 30 | 31 | 23',
            'Which number means 4 tens and 0 ones? | *40 | 14 | 41 | 44',
            'Which number is greater: 17 or 70? | *70 | 17',
          ],
          quantity_stroop: [
            'When you see 4 dots printed over the digit 6, how many dots are there? | *4 | 6 | 10 | 2',
            'When you see 3 dots printed over the digit 5, what should you count? | *3 dots | the digit 5',
          ],
          number_size_stroop: [
            'Which number has the greater value: a big 3 or a small 8? | *8 | 3',
            'Which number has the greater value: a small 9 or a big 2? | *9 | 2',
          ],
        };
        var srQuizLines = Object.prototype.hasOwnProperty.call(SR_MODE_EXIT_TICKETS, modeId)
          ? SR_MODE_EXIT_TICKETS[modeId]
          : (modeId === 'custom'
              ? (function () {
                  var pool = currentPool();
                  var picks = pool.slice(0, 4);
                  if (!picks.length) return ['Read or solve each item from your custom Quick Naming set.'];
                  return picks.map(function (it) {
                    var w = String(it.word || it.symbol || '').trim();
                    var a = String(it.answer != null ? it.answer : w).trim();
                    if (w && a && w.toLowerCase() !== a.toLowerCase()) {
                      var dist = pool.map(function (o) { return String(o.answer != null ? o.answer : o.word || '').trim(); })
                        .filter(function (v, idx, arr) { return v && v.toLowerCase() !== a.toLowerCase() && arr.indexOf(v) === idx; }).slice(0, 3);
                      return dist.length ? ('What matches ' + w + '? | *' + a + ' | ' + dist.join(' | ')) : ('Write the answer for ' + w + '.');
                    }
                    return 'Name or write: ' + w;
                  });
                })()
              : [
                  'Read each target symbol or letter from today\u2019s set (' + modeName(modeId) + ') smoothly and accurately.',
                  'Circle or write two tricky items from ' + modeName(modeId) + ' and say each aloud.',
                ]);
        srOqLink.href = 'packets-quiz-export.html#form-title=' + encodeURIComponent(modeName(modeId) + ' Exit Ticket') + '&form-lines=' + encodeURIComponent(srQuizLines.join('\n'));
      }
    }
  }
  function drawModeLine() {
    syncSetChooser();
    syncCustomField();
    syncMathTeachLiveLink();
    if (!modeLineEl || !modeSelect) return;
    var opt = modeSelect.options && modeSelect.selectedIndex >= 0 ? modeSelect.options[modeSelect.selectedIndex] : null;
    modeLineEl.textContent = opt ? String(opt.getAttribute('data-line') || '') : '';
  }

  function modeName(id) {
    var opts = modeSelect && modeSelect.options ? modeSelect.options : [];
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].value === id) return String(opts[i].textContent || '').trim();
    }
    return id;
  }

  function currentPool(picsOverride) {
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var pics = picsOverride !== undefined ? picsOverride : pictures;
    if (customVal && runnerCore) {
      var parsed = runnerCore.parseCustomSymbols(customVal, pics);
      if (parsed.length >= 2) return parsed;
    }
    return runnerCore ? runnerCore.buildModePool(modeId, customVal, pics) : [];
  }

  function creditFor(setName) {
    if (setName === 'diagram') return 'AlloFlow Curriculum Diagram';
    if (symbols && symbols.credits && setName && symbols.credits[setName]) return String(symbols.credits[setName]);
    if (symbols && symbols.credit) return String(symbols.credit);
    return 'Mulberry Symbols';
  }

  function ensureSymbolsReady() {
    if (!symbols) return Promise.resolve(null);
    if (!symbolReadyPromise) {
      symbolReadyPromise = typeof symbols.ready === 'function'
        ? Promise.resolve(symbols.ready()).then(function () { return symbols; }).catch(function () { symbolReadyPromise = null; return null; })
        : Promise.resolve(symbols);
    }
    return symbolReadyPromise;
  }

  var PIC_SIDE = 256;
  var PIC_MAX_BYTES = 400000;
  function localSvgRefusal(svg) {
    var s = String(svg || '').replace(/^\s*<\?xml\s[^>]*\?>/i, '').replace(/^(?:\s*<!--[\s\S]*?-->)+/, '').trim();
    if (!/^\s*<svg[\s>]/i.test(s) || !/<\/svg>\s*$/i.test(s)) return 'not an SVG drawing';
    if (s.length > 300000) return 'the drawing is too large';
    if (s.indexOf('\\') >= 0 || /<!(?:doctype|entity)/i.test(s) || /<\?(?!xml\s)/i.test(s)) return 'unsafe markup';
    var plain = s.replace(/&#x([0-9a-f]+);?/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16) & 0xFFFF); })
      .replace(/&#(\d+);?/g, function (_, d) { return String.fromCharCode(Number(d) & 0xFFFF); })
      .replace(/&(colon|newline|tab);/gi, function (_, n) { return n.toLowerCase() === 'colon' ? ':' : ''; });
    var packed = plain.replace(/[\x00-\x20]+/g, '');
    if (/<\s*(?:[\w-]+:)?(?:script|foreignObject|iframe|embed|object|audio|video|animate\w*|set|handler|listener)\b/i.test(plain)) return 'unsupported element';
    if (/[\s"'\/]on[a-z]+\s*=/i.test(plain) || /(?:java|vb|live)script:/i.test(packed) || /xml:base\s*=/i.test(plain) || /[\s"'\/]src\s*=/i.test(plain)) return 'unsafe attribute';
    var m, href = /(?:[\s"'\/])(?:[\w-]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((m = href.exec(plain))) {
      var v = String(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3] || '').replace(/[\x00-\x20]+/g, '');
      if (v.charAt(0) !== '#') return 'external link';
    }
    var url = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((m = url.exec(plain))) {
      var u = String(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3] || '').replace(/[\x00-\x20]+/g, '');
      if (u.charAt(0) !== '#') return 'external url';
    }
    if (/@import|@font-face|@namespace|expression\s*\(/i.test(plain)) return 'unsafe style';
    return '';
  }

  function isAllowedPictureUri(uri) {
    if (typeof uri !== 'string') return false;
    var s = uri.trim();
    if (!s || s.length > 620000) return false;
    if (!/^data:image\/(?:png|jpeg|jpg|gif|webp|svg\+xml)[;,]/i.test(s)) return false;
    if (/^data:image\/svg\+xml[;,]/i.test(s)) {
      var comma = s.indexOf(',');
      if (comma < 0) return false;
      var meta = s.slice(0, comma);
      var payload = s.slice(comma + 1);
      var decoded = '';
      try {
        if (/;base64\b/i.test(meta)) {
          decoded = typeof root.atob === 'function' ? root.atob(payload.replace(/\s+/g, '')) : '';
          if (typeof root.TextDecoder === 'function' && decoded) {
            var bytes = new Uint8Array(decoded.length);
            for (var i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i) & 0xff;
            decoded = new root.TextDecoder('utf-8').decode(bytes);
          }
        } else {
          decoded = decodeURIComponent(payload);
        }
      } catch (_) {
        return false;
      }
      if (!decoded || localSvgRefusal(decoded)) return false;
    }
    return true;
  }

  function downscaleImageUri(dataUri) {
    return new Promise(function (resolve) {
      if (typeof root.Image !== 'function' || !doc || typeof doc.createElement !== 'function') { resolve(dataUri); return; }
      var img = new root.Image();
      var done = false;
      var finish = function (val) { if (done) return; done = true; resolve(val); };
      var timer = (typeof root.setTimeout === 'function' ? root.setTimeout : setTimeout)(function () { finish(dataUri); }, 1500);
      img.onload = function () {
        if (typeof (root.clearTimeout || clearTimeout) === 'function') (root.clearTimeout || clearTimeout)(timer);
        try {
          var w = img.naturalWidth || img.width || 0;
          var h = img.naturalHeight || img.height || 0;
          if (!w || !h) { finish(dataUri); return; }
          var scale = Math.min(1, PIC_SIDE / Math.max(w, h));
          var tw = Math.max(1, Math.round(w * scale));
          var th = Math.max(1, Math.round(h * scale));
          var canvas = doc.createElement('canvas');
          canvas.width = tw;
          canvas.height = th;
          var ctx2d = canvas.getContext && canvas.getContext('2d');
          if (!ctx2d) { finish(dataUri); return; }
          ctx2d.drawImage(img, 0, 0, tw, th);
          var png = canvas.toDataURL('image/png');
          if (png && png.length < PIC_MAX_BYTES * 1.4) { finish(png); return; }
          var jpg = canvas.toDataURL('image/jpeg', 0.82);
          finish(jpg && jpg.length < png.length ? jpg : png);
        } catch (_) {
          finish(dataUri);
        }
      };
      img.onerror = function () {
        if (typeof (root.clearTimeout || clearTimeout) === 'function') (root.clearTimeout || clearTimeout)(timer);
        finish(dataUri);
      };
      img.src = dataUri;
    });
  }

  function svgToPngDataUri(svgText) {
    if (wpUi && typeof wpUi.rasterizeImage === 'function') {
      return wpUi.rasterizeImage(svgText, doc);
    }
    var src = /^data:/i.test(svgText) ? svgText : ('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText));
    return Promise.resolve(src);
  }

  var MAX_SVG_UPLOAD_BYTES = 1200 * 1024;
  var MAX_RASTER_UPLOAD_BYTES = 25 * 1024 * 1024;
  function readFileAsDataUri(file) {
    var mime = String((file && file.type) || '').toLowerCase();
    var isSvg = mime === 'image/svg+xml' || /\.svg$/i.test(String((file && file.name) || ''));
    var sizeBytes = Number((file && file.size) || 0);
    if (isSvg && sizeBytes > MAX_SVG_UPLOAD_BYTES) {
      return Promise.reject(new Error('That SVG picture is too large to keep. Choose a smaller picture.'));
    }
    if (!isSvg && sizeBytes > MAX_RASTER_UPLOAD_BYTES) {
      return Promise.reject(new Error('That picture is too large to keep. Choose a smaller picture.'));
    }
    if (isSvg) {
      return new Promise(function (resolve, reject) {
        if (typeof root.FileReader !== 'function') { reject(new Error('File reader is unavailable.')); return; }
        var reader = new root.FileReader();
        reader.onload = function () {
          var svg = String(reader.result || '');
          var why = localSvgRefusal(svg);
          if (why) { reject(new Error('That SVG picture could not be used (' + why + ').')); return; }
          var b64 = typeof root.btoa === 'function' ? root.btoa(unescape(encodeURIComponent(svg))) : '';
          resolve(b64 ? ('data:image/svg+xml;base64,' + b64) : ('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)));
        };
        reader.onerror = function () { reject(new Error('Could not read that image.')); };
        reader.readAsText(file);
      });
    }
    if (wpUi && typeof wpUi.rasterizeImage === 'function') {
      return wpUi.rasterizeImage(file, doc);
    }
    return new Promise(function (resolve, reject) {
      if (typeof root.FileReader !== 'function') { reject(new Error('File reader is unavailable.')); return; }
      var reader = new root.FileReader();
      reader.onload = function () {
        var raw = String(reader.result || '');
        if (!/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(raw)) {
          reject(new Error('Choose a PNG, JPEG, GIF, WebP or SVG picture.'));
          return;
        }
        downscaleImageUri(raw).then(function (resized) {
          var body = resized.slice(resized.indexOf(',') + 1);
          var approxBytes = Math.floor(body.length * 0.75);
          if (approxBytes > PIC_MAX_BYTES) {
            reject(new Error('That picture is too large to keep. Choose a smaller picture.'));
            return;
          }
          resolve(resized);
        }, function (err) {
          reject(err instanceof Error ? err : new Error('Could not process that image.'));
        });
      };
      reader.onerror = function () { reject(new Error('Could not read that image.')); };
      reader.readAsDataURL(file);
    });
  }

  function renderPictureList() {
    if (!picListEl) return;
    picListEl.replaceChildren();
    var pool = currentPool();
    pool.forEach(function (sym) {
      var card = doc.createElement('div');
      card.className = 'sr-pic-card';
      var symEl = doc.createElement('div');
      symEl.className = 'sr-pic-sym';
      symEl.textContent = sym.display;
      card.appendChild(symEl);

      var pic = pictures[sym.answer];
      if (pic && pic.src) {
        var img = doc.createElement('img');
        img.className = 'sr-pic-thumb';
        img.src = pic.src;
        img.alt = pic.alt || sym.display;
        card.appendChild(img);
      }

      var bar = doc.createElement('div');
      bar.className = 'sr-pic-actions';
      var impBtn = doc.createElement('button');
      impBtn.type = 'button';
      impBtn.className = 'btn btn-small';
      impBtn.textContent = pic && pic.src ? 'Switch image' : 'Import image';
      impBtn.addEventListener('click', function () {
        importTargetAnswer = sym.answer;
        if (picFileEl) { picFileEl.value = ''; picFileEl.click(); }
      });
      bar.appendChild(impBtn);

      var nw = myWords && typeof myWords.normalizeWord === 'function' ? myWords.normalizeWord(sym.answer) : '';
      if (nw) {
        var findLink = doc.createElement('a');
        findLink.className = 'btn btn-small';
        findLink.href = PICTURES_PAGE + '#word=' + encodeURIComponent(nw) + '&from=symbol-runner';
        findLink.target = '_blank';
        findLink.rel = 'noopener';
        findLink.setAttribute('data-sr-find-pic', sym.answer);
        findLink.textContent = 'Find a picture';
        var srNote = doc.createElement('span');
        srNote.className = 'sr-only';
        srNote.textContent = ' (opens in a new tab)';
        findLink.appendChild(srNote);
        bar.appendChild(findLink);
      }

      if (pic && pic.src) {
        var rmBtn = doc.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'btn btn-small';
        rmBtn.textContent = 'Remove';
        rmBtn.addEventListener('click', function () {
          var wasCustom = !!(pic.fromMyWords || pic.set === 'custom');
          delete pictures[sym.answer];
          if (wasCustom && myWords && typeof myWords.putMedia === 'function') {
            myWords.putMedia(sym.answer, { picture: null }).catch(function () {});
          }
          renderPictureList();
          startLive();
          choicesChanged();
          var fallbackBtn = picListEl.querySelector('button') || $('sr-pic-auto');
          if (fallbackBtn && typeof fallbackBtn.focus === 'function') { try { fallbackBtn.focus(); } catch (_) {} }
        });
        bar.appendChild(rmBtn);
      }
      card.appendChild(bar);
      picListEl.appendChild(card);
    });
  }

  function readMyMedia(keys) {
    if (!myWords || !Array.isArray(keys) || !keys.length) return Promise.resolve({});
    var fn = typeof myWords.getManyMedia === 'function' ? myWords.getManyMedia
      : (typeof myWords.getMany === 'function' ? myWords.getMany : null);
    if (!fn) return Promise.resolve({});
    try {
      return Promise.resolve(fn.call(myWords, keys)).then(function (found) {
        readCuesFailed = false;
        return found && typeof found === 'object' ? found : {};
      }, function () { readCuesFailed = true; return {}; });
    } catch (_) { readCuesFailed = true; return Promise.resolve({}); }
  }

  function clipUriFromEntry(entry) {
    if (!entry || typeof entry !== 'object') return '';
    var src = (entry.clip && typeof entry.clip === 'object' && typeof entry.clip.dataUri === 'string' && entry.clip.dataUri)
      ? entry.clip
      : (entry.recording && typeof entry.recording === 'object' && typeof entry.recording.dataUri === 'string' && entry.recording.dataUri ? entry.recording : null);
    if (!src || src.none) return '';
    var uri = String(src.dataUri || '').trim();
    return /^data:audio\//i.test(uri) ? uri : '';
  }

  function loadMyWordsPictures() {
    if (!myWords || (typeof myWords.getManyMedia !== 'function' && typeof myWords.getMany !== 'function')) return Promise.resolve(0);
    var pool = currentPool();
    var keys = pool.map(function (s) { return s && s.answer ? String(s.answer) : ''; }).filter(Boolean);
    var sig = keys.join('|');
    if (!keys.length) { lastMyMediaSig = ''; return Promise.resolve(0); }
    return readMyMedia(keys).then(function (found) {
      lastMyMediaSig = sig;
      if (!found || typeof found !== 'object') return 0;
      var loaded = 0;
      var audioChanged = false;
      pool.forEach(function (sym) {
        if (!sym || !sym.answer || readCuesFailed || (draftCues[sym.answer] && draftCues[sym.answer].imported)) return;
        var mk = typeof myWords.normalizeMediaKey === 'function' ? myWords.normalizeMediaKey(sym.answer) : String(sym.answer).toLowerCase();
        var ansLower = String(sym.answer).toLowerCase();
        var entry = found[mk] || found[ansLower] || null;
        var hasPic = !!(entry && entry.picture && !entry.picture.none && isAllowedPictureUri(entry.picture.dataUri));
        if (hasPic && (!pictures[sym.answer] || pictures[sym.answer].fromMyWords)) {
          var creditText = typeof myWords.creditLine === 'function' && entry.picture.credit ? myWords.creditLine(entry.picture.credit) : "The teacher's own picture.";
          pictures[sym.answer] = {
            src: entry.picture.dataUri,
            alt: sym.display,
            credit: creditText || "The teacher's own picture.",
            set: 'custom',
            fromMyWords: true,
          };
          loaded++;
        } else if (pictures[sym.answer] && pictures[sym.answer].fromMyWords) {
          delete pictures[sym.answer];
        }
        var recUri = clipUriFromEntry(entry);
        if (recUri) {
          if (myWordAudio[ansLower] !== recUri) audioChanged = true;
          myWordAudio[ansLower] = recUri;
          myWordAudio[sym.answer] = recUri;
        } else if (myWordAudio[ansLower] || myWordAudio[sym.answer]) {
          delete myWordAudio[ansLower];
          delete myWordAudio[sym.answer];
          audioChanged = true;
        }
      });
      if (audioChanged && activeRunner && typeof activeRunner.setWordAudio === 'function') {
        activeRunner.setWordAudio(mergedWordAudio(wordAudio));
      }
      syncMissingAudioLink();
      return loaded;
    }).catch(function () { return 0; });
  }

  var picGen = 0;
  function autoFillPictures(quiet) {
    var myPicGen = ++picGen;
    return loadMyWordsPictures().then(function () {
      if (myPicGen !== picGen) return null;
      return ensureSymbolsReady();
    }).then(function (bank) {
      if (myPicGen !== picGen) return 0;
      var hasMatcherDiagrams = !!(matcher && typeof matcher.matchWord === 'function');
      if (!bank && !hasMatcherDiagrams) {
        if (!quiet) say('Built-in pictures could not load on this page.');
        return 0;
      }
      var pool = currentPool();
      var anchors = (builder && builder.DEFAULT_ANCHORS) || {};
      var added = 0;
      return Promise.all(pool.map(function (sym) {
        var key = String(sym.answer || '').toLowerCase();
        if (pictures[sym.answer] && pictures[sym.answer].src) return null;
        var lookupWord = anchors[key] || key;
        var hit = hasMatcherDiagrams
          ? matcher.matchWord({ word: lookupWord }, { symbols: bank, creditForSet: creditFor, preferDiagrams: true })
          : null;
        if (!hit && bank && typeof bank.get === 'function' && bank.get(lookupWord)) {
          var raw = bank.get(lookupWord);
          if (raw && raw.svg) hit = { svg: raw.svg, set: raw.set, label: raw.label || lookupWord, credit: creditFor(raw.set) };
        }
        if (!hit || !hit.svg) return null;
        return svgToPngDataUri(hit.svg).then(function (png) {
          if (!png || myPicGen !== picGen) return;
          pictures[sym.answer] = {
            src: png,
            alt: sym.display + ' cue: ' + (hit.label || lookupWord),
            credit: hit.credit || creditFor(hit.set),
            set: hit.set || 'mulberry',
          };
          added++;
        }).catch(function () { return null; });
      })).then(function () {
        if (myPicGen !== picGen) return 0;
        renderPictureList();
        startLive();
        if (added) savePreferences();
      if (!quiet) say(added ? ('Added built-in cue pictures to ' + added + ' symbols.') : 'Every matched symbol already has a cue picture.');
        return added;
      });
    });
  }

  function stopLive() {
    if (activeRunner && typeof activeRunner.destroy === 'function') activeRunner.destroy();
    activeRunner = null;
    if (liveHost && typeof liveHost.replaceChildren === 'function') liveHost.replaceChildren();
  }

  function startLive() {
    if (!runnerCore || !liveHost) return;
    stopLive();
    // The round runs only while step 2 is on screen, so a hidden round does not keep the device busy.
    if (step !== 2) return;
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var focus = [];
    if (rehearsalCheck && rehearsalCheck.checked && packetModeValue() !== 'check') {
      var pool = currentPool();
      var knownRaw = knownInput ? knownInput.value.trim().toLowerCase().split(/[\s,;|\r\n]+/).filter(Boolean) : [];
      var knownSet = Object.create(null);
      knownRaw.forEach(function (k) { knownSet[k] = true; });
      focus = knownRaw.length
        ? pool.filter(function (p) { return !knownSet[p.answer.toLowerCase()]; }).slice(0, 6).map(function (p) { return p.answer; })
        : pool.slice(0, Math.min(3, Math.max(1, pool.length - 3))).map(function (p) { return p.answer; });
    }
    var resolvedMode = customVal ? 'custom' : modeId;
    var liveIsCheck = packetModeValue() === 'check';
    var livePics = liveIsCheck ? {} : pictures;
    var pool = currentPool(livePics);
    activeRunner = runnerCore.mountRunner(liveHost, {
      modeId: resolvedMode,
      customSymbols: customVal || undefined,
      controlMode: controlValue(),
      viewMode: viewValue(),
      highContrast: !!(hcCheck && hcCheck.checked),
      reducedMotion: prefersReducedMotion(),
      cvdPalette: isCvdActive(),
      // Microphone off (2026-11-17, owner's decision): no Mic button, and speech recognition is never started.
      enableVoice: false,
      voiceEnabled: false,
      focusAnswers: focus,
      pictures: livePics,
      phonemeAudio: phonemeAudio,
      letterAudio: letterAudio,
      wordAudio: mergedWordAudio(wordAudio),
      audioMode: audioModeValue(),
      lang: (selectedHomeLangs && selectedHomeLangs.length) ? selectedHomeLangs[0] : 'en',
    });
    syncSrCvdCues();
    ensurePoolWordAudio(pool, resolvedMode, false);
  }

  var runnerDraft = null, draftCues = Object.create(null), readCuesFailed = false;
  function setupRunnerDraft() {
    var h = root.AlloPacketTeacherDrafts;
    if (!h) return;
    function capture(media) {
      var cues = [], seen = Object.create(null);
      currentPool().forEach(function (sym) {
        var w = String(sym.answer || '');
        if (!w || seen[w]) return;
        seen[w] = true;
        var old = draftCues[w] || {}, pic = pictures[w], audio = myWordAudio[w] || myWordAudio[w.toLowerCase()];
        if (!pic && !audio && !old.picture && !old.clip) return;
        cues.push({ word: w, alt: pic && pic.alt || old.alt || w, credit: pic && pic.credit || old.credit || '',
          set: pic && pic.set || old.set || 'custom',
          picture: pic || old.picture ? media.add('picture', w + ' — picture', pic && pic.src) : -1,
          clip: audio || old.clip ? media.add('recording', w + ' — recording', audio) : -1 });
      });
      if (readCuesFailed) media.omit('Could not check My words for other pictures and recordings');
      return { mode: packetModeValue(), control: controlValue(), view: viewValue(), titleEdited: titleEdited,
        languages: selectedHomeLangs, cues: cues };
    }
    function valid(data, refs) {
      if (!h.exact(data, 'mode control view titleEdited languages cues') || !/^(practice|check)$/.test(data.mode) ||
          !/^(direct|lockon)$/.test(data.control) || !/^(3d|2d|grid)$/.test(data.view) ||
          typeof data.titleEdited !== 'boolean' || !Array.isArray(data.languages) ||
          !data.languages.every(function (s) { return typeof s === 'string'; }) || !Array.isArray(data.cues)) return false;
      return data.cues.every(function (c) {
        if (!h.shape(c, { word: '', alt: '', credit: '', set: '', picture: 0, clip: 0 }) || !c.word) return false;
        if (c.picture !== -1) {
          var uri = refs.get(c.picture, 'picture');
          if (uri && !isAllowedPictureUri(uri)) return false;
        }
        if (c.clip !== -1) refs.get(c.clip, 'recording');
        return true;
      });
    }
    function apply(data, refs, startup) {
      function choose(name, value) {
        Array.prototype.forEach.call(doc.getElementsByName(name), function (node) { node.checked = node.value === value; });
      }
      choose('sr-control', data.control);
      choose('sr-view', data.view);
      choose('sr-packet-mode', data.mode);
      titleEdited = data.titleEdited;
      selectedHomeLangs = cleanHomeLanguages(data.languages);
      bilingualGlossary = parseGlossaryText(glossaryInput ? glossaryInput.value : '');
      picGen++;
      pictures = Object.create(null);
      myWordAudio = Object.create(null);
      draftCues = Object.create(null);
      lastMyMediaSig = '';
      data.cues.forEach(function (c) {
        var img = c.picture === -1 ? '' : refs.get(c.picture, 'picture');
        var clip = c.clip === -1 ? '' : refs.get(c.clip, 'recording');
        var key = c.word;
        draftCues[key] = { imported: !startup, picture: c.picture !== -1, clip: c.clip !== -1,
          alt: c.alt, credit: c.credit, set: c.set };
        if (img) pictures[key] = { src: img, alt: c.alt, credit: c.credit, set: c.set };
        if (clip) myWordAudio[key] = myWordAudio[key.toLowerCase()] = clip;
      });
      if (!startup) {
        if (teacherCodeInput) teacherCodeInput.value = '';
        if (learnersInput) learnersInput.value = '';
        if (previewSession && previewSession.stop) previewSession.stop();
        previewSession = null;
        goTo(1, true);
        syncPacketModeUi();
        syncStationBilingualUi();
        drawModeLine();
        markChoices();
        renderPictureList();
        choicesChanged();
        drawBatch();
        drawSettingsNow();
      }
    }
    runnerDraft = h.mount({ editor: 'symbol-runner', local: true, picture: isAllowedPictureUri,
      fields: 'sr-mode sr-custom sr-rehearsal sr-known sr-include-audio sr-audio-mode sr-untimed sr-hc sr-title f-station-mode f-glossary f-ws-font f-ws-page-size',
      clear: 'sr-teacher-code sr-learners', capture: capture, validate: valid, apply: apply, beforeReview: loadMyWordsPictures,
      note: 'Only cues for this set are included. Learner codes, teacher codes, scores and the running round stay out.' });
    if (runnerDraft) runnerDraft.loadLocal();
  }
  function savePreferences() {
    if (runnerDraft) return runnerDraft.saveLocal();
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        mode: modeSelect ? modeSelect.value : 'confusable_letters',
        control: controlValue(),
        viewMode: viewValue(),
        packetMode: packetModeValue(),
        untimed: !!(untimedCheck && untimedCheck.checked),
        rehearsal: !!(rehearsalCheck && rehearsalCheck.checked),
        includeAudio: includeAudioCheck ? !!includeAudioCheck.checked : true,
        audioMode: audioModeValue(),
        highContrast: !!(hcCheck && hcCheck.checked),
        title: titleInput ? titleInput.value : '',
        wsFont: wsFontSelect ? normalizePrintFont(wsFontSelect.value) : 'arial',
        wsPageSize: wsPageSizeSelect ? normalizePageSize(wsPageSizeSelect.value) : 'letter',
        stationMode: !!(stationModeCheck && stationModeCheck.checked),
        homeLanguages: cleanHomeLanguages(selectedHomeLangs),
        bilingualGlossary: cleanGlossaryObj(bilingualGlossary),
      }));
    } catch (_) {}
  }

  function downloadBlob(content, mime, filename) {
    var blob = content instanceof root.Blob ? content : new root.Blob([content], { type: mime });
    var url = root.URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    var okDl = false;
    try {
      doc.body.appendChild(a);
      a.click();
      okDl = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, okDl ? 15000 : 0);
    }
  }

  function slug(textVal, fallback) {
    var s = String(textVal || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return s || fallback || 'symbol-runner';
  }

  function titleStem() {
    var raw = titleInput ? titleInput.value : '';
    var clean = String(raw || 'symbol-runner').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return clean || 'symbol-runner';
  }
  function packetFileName(code) {
    return titleStem() + (code ? '__' + code : '') + '.html';
  }

  function resolvePoolClips(pool, resolvedMode, pBank, lBank, wBank) {
    var clipMap = Object.create(null);
    var aMode = audioModeValue();
    var allWords = mergedWordAudio(wBank);
    (pool || []).forEach(function (item) {
      var ansLower = String(item.answer || '').toLowerCase();
      var uri = '';
      if (myWordAudio[ansLower] && /^data:audio\//i.test(myWordAudio[ansLower])) {
        uri = myWordAudio[ansLower];
      } else if (myWordAudio[item.answer] && /^data:audio\//i.test(myWordAudio[item.answer])) {
        uri = myWordAudio[item.answer];
      }
      if (!uri && runnerCore && typeof runnerCore.resolvePhonemeAudioUri === 'function') {
        uri = runnerCore.resolvePhonemeAudioUri(item, pBank, {
          letterAudio: lBank,
          wordAudio: allWords,
          audioMode: aMode,
          modeId: resolvedMode,
        }) || '';
      }
      if (!uri) {
        var spokenWord = spokenWordForItem(item);
        if (spokenWord && allWords && typeof allWords[spokenWord] === 'string' && /^data:audio\//i.test(allWords[spokenWord])) {
          uri = allWords[spokenWord];
        }
      }
      if (uri) {
        clipMap[item.answer] = uri;
        clipMap[ansLower] = uri;
        var spokenKey = spokenWordForItem(item);
        if (spokenKey) clipMap[spokenKey] = uri;
        if (item.display && String(item.display).toLowerCase() === ansLower) {
          clipMap[item.display] = uri;
        }
      }
    });
    return clipMap;
  }

  function syncMissingAudioLink(resolvedClips) {
    if (!audioWrap) return;
    var note = $('sr-clip-missing-note');
    var pMode = packetModeValue();
    var wantAudio = pMode !== 'check' && (!includeAudioCheck || includeAudioCheck.checked);
    if (!wantAudio) {
      if (note) { note.hidden = true; note.textContent = ''; }
      return;
    }
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var resolvedMode = customVal ? 'custom' : modeId;
    var pool = currentPool();
    var wordTargets = poolWordTargets(pool, resolvedMode);
    if (!wordTargets.length) {
      if (note) { note.hidden = true; note.textContent = ''; }
      return;
    }
    var clips = resolvedClips || resolvePoolClips(pool, resolvedMode, phonemeAudio, letterAudio, wordAudio);
    var answersBySpoken = Object.create(null);
    (pool || []).forEach(function (it) {
      if (!it) return;
      var sw = spokenWordForItem(it);
      if (!sw) return;
      if (!answersBySpoken[sw]) answersBySpoken[sw] = [];
      if (it.answer != null) {
        answersBySpoken[sw].push(String(it.answer));
        answersBySpoken[sw].push(String(it.answer).toLowerCase());
      }
    });
    var missing = [];
    wordTargets.forEach(function (w) {
      if (clips && clips[w]) return;
      var altKeys = answersBySpoken[w];
      if (clips && altKeys && altKeys.some(function (k) { return !!clips[k]; })) return;
      if (missing.indexOf(w) < 0 && missing.length < 24) missing.push(w);
    });
    if (!missing.length) {
      if (note) { note.hidden = true; note.textContent = ''; }
      return;
    }
    if (!note) {
      note = doc.createElement('p');
      note.className = 'hint';
      note.id = 'sr-clip-missing-note';
      audioWrap.appendChild(note);
    }
    note.textContent = (missing.length === 1 ? '1 word has no recording yet. ' : missing.length + ' words have no recording yet. ');
    var link = doc.createElement('a');
    link.id = 'sr-clip-missing-link';
    link.href = VOICE_PAGE + '#words=' + encodeURIComponent(missing.join(','));
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Record or make a voice clip';
    var sr = doc.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = ' (opens in a new tab)';
    link.appendChild(sr);
    note.appendChild(link);
    note.hidden = false;
  }

  function withAudioBanks(wantAudio, done) {
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var resolvedMode = customVal ? 'custom' : modeId;
    var pool = currentPool();
    var poolSig = pool.map(function (s) { return s && s.answer ? String(s.answer) : ''; }).filter(Boolean).join('|');
    var wTargets = wantAudio ? poolWordTargets(pool, resolvedMode) : [];
    var needP = wantAudio && !Object.keys(phonemeAudio).length && typeof root.fetch === 'function';
    var needL = wantAudio && !Object.keys(letterAudio).length && typeof root.fetch === 'function';
    var needW = wantAudio && wTargets.length > 0 && typeof root.fetch === 'function';
    var hasMyReader = !!(myWords && (typeof myWords.getManyMedia === 'function' || typeof myWords.getMany === 'function'));
    var needMy = wantAudio && !!poolSig && lastMyMediaSig !== poolSig && hasMyReader;
    var finish = function () {
      if (!wantAudio) {
        syncMissingAudioLink(null);
        done(phonemeAudio, letterAudio, wordAudio, null);
        return;
      }
      var rawClips = resolvePoolClips(pool, resolvedMode, phonemeAudio, letterAudio, wordAudio);
      if (!Object.keys(rawClips).length) {
        syncMissingAudioLink(rawClips);
        done(phonemeAudio, letterAudio, wordAudio, rawClips);
        return;
      }
      makeClipsPortable(rawClips).then(function (portable) {
        syncMissingAudioLink(portable);
        done(phonemeAudio, letterAudio, wordAudio, portable);
      }).catch(function () {
        syncMissingAudioLink(rawClips);
        done(phonemeAudio, letterAudio, wordAudio, rawClips);
      });
    };
    if (!needP && !needL && !needW && !needMy) {
      finish();
      return;
    }
    Promise.all([
      needP ? loadPhonemeAudio() : Promise.resolve(phonemeAudio),
      needL ? loadLetterAudio() : Promise.resolve(letterAudio),
      needW ? ensurePoolWordAudio(pool, resolvedMode, true) : Promise.resolve(wordAudio),
      needMy ? loadMyWordsPictures() : Promise.resolve(0),
    ]).then(finish).catch(function () { finish(); });
  }

  var customItemsSealed = false;
  var exportBusy = false;
  var exportGen = 0;
  var pptxBusy = false;
  function buildCurrentPacket(pBank, lBank, wBank, portableClips) {
    var pMode = packetModeValue();
    var untimed = !!(untimedCheck && untimedCheck.checked);
    var tCode = teacherCodeInput ? teacherCodeInput.value.trim() : '';
    var wantAudio = pMode !== 'check' && (!includeAudioCheck || includeAudioCheck.checked);
    var aMode = audioModeValue();
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    if (customItemsSealed && modeId === 'custom' && !customVal) {
      throw new Error('This Check file scrambled its custom prompt|answer items. Re-enter your custom list in Step 1 before making a new file.');
    }
    var resolvedMode = customVal ? 'custom' : modeId;
    var knownList = pMode === 'check' ? undefined : (knownInput && knownInput.value.trim() ? knownInput.value.trim() : undefined);
    var picMap = Object.create(null);
    if (pMode !== 'check') {
      Object.keys(pictures).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        if (pictures[k] && isAllowedPictureUri(pictures[k].src)) picMap[k] = pictures[k];
      });
    }
    var clipMap = Object.create(null);
    if (wantAudio) {
      clipMap = portableClips || resolvePoolClips(currentPool(), resolvedMode, pBank, lBank, wBank);
    }
    var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
    return builder.buildSymbolRunnerPacket({
      loader: activeLoader,
      mode: resolvedMode,
      items: customVal || undefined,
      packetMode: pMode,
      untimed: untimed,
      teacherCode: pMode === 'check' ? tCode : undefined,
      control: controlValue(),
      viewMode: viewValue(),
      rehearsal: pMode === 'check' ? false : !!(rehearsalCheck && rehearsalCheck.checked),
      known: knownList,
      pictures: pMode === 'check' ? undefined : picMap,
      clips: wantAudio && Object.keys(clipMap).length ? clipMap : undefined,
      audioMode: aMode,
      title: titleInput && titleInput.value.trim() ? titleInput.value.trim() : undefined,
      stationMode: !!(stationModeCheck && stationModeCheck.checked),
      homeLanguages: selectedHomeLangs.length ? selectedHomeLangs.slice() : undefined,
      bilingualGlossary: pMode !== 'check' && Object.keys(activeGlossaryObj()).length ? activeGlossaryObj() : undefined,
      stationBilingual: root.AlloPacketStationBilingual || undefined,
    });
  }

  // Unified Step 3 code-name / batch .zip fold: 1 line puts that code name in the single file above;
  // 2-40 lines saves one file per student in one .zip file in 1 click.
  function cleanRosterLine(raw) {
    var s = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (!s) return '';
    s = s.replace(/^(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*\u2013\u2014-])\s+/, '').trim();
    var col = s.indexOf('\t') >= 0 ? s.split('\t')[0] : (s.indexOf(',') >= 0 ? s.split(',')[0] : s);
    return col.trim().replace(/^["']+|["']+$/g, '').trim();
  }
  function batchList() {
    var seen = Object.create(null);
    var out = { names: [], twice: [], unusable: [], over: 0 };
    String((learnersInput && learnersInput.value) || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (raw) {
      if (!String(raw || '').trim()) return;
      var cleaned = cleanRosterLine(raw);
      var name = builder && typeof builder.codeName === 'function' ? builder.codeName(cleaned) : cleaned;
      if (!name) { out.unusable.push((cleaned || String(raw).trim()).slice(0, 40)); return; }
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }

  function singleCodeName() {
    var list = batchList();
    return list.names.length === 1 ? list.names[0] : '';
  }

  function fileSize(bytes) {
    var n = Number(bytes) || 0;
    return n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1000)) + ' KB';
  }

  function setBatchSaid(msg) { var el = $('sr-batch-said'); if (el) el.textContent = String(msg || ''); }
  function setBatchProblem(msg) { var el = $('sr-batch-problem'); if (el) el.textContent = String(msg || ''); }

  function drawBatch() {
    var classInput = learnersInput;
    if (classInput && classInput._packetClassList) classInput._packetClassList.sync();
    var list = batchList();
    var n = list.names.length;
    var parts = [];
    var btn = $('sr-batch-make');
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above (' + packetFileName(list.names[0]) + '). Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      var est = preparedBaseHtml ? ', about ' + fileSize(n * preparedBaseHtml.length) + ' in all.' : '.';
      parts.push(n + ' files' + est);
      if (btn) {
        btn.hidden = false;
        btn.textContent = 'Save .zip for ' + n + ' students';
      }
    }
    if (list.over) parts.push('Not used: ' + list.over + ' more. At most ' + MAX_STUDENTS + ' go in one .zip file.');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    if (list.unusable.length) parts.push('Not used, because a code name needs a letter or a number: ' + list.unusable.join(', ') + '.');
    setBatchSaid(parts.join(' '));
  }

  var batchBusy = false;
  var batchGen = 0;
  function saveBatchZip() {
    if (batchBusy) return;
    setBatchProblem('');
    if (!builder || !loader) { setBatchProblem('The part that makes the file did not load. Load the page again.'); return; }
    var list = batchList();
    if (list.names.length < 2) { setBatchProblem('Type at least 2 code names to save a .zip file.'); return; }
    if (!root.AlloPacketZip || typeof root.AlloPacketZip.create !== 'function') { setBatchProblem('This page could not load the part that makes .zip files. Load the page again.'); return; }
    var pMode = packetModeValue();
    var wantAudio = pMode !== 'check' && (!includeAudioCheck || includeAudioCheck.checked);
    var myGen = ++batchGen;
    var startSig = currentBuildSig();
    var btn = $('sr-batch-make');
    batchBusy = true;
    if (btn) btn.disabled = true;
    var release = function () {
      if (myGen === batchGen) {
        batchBusy = false;
        if (btn) btn.disabled = false;
      }
    };
    setBatchSaid('Making the .zip file.');
    var finishZip = function (baseHtml, namesList) {
      try {
        var useNames = Array.isArray(namesList) ? namesList : list.names;
        var zip = root.AlloPacketZip.create();
        var encoder = typeof root.TextEncoder === 'function' ? new root.TextEncoder() : null;
        useNames.forEach(function (name) {
          var htmlOut = builder.withCodeName(baseHtml, name);
          zip.add(packetFileName(name), encoder ? encoder.encode(htmlOut) : htmlOut);
        });
        var zipParts = zip.finish();
        var zipName = titleStem() + '__' + useNames.length + '-students.zip';
        var zipBlob = new root.Blob(zipParts, { type: 'application/zip' });
        downloadBlob(zipBlob, 'application/zip', zipName);
        setBatchSaid('Saved ' + zipName + ' (' + fileSize(zip.bytes || 0) + '). Each file\'s name ends with the student\'s code name. Send each student their own file.');
      } catch (err) {
        setBatchProblem('The .zip file could not be made (' + ((err && err.message) || 'unknown problem') + ').');
        drawBatch();
      } finally {
        release();
      }
    };
    if (!previewDirty && preparedBaseHtml && preparedSig === startSig) {
      finishZip(preparedBaseHtml, list.names);
      return;
    }
    try {
      withAudioBanks(wantAudio, function (pBank, lBank, wBank, portableClips) {
        if (myGen !== batchGen) return;
        try {
          var latestList = batchList();
          if (latestList.names.length < 2) {
            setBatchProblem('Type at least 2 code names to save a .zip file.');
            release();
            return;
          }
          var built = buildCurrentPacket(pBank, lBank, wBank, portableClips);
          finishZip(built.html, latestList.names);
        } catch (err) {
          setBatchProblem('The .zip file could not be made (' + ((err && err.message) || 'unknown problem') + ').');
          drawBatch();
          release();
        }
      });
    } catch (err) {
      setBatchProblem('The .zip file could not be made (' + ((err && err.message) || 'unknown problem') + ').');
      drawBatch();
      release();
    }
  }

  function loadRosterFile(file) {
    setBatchProblem('');
    if (!file) return;
    var _h = root && root.AlloPacketStudioHelpers;
    if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_ROSTER_BYTES) : file.size > MAX_ROSTER_BYTES) { setBatchProblem('That text file is too large. Choose a plain .txt list of code names.'); return; }
    if (typeof root.FileReader !== 'function') { setBatchProblem('This browser cannot read local files here.'); return; }
    var reader = new root.FileReader();
    reader.onload = function () {
      if (learnersInput) learnersInput.value = String(reader.result || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
      applySinglePreviewCode();
      drawBatch();
    };
    reader.onerror = function () { setBatchProblem('This browser could not read that file.'); };
    reader.readAsText(file);
  }

  function showAfterSave() {
    var box = $('sr-after-save');
    if (!box) return;
    var codeNote = $('sr-after-code');
    if (codeNote) codeNote.hidden = !(packetModeValue() === 'check' && teacherCodeInput && teacherCodeInput.value.trim().length >= 4);
    box.hidden = false;
    if (typeof box.focus === 'function') { try { box.focus(); } catch (_) {} }
  }

  function exportPracticePacket() {
    if (exportBusy) return;
    if (!builder || !loader) {
      say('Practice file builder is unavailable here.');
      return;
    }
    var pMode = packetModeValue();
    var tCode = teacherCodeInput ? teacherCodeInput.value.trim() : '';
    var wantAudio = pMode !== 'check' && (!includeAudioCheck || includeAudioCheck.checked);
    var finishDownload = function (baseHtml) {
      var name = singleCodeName();
      var single = name ? builder.withCodeName(baseHtml, name) : baseHtml;
      var outName = packetFileName(name);
      downloadBlob(single, 'text/html;charset=utf-8', outName);
      say('Saved ' + outName + ', ' + (pMode === 'check' ? 'a 1-minute check.' : 'a practice file.'));
      showAfterSave();
    };
    if (!previewDirty && preparedBaseHtml && preparedSig === currentBuildSig() && !(pMode === 'check' && tCode && tCode.length < 4)) {
      finishDownload(preparedBaseHtml);
      return;
    }
    var myExport = ++exportGen;
    var saveBtn = $('sr-export-html');
    exportBusy = true;
    if (saveBtn) { saveBtn.disabled = true; saveBtn.setAttribute('aria-busy', 'true'); }
    var doneExport = function () {
      if (myExport === exportGen) {
        exportBusy = false;
        if (saveBtn) { saveBtn.disabled = false; saveBtn.setAttribute('aria-busy', 'false'); }
      }
    };
    withAudioBanks(wantAudio, function (pBank, lBank, wBank, portableClips) {
      if (myExport !== exportGen) return;
      try {
        var built = buildCurrentPacket(pBank, lBank, wBank, portableClips);
        preparedBaseHtml = built.html;
        preparedSig = currentBuildSig();
        previewDirty = false;
        finishDownload(built.html);
      } catch (err) {
        say((err && err.message) || 'Could not build that file.');
        if (pMode === 'check' && tCode && /teacher code/i.test(String(err && err.message)) && teacherCodeInput && typeof teacherCodeInput.focus === 'function') {
          goTo(2, true);
          teacherCodeInput.focus();
        }
      } finally {
        doneExport();
      }
    });
  }

  // Step 3's "The file is ready" line, from the builder's plan (plus file size once prepared).
  function drawSummary() {
    var box = $('sr-summary');
    var lineEl = $('sr-summary-line');
    var problemBox = $('sr-build-problem');
    var problemText = $('sr-build-problem-text');
    if (!box || !lineEl || !builder || typeof builder.planSymbolRunner !== 'function') return;
    var pMode = packetModeValue();
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var plan;
    try {
      plan = builder.planSymbolRunner({
        mode: customVal ? 'custom' : modeId,
        items: customVal || undefined,
        packetMode: pMode,
        control: controlValue(),
        viewMode: viewValue(),
        rehearsal: pMode === 'check' ? false : !!(rehearsalCheck && rehearsalCheck.checked),
        known: pMode === 'check' ? undefined : (knownInput && knownInput.value.trim() ? knownInput.value.trim() : undefined),
      });
    } catch (err) {
      box.hidden = true;
      if (problemBox && problemText) {
        problemText.textContent = (err && err.message) || 'The file cannot be made with these choices.';
        problemBox.hidden = false;
      }
      return;
    }
    if (problemBox) problemBox.hidden = true;
    var cards = plan.cards.length;
    var parts = [customVal ? 'My own list' : modeName(modeId)];
    if (pMode === 'check') {
      var sample = plan.cards.filter(function (c) { return c.practice; }).length;
      var untimed = !!(untimedCheck && untimedCheck.checked);
      parts.push(sample + ' practice cards, then ' + (cards - sample) + ' cards with one try on each.');
      parts.push(untimed ? 'No clock.' : 'A 1-minute clock.');
      var code = teacherCodeInput ? teacherCodeInput.value.trim() : '';
      if (code) parts.push(code.length >= 4 ? 'With a teacher code.' : 'The teacher code needs 4 or more characters.');
    } else {
      parts.push(cards + ' cards. After a miss, the student tries again. No clock.');
      if (plan.rehearsal) parts.push('Rehearsal with known facts: ' + plan.newSymbols.length + ' new, ' + plan.knownSymbols.length + ' known.');
    }
    if (controlValue() === 'lockon') parts.push('The student points at the card first.');
    if (preparedPreviewHtml) parts.push(fileSize(preparedPreviewHtml.length) + '.');
    lineEl.textContent = parts[0] + '. ' + parts.slice(1).join(' ');
    box.hidden = false;
    if (handoff && typeof handoff.mountSummaryCopyButton === 'function') {
      handoff.mountSummaryCopyButton(box, {
        id: 'sr-copy-summary',
        append: true,
        announce: say,
        getText: function () {
          var pool = currentPool();
          var langs = cleanHomeLanguages(selectedHomeLangs);
          var langTxt = langs.length ? langs.join(', ').toUpperCase() : 'English only';
          var qrOn = !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn());
          var titleTxt = (titleInput && titleInput.value.trim()) || (customVal ? 'My own list' : modeName(modeId)) || 'Symbol Runner';
          var symList = pool.slice(0, 20).map(function (s) { return s.display; }).join(', ') + (pool.length > 20 ? ', ...' : '');
          var lines = [
            'AlloFlow quick-naming practice \u2014 ' + titleTxt,
            'Summary: ' + lineEl.textContent,
          ];
          if (symList) lines.push('Symbols (' + pool.length + '): ' + symList);
          var isSrCheck = packetModeValue() === 'check';
          lines.push(isSrCheck
            ? 'Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.'
            : 'Practice scaffolds: optional worked-example toggle included in Practice mode.');
          var gTerms = isSrCheck ? 0 : Object.keys(activeGlossaryObj()).length;
          lines.push('Home languages: ' + langTxt + (gTerms ? (' \u00b7 Glossary: ' + gTerms + (gTerms === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Station Mode: ' + (stationModeCheck && stationModeCheck.checked ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (qrOn ? 'Enabled' : 'Off'));
          lines.push('Runs offline in any browser with no internet connection.');
          return lines.join('\n');
        },
      });
    }
  }

  var previewGen = 0;
  var previewDirty = true;
  var preparedBaseHtml = '';
  var preparedPreviewHtml = '';
  var preparedSig = '';

  function currentBuildSig() {
    var picSig = Object.keys(pictures).sort().map(function (k) {
      var p = pictures[k];
      var s = p && typeof p.src === 'string' ? p.src : '';
      return k + ':' + s.length + ':' + s.slice(-16);
    }).join(',');
    var qrOn = !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn());
    var qrKey = ($('f-qr-key') && typeof $('f-qr-key').value === 'string') ? $('f-qr-key').value.trim() : '';
    return [
      modeSelect ? modeSelect.value : '',
      customInput ? customInput.value.trim() : '',
      packetModeValue(),
      controlValue(),
      viewValue(),
      untimedCheck ? !!untimedCheck.checked : false,
      rehearsalCheck ? !!rehearsalCheck.checked : false,
      knownInput ? knownInput.value.trim() : '',
      teacherCodeInput ? teacherCodeInput.value.trim() : '',
      includeAudioCheck ? !!includeAudioCheck.checked : true,
      audioModeValue(),
      titleInput ? titleInput.value.trim() : '',
      stationModeCheck ? !!stationModeCheck.checked : false,
      selectedHomeLangs.join(','),
      formatGlossaryText(activeGlossaryObj()),
      picSig,
      qrOn ? 'qr1' : 'qr0',
      qrKey,
      Object.keys(myWordAudio).sort().join(','),
    ].join('\x1f');
  }

  function applySinglePreviewCode() {
    if (!preparedBaseHtml || !builder) return;
    var name = singleCodeName();
    preparedPreviewHtml = name ? builder.withCodeName(preparedBaseHtml, name) : preparedBaseHtml;
    if (previewSession && typeof previewSession.update === 'function' && previewBlobUrl) {
      publishPreviewHtml(preparedPreviewHtml);
    }
    if (step === 3) drawSummary();
  }

  function describePreview(lesson) {
    var out = [], blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    var customVal = customInput ? customInput.value.trim() : '';
    var modeLabel = customVal || (modeSelect && modeSelect.value === 'custom')
      ? 'My own list'
      : modeName(modeSelect ? modeSelect.value : 'confusable_letters');
    blocks.forEach(function (block) {
      (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
        var shown = String((item && (item.display || item.word || item.answer || item.target)) || '').trim();
        out.push({
          itemId: String((item && item.id) || ''),
          activity: String(block.activity || 'symbol_runner'),
          word: shown,
          sample: !!(item && item.practice),
          label: modeLabel + (shown ? ' \u2014 ' + shown : ''),
          canSwap: false,
          canTogglePicture: false,
        });
      });
    });
    return out;
  }

  function publishPreviewHtml(html) {
    if (!root.URL || typeof root.URL.createObjectURL !== 'function') return '';
    if (previewBlobUrl && typeof root.URL.revokeObjectURL === 'function') {
      try { root.URL.revokeObjectURL(previewBlobUrl); } catch (_) {}
    }
    var blob = new root.Blob([html], { type: 'text/html' });
    previewBlobUrl = root.URL.createObjectURL(blob);
    preparedPreviewHtml = html;
    if (handoff && typeof handoff.hostPreview === 'function') {
      if (previewSession && typeof previewSession.update === 'function') {
        previewSession.update({ url: previewBlobUrl, html: html });
      } else {
        previewSession = handoff.hostPreview({ url: previewBlobUrl, html: html, describe: describePreview });
      }
    }
    previewDirty = false;
    return TRY_PAGE + '#' + previewBlobUrl;
  }

  // Pre-loads and transcodes audio in the background when Step 3 is open, without creating a Blob URL until Try it is clicked.
  function prepareStep3Preview() {
    if (!builder || !loader) return;
    var gen = ++previewGen;
    var pMode = packetModeValue();
    var wantAudio = pMode !== 'check' && (!includeAudioCheck || includeAudioCheck.checked);
    withAudioBanks(wantAudio, function (pBank, lBank, wBank, portableClips) {
      if (gen !== previewGen) return;
      try {
        var built = buildCurrentPacket(pBank, lBank, wBank, portableClips);
        preparedBaseHtml = built.html;
        preparedSig = currentBuildSig();
        var name = singleCodeName();
        preparedPreviewHtml = name ? builder.withCodeName(preparedBaseHtml, name) : preparedBaseHtml;
        previewDirty = false;
        if (previewSession && typeof previewSession.update === 'function' && previewBlobUrl) {
          publishPreviewHtml(preparedPreviewHtml);
        }
        if (step === 3) {
          drawSummary();
          drawBatch();
          var srActionsRow = saveHtmlBtn && saveHtmlBtn.parentNode;
          if (srActionsRow && handoff && typeof handoff.mountAddToPlaylistButton === 'function') {
            var srPlBtn = handoff.mountAddToPlaylistButton(srActionsRow, function () {
              return preparedPreviewHtml ? { name: slug(titleInput ? titleInput.value : '', 'symbol-runner') + '.html', bytes: preparedPreviewHtml } : null;
            });
            if (srPlBtn) srPlBtn.hidden = false;
          }
          if (srActionsRow && handoff && typeof handoff.renderReadinessBar === 'function') {
            var srBytes = preparedPreviewHtml
              ? (typeof TextEncoder === 'function' ? new TextEncoder().encode(preparedPreviewHtml).length : preparedPreviewHtml.length)
              : 0;
            var srPoolCount = currentPool().length;
            var srModeTxt = pMode === 'check'
              ? (untimedCheck && untimedCheck.checked ? 'Check \u00b7 Untimed' : 'Check \u00b7 1 min')
              : 'Practice';
            handoff.renderReadinessBar(srActionsRow, {
              bytes: srBytes,
              homeLanguages: cleanHomeLanguages(selectedHomeLangs),
              stationMode: !!(stationModeCheck && stationModeCheck.checked),
              qrSealed: !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn()),
              extra: (srPoolCount ? (srPoolCount + (srPoolCount === 1 ? ' symbol' : ' symbols') + ' \u00b7 ') : '') + srModeTxt,
            });
          }
        }
      } catch (_) {}
    });
  }

  function previewPacket() {
    if (!builder || !loader) {
      say('Practice file builder is unavailable here.');
      return;
    }
    // Always open the preview tab synchronously within the click gesture (never after an async fetch, which triggers popup blockers).
    var html = '';
    if (!previewDirty && preparedPreviewHtml && preparedSig === currentBuildSig()) {
      html = preparedPreviewHtml;
    } else {
      try {
        var syncBuilt = buildCurrentPacket(phonemeAudio, letterAudio, wordAudio, null);
        var syncName = singleCodeName();
        if (syncName) syncBuilt.html = builder.withCodeName(syncBuilt.html, syncName);
        html = syncBuilt.html;
      } catch (err) {
        say((err && err.message) || 'Could not preview that file.');
        return;
      }
      // If portable audio is still loading, finish in the background and live-update the open preview tab via BroadcastChannel.
      prepareStep3Preview();
    }
    var href = publishPreviewHtml(html);
    if (!href) {
      say('Could not preview that file.');
      return;
    }
    var link = doc.createElement('a');
    link.href = tryPacketBtn && tryPacketBtn.closest('[data-output="together"]') ? href.replace('.html#', '.html?present=1#') : href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
    say('Try it opened in a new tab.');
  }

  function exportPptxSlides() {
    if (pptxBusy) return;
    if (!runnerCore || !wpMedia || typeof wpMedia.buildPictureSlidesPptx !== 'function') {
      say('PowerPoint slide export is unavailable on this page.');
      return;
    }
    var pool = currentPool();
    if (!pool.length) {
      say('Choose at least one symbol before exporting slides.');
      return;
    }
    var pptxBtn = $('sr-export-pptx');
    pptxBusy = true;
    if (pptxBtn) { pptxBtn.disabled = true; pptxBtn.setAttribute('aria-busy', 'true'); }
    var donePptx = function () {
      pptxBusy = false;
      if (pptxBtn) { pptxBtn.disabled = false; pptxBtn.setAttribute('aria-busy', 'false'); }
    };
    say('Building individual symbol slides...');
    var pack = runnerCore.buildSymbolSlidesPack(pool, titleInput ? titleInput.value.trim() : 'Symbol Runner Cards');
    wpMedia.buildPictureSlidesPptx(pack, pack.options, { labels: {} }).then(function (pptx) {
      return pptx.write({ outputType: 'blob' });
    }).then(function (blob) {
      downloadBlob(blob, 'application/vnd.openxmlformats-officedocument.presentationml.presentation', slug(titleInput ? titleInput.value : '', 'symbol-runner') + '-slides.pptx');
      say('Downloaded individual symbol slides (.pptx).');
      donePptx();
    }).catch(function (err) {
      say((err && err.message) || 'Could not export PowerPoint slides.');
      donePptx();
    });
  }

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

  function fontEntryFor(value) {
    return WS_PRINT_FONTS[normalizePrintFont(value)] || WS_PRINT_FONTS.arial;
  }

  function normalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }

  function getPrintOpts(overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var fontId = normalizePrintFont(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (wsFontSelect ? wsFontSelect.value : 'arial')));
    var pageSize = normalizePageSize(o.pageSize !== undefined ? o.pageSize : (wsPageSizeSelect ? wsPageSizeSelect.value : 'letter'));
    return {
      fontId: fontId,
      font: fontEntryFor(fontId),
      pageSize: pageSize
    };
  }

  function monochromeStyleHex(hex) {
    var h = String(hex || '').toLowerCase();
    if (h === '#ffffff' || h === '#fff' || h === '#f1f5f9' || h === '#f8fafc') return '#ffffff';
    if (h === '#808080' || h === '#475569' || h === '#64748b' || h === '#cbd5e1') return '#808080';
    return '#000000';
  }

  var SR_BILINGUAL_FALLBACK = {
    es: { dir: 'ltr', heading: 'Instrucciones (Espa\u00f1ol)', text: 'Avanza fila por fila de izquierda a derecha y nombra o escribe cada s\u00edmbolo con claridad a un ritmo constante.' },
    pt: { dir: 'ltr', heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Siga cada linha da esquerda para a direita e diga ou escreva cada s\u00edmbolo com clareza em ritmo constante.' },
    fr: { dir: 'ltr', heading: 'Consignes (Fran\u00e7ais)', text: 'Avance ligne par ligne de gauche \u00e0 droite et nomme ou \u00e9cris chaque symbole clairement \u00e0 un rythme r\u00e9gulier.' },
    ar: { dir: 'rtl', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u062a\u062d\u0631\u0651\u0643 \u0639\u0628\u0631 \u0643\u0644 \u0635\u0641 \u0645\u0646 \u0627\u0644\u064a\u0633\u0627\u0631 \u0625\u0644\u0649 \u0627\u0644\u064a\u0645\u064a\u0646 \u0648\u0627\u0646\u0637\u0642 \u0623\u0648 \u0627\u0643\u062a\u0628 \u0643\u0644 \u0631\u0645\u0632 \u0628\u0648\u0636\u0648\u062d \u0648\u0628\u0648\u062a\u064a\u0631\u0629 \u062b\u0627\u0628\u062a\u0629.' },
    vi: { dir: 'ltr', heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: '\u0110i theo t\u1eebng h\u00e0ng t\u1eeb tr\u00e1i sang ph\u1ea3i v\u00e0 \u0111\u1ecdc ho\u1eb7c vi\u1ebft r\u00f5 t\u1eebng k\u00fd hi\u1ec7u v\u1edbi nh\u1ecbp \u0111\u1ed9 \u1ed5n \u0111\u1ecbnh.' },
    zh: { dir: 'ltr', heading: '\u7b26\u53f7\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4ece\u5de6\u5230\u53f3\u9010\u884c\u8fdb\u884c\uff0c\u4ee5\u7a33\u5b9a\u8282\u594f\u6e05\u6670\u5730\u8bfb\u51fa\u6216\u5199\u51fa\u6bcf\u4e2a\u7b26\u53f7\u3002' },
    so: { dir: 'ltr', heading: 'Tilmaamaha (Soomaali)', text: 'Safka kasta bidix ilaa midig u raac oo si cad oo joogto ah u sheeg ama u qor calaamad kasta.' },
    ht: { dir: 'ltr', heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Swiv chak liy soti ag\u00f2ch ale adwat epi nonmen oswa ekri chak senb\u00f2l kl\u00e8 ak yon ritm regilye.' },
    sw: { dir: 'ltr', heading: 'Maelekezo (Kiswahili)', text: 'Fuata kila mstari kutoka kushoto kwenda kulia na taja au andika kila alama kwa uwazi na kwa kasi ya kawaida.' },
    fa: { dir: 'rtl', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u062f\u0631 \u0647\u0631 \u0631\u062f\u06cc\u0641 \u0627\u0632 \u0686\u067e \u0628\u0647 \u0631\u0627\u0633\u062a \u062d\u0631\u06a9\u062a \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u0646\u0645\u0627\u062f \u0631\u0627 \u0628\u0627 \u0631\u0648\u0646\u062f \u062b\u0627\u0628\u062a \u0648 \u0648\u0627\u0636\u062d \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u06cc\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f.' },
    ln: { dir: 'ltr', heading: 'Malako (Ling\u00e1la)', text: 'Kend\u00e1 mol\u0254ng\u0254 na mol\u0254ng\u0254 longwa na lob\u0254k\u0254 ya mwasi kino na lob\u0254k\u0254 ya mobali, mpe beng\u00e1 nkombo ya elembo mokomoko to kom\u00e1 yango polele na mbangu moko.' },
    rw: { dir: 'ltr', heading: 'Amabwiriza (Ikinyarwanda)', text: 'Genda umurongo ku murongo, uva ibumoso ujya iburyo, maze uvuge cyangwa wandike buri kimenyetso neza, ku muvuduko udahinduka.' },
    rn: { dir: 'ltr', heading: 'Amabwirizwa (Ikirundi)', text: 'Genda umurongo ku murongo, uva i bubamfu uja i buryo, maze uvuge canke wandike ikimenyetso cose neza, ku muvuduko udahinduka.' },
    ps: { dir: 'rtl', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0642\u0637\u0627\u0631 \u067e\u0647 \u0642\u0637\u0627\u0631 \u0644\u0647 \u06a9\u06cc\u06bc \u0644\u0648\u0631\u064a \u0685\u062e\u0647 \u069a\u064a \u0644\u0648\u0631\u064a \u062a\u0647 \u0644\u0627\u0693 \u0634\u0626\u060c \u0627\u0648 \u062f \u0647\u0631 \u0633\u0645\u0628\u0648\u0644 \u0646\u0648\u0645 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u0627\u0648 \u067e\u0647 \u06cc\u0648 \u0634\u0627\u0646 \u0631\u0641\u062a\u0627\u0631 \u0648\u0627\u062e\u0644\u0626 \u06cc\u0627 \u06cc\u06d0 \u0648\u0644\u06cc\u06a9\u0626.' },
    uk: { dir: 'ltr', heading: '\u0406\u043d\u0441\u0442\u0440\u0443\u043a\u0446\u0456\u044f (\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430)', text: '\u0420\u0443\u0445\u0430\u0439\u0442\u0435\u0441\u044f \u0440\u044f\u0434\u043e\u043a \u0437\u0430 \u0440\u044f\u0434\u043a\u043e\u043c \u0437\u043b\u0456\u0432\u0430 \u043d\u0430\u043f\u0440\u0430\u0432\u043e \u0442\u0430 \u0447\u0456\u0442\u043a\u043e \u043d\u0430\u0437\u0438\u0432\u0430\u0439\u0442\u0435 \u0430\u0431\u043e \u0437\u0430\u043f\u0438\u0441\u0443\u0439\u0442\u0435 \u043a\u043e\u0436\u0435\u043d \u0441\u0438\u043c\u0432\u043e\u043b \u0443 \u0440\u0456\u0432\u043d\u043e\u043c\u0443 \u0442\u0435\u043c\u043f\u0456.' },
    ru: { dir: 'ltr', heading: '\u0418\u043d\u0441\u0442\u0440\u0443\u043a\u0446\u0438\u044f (\u0420\u0443\u0441\u0441\u043a\u0438\u0439)', text: '\u0414\u0432\u0438\u0433\u0430\u0439\u0442\u0435\u0441\u044c \u0441\u0442\u0440\u043e\u043a\u0430 \u0437\u0430 \u0441\u0442\u0440\u043e\u043a\u043e\u0439 \u0441\u043b\u0435\u0432\u0430 \u043d\u0430\u043f\u0440\u0430\u0432\u043e \u0438 \u0447\u0451\u0442\u043a\u043e \u043d\u0430\u0437\u044b\u0432\u0430\u0439\u0442\u0435 \u0438\u043b\u0438 \u0437\u0430\u043f\u0438\u0441\u044b\u0432\u0430\u0439\u0442\u0435 \u043a\u0430\u0436\u0434\u044b\u0439 \u0441\u0438\u043c\u0432\u043e\u043b \u0432 \u0440\u043e\u0432\u043d\u043e\u043c \u0442\u0435\u043c\u043f\u0435.' },
    hi: { dir: 'ltr', heading: '\u0928\u093f\u0930\u094d\u0926\u0947\u0936 (\u0939\u093f\u0928\u094d\u0926\u0940)', text: '\u0939\u0930 \u092a\u0902\u0915\u094d\u0924\u093f \u092e\u0947\u0902 \u092c\u093e\u090f\u0901 \u0938\u0947 \u0926\u093e\u090f\u0901 \u091a\u0932\u0947\u0902 \u0914\u0930 \u0939\u0930 \u091a\u093f\u0939\u094d\u0928 \u0915\u094b \u0938\u094d\u092a\u0937\u094d\u091f \u0930\u0942\u092a \u0938\u0947 \u0938\u094d\u0925\u093f\u0930 \u0917\u0924\u093f \u0938\u0947 \u092c\u094b\u0932\u0947\u0902 \u092f\u093e \u0932\u093f\u0916\u0947\u0902\u0964' },
    bn: { dir: 'ltr', heading: '\u09a8\u09bf\u09b0\u09cd\u09a6\u09c7\u09b6\u09a8\u09be (\u09ac\u09be\u0982\u09b2\u09be)', text: '\u09aa\u09cd\u09b0\u09a4\u09bf\u099f\u09bf \u09b8\u09be\u09b0\u09bf \u09ac\u09be\u09ae \u09a5\u09c7\u0995\u09c7 \u09a1\u09be\u09a8\u09c7 \u0985\u09a8\u09c1\u09b8\u09b0\u09a3 \u0995\u09b0\u09c1\u09a8 \u098f\u09ac\u0982 \u09b8\u09cd\u09a5\u09bf\u09b0 \u0997\u09a4\u09bf\u09a4\u09c7 \u09aa\u09cd\u09b0\u09a4\u09bf\u099f\u09bf \u09aa\u09cd\u09b0\u09a4\u09c0\u0995 \u09b8\u09cd\u09aa\u09b7\u09cd\u099f\u09ad\u09be\u09ac\u09c7 \u09ac\u09b2\u09c1\u09a8 \u09ac\u09be \u09b2\u09bf\u0996\u09c1\u09a8\u0964' },
    ur: { dir: 'rtl', heading: '\u06c1\u062f\u0627\u06cc\u0627\u062a (\u0627\u0631\u062f\u0648)', text: '\u06c1\u0631 \u0642\u0637\u0627\u0631 \u0645\u06cc\u06ba \u0628\u0627\u0626\u06cc\u06ba \u0633\u06d2 \u062f\u0627\u0626\u06cc\u06ba \u062c\u0627\u0626\u06cc\u06ba \u0627\u0648\u0631 \u06c1\u0631 \u0639\u0644\u0627\u0645\u062a \u06a9\u0648 \u0648\u0627\u0636\u062d \u0627\u0648\u0631 \u0645\u0633\u062a\u0642\u0644 \u0631\u0641\u062a\u0627\u0631 \u0633\u06d2 \u0628\u0648\u0644\u06cc\u06ba \u06cc\u0627 \u0644\u06a9\u06be\u06cc\u06ba\u06d4' },
    ne: { dir: 'ltr', heading: '\u0928\u093f\u0930\u094d\u0926\u0947\u0936\u0928 (\u0928\u0947\u092a\u093e\u0932\u0940)', text: '\u092a\u094d\u0930\u0924\u094d\u092f\u0947\u0915 \u092a\u0902\u0915\u094d\u0924\u093f\u092e\u093e \u092c\u093e\u092f\u093e\u0901\u0926\u0947\u0916\u093f \u0926\u093e\u092f\u093e\u0901 \u091c\u093e\u0928\u0941\u0939\u094b\u0938\u094d \u0930 \u092a\u094d\u0930\u0924\u094d\u092f\u0947\u0915 \u091a\u093f\u0939\u094d\u0928 \u0938\u094d\u092a\u0937\u094d\u091f \u0930 \u0938\u094d\u0925\u093f\u0930 \u0917\u0924\u093f\u092e\u093e \u092d\u0928\u094d\u0928\u0941\u0939\u094b\u0938\u094d \u0935\u093e \u0932\u0947\u0916\u094d\u0928\u0941\u0939\u094b\u0938\u094d\u0964' },
    ko: { dir: 'ltr', heading: '\uc548\ub0b4 (\ud55c\uad6d\uc5b4)', text: '\uac01 \uc904\uc744 \uc67c\ucabd\uc5d0\uc11c \uc624\ub978\ucabd\uc73c\ub85c \ub530\ub77c\uac00\uba70 \uc77c\uc815\ud55c \uc18d\ub3c4\ub85c \uac01 \uae30\ud638\ub97c \ub610\ubc15\ub610\ubc15 \ub9d0\ud558\uac70\ub098 \uc4f0\uc138\uc694.' },
    tl: { dir: 'ltr', heading: 'Mga Tagubilin (Tagalog)', text: 'Sundan ang bawat hanay mula kaliwa pakanan at bigkasin o isulat nang malinaw ang bawat simbolo sa pantay na bilis.' },
  };

  function srHtmlEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function srBilingualDirectionPacks(langs) {
    var codes = cleanHomeLanguages(langs).slice(0, 2);
    var bi = root.AlloPacketStationBilingual;
    var modPacks = (bi && bi.LANGUAGES) || {};
    var out = [];
    for (var i = 0; i < codes.length; i++) {
      var code = codes[i];
      var fb = SR_BILINGUAL_FALLBACK[code];
      if (!fb) continue;
      var mp = (bi && typeof bi.getLanguagePack === 'function' ? bi.getLanguagePack(code) : null) || modPacks[code] || null;
      var str = mp && mp.strings ? mp.strings : null;
      out.push({
        code: code,
        dir: (mp && mp.dir) || fb.dir || ((code === 'ar' || code === 'fa' || code === 'ps' || code === 'ur') ? 'rtl' : 'ltr'),
        directionsHeading: (str && str.directions_heading) || fb.heading,
        directionsText: fb.text || (str && str.intro) || '',
      });
    }
    return out;
  }

  function applySrPrintStyling(rawHtml, overrides, sheetKind) {
    if (!rawHtml) return '';
    var opts = getPrintOpts(overrides);
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing:0.03em;word-spacing:0.1em;line-height:1.55;'
      : '';
    var useCvd = isCvdActive(overrides);
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-purple:#CC79A7}\n'
        + ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}\n'
        + ':root[data-cvd-palette="okabe-ito"] .paper-examples{border:2px solid var(--cvd-blue);border-left:5px dashed var(--cvd-green)}\n'
        + ':root[data-cvd-palette="okabe-ito"] td,:root[data-cvd-palette="okabe-ito"] .card{border-color:var(--cvd-blue)}\n'
      : '';
    var out = String(rawHtml).replace(/<style>([\s\S]*?)<\/style>/i, function (_, cssBody) {
      var mono = String(cssBody || '')
        .replace(/font-family\s*:\s*[^;}\n]+/gi, 'font-family:' + opts.font.css)
        .replace(/#[0-9a-fA-F]{3,8}\b/g, monochromeStyleHex);
      return '<style>\n' + pageRule + '\n'
        + 'body{font-family:' + opts.font.css + ';color:#000000;background:#ffffff;' + extraSpacing + '}\n'
        + ':focus-visible{outline:3px solid #000000;outline-offset:2px}\n'
        + '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}\n'
        + '@media (forced-colors: active){body,.ws-bilingual-box,.paper-glossary,.paper-examples{background:Canvas;color:CanvasText;border-color:CanvasText}}\n'
        + '.ws-bilingual-box{margin:8px 0 10px;padding:8px 10px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid}\n'
        + '.ws-bilingual-box[dir="rtl"]{direction:rtl;text-align:right;border-left:1.5px solid #000000;border-right:4px solid #000000}\n'
        + '.ws-bilingual-head{margin:0 0 3px;font-weight:700;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}\n'
        + '.ws-bilingual-text{margin:0;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}\n'
        + '.paper-glossary{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;background:#ffffff;color:#000000;break-inside:avoid}\n'
        + '.paper-glossary-head{margin:0 0 4px;font-weight:700;font-size:0.92em}\n'
        + '.paper-glossary-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:0.9em}\n'
        + '.paper-glossary-item{margin:0;break-inside:avoid}\n'
        + '.paper-examples{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;background:#ffffff;color:#000000;break-inside:avoid}\n'
        + '.paper-examples-head{margin:0 0 4px;font-weight:700;font-size:0.92em}\n'
        + '.paper-examples-list{margin:0;padding-left:18px;font-size:0.9em;line-height:1.45}\n'
        + '.paper-examples-item{margin:0 0 4px;break-inside:avoid}\n'
        + mono.trim() + '\n' + cvdCss + '@media print{body{padding:0}.paper-examples,td,.card{border-color:#000000!important;background:#ffffff!important;color:#000000!important}}\n</style>';
    });
    if (useCvd) {
      out = out.replace(/<html([^>]*)>/i, function (m, attrs) {
        return /data-cvd-palette=/i.test(attrs) ? m : ('<html' + attrs + ' data-cvd-palette="okabe-ito">');
      });
    }
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var srLangs = cleanHomeLanguages(Array.isArray(o.homeLanguages) ? o.homeLanguages : (o.bilingualLang ? [o.bilingualLang] : selectedHomeLangs));
    var srBiPacks = srBilingualDirectionPacks(srLangs);
    out = out.replace(/<body>/i, '<body data-font="' + opts.fontId + '" data-page-size="' + opts.pageSize + '"' + (srBiPacks.length ? (' data-bilingual-lang="' + srHtmlEsc(srBiPacks[0].code) + '"') : '') + '>');
    var isCheckPrint = o.mode !== undefined
      ? (o.mode === 'check' || o.mode === 'probe')
      : (packetModeValue() === 'check');
    var srGloss = !isCheckPrint ? cleanGlossaryObj(o.bilingualGlossary || activeGlossaryObj()) : {};
    var injectBlocks = [];
    srBiPacks.forEach(function (pack) {
      injectBlocks.push('<div class="ws-bilingual-box" lang="' + srHtmlEsc(pack.code) + '" dir="' + srHtmlEsc(pack.dir) + '" data-bilingual-lang="' + srHtmlEsc(pack.code) + '">'
        + '<p class="ws-bilingual-head">' + srHtmlEsc(pack.directionsHeading) + '</p>'
        + '<p class="ws-bilingual-text">' + srHtmlEsc(pack.directionsText) + '</p>'
        + '</div>');
    });
    if (Object.keys(srGloss).length && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var glossHtml = root.AlloPacketHandoff.renderPaperGlossaryHtml(srGloss, {
        homeLanguages: srLangs,
      });
      if (glossHtml) injectBlocks.push(glossHtml);
    }
    if (!isCheckPrint && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var exHtml = root.AlloPacketHandoff.renderPaperWorkedExamplesHtml(srWorkedExamplesForSheet(sheetKind), { mode: 'practice' });
      if (exHtml) injectBlocks.push(exHtml);
    }
    if (injectBlocks.length) {
      out = out.replace(/<\/h1>/i, '</h1>\n' + injectBlocks.join('\n'));
    }
    return out;
  }

  var SR_MATH_MODE_EXAMPLES = {
    digits_single: [
      { label: 'Digit Recognition & Direction', text: 'Parallel example: Sweep left to right and name each digit clearly ("4 -> 7 -> 2 -> 9"). Check look-alike shapes calmly (6 sits on a round belly; 9 sits on a top loop).' },
      { label: 'Steady Self-Paced Naming', text: 'Parallel example: Keep an even pace across each row. If you slip on a digit, name it cleanly once and keep moving.' }
    ],
    digits_teen_decade: [
      { label: 'Teen vs. Decade Contrast', text: 'Parallel example: Check the tens digit first and stress the ending aloud — 13 ("thir-TEEN", 1 ten and 3 ones) vs. 30 ("thir-TY", 3 tens and 0 ones); 14 vs. 40.' },
      { label: 'Calm Contrast Reset', text: 'Parallel example: If you say "forty" for 14, pause, point to the 1 in the tens place, say "four-TEEN", and continue.' }
    ],
    subitize_dots: [
      { label: '5-Group Subitizing', text: 'Parallel example: Spot a group of 5 first, then add the extra dots without counting by ones (5 dots and 2 more = 7).' },
      { label: 'Visual Pattern Check', text: 'Parallel example: Picture a ten-frame: 2 full rows of 4 make 8; 1 empty box on a ten-frame makes 9.' }
    ],
    math_make_10: [
      { label: 'Ten-Frame Partner Strategy', text: 'Parallel example (Make 10): Picture 6 filled spots on a ten-frame — 4 empty spots remain, so 6 + 4 = 10.' },
      { label: 'Quick Missing-Partner Check', text: 'Parallel example: Ask "How many more to reach 10?" Say the partner aloud within 2 seconds.' }
    ],
    math_doubles: [
      { label: 'Equal-Groups Doubles', text: 'Parallel example (Doubles): Picture two matching rows — 4 + 4 = 8; 6 + 6 = 12.' },
      { label: 'Fast Recall Routine', text: 'Parallel example: Say the whole double aloud ("double 4 is 8") so the sound pattern sticks.' }
    ],
    math_mult_2_5_10: [
      { label: 'Friendly Anchor Strategies', text: 'Parallel example: ×2 doubles the number (2 × 6 = 12); ×5 skip-counts by 5s (5 × 4 -> 5, 10, 15, 20); ×10 places a 0 in the ones place (10 × 4 = 40).' },
      { label: 'Steady Row Pacing', text: 'Parallel example: Name the product aloud as you point left to right across each row.' }
    ],
    math_squares: [
      { label: 'Equal-Rows Square Array', text: 'Parallel example (Squares): Picture equal rows and columns — 4 × 4 builds 4 rows of 4 = 16.' },
      { label: 'Anchor Between Squares', text: 'Parallel example: Use friendly squares you already know (5 × 5 = 25, 10 × 10 = 100) to anchor nearby squares.' }
    ],
    quantity_stroop: [
      { label: 'Count Items, Ignore the Printed Digit', text: 'Parallel example (Quantity Stroop): If you see "5  5  5", count HOW MANY symbols appear (3) rather than reading the numeral 5.' },
      { label: 'Pause Before Naming', text: 'Parallel example: Touch-count with your eyes first ("1, 2, 3 symbols"), then say the count clearly.' }
    ],
    number_size_stroop: [
      { label: 'Compare Value, Ignore Font Size', text: 'Parallel example (Number Size Stroop): Pick the greater mathematical VALUE even when printed small (a tiny 9 is greater than a giant 2).' },
      { label: 'Value-First Check', text: 'Parallel example: Ask "Which number is larger on a number line?" before pointing.' }
    ],
    sec_frac_pct: SR_SECONDARY_MATH_PRESETS.sec_frac_pct.workedExamples,
    sec_signed_int: SR_SECONDARY_MATH_PRESETS.sec_signed_int.workedExamples,
    sec_squares_roots: SR_SECONDARY_MATH_PRESETS.sec_squares_roots.workedExamples,
    sec_one_step_eq: SR_SECONDARY_MATH_PRESETS.sec_one_step_eq.workedExamples,
    sec_rates_pct: SR_SECONDARY_MATH_PRESETS.sec_rates_pct.workedExamples,
  };

  function srWorkedExamplesForSheet(sheetKind, explicitModeId) {
    var customVal = customInput && customInput.value ? customInput.value.trim() : '';
    var hasCustom = !!customVal;
    var secMeta = hasCustom ? detectSecondaryMathMeta(customVal) : null;
    var activeMode = explicitModeId || (!hasCustom && modeSelect ? String(modeSelect.value || '') : (secMeta ? secMeta.id : ''));
    if (sheetKind === 'cards') {
      if (activeMode && Object.prototype.hasOwnProperty.call(SR_MATH_MODE_EXAMPLES, activeMode)) {
        return [
          SR_MATH_MODE_EXAMPLES[activeMode][0],
          { label: 'Two-Pile Mastery Sort', text: 'Parallel example: Place fast, accurate cards in a "Know It" pile and repeat the "Practice Again" pile twice before shuffling.' }
        ];
      }
      return [
        { label: 'Flashcard Rapid-Check Routine', text: 'Parallel example: Fold along the center line, look at the front symbol, say its name aloud within 2 seconds, then flip to check the back.' },
        { label: 'Two-Pile Mastery Sort', text: 'Parallel example: Place fast, accurate cards in a "Know It" pile and repeat the "Practice Again" pile twice before shuffling.' }
      ];
    }
    if (sheetKind === 'ccc') {
      if (activeMode && Object.prototype.hasOwnProperty.call(SR_MATH_MODE_EXAMPLES, activeMode)) {
        return [
          SR_MATH_MODE_EXAMPLES[activeMode][0],
          { label: 'Cover, Copy, Compare Steps', text: 'Parallel example: Look closely at the model, fold the left strip to cover it, write the answer from memory, then unfold to compare.' }
        ];
      }
      return [
        { label: 'Cover, Copy, Compare Steps', text: 'Parallel example: Look closely at the model symbol, fold the left strip to cover it, write the symbol from memory, then unfold to compare every stroke.' },
        { label: 'Fix & Repeat', text: 'Parallel example: If a letter or digit faces the wrong way, cross it out once calmly and rewrite it correctly on the second line while saying its name.' }
      ];
    }
    if (activeMode && Object.prototype.hasOwnProperty.call(SR_MATH_MODE_EXAMPLES, activeMode)) {
      return SR_MATH_MODE_EXAMPLES[activeMode];
    }
    return [
      { label: 'Left-to-Right Row Tracking', text: 'Parallel example: Point under each box as you sweep left to right across Row 1 ("m -> s -> a -> t"), then drop smoothly to Row 2 without skipping a box.' },
      { label: 'Steady Self-Paced Naming', text: 'Parallel example: Say each symbol cleanly aloud. If you pause on a tricky look-alike (such as b vs. d), take a calm beat, check the shape, name it, and keep moving.' }
    ];
  }

  function buildPrintableRanHtml(overrides) {
    if (!runnerCore || typeof runnerCore.buildPrintableRanSheetHtml !== 'function') return '';
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var isCheckSheet = o.mode !== undefined ? (o.mode === 'check' || o.mode === 'probe') : (packetModeValue() === 'check');
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var titleText = titleInput && titleInput.value.trim() ? titleInput.value.trim() : 'Rapid Naming 5x8 Matrix';
    var raw = runnerCore.buildPrintableRanSheetHtml({
      modeId: customVal ? 'custom' : modeId,
      customSymbols: customVal || undefined,
      pictures: isCheckSheet ? {} : pictures,
      title: titleText,
    });
    return applySrPrintStyling(raw, overrides, 'ran');
  }

  function buildPrintableCardsHtml(overrides) {
    if (!runnerCore || typeof runnerCore.buildPrintableSymbolCardsHtml !== 'function') return '';
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var isCheckSheet = o.mode !== undefined ? (o.mode === 'check' || o.mode === 'probe') : (packetModeValue() === 'check');
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var titleText = titleInput && titleInput.value.trim() ? titleInput.value.trim() : 'Symbol Runner Flashcards';
    var raw = runnerCore.buildPrintableSymbolCardsHtml({
      modeId: customVal ? 'custom' : modeId,
      customSymbols: customVal || undefined,
      pictures: isCheckSheet ? {} : pictures,
      title: titleText,
    });
    return applySrPrintStyling(raw, overrides, 'cards');
  }

  function buildPrintableCccHtml(overrides) {
    if (!runnerCore || typeof runnerCore.buildPrintableCccSheetHtml !== 'function') return '';
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var isCheckSheet = o.mode !== undefined ? (o.mode === 'check' || o.mode === 'probe') : (packetModeValue() === 'check');
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var titleText = titleInput && titleInput.value.trim() ? titleInput.value.trim() : 'Symbol Runner Cover, Copy, Compare';
    var raw = runnerCore.buildPrintableCccSheetHtml({
      modeId: customVal ? 'custom' : modeId,
      customSymbols: customVal || undefined,
      pictures: isCheckSheet ? {} : pictures,
      title: titleText,
    });
    return applySrPrintStyling(raw, overrides, 'ccc');
  }

  function exportRanGrid(overrides) {
    var html = buildPrintableRanHtml(overrides);
    if (!html) {
      say('The sheet of 40 to print is not available on this page.');
      return;
    }
    var filename = slug(titleInput ? titleInput.value : '', 'symbol-runner') + '-ran-grid.html';
    downloadBlob(html, 'text/html;charset=utf-8', filename);
    say('Saved ' + filename + ': a sheet of 40 to print (5 by 8), with a scoring key.');
  }

  function exportSymbolFlashcards(overrides) {
    var html = buildPrintableCardsHtml(overrides);
    if (!html) {
      say('Printable flashcards export is unavailable on this page.');
      return;
    }
    var filename = slug(titleInput ? titleInput.value : '', 'symbol-runner') + '-flashcards.html';
    downloadBlob(html, 'text/html;charset=utf-8', filename);
    say('Downloaded ' + filename + ' (cut-and-fold flashcards and answer key).');
  }

  function exportCccSheet(overrides) {
    var html = buildPrintableCccHtml(overrides);
    if (!html) {
      say('Cover, Copy, Compare sheet export is unavailable on this page.');
      return;
    }
    var filename = slug(titleInput ? titleInput.value : '', 'symbol-runner') + '-ccc-sheet.html';
    downloadBlob(html, 'text/html;charset=utf-8', filename);
    say('Downloaded ' + filename + ' (Cover, Copy, Compare sheet and answer key).');
  }

  var lazyDocxPromises = Object.create(null);
  function loadLocalScript(file, attr, isReady) {
    if (isReady()) return Promise.resolve(true);
    if (lazyDocxPromises[file]) return lazyDocxPromises[file];
    if (!doc || typeof doc.createElement !== 'function') return Promise.resolve(false);
    lazyDocxPromises[file] = new Promise(function (resolve) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var finish = function () {
        if (settled) return;
        settled = true;
        if (timer && typeof root.clearTimeout === 'function') { root.clearTimeout(timer); timer = 0; }
        var ok = !!isReady();
        if (!ok) {
          delete lazyDocxPromises[file];
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(ok);
      };
      try {
        var existing = doc.querySelector && doc.querySelector('script[' + attr + '="1"]');
        if (existing) {
          sc = existing;
          existing.addEventListener('load', finish);
          existing.addEventListener('error', finish);
          if (typeof root.setTimeout === 'function') timer = root.setTimeout(finish, 4000);
          return;
        }
        sc = doc.createElement('script');
        sc.setAttribute('src', file);
        sc.async = true;
        sc.setAttribute(attr, '1');
        sc.onload = finish;
        sc.onerror = finish;
        (doc.head || doc.documentElement || doc.body).appendChild(sc);
        if (typeof root.setTimeout === 'function') timer = root.setTimeout(finish, 12000);
      } catch (_) {
        if (timer && typeof root.clearTimeout === 'function') { root.clearTimeout(timer); timer = 0; }
        delete lazyDocxPromises[file];
        resolve(false);
      }
    });
    return lazyDocxPromises[file];
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(root.AlloPacketZip && typeof root.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(root.AlloPacketDocx
        && typeof root.AlloPacketDocx.buildSymbolRunnerDocx === 'function'
        && typeof root.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? root.AlloPacketDocx : null;
      });
    });
  }

  function buildSymbolRunnerDocxPayload(overrides) {
    if (!runnerCore) return null;
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var isCheckDocx = o.mode !== undefined
      ? (o.mode === 'check' || o.mode === 'probe')
      : (packetModeValue() === 'check');
    var docxPics = isCheckDocx ? {} : pictures;
    var pool = currentPool(docxPics);
    if (!pool.length) return null;
    var opts = getPrintOpts(overrides);
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var resolvedMode = customVal ? 'custom' : modeId;
    var modeObj = typeof runnerCore.getMode === 'function' ? runnerCore.getMode(resolvedMode) : null;
    var titleText = (titleInput && titleInput.value.trim()) ? titleInput.value.trim() : (modeObj ? modeObj.short : 'Symbol Runner Practice');
    var sch = typeof runnerCore.createScheduler === 'function'
      ? runnerCore.createScheduler({
          modeId: resolvedMode,
          customSymbols: customVal || undefined,
          pictures: docxPics,
          count: 40,
          seed: 'ran-print-' + resolvedMode,
        })
      : null;
    var ranItems = sch && typeof sch.peekQueue === 'function' ? sch.peekQueue().slice(0, 40) : [];
    var srDocxGloss = !isCheckDocx ? cleanGlossaryObj(o.bilingualGlossary || activeGlossaryObj()) : {};
    var srDocxLangs = cleanHomeLanguages(Array.isArray(o.homeLanguages) ? o.homeLanguages : (o.bilingualLang ? [o.bilingualLang] : selectedHomeLangs));
    return {
      title: titleText,
      mode: resolvedMode,
      packetMode: isCheckDocx ? 'check' : 'practice',
      modeLabel: customVal ? 'My own list' : modeName(modeId),
      directions: (modeObj && modeObj.description) ? ('Name across each row from left to right as accurately and smoothly as you can. Rule: ' + modeObj.description) : undefined,
      items: pool,
      ranItems: ranItems,
      homeLanguages: srDocxLangs,
      bilingualLang: srDocxLangs[0] || undefined,
      bilingualGlossary: Object.keys(srDocxGloss).length ? srDocxGloss : undefined,
      workedExamples: isCheckDocx ? undefined : srWorkedExamplesForSheet('ran').concat([srWorkedExamplesForSheet('ccc')[0]]),
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      answerKeyOn: true,
    };
  }

  function exportSymbolRunnerDocx(overrides) {
    if (!runnerCore) {
      say('Word (.docx) export is unavailable on this page.');
      return Promise.resolve(false);
    }
    var opts = getPrintOpts(overrides);
    var payload = buildSymbolRunnerDocxPayload(overrides);
    if (!payload) {
      say('Choose at least one symbol before downloading a Word file.');
      return Promise.resolve(false);
    }
    if (saveDocxBtn) saveDocxBtn.disabled = true;
    say('Preparing Word file (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !root.AlloPacketZip) {
        say('Could not load the Word builder. Load the page again.');
        return false;
      }
      var prep = typeof docxLib.prepareImagesAsync === 'function'
        ? docxLib.prepareImagesAsync(payload, root, doc)
        : Promise.resolve(payload);
      return prep.then(function (readyModel) {
        var res = docxLib.buildSymbolRunnerDocx(readyModel, {
          zip: root.AlloPacketZip,
          filename: slug(payload.title, 'symbol-runner') + (payload.packetMode === 'check' ? '-check.docx' : '-practice.docx'),
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
        });
        if (docxLib.downloadDocx(res, root, doc)) {
          say('Downloaded ' + res.filename + ' (5x8 naming grid, flashcards, Cover/Copy/Compare sheet, and teacher key).');
          return true;
        }
        say('This browser could not save the Word file.');
        return false;
      });
    }).catch(function (err) {
      say((err && err.message) || 'Could not create the Word file.');
      return false;
    }).then(function (ok) {
      if (saveDocxBtn) saveDocxBtn.disabled = false;
      return ok;
    });
  }

  var printCardsWait = null;
  function ensurePrintCards() {
    if (doc && doc.head && !doc.querySelector('link[href="packets-print-cards.css"]')) {
      var lk = doc.createElement('link');
      lk.rel = 'stylesheet';
      lk.href = 'packets-print-cards.css';
      doc.head.appendChild(lk);
    }
    if (root.AlloPacketPrintCards && typeof root.AlloPacketPrintCards.openSymbolRunnerDiScript === 'function') {
      return Promise.resolve(root.AlloPacketPrintCards);
    }
    if (printCardsWait) return printCardsWait;
    printCardsWait = new Promise(function (resolve, reject) {
      var settled = false, sc = null, timer = 0;
      var clearT = function () { if (timer && typeof root.clearTimeout === 'function') { root.clearTimeout(timer); timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true; clearT();
        try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        printCardsWait = null;
        reject(new Error(msg));
      };
      var finish = function () {
        if (settled) return;
        settled = true; clearT();
        if (root.AlloPacketPrintCards && typeof root.AlloPacketPrintCards.openSymbolRunnerDiScript === 'function') resolve(root.AlloPacketPrintCards);
        else fail('Teacher script helper did not load');
      };
      var existing = doc.querySelector('script[data-allo-print-cards="1"]');
      if (existing) {
        sc = existing;
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('could not load packets-print-cards.js'); }, { once: true });
        if (typeof root.setTimeout === 'function') timer = root.setTimeout(function () { fail('timed out loading packets-print-cards.js'); }, 12000);
        return;
      }
      var s = doc.createElement('script');
      sc = s;
      s.src = 'packets-print-cards.js';
      s.async = true;
      s.setAttribute('data-allo-print-cards', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('could not load packets-print-cards.js'); }, { once: true });
      (doc.head || doc.body || doc.documentElement).appendChild(s);
      if (typeof root.setTimeout === 'function') timer = root.setTimeout(function () { fail('timed out loading packets-print-cards.js'); }, 12000);
    });
    return printCardsWait;
  }

  function symbolRunnerDiScriptState() {
    var pMode = packetModeValue();
    var modeId = modeSelect ? modeSelect.value : 'confusable_letters';
    var customVal = customInput ? customInput.value.trim() : '';
    var titleTxt = (titleInput && titleInput.value.trim()) || (customVal ? 'My own list' : modeName(modeId)) || 'Quick Naming Practice';
    var pool = currentPool();
    var plan = null;
    if (builder && typeof builder.planSymbolRunner === 'function') {
      try {
        plan = builder.planSymbolRunner({
          mode: customVal ? 'custom' : modeId,
          items: customVal || undefined,
          packetMode: pMode,
          control: controlValue(),
          viewMode: viewValue(),
          rehearsal: pMode === 'check' ? false : !!(rehearsalCheck && rehearsalCheck.checked),
          known: pMode === 'check' ? undefined : (knownInput && knownInput.value.trim() ? knownInput.value.trim() : undefined),
        });
      } catch (_) { plan = null; }
    }
    return {
      kind: 'symbol_runner_di_script',
      title: titleTxt,
      modeId: customVal ? 'custom' : modeId,
      modeName: customVal ? 'My own list' : modeName(modeId),
      packetMode: pMode,
      mode: pMode === 'check' ? 'probe' : 'practice',
      symbols: pool,
      rehearsal: pMode !== 'check' && !!(plan && plan.rehearsal),
      newSymbols: plan && Array.isArray(plan.newSymbols) ? plan.newSymbols : [],
      knownSymbols: plan && Array.isArray(plan.knownSymbols) ? plan.knownSymbols : [],
      audioMode: audioModeValue(),
      control: controlValue(),
      homeLanguages: cleanHomeLanguages(selectedHomeLangs),
    };
  }

  function downloadClassroomBundle(overrides) {
    if (!builder || !loader || !runnerCore) {
      say('Classroom bundle export is unavailable on this page.');
      return Promise.resolve(false);
    }
    if (!root.AlloPacketZip || typeof root.AlloPacketZip.create !== 'function') {
      say('The zip helper did not load. Load the page again.');
      return Promise.resolve(false);
    }
    var opts = getPrintOpts(overrides);
    var payload = buildSymbolRunnerDocxPayload(overrides);
    if (!payload) {
      say('Choose at least one symbol before downloading a classroom bundle.');
      return Promise.resolve(false);
    }
    if (downloadBundleBtn) downloadBundleBtn.disabled = true;
    say('Preparing classroom bundle (.zip)...');

    var getInteractiveHtml = function () {
      var pMode = packetModeValue();
      var wantAudio = pMode !== 'check' && (!includeAudioCheck || includeAudioCheck.checked);
      var finish = function (baseHtml) {
        var name = singleCodeName();
        return name ? builder.withCodeName(baseHtml, name) : baseHtml;
      };
      if (!previewDirty && preparedBaseHtml && preparedSig === currentBuildSig()) {
        return Promise.resolve(finish(preparedBaseHtml));
      }
      return new Promise(function (resolve, reject) {
        withAudioBanks(wantAudio, function (pBank, lBank, wBank, portableClips) {
          try {
            var built = buildCurrentPacket(pBank, lBank, wBank, portableClips);
            preparedBaseHtml = built.html;
            preparedSig = currentBuildSig();
            previewDirty = false;
            resolve(finish(built.html));
          } catch (err) {
            reject(err);
          }
        });
      });
    };

    var getDocxEntry = function () {
      return ensureDocxTools().then(function (docxLib) {
        if (!docxLib || !root.AlloPacketZip) return null;
        var prep = typeof docxLib.prepareImagesAsync === 'function'
          ? docxLib.prepareImagesAsync(payload, root, doc)
          : Promise.resolve(payload);
        return Promise.resolve(prep).then(function (readyModel) {
          var res = docxLib.buildSymbolRunnerDocx(readyModel || payload, {
            zip: root.AlloPacketZip,
            filename: '03-Symbol-Runner-Editable.docx',
            fontFamily: opts.font.docx,
            pageSize: opts.pageSize,
          });
          return res && res.bytes ? { name: '03-Symbol-Runner-Editable.docx', bytes: res.bytes } : null;
        });
      }).catch(function () { return null; });
    };

    var wantScript = packetModeValue() !== 'check';
    var getScriptHtml = function () {
      if (!wantScript) return Promise.resolve('');
      var srState = symbolRunnerDiScriptState();
      var mathFallback = function () {
        if (handoff && typeof handoff.buildQuickNamingMathDiScriptHtml === 'function'
          && srState.modeId && Object.prototype.hasOwnProperty.call(SR_MATH_MODE_EXAMPLES, srState.modeId)) {
          return handoff.buildQuickNamingMathDiScriptHtml({
            title: srState.title,
            modeId: srState.modeId,
            mode: 'practice',
            symbols: srState.symbols,
            homeLanguages: cleanHomeLanguages(selectedHomeLangs),
          });
        }
        return '';
      };
      return ensurePrintCards().then(function (pc) {
        if (pc && typeof pc.buildSymbolRunnerDiScriptHtml === 'function') {
          var builtScript = pc.buildSymbolRunnerDiScriptHtml(srState, { pageSize: opts.pageSize });
          if (builtScript) return builtScript;
        }
        return mathFallback();
      }).catch(mathFallback);
    };

    return Promise.all([getInteractiveHtml(), getDocxEntry(), getScriptHtml()]).then(function (results) {
      var interactiveHtml = results[0];
      var docxEntry = results[1];
      var scriptHtml = results[2] || '';
      var cardsHtml = buildPrintableCardsHtml(overrides);
      var ranHtml = typeof buildPrintableRanHtml === 'function' ? buildPrintableRanHtml(overrides) : '';
      var cccHtml = typeof buildPrintableCccHtml === 'function' ? buildPrintableCccHtml(overrides) : '';
      var zip = root.AlloPacketZip.create();
      var enc = typeof root.TextEncoder === 'function' ? new root.TextEncoder() : null;
      var bundleFiles = [
        { name: '01-Interactive-Packet.html', role: 'Student digital', note: 'Offline interactive quick-naming packet (open in any browser)' },
        { name: '02-Symbol-Cards-Printable.html', role: 'Student paper', note: 'Cut-and-fold flashcards (.html)' },
      ];
      zip.add('01-Interactive-Packet.html', enc ? enc.encode(interactiveHtml) : interactiveHtml);
      zip.add('02-Symbol-Cards-Printable.html', enc ? enc.encode(cardsHtml) : cardsHtml);
      if (docxEntry && docxEntry.bytes) {
        zip.add(docxEntry.name, docxEntry.bytes);
        bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: 'Editable Word RAN grid, flashcards, CCC sheet & key (.docx)' });
      }
      if (ranHtml) {
        zip.add('04-RAN-Matrix.html', enc ? enc.encode(ranHtml) : ranHtml);
        bundleFiles.push({ name: '04-RAN-Matrix.html', role: 'Student paper', note: 'Printable 5x8 Rapid Naming (RAN) matrix sheet' });
      }
      if (cccHtml) {
        zip.add('05-Cover-Copy-Compare.html', enc ? enc.encode(cccHtml) : cccHtml);
        bundleFiles.push({ name: '05-Cover-Copy-Compare.html', role: 'Student paper', note: 'Printable Cover, Copy, Compare (CCC) fluency sheet' });
      }
      if (wantScript && scriptHtml) {
        zip.add('06-Teacher-Script.html', enc ? enc.encode(scriptHtml) : scriptHtml);
        bundleFiles.push({ name: '06-Teacher-Script.html', role: 'Teacher only', note: 'Direct Instruction Teacher script (I do, we do, you do) — keep separate from students' });
      }
      if (root.AlloPacketHandoff && typeof root.AlloPacketHandoff.buildBundleReadme === 'function') {
        var readmeTxt = root.AlloPacketHandoff.buildBundleReadme({
          title: payload.title || 'Symbol Runner',
          maker: 'Quick Naming Maker (Symbol Runner)',
          mode: payload.packetMode || 'practice',
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
          homeLanguages: payload.homeLanguages || opts.bilingualLang,
          stationMode: !!(stationModeCheck && stationModeCheck.checked),
          files: bundleFiles,
        });
        zip.add('00-README.txt', enc ? enc.encode(readmeTxt) : readmeTxt);
      }
      var zipParts = zip.finish();
      var zipName = slug(payload.title, 'symbol-runner') + '-classroom-bundle.zip';
      downloadBlob(new root.Blob(zipParts, { type: 'application/zip' }), 'application/zip', zipName);
      say('Downloaded ' + zipName + '.');
      return true;
    }).catch(function (err) {
      say((err && err.message) || 'Could not create the classroom bundle.');
      return false;
    }).then(function (ok) {
      if (downloadBundleBtn) downloadBundleBtn.disabled = false;
      return ok;
    });
  }

  function openInPresentExport() {
    var pool = currentPool();
    var seen = Object.create(null);
    var words = [];
    pool.forEach(function (sym) {
      var cand = String((sym && (sym.answer || sym.display)) || '').trim();
      if (!/^[A-Za-z]{2,16}$/.test(cand)) return;
      var k = cand.toLowerCase();
      if (seen[k] || words.length >= 40) return;
      seen[k] = true;
      words.push(cand);
    });
    if (!words.length) {
      say('Choose Sight words, Prefixes and suffixes, or enter 2-letter+ custom words to open in Present and Export.');
      return false;
    }
    var a = doc.createElement('a');
    a.href = 'packets-present-export.html#words=' + encodeURIComponent(words.join(','));
    a.hidden = true;
    try {
      doc.body.appendChild(a);
      a.click();
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
    }
    return true;
  }

  function applyReopenHtml(htmlText, fileName, rawBytes) {
    if (!verify || typeof verify.readParts !== 'function' || !builder || typeof builder.readBack !== 'function') {
      setReopenStatus('File reopen support is unavailable on this page.');
      return false;
    }
    var textVal = String(htmlText || '');
    var parts = verify.readParts(textVal);
    var encodedBytes = rawBytes || (typeof root.TextEncoder === 'function' ? new root.TextEncoder().encode(textVal) : null);
    function tryOtherMaker(fallbackMsg) {
      var other = reopenKit && typeof reopenKit.identify === 'function'
        ? reopenKit.identify(encodedBytes || textVal, { verify: verify })
        : (reopenKit && typeof reopenKit.read === 'function'
          ? reopenKit.read(encodedBytes || textVal, { verify: verify, wordSounds: [] })
          : null);
      if (other && other.page && other.page.href) {
        var msg = other.why || fallbackMsg;
        setReopenStatus(msg, { href: other.page.href, name: other.page.name, bytes: encodedBytes, fileName: fileName });
        say(msg);
        return true;
      }
      setReopenStatus(fallbackMsg);
      say(fallbackMsg);
      return false;
    }
    if (!parts || !parts.ok) {
      var why = parts && parts.kind === 'results'
        ? 'That looks like a results file, not a practice or check file.'
        : 'That file does not look like a saved quick-naming (Symbol Runner) HTML file.';
      tryOtherMaker(why);
      return false;
    }
    var back = builder.readBack(parts);
    if (!back || back.ok === false) {
      var notSr = (back && back.why) || 'That file was made with another maker, not quick-naming practice.';
      tryOtherMaker(notSr);
      return false;
    }
    picGen++;
    customItemsSealed = !!(back.itemsSealed === true);
    if (modeSelect && back.mode) {
      modeSelect.value = back.mode;
    }
    if (customInput) {
      if (typeof back.custom === 'string' && back.custom.trim()) {
        customInput.value = back.custom;
      } else if (back.mode === 'custom') {
        if (typeof back.items === 'string') {
          customInput.value = back.items;
        } else if (Array.isArray(back.items)) {
          customInput.value = back.items.map(function (it) {
            if (typeof it === 'string') return it;
            if (!it || typeof it !== 'object') return '';
            return it.answer && it.display && it.answer !== it.display ? (it.display + '|' + it.answer) : (it.display || it.answer || '');
          }).filter(Boolean).join(', ');
        } else {
          customInput.value = '';
        }
      } else {
        customInput.value = '';
      }
    }
    if (back.control === 'direct' || back.control === 'lockon') {
      var cr = doc.querySelector('input[name="sr-control"][value="' + back.control + '"]');
      if (cr) cr.checked = true;
    }
    if (back.viewMode === '3d' || back.viewMode === '2d' || back.viewMode === 'grid') {
      var vr = doc.querySelector('input[name="sr-view"][value="' + back.viewMode + '"]');
      if (vr) vr.checked = true;
    }
    var nextPacketMode = back.packetMode === 'check' ? 'check' : 'practice';
    var pmr = doc.querySelector('input[name="sr-packet-mode"][value="' + nextPacketMode + '"]');
    if (pmr) pmr.checked = true;
    if (untimedCheck) untimedCheck.checked = !!back.untimed;
    if (teacherCodeInput) teacherCodeInput.value = '';
    if (rehearsalCheck) {
      rehearsalCheck.checked = !!back.rehearsal && nextPacketMode !== 'check';
    }
    if (includeAudioCheck && nextPacketMode !== 'check') {
      includeAudioCheck.checked = typeof back.includeAudio === 'boolean' ? back.includeAudio : true;
    }
    if (audioModeSelect) {
      audioModeSelect.value = back.audioMode === 'name' || back.audioMode === 'sound' ? back.audioMode : 'auto';
    }
    if (knownInput) {
      knownInput.value = Array.isArray(back.known) ? back.known.join(', ') : String(back.known || '');
    }
    if (titleInput && typeof back.title === 'string') {
      titleInput.value = back.title;
      titleEdited = !!back.title.trim();
    }
    if (learnersInput && typeof back.learner === 'string') {
      learnersInput.value = back.learner;
      if (back.learner && $('sr-batch')) $('sr-batch').open = true;
    }
    if (stationModeCheck) stationModeCheck.checked = !!back.stationMode;
    selectedHomeLangs = cleanHomeLanguages(back.homeLanguages);
    bilingualGlossary = nextPacketMode === 'check' ? {} : cleanGlossaryObj(back.bilingualGlossary);
    syncStationBilingualUi();
    syncGlossaryUi();
    if ((back.stationMode || selectedHomeLangs.length || Object.keys(bilingualGlossary).length) && $('station-bilingual-fold')) {
      $('station-bilingual-fold').open = true;
    }
    var reopenedPool = currentPool();
    draftCues = Object.create(null);
    pictures = Object.create(null);
    if (back.pictures && typeof back.pictures === 'object') {
      Object.keys(back.pictures).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var pic = back.pictures[k];
        if (pic && isAllowedPictureUri(pic.src)) {
          var entry = {
            src: pic.src,
            alt: pic.alt || k,
            credit: pic.credit || '',
            set: pic.set || 'custom',
          };
          pictures[k] = entry;
          var lowerKey = k.toLowerCase();
          reopenedPool.forEach(function (s) {
            if (s && s.answer && s.answer !== '__proto__' && s.answer !== 'constructor' && s.answer !== 'prototype' && String(s.answer).toLowerCase() === lowerKey) {
              pictures[s.answer] = entry;
            }
          });
        }
      });
    }
    drawCustomChips();
    choicesChanged();
    syncPacketModeUi();
    drawModeLine();
    if (!titleEdited) syncAutoTitle(true);
    savePreferences();
    renderPictureList();
    goTo(1, true);
    if (modeSelect && modeSelect.value === 'sight_words') loadWordAudio();
    var label = fileName ? ('Loaded settings from "' + String(fileName).slice(0, 80) + '".') : 'Loaded settings from the saved HTML file.';
    var sealedNote = customItemsSealed ? ' Check mode scrambled the custom prompt|answer items: re-enter them in the custom list before making a new file.' : '';
    setReopenStatus(label + sealedNote + ' Change what you want, then make the new file in step 3.' + (nextPacketMode === 'check' ? ' This page cannot read a teacher code back from a file: type it again in step 2 if you want one.' : ''));
    if (customItemsSealed && customInput && typeof customInput.focus === 'function') {
      try { customInput.focus(); } catch (_) {}
    }
    say(label);
    return true;
  }

  function applyCbmLnfRanDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'cbm_lnf_ran') return false;
    var measures = [];
    if (Array.isArray(draft.measures)) {
      draft.measures.forEach(function (m) {
        var clean = String(m || '').trim().toLowerCase();
        if ((clean === 'lnf' || clean === 'ran') && measures.indexOf(clean) < 0) measures.push(clean);
      });
    }
    var singleMeasure = String(draft.measure || '').trim().toLowerCase();
    if ((singleMeasure === 'lnf' || singleMeasure === 'ran') && measures.indexOf(singleMeasure) < 0) {
      measures.push(singleMeasure);
    }
    var hasLnf = measures.indexOf('lnf') >= 0;
    var hasRan = measures.indexOf('ran') >= 0;
    var targetPreset = hasRan ? 'ras_switch'
      : hasLnf ? 'letters_lower'
      : (String(draft.mode || '').trim().toLowerCase() === 'ran' ? 'ras_switch' : 'letters_lower');

    var cleanMissed = [];
    if (Array.isArray(draft.missedItems)) {
      draft.missedItems.forEach(function (it) {
        var s = String(typeof it === 'string' ? it : (it && (it.item || it.label || it.letter || it.word || '')) || '').replace(/\s+/g, ' ').trim().slice(0, 24);
        if (s && cleanMissed.indexOf(s) < 0 && cleanMissed.length < 24) cleanMissed.push(s);
      });
    }

    var pmPractice = doc.querySelector('input[name="sr-packet-mode"][value="practice"]');
    if (pmPractice) pmPractice.checked = true;
    customItemsSealed = false;
    if (modeSelect) modeSelect.value = targetPreset;
    if (customInput) {
      if (cleanMissed.length >= 2) {
        customInput.value = cleanMissed.join(', ').slice(0, 200);
      } else if (cleanMissed.length === 1) {
        var presetPool = runnerCore && typeof runnerCore.buildPool === 'function' ? runnerCore.buildPool(targetPreset) : [];
        var padded = cleanMissed.slice();
        for (var pi = 0; pi < presetPool.length && padded.length < 4; pi++) {
          var cand = String((presetPool[pi] && (presetPool[pi].display || presetPool[pi].answer)) || '').trim();
          if (cand && padded.indexOf(cand) < 0) padded.push(cand);
        }
        customInput.value = padded.length >= 2 ? padded.join(', ').slice(0, 200) : '';
      } else {
        customInput.value = '';
      }
    }

    var cleanTitle = typeof draft.title === 'string' ? draft.title.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    if (!cleanTitle) {
      cleanTitle = hasLnf && hasRan
        ? 'Letter & Rapid Naming Fluency Practice'
        : hasLnf ? 'Letter Naming Fluency Practice' : 'Rapid Naming Fluency Practice';
    }
    if (titleInput) {
      titleInput.value = cleanTitle;
      titleEdited = true;
    }

    var studentCodes = [];
    if (Array.isArray(draft.studentCodes)) {
      draft.studentCodes.forEach(function (code) {
        var c = String(code || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (c && studentCodes.indexOf(c) < 0 && studentCodes.length < 40) studentCodes.push(c);
      });
    }
    var srBatchEl = $('sr-learners');
    if (studentCodes.length && srBatchEl) {
      srBatchEl.value = studentCodes.join('\n');
      drawBatch();
    }
    var paceSummary = typeof draft.paceSummary === 'string' ? draft.paceSummary.replace(/\s+/g, ' ').trim().slice(0, 200) : '';
    var focusSummary = typeof draft.focusSummary === 'string' ? draft.focusSummary.replace(/\s+/g, ' ').trim().slice(0, 240) : '';
    if (Array.isArray(draft.homeLanguages) && draft.homeLanguages.length) {
      selectedHomeLangs = cleanHomeLanguages(draft.homeLanguages);
      syncStationBilingualUi();
    }
    if (draft.bilingualGlossary && typeof draft.bilingualGlossary === 'object') {
      bilingualGlossary = cleanGlossaryObj(draft.bilingualGlossary);
      syncGlossaryUi();
      if (Object.keys(bilingualGlossary).length && $('station-bilingual-fold')) {
        $('station-bilingual-fold').open = true;
      }
    }

    drawCustomChips();
    choicesChanged();
    syncPacketModeUi();
    drawModeLine();
    markChoices();
    drawSettingsNow();
    savePreferences();
    renderPictureList();
    goTo(1, true);

    var kindLabel = hasLnf && hasRan
      ? 'LNF / RAN fluency follow-up'
      : hasLnf ? 'LNF fluency follow-up' : 'RAN fluency follow-up';
    var parts = [kindLabel + ' ready in Practice mode (' + modeName(targetPreset) + ').'];
    if (studentCodes.length) parts.push('Students: ' + studentCodes.join(', ') + '.');
    if (paceSummary) parts.push('Pace: ' + paceSummary + (/[.!?]$/.test(paceSummary) ? '' : '.'));
    if (focusSummary && (!paceSummary || focusSummary.indexOf(paceSummary) < 0)) {
      parts.push('Focus: ' + focusSummary + (/[.!?]$/.test(focusSummary) ? '' : '.'));
    } else if (focusSummary && !paceSummary) {
      parts.push('Focus: ' + focusSummary + (/[.!?]$/.test(focusSummary) ? '' : '.'));
    }
    var bannerText = parts.join(' ');
    setReopenStatus(bannerText);
    say(bannerText);
    if (draft.openScript === true && packetModeValue() !== 'check') {
      goTo(3, true);
      if ($('sr-more')) $('sr-more').open = true;
      ensurePrintCards().then(function (pc) {
        if (packetModeValue() !== 'check' && pc && typeof pc.openSymbolRunnerDiScript === 'function') {
          pc.openSymbolRunnerDiScript(symbolRunnerDiScriptState());
        }
      }).catch(function () {});
    }
    return true;
  }

  function takeHanded() {
    if (!handoff || !root.location) return Promise.resolve(false);
    var hash = String(root.location.hash || '');
    var draftHash = handoff.DRAFT_HASH || '#import-draft';
    if (hash === draftHash && typeof handoff.takeDraft === 'function') {
      try {
        if (root.history && typeof root.history.replaceState === 'function') {
          root.history.replaceState(null, '', root.location.href.split('#')[0]);
        }
      } catch (_) {}
      return handoff.takeDraft().then(function (draft) {
        if (draft && draft.kind === 'cbm_lnf_ran') {
          return applyCbmLnfRanDraft(draft);
        }
        setReopenStatus('The follow-up draft is not here any more. Choose a set of symbols below.');
        return false;
      }).catch(function () {
        setReopenStatus('This browser could not bring the follow-up draft over. Choose a set of symbols below.');
        return false;
      });
    }
    if (typeof handoff.take !== 'function' || hash !== handoff.HASH) return Promise.resolve(false);
    try {
      if (root.history && typeof root.history.replaceState === 'function') {
        root.history.replaceState(null, '', root.location.href.split('#')[0]);
      }
    } catch (_) {}
    return handoff.take().then(function (file) {
      if (!file) {
        setReopenStatus('The handed-over file is not here any more. Choose it with Open a file I made.');
        return false;
      }
      var text = typeof root.TextDecoder === 'function'
        ? new root.TextDecoder('utf-8').decode(file.bytes)
        : '';
      var wantHandedScript = file.openScript === true;
      return Promise.resolve(applyReopenHtml(text, file.name, file.bytes)).then(function (ok) {
        if (ok && wantHandedScript && packetModeValue() !== 'check') {
          goTo(3, true);
          if ($('sr-more')) $('sr-more').open = true;
          ensurePrintCards().then(function (pc) {
            if (packetModeValue() !== 'check' && pc && typeof pc.openSymbolRunnerDiScript === 'function') {
              pc.openSymbolRunnerDiScript(symbolRunnerDiScriptState());
            }
          }).catch(function () {});
        }
        return ok;
      });
    }).catch(function () {
      setReopenStatus('This browser could not hand the file over. Choose it with Open a file I made.');
      return false;
    });
  }

  // A change after a save: the saved file and preview no longer match the choices.
  function choicesChanged() {
    previewDirty = true;
    preparedBaseHtml = '';
    preparedPreviewHtml = '';
    var after = $('sr-after-save');
    if (after) after.hidden = true;
    if (step === 3) { drawSummary(); drawBatch(); prepareStep3Preview(); }
  }

  function goTo(wanted, quiet) {
    var target = wanted === 2 || wanted === 3 ? wanted : 1;
    step = target;
    [1, 2, 3].forEach(function (n) {
      var section = $('step-' + n);
      if (section) section.hidden = n !== step;
    });
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      var n = Number(tab.getAttribute('data-go'));
      if (n === step) tab.setAttribute('aria-current', 'step'); else tab.removeAttribute('aria-current');
      if (tab.classList) tab.classList.toggle('is-done', n < step);
    });
    var nameEl = $('product-name');
    var productName = nameEl ? String(nameEl.textContent || '').trim() : '';
    doc.title = (productName ? productName + ': ' : '') + 'Make quick-naming practice, step ' + step + ' of 3';
    if (step === 2) startLive(); else stopLive();
    if (step === 3) { drawSummary(); drawBatch(); prepareStep3Preview(); }
    if (!quiet) {
      var heading = $('step-' + step + '-title');
      if (heading && typeof heading.focus === 'function') {
        heading.focus();
        scrollIntoViewRespectingMotion(heading, { block: 'start' });
      }
      announce('Step ' + step + ' of 3.');
    }
  }

  // Every file this page loads, shown under "See the details" (2026-11-17, as on Make Word Sounds practice).
  function listFiles() {
    var files = ['packets-symbol-runner.html'];
    Array.prototype.forEach.call(doc.querySelectorAll('link[href]'), function (link) { files.push(link.getAttribute('href')); });
    Array.prototype.forEach.call(doc.querySelectorAll('script[src]'), function (script) { files.push(script.getAttribute('src')); });
    var text = files.join(', ') + ' (and lame.min.js when making recordings smaller). Recordings: audio_bank/phonemes.json and audio_bank/letters.json; audio_bank/words.json for common sight words.'
      + ' When a word needs it: word_audio_shards/index.json and the small sound files it names. For Try it: ' + TRY_PAGE + ' and packets-try.js.';
    Array.prototype.forEach.call(doc.querySelectorAll('[data-show-files]'), function (node) { node.textContent = text; });
  }

  function bindEvents() {
    if (modeSelect) {
      modeSelect.addEventListener('change', function () {
        if (modeSelect.value !== 'custom') customItemsSealed = false;
        if (modeSelect.value !== 'custom' && customInput && customInput.value) customInput.value = '';
        drawModeLine();
        syncAutoTitle(false);
        savePreferences();
        renderPictureList();
        autoFillPictures(true);
        if (modeSelect.value === 'sight_words') ensurePoolWordAudio(currentPool(), 'sight_words', false);
        announce('Selected symbol set: ' + (modeName(modeSelect.value) || modeSelect.value) + '.');
      });
    }
    if (customInput) {
      mountQuickSymbolBar();
      customInput.addEventListener('input', function () {
        if (customInput.value.trim()) customItemsSealed = false;
        if (customInput.value.trim() && modeSelect && modeSelect.value !== 'custom') {
          modeSelect.value = 'custom';
          drawModeLine();
        }
        if (activeSecondaryPreset && (!SR_SECONDARY_MATH_PRESETS[activeSecondaryPreset] || customInput.value.trim() !== SR_SECONDARY_MATH_PRESETS[activeSecondaryPreset].items)) {
          activeSecondaryPreset = '';
        }
        drawCustomChips();
        syncMathTeachLiveLink();
        syncAutoTitle(false);
      });
      customInput.addEventListener('change', function () {
        if (activeSecondaryPreset && (!SR_SECONDARY_MATH_PRESETS[activeSecondaryPreset] || customInput.value.trim() !== SR_SECONDARY_MATH_PRESETS[activeSecondaryPreset].items)) {
          activeSecondaryPreset = '';
        }
        if (customInput.value.trim() && modeSelect && modeSelect.value !== 'custom') {
          modeSelect.value = 'custom';
          drawModeLine();
        }
        drawCustomChips();
        syncMathTeachLiveLink();
        syncAutoTitle(false);
        savePreferences();
        loadMyWordsPictures().then(function () {
          renderPictureList();
          startLive();
          syncMissingAudioLink();
        });
      });
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-sr-math-preset]'), function (btn) {
      btn.addEventListener('click', function () {
        applySecondaryMathPreset(btn.getAttribute('data-sr-math-preset'));
      });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-sr-lit-preset]'), function (btn) {
      btn.addEventListener('click', function () {
        applyLiteracyPreset(btn.getAttribute('data-sr-lit-preset'));
      });
    });
    if (titleInput) {
      titleInput.addEventListener('input', function () {
        titleEdited = !!titleInput.value.trim();
      });
      titleInput.addEventListener('blur', function () {
        if (!titleInput.value.trim()) syncAutoTitle(true);
      });
    }
    doc.querySelectorAll('input[name="sr-control"], input[name="sr-view"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        savePreferences();
        startLive();
      });
    });
    doc.querySelectorAll('input[name="sr-packet-mode"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        syncPacketModeUi();
        syncAutoTitle(false);
        savePreferences();
      });
    });
    if (untimedCheck) untimedCheck.addEventListener('change', savePreferences);
    if (includeAudioCheck) includeAudioCheck.addEventListener('change', function () { savePreferences(); syncMissingAudioLink(); });
    if (audioModeSelect) {
      audioModeSelect.addEventListener('change', function () {
        if (activeRunner && typeof activeRunner.setAudioMode === 'function') {
          activeRunner.setAudioMode(audioModeValue());
        }
        savePreferences();
      });
    }
    if (rehearsalCheck) {
      rehearsalCheck.addEventListener('change', function () {
        if (rehearsalBox) rehearsalBox.hidden = !rehearsalCheck.checked || packetModeValue() === 'check';
        savePreferences();
        startLive();
      });
    }
    if (hcCheck) hcCheck.addEventListener('change', function () { savePreferences(); startLive(); });
    if (startLiveBtn) startLiveBtn.addEventListener('click', startLive);
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      tab.addEventListener('click', function () { goTo(Number(tab.getAttribute('data-go'))); });
    });
    [['sr-next-1', 2], ['sr-back-2', 1], ['sr-next-2', 3], ['sr-back-3', 2], ['sr-fix-choices', 1]].forEach(function (pair) {
      var btn = $(pair[0]);
      if (btn) btn.addEventListener('click', function () { goTo(pair[1]); });
    });
    doc.addEventListener('change', function (ev) {
      var t = ev && ev.target;
      if (t && t.tagName === 'INPUT' && (t.type === 'radio' || t.type === 'checkbox')) markChoices();
      if (t !== learnersInput && t !== wsFontSelect && t !== wsPageSizeSelect) choicesChanged();
    });
    [customInput, knownInput, teacherCodeInput, titleInput].forEach(function (input) {
      if (input) input.addEventListener('input', choicesChanged);
    });
    if ($('sr-code-show') && teacherCodeInput) {
      $('sr-code-show').addEventListener('click', function () {
        var shown = teacherCodeInput.type === 'text';
        teacherCodeInput.type = shown ? 'password' : 'text';
        this.setAttribute('aria-pressed', String(!shown));
        this.textContent = shown ? 'Show' : 'Hide';
        this.setAttribute('aria-label', shown ? 'Show the teacher code' : 'Hide the teacher code');
      });
    }
    if (learnersInput) learnersInput.addEventListener('input', function () { setBatchProblem(''); applySinglePreviewCode(); drawBatch(); });
    if ($('sr-batch-make')) $('sr-batch-make').addEventListener('click', saveBatchZip);
    if ($('sr-batch-load') && $('sr-batch-file')) {
      if (window.AlloPacketHandoff && window.AlloPacketHandoff.mountClassList) {
        window.AlloPacketHandoff.mountClassList(learnersInput, $('sr-batch-load').parentNode);
      }
      $('sr-batch-load').addEventListener('click', function () { $('sr-batch-file').value = ''; $('sr-batch-file').click(); });
      $('sr-batch-file').addEventListener('change', function () {
        var file = this.files && this.files[0];
        this.value = '';
        loadRosterFile(file);
      });
    }
    if (autoPicsBtn) autoPicsBtn.addEventListener('click', function () { autoFillPictures(false); });
    if (picFileEl) {
      picFileEl.addEventListener('change', function () {
        var file = picFileEl.files && picFileEl.files[0];
        var target = importTargetAnswer;
        if (!file || !target) return;
        var readerPromise = (myWords && typeof myWords.resizeToDataUri === 'function' && typeof file.slice === 'function')
          ? myWords.resizeToDataUri(file).catch(function (err) {
            if (err && (err.code === 'not_a_picture' || err.code === 'picture_too_big')) throw err;
            return readFileAsDataUri(file);
          })
          : readFileAsDataUri(file);
        readerPromise.then(function (uri) {
          pictures[target] = {
            src: uri,
            alt: target,
            credit: "The teacher's own picture.",
            set: 'custom',
            fromMyWords: true,
          };
          var persist = myWords && typeof myWords.putMedia === 'function'
            ? myWords.putMedia(target, { picture: { dataUri: uri, credit: { own: true } } }).catch(function () {})
            : Promise.resolve();
          return persist.then(function () {
            renderPictureList();
            startLive();
            choicesChanged();
            say('Updated cue picture for "' + target + '".');
          });
        }).catch(function (err) {
          say((err && err.message) || 'Could not read image.');
        });
      });
    }
    if (saveHtmlBtn) saveHtmlBtn.addEventListener('click', exportPracticePacket);
    if (tryPacketBtn) tryPacketBtn.addEventListener('click', previewPacket);
    if (savePptxBtn) savePptxBtn.addEventListener('click', exportPptxSlides);
    if (saveRanGridBtn) saveRanGridBtn.addEventListener('click', function () { exportRanGrid(); });
    if (saveFlashcardsBtn) saveFlashcardsBtn.addEventListener('click', function () { exportSymbolFlashcards(); });
    if (saveCccBtn) saveCccBtn.addEventListener('click', function () { exportCccSheet(); });
    if (saveDocxBtn) saveDocxBtn.addEventListener('click', function () { exportSymbolRunnerDocx(); });
    if (downloadBundleBtn) downloadBundleBtn.addEventListener('click', function () { downloadClassroomBundle(); });
    if (diScriptBtn) {
      diScriptBtn.addEventListener('click', function () {
        if (packetModeValue() === 'check') return;
        ensurePrintCards().then(function (pc) {
          if (pc && typeof pc.openSymbolRunnerDiScript === 'function') pc.openSymbolRunnerDiScript(symbolRunnerDiScriptState());
        }).catch(function () {
          say('Could not open the Teacher script on this browser.');
        });
      });
    }
    if (wsFontSelect) wsFontSelect.addEventListener('change', savePreferences);
    if (wsPageSizeSelect) wsPageSizeSelect.addEventListener('change', savePreferences);
    if (stationModeCheck) {
      stationModeCheck.addEventListener('change', function () {
        syncStationBilingualUi();
        savePreferences();
      });
    }
    if (glossaryInput) {
      glossaryInput.addEventListener('input', function () {
        bilingualGlossary = parseGlossaryText(glossaryInput.value);
        savePreferences();
        choicesChanged();
      });
    }
    if (loadStarterGlossBtn) {
      loadStarterGlossBtn.addEventListener('click', function () {
        var curMode = modeSelect ? modeSelect.value : 'confusable_letters';
        bilingualGlossary = cleanGlossaryObj(starterGlossaryForMode(curMode));
        if (!selectedHomeLangs.length) selectedHomeLangs = ['es', 'ar'];
        syncStationBilingualUi();
        syncGlossaryUi();
        savePreferences();
        choicesChanged();
        say('Loaded ' + Object.keys(bilingualGlossary).length + ' starter glossary terms.');
      });
    }
    if (openPeBtn) openPeBtn.addEventListener('click', openInPresentExport);
    function readReopenFile(file) {
      if (!file) return;
      var _h = root && root.AlloPacketStudioHelpers;
      if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_REOPEN_BYTES) : file.size > MAX_REOPEN_BYTES) {
        setReopenStatus('This file is too large to be a file made here.');
        return;
      }
      if (typeof file.arrayBuffer === 'function') {
        file.arrayBuffer().then(function (buf) {
          var text = typeof root.TextDecoder === 'function' ? new root.TextDecoder('utf-8').decode(buf) : '';
          applyReopenHtml(text, file.name);
        }, function () { setReopenStatus('This browser could not read that file.'); });
        return;
      }
      if (typeof root.FileReader !== 'function') {
        setReopenStatus('This browser cannot read local files here.');
        return;
      }
      var reader = new root.FileReader();
      reader.onload = function () { applyReopenHtml(String(reader.result || ''), file.name); };
      reader.onerror = function () { setReopenStatus('This browser could not read that file.'); };
      reader.readAsText(file);
    }
    if (reopenBtn && reopenFile) {
      reopenBtn.addEventListener('click', function () {
        reopenFile.value = '';
        reopenFile.click();
      });
      reopenFile.addEventListener('change', function () {
        var file = reopenFile.files && reopenFile.files[0];
        readReopenFile(file);
      });
    }
    if ($('reopen-close')) {
      $('reopen-close').addEventListener('click', function () {
        setReopenStatus('');
        if (reopenBtn && typeof reopenBtn.focus === 'function') reopenBtn.focus();
      });
    }
    var dropHost = doc.querySelector('main') || doc.body;
    var reopenWrap = $('reopen');
    if (dropHost && reopenWrap) {
      var hasFiles = function (e) {
        if (!e || !e.dataTransfer) return false;
        if (e.dataTransfer.files && e.dataTransfer.files.length) return true;
        return !!(e.dataTransfer.types && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0);
      };
      dropHost.addEventListener('dragover', function (e) { if (!hasFiles(e)) return; e.preventDefault(); reopenWrap.classList.add('is-dropping'); });
      dropHost.addEventListener('dragleave', function (e) { if (!e.relatedTarget || !dropHost.contains(e.relatedTarget)) reopenWrap.classList.remove('is-dropping'); });
      dropHost.addEventListener('drop', function (e) {
        reopenWrap.classList.remove('is-dropping');
        if (!hasFiles(e)) return;
        var file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (!file) return;
        e.preventDefault();
        readReopenFile(file);
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        try {
          root.localStorage.removeItem(STORAGE_KEY);
        draftCues = Object.create(null);
        if (runnerDraft) runnerDraft.forget();
          if (modeSelect) modeSelect.value = 'confusable_letters';
          if (customInput) customInput.value = '';
          if (knownInput) knownInput.value = '';
          if (teacherCodeInput) teacherCodeInput.value = '';
          if (learnersInput) learnersInput.value = '';
          var defCtrl = doc.querySelector('input[name="sr-control"][value="direct"]');
          if (defCtrl) defCtrl.checked = true;
          var defView = doc.querySelector('input[name="sr-view"][value="3d"]');
          if (defView) defView.checked = true;
          var defMode = doc.querySelector('input[name="sr-packet-mode"][value="practice"]');
          if (defMode) defMode.checked = true;
          if (untimedCheck) untimedCheck.checked = false;
          if (rehearsalCheck) rehearsalCheck.checked = false;
          if (includeAudioCheck) includeAudioCheck.checked = true;
          if (audioModeSelect) audioModeSelect.value = 'auto';
          if (hcCheck) hcCheck.checked = false;
          if (wsFontSelect) wsFontSelect.value = 'arial';
          if (wsPageSizeSelect) wsPageSizeSelect.value = 'letter';
          if (stationModeCheck) stationModeCheck.checked = false;
          selectedHomeLangs = [];
          bilingualGlossary = {};
          syncStationBilingualUi();
          syncGlossaryUi();
          pictures = Object.create(null);
          titleEdited = false;
          syncPacketModeUi();
          drawModeLine();
          syncAutoTitle(true);
          setReopenStatus('');
          markChoices();
          renderPictureList();
          drawBatch();
          drawSettingsNow();
          choicesChanged();
          if (step === 2) startLive();
          if (clearStatusEl) clearStatusEl.textContent = 'Done. This browser no longer keeps your choices.';
        } catch (_) {
          if (clearStatusEl) clearStatusEl.textContent = 'Browser storage could not be cleared here.';
        }
      });
    }
  }

  function readSharedUdlDefaults() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(SHARED_UDL_KEY);
      if (!raw) return null;
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      var out = {};
      var rawFont = parsed.fontFamily != null ? parsed.fontFamily : parsed.font;
      if (typeof rawFont === 'string' && rawFont.trim()) out.fontFamily = normalizePrintFont(rawFont);
      if (typeof parsed.pageSize === 'string' && parsed.pageSize.trim()) out.pageSize = normalizePageSize(parsed.pageSize);
      var rawLang = parsed.bilingualLang != null ? parsed.bilingualLang
        : (Array.isArray(parsed.homeLanguages) && parsed.homeLanguages.length ? parsed.homeLanguages[0] : '');
      var code = String(rawLang || '').trim().toLowerCase().slice(0, 8);
      if (code.indexOf('-') > 0) code = code.split('-')[0];
      if (SUPPORTED_HOME_LANGS.indexOf(code) >= 0) out.bilingualLang = code;
      return out;
    } catch (_) {
      return null;
    }
  }

  function applySharedUdlDefaults() {
    var shared = readSharedUdlDefaults();
    if (!shared) return;
    if (shared.fontFamily && wsFontSelect) wsFontSelect.value = shared.fontFamily;
    if (shared.pageSize && wsPageSizeSelect) wsPageSizeSelect.value = shared.pageSize;
    if (shared.bilingualLang) selectedHomeLangs = [shared.bilingualLang];
  }

  function restorePreferences() {
    try {
      var raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        applySharedUdlDefaults();
        return;
      }
      var saved = safeJsonParse(raw);
      if (!saved || typeof saved !== 'object') {
        applySharedUdlDefaults();
        return;
      }
      if (typeof saved.mode === 'string' && modeSelect) modeSelect.value = saved.mode;
      if (saved.control === 'direct' || saved.control === 'lockon') {
        var cr = doc.querySelector('input[name="sr-control"][value="' + saved.control + '"]');
        if (cr) cr.checked = true;
      }
      if (saved.viewMode === '3d' || saved.viewMode === '2d' || saved.viewMode === 'grid') {
        var vr = doc.querySelector('input[name="sr-view"][value="' + saved.viewMode + '"]');
        if (vr) vr.checked = true;
      }
      if (saved.packetMode === 'practice' || saved.packetMode === 'check') {
        var pmr = doc.querySelector('input[name="sr-packet-mode"][value="' + saved.packetMode + '"]');
        if (pmr) pmr.checked = true;
      }
      if (untimedCheck && saved && typeof saved.untimed === 'boolean') {
        untimedCheck.checked = saved.untimed;
      }
      if (teacherCodeInput) teacherCodeInput.value = '';
      if (rehearsalCheck) {
        rehearsalCheck.checked = !!saved.rehearsal;
        if (rehearsalBox) rehearsalBox.hidden = !rehearsalCheck.checked;
      }
      if (includeAudioCheck && saved && typeof saved.includeAudio === 'boolean') {
        includeAudioCheck.checked = saved.includeAudio;
      }
      if (audioModeSelect && saved && (saved.audioMode === 'auto' || saved.audioMode === 'name' || saved.audioMode === 'sound')) {
        audioModeSelect.value = saved.audioMode;
      }
      if (hcCheck) hcCheck.checked = !!saved.highContrast;
      if (saved && saved.title && titleInput) {
        titleInput.value = saved.title;
        titleEdited = String(saved.title).trim() !== '' && String(saved.title).trim() !== 'Symbol Runner Practice';
      }
      if (wsFontSelect && saved && typeof saved.wsFont === 'string') {
        wsFontSelect.value = normalizePrintFont(saved.wsFont);
      }
      if (wsPageSizeSelect && saved && typeof saved.wsPageSize === 'string') {
        wsPageSizeSelect.value = normalizePageSize(saved.wsPageSize);
      }
      if (stationModeCheck && saved && typeof saved.stationMode === 'boolean') {
        stationModeCheck.checked = saved.stationMode;
      }
      if (saved && Array.isArray(saved.homeLanguages)) {
        selectedHomeLangs = cleanHomeLanguages(saved.homeLanguages);
      }
      if (saved && saved.bilingualGlossary && typeof saved.bilingualGlossary === 'object') {
        bilingualGlossary = cleanGlossaryObj(saved.bilingualGlossary);
      }
      syncGlossaryUi();
    } catch (_) {}
  }

  function parseSrHashParts(rawHash) {
    var h = String(rawHash || '');
    var out = { kind: '', rehearse: '', mode: '', symbols: '', script: false };
    if (!h || h.charAt(0) !== '#') return out;
    h.slice(1).split('&').forEach(function (part) {
      var trimmed = String(part || '').trim();
      if (!trimmed) return;
      var low = trimmed.toLowerCase();
      if (low === 'check-mode') { out.kind = 'check'; return; }
      if (low === 'practice-mode') { if (out.kind !== 'check') out.kind = 'practice'; return; }
      var eq = trimmed.indexOf('=');
      if (eq <= 0) return;
      var k = trimmed.slice(0, eq).trim().toLowerCase();
      var v = trimmed.slice(eq + 1);
      if (k === 'rehearse' && !out.rehearse) out.rehearse = v;
      else if (k === 'mode' && !out.mode) out.mode = v;
      else if (k === 'symbols' && !out.symbols) out.symbols = v;
      else if (k === 'script' && String(v).trim() === '1') out.script = true;
    });
    return out;
  }

  function applyRehearseHash() {
    var hash = root.location ? String(root.location.hash || '') : '';
    var parts = parseSrHashParts(hash);
    if (!parts.rehearse) return false;
    var isCheck = parts.kind === 'check';
    var wantScript = parts.script && !isCheck;
    var raw = '';
    var sliced = parts.rehearse.slice(0, 4000);
    try { raw = decodeURIComponent(sliced); } catch (_) { raw = sliced; }
    var seen = Object.create(null);
    var missed = [];
    raw.split(/[,;\s]+/).forEach(function (tok) {
      var clean = String(tok || '').trim();
      if (!clean || !/^[A-Za-z0-9]+$/.test(clean) || clean.length > 16) return;
      var k = clean.toLowerCase();
      if (seen[k] || missed.length >= 8) return;
      seen[k] = true;
      missed.push(clean);
    });
    if (!missed.length) return false;
    var allNums = missed.every(function (s) { return /^[0-9]+$/.test(s); });
    var anchorCandidates = allNums ? ['1', '2', '5', '10', '3', '4', '6', '7'] : ['s', 'm', 't', 'a', 'p', 'n', 'r', 'l'];
    var needAnchors = Math.max(3, 6 - missed.length);
    var anchors = anchorCandidates.filter(function (c) { return !seen[c.toLowerCase()]; }).slice(0, needAnchors);
    if (modeSelect) modeSelect.value = 'custom';
    if (customInput) customInput.value = missed.concat(anchors).join(', ');
    if (knownInput) knownInput.value = anchors.join(', ');
    var pmTarget = doc.querySelector('input[name="sr-packet-mode"][value="' + (isCheck ? 'check' : 'practice') + '"]');
    if (pmTarget) pmTarget.checked = true;
    if (rehearsalCheck) rehearsalCheck.checked = !isCheck;
    drawCustomChips();
    choicesChanged();
    syncPacketModeUi();
    drawModeLine();
    syncAutoTitle(false);
    savePreferences();
    renderPictureList();
    try {
      if (root.history && typeof root.history.replaceState === 'function' && root.location) {
        root.history.replaceState(null, '', (root.location.pathname || '') + (root.location.search || ''));
      }
    } catch (_) {}
    if (wantScript) {
      goTo(3, true);
      if ($('sr-more')) $('sr-more').open = true;
      say('Loaded ' + missed.length + ' missed symbols for Rehearsal with known facts and opened the Teacher script.');
      ensurePrintCards().then(function (pc) {
        if (packetModeValue() !== 'check' && pc && typeof pc.openSymbolRunnerDiScript === 'function') {
          pc.openSymbolRunnerDiScript(symbolRunnerDiScriptState());
        }
      }).catch(function () {});
    } else {
      goTo(2, true);
      say('Loaded ' + missed.length + ' missed symbols for Rehearsal with known facts. They are in step 1, under My own list.');
    }
    return true;
  }

  function applyModeHash() {
    if (!modeSelect) return false;
    var hash = root.location ? String(root.location.hash || '') : '';
    var parts = parseSrHashParts(hash);
    if (!parts.mode || !/^[a-z0-9_]+$/i.test(parts.mode)) return false;
    var targetMode = parts.mode.toLowerCase();
    var isCheck = parts.kind === 'check';
    var wantScript = parts.script && !isCheck;
    var hasOption = Array.prototype.some.call(modeSelect.options || [], function (opt) {
      return opt && opt.value === targetMode;
    });
    if (!hasOption) return false;
    try {
      if (root.history && typeof root.history.replaceState === 'function' && root.location) {
        root.history.replaceState(null, '', (root.location.pathname || '') + (root.location.search || ''));
      }
    } catch (_) {}
    modeSelect.value = targetMode;
    if (customInput) customInput.value = '';
    var pmTarget = doc.querySelector('input[name="sr-packet-mode"][value="' + (isCheck ? 'check' : 'practice') + '"]');
    if (pmTarget) pmTarget.checked = true;
    syncPacketModeUi();
    savePreferences();
    drawModeLine();
    syncAutoTitle(false);
    renderPictureList();
    if (wantScript) {
      goTo(3, true);
      if ($('sr-more')) $('sr-more').open = true;
      say('Loaded "' + modeName(targetMode) + '" in Practice mode. Your Teacher script button is open under More things to make.');
      ensurePrintCards().then(function (pc) {
        if (packetModeValue() !== 'check' && pc && typeof pc.openSymbolRunnerDiScript === 'function') {
          pc.openSymbolRunnerDiScript(symbolRunnerDiScriptState());
        }
      }).catch(function () {});
    } else {
      goTo(1, true);
      say('Loaded "' + modeName(targetMode) + '" for ' + (isCheck ? 'check.' : 'practice.'));
    }
    if (targetMode === 'sight_words') loadWordAudio();
    return true;
  }

  function applyScriptHash() {
    var hash = root.location ? String(root.location.hash || '') : '';
    var parts = parseSrHashParts(hash);
    if (!parts.script || parts.kind === 'check') return false;
    try {
      if (root.history && typeof root.history.replaceState === 'function' && root.location) {
        root.history.replaceState(null, '', (root.location.pathname || '') + (root.location.search || ''));
      }
    } catch (_) {}
    var pmPractice = doc.querySelector('input[name="sr-packet-mode"][value="practice"]');
    if (pmPractice) pmPractice.checked = true;
    syncPacketModeUi();
    savePreferences();
    drawModeLine();
    syncAutoTitle(false);
    goTo(3, true);
    if ($('sr-more')) $('sr-more').open = true;
    say('Opened Practice mode with the Teacher script.');
    ensurePrintCards().then(function (pc) {
      if (packetModeValue() !== 'check' && pc && typeof pc.openSymbolRunnerDiScript === 'function') {
        pc.openSymbolRunnerDiScript(symbolRunnerDiScriptState());
      }
    }).catch(function () {});
    return true;
  }

  function applySymbolsHash() {
    var hash = root.location ? String(root.location.hash || '') : '';
    var parts = parseSrHashParts(hash);
    if (!parts.symbols) return false;
    var isCheck = parts.kind === 'check';
    var wantScript = parts.script && !isCheck;
    var raw = '';
    var sliced = parts.symbols.slice(0, 4000);
    try { raw = decodeURIComponent(sliced); } catch (_) { raw = sliced; }
    var seen = Object.create(null);
    var items = [];
    raw.split(/[,;\s]+/).forEach(function (tok) {
      var clean = String(tok || '').trim();
      if (!/^[A-Za-z0-9]{1,20}$/.test(clean)) return;
      var k = clean.toLowerCase();
      if (seen[k] || items.length >= 40) return;
      seen[k] = true;
      items.push(clean);
    });
    if (items.length < 2) return false;
    try {
      if (root.history && typeof root.history.replaceState === 'function' && root.location) {
        root.history.replaceState(null, '', (root.location.pathname || '') + (root.location.search || ''));
      }
    } catch (_) {}
    if (modeSelect) modeSelect.value = 'custom';
    if (customInput) customInput.value = items.join(', ');
    if (rehearsalCheck) rehearsalCheck.checked = false;
    var pmTarget = doc.querySelector('input[name="sr-packet-mode"][value="' + (isCheck ? 'check' : 'practice') + '"]');
    if (pmTarget) pmTarget.checked = true;
    drawCustomChips();
    choicesChanged();
    syncPacketModeUi();
    drawModeLine();
    syncAutoTitle(false);
    savePreferences();
    renderPictureList();
    if (wantScript) {
      goTo(3, true);
      if ($('sr-more')) $('sr-more').open = true;
      say('Loaded ' + items.length + ' items into quick-naming practice and opened the Teacher script.');
      ensurePrintCards().then(function (pc) {
        if (packetModeValue() !== 'check' && pc && typeof pc.openSymbolRunnerDiScript === 'function') {
          pc.openSymbolRunnerDiScript(symbolRunnerDiScriptState());
        }
      }).catch(function () {});
    } else {
      goTo(1, true);
      say('Loaded ' + items.length + ' items into quick-naming practice. They are in step 1, under My own list.');
    }
    return true;
  }

  restorePreferences();
  setupRunnerDraft();
  mountStationBilingualUi();
  syncPacketModeUi();
  drawModeLine();
  listFiles();
  if (loader && loader.DEFAULT_LABELS && loader.DEFAULT_LABELS.save_csv && $('sr-csv-label')) {
    $('sr-csv-label').textContent = String(loader.DEFAULT_LABELS.save_csv);
  }
  if (loader && loader.DEFAULT_LABELS && loader.DEFAULT_LABELS.save_work && $('sr-work-label')) {
    $('sr-work-label').textContent = String(loader.DEFAULT_LABELS.save_work);
  }
  bindEvents();
  drawSetChooser();
  ensureSrA11yStatus();
  mountCvdToggle();
  doc.addEventListener('keydown', function (ev) {
    if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var tgt = ev.target;
    var tag = tgt && tgt.tagName ? String(tgt.tagName).toUpperCase() : '';
    var k = String(ev.key || '').toLowerCase();
    if (k === 'escape') {
      var noteBox = $('reopen-note');
      if (noteBox && !noteBox.hidden) {
        ev.preventDefault();
        noteBox.hidden = true;
        if ($('sr-reopen-btn') && typeof $('sr-reopen-btn').focus === 'function') { try { $('sr-reopen-btn').focus(); } catch (_) {} }
        announce('Closed file note.');
        return;
      }
      var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || doc.querySelector('details[open]');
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
      var btn = $('sr-cvd-toggle');
      if (btn) { ev.preventDefault(); btn.click(); }
    }
  });
  // Step 2's "More options" fold (named Settings until 2026-11-23) says on its top line what the settings are now.
  function drawSettingsNow() {
    var nowEl = doc.getElementById('sr-more-2-now');
    if (!nowEl) return;
    var pick = function (sel) { var el = doc.querySelector(sel); return el || null; };
    var check = pick('input[name="sr-packet-mode"][value="check"]');
    var lock = pick('input[name="sr-control"][value="lockon"]');
    var parts = [lock && lock.checked ? 'Point at the card first' : 'Answer right away'];
    if (check && check.checked) {
      var untimed = pick('#sr-untimed'), code = pick('#sr-teacher-code');
      parts.push(untimed && untimed.checked ? 'no clock' : '60-second clock');
      if (code && String(code.value || '').length >= 4) parts.push('teacher code set');
    } else {
      var rehearse = pick('#sr-rehearsal'), audio = pick('#sr-include-audio');
      if (rehearse && rehearse.checked) parts.push('rehearsal with known symbols');
      parts.push(audio && !audio.checked ? 'no sounds in the file' : 'sounds in the file');
    }
    if (!(check && check.checked)) {
      var pics = doc.querySelectorAll('#sr-pic-list img').length;
      if (pics) parts.push(pics === 1 ? '1 picture' : pics + ' pictures');
    }
    nowEl.textContent = parts.join(' · ');
  }
  doc.addEventListener('change', drawSettingsNow);
  doc.addEventListener('input', drawSettingsNow);
  drawSettingsNow();
  // "#check-mode" / "#practice-mode" (the front door's cards) start on that kind of file, whatever was remembered.
  (function applyKindHash() {
    var hash = root.location ? String(root.location.hash || '') : '';
    var parts = parseSrHashParts(hash);
    if (!parts.kind || parts.rehearse || parts.mode || parts.symbols) return;
    if (parts.kind === 'practice' && parts.script) return;
    var radio = doc.querySelector('input[name="sr-packet-mode"][value="' + parts.kind + '"]');
    if (!radio) return;
    try { if (root.history && typeof root.history.replaceState === 'function') root.history.replaceState(null, '', (root.location.pathname || '') + (root.location.search || '')); } catch (_) {}
    radio.checked = true;
    syncPacketModeUi();
    syncAutoTitle(false);
    savePreferences();
    drawSettingsNow();
  })();
  var autoQrCtrl = null;
  var srQrAnchor = $('sr-batch') || $('sr-batch-fold') || ($('sr-learners') && $('sr-learners').closest('details')) || null;
  if (srQrAnchor && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.mountStep3AutoQrToggle === 'function') {
    autoQrCtrl = root.AlloPacketHandoff.mountStep3AutoQrToggle(srQrAnchor, {
      onChange: function () { if (typeof choicesChanged === 'function') choicesChanged(); },
    });
  }
  var initializedFromHash = applyRehearseHash() || applyModeHash() || applySymbolsHash() || applyScriptHash();
  function formatSrExaminerDirections() {
    var checkRadio = doc.querySelector('input[name="sr-packet-mode"][value="check"]');
    var isCheck = !!(checkRadio && checkRadio.checked);
    var untimedEl = $('sr-untimed');
    var isUntimed = !!(untimedEl && untimedEl.checked);
    var lockRadio = doc.querySelector('input[name="sr-control"][value="lockon"]');
    var controlLabel = lockRadio && lockRadio.checked ? 'Point at the card first' : 'Answer right away';
    var titleEl = $('sr-title');
    var title = String((titleEl && titleEl.value) || 'Symbol Runner').trim();
    var timing = isCheck
      ? (isUntimed ? 'Untimed accommodation (no countdown clock)' : '60-second timed check')
      : 'Untimed practice mode';
    var lines = [];
    lines.push('Quick naming \u2014 Examiner Directions (' + title + ')');
    lines.push('Mode: ' + (isCheck ? 'Fluency check' : 'Practice') + ' \u00b7 Timing: ' + timing + ' \u00b7 Controls: ' + controlLabel);
    lines.push('Say to student: "Look carefully at each symbol and choose the match steadily.' + (isCheck && !isUntimed ? ' Keep going at a comfortable pace until the 60-second timer finishes.' : ' Take your time and do your best.') + '"');
    lines.push('Scoring guide: Tracks accuracy and items per minute locally. Informal classroom check generated offline without AI.');
    return lines.join('\n');
  }
  function mountSrDirectionsCopy() {
    var saveBtn = $('sr-save-html');
    if (!saveBtn || !saveBtn.parentNode || $('sr-copy-directions')) return;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = 'sr-copy-directions';
    btn.className = 'btn btn-text';
    btn.textContent = 'Copy examiner directions';
    btn.setAttribute('data-copy-examiner-directions', '1');
    btn.addEventListener('click', function () {
      var text = formatSrExaminerDirections();
      var onCopied = function () {
        btn.textContent = 'Copied';
        root.setTimeout(function () { btn.textContent = 'Copy examiner directions'; }, 2000);
        if ($('sr-status')) $('sr-status').textContent = 'Copied examiner directions to clipboard.';
      };
      var execFallback = function () {
        var prevFocus = doc && doc.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (doc.body && typeof doc.execCommand === 'function') {
            ta = doc.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            doc.body.appendChild(ta); ta.focus(); ta.select();
            ok = doc.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onCopied(); return; }
        if ($('sr-status')) $('sr-status').textContent = 'Could not copy examiner directions on this browser.';
      };
      var _h = root && root.AlloPacketStudioHelpers;
      if (_h && typeof _h.copyTextSafe === 'function') {
        _h.copyTextSafe(text, doc, root, { onOk: onCopied, onFail: function () { if ($('sr-status')) $('sr-status').textContent = 'Could not copy examiner directions on this browser.'; } });
        return;
      }
      try {
        if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
          root.navigator.clipboard.writeText(text).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    });
    saveBtn.parentNode.appendChild(btn);
  }
  mountSrDirectionsCopy();
  syncAutoTitle(false);
  if (!initializedFromHash) {
    renderPictureList();
    goTo(1, true);
  }
  loadPhonemeAudio();
  loadLetterAudio();
  if (myWords && typeof myWords.onChange === 'function') {
    myWords.onChange(function (change) {
      if (!change || !change.here) {
        lastMyMediaSig = '';
        loadMyWordsPictures().then(function () { renderPictureList(); startLive(); choicesChanged(); });
      }
    });
  }
  takeHanded().then(function (opened) {
    if (!opened) autoFillPictures(true);
  });

  if (typeof root.addEventListener === 'function') {
    root.addEventListener('pagehide', function () {
      if (previewBlobUrl && root.URL && typeof root.URL.revokeObjectURL === 'function') {
        try { root.URL.revokeObjectURL(previewBlobUrl); } catch (_) {}
        previewBlobUrl = '';
      }
      if (previewSession && typeof previewSession.stop === 'function') {
        try { previewSession.stop(); } catch (_) {}
      }
      previewSession = null;
    });
  }

  root.AlloPacketsSymbolRunner = {
    WS_PRINT_FONTS: WS_PRINT_FONTS,
    SR_SECONDARY_MATH_PRESETS: SR_SECONDARY_MATH_PRESETS,
    applySecondaryMathPreset: applySecondaryMathPreset,
    getPrintOpts: getPrintOpts,
    buildPrintableRanHtml: buildPrintableRanHtml,
    buildPrintableCardsHtml: buildPrintableCardsHtml,
    buildPrintableCccHtml: buildPrintableCccHtml,
    buildSymbolRunnerDocxPayload: buildSymbolRunnerDocxPayload,
    startLive: startLive,
    autoFillPictures: autoFillPictures,
    exportPracticePacket: exportPracticePacket,
    previewPacket: previewPacket,
    exportPptxSlides: exportPptxSlides,
    exportRanGrid: exportRanGrid,
    exportSymbolFlashcards: exportSymbolFlashcards,
    exportCccSheet: exportCccSheet,
    exportSymbolRunnerDocx: exportSymbolRunnerDocx,
    downloadClassroomBundle: downloadClassroomBundle,
    symbolRunnerDiScriptState: symbolRunnerDiScriptState,
    openInPresentExport: openInPresentExport,
    reopenFromText: applyReopenHtml,
    takeHanded: takeHanded,
    applyDraft: applyCbmLnfRanDraft,
    applyRehearseHash: applyRehearseHash,
    applyModeHash: applyModeHash,
    applySymbolsHash: applySymbolsHash,
    getPictures: function () { return pictures; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
