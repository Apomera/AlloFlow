// "Make a read-along" (packets-read-along.html): a passage becomes one file that reads it aloud, one sentence at
// a time, with the sentence highlighted — or a reading file with Syllables and Reading tools without recordings.
// One of the two Packets pages that use the AI voice, and only after the teacher asks.
//
// It builds nothing of its own:
//   - the computer voice is started and its sound is taken by packets_voice_engine.js, which runs the app's own loader
//     and the app's own MP3 encoder (shared with Make recordings with a computer voice);
//   - optional teacher microphone recording runs only when Record is pressed on a sentence, trims silence, and uses the
//     same MP3 encoder (with WAV fallback) inside this browser tab;
//   - the passage is split and the file is made (and read back on reopen) by packet_read_along_builder.js, through the
//     engine every other student file uses (word_sounds_take_home_loader.js, its read_along activity);
//   - the syllable breaks for the file's Syllables button are looked up in the app's own English syllable table
//     (syllable_table_en.js), and only the breaks it is sure of are used.
// The passage and the recordings live in this tab's memory only. The saved file plays recordings; it has no AI.
(function () {
  'use strict';
  var doc = document, win = window;
  var $ = function (id) { return doc.getElementById(id); };
  var engine = win.AlloPacketVoiceEngine || null, builder = win.AlloPacketReadAlong || null, loader = win.AlloWordSoundsTakeHome || null;
  function studioHelpers() { return win.AlloPacketStudioHelpers || null; }
  function safeLocalStorage() {
    var h = studioHelpers();
    if (h && typeof h.safeLocalStorage === 'function') return h.safeLocalStorage(win);
    try { return win.localStorage || null; } catch (_) { return null; }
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
  function copyTextSafe(txt, onOk, onFail) {
    var h = studioHelpers();
    if (h && typeof h.copyTextSafe === 'function') {
      h.copyTextSafe(txt, doc, win, { onOk: onOk, onFail: onFail });
      return;
    }
    var runFb = function () {
      var ok = false;
      try {
        if (doc && doc.body && typeof doc.execCommand === 'function') {
          var prev = doc.activeElement;
          var ta = doc.createElement('textarea');
          ta.value = String(txt == null ? '' : txt);
          ta.readOnly = true;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          doc.body.appendChild(ta);
          try { ta.focus(); ta.select(); ok = !!doc.execCommand('copy'); }
          finally {
            if (ta.parentNode) ta.parentNode.removeChild(ta);
            if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
          }
        }
      } catch (_) { ok = false; }
      if (ok) { if (typeof onOk === 'function') onOk(); } else if (typeof onFail === 'function') onFail();
    };
    try {
      if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
        var p = win.navigator.clipboard.writeText(String(txt == null ? '' : txt));
        if (p && typeof p.then === 'function') { p.then(function () { if (typeof onOk === 'function') onOk(); }, runFb); return; }
      }
    } catch (_) {}
    runFb();
  }
  var TRY_PAGE = 'packets-try.html', MP3_KBPS = 64, MIC_RATE = 22050, RECORD_MS = 30000, MAX_STUDENTS = 40, MAX_GLOSSARY_CLIPS = 25;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  var MAX_ROSTER_BYTES = 256 * 1024;
  var PRESET_KEY = 'alloflow-ra-presets/1', MAX_PRESETS = 20, MAX_QUESTIONS = 10;
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var SHARED_BI_LANGS = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var AUDIO_CLIP_RE = /^data:audio\/(?:mpeg|mp3|wav);base64,[A-Za-z0-9+/]+=*$/;
  // The app's English syllable table. A word it marks "check" (it is not sure of the break) is left whole.
  var table = (win.AlloModules && win.AlloModules.SyllableTableEn) || null;
  function syllablesOf(word) { var found = table ? table.lookup(word) : null; return found && !found.check ? found.parts : null; }
  function tableSource() { var src = table && table.source ? table.source : null; return src ? [src.moby, src.cmudict].filter(function (v) { return typeof v === 'string' && v; }).join('; checked against ') : ''; }
  // clips: { "the sentence": { uri, ms, voice, source } }, by the builder's key for a sentence.
  var state = { sentences: [], total: 0, clips: Object.create(null), customSupports: [], questions: [], draftQuestions: [], questionClips: Object.create(null), nextQSeq: 1, supportClips: Object.create(null), glossaryClips: Object.create(null), draftSupImg: '', draftSupAlt: '', draftSupSet: '', draftSupCredit: '', nextSupSeq: 1, hiddenPics: Object.create(null), previewPage: 0, stationMode: false, homeLanguages: [], bilingualGlossary: {}, starterId: '', ready: false, getting: false, making: false, stop: null, makeRun: 0, mp3: false, playing: null, rec: null, built: null, baseHtml: '', made: null, fileUrl: '', unsaved: false, cvdPalette: false };

  function ensureSrStatus() {
    var node = $('ra-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'ra-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    } else if (node) {
      if (!node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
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
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  function applyCvdPalette(on) {
    var active = !!on;
    if (doc && doc.documentElement) {
      if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('ra-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function toggleCvdPalette() {
    state.cvdPalette = !state.cvdPalette;
    applyCvdPalette(state.cvdPalette);
    announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('ra-cvd-toggle') || !doc) return $('ra-cvd-toggle');
    var host = doc.querySelector('.maker-tools') || ($('reopen') && $('reopen').querySelector('.reopen-row')) || doc.querySelector('section.sheet');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'ra-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }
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
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 60).forEach(function (rawTerm) {
      var term = String(rawTerm || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var map = raw[rawTerm];
      if (!map || typeof map !== 'object' || Array.isArray(map)) return;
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
    { code: 'ps', label: 'Pashto (\u067e\u069a\u062a\u0648)' },
    { code: 'uk', label: "Ukrainian (Українська)" },
    { code: 'ru', label: "Russian (Русский)" },
    { code: 'hi', label: "Hindi (हिन्दी)" },
    { code: 'bn', label: "Bengali (বাংলা)" },
    { code: 'ur', label: "Urdu (اردو)" },
    { code: 'ne', label: "Nepali (नेपाली)" },
    { code: 'ko', label: "Korean (한국어)" },
    { code: 'tl', label: "Tagalog (Tagalog)" }
  ];
  function resolveStarterPassageGlossary() {
    if (!Array.isArray(STARTER_PASSAGES) || !STARTER_PASSAGES.length) return null;
    var rawText = String(($('f-text') && $('f-text').value) || '').trim();
    if (!rawText) return null;
    if (state.starterId) {
      for (var si = 0; si < STARTER_PASSAGES.length; si++) {
        var st = STARTER_PASSAGES[si];
        if (st && st.id === state.starterId && st.suggestedGlossary) {
          if (String(st.text || '').trim() === rawText) return st.suggestedGlossary;
          break;
        }
      }
    }
    var low = rawText.toLowerCase();
    var wordBag = Object.create(null);
    (low.match(/[a-z\u00c0-\u024f]+/g) || []).forEach(function (w) { wordBag[w] = true; });
    var best = null, bestHits = 0;
    for (var i = 0; i < STARTER_PASSAGES.length; i++) {
      var cand = STARTER_PASSAGES[i];
      if (!cand || !cand.suggestedGlossary) continue;
      var keys = Object.keys(cand.suggestedGlossary);
      var hits = 0;
      for (var k = 0; k < keys.length; k++) {
        var term = keys[k].toLowerCase();
        var esVal = cand.suggestedGlossary[keys[k]] && typeof cand.suggestedGlossary[keys[k]].es === 'string'
          ? cand.suggestedGlossary[keys[k]].es.toLowerCase() : '';
        var matchTerm = term && (term.indexOf(' ') >= 0 ? low.indexOf(term) >= 0 : !!wordBag[term]);
        var matchEs = esVal && (esVal.indexOf(' ') >= 0 ? low.indexOf(esVal) >= 0 : !!wordBag[esVal]);
        if (matchTerm || matchEs) hits++;
      }
      if (hits >= 3 && hits > bestHits) { bestHits = hits; best = cand; }
    }
    return best ? best.suggestedGlossary : null;
  }
  function syncStationBilingualUi() {
    var box = $('f-station-mode');
    if (box) {
      box.checked = !!state.stationMode;
      if (box.parentNode) box.parentNode.classList.toggle('is-on', box.checked);
    }
    var host = $('bilingual-langs');
    if (!host) return;
    var selected = cleanHomeLanguages(state.homeLanguages);
    Array.prototype.forEach.call(host.querySelectorAll('input[type="checkbox"]'), function (cb) {
      cb.checked = selected.indexOf(String(cb.value || '').toLowerCase()) >= 0;
      if (cb.parentNode && cb.parentNode.classList) cb.parentNode.classList.toggle('is-on', cb.checked);
    });
    var sb = win.AlloPacketStationBilingual;
    if (sb && typeof sb.renderBilingualPreview === 'function') sb.renderBilingualPreview(doc, host, selected, { allLanguages: true });
    var glossInput = $('f-glossary');
    if (glossInput) {
      var glossText = formatGlossaryText(state.bilingualGlossary);
      if (doc.activeElement !== glossInput && glossInput.value !== glossText) glossInput.value = glossText;
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.mountGlossaryEditor === 'function') {
        win.AlloPacketHandoff.mountGlossaryEditor(glossInput);
      }
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
        win.AlloPacketHandoff.mountStarterGlossaryButton(glossInput, {
          buttonId: 'ra-load-starter-glossary',
          getLabel: function (n) { return 'Load passage glossary (' + n + ' terms)'; },
          getGlossary: resolveStarterPassageGlossary,
          getSelectedLanguages: function () { return cleanHomeLanguages(state.homeLanguages); },
          onLoad: function (picked, loadedCodes) {
            var cur = cleanHomeLanguages(state.homeLanguages);
            loadedCodes.forEach(function (c) { if (cur.indexOf(c) < 0) cur.push(c); });
            state.homeLanguages = cur;
            state.bilingualGlossary = cleanGlossaryObj(picked);
            state.unsaved = true;
            syncStationBilingualUi();
            refreshFile();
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
      state.unsaved = true;
      refreshFile();
    };
    var sb = win.AlloPacketStationBilingual;
    if (sb && typeof sb.createBilingualPickerControl === 'function') {
      var picker = sb.createBilingualPickerControl(doc, {
        allLanguages: true,
        selected: cleanHomeLanguages(state.homeLanguages),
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
        cb.checked = state.homeLanguages.indexOf(lang.code) >= 0;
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
  var buildTimer = 0;
  var previewSession = null;
  function stopPreview() {
    if (previewSession && typeof previewSession.stop === 'function') {
      try { previewSession.stop(); } catch (_) {}
    }
    previewSession = null;
  }
  function makeController() {
    if (typeof win.AbortController === 'function') return new win.AbortController();
    var ctrl = { signal: { aborted: false }, abort: function () { ctrl.signal.aborted = true; } };
    return ctrl;
  }
  function abortError() {
    var err = new Error('Stopped');
    err.name = 'AbortError';
    return err;
  }
  function cancelMake() {
    state.makeRun += 1;
    if (state.stop) { try { state.stop.abort(); } catch (_) {} state.stop = null; }
    state.making = false;
  }

  function el(tag, cls, text) { var node = doc.createElement(tag); if (cls) node.className = cls; if (text != null) node.textContent = text; return node; }
  function setText(id, text) { var node = $(id); if (node && node.textContent !== text) node.textContent = text; }
  function show(id, on) { var node = $(id); if (node) node.hidden = !on; }
  function count(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }
  function fileSize(bytes) { return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB'; }
  function said(error) { return String((error && error.message) || error || ''); }

  function keyOf(row) { return builder.clipKey(row.text); }
  function clipOf(row) { var key = keyOf(row); return Object.prototype.hasOwnProperty.call(state.clips, key) ? state.clips[key] : null; }
  function needing() { return state.sentences.filter(function (row) { return !clipOf(row); }); }
  function supportSpeechKey(sup) { return typeof builder.supportSpeechText === 'function' ? builder.supportSpeechText(sup) : ''; }
  function supportClipOf(sup) {
    var k = supportSpeechKey(sup);
    return k && Object.prototype.hasOwnProperty.call(state.supportClips, k) ? state.supportClips[k] : null;
  }
  function activeCustomSupports() {
    return (state.customSupports || []).filter(function (s) { return s && s.text && s.line >= 0 && s.line < state.sentences.length; });
  }
  function needingSupports() { return activeCustomSupports().filter(function (s) { return !supportClipOf(s); }); }
  function pageMode() {
    var sel = $('f-page-mode');
    var v = sel ? sel.value : 'auto';
    return typeof builder.cleanPageMode === 'function' ? builder.cleanPageMode(v) : (v === 'scroll' || v === 'custom' ? v : 'auto');
  }
  function passageLang() {
    var sel = $('f-lang');
    var v = sel ? sel.value : 'en';
    return typeof builder.cleanLang === 'function' ? builder.cleanLang(v) : 'en';
  }
  function isEnglish() { return /^en(?:-|$)/i.test(passageLang()); }
  function isSpanish() { return /^es(?:-|$)/i.test(passageLang()); }
  function usePos() { return isEnglish() && !!($('f-pos') && $('f-pos').checked); }
  function usePosExtended() { return usePos() && !!($('f-pos-extended') && $('f-pos-extended').checked); }
  function posScheme() {
    var v = ($('f-pos-scheme') && $('f-pos-scheme').value) || 'default';
    return typeof builder.cleanPosScheme === 'function' ? builder.cleanPosScheme(v) : v;
  }
  function posStyle() {
    var v = ($('f-pos-style') && $('f-pos-style').value) || 'underline';
    return typeof builder.cleanPosStyle === 'function' ? builder.cleanPosStyle(v) : v;
  }
  function posPalette() {
    if (posScheme() !== 'custom') return null;
    var raw = {
      n: $('f-pos-c-n') ? $('f-pos-c-n').value : '',
      v: $('f-pos-c-v') ? $('f-pos-c-v').value : '',
      j: $('f-pos-c-j') ? $('f-pos-c-j').value : '',
      a: $('f-pos-c-a') ? $('f-pos-c-a').value : '',
    };
    return typeof builder.cleanPosPalette === 'function' ? builder.cleanPosPalette(raw) : raw;
  }
  function defaultTools() {
    var raw = {};
    if ($('f-def-focus') && $('f-def-focus').value !== '') raw.focus = Number($('f-def-focus').value);
    if ($('f-def-font') && $('f-def-font').value !== '') raw.font = Number($('f-def-font').value);
    if ($('f-def-spacing') && $('f-def-spacing').value !== '') raw.spacing = Number($('f-def-spacing').value);
    if ($('f-def-colors') && $('f-def-colors').value !== '') raw.colors = Number($('f-def-colors').value);
    if (!Object.keys(raw).length) return null;
    return typeof builder.cleanDefaultTools === 'function' ? builder.cleanDefaultTools(raw) : raw;
  }
  function syncPosCustomizerUi() {
    var on = usePos();
    show('pos-customizer', on);
    show('pos-custom-colors', on && posScheme() === 'custom');
  }
  function isFrench() { return /^fr(?:-|$)/i.test(passageLang()); }
  function isPortuguese() { return /^pt(?:-|$)/i.test(passageLang()); }
  function isRomanceGlossLang() { return isSpanish() || isFrench() || isPortuguese(); }
  function glossLang() {
    var sel = $('f-gloss-lang');
    var v = sel && sel.value ? String(sel.value).trim().toLowerCase() : '';
    if (v === 'es' || v === 'fr' || v === 'pt') return v;
    return isFrench() ? 'fr' : (isPortuguese() ? 'pt' : 'es');
  }
  function useDict() { return (isEnglish() || isRomanceGlossLang()) && !!($('f-dict') && $('f-dict').checked); }
  function useNarrateGlossary() { return isEnglish() && useDict() && !!($('f-narrate-glossary') && $('f-narrate-glossary').checked); }
  function useDictPics() { return isEnglish() && !!($('f-dict-pics') && $('f-dict-pics').checked); }
  function useSimpleBar() { return !!($('f-simple-bar') && $('f-simple-bar').checked); }
  function useEchoRead() { return !!($('f-echo-read') && $('f-echo-read').checked); }
  function usePhraseCues() { return isEnglish() && !!($('f-phrase-cues') && $('f-phrase-cues').checked); }
  function useFluencyPath() { return !isReadAlongCheckMode() && !!($('f-fluency-path') && $('f-fluency-path').checked); }
  function useGistFrame() { return !isReadAlongCheckMode() && !!($('f-gist-frame') && $('f-gist-frame').checked); }
  function previewWordsPayload() {
    if (isReadAlongCheckMode() || !$('f-preview-words')) return [];
    if (builder && typeof builder.cleanPreviewWords === 'function') {
      return builder.cleanPreviewWords($('f-preview-words').value, cleanGlossaryObj(state.bilingualGlossary));
    }
    return [];
  }
  function syncFluencySummary() {
    var out = [];
    var pws = previewWordsPayload();
    if (pws.length) out.push(pws.length + ' preview ' + (pws.length === 1 ? 'word' : 'words'));
    if (useGistFrame()) out.push('gist frame');
    if (usePhraseCues()) out.push('phrase scoops (/)');
    if (useFluencyPath()) out.push('3-step fluency on');
    setText('fluency-comprehension-now', isReadAlongCheckMode() ? 'Off in Check mode' : (out.length ? out.join(' · ') : 'None selected'));
    if (typeof syncReadAlongPreteachLinks === 'function') syncReadAlongPreteachLinks();
  }
  function useStudentMic() { return !!($('f-student-mic') && $('f-student-mic').checked); }
  function useDeviceVoice() { return !!($('f-device-voice') && $('f-device-voice').checked); }
  function useWordKaraoke() { return !!($('ra-word-karaoke') && $('ra-word-karaoke').checked); }
  function glossaryClipOf(key) {
    return key && Object.prototype.hasOwnProperty.call(state.glossaryClips, key) ? state.glossaryClips[key] : null;
  }
  function autoGlossaryEntries() {
    if (!useNarrateGlossary() || !state.sentences.length) return [];
    var bankReady = !!(win.AlloVocabBank && typeof win.AlloVocabBank.ready === 'function' && win.AlloVocabBank.ready());
    if (!bankReady || typeof builder.glossaryFor !== 'function') return [];
    var gloss = builder.glossaryFor(state.sentences, dictLookup, null, null, null);
    if (!gloss || typeof gloss !== 'object') return [];
    var customQuotes = Object.create(null);
    activeCustomSupports().forEach(function (sup) {
      if (!sup.quote) return;
      var qk = String(sup.quote).toLowerCase().replace(/\s+/g, ' ').trim();
      if (qk) customQuotes[qk] = true;
    });
    var keys = Object.keys(gloss), out = [];
    for (var i = 0; i < keys.length && out.length < MAX_GLOSSARY_CLIPS; i++) {
      var k = keys[i];
      if (!k || customQuotes[k]) continue;
      var entry = gloss[k];
      if (!entry || typeof entry.d !== 'string' || !entry.d.trim()) continue;
      var headWord = String(entry.w || k).trim() || k;
      var defText = entry.d.trim();
      out.push({ key: k, word: headWord, def: defText, spoken: headWord + '. ' + defText });
    }
    return out;
  }
  function needingGlossary() {
    return autoGlossaryEntries().filter(function (entry) { return !glossaryClipOf(entry.key); });
  }
  var dictLoading = null, picsLoading = null, symbolBank = null, extSymbolBank = null, loadedPicShards = Object.create(null), myPics = Object.create(null), myWordsWatched = false, supPicSearchSeq = 0;
  function getExtSymbolBank() {
    return win.AlloReadingSymbolsExt || (win.AlloModules && win.AlloModules.ReadingSymbolsExt) || extSymbolBank || null;
  }
  function loadOptionalScript(src, present) {
    if (present) return Promise.resolve(true);
    return new Promise(function (resolve) {
      var settled = false;
      var script = null;
      var timer = null;
      var finish = function (ok) {
        if (settled) return;
        settled = true;
        if (timer !== null) { try { win.clearTimeout(timer); } catch (_) {} timer = null; }
        if (script) { script.onload = null; script.onerror = null; }
        if (!ok && script && script.parentNode) { try { script.parentNode.removeChild(script); } catch (_) {} }
        resolve(!!ok);
      };
      try {
        script = doc.createElement('script');
        script.src = src;
        script.onload = function () { finish(true); };
        script.onerror = function () { finish(false); };
        timer = typeof win.setTimeout === 'function' ? win.setTimeout(function () { finish(false); }, 12000) : null;
        var host = doc.head || doc.documentElement || doc.body;
        if (!host) { finish(false); return; }
        host.appendChild(script);
      } catch (_) {
        finish(false);
      }
    });
  }
  function passageWordsList() {
    var seen = Object.create(null), out = [];
    state.sentences.forEach(function (row) {
      var re = /[A-Za-z]{3,}/g, m;
      while ((m = re.exec(String(row.text || '')))) {
        var k = m[0].toLowerCase();
        if (!seen[k]) { seen[k] = true; out.push(k); }
      }
    });
    return out;
  }
  function syncMyPictures() {
    var store = win.AlloPacketMyWords;
    if (!store || typeof store.getMany !== 'function') return Promise.resolve(false);
    var words = passageWordsList();
    if (!words.length) return Promise.resolve(true);
    return Promise.resolve(store.getMany(words)).then(function (found) {
      myPics = Object.create(null);
      if (found && typeof found === 'object') {
        Object.keys(found).forEach(function (k) {
          var pic = found[k] && found[k].picture;
          if (pic && typeof pic.dataUri === 'string' && /^data:image\//i.test(pic.dataUri)) {
            var credit = typeof store.creditLine === 'function' ? store.creditLine(pic.credit) : '';
            myPics[k] = { uri: pic.dataUri, label: k, set: 'teacher', credit: credit };
          }
        });
      }
      return true;
    }, function () { return false; });
  }
  function localSvgRefusal(svg) {
    var s = typeof svg === 'string' ? svg : '';
    var stripped = s.replace(/^\s*<\?xml\s[^>]*\?>/i, '').replace(/^(?:\s*<!--[\s\S]*?-->)+/, '').trim();
    if (!/^\s*<svg[\s>]/i.test(stripped) || !/<\/svg>\s*$/i.test(stripped)) return 'not an SVG drawing';
    if (s.length > 300000 || s.indexOf('\\') >= 0) return 'invalid SVG';
    if (/<!(?:doctype|entity)/i.test(s) || /<\?(?!xml\s)/i.test(s)) return 'unsafe declaration';
    var plain = s.replace(/&#x([0-9a-f]+);?/gi, function (_, hex) { return String.fromCharCode(parseInt(hex, 16) & 0xFFFF); })
      .replace(/&#(\d+);?/g, function (_, dec) { return String.fromCharCode(Number(dec) & 0xFFFF); })
      .replace(/&(colon|newline|tab);/gi, function (_, name) { return name.toLowerCase() === 'colon' ? ':' : ''; });
    if (plain.indexOf('\\') >= 0) return 'invalid SVG';
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:script|foreignObject|iframe|embed|object|audio|video|animate\w*|set|handler|listener)\b/i.test(plain)) return 'disallowed element';
    if (/[\s"'\/]on[a-z]+\s*=/i.test(plain) || /(?:java|vb|live)script:/i.test(plain.replace(/[\x00-\x20]+/g, ''))) return 'script handler';
    if (/xml:base\s*=/i.test(plain) || /[\s"'\/]src(?:doc)?\s*=/i.test(plain)) return 'external reference';
    var m, hrefRe = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((m = hrefRe.exec(plain))) {
      var val = String(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3] || '').replace(/[\x00-\x20]+/g, '');
      if (val.charAt(0) !== '#') return 'external link';
    }
    var urlRe = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((m = urlRe.exec(plain))) {
      var uval = String(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3] || '').replace(/[\x00-\x20]+/g, '');
      if (uval.charAt(0) !== '#') return 'external url';
    }
    return '';
  }
  function svgToDataUri(svg) {
    if (typeof svg !== 'string' || !svg.trim()) return '';
    try {
      if (localSvgRefusal(svg)) return '';
      var refuser = (win.AlloPacketBuilder && win.AlloPacketBuilder.svgRefusal) || (win.AlloPacketMyWords && win.AlloPacketMyWords.svgRefusal);
      if (typeof refuser === 'function' && refuser(svg)) return '';
      var bytes = typeof win.TextEncoder === 'function' ? new win.TextEncoder().encode(svg) : null;
      if (bytes) {
        var bin = '';
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return 'data:image/svg+xml;base64,' + win.btoa(bin);
      }
      return 'data:image/svg+xml;base64,' + win.btoa(unescape(encodeURIComponent(svg)));
    } catch (_) { return ''; }
  }
  function normalizeDraftImageUri(rawUri) {
    if (typeof rawUri !== 'string' || !rawUri || rawUri.length > 360 * 1024) return '';
    var b64Match = /^data:image\/(png|jpeg|webp|svg\+xml);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(rawUri);
    if (b64Match && b64Match[2].length % 4 === 0 && rawUri.length <= 280 * 1024) {
      if (b64Match[1].toLowerCase() === 'svg+xml') {
        try {
          var bin = win.atob(b64Match[2]), bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          var decoded = typeof win.TextDecoder === 'function' ? new win.TextDecoder('utf-8').decode(bytes) : decodeURIComponent(escape(bin));
          if (!decoded || localSvgRefusal(decoded)) return '';
        } catch (_) { return ''; }
      }
      return rawUri;
    }
    var utfSvg = /^data:image\/svg\+xml(?:;charset=utf-8)?,(.+)$/i.exec(rawUri);
    if (utfSvg) {
      try {
        var svgText = decodeURIComponent(utfSvg[1]);
        var converted = svgToDataUri(svgText);
        return converted && converted.length <= 280 * 1024 ? converted : '';
      } catch (_) { return ''; }
    }
    return '';
  }
  function getPictureMatcher() {
    return win.AlloWordPictureMatcher || (win.AlloModules && win.AlloModules.WordPictureMatcher) || null;
  }
  function picLookup(word, defEntry, opts) {
    var k = String(word || '').toLowerCase();
    if (!k || (state.hiddenPics && state.hiddenPics[k])) return null;
    // 1. Teacher's own saved picture (Find a picture / AlloPacketMyWords / inline Replace) always wins.
    if (draftPictures[k]) return draftPictures[k].uri ? draftPictures[k] : null;
    if (Object.prototype.hasOwnProperty.call(myPics, k) && myPics[k]) return myPics[k];
    // 2. Exact match in bundled Mulberry Symbols / OpenMoji bank (core + extended reading symbols).
    if (symbolBank && typeof symbolBank.get === 'function') {
      var exact = symbolBank.get(k);
      if (exact && typeof exact.svg === 'string') {
        var exactUri = svgToDataUri(exact.svg);
        if (exactUri) return { uri: exactUri, label: exact.label || k, set: exact.set || 'mulberry' };
      }
    }
    var extBank = getExtSymbolBank();
    if (extBank && typeof extBank.get === 'function') {
      var exactExt = extBank.get(k);
      if (exactExt && typeof exactExt.svg === 'string') {
        var extUri = svgToDataUri(exactExt.svg);
        if (extUri) return { uri: extUri, label: exactExt.label || k, set: exactExt.set || 'mulberry' };
      }
    }
    // 3. Offline WordPictureMatcher: 696 K-12 curriculum SVG diagrams, WordNet semantic visual bridge, concept cues, irregular lemmas, compounds, and definition fallback.
    var matcher = getPictureMatcher();
    if (opts && opts.phraseOnly) {
      if (matcher && typeof matcher.getDiagram === 'function') {
        var pDiag = null;
        try { pDiag = matcher.getDiagram(k, '', k); } catch (_) { pDiag = null; }
        if (pDiag && typeof pDiag.svg === 'string') {
          var pUri = svgToDataUri(pDiag.svg);
          if (pUri) return { uri: pUri, label: pDiag.alt || pDiag.label || k, set: pDiag.set || 'diagram' };
        }
      }
      return null;
    }
    if (matcher && typeof matcher.matchWord === 'function') {
      var lemma = (defEntry && defEntry.word) || '';
      var defText = (defEntry && defEntry.def) || '';
      var matched = null;
      try {
        matched = matcher.matchWord({ word: k, lemma: lemma, definition: defText }, { symbols: symbolBank || null, preferDiagrams: true });
      } catch (_) { matched = null; }
      if (matched && typeof matched.svg === 'string') {
        var mUri = svgToDataUri(matched.svg);
        if (mUri) return { uri: mUri, label: matched.alt || matched.label || k, set: matched.set || (matched.matchType === 'diagram' ? 'diagram' : 'mulberry') };
      }
    }
    return null;
  }
  var picUploadInput = null, picUploadWord = '';
  var MAX_PIC_UPLOAD_BYTES = 25 * 1024 * 1024;
  var MAX_RAW_PIC_FALLBACK_BYTES = 210 * 1024;
  function replacePictureFile(wordKey, file) {
    if (!wordKey || !file) return;
    var store = win.AlloPacketMyWords;
    var hasResizer = !!(store && typeof store.resizeToDataUri === 'function');
    var fileSizeBytes = Number(file.size || 0);
    if (fileSizeBytes > MAX_PIC_UPLOAD_BYTES || (!hasResizer && fileSizeBytes > MAX_RAW_PIC_FALLBACK_BYTES)) {
      setText('pics-said', 'Choose a smaller PNG, JPG, or WebP picture.');
      return;
    }
    if (!hasResizer && (/svg/i.test(String(file.type || '')) || /\.svg$/i.test(String(file.name || '')))) {
      setText('pics-said', 'Choose a PNG, JPG, or WebP picture.');
      return;
    }
    var readUri = hasResizer
      ? Promise.resolve().then(function () { return store.resizeToDataUri(file); })
      : new Promise(function (resolve, reject) {
          if (typeof win.FileReader !== 'function') { reject(new Error('no reader')); return; }
          var r = new win.FileReader();
          r.onload = function () { resolve(String(r.result || '')); };
          r.onerror = function () { reject(new Error('read failed')); };
          r.readAsDataURL(file);
        });
    readUri.then(function (uri) {
      var allowedPattern = hasResizer
        ? /^data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/
        : /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
      if (typeof uri !== 'string' || !allowedPattern.test(uri) || uri.length > 280 * 1024) {
        setText('pics-said', hasResizer ? 'Choose a smaller PNG, JPG, WebP, or SVG picture.' : 'Choose a smaller PNG, JPG, or WebP picture.');
        return;
      }
      myPics[wordKey] = { uri: uri, label: wordKey, set: 'teacher', credit: '' };
          delete draftPictures[wordKey];
      if (state.hiddenPics) delete state.hiddenPics[wordKey];
      state.unsaved = true;
      if (store && typeof store.put === 'function' && wordKey.indexOf(' ') < 0) {
        Promise.resolve().then(function () { return store.put(wordKey, { picture: { dataUri: uri, credit: { own: true } } }); }).catch(function () {});
      }
      refreshFile();
    }, function () {
      setText('pics-said', 'Could not read that picture file. Try a PNG, JPG, or SVG.');
    });
  }
  function triggerReplacePicture(wordKey) {
    if (!wordKey) return;
    picUploadWord = wordKey;
    if (!picUploadInput) {
      picUploadInput = doc.createElement('input');
      picUploadInput.type = 'file';
      picUploadInput.accept = 'image/*';
      picUploadInput.hidden = true;
      picUploadInput.setAttribute('data-ra-pic-upload', '');
      picUploadInput.addEventListener('change', function () {
        var f = this.files && this.files[0];
        this.value = '';
        var target = picUploadWord;
        picUploadWord = '';
        if (f && target) replacePictureFile(target, f);
      });
      doc.body.appendChild(picUploadInput);
    }
    picUploadInput.value = '';
    picUploadInput.click();
  }
  function ensurePictures(targetWords) {
    if (picsLoading && (!Array.isArray(targetWords) || !targetWords.length)) return picsLoading;
    setText('pics-said', 'Loading offline word pictures and curriculum diagrams...');
    var requestedList = Array.isArray(targetWords) && targetWords.length ? targetWords : null;
    picsLoading = Promise.all([
      loadOptionalScript('word_sounds_symbols_en.js', !!(symbolBank || typeof win.createWordSoundsSymbols === 'function')),
      loadOptionalScript('reading_symbols_ext_en.js', !!(win.AlloReadingSymbolsExt || (win.AlloModules && win.AlloModules.ReadingSymbolsExt) || typeof win.createReadingSymbolsExt === 'function')),
      loadOptionalScript('word_picture_semantic_en.js', !!(win.AlloWordPictureSemantic || (win.AlloModules && win.AlloModules.WordPictureSemantic))),
      loadOptionalScript('word_picture_matcher.js', !!getPictureMatcher()),
      loadOptionalScript('packets_my_words.js', !!win.AlloPacketMyWords),
    ]).then(function () {
      if (!symbolBank && typeof win.createWordSoundsSymbols === 'function') symbolBank = win.createWordSoundsSymbols();
      var extBank = getExtSymbolBank() || (typeof win.createReadingSymbolsExt === 'function' ? win.createReadingSymbolsExt() : null);
      if (extBank) extSymbolBank = extBank;
      var store = win.AlloPacketMyWords;
      if (store && typeof store.onChange === 'function' && !myWordsWatched) {
        myWordsWatched = true;
        store.onChange(function () {
          if (useDictPics()) syncMyPictures().then(function () { refreshFile(); });
        });
      }
      var tasks = [syncMyPictures()];
      function fetchBankShards(bank, filterWords) {
        if (!bank || !Array.isArray(bank.shards) || (bank.ready && bank.ready()) || typeof win.fetch !== 'function') return;
        var shardList = (filterWords && typeof bank.shardsFor === 'function') ? bank.shardsFor(filterWords) : bank.shards;
        var urls = shardList.map(function (sh) { return sh.url; }).filter(function (u) { return !loadedPicShards[u]; });
        urls.forEach(function (u) {
          var ctrl = typeof win.AbortController === 'function' ? new win.AbortController() : null;
          var timer = ctrl ? win.setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 15000) : null;
          var req = ctrl ? win.fetch(u, { signal: ctrl.signal }) : win.fetch(u);
          tasks.push(req.then(function (r) { return r && r.ok ? r.text() : null; }).then(function (txt) {
            if (!txt || txt.length > 8 * 1024 * 1024) return;
            var data = parseJsonHelper(txt, { throwOnError: true });
            if (data && bank) { bank.add(data); loadedPicShards[u] = true; }
          }, function () {}).finally(function () { if (timer !== null) win.clearTimeout(timer); }));
        });
      }
      fetchBankShards(symbolBank, null);
      fetchBankShards(extBank, requestedList);
      return Promise.all(tasks).then(function () { return true; });
    }).then(function () {
      picsLoading = null;
      if (!useDictPics()) setText('pics-said', '');
      return true;
    }, function () {
      picsLoading = null;
      if (useDictPics()) setText('pics-said', 'Could not load offline word pictures right now. The file still builds without pictures.');
      else setText('pics-said', '');
      return false;
    });
    return picsLoading;
  }
  function dictLookup(word) {
    var bank = win.AlloVocabBank;
    if (!bank || typeof bank.ready !== 'function' || !bank.ready()) return null;
    var wStr = String(word || '').trim();
    var list = (wStr.indexOf(' ') >= 0 && typeof bank.phraseSenses === 'function') ? bank.phraseSenses(wStr) : bank.senses(wStr);
    if (!Array.isArray(list) || !list.length) return null;
    var s = list[0];
    return { word: s.word || bank.head(wStr) || wStr, pos: s.pos || '', def: s.def || '', example: s.example || '', provenance: s.provenance || '' };
  }
  function posLookup(word) {
    var bank = win.AlloVocabBank;
    if (!bank || typeof bank.ready !== 'function' || !bank.ready()) return null;
    var list = bank.senses(word);
    if (!Array.isArray(list) || !list.length) return null;
    return list.map(function (s) { return s && s.pos ? s.pos : ''; }).filter(Boolean);
  }
  function ensureExtendedDictForPassage() {
    var bank = win.AlloVocabBank;
    if (!bank || typeof bank.ready !== 'function' || !bank.ready() || typeof bank.ensureForWords !== 'function') return Promise.resolve(false);
    var words = passageWordsList();
    if (!words.length) return Promise.resolve(true);
    var tasks = [bank.ensureForWords(words)];
    if (typeof bank.loadPhrases === 'function' && !(typeof bank.extReady === 'function' && bank.extReady('phrases'))) {
      tasks.push(bank.loadPhrases());
    }
    return Promise.all(tasks).then(function () { return true; }, function () { return false; });
  }
  function wavTimings(sentence, wav) {
    if (typeof builder.computeWordTimings !== 'function' || !wav || wav.length < 48) return null;
    try {
      var view = new DataView(wav.buffer, wav.byteOffset || 0, wav.byteLength || wav.length);
      var sr = view.getUint32(24, true);
      var ch = view.getUint16(22, true) || 1;
      var bits = view.getUint16(34, true) || 16;
      if (!(sr > 0) || bits !== 16) return null;
      var pos = 12, dataAt = -1, dataLen = 0;
      while (pos + 8 <= view.byteLength) {
        var tag = String.fromCharCode(view.getUint8(pos), view.getUint8(pos + 1), view.getUint8(pos + 2), view.getUint8(pos + 3));
        var len = view.getUint32(pos + 4, true);
        if (tag === 'data') { dataAt = pos + 8; dataLen = Math.min(len, view.byteLength - dataAt); break; }
        pos += 8 + len + (len & 1);
      }
      if (dataAt < 0 || dataLen < 4) return null;
      var frames = Math.floor(dataLen / (2 * ch));
      var mono = new Float32Array(frames);
      for (var i = 0; i < frames; i++) {
        var acc = 0;
        for (var c = 0; c < ch; c++) acc += view.getInt16(dataAt + (i * ch + c) * 2, true) / 32768;
        mono[i] = acc / ch;
      }
      return builder.computeWordTimings(sentence, mono, sr);
    } catch (_) { return null; }
  }
  function ensureDictionary() {
    var bank = win.AlloVocabBank;
    if (bank && typeof bank.ready === 'function' && bank.ready()) {
      return ensureExtendedDictForPassage().then(function () { return true; });
    }
    if (dictLoading) return dictLoading;
    setText('dict-said', 'Loading offline dictionary...');
    var loadScript = bank ? Promise.resolve() : new Promise(function (resolve, reject) {
      var settled = false;
      var script = null;
      var timer = null;
      var done = function (err) {
        if (settled) return;
        settled = true;
        if (timer !== null) { try { win.clearTimeout(timer); } catch (_) {} timer = null; }
        if (script) { script.onload = null; script.onerror = null; }
        if (err) {
          if (script && script.parentNode) { try { script.parentNode.removeChild(script); } catch (_) {} }
          reject(err);
        } else {
          resolve();
        }
      };
      try {
        script = doc.createElement('script');
        script.src = 'packets_vocab_bank_en.js';
        script.onload = function () { done(null); };
        script.onerror = function () { done(new Error('Dictionary script did not arrive.')); };
        timer = typeof win.setTimeout === 'function' ? win.setTimeout(function () { done(new Error('Dictionary script timed out.')); }, 12000) : null;
        var host = doc.head || doc.documentElement || doc.body;
        if (!host) { done(new Error('Dictionary script did not arrive.')); return; }
        host.appendChild(script);
      } catch (_) {
        done(new Error('Dictionary script did not arrive.'));
      }
    });
    dictLoading = loadScript.then(function () {
      if (!win.AlloVocabBank || typeof win.AlloVocabBank.load !== 'function') throw new Error('Dictionary did not load.');
      return win.AlloVocabBank.load();
    }).then(function () {
      return ensureExtendedDictForPassage();
    }).then(function () {
      dictLoading = null;
      setText('dict-said', 'Offline dictionary ready.');
      return true;
    }, function () {
      dictLoading = null;
      setText('dict-said', 'Could not load the offline dictionary right now. The file still builds without Word meanings.');
      return false;
    });
    return dictLoading;
  }
  // Only offer voices present in both piper_tts_loader.js and the bundled runtime.
  // A language change must never silently send non-English text to an English voice.
  var piperSamples = {
    es: 'Hoy vamos a leer juntos.', fr: "Aujourd’hui, nous allons lire ensemble.",
    de: 'Heute lesen wir zusammen.', ar: 'اليوم سنقرأ معًا.',
    pt: 'Hoje vamos ler juntos.', sw: 'Leo tutasoma pamoja.',
    zh: '今天我们一起读书。', vi: 'Hôm nay chúng ta cùng đọc sách.'
  };
  function isOfflineOnlySite() {
    if (engine && typeof engine.isOfflineOnly === 'function') return !!engine.isOfflineOnly();
    var m = doc && doc.querySelector ? doc.querySelector('meta[name="alloflow-offline-only"]') : null;
    return !!(m && String(m.getAttribute('content') || '').trim() === '1');
  }
  function voiceForPassage() {
    var offline = isOfflineOnlySite();
    if (isEnglish()) {
      var v = ($('f-voice') && $('f-voice').value) || 'af_heart_fast';
      if (offline && !/_fast$/i.test(v)) return 'af_heart_fast';
      return v;
    }
    if (offline) return '';
    var lang = passageLang().split('-')[0];
    return piperSamples[lang] ? 'piper_' + lang : '';
  }
  function voiceEngineKey() {
    if (isEnglish()) {
      var v = voiceForPassage();
      return /_fast$/i.test(v) ? v : 'en';
    }
    return passageLang();
  }
  function syncOfflineVoiceOptions(offline) {
    var voiceSel = $('f-voice');
    if (!voiceSel) return;
    Array.prototype.forEach.call(voiceSel.querySelectorAll('optgroup'), function (og) {
      var hasFast = Array.prototype.some.call(og.querySelectorAll('option'), function (opt) {
        return /_fast$/i.test(String(opt.value || ''));
      });
      var block = offline && !hasFast;
      og.hidden = block;
      og.disabled = block;
      Array.prototype.forEach.call(og.querySelectorAll('option'), function (opt) {
        var optBlock = offline && !/_fast$/i.test(String(opt.value || ''));
        opt.hidden = optBlock;
        opt.disabled = optBlock;
      });
    });
    if (offline && !/_fast$/i.test(String(voiceSel.value || ''))) {
      voiceSel.value = 'af_heart_fast';
    }
  }
  function syncVoiceUi() {
    var offline = isOfflineOnlySite();
    syncOfflineVoiceOptions(offline);
    var lang = passageLang(), en = isEnglish(), available = !!voiceForPassage();
    var eKey = voiceEngineKey(), fast = en && /_fast$/i.test(eKey);
    var sel = $('f-lang'), label = sel && sel.options[sel.selectedIndex];
    var name = label ? label.textContent.split(' (')[0] : lang;
    if (state.voiceLang !== eKey) {
      state.voiceLang = eKey;
      state.ready = !!(available && engine && engine.isReady && engine.isReady(eKey));
      setText('voice-problem', '');
      setText('voice-said', '');
      setText('sample-said', '');
    }
    var busy = !!(state.getting || state.making || state.rec || state.sampling);
    if (sel) sel.disabled = busy;
    if ($('f-voice')) $('f-voice').disabled = busy || !en;
    show('english-voice-label', en);
    show('f-voice', en);
    show('passage-voice', !en);
    setText('passage-voice', available ? name + ' · Piper' : (offline && !en ? 'Offline site · no ' + name + ' computer voice' : 'No computer voice for ' + name));
    setText('voice-hint', available
      ? (en
          ? (fast
              ? (offline
                  ? 'Air-gapped school site: local Fast on-device English voices load from this site (2.3 to 6.5 MB, no internet needed). Hugging Face voice downloads are turned off.'
                  : 'Fast on-device English voices load from this site (2.3 to 6.5 MB).')
              : 'Kokoro reads English.')
          : 'Piper reads ' + name + '.') + ' Existing recordings keep their original voice. Use Make again to replace one.'
      : (offline
          ? 'Hugging Face voice downloads are turned off on this air-gapped school site. Record your own voice in step 3, or save the passage with Device Voice.'
          : 'Record your own voice in step 3, or save the passage without recordings.'));
    if ($('get-voice-hint')) {
      if (offline) {
        $('get-voice-hint').setAttribute('data-offline-voice-note', 'true');
        setText('get-voice-hint', available
          ? 'Air-gapped school site: Hugging Face downloads are turned off. Local Fast English voices load from this site, or record with your microphone in Step 3 / use Device Voice.'
          : 'Air-gapped school site: Hugging Face voice downloads are turned off. Record with your microphone in Step 3, or save with Device Voice.');
      } else {
        setText('get-voice-hint', fast
          ? 'Loaded one time from this site, then kept by this browser. Full Kokoro voices download about 88 MB from Hugging Face.'
          : 'Downloaded one time from Hugging Face, then kept by this browser. On a slow connection this takes a few minutes.');
      }
    }
    show('get-voice-hint', available || offline);
    show('get-voice', available);
    show('hear-sample', available);
    if ($('get-voice')) {
      $('get-voice').disabled = !available || busy || state.ready;
      setText('get-voice', state.ready ? 'The voice is ready' : state.getting ? 'Getting the voice…'
        : fast ? (eKey === 'af_heart_fast' ? 'Get Heart Fast (about 2.3 MB)' : ('Get fast voice (about ' + (eKey === 'bm_edwin_fast' ? '6.5' : '5.3') + ' MB)'))
        : en ? 'Get the voice (about 88 MB)' : 'Get the ' + name + ' voice');
    }
    if ($('hear-sample')) $('hear-sample').disabled = !available || !state.ready || busy;
  }
  function syncLangUi() {
    syncVoiceUi();
    var en = isEnglish();
    var es = isSpanish();
    var fr = isFrench();
    var pt = isPortuguese();
    var romance = es || fr || pt;
    var rtl = typeof builder.isRtlLang === 'function' && builder.isRtlLang(passageLang());
    if ($('f-text')) $('f-text').setAttribute('dir', rtl ? 'rtl' : 'ltr');
    if ($('f-pos')) $('f-pos').disabled = !en;
    if ($('f-dict')) $('f-dict').disabled = !(en || romance);
    if ($('f-gloss-lang') && romance) $('f-gloss-lang').value = fr ? 'fr' : (pt ? 'pt' : 'es');
    if ($('f-dict-pics')) $('f-dict-pics').disabled = !en;
    var showNarrate = en && !!($('f-dict') && $('f-dict').checked);
    show('f-narrate-glossary-wrap', showNarrate);
    if ($('f-narrate-glossary')) $('f-narrate-glossary').disabled = !showNarrate;
    syncPosCustomizerUi();
  }
  function pageGroups() { return builder.pagesOf(state.sentences, { pageMode: pageMode() }); }
  function pages() { return pageGroups().length; }
  function togglePageBreak(targetIndex, makeBreak) {
    if (state.making || state.rec || targetIndex <= 0 || targetIndex >= state.sentences.length) return;
    var groups = pageGroups();
    var starts = {};
    var cursor = 0;
    groups.forEach(function (g, gi) {
      if (gi > 0) starts[cursor] = true;
      cursor += g.length;
    });
    if (makeBreak) starts[targetIndex] = true;
    else delete starts[targetIndex];
    var rebuilt = '';
    for (var i = 0; i < state.sentences.length; i++) {
      if (i > 0) {
        if (starts[i]) rebuilt += '\n\n---\n\n';
        else if (state.sentences[i].para || state.sentences[i].heading || state.sentences[i - 1].heading) rebuilt += '\n\n';
        else if (/[.!?]["')\]]*$/.test(state.sentences[i - 1].text)) rebuilt += ' ';
        else rebuilt += '\n';
      }
      var prefix = state.sentences[i].heading ? (state.sentences[i].heading === 1 ? '# ' : state.sentences[i].heading === 2 ? '## ' : '### ') : '';
      rebuilt += prefix + state.sentences[i].text;
    }
    if ($('f-page-mode')) $('f-page-mode').value = 'custom';
    $('f-text').value = rebuilt;
    state.unsaved = true;
    syncLangUi();
    readPassage();
    draw();
    refreshFile();
  }

  function titleStem() {
    var stem = String(($('f-title') && $('f-title').value) || '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return stem || 'read-along';
  }
  function fileNameFor(code) {
    return titleStem() + (code ? '__' + code : '') + '.html';
  }

  // ---------------------------------------------------------------------------
  // Optional teacher mic recording helpers (mono 22050 Hz, silence-trimmed, 64 kbps MP3 via engine with WAV fallback)
  // ---------------------------------------------------------------------------
  function resample(samples, fromRate, toRate) {
    if (!samples || !samples.length || fromRate === toRate) return samples;
    var length = Math.max(1, Math.round(samples.length * toRate / fromRate));
    var out = new Float32Array(length), step = (samples.length - 1) / Math.max(1, length - 1);
    for (var i = 0; i < length; i++) {
      var at = i * step, low = Math.floor(at), high = Math.min(samples.length - 1, low + 1), frac = at - low;
      out[i] = samples[low] + (samples[high] - samples[low]) * frac;
    }
    return out;
  }
  function trimSilence(samples, rate) {
    if (!samples || !samples.length) return null;
    var peak = 0;
    for (var i = 0; i < samples.length; i++) { var a = Math.abs(samples[i]); if (a > peak) peak = a; }
    if (peak < 0.008) return null;
    var gate = Math.max(0.012, peak * 0.06), pad = Math.round(rate * 0.08);
    var start = 0, end = samples.length - 1;
    while (start < end && Math.abs(samples[start]) < gate) start++;
    while (end > start && Math.abs(samples[end]) < gate) end--;
    start = Math.max(0, start - pad);
    end = Math.min(samples.length, end + pad + 1);
    return end - start < Math.round(rate * 0.05) ? null : samples.slice(start, end);
  }
  function encodeWavBytes(samples, rate) {
    var bytes = new Uint8Array(44 + samples.length * 2), view = new DataView(bytes.buffer);
    var put = function (at, s) { for (var i = 0; i < s.length; i++) bytes[at + i] = s.charCodeAt(i); };
    put(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); put(8, 'WAVE');
    put(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    put(36, 'data'); view.setUint32(40, samples.length * 2, true);
    for (var i = 0; i < samples.length; i++) {
      var v = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(44 + i * 2, v < 0 ? Math.round(v * 32768) : Math.round(v * 32767), true);
    }
    return bytes;
  }
  function bytesToBase64(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return win.btoa(out);
  }
  function readBlobBuffer(blob) {
    if (blob && typeof blob.arrayBuffer === 'function') return blob.arrayBuffer();
    return new Promise(function (resolve, reject) {
      if (typeof win.FileReader !== 'function') { reject(new Error('no reader')); return; }
      var reader = new win.FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error || new Error('read failed')); };
      reader.readAsArrayBuffer(blob);
    });
  }
  function pickRecorderMime() {
    var MR = win.MediaRecorder;
    if (!MR || typeof MR.isTypeSupported !== 'function') return '';
    var list = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < list.length; i++) {
      try { if (MR.isTypeSupported(list[i])) return list[i]; } catch (_) {}
    }
    return '';
  }
  function decodeRecording(buffer) {
    var Offline = win.OfflineAudioContext || win.webkitOfflineAudioContext;
    var Live = win.AudioContext || win.webkitAudioContext;
    if (typeof Offline !== 'function' && typeof Live !== 'function') {
      return Promise.reject(new Error('This browser cannot read microphone recordings here.'));
    }
    var runDecode = function (makeCtx, isOffline) {
      return new Promise(function (resolve, reject) {
        var ctx;
        try { ctx = makeCtx(); } catch (err) { reject(err); return; }
        var settled = false;
        var close = function () { if (!isOffline && ctx && typeof ctx.close === 'function') { try { ctx.close(); } catch (_) {} } };
        var ok = function (decoded) { if (settled) return; settled = true; close(); resolve(decoded); };
        var no = function (err) { if (settled) return; settled = true; close(); reject(err || new Error('decode failed')); };
        try {
          var res = ctx.decodeAudioData(buffer.slice(0), ok, no);
          if (res && typeof res.then === 'function') res.then(ok, no);
        } catch (err) { no(err); }
      });
    };
    var decodedPromise = typeof Offline === 'function'
      ? runDecode(function () { return new Offline(1, 1, MIC_RATE); }, true)
        .then(null, function () { return runDecode(function () { return new Offline(1, 1, 44100); }, true); })
      : runDecode(function () { return new Live(); }, false);
    if (typeof Offline === 'function' && typeof Live === 'function') {
      decodedPromise = decodedPromise.then(null, function () { return runDecode(function () { return new Live(); }, false); });
    }
    return decodedPromise.then(function (decoded) {
      var length = decoded.length, channels = decoded.numberOfChannels || 1, mixed = new Float32Array(length);
      for (var c = 0; c < channels; c++) {
        var data = decoded.getChannelData(c);
        for (var i = 0; i < length; i++) mixed[i] += data[i] / channels;
      }
      return resample(mixed, decoded.sampleRate || MIC_RATE, MIC_RATE);
    });
  }
  function releaseMic() {
    var rec = state.rec;
    if (!rec) return;
    if (rec.timer) { win.clearTimeout(rec.timer); rec.timer = 0; }
    if (rec.stream) { try { rec.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {} rec.stream = null; }
  }
  function cancelMic() {
    var rec = state.rec;
    if (!rec) return;
    rec.cancelled = true;
    try { if (rec.recorder && rec.recorder.state !== 'inactive') rec.recorder.stop(); } catch (_) {}
    releaseMic();
    state.rec = null;
  }

  // Click-gated: asks for the microphone only when the teacher presses Record on a sentence.
  function record(row, n) {
    if (state.making) return;
    var key = keyOf(row);
    if (state.rec && state.rec.key === key && state.rec.stage === 'recording') {
      try { if (state.rec.recorder && state.rec.recorder.state !== 'inactive') state.rec.recorder.stop(); } catch (_) {}
      return;
    }
    if (state.rec) return;
    try { if (state.playing) state.playing.pause(); } catch (_) {}
    setText('make-problem', '');
    var media = win.navigator && win.navigator.mediaDevices;
    if (!media || typeof media.getUserMedia !== 'function' || typeof win.MediaRecorder !== 'function') {
      setText('make-problem', 'This browser cannot record from a microphone here.');
      return;
    }
    var rec = { key: key, row: row, n: n, stage: 'asking', chunks: [], cancelled: false, timer: 0, stream: null, recorder: null };
    state.rec = rec;
    setText('make-said', 'Allow the microphone to record sentence ' + n + '.');
    draw();
    var asked;
    try { asked = media.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); } catch (err) { asked = Promise.reject(err); }
    Promise.resolve(asked).then(function (stream) {
      if (rec.cancelled || state.rec !== rec) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {} return; }
      rec.stream = stream;
      var mime = pickRecorderMime();
      var recorder;
      try { recorder = mime ? new win.MediaRecorder(stream, { mimeType: mime }) : new win.MediaRecorder(stream); } catch (_) {
        try { recorder = new win.MediaRecorder(stream); } catch (__) {
          releaseMic(); state.rec = null;
          setText('make-problem', 'This browser could not start microphone recording.');
          draw();
          return;
        }
      }
      rec.recorder = recorder;
      recorder.onerror = function () {
        releaseMic();
        if (state.rec !== rec) return;
        state.rec = null;
        setText('make-problem', 'This browser could not finish microphone recording. Try again.');
        draw();
      };
      recorder.ondataavailable = function (ev) { if (ev && ev.data && ev.data.size) rec.chunks.push(ev.data); };
      recorder.onstop = function () {
        releaseMic();
        if (rec.cancelled || state.rec !== rec) return;
        if (!rec.chunks.length) {
          state.rec = null;
          setText('make-problem', 'Nothing was heard for sentence ' + n + '. Speak closer to the microphone and try again.');
          draw();
          return;
        }
        rec.stage = 'working';
        setText('make-said', 'Finishing your recording for sentence ' + n + '.');
        draw();
        var blobType = (rec.chunks[0] && rec.chunks[0].type) || recorder.mimeType || mime || 'audio/webm';
        var blob = new win.Blob(rec.chunks, { type: blobType });
        readBlobBuffer(blob).then(decodeRecording).then(function (samples) {
          if (state.rec !== rec) return null;
          var spoken = trimSilence(samples, MIC_RATE);
          if (!spoken) {
            state.rec = null;
            setText('make-problem', 'Nothing was heard for sentence ' + n + '. Speak closer to the microphone and try again.');
            draw();
            return null;
          }
          var wav = encodeWavBytes(spoken, MIC_RATE);
          var ms = Math.round(spoken.length / MIC_RATE * 1000);
          var micTimings = typeof builder.computeWordTimings === 'function' ? builder.computeWordTimings(row.text, spoken, MIC_RATE) : null;
          var encode = state.mp3 ? Promise.resolve(true) : (engine && typeof engine.getMp3 === 'function' ? engine.getMp3() : Promise.resolve(false));
          return encode.then(function (hasMp3) {
            if (state.rec !== rec) return;
            if (hasMp3) state.mp3 = true;
            var mp3 = hasMp3 && engine && typeof engine.wavToMp3 === 'function' ? engine.wavToMp3(wav, MP3_KBPS) : null;
            var uri = mp3 ? engine.toDataUri(mp3, 'audio/mpeg') : ('data:audio/wav;base64,' + bytesToBase64(wav));
            if (uri.length > builder.MAX_CLIP_CHARS) {
              state.rec = null;
              setText('make-problem', 'That recording for sentence ' + n + ' is too long to keep. Try a shorter sentence.');
              draw();
              return;
            }
            state.clips[key] = { uri: uri, ms: ms, voice: '', source: 'teacher', timings: micTimings };
            state.unsaved = true;
            state.rec = null;
            var autoNext = !!($('auto-advance-rec') && $('auto-advance-rec').checked);
            var nextUnrec = 0;
            if (autoNext) {
              for (var ni = n; ni < state.sentences.length; ni++) {
                if (!clipOf(state.sentences[ni])) { nextUnrec = ni + 1; break; }
              }
              if (!nextUnrec) {
                for (var nj = 0; nj < n - 1; nj++) {
                  if (!clipOf(state.sentences[nj])) { nextUnrec = nj + 1; break; }
                }
              }
            }
            draw();
            setText('make-said', 'Recorded sentence ' + n + ' with your voice.' + (nextUnrec ? ' Ready to record sentence ' + nextUnrec + '.' : ''));
            refreshFile();
            var focus = nextUnrec
              ? doc.querySelector('[data-record="' + nextUnrec + '"]')
              : (doc.querySelector('[data-play="' + n + '"]') || doc.querySelector('[data-record="' + n + '"]'));
            if (focus) {
              if (nextUnrec) scrollIntoViewRespectingMotion(focus, { behavior: 'smooth', block: 'nearest' });
              focus.focus();
            }
          });
        }, function () {
          if (state.rec !== rec) return;
          state.rec = null;
          setText('make-problem', 'This browser could not read that recording. Try again.');
          draw();
        });
      };
      try {
        recorder.start();
      } catch (_) {
        releaseMic();
        if (state.rec === rec) state.rec = null;
        setText('make-problem', 'This browser could not start microphone recording.');
        draw();
        return;
      }
      rec.stage = 'recording';
      rec.timer = win.setTimeout(function () { if (recorder.state !== 'inactive') recorder.stop(); }, RECORD_MS);
      setText('make-said', 'Recording sentence ' + n + '. Press Stop when you finish.');
      draw();
      var stopBtn = doc.querySelector('[data-record="' + n + '"]');
      if (stopBtn) stopBtn.focus();
    }, function (error) {
      if (state.rec !== rec) return;
      state.rec = null;
      var name = error && error.name;
      setText('make-problem', name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError'
        ? 'Microphone permission was refused. Allow it in the browser address bar to record your voice, or use the computer voice.'
        : name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError'
          ? 'No microphone was found on this device.'
          : name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError'
            ? 'The microphone is busy in another app or tab.'
            : 'This browser could not open the microphone.');
      draw();
    });
  }

  // ---------------------------------------------------------------------------
  // Step 1: the passage, as the sentences the file will read
  // ---------------------------------------------------------------------------
  function countEnglishSyllables(rawWord) {
    var clean = String(rawWord || '').toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (!clean) return 0;
    if (table && typeof table.lookup === 'function') {
      var found = table.lookup(clean);
      if (found && Array.isArray(found.parts) && found.parts.length) return found.parts.length;
    }
    if (clean.length <= 3) return 1;
    var trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    var groups = trimmed.match(/[aeiouy]{1,2}/g);
    return Math.max(1, groups ? groups.length : 1);
  }

  function updateReadability(sentences) {
    var box = $('passage-readability');
    var summaryEl = $('passage-readability-summary');
    var bodyEl = $('passage-readability-body');
    if (!box || !summaryEl || !bodyEl) return;
    var rows = Array.isArray(sentences) ? sentences : [];
    var words = [];
    rows.forEach(function (row) {
      var parts = String(row && row.text || '').split(/\s+/).filter(Boolean);
      for (var i = 0; i < parts.length; i++) words.push(parts[i]);
    });
    if (words.length < 10 || rows.length < 1) {
      box.hidden = true;
      bodyEl.textContent = '';
      return;
    }
    var lang = ($('f-lang') && $('f-lang').value) ? String($('f-lang').value).toLowerCase() : 'en';
    var avgSentLen = words.length / rows.length;
    box.hidden = false;
    if (lang !== 'en') {
      summaryEl.textContent = 'Reading level check (teacher only) · avg ' + avgSentLen.toFixed(1) + ' words/sentence';
      bodyEl.textContent = 'Average sentence length: ' + avgSentLen.toFixed(1) + ' words (' + count(words.length, 'word') + ' across ' + count(rows.length, 'sentence') + '). Flesch-Kincaid is calibrated for English prose only. Teacher estimate — never shown to students.';
      return;
    }
    var totalSyllables = 0;
    var multiSyllableCount = 0;
    var countedWords = 0;
    for (var w = 0; w < words.length; w++) {
      var syl = countEnglishSyllables(words[w]);
      if (syl > 0) {
        countedWords += 1;
        totalSyllables += syl;
        if (syl >= 3) multiSyllableCount += 1;
      }
    }
    if (!countedWords) {
      box.hidden = true;
      return;
    }
    var fkGrade = Math.max(0, 0.39 * avgSentLen + 11.8 * (totalSyllables / countedWords) - 15.59);
    var fkEase = Math.max(0, Math.min(100, Math.round(206.835 - 1.015 * avgSentLen - 84.6 * (totalSyllables / countedWords))));
    var easeBand = fkEase >= 80 ? 'Very easy' : fkEase >= 70 ? 'Easy' : fkEase >= 60 ? 'Plain English' : fkEase >= 50 ? 'Fairly difficult' : 'Difficult';
    var multiPct = Math.round((multiSyllableCount / countedWords) * 100);
    summaryEl.textContent = 'Reading level check (teacher only) · ~Grade ' + fkGrade.toFixed(1);
    var tip = multiPct >= 12 ? ' Many 3+ syllable words — turning on Syllables or Word meanings in Step 4 may help.' : '';
    bodyEl.textContent =
      'Flesch-Kincaid Grade: ~' + fkGrade.toFixed(1) +
      ' · Flesch Reading Ease: ' + fkEase + '/100 (' + easeBand + ')' +
      ' · Avg. sentence length: ' + avgSentLen.toFixed(1) + ' words' +
      ' · 3+ syllable words: ' + multiSyllableCount + ' (' + multiPct + '%).' +
      tip +
      ' Teacher estimate only (never shown to students; works best on English prose, not poetry or word lists).';
  }

  function updateSyllablePreview(sentences) {
    var statsEl = $('passage-stats');
    if (!statsEl || !statsEl.parentNode) return;
    var previewEl = $('syllable-preview');
    if (!previewEl) {
      previewEl = el('p', 'hint', '');
      previewEl.id = 'syllable-preview';
      previewEl.hidden = true;
      statsEl.parentNode.insertBefore(previewEl, statsEl.nextSibling);
    }
    var lang = ($('f-lang') && $('f-lang').value) ? String($('f-lang').value).toLowerCase() : 'en';
    var rows = Array.isArray(sentences) ? sentences : [];
    if (lang !== 'en' || !rows.length || !table) {
      previewEl.textContent = '';
      previewEl.hidden = true;
      return;
    }
    var seen = Object.create(null);
    var samples = [];
    for (var si = 0; si < rows.length && samples.length < 5; si++) {
      var rawWords = String((rows[si] && rows[si].text) || '').match(/[A-Za-z]+(?:'[A-Za-z]+)*/g) || [];
      for (var wi = 0; wi < rawWords.length && samples.length < 5; wi++) {
        var clean = rawWords[wi].toLowerCase();
        if (clean.length < 5 || seen[clean]) continue;
        var parts = syllablesOf(clean);
        if (Array.isArray(parts) && parts.length >= 2) {
          seen[clean] = true;
          samples.push(parts.join('\u00b7'));
        }
      }
    }
    if (!samples.length) {
      previewEl.textContent = '';
      previewEl.hidden = true;
      return;
    }
    previewEl.textContent = 'Syllable breaks preview: ' + samples.join(', ');
    previewEl.hidden = false;
  }

  function computePassageWordStats(rawText, sentencesOverride) {
    var rows = Array.isArray(sentencesOverride)
      ? sentencesOverride
      : (builder && typeof builder.splitPassage === 'function' ? builder.splitPassage(String(rawText || '')) : []);
    var words = rows.reduce(function (acc, row) {
      return acc + String((row && row.text) || '').split(/\s+/).filter(Boolean).length;
    }, 0);
    var mins = words > 0 ? Math.max(1, Math.round(words / 130)) : 0;
    return { words: words, mins: mins, sentences: rows };
  }

  function updatePassageStats(sentencesOverride) {
    var statsEl = $('passage-stats');
    var rawText = String(($('f-text') && $('f-text').value) || '');
    var info = computePassageWordStats(rawText, sentencesOverride);
    if (statsEl) {
      statsEl.setAttribute('data-read-along-stats', 'true');
      statsEl.setAttribute('role', 'status');
      statsEl.setAttribute('aria-live', 'polite');
      if (info.words > 0) {
        var paceCue = info.words < 45
          ? 'short warm-up text'
          : (info.words <= 180 ? 'good length for a 1-minute repeated-reading sprint' : 'multi-minute guided read-along');
        statsEl.textContent = count(info.words, 'word') + ' \u00b7 ~' + info.mins + ' min read-aloud \u00b7 ' + paceCue;
        statsEl.hidden = false;
      } else {
        statsEl.textContent = '';
        statsEl.hidden = true;
      }
    }
    var copyBtn = $('ra-copy-passage');
    if (copyBtn) copyBtn.disabled = info.words === 0;
    return info;
  }

  function buildReadAlongCopyPayload() {
    var rawText = String(($('f-text') && $('f-text').value) || '');
    var rows = (builder && typeof builder.splitPassage === 'function')
      ? builder.splitPassage(rawText)
      : (state.sentences || []);
    var info = computePassageWordStats(rawText, rows);
    if (!info.words) return { text: '', words: 0, vocabCount: 0 };
    var titleTxt = String(($('f-title') && $('f-title').value) || '').trim() || 'Read-Along Passage';
    var paras = [];
    var cur = [];
    rows.forEach(function (row, idx) {
      var t = String((row && row.text) || '').trim();
      if (!t) return;
      if (row.heading) {
        if (cur.length) { paras.push(cur.join(' ')); cur = []; }
        paras.push(t);
        return;
      }
      if ((row.para || row.pageBreak) && idx > 0 && cur.length) {
        paras.push(cur.join(' '));
        cur = [t];
      } else {
        cur.push(t);
      }
    });
    if (cur.length) paras.push(cur.join(' '));

    var vocabLines = [];
    var seenVocab = Object.create(null);
    var addVocab = function (term, detail) {
      var w = String(term || '').replace(/\s+/g, ' ').trim();
      if (!w) return;
      var k = w.toLowerCase();
      if (seenVocab[k]) return;
      seenVocab[k] = true;
      var d = String(detail || '').replace(/\s+/g, ' ').trim();
      vocabLines.push('- ' + w + (d ? (': ' + d) : ''));
    };
    previewWordsPayload().forEach(function (pw) {
      if (pw && pw.w) addVocab(pw.w, pw.d || '');
    });
    var stateGloss = cleanGlossaryObj(state.bilingualGlossary);
    var gloss = Object.keys(stateGloss).length
      ? stateGloss
      : ($('f-glossary') ? parseGlossaryText($('f-glossary').value) : {});
    Object.keys(gloss).forEach(function (term) {
      var map = gloss[term];
      var pairs = Object.keys(map).map(function (c) { return c + ': ' + map[c]; }).join(', ');
      addVocab(term, pairs);
    });
    activeCustomSupports().forEach(function (sup) {
      if (sup && sup.quote) addVocab(sup.quote, sup.text || '');
    });

    var lines = [
      titleTxt,
      count(info.words, 'word') + ' \u00b7 ~' + info.mins + ' min read-aloud',
      '',
      paras.join('\n\n'),
    ];
    if (vocabLines.length) {
      lines.push('', 'Vocabulary words:');
      vocabLines.forEach(function (vl) { lines.push(vl); });
    }
    return { text: lines.join('\n'), words: info.words, vocabCount: vocabLines.length };
  }

  function mountCopyPassageButton() {
    var loadBtn = $('passage-load');
    if (!loadBtn || !loadBtn.parentNode || $('ra-copy-passage')) return;
    var row = loadBtn.parentNode;
    var btn = el('button', 'btn btn-small', 'Copy passage & words');
    btn.type = 'button';
    btn.id = 'ra-copy-passage';
    btn.setAttribute('data-read-along-copy', 'true');
    btn.disabled = true;
    var status = el('span', 'hint', '');
    status.id = 'ra-copy-passage-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    var resetTimer = 0;
    btn.addEventListener('click', function () {
      var payload = buildReadAlongCopyPayload();
      if (!payload.text) {
        status.textContent = 'Type or load a passage first.';
        return;
      }
      copyTextSafe(payload.text, function () {
        btn.textContent = 'Copied';
        status.textContent = 'Copied passage' + (payload.vocabCount ? (' and ' + count(payload.vocabCount, 'vocabulary word')) : '') + ' to clipboard.';
        win.clearTimeout(resetTimer);
        resetTimer = win.setTimeout(function () { btn.textContent = 'Copy passage & words'; }, 2000);
      }, function () {
        status.textContent = 'Could not copy the passage on this browser.';
      });
    });
    var sel = $('f-starter-passage');
    if (sel && sel.parentNode === row && sel.nextSibling) {
      row.insertBefore(btn, sel.nextSibling);
      row.insertBefore(status, btn.nextSibling);
    } else {
      row.appendChild(btn);
      row.appendChild(status);
    }
  }

  function readPassage() {
    var text = String($('f-text').value || '');
    state.sentences = builder.splitPassage(text);
    state.total = builder.sentenceCount(text);
    var n = state.sentences.length, line = '';
    if (n) line = count(n, 'sentence') + ', on ' + count(pages(), 'page') + ' of the file.';
    if (state.total > n) line += ' A read-along has at most ' + builder.MAX_SENTENCES + ' sentences, so the last ' + count(state.total - n, 'sentence') + ' of this passage ' + (state.total - n === 1 ? 'is' : 'are') + ' left out.';
    setText('text-said', line);
    updatePassageStats(state.sentences);
    updateSyllablePreview(state.sentences);
    updateReadability(state.sentences);
    syncStationBilingualUi();
  }

  function stateLine(row) {
    var key = keyOf(row);
    if (state.rec && state.rec.key === key) {
      if (state.rec.stage === 'asking') return 'Waiting for microphone...';
      if (state.rec.stage === 'recording') return 'Recording now...';
      return 'Saving recording...';
    }
    var clip = clipOf(row);
    if (!clip) return absentClips['clips:' + key] ? 'Recording missing from this draft.' : 'No recording yet.';
    var who = clip.source === 'teacher' ? ' (your voice)' : '';
    return 'Recorded' + who + (clip.ms ? ', ' + (clip.ms / 1000).toFixed(1) + ' seconds.' : '.');
  }

  function draw() {
    var list = $('line-rows');
    if (!list) return;
    list.textContent = '';
    var busyMic = !!state.rec;
    var mode = pageMode();
    var groups = pageGroups();
    var totalPages = groups.length;
    var pageStartMap = {};
    var cursor = 0;
    groups.forEach(function (g, gi) {
      pageStartMap[cursor] = gi + 1;
      cursor += g.length;
    });
    if (state.sentences.length && mode === 'scroll') {
      var scrollHead = el('li', 'ra-page-sep');
      scrollHead.setAttribute('data-page-header', '1');
      scrollHead.appendChild(el('span', '', 'All on one page (scroll down)'));
      var toPages = el('button', 'btn btn-small ra-split-btn', 'Use separate pages');
      toPages.type = 'button';
      toPages.setAttribute('data-use-pages', 'auto');
      toPages.disabled = state.making || busyMic;
      toPages.addEventListener('click', function () {
        if ($('f-page-mode')) $('f-page-mode').value = 'auto';
        state.unsaved = true;
        readPassage();
        draw();
        refreshFile();
      });
      scrollHead.appendChild(toPages);
      list.appendChild(scrollHead);
    }
    state.sentences.forEach(function (row, index) {
      var pageNum = pageStartMap[index] || 0;
      if (mode !== 'scroll' && pageNum > 0) {
        var sep = el('li', 'ra-page-sep');
        sep.setAttribute('data-page-header', String(pageNum));
        sep.appendChild(el('span', '', totalPages === 1 ? 'Page 1 of 1' : 'Page ' + pageNum + ' of ' + totalPages));
        if (pageNum > 1) {
          var joinBtn = el('button', 'btn btn-small ra-split-btn', 'Join with page ' + (pageNum - 1));
          joinBtn.type = 'button';
          joinBtn.setAttribute('data-join-page', String(index));
          joinBtn.disabled = state.making || busyMic;
          joinBtn.addEventListener('click', function () { togglePageBreak(index, false); });
          sep.appendChild(joinBtn);
        }
        list.appendChild(sep);
      } else if (mode !== 'scroll' && index > 0) {
        var splitLi = el('li', 'ra-split-sep');
        splitLi.hidden = mode !== 'custom';
        var splitBtn = el('button', 'btn btn-small ra-split-btn', 'Split page here');
        splitBtn.type = 'button';
        splitBtn.setAttribute('data-split-page', String(index));
        splitBtn.setAttribute('aria-label', 'Start a new page before sentence ' + (index + 1));
        splitBtn.disabled = state.making || busyMic;
        splitBtn.addEventListener('click', function () { togglePageBreak(index, true); });
        splitLi.appendChild(splitBtn);
        list.appendChild(splitLi);
      }
      var clip = clipOf(row), n = index + 1, key = keyOf(row);
      var isThisRec = !!(state.rec && state.rec.key === key);
      var item = el('li', 'voice-row' + (clip ? ' is-made' : '') + (row.para ? ' ra-para' : ''));
      item.setAttribute('data-line', String(n));
      var rowCue = isThisRec ? 'recording' : (clip ? 'recorded' : 'unrecorded');
      var rowCueLabel = isThisRec ? '[REC]' : (clip ? '[Audio]' : '[Text]');
      item.setAttribute('data-cvd-cue', rowCue);
      var sentenceText = el('span', 'ra-text', row.text);
      sentenceText.lang = passageLang();
      sentenceText.dir = 'auto';
      item.appendChild(sentenceText);
      var cueBadge = el('span', 'ra-state-cue', rowCueLabel);
      cueBadge.setAttribute('data-cvd-cue', rowCue);
      item.appendChild(cueBadge);
      item.appendChild(el('span', 'voice-state', stateLine(row)));
      if (clip && !isThisRec) {
        var play = el('button', 'btn btn-small', 'Play');
        play.type = 'button';
        play.setAttribute('aria-label', 'Play sentence ' + n);
        play.setAttribute('data-play', String(n));
        play.disabled = busyMic;
        play.addEventListener('click', function () { playClip(row); });
        item.appendChild(play);
      }
      var recBtn = el('button', 'btn btn-small', isThisRec && state.rec.stage === 'recording' ? 'Stop' : 'Record');
      recBtn.type = 'button';
      recBtn.setAttribute('aria-label', isThisRec && state.rec.stage === 'recording' ? 'Stop recording sentence ' + n : 'Record sentence ' + n + ' with microphone');
      recBtn.setAttribute('data-record', String(n));
      recBtn.disabled = state.making || (busyMic && !(isThisRec && state.rec.stage === 'recording'));
      recBtn.addEventListener('click', function () { record(row, n); });
      item.appendChild(recBtn);
      var make = el('button', 'btn btn-small', clip ? 'Make again' : 'Make recording');
      make.type = 'button';
      make.setAttribute('aria-label', (clip ? 'Make the recording of sentence ' + n + ' again' : 'Make a recording of sentence ' + n));
      make.setAttribute('data-make', String(n));
      make.disabled = !state.ready || state.making || busyMic;
      make.addEventListener('click', function () { makeSome([row], n); });
      item.appendChild(make);
      if (clip && !isThisRec) {
        var rm = el('button', 'btn btn-small', 'Remove');
        rm.type = 'button';
        rm.setAttribute('aria-label', 'Remove recording for sentence ' + n);
        rm.setAttribute('data-remove', String(n));
        rm.disabled = state.making || busyMic;
        rm.addEventListener('click', function () {
          delete state.clips[key];
          state.unsaved = true;
          draw();
          refreshFile();
        });
        item.appendChild(rm);
      }
      list.appendChild(item);
    });
    syncSupportLineOptions();
    syncCheckPageAndEvidence();
    drawSupports();
    drawQuestions();
    var need = needing().length;
    var needSup = needingSupports().length;
    var needGloss = needingGlossary().length;
    var makeAllBtn = $('make-all');
    if (makeAllBtn) {
      makeAllBtn.disabled = !state.ready || state.making || busyMic || !(need || needSup || needGloss);
      if (needGloss > 0) {
        var partsMake = [];
        if (need > 0) partsMake.push(count(need, 'sentence'));
        if (needSup > 0) partsMake.push(count(needSup, 'custom support'));
        partsMake.push(count(needGloss, 'word meaning'));
        makeAllBtn.textContent = 'Make recordings for ' + (partsMake.length === 1 ? partsMake[0] : (partsMake.length === 2 ? partsMake[0] + ' and ' + partsMake[1] : partsMake[0] + ', ' + partsMake[1] + ', and ' + partsMake[2]));
      } else if (needSup > 0 && need === 0) {
        makeAllBtn.textContent = 'Make recordings for ' + count(needSup, 'custom support');
      } else if (needSup > 0 && need > 0) {
        makeAllBtn.textContent = 'Make recordings for ' + count(need, 'sentence') + ' and ' + count(needSup, 'custom support');
      } else {
        makeAllBtn.textContent = need && need < state.sentences.length ? 'Make the recordings for the ' + count(need, 'sentence') + ' that ' + (need === 1 ? 'has' : 'have') + ' none'
          : need ? 'Make the recordings for ' + (need === 1 ? 'the sentence' : 'all ' + need + ' sentences') : 'Make the recordings';
      }
    }
    show('stop', state.making);
    syncVoiceUi();
    if (!state.making && !busyMic) {
      if (!state.sentences.length) setText('make-said', state.ready ? 'Type a passage in step 1.' : 'Type a passage in step 1 first.');
      else if (!voiceForPassage()) setText('make-said', 'Record with your microphone or save the passage without recordings.');
      else if (!state.ready) setText('make-said', 'Record any sentence with your microphone below, get the computer voice in step 2, or save as a reading file without recordings in step 4.');
      else if (need === state.sentences.length) setText('make-said', 'The voice is ready. Press the button to make ' + (need === 1 ? 'the recording' : 'the ' + need + ' recordings') + '.');
    }
    if (classPassage) drawClassRecording();
  }

  function syncSupportLineOptions() {
    var sel = $('sup-line');
    if (!sel) return;
    var prev = sel.value;
    sel.textContent = '';
    state.sentences.forEach(function (row, idx) {
      var opt = doc.createElement('option');
      opt.value = String(idx);
      var snip = row.text.length > 56 ? row.text.slice(0, 55).trim() + '\u2026' : row.text;
      opt.textContent = 'Sentence ' + (idx + 1) + ': ' + snip;
      sel.appendChild(opt);
    });
    if (prev && Number(prev) >= 0 && Number(prev) < state.sentences.length) sel.value = prev;
    else if (state.sentences.length) sel.value = '0';
    sel.disabled = !state.sentences.length;
    if ($('sup-add')) $('sup-add').disabled = !state.sentences.length;
  }
  function openSupportComposerForLine(idx) {
    var panel = $('custom-supports-panel');
    if (panel) panel.open = true;
    syncSupportLineOptions();
    if ($('sup-line') && idx >= 0 && idx < state.sentences.length) $('sup-line').value = String(idx);
    if ($('sup-quote')) $('sup-quote').focus();
  }
  function playAudioUri(uri, errTarget) {
    if (!uri) return;
    try { if (state.playing) state.playing.pause(); } catch (_) {}
    var audio = new win.Audio(uri);
    state.playing = audio;
    audio.play().catch(function () { setText(errTarget || 'make-problem', 'This browser could not play that recording.'); });
  }
  function recordSupport(sup) {
    if (!sup || state.making) return;
    var spKey = 'sup:' + supportSpeechKey(sup);
    if (state.rec && state.rec.key === spKey && state.rec.stage === 'recording') {
      try { if (state.rec.recorder && state.rec.recorder.state !== 'inactive') state.rec.recorder.stop(); } catch (_) {}
      return;
    }
    if (state.rec) return;
    try { if (state.playing) state.playing.pause(); } catch (_) {}
    setText('sup-problem', '');
    var media = win.navigator && win.navigator.mediaDevices;
    if (!media || typeof media.getUserMedia !== 'function' || typeof win.MediaRecorder !== 'function') {
      setText('sup-problem', 'This browser cannot record from a microphone here.');
      return;
    }
    var rec = { key: spKey, sup: sup, stage: 'asking', chunks: [], cancelled: false, timer: 0, stream: null, recorder: null };
    state.rec = rec;
    setText('sup-said', 'Allow the microphone to record this support.');
    draw();
    var asked;
    try { asked = media.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); } catch (err) { asked = Promise.reject(err); }
    Promise.resolve(asked).then(function (stream) {
      if (rec.cancelled || state.rec !== rec) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {} return; }
      rec.stream = stream;
      var mime = pickRecorderMime();
      var recorder;
      try { recorder = mime ? new win.MediaRecorder(stream, { mimeType: mime }) : new win.MediaRecorder(stream); } catch (_) {
        try { recorder = new win.MediaRecorder(stream); } catch (__) {
          releaseMic(); state.rec = null; setText('sup-problem', 'This browser could not start microphone recording.'); draw(); return;
        }
      }
      rec.recorder = recorder;
      recorder.onerror = function () {
        releaseMic(); if (state.rec !== rec) return; state.rec = null;
        setText('sup-problem', 'This browser could not finish microphone recording. Try again.'); draw();
      };
      recorder.ondataavailable = function (ev) { if (ev && ev.data && ev.data.size) rec.chunks.push(ev.data); };
      recorder.onstop = function () {
        releaseMic();
        if (rec.cancelled || state.rec !== rec) return;
        if (!rec.chunks.length) { state.rec = null; setText('sup-problem', 'Nothing was heard. Try again.'); draw(); return; }
        rec.stage = 'working';
        setText('sup-said', 'Finishing your support recording...');
        draw();
        var blobType = (rec.chunks[0] && rec.chunks[0].type) || recorder.mimeType || mime || 'audio/webm';
        var blob = new win.Blob(rec.chunks, { type: blobType });
        readBlobBuffer(blob).then(decodeRecording).then(function (samples) {
          if (state.rec !== rec) return null;
          var spoken = trimSilence(samples, MIC_RATE);
          if (!spoken) { state.rec = null; setText('sup-problem', 'Nothing was heard. Try again.'); draw(); return null; }
          var wav = encodeWavBytes(spoken, MIC_RATE);
          var ms = Math.round(spoken.length / MIC_RATE * 1000);
          var encode = state.mp3 ? Promise.resolve(true) : (engine && typeof engine.getMp3 === 'function' ? engine.getMp3() : Promise.resolve(false));
          return encode.then(function (hasMp3) {
            if (state.rec !== rec) return;
            if (hasMp3) state.mp3 = true;
            var mp3 = hasMp3 && engine && typeof engine.wavToMp3 === 'function' ? engine.wavToMp3(wav, MP3_KBPS) : null;
            var uri = mp3 ? engine.toDataUri(mp3, 'audio/mpeg') : ('data:audio/wav;base64,' + bytesToBase64(wav));
            if (uri.length > builder.MAX_CLIP_CHARS) { state.rec = null; setText('sup-problem', 'That recording is too long to keep.'); draw(); return; }
            state.supportClips[supportSpeechKey(sup)] = { uri: uri, ms: ms, voice: '', source: 'teacher' };
            state.unsaved = true;
            state.rec = null;
            setText('sup-said', 'Recorded support with your voice.');
            draw();
            refreshFile();
          });
        }).catch(function (err) {
          if (state.rec !== rec) return;
          state.rec = null;
          setText('sup-problem', said(err) || 'Could not keep that support recording.');
          draw();
        });
      };
      rec.stage = 'recording';
      try {
        recorder.start();
      } catch (_) {
        releaseMic();
        if (state.rec === rec) state.rec = null;
        setText('sup-problem', 'This browser could not start microphone recording.');
        draw();
        return;
      }
      rec.timer = win.setTimeout(function () { if (state.rec === rec && recorder.state === 'recording') { try { recorder.stop(); } catch (_) {} } }, RECORD_MS);
      setText('sup-said', 'Recording support now. Press Stop when done.');
      draw();
    }, function () {
      releaseMic();
      if (state.rec !== rec) return;
      state.rec = null;
      setText('sup-problem', 'Microphone permission was refused or no microphone is available.');
      draw();
    });
  }
  function recordQuestion(q) {
    if (!q || !q.prompt || state.making) return;
    var qKey = 'chk:' + q.id;
    if (state.rec && state.rec.key === qKey && state.rec.stage === 'recording') {
      try { if (state.rec.recorder && state.rec.recorder.state !== 'inactive') state.rec.recorder.stop(); } catch (_) {}
      return;
    }
    if (state.rec) return;
    try { if (state.playing) state.playing.pause(); } catch (_) {}
    setText('chk-problem', '');
    var media = win.navigator && win.navigator.mediaDevices;
    if (!media || typeof media.getUserMedia !== 'function' || typeof win.MediaRecorder !== 'function') {
      setText('chk-problem', 'This browser cannot record from a microphone here.');
      return;
    }
    var rec = { key: qKey, q: q, stage: 'asking', chunks: [], cancelled: false, timer: 0, stream: null, recorder: null };
    state.rec = rec;
    setText('chk-said', 'Allow the microphone to record this question.');
    drawQuestions();
    draw();
    var asked;
    try { asked = media.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); } catch (err) { asked = Promise.reject(err); }
    Promise.resolve(asked).then(function (stream) {
      if (rec.cancelled || state.rec !== rec) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {} return; }
      rec.stream = stream;
      var mime = pickRecorderMime();
      var recorder;
      try { recorder = mime ? new win.MediaRecorder(stream, { mimeType: mime }) : new win.MediaRecorder(stream); } catch (_) {
        try { recorder = new win.MediaRecorder(stream); } catch (__) {
          releaseMic(); state.rec = null; setText('chk-problem', 'This browser could not start microphone recording.'); drawQuestions(); draw(); return;
        }
      }
      rec.recorder = recorder;
      recorder.onerror = function () {
        releaseMic(); if (state.rec !== rec) return; state.rec = null;
        setText('chk-problem', 'This browser could not finish microphone recording. Try again.'); drawQuestions(); draw();
      };
      recorder.ondataavailable = function (ev) { if (ev && ev.data && ev.data.size) rec.chunks.push(ev.data); };
      recorder.onstop = function () {
        releaseMic();
        if (rec.cancelled || state.rec !== rec) return;
        if (!rec.chunks.length) { state.rec = null; setText('chk-problem', 'Nothing was heard. Try again.'); drawQuestions(); draw(); return; }
        rec.stage = 'working';
        setText('chk-said', 'Finishing your question recording...');
        drawQuestions();
        draw();
        var blobType = (rec.chunks[0] && rec.chunks[0].type) || recorder.mimeType || mime || 'audio/webm';
        var blob = new win.Blob(rec.chunks, { type: blobType });
        readBlobBuffer(blob).then(decodeRecording).then(function (samples) {
          if (state.rec !== rec) return null;
          var spoken = trimSilence(samples, MIC_RATE);
          if (!spoken) { state.rec = null; setText('chk-problem', 'Nothing was heard. Try again.'); drawQuestions(); draw(); return null; }
          var wav = encodeWavBytes(spoken, MIC_RATE);
          var ms = Math.round(spoken.length / MIC_RATE * 1000);
          var encode = state.mp3 ? Promise.resolve(true) : (engine && typeof engine.getMp3 === 'function' ? engine.getMp3() : Promise.resolve(false));
          return encode.then(function (hasMp3) {
            if (state.rec !== rec) return;
            if (hasMp3) state.mp3 = true;
            var mp3 = hasMp3 && engine && typeof engine.wavToMp3 === 'function' ? engine.wavToMp3(wav, MP3_KBPS) : null;
            var uri = mp3 ? engine.toDataUri(mp3, 'audio/mpeg') : ('data:audio/wav;base64,' + bytesToBase64(wav));
            if (uri.length > builder.MAX_CLIP_CHARS) { state.rec = null; setText('chk-problem', 'That recording is too long to keep.'); drawQuestions(); draw(); return; }
            state.questionClips[q.prompt] = { uri: uri, ms: ms, voice: '', source: 'teacher' };
            state.unsaved = true;
            state.rec = null;
            setText('chk-said', 'Recorded question with your voice.');
            drawQuestions();
            draw();
            refreshFile();
          });
        }).catch(function (err) {
          if (state.rec !== rec) return;
          state.rec = null;
          setText('chk-problem', said(err) || 'Could not keep that question recording.');
          drawQuestions();
          draw();
        });
      };
      rec.stage = 'recording';
      try {
        recorder.start();
      } catch (_) {
        releaseMic();
        if (state.rec === rec) state.rec = null;
        setText('chk-problem', 'This browser could not start microphone recording.');
        drawQuestions();
        draw();
        return;
      }
      rec.timer = win.setTimeout(function () { if (state.rec === rec && recorder.state === 'recording') { try { recorder.stop(); } catch (_) {} } }, RECORD_MS);
      setText('chk-said', 'Recording question now. Press Stop when done.');
      drawQuestions();
      draw();
    }, function () {
      releaseMic();
      if (state.rec !== rec) return;
      state.rec = null;
      setText('chk-problem', 'Microphone permission was refused or no microphone is available.');
      drawQuestions();
      draw();
    });
  }
  function makeOneSupport(sup, signal) {
    var voice = voiceForPassage();
    var spoken = supportSpeechKey(sup);
    if (!spoken) return Promise.resolve();
    if (signal && signal.aborted) return Promise.reject(abortError());
    return engine.speak(spoken, voice, { signal: signal }).then(function (wav) {
      if (signal && signal.aborted) throw abortError();
      var mp3 = state.mp3 ? engine.wavToMp3(wav, MP3_KBPS) : null;
      if (signal && signal.aborted) throw abortError();
      var uri = mp3 ? engine.toDataUri(mp3, 'audio/mpeg') : engine.toDataUri(wav, 'audio/wav');
      if (uri.length > builder.MAX_CLIP_CHARS) throw new Error('too long');
      state.supportClips[spoken] = { uri: uri, ms: engine.wavMs(wav), voice: voice, source: 'computer' };
      state.unsaved = true;
    });
  }
  function drawSupports() {
    var list = $('support-rows');
    var nowEl = $('custom-supports-now');
    var sups = activeCustomSupports();
    var recCount = sups.filter(function (s) { return !!supportClipOf(s); }).length;
    if (nowEl) {
      nowEl.textContent = sups.length ? (count(sups.length, 'support') + (recCount ? ' \u00b7 ' + recCount + ' recorded' : '')) : 'None added';
    }
    if (!list) return;
    list.textContent = '';
    var busyMic = !!state.rec;
    sups.forEach(function (sup, supIdx) {
      var supNum = supIdx + 1;
      var clip = supportClipOf(sup);
      var spKey = 'sup:' + supportSpeechKey(sup);
      var isThisRec = !!(state.rec && state.rec.key === spKey);
      var li = el('li', 'voice-row' + (clip ? ' is-made' : ''));
      li.setAttribute('data-support-row', sup.id);
      var meta = el('div', 'ra-sup-meta');
      if (sup.imgUri) {
        var img = doc.createElement('img');
        img.className = 'ra-sup-thumb';
        img.src = sup.imgUri;
        img.alt = sup.alt || sup.quote || 'Support picture';
        meta.appendChild(img);
      }
      var copy = el('div', 'ra-sup-copy');
      copy.appendChild(el('span', 'ra-sup-head', 'Sentence ' + (sup.line + 1) + (sup.quote ? ' \u2014 "' + sup.quote + '"' : '')));
      copy.appendChild(el('span', 'ra-sup-body', sup.text));
      meta.appendChild(copy);
      li.appendChild(meta);
      var statusText = isThisRec
        ? (state.rec.stage === 'recording' ? 'Recording now...' : 'Saving recording...')
        : (clip ? ('Recorded' + (clip.source === 'teacher' ? ' (your voice)' : ' (computer voice)') + '.') : 'No recording yet.');
      li.appendChild(el('span', 'voice-state', statusText));
      if (clip && !isThisRec) {
        var playBtn = el('button', 'btn btn-small', 'Play');
        playBtn.type = 'button';
        playBtn.setAttribute('data-sup-play', sup.id);
        playBtn.setAttribute('aria-label', 'Play support ' + supNum);
        playBtn.disabled = busyMic;
        playBtn.addEventListener('click', function () { playAudioUri(clip.uri, 'sup-problem'); });
        li.appendChild(playBtn);
      }
      var isRecSupNow = isThisRec && state.rec.stage === 'recording';
      var recBtn = el('button', 'btn btn-small', isRecSupNow ? 'Stop' : 'Record');
      recBtn.type = 'button';
      recBtn.setAttribute('data-sup-record', sup.id);
      recBtn.setAttribute('aria-label', (isRecSupNow ? 'Stop recording support ' : 'Record support ') + supNum);
      recBtn.disabled = state.making || (busyMic && !isRecSupNow);
      recBtn.addEventListener('click', function () { recordSupport(sup); });
      li.appendChild(recBtn);
      var mkBtn = el('button', 'btn btn-small', clip ? 'Make again' : 'Make with voice');
      mkBtn.type = 'button';
      mkBtn.setAttribute('data-sup-make', sup.id);
      mkBtn.setAttribute('aria-label', (clip ? 'Make again with voice for support ' : 'Make with voice for support ') + supNum);
      mkBtn.disabled = !state.ready || state.making || busyMic;
      mkBtn.addEventListener('click', function () { makeSome([], 0, [sup]); });
      li.appendChild(mkBtn);
      var rmBtn = el('button', 'btn btn-small', 'Remove');
      rmBtn.type = 'button';
      rmBtn.setAttribute('data-sup-remove', sup.id);
      rmBtn.setAttribute('aria-label', 'Remove support ' + supNum);
      rmBtn.disabled = state.making || busyMic;
      rmBtn.addEventListener('click', function () {
        state.customSupports = state.customSupports.filter(function (x) { return x.id !== sup.id; });
        state.unsaved = true;
        draw();
        refreshFile();
      });
      li.appendChild(rmBtn);
      list.appendChild(li);
    });
  }
  function clearDraftSupportPic() {
    state.draftPictureMissing = false;
    state.draftSupImg = '';
    state.draftSupAlt = '';
    state.draftSupSet = '';
    state.draftSupCredit = '';
    if ($('sup-pic-preview')) { $('sup-pic-preview').src = ''; $('sup-pic-preview').alt = ''; $('sup-pic-preview').hidden = true; }
    if ($('sup-pic-credit')) { $('sup-pic-credit').textContent = ''; $('sup-pic-credit').hidden = true; }
    if ($('sup-pic-clear')) $('sup-pic-clear').hidden = true;
  }
  function closeSupportPicPicker() {
    show('sup-pic-picker', false);
    if ($('sup-pic-offline')) $('sup-pic-offline').setAttribute('aria-expanded', 'false');
  }
  function selectDraftSupportPic(uri, altText, setName, creditNote) {
    if (!uri) return;
    state.draftPictureMissing = false;
    state.draftSupImg = uri;
    state.draftSupAlt = String(altText || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    state.draftSupSet = String(setName || '').toLowerCase();
    state.draftSupCredit = String(creditNote || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    if ($('sup-pic-preview')) {
      $('sup-pic-preview').src = uri;
      $('sup-pic-preview').alt = state.draftSupAlt || 'Support picture';
      $('sup-pic-preview').hidden = false;
    }
    if ($('sup-pic-credit')) {
      $('sup-pic-credit').textContent = state.draftSupCredit;
      $('sup-pic-credit').hidden = !state.draftSupCredit;
    }
    if ($('sup-pic-clear')) $('sup-pic-clear').hidden = false;
    closeSupportPicPicker();
    setText('sup-problem', '');
    setText('sup-said', 'Selected offline picture' + (state.draftSupAlt ? ': ' + state.draftSupAlt : '') + '.');
  }
  function defaultCreditForHit(hit) {
    if (hit && hit.credit) return String(hit.credit);
    var set = String((hit && hit.set) || '').toLowerCase();
    if (set === 'diagram' || (hit && hit.matchType === 'diagram')) return 'AlloFlow Curriculum Diagrams (AGPL-3.0)';
    if (set === 'openmoji') return 'OpenMoji 17.0.0 (CC BY-SA 4.0)';
    return 'Mulberry Symbols 3.6.1 (CC BY-SA 4.0)';
  }
  function renderSupportPicResults(hits, query) {
    var grid = $('sup-pic-results');
    if (!grid) return;
    grid.textContent = '';
    var usable = [];
    (Array.isArray(hits) ? hits : []).forEach(function (hit) {
      if (!hit || typeof hit.svg !== 'string') return;
      var uri = svgToDataUri(hit.svg);
      if (!uri) return;
      usable.push({
        uri: uri,
        word: String(hit.word || hit.label || ''),
        label: String(hit.label || hit.word || 'Picture'),
        alt: String(hit.alt || hit.label || hit.word || 'Support picture'),
        set: String(hit.set || (hit.matchType === 'diagram' ? 'diagram' : 'mulberry')).toLowerCase(),
        credit: defaultCreditForHit(hit),
      });
    });
    if (!usable.length) {
      setText('sup-pic-status', query ? ('No offline symbol or diagram matched "' + query + '". Try another word or choose a picture file.') : 'Type a word to search offline symbols and curriculum diagrams.');
      return;
    }
    setText('sup-pic-status', count(usable.length, 'offline picture') + (query ? (' for "' + query + '"') : '') + '. Select one to attach it.');
    usable.forEach(function (item) {
      var wrap = el('div', 'ra-sup-pick-item');
      wrap.setAttribute('role', 'listitem');
      var btn = el('button', 'ra-sup-pick-btn');
      btn.type = 'button';
      btn.setAttribute('data-sup-pick-word', item.word);
      btn.setAttribute('data-sup-pick-set', item.set);
      var kindLabel = item.set === 'diagram' ? 'Diagram' : 'Symbol';
      btn.setAttribute('aria-label', 'Attach ' + item.label + ' (' + kindLabel + ')');
      var img = doc.createElement('img');
      img.className = 'ra-sup-pick-img';
      img.src = item.uri;
      img.alt = '';
      btn.appendChild(img);
      btn.appendChild(el('span', 'ra-sup-pick-label', item.label));
      btn.appendChild(el('span', 'ra-sup-pick-kind', kindLabel));
      btn.addEventListener('click', function () {
        selectDraftSupportPic(item.uri, item.alt, item.set, item.credit);
      });
      wrap.appendChild(btn);
      grid.appendChild(wrap);
    });
  }
  function searchOfflineSupportPics(rawQuery) {
    var query = String(rawQuery || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    var seq = ++supPicSearchSeq;
    setText('sup-pic-status', 'Loading offline symbols and curriculum diagrams...');
    return ensurePictures().then(function () {
      if (seq !== supPicSearchSeq) return [];
      var matcher = getPictureMatcher();
      var extBank = getExtSymbolBank();
      var searchFn = matcher && (typeof matcher.searchSymbolsWithDiagrams === 'function'
        ? matcher.searchSymbolsWithDiagrams
        : (typeof matcher.searchSymbols === 'function' ? matcher.searchSymbols : null));
      var runSearch = searchFn
        ? Promise.resolve().then(function () {
            return searchFn.call(matcher, query, {
              symbols: symbolBank || extBank || null,
              readingSymbolsExt: extBank || null,
              preferDiagrams: true,
              limit: 18,
            });
          })
        : Promise.resolve([]);
      return runSearch.then(function (hits) {
        if (seq !== supPicSearchSeq) return [];
        var list = Array.isArray(hits) ? hits.slice() : [];
        if (!list.length && query && matcher && typeof matcher.getDiagram === 'function') {
          var one = matcher.getDiagram(query, '', query);
          if (one && typeof one.svg === 'string') list.push(one);
        }
        if (!list.length && !query && matcher && matcher.CURRICULUM_DIAGRAMS && typeof matcher.CURRICULUM_DIAGRAMS === 'object') {
          Object.keys(matcher.CURRICULUM_DIAGRAMS).slice(0, 18).forEach(function (k) {
            var d = matcher.CURRICULUM_DIAGRAMS[k];
            if (d && typeof d.svg === 'string') {
              list.push({ word: k, matchedKey: k, matchType: 'diagram', svg: d.svg, label: d.label || k, set: 'diagram', alt: d.label || k, credit: d.credit || '' });
            }
          });
        }
        renderSupportPicResults(list, query);
        return list;
      });
    }).catch(function () {
      if (seq === supPicSearchSeq) setText('sup-pic-status', 'Could not load offline symbols right now.');
      return [];
    });
  }
  function toggleSupportPicPicker() {
    var panel = $('sup-pic-picker');
    if (!panel) return;
    var opening = panel.hidden;
    panel.hidden = !opening;
    if ($('sup-pic-offline')) $('sup-pic-offline').setAttribute('aria-expanded', opening ? 'true' : 'false');
    if (!opening) return;
    var input = $('sup-pic-search');
    if (input) {
      var quoteVal = ($('sup-quote') && $('sup-quote').value) ? String($('sup-quote').value).trim() : '';
      if (quoteVal) input.value = quoteVal.slice(0, 60);
      input.focus();
      searchOfflineSupportPics(input.value);
    } else {
      searchOfflineSupportPics('');
    }
  }
  function addCustomSupportFromForm() {
    setText('sup-problem', '');
    setText('sup-said', '');
    if (!state.sentences.length) { setText('sup-problem', 'Type a passage in step 1 first.'); return; }
    var lineIdx = Math.floor(Number(($('sup-line') && $('sup-line').value) || 0));
    if (!isFinite(lineIdx) || lineIdx < 0 || lineIdx >= state.sentences.length) lineIdx = 0;
    var quote = builder.clipKey(($('sup-quote') && $('sup-quote').value) || '').slice(0, 80);
    var textVal = builder.clipKey(($('sup-text') && $('sup-text').value) || '').slice(0, 360);
    if (!textVal) { setText('sup-problem', 'Write an explanation or note before adding.'); if ($('sup-text')) $('sup-text').focus(); return; }
    var sup = {
      id: 'sup' + (state.nextSupSeq++),
      line: lineIdx,
      quote: quote,
      text: textVal,
      imgUri: state.draftSupImg || '',
      alt: state.draftSupAlt || quote || ('Note for sentence ' + (lineIdx + 1)),
      imgSet: state.draftSupSet || '',
      imgCredit: state.draftSupCredit || '',
    };
    state.customSupports.push(sup);
    clearDraftSupportPic();
    closeSupportPicPicker();
    if ($('sup-quote')) $('sup-quote').value = '';
    if ($('sup-text')) $('sup-text').value = '';
    state.unsaved = true;
    setText('sup-said', 'Added support for sentence ' + (lineIdx + 1) + '.');
    draw();
    refreshFile();
  }

  // ---------------------------------------------------------------------------
  // Optional Comprehension Check-In Questions (up to 10) & Saved Local Presets
  // ---------------------------------------------------------------------------
  var SKILL_LABELS = {
    main_idea: 'Main idea',
    key_detail: 'Key detail',
    sequence: 'Sequence',
    vocabulary_in_context: 'Vocabulary in context',
    inference: 'Inference',
    authors_purpose: "Author's purpose",
  };
  var starterIdxBySkill = Object.create(null);
  function readAlongHelpPlan() {
    var mode = ($('chk-help-mode') && $('chk-help-mode').value) || 'standard';
    if (!builder || typeof builder.cleanReadAlongHelpPlan !== 'function') return null;
    return builder.cleanReadAlongHelpPlan({ mode: mode });
  }
  function readAlongPhase() {
    return builder.clipKey(($('chk-phase') && $('chk-phase').value) || '').slice(0, 60);
  }
  function syncCheckPageAndEvidence() {
    var pageSel = $('chk-page');
    if (pageSel) {
      var prev = pageSel.value;
      var totalP = Math.max(1, pages());
      pageSel.textContent = '';
      var defOpt = doc.createElement('option');
      defOpt.value = '';
      defOpt.textContent = 'Last page (Page ' + totalP + ')';
      pageSel.appendChild(defOpt);
      for (var pi = 1; pi <= totalP; pi++) {
        var o = doc.createElement('option');
        o.value = String(pi);
        o.textContent = 'After page ' + pi;
        pageSel.appendChild(o);
      }
      if (prev && Number(prev) >= 1 && Number(prev) <= totalP) pageSel.value = prev;
      else pageSel.value = '';
    }
    var evHost = $('chk-evidence-list');
    if (evHost) {
      var checked = {};
      Array.prototype.forEach.call(evHost.querySelectorAll('input[type="checkbox"]:checked'), function (cb) { checked[cb.value] = true; });
      evHost.textContent = '';
      if (!state.sentences.length) {
        evHost.appendChild(el('span', 'hint', 'Type a passage in step 1 to select evidence sentences.'));
      } else {
        state.sentences.forEach(function (row, idx) {
          var lbl = doc.createElement('label');
          lbl.className = 'radio';
          var cb = doc.createElement('input');
          cb.type = 'checkbox';
          cb.value = String(idx);
          cb.setAttribute('data-chk-evidence', String(idx));
          cb.checked = !!checked[String(idx)];
          var snip = row.text.length > 72 ? row.text.slice(0, 71).trim() + '\u2026' : row.text;
          lbl.appendChild(cb);
          lbl.appendChild(el('span', '', 'Sentence ' + (idx + 1) + ': ' + snip));
          evHost.appendChild(lbl);
        });
      }
    }
    var hasSuggest = typeof win.AlloReadAlongSuggest === 'function';
    show('chk-suggest', hasSuggest);
    show('chk-no-ai-wrap', hasSuggest);
  }
  function syncCheckKindUi() {
    var kind = ($('chk-kind') && $('chk-kind').value) || 'mc';
    show('chk-mc-fields', kind === 'mc');
    show('chk-tf-fields', kind === 'tf');
    show('chk-order-fields', kind === 'order');
  }
  function insertCheckStarter() {
    var skill = ($('chk-skill') && $('chk-skill').value) || 'main_idea';
    var map = (builder && builder.QUESTION_STARTERS) || {};
    var list = map[skill] || map.main_idea || ['What is this page mostly about?'];
    var i = starterIdxBySkill[skill] || 0;
    var starter = list[i % list.length];
    starterIdxBySkill[skill] = i + 1;
    if ($('chk-prompt')) {
      $('chk-prompt').value = starter;
      $('chk-prompt').focus();
    }
    setText('chk-said', 'Filled a question starter for ' + (SKILL_LABELS[skill] || skill) + '. Edit it to fit your passage.');
  }
  function parseCheckChoices(raw) {
    var s = String(raw || '').trim();
    if (!s) return [];
    var parts = s.indexOf('\n') >= 0 ? s.split(/\r?\n/) : s.split(',');
    var out = [];
    for (var i = 0; i < parts.length && out.length < 4; i++) {
      var c = builder.clipKey(parts[i]).slice(0, 140);
      if (c) out.push(c);
    }
    return out;
  }
  function parseOrderEvents(raw) {
    var lines = String(raw || '').split(/\r?\n/);
    var out = [];
    for (var i = 0; i < lines.length && out.length < 4; i++) {
      var ev = builder.clipKey(lines[i]).slice(0, 140);
      if (ev) out.push(ev);
    }
    return out;
  }
  function drawDraftQuestions() {
    var list = $('chk-drafts');
    if (!list) return;
    var drafts = Array.isArray(state.draftQuestions) ? state.draftQuestions : [];
    list.textContent = '';
    list.hidden = !drafts.length;
    drafts.forEach(function (d, idx) {
      var li = el('li', 'voice-row');
      li.setAttribute('data-draft-row', String(idx));
      var copy = el('div', 'ra-sup-copy');
      copy.appendChild(el('span', 'ra-sup-head', 'Not checked \u2014 ' + d.prompt));
      var metaParts = [];
      if (d.skill && SKILL_LABELS[d.skill]) metaParts.push(SKILL_LABELS[d.skill]);
      if (d.page) metaParts.push('After page ' + d.page);
      if (Array.isArray(d.evidence) && d.evidence.length) metaParts.push('Evidence: sentence ' + d.evidence.map(function (n) { return n + 1; }).join(', '));
      if (metaParts.length) copy.appendChild(el('span', 'ra-sup-body', metaParts.join(' \u00b7 ')));
      li.appendChild(copy);
      var useBtn = el('button', 'btn btn-primary btn-small', 'Use this question');
      useBtn.type = 'button';
      useBtn.setAttribute('data-draft-use', String(idx));
      useBtn.addEventListener('click', function () {
        if ((state.questions || []).length >= MAX_QUESTIONS) {
          setText('chk-problem', 'You can add up to ' + MAX_QUESTIONS + ' comprehension questions.');
          return;
        }
        var accepted = Object.assign({}, d, { id: 'q' + (state.nextQSeq++), source: 'suggested, teacher checked' });
        var cleaned = builder.cleanQuestions([accepted], { maxPage: Math.max(1, pages()), maxSentences: state.sentences.length });
        if (cleaned.length) {
          state.questions.push(cleaned[0]);
          state.draftQuestions.splice(idx, 1);
          state.unsaved = true;
          setText('chk-said', 'Added checked question ' + state.questions.length + '.');
          drawDraftQuestions();
          drawQuestions();
          refreshFile();
        }
      });
      var dropBtn = el('button', 'btn btn-small', 'Discard');
      dropBtn.type = 'button';
      dropBtn.setAttribute('data-draft-drop', String(idx));
      dropBtn.addEventListener('click', function () {
        state.draftQuestions.splice(idx, 1);
        drawDraftQuestions();
      });
      li.appendChild(useBtn);
      li.appendChild(dropBtn);
      list.appendChild(li);
    });
  }
  function suggestCheckQuestions() {
    setText('chk-problem', '');
    setText('chk-said', '');
    if (typeof win.AlloReadAlongSuggest !== 'function') return;
    if ($('chk-no-ai') && $('chk-no-ai').checked) {
      setText('chk-problem', 'This passage is set as not for AI suggestions, so nothing was sent.');
      return;
    }
    if (!state.sentences.length) {
      setText('chk-problem', 'Type a passage in step 1 first.');
      return;
    }
    setText('chk-said', 'Getting draft questions to review...');
    Promise.resolve().then(function () {
      return win.AlloReadAlongSuggest({
        title: ($('f-title') && $('f-title').value) || '',
        sentences: state.sentences.map(function (r) { return r.text; }),
        pages: Math.max(1, pages()),
        maxQuestions: 6,
      });
    }).then(function (rawDrafts) {
      var cleaned = builder.cleanQuestions(Array.isArray(rawDrafts) ? rawDrafts.slice(0, 6) : [], { maxPage: Math.max(1, pages()), maxSentences: state.sentences.length });
      state.draftQuestions = cleaned;
      drawDraftQuestions();
      setText('chk-said', cleaned.length ? (count(cleaned.length, 'draft question') + ' ready. Each stays Not checked until you press Use this question.') : 'No draft questions were returned.');
    }).catch(function () {
      setText('chk-problem', 'Could not get draft questions right now.');
    });
  }
  function drawQuestions() {
    var list = $('chk-list');
    var nowEl = $('check-questions-now');
    var qs = Array.isArray(state.questions) ? state.questions : [];
    if (nowEl) nowEl.textContent = qs.length ? count(qs.length, 'question') : 'None added';
    if ($('chk-add')) $('chk-add').disabled = qs.length >= MAX_QUESTIONS;
    if (!list) return;
    list.textContent = '';
    qs.forEach(function (q, idx) {
      var li = el('li', 'voice-row');
      li.setAttribute('data-check-row', q.id);
      var copy = el('div', 'ra-sup-copy');
      var kindLabel = q.kind === 'mc' ? 'Multiple choice' : q.kind === 'tf' ? 'True or false' : q.kind === 'order' ? 'Put in order' : 'Open response';
      var tags = [kindLabel];
      if (q.skill && SKILL_LABELS[q.skill]) tags.push(SKILL_LABELS[q.skill]);
      if (q.page) tags.push('After page ' + q.page);
      if (Array.isArray(q.evidence) && q.evidence.length) tags.push('Evidence: S' + q.evidence.map(function (n) { return n + 1; }).join(', S'));
      copy.appendChild(el('span', 'ra-sup-head', 'Question ' + (idx + 1) + ' (' + tags.join(' \u00b7 ') + '): ' + q.prompt));
      if ((q.kind === 'mc' || q.kind === 'tf') && Array.isArray(q.choices) && q.choices.length) {
        var detail = q.choices.map(function (c, ci) {
          var mark = ci === q.answer ? ' [Correct]' : '';
          return wsLetterLabel(ci) + '. ' + c + mark;
        }).join('  |  ');
        copy.appendChild(el('span', 'ra-sup-body', detail));
      } else if (q.kind === 'order' && Array.isArray(q.events) && q.events.length) {
        copy.appendChild(el('span', 'ra-sup-body', q.events.map(function (e, ei) { return (ei + 1) + '. ' + e; }).join('  \u2192  ')));
      }
      var qClip = state.questionClips && state.questionClips[q.prompt];
      var qRecKey = 'chk:' + q.id;
      var qRecHere = !!(state.rec && state.rec.key === qRecKey);
      if (qClip && qClip.uri) {
        copy.appendChild(el('span', 'ra-sup-body', qClip.source === 'teacher' ? 'Voice: Recorded (your voice)' : 'Voice: Recorded (computer voice)'));
      }
      li.appendChild(copy);
      var qNum = idx + 1;
      if (qClip && qClip.uri) {
        var qPlayBtn = el('button', 'btn btn-small', 'Play');
        qPlayBtn.type = 'button';
        qPlayBtn.setAttribute('data-chk-play', q.id);
        qPlayBtn.setAttribute('aria-label', 'Play question ' + qNum);
        qPlayBtn.disabled = !!state.rec;
        qPlayBtn.addEventListener('click', function () { playAudioUri(qClip.uri, 'chk-problem'); });
        li.appendChild(qPlayBtn);
      }
      var qRecLabel = qRecHere && state.rec.stage === 'recording' ? 'Stop' : (qRecHere ? 'Wait...' : (qClip && qClip.source === 'teacher' ? 'Record again' : 'Record'));
      var qRecBtn = el('button', 'btn btn-small', qRecLabel);
      qRecBtn.type = 'button';
      qRecBtn.setAttribute('data-chk-record', q.id);
      qRecBtn.setAttribute('aria-label', (qRecHere && state.rec.stage === 'recording' ? 'Stop recording question ' : (qClip && qClip.source === 'teacher' ? 'Record again for question ' : 'Record question ')) + qNum);
      qRecBtn.disabled = state.making || (!!state.rec && !(qRecHere && state.rec.stage === 'recording'));
      qRecBtn.addEventListener('click', function () { recordQuestion(q); });
      li.appendChild(qRecBtn);
      var qVoiceBtn = el('button', 'btn btn-small', qClip ? 'Voice again' : 'Make voice');
      qVoiceBtn.type = 'button';
      qVoiceBtn.setAttribute('data-chk-voice', q.id);
      qVoiceBtn.setAttribute('aria-label', (qClip ? 'Voice again for question ' : 'Make voice for question ') + qNum);
      qVoiceBtn.disabled = !state.ready || state.making || !!state.rec;
      qVoiceBtn.addEventListener('click', function () {
        if (!state.ready || state.making || state.rec || !engine) return;
        var voice = voiceForPassage();
        state.making = true;
        draw();
        setText('chk-problem', '');
        setText('chk-said', 'Making question voice...');
        engine.speak(q.prompt, voice).then(function (wav) {
          var mp3 = state.mp3 ? engine.wavToMp3(wav, MP3_KBPS) : null;
          var uri = mp3 ? engine.toDataUri(mp3, 'audio/mpeg') : engine.toDataUri(wav, 'audio/wav');
          if (uri.length > builder.MAX_CLIP_CHARS) throw new Error('too long');
          state.questionClips[q.prompt] = { uri: uri, ms: engine.wavMs(wav), voice: voice, source: 'computer' };
          state.unsaved = true;
          state.making = false;
          setText('chk-said', 'Recorded voice for question ' + (idx + 1) + '.');
          draw();
          refreshFile();
        }).catch(function () {
          state.making = false;
          setText('chk-problem', 'Could not make the voice for that question.');
          draw();
        });
      });
      li.appendChild(qVoiceBtn);
      var rmBtn = el('button', 'btn btn-small', 'Remove');
      rmBtn.type = 'button';
      rmBtn.setAttribute('data-chk-remove', q.id);
      rmBtn.setAttribute('aria-label', 'Remove question ' + qNum);
      rmBtn.addEventListener('click', function () {
        state.questions = (state.questions || []).filter(function (x) { return x.id !== q.id; });
        state.unsaved = true;
        drawQuestions();
        refreshFile();
      });
      li.appendChild(rmBtn);
      list.appendChild(li);
    });
  }
  var chkChoicesEditor = null;
  var chkEventsEditor = null;
  function focusPipeOrField(editor, field) {
    var target = null;
    if (editor && editor.node) {
      target = editor.node.querySelector('.pipe-card input') || editor.node.querySelector('.pipe-editor-head button');
    }
    if (!target) target = field;
    if (target && typeof target.focus === 'function') target.focus();
  }
  function addCheckQuestionFromForm() {
    setText('chk-problem', '');
    setText('chk-said', '');
    if ((state.questions || []).length >= MAX_QUESTIONS) {
      setText('chk-problem', 'You can add up to ' + MAX_QUESTIONS + ' check-in questions.');
      return;
    }
    var prompt = builder.clipKey(($('chk-prompt') && $('chk-prompt').value) || '').slice(0, 240);
    if (!prompt) {
      setText('chk-problem', 'Write a question prompt before adding.');
      if ($('chk-prompt')) $('chk-prompt').focus();
      return;
    }
    var rawKind = ($('chk-kind') && $('chk-kind').value) || 'mc';
    var kind = (rawKind === 'mc' || rawKind === 'tf' || rawKind === 'order') ? rawKind : 'open';
    var q = { id: 'q' + (state.nextQSeq++), prompt: prompt, kind: kind };
    if (kind === 'mc') {
      var choices = parseCheckChoices($('chk-choices') && $('chk-choices').value);
      if (choices.length < 2) {
        setText('chk-problem', 'Enter 2 to 4 choices (one per line or comma-separated).');
        focusPipeOrField(chkChoicesEditor, $('chk-choices'));
        return;
      }
      var ans = Math.floor(Number(($('chk-answer') && $('chk-answer').value) || 0));
      if (!isFinite(ans) || ans < 0 || ans >= choices.length) ans = 0;
      q.choices = choices;
      q.answer = ans;
    } else if (kind === 'tf') {
      q.choices = ['True', 'False'];
      q.answer = ($('chk-tf-answer') && $('chk-tf-answer').value === '1') ? 1 : 0;
    } else if (kind === 'order') {
      var events = parseOrderEvents($('chk-events') && $('chk-events').value);
      if (events.length < 3) {
        setText('chk-problem', 'Enter 3 to 4 events, one per line, in the right order.');
        focusPipeOrField(chkEventsEditor, $('chk-events'));
        return;
      }
      q.events = events;
    }
    var pgVal = $('chk-page') ? $('chk-page').value : '';
    if (pgVal && Number(pgVal) >= 1) q.page = Math.floor(Number(pgVal));
    var skillVal = $('chk-skill') ? $('chk-skill').value : '';
    if (skillVal) q.skill = skillVal;
    var evHost = $('chk-evidence-list');
    if (evHost) {
      var evIndices = [];
      Array.prototype.forEach.call(evHost.querySelectorAll('input[type="checkbox"]:checked'), function (cb) {
        var idx = Math.floor(Number(cb.value));
        if (isFinite(idx) && idx >= 0) evIndices.push(idx);
        cb.checked = false;
      });
      if (evIndices.length) q.evidence = evIndices;
    }
    if (q.page || q.skill || q.evidence || kind === 'tf' || kind === 'order') q.source = 'teacher';
    state.questions.push(q);
    if ($('chk-prompt')) $('chk-prompt').value = '';
    if ($('chk-choices')) $('chk-choices').value = '';
    if ($('chk-events')) $('chk-events').value = '';
    if (chkChoicesEditor) chkChoicesEditor.sync();
    if (chkEventsEditor) chkEventsEditor.sync();
    if ($('chk-answer')) $('chk-answer').value = '0';
    if ($('chk-tf-answer')) $('chk-tf-answer').value = '0';
    state.unsaved = true;
    setText('chk-said', 'Added check-in question ' + state.questions.length + '.');
    drawQuestions();
    refreshFile();
  }

  function loadLocalPresets() {
    try {
      var ls = safeLocalStorage();
      var raw = ls && typeof ls.getItem === 'function' ? ls.getItem(PRESET_KEY) : null;
      if (!raw) return [];
      var parsed = parseJsonHelper(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (p) { return p && typeof p.name === 'string' && p.name.trim() && p.data && typeof p.data === 'object'; }).slice(0, MAX_PRESETS);
    } catch (_) { return []; }
  }
  function writeLocalPresets(list) {
    var payload = JSON.stringify((Array.isArray(list) ? list : []).slice(0, MAX_PRESETS));
    var h = studioHelpers();
    if (h && typeof h.writeStorageItem === 'function') return h.writeStorageItem(win, PRESET_KEY, payload);
    try {
      var ls = safeLocalStorage();
      if (ls && typeof ls.setItem === 'function') { ls.setItem(PRESET_KEY, payload); return true; }
      return false;
    } catch (_) { return false; }
  }
  function capturePresetData() {
    return {
      pos: !!($('f-pos') && $('f-pos').checked),
      posScheme: posScheme(),
      posStyle: posStyle(),
      posExtended: !!($('f-pos-extended') && $('f-pos-extended').checked),
      posColors: {
        n: ($('f-pos-c-n') && $('f-pos-c-n').value) || '#7c3aed',
        v: ($('f-pos-c-v') && $('f-pos-c-v').value) || '#0f766e',
        j: ($('f-pos-c-j') && $('f-pos-c-j').value) || '#1d4ed8',
        a: ($('f-pos-c-a') && $('f-pos-c-a').value) || '#b45309',
      },
      defFocus: ($('f-def-focus') && $('f-def-focus').value) || '',
      defFont: ($('f-def-font') && $('f-def-font').value) || '',
      defSpacing: ($('f-def-spacing') && $('f-def-spacing').value) || '',
      defColors: ($('f-def-colors') && $('f-def-colors').value) || '',
      simpleBar: !!($('f-simple-bar') && $('f-simple-bar').checked),
      echoRead: !!($('f-echo-read') && $('f-echo-read').checked),
      dict: !!($('f-dict') && $('f-dict').checked),
      narrateGlossary: !!($('f-narrate-glossary') && $('f-narrate-glossary').checked),
      dictPics: !!($('f-dict-pics') && $('f-dict-pics').checked),
      deviceVoice: !!($('f-device-voice') && $('f-device-voice').checked),
      wordKaraoke: !!($('ra-word-karaoke') && $('ra-word-karaoke').checked),
      studentMic: !!($('f-student-mic') && $('f-student-mic').checked),
      printSyl: !!($('print-syl') && $('print-syl').checked),
      printBold: !!($('print-bold') && $('print-bold').checked),
      printDict: !!($('print-dict') && $('print-dict').checked),
      printSupports: !($('print-supports') && !$('print-supports').checked),
      stationMode: !!state.stationMode,
      homeLanguages: cleanHomeLanguages(state.homeLanguages),
      bilingualGlossary: cleanGlossaryObj(state.bilingualGlossary),
    };
  }
  function applyPresetData(d) {
    if (!d || typeof d !== 'object') return;
    if ($('f-pos')) $('f-pos').checked = !!d.pos;
    if ($('f-pos-scheme') && typeof d.posScheme === 'string') $('f-pos-scheme').value = builder.cleanPosScheme ? builder.cleanPosScheme(d.posScheme) : d.posScheme;
    if ($('f-pos-style') && typeof d.posStyle === 'string') $('f-pos-style').value = builder.cleanPosStyle ? builder.cleanPosStyle(d.posStyle) : d.posStyle;
    if ($('f-pos-extended')) $('f-pos-extended').checked = !!d.posExtended;
    if (d.posColors && typeof d.posColors === 'object') {
      if ($('f-pos-c-n') && /^#[0-9a-f]{6}$/i.test(String(d.posColors.n || ''))) $('f-pos-c-n').value = d.posColors.n;
      if ($('f-pos-c-v') && /^#[0-9a-f]{6}$/i.test(String(d.posColors.v || ''))) $('f-pos-c-v').value = d.posColors.v;
      if ($('f-pos-c-j') && /^#[0-9a-f]{6}$/i.test(String(d.posColors.j || ''))) $('f-pos-c-j').value = d.posColors.j;
      if ($('f-pos-c-a') && /^#[0-9a-f]{6}$/i.test(String(d.posColors.a || ''))) $('f-pos-c-a').value = d.posColors.a;
    }
    if ($('f-def-focus')) $('f-def-focus').value = d.defFocus != null ? String(d.defFocus) : '';
    if ($('f-def-font')) $('f-def-font').value = d.defFont != null ? String(d.defFont) : '';
    if ($('f-def-spacing')) $('f-def-spacing').value = d.defSpacing != null ? String(d.defSpacing) : '';
    if ($('f-def-colors')) $('f-def-colors').value = d.defColors != null ? String(d.defColors) : '';
    if ($('f-simple-bar')) $('f-simple-bar').checked = !!d.simpleBar;
    if ($('f-echo-read')) $('f-echo-read').checked = !!d.echoRead;
    if ($('f-dict')) $('f-dict').checked = !!d.dict;
    if ($('f-narrate-glossary')) $('f-narrate-glossary').checked = !!d.narrateGlossary;
    if ($('f-dict-pics')) $('f-dict-pics').checked = !!d.dictPics;
    if ($('f-device-voice')) $('f-device-voice').checked = !!d.deviceVoice;
    if ($('ra-word-karaoke')) $('ra-word-karaoke').checked = !!d.wordKaraoke;
    if ($('f-student-mic')) $('f-student-mic').checked = !!d.studentMic;
    if ($('print-syl')) $('print-syl').checked = !!d.printSyl;
    if ($('print-bold')) $('print-bold').checked = !!d.printBold;
    if ($('print-dict')) $('print-dict').checked = !!d.printDict;
    if ($('print-supports') && typeof d.printSupports === 'boolean') $('print-supports').checked = d.printSupports;
    if (typeof d.stationMode === 'boolean') state.stationMode = d.stationMode;
    if (Array.isArray(d.homeLanguages)) state.homeLanguages = cleanHomeLanguages(d.homeLanguages);
    if (d.bilingualGlossary && typeof d.bilingualGlossary === 'object') state.bilingualGlossary = cleanGlossaryObj(d.bilingualGlossary);
    syncStationBilingualUi();
    state.unsaved = true;
    syncLangUi();
    syncSupportCards();
    if (isEnglish() && (useDict() || usePos())) {
      ensureDictionary().then(function () { if (!$('f-text')) return; draw(); refreshFile(); });
    }
    if (useDictPics()) {
      ensurePictures().then(function () { if (!$('f-text')) return; refreshFile(); });
    }
    refreshFile();
  }
  function renderPresetSelect(selectedName) {
    var sel = $('ra-preset-select');
    if (!sel) return;
    var list = loadLocalPresets();
    sel.textContent = '';
    var defOpt = doc.createElement('option');
    defOpt.value = '';
    defOpt.textContent = list.length ? 'Saved presets (' + list.length + ')...' : 'Saved presets...';
    sel.appendChild(defOpt);
    list.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.name;
      opt.textContent = p.name;
      sel.appendChild(opt);
    });
    if (selectedName && list.some(function (p) { return p.name === selectedName; })) sel.value = selectedName;
    else sel.value = '';
    if ($('ra-preset-delete')) $('ra-preset-delete').disabled = !sel.value;
  }
  function saveCurrentPreset() {
    var nameInput = $('ra-preset-name');
    var name = String((nameInput && nameInput.value) || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!name) {
      setText('ra-preset-said', 'Type a preset name first.');
      if (nameInput) nameInput.focus();
      return;
    }
    var list = loadLocalPresets().filter(function (p) { return p.name.toLowerCase() !== name.toLowerCase(); });
    list.unshift({ name: name, data: capturePresetData() });
    if (!writeLocalPresets(list)) {
      setText('ra-preset-said', 'Could not save preset in this browser.');
      return;
    }
    if (nameInput) nameInput.value = '';
    renderPresetSelect(name);
    setText('ra-preset-said', 'Saved preset "' + name + '" on this device.');
  }
  function deleteSelectedPreset() {
    var sel = $('ra-preset-select');
    var target = sel ? sel.value : '';
    if (!target) return;
    var list = loadLocalPresets().filter(function (p) { return p.name !== target; });
    writeLocalPresets(list);
    renderPresetSelect('');
    setText('ra-preset-said', 'Deleted preset "' + target + '".');
  }

  function playClip(row) {
    var clip = clipOf(row);
    if (!clip) return;
    try { if (state.playing) state.playing.pause(); } catch (_) {}
    var audio = new win.Audio(clip.uri);
    state.playing = audio;
    audio.play().catch(function () { setText('make-problem', 'This browser could not play that recording.'); });
  }

  // ---------------------------------------------------------------------------
  // Step 2: the voice (packets_voice_engine.js), and the encoder that makes a recording smaller
  // ---------------------------------------------------------------------------
  function progress(info) {
    // A late progress report after the download has failed or finished does not bring the bar back.
    if (!state.getting) return;
    var pct = info && typeof info.pct === 'number' ? Math.max(0, Math.min(1, info.pct)) : 0;
    show('voice-making', true);
    $('voice-bar').value = Math.round(pct * 100);
    setText('voice-line', (info && info.stage ? String(info.stage).slice(0, 120) : 'Getting the voice') + (pct ? ': ' + Math.round(pct * 100) + ' percent' : ''));
  }
  // The voice engine's own messages are plain sentences ("The list of voice files did not arrive."). Anything else is the
  // browser's wording ("Failed to fetch" when the download host is blocked) and is not shown.
  function voiceProblemText(error) {
    if (classPassage) return 'The voice could not load. Try again, choose My voice, or go back to the class tab to continue without recordings.';
    var offline = isOfflineOnlySite();
    var why = said(error);
    var plain = /^The [^<>]{8,120}\.$/.test(why);
    var download = !plain || /did not arrive|timed out|did not start/.test(why);
    // A failed site catalog or Fast voice never reaches the full voice download.
    var siteFiles = /_fast$/i.test(voiceEngineKey()) || /^(The list of voice files|A part of the page)\b/.test(why);
    return (plain ? why : (offline ? 'The local voice could not be loaded on this offline-only site.' : 'The computer voice could not be downloaded here.'))
      + (download && (siteFiles || offline) ? ' Check that this page and its local voice files are available on this site.' : '')
      + (download && !siteFiles && !offline ? ' A school or office network may block the download (it comes from huggingface.co).' : '')
      + ' Nothing was changed, and your passage is still here. You can try again' + (download && !offline ? ', or try on another network' : '') + '.'
      + ' You can also make the file without the computer voice: record your own voice in step 3, or save it with no recordings.'
      + ' A file with no recordings still shows the passage with the Reading tools, and if you tick "Tap a word to hear it (local device voice)" in step 4 it can read with a voice already on the student\'s device.';
  }
  function getVoice() {
    if (state.getting || state.ready || !voiceForPassage()) return;
    var eKey = voiceEngineKey();
    if (isOfflineOnlySite() && !/_fast$/i.test(eKey)) {
      setText('voice-problem', 'Hugging Face voice downloads are turned off on this air-gapped school site. Choose a local Fast English voice, record with your microphone in step 3, or use Device Voice.');
      draw();
      return;
    }
    state.getting = true;
    setText('voice-problem', '');
    setText('voice-said', 'Getting the voice. Keep this tab open.');
    progress({ stage: 'Starting', pct: 0 });
    draw();
    engine.get(progress, eKey)
      .then(function () { return engine.getMp3(); })
      .then(function (mp3) {
        state.getting = false;
        show('voice-making', false);
        if (eKey !== voiceEngineKey()) { draw(); return; }
        state.mp3 = !!mp3;
        state.ready = true;
        setText('voice-said', classPassage ? (state.mp3 ? 'Ready to record.' : 'Ready to record. The file will be larger than usual.') :
          'The voice is ready. It stays in this browser, so next time it starts faster.' + (state.mp3 ? '' : ' The part that makes recordings smaller did not arrive, so the file will be larger than usual.'));
        draw();
        var next = $('make-all');
        if (next && !next.disabled) next.focus();
      })
      .catch(function (error) {
        state.getting = false;
        show('voice-making', false);
        setText('voice-said', '');
        // 2026-11-23: plain words, not the browser's own ("Failed to fetch"). What still works is said too.
        $('voice-bar').value = 0;
        setText('voice-line', '');
        if (eKey === voiceEngineKey()) setText('voice-problem', voiceProblemText(error));
        draw();
      });
  }

  function hearSample() {
    if (!state.ready || state.making || state.rec || state.sampling) return;
    var voice = voiceForPassage();
    state.sampling = true;
    setText('sample-said', 'Making a short sample...');
    draw();
    engine.speak(isEnglish() ? 'The quick fox jumped over the brown log.' : piperSamples[voice.slice(6)], voice, {}).then(function (wav) {
      state.sampling = false;
      draw();
      var uri = engine.toDataUri(wav, 'audio/wav');
      try { if (state.playing) state.playing.pause(); } catch (_) {}
      var audio = new win.Audio(uri);
      state.playing = audio;
      setText('sample-said', 'Playing sample.');
      audio.play().catch(function () { setText('sample-said', 'This browser could not play the sample.'); });
    }, function () {
      state.sampling = false;
      draw();
      setText('sample-said', 'The voice could not make a sample just now.');
    });
  }

  function describePreview(lesson) {
    var out = [], blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    blocks.forEach(function (block) {
      (Array.isArray(block.items) ? block.items : []).forEach(function (item, idx) {
        var pageNum = item.page || (idx + 1);
        var firstLine = Array.isArray(item.lines) && item.lines[0] ? String(item.lines[0].text || '').trim() : String(item.word || '').trim();
        var snip = firstLine.length > 28 ? firstLine.slice(0, 27).trim() + '\u2026' : firstLine;
        out.push({
          itemId: String(item.id || ''),
          activity: String(block.activity || 'read_along'),
          word: snip,
          sample: false,
          label: 'Page ' + pageNum + (snip ? ' \u2014 ' + snip : ''),
          canSwap: false,
          canTogglePicture: false,
        });
      });
    });
    return out;
  }

  function syncSupportCards() {
    var items = [
      ['f-pos', 'Parts of speech'],
      ['f-dict', 'Word meanings'],
      ['f-dict-pics', 'Word pictures'],
      ['f-simple-bar', 'Simple toolbar'],
      ['f-echo-read', 'Echo reading'],
      ['ra-word-karaoke', 'Word karaoke'],
      ['f-device-voice', 'Device voice'],
      ['f-student-mic', 'Voice practice'],
    ];
    var on = [];
    items.forEach(function (pair) {
      var box = $(pair[0]);
      if (!box) return;
      var checked = !box.disabled && !!box.checked;
      var card = box.closest ? box.closest('.ra-support-card') : null;
      if (card) card.classList.toggle('is-on', checked);
      if (box.parentNode && box.parentNode.classList) box.parentNode.classList.toggle('is-on', checked);
      if (checked) on.push(pair[1]);
    });
    if (useNarrateGlossary()) on.push('spoken word meanings');
    var printOn = [];
    if ($('print-syl') && $('print-syl').checked && !$('print-syl-wrap').hidden) printOn.push('syllables on paper');
    if ($('print-bold') && $('print-bold').checked && !$('print-bold-wrap').hidden) printOn.push('bold starts on paper');
    if ($('print-dict') && $('print-dict').checked && !$('print-dict-wrap').hidden) printOn.push('meanings on paper');
    if ($('print-supports') && $('print-supports').checked && $('print-supports-wrap') && !$('print-supports-wrap').hidden) printOn.push('custom notes on paper');
    var summary = on.concat(printOn);
    // 2026-11-23: the simple toolbar is ticked on a new page, so nothing ticked is no longer "the default".
    setText('more-supports-now', summary.length ? summary.join(' \u00b7 ') : 'Syllables + Reading tools \u00b7 every button shown');
  }

  // ---------------------------------------------------------------------------
  // Step 3: one recording for each sentence (computer voice)
  // ---------------------------------------------------------------------------
  function makeOne(row, signal) {
    var voice = voiceForPassage();
    if (signal && signal.aborted) return Promise.reject(abortError());
    return engine.speak(row.text, voice, { signal: signal }).then(function (wav) {
      if (signal && signal.aborted) throw abortError();
      var mp3 = state.mp3 ? engine.wavToMp3(wav, MP3_KBPS) : null;
      if (signal && signal.aborted) throw abortError();
      var uri = mp3 ? engine.toDataUri(mp3, 'audio/mpeg') : engine.toDataUri(wav, 'audio/wav');
      if (uri.length > builder.MAX_CLIP_CHARS) throw new Error('too long');
      state.clips[keyOf(row)] = { uri: uri, ms: engine.wavMs(wav), voice: voice, source: 'computer', timings: wavTimings(row.text, wav) };
      state.unsaved = true;
    });
  }
  function makeOneGlossary(entry, signal) {
    var voice = voiceForPassage();
    var spoken = entry && entry.spoken ? String(entry.spoken).trim() : '';
    if (!spoken) return Promise.resolve();
    if (signal && signal.aborted) return Promise.reject(abortError());
    return engine.speak(spoken, voice, { signal: signal }).then(function (wav) {
      if (signal && signal.aborted) throw abortError();
      var mp3 = state.mp3 ? engine.wavToMp3(wav, MP3_KBPS) : null;
      if (signal && signal.aborted) throw abortError();
      var uri = mp3 ? engine.toDataUri(mp3, 'audio/mpeg') : engine.toDataUri(wav, 'audio/wav');
      if (uri.length > builder.MAX_CLIP_CHARS) throw new Error('too long');
      state.glossaryClips[entry.key] = { uri: uri, ms: engine.wavMs(wav), voice: voice, source: 'computer' };
      state.unsaved = true;
    });
  }
  // rows: the sentences to record. one: the number of the sentence whose own button was pressed, when it was one.
  // supports: optional array of custom supports to synthesize with the selected voice.
  // glossaryEntries: optional array of auto-glossary entries (capped at MAX_GLOSSARY_CLIPS) to synthesize.
  function makeSome(rows, one, supports, glossaryEntries) {
    var sentList = Array.isArray(rows) ? rows : [];
    var supList = Array.isArray(supports) ? supports : [];
    var glossList = Array.isArray(glossaryEntries) ? glossaryEntries.slice(0, MAX_GLOSSARY_CLIPS) : [];
    var totalTasks = sentList.length + supList.length + glossList.length;
    if (state.making || state.rec || !state.ready || !totalTasks) return;
    var run = ++state.makeRun;
    var stop = makeController();
    state.making = true;
    state.stop = stop;
    clearBuilt();
    setText('make-problem', '');
    setText('sup-problem', '');
    setText('file-said', 'Making the recordings.');
    draw();
    var done = 0, failed = [], supFailed = 0, glossFailed = 0, stopped = false, numbers = sentList.map(function (row) { return state.sentences.indexOf(row) + 1; });
    var step = function (index) {
      if (run !== state.makeRun || stop.signal.aborted) { stopped = true; return Promise.resolve(); }
      if (index >= totalTasks) return Promise.resolve();
      setText('make-said', 'Making ' + (index + 1) + ' of ' + totalTasks + '.');
      if (index < sentList.length) {
        return makeOne(sentList[index], stop.signal).then(function () { done += 1; }, function (error) {
          if (run !== state.makeRun || stop.signal.aborted || (error && error.name === 'AbortError')) { stopped = true; return; }
          failed.push(numbers[index]);
        }).then(function () { return (stopped || run !== state.makeRun) ? null : step(index + 1); });
      }
      if (index < sentList.length + supList.length) {
        var sup = supList[index - sentList.length];
        return makeOneSupport(sup, stop.signal).then(function () { done += 1; }, function (error) {
          if (run !== state.makeRun || stop.signal.aborted || (error && error.name === 'AbortError')) { stopped = true; return; }
          supFailed += 1;
        }).then(function () { return (stopped || run !== state.makeRun) ? null : step(index + 1); });
      }
      var gEntry = glossList[index - sentList.length - supList.length];
      return makeOneGlossary(gEntry, stop.signal).then(function () { done += 1; }, function (error) {
        if (run !== state.makeRun || stop.signal.aborted || (error && error.name === 'AbortError')) { stopped = true; return; }
        glossFailed += 1;
      }).then(function () { return (stopped || run !== state.makeRun) ? null : step(index + 1); });
    };
    step(0).then(function () {
      if (run !== state.makeRun) return;
      state.making = false;
      if (state.stop === stop) state.stop = null;
      draw();
      setText('make-said', (stopped ? 'Stopped. ' : '') + count(done, 'recording') + ' made.' + (done ? ' Press Play to hear ' + (done === 1 ? 'it' : 'each one') + '.' : ''));
      if (failed.length) setText('make-problem', 'Not made: ' + (failed.length === 1 ? 'sentence ' : 'sentences ') + failed.join(', ') + '. The voice gave no sound it could keep. Press Make recording on a sentence to try again, or change the sentence.');
      if (supFailed) setText('sup-problem', count(supFailed, 'custom support recording') + ' could not be made. Try again or record with your microphone.');
      if (glossFailed && !failed.length) setText('make-problem', count(glossFailed, 'word meaning recording') + ' could not be made. The remaining word meanings still show as text.');
      refreshFile();
      var focus = one ? doc.querySelector('[data-play="' + one + '"]') || doc.querySelector('[data-make="' + one + '"]') :
        classPassage ? doc.querySelector('[data-play]') : $('save');
      if (!focus || focus.hidden || focus.disabled) focus = $('make-all');
      if (focus && !focus.disabled && !focus.hidden) focus.focus();
    });
  }

  // ---------------------------------------------------------------------------
  // Unified code-name / batch .zip (Step 4)
  // ---------------------------------------------------------------------------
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
  function updateSingleUrl() {
    if (!state.baseHtml || !state.made) return;
    var single = activeSingleCode();
    var html = single ? builder.withCodeName(state.baseHtml, single) : state.baseHtml;
    var blob = new Blob([html], { type: 'text/html' });
    if (state.fileUrl) { try { URL.revokeObjectURL(state.fileUrl); } catch (_) {} state.fileUrl = ''; }
    state.built = { html: html, name: fileNameFor(single), bytes: blob.size, codeName: single };
    try { state.fileUrl = URL.createObjectURL(blob); } catch (_) { state.fileUrl = ''; }
    var made = state.made;
    setText('file-said', 'The file is ready: ' + count(made.sentences, 'sentence') + ' on ' + count(made.pages, 'page') + ', ' + fileSize(blob.size) + '.');
    var recNote = !made.recorded
      ? 'No recordings yet (reading file with Reading tools only). Record sentences in step 3 if you want the file to read aloud. '
      : (made.missing ? count(made.missing, 'sentence') + ' ' + (made.missing === 1 ? 'has' : 'have') + ' no recording. The student sees ' + (made.missing === 1 ? 'it' : 'them') + ', and the file does not read ' + (made.missing === 1 ? 'it' : 'them') + ' aloud. ' : '');
    var sylNote = made.syllables ? 'It has a Syllables button, which shows longer words in parts (' + made.syllables.example + '). ' : '';
    var posNote = made.partsOfSpeech ? 'It has a Parts of speech button. ' : '';
    var dictNote = made.dictionary ? 'It has a Word meanings button (' + count(made.dictionary.words, 'word') + '). ' : '';
    var supNote = made.customSupports > 0 ? 'It has ' + count(made.customSupports, 'custom support') + '. ' : '';
    var micNote = made.studentMic ? 'Students can record and listen back to their own voice on their device only. ' : '';
    setText('file-sub', recNote + sylNote + posNote + dictNote + supNote + micNote + 'It will be saved as ' + state.built.name + '.');
    stopPreview();
    if (state.fileUrl) {
      $('try').setAttribute('href', TRY_PAGE + '#' + state.fileUrl);
      show('try', true);
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.hostPreview === 'function') {
        previewSession = win.AlloPacketHandoff.hostPreview({ url: state.fileUrl, html: html, describe: describePreview });
      }
    }
    show('save', true);
    var raActionsRow = $('save') && $('save').parentNode;
    if (raActionsRow && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
      var raPlBtn = win.AlloPacketHandoff.mountAddToPlaylistButton(raActionsRow, function () {
        return state.built && state.built.html ? { name: state.built.name || 'read-along.html', bytes: state.built.html } : null;
      });
      if (raPlBtn) raPlBtn.hidden = false;
    }
    if (raActionsRow && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.renderReadinessBar === 'function') {
      var raAudioBadge = made.recorded ? (made.recorded + ' recorded') : 'Reading tools only';
      var raCheckNow = isReadAlongCheckMode();
      var glossObj = raCheckNow ? {} : cleanGlossaryObj(state.bilingualGlossary);
      var glossCount = Object.keys(glossObj).length;
      var effectiveLangs = cleanHomeLanguages(state.homeLanguages);
      Object.keys(glossObj).forEach(function (t) {
        Object.keys(glossObj[t]).forEach(function (c) { if (effectiveLangs.indexOf(c) < 0) effectiveLangs.push(c); });
      });
      win.AlloPacketHandoff.renderReadinessBar(raActionsRow, {
        bytes: state.built && state.built.bytes,
        homeLanguages: effectiveLangs,
        stationMode: !!state.stationMode,
        qrSealed: !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn()),
        extra: count(state.sentences.length, 'sentence') + ' \u00b7 ' + raAudioBadge
          + (glossCount ? ' \u00b7 ' + count(glossCount, 'glossary term') : ''),
      });
    }
    if ($('file-sub') && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
      win.AlloPacketHandoff.mountSummaryCopyButton($('file-sub'), {
        id: 'ra-copy-summary',
        hidden: false,
        getText: function () {
          if (!state.built || !state.made) return '';
          var m = state.made;
          var langs = cleanHomeLanguages(state.homeLanguages);
          var langTxt = langs.length ? langs.join(', ').toUpperCase() : 'English only';
          var qrOn = !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn());
          var titleTxt = ($('f-title') && $('f-title').value.trim()) || 'Read-Along Passage';
          var supports = [];
          if (m.syllables) supports.push('Syllables');
          if (m.partsOfSpeech) supports.push('Parts of speech');
          if (m.dictionary) supports.push('Word meanings (' + count(m.dictionary.words, 'word') + ')');
          if (m.customSupports > 0) supports.push(count(m.customSupports, 'custom support'));
          if (m.wordKaraoke) supports.push('Word-by-word karaoke');
          if (m.studentMic) supports.push('On-device voice practice');
          var lines = [
            'AlloFlow Read-Along \u2014 ' + titleTxt,
            'Passage: ' + count(m.sentences, 'sentence') + ' on ' + count(m.pages, 'page') + ' \u00b7 ' + fileSize(state.built.bytes),
            'Voice recordings: ' + (m.recorded ? (m.recorded + ' of ' + count(m.sentences, 'sentence') + ' recorded') : 'Reading tools only (no recordings attached)'),
          ];
          if (supports.length) lines.push('Reading supports: ' + supports.join(', '));
          lines.push('File: ' + (state.built.name || 'read-along.html'));
          var glossN = isReadAlongCheckMode() ? 0 : Object.keys(cleanGlossaryObj(state.bilingualGlossary)).length;
          lines.push('Home languages: ' + langTxt + (glossN ? (' \u00b7 Glossary: ' + count(glossN, 'term')) : '') + ' \u00b7 Station Mode: ' + (state.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (qrOn ? 'Enabled' : 'Off'));
          lines.push('Runs offline in any browser with no internet connection.');
          return lines.join('\n');
        },
      });
    }
    show('download-bundle', !!(win.AlloPacketZip && typeof win.AlloPacketZip.create === 'function'));
  }
  function drawBatch() {
    var classInput = $('f-batch-names');
    if (classInput && classInput._packetClassList) classInput._packetClassList.sync();
    var list = batchList(), n = list.names.length, parts = [];
    var btn = $('batch-make');
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above' + (state.built ? ' (' + state.built.name + ')' : '') + '. Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      parts.push(count(n, 'file') + (state.built ? ', about ' + fileSize(n * state.built.bytes) + ' in all.' : '.'));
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
    if (!state.baseHtml) { setText('batch-problem', 'The file above is not ready yet.'); return; }
    if (!win.AlloPacketZip || typeof win.AlloPacketZip.create !== 'function') { setText('batch-problem', 'This page could not load the part that makes .zip files. Load the page again.'); return; }
    try {
      var zip = win.AlloPacketZip.create(), encoder = new TextEncoder();
      list.names.forEach(function (name) {
        zip.add(fileNameFor(name), encoder.encode(builder.withCodeName(state.baseHtml, name)));
      });
      var parts = zip.finish();
      var zipName = titleStem() + '__' + list.names.length + '-students.zip';
      var url = URL.createObjectURL(new Blob(parts, { type: 'application/zip' }));
      download(url, zipName);
      win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
      state.unsaved = false;
      setText('batch-said', 'Saved ' + zipName + ' (' + fileSize(zip.bytes) + '). Send each student their own file.');
    } catch (error) {
      setText('batch-problem', 'The .zip file could not be made (' + said(error) + ').');
    }
  }
  function loadRosterFile(file) {
    setText('batch-problem', '');
    if (!file) return;
    if (!isFileWithinLimit(file, MAX_ROSTER_BYTES)) { setText('batch-problem', 'That text file is too large. Choose a plain .txt list of code names.'); return; }
    if (typeof win.FileReader !== 'function') { setText('batch-problem', 'This browser cannot read local files here.'); return; }
    var reader = new win.FileReader();
    reader.onload = function () {
      var input = $('f-batch-names');
      if (input) input.value = String(reader.result || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
      if (state.baseHtml) updateSingleUrl();
      drawBatch();
    };
    reader.onerror = function () { setText('batch-problem', 'This browser could not read that file.'); };
    reader.readAsText(file);
  }

  // ---------------------------------------------------------------------------
  // Print on paper (honoring Syllables!)
  // ---------------------------------------------------------------------------
  function clearPaper() {
    doc.body.classList.remove('paper-on');
    var paper = $('paper');
    if (paper) paper.textContent = '';
    show('print', false);
    show('preview-worksheet', false);
    show('download-worksheet', false);
    show('preview-script', false);
    show('download-script', false);
    if ($('ra-preteach-links')) $('ra-preteach-links').hidden = true;
    show('download-talk-sheet', false);
    show('download-family-echo-slip', false);
    show('download-fluency-bookmark', false);
    show('download-docx', false);
    show('download-cornell', false);
    show('download-cornell-docx', false);
    show('worksheet-audio', false);
    show('print-syl-wrap', false);
    show('print-bold-wrap', false);
    show('print-dict-wrap', false);
    show('print-supports-wrap', false);
  }
  function loadPassageFile(file) {
    setText('passage-problem', '');
    if (!file) return;
    if (!isFileWithinLimit(file, MAX_ROSTER_BYTES)) { setText('passage-problem', 'That text file is too large. Choose a plain .txt or .md file.'); return; }
    if (typeof win.FileReader !== 'function') { setText('passage-problem', 'This browser cannot read local files here.'); return; }
    var reader = new win.FileReader();
    reader.onload = function () {
      var raw = String(reader.result || '').replace(/^\uFEFF/, '').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\r\n?/g, '\n');
      $('f-text').value = raw.slice(0, builder.MAX_CHARS);
      if (!$('f-title').value.trim() && file.name) {
        $('f-title').value = file.name.replace(/\.(?:txt|md|markdown)$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 80);
      }
      cancelMic();
      cancelMake();
      state.starterId = '';
      state.unsaved = true;
      readPassage();
      draw();
      if (useDictPics() && win.AlloPacketMyWords) syncMyPictures().then(function () { refreshFile(); });
      refreshFile();
    };
    reader.onerror = function () { setText('passage-problem', 'This browser could not read that file.'); };
    reader.readAsText(file);
  }
  function drawPaper() {
    var paper = $('paper');
    if (!paper || !state.sentences.length) { clearPaper(); return; }
    paper.textContent = '';
    var withSyl = !!($('print-syl') && $('print-syl').checked && (isSpanish() || table));
    var withBold = !!($('print-bold') && $('print-bold').checked);
    var appendPaperText = function (target, textStr) {
      if (!withBold) { target.appendChild(doc.createTextNode(textStr)); return; }
      var re = /[A-Za-z\u00C0-\u024F\u00b7]+/g, m, last = 0;
      while ((m = re.exec(textStr))) {
        if (m.index > last) target.appendChild(doc.createTextNode(textStr.slice(last, m.index)));
        var tok = m[0];
        var plainLen = tok.replace(/\u00b7/g, '').length;
        if (plainLen < 2) {
          target.appendChild(doc.createTextNode(tok));
        } else {
          var targetLetters = plainLen <= 3 ? Math.max(1, plainLen - 1) : Math.ceil(plainLen * 0.45);
          var seen = 0, cutIdx = 0;
          for (var ci = 0; ci < tok.length; ci++) {
            if (tok[ci] !== '\u00b7') seen++;
            cutIdx = ci + 1;
            if (seen >= targetLetters) break;
          }
          var b = doc.createElement('strong');
          b.textContent = tok.slice(0, cutIdx);
          target.appendChild(b);
          if (cutIdx < tok.length) target.appendChild(doc.createTextNode(tok.slice(cutIdx)));
        }
        last = m.index + tok.length;
      }
      if (last < textStr.length) target.appendChild(doc.createTextNode(textStr.slice(last)));
    };
    var sheet = el('div', 'paper-sheet');
    var head = el('div', 'paper-head');
    var titleText = String(($('f-title') && $('f-title').value) || '').replace(/\s+/g, ' ').trim() || 'Read along';
    head.appendChild(el('h1', '', titleText));
    var meta = el('div', 'paper-meta');
    meta.appendChild(el('span', '', 'Name: ____________________'));
    meta.appendChild(el('span', '', 'Date: ____________'));
    head.appendChild(meta);
    sheet.appendChild(head);
    if (withSyl && withBold) sheet.appendChild(el('p', 'paper-sub', 'Longer words are shown with syllable dots and bold word starts.'));
    else if (withSyl) sheet.appendChild(el('p', 'paper-sub', 'Longer words are shown with syllable dots.'));
    else if (withBold) sheet.appendChild(el('p', 'paper-sub', 'Word starts are bolded to guide reading.'));
    var body = el('div', 'paper-body');
    if (typeof builder.isRtlLang === 'function' && builder.isRtlLang(passageLang())) body.setAttribute('dir', 'rtl');
    var currentP = null;
    state.sentences.forEach(function (row, idx) {
      var textOut = row.text;
      if (withSyl && (isEnglish() || isSpanish())) {
        var syl = isSpanish() && typeof builder.syllabifySpanish === 'function'
          ? builder.syllableText(row.text, builder.syllabifySpanish, { spanish: true })
          : builder.syllableText(row.text, syllablesOf);
        if (syl) textOut = syl;
      }
      if (row.heading === 1 || row.heading === 2 || row.heading === 3) {
        currentP = null;
        var hNode = el('h2', 'paper-h');
        appendPaperText(hNode, textOut);
        body.appendChild(hNode);
        return;
      }
      if (!currentP || ((row.para || row.pageBreak) && idx > 0)) {
        currentP = el('p', 'paper-para');
        body.appendChild(currentP);
      }
      if (currentP.childNodes.length) currentP.appendChild(doc.createTextNode(' '));
      appendPaperText(currentP, textOut);
    });
    sheet.appendChild(body);
    var paperIsCheck = isReadAlongCheckMode();
    var withDict = !paperIsCheck && !!($('print-dict') && $('print-dict').checked && state.made && state.made.dictionary);
    if (withDict && state.made.lesson && state.made.lesson.blocks && state.made.lesson.blocks[0]) {
      var merged = Object.create(null);
      (state.made.lesson.blocks[0].items || []).forEach(function (it) {
        if (!it || !it.glossary) return;
        Object.keys(it.glossary).forEach(function (k) { if (!merged[k]) merged[k] = it.glossary[k]; });
      });
      var gKeys = Object.keys(merged).sort();
      if (gKeys.length) {
        var gBox = el('div', 'paper-gloss');
        gBox.appendChild(el('h2', '', 'Word meanings'));
        var ul = el('ul', 'paper-gloss-list');
        var imagesMap = (state.made.lesson && state.made.lesson.images) || {};
        gKeys.forEach(function (k) {
          var e = merged[k];
          var li = el('li', 'paper-gloss-item');
          if (e.img && imagesMap[e.img]) {
            var img = doc.createElement('img');
            img.className = 'paper-gloss-img';
            img.src = imagesMap[e.img];
            img.alt = e.alt || e.w || k;
            li.appendChild(img);
          }
          var spanText = el('span', '');
          var head = e.w && e.w !== k ? k + ' (' + e.w + ')' : (e.w || k);
          spanText.appendChild(el('span', 'paper-gloss-word', head + (e.p ? ' (' + e.p + ')' : '') + ': '));
          spanText.appendChild(doc.createTextNode(e.d));
          li.appendChild(spanText);
          ul.appendChild(li);
        });
        gBox.appendChild(ul);
        sheet.appendChild(gBox);
      }
    }
    var customSupsForPaper = activeCustomSupports();
    var withSupports = !paperIsCheck && !($('print-supports') && !$('print-supports').checked);
    if (withSupports && customSupsForPaper.length) {
      var sBox = el('div', 'paper-gloss');
      sBox.setAttribute('data-paper-supports', '1');
      sBox.appendChild(el('h2', '', 'Notes & supports'));
      var sUl = el('ul', 'paper-gloss-list');
      customSupsForPaper.forEach(function (sup) {
        var li = el('li', 'paper-gloss-item');
        if (sup.imgUri) {
          var sImg = doc.createElement('img');
          sImg.className = 'paper-gloss-img';
          sImg.src = sup.imgUri;
          sImg.alt = sup.alt || sup.quote || 'Support picture';
          li.appendChild(sImg);
        }
        var sp = el('span', '');
        sp.appendChild(el('span', 'paper-gloss-word', (sup.quote ? sup.quote + ' (sentence ' + (sup.line + 1) + ')' : 'Sentence ' + (sup.line + 1)) + ': '));
        sp.appendChild(doc.createTextNode(sup.text));
        li.appendChild(sp);
        sUl.appendChild(li);
      });
      sBox.appendChild(sUl);
      sheet.appendChild(sBox);
    }
    paper.appendChild(sheet);
    doc.body.classList.add('paper-on');
    show('print', true);
    show('preview-worksheet', true);
    show('download-worksheet', true);
    show('preview-script', !isReadAlongCheckMode());
    show('download-script', !isReadAlongCheckMode());
    show('download-talk-sheet', !isReadAlongCheckMode() && state.sentences.length > 0);
    show('download-family-echo-slip', !isReadAlongCheckMode() && state.sentences.length > 0);
    show('download-fluency-bookmark', !isReadAlongCheckMode() && state.sentences.length > 0);
    syncReadAlongPreteachLinks();
    show('download-docx', true);
    show('download-cornell', true);
    show('download-cornell-docx', true);
    show('worksheet-audio', !!(state.sentences.length && Object.keys(state.clips || {}).length > 0));
    show('download-bundle', !!(state.built && win.AlloPacketZip && typeof win.AlloPacketZip.create === 'function'));
    show('print-syl-wrap', !!(state.made && state.made.syllables));
    show('print-bold-wrap', true);
    show('print-dict-wrap', !paperIsCheck && !!(state.made && state.made.dictionary));
    show('print-supports-wrap', !paperIsCheck && customSupsForPaper.length > 0);
    syncSupportCards();
  }

  function syncReadAlongPreteachLinks() {
    var anchor = $('preview-script');
    if (!anchor || !anchor.parentNode) return;
    var bar = $('ra-preteach-links');
    var isCheck = isReadAlongCheckMode();
    var words = [];
    var seen = Object.create(null);
    var pushWord = function (raw) {
      var clean = String(raw || '').trim().replace(/\s+/g, ' ');
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z' -]{1,30}$/.test(clean) || seen[low] || words.length >= 16) return;
      seen[low] = true;
      words.push(clean);
    };
    if (!isCheck) {
      var pws = previewWordsPayload();
      if (Array.isArray(pws)) pws.forEach(function (pw) { pushWord(typeof pw === 'string' ? pw : (pw && (pw.w || pw.word))); });
      var gloss = cleanGlossaryObj(state && state.bilingualGlossary);
      if (gloss && typeof gloss === 'object') Object.keys(gloss).forEach(pushWord);
      if (state && state.customSupports && typeof state.customSupports === 'object') {
        Object.keys(state.customSupports).forEach(pushWord);
      }
    }
    if (isCheck || !words.length) {
      if (bar) bar.hidden = true;
      return;
    }
    if (!bar) {
      bar = el('span', 'ra-preteach-links no-print');
      bar.id = 'ra-preteach-links';
      bar.setAttribute('data-ra-preteach', '1');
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
    bar.appendChild(mkLink('Teach fluency live', 'packets-fluency-teach.html', 'data-ra-preteach-fluency'));
    bar.appendChild(mkLink('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(words.join(',')), 'data-ra-preteach-vocab-live'));
    bar.appendChild(mkLink('Word-Card DI drill', 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1', 'data-ra-preteach-cards'));
    bar.appendChild(mkLink('Vocab Teacher script', 'packets-vocab.html#rehearse=' + encodeURIComponent(words.join(',')) + '&script=1', 'data-ra-preteach-vocab'));
    var singleWords = words.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
    if (singleWords.length) {
      bar.appendChild(mkLink('Teach & blend words', 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + '&teach=words', 'data-ra-preteach-blend'));
      if (singleWords.some(function (wTxt) { return wTxt.length >= 6; })) {
        bar.appendChild(mkLink('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(singleWords.join(',')), 'data-ra-preteach-morphology'));
      }
    }
    var raLbTitle = String((state && state.title) || 'Read-Along Comprehension Block').replace(/\|/g, '-').slice(0, 90);
    var raLbSteps = [
      '5 | Explicit Pre-Teach Vocabulary | vocab | Preview key passage words aloud',
      '6 | Model & Echo Fluency Read | fluency | Choral/echo read with prosody & look-back',
      '5 | Evidence & Sentence Response | sentence | Summarize main idea in complete sentences'
    ];
    var raLbHref = 'packets-lesson-block.html#title=' + encodeURIComponent(raLbTitle) + '&steps=' + encodeURIComponent(raLbSteps.join('\n'))
      + (singleWords.length ? ('&words=' + encodeURIComponent(singleWords.join(','))) : '');
    bar.appendChild(mkLink('Launch Reading Lesson Block', raLbHref, 'data-ra-preteach-lesson-block'));
    if (singleWords.length) {
      var raOqLines = singleWords.slice(0, 10).map(function (wTxt) {
        return 'Explain what "' + wTxt + '" means in the passage or use it in a complete sentence.';
      }).join('\n');
      var raOqHref = 'packets-quiz-export.html#form-title=' + encodeURIComponent(raLbTitle + ' Exit Ticket') + '&form-lines=' + encodeURIComponent(raOqLines);
      bar.appendChild(mkLink('Offline / paper exit ticket', raOqHref, 'data-ra-preteach-offline-quiz'));
    }
  }

  // ---------------------------------------------------------------------------
  // Read-Along Printable Student Worksheet HTML Builder & Classroom Bundle (.zip)
  // ---------------------------------------------------------------------------
  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_IMG_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif)(?:;[a-z0-9._+-]+(?:=[^;,\s]+)?)*;base64,[A-Za-z0-9+/=\s]+$/i;

  function wsEsc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;';
    });
  }
  function wsSafeImg(uri) {
    var s = typeof uri === 'string' ? uri.trim() : '';
    if (!s) return '';
    if (/^data:image\/svg\+xml/i.test(s)) return normalizeDraftImageUri(s);
    return WS_IMG_RE.test(s) ? s : '';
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
  function wsLetterLabel(idx) {
    var n = Math.max(0, Math.floor(Number(idx) || 0));
    var out = '';
    do {
      out = String.fromCharCode(65 + (n % 26)) + out;
      n = Math.floor(n / 26) - 1;
    } while (n >= 0);
    return out;
  }
  function wsBoldHtml(textStr, withBold) {
    if (!withBold) return wsEsc(textStr);
    var re = /[A-Za-z\u00C0-\u024F\u00b7]+/g, m, last = 0, out = '';
    while ((m = re.exec(textStr))) {
      if (m.index > last) out += wsEsc(textStr.slice(last, m.index));
      var tok = m[0];
      var plainLen = tok.replace(/\u00b7/g, '').length;
      if (plainLen < 2) {
        out += wsEsc(tok);
      } else {
        var targetLetters = plainLen <= 3 ? Math.max(1, plainLen - 1) : Math.ceil(plainLen * 0.45);
        var seen = 0, cutIdx = 0;
        for (var ci = 0; ci < tok.length; ci++) {
          if (tok[ci] !== '\u00b7') seen++;
          cutIdx = ci + 1;
          if (seen >= targetLetters) break;
        }
        out += '<strong>' + wsEsc(tok.slice(0, cutIdx)) + '</strong>' + (cutIdx < tok.length ? wsEsc(tok.slice(cutIdx)) : '');
      }
      last = m.index + tok.length;
    }
    if (last < textStr.length) out += wsEsc(textStr.slice(last));
    return out;
  }

  var RA_WORKED_EXAMPLES = [
    { label: 'Read & Track with Evidence', text: 'Parallel example: Underline one key fact in the passage, then start your response with "The text explains that..." to connect directly to evidence.' },
    { label: 'Break Down Unfamiliar Words', text: 'Parallel example: Read the full sentence before and after a tricky word, clap its syllables, and check the glossary or picture support.' }
  ];
  var RA_CORNELL_WORKED_EXAMPLES = [
    { label: 'Left Column (Cues) vs. Right Column (Notes)', text: 'Parallel example: Write a short cue word or question on the left ("Why do leaves change color?") and record bulleted text facts on the right ("Shorter daylight -> less chlorophyll -> yellow/red pigments show").' },
    { label: 'Bottom Summary Box', text: 'Parallel example: Combine your top 2-3 cues into two complete sentences in your own words without copying whole paragraphs.' }
  ];

  function buildReadAlongWorksheetHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var titleText = String(o.title || 'Read along').replace(/\s+/g, ' ').trim() || 'Read along';
    var lang = String(o.lang || 'en').trim().toLowerCase() || 'en';
    var isRtl = !!(builder && typeof builder.isRtlLang === 'function' && builder.isRtlLang(lang));
    var sentences = Array.isArray(o.sentences) && o.sentences.length
      ? o.sentences
      : (typeof o.text === 'string' && o.text.trim() && builder && typeof builder.splitPassage === 'function'
          ? builder.splitPassage(o.text)
          : []);
    var showSyllables = !!o.showSyllables;
    var showBold = !!o.showBold;
    var isRaCheck = isReadAlongCheckMode(o);
    var showSupports = !isRaCheck && o.showSupports !== false;
    var includeAnswerKey = o.includeAnswerKey !== false;
    var wsFontEntry = raFontEntry(o.fontFamily || o.font || 'arial');
    var wsPageSize = raNormalizePageSize(o.pageSize || 'letter');
    var wsSelfReflection = !isRaCheck && !!o.selfReflection;
    var rawRaBi = Array.isArray(o.homeLanguages) && o.homeLanguages.length
      ? o.homeLanguages
      : (o.bilingualLang ? [o.bilingualLang] : []);
    var raBiLangs = rawRaBi.map(function (c) { return String(c || '').trim().toLowerCase().split(/[-_]/)[0]; })
      .filter(function (c, i, arr) { return /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c) && arr.indexOf(c) === i; });
    var raBiBannerHtml = (raBiLangs.length && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.renderBilingualDirectionsHtml === 'function')
      ? win.AlloPacketHandoff.renderBilingualDirectionsHtml(raBiLangs, 'read_along', { mode: isRaCheck ? 'probe' : 'practice' })
      : '';

    var sylFn = typeof o.syllableLookup === 'function' ? o.syllableLookup : (table ? syllablesOf : null);
    var langIsSpanish = /^es(?:-|$)/i.test(lang);
    var langIsEnglish = /^en(?:-|$)/i.test(lang);
    var formatSentence = function (rawText) {
      var textOut = String(rawText || '');
      if (showSyllables && builder && typeof builder.syllableText === 'function') {
        var syl = '';
        if (langIsSpanish && typeof builder.syllabifySpanish === 'function') {
          syl = builder.syllableText(textOut, builder.syllabifySpanish, { spanish: true });
        } else if (langIsEnglish && sylFn) {
          syl = builder.syllableText(textOut, sylFn);
        }
        if (syl) textOut = syl;
      }
      return wsBoldHtml(textOut, showBold);
    };

    // Part 1 — Read the Passage
    var passageHtmlParts = [];
    var currentPara = [];
    var flushPara = function () {
      if (!currentPara.length) return;
      passageHtmlParts.push('<p class="ws-para">' + currentPara.join(' ') + '</p>');
      currentPara = [];
    };
    sentences.forEach(function (row, idx) {
      if (!row || typeof row.text !== 'string' || !row.text.trim()) return;
      var formatted = formatSentence(row.text);
      if (row.heading === 1 || row.heading === 2 || row.heading === 3) {
        flushPara();
        passageHtmlParts.push('<h3 class="ws-subhead">' + formatted + '</h3>');
        return;
      }
      if ((row.para || row.pageBreak) && idx > 0) flushPara();
      currentPara.push(formatted);
    });
    flushPara();

    var readSubtitle = '';
    if (showSyllables && showBold) readSubtitle = 'Longer words are shown with syllable dots and bold word starts.';
    else if (showSyllables) readSubtitle = 'Longer words are shown with syllable dots.';
    else if (showBold) readSubtitle = 'Word starts are bolded to guide reading.';

    var partsHtml = [];
    if (raBiBannerHtml) partsHtml.push(raBiBannerHtml);
    var raGlossObj = isRaCheck ? {} : cleanGlossaryObj(o.bilingualGlossary);
    if (!isRaCheck && Object.keys(raGlossObj).length && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var raGlossHtml = win.AlloPacketHandoff.renderPaperGlossaryHtml(raGlossObj, { homeLanguages: o.homeLanguages, bilingualLang: o.bilingualLang });
      if (raGlossHtml) partsHtml.push(raGlossHtml);
    }
    if (!isRaCheck && o.workedExamples !== false) {
      var raExList = Array.isArray(o.workedExamples) ? o.workedExamples : RA_WORKED_EXAMPLES;
      if (raExList.length) {
        if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
          var raExHtml = win.AlloPacketHandoff.renderPaperWorkedExamplesHtml(raExList, { mode: 'practice' });
          if (raExHtml) partsHtml.push(raExHtml);
        } else {
          partsHtml.push('<aside class="paper-examples" data-paper-examples="1"><p class="paper-examples-head">Worked Example Reference (Practice)</p><ul class="paper-examples-list">'
            + raExList.map(function (ex) { return '<li class="paper-examples-item"><strong>' + wsEsc(ex.label || 'Strategy') + ':</strong> ' + wsEsc(ex.text || '') + '</li>'; }).join('')
            + '</ul></aside>');
        }
      }
    }
    partsHtml.push(
      '<section class="ws-section" data-ra-part="passage">'
      + '<div class="ws-section-head"><h2 class="ws-section-title">Part 1 \u2014 Read the Passage</h2>'
      + (readSubtitle ? '<p class="ws-directions">' + wsEsc(readSubtitle) + '</p>' : '')
      + '</div>'
      + '<div class="ws-passage"' + (isRtl ? ' dir="rtl"' : '') + '>'
      + (passageHtmlParts.length ? passageHtmlParts.join('') : '<p class="ws-para"></p>')
      + '</div></section>'
    );

    // Part 2 — Reading Notes & Visual Supports
    var cleanSupports = (Array.isArray(o.customSupports) ? o.customSupports : []).filter(function (sup) {
      return sup && typeof sup === 'object' && String(sup.text || '').trim();
    });
    if (showSupports && cleanSupports.length) {
      var supItemsHtml = cleanSupports.map(function (sup) {
        var safeUri = wsSafeImg(sup.imgUri);
        var label = sup.quote
          ? String(sup.quote).trim() + (sup.line != null ? ' (sentence ' + (Number(sup.line) + 1) + ')' : '')
          : (sup.line != null ? 'Sentence ' + (Number(sup.line) + 1) : 'Note');
        var imgTag = safeUri
          ? '<img class="ws-sup-img" src="' + wsEsc(safeUri) + '" alt="' + wsEsc(sup.alt || sup.quote || 'Support picture') + '">'
          : '';
        return '<li class="ws-sup-item">' + imgTag
          + '<div class="ws-sup-body"><strong class="ws-sup-quote">' + wsEsc(label) + ':</strong> '
          + '<span>' + wsEsc(String(sup.text || '').trim()) + '</span></div></li>';
      }).join('');
      partsHtml.push(
        '<section class="ws-section" data-ra-part="supports">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">Part 2 \u2014 Reading Notes &amp; Visual Supports</h2>'
        + '<p class="ws-directions">Use these notes and pictures to help you understand the passage.</p></div>'
        + '<ul class="ws-sup-list">' + supItemsHtml + '</ul></section>'
      );
    }

    // Part 3 — Match the Key Words (from custom quoted supports and/or active passage word meanings)
    var keyWordItems = [];
    var seenKeyWords = Object.create(null);
    var addKeyWord = function (rawWord, rawMeaning) {
      var w = String(rawWord || '').replace(/\s+/g, ' ').trim();
      var m = String(rawMeaning || '').replace(/\s+/g, ' ').trim();
      if (!w || !m) return;
      var k = w.toLowerCase();
      if (seenKeyWords[k]) return;
      seenKeyWords[k] = true;
      keyWordItems.push({ word: w, meaning: m });
    };
    if (showSupports) {
      cleanSupports.forEach(function (sup) {
        if (sup.quote && sup.text) addKeyWord(sup.quote, sup.text);
      });
    }
    if (!isRaCheck && Array.isArray(o.wordMeanings)) {
      o.wordMeanings.forEach(function (entry) {
        if (!entry || typeof entry !== 'object') return;
        addKeyWord(entry.word || entry.w, entry.meaning || entry.def || entry.d);
      });
    } else if (!isRaCheck && o.wordMeanings && typeof o.wordMeanings === 'object') {
      Object.keys(o.wordMeanings).sort().forEach(function (k) {
        var entry = o.wordMeanings[k];
        if (!entry || typeof entry !== 'object') return;
        addKeyWord(entry.word || entry.w || k, entry.meaning || entry.def || entry.d);
      });
    }

    var keyAnswerRows = [];
    if (keyWordItems.length >= 2) {
      var seedBase = titleText + '|' + keyWordItems.map(function (it) { return it.word; }).join(',');
      var shuffledDefs = wsShuffle(keyWordItems.map(function (it, idx) {
        return { idx: idx, word: it.word, meaning: it.meaning };
      }), 'ramatch|' + seedBase);
      if (shuffledDefs.every(function (d, i) { return d.idx === i; })) {
        shuffledDefs.push(shuffledDefs.shift());
      }
      var letterByIdx = Object.create(null);
      var defsColHtml = '<ol class="ws-match-defs">' + shuffledDefs.map(function (d, i) {
        var letter = wsLetterLabel(i);
        letterByIdx[d.idx] = letter;
        return '<li class="ws-match-def"><span class="ws-match-letter">' + wsEsc(letter) + '.</span><span>' + wsEsc(d.meaning) + '</span></li>';
      }).join('') + '</ol>';
      var wordsColHtml = '<ol class="ws-match-words">' + keyWordItems.map(function (it, idx) {
        keyAnswerRows.push({ num: idx + 1, word: it.word, letter: letterByIdx[idx] || '', meaning: it.meaning });
        return '<li class="ws-match-word"><span class="ws-num">' + (idx + 1) + '.</span><span class="ws-match-blank" aria-label="letter blank"></span><span class="ws-word">' + wsEsc(it.word) + '</span></li>';
      }).join('') + '</ol>';
      partsHtml.push(
        '<section class="ws-section" data-ra-part="matching">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">Part 3 \u2014 Match the Key Words</h2>'
        + '<p class="ws-directions">Write the letter of the matching meaning on the line next to each word.</p></div>'
        + '<div class="ws-match-grid">' + wordsColHtml + defsColHtml + '</div></section>'
      );
    }

    // Part 4 — Comprehension Check-In Questions or Write About What You Read
    var cleanQs = (builder && typeof builder.cleanQuestions === 'function')
      ? builder.cleanQuestions(o.questions)
      : (Array.isArray(o.questions) ? o.questions.slice(0, MAX_QUESTIONS) : []);
    var checkAnswerRows = [];
    if (cleanQs.length) {
      var qKeySuffix = function (q) {
        var bits = [];
        if (q.skill && SKILL_LABELS[q.skill]) bits.push(SKILL_LABELS[q.skill]);
        if (Array.isArray(q.evidence) && q.evidence.length) bits.push('Evidence: Sentence ' + q.evidence.map(function (n) { return n + 1; }).join(', '));
        return bits.length ? ' [' + bits.join(' \u00b7 ') + ']' : '';
      };
      var qItemsHtml = cleanQs.map(function (q, qIdx) {
        if ((q.kind === 'mc' || q.kind === 'tf') && Array.isArray(q.choices) && q.choices.length) {
          var ansIdx = (typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.choices.length) ? q.answer : 0;
          checkAnswerRows.push({ num: qIdx + 1, prompt: q.prompt, letter: wsLetterLabel(ansIdx), choice: q.choices[ansIdx], suffix: qKeySuffix(q), open: false });
          var chHtml = '<ul class="ws-mc-choices">' + q.choices.map(function (c, ci) {
            return '<li class="ws-mc-choice"><span class="ws-mc-box" aria-hidden="true"></span><span class="ws-match-letter">' + wsEsc(wsLetterLabel(ci)) + '.</span><span>' + wsEsc(c) + '</span></li>';
          }).join('') + '</ul>';
          return '<li class="ws-check-item"><p class="ws-check-prompt"><strong>' + (qIdx + 1) + '.</strong> ' + wsEsc(q.prompt) + '</p>' + chHtml + '</li>';
        }
        if (q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 3) {
          var initOrd = q.events.length === 3 ? [1, 2, 0] : [2, 0, 3, 1];
          checkAnswerRows.push({ num: qIdx + 1, prompt: q.prompt, orderAnswer: q.events.map(function (ev, ei) { return (ei + 1) + '. ' + ev; }).join(' \u2192 '), suffix: qKeySuffix(q), open: false });
          var ordHtml = '<ul class="ws-mc-choices">' + initOrd.map(function (evIdx) {
            return '<li class="ws-mc-choice"><span class="ws-match-blank" aria-label="order number blank"></span><span>' + wsEsc(q.events[evIdx] || '') + '</span></li>';
          }).join('') + '</ul>';
          return '<li class="ws-check-item"><p class="ws-check-prompt"><strong>' + (qIdx + 1) + '.</strong> ' + wsEsc(q.prompt) + ' <em>(Number 1 to ' + q.events.length + ')</em></p>' + ordHtml + '</li>';
        }
        checkAnswerRows.push({ num: qIdx + 1, prompt: q.prompt, suffix: qKeySuffix(q), open: true });
        return '<li class="ws-check-item"><p class="ws-check-prompt"><strong>' + (qIdx + 1) + '.</strong> ' + wsEsc(q.prompt) + '</p><div class="ws-write-lines"><div class="ws-write-line"></div><div class="ws-write-line"></div></div></li>';
      }).join('');
      partsHtml.push(
        '<section class="ws-section" data-ra-part="writing">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">Part 4 \u2014 Check Your Understanding</h2>'
        + '<p class="ws-directions">Answer each question below about what you read.</p></div>'
        + '<ol class="ws-check-list">' + qItemsHtml + '</ol></section>'
      );
    } else {
      var writeLines = '';
      for (var li = 0; li < 5; li++) writeLines += '<div class="ws-write-line"></div>';
      partsHtml.push(
        '<section class="ws-section" data-ra-part="writing">'
        + '<div class="ws-section-head"><h2 class="ws-section-title">Part 4 \u2014 Write About What You Read</h2>'
        + '<p class="ws-directions">Write a summary, main idea, or response about the passage on the lines below.</p></div>'
        + '<div class="ws-write-lines">' + writeLines + '</div></section>'
      );
    }

    // Teacher Answer Key (separate page when includeAnswerKey !== false and Part 3 or Part 4 has answers)
    var keyHtml = '';
    if (includeAnswerKey && (keyAnswerRows.length || checkAnswerRows.length)) {
      var keySections = [];
      if (keyAnswerRows.length) {
        var keyListHtml = '<ol class="ws-key-list">' + keyAnswerRows.map(function (row) {
          return '<li><strong>' + wsEsc(row.word) + '</strong> \u2014 ' + wsEsc(row.letter) + ' (' + wsEsc(row.meaning) + ')</li>';
        }).join('') + '</ol>';
        keySections.push('<h2>Part 3 \u2014 Match the Key Words</h2>' + keyListHtml);
      }
      if (checkAnswerRows.length) {
        var chkKeyHtml = '<ol class="ws-key-list">' + checkAnswerRows.map(function (row) {
          if (row.open) return '<li><strong>' + wsEsc(row.prompt) + '</strong> \u2014 Open response (answers will vary)' + wsEsc(row.suffix || '') + '</li>';
          if (row.orderAnswer) return '<li><strong>' + wsEsc(row.prompt) + '</strong> \u2014 ' + wsEsc(row.orderAnswer) + wsEsc(row.suffix || '') + '</li>';
          return '<li><strong>' + wsEsc(row.prompt) + '</strong> \u2014 ' + wsEsc(row.letter) + '. ' + wsEsc(row.choice) + wsEsc(row.suffix || '') + '</li>';
        }).join('') + '</ol>';
        keySections.push('<h2>Part 4 \u2014 Check Your Understanding</h2>' + chkKeyHtml);
      }
      keyHtml = '<section class="ws-key" data-answer-key="true">'
        + '<p class="ws-key-banner">Teacher Answer Key \u2014 keep apart from the student copy</p>'
        + keySections.join('')
        + '</section>';
    }

    if (wsSelfReflection) {
      partsHtml.push('<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
        + '<p class="ws-self-reflect-head">How did this feel?</p>'
        + '<div class="ws-self-reflect-checks">'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
        + '</div>'
        + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
        + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
        + '</aside>');
    }

    var raExtraSpacing = wsFontEntry.id === 'opendyslexic'
      ? 'letter-spacing:0.03em;word-spacing:0.1em;line-height:1.6;'
      : 'line-height:1.55;';
    var wsCvdOn = o.cvdPalette === true;
    var css = [
      '@page{size:' + (wsPageSize === 'a4' ? 'A4' : 'letter') + ';margin:12mm}',
      '*{box-sizing:border-box}',
      wsCvdOn ? ':root{--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-orange:#E69F00;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' : '',
      'body{margin:0 auto;max-width:780px;padding:16px 20px;background:#ffffff;color:#000000;font-family:' + wsFontEntry.css + ';font-size:15px;' + raExtraSpacing + '}',
      '.ws-header{border-bottom:2px solid ' + (wsCvdOn ? 'var(--cvd-blue,#0072B2)' : '#000000') + ';padding-bottom:10px;margin-bottom:16px}',
      '.ws-title{margin:0 0 10px;font-size:22px;font-weight:700;color:#000000}',
      '.ws-meta{display:flex;flex-wrap:wrap;gap:10px 28px;font-size:14px;font-weight:700}',
      '.ws-meta-field{display:inline-flex;align-items:baseline;gap:8px;flex:1 1 200px}',
      '.ws-meta-line{flex:1 1 auto;border-bottom:1.5px solid #000000;min-width:110px;height:16px}',
      '.ws-section{margin-top:18px}',
      '.ws-section-head{break-after:avoid;page-break-after:avoid;margin-bottom:8px}',
      '.ws-section-title{margin:0 0 4px;font-size:17px;font-weight:700;color:#000000}',
      '.ws-directions{margin:0;font-size:13px;color:#000000}',
      '.ws-bilingual-box{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
      '.ws-bilingual-box[dir="rtl"]{direction:rtl;text-align:right;border-left:1.5px solid #000000;border-right:4px solid #000000}',
      '.ws-bilingual-head{margin:0 0 3px;font-weight:700;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}',
      '.ws-bilingual-text{margin:0;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}',
      '.ws-self-reflect{margin:16px 0 12px;padding:10px 12px;border:1.5px solid #000000;border-radius:6px;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
      '.ws-self-reflect-head{margin:0 0 6px;font-size:13.5px;font-weight:700;color:#000000}',
      '.ws-self-reflect-checks{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;color:#000000;margin-bottom:8px}',
      '.ws-check-item{display:inline-flex;align-items:center;gap:6px}',
      '.ws-checkbox{display:inline-block;width:15px;height:15px;border:1.5px solid #000000;background:#ffffff}',
      '.ws-self-reflect-prompt{margin:0 0 4px;font-size:12.5px;font-weight:700;color:#000000}',
      '.ws-self-reflect-line{height:24px;border-bottom:1.5px solid #000000}',
      '.ws-passage{padding:12px 14px;border:1.5px solid #000000;background:#ffffff;font-size:16px;line-height:1.75}',
      '.ws-subhead{margin:12px 0 6px;font-size:16px;font-weight:700;color:#000000}',
      '.ws-para{margin:0 0 10px}.ws-para:last-child{margin-bottom:0}',
      '.ws-sup-list{list-style:none;margin:8px 0 0;padding:0}',
      '.ws-sup-item{display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid #808080;break-inside:avoid;page-break-inside:avoid}',
      '.ws-sup-img{display:block;width:52px;height:52px;object-fit:contain;border:1px solid #808080;padding:2px;background:#ffffff;flex:none}',
      '.ws-sup-body{flex:1 1 auto;min-width:0;font-size:14px}',
      '.ws-sup-quote{font-weight:700}',
      '.ws-match-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:14px 20px;margin-top:10px}',
      '.ws-match-words,.ws-match-defs{list-style:none;margin:0;padding:0}',
      '.ws-match-word{display:flex;align-items:baseline;gap:8px;padding:7px 0;border-bottom:1px solid #808080;break-inside:avoid;page-break-inside:avoid}',
      '.ws-match-blank{display:inline-block;width:36px;border-bottom:1.5px solid #000000;flex:none}',
      '.ws-num{min-width:24px;font-weight:700}',
      '.ws-word{font-weight:700;font-size:15px}',
      '.ws-match-def{display:flex;align-items:baseline;gap:8px;padding:7px 0;border-bottom:1px solid #808080;font-size:14px;break-inside:avoid;page-break-inside:avoid}',
      '.ws-match-letter{min-width:22px;font-weight:700}',
      '.ws-write-lines{margin-top:10px}',
      '.ws-write-line{height:34px;border-bottom:1.5px solid #000000;border-top:1px dashed #808080;margin-bottom:6px}',
      '.ws-check-list{list-style:none;margin:10px 0 0;padding:0}',
      '.ws-check-item{margin:0 0 14px;break-inside:avoid;page-break-inside:avoid}',
      '.ws-check-prompt{margin:0 0 6px;font-size:15px}',
      '.ws-mc-choices{list-style:none;margin:4px 0 0 16px;padding:0}',
      '.ws-mc-choice{display:flex;align-items:baseline;gap:8px;margin:4px 0;font-size:14px}',
      '.ws-mc-box{display:inline-block;width:13px;height:13px;border:1.5px solid #000000;border-radius:50%;flex:none;position:relative;top:2px}',
      '.ws-key{break-before:page;page-break-before:always;margin-top:24px;padding-top:12px;border-top:2px solid #000000}',
      '.ws-key-banner{margin:0 0 12px;padding:8px 12px;border:2px solid #000000;font-size:14px;font-weight:700;background:#ffffff}',
      '.ws-key h2{margin:0 0 8px;font-size:17px}',
      '.ws-key-list{margin:6px 0 0;padding-left:24px;font-size:14px;line-height:1.6}',
      '.ws-key-list li{margin:4px 0;break-inside:avoid;page-break-inside:avoid}',
      '.paper-glossary{margin:12px 0;padding:10px 12px;border:1.5px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
      '.paper-glossary-head{margin:0 0 6px;font-size:14px;font-weight:700;color:#000000}',
      '.paper-glossary-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 16px;font-size:13px}',
      '.paper-glossary-item{break-inside:avoid;page-break-inside:avoid}',
      '.paper-examples{margin:10px 0 12px;padding:9px 12px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
      '.paper-examples-head{margin:0 0 5px;font-size:13.5px;font-weight:700;color:#000000}',
      '.paper-examples-list{margin:0;padding-left:18px;font-size:13px;line-height:1.45}',
      '.paper-examples-item{margin:2px 0;break-inside:avoid}',
      ':focus-visible{outline:3px solid #000000;outline-offset:2px}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.ws-page,.ws-bilingual-box,.ws-self-reflect,.paper-glossary,.paper-examples{background:Canvas;color:CanvasText;border-color:CanvasText}.ws-header,.ws-meta-line,.ws-key,.ws-checkbox,.ws-self-reflect-line{border-color:CanvasText}}',
      '@media print{body{margin:0;max-width:none;padding:0}.ws-header{border-bottom-color:#000000}.ws-key{break-before:page;page-break-before:always;margin-top:0;border-top:none}}'
    ].filter(Boolean).join('');

    return '<!doctype html>\n<html lang="' + wsEsc(lang) + '"' + (isRtl ? ' dir="rtl"' : '') + (wsCvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n'
      + '<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<title>' + wsEsc(titleText) + ' \u2014 Read-Along Worksheet</title>\n'
      + '<style>' + css + '</style>\n'
      + '</head>\n<body>\n'
      + '<header class="ws-header">'
      + '<h1 class="ws-title">' + wsEsc(titleText) + '</h1>'
      + '<div class="ws-meta">'
      + '<span class="ws-meta-field"><span>Name:</span><span class="ws-meta-line"></span></span>'
      + '<span class="ws-meta-field"><span>Date:</span><span class="ws-meta-line"></span></span>'
      + '</div></header>\n'
      + '<main data-font="' + wsEsc(wsFontEntry.id) + '" data-page-size="' + wsEsc(wsPageSize) + '"' + (raBiLangs.length ? (' data-bilingual-lang="' + wsEsc(raBiLangs[0]) + '"') : '') + '>' + partsHtml.join('\n') + '</main>\n'
      + keyHtml
      + '\n</body>\n</html>\n';
  }

  function currentWorksheetOpts(includeAnswerKey) {
    var titleText = String(($('f-title') && $('f-title').value) || '').replace(/\s+/g, ' ').trim() || 'Read along';
    var mergedGlossary = Object.create(null);
    if (state.made && state.made.lesson && state.made.lesson.blocks && state.made.lesson.blocks[0]) {
      (state.made.lesson.blocks[0].items || []).forEach(function (it) {
        if (!it || !it.glossary) return;
        Object.keys(it.glossary).forEach(function (k) { if (!mergedGlossary[k]) mergedGlossary[k] = it.glossary[k]; });
      });
    }
    var activeUdl = activeReadAlongDocxSettings();
    var raIsCheck = isReadAlongCheckMode();
    return {
      title: titleText,
      sentences: state.sentences,
      lang: passageLang(),
      mode: raIsCheck ? 'probe' : 'practice',
      fontFamily: activeUdl.fontFamily,
      pageSize: activeUdl.pageSize,
      bilingualLang: activeUdl.bilingualLang,
      selfReflection: !raIsCheck && !!activeUdl.selfReflection,
      showSyllables: !!($('print-syl') && $('print-syl').checked && (isSpanish() || table)),
      showBold: !!($('print-bold') && $('print-bold').checked),
      showSupports: !raIsCheck && !($('print-supports') && !$('print-supports').checked),
      customSupports: raIsCheck ? [] : activeCustomSupports(),
      questions: (state.questions || []).slice(),
      wordMeanings: raIsCheck ? {} : mergedGlossary,
      bilingualGlossary: raIsCheck ? {} : cleanGlossaryObj(state.bilingualGlossary),
      homeLanguages: cleanHomeLanguages(state.homeLanguages),
      includeAnswerKey: includeAnswerKey !== false,
      cvdPalette: !!state.cvdPalette,
    };
  }

  // ---------------------------------------------------------------------------
  // 2026-12-07: Teacher script (read-aloud). A printable page for the adult, built only from the teacher's own
  // passage and questions: before reading, during reading (where to stop), after reading (each question, its
  // answer, and what to say after a miss). The miss steps are the student file's own step-by-step help
  // (word_sounds_take_home/check_adapters/read_along.js: Listen again, Look back, Fewer choices, Show me).
  // Nothing here describes the passage: the page has no words about it that the teacher did not type.
  // Not made for a check.
  // ---------------------------------------------------------------------------
  // The wrong choice the file keeps at "Fewer choices" (read_along.js applyFewerChoices): the same one here.
  function scriptKeptWrong(q) {
    var wrongs = [], fh = 0, fs = String(q.id || '') + '|' + String(q.prompt || ''), i;
    for (i = 0; i < q.choices.length; i++) if (i !== q.answer) wrongs.push(i);
    if (!wrongs.length) return -1;
    for (i = 0; i < fs.length; i++) fh = (fh * 31 + fs.charCodeAt(i)) >>> 0;
    return wrongs[fh % wrongs.length];
  }
  // The mixed order a "put in order" question starts in (read_along.js initialOrderFor): read aloud in that order.
  function scriptMixedOrder(q) {
    var len = q.events.length, arr = [], seedText = String(q.id || '') + '|' + String(q.prompt || '') + '|' + q.events.join('|'), h = 0x811c9dc5, i;
    for (i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0; }
    h = h || 1;
    for (i = 0; i < len; i++) arr.push(i);
    for (i = len - 1; i > 0; i--) {
      h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
      var j = h % (i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    if (arr.every(function (v, idx) { return v === idx; })) arr.push(arr.shift());
    return arr;
  }
  // opts: { title, lang, rtl, mode, pages: [[sentence, ...], ...], questions: [{ id, prompt, kind, choices, answer, events, evidence }] }
  // evidence: places of sentences in the whole passage, counted from 0 (as the maker saves them).
  function buildReadAloudScriptHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    if (isReadAlongCheckMode({ mode: o.mode || 'practice' })) return '';
    var title = String(o.title || '').replace(/\s+/g, ' ').trim();
    var lang = String(o.lang || 'en');
    var pages = (Array.isArray(o.pages) ? o.pages : []).map(function (p) { return (Array.isArray(p) ? p : []).map(function (s) { return s && typeof s === 'object' ? String(s.text || '') : String(s == null ? '' : s); }); });
    var total = 0;
    pages.forEach(function (p) { total += p.length; });
    var all = [];
    pages.forEach(function (p) { p.forEach(function (s) { all.push(s); }); });
    var say = function (text) { return '&ldquo;<span lang="' + wsEsc(lang) + '" dir="auto">' + wsEsc(text) + '</span>&rdquo;'; };
    // Where each question's answer is, when the maker knows it: after its last marked sentence. Otherwise after the passage.
    var list = (Array.isArray(o.questions) ? o.questions : []).filter(function (q) { return q && q.prompt; }).map(function (q, at) {
      var ev = (Array.isArray(q.evidence) ? q.evidence : []).map(function (n) { return Math.floor(Number(n)); }).filter(function (n) { return n >= 0 && n < total; }).sort(function (a, b) { return a - b; });
      return { q: q, at: at, ev: ev, stop: ev.length ? ev[ev.length - 1] : -1 };
    });
    list.sort(function (a, b) { return (a.stop < 0 ? total : a.stop) - (b.stop < 0 ? total : b.stop) || a.at - b.at; });
    list.forEach(function (row, i) { row.n = i + 1; });
    var stopsAt = Object.create(null), atEnd = [];
    list.forEach(function (row) { if (row.stop < 0) atEnd.push(row); else (stopsAt[row.stop] = stopsAt[row.stop] || []).push(row); });
    var stopLine = function (rows, lead) {
      return '<p class="stop" data-script-stop>' + lead + ' ' + rows.map(function (row) { return 'question ' + row.n + ': ' + say(row.q.prompt); }).join(' Then ') + '</p>';
    };
    var during = '', cursor = 0;
    pages.forEach(function (p, pi) {
      var run = [], out = '';
      var flush = function () { if (run.length) { out += '<p class="passage" lang="' + wsEsc(lang) + '" dir="auto">' + run.map(wsEsc).join(' ') + '</p>'; run = []; } };
      p.forEach(function (s) {
        run.push(s);
        if (stopsAt[cursor]) { flush(); out += stopLine(stopsAt[cursor], 'Stop and ask'); }
        cursor++;
      });
      flush();
      during += '<div class="page">' + (pages.length > 1 ? '<h3>Page ' + (pi + 1) + '</h3>' : '') + out + '</div>\n';
    });
    if (atEnd.length) during += stopLine(atEnd, 'After the passage, ask') + '\n';
    var blocks = list.map(function (row) {
      var q = row.q, kind = q.kind === 'mc' || q.kind === 'tf' || q.kind === 'order' ? q.kind : 'open';
      var evText = row.ev.map(function (n) { return all[n]; }).join(' ');
      var right = (kind === 'mc' || kind === 'tf') && Array.isArray(q.choices) && typeof q.answer === 'number' && q.choices[q.answer] != null ? String(q.choices[q.answer]) : '';
      var html = '<div class="q" data-script-q="' + row.n + '"><h3>Question ' + row.n + ' <span class="tally" aria-hidden="true">[ + ] [ \u2212 ]</span></h3>\n<p>Ask: ' + say(q.prompt) + '</p>\n';
      if (kind === 'mc' && Array.isArray(q.choices)) html += '<p>Then read the choices: ' + q.choices.map(say).join(', ') + '.</p>\n';
      if (kind === 'tf') html += '<p>Then ask: &ldquo;True or false?&rdquo;</p>\n';
      if (kind === 'order' && Array.isArray(q.events)) html += '<p>Then read the events in this mixed order: ' + scriptMixedOrder(q).map(function (i) { return say(q.events[i]); }).join(', ') + '.</p>\n';
      if (right) html += '<p data-script-answer><strong>Answer:</strong> ' + say(right) + '</p>\n';
      else if (kind === 'order' && Array.isArray(q.events)) html += '<p data-script-answer><strong>Answer, in order:</strong> ' + q.events.map(function (e, i) { return (i + 1) + '. ' + say(e); }).join(' ') + '</p>\n';
      else html += '<p data-script-answer><strong>Answer:</strong> this is an open question, and the maker has no answer for it. Listen for an answer that fits the passage.</p>\n';
      html += evText ? '<p data-script-where><strong>Where it is in the passage:</strong> ' + say(evText) + '</p>\n'
        + '<p class="tip" data-script-evidence-jump="1"><strong>Evidence jump-back:</strong> Before locking in an answer, point to this sentence (or tap <em>Show evidence sentence</em> in the student file) and read the proof phrase aloud together.</p>\n'
        : '<p data-script-where>No sentence of the passage is marked for this question.</p>\n';
      var steps = ['<li><strong>Listen again.</strong> Say: &ldquo;Listen again.&rdquo; Read the question once more.</li>'];
      steps.push('<li><strong>Look back.</strong> Say: &ldquo;Let&rsquo;s look back.&rdquo; ' + (evText ? 'Point to this and read it again: ' + say(evText) : 'Read the passage again.') + '</li>');
      if (kind === 'mc' && Array.isArray(q.choices) && q.choices.length > 2 && right) {
        var keep = scriptKeptWrong(q), pair = [q.answer, keep].sort(function (a, b) { return a - b; });
        if (keep >= 0) steps.push('<li><strong>Fewer choices.</strong> Say: &ldquo;It is one of these two.&rdquo; Read only: ' + say(q.choices[pair[0]]) + ' and ' + say(q.choices[pair[1]]) + '.</li>');
      }
      if (kind === 'order' && Array.isArray(q.events)) steps.push('<li><strong>Fewer choices.</strong> Say: &ldquo;This one comes first.&rdquo; Read: ' + say(q.events[0]) + ' Then ask for the rest in order.</li>');
      if (right) steps.push('<li><strong>Show me.</strong> Say: &ldquo;Here is the answer.&rdquo; Read: ' + say(right) + (evText ? ' Then point to its sentence and read it again.' : '') + '</li>');
      else if (kind === 'order' && Array.isArray(q.events)) steps.push('<li><strong>Show me.</strong> Say: &ldquo;Here is the order.&rdquo; Read the events in order' + (evText ? ', then point to their sentences and read them again.' : '.') + '</li>');
      html += '<p>' + (kind === 'open' ? 'If the answer does not fit the passage:' : 'After a miss, one step at a time. Stop as soon as the student gets it.') + '</p>\n<ol>\n' + steps.join('\n') + '\n</ol>\n</div>';
      return html;
    });
    var n = list.length;
    var preteach = [];
    var seenKw = Object.create(null);
    var glossMap = o.bilingualGlossary && typeof o.bilingualGlossary === 'object' ? o.bilingualGlossary : null;
    var glossFor = function (word) {
      if (!glossMap) return '';
      var hit = glossMap[word] || glossMap[String(word || '').toLowerCase()];
      if (!hit || typeof hit !== 'object') return '';
      return Object.keys(hit).map(function (lc) { return hit[lc] ? (lc + ': ' + hit[lc]) : ''; }).filter(Boolean).join(', ');
    };
    if (Array.isArray(o.previewWords)) {
      o.previewWords.forEach(function (pw) {
        if (!pw || typeof pw !== 'object' || preteach.length >= 8) return;
        var wTxt = String(pw.w || pw.word || '').replace(/\s+/g, ' ').trim();
        var dTxt = String(pw.d || pw.def || '').replace(/\s+/g, ' ').trim();
        if (!wTxt || !dTxt) return;
        var k = wTxt.toLowerCase();
        if (seenKw[k]) return;
        seenKw[k] = true;
        preteach.push({ word: wTxt, text: dTxt, gloss: String(pw.bg || '') || glossFor(wTxt) });
      });
    }
    if (Array.isArray(o.customSupports)) {
      o.customSupports.forEach(function (sup) {
        if (!sup || typeof sup !== 'object' || preteach.length >= 8) return;
        var qTxt = String(sup.quote || '').replace(/\s+/g, ' ').trim();
        var sTxt = String(sup.text || '').replace(/\s+/g, ' ').trim();
        if (!qTxt || !sTxt) return;
        var k = qTxt.toLowerCase();
        if (seenKw[k]) return;
        seenKw[k] = true;
        preteach.push({ word: qTxt, text: sTxt, gloss: glossFor(qTxt) });
      });
    }
    if (o.wordMeanings && typeof o.wordMeanings === 'object') {
      Object.keys(o.wordMeanings).forEach(function (wKey) {
        if (preteach.length >= 8) return;
        var wClean = String(wKey || '').replace(/\s+/g, ' ').trim();
        var def = typeof o.wordMeanings[wKey] === 'string'
          ? o.wordMeanings[wKey]
          : (o.wordMeanings[wKey] && typeof o.wordMeanings[wKey].def === 'string' ? o.wordMeanings[wKey].def : '');
        def = String(def || '').replace(/\s+/g, ' ').trim();
        if (!wClean || !def) return;
        var k = wClean.toLowerCase();
        if (seenKw[k]) return;
        seenKw[k] = true;
        preteach.push({ word: wClean, text: def, gloss: glossFor(wClean) });
      });
    }
    var before = ['<li>Sit where the student can see the words.</li>'];
    if (title) before.push('<li>Say: &ldquo;We are going to read ' + wsEsc(title) + '.&rdquo;</li>');
    if (preteach.length) before.push('<li>Preview the key words below. Say: &ldquo;Before we read, let&rsquo;s look at these words.&rdquo; Point to each word, read it aloud, and read its meaning.</li>');
    before.push('<li>Say: &ldquo;Listen and follow along while I read.' + (n ? ' I will stop and ask you ' + (n === 1 ? 'a question' : 'some questions') + '.' : '') + '&rdquo;</li>');
    var preteachHtml = preteach.length
      ? '<h3>Key words to preview</h3>\n<ul class="kw-list" data-script-preteach="1">\n'
        + preteach.map(function (item) {
          return '<li><strong>' + wsEsc(item.word) + ':</strong> ' + wsEsc(item.text) + (item.gloss ? ' (' + wsEsc(item.gloss) + ')' : '') + '</li>';
        }).join('\n') + '\n</ul>\n'
      : '';
    var scriptCvdOn = o.cvdPalette === true;
    var css = '@page{margin:12mm}*{box-sizing:border-box}' +
      (scriptCvdOn ? ':root{--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-orange:#E69F00;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' : '') +
      'body{margin:0;padding:14px 18px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:14px;line-height:1.45;color:#000000;background:#ffffff}' +
      'h1{font-size:1.45em;margin:0 0 2px}h2{font-size:1.15em;margin:16px 0 4px;border-bottom:1px solid ' + (scriptCvdOn ? 'var(--cvd-blue,#0072B2)' : '#000000') + '}h3{font-size:1em;margin:10px 0 2px}p{margin:4px 0}' +
      '.sub,.tip{color:#333333}ol,ul{margin:4px 0 0;padding-left:1.4em}ol li,ul li{margin:3px 0}' +
      '.passage{font-size:1.1em;line-height:1.6;margin:6px 0}' +
      '.stop{border:1.5px solid ' + (scriptCvdOn ? 'var(--cvd-vermillion,#D55E00)' : '#000000') + ';border-radius:6px;padding:5px 8px;margin:6px 0;font-weight:600}' +
      '.q{break-inside:avoid;border-top:1px solid #808080;margin-top:8px;padding-top:2px}' +
      '.di-paper-log{border:1px solid #444;border-radius:6px;padding:6px 9px;margin:10px 0 4px;font-size:12.5px;break-inside:avoid;page-break-inside:avoid}' +
      ':focus-visible{outline:3px solid #000000;outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.stop,.q,.di-paper-log{background:Canvas;color:CanvasText;border-color:CanvasText}h2{border-color:CanvasText}}' +
      '@media print{.screen{display:none}body{padding:0}h2,.stop{border-color:#000000}}';
    return '<!doctype html>\n<html lang="en"' + (scriptCvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'">\n' +
      '<title>' + wsEsc('Teacher script: ' + (title || 'Read along')) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teacher script: read-aloud</h1>\n' +
      '<p class="sub">' + (title ? wsEsc(title) + '. ' : '') + 'For the adult who reads with the student. Say the words in quotes. The passage and the questions are your own, as you typed them.</p>\n' +
      '<p class="screen">To print this page, use Print in your browser&rsquo;s menu.</p>\n' +
      '<h2>Before reading</h2>\n<ol>\n' + before.join('\n') + '\n</ol>\n' + preteachHtml +
      '<h2>During reading</h2>\n<p>Read the passage aloud.' + (n ? ' Stop at each boxed line and ask the question.' : '') + '</p>\n' +
      (o.echoRead
        ? '<p class="stop" data-script-echo="1"><strong>Echo Reading is ON (I Do &rarr; We Do):</strong> Read one sentence aloud with smooth phrasing, pause while the student echoes the exact sentence back, then advance to the next sentence. Fix any stumbled word immediately and re-echo the phrase.</p>\n'
        : '<p class="tip">Echo option: read one sentence at a time and have the student read it back after you.</p>\n') +
      during +
      '<h2>After reading</h2>\n' +
      (n ? '<p>Ask any question you have not asked yet. Each question has its answer and what to say after a miss. The steps have the same names as the step-by-step help in the student file.</p>\n' + blocks.join('\n') + '\n'
        : '<p>This passage has no questions yet. Add comprehension questions in the maker and they will be here.</p>\n') +
      ((o.fluencyPath || o.gistFrame)
        ? '<div class="q" data-script-fluency="1"><h3>Fluency &amp; gist closing (You Do)</h3>\n' +
          (o.fluencyPath ? '<p><strong>3-step fluency path:</strong> 1. Listen once while tracking the words. 2. Read aloud with the voice (choral or echo). 3. Read aloud once independently with steady phrasing.</p>\n' : '') +
          (o.gistFrame ? '<p><strong>Gist frame:</strong> Invite the student to finish aloud or in writing: &ldquo;This part is mostly about&hellip;&rdquo;</p>\n' : '') +
          '</div>\n'
        : '') +
      ((o.homeLanguages && o.homeLanguages.length && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.buildBilingualFamilyDiCueBlock === 'function')
        ? win.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(o.homeLanguages, 'general')
        : '') +
      '<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div>\n' +
      '</main>\n</body>\n</html>\n';
  }
  function currentReadAloudScriptOpts() {
    var lesson = state.made && state.made.lesson;
    var items = lesson && Array.isArray(lesson.blocks) && lesson.blocks[0] && Array.isArray(lesson.blocks[0].items) ? lesson.blocks[0].items : null;
    var pages = [], questions = [], total = 0;
    if (items) {
      items.forEach(function (it) {
        var lines = (it && Array.isArray(it.lines) ? it.lines : []).map(function (l) { return String((l && l.text) || ''); });
        total += lines.length;
        pages.push(lines);
        (it && Array.isArray(it.questions) ? it.questions : []).forEach(function (q) { questions.push(q); });
      });
    }
    // The file's own pages and its mixed choices when the file is made; otherwise the passage as one page.
    if (!items || total !== state.sentences.length) {
      pages = [state.sentences.slice()];
      questions = typeof builder.cleanQuestions === 'function' ? builder.cleanQuestions(state.questions || [], { maxSentences: state.sentences.length }) : [];
    }
    var checkOn = isReadAlongCheckMode();
    var scriptMeanings = {};
    if (!checkOn && $('f-dict') && $('f-dict').checked && state.made && state.made.dictionary && typeof state.made.dictionary === 'object') {
      var dictKeys = Object.keys(state.made.dictionary);
      var picked = 0;
      dictKeys.forEach(function (k) {
        if (picked >= 8) return;
        var entry = state.made.dictionary[k];
        var def = typeof entry === 'string' ? entry : (entry && typeof entry.def === 'string' ? entry.def : '');
        if (def && k.length >= 4) { scriptMeanings[k] = def; picked++; }
      });
    }
    var sups = checkOn ? [] : activeCustomSupports();
    var biGloss = checkOn ? {} : cleanGlossaryObj(state.bilingualGlossary);
    return {
      title: String(($('f-title') && $('f-title').value) || '').replace(/\s+/g, ' ').trim(),
      lang: passageLang(),
      mode: checkOn ? 'check' : 'practice',
      pages: pages,
      questions: questions,
      wordMeanings: scriptMeanings,
      customSupports: sups,
      bilingualGlossary: biGloss,
      homeLanguages: checkOn ? [] : cleanHomeLanguages(state.homeLanguages),
      echoRead: !checkOn && !!($('f-echo-read') && $('f-echo-read').checked),
      previewWords: checkOn ? [] : previewWordsPayload(),
      fluencyPath: !checkOn && !!($('f-fluency-path') && $('f-fluency-path').checked),
      gistFrame: !checkOn && !!($('f-gist-frame') && $('f-gist-frame').checked),
      cvdPalette: !!state.cvdPalette,
    };
  }
  var raScriptView = null, raScriptOpener = null, raScriptEscBound = false;
  var raTimerSec = 300, raTimerPresetSec = 300, raTimerHandle = 0, raTimerRunning = false, raTimerReadout = null, raTimerToggle = null;
  function formatRaTimer(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60), rem = s % 60;
    return m + ':' + (rem < 10 ? '0' : '') + rem;
  }
  function syncRaTimerUi() {
    if (!raTimerReadout) return;
    raTimerReadout.textContent = raTimerSec === 0 ? '0:00 (time)' : formatRaTimer(raTimerSec);
    raTimerReadout.classList.toggle('is-done', raTimerSec === 0);
    if (raTimerToggle) {
      raTimerToggle.textContent = raTimerRunning ? 'Pause' : 'Start';
      raTimerToggle.setAttribute('aria-pressed', String(raTimerRunning));
    }
  }
  function stopRaTimer() {
    if (raTimerHandle) { try { win.clearInterval(raTimerHandle); } catch (_) {} raTimerHandle = 0; }
    raTimerRunning = false;
    syncRaTimerUi();
  }
  function startRaTimer() {
    if (raTimerRunning) return;
    if (raTimerSec <= 0) raTimerSec = raTimerPresetSec;
    raTimerRunning = true;
    syncRaTimerUi();
    raTimerHandle = win.setInterval(function () {
      if (!raTimerRunning) return;
      if (raTimerSec > 0) {
        raTimerSec -= 1;
        syncRaTimerUi();
        if (raTimerSec === 0) {
          stopRaTimer();
          var st = $('pc-ra-script-status');
          if (st) st.textContent = 'Pacing timer reached 0:00. Ready for your closing review.';
        }
      } else {
        stopRaTimer();
      }
    }, 1000);
  }
  function closeReadAloudScriptPreview() {
    if (!raScriptView || raScriptView.hidden) return;
    stopRaTimer();
    raScriptView.hidden = true;
    doc.body.classList.remove('pc-on');
    if (raScriptEscBound) {
      doc.removeEventListener('keydown', onRaScriptKeyDown);
      raScriptEscBound = false;
    }
    if (raScriptOpener && typeof raScriptOpener.focus === 'function' && doc.contains(raScriptOpener)) {
      raScriptOpener.focus();
    }
  }
  function onRaScriptKeyDown(ev) {
    if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Escape' && raScriptView && !raScriptView.hidden) {
      ev.preventDefault();
      closeReadAloudScriptPreview();
    }
  }
  function renderReadAloudScriptView(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    if (!raScriptView) {
      raScriptView = el('section', 'pc');
      raScriptView.id = 'preview-ra-script-view';
      raScriptView.setAttribute('aria-labelledby', 'pc-ra-script-heading');
      raScriptView.hidden = true;
      var bar = el('div', 'pc-bar');
      var heading = el('h1', '', 'Teacher script (read-aloud)');
      heading.id = 'pc-ra-script-heading';
      heading.tabIndex = -1;
      var actions = el('div', 'pc-actions');
      var printBtn = el('button', 'btn btn-primary', 'Print');
      printBtn.type = 'button';
      printBtn.addEventListener('click', function () { if (typeof win.print === 'function') win.print(); });
      var copyBtn = el('button', 'btn', 'Copy text');
      copyBtn.type = 'button';
      copyBtn.id = 'pc-ra-script-copy';
      var copyTextRa = function (txt, onOk, onFail) { copyTextSafe(txt, onOk, onFail); };
      copyBtn.addEventListener('click', function () {
        var hostNow = $('pc-ra-script-host');
        var statusNow = $('pc-ra-script-status');
        var plain = hostNow ? String(hostNow.getAttribute('data-ra-plain') || '').trim() : '';
        if (!plain) return;
        copyTextRa(plain, function () { if (statusNow) statusNow.textContent = 'Copied the Teacher script (read-aloud).'; }, function () { if (statusNow) statusNow.textContent = 'Copy unavailable in this browser; use Print or Download HTML.'; });
      });
      var dlBtn = el('button', 'btn', 'Download HTML');
      dlBtn.type = 'button';
      dlBtn.addEventListener('click', downloadReadAloudScript);
      var timerWrapRa = el('span', 'pc-di-timer no-print');
      timerWrapRa.setAttribute('data-di-timer-wrap', '1');
      timerWrapRa.setAttribute('role', 'group');
      timerWrapRa.setAttribute('aria-label', 'Small-group pacing timer');
      var timerSelRa = el('select', 'pc-di-timer-select');
      timerSelRa.setAttribute('aria-label', 'Pacing timer length');
      timerSelRa.setAttribute('data-di-timer-preset', '1');
      [['120', '2 min'], ['300', '5 min'], ['600', '10 min']].forEach(function (pair) {
        var opt = el('option', '', pair[1]);
        opt.value = pair[0];
        if (pair[0] === '300') opt.selected = true;
        timerSelRa.appendChild(opt);
      });
      raTimerReadout = el('span', 'pc-di-timer-readout', formatRaTimer(raTimerSec));
      raTimerReadout.setAttribute('data-di-timer-readout', '1');
      raTimerToggle = el('button', 'btn btn-small', 'Start');
      raTimerToggle.type = 'button';
      raTimerToggle.setAttribute('data-di-timer-toggle', '1');
      raTimerToggle.setAttribute('aria-pressed', 'false');
      var timerResetRa = el('button', 'btn btn-text btn-small', 'Reset');
      timerResetRa.type = 'button';
      timerResetRa.setAttribute('data-di-timer-reset', '1');
      timerSelRa.addEventListener('change', function () {
        var secVal = Number(timerSelRa.value) || 300;
        raTimerPresetSec = secVal;
        raTimerSec = secVal;
        stopRaTimer();
      });
      raTimerToggle.addEventListener('click', function () {
        if (raTimerRunning) stopRaTimer();
        else startRaTimer();
      });
      timerResetRa.addEventListener('click', function () {
        raTimerSec = raTimerPresetSec;
        stopRaTimer();
      });
      timerWrapRa.append(timerSelRa, raTimerReadout, raTimerToggle, timerResetRa);
      var backBtn = el('button', 'btn btn-text', 'Back to maker');
      backBtn.type = 'button';
      backBtn.addEventListener('click', closeReadAloudScriptPreview);
      actions.append(printBtn, copyBtn, dlBtn, timerWrapRa, backBtn);
      raScriptView.addEventListener('keydown', function (ev) {
        if (!ev || ev.defaultPrevented || raScriptView.hidden || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
        var k = String(ev.key || '');
        if ((k === 't' || k === 'T') && raTimerToggle && !raTimerToggle.disabled && !raTimerToggle.hidden) {
          ev.preventDefault();
          raTimerToggle.click();
          return;
        }
        if ((k === 'f' || k === 'F') && raScriptView.querySelector('[data-di-filter-missed="1"]')) {
          ev.preventDefault();
          raScriptView.querySelector('[data-di-filter-missed="1"]').click();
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
          var rows = Array.prototype.slice.call(raScriptView.querySelectorAll('.pc-di-item')).filter(function (n) {
            return n.querySelector('[data-di-mark="ok"]') && (!raScriptView.querySelector('.pc-di-sheet.is-di-missed-only') || n.classList.contains('is-tally-miss'));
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
      status.id = 'pc-ra-script-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      bar.append(heading, actions, status);
      var host = el('div', 'pc-sheets');
      host.id = 'pc-ra-script-host';
      raScriptView.append(bar, host);
      doc.body.appendChild(raScriptView);
    }
    var hostNode = $('pc-ra-script-host');
    var statusNode = $('pc-ra-script-status');
    hostNode.textContent = '';
    var title = String(o.title || '').replace(/\s+/g, ' ').trim();
    var pages = (Array.isArray(o.pages) ? o.pages : []).map(function (p) { return (Array.isArray(p) ? p : []).map(function (s) { return s && typeof s === 'object' ? String(s.text || '') : String(s == null ? '' : s); }); });
    var all = [];
    pages.forEach(function (p) { p.forEach(function (s) { all.push(s); }); });
    var list = (Array.isArray(o.questions) ? o.questions : []).filter(function (q) { return q && q.prompt; }).map(function (q, at) {
      var ev = (Array.isArray(q.evidence) ? q.evidence : []).map(function (n) { return Math.floor(Number(n)); }).filter(function (n) { return n >= 0 && n < all.length; }).sort(function (a, b) { return a - b; });
      return { q: q, at: at, ev: ev, stop: ev.length ? ev[ev.length - 1] : -1 };
    });
    list.sort(function (a, b) { return (a.stop < 0 ? all.length : a.stop) - (b.stop < 0 ? all.length : b.stop) || a.at - b.at; });
    list.forEach(function (row, i) { row.n = i + 1; });
    var stopsAt = Object.create(null), atEnd = [];
    list.forEach(function (row) { if (row.stop < 0) atEnd.push(row); else (stopsAt[row.stop] = stopsAt[row.stop] || []).push(row); });
    var sheet = el('article', 'pc-sheet pc-ws-sheet pc-di-sheet');
    var missedOrder = [], missedByRow = Object.create(null), okByRow = Object.create(null), rowControls = [], rowSeq = 0, filterMissedOnly = false, lastRaJumpIdx = -1;
    var missedBar = el('div', 'pc-di-missed-bar no-print');
    missedBar.setAttribute('data-di-missed-bar', '1');
    missedBar.setAttribute('role', 'status');
    missedBar.setAttribute('aria-live', 'polite');
    missedBar.hidden = true;
    var updateMissedBar = function () {
      var unique = [], seen = Object.create(null);
      missedOrder.forEach(function (rid) {
        var lbl = missedByRow[rid];
        if (lbl && !seen[lbl]) { seen[lbl] = true; unique.push(lbl); }
      });
      var okCount = Object.keys(okByRow).length;
      if (!unique.length) filterMissedOnly = false;
      sheet.classList.toggle('is-di-missed-only', filterMissedOnly && unique.length > 0);
      missedBar.textContent = '';
      if (!unique.length && !okCount) { missedBar.hidden = true; return; }
      missedBar.hidden = false;
      var sumPill = el('span', 'pc-di-tally-summary', 'Got it: ' + okCount + ' \u00b7 Ask again: ' + unique.length);
      sumPill.setAttribute('data-di-tally-summary', '1');
      missedBar.appendChild(sumPill);
      if (unique.length) {
        missedBar.appendChild(doc.createTextNode(' '));
        missedBar.appendChild(el('strong', '', 'Ask again before closing (' + unique.length + '): '));
        missedBar.appendChild(el('span', 'pc-di-missed-words', unique.join(', ')));
        var filterBtnRa = el('button', 'btn btn-small', filterMissedOnly ? 'Show all' : ('Show missed only (' + unique.length + ')'));
        filterBtnRa.type = 'button';
        filterBtnRa.setAttribute('data-di-filter-missed', '1');
        filterBtnRa.setAttribute('aria-pressed', String(filterMissedOnly));
        filterBtnRa.addEventListener('click', function () {
          filterMissedOnly = !filterMissedOnly;
          updateMissedBar();
        });
        missedBar.appendChild(doc.createTextNode(' '));
        missedBar.appendChild(filterBtnRa);
        var jumpBtn = el('button', 'btn btn-small', 'Jump to missed');
        jumpBtn.type = 'button';
        jumpBtn.setAttribute('data-di-jump-missed', '1');
        jumpBtn.addEventListener('click', function () {
          var missIndices = [];
          for (var ri = 0; ri < rowControls.length; ri++) {
            if (rowControls[ri].node.classList.contains('is-tally-miss')) missIndices.push(ri);
          }
          if (!missIndices.length) return;
          var nextIdx = missIndices.filter(function (i) { return i > lastRaJumpIdx; })[0];
          if (nextIdx == null) nextIdx = missIndices[0];
          lastRaJumpIdx = nextIdx;
          var target = rowControls[nextIdx];
          if (target) {
            scrollIntoViewRespectingMotion(target.node, { behavior: 'smooth', block: 'center' });
            if (target.missBtn && typeof target.missBtn.focus === 'function') target.missBtn.focus();
          }
        });
        missedBar.appendChild(doc.createTextNode(' '));
        missedBar.appendChild(jumpBtn);
        var raWords = [];
        var raSeen = Object.create(null);
        unique.forEach(function (lbl) {
          var clean = String(lbl || '').replace(/^(?:Preview word|Key word|Word)\s*:\s*/i, '').trim();
          if (!clean || !/^[A-Za-z][A-Za-z' -]{0,24}$/.test(clean) || clean.split(/\s+/).length > 2) return;
          if (/^(?:Page|Sentence|Question|Stop)\s+\d+/i.test(clean)) return;
          var low = clean.toLowerCase();
          if (raSeen[low] || raWords.length >= 12) return;
          raSeen[low] = true;
          raWords.push(clean);
        });
        if (raWords.length) {
          var raDrill = el('a', 'btn btn-small', 'Word-Card DI drill');
          raDrill.setAttribute('data-di-followup-drill', 'words');
          raDrill.href = 'packets-present-export.html#words=' + encodeURIComponent(raWords.join(',')) + '&script=1';
          raDrill.target = '_blank';
          raDrill.rel = 'noopener';
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(raDrill);
          var raVocab = el('a', 'btn btn-small', 'Vocab practice (missed)');
          raVocab.setAttribute('data-di-followup-drill', 'vocab');
          raVocab.href = 'packets-vocab.html#rehearse=' + encodeURIComponent(raWords.join(',')) + '&script=1';
          raVocab.target = '_blank';
          raVocab.rel = 'noopener';
          missedBar.appendChild(doc.createTextNode(' '));
          missedBar.appendChild(raVocab);
          var raSingle = raWords.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
          if (raSingle.length) {
            var raBlend = el('a', 'btn btn-small', 'Blend missed words (' + raSingle.length + ')');
            raBlend.setAttribute('data-di-blend-missed', '1');
            raBlend.href = 'packets-make.html#rehearse=' + encodeURIComponent(raSingle.join(',')) + '&teach=words';
            raBlend.target = '_blank';
            raBlend.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(raBlend);
            var raVocLive = el('a', 'btn btn-small', 'Teach vocab live');
            raVocLive.setAttribute('data-di-followup-drill', 'vocab-live');
            raVocLive.href = 'packets-vocab-teach.html#words=' + encodeURIComponent(raSingle.join(','));
            raVocLive.target = '_blank';
            raVocLive.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(raVocLive);
            var raSpLive = el('a', 'btn btn-small', 'Teach spelling live');
            raSpLive.setAttribute('data-di-followup-drill', 'spelling-live');
            raSpLive.href = 'packets-spelling-teach.html#words=' + encodeURIComponent(raSingle.join(','));
            raSpLive.target = '_blank';
            raSpLive.rel = 'noopener';
            missedBar.appendChild(doc.createTextNode(' '));
            missedBar.appendChild(raSpLive);
            if (raSingle.some(function (w) { return w.length >= 6; })) {
              var raMoLive = el('a', 'btn btn-small', 'Peel morphemes live');
              raMoLive.setAttribute('data-di-followup-drill', 'morphology-live');
              raMoLive.href = 'packets-morphology-teach.html#words=' + encodeURIComponent(raSingle.join(','));
              raMoLive.target = '_blank';
              raMoLive.rel = 'noopener';
              missedBar.appendChild(doc.createTextNode(' '));
              missedBar.appendChild(raMoLive);
            }
          }
        }
      }
      var copyBtnRa = el('button', 'btn btn-small', 'Copy tally');
      copyBtnRa.type = 'button';
      copyBtnRa.setAttribute('data-di-copy-tally', '1');
      copyBtnRa.addEventListener('click', function () {
        var summaryText = (title || 'Read-Along') + ' \u2014 Got it: ' + okCount + ', Ask again: ' + unique.length
          + (unique.length ? (' (' + unique.join(', ') + ')') : '') + '.';
        var onOk = function () { if (statusNode) statusNode.textContent = 'Copied live tally summary.'; };
        var onFail = function () { if (statusNode) statusNode.textContent = summaryText; };
        copyTextSafe(summaryText, onOk, onFail);
      });
      missedBar.appendChild(doc.createTextNode(' '));
      missedBar.appendChild(copyBtnRa);
      var csvBtnRa = el('button', 'btn btn-small', 'Download tally (.csv)');
      csvBtnRa.type = 'button';
      csvBtnRa.setAttribute('data-di-download-tally-csv', '1');
      csvBtnRa.addEventListener('click', function () {
        var csvCell = function (v) {
          var s = String(v == null ? '' : v);
          if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
          return '"' + s.replace(/"/g, '""') + '"';
        };
        var nowD = new Date();
        var day = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
        var csvRows = [['date', 'script', 'item', 'status'].map(csvCell).join(',')];
        rowControls.forEach(function (rc) {
          var st = rc.node.classList.contains('is-tally-ok') ? 'Got it' : (rc.node.classList.contains('is-tally-miss') ? 'Ask again' : '');
          if (!st) return;
          csvRows.push([day, title || 'Read-Along', rc.label || '', st].map(csvCell).join(','));
        });
        var csvText = '\ufeff' + csvRows.join('\r\n') + '\r\n';
        var u = '';
        try { u = URL.createObjectURL(new Blob([csvText], { type: 'text/csv;charset=utf-8' })); } catch (_) { u = ''; }
        if (u) {
          var a = doc.createElement('a');
          a.href = u;
          a.download = 'read-along-tally-' + day + '.csv';
          var okDl = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okDl = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { URL.revokeObjectURL(u); } catch (_) {} }, okDl ? 15000 : 0);
          }
          if (okDl && statusNode) statusNode.textContent = 'Downloaded live tally CSV.';
        }
      });
      missedBar.appendChild(doc.createTextNode(' '));
      missedBar.appendChild(csvBtnRa);
      var clearBtn = el('button', 'btn btn-text btn-small pc-di-clear-marks', 'Clear marks');
      clearBtn.type = 'button';
      clearBtn.addEventListener('click', function () {
        missedOrder = [];
        missedByRow = Object.create(null);
        okByRow = Object.create(null);
        rowControls.forEach(function (rc) {
          rc.node.classList.remove('is-tally-ok', 'is-tally-miss');
          rc.okBtn.setAttribute('aria-pressed', 'false');
          rc.missBtn.setAttribute('aria-pressed', 'false');
        });
        updateMissedBar();
      });
      missedBar.appendChild(clearBtn);
    };
    var makeLiveTally = function (rowNode, labelText) {
      var rid = 'ra' + (++rowSeq);
      var wrap = el('span', 'pc-di-tally pc-di-tally-live no-print');
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', 'Record ' + labelText);
      var okBtn = el('button', 'pc-di-tally-btn', '+');
      okBtn.type = 'button';
      okBtn.setAttribute('data-di-mark', 'ok');
      okBtn.setAttribute('aria-pressed', 'false');
      okBtn.setAttribute('aria-label', labelText + ': right on first try');
      var missBtn = el('button', 'pc-di-tally-btn', '\u2212');
      missBtn.type = 'button';
      missBtn.setAttribute('data-di-mark', 'miss');
      missBtn.setAttribute('aria-pressed', 'false');
      missBtn.setAttribute('aria-label', labelText + ': missed, ask again');
      okBtn.addEventListener('click', function () {
        var next = okBtn.getAttribute('aria-pressed') !== 'true';
        okBtn.setAttribute('aria-pressed', String(next));
        missBtn.setAttribute('aria-pressed', 'false');
        rowNode.classList.toggle('is-tally-ok', next);
        rowNode.classList.remove('is-tally-miss');
        if (next) okByRow[rid] = labelText;
        else delete okByRow[rid];
        delete missedByRow[rid];
        updateMissedBar();
      });
      missBtn.addEventListener('click', function () {
        var next = missBtn.getAttribute('aria-pressed') !== 'true';
        missBtn.setAttribute('aria-pressed', String(next));
        okBtn.setAttribute('aria-pressed', 'false');
        rowNode.classList.toggle('is-tally-miss', next);
        rowNode.classList.remove('is-tally-ok');
        delete okByRow[rid];
        if (next) {
          if (missedOrder.indexOf(rid) < 0) missedOrder.push(rid);
          missedByRow[rid] = labelText;
        } else {
          delete missedByRow[rid];
        }
        updateMissedBar();
      });
      var rowIndex = rowControls.length;
      var onTallyKey = function (ev) {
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
      okBtn.addEventListener('keydown', onTallyKey);
      missBtn.addEventListener('keydown', onTallyKey);
      rowControls.push({ node: rowNode, okBtn: okBtn, missBtn: missBtn, label: labelText });
      wrap.append(okBtn, missBtn);
      return wrap;
    };
    var plainLines = ['TEACHER SCRIPT: READ-ALOUD', title || 'Read-Along Passage', ''];
    var head = el('header', 'pc-di-head');
    head.appendChild(el('h3', 'pc-di-title', 'Teacher script: read-aloud'));
    head.appendChild(el('p', 'pc-di-sub', (title ? title + ' · ' : '') + all.length + (all.length === 1 ? ' sentence' : ' sentences') + (list.length ? (' · ' + list.length + (list.length === 1 ? ' question' : ' questions')) : '')));
    head.appendChild(el('p', 'pc-di-howto', 'For the adult who reads with the student. Say the words in quotes.'));
    sheet.appendChild(head);

    var secBefore = el('section', 'pc-di-sec');
    secBefore.appendChild(el('h4', '', 'Before reading'));
    var olBefore = el('ol', 'pc-di-steps');
    olBefore.appendChild(el('li', '', 'Sit where the student can see the words.'));
    if (title) olBefore.appendChild(el('li', '', 'Say: “We are going to read ' + title + '.”'));
    var preteach = [];
    var seenKw = Object.create(null);
    if (Array.isArray(o.previewWords)) {
      o.previewWords.forEach(function (pw) {
        if (!pw || typeof pw !== 'object' || preteach.length >= 8) return;
        var wTxt = String(pw.w || pw.word || '').trim();
        var dTxt = String(pw.d || pw.def || '').trim();
        if (!wTxt || !dTxt) return;
        var k = wTxt.toLowerCase();
        if (seenKw[k]) return;
        seenKw[k] = true;
        preteach.push({ word: wTxt, text: dTxt });
      });
    }
    if (Array.isArray(o.customSupports)) {
      o.customSupports.forEach(function (sup) {
        if (!sup || !sup.quote || !sup.text || preteach.length >= 8) return;
        var k = String(sup.quote).trim().toLowerCase();
        if (seenKw[k]) return;
        seenKw[k] = true;
        preteach.push({ word: String(sup.quote).trim(), text: String(sup.text).trim() });
      });
    }
    if (o.wordMeanings && typeof o.wordMeanings === 'object') {
      Object.keys(o.wordMeanings).forEach(function (wKey) {
        if (preteach.length >= 8) return;
        var def = typeof o.wordMeanings[wKey] === 'string' ? o.wordMeanings[wKey] : (o.wordMeanings[wKey] && o.wordMeanings[wKey].def);
        if (!def) return;
        var k = String(wKey).trim().toLowerCase();
        if (seenKw[k]) return;
        seenKw[k] = true;
        preteach.push({ word: String(wKey).trim(), text: String(def).trim() });
      });
    }
    if (preteach.length) olBefore.appendChild(el('li', '', 'Preview the key words below. Point to each word, read it aloud, and read its meaning.'));
    olBefore.appendChild(el('li', '', 'Say: “Listen and follow along while I read.' + (list.length ? ' I will stop and ask you ' + (list.length === 1 ? 'a question' : 'some questions') + '.' : '') + '”'));
    secBefore.appendChild(olBefore);
    if (preteach.length) {
      plainLines.push('BEFORE READING: KEY WORDS TO PREVIEW');
      var ulKw = el('ul', 'pc-di-items');
      preteach.forEach(function (kw) {
        var li = el('li', 'pc-di-item');
        li.appendChild(el('strong', 'pc-di-item-main', kw.word));
        li.appendChild(el('span', 'pc-di-item-sub', kw.text));
        li.appendChild(makeLiveTally(li, kw.word));
        ulKw.appendChild(li);
        plainLines.push('  - ' + kw.word + ': ' + kw.text);
      });
      plainLines.push('');
      secBefore.appendChild(ulKw);
    }
    sheet.appendChild(secBefore);

    var secDuring = el('section', 'pc-di-sec');
    secDuring.appendChild(el('h4', '', 'During reading'));
    if (o.echoRead) {
      var echoNote = el('p', 'pc-ra-script-stop', 'Echo Reading is ON (I Do \u2192 We Do): read one sentence aloud with smooth phrasing, pause for the student to echo the phrase, then advance.');
      echoNote.setAttribute('data-script-echo', '1');
      secDuring.appendChild(echoNote);
    }
    secDuring.appendChild(el('p', 'pc-di-intent', 'Read the passage aloud.' + (list.length ? ' Stop at each boxed line and ask the question.' : '') + ' Echo option: read one sentence at a time and have the student read it back after you.'));
    var cursor = 0;
    pages.forEach(function (p, pi) {
      if (pages.length > 1) secDuring.appendChild(el('p', 'pc-di-label', 'Page ' + (pi + 1)));
      var run = [];
      var flush = function () {
        if (!run.length) return;
        var pNode = el('p', 'pc-ra-script-passage', run.join(' '));
        pNode.setAttribute('dir', 'auto');
        secDuring.appendChild(pNode);
        run = [];
      };
      p.forEach(function (s) {
        run.push(s);
        if (stopsAt[cursor]) {
          flush();
          secDuring.appendChild(el('p', 'pc-ra-script-stop', 'Stop and ask ' + stopsAt[cursor].map(function (r) { return 'question ' + r.n + ': “' + r.q.prompt + '”'; }).join(' Then ')));
        }
        cursor++;
      });
      flush();
    });
    if (atEnd.length) {
      secDuring.appendChild(el('p', 'pc-ra-script-stop', 'After the passage, ask ' + atEnd.map(function (r) { return 'question ' + r.n + ': “' + r.q.prompt + '”'; }).join(' Then ')));
    }
    sheet.appendChild(secDuring);

    var secAfter = el('section', 'pc-di-sec');
    secAfter.appendChild(el('h4', '', 'After reading'));
    if (!list.length) {
      secAfter.appendChild(el('p', '', 'This passage has no questions yet. Add comprehension questions in the maker and they will be here.'));
    } else {
      secAfter.appendChild(el('p', 'pc-di-intent', 'Each question has its answer and step-by-step help after a miss, matching the student file.'));
      list.forEach(function (row) {
        var q = row.q, kind = q.kind === 'mc' || q.kind === 'tf' || q.kind === 'order' ? q.kind : 'open';
        var evText = row.ev.map(function (n) { return all[n]; }).join(' ');
        var right = (kind === 'mc' || kind === 'tf') && Array.isArray(q.choices) && typeof q.answer === 'number' && q.choices[q.answer] != null ? String(q.choices[q.answer]) : '';
        var qBox = el('div', 'pc-ra-script-q');
        var qHeadRow = el('div', 'pc-di-sec-head');
        qHeadRow.appendChild(el('h5', '', 'Question ' + row.n));
        qHeadRow.appendChild(makeLiveTally(qBox, 'Question ' + row.n));
        qBox.appendChild(qHeadRow);
        qBox.appendChild(el('p', '', 'Ask: “' + q.prompt + '”'));
        plainLines.push('Question ' + row.n + ': ' + q.prompt + (right ? (' | Answer: ' + right) : ''));
        if (right) qBox.appendChild(el('p', '', 'Answer: “' + right + '”'));
        else if (kind === 'order' && Array.isArray(q.events)) qBox.appendChild(el('p', '', 'Answer, in order: ' + q.events.map(function (e, i) { return (i + 1) + '. “' + e + '”'; }).join(' ')));
        else qBox.appendChild(el('p', '', 'Answer: open question — listen for an answer that fits the passage.'));
        qBox.appendChild(el('p', 'pc-di-intent', evText ? ('Where it is in the passage: “' + evText + '”') : 'No sentence of the passage is marked for this question.'));
        var ol = el('ol', 'pc-di-steps');
        ol.appendChild(el('li', '', 'Listen again: “Listen again.” Read the question once more.'));
        ol.appendChild(el('li', '', 'Look back: “Let’s look back.” ' + (evText ? 'Point to: “' + evText + '”' : 'Read the passage again.')));
        if (kind === 'mc' && Array.isArray(q.choices) && q.choices.length > 2 && right) {
          var keep = scriptKeptWrong(q), pair = [q.answer, keep].sort(function (a, b) { return a - b; });
          if (keep >= 0) ol.appendChild(el('li', '', 'Fewer choices: “It is one of these two.” Read only: “' + q.choices[pair[0]] + '” and “' + q.choices[pair[1]] + '”.'));
        }
        if (kind === 'order' && Array.isArray(q.events)) ol.appendChild(el('li', '', 'Fewer choices: “This one comes first.” Read: “' + q.events[0] + '”'));
        if (right) ol.appendChild(el('li', '', 'Show me: “Here is the answer.” Read: “' + right + '”'));
        else if (kind === 'order' && Array.isArray(q.events)) ol.appendChild(el('li', '', 'Show me: “Here is the order.” Read the events in order.'));
        qBox.appendChild(ol);
        secAfter.appendChild(qBox);
      });
    }
    sheet.appendChild(secAfter);
    if (rowControls.length) {
      var raKbdHint = el('p', 'pc-di-howto no-print', 'Keyboard tally: press + (Got it), \u2212 (Ask again), \u2191/\u2193 (move rows), F (missed only).');
      raKbdHint.setAttribute('data-di-kbd-hint', '1');
      head.appendChild(raKbdHint);
    }
    sheet.appendChild(missedBar);
    hostNode.setAttribute('data-ra-plain', plainLines.join('\n'));
    hostNode.appendChild(sheet);
    if (statusNode) statusNode.textContent = 'Teacher script (read-aloud) ready for ' + (title || 'this passage') + '.';
  }
  function openReadAloudScriptPreview() {
    if (!state.sentences.length || isReadAlongCheckMode()) return;
    setText('file-problem', '');
    raScriptOpener = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : $('preview-script');
    var opts = currentReadAloudScriptOpts();
    var showView = function () {
      renderReadAloudScriptView(opts);
      raScriptView.hidden = false;
      doc.body.classList.add('pc-on');
      if (!raScriptEscBound) {
        doc.addEventListener('keydown', onRaScriptKeyDown);
        raScriptEscBound = true;
      }
      if (typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      var h = $('pc-ra-script-heading');
      if (h && typeof h.focus === 'function') h.focus();
    };
    ensurePrintCards().then(showView, showView);
  }
  function buildTalkAboutItHtml() {
    var title = String(($('f-title') && $('f-title').value) || '').trim() || 'Read-Along Discussion';
    var pws = previewWordsPayload();
    var qs = (state.questions || []).slice(0, 10);
    var pwsHtml = pws.length
      ? '<section class="box"><h2>Words to preview first</h2><ul>' + pws.map(function (pw) {
        return '<li>&#9744; <strong>' + wsEsc(pw.w) + '</strong>' + (pw.bg ? ' <span class="gloss">(' + wsEsc(pw.bg) + ')</span>' : '') + ': ' + wsEsc(pw.d) + '</li>';
      }).join('') + '</ul></section>'
      : '';
    var qsHtml = qs.length
      ? '<section class="box"><h2>Stop &amp; talk questions</h2><ol>' + qs.map(function (q) {
        return '<li>' + wsEsc(q.prompt) + '</li>';
      }).join('') + '</ol><p class="sub" data-talk-di-cue="1"><strong>Look-back cue:</strong> If stuck, reread the sentence together &rarr; point to the exact clue &rarr; say the answer in your own words.</p></section>'
      : '';
    var half = [
      '<article class="half">',
      '<header><h1>Talk about it: ' + wsEsc(title) + '</h1><p class="sub">Teacher / partner guide · Discussion stays with people (no AI, no microphone score).</p></header>',
      pwsHtml,
      qsHtml,
      '<section class="box"><h2>Two discussion starters</h2><ul>',
      '<li>What was the most important part of this passage, and which sentence shows it?</li>',
      '<li>Which idea or word made you pause, and how would you explain it to a partner?</li>',
      '</ul></section>',
      '<section class="box"><h2>Gist frame (in your own words)</h2>',
      '<p class="gist-line">This part is mostly about ________________________________________________________.</p>',
      '<p class="gist-line">__________________________________________________________________________________.</p></section>',
      '<section class="box tally"><h2>Step 3 — Read aloud to a partner or teacher (Listener tally)</h2>',
      '<p class="checks">&#9744; 1. Listened once &nbsp;&nbsp; &#9744; 2. Read with voice &nbsp;&nbsp; &#9744; 3. Read alone to partner/teacher</p>',
      '<p class="checks">Listener check: &#9744; Smooth &nbsp;&nbsp; &#9744; Mostly smooth (a few pauses) &nbsp;&nbsp; &#9744; Practice tricky words again</p>',
      '<p class="gist-line">Words to revisit: ________________________________________________________________</p></section>',
      '</article>'
    ].join('');
    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Talk about it — ' + wsEsc(title) + '</title>',
      '<style>',
      ':root{color-scheme:light}',
      '@page{size:letter;margin:0.4in}',
      'body{font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;margin:0;padding:16px;font-size:12px;line-height:1.4}',
      '.half{border:1px solid #333;border-radius:8px;padding:12px 14px;margin-bottom:14px;break-inside:avoid}',
      '.cut{border-top:1px dashed #666;text-align:center;font-size:10px;color:#555;margin:10px 0;padding-top:2px}',
      'h1{font-size:15px;margin:0 0 2px}h2{font-size:12.5px;margin:8px 0 4px;text-transform:uppercase;letter-spacing:.03em}',
      '.sub{margin:0 0 6px;color:#444;font-size:11px}.gloss{color:#333;font-style:italic}',
      'ul,ol{margin:0;padding-left:18px}li{margin:2px 0}.box{margin-top:6px}.gist-line{margin:6px 0 2px}.checks{margin:4px 0;font-weight:700}',
      ':focus-visible{outline:3px solid #000;outline-offset:2px}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.half{background:Canvas;color:CanvasText;border-color:CanvasText}.cut,.sub,.gloss{color:CanvasText;border-color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.sub,.gloss,.cut{color:#000}.half,.cut{border-color:#000}}',
      '</style></head><body><main>',
      half,
      '<div class="cut">&#9986; Cut along dashed line (2 half-pages per sheet)</div>',
      half,
      '</main></body></html>'
    ].join('');
  }
  function downloadTalkAboutItSheet() {
    if (!state.sentences.length || isReadAlongCheckMode()) return;
    var html = buildTalkAboutItHtml();
    var url = '';
    try { url = URL.createObjectURL(new Blob([html], { type: 'text/html' })); } catch (_) { url = ''; }
    if (!url) { setText('file-problem', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return; }
    download(url, titleStem() + '-talk-about-it-half-page.html');
    win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
  }
  function downloadReadAloudScript() {
    if (!state.sentences.length || isReadAlongCheckMode()) return;
    var html = buildReadAloudScriptHtml(currentReadAloudScriptOpts());
    if (!html) return;
    var url = '';
    try { url = URL.createObjectURL(new Blob([html], { type: 'text/html' })); } catch (_) { url = ''; }
    if (!url) { setText('file-problem', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return; }
    download(url, titleStem() + '-teacher-script.html');
    win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
  }
  function downloadWorksheet() {
    if (!state.sentences.length) return;
    var html = buildReadAlongWorksheetHtml(currentWorksheetOpts(true));
    var url = '';
    try { url = URL.createObjectURL(new Blob([html], { type: 'text/html' })); } catch (_) { url = ''; }
    if (!url) { setText('file-problem', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return; }
    download(url, titleStem() + '-read-along-worksheet.html');
    win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
  }
  var docxWait = null;
  function ensureDocx() {
    var existing = win.AlloPacketDocx || win.AlloPacketsDocx || null;
    if (existing && (typeof existing.buildReadAlongDocx === 'function' || typeof existing.buildCornellNotesDocx === 'function')) {
      return Promise.resolve(existing);
    }
    if (docxWait) return docxWait;
    docxWait = new Promise(function (resolve) {
      var settled = false, timer = 0, sc = null;
      var done = function (mod) {
        if (settled) return;
        settled = true;
        if (timer) { try { win.clearTimeout(timer); } catch (_) {} timer = 0; }
        if (!mod) {
          docxWait = null;
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(mod || null);
      };
      try {
        sc = doc.createElement('script');
        sc.src = 'packets_docx.js';
        sc.onload = function () { done(win.AlloPacketDocx || win.AlloPacketsDocx || null); };
        sc.onerror = function () { done(null); };
        if (typeof win.setTimeout === 'function') timer = win.setTimeout(function () { done(null); }, 12000);
        (doc.head || doc.body).appendChild(sc);
      } catch (_) {
        done(null);
      }
    });
    return docxWait;
  }

  // ---------------------------------------------------------------------------
  // Read-Along Cornell Notes & Reading Response Companion (.html & .docx)
  // Reuses Main App note_taking_templates_module.js Cornell Notes + Reading Response pedagogy.
  // ---------------------------------------------------------------------------
  var RA_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' },
  };
  var RA_CORNELL_BILINGUAL = {
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', heading: 'Instrucciones (Espa\u00f1ol)', text: 'Usa la columna izquierda para palabras clave y preguntas, la derecha para tus notas y evidencia del texto, y escribe un resumen corto al final.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', heading: 'Consignes (Fran\u00e7ais)', text: 'Utilise la colonne de gauche pour les mots cl\u00e9s et questions, la colonne de droite pour tes notes et preuves du texte, puis \u00e9cris un court r\u00e9sum\u00e9 en bas.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', heading: '\u7b14\u8bb0\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u5de6\u680f\u5199\u5173\u952e\u8bcd\u548c\u95ee\u9898\uff0c\u53f3\u680f\u5199\u7b14\u8bb0\u548c\u6587\u672c\u8bc1\u636e\uff0c\u6700\u540e\u5728\u5e95\u90e8\u5199\u4e00\u6bb5\u7b80\u77ed\u603b\u7ed3\u3002' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u0639\u0645\u0648\u062f \u0627\u0644\u0623\u064a\u0633\u0631 \u0644\u0644\u0643\u0644\u0645\u0627\u062a \u0627\u0644\u0645\u0641\u062a\u0627\u062d\u064a\u0629 \u0648\u0627\u0644\u0623\u0633\u0626\u0644\u0629\u060c \u0648\u0627\u0644\u0639\u0645\u0648\u062f \u0627\u0644\u0623\u064a\u0645\u0646 \u0644\u0644\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0648\u0627\u0644\u0623\u062f\u0644\u0629 \u0645\u0646 \u0627\u0644\u0646\u0635\u060c \u062b\u0645 \u0627\u0643\u062a\u0628 \u0645\u0644\u062e\u0635\u064b\u0627 \u0642\u0635\u064a\u0631\u064b\u0627 \u0641\u064a \u0627\u0644\u0623\u0633\u0641\u0644.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'D\u00f9ng c\u1ed9t b\u00ean tr\u00e1i cho t\u1eeb kh\u00f3a v\u00e0 c\u00e2u h\u1ecfi, c\u1ed9t b\u00ean ph\u1ea3i cho ghi ch\u00fa v\u00e0 b\u1eb1ng ch\u1ee9ng t\u1eeb b\u00e0i \u0111\u1ecdc, v\u00e0 vi\u1ebft t\u00f3m t\u1eaft ng\u1eafn \u1edf ph\u00eda d\u01b0\u1edbi.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Use a coluna da esquerda para palavras-chave e perguntas, a da direita para anota\u00e7\u00f5es e evid\u00eancias do texto, e escreva um resumo curto no final.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', heading: 'Tilmaamaha (Soomaali)', text: 'Isticmaal tiirka bidix ereyada muhiimka ah iyo su\u2019aalaha, tiirka midig qoraalkaaga iyo caddeynta qoraalka, kadibna hoos ku qor soo koobid gaaban.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'S\u00e8vi ak kol\u00f2n g\u00f2ch la pou mo kle ak kesyon, kol\u00f2n dwat la pou n\u00f2t ak pr\u00e8v ki soti nan t\u00e8ks la, epi ekri yon ti rezime anba a.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', heading: 'Maelekezo (Kiswahili)', text: 'Tumia safu ya kushoto kwa maneno muhimu na maswali, safu ya kulia kwa maelezo na ushahidi kutoka kwenye kifungu, kisha andika muhtasari mfupi chini.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0627\u0632 \u0633\u062a\u0648\u0646 \u0633\u0645\u062a \u0686\u067e \u0628\u0631\u0627\u06cc \u06a9\u0644\u06cc\u062f\u0648\u0627\u0698\u0647\u200c\u0647\u0627 \u0648 \u067e\u0631\u0633\u0634\u200c\u0647\u0627\u060c \u0627\u0632 \u0633\u062a\u0648\u0646 \u0633\u0645\u062a \u0631\u0627\u0633\u062a \u0628\u0631\u0627\u06cc \u06cc\u0627\u062f\u062f\u0627\u0634\u062a\u200c\u0647\u0627 \u0648 \u0634\u0648\u0627\u0647\u062f \u0645\u062a\u0646 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u06a9\u0646\u06cc\u062f\u060c \u0648 \u062f\u0631 \u067e\u0627\u06cc\u06cc\u0646 \u06cc\u06a9 \u062e\u0644\u0627\u0635\u0647 \u06a9\u0648\u062a\u0627\u0647 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', heading: 'Malako (Ling\u00e1la)', text: 'Salel\u00e1 ng\u00e1mbo ya lob\u0254k\u0254 ya mwasi mpo na maloba ya ntina mpe mituna, ng\u00e1mbo ya lob\u0254k\u0254 ya mobali mpo na makambo okomi mpe bilembeteli oyo euti na lisolo, nsima kom\u00e1 makambo na mokuse na nse.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', heading: 'Amabwiriza (Ikinyarwanda)', text: 'Koresha inkingi y\'ibumoso ku magambo y\'ingenzi n\'ibibazo, iy\'iburyo ku byo wanditse n\'ibimenyetso biva mu mwandiko, hanyuma wandike incamake ngufi hasi.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', heading: 'Amabwirizwa (Ikirundi)', text: 'Koresha inkingi y\'ibubamfu ku majambo ahambaye n\'ibibazo, iy\'iburyo ku vyo wanditse n\'ibimenyamenya bivuye mu gisomwa, hanyuma wandike incamake ngufi hepfo.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u06a9\u06cc\u06bc \u0633\u062a\u0648\u0646 \u062f \u0645\u0647\u0645\u0648 \u06a9\u0644\u0645\u0648 \u0627\u0648 \u067e\u0648\u069a\u062a\u0646\u0648 \u0644\u067e\u0627\u0631\u0647 \u0648\u06a9\u0627\u0631\u0648\u0626\u060c \u069a\u06cc \u0633\u062a\u0648\u0646 \u062f \u062e\u067e\u0644\u0648 \u06cc\u0627\u062f\u069a\u062a\u0648\u0646\u0648 \u0627\u0648 \u062f \u0645\u062a\u0646 \u062f \u062b\u0628\u0648\u062a\u0648\u0646\u0648 \u0644\u067e\u0627\u0631\u0647 \u0648\u06a9\u0627\u0631\u0648\u0626\u060c \u0627\u0648 \u067e\u0647 \u067e\u0627\u06cc \u06a9\u06d0 \u06cc\u0648 \u0644\u0646\u0689 \u0644\u0646\u0689\u06cc\u0632 \u0648\u0644\u06cc\u06a9\u0626.' },
    uk: { code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr', heading: "Вказівки (Українська)", text: "У лівій колонці записуй ключові слова й запитання, у правій — нотатки та докази з тексту, а внизу напиши короткий підсумок." },
    ru: { code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr', heading: "Инструкции (Русский)", text: "В левой колонке записывай ключевые слова и вопросы, в правой — заметки и доказательства из текста, а внизу напиши краткий итог." },
    hi: { code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr', heading: "निर्देश (हिन्दी)", text: "बाएँ कॉलम में मुख्य शब्द और सवाल लिखो, दाएँ कॉलम में नोट्स और पाठ के प्रमाण लिखो, और नीचे छोटा सारांश लिखो।" },
    bn: { code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr', heading: "নির্দেশনা (বাংলা)", text: "বাম কলামে মূল শব্দ ও প্রশ্ন লেখো, ডান কলামে নোট ও পাঠের প্রমাণ লেখো, এবং নিচে একটি সংক্ষিপ্ত সারসংক্ষেপ লেখো।" },
    ur: { code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl', heading: "ہدایات (اردو)", text: "بائیں کالم میں اہم الفاظ اور سوالات لکھو، دائیں کالم میں نوٹس اور متن کے شواہد لکھو، اور نیچے مختصر خلاصہ لکھو۔" },
    ne: { code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr', heading: "निर्देशन (नेपाली)", text: "बायाँ स्तम्भमा मुख्य शब्द र प्रश्न लेख, दायाँ स्तम्भमा टिपोट र पाठको प्रमाण लेख, अनि तल छोटो सारांश लेख।" },
    ko: { code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr', heading: "안내 (한국어)", text: "왼쪽 칸에는 핵심 낱말과 질문을, 오른쪽 칸에는 메모와 글의 근거를 적고 아래에 짧은 요약을 써 보세요." },
    tl: { code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr', heading: "Mga tagubilin (Tagalog)", text: "Gamitin ang kaliwang hanay para sa mahahalagang salita at tanong, ang kanang hanay para sa tala at ebidensya mula sa teksto, at magsulat ng maikling buod sa ibaba." }
  };
  var DEFAULT_CORNELL_FRAMES = [
    'The main idea of this passage is...',
    'One detail from the text that supports this is...',
    'A question I still have is...',
  ];
  function raNormalizeFontFamily(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function raFontEntry(value) {
    return RA_PRINT_FONTS[raNormalizeFontFamily(value)] || RA_PRINT_FONTS.arial;
  }
  function raNormalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }
  function raNormalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return SHARED_BI_LANGS.indexOf(s) >= 0 ? s : '';
  }
  function raCornellBilingualPack(langCode) {
    var code = raNormalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = RA_CORNELL_BILINGUAL[code];
    var mod = win.AlloPacketStationBilingual || win.AlloStationBilingual || null;
    var src = mod && mod.LANGUAGES && mod.LANGUAGES[code] ? mod.LANGUAGES[code] : null;
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      heading: (fb && fb.heading) || 'Directions',
      text: (fb && fb.text) || '',
    };
  }
  function normalizeCornellVocabList(rawList) {
    var out = [];
    var seen = Object.create(null);
    var pushWord = function (w, m) {
      var word = String(w || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      var meaning = String(m || '').replace(/\s+/g, ' ').trim().slice(0, 160);
      if (!word) return;
      var k = word.toLowerCase();
      if (seen[k] || out.length >= 10) return;
      seen[k] = true;
      out.push({ word: word, meaning: meaning });
    };
    if (Array.isArray(rawList)) {
      rawList.forEach(function (item) {
        if (typeof item === 'string') pushWord(item, '');
        else if (item && typeof item === 'object') pushWord(item.word || item.term || item.w || item.quote, item.meaning || item.def || item.d || item.text);
      });
    } else if (rawList && typeof rawList === 'object') {
      Object.keys(rawList).sort().forEach(function (k) {
        var entry = rawList[k];
        if (typeof entry === 'string') pushWord(k, entry);
        else if (entry && typeof entry === 'object') pushWord(entry.word || entry.w || k, entry.meaning || entry.def || entry.d);
      });
    }
    return out;
  }
  function buildReadAlongCornellPayload(overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var cfg = activeReadAlongDocxSettings();
    var wsOpts = currentWorksheetOpts(false);
    var titleText = String(o.title != null ? o.title : (wsOpts.title || 'Read along')).replace(/\s+/g, ' ').trim() || 'Read along';

    var isCheckCn = isReadAlongCheckMode(o);
    var vocabWords = [];
    if (o.vocabWords !== undefined) {
      vocabWords = normalizeCornellVocabList(o.vocabWords);
      if (isCheckCn) vocabWords = vocabWords.map(function (v) { return { word: v.word, meaning: '' }; });
    } else {
      var collected = [];
      if (!isCheckCn) {
        (wsOpts.customSupports || []).forEach(function (sup) {
          if (sup && sup.quote) collected.push({ word: sup.quote, meaning: sup.text || '' });
        });
      }
      if (wsOpts.wordMeanings && typeof wsOpts.wordMeanings === 'object') {
        Object.keys(wsOpts.wordMeanings).sort().forEach(function (k) {
          var e = wsOpts.wordMeanings[k];
          if (e && typeof e === 'object') collected.push({ word: e.w || k, meaning: isCheckCn ? '' : (e.d || e.def || '') });
        });
      }
      vocabWords = normalizeCornellVocabList(collected);
    }

    var prompts = Array.isArray(o.prompts) && o.prompts.length
      ? o.prompts.map(function (p) { return String(p || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean).slice(0, 8)
      : DEFAULT_CORNELL_FRAMES.slice();
    if (!Array.isArray(o.prompts) && Array.isArray(wsOpts.questions) && wsOpts.questions.length) {
      wsOpts.questions.slice(0, 2).forEach(function (q) {
        var qp = q && typeof q.prompt === 'string' ? q.prompt.replace(/\s+/g, ' ').trim() : '';
        if (qp && prompts.indexOf(qp) < 0) prompts.push(qp);
      });
    }

    var cardCust = (win.AlloPacketPrintCards && typeof win.AlloPacketPrintCards.getCustomizerOptions === 'function')
      ? win.AlloPacketPrintCards.getCustomizerOptions('ra')
      : null;
    var cardOpts = (win.AlloPacketPrintCards && win.AlloPacketPrintCards.readAlongWorksheetOptions) || null;
    var fontEntry = raFontEntry(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : cfg.fontFamily));
    var pageSize = raNormalizePageSize(o.pageSize !== undefined ? o.pageSize : cfg.pageSize);
    var homeLangs = cleanHomeLanguages(o.homeLanguages !== undefined ? o.homeLanguages : state.homeLanguages);
    var bilingualLang = raNormalizeBilingualLang(o.bilingualLang !== undefined ? o.bilingualLang : (cfg.bilingualLang || homeLangs[0] || ''));
    var selfReflection = !isCheckCn && (o.selfReflection !== undefined
      ? !!o.selfReflection
      : (cardCust ? !!cardCust.selfReflection : !!(cfg.selfReflection || (cardOpts && cardOpts.selfReflection))));

    return {
      title: titleText,
      mode: isCheckCn ? 'probe' : 'practice',
      vocabWords: vocabWords,
      prompts: prompts,
      fontFamily: fontEntry.docx,
      fontId: fontEntry.id,
      pageSize: pageSize,
      bilingualLang: bilingualLang,
      homeLanguages: homeLangs,
      bilingualGlossary: isCheckCn ? {} : cleanGlossaryObj(o.bilingualGlossary !== undefined ? o.bilingualGlossary : state.bilingualGlossary),
      selfReflection: selfReflection,
    };
  }
  function buildReadAlongCornellHtml(opts) {
    var payload = buildReadAlongCornellPayload(opts);
    var isCnCheck = !!(opts && (opts.mode === 'probe' || opts.mode === 'check')) || payload.mode === 'probe' || payload.mode === 'check';
    var fontEntry = raFontEntry(payload.fontId || payload.fontFamily);
    var pageSize = raNormalizePageSize(payload.pageSize);
    var biPack = raCornellBilingualPack(payload.bilingualLang);
    var pageRule = '@page { size: ' + (pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = fontEntry.id === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.5;';

    var cnCvdOn = !!(opts && opts.cvdPalette === true);
    var css = [
      pageRule,
      '* { box-sizing: border-box; }',
      cnCvdOn ? ':root { --cvd-blue: #0072B2; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-orange: #E69F00; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }' : '',
      'body { margin: 0 auto; max-width: 780px; padding: 14px 18px; background: #ffffff; color: #000000; font-family: ' + fontEntry.css + '; font-size: 14px; ' + extraSpacing + ' }',
      '.cn-header { border-bottom: 2px solid ' + (cnCvdOn ? 'var(--cvd-blue, #0072B2)' : '#000000') + '; padding-bottom: 10px; margin-bottom: 14px; }',
      '.cn-kicker { margin: 0 0 2px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; }',
      '.cn-title { margin: 0 0 10px; font-size: 21px; font-weight: 700; color: #000000; }',
      '.cn-meta { display: flex; flex-wrap: wrap; gap: 10px 26px; font-size: 13px; font-weight: 700; }',
      '.cn-meta-field { display: inline-flex; align-items: baseline; gap: 8px; flex: 1 1 200px; }',
      '.cn-meta-line { flex: 1 1 auto; border-bottom: 1.5px solid #000000; min-width: 100px; height: 15px; }',
      '.cn-bilingual-box { margin: 0 0 14px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.cn-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.cn-bilingual-head { margin: 0 0 2px; font-weight: 700; font-size: 13px; }',
      '.cn-bilingual-text { margin: 0; font-size: 13px; }',
      '.paper-glossary { margin: 0 0 14px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head { margin: 0 0 5px; font-weight: 700; font-size: 13px; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 12.5px; }',
      '.paper-examples { margin: 0 0 14px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 13px; color: #000000; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; font-size: 12.5px; line-height: 1.4; }',
      '.paper-examples-item { margin: 2px 0; break-inside: avoid; }',
      '.cn-section { margin-top: 14px; }',
      '.cn-section-title { margin: 0 0 4px; font-size: 15px; font-weight: 700; color: #000000; }',
      '.cn-hint { margin: 0 0 8px; font-size: 12px; color: #000000; }',
      '.cn-table { width: 100%; border-collapse: collapse; border: 2px solid #000000; background: #ffffff; }',
      '.cn-table th, .cn-table td { border: 1px solid #000000; padding: 8px 10px; vertical-align: top; text-align: left; background: #ffffff; color: #000000; }',
      '.cn-table th { font-size: 13px; font-weight: 700; border-bottom: 2px solid #000000; }',
      '.cn-col-cue { width: 35%; border-right: 2px solid #000000; }',
      '.cn-col-notes { width: 65%; }',
      '.cn-cue-word { font-weight: 700; font-size: 14px; margin: 0 0 3px; }',
      '.cn-cue-bi { font-size: 12px; font-weight: 400; color: #000000; margin: 0 0 3px; line-height: 1.3; }',
      '.cn-cue-bi [dir="rtl"] { direction: rtl; unicode-bidi: isolate; }',
      '.cn-cue-def { font-size: 12px; color: #000000; margin: 0; }',
      '.cn-line { height: 26px; border-bottom: 1px solid #808080; margin-bottom: 4px; }',
      '.cn-line-dark { height: 28px; border-bottom: 1.5px solid #000000; margin-bottom: 6px; }',
      '.cn-frames { border: 1.5px solid #000000; padding: 10px 12px; background: #ffffff; break-inside: avoid; }',
      '.cn-frame-list { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 10px; }',
      '.cn-frame-prompt { margin: 0 0 4px; font-size: 13px; font-weight: 700; }',
      '.cn-summary { margin-top: 14px; border: 2px solid #000000; padding: 10px 12px; background: #ffffff; break-inside: avoid; }',
      '.cn-reflect { margin-top: 14px; border-top: 1.5px solid #000000; padding-top: 10px; break-inside: avoid; }',
      '.cn-reflect-row { display: flex; flex-wrap: wrap; gap: 14px; margin: 6px 0 8px; font-size: 13px; }',
      '.cn-reflect-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.cn-box { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #000000; background: #ffffff; flex: none; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .cn-grid, .cn-summary, .cn-box, .cn-reflect { background: Canvas; color: CanvasText; border-color: CanvasText; } .cn-header, .cn-meta-line, .cn-line, .cn-line-dark { border-color: CanvasText; } }',
      '@media print { body { margin: 0; max-width: none; padding: 0; } .cn-header { border-bottom-color: #000000; } }',
    ].filter(Boolean).join('\n');

    var cnGlossObj = isCnCheck ? {} : cleanGlossaryObj(payload.bilingualGlossary);
    var cnPrefLangs = [];
    if (payload.bilingualLang) cnPrefLangs.push(payload.bilingualLang);
    (Array.isArray(payload.homeLanguages) ? payload.homeLanguages : []).forEach(function (c) {
      var lc = String(c || '').trim().toLowerCase();
      if (lc && cnPrefLangs.indexOf(lc) < 0) cnPrefLangs.push(lc);
    });
    var cnGlossByKey = Object.create(null);
    Object.keys(cnGlossObj).forEach(function (term) {
      var k = String(term || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!k) return;
      var map = cnGlossObj[term];
      var allCodes = Object.keys(map);
      var ordered = cnPrefLangs.length
        ? cnPrefLangs.filter(function (c) { return Object.prototype.hasOwnProperty.call(map, c); })
        : [];
      if (!ordered.length) ordered = allCodes;
      var pairs = [];
      for (var pi = 0; pi < ordered.length && pairs.length < 2; pi++) {
        var code = ordered[pi];
        var val = String(map[code] || '').trim();
        if (!val) continue;
        pairs.push({ code: code, val: val, dir: (code === 'ar' || code === 'fa' || code === 'ps' || code === 'ur' || /[\u0590-\u06FF\u0750-\u077F]/.test(val)) ? 'rtl' : 'ltr' });
      }
      if (pairs.length) cnGlossByKey[k] = pairs;
    });

    var rows = [];
    var rowCount = Math.max(5, Math.min(8, payload.vocabWords.length + 2));
    for (var i = 0; i < rowCount; i++) {
      var vw = payload.vocabWords[i] || null;
      var cueBiHtml = '';
      if (vw && !isCnCheck) {
        var cKey = String(vw.word || '').replace(/\s+/g, ' ').trim().toLowerCase();
        var cPairs = cnGlossByKey[cKey];
        if (cPairs && cPairs.length) {
          cueBiHtml = '<p class="cn-cue-bi" data-cornell-cue-bi="1">' + cPairs.map(function (p) {
            return '<span lang="' + wsEsc(p.code) + '" dir="' + p.dir + '">' + wsEsc(p.val) + '</span>';
          }).join(' <span aria-hidden="true">\u00b7</span> ') + '</p>';
        }
      }
      var cueCell = vw
        ? '<p class="cn-cue-word">' + wsEsc(vw.word) + '</p>'
          + cueBiHtml
          + (vw.meaning ? '<p class="cn-cue-def">' + wsEsc(vw.meaning) + '</p>' : '<div class="cn-line"></div>')
        : '<div class="cn-line"></div><div class="cn-line"></div>';
      var notesCell = '<div class="cn-line"></div><div class="cn-line"></div><div class="cn-line"></div>';
      rows.push('<tr><td class="cn-col-cue">' + cueCell + '</td><td class="cn-col-notes">' + notesCell + '</td></tr>');
    }

    var biHtml = '';
    if (biPack) {
      biHtml = '<div class="cn-bilingual-box" lang="' + wsEsc(biPack.code) + '" dir="' + wsEsc(biPack.dir) + '" data-bilingual-lang="' + wsEsc(biPack.code) + '">'
        + '<p class="cn-bilingual-head">' + wsEsc(biPack.heading) + '</p>'
        + '<p class="cn-bilingual-text">' + wsEsc(biPack.text) + '</p>'
        + '</div>\n';
    }
    if (!isCnCheck && Object.keys(cnGlossObj).length && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var cnGlossHtml = win.AlloPacketHandoff.renderPaperGlossaryHtml(cnGlossObj, { homeLanguages: payload.homeLanguages, bilingualLang: payload.bilingualLang });
      if (cnGlossHtml) biHtml += cnGlossHtml + '\n';
    }
    if (!isCnCheck && !(opts && opts.workedExamples === false)) {
      var cnExList = (opts && Array.isArray(opts.workedExamples)) ? opts.workedExamples : RA_CORNELL_WORKED_EXAMPLES;
      if (cnExList.length) {
        if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
          var cnExHtml = win.AlloPacketHandoff.renderPaperWorkedExamplesHtml(cnExList, { mode: 'practice' });
          if (cnExHtml) biHtml += cnExHtml + '\n';
        } else {
          biHtml += '<aside class="paper-examples" data-paper-examples="1"><p class="paper-examples-head">Worked Example Reference (Practice)</p><ul class="paper-examples-list">'
            + cnExList.map(function (ex) { return '<li class="paper-examples-item"><strong>' + wsEsc(ex.label || 'Strategy') + ':</strong> ' + wsEsc(ex.text || '') + '</li>'; }).join('')
            + '</ul></aside>\n';
        }
      }
    }

    var framesSectionHtml = '';
    if (!isCnCheck) {
      var framesHtml = payload.prompts.map(function (promptText) {
        return '<li class="cn-frame-item"><p class="cn-frame-prompt">' + wsEsc(promptText) + '</p><div class="cn-line-dark"></div><div class="cn-line-dark"></div></li>';
      }).join('');
      framesSectionHtml = '<section class="cn-section cn-frames" data-cornell-part="frames">'
        + '<h2 class="cn-section-title">Academic Sentence Frames &amp; Reading Response</h2>'
        + '<ul class="cn-frame-list">' + framesHtml + '</ul></section>\n';
    }

    var reflectHtml = '';
    if (!isCnCheck && payload.selfReflection) {
      reflectHtml = '<section class="cn-reflect" data-self-reflection="true">'
        + '<h2 class="cn-section-title">How did this feel?</h2>'
        + '<div class="cn-reflect-row">'
        + '<span class="cn-reflect-item"><span class="cn-box" aria-hidden="true"></span><span>Felt confident</span></span>'
        + '<span class="cn-reflect-item"><span class="cn-box" aria-hidden="true"></span><span>Needed a little help</span></span>'
        + '<span class="cn-reflect-item"><span class="cn-box" aria-hidden="true"></span><span>Want more practice</span></span>'
        + '</div>'
        + '<p class="cn-frame-prompt">One thing I noticed or want to ask:</p><div class="cn-line-dark"></div>'
        + '</section>\n';
    }

    return '<!doctype html>\n<html lang="en"' + (cnCvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<title>' + wsEsc(payload.title) + ' \u2014 Cornell Notes &amp; Reading Response</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
      + '<main class="cn-sheet" data-font="' + wsEsc(fontEntry.id) + '" data-page-size="' + wsEsc(pageSize) + '"' + (biPack ? ' data-bilingual-lang="' + wsEsc(biPack.code) + '"' : '') + '>\n'
      + '<header class="cn-header">'
      + '<p class="cn-kicker">Cornell Notes &amp; Reading Response</p>'
      + '<h1 class="cn-title">' + wsEsc(payload.title) + '</h1>'
      + '<div class="cn-meta">'
      + '<span class="cn-meta-field"><span>Name:</span><span class="cn-meta-line"></span></span>'
      + '<span class="cn-meta-field"><span>Date:</span><span class="cn-meta-line"></span></span>'
      + '</div></header>\n'
      + biHtml
      + '<section class="cn-section" data-cornell-part="two-column">'
      + '<p class="cn-hint">Cornell Notes: write key words, cues, and questions on the left; record notes and text evidence on the right.</p>'
      + '<table class="cn-table" aria-label="Cornell notes cues and text evidence"><thead><tr><th scope="col" class="cn-col-cue">Cues &amp; Key Words</th><th scope="col" class="cn-col-notes">Notes &amp; Text Evidence</th></tr></thead>'
      + '<tbody>' + rows.join('') + '</tbody></table></section>\n'
      + framesSectionHtml
      + '<section class="cn-summary" data-cornell-part="summary">'
      + '<h2 class="cn-section-title">Summary Box</h2>'
      + '<p class="cn-hint">Summarize the passage in your own words (2 to 3 complete sentences).</p>'
      + '<div class="cn-line-dark"></div><div class="cn-line-dark"></div><div class="cn-line-dark"></div>'
      + '</section>\n'
      + reflectHtml
      + '</main>\n</body>\n</html>\n';
  }
  function downloadReadAlongCornellHtml(overrides) {
    if (!state.sentences.length && !(overrides && overrides.title)) return false;
    setText('file-problem', '');
    var html = buildReadAlongCornellHtml(overrides);
    var url = '';
    try { url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })); } catch (_) { url = ''; }
    if (!url) { setText('file-problem', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return false; }
    download(url, titleStem() + '-cornell-notes.html');
    win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
    return true;
  }
  function downloadReadAlongCornellDocx(overrides) {
    if (!state.sentences.length && !(overrides && overrides.title)) return Promise.resolve(null);
    setText('file-problem', '');
    var btn = $('download-cornell-docx');
    var prevText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Building Cornell Notes...'; }
    var restore = function () {
      if (btn) { btn.disabled = false; btn.textContent = prevText || 'Cornell Notes (.docx)'; }
    };
    var payload, isCheckCnDocx, docxArgs;
    try {
      payload = buildReadAlongCornellPayload(overrides);
      isCheckCnDocx = payload.mode === 'probe';
      docxArgs = {
        title: payload.title,
        mode: payload.mode,
        vocabWords: payload.vocabWords,
        prompts: payload.prompts,
        fontFamily: payload.fontFamily,
        pageSize: payload.pageSize,
        bilingualLang: payload.bilingualLang,
        homeLanguages: payload.homeLanguages,
        bilingualGlossary: isCheckCnDocx ? undefined : payload.bilingualGlossary,
        workedExamples: isCheckCnDocx ? undefined : RA_CORNELL_WORKED_EXAMPLES,
        selfReflection: payload.selfReflection,
      };
    } catch (syncErr) {
      restore();
      setText('file-problem', 'The Cornell Notes Word file could not be made (' + said(syncErr) + ').');
      return Promise.resolve(null);
    }
    return ensureDocx().then(function (docxMod) {
      if (!docxMod || typeof docxMod.buildCornellNotesDocx !== 'function') {
        setText('file-problem', 'The Cornell Notes Word builder could not load. Load the page again.');
        return null;
      }
      var filename = titleStem() + '-cornell-notes.docx';
      var res = docxMod.buildCornellNotesDocx(docxArgs, {
        zip: win.AlloPacketZip,
        filename: filename,
        fontFamily: docxArgs.fontFamily,
        pageSize: docxArgs.pageSize,
        bilingualLang: docxArgs.bilingualLang,
        selfReflection: docxArgs.selfReflection,
      });
      if (res && typeof docxMod.downloadDocx === 'function') {
        docxMod.downloadDocx(res, win, doc);
      } else if (res && res.bytes) {
        var url = URL.createObjectURL(res.blob || new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
        download(url, res.filename || filename);
        win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      }
      return res;
    }).catch(function (error) {
      setText('file-problem', 'The Cornell Notes Word file could not be made (' + said(error) + ').');
      return null;
    }).then(function (res) {
      restore();
      return res;
    });
  }
  function isReadAlongCheckMode(overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : null;
    if (o && o.mode !== undefined) {
      var om = String(o.mode || '').trim().toLowerCase();
      return om === 'probe' || om === 'check';
    }
    var sm = String((state && state.mode) || '').trim().toLowerCase();
    if (sm === 'probe' || sm === 'check') return true;
    var hp = typeof readAlongHelpPlan === 'function' ? readAlongHelpPlan() : null;
    return !!(hp && hp.mode === 'check');
  }
  function activeReadAlongDocxSettings() {
    var cardCust = (win.AlloPacketPrintCards && typeof win.AlloPacketPrintCards.getCustomizerOptions === 'function')
      ? win.AlloPacketPrintCards.getCustomizerOptions('ra')
      : null;
    var cardOpts = (win.AlloPacketPrintCards && win.AlloPacketPrintCards.readAlongWorksheetOptions) || null;
    var sharedUdl = readSharedUdlDefaults();
    var defFontVal = ($('f-def-font') && $('f-def-font').value) || '';
    var fontFromTool = defFontVal === '1' ? 'Lexend'
      : (defFontVal === '2' ? 'Atkinson Hyperlegible'
        : (defFontVal === '6' ? 'OpenDyslexic'
          : (defFontVal === '7' ? 'Andika' : '')));
    var rawFont = (cardCust && cardCust.fontFamily)
      || (cardOpts && cardOpts.fontFamily)
      || fontFromTool
      || sharedUdl.fontFamily
      || 'Arial';
    var fontFamily = raFontEntry(rawFont).docx;
    var pageSize = raNormalizePageSize((cardCust && cardCust.pageSize) || (cardOpts && cardOpts.pageSize) || sharedUdl.pageSize || 'letter');
    var homeLangs = cleanHomeLanguages(state.homeLanguages);
    var bilingualLang = (cardCust && cardCust.bilingualLang)
      || (homeLangs.length ? homeLangs[0] : '')
      || ((cardOpts && cardOpts.bilingualLang) ? String(cardOpts.bilingualLang) : '')
      || sharedUdl.bilingualLang
      || '';
    var selfReflection = cardCust ? !!cardCust.selfReflection : !!(cardOpts && cardOpts.selfReflection);
    return {
      syllablesOn: !!($('print-syl') && $('print-syl').checked && (isSpanish() || table)),
      boldStart: !!($('print-bold') && $('print-bold').checked),
      dictOn: !!($('print-dict') && $('print-dict').checked && state.made && state.made.dictionary),
      showSupports: !($('print-supports') && !$('print-supports').checked),
      fontFamily: fontFamily,
      pageSize: pageSize,
      bilingualLang: bilingualLang,
      selfReflection: selfReflection,
    };
  }
  function buildReadAlongDocxPayload(settings) {
    var cfg = settings || activeReadAlongDocxSettings();
    var wsOpts = currentWorksheetOpts(true);
    var isRaCheck = isReadAlongCheckMode();
    var titleText = wsOpts.title || 'Read along';
    var lang = wsOpts.lang || 'en';
    var isRtl = !!(builder && typeof builder.isRtlLang === 'function' && builder.isRtlLang(lang));
    var showSupportsDocx = !isRaCheck && !!cfg.showSupports;
    var dictOnDocx = !isRaCheck && !!cfg.dictOn;
    var customSupports = showSupportsDocx && Array.isArray(wsOpts.customSupports) ? wsOpts.customSupports : [];
    var keyWordItems = [];
    var seenKW = Object.create(null);
    var addKW = function (rawW, rawM) {
      var w = String(rawW || '').replace(/\s+/g, ' ').trim();
      var m = String(rawM || '').replace(/\s+/g, ' ').trim();
      if (!w || !m) return;
      var k = w.toLowerCase();
      if (seenKW[k]) return;
      seenKW[k] = true;
      keyWordItems.push({ word: w, meaning: m });
    };
    if (showSupportsDocx) {
      customSupports.forEach(function (sup) {
        if (sup && sup.quote && sup.text) addKW(sup.quote, sup.text);
      });
    }
    if (dictOnDocx && wsOpts.wordMeanings && typeof wsOpts.wordMeanings === 'object') {
      Object.keys(wsOpts.wordMeanings).sort().forEach(function (k) {
        var entry = wsOpts.wordMeanings[k];
        if (!entry || typeof entry !== 'object') return;
        addKW(entry.word || entry.w || k, entry.meaning || entry.def || entry.d);
      });
    }
    var matchWords = [];
    var matchDefs = [];
    if (keyWordItems.length >= 2) {
      var seedBase = titleText + '|' + keyWordItems.map(function (it) { return it.word; }).join(',');
      var shuffled = wsShuffle(keyWordItems.map(function (it, idx) {
        return { idx: idx, word: it.word, meaning: it.meaning };
      }), 'ramatch|' + seedBase);
      if (shuffled.every(function (d, i) { return d.idx === i; })) shuffled.push(shuffled.shift());
      var letterByIdx = Object.create(null);
      matchDefs = shuffled.map(function (d, i) {
        var letter = wsLetterLabel(i);
        letterByIdx[d.idx] = letter;
        return { letter: letter, text: d.meaning, def: d.meaning, meaning: d.meaning };
      });
      matchWords = keyWordItems.map(function (it, idx) {
        return { word: it.word, answerLetter: letterByIdx[idx] || '', letter: letterByIdx[idx] || '', meaning: it.meaning };
      });
    }
    var sylFn = isSpanish() && builder && typeof builder.syllabifySpanish === 'function'
      ? builder.syllabifySpanish
      : (table ? syllablesOf : null);
    return {
      title: titleText,
      mode: isRaCheck ? 'probe' : 'practice',
      sentences: state.sentences.slice(),
      lang: lang,
      isRtl: isRtl,
      syllablesOn: cfg.syllablesOn,
      boldStart: cfg.boldStart,
      dictOn: dictOnDocx,
      showSupports: showSupportsDocx,
      customSupports: customSupports,
      matchWords: matchWords,
      matchDefs: matchDefs,
      questions: Array.isArray(wsOpts.questions) ? wsOpts.questions.slice() : [],
      answerKeyOn: true,
      fontFamily: cfg.fontFamily,
      pageSize: cfg.pageSize,
      bilingualLang: cfg.bilingualLang,
      homeLanguages: cleanHomeLanguages(state.homeLanguages),
      bilingualGlossary: isRaCheck ? undefined : cleanGlossaryObj(state.bilingualGlossary),
      workedExamples: isRaCheck ? undefined : RA_WORKED_EXAMPLES,
      selfReflection: !isRaCheck && !!cfg.selfReflection,
      syllableLookup: sylFn,
    };
  }
  function downloadReadAlongDocx() {
    if (!state.sentences.length) return Promise.resolve(null);
    setText('file-problem', '');
    var btn = $('download-docx');
    var prevText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Building Word worksheet...'; }
    var restore = function () {
      if (btn) { btn.disabled = false; btn.textContent = prevText || 'Download editable Word worksheet (.docx)'; }
    };
    var cfg, model;
    try {
      cfg = activeReadAlongDocxSettings();
      model = buildReadAlongDocxPayload(cfg);
    } catch (syncErr) {
      restore();
      setText('file-problem', 'The Word worksheet could not be made (' + said(syncErr) + ').');
      return Promise.resolve(null);
    }
    return ensureDocx().then(function (docxMod) {
      if (!docxMod || typeof docxMod.buildReadAlongDocx !== 'function') {
        setText('file-problem', 'The Word worksheet builder could not load. Load the page again.');
        return null;
      }
      var prep = typeof docxMod.prepareImagesAsync === 'function'
        ? Promise.resolve().then(function () { return docxMod.prepareImagesAsync(model, win, doc); }).then(function (p) { return p || model; }, function () { return model; })
        : Promise.resolve(model);
      return prep.then(function (prepared) {
        var filename = titleStem() + '-read-along-worksheet.docx';
        var res = docxMod.buildReadAlongDocx(prepared, {
          zip: win.AlloPacketZip,
          filename: filename,
          mode: model.mode,
          syllablesOn: cfg.syllablesOn,
          boldStart: cfg.boldStart,
          dictOn: model.dictOn,
          showSupports: model.showSupports,
          fontFamily: cfg.fontFamily,
          pageSize: cfg.pageSize,
          bilingualLang: cfg.bilingualLang,
          selfReflection: model.selfReflection,
          syllableLookup: model.syllableLookup,
        });
        if (res && typeof docxMod.downloadDocx === 'function') {
          docxMod.downloadDocx(res, win, doc);
        } else if (res && res.bytes) {
          var url = URL.createObjectURL(res.blob || new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
          download(url, res.filename || filename);
          win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
        }
        return res;
      });
    }).catch(function (error) {
      setText('file-problem', 'The Word worksheet could not be made (' + said(error) + ').');
      return null;
    }).then(function (res) {
      restore();
      return res;
    });
  }
  var printCardsWait = null;
  function ensurePrintCards() {
    if (win.AlloPacketPrintCards && (typeof win.AlloPacketPrintCards.openReadAlongWorksheet === 'function' || typeof win.AlloPacketPrintCards.openReadAlongAudio === 'function')) {
      return Promise.resolve(win.AlloPacketPrintCards);
    }
    if (printCardsWait) return printCardsWait;
    printCardsWait = new Promise(function (resolve) {
      var settled = false, timer = 0, sc = null;
      var done = function (mod) {
        if (settled) return;
        settled = true;
        if (timer) { try { win.clearTimeout(timer); } catch (_) {} timer = 0; }
        if (!mod) {
          printCardsWait = null;
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(mod || null);
      };
      try {
        if (doc.head && !doc.querySelector('link[href="packets-print-cards.css"]')) {
          var lk = doc.createElement('link');
          lk.rel = 'stylesheet';
          lk.href = 'packets-print-cards.css';
          doc.head.appendChild(lk);
        }
        sc = doc.createElement('script');
        sc.src = 'packets-print-cards.js';
        sc.onload = function () { done(win.AlloPacketPrintCards || null); };
        sc.onerror = function () { done(null); };
        if (typeof win.setTimeout === 'function') timer = win.setTimeout(function () { done(null); }, 12000);
        (doc.head || doc.body).appendChild(sc);
      } catch (_) {
        done(null);
      }
    });
    return printCardsWait;
  }
  function currentReadAlongPreviewPayload() {
    var opts = currentWorksheetOpts(true);
    var mappedSentences = (state.sentences || []).map(function (row) {
      return Object.assign({}, row, { key: keyOf(row) });
    });
    var mappedSupports = (opts.customSupports || []).map(function (sup) {
      var clip = supportClipOf(sup);
      return clip && clip.uri ? Object.assign({}, sup, { audioUri: clip.uri }) : Object.assign({}, sup);
    });
    return Object.assign({}, opts, {
      sentences: mappedSentences,
      customSupports: mappedSupports,
      clips: state.clips || {},
      syllableLookup: table ? syllablesOf : null,
    });
  }
  function openReadAlongWorksheetPreview() {
    if (!state.sentences.length) return;
    setText('file-problem', '');
    var payload = currentReadAlongPreviewPayload();
    ensurePrintCards().then(function (cards) {
      if (cards && typeof cards.openReadAlongWorksheet === 'function') cards.openReadAlongWorksheet(payload);
      else setText('file-problem', 'The worksheet preview could not load. Load the page again.');
    });
  }
  function openReadAlongAudioPlayer() {
    if (!state.sentences.length) return;
    setText('file-problem', '');
    var payload = currentReadAlongPreviewPayload();
    ensurePrintCards().then(function (cards) {
      if (cards && typeof cards.openReadAlongAudio === 'function') cards.openReadAlongAudio(payload);
      else setText('file-problem', 'The worksheet audio player could not load. Load the page again.');
    });
  }

  function downloadClassroomBundle() {
    if (!state.built || !state.built.html) return;
    if (!win.AlloPacketZip || typeof win.AlloPacketZip.create !== 'function') {
      setText('file-problem', 'This page could not load the part that makes .zip files. Load the page again.');
      return;
    }
    var finishZip = function (docxLib, cardsLib) {
      var bundleCfg = activeReadAlongDocxSettings();
      var docxModelPromise = Promise.resolve(null);
      if (docxLib && typeof docxLib.buildReadAlongDocx === 'function') {
        try {
          var rawModel = buildReadAlongDocxPayload(bundleCfg);
          docxModelPromise = (typeof docxLib.prepareImagesAsync === 'function'
            ? Promise.resolve(docxLib.prepareImagesAsync(rawModel, win, doc)).catch(function () { return rawModel; })
            : Promise.resolve(rawModel));
        } catch (_) {
          docxModelPromise = Promise.resolve(null);
        }
      }
      docxModelPromise.then(function (preparedModel) {
        try {
          var zip = win.AlloPacketZip.create();
          var bundleIsCheck = isReadAlongCheckMode();
          var bundleFiles = [
            { name: '01-Interactive-Read-Along.html', role: 'Student digital', note: 'Offline interactive Read-Along packet (open in any browser)' },
            { name: '02-Student-Worksheet.html', role: 'Student paper', note: 'Clean black-and-white student worksheet (no answer key)' },
            { name: '03-Teacher-Answer-Key.html', role: 'Teacher only', note: 'Printable worksheet with Teacher Answer Key' },
          ];
          zip.add('01-Interactive-Read-Along.html', state.built.html);
          zip.add('02-Student-Worksheet.html', buildReadAlongWorksheetHtml(currentWorksheetOpts(false)));
          zip.add('03-Teacher-Answer-Key.html', buildReadAlongWorksheetHtml(currentWorksheetOpts(true)));
          if (docxLib && typeof docxLib.buildReadAlongDocx === 'function' && preparedModel) {
            try {
              var cfg = bundleCfg;
              var docxRes = docxLib.buildReadAlongDocx(preparedModel, {
                zip: win.AlloPacketZip,
                filename: '04-Editable-Worksheet.docx',
                mode: preparedModel.mode,
                answerKeyOn: false,
                syllablesOn: cfg.syllablesOn,
                boldStart: cfg.boldStart,
                dictOn: preparedModel.dictOn,
                showSupports: preparedModel.showSupports,
                fontFamily: cfg.fontFamily,
                pageSize: cfg.pageSize,
                bilingualLang: cfg.bilingualLang,
                selfReflection: !bundleIsCheck && !!cfg.selfReflection,
                syllableLookup: preparedModel.syllableLookup,
              });
              var docxBytes = docxRes instanceof Uint8Array ? docxRes : (docxRes && docxRes.bytes ? docxRes.bytes : null);
              if (docxBytes) {
                zip.add('04-Editable-Worksheet.docx', docxBytes);
                bundleFiles.push({ name: '04-Editable-Worksheet.docx', role: 'Editable Word', note: 'Editable Word Read-Along worksheet (.docx)' });
              }
            } catch (_) {}
          }
          try {
            var cnHtml = buildReadAlongCornellHtml();
            if (cnHtml) {
              zip.add('05-Cornell-Notes.html', cnHtml);
              bundleFiles.push({ name: '05-Cornell-Notes.html', role: 'Student paper', note: 'Printable Cornell Notes & Reading Response sheet' });
            }
          } catch (_) {}
          if (docxLib && typeof docxLib.buildCornellNotesDocx === 'function') {
            try {
              var cnPayload = buildReadAlongCornellPayload();
              var isCheckBundleCn = cnPayload.mode === 'probe';
              var cnRes = docxLib.buildCornellNotesDocx({
                title: cnPayload.title,
                mode: cnPayload.mode,
                vocabWords: cnPayload.vocabWords,
                prompts: cnPayload.prompts,
                fontFamily: cnPayload.fontFamily,
                pageSize: cnPayload.pageSize,
                bilingualLang: cnPayload.bilingualLang,
                homeLanguages: cleanHomeLanguages(state.homeLanguages),
                bilingualGlossary: isCheckBundleCn ? undefined : cleanGlossaryObj(state.bilingualGlossary),
                workedExamples: isCheckBundleCn ? undefined : RA_CORNELL_WORKED_EXAMPLES,
                selfReflection: cnPayload.selfReflection,
              }, {
                zip: win.AlloPacketZip,
                filename: '06-Cornell-Notes.docx',
                mode: cnPayload.mode,
                fontFamily: cnPayload.fontFamily,
                pageSize: cnPayload.pageSize,
                bilingualLang: cnPayload.bilingualLang,
                selfReflection: cnPayload.selfReflection,
              });
              var cnBytes = cnRes instanceof Uint8Array ? cnRes : (cnRes && cnRes.bytes ? cnRes.bytes : null);
              if (cnBytes) {
                zip.add('06-Cornell-Notes.docx', cnBytes);
                bundleFiles.push({ name: '06-Cornell-Notes.docx', role: 'Editable Word', note: 'Editable Word Cornell Notes companion (.docx)' });
              }
            } catch (_) {}
          }
          if (cardsLib && typeof cardsLib.buildReadAlongAudioCompanionHtml === 'function') {
            try {
              var audioHtml = cardsLib.buildReadAlongAudioCompanionHtml(currentReadAlongPreviewPayload(), {
                fontFamily: bundleCfg.fontFamily,
                pageSize: bundleCfg.pageSize,
              });
              if (audioHtml) {
                zip.add('07-Worksheet-Audio-Player.html', audioHtml);
                bundleFiles.push({ name: '07-Worksheet-Audio-Player.html', role: 'Teacher audio tool', note: 'Offline read-aloud companion with live scoring' });
              }
            } catch (_) {}
          }
          if (!bundleIsCheck) {
            try {
              var talkHtml = buildTalkAboutItHtml();
              if (talkHtml) {
                zip.add('08-Talk-About-It-and-Listener-Tally.html', talkHtml);
                bundleFiles.push({ name: '08-Talk-About-It-and-Listener-Tally.html', role: 'Teacher & partner half-page', note: 'Printable Talk about it discussion starters, preview words, gist frame, and Step 3 listener tally' });
              }
            } catch (_) {}
            try {
              var diScriptHtml = buildReadAloudScriptHtml(currentReadAloudScriptOpts());
              if (diScriptHtml) {
                zip.add('09-Teacher-DI-Script.html', diScriptHtml);
                bundleFiles.push({ name: '09-Teacher-DI-Script.html', role: 'Teacher only', note: 'Explicit Direct Instruction Read-Aloud & Echo-Reading Teacher Script with evidence jump-back and live tally — keep separate from students' });
              }
            } catch (_) {}
          }
          if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.buildBundleReadme === 'function') {
            zip.add('00-README.txt', win.AlloPacketHandoff.buildBundleReadme({
              title: String(($('f-title') && $('f-title').value) || '').trim() || 'Read-Along Passage',
              maker: 'Read-Along Passage Maker',
              mode: bundleIsCheck ? 'probe' : 'practice',
              fontFamily: bundleCfg.fontFamily,
              pageSize: bundleCfg.pageSize,
              homeLanguages: cleanHomeLanguages(state.homeLanguages).length ? cleanHomeLanguages(state.homeLanguages) : bundleCfg.bilingualLang,
              selfReflection: !bundleIsCheck && !!bundleCfg.selfReflection,
              stationMode: !!(state && state.stationMode),
              files: bundleFiles,
            }));
          }
          var parts = zip.finish();
          var url = URL.createObjectURL(new Blob(parts, { type: 'application/zip' }));
          download(url, titleStem() + '-classroom-bundle.zip');
          win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
        } catch (error) {
          setText('file-problem', 'The classroom bundle .zip could not be made (' + said(error) + ').');
        }
      });
    };
    var existingDocx = win.AlloPacketDocx || win.AlloPacketsDocx || null;
    var existingCards = win.AlloPacketPrintCards || null;
    if (existingDocx && existingCards) {
      finishZip(existingDocx, existingCards);
      return;
    }
    Promise.all([
      existingDocx ? Promise.resolve(existingDocx) : ensureDocx().catch(function () { return null; }),
      existingCards ? Promise.resolve(existingCards) : (typeof ensurePrintCards === 'function' ? ensurePrintCards().catch(function () { return null; }) : Promise.resolve(null)),
    ]).then(function (libs) {
      finishZip(libs[0] || win.AlloPacketDocx || win.AlloPacketsDocx || null, libs[1] || win.AlloPacketPrintCards || null);
    });
  }
  function drawPreview() {
    var box = $('live-preview'), card = $('preview-card');
    if (!box || !card) return;
    if (!state.made || !state.made.lesson || !state.made.lesson.blocks || !state.made.lesson.blocks[0]) {
      box.hidden = true;
      card.textContent = '';
      show('preview-page-wrap', false);
      return;
    }
    var items = state.made.lesson.blocks[0].items || [];
    if (!items.length) {
      box.hidden = true;
      show('preview-page-wrap', false);
      return;
    }
    var idx = Math.max(0, Math.min(items.length - 1, Math.floor(Number(state.previewPage) || 0)));
    state.previewPage = idx;
    var item = items[idx];
    if (!item || !Array.isArray(item.lines) || !item.lines.length) {
      box.hidden = true;
      show('preview-page-wrap', false);
      return;
    }
    box.hidden = false;
    var sumEl = $('preview-summary');
    if (sumEl) sumEl.textContent = items.length > 1 ? ('Preview how students will see pages (1 to ' + items.length + ')') : 'Preview how students will see page 1';
    var pageSel = $('preview-page');
    if (pageSel) {
      pageSel.textContent = '';
      items.forEach(function (pg, pi) {
        var opt = doc.createElement('option');
        opt.value = String(pi);
        var hRow = Array.isArray(pg.lines) ? pg.lines.filter(function (l) { return l && l.heading; })[0] : null;
        var snip = hRow ? String(hRow.text || '').slice(0, 28) : '';
        opt.textContent = 'Page ' + (pi + 1) + (snip ? ' — ' + snip : '');
        pageSel.appendChild(opt);
      });
      pageSel.value = String(idx);
    }
    show('preview-page-wrap', items.length > 1);
    var hasSyl = item.lines.some(function (l) { return !!l.syl; });
    show('preview-syl-wrap', hasSyl);
    var showSyl = hasSyl && !!($('preview-syl') && $('preview-syl').checked);
    var modeLabel = pageMode() === 'scroll' ? 'All on one page (scroll down)' : ('Page ' + (idx + 1) + ' of ' + state.made.pages);
    var barLabel = useSimpleBar() ? ' · Simple toolbar' : '';
    setText('preview-meta', modeLabel + barLabel);
    card.textContent = '';
    card.setAttribute('dir', (typeof builder.isRtlLang === 'function' && builder.isRtlLang(passageLang())) ? 'rtl' : 'ltr');
    card.setAttribute('data-cvd-cue', showSyl ? 'syllables' : 'passage');
    var gloss = item.glossary || null;
    var imagesMap = state.made.lesson.images || {};
    var currentP = null;
    item.lines.slice(0, 12).forEach(function (row, idx) {
      var shown = (showSyl && row.syl) ? row.syl : row.text;
      var posMap = {};
      if (row.pos) row.pos.split(',').forEach(function (pair) { var p = pair.split(':'); if (p.length === 2) posMap[p[0]] = p[1]; });
      var target;
      if (row.heading === 1 || row.heading === 2 || row.heading === 3) {
        currentP = null;
        target = el('h3', 'ra-preview-h');
        card.appendChild(target);
      } else {
        if (!currentP || ((row.para || row.pageBreak) && idx > 0)) {
          currentP = el('p', 'ra-preview-p');
          card.appendChild(currentP);
        } else if (currentP.childNodes.length) {
          currentP.appendChild(doc.createTextNode(' '));
        }
        target = currentP;
      }
      if (!row.pos && !gloss) {
        target.appendChild(doc.createTextNode(shown));
        return;
      }
      var re = /[A-Za-z\u00C0-\u024F\u00b7]+(?:['\u2019][A-Za-z\u00C0-\u024F\u00b7]+)*/g, m, last = 0, wi = 0;
      while ((m = re.exec(shown))) {
        if (m.index > last) target.appendChild(doc.createTextNode(shown.slice(last, m.index)));
        var tag = posMap[String(wi)] || '';
        var plain = m[0].replace(/\u00b7/g, '').toLowerCase();
        var hasG = !!(gloss && Object.prototype.hasOwnProperty.call(gloss, plain));
        if (tag || hasG) {
          var cls = [];
          if (tag) cls.push('ra-preview-pos-' + tag);
          if (hasG) cls.push('ra-preview-def');
          var tokSpan = el('span', cls.join(' '), m[0]);
          tokSpan.setAttribute('data-cvd-cue', tag ? ('pos-' + tag) : 'glossary');
          target.appendChild(tokSpan);
        } else {
          target.appendChild(doc.createTextNode(m[0]));
        }
        last = m.index + m[0].length;
        wi++;
      }
      if (last < shown.length) target.appendChild(doc.createTextNode(shown.slice(last)));
    });
    var picEntries = gloss ? Object.keys(gloss).filter(function (k) { return gloss[k].img && imagesMap[gloss[k].img]; }).slice(0, 12) : [];
    var hiddenCount = Object.keys(state.hiddenPics || {}).length;
    if (picEntries.length || hiddenCount) {
      var picRow = el('div', 'ra-preview-pics');
      picEntries.forEach(function (k) {
        var e = gloss[k];
        var chip = el('span', 'ra-preview-pic-chip');
        var img = doc.createElement('img');
        img.className = 'ra-preview-pic-img';
        img.src = imagesMap[e.img];
        img.alt = e.alt || e.w || k;
        chip.appendChild(img);
        chip.appendChild(el('span', 'ra-preview-pic-word', e.w || k));
        var repBtn = el('button', 'ra-pic-act', 'Replace');
        repBtn.type = 'button';
        repBtn.setAttribute('data-pic-replace', k);
        repBtn.setAttribute('aria-label', 'Replace picture for ' + (e.w || k));
        var hideBtn = el('button', 'ra-pic-act', 'Hide');
        hideBtn.type = 'button';
        hideBtn.setAttribute('data-pic-hide', k);
        hideBtn.setAttribute('aria-label', 'Hide picture for ' + (e.w || k));
        chip.appendChild(repBtn);
        chip.appendChild(hideBtn);
        picRow.appendChild(chip);
      });
      if (hiddenCount) {
        var restoreBtn = el('button', 'ra-pic-act ra-pic-restore', 'Show ' + count(hiddenCount, 'hidden picture'));
        restoreBtn.type = 'button';
        restoreBtn.setAttribute('data-pic-restore-all', '1');
        picRow.appendChild(restoreBtn);
      }
      card.appendChild(picRow);
    }
  }

  // ---------------------------------------------------------------------------
  // Step 4: the file
  // ---------------------------------------------------------------------------
  function download(url, name) {
    var link = doc.createElement('a');
    link.href = url;
    link.download = name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
  }
  function clearBuilt() {
    win.clearTimeout(buildTimer);
    state.built = null;
    state.baseHtml = '';
    state.made = null;
    if (state.fileUrl) { try { URL.revokeObjectURL(state.fileUrl); } catch (_) {} state.fileUrl = ''; }
    stopPreview();
    show('try', false);
    show('save', false);
    show('ra-copy-summary-row', false);
    show('preview-worksheet', false);
    show('download-worksheet', false);
    show('preview-script', false);
    show('download-script', false);
    if ($('ra-preteach-links')) $('ra-preteach-links').hidden = true;
    show('download-talk-sheet', false);
    show('download-family-echo-slip', false);
    show('download-fluency-bookmark', false);
    show('download-docx', false);
    show('download-cornell', false);
    show('download-cornell-docx', false);
    show('worksheet-audio', false);
    show('download-bundle', false);
    show('after-save', false);
    show('live-preview', false);
    clearPaper();
    setText('file-sub', '');
    setText('file-problem', '');
  }
  function sentenceAudio() {
    var clips = Object.create(null), clipSources = Object.create(null), timings = Object.create(null), voices = [];
    state.sentences.forEach(function (row) {
      var clip = clipOf(row);
      if (!clip) return;
      var k = keyOf(row);
      clips[k] = clip.uri;
      clipSources[k] = clip.source === 'teacher' ? 'teacher' : 'computer';
      if (Array.isArray(clip.timings) && clip.timings.length) timings[k] = clip.timings;
      if (clip.voice && voices.indexOf(clip.voice) < 0) voices.push(clip.voice);
    });
    return { clips: clips, clipSources: clipSources, timings: timings, voices: voices };
  }
  function refreshFile() {
    if (!$('f-text') || !$('f-title')) return;
    clearBuilt();
    if (state.making || state.rec) return;
    if (!state.sentences.length) {
      setText('file-said', 'Type a passage in step 1 to build the file.');
      drawBatch();
      return;
    }
    var audio = sentenceAudio(), clips = audio.clips, clipSources = audio.clipSources, timings = audio.timings, voices = audio.voices;
    (state.questions || []).forEach(function (q) {
      var clip = state.questionClips[q.prompt];
      if (clip && clip.voice && voices.indexOf(clip.voice) < 0) voices.push(clip.voice);
    });
    var bankReady = !!(win.AlloVocabBank && typeof win.AlloVocabBank.ready === 'function' && win.AlloVocabBank.ready());
    var activeGlossLang = glossLang();
    var romanceDictReady = isRomanceGlossLang() && useDict() && (typeof builder.glossForLang === 'function' || typeof builder.esGlossFor === 'function');
    var dictReady = (isEnglish() && useDict() && bankReady) || romanceDictReady;
    var activeDictLookup = romanceDictReady
      ? (typeof builder.glossForLang === 'function' ? function (w) { return builder.glossForLang(w, activeGlossLang); } : builder.esGlossFor)
      : (dictReady ? dictLookup : null);
    var picsReady = useDictPics() && !!(symbolBank || getPictureMatcher() || Object.keys(myPics).length);
    var customSupportsPayload = activeCustomSupports().map(function (sup) {
      var clip = supportClipOf(sup);
      if (clip && clip.voice && voices.indexOf(clip.voice) < 0) voices.push(clip.voice);
      return {
        id: sup.id,
        line: sup.line,
        quote: sup.quote || '',
        occ: sup.occ || 0,
        text: sup.text,
        imgUri: sup.imgUri || '',
        alt: sup.alt || '',
        imgSet: sup.imgSet || '',
        imgCredit: sup.imgCredit || '',
        audioUri: clip ? clip.uri : '',
        audioSource: clip ? clip.source : '',
      };
    });
    var glossaryAudioPayload = Object.create(null);
    if (dictReady && useNarrateGlossary()) {
      Object.keys(state.glossaryClips || {}).forEach(function (gk) {
        var gClip = state.glossaryClips[gk];
        if (!gClip || !gClip.uri) return;
        glossaryAudioPayload[gk] = { uri: gClip.uri, source: gClip.source === 'teacher' ? 'teacher' : 'computer' };
        if (gClip.voice && voices.indexOf(gClip.voice) < 0) voices.push(gClip.voice);
      });
    }
    var made, result;
    try {
      made = builder.lessonFromReadAlong({ loader: loader, title: $('f-title').value, sentences: state.sentences, clips: clips, clipSources: clipSources, timings: timings, customSupports: customSupportsPayload, glossaryAudio: glossaryAudioPayload, questionClips: state.questionClips, voice: voices.join(', '), lang: passageLang(), glossLang: isRomanceGlossLang() ? activeGlossLang : '', syllables: table ? syllablesOf : null, syllableSource: tableSource(), pageMode: pageMode(), partsOfSpeech: usePos(), posExtended: usePosExtended(), posScheme: posScheme(), posStyle: posStyle(), posPalette: posPalette(), defaultTools: defaultTools(), questions: (state.questions || []).slice(), helpPlan: readAlongHelpPlan(), phase: readAlongPhase(), posLookup: (usePos() && bankReady) ? posLookup : null, dictionary: activeDictLookup, pictures: picsReady ? picLookup : null, studentMic: useStudentMic(), deviceVoice: useDeviceVoice(), wordKaraoke: useWordKaraoke(), simpleBar: useSimpleBar(), echoRead: useEchoRead(), phraseCues: usePhraseCues(), fluencyPath: useFluencyPath(), gistFrame: useGistFrame(), previewWords: previewWordsPayload(), bilingualGlossary: cleanGlossaryObj(state.bilingualGlossary) });
      syncFluencySummary();
      var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
      var buildOpts = { made: made, loader: activeLoader };
      if (useWordKaraoke()) buildOpts.wordKaraoke = true;
      if (state.stationMode) buildOpts.stationMode = true;
      var homeLangs = cleanHomeLanguages(state.homeLanguages);
      if (homeLangs.length) buildOpts.homeLanguages = homeLangs;
      var glossObj = cleanGlossaryObj(state.bilingualGlossary);
      if (Object.keys(glossObj).length) buildOpts.bilingualGlossary = glossObj;
      if ((buildOpts.stationMode || buildOpts.homeLanguages || buildOpts.bilingualGlossary) && win.AlloPacketStationBilingual) {
        buildOpts.stationBilingual = win.AlloPacketStationBilingual;
      }
      result = builder.buildReadAlongPacket(buildOpts);
    } catch (error) {
      setText('file-said', 'The file is not ready yet.');
      setText('file-problem', said(error) || 'The file could not be put together.');
      return;
    }
    state.baseHtml = result.html;
    state.made = made;
    if (useDictPics() && !picsLoading) {
      setText('pics-said', made.pictures && made.pictures.count
        ? count(made.pictures.count, 'word picture') + ' matched for this passage.'
        : 'No matching pictures found for this passage yet. Add custom pictures on Find a picture.');
    }
    updateSingleUrl();
    drawPaper();
    drawPreview();
    drawBatch();
    if (state.built) announce('Built ' + state.built.name + ' (' + count(state.sentences.length, 'sentence') + ').');
  }
  var autoQrCtrl = null;
  function refreshSoon() { clearBuilt(); buildTimer = win.setTimeout(refreshFile, 300); }
  function saveFile() {
    if (!state.built) return;
    var url = state.fileUrl;
    var tempUrl = false;
    if (!url) { try { url = URL.createObjectURL(new Blob([state.built.html], { type: 'text/html' })); tempUrl = !!url; } catch (_) { url = ''; } }
    if (!url) { setText('file-problem', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return; }
    download(url, state.built.name);
    if (tempUrl) win.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
    state.unsaved = false;
    show('after-save', true);
    $('after-save').focus();
    scrollIntoViewRespectingMotion($('after-save'), { behavior: 'smooth', block: 'nearest' });
    announce('Saved ' + state.built.name + '.');
  }

  // ---------------------------------------------------------------------------
  // Reopen a read-along file (reuses unchanged sentence MP3/WAV clips!)
  // ---------------------------------------------------------------------------
  var reopenPending = null;
  function reopenNote(msg, page) {
    setText('reopen-line', msg);
    var link = $('reopen-page');
    if (link) {
      if (page && page.href) { link.setAttribute('href', page.href); link.textContent = 'Open ' + page.name; }
      link.hidden = !(page && page.href);
    }
    show('reopen-note', true);
    var box = $('reopen-note');
    if (box && typeof box.focus === 'function') box.focus();
  }
  function reopen(textOfFile, sourceName, rawBytes) {
    reopenPending = null;
    var verify = win.AlloPacketVerify;
    var reopenKit = win.AlloPacketReopen;
    var handoff = win.AlloPacketHandoff;
    if (!verify || typeof verify.readParts !== 'function' || typeof builder.readBack !== 'function') {
      reopenNote('This page could not read the file. Load the page again.');
      return false;
    }
    var bytes = rawBytes || (typeof win.TextEncoder === 'function' ? new win.TextEncoder().encode(String(textOfFile || '')).buffer : null);
    var fileName = String(sourceName || 'the file').slice(0, 120);
    var back = null;
    if (reopenKit && typeof reopenKit.readReadAlong === 'function') {
      var checked = reopenKit.readReadAlong(bytes || textOfFile, { verify: verify, builder: builder, codeName: builder.codeName });
      if (!checked.ok) {
        var pageHref = checked.page ? checked.page.href : '';
        if (pageHref && bytes) {
          reopenPending = {
            file: { name: fileName, bytes: bytes },
            href: pageHref,
            hash: pageHref === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file'),
          };
        }
        reopenNote(checked.why || 'This is not a read-along file made on this page.', checked.page);
        return false;
      }
      back = checked.readAlong;
    } else {
      var parts = verify.readParts(textOfFile);
      if (!parts || !parts.ok) {
        reopenNote(parts && parts.kind === 'results'
          ? 'This is a results file, not a read-along file. Add up results reads it.'
          : 'This is not a read-along file made on this page.');
        return false;
      }
      back = builder.readBack(parts);
      if (!back || !back.ok) {
        reopenNote('This file was not made on Make a read-along. Open it on the page that made it.');
        return false;
      }
    }
    cancelMic();
    cancelMake();
    $('f-title').value = back.title || '';
    $('f-text').value = back.text || '';
    if ($('f-page-mode')) $('f-page-mode').value = back.pageMode || 'auto';
    if ($('f-lang')) $('f-lang').value = back.lang || 'en';
    if ($('f-pos')) $('f-pos').checked = !!back.partsOfSpeech;
    if ($('f-pos-scheme')) $('f-pos-scheme').value = back.posScheme || 'default';
    if ($('f-pos-style')) $('f-pos-style').value = back.posStyle || 'underline';
    if ($('f-pos-extended')) $('f-pos-extended').checked = !!back.posExtended;
    if (back.posPalette && typeof back.posPalette === 'object') {
      if ($('f-pos-c-n') && back.posPalette.n) $('f-pos-c-n').value = back.posPalette.n;
      if ($('f-pos-c-v') && back.posPalette.v) $('f-pos-c-v').value = back.posPalette.v;
      if ($('f-pos-c-j') && back.posPalette.j) $('f-pos-c-j').value = back.posPalette.j;
      if ($('f-pos-c-a') && back.posPalette.a) $('f-pos-c-a').value = back.posPalette.a;
    }
    var dt = back.defaultTools && typeof back.defaultTools === 'object' ? back.defaultTools : null;
    if ($('f-def-focus')) $('f-def-focus').value = (dt && dt.focus != null) ? String(dt.focus) : '';
    if ($('f-def-font')) $('f-def-font').value = (dt && dt.font != null) ? String(dt.font) : '';
    if ($('f-def-spacing')) $('f-def-spacing').value = (dt && dt.spacing != null) ? String(dt.spacing) : '';
    if ($('f-def-colors')) $('f-def-colors').value = (dt && dt.colors != null) ? String(dt.colors) : '';
    state.questions = Array.isArray(back.questions) ? back.questions.slice(0, MAX_QUESTIONS) : [];
    state.nextQSeq = state.questions.reduce(function (mx, q) {
      var m = /(\d+)$/.exec(String((q && q.id) || ''));
      return m ? Math.max(mx, Number(m[1])) : mx;
    }, state.questions.length) + 1;
    state.questionClips = Object.create(null);
    if (back.questionClips && typeof back.questionClips === 'object') {
      Object.keys(back.questionClips).forEach(function (qp) {
        var qc = back.questionClips[qp];
        var qUri = typeof qc === 'string' ? qc : (qc && typeof qc === 'object' ? qc.uri : '');
        var qSrc = qc && typeof qc === 'object' && qc.source === 'teacher' ? 'teacher' : 'computer';
        if (typeof qUri === 'string' && qUri.length <= builder.MAX_CLIP_CHARS && AUDIO_CLIP_RE.test(qUri)) {
          state.questionClips[qp] = { uri: qUri, ms: 0, voice: back.voice || '', source: qSrc };
        }
      });
    }
    if ($('chk-help-mode')) $('chk-help-mode').value = (back.helpPlan && back.helpPlan.mode) ? back.helpPlan.mode : 'standard';
    if ($('chk-phase')) $('chk-phase').value = back.phase || '';
    if (state.questions.length && $('check-questions-panel')) $('check-questions-panel').open = true;
    drawQuestions();
    if ($('f-dict')) $('f-dict').checked = !!back.dictionary;
    if ($('f-dict-pics')) $('f-dict-pics').checked = !!back.pictures;
    if ($('f-simple-bar')) $('f-simple-bar').checked = !!back.simpleBar;
    if ($('f-echo-read')) $('f-echo-read').checked = !!back.echoRead;
    if ($('f-phrase-cues')) $('f-phrase-cues').checked = !!back.phraseCues;
    if ($('f-fluency-path')) $('f-fluency-path').checked = !!back.fluencyPath;
    if ($('f-gist-frame')) $('f-gist-frame').checked = !!back.gistPrompt;
    if ($('f-preview-words')) {
      $('f-preview-words').value = Array.isArray(back.previewWords) && back.previewWords.length
        ? back.previewWords.map(function (pw) { return pw.w + ' | ' + pw.d; }).join('\n')
        : '';
    }
    if ((back.gistPrompt || (Array.isArray(back.previewWords) && back.previewWords.length)) && $('fluency-comprehension-panel')) {
      $('fluency-comprehension-panel').open = true;
    }
    syncFluencySummary();
    if ($('f-student-mic')) $('f-student-mic').checked = !!back.studentMic;
    if ($('f-device-voice')) $('f-device-voice').checked = !!back.deviceVoice;
    if ($('ra-word-karaoke')) $('ra-word-karaoke').checked = !!back.wordKaraoke;
    state.stationMode = !!back.stationMode;
    state.homeLanguages = cleanHomeLanguages(back.homeLanguages);
    state.bilingualGlossary = cleanGlossaryObj(back.bilingualGlossary);
    if ((state.stationMode || state.homeLanguages.length || Object.keys(state.bilingualGlossary).length) && $('station-bilingual-fold')) $('station-bilingual-fold').open = true;
    syncStationBilingualUi();
    syncLangUi();
    if (back.voice && $('f-voice')) {
      var opts = $('f-voice').options || [];
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].value === back.voice) { $('f-voice').value = back.voice; break; }
      }
    }
    state.clips = Object.create(null);
    state.customSupports = [];
    state.supportClips = Object.create(null);
    state.glossaryClips = Object.create(null);
    clearDraftSupportPic();
    closeSupportPicPicker();
    state.hiddenPics = Object.create(null);
    state.previewPage = 0;
    Object.keys(back.clips || {}).forEach(function (k) {
      var restoredTimings = back.timings && Object.prototype.hasOwnProperty.call(back.timings, k) && Array.isArray(back.timings[k]) && back.timings[k].length ? back.timings[k].slice() : null;
      state.clips[k] = { uri: back.clips[k], ms: 0, voice: back.voice || '', source: (back.clipSources && back.clipSources[k]) || 'computer', timings: restoredTimings };
    });
    var customQuoteKeys = Object.create(null);
    (back.customSupports || []).forEach(function (sup, idx) {
      var restored = {
        id: sup.id || ('sup' + (idx + 1)),
        line: sup.line,
        quote: sup.quote || '',
        occ: sup.occ || 0,
        text: sup.text,
        imgUri: sup.imgUri || '',
        alt: sup.alt || '',
      };
      if (restored.quote) {
        var qk = String(restored.quote).toLowerCase().replace(/\s+/g, ' ').trim();
        if (qk) customQuoteKeys[qk] = true;
      }
      state.customSupports.push(restored);
      if (sup.audioUri) {
        state.supportClips[supportSpeechKey(restored)] = { uri: sup.audioUri, ms: 0, voice: back.voice || '', source: sup.audioSource || 'computer' };
      }
    });
    if (back.dictionary && back.glossaryAudio && typeof back.glossaryAudio === 'object') {
      Object.keys(back.glossaryAudio).forEach(function (gk) {
        if (!gk || customQuoteKeys[gk]) return;
        var ga = back.glossaryAudio[gk];
        var gaUri = typeof ga === 'string' ? ga : (ga && typeof ga === 'object' ? ga.uri : '');
        var gaSrc = ga && typeof ga === 'object' && ga.source === 'teacher' ? 'teacher' : 'computer';
        if (typeof gaUri === 'string' && gaUri.length <= builder.MAX_CLIP_CHARS && AUDIO_CLIP_RE.test(gaUri)) {
          state.glossaryClips[gk] = { uri: gaUri, ms: 0, voice: back.voice || '', source: gaSrc };
        }
      });
    }
    if ($('f-narrate-glossary')) $('f-narrate-glossary').checked = Boolean(back.dictionary && Object.keys(state.glossaryClips).length > 0);
    state.nextSupSeq = state.customSupports.reduce(function (mx, sup) {
      var m = /(\d+)$/.exec(String((sup && sup.id) || ''));
      return m ? Math.max(mx, Number(m[1])) : mx;
    }, state.customSupports.length) + 1;
    if (state.customSupports.length && $('custom-supports-panel')) $('custom-supports-panel').open = true;
    if ($('f-batch-names')) {
      $('f-batch-names').value = back.learner || '';
      if (back.learner && $('batch')) $('batch').open = true;
    }
    state.unsaved = false;
    syncLangUi();
    syncSupportCards();
    mountCopyPassageButton();
    readPassage();
    draw();
    if (isEnglish() && (useDict() || usePos()) && !(win.AlloVocabBank && typeof win.AlloVocabBank.ready === 'function' && win.AlloVocabBank.ready())) {
      ensureDictionary().then(function () { if (!$('line-rows')) return; draw(); refreshFile(); });
    }
    if (useDictPics()) {
      ensurePictures().then(function () { if (!$('f-text')) return; refreshFile(); });
    }
    refreshFile();
    reopenNote('Opened ' + (back.title || sourceName || 'the file') + '. ' + count(back.sentences.length, 'sentence') + ', '
      + count(back.recordings, 'existing recording') + ' kept. Unchanged sentences keep their recordings.');
    return true;
  }

  var pageStarted = false;
  var draftPictures = Object.create(null);
  var absentClips = Object.create(null);

  function setupReadAlongDraft() {
    var h = win.AlloPacketTeacherDrafts;
    if (!h) return;
    var fields = 'f-lang f-text f-title f-page-mode auto-advance-rec sup-quote sup-text chk-help-mode chk-phase chk-skill chk-prompt chk-kind chk-choices chk-answer chk-tf-answer chk-events chk-no-ai f-preview-words f-gist-frame f-fluency-path f-pos f-dict f-narrate-glossary f-dict-pics f-simple-bar f-echo-read ra-word-karaoke f-device-voice f-student-mic f-pos-scheme f-pos-style f-pos-extended f-pos-c-n f-pos-c-v f-pos-c-j f-pos-c-a f-def-focus f-def-font f-def-spacing f-def-colors print-syl print-bold print-dict print-supports f-glossary';
    var keys = 'questions draftQuestions nextQSeq nextSupSeq hiddenPics previewPage stationMode homeLanguages starterId draftSupAlt draftSupSet draftSupCredit';
    var groups = ['clips', 'supportClips', 'questionClips', 'glossaryClips'];
    h.mount({
      editor: 'read-along', fields: fields, picture: normalizeDraftImageUri,
      note: 'Your passage and recordings stay in this tab unless you save them in a file.',
      capture: function (media) {
        h.check(!state.rec && !state.making, 'Finish or stop recording before saving this draft.');
        var data = h.pick(state, keys);
        var rows = builder.splitPassage($('f-text').value);
        var words = new Set(($('f-text').value.toLowerCase().match(/[a-z]{3,}/g) || []));
        data.audio = [];
        data.pictures = [];
        data.supportLine = $('sup-line').value;
        data.questionPage = $('chk-page').value;
        data.voice = $('f-voice').value;
        data.evidence = Array.prototype.map.call(doc.querySelectorAll('[data-chk-evidence]:checked'), function (c) { return c.value; });
        data.pendingPicture = state.draftSupImg || state.draftPictureMissing
          ? media.add('picture', 'Unfinished note picture', state.draftSupImg) : null;
        var seen = new Set();
        function clip(group, key, name) {
          if (!key || seen.has(group + ':' + key)) return;
          seen.add(group + ':' + key);
          var obj = state[group][key];
          if (!obj && !absentClips[group + ':' + key]) return;
          data.audio.push({
            group: group, key: key, ref: media.add('recording', name, obj && obj.uri),
            details: obj ? h.pick(obj, 'source ms voice timings') : {}
          });
        }
        rows.forEach(function (row, i) { clip('clips', keyOf(row), 'Sentence ' + (i + 1)); });
        data.supports = state.customSupports.map(function (sup, i) {
          var copy = h.pick(sup, 'id line quote text occ alt imgSet imgCredit');
          copy.picture = sup.imgUri || sup.pictureMissing ? media.add('picture', 'Note ' + (i + 1) + ' picture', sup.imgUri) : null;
          clip('supportClips', supportSpeechKey(sup), 'Note ' + (i + 1));
          return copy;
        });
        state.questions.forEach(function (q, i) { clip('questionClips', q.prompt, 'Question ' + (i + 1)); });
        words.forEach(function (word) {
          clip('glossaryClips', word, 'Glossary · ' + word);
          var pic = draftPictures[word] || myPics[word];
          if (pic && !state.hiddenPics[word]) data.pictures.push({
            word: word, ref: media.add('picture', 'Word picture · ' + word, pic.uri),
            details: h.pick(pic, 'label set credit')
          });
        });
        return data;
      },
      validate: function (s, media) {
        if (!h.exact(s, keys + ' audio pictures supportLine questionPage voice evidence pendingPicture supports')
            || !Array.isArray(s.questions) || !Array.isArray(s.draftQuestions) || !Array.isArray(s.supports)
            || !Array.isArray(s.homeLanguages) || !Array.isArray(s.evidence) || !h.object(s.hiddenPics)
            || !Array.isArray(s.audio) || !Array.isArray(s.pictures)) return false;
        if (s.pendingPicture !== null) media.get(s.pendingPicture, 'picture');
        s.supports.forEach(function (sup) {
          h.check(h.object(sup) && Number.isInteger(sup.line) && typeof sup.text === 'string' && !('imgUri' in sup));
          if (sup.picture !== null) media.get(sup.picture, 'picture');
        });
        s.audio.forEach(function (clip) {
          h.check(groups.indexOf(clip.group) !== -1 && typeof clip.key === 'string' && h.object(clip.details));
          var uri = media.get(clip.ref, 'recording');
          h.check(!uri || (uri.length <= builder.MAX_CLIP_CHARS && AUDIO_CLIP_RE.test(uri)));
        });
        s.pictures.forEach(function (pic) {
          h.check(/^[a-z]{3,}$/.test(pic.word) && h.object(pic.details));
          media.get(pic.ref, 'picture');
        });
        return s.questions.every(function (q) { return h.object(q) && typeof q.prompt === 'string'; });
      },
      apply: function (data, media) {
        cancelMic();
        cancelMake();
        stopPreview();
        clearBuilt();
        clearDraftSupportPic();
        closeSupportPicPicker();
        Object.assign(state, h.pick(data, keys));
        state.bilingualGlossary = parseGlossaryText($('f-glossary').value);
        state.unsaved = true;
        if ($('f-batch-names')) $('f-batch-names').value = '';
        groups.forEach(function (name) { state[name] = Object.create(null); });
        absentClips = Object.create(null);
        data.audio.forEach(function (item) {
          var uri = media.get(item.ref, 'recording');
          if (uri) state[item.group][item.key] = Object.assign(h.pick(item.details, 'ms source voice timings'), { uri: uri });
          else absentClips[item.group + ':' + item.key] = true;
        });
        myPics = Object.create(null);
        draftPictures = Object.create(null);
        data.pictures.forEach(function (pic) {
          var uri = media.get(pic.ref, 'picture');
          draftPictures[pic.word] = Object.assign(h.pick(pic.details, 'label set credit'), { uri: uri });
        });
        state.customSupports = data.supports.map(function (sup) {
          var uri = sup.picture === null ? null : media.get(sup.picture, 'picture');
          return Object.assign(h.pick(sup, 'id line quote text occ alt imgSet imgCredit'), {
            imgUri: uri || '', pictureMissing: sup.picture !== null && !uri
          });
        });
        if (data.pendingPicture !== null) {
          var img = media.get(data.pendingPicture, 'picture');
          if (img) selectDraftSupportPic(img, data.draftSupAlt, data.draftSupSet, data.draftSupCredit);
          else state.draftPictureMissing = true;
        }
        syncLangUi();
        if (data.voice && Array.prototype.some.call($('f-voice').options, function (opt) { return opt.value === data.voice; })) $('f-voice').value = data.voice;
        if ($('f-starter-passage')) $('f-starter-passage').value = state.starterId;
        syncSupportCards();
        readPassage();
        draw();
        syncCheckKindUi();
        drawDraftQuestions();
        $('sup-line').value = data.supportLine;
        $('chk-page').value = data.questionPage;
        Array.prototype.forEach.call(doc.querySelectorAll('[data-chk-evidence]'), function (cb) { cb.checked = data.evidence.indexOf(cb.value) !== -1; });
        if ($('custom-supports-panel') && state.customSupports.length) $('custom-supports-panel').open = true;
        refreshFile();
      }
    });
  }

  function start() {
    if (pageStarted) return;
    pageStarted = true;
    if (!engine || !builder || !loader || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS[builder.ACTIVITY]) { show('no-parts', true); return; }
    setupReadAlongDraft();
    var timer = 0;
    $('f-text').addEventListener('input', function () {
      // 2026-11-23: a typed passage is work that can be lost: the leave warning is armed (Save a file clears it).
      if (String($('f-text').value || '').trim()) state.unsaved = true;
      updatePassageStats();
      cancelMic();
      if (state.making) { cancelMake(); setText('make-said', 'Stopped because the passage changed.'); }
      win.clearTimeout(timer);
      timer = win.setTimeout(function () {
        readPassage();
        draw();
        if (useDictPics() && win.AlloPacketMyWords) syncMyPictures().then(function () { refreshFile(); });
        else refreshSoon();
      }, 250);
    });
    $('f-title').addEventListener('input', function () {
      if (String($('f-title').value || '').trim() || String($('f-text').value || '').trim()) state.unsaved = true;
      refreshSoon();
    });
    if ($('f-page-mode')) $('f-page-mode').addEventListener('change', function () { state.unsaved = true; readPassage(); draw(); refreshFile(); announce('Changed page layout to ' + pageMode() + '.'); });
    if ($('f-lang')) $('f-lang').addEventListener('change', function () { state.unsaved = true; syncLangUi(); syncSupportCards(); updateSyllablePreview(state.sentences); updateReadability(state.sentences); draw(); refreshFile(); announce('Changed passage language to ' + passageLang() + '.'); });
    if ($('f-gloss-lang')) $('f-gloss-lang').addEventListener('change', function () { state.unsaved = true; syncSupportCards(); refreshFile(); });
    if ($('f-pos')) $('f-pos').addEventListener('change', function () {
      state.unsaved = true;
      syncPosCustomizerUi();
      syncSupportCards();
      if (usePos()) { ensureDictionary().then(function () { if (!$('f-text')) return; refreshFile(); }); }
      refreshFile();
    });
    if ($('f-pos-scheme')) $('f-pos-scheme').addEventListener('change', function () { state.unsaved = true; syncPosCustomizerUi(); refreshFile(); });
    if ($('f-pos-style')) $('f-pos-style').addEventListener('change', function () { state.unsaved = true; refreshFile(); });
    if ($('f-pos-extended')) $('f-pos-extended').addEventListener('change', function () { state.unsaved = true; refreshFile(); });
    ['f-pos-c-n', 'f-pos-c-v', 'f-pos-c-j', 'f-pos-c-a'].forEach(function (cid) {
      if ($(cid)) $(cid).addEventListener('input', function () { state.unsaved = true; refreshSoon(); });
      if ($(cid)) $(cid).addEventListener('change', function () { state.unsaved = true; refreshFile(); });
    });
    ['f-def-focus', 'f-def-font', 'f-def-spacing', 'f-def-colors'].forEach(function (did) {
      if ($(did)) $(did).addEventListener('change', function () { state.unsaved = true; refreshFile(); });
    });
    if ($('ra-preset-select')) $('ra-preset-select').addEventListener('change', function () {
      var val = this.value;
      if ($('ra-preset-delete')) $('ra-preset-delete').disabled = !val;
      if (!val) return;
      var found = loadLocalPresets().filter(function (p) { return p.name === val; })[0];
      if (found) {
        applyPresetData(found.data);
        setText('ra-preset-said', 'Applied preset "' + found.name + '".');
      }
    });
    if ($('ra-preset-save')) $('ra-preset-save').addEventListener('click', saveCurrentPreset);
    if ($('ra-preset-delete')) $('ra-preset-delete').addEventListener('click', deleteSelectedPreset);
    if ($('chk-kind')) $('chk-kind').addEventListener('change', syncCheckKindUi);
    if ($('chk-starter')) $('chk-starter').addEventListener('click', insertCheckStarter);
    if ($('chk-add')) $('chk-add').addEventListener('click', addCheckQuestionFromForm);
    if ($('chk-suggest')) $('chk-suggest').addEventListener('click', suggestCheckQuestions);
    if ($('chk-help-mode')) $('chk-help-mode').addEventListener('change', function () { state.unsaved = true; refreshFile(); announce(isReadAlongCheckMode() ? 'Switched to Check mode.' : 'Switched to Practice mode.'); });
    if ($('chk-phase')) $('chk-phase').addEventListener('input', function () { state.unsaved = true; refreshSoon(); });
    if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.mountPipeRowEditor === 'function') {
      if ($('chk-choices')) {
        chkChoicesEditor = win.AlloPacketHandoff.mountPipeRowEditor($('chk-choices'), {
          itemLabel: 'Choice',
          minRows: 0,
          maxRows: 4,
          emptyLabel: 'Add 2 to 4 choices',
          columns: [{ label: 'Answer choice', placeholder: 'e.g. To stay dry in the rain', wide: true }],
          defaultRow: '',
        });
      }
      if ($('chk-events')) {
        chkEventsEditor = win.AlloPacketHandoff.mountPipeRowEditor($('chk-events'), {
          itemLabel: 'Event',
          minRows: 0,
          maxRows: 4,
          emptyLabel: 'Add 3 to 4 events in order',
          columns: [{ label: 'Story event', placeholder: 'e.g. First, the fox found a trail', wide: true }],
          defaultRow: '',
        });
      }
    }
    syncCheckPageAndEvidence();
    if ($('f-dict')) $('f-dict').addEventListener('change', function () {
      state.unsaved = true;
      syncLangUi();
      syncSupportCards();
      if (isEnglish() && useDict()) { ensureDictionary().then(function () { if (!$('line-rows')) return; draw(); refreshFile(); }); }
      else { setText('dict-said', ''); draw(); refreshFile(); }
    });
    if ($('f-narrate-glossary')) $('f-narrate-glossary').addEventListener('change', function () {
      state.unsaved = true;
      syncSupportCards();
      if (useNarrateGlossary()) { ensureDictionary().then(function () { if (!$('line-rows')) return; draw(); refreshFile(); }); }
      else { draw(); refreshFile(); }
    });
    if ($('f-dict-pics')) $('f-dict-pics').addEventListener('change', function () {
      state.unsaved = true;
      syncSupportCards();
      if (useDictPics()) { ensurePictures().then(function () { if (!$('f-text')) return; refreshFile(); }); }
      else { setText('pics-said', ''); refreshFile(); }
    });
    if ($('f-simple-bar')) $('f-simple-bar').addEventListener('change', function () { state.unsaved = true; syncSupportCards(); refreshFile(); });
    if ($('f-echo-read')) $('f-echo-read').addEventListener('change', function () { state.unsaved = true; syncSupportCards(); refreshFile(); });
    if ($('preview-syl')) $('preview-syl').addEventListener('change', drawPreview);
    if ($('preview-page')) $('preview-page').addEventListener('change', function () {
      state.previewPage = Math.max(0, Math.floor(Number(this.value) || 0));
      drawPreview();
    });
    if ($('preview-card')) $('preview-card').addEventListener('click', function (ev) {
      var target = ev && ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!target) return;
      var hideK = target.getAttribute('data-pic-hide');
      if (hideK) {
        state.hiddenPics[hideK] = true;
        state.unsaved = true;
        refreshFile();
        return;
      }
      var repK = target.getAttribute('data-pic-replace');
      if (repK) {
        triggerReplacePicture(repK);
        return;
      }
      if (target.getAttribute('data-pic-restore-all')) {
        state.hiddenPics = Object.create(null);
        state.unsaved = true;
        refreshFile();
      }
    });
    if ($('f-student-mic')) $('f-student-mic').addEventListener('change', function () { state.unsaved = true; syncSupportCards(); refreshFile(); });
    if ($('f-device-voice')) $('f-device-voice').addEventListener('change', function () { state.unsaved = true; syncSupportCards(); refreshFile(); });
    if ($('ra-word-karaoke')) $('ra-word-karaoke').addEventListener('change', function () { state.unsaved = true; syncSupportCards(); refreshFile(); });
    $('get-voice').addEventListener('click', getVoice);
    if ($('f-voice')) $('f-voice').addEventListener('change', function () { syncVoiceUi(); draw(); });
    if ($('hear-sample')) $('hear-sample').addEventListener('click', hearSample);
    $('make-all').addEventListener('click', function () {
      if (useNarrateGlossary() && !(win.AlloVocabBank && typeof win.AlloVocabBank.ready === 'function' && win.AlloVocabBank.ready())) {
        ensureDictionary().then(function () { makeSome(needing(), 0, needingSupports(), needingGlossary()); });
        return;
      }
      makeSome(needing(), 0, needingSupports(), needingGlossary());
    });
    if ($('sup-add')) $('sup-add').addEventListener('click', addCustomSupportFromForm);
    if ($('sup-pic-offline')) $('sup-pic-offline').addEventListener('click', toggleSupportPicPicker);
    if ($('sup-pic-picker-close')) $('sup-pic-picker-close').addEventListener('click', function () {
      closeSupportPicPicker();
      if ($('sup-pic-offline')) $('sup-pic-offline').focus();
    });
    if ($('sup-pic-search')) {
      $('sup-pic-search').addEventListener('input', function () { searchOfflineSupportPics(this.value); });
      $('sup-pic-search').addEventListener('keydown', function (ev) {
        if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key === 'Escape') {
          ev.preventDefault();
          closeSupportPicPicker();
          if ($('sup-pic-offline')) $('sup-pic-offline').focus();
        }
      });
    }
    if ($('sup-pic-choose') && $('sup-pic-file')) {
      $('sup-pic-choose').addEventListener('click', function () { $('sup-pic-file').value = ''; $('sup-pic-file').click(); });
      $('sup-pic-file').addEventListener('change', function () {
        var file = this.files && this.files[0];
        this.value = '';
        if (!file) return;
        setText('sup-problem', '');
        var store = win.AlloPacketMyWords;
        var hasResizer = !!(store && typeof store.resizeToDataUri === 'function');
        var readUri = hasResizer
          ? Promise.resolve().then(function () { return store.resizeToDataUri(file); })
          : new Promise(function (resolve, reject) {
              if (typeof win.FileReader !== 'function') { reject(new Error('no reader')); return; }
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('read failed')); };
              r.readAsDataURL(file);
            });
        readUri.then(function (uri) {
          var cleanUri = normalizeDraftImageUri(uri);
          if (!cleanUri) {
            setText('sup-problem', 'Choose a smaller PNG, JPG, WebP, or SVG picture.');
            return;
          }
          state.draftSupImg = cleanUri;
          state.draftSupAlt = '';
          state.draftSupSet = 'teacher';
          state.draftSupCredit = '';
          if ($('sup-pic-preview')) { $('sup-pic-preview').src = cleanUri; $('sup-pic-preview').alt = 'Support picture'; $('sup-pic-preview').hidden = false; }
          if ($('sup-pic-credit')) { $('sup-pic-credit').textContent = ''; $('sup-pic-credit').hidden = true; }
          if ($('sup-pic-clear')) $('sup-pic-clear').hidden = false;
          closeSupportPicPicker();
        }, function () {
          setText('sup-problem', 'Could not read that picture file.');
        });
      });
    }
    if ($('sup-pic-clear')) $('sup-pic-clear').addEventListener('click', clearDraftSupportPic);
    $('stop').addEventListener('click', function () { if (state.stop) state.stop.abort(); });
    $('save').addEventListener('click', saveFile);
    if ($('print')) $('print').addEventListener('click', function () { drawPaper(); if (typeof win.print === 'function') win.print(); });
    if ($('preview-worksheet')) $('preview-worksheet').addEventListener('click', openReadAlongWorksheetPreview);
    if ($('download-worksheet')) $('download-worksheet').addEventListener('click', downloadWorksheet);
    if ($('preview-script')) $('preview-script').addEventListener('click', openReadAloudScriptPreview);
    if ($('download-script')) $('download-script').addEventListener('click', downloadReadAloudScript);
    if ($('download-docx')) $('download-docx').addEventListener('click', downloadReadAlongDocx);
    if ($('download-cornell')) $('download-cornell').addEventListener('click', function () { downloadReadAlongCornellHtml({ cvdPalette: state.cvdPalette }); });
    if ($('download-cornell-docx')) $('download-cornell-docx').addEventListener('click', function () { downloadReadAlongCornellDocx(); });
    if ($('download-talk-sheet')) $('download-talk-sheet').addEventListener('click', downloadTalkAboutItSheet);
    if ($('download-family-echo-slip')) $('download-family-echo-slip').addEventListener('click', function () {
      var btn = $('download-family-echo-slip');
      btn.disabled = true;
      var ensureFn = function () {
        if (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml === 'function') return Promise.resolve(win.AlloPacketFamilyNote);
        return new Promise(function (resolve, reject) {
          var s = doc.createElement('script');
          s.src = 'packets_family_note.js';
          s.async = true;
          s.onload = function () {
            if (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml === 'function') resolve(win.AlloPacketFamilyNote);
            else reject(new Error('Family note builder did not load.'));
          };
          s.onerror = function () { reject(new Error('Could not load packets_family_note.js')); };
          (doc.head || doc.body || doc.documentElement).appendChild(s);
        });
      };
      ensureFn().then(function (fnApi) {
        var title = String(($('f-title') && $('f-title').value) || 'Read-Along Fluency').trim();
        var sents = Array.isArray(state.sentences) ? state.sentences.slice(0, 4) : [];
        var items = sents.map(function (s, idx) {
          var raw = typeof s === 'string' ? s : String((s && s.text) || '');
          var cued = (RA && typeof RA.phraseCueText === 'function') ? RA.phraseCueText(raw) : raw;
          return { primary: 'Sentence ' + (idx + 1), secondary: cued };
        });
        var firstLang = (Array.isArray(state.homeLanguages) && state.homeLanguages[0]) || 'en';
        var html = fnApi.buildFamilyPracticeNoteHtml({
          title: title,
          studioLabel: 'AlloFlow Read-Along Fluency',
          homeLang: firstLang,
          literacySkill: 'phrase_fluency',
          items: items,
          stationBilingual: win.AlloPacketStationBilingual,
        });
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'read-along';
        var fname = slug + '__family-echo-slip.html';
        var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement('a');
        a.href = url; a.download = fname;
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
        setText('file-said', 'Downloaded ' + fname + ' (2-up zero-script Family Echo-Reading Slip).');
      }).catch(function (err) {
        setText('file-problem', 'Could not build Family Echo-Reading Slip: ' + String((err && err.message) || err));
      }).finally(function () { btn.disabled = false; });
    });
    if ($('download-fluency-bookmark')) $('download-fluency-bookmark').addEventListener('click', function () {
      var btn = $('download-fluency-bookmark');
      btn.disabled = true;
      var ensureDc = function () {
        if (win.AlloPacketLiteracyDeskCards && typeof win.AlloPacketLiteracyDeskCards.buildFluencyProsodyBookmarkHtml === 'function') return Promise.resolve(win.AlloPacketLiteracyDeskCards);
        return new Promise(function (resolve, reject) {
          var s = doc.createElement('script');
          s.src = 'packets_literacy_desk_cards.js';
          s.async = true;
          s.onload = function () {
            if (win.AlloPacketLiteracyDeskCards && typeof win.AlloPacketLiteracyDeskCards.buildFluencyProsodyBookmarkHtml === 'function') resolve(win.AlloPacketLiteracyDeskCards);
            else reject(new Error('Desk card builder did not load.'));
          };
          s.onerror = function () { reject(new Error('Could not load packets_literacy_desk_cards.js')); };
          (doc.head || doc.body || doc.documentElement).appendChild(s);
        });
      };
      ensureDc().then(function (dcApi) {
        var title = String(($('f-title') && $('f-title').value) || '').trim();
        var res = dcApi.buildFluencyProsodyBookmarkHtml({ focusPassage: title });
        var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement('a');
        a.href = url; a.download = res.fileName;
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
        setText('file-said', 'Downloaded ' + res.fileName + ' (3-up printable Fluency & Prosody Bookmarks).');
      }).catch(function (err) {
        setText('file-problem', 'Could not build Fluency Bookmarks: ' + String((err && err.message) || err));
      }).finally(function () { btn.disabled = false; });
    });
    if ($('f-preview-words')) $('f-preview-words').addEventListener('input', function () { state.unsaved = true; syncFluencySummary(); refreshSoon(); });
    if ($('f-gist-frame')) $('f-gist-frame').addEventListener('change', function () { state.unsaved = true; syncFluencySummary(); refreshFile(); });
    if ($('f-phrase-cues')) $('f-phrase-cues').addEventListener('change', function () { state.unsaved = true; syncFluencySummary(); refreshFile(); });
    if ($('f-fluency-path')) $('f-fluency-path').addEventListener('change', function () { state.unsaved = true; syncFluencySummary(); refreshFile(); });
    if ($('worksheet-audio')) $('worksheet-audio').addEventListener('click', openReadAlongAudioPlayer);
    if ($('download-bundle')) $('download-bundle').addEventListener('click', downloadClassroomBundle);
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () {
      state.stationMode = this.checked;
      if (this.parentNode) this.parentNode.classList.toggle('is-on', this.checked);
      state.unsaved = true;
      refreshFile();
    });
    if ($('f-glossary')) $('f-glossary').addEventListener('input', function () {
      state.bilingualGlossary = parseGlossaryText(this.value);
      state.unsaved = true;
      refreshFile();
    });
    if (!state.homeLanguages.length) {
      var sharedBiLang = readSharedUdlBilingualLang();
      if (sharedBiLang) state.homeLanguages = [sharedBiLang];
    }
    mountStationBilingualUi();
    if ($('print-syl')) $('print-syl').addEventListener('change', function () { syncSupportCards(); drawPaper(); });
    if ($('print-bold')) $('print-bold').addEventListener('change', function () { syncSupportCards(); drawPaper(); });
    if ($('print-dict')) $('print-dict').addEventListener('change', function () { syncSupportCards(); drawPaper(); });
    if ($('print-supports')) $('print-supports').addEventListener('change', function () { syncSupportCards(); drawPaper(); });
    if ($('passage-load') && $('passage-file')) {
      $('passage-load').addEventListener('click', function () { $('passage-file').value = ''; $('passage-file').click(); });
      $('passage-file').addEventListener('change', function () {
        var file = this.files && this.files[0];
        this.value = '';
        loadPassageFile(file);
      });
    }
    if ($('f-batch-names')) $('f-batch-names').addEventListener('input', function () {
      setText('batch-problem', '');
      if (state.baseHtml) updateSingleUrl();
      drawBatch();
    });
    if ($('batch-make')) $('batch-make').addEventListener('click', saveBatchZip);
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
    if (win.AlloPacketVerify && typeof win.AlloPacketVerify.readParts === 'function' && typeof win.FileReader === 'function') {
      show('reopen', true);
      var readReopenFile = function (file) {
        if (!file) return;
        if (!isFileWithinLimit(file, MAX_REOPEN_BYTES)) { reopenNote('This file is too large to be a read-along file made here.'); return; }
        var done = function (buf) {
          var text = typeof win.TextDecoder === 'function' ? new win.TextDecoder('utf-8').decode(buf) : '';
          reopen(text, file.name, buf);
        };
        if (typeof file.arrayBuffer === 'function') {
          file.arrayBuffer().then(done, function () { reopenNote('This browser could not read the file.'); });
        } else {
          var reader = new win.FileReader();
          reader.onload = function () { reopen(String(reader.result || ''), file.name); };
          reader.onerror = function () { reopenNote('This browser could not read the file.'); };
          reader.readAsText(file);
        }
      };
      if ($('reopen-choose') && $('reopen-file')) {
        $('reopen-choose').addEventListener('click', function () { $('reopen-file').value = ''; $('reopen-file').click(); });
        $('reopen-file').addEventListener('change', function () {
          var file = this.files && this.files[0];
          this.value = '';
          readReopenFile(file);
        });
      }
      if ($('reopen-close')) {
        $('reopen-close').addEventListener('click', function () {
          show('reopen-note', false);
          reopenPending = null;
          if ($('reopen-choose')) $('reopen-choose').focus();
        });
      }
      var dropHost = doc.querySelector('main') || doc.body;
      if (dropHost) {
        var hasFiles = function (e) {
          if (!e || !e.dataTransfer) return false;
          if (e.dataTransfer.files && e.dataTransfer.files.length) return true;
          return !!(e.dataTransfer.types && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0);
        };
        dropHost.addEventListener('dragover', function (e) { if (!hasFiles(e) || $('reopen').hidden) return; e.preventDefault(); $('reopen').classList.add('is-dropping'); });
        dropHost.addEventListener('dragleave', function (e) { if (!e.relatedTarget || !dropHost.contains(e.relatedTarget)) $('reopen').classList.remove('is-dropping'); });
        dropHost.addEventListener('drop', function (e) {
          $('reopen').classList.remove('is-dropping');
          if (classPassage) { e.preventDefault(); return; }
          if (!hasFiles(e) || $('reopen').hidden) return;
          var file = e.dataTransfer.files && e.dataTransfer.files[0];
          if (!file) return;
          e.preventDefault();
          readReopenFile(file);
        });
      }
      if ($('reopen-page')) {
        $('reopen-page').addEventListener('click', function (event) {
          var handoff = win.AlloPacketHandoff;
          if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
          event.preventDefault();
          var target = reopenPending;
          reopenPending = null;
          handoff.redirect(target.file, target.href, target.hash).catch(function () { $('reopen-page').click(); });
        });
      }
    }
    // The recordings exist only on this page: ask before they are lost.
    win.addEventListener('beforeunload', function (event) { cancelMic(); if (state.unsaved) { event.preventDefault(); event.returnValue = ''; } });
    win.addEventListener('pagehide', function () { cancelMic(); stopPreview(); });
    syncLangUi();
    syncPosCustomizerUi();
    syncCheckKindUi();
    renderPresetSelect('');
    drawQuestions();
    syncSupportCards();
    mountCopyPassageButton();
    readPassage();
    draw();
    drawBatch();
    ensureSrStatus();
    mountCvdPaletteToggle();
    if ($('class-voice-choice')) {
      $('class-voice-choice').addEventListener('keydown', function (ev) {
        var btns = $('class-voice-choice').querySelectorAll('button');
        if (!btns.length) return;
        var cur = Array.prototype.indexOf.call(btns, doc.activeElement);
        if (cur < 0) return;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
          ev.preventDefault();
          var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          if (btns[targetIdx] && typeof btns[targetIdx].focus === 'function') btns[targetIdx].focus();
        }
      });
    }
    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'Escape') {
        if (raScriptView && !raScriptView.hidden) return;
        var picker = $('sup-pic-picker');
        if (picker && !picker.hidden) {
          ev.preventDefault();
          closeSupportPicPicker();
          if ($('sup-pic-offline') && typeof $('sup-pic-offline').focus === 'function') $('sup-pic-offline').focus();
          announce('Closed support picture picker.');
          return;
        }
        var note = $('reopen-note');
        if (note && !note.hidden) {
          ev.preventDefault();
          show('reopen-note', false);
          reopenPending = null;
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
          announce('Closed file notice.');
          return;
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
    if ($('batch') && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.mountStep3AutoQrToggle === 'function') {
      autoQrCtrl = win.AlloPacketHandoff.mountStep3AutoQrToggle($('batch'), {
        onChange: function () { refreshFile(); },
      });
    }
    if (!takeClassPassage()) takeHanded();
  }

  // A class teacher only needs the voice and the sentence controls. The rest of
  // the maker stays available on a normal visit, with its own independent draft.
  var classPassage = null;
  function drawClassRecording() {
    var mic = classPassage.mic, busy = !!(state.making || state.rec || state.getting || state.sampling || classPassage.sending);
    var total = state.sentences.length;
    var recorded = state.sentences.filter(function (row) { return !!clipOf(row); }).length;
    var voice = $('voice-title').closest('section'), panel = $('make-title').closest('section');
    $('class-mic').setAttribute('aria-pressed', String(mic));
    $('class-computer').setAttribute('aria-pressed', String(!mic));
    $('class-mic').disabled = $('class-computer').disabled = busy;
    voice.hidden = mic;
    panel.hidden = !mic && !state.ready;
    setText('voice-title', state.ready ? 'Reading voice' : 'Get the reading voice');
    var voiceAvailable = !!voiceForPassage();
    show('hear-sample', voiceAvailable && state.ready);
    show('get-voice', voiceAvailable && !state.ready);
    show('get-voice-hint', (!state.ready && voiceAvailable) || isOfflineOnlySite());
    show('voice-hint', false);
    setText('make-title', mic ? 'Record each sentence' : (recorded === total ? 'Listen and check' : 'Make the recordings'));
    panel.querySelector('.sheet-intro').textContent = mic ?
      'Choose Record next to a sentence. Choose Stop when you finish.' :
      'Listen for words the voice may misread. You can record any sentence yourself.';
    panel.querySelector('.ra-rec-opt').hidden = !mic;
    show('make-all', !mic && recorded < total && !state.making);
    if (!mic && recorded < total) setText('make-all', recorded ? 'Make the remaining recordings' : 'Make recordings');
    panel.querySelectorAll('[data-record]').forEach(function (btn) { btn.hidden = !mic; });
    panel.querySelectorAll('[data-make]').forEach(function (btn) { btn.hidden = mic || !state.ready || !recorded; });
    if (!state.making && !state.rec) setText('make-said', recorded ? recorded + ' of ' + total + ' recorded.' : '');
    show('class-recording', recorded > 0);
    $('class-use').disabled = $('class-save').disabled = !recorded || busy;
  }
  function takeClassPassage() {
    if (!win.location || win.location.hash !== '#class-passage' || !$('class-recording')) return false;
    var key = 'packets-class-passage/1', draft, channel;
    try {
      var raw = win.sessionStorage.getItem(key);
      win.sessionStorage.removeItem(key);
      win.history.replaceState(null, '', win.location.href.split('#')[0]);
      draft = parseJsonHelper(raw, { throwOnError: true });
      if (!draft || !Number.isFinite(draft.at) || Math.abs(Date.now() - draft.at) > 120000 ||
          typeof draft.text !== 'string' || !draft.text.trim() || draft.text.length > builder.MAX_CHARS ||
          builder.sentenceCount(draft.text) > builder.MAX_SENTENCES ||
          !Array.from($('f-lang').options).some(function (o) { return o.value === draft.lang; })) throw Error();
    } catch (_) {
      show('reopen', true);
      reopenNote('Open Read-Along again from your class passage. The original lesson is still in the class tab.');
      return true;
    }
    try {
      if (/^[a-f0-9]{32}$/.test(draft.token)) channel = new win.BroadcastChannel('packets-reading-' + draft.token);
    } catch (_) {}
    $('f-text').value = draft.text;
    $('f-lang').value = draft.lang;
    classPassage = { sending: false, mic: !voiceForPassage() };
    syncLangUi();
    readPassage();
    $('main').classList.add('record-for-class');
    doc.title = 'Record for my class';
    doc.querySelector('main h1').textContent = 'Record for my class';
    doc.querySelector('.maker-tools').hidden = true;
    $('text-title').closest('section').hidden = true;
    $('file-title').closest('section').hidden = true;
    show('custom-supports-panel', false);
    show('check-questions-panel', false);
    show('class-passage', true);
    setText('class-passage-title', $('f-lang').selectedOptions[0].textContent.split(' (')[0] + ' · ' + count(state.sentences.length, 'sentence') + ' · View passage');
    setText('class-passage-text', draft.text);
    $('class-passage-text').lang = draft.lang;
    $('class-passage-text').tabIndex = 0;
    $('voice-title').closest('section').querySelector('.sheet-intro').hidden = true;
    show('class-voice-choice', !!voiceForPassage());
    $('class-computer').onclick = function () { classPassage.mic = false; draw(); };
    $('class-mic').onclick = function () { classPassage.mic = true; draw(); };
    show('class-use', !!channel);
    var fallback = 'Save an HTML copy, then choose Use a saved Read-Along in the class tab.';
    setText('class-recording-help', channel ?
      'Use in class adds the recordings to your lesson and closes this tab.' : fallback);
    $('class-save').onclick = function () {
      refreshFile();
      saveFile();
      setText('class-reply', !state.built || state.unsaved ? 'The copy could not be saved. Try again.' :
        'Keep this copy to use the recording again.');
    };
    if (channel) {
      var timer;
      function reply(message) {
        win.clearTimeout(timer);
        classPassage.sending = false;
        setText('class-reply', message);
        draw();
      }
      channel.onmessage = function (event) {
        if (!classPassage.sending || !event.data) return;
        if (!event.data.received) return reply(event.data.error || fallback);
        win.clearTimeout(timer);
        state.unsaved = false;
        channel.close();
        setText('class-reply', 'Recording added. Go back to your class tab to review it.');
        win.close();
      };
      win.addEventListener('pagehide', function () { channel.close(); });
      $('class-use').onclick = function () {
        if (state.making || state.rec || classPassage.sending) return;
        var audio = sentenceAudio();
        classPassage.sending = true;
        $('class-use').disabled = $('class-save').disabled = true;
        setText('class-reply', 'Adding the recording to the class lesson…');
        timer = win.setTimeout(function () { reply(fallback); }, 5000);
        try {
          channel.postMessage({ kind: 'recording', text: $('f-text').value, lang: passageLang(),
            voice: audio.voices.join(', '), clips: audio.clips, clipSources: audio.clipSources, timings: audio.timings });
        } catch (_) { reply(fallback); }
      };
    }
    draw();
    return true;
  }

  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', bilingualLang: '' };
    try {
      var ls = safeLocalStorage();
      var raw = ls && typeof ls.getItem === 'function' ? ls.getItem(SHARED_UDL_KEY) : null;
      if (!raw) return empty;
      var parsed = parseJsonHelper(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var ff = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var ps = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var rawLang = parsed.bilingualLang != null ? parsed.bilingualLang
        : (Array.isArray(parsed.homeLanguages) && parsed.homeLanguages.length ? parsed.homeLanguages[0] : '');
      var code = String(rawLang || '').trim().toLowerCase().slice(0, 8);
      if (code.indexOf('-') > 0) code = code.split('-')[0];
      return {
        fontFamily: (ff === 'arial' || ff === 'lexend' || ff === 'atkinson' || ff === 'opendyslexic' || ff === 'andika') ? ff : '',
        pageSize: (ps === 'a4' || ps === 'letter') ? ps : '',
        bilingualLang: SHARED_BI_LANGS.indexOf(code) >= 0 ? code : '',
      };
    } catch (_) {
      return empty;
    }
  }

  function readSharedUdlBilingualLang() {
    return readSharedUdlDefaults().bilingualLang;
  }

  function importCbmOrfDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'cbm_orf') return false;
    cancelMic();
    cancelMake();
    state.mode = 'practice';
    state.followupMode = 'repeated_reading';
    if (doc.body) doc.body.setAttribute('data-followup-mode', 'repeated-reading');
    var cleanTitle = typeof draft.title === 'string' && draft.title.trim()
      ? draft.title.replace(/\s+/g, ' ').trim().slice(0, 80)
      : 'ORF Repeated Reading Practice';
    if ($('f-title')) $('f-title').value = cleanTitle;
    if ($('f-student-mic')) $('f-student-mic').checked = true;
    if ($('f-page-mode')) $('f-page-mode').value = 'auto';
    if (typeof draft.lang === 'string' && $('f-lang')) {
      var cleanL = typeof builder.cleanLang === 'function' ? builder.cleanLang(draft.lang) : String(draft.lang).trim().toLowerCase();
      var langOpts = $('f-lang').options || [];
      for (var li = 0; li < langOpts.length; li++) {
        if (langOpts[li].value === cleanL) { $('f-lang').value = cleanL; break; }
      }
    }
    var hasText = typeof draft.text === 'string' && draft.text.trim().length > 0;
    if (hasText && $('f-text')) {
      $('f-text').value = draft.text.replace(/^\uFEFF/, '').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\r\n?/g, '\n').slice(0, builder.MAX_CHARS);
    }
    syncLangUi();
    syncSupportCards();
    mountCopyPassageButton();
    readPassage();
    draw();
    if (state.sentences.length) refreshFile();

    var studentCodes = [];
    if (Array.isArray(draft.studentCodes)) {
      draft.studentCodes.forEach(function (code) {
        var c = String(code || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (c && studentCodes.indexOf(c) < 0 && studentCodes.length < 40) studentCodes.push(c);
      });
    }
    if (studentCodes.length && $('f-batch-names')) {
      $('f-batch-names').value = studentCodes.join('\n');
      drawBatch();
    }
    var wcpmSummary = typeof draft.wcpmSummary === 'string' ? draft.wcpmSummary.replace(/\s+/g, ' ').trim().slice(0, 160) : '';
    var topMiscue = typeof draft.topMiscuePattern === 'string' ? draft.topMiscuePattern.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    var focusSummary = typeof draft.focusSummary === 'string' ? draft.focusSummary.replace(/\s+/g, ' ').trim().slice(0, 240) : '';
    var parts = ['ORF repeated-reading follow-up ready (Practice / Repeated Reading mode).'];
    if (studentCodes.length) parts.push('Students: ' + studentCodes.join(', ') + '.');
    if (wcpmSummary) parts.push('Reading rate: ' + wcpmSummary + (/[.!?]$/.test(wcpmSummary) ? '' : '.'));
    if (topMiscue) parts.push('Top miscue pattern: ' + topMiscue + (/[.!?]$/.test(topMiscue) ? '' : '.'));
    if (focusSummary) parts.push(focusSummary + (/[.!?]$/.test(focusSummary) ? '' : '.'));
    if (!hasText) parts.push('Paste or load a reading passage in step 1 to build the practice file.');
    show('reopen', true);
    if ($('reopen-line')) $('reopen-line').setAttribute('aria-live', 'polite');
    reopenNote(parts.join(' '));
    if (draft.openScript === true && state.sentences.length && !isReadAlongCheckMode() && !isReadAlongCheckMode(draft)) {
      openReadAloudScriptPreview();
    }
    return true;
  }

  function importDraft(draft) {
    if (!draft || typeof draft !== 'object') return false;
    if (draft.kind === 'cbm_orf') return importCbmOrfDraft(draft);
    if (draft.kind !== 'read_along') return false;
    var rawText = typeof draft.text === 'string'
      ? draft.text.replace(/^\uFEFF/, '').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\r\n?/g, '\n').slice(0, builder.MAX_CHARS)
      : '';
    if (!rawText.trim()) return false;
    cancelMic();
    cancelMake();
    if ($('f-title')) $('f-title').value = typeof draft.title === 'string' ? draft.title.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    if ($('f-text')) $('f-text').value = rawText;
    if (typeof draft.lang === 'string' && $('f-lang')) {
      var cleanL = typeof builder.cleanLang === 'function' ? builder.cleanLang(draft.lang) : String(draft.lang).trim().toLowerCase();
      var langOpts = $('f-lang').options || [];
      for (var li = 0; li < langOpts.length; li++) {
        if (langOpts[li].value === cleanL) { $('f-lang').value = cleanL; break; }
      }
    }
    state.clips = Object.create(null);
    state.customSupports = [];
    state.supportClips = Object.create(null);
    state.glossaryClips = Object.create(null);
    clearDraftSupportPic();
    closeSupportPicPicker();
    state.hiddenPics = Object.create(null);
    state.previewPage = 0;
    syncLangUi();
    readPassage();
    if (draft.clips && typeof draft.clips === 'object' && !Array.isArray(draft.clips)) {
      Object.keys(draft.clips).forEach(function (k) {
        if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var normKey = builder.clipKey(k);
        if (!normKey) return;
        var raw = draft.clips[k];
        var uri = typeof raw === 'string' ? raw : (raw && typeof raw === 'object' && typeof raw.uri === 'string' ? raw.uri : '');
        if (!uri || uri.length > builder.MAX_CLIP_CHARS || !AUDIO_CLIP_RE.test(uri)) return;
        var src = (raw && typeof raw === 'object' && raw.source === 'computer') ? 'computer' : 'teacher';
        state.clips[normKey] = { uri: uri, ms: 0, voice: '', source: src, timings: null };
      });
    }
    var supsIn = Array.isArray(draft.customSupports) ? draft.customSupports.slice(0, 120) : [];
    supsIn.forEach(function (sup) {
      if (!sup || typeof sup !== 'object' || Array.isArray(sup)) return;
      var sText = builder.clipKey(sup.text).slice(0, 360);
      if (!sText) return;
      var sQuote = builder.clipKey(sup.quote || '').slice(0, 80);
      var lineIdx = -1;
      if (sup.line != null && sup.line !== '') {
        var parsedLine = Math.floor(Number(sup.line));
        if (isFinite(parsedLine) && parsedLine >= 0 && parsedLine < state.sentences.length) lineIdx = parsedLine;
      }
      if (lineIdx < 0 && sQuote) {
        var needle = sQuote.toLowerCase();
        for (var si = 0; si < state.sentences.length; si++) {
          if (String(state.sentences[si].text || '').toLowerCase().indexOf(needle) >= 0) { lineIdx = si; break; }
        }
      }
      if (lineIdx < 0) lineIdx = 0;
      var imgUri = normalizeDraftImageUri(sup.imgUri);
      var restored = {
        id: 'sup' + (state.nextSupSeq++),
        line: lineIdx,
        quote: sQuote,
        occ: 0,
        text: sText,
        imgUri: imgUri,
        alt: builder.clipKey(sup.alt || sQuote || ('Note for sentence ' + (lineIdx + 1))).slice(0, 60),
      };
      state.customSupports.push(restored);
      if (typeof sup.audioUri === 'string' && sup.audioUri.length <= builder.MAX_CLIP_CHARS && AUDIO_CLIP_RE.test(sup.audioUri)) {
        var aSrc = sup.audioSource === 'computer' ? 'computer' : 'teacher';
        state.supportClips[supportSpeechKey(restored)] = { uri: sup.audioUri, ms: 0, voice: '', source: aSrc };
      }
    });
    if (state.customSupports.length && $('custom-supports-panel')) $('custom-supports-panel').open = true;
    var draftLangs = cleanHomeLanguages(draft.homeLanguages);
    if (draftLangs.length) state.homeLanguages = draftLangs;
    state.bilingualGlossary = cleanGlossaryObj(draft.bilingualGlossary);
    if (draftLangs.length || Object.keys(state.bilingualGlossary).length) {
      if ($('station-bilingual-fold')) $('station-bilingual-fold').open = true;
    }
    syncStationBilingualUi();
    var raCodes = (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.cleanStudentCodes === 'function')
      ? win.AlloPacketHandoff.cleanStudentCodes(draft.studentCodes) : [];
    if (raCodes.length && $('f-batch-names')) {
      $('f-batch-names').value = raCodes.join('\n');
      drawBatch();
    }
    state.unsaved = true;
    syncSupportCards();
    draw();
    refreshFile();
    show('reopen', true);
    reopenNote('Imported passage and supports from AlloFlow.' + (raCodes.length ? (' Students pre-filled in batch list: ' + raCodes.join(', ') + '.') : ''));
    if (draft.openScript === true && state.sentences.length && !isReadAlongCheckMode() && !isReadAlongCheckMode(draft)) {
      openReadAloudScriptPreview();
    }
    return true;
  }

  function takeHanded() {
    var handoff = win.AlloPacketHandoff;
    if (!win.location) return Promise.resolve(false);
    var hash = String(win.location.hash || '');
    var raHashParts = { kind: '', script: false };
    if (hash && hash.charAt(0) === '#') {
      hash.slice(1).split('&').forEach(function (seg) {
        var low = String(seg || '').trim().toLowerCase();
        if (low === 'check-mode') raHashParts.kind = 'check';
        else if (low === 'practice-mode' && raHashParts.kind !== 'check') raHashParts.kind = 'practice';
        else if (low === 'script=1') raHashParts.script = true;
      });
    }
    if (raHashParts.kind || raHashParts.script) {
      try { if (win.history && typeof win.history.replaceState === 'function') win.history.replaceState(null, '', win.location.href.split('#')[0]); } catch (_) {}
      var hmSel = $('chk-help-mode');
      if (hmSel && raHashParts.kind === 'check') {
        hmSel.value = 'check';
        try { hmSel.dispatchEvent(new win.Event('change', { bubbles: true })); } catch (_) {}
      } else if (hmSel && raHashParts.kind === 'practice' && hmSel.value === 'check') {
        hmSel.value = 'practice';
        try { hmSel.dispatchEvent(new win.Event('change', { bubbles: true })); } catch (_) {}
      }
      if (raHashParts.script && raHashParts.kind !== 'check' && state.sentences.length && !isReadAlongCheckMode()) {
        openReadAloudScriptPreview();
      }
      return Promise.resolve(true);
    }
    if (!handoff) return Promise.resolve(false);
    var draftHash = handoff.DRAFT_HASH || '#import-draft';
    if (hash === draftHash && typeof handoff.takeDraft === 'function') {
      try { if (win.history && typeof win.history.replaceState === 'function') win.history.replaceState(null, '', win.location.href.split('#')[0]); } catch (_) {}
      return handoff.takeDraft().then(function (draft) {
        if (!draft || typeof draft !== 'object' || (draft.kind !== 'read_along' && draft.kind !== 'cbm_orf')) {
          show('reopen', true);
          reopenNote('The draft from AlloFlow is not here any more. Copy and paste your passage into step 1.');
          return false;
        }
        return importDraft(draft);
      }, function () {
        show('reopen', true);
        reopenNote('This browser could not bring the draft over. Copy and paste your passage into step 1.');
        return false;
      });
    }
    if (typeof handoff.take !== 'function' || hash !== handoff.HASH) return Promise.resolve(false);
    try { if (win.history && typeof win.history.replaceState === 'function') win.history.replaceState(null, '', win.location.href.split('#')[0]); } catch (_) {}
    return handoff.take().then(function (file) {
      if (!file) { reopenNote('The file is not here any more. Choose it with Open a file I made.'); return false; }
      var text = typeof win.TextDecoder === 'function' ? new win.TextDecoder('utf-8').decode(file.bytes) : '';
      var wantHandedScript = file.openScript === true;
      return Promise.resolve(reopen(text, file.name, file.bytes)).then(function (res) {
        if (wantHandedScript && state.sentences.length && !isReadAlongCheckMode()) openReadAloudScriptPreview();
        return res;
      });
    }, function () { reopenNote('This browser could not hand the file over. Choose it with Open a file I made.'); return false; });
  }

  win.AlloReadAlongPrint = {
    buildReadAlongCornellHtml: buildReadAlongCornellHtml,
    buildReadAlongCornellPayload: buildReadAlongCornellPayload,
    downloadReadAlongCornellHtml: downloadReadAlongCornellHtml,
    downloadReadAlongCornellDocx: downloadReadAlongCornellDocx,
    buildReadAlongWorksheetHtml: buildReadAlongWorksheetHtml,
  };
  win.AlloReadAlongWorksheet = {
    buildReadAlongWorksheetHtml: buildReadAlongWorksheetHtml,
    buildReadAlongCornellHtml: buildReadAlongCornellHtml,
    downloadReadAlongCornellHtml: downloadReadAlongCornellHtml,
    downloadReadAlongCornellDocx: downloadReadAlongCornellDocx,
    currentReadAlongPreviewPayload: currentReadAlongPreviewPayload,
    buildReadAloudScriptHtml: buildReadAloudScriptHtml,
    currentReadAloudScriptOpts: currentReadAloudScriptOpts,
    openReadAloudScriptPreview: openReadAloudScriptPreview,
    downloadReadAlongDocx: downloadReadAlongDocx,
    buildReadAlongDocxPayload: buildReadAlongDocxPayload,
  };
  var STARTER_PASSAGES = [
    {
      id: 'ra_g12_garden_seed',
      label: 'Grades 1–2 · Narrative: The Garden Seed',
      title: 'The Garden Seed',
      lang: 'en',
      suggestedGlossary: {
        seed: { es: 'semilla', ar: '\u0628\u0630\u0631\u0629' },
        pot: { es: 'maceta', ar: '\u0623\u0635\u064a\u0635' },
        water: { es: 'agua', ar: '\u0645\u0627\u0621' },
        soil: { es: 'tierra', ar: '\u062a\u0631\u0628\u0629' },
        stem: { es: 'tallo', ar: '\u0633\u0627\u0642' },
        plant: { es: 'planta', ar: '\u0646\u0628\u0627\u062a' },
      },
      text: 'Sam put a small seed in a red pot. He gave the seed a cup of water and set the pot by the sunny glass door.\n\nEach day Sam checked the dark soil. On day five, a tiny green stem poked up into the light. Sam smiled and drew the little plant in his notebook.',
    },
    {
      id: 'ra_g23_rain_clouds',
      label: 'Grades 2–3 · Science: How Rain Clouds Form',
      title: 'How Rain Clouds Form',
      lang: 'en',
      suggestedGlossary: {
        sunlight: { es: 'luz del sol', ar: '\u0636\u0648\u0621 \u0627\u0644\u0634\u0645\u0633' },
        vapor: { es: 'vapor', ar: '\u0628\u062e\u0627\u0631' },
        evaporation: { es: 'evaporaci\u00f3n', ar: '\u062a\u0628\u062e\u0631' },
        droplets: { es: 'gotitas', ar: '\u0642\u0637\u064a\u0631\u0627\u062a' },
        clouds: { es: 'nubes', ar: '\u0633\u062d\u0628' },
        rain: { es: 'lluvia', ar: '\u0645\u0637\u0631' },
      },
      text: 'Warm sunlight heats water in lakes, rivers, and oceans. Tiny drops rise into the air as invisible water vapor. That step is called evaporation.\n\nHigh above the ground, the air grows much cooler. The water vapor cools down and gathers into tiny droplets around specks of dust to form clouds. When the droplets join together and become heavy, they fall back to Earth as rain or snow.',
    },
    {
      id: 'ra_g35_signals_sea',
      label: 'Grades 3–5 · History: Signals Across the Sea',
      title: 'Signals Across the Sea',
      lang: 'en',
      suggestedGlossary: {
        lighthouse: { es: 'faro', ar: '\u0645\u0646\u0627\u0631\u0629' },
        coastal: { es: 'costero', ar: '\u0633\u0627\u062d\u0644\u064a' },
        lenses: { es: 'lentes', ar: '\u0639\u062f\u0633\u0627\u062a' },
        beam: { es: 'haz de luz', ar: '\u0634\u0639\u0627\u0639' },
        fog: { es: 'niebla', ar: '\u0636\u0628\u0627\u0628' },
        landmarks: { es: 'puntos de referencia', ar: '\u0645\u0639\u0627\u0644\u0645' },
      },
      text: 'Long before radio maps or satellite signals, coastal lighthouses guided ships past hidden rocks at night. Keepers climbed narrow spiral stairs each evening to trim wicks, polish glass lenses, and keep a steady beam turning over the waves.\n\nEach lighthouse flashed its own timing pattern so captains could tell one rocky point from another in thick fog. Even today, many historic towers still stand along steep cliffs as landmarks of careful seamanship.',
    },
    {
      id: 'ra_g45_library_lantern',
      label: 'Grades 4–5 · Narrative: The Library Lantern',
      title: 'The Library Lantern',
      lang: 'en',
      suggestedGlossary: {
        storm: { es: 'tormenta', ar: '\u0639\u0627\u0635\u0641\u0629' },
        neighborhood: { es: 'vecindario', ar: '\u062d\u064a' },
        library: { es: 'biblioteca', ar: '\u0645\u0643\u062a\u0628\u0629' },
        lanterns: { es: 'linternas', ar: '\u0641\u0648\u0627\u0646\u064a\u0633' },
        adventure: { es: 'aventura', ar: '\u0645\u063a\u0627\u0645\u0631\u0629' },
        chapters: { es: 'cap\u00edtulos', ar: '\u0641\u0635\u0648\u0644' },
      },
      text: 'When a summer storm knocked out power across Maple Street, the neighborhood library grew quiet and dim. Instead of closing early, Ms. Alvarez carried three rechargeable lanterns to the reading tables.\n\nStudents gathered around the warm pool of light to share adventure chapters aloud. By the time the ceiling lamps flickered back on an hour later, nobody wanted to stop at the end of the page.',
    },
    {
      id: 'ra_g68_ocean_vents',
      label: 'Grades 6–8 · Science: Life Near Deep Ocean Vents',
      title: 'Life Near Deep Ocean Vents',
      lang: 'en',
      suggestedGlossary: {
        surface: { es: 'superficie', ar: '\u0633\u0637\u062d' },
        volcanic: { es: 'volc\u00e1nico', ar: '\u0628\u0631\u0643\u0627\u0646\u064a' },
        minerals: { es: 'minerales', ar: '\u0645\u0639\u0627\u062f\u0646' },
        photosynthesis: { es: 'fotos\u00edntesis', ar: '\u0627\u0644\u0628\u0646\u0627\u0621 \u0627\u0644\u0636\u0648\u0626\u064a' },
        bacteria: { es: 'bacterias', ar: '\u0628\u0643\u062a\u064a\u0631\u064a\u0627' },
        ecosystems: { es: 'ecosistemas', ar: '\u0623\u0646\u0638\u0645\u0629 \u0628\u064a\u0626\u064a\u0629' },
      },
      text: 'Miles beneath the sunlit surface of the ocean, cold water seeps through cracks in the volcanic seafloor and heats up near molten rock. Mineral-rich plumes shoot back out through tall chimney-like vents in total darkness.\n\nBecause sunlight never reaches these depths, plants cannot use photosynthesis. Instead, specialized bacteria convert chemical energy from dissolved minerals into food, supporting giant tube worms, pale crabs, and thriving deep-sea ecosystems.',
    },
    {
      id: 'ra_g68_town_budget',
      label: 'Grades 6–8 · Civics: How a Town Budget Works',
      title: 'How a Town Budget Works',
      lang: 'en',
      suggestedGlossary: {
        council: { es: 'concejo', ar: '\u0645\u062c\u0644\u0633' },
        revenue: { es: 'ingresos p\u00fablicos', ar: '\u0625\u064a\u0631\u0627\u062f\u0627\u062a' },
        residents: { es: 'residentes', ar: '\u0633\u0643\u0627\u0646' },
        priorities: { es: 'prioridades', ar: '\u0623\u0648\u0644\u0648\u064a\u0627\u062a' },
        budget: { es: 'presupuesto', ar: '\u0645\u064a\u0632\u0627\u0646\u064a\u0629' },
        resources: { es: 'recursos', ar: '\u0645\u0648\u0627\u0631\u062f' },
      },
      text: 'Every spring, local town council members hold open meetings to decide how to spend public revenue for the coming year. Residents speak during public comment to share priorities such as repairing sidewalks, keeping parks clean, or adding evening hours at the public library.\n\nBecause funds are limited, leaders must weigh trade-offs carefully before voting. Publishing the final budget lets every neighbor see how shared resources support daily community services.',
    },
    {
      id: 'ra_g912_hilo_bike_shop',
      label: 'Grades 9–12 · Hi-Lo: First Shift at the Bike Shop',
      title: 'First Shift at the Bike Shop',
      lang: 'en',
      suggestedGlossary: {
        shift: { es: 'turno', ar: '\u0645\u0646\u0627\u0648\u0628\u0629' },
        commuter: { es: 'viajero diario', ar: '\u0645\u062a\u0646\u0642\u0644 \u064a\u0648\u0645\u064a' },
        mechanic: { es: 'mec\u00e1nica', ar: '\u0645\u064a\u0643\u0627\u0646\u064a\u0643\u064a' },
        pressure: { es: 'presi\u00f3n', ar: '\u0636\u063a\u0637' },
        lever: { es: 'palanca', ar: '\u0631\u0627\u0641\u0639\u0629' },
        checklists: { es: 'listas de verificaci\u00f3n', ar: '\u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u062a\u062d\u0642\u0642' },
      },
      text: 'Jordan arrived ten minutes early for the first Saturday shift at Cedar Street Cycles. The repair rack already held three commuter bikes with flat tires and loose brake cables.\n\nElena, the lead mechanic, showed Jordan how to check tire pressure, inspect each rim for glass, and test every brake lever before returning a bike to its owner. By closing time, Jordan had logged five clean repairs and learned that steady checklists save both time and mistakes.',
    },
    {
      id: 'ra_es_jardin_escuela',
      label: 'Spanish (Español): El jardín de la escuela',
      title: 'El jardín de la escuela',
      lang: 'es',
      suggestedGlossary: {
        garden: { es: 'jard\u00edn', ar: '\u062d\u062f\u064a\u0642\u0629' },
        plants: { es: 'plantas', ar: '\u0646\u0628\u0627\u062a\u0627\u062a' },
        tomatoes: { es: 'tomates', ar: '\u0637\u0645\u0627\u0637\u0645' },
        leaves: { es: 'hojas', ar: '\u0623\u0648\u0631\u0627\u0642' },
        families: { es: 'familias', ar: '\u0639\u0627\u0626\u0644\u0627\u062a' },
        water: { es: 'agua', ar: '\u0645\u0627\u0621' },
      },
      text: 'Nuestra clase cuida un pequeño jardín detrás de la escuela. Cada martes regamos las plantas de tomate y revisamos si hay hojas nuevas.\n\nCuando salen los primeros tomates rojos, los compartimos con las familias y escribimos notas sobre cómo crecieron con sol y agua.',
    },
    {
      id: 'ra_k1_decodable_ship_shop',
      label: 'Grades K–1 · Decodable Digraphs: Chip at the Ship Shop',
      title: 'Chip at the Ship Shop',
      lang: 'en',
      suggestedGlossary: {
        ship: { es: 'barco', ar: '\u0633\u0641\u064a\u0646\u0629' },
        shop: { es: 'tienda', ar: '\u0645\u062a\u062c\u0631' },
        shell: { es: 'concha', ar: '\u0635\u062f\u0641\u0629' },
        dish: { es: 'plato', ar: '\u0637\u0628\u0642' },
        path: { es: 'camino', ar: '\u0645\u0633\u0627\u0631' },
      },
      text: 'Chip ran down the path to the ship shop by the dock. He saw a red ship and a shiny shell on the top shelf.\n\nBeth put the shell in a small dish for Chip. Chip said thanks and went back up the path with a big grin.',
    },
    {
      id: 'ra_g23_vowel_teams_rain',
      label: 'Grades 2–3 · Vowel Teams Fluency: Rain on the Boat Trail',
      title: 'Rain on the Boat Trail',
      lang: 'en',
      suggestedGlossary: {
        rain: { es: 'lluvia', ar: '\u0645\u0637\u0631' },
        trail: { es: 'sendero', ar: '\u0645\u0633\u0627\u0631' },
        boat: { es: 'bote', ar: '\u0642\u0627\u0631\u0628' },
        coast: { es: 'costa', ar: '\u0633\u0627\u062d\u0644' },
        rainbow: { es: 'arco\u00edris', ar: '\u0642\u0648\u0633 \u0642\u0632\u062d' },
      },
      text: 'Gray clouds drifted over the coast as soft rain began to tap on our green raincoats. We walked along the muddy trail and waited under a tall oak tree beside the wooden boat.\n\nTen minutes later, bright sunbeams broke through the mist. A wide rainbow curved above the bay while two small frogs hopped across the wet stones.',
    },
    {
      id: 'ra_g23_science_bees',
      label: 'Grades 2–3 · Informational Science: How Honeybees Share a Map',
      title: 'How Honeybees Share a Map',
      lang: 'en',
      suggestedGlossary: {
        nectar: { es: 'n\u00e9ctar', ar: '\u0631\u062d\u064a\u0642' },
        hive: { es: 'colmena', ar: '\u062e\u0644\u064a\u0629 \u0646\u062d\u0644' },
        pollen: { es: 'polen', ar: '\u062d\u0628\u0648\u0628 \u0627\u0644\u0644\u0642\u0627\u062d' },
        direction: { es: 'direcci\u00f3n', ar: '\u0627\u062a\u062c\u0627\u0647' },
        distance: { es: 'distancia', ar: '\u0645\u0633\u0627\u0641\u0629' },
      },
      text: 'When a scout honeybee discovers a meadow full of sweet nectar, she flies straight back to the hive to tell the other workers. Instead of using words, she moves in a careful figure-eight pattern called a waggle dance.\n\nThe angle of her dance points toward the exact direction of the flowers, and the length of her waggle signals the distance. Soon, dozens of bees fly out together to gather pollen and nectar.',
    },
    {
      id: 'ra_g45_science_volcanoes',
      label: 'Grades 4–5 · Science & Cognates: Inside an Active Volcano',
      title: 'Inside an Active Volcano',
      lang: 'en',
      suggestedGlossary: {
        volcano: { es: 'volc\u00e1n', ar: '\u0628\u0631\u0643\u00e1\u0646' },
        energy: { es: 'energ\u00eda', ar: '\u0637\u0627\u0642\u0629' },
        pressure: { es: 'presi\u00f3n', ar: '\u0636\u063a\u0637' },
        observe: { es: 'observar', ar: '\u064a\u0644\u0627\u062d\u0638' },
        evidence: { es: 'evidencia', ar: '\u062f\u0644\u064a\u0644' },
      },
      text: 'Deep beneath Earth’s solid crust, intense heat melts rock into glowing liquid magma. As gases expand inside underground chambers, pressure builds slowly until energy pushes magma upward through cracks in the surface.\n\nScientists observe small earthquakes, rising steam, and temperature changes around every active volcano. By analyzing this evidence early, geologists help nearby communities stay informed and prepared.',
    },
    {
      id: 'ra_g45_civics_bridges',
      label: 'Grades 4–5 · Informational: How Bridges Hold Heavy Loads',
      title: 'How Bridges Hold Heavy Loads',
      lang: 'en',
      suggestedGlossary: {
        structure: { es: 'estructura', ar: '\u0647\u064a\u0643\u0644' },
        engineer: { es: 'ingeniero', ar: '\u0645\u0647\u0646\u062f\u0633' },
        balance: { es: 'equilibrio', ar: '\u062a\u0648\u0627\u0632\u0646' },
        material: { es: 'material', ar: '\u0645\u0627\u062f\u0629' },
        support: { es: 'soporte', ar: '\u062f\u0639\u0645' },
      },
      text: 'Every bridge must safely carry the combined weight of cars, trains, wind, and its own steel or concrete structure. Engineers study how pushing and pulling forces move through arches, beams, and strong triangular frames.\n\nBy spreading heavy loads evenly into deep stone or steel supports, a well-designed bridge stays in balance across wide rivers and busy valleys for decades.',
    },
  ];

  function populateStarterPassages() {
    var sel = $('f-starter-passage');
    if (!sel) return;
    sel.textContent = '';
    var first = el('option', '', 'Start from a ready passage...');
    first.value = '';
    sel.appendChild(first);
    STARTER_PASSAGES.forEach(function (st) {
      var wc = String(st.text || '').trim().split(/\s+/).filter(Boolean).length;
      var opt = el('option', '', st.label + (wc ? (' (' + wc + ' words)') : ''));
      opt.value = st.id;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function () {
      var id = sel.value;
      if (!id) return;
      var picked = null;
      for (var i = 0; i < STARTER_PASSAGES.length; i++) {
        if (STARTER_PASSAGES[i].id === id) { picked = STARTER_PASSAGES[i]; break; }
      }
      if (!picked) return;
      cancelMic();
      cancelMake();
      if ($('f-title')) $('f-title').value = picked.title;
      if ($('f-text')) $('f-text').value = picked.text;
      if ($('f-lang') && picked.lang) {
        $('f-lang').value = picked.lang;
        $('f-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
      }
      state.starterId = picked.id;
      state.unsaved = true;
      readPassage();
      draw();
      if (useDictPics() && win.AlloPacketMyWords) syncMyPictures().then(function () { refreshFile(); });
      refreshFile();
      setText('passage-problem', '');
      sel.value = '';
    });
    mountRaQuickRecipes(sel);
  }

  function mountRaQuickRecipes(sel) {
    var step1 = doc.querySelector('section.sheet[aria-labelledby="text-title"]');
    if (!step1 || $('ra-quick-recipes') || !sel) return;
    var anchor = step1.querySelector('.field');
    var RA_RECIPES = [
      { id: 'g12-story', starterId: 'ra_g12_garden_seed', label: 'Gr 1–2 Short Story Read-Along', sub: 'The Garden Seed · English, sentence highlighting' },
      { id: 'g34-science', starterId: 'ra_g23_rain_clouds', label: 'Gr 3–4 Science Passage + Comprehension', sub: 'How Rain Clouds Form · ready for check questions' },
      { id: 'g56-info', starterId: 'ra_g68_ocean_vents', label: 'Gr 5–6 Informational Passage + Vocabulary', sub: 'Life Near Deep Ocean Vents · academic words' },
      { id: 'el-highlight', starterId: 'ra_es_jardin_escuela', label: 'EL Read-Along with Sentence Highlighting', sub: 'El jardín de la escuela · Español + glossary' },
    ];
    var wrap = el('div', 'ra-quick-recipes');
    wrap.id = 'ra-quick-recipes';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Quick-start classroom recipes');
    var head = el('span', 'ra-quick-recipes-head', 'Quick-start classroom recipes');
    var grid = el('div', 'ra-quick-recipes-grid');
    var status = el('p', 'hint ra-quick-recipes-status');
    status.id = 'ra-quick-recipes-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    var btns = [];
    RA_RECIPES.forEach(function (rec) {
      var exists = STARTER_PASSAGES.some(function (st) { return st.id === rec.starterId; });
      if (!exists) return;
      var btn = el('button', 'ra-quick-btn');
      btn.type = 'button';
      btn.setAttribute('data-ra-recipe', rec.id);
      btn.setAttribute('data-cvd-cue', rec.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.appendChild(el('strong', 'ra-quick-btn-title', rec.label));
      btn.appendChild(el('span', 'ra-quick-btn-sub', rec.sub));
      btn.addEventListener('click', function () {
        sel.value = rec.starterId;
        sel.dispatchEvent(new win.Event('change', { bubbles: true }));
        if ($('f-page-mode')) {
          $('f-page-mode').value = 'auto';
          $('f-page-mode').dispatchEvent(new win.Event('change', { bubbles: true }));
        }
        btns.forEach(function (other) {
          other.setAttribute('aria-pressed', String(other === btn));
        });
        status.textContent = 'Loaded recipe: ' + rec.label + '. Adjust the passage, add voice, or save your file below.';
        announce('Loaded recipe: ' + rec.label + '.');
      });
      btns.push(btn);
      grid.appendChild(btn);
    });
    if (!btns.length) return;
    grid.addEventListener('keydown', function (ev) {
      var cur = btns.indexOf(doc.activeElement);
      if (cur < 0) return;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
        ev.preventDefault();
        var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        if (btns[nextIdx] && typeof btns[nextIdx].focus === 'function') btns[nextIdx].focus();
      }
    });
    wrap.appendChild(head);
    wrap.appendChild(grid);
    wrap.appendChild(status);
    if (anchor) step1.insertBefore(wrap, anchor);
    else step1.appendChild(wrap);
  }

  var RA_FROM_MAP = {
    console: { label: 'District Console', href: 'packets-district-console.html' },
    'district-console': { label: 'District Console', href: 'packets-district-console.html' },
    'week-planner': { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    week: { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    'lesson-block': { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    block: { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    results: { label: 'Add up results', href: 'packets-results.html' },
    progress: { label: 'My Reading & Math Progress', href: 'packets-my-progress.html' },
    alloflow: { label: 'AlloFlow', href: 'packets.html' },
  };

  function applyReadAlongHash() {
    var raw = (win.location && win.location.hash) ? String(win.location.hash) : '';
    if (!raw || raw.charAt(0) !== '#' || raw === '#import-draft' || raw === '#open-file' || raw === '#class-passage') return false;
    var parts = Object.create(null);
    raw.slice(1).split('&').forEach(function (seg) {
      var eq = seg.indexOf('=');
      if (eq <= 0) return;
      var k = seg.slice(0, eq).trim().toLowerCase();
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var v = seg.slice(eq + 1);
      try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (_) {}
      parts[k] = v;
    });
    var passage = String(parts.passage || parts.text || '').trim();
    var learnersRaw = String(parts.learners || parts.learner || '').trim();
    var wordsRaw = String(parts.words || '').trim();
    var fromKey = String(parts.from || '').trim().toLowerCase().slice(0, 40);
    var carriedLearners = [];
    if (learnersRaw) {
      var seenL = Object.create(null);
      learnersRaw.split(/[\r\n,;]+/).forEach(function (tok) {
        var clean = String(tok || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (!clean || /^smallgroup$/i.test(clean) || seenL[clean.toLowerCase()] || carriedLearners.length >= 40) return;
        seenL[clean.toLowerCase()] = true;
        carriedLearners.push(clean);
      });
      if (carriedLearners.length && $('f-batch-names')) {
        $('f-batch-names').value = carriedLearners.join('\n');
        if ($('batch')) $('batch').open = true;
      }
    }
    var carriedWords = [];
    if (wordsRaw) {
      var seenW = Object.create(null);
      wordsRaw.split(/[\r\n,;]+/).forEach(function (tok) {
        var cw = String(tok || '').replace(/[^A-Za-z0-9' -]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
        if (!cw || seenW[cw.toLowerCase()] || carriedWords.length >= 16) return;
        seenW[cw.toLowerCase()] = true;
        carriedWords.push(cw);
      });
    }
    var hasAny = !!(passage || carriedLearners.length || carriedWords.length || fromKey || parts.title || parts.lang);
    if (!hasAny) return false;
    if (passage) {
      if ($('f-title') && parts.title) $('f-title').value = String(parts.title).trim().slice(0, 120);
      if ($('f-text')) $('f-text').value = passage.slice(0, 12000);
      if ($('f-lang') && parts.lang) {
        var cleanL = String(parts.lang).trim().toLowerCase().slice(0, 12);
        var optExists = Array.prototype.some.call($('f-lang').options || [], function (o) { return o.value === cleanL; });
        if (optExists) {
          $('f-lang').value = cleanL;
          $('f-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
        }
      }
      state.unsaved = true;
      readPassage();
      draw();
      refreshFile();
      if ($('ra-quick-recipes-status')) {
        $('ra-quick-recipes-status').textContent = fromKey === 'alloflow'
          ? 'Loaded passage from AlloFlow. Add voice recordings or download your offline Read-Along file below.'
          : 'Loaded passage from link. Add voice recordings or download your offline Read-Along file below.';
      }
    }
    if (fromKey || carriedLearners.length || carriedWords.length) {
      var fromCtx = Object.prototype.hasOwnProperty.call(RA_FROM_MAP, fromKey) ? RA_FROM_MAP[fromKey] : null;
      var step1 = $('step-1');
      if (step1) {
        var banner = $('ra-handoff-banner');
        if (!banner) {
          banner = doc.createElement('div');
          banner.className = 'note';
          banner.id = 'ra-handoff-banner';
          banner.setAttribute('data-handoff-banner', '');
          banner.setAttribute('role', 'status');
          banner.setAttribute('aria-live', 'polite');
          var anc = $('step-1-title');
          if (anc && anc.parentNode === step1 && anc.nextSibling) step1.insertBefore(banner, anc.nextSibling);
          else step1.appendChild(banner);
        }
        banner.textContent = '';
        var msg = [];
        if (fromCtx) msg.push('Launched from ' + fromCtx.label + (carriedLearners.length ? (' for ' + carriedLearners.join(', ')) : '') + '.');
        else if (carriedLearners.length) msg.push('Loaded code name' + (carriedLearners.length === 1 ? '' : 's') + ': ' + carriedLearners.join(', ') + '.');
        if (carriedWords.length) msg.push('Focus words: ' + carriedWords.join(', ') + '.');
        if (msg.length) {
          var p = doc.createElement('p');
          p.textContent = msg.join(' ');
          banner.appendChild(p);
        }
        if (fromCtx) {
          var row = doc.createElement('div');
          row.className = 'actions';
          var link = doc.createElement('a');
          link.className = 'btn btn-small';
          link.href = fromCtx.href;
          link.setAttribute('data-return-context-link', fromKey);
          link.textContent = 'Return to ' + fromCtx.label;
          row.appendChild(link);
          banner.appendChild(row);
        }
        banner.hidden = false;
      }
    }
    try { if (win.history && typeof win.history.replaceState === 'function') win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
    return true;
  }

  win.AlloPacketReadAlongPage = { state: state, starterPassages: function () { return STARTER_PASSAGES.slice(); }, reopen: reopen, importDraft: importDraft, takeHanded: takeHanded, applyReadAlongHash: applyReadAlongHash, currentReadAlongPreviewPayload: currentReadAlongPreviewPayload, downloadReadAlongDocx: downloadReadAlongDocx };
  function wireForget() {
    var btn = $('forget');
    if (!btn) return;
    btn.addEventListener('click', function () {
      try { var ls = safeLocalStorage(); if (ls && typeof ls.removeItem === 'function') ls.removeItem(PRESET_KEY); } catch (_) {}
      if ($('forget-said')) $('forget-said').textContent = 'Saved support presets cleared from this browser.';
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { start(); populateStarterPassages(); applyReadAlongHash(); wireForget(); }); else { start(); populateStarterPassages(); applyReadAlongHash(); wireForget(); }
})();
