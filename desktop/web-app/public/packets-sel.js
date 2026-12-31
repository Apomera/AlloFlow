// Educator maker controller for packets-sel.html (First-Then Checklist, Focus Timer, Calm-Down Cards, UDL Reflection).
// Everything runs in this browser tab. Zero network, zero cookies, zero markup strings.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-sel/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;

  var $ = function (id) { return document.getElementById(id); };
  var builder = null;
  var loader = null;
  var bilingualMod = null;
  var verifyCore = null;
  var step = 1;
  var built = null;
  var previewSession = null;
  var previewUrl = '';
  var state = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function setText(id, text) {
    var node = $(id);
    if (node) node.textContent = text == null ? '' : String(text);
  }

  function announce(msg) {
    setText('live-status', '');
    setTimeout(function () { setText('live-status', msg); }, 25);
  }

  function fileSize(bytes) {
    if (!(bytes > 0)) return '0 KB';
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function splitLines(text) {
    return String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function splitComma(text) {
    return String(text || '').split(/[,\r\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function formatChunkSteps(steps) {
    return (Array.isArray(steps) ? steps : []).map(function (st) {
      if (typeof st === 'string') return st;
      var txt = String((st && st.text) || '').trim();
      var mins = Math.max(0, Math.min(60, Math.round(Number(st && st.minutes) || 0)));
      if (!txt) return '';
      return mins > 0 ? (txt + ' | ' + mins + ' min') : txt;
    }).filter(Boolean).join('\n');
  }

  function parseChunkSteps(text) {
    return splitLines(text).slice(0, 10).map(function (line) {
      var parts = line.split('|').map(function (s) { return s.trim(); });
      var txt = parts[0] || '';
      if (!txt) return null;
      var mins = 0;
      if (parts[1]) {
        var m = /(\d+)/.exec(parts[1]);
        if (m) mins = Math.max(0, Math.min(60, Number(m[1])));
      }
      return { text: txt, minutes: mins };
    }).filter(Boolean);
  }

  function parseGlossaryText(text) {
    var out = {};
    splitLines(text).slice(0, 60).forEach(function (line) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var term = parts[0];
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var entry = {};
      parts.slice(1).forEach(function (seg) {
        var m = /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)\s*:\s*(.+)$/i.exec(seg);
        if (m) entry[m[1].toLowerCase()] = m[2].trim();
      });
      if (Object.keys(entry).length) out[term] = entry;
    });
    return out;
  }

  function formatGlossaryText(glossary) {
    if (!glossary || typeof glossary !== 'object') return '';
    return Object.keys(glossary).map(function (term) {
      var map = glossary[term] || {};
      var pairs = Object.keys(map).map(function (code) { return code + ':' + map[code]; });
      return pairs.length ? (term + ' | ' + pairs.join(' | ')) : '';
    }).filter(Boolean).join('\n');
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

  // Symbol Studio Quick Board / Strategy starter packs live in packet_sel_builder.js (single source of truth).
  function getQuickBoards() {
    return (builder && typeof builder.quickBoards === 'function') ? builder.quickBoards() : [];
  }

  function findQuickBoard(id) {
    var list = getQuickBoards();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function defaultState() {
    var ft = builder.defaultStarterFor('sel_first_then').items[0];
    var ck = builder.defaultStarterFor('sel_task_chunks').items[0];
    var tm = builder.defaultStarterFor('sel_focus_timer').items[0];
    var cm = builder.defaultStarterFor('sel_calm_toolkit').items[0];
    var ur = builder.defaultStarterFor('sel_udl_reflect').items[0];
    var mix = builder.findStarter('sel_daily_toolkit_mix');
    return {
      starterId: mix.id,
      activity: 'mixed',
      title: mix.title,
      mixedTools: ['sel_first_then', 'sel_focus_timer', 'sel_calm_toolkit', 'sel_udl_reflect'],
      wsFont: 'arial',
      wsPageSize: 'letter',
      firstThen: {
        firstLabel: ft.firstLabel,
        thenLabel: ft.thenLabel,
        stepsText: ft.steps.join('\n'),
      },
      chunks: {
        taskTitle: ck.taskTitle || 'Independent Assignment Plan',
        prompt: ck.prompt || '',
        defaultFocusOnly: !!ck.defaultFocusOnly,
        stepsText: formatChunkSteps(ck.steps),
      },
      timer: {
        focusMinutes: tm.focusMinutes,
        breakMinutes: tm.breakMinutes,
        ringOnDone: tm.ringOnDone !== false,
        prompt: tm.prompt,
      },
      calm: {
        prompt: cm.prompt,
        breakMinutes: cm.breakMinutes,
        breakCardTitle: cm.breakCardTitle,
        breakCardText: cm.breakCardText || '',
        bodyCues: null,
      },
      reflect: {
        goalQuestion: ur.goalQuestion,
        nextQuestion: ur.nextQuestion,
        supportsText: ur.supportOptions.map(function (s) { return s.label; }).join(', '),
      },
      homeLanguages: [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
    };
  }

  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var ls = typeof window !== 'undefined' ? window.localStorage : (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!ls || typeof ls.getItem !== 'function') return empty;
      var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, SHARED_UDL_KEY, null) : ls.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: '',
        bilingualLang: /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : '',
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
      var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, STORE_KEY, null) : localStorage.getItem(STORE_KEY);
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed || typeof parsed !== 'object') return base;
      if (parsed.activity === 'mixed' || builder.ACTIVITIES.indexOf(parsed.activity) >= 0) base.activity = parsed.activity;
      if (typeof parsed.starterId === 'string') base.starterId = parsed.starterId;
      if (typeof parsed.title === 'string' && parsed.title.trim()) base.title = parsed.title;
      if (Array.isArray(parsed.mixedTools)) {
        var valid = parsed.mixedTools.filter(function (a) { return builder.ACTIVITIES.indexOf(a) >= 0; });
        if (valid.length >= 2) base.mixedTools = valid;
      }
      if (parsed.firstThen && typeof parsed.firstThen === 'object') Object.assign(base.firstThen, parsed.firstThen);
      if (parsed.chunks && typeof parsed.chunks === 'object') Object.assign(base.chunks, parsed.chunks);
      if (parsed.timer && typeof parsed.timer === 'object') Object.assign(base.timer, parsed.timer);
      if (parsed.calm && typeof parsed.calm === 'object') Object.assign(base.calm, parsed.calm);
      if (parsed.reflect && typeof parsed.reflect === 'object') Object.assign(base.reflect, parsed.reflect);
      if (Array.isArray(parsed.homeLanguages)) {
        base.homeLanguages = parsed.homeLanguages.filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c); });
      }
      if (typeof parsed.glossaryText === 'string') base.glossaryText = parsed.glossaryText;
      base.wsFont = normalizePrintFont(parsed.wsFont);
      base.wsPageSize = normalizePageSize(parsed.wsPageSize);
      base.stationMode = !!parsed.stationMode;
      if (typeof parsed.qrPublicKey === 'string') base.qrPublicKey = parsed.qrPublicKey;
    } catch (_) {}
    return base;
  }

  function applyStarter(starter) {
    state.starterId = starter.id;
    state.activity = starter.activity;
    state.title = starter.title;
    if (starter.quickBoard) {
      if (Array.isArray(starter.mixedTools) && starter.mixedTools.length >= 2) {
        state.mixedTools = starter.mixedTools.slice();
      } else if (starter.activity === 'mixed') {
        state.mixedTools = ['sel_first_then', 'sel_focus_timer', 'sel_calm_toolkit', 'sel_udl_reflect'];
      }
      if (starter.firstThen) state.firstThen = Object.assign({}, state.firstThen, starter.firstThen);
      if (starter.chunks) state.chunks = Object.assign({}, state.chunks, starter.chunks);
      if (starter.timer) state.timer = Object.assign({}, state.timer, starter.timer);
      if (starter.calm) state.calm = Object.assign({}, state.calm, starter.calm, { bodyCues: Array.isArray(starter.bodyCues) ? starter.bodyCues.slice() : null });
      if (starter.reflect) state.reflect = Object.assign({}, state.reflect, starter.reflect);
    } else if (starter.activity === 'mixed') {
      state.mixedTools = ['sel_first_then', 'sel_focus_timer', 'sel_calm_toolkit', 'sel_udl_reflect'];
      state.calm.bodyCues = null;
    } else if (Array.isArray(starter.items) && starter.items[0]) {
      var it = starter.items[0];
      if (starter.activity === 'sel_first_then') {
        state.firstThen = { firstLabel: it.firstLabel, thenLabel: it.thenLabel, stepsText: (it.steps || []).join('\n') };
      } else if (starter.activity === 'sel_task_chunks') {
        state.chunks = {
          taskTitle: it.taskTitle || 'Independent Assignment Plan',
          prompt: it.prompt || '',
          defaultFocusOnly: !!it.defaultFocusOnly,
          stepsText: formatChunkSteps(it.steps),
        };
      } else if (starter.activity === 'sel_focus_timer') {
        state.timer = { focusMinutes: it.focusMinutes || 5, breakMinutes: it.breakMinutes || 2, ringOnDone: it.ringOnDone !== false, prompt: it.prompt || '' };
      } else if (starter.activity === 'sel_calm_toolkit') {
        state.calm = { prompt: it.prompt || '', breakMinutes: it.breakMinutes || 3, breakCardTitle: it.breakCardTitle || '', breakCardText: it.breakCardText || '', bodyCues: Array.isArray(it.bodyCues) ? it.bodyCues.slice() : null };
      } else if (starter.activity === 'sel_udl_reflect') {
        state.reflect = {
          goalQuestion: it.goalQuestion || 'What goal did I work on?',
          nextQuestion: it.nextQuestion || 'My next step',
          supportsText: (it.supportOptions || []).map(function (s) { return typeof s === 'string' ? s : s.label; }).join(', '),
        };
      }
    }
    remember();
    drawStep1();
    if (step === 2) drawStep2();
    announce('Loaded starter toolkit: ' + starter.name + '.');
  }

  function drawStarters() {
    var list = $('starter-list');
    if (!list) return;
    list.textContent = '';
    builder.STARTER_SETS.concat(getQuickBoards()).forEach(function (s) {
      var actTitle = s.quickBoard ? 'Quick Board' : (s.activity === 'mixed' ? 'All 4 Tools' : (builder.ADAPTERS[s.activity] ? builder.ADAPTERS[s.activity].title : s.activity));
      var card = el('button', 'starter-card');
      card.type = 'button';
      card.setAttribute('data-starter-id', s.id);
      if (s.quickBoard) card.setAttribute('data-quick-board', '1');
      card.setAttribute('aria-pressed', state.starterId === s.id ? 'true' : 'false');
      var meta = el('span', 'starter-meta');
      meta.appendChild(el('span', 'starter-tag', actTitle));
      var gCount = s.suggestedGlossary && typeof s.suggestedGlossary === 'object' ? Object.keys(s.suggestedGlossary).length : 0;
      if (gCount > 0) {
        var gTag = el('span', 'starter-tag', gCount + '-term glossary');
        gTag.setAttribute('data-sel-glossary-cue', String(gCount));
        meta.appendChild(gTag);
      }
      meta.appendChild(el('span', '', s.gradeBand));
      card.appendChild(meta);
      card.appendChild(el('span', 'starter-name', s.name));
      card.appendChild(el('span', 'starter-summary', s.summary));
      card.addEventListener('click', function () { applyStarter(s); });
      list.appendChild(card);
    });
  }

  function drawStep1() {
    drawStarters();
    var radios = document.querySelectorAll('input[name="activity"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === state.activity;
    setText('step-1-problem', '');
  }

  function drawPrintPreview() {
    var box = $('ft-print-preview');
    if (!box) return;
    box.textContent = '';
    var b1 = el('div', 'print-preview-box');
    b1.appendChild(el('span', 'print-preview-kicker', 'First'));
    b1.appendChild(el('span', 'print-preview-val', state.firstThen.firstLabel || 'Finish my task steps'));
    var arr = el('span', '', '\u2192');
    arr.setAttribute('aria-hidden', 'true');
    var b2 = el('div', 'print-preview-box');
    b2.appendChild(el('span', 'print-preview-kicker', 'Then'));
    b2.appendChild(el('span', 'print-preview-val', state.firstThen.thenLabel || 'Take a short break'));
    box.appendChild(b1);
    box.appendChild(arr);
    box.appendChild(b2);
  }

  function drawBilingualPills() {
    var box = $('bilingual-langs');
    if (!box) return;
    box.textContent = '';
    var langs = (bilingualMod && (bilingualMod.ALL_LANGUAGES || bilingualMod.SUPPORTED_LANGUAGES)) || ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    var packs = (bilingualMod && bilingualMod.LANGUAGES) || {};
    langs.forEach(function (code) {
      var pack = (bilingualMod && typeof bilingualMod.getLanguagePack === 'function' ? bilingualMod.getLanguagePack(code) : null) || packs[code] || { name: code.toUpperCase(), nativeName: code.toUpperCase() };
      var lbl = el('label', 'pill');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = code;
      cb.checked = state.homeLanguages.indexOf(code) >= 0;
      cb.addEventListener('change', function () {
        var idx = state.homeLanguages.indexOf(code);
        if (cb.checked && idx < 0) state.homeLanguages.push(code);
        else if (!cb.checked && idx >= 0) state.homeLanguages.splice(idx, 1);
        remember();
        updateSupportsSummary();
        if (bilingualMod && typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, box, state.homeLanguages, { allLanguages: true });
        if (built && builtCfg) {
          builtCfg.homeLanguages = state.homeLanguages.slice();
          drawPaperSheet(builtCfg, built);
        }
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', 'pill-name', pack.name + ' (' + pack.nativeName + ')'));
      box.appendChild(lbl);
    });
    if (bilingualMod && typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, box, state.homeLanguages, { allLanguages: true });
  }

  function updateSupportsSummary() {
    var parts = [];
    if (state.homeLanguages.length) parts.push('Languages: ' + state.homeLanguages.join(', '));
    else parts.push('English only');
    var glossCount = Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push(glossCount + (glossCount === 1 ? ' glossary term' : ' glossary terms'));
    if (state.stationMode) parts.push('Station Mode');
    if (state.qrPublicKey && state.qrPublicKey.trim()) parts.push('Sealed QR');
    setText('supports-now', parts.join(' \u00b7 '));
  }

  function drawStep2() {
    var act = state.activity;
    $('ed-mixed').hidden = act !== 'mixed';
    $('ed-first-then').hidden = !(act === 'sel_first_then' || (act === 'mixed' && state.mixedTools.indexOf('sel_first_then') >= 0));
    if ($('ed-chunks')) $('ed-chunks').hidden = !(act === 'sel_task_chunks' || (act === 'mixed' && state.mixedTools.indexOf('sel_task_chunks') >= 0));
    $('ed-timer').hidden = !(act === 'sel_focus_timer' || (act === 'mixed' && state.mixedTools.indexOf('sel_focus_timer') >= 0));
    $('ed-calm').hidden = !(act === 'sel_calm_toolkit' || (act === 'mixed' && state.mixedTools.indexOf('sel_calm_toolkit') >= 0));
    $('ed-reflect').hidden = !(act === 'sel_udl_reflect' || (act === 'mixed' && state.mixedTools.indexOf('sel_udl_reflect') >= 0));

    $('f-ft-first').value = state.firstThen.firstLabel || '';
    $('f-ft-then').value = state.firstThen.thenLabel || '';
    $('f-ft-steps').value = state.firstThen.stepsText || '';
    if ($('f-ft-steps') && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
      window.AlloPacketHandoff.mountPipeRowEditor($('f-ft-steps'), {
        itemLabel: 'Step',
        maxRows: 8,
        columns: [{ label: 'Checklist step', placeholder: 'e.g. Read the directions' }],
        defaultRow: 'Next step',
      });
    }
    drawPrintPreview();

    if ($('f-ck-title')) $('f-ck-title').value = (state.chunks && state.chunks.taskTitle) || '';
    if ($('f-ck-prompt')) $('f-ck-prompt').value = (state.chunks && state.chunks.prompt) || '';
    if ($('f-ck-focus-default')) $('f-ck-focus-default').checked = !!(state.chunks && state.chunks.defaultFocusOnly);
    if ($('f-ck-steps')) {
      $('f-ck-steps').value = (state.chunks && state.chunks.stepsText) || '';
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
        window.AlloPacketHandoff.mountPipeRowEditor($('f-ck-steps'), {
          itemLabel: 'Step',
          maxRows: 10,
          columns: [
            { label: 'Task step', placeholder: 'e.g. Read directions' },
            { label: 'Minutes (optional)', placeholder: 'e.g. 2 min' },
          ],
          defaultRow: 'Next step | 3 min',
        });
      }
    }

    $('f-tm-focus').value = String(state.timer.focusMinutes || 5);
    $('f-tm-break').value = String(state.timer.breakMinutes || 2);
    if ($('f-tm-ring')) $('f-tm-ring').checked = state.timer.ringOnDone !== false;
    $('f-tm-prompt').value = state.timer.prompt || '';

    $('f-cm-prompt').value = state.calm.prompt || '';
    $('f-cm-mins').value = String(state.calm.breakMinutes || 3);
    $('f-cm-title').value = state.calm.breakCardTitle || '';

    $('f-ur-goal').value = state.reflect.goalQuestion || '';
    $('f-ur-next').value = state.reflect.nextQuestion || '';
    $('f-ur-supports').value = state.reflect.supportsText || '';
    if ($('f-ur-supports') && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
      window.AlloPacketHandoff.mountPipeRowEditor($('f-ur-supports'), {
        itemLabel: 'Support',
        maxRows: 10,
        columns: [{ label: 'Support option', placeholder: 'e.g. Read aloud' }],
        defaultRow: 'Extra support',
      });
    }

    var boxes = document.querySelectorAll('#mixed-tools input[type="checkbox"]');
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].checked = state.mixedTools.indexOf(boxes[i].value) >= 0;
    }
    setText('mixed-parse-note', state.mixedTools.length < 2
      ? 'Select at least 2 tools for a combined toolkit.'
      : (state.mixedTools.length + ' tools selected.'));

    drawBilingualPills();
    $('f-glossary').value = state.glossaryText || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') window.AlloPacketHandoff.mountGlossaryEditor($('f-glossary'));
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
      window.AlloPacketHandoff.mountStarterGlossaryButton($('f-glossary'), {
        buttonId: 'sel-load-starter-glossary',
        getLabel: function (n) { return 'Load toolkit glossary (' + n + ' terms)'; },
        getGlossary: function () {
          var st = builder.findStarter(state.starterId)
            || getQuickBoards().filter(function (q) { return q.id === state.starterId; })[0]
            || builder.defaultStarterFor(state.activity)
            || builder.STARTER_SETS[0];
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
          updateSupportsSummary();
          announce('Loaded ' + termCount + ' toolkit glossary terms.');
        },
      });
    }
    $('f-station-mode').checked = !!state.stationMode;
    $('f-qr-key').value = state.qrPublicKey || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountQrKeyHelper === 'function') window.AlloPacketHandoff.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto });
    updateSupportsSummary();
    setText('step-2-problem', '');
  }

  function validateStep2() {
    if (state.activity === 'mixed' && state.mixedTools.length < 2) {
      return 'Select at least 2 tools for a combined daily toolkit.';
    }
    var hasFt = state.activity === 'sel_first_then' || (state.activity === 'mixed' && state.mixedTools.indexOf('sel_first_then') >= 0);
    if (hasFt && !splitLines(state.firstThen.stepsText).length) {
      return 'Add at least 1 checklist step before making the file.';
    }
    var hasCk = state.activity === 'sel_task_chunks' || (state.activity === 'mixed' && state.mixedTools.indexOf('sel_task_chunks') >= 0);
    if (hasCk && !parseChunkSteps(state.chunks && state.chunks.stepsText).length) {
      return 'Add at least 1 task breakdown step before making the file.';
    }
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && window.AlloPacketQrCrypto && !window.AlloPacketQrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    return '';
  }

  function itemFor(act) {
    var def = builder.defaultStarterFor(act).items[0];
    if (act === 'sel_first_then') {
      var steps = splitLines(state.firstThen.stepsText).slice(0, 10);
      return Object.assign({}, def, {
        firstLabel: String(state.firstThen.firstLabel || def.firstLabel).trim(),
        thenLabel: String(state.firstThen.thenLabel || def.thenLabel).trim(),
        steps: steps.length ? steps : def.steps,
      });
    }
    if (act === 'sel_task_chunks') {
      var ckSteps = parseChunkSteps(state.chunks && state.chunks.stepsText);
      return Object.assign({}, def, {
        taskTitle: String((state.chunks && state.chunks.taskTitle) || def.taskTitle).trim(),
        prompt: String((state.chunks && state.chunks.prompt) || def.prompt).trim(),
        defaultFocusOnly: !!(state.chunks && state.chunks.defaultFocusOnly),
        steps: ckSteps.length ? ckSteps : def.steps,
      });
    }
    if (act === 'sel_focus_timer') {
      return Object.assign({}, def, {
        focusMinutes: Math.max(1, Math.min(60, Math.floor(Number(state.timer.focusMinutes) || 5))),
        breakMinutes: Math.max(1, Math.min(30, Math.floor(Number(state.timer.breakMinutes) || 2))),
        ringOnDone: state.timer.ringOnDone !== false,
        prompt: String(state.timer.prompt || def.prompt).trim(),
      });
    }
    if (act === 'sel_calm_toolkit') {
      var mins = Math.max(1, Math.min(10, Math.floor(Number(state.calm.breakMinutes) || 3)));
      var customBreakText = String(state.calm.breakCardText || '').trim();
      var outCalm = Object.assign({}, def, {
        prompt: String(state.calm.prompt || def.prompt).trim(),
        breakMinutes: mins,
        breakCardTitle: String(state.calm.breakCardTitle || def.breakCardTitle).trim(),
        breakCardText: customBreakText || ('I need ' + mins + ' quiet minutes to reset, then I will return to my task.'),
      });
      if (Array.isArray(state.calm.bodyCues) && state.calm.bodyCues.length) {
        outCalm.bodyCues = state.calm.bodyCues.slice();
      }
      return outCalm;
    }
    if (act === 'sel_udl_reflect') {
      var known = {};
      (def.supportOptions || []).forEach(function (s) {
        if (s && s.label && s.id) known[s.label.toLowerCase()] = s.id;
      });
      var chips = splitComma(state.reflect.supportsText).slice(0, 10).map(function (lbl, idx) {
        return { id: known[lbl.toLowerCase()] || ('udlChip_' + (idx + 1)), label: lbl };
      });
      return Object.assign({}, def, {
        goalQuestion: String(state.reflect.goalQuestion || def.goalQuestion).trim(),
        nextQuestion: String(state.reflect.nextQuestion || def.nextQuestion).trim(),
        supportOptions: chips.length ? chips : def.supportOptions,
      });
    }
    return def;
  }

  function buildLessonConfig() {
    var qb = findQuickBoard(state.starterId);
    var starter = qb || builder.findStarter(state.starterId) || builder.defaultStarterFor(state.activity);
    var cfg = {
      starterId: starter ? starter.id : '',
      quickBoardId: qb ? qb.id : '',
      activity: state.activity,
      title: String(state.title || '').trim() || (starter ? starter.title : 'Focus & UDL Toolkit'),
      homeLanguages: state.homeLanguages.slice(),
      bilingualGlossary: parseGlossaryText(state.glossaryText),
      stationMode: !!state.stationMode,
      qrPublicKey: String(state.qrPublicKey || '').trim() || undefined,
    };
    if (state.activity === 'mixed') {
      cfg.blocks = state.mixedTools.map(function (act) {
        return { activity: act, items: [itemFor(act)] };
      });
    } else {
      cfg.items = [itemFor(state.activity)];
    }
    return cfg;
  }

  function batchList() {
    var raw = $('f-batch-names') ? $('f-batch-names').value : '';
    var seen = Object.create(null);
    var names = [], twice = [], over = 0;
    splitLines(raw).forEach(function (line) {
      var clean = builder.codeName(line);
      if (!clean) return;
      var k = clean.toLowerCase();
      if (seen[k]) { if (twice.indexOf(clean) < 0) twice.push(clean); return; }
      seen[k] = true;
      if (names.length < MAX_STUDENTS) names.push(clean);
      else over++;
    });
    return { names: names, twice: twice, over: over };
  }

  function resetPreview() {
    if (previewSession && typeof previewSession.stop === 'function') {
      try { previewSession.stop(); } catch (_) {}
    }
    previewSession = null;
    if (previewUrl) {
      try { URL.revokeObjectURL(previewUrl); } catch (_) {}
      previewUrl = '';
    }
  }

  function drawBatch() {
    var list = batchList();
    var n = list.names.length;
    var btn = $('batch-make');
    var parts = [];
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above. Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      parts.push(n + ' files ready' + (built ? ', about ' + fileSize(n * built.bytes) + ' total.' : '.'));
      if (btn) { btn.hidden = false; btn.textContent = 'Save .zip for ' + n + ' students'; }
    }
    if (list.over) parts.push('Not used: ' + list.over + ' extra names (max ' + MAX_STUDENTS + ').');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }

  var builtCfg = null;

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

  function parseBodyCuesForCfg(cfg) {
    var qb = findQuickBoard(cfg && (cfg.quickBoardId || cfg.starterId));
    var blocks = cfg && cfg.activity === 'mixed' && Array.isArray(cfg.blocks)
      ? cfg.blocks
      : [{ activity: cfg && cfg.activity, items: Array.isArray(cfg && cfg.items) ? cfg.items : [] }];
    var calmBlk = null;
    var reflectBlk = null;
    blocks.forEach(function (b) {
      if (b && b.activity === 'sel_calm_toolkit') calmBlk = b;
      if (b && b.activity === 'sel_udl_reflect') reflectBlk = b;
    });
    var calmCues = calmBlk && calmBlk.items && calmBlk.items[0] && Array.isArray(calmBlk.items[0].bodyCues)
      ? calmBlk.items[0].bodyCues
      : [];
    if (!qb || qb.id !== 'sel_qb_body_check') {
      if (!calmCues.length) return [];
      return calmCues.map(function (c) {
        if (c && typeof c === 'object') return { cue: String(c.cue || c.label || c.signal || '').trim(), choice: String(c.choice || c.tool || c.action || '').trim() };
        var s = String(c || '').trim();
        var ix = s.indexOf(':');
        return ix > 0 ? { cue: s.slice(0, ix).trim(), choice: s.slice(ix + 1).trim() } : { cue: s, choice: '' };
      }).filter(function (row) { return !!row.cue; });
    }
    var opts = reflectBlk && reflectBlk.items && reflectBlk.items[0] && Array.isArray(reflectBlk.items[0].supportOptions)
      ? reflectBlk.items[0].supportOptions
      : [];
    var parsed = opts.map(function (opt) {
      var lbl = opt && opt.label ? String(opt.label) : String(opt || '');
      var idx = lbl.indexOf(':');
      if (idx > 0) return { cue: lbl.slice(0, idx).trim(), choice: lbl.slice(idx + 1).trim() };
      return { cue: lbl.trim(), choice: '' };
    }).filter(function (row) { return !!row.cue; });
    return parsed.length ? parsed : qb.bodyCues.slice();
  }

  function selStepText(st) {
    if (typeof st === 'string') return st;
    if (st && typeof st === 'object') return String(st.text || st.label || st.title || '');
    return st == null ? '' : String(st);
  }

  function calmingMenuChoicesForCfg(cfg) {
    var qb = findQuickBoard(cfg && (cfg.quickBoardId || cfg.starterId));
    if (!qb || qb.id !== 'sel_qb_calming_corner') return [];
    var blocks = cfg.activity === 'mixed' && Array.isArray(cfg.blocks)
      ? cfg.blocks
      : [{ activity: cfg.activity, items: Array.isArray(cfg.items) ? cfg.items : [] }];
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i] && blocks[i].activity === 'sel_first_then' && blocks[i].items && blocks[i].items[0] && Array.isArray(blocks[i].items[0].steps)) {
        return blocks[i].items[0].steps.map(selStepText).filter(Boolean);
      }
    }
    return qb.calmingChoices.slice();
  }

  var SEL_BILINGUAL_FALLBACK = {
    es: { dir: 'ltr', heading: 'Instrucciones (Espa\u00f1ol)', text: 'Sigue cada secci\u00f3n a tu propio ritmo, marca cada paso completado y elige un descanso tranquilo cuando lo necesites. Tus notas son privadas.' },
    pt: { dir: 'ltr', heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Siga cada se\u00e7\u00e3o no seu ritmo, marque cada passo conclu\u00eddo e escolha uma pausa calma quando precisar. Suas anota\u00e7\u00f5es s\u00e3o privadas.' },
    fr: { dir: 'ltr', heading: 'Consignes (Fran\u00e7ais)', text: 'Suis chaque section \u00e0 ton rythme, coche chaque \u00e9tape termin\u00e9e et prends une pause calme au besoin. Tes notes restent priv\u00e9es.' },
    ar: { dir: 'rtl', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u062a\u0651\u0628\u0639 \u0643\u0644 \u0642\u0633\u0645 \u0628\u0627\u0644\u0633\u0631\u0639\u0629 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629 \u0644\u0643\u060c \u0648\u0636\u0639 \u0639\u0644\u0627\u0645\u0629 \u0639\u0646\u062f \u0643\u0644 \u062e\u0637\u0648\u0629 \u062a\u0646\u0647\u064a\u0647\u0627\u060c \u0648\u0627\u062e\u062a\u0631 \u0627\u0633\u062a\u0631\u0627\u062d\u0629 \u0647\u0627\u062f\u0626\u0629 \u0639\u0646\u062f \u0627\u0644\u062d\u0627\u062c\u0629. \u0645\u0644\u0627\u062d\u0638\u0627\u062a\u0643 \u062e\u0627\u0635\u0629 \u0628\u0643.' },
    vi: { dir: 'ltr', heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'Th\u1ef1c hi\u1ec7n t\u1eebng ph\u1ea7n theo nh\u1ecbp \u0111\u1ed9 c\u1ee7a em, \u0111\u00e1nh d\u1ea5u m\u1ed7i b\u01b0\u1edbc \u0111\u00e3 xong v\u00e0 ngh\u1ec9 ng\u1eafn y\u00ean t\u0129nh khi c\u1ea7n. Ghi ch\u00fa c\u1ee7a em l\u00e0 ri\u00eang t\u01b0.' },
    zh: { dir: 'ltr', heading: '\u4f7f\u7528\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u81ea\u5df1\u7684\u8282\u594f\u5b8c\u6210\u6bcf\u4e2a\u90e8\u5206\uff0c\u5b8c\u6210\u4e00\u6b65\u52fe\u9009\u4e00\u6b65\uff0c\u9700\u8981\u65f6\u53ef\u9009\u62e9\u5b89\u9759\u4f11\u606f\u3002\u4f60\u7684\u8bb0\u5f55\u4ec5\u9650\u4e2a\u4eba\u67e5\u770b\u3002' },
    so: { dir: 'ltr', heading: 'Tilmaamaha (Soomaali)', text: 'Qayb kasta u raac xawaarahaaga, sax tallaabo kasta oo aad dhammayso, oo qaado nasasho deggan marka aad u baahato. Qoraalladaadu waa kuwo kuu gaar ah.' },
    ht: { dir: 'ltr', heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Swiv chak seksyon nan pw\u00f2p ritm ou, tcheke chak etap ou fini, epi pran yon ti poz kalm l\u00e8 ou bezwen. N\u00f2t ou yo rete prive.' },
    sw: { dir: 'ltr', heading: 'Maelekezo (Kiswahili)', text: 'Fuata kila sehemu kwa kasi yako, weka alama kwa kila hatua iliyokamilika, na chagua mapumziko ya utulivu unapohitaji. Maelezo yako ni ya faragha.' },
    fa: { dir: 'rtl', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0628\u062e\u0634 \u0631\u0627 \u0628\u0627 \u0633\u0631\u0639\u062a \u0645\u0646\u0627\u0633\u0628 \u062e\u0648\u062f \u0627\u0646\u062c\u0627\u0645 \u062f\u0647\u06cc\u062f\u060c \u0647\u0631 \u06af\u0627\u0645 \u062a\u06a9\u0645\u06cc\u0644\u200c\u0634\u062f\u0647 \u0631\u0627 \u062a\u06cc\u06a9 \u0628\u0632\u0646\u06cc\u062f \u0648 \u062f\u0631 \u0635\u0648\u0631\u062a \u0646\u06cc\u0627\u0632 \u0627\u0633\u062a\u0631\u0627\u062d\u062a \u0622\u0631\u0627\u0645 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f. \u06cc\u0627\u062f\u062f\u0627\u0634\u062a\u200c\u0647\u0627\u06cc \u0634\u0645\u0627 \u062e\u0635\u0648\u0635\u06cc \u0627\u0633\u062a.' },
    ln: { dir: 'ltr', heading: 'Malako (Ling\u00e1la)', text: 'Land\u00e1 eteni mokomoko mal\u025bmb\u025b na yo, ty\u00e1 elembo na litambe mokomoko oyo osilisi, mpe zw\u00e1 nt\u00e1ngo ya kopema na kimya soki osengeli. Makambo okomi etikali kaka mpo na yo.' },
    rw: { dir: 'ltr', heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kurikiza buri gice ku muvuduko wawe, ushyire akamenyetso kuri buri ntambwe warangije, kandi uhitemo akaruhuko gatuje igihe ugakeneye. Ibyo wanditse ni ibanga ryawe.' },
    rn: { dir: 'ltr', heading: 'Amabwirizwa (Ikirundi)', text: 'Kurikiza igice cose ku muvuduko wawe, ushire akamenyetso ku ntambwe yose wahejeje, kandi uhitemo akaruhuko gatekanye igihe ugakeneye. Ivyo wanditse ni ibanga ryawe.' },
    ps: { dir: 'rtl', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u067e\u0647 \u062e\u067e\u0644 \u0631\u0641\u062a\u0627\u0631 \u062a\u0631\u0633\u0631\u0647 \u06a9\u0693\u0626\u060c \u0647\u0631 \u0628\u0634\u067e\u0693 \u0634\u0648\u06cc \u06ab\u0627\u0645 \u0646\u069a\u0647 \u06a9\u0693\u0626\u060c \u0627\u0648 \u06a9\u0644\u0647 \u0686\u06d0 \u0627\u0693\u062a\u06cc\u0627 \u0648\u064a \u06cc\u0648\u0647 \u0627\u0631\u0627\u0645\u0647 \u062f\u0645\u0647 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626. \u0633\u062a\u0627\u0633\u0648 \u06cc\u0627\u062f\u069a\u062a\u0648\u0646\u0647 \u0634\u062e\u0635\u064a \u062f\u064a.' },
    uk: { dir: 'ltr', heading: "Вказівки (Українська)", text: "Виконуй кожен розділ у власному темпі, позначай завершені кроки та роби спокійну перерву за потреби. Твої нотатки особисті." },
    ru: { dir: 'ltr', heading: "Инструкции (Русский)", text: "Выполняй каждый раздел в своём темпе, отмечай завершённые шаги и делай спокойный перерыв при необходимости. Твои записи личные." },
    hi: { dir: 'ltr', heading: "निर्देश (हिन्दी)", text: "हर भाग अपनी गति से पूरा करो, हर पूरा चरण चिह्नित करो और ज़रूरत हो तो शांत विराम लो। तुम्हारे नोट्स निजी हैं।" },
    bn: { dir: 'ltr', heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি অংশ নিজের গতিতে করো, সম্পন্ন ধাপে চিহ্ন দাও এবং প্রয়োজনে শান্ত বিরতি নাও। তোমার নোটগুলো ব্যক্তিগত।" },
    ur: { dir: 'rtl', heading: "ہدایات (اردو)", text: "ہر حصہ اپنی رفتار سے مکمل کرو، ہر مکمل قدم پر نشان لگاؤ اور ضرورت ہو تو پرسکون وقفہ لو۔ تمہارے نوٹس نجی ہیں۔" },
    ne: { dir: 'ltr', heading: "निर्देशन (नेपाली)", text: "हरेक खण्ड आफ्नै गतिमा गर, सकिएको चरणमा चिन्ह लगाऊ र आवश्यक परे शान्त विश्राम लेऊ। तिम्रा टिपोट निजी हुन्।" },
    ko: { dir: 'ltr', heading: "안내 (한국어)", text: "자신의 속도에 맞춰 각 부분을 진행하고, 마친 단계에 표시하며 필요할 때 조용히 쉬어 가세요. 작성한 내용은 비공개입니다." },
    tl: { dir: 'ltr', heading: "Mga tagubilin (Tagalog)", text: "Sundan ang bawat bahagi sa sarili mong bilis, lagyan ng tsek ang bawat natapos na hakbang, at magpahinga nang tahimik kung kailangan. Pribado ang iyong mga tala." },
  };

  function selBilingualDirectionPacks(langs) {
    var list = Array.isArray(langs) ? langs : (langs ? [langs] : []);
    var seen = Object.create(null);
    var out = [];
    var modPacks = (bilingualMod && bilingualMod.LANGUAGES) || (window.AlloPacketStationBilingual && window.AlloPacketStationBilingual.LANGUAGES) || {};
    for (var i = 0; i < list.length && out.length < 2; i++) {
      var code = String(list[i] || '').trim().toLowerCase().split(/[-_]/)[0];
      if (!code || seen[code] || !Object.prototype.hasOwnProperty.call(SEL_BILINGUAL_FALLBACK, code)) continue;
      seen[code] = true;
      var fb = SEL_BILINGUAL_FALLBACK[code];
      var modObj = bilingualMod || window.AlloPacketStationBilingual || null;
      var mp = (modObj && typeof modObj.getLanguagePack === 'function' ? modObj.getLanguagePack(code) : null) || modPacks[code] || null;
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

  function drawPaperSheet(cfg, result) {
    var sheet = $('paper-sel-sheet');
    var fold = $('paper-sel-fold');
    var docxBtn = $('download-docx');
    var printHtmlBtn = $('download-print-html');
    var bundleBtn = $('download-bundle');
    if (!sheet) return;
    sheet.textContent = '';
    if (!cfg || !result) {
      sheet.setAttribute('data-ready', '0');
      sheet.hidden = true;
      if (docxBtn) docxBtn.hidden = true;
      if (printHtmlBtn) printHtmlBtn.hidden = true;
      if ($('view-di-script')) $('view-di-script').hidden = true;
      if ($('download-di-script')) $('download-di-script').hidden = true;
      if (bundleBtn) bundleBtn.hidden = true;
      return;
    }

    var opts = getPrintOpts();
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    var liveBiPacks = selBilingualDirectionPacks((cfg && cfg.homeLanguages) || (state && state.homeLanguages));
    if (liveBiPacks.length) sheet.setAttribute('data-bilingual-lang', liveBiPacks[0].code);
    else sheet.removeAttribute('data-bilingual-lang');

    var blocks = cfg.activity === 'mixed' && Array.isArray(cfg.blocks)
      ? cfg.blocks
      : [{ activity: cfg.activity, items: Array.isArray(cfg.items) ? cfg.items : [] }];

    var header = el('div', 'paper-sel-header');
    header.appendChild(el('h4', 'paper-sel-title', cfg.title || 'Focus & UDL Toolkit'));
    header.appendChild(el('p', 'paper-sel-fields', 'Name: ________________________   Date: ______________'));
    sheet.appendChild(header);

    liveBiPacks.forEach(function (pack) {
      var biBox = el('div', 'ws-bilingual-box');
      biBox.setAttribute('lang', pack.code);
      biBox.setAttribute('dir', pack.dir);
      biBox.setAttribute('data-bilingual-lang', pack.code);
      biBox.appendChild(el('p', 'ws-bilingual-head', pack.directionsHeading));
      biBox.appendChild(el('p', 'ws-bilingual-text', pack.directionsText));
      sheet.appendChild(biBox);
    });

    var selLiveGloss = (cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText);
    if (selLiveGloss && Object.keys(selLiveGloss).length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var selLiveGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, selLiveGloss, { homeLanguages: (cfg && cfg.homeLanguages) || (state && state.homeLanguages) });
      if (selLiveGlossCard) sheet.appendChild(selLiveGlossCard);
    }
    var selLiveEx = el('aside', 'paper-examples');
    selLiveEx.setAttribute('data-paper-examples', '1');
    selLiveEx.setAttribute('aria-label', 'How to use model example');
    selLiveEx.appendChild(el('p', 'paper-examples-head', 'How to Use / Model Example'));
    var selLiveList = el('ul', 'paper-examples-list');
    var selLi1 = el('li', 'paper-examples-item');
    selLi1.appendChild(el('strong', '', 'First-Then Step Model: '));
    selLi1.appendChild(document.createTextNode('Example: FIRST "Read 2 paragraphs and underline 1 fact" \u2192 THEN "2-minute quiet stretch break". Check off each small step as you go.'));
    var selLi2 = el('li', 'paper-examples-item');
    selLi2.appendChild(el('strong', '', 'Private Calm Reset Check-In: '));
    selLi2.appendChild(document.createTextNode('Example: Notice one body cue ("shoulders tight"), pick one reset tool ("4-4-4-4 box breath"), then return to step 1. Notes stay private unless you share them.'));
    selLiveList.appendChild(selLi1);
    selLiveList.appendChild(selLi2);
    selLiveEx.appendChild(selLiveList);
    sheet.appendChild(selLiveEx);

    var cards = el('div', 'paper-sel-cards');
    var bodyCues = parseBodyCuesForCfg(cfg);
    if (bodyCues.length) {
      var bcCard = el('div', 'paper-sel-card');
      bcCard.setAttribute('data-quick-board', 'sel_qb_body_check');
      bcCard.appendChild(el('p', 'paper-sel-card-title', 'Body Check / Interoception Cues & Regulation Choices'));
      var bcUl = el('ul', 'paper-sel-checklist');
      bodyCues.forEach(function (row) {
        var li = el('li');
        var bx = el('span', 'paper-sel-box');
        bx.setAttribute('aria-hidden', 'true');
        li.appendChild(bx);
        li.appendChild(el('span', '', row.choice ? (row.cue + ' \u2192 ' + row.choice) : row.cue));
        bcUl.appendChild(li);
      });
      bcCard.appendChild(bcUl);
      cards.appendChild(bcCard);
    }
    var calmingChoices = calmingMenuChoicesForCfg(cfg);
    if (calmingChoices.length) {
      var ccCard = el('div', 'paper-sel-card');
      ccCard.setAttribute('data-quick-board', 'sel_qb_calming_corner');
      ccCard.appendChild(el('p', 'paper-sel-card-title', 'Calming Corner Choices Menu'));
      var ccUl = el('ul', 'paper-sel-checklist');
      calmingChoices.forEach(function (ch) {
        var li = el('li');
        var bx = el('span', 'paper-sel-box');
        bx.setAttribute('aria-hidden', 'true');
        li.appendChild(bx);
        li.appendChild(el('span', '', ch));
        ccUl.appendChild(li);
      });
      ccCard.appendChild(ccUl);
      cards.appendChild(ccCard);
    }
    blocks.forEach(function (blk) {
      var item = (blk && Array.isArray(blk.items) && blk.items[0]) ? blk.items[0] : null;
      if (!item) return;

      if (blk.activity === 'sel_first_then') {
        var ftCard = el('div', 'paper-sel-card paper-sel-card-cut');
        ftCard.appendChild(el('p', 'paper-sel-cut-note', 'Cut along dashed border for a desk First-Then strip'));
        var ftGrid = el('div', 'paper-sel-ft-grid');
        var firstBox = el('div', 'paper-sel-ft-box');
        firstBox.appendChild(el('span', 'paper-sel-ft-kicker', 'First'));
        firstBox.appendChild(el('span', 'paper-sel-ft-val', item.firstLabel || 'Finish current task'));
        var arrow = el('span', 'paper-sel-ft-arrow', '\u2192');
        arrow.setAttribute('aria-hidden', 'true');
        var thenBox = el('div', 'paper-sel-ft-box');
        thenBox.appendChild(el('span', 'paper-sel-ft-kicker', 'Then'));
        thenBox.appendChild(el('span', 'paper-sel-ft-val', item.thenLabel || 'Preferred choice or break'));
        ftGrid.appendChild(firstBox);
        ftGrid.appendChild(arrow);
        ftGrid.appendChild(thenBox);
        ftCard.appendChild(ftGrid);

        var ul = el('ul', 'paper-sel-checklist');
        (Array.isArray(item.steps) ? item.steps : []).forEach(function (stepText) {
          var cleanStep = selStepText(stepText);
          if (!cleanStep) return;
          var li = el('li');
          var bx = el('span', 'paper-sel-box');
          bx.setAttribute('aria-hidden', 'true');
          li.appendChild(bx);
          li.appendChild(el('span', '', cleanStep));
          ul.appendChild(li);
        });
        for (var extra = 0; extra < 2; extra++) {
          var blankLi = el('li');
          var blankBx = el('span', 'paper-sel-box');
          blankBx.setAttribute('aria-hidden', 'true');
          blankLi.appendChild(blankBx);
          blankLi.appendChild(el('span', 'paper-sel-line'));
          ul.appendChild(blankLi);
        }
        ftCard.appendChild(ul);
        cards.appendChild(ftCard);
      } else if (blk.activity === 'sel_task_chunks') {
        var ckCard = el('div', 'paper-sel-card');
        var ckSteps = Array.isArray(item.steps) ? item.steps : [];
        var totalMins = ckSteps.reduce(function (acc, s) { return acc + (Number(s && s.minutes) || 0); }, 0);
        ckCard.appendChild(el('p', 'paper-sel-card-title', (item.taskTitle || 'Step-by-Step Task Breakdown') + (totalMins > 0 ? (' (About ' + totalMins + ' min total)') : '')));
        if (item.prompt) ckCard.appendChild(el('p', 'paper-sel-meta', item.prompt));
        var ckUl = el('ul', 'paper-sel-checklist');
        ckSteps.forEach(function (st, si) {
          var li = el('li');
          var bx = el('span', 'paper-sel-box');
          bx.setAttribute('aria-hidden', 'true');
          li.appendChild(bx);
          var label = typeof st === 'string' ? st : ((st.text || '') + (st.minutes > 0 ? (' (' + st.minutes + ' min)') : ''));
          li.appendChild(el('span', '', (si + 1) + '. ' + label));
          ckUl.appendChild(li);
        });
        for (var cExtra = 0; cExtra < 2; cExtra++) {
          var cBlankLi = el('li');
          var cBlankBx = el('span', 'paper-sel-box');
          cBlankBx.setAttribute('aria-hidden', 'true');
          cBlankLi.appendChild(cBlankBx);
          cBlankLi.appendChild(el('span', 'paper-sel-line'));
          ckUl.appendChild(cBlankLi);
        }
        ckCard.appendChild(ckUl);
        cards.appendChild(ckCard);
      } else if (blk.activity === 'sel_focus_timer') {
        var tmCard = el('div', 'paper-sel-card');
        tmCard.appendChild(el('p', 'paper-sel-card-title', 'Focus Session Plan (' + (item.focusMinutes || 5) + ' min focus / ' + (item.breakMinutes || 2) + ' min break)'));
        if (item.prompt) tmCard.appendChild(el('p', 'paper-sel-meta', item.prompt));
        var goalLines = el('div', 'paper-sel-write-lines');
        goalLines.appendChild(el('div', 'paper-sel-write-line'));
        tmCard.appendChild(goalLines);
        var rounds = el('div', 'paper-sel-rounds');
        for (var r = 1; r <= 3; r++) {
          var rd = el('span', 'paper-sel-round');
          var rbx = el('span', 'paper-sel-box');
          rbx.setAttribute('aria-hidden', 'true');
          rd.appendChild(rbx);
          rd.appendChild(el('span', '', 'Session ' + r + ' done'));
          rounds.appendChild(rd);
        }
        tmCard.appendChild(rounds);
        cards.appendChild(tmCard);
      } else if (blk.activity === 'sel_calm_toolkit') {
        var cmCard = el('div', 'paper-sel-card paper-sel-card-cut');
        cmCard.appendChild(el('p', 'paper-sel-cut-note', 'Cut along dashed border for a quiet break desk pass'));
        cmCard.appendChild(el('p', 'paper-sel-card-title', item.breakCardTitle || 'Quiet Break Pass'));
        cmCard.appendChild(el('p', '', item.breakCardText || ('I need ' + (item.breakMinutes || 3) + ' quiet minutes to reset, then I will return to my task.')));
        var breath = el('div', 'paper-sel-breath');
        ['1. Breathe in (4s)', '2. Hold (2s)', '3. Breathe out (4s)', '4. Rest (2s)'].forEach(function (lbl) {
          breath.appendChild(el('div', 'paper-sel-breath-step', lbl));
        });
        cmCard.appendChild(breath);
        if (item.prompt) cmCard.appendChild(el('p', 'paper-sel-meta', item.prompt));
        cards.appendChild(cmCard);
      } else if (blk.activity === 'sel_udl_reflect') {
        var rfCard = el('div', 'paper-sel-card');
        rfCard.appendChild(el('p', 'paper-sel-card-title', 'My Learning & Supports Check-In'));
        rfCard.appendChild(el('p', '', item.goalQuestion || 'What is one goal you want to focus on?'));
        var gLines = el('div', 'paper-sel-write-lines');
        gLines.appendChild(el('div', 'paper-sel-write-line'));
        gLines.appendChild(el('div', 'paper-sel-write-line'));
        rfCard.appendChild(gLines);

        rfCard.appendChild(el('p', '', 'Check the supports that helped you today:'));
        var chipList = el('ul', 'paper-sel-chips');
        (Array.isArray(item.supportOptions) ? item.supportOptions : []).forEach(function (opt) {
          var cli = el('li');
          var cbx = el('span', 'paper-sel-box');
          cbx.setAttribute('aria-hidden', 'true');
          cli.appendChild(cbx);
          cli.appendChild(el('span', '', opt && opt.label ? opt.label : String(opt || '')));
          chipList.appendChild(cli);
        });
        rfCard.appendChild(chipList);

        rfCard.appendChild(el('p', '', item.nextQuestion || 'What will you try next time?'));
        var nLines = el('div', 'paper-sel-write-lines');
        nLines.appendChild(el('div', 'paper-sel-write-line'));
        nLines.appendChild(el('div', 'paper-sel-write-line'));
        rfCard.appendChild(nLines);
        rfCard.appendChild(el('p', 'paper-sel-meta', 'Private reflection \u2014 keep for yourself or share only if you choose.'));
        cards.appendChild(rfCard);
      }
    });

    sheet.appendChild(cards);
    sheet.setAttribute('data-ready', '1');
    sheet.hidden = !(fold && fold.open);
    if (docxBtn) docxBtn.hidden = false;
    if (printHtmlBtn) printHtmlBtn.hidden = false;
    if ($('view-di-script')) $('view-di-script').hidden = false;
    if ($('download-di-script')) $('download-di-script').hidden = false;
    if (bundleBtn) bundleBtn.hidden = !(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
  }

  function buildPrintableSelHtml(cfg, overrides) {
    var activeCfg = cfg || builtCfg || (state ? buildLessonConfig() : null);
    if (!activeCfg) return '';
    var opts = getPrintOpts(overrides);
    var blocks = activeCfg.activity === 'mixed' && Array.isArray(activeCfg.blocks)
      ? activeCfg.blocks
      : [{ activity: activeCfg.activity, items: Array.isArray(activeCfg.items) ? activeCfg.items : [] }];
    var title = activeCfg.title || 'Focus & UDL Toolkit';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var css = [
      pageRule,
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-title { margin: 0; font-size: 1.4em; font-weight: 700; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-card { border: 1.5px solid #000000; padding: 10px 12px; margin-bottom: 12px; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-card-cut { border-style: dashed; }',
      '.ws-card h2 { margin: 0 0 6px; font-size: 1.08em; color: #000000; }',
      '.ws-note { margin: 0 0 6px; font-size: 0.85em; color: #000000; }',
      '.ws-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }',
      '.ws-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }',
      '.ws-box { border: 1.5px solid #000000; padding: 8px; background: #ffffff; color: #000000; }',
      '.ws-list { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 6px; }',
      '.ws-list li { display: flex; align-items: flex-start; gap: 8px; }',
      '.ws-chk { display: inline-block; width: 14px; height: 14px; border: 1.5px solid #000000; flex: none; margin-top: 2px; }',
      '.ws-line { border-bottom: 1.5px solid #000000; height: 22px; margin: 6px 0; }',
      '.ws-bilingual-box { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary { margin: 0 0 12px; padding: 10px 12px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head { margin: 0 0 6px; font-size: 0.96em; font-weight: 700; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 16px; font-size: 0.9em; }',
      '.paper-glossary-item { break-inside: avoid; }',
      '.paper-examples { margin: 0 0 12px; padding: 9px 12px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-examples-head { margin: 0 0 4px; font-size: 0.94em; font-weight: 700; color: #000000; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; font-size: 0.88em; line-height: 1.4; }',
      '.paper-examples-item { margin: 2px 0; break-inside: avoid; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-card, .ws-box, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-line, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }'
    ].join('\n');

    var ov = overrides && typeof overrides === 'object' ? overrides : {};
    var rawBiLangs = Array.isArray(ov.homeLanguages)
      ? ov.homeLanguages
      : (ov.bilingualLang ? [ov.bilingualLang] : ((activeCfg && Array.isArray(activeCfg.homeLanguages) && activeCfg.homeLanguages.length) ? activeCfg.homeLanguages : (state && state.homeLanguages)));
    var selBiPacks = selBilingualDirectionPacks(rawBiLangs);

    var body = [];
    body.push('<main class="ws-sheet" data-font="' + htmlEsc(opts.fontId) + '" data-page-size="' + htmlEsc(opts.pageSize) + '"' + (selBiPacks.length ? (' data-bilingual-lang="' + htmlEsc(selBiPacks[0].code) + '"') : '') + '>');
    body.push('<header class="ws-head"><h1 class="ws-title">' + htmlEsc(title) + '</h1><p class="ws-fields">Name / Code: ___________________ &nbsp; Date: ____________</p></header>');
    selBiPacks.forEach(function (pack) {
      body.push('<div class="ws-bilingual-box" lang="' + htmlEsc(pack.code) + '" dir="' + htmlEsc(pack.dir) + '" data-bilingual-lang="' + htmlEsc(pack.code) + '">');
      body.push('<p class="ws-bilingual-head">' + htmlEsc(pack.directionsHeading) + '</p>');
      body.push('<p class="ws-bilingual-text">' + htmlEsc(pack.directionsText) + '</p>');
      body.push('</div>');
    });
    var selPaperGloss = (activeCfg && activeCfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText);
    if (selPaperGloss && Object.keys(selPaperGloss).length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var selGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(selPaperGloss, { homeLanguages: (activeCfg && activeCfg.homeLanguages) || (state && state.homeLanguages) });
      if (selGlossHtml) body.push(selGlossHtml);
    }
    body.push('<aside class="paper-examples" data-paper-examples="1" aria-label="How to use model example">'
      + '<p class="paper-examples-head">How to Use / Model Example</p>'
      + '<ul class="paper-examples-list">'
      + '<li class="paper-examples-item"><strong>First-Then Step Model:</strong> Example: FIRST &ldquo;Read 2 paragraphs and underline 1 fact&rdquo; &rarr; THEN &ldquo;2-minute quiet stretch break&rdquo;. Check off each small step as you go.</li>'
      + '<li class="paper-examples-item"><strong>Private Calm Reset Check-In:</strong> Example: Notice one body cue (&ldquo;shoulders tight&rdquo;), pick one reset tool (&ldquo;4-4-4-4 box breath&rdquo;), then return to step 1. Notes stay private unless you share them.</li>'
      + '</ul></aside>');

    var bodyCues = parseBodyCuesForCfg(activeCfg);
    if (bodyCues.length) {
      body.push('<section class="ws-card" data-quick-board="sel_qb_body_check"><h2>Body Check / Interoception</h2><p class="ws-note">Check any body cue you notice, then pick its matching regulation choice.</p><div class="ws-grid-2">');
      bodyCues.forEach(function (row) {
        body.push('<div class="ws-box"><span class="ws-chk" aria-hidden="true"></span> <strong>' + htmlEsc(row.cue) + '</strong>' + (row.choice ? ('<br>Try: ' + htmlEsc(row.choice)) : '') + '</div>');
      });
      body.push('</div></section>');
    }
    var calmingChoices = calmingMenuChoicesForCfg(activeCfg);
    if (calmingChoices.length) {
      body.push('<section class="ws-card" data-quick-board="sel_qb_calming_corner"><h2>Calming Corner Choices</h2><p class="ws-note">Pick one offline calming option, reset quietly, and return when ready.</p><div class="ws-grid-2">');
      calmingChoices.forEach(function (ch) {
        body.push('<div class="ws-box"><span class="ws-chk" aria-hidden="true"></span> ' + htmlEsc(ch) + '</div>');
      });
      body.push('</div></section>');
    }

    blocks.forEach(function (blk) {
      var item = (blk && Array.isArray(blk.items) && blk.items[0]) ? blk.items[0] : null;
      if (!item) return;
      if (blk.activity === 'sel_first_then') {
        body.push('<section class="ws-card ws-card-cut"><h2>First-Then &amp; Checklist</h2><div class="ws-grid-2">');
        body.push('<div class="ws-box"><strong>FIRST</strong><br>' + htmlEsc(item.firstLabel || 'Finish current task') + '</div>');
        body.push('<div class="ws-box"><strong>THEN</strong><br>' + htmlEsc(item.thenLabel || 'Preferred choice or break') + '</div>');
        body.push('</div><ul class="ws-list">');
        (Array.isArray(item.steps) ? item.steps : []).forEach(function (st) {
          var cleanStep = selStepText(st);
          if (!cleanStep) return;
          body.push('<li><span class="ws-chk" aria-hidden="true"></span><span>' + htmlEsc(cleanStep) + '</span></li>');
        });
        body.push('</ul></section>');
      } else if (blk.activity === 'sel_task_chunks') {
        var ckList = Array.isArray(item.steps) ? item.steps : [];
        var ckTotalMin = ckList.reduce(function (acc, s) { return acc + (Number(s && s.minutes) || 0); }, 0);
        body.push('<section class="ws-card"><h2>' + htmlEsc(item.taskTitle || 'Step-by-Step Task Breakdown') + (ckTotalMin > 0 ? (' (' + ckTotalMin + ' min total)') : '') + '</h2>');
        if (item.prompt) body.push('<p class="ws-note">' + htmlEsc(item.prompt) + '</p>');
        body.push('<ul class="ws-list">');
        ckList.forEach(function (st, si) {
          var txt = typeof st === 'string' ? st : ((st.text || '') + (st.minutes > 0 ? (' [' + st.minutes + ' min]') : ''));
          body.push('<li><span class="ws-chk" aria-hidden="true"></span><span>' + htmlEsc((si + 1) + '. ' + txt) + '</span></li>');
        });
        body.push('<li><span class="ws-chk" aria-hidden="true"></span><span>______________________________</span></li>');
        body.push('</ul></section>');
      } else if (blk.activity === 'sel_focus_timer') {
        body.push('<section class="ws-card"><h2>Focus Session Plan (' + htmlEsc(item.focusMinutes || 5) + ' min focus / ' + htmlEsc(item.breakMinutes || 2) + ' min break)</h2>');
        if (item.prompt) body.push('<p class="ws-note">' + htmlEsc(item.prompt) + '</p>');
        body.push('<div class="ws-line"></div><ul class="ws-list"><li><span class="ws-chk"></span><span>Session 1 done</span></li><li><span class="ws-chk"></span><span>Session 2 done</span></li><li><span class="ws-chk"></span><span>Session 3 done</span></li></ul></section>');
      } else if (blk.activity === 'sel_calm_toolkit') {
        body.push('<section class="ws-card ws-card-cut"><h2>' + htmlEsc(item.breakCardTitle || 'Quiet Break Pass') + '</h2>');
        body.push('<p>' + htmlEsc(item.breakCardText || ('I need ' + (item.breakMinutes || 3) + ' quiet minutes to reset, then I will return to my task.')) + '</p>');
        body.push('<div class="ws-grid-4"><div class="ws-box">1. Breathe in (4s)</div><div class="ws-box">2. Hold (2s)</div><div class="ws-box">3. Breathe out (4s)</div><div class="ws-box">4. Rest (2s)</div></div></section>');
      } else if (blk.activity === 'sel_udl_reflect') {
        body.push('<section class="ws-card"><h2>My Learning &amp; Supports Check-In</h2>');
        body.push('<p><strong>' + htmlEsc(item.goalQuestion || 'What goal did I work on?') + '</strong></p><div class="ws-line"></div><div class="ws-line"></div>');
        body.push('<ul class="ws-list">');
        (Array.isArray(item.supportOptions) ? item.supportOptions : []).forEach(function (opt) {
          body.push('<li><span class="ws-chk" aria-hidden="true"></span><span>' + htmlEsc(opt && opt.label ? opt.label : String(opt || '')) + '</span></li>');
        });
        body.push('</ul><p><strong>' + htmlEsc(item.nextQuestion || 'My next step') + '</strong></p><div class="ws-line"></div>');
        body.push('<p class="ws-note">Private reflection \u2014 keep for yourself or share only if you choose.</p></section>');
      }
    });
    body.push('</main>');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + htmlEsc(title) + ' — Printable Toolkit</title>\n'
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

  function ensureScopeSequence() {
    var hasScope = function () {
      return !!(window.AlloSelScopeSequence30Wk && typeof window.AlloSelScopeSequence30Wk.getLesson === 'function');
    };
    return loadLocalScript('packets_sel_scope_sequence.js', 'data-allo-sel-scope', hasScope).then(function (ok) {
      return ok ? window.AlloSelScopeSequence30Wk : null;
    });
  }

  function renderScopePreview(mod) {
    var box = $('sel-scope-preview');
    var gradeSel = $('sel-scope-grade');
    var weekSel = $('sel-scope-week');
    if (!box || !gradeSel || !weekSel || !mod) return;
    var band = gradeSel.value || '6-8';
    var wk = Number(weekSel.value) || 1;
    var lesson = mod.getLesson(wk, band);
    if (!lesson) { box.hidden = true; box.replaceChildren(); return; }
    box.hidden = false;
    box.replaceChildren();
    box.appendChild(el('p', 'reopen-line', 'Week ' + lesson.week + ' of 30 · ' + lesson.competencyName + ' · ' + lesson.title + ' (' + lesson.durationMin + ' min)'));
    box.appendChild(el('p', 'hint', 'Warm-up: ' + lesson.warmUp + ' Linked AlloFlow tool: ' + lesson.linkedToolName + '. Family prompt: ' + lesson.familyAtHomePrompt));
  }

  function populateScopeWeeks(mod) {
    var gradeSel = $('sel-scope-grade');
    var weekSel = $('sel-scope-week');
    if (!gradeSel || !weekSel || !mod) return;
    var band = gradeSel.value || '6-8';
    var prev = weekSel.value || '1';
    var weeks = mod.listWeeks(band);
    weekSel.replaceChildren();
    weeks.forEach(function (w) {
      var opt = document.createElement('option');
      opt.value = String(w.week);
      opt.textContent = 'Week ' + w.week + ' — ' + w.title + ' (' + w.competencyName + ')';
      weekSel.appendChild(opt);
    });
    weekSel.value = weeks.some(function (w) { return String(w.week) === prev; }) ? prev : '1';
    renderScopePreview(mod);
  }

  function initScopeFold() {
    setText('sel-scope-status', 'Loading 30-week advisory curriculum...');
    return ensureScopeSequence().then(function (mod) {
      if (!mod) {
        setText('sel-scope-status', 'Could not load the 30-week curriculum script on this device.');
        return null;
      }
      populateScopeWeeks(mod);
      setText('sel-scope-status', 'Ready: 30 weeks across K-5, 6-8, and 9-12 with 12-language family letters.');
      return mod;
    });
  }

  function downloadScopeExport(kind) {
    ensureScopeSequence().then(function (mod) {
      if (!mod) {
        setText('sel-scope-status', 'Could not load the 30-week curriculum script.');
        return;
      }
      var band = ($('sel-scope-grade') && $('sel-scope-grade').value) || '6-8';
      var wk = Number(($('sel-scope-week') && $('sel-scope-week').value) || '1') || 1;
      var lang = ($('sel-scope-lang') && $('sel-scope-lang').value) || 'en';
      var pageSize = state ? normalizePageSize(state.wsPageSize) : 'letter';
      var html = '';
      var fname = '';
      if (kind === 'script') {
        html = mod.buildScriptedLessonGuideHtml(wk, band, { pageSize: pageSize });
        fname = 'sel-advisory-week-' + String(wk).padStart(2, '0') + '-' + band.toLowerCase() + '-script.html';
      } else if (kind === 'family') {
        html = mod.buildFamilyLetterHtml(wk, band, lang, { pageSize: pageSize });
        fname = 'sel-family-letter-week-' + String(wk).padStart(2, '0') + '-' + band.toLowerCase() + '-' + lang + '.html';
      } else {
        html = mod.buildFullYearScopeTableHtml(band, { pageSize: pageSize });
        fname = 'sel-30-week-pacing-' + band.toLowerCase() + '.html';
      }
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
      var msg = 'Saved ' + fname + '.';
      setText('sel-scope-status', msg);
      announce(msg);
    });
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && typeof window.AlloPacketDocx.buildGeneralHandoutDocx === 'function'
        && typeof window.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }

  function buildSelDocxPayload(cfg, overrides) {
    var activeCfg = cfg || builtCfg || (state ? buildLessonConfig() : null);
    if (!activeCfg) return null;
    var opts = getPrintOpts(overrides);
    var blocks = activeCfg.activity === 'mixed' && Array.isArray(activeCfg.blocks)
      ? activeCfg.blocks
      : [{ activity: activeCfg.activity, items: Array.isArray(activeCfg.items) ? activeCfg.items : [] }];
    var sections = [{
      heading: 'How to Use / Model Example',
      directions: 'Sample visual routine and private calm reset model.',
      type: 'boxes',
      columns: 1,
      items: [
        {
          title: 'First-Then Step Model',
          detail: 'FIRST "Read 2 paragraphs and underline 1 fact" -> THEN "2-minute quiet stretch break". Check off each small step as you finish it.',
        },
        {
          title: 'Private Calm Reset Check-In',
          detail: 'Notice one body cue ("shoulders tight"), pick one reset tool ("4-4-4-4 box breath"), then return to step 1. Notes stay private unless you choose to share them.',
        },
      ],
    }];

    var bodyCues = parseBodyCuesForCfg(activeCfg);
    if (bodyCues.length) {
      sections.push({
        heading: 'Body Check / Interoception Cues & Regulation Choices',
        directions: 'Check any body cue you notice, then choose a matching regulation tool.',
        type: 'boxes',
        columns: 2,
        items: bodyCues.map(function (row) {
          return { title: row.cue, detail: row.choice ? ('Try: ' + row.choice) : '' };
        }),
      });
    }
    var calmingChoices = calmingMenuChoicesForCfg(activeCfg);
    if (calmingChoices.length) {
      sections.push({
        heading: 'Calming Corner Choices Menu',
        directions: 'Pick one concrete offline calming activity, reset quietly, and return when ready.',
        type: 'boxes',
        columns: 2,
        items: calmingChoices.map(function (ch) { return { title: ch }; }),
      });
    }

    blocks.forEach(function (blk) {
      var item = (blk && Array.isArray(blk.items) && blk.items[0]) ? blk.items[0] : null;
      if (!item) return;

      if (blk.activity === 'sel_first_then') {
        sections.push({
          heading: 'First-Then Board',
          directions: 'Cut along the border for a laminated desk First-Then schedule strip.',
          type: 'first_then',
          first: { label: item.firstLabel || 'Finish current task' },
          then: { label: item.thenLabel || 'Preferred choice or break' },
        });
        sections.push({
          heading: 'Task Steps Checklist',
          directions: 'Check each step as you finish it.',
          type: 'checklist',
          items: Array.isArray(item.steps) ? item.steps.map(selStepText).filter(Boolean) : [],
          writeLines: 2,
        });
      } else if (blk.activity === 'sel_task_chunks') {
        var ckArr = Array.isArray(item.steps) ? item.steps : [];
        var ckMins = ckArr.reduce(function (acc, s) { return acc + (Number(s && s.minutes) || 0); }, 0);
        sections.push({
          heading: (item.taskTitle || 'Step-by-Step Task Breakdown') + (ckMins > 0 ? (' (' + ckMins + ' min total)') : ''),
          directions: item.prompt || 'Work through one chunk at a time and check off each step as you finish.',
          type: 'checklist',
          items: ckArr.map(function (st, si) {
            return (si + 1) + '. ' + (typeof st === 'string' ? st : ((st.text || '') + (st.minutes > 0 ? (' (' + st.minutes + ' min)') : '')));
          }),
          writeLines: 2,
        });
      } else if (blk.activity === 'sel_focus_timer') {
        sections.push({
          heading: 'Focus Session Plan (' + (item.focusMinutes || 5) + ' min focus / ' + (item.breakMinutes || 2) + ' min break)',
          directions: item.prompt || 'Write your focus goal and check off each completed work block.',
          type: 'checklist',
          items: ['Session 1 done', 'Session 2 done', 'Session 3 done'],
          writeLines: 2,
        });
      } else if (blk.activity === 'sel_calm_toolkit') {
        sections.push({
          heading: item.breakCardTitle || 'Quiet Break Pass',
          directions: item.prompt || 'Cut out this quiet break pass for desk use.',
          type: 'boxes',
          columns: 1,
          items: [{
            title: item.breakCardTitle || 'Quiet Break Pass',
            detail: item.breakCardText || ('I need ' + (item.breakMinutes || 3) + ' quiet minutes to reset, then I will return to my task.'),
          }],
        });
        sections.push({
          heading: 'Paced Breathing Steps',
          type: 'boxes',
          columns: 4,
          items: [
            { title: '1. Breathe in (4s)' },
            { title: '2. Hold (2s)' },
            { title: '3. Breathe out (4s)' },
            { title: '4. Rest (2s)' },
          ],
        });
      } else if (blk.activity === 'sel_udl_reflect') {
        sections.push({
          heading: 'My Learning & Supports Check-In',
          type: 'lines',
          items: [item.goalQuestion || 'What is one goal you want to focus on?'],
          writeLines: 3,
        });
        var supLabels = (Array.isArray(item.supportOptions) ? item.supportOptions : []).map(function (opt) {
          return opt && opt.label ? opt.label : String(opt || '');
        }).filter(Boolean);
        if (supLabels.length) {
          sections.push({
            heading: 'Supports That Helped Me Today',
            type: 'checklist',
            items: supLabels,
          });
        }
        sections.push({
          heading: 'Next Step Reflection',
          directions: 'Private reflection \u2014 keep for yourself or share only if you choose.',
          type: 'lines',
          items: [item.nextQuestion || 'What will you try next time?'],
          writeLines: 3,
        });
      }
    });

    if (!sections.length) return null;
    var ovDocx = overrides && typeof overrides === 'object' ? overrides : {};
    var selDocxGloss = (activeCfg && activeCfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText);
    var selDocxLangs = Array.isArray(ovDocx.homeLanguages)
      ? ovDocx.homeLanguages.slice()
      : (ovDocx.bilingualLang
        ? [ovDocx.bilingualLang]
        : ((activeCfg && Array.isArray(activeCfg.homeLanguages) && activeCfg.homeLanguages.length)
          ? activeCfg.homeLanguages.slice()
          : (state && Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [])));
    return {
      title: activeCfg.title || 'Focus & UDL Toolkit',
      subtitle: 'Private, non-scored executive function and self-monitoring handout',
      kind: activeCfg.activity || 'sel-toolkit',
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      homeLanguages: selDocxLangs,
      bilingualLang: selDocxLangs[0] || undefined,
      bilingualGlossary: selDocxGloss && Object.keys(selDocxGloss).length ? selDocxGloss : undefined,
      sections: sections,
      answerKeyOn: false,
    };
  }

  function downloadSelDocx(overrides) {
    if (!built || !builtCfg) buildNow();
    var opts = getPrintOpts(overrides);
    var payload = buildSelDocxPayload(builtCfg, overrides);
    if (!payload) {
      announce('Build a toolkit first to download a Word handout.');
      return Promise.resolve(false);
    }
    var btn = $('download-docx');
    if (btn) btn.disabled = true;
    announce('Preparing Word toolkit handout (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        announce('Could not load the Word handout builder. Load the page again.');
        return false;
      }
      var res = docxLib.buildGeneralHandoutDocx(payload, {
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
    }).catch(function () {
      announce('Could not create the Word toolkit handout.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function buildSelCoachingCfg(cfg) {
    var active = cfg || builtCfg || (state ? buildLessonConfig() : null) || {};
    var blocks = active.activity === 'mixed' && Array.isArray(active.blocks)
      ? active.blocks
      : [{ activity: active.activity, items: Array.isArray(active.items) ? active.items : [] }];
    var acts = [];
    var steps = [];
    blocks.forEach(function (blk) {
      if (!blk) return;
      if (blk.activity && acts.indexOf(blk.activity) < 0) acts.push(blk.activity);
      var it = Array.isArray(blk.items) && blk.items[0];
      if (!it) return;
      if (it.firstLabel && it.thenLabel) steps.push('First: ' + it.firstLabel + ' -> Then: ' + it.thenLabel);
      if (Array.isArray(it.steps)) {
        it.steps.forEach(function (st) {
          var t = typeof st === 'string' ? st : (st && (st.text || st.label));
          if (t) steps.push(t);
        });
      }
      if (it.breakCardTitle) steps.push('Practice using "' + it.breakCardTitle + '" calmly');
    });
    return {
      title: active.title || (state && state.title) || 'Focus, Calm & UDL Toolkit',
      activities: acts,
      steps: steps,
      homeLanguages: active.homeLanguages || (state && state.homeLanguages) || [],
    };
  }

  function downloadSelClassroomBundle(overrides) {
    if (!built || !builtCfg) buildNow();
    var opts = getPrintOpts(overrides);
    var payload = buildSelDocxPayload(builtCfg, overrides);
    var printableHtml = buildPrintableSelHtml(builtCfg, overrides);
    if (!built || !built.html || !printableHtml || !payload) {
      announce('Build a toolkit first to download a classroom bundle.');
      return Promise.resolve(false);
    }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      announce('The zip helper did not load. Load the page again.');
      return Promise.resolve(false);
    }
    var btn = $('download-bundle');
    if (btn) btn.disabled = true;
    announce('Preparing classroom bundle (.zip)...');
    var finishBundle = function (docxEntry) {
      try {
        var zip = window.AlloPacketZip.create();
        var enc = new TextEncoder();
        var bundleFiles = [
          { name: '01-Interactive-SEL-Packet.html', role: 'Student digital', note: 'Offline interactive Focus & UDL Toolkit (open in any browser)' },
          { name: '02-SEL-Handout-Printable.html', role: 'Student paper', note: 'Clean black-and-white printable toolkit handout' },
        ];
        zip.add('01-Interactive-SEL-Packet.html', enc.encode(built.html));
        zip.add('02-SEL-Handout-Printable.html', enc.encode(printableHtml));
        if (docxEntry && docxEntry.bytes) {
          zip.add(docxEntry.name, docxEntry.bytes);
          bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: 'Editable Word toolkit handout (.docx)' });
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildSelCoachingScriptHtml === 'function') {
          var selScriptHtml = window.AlloPacketHandoff.buildSelCoachingScriptHtml(buildSelCoachingCfg(builtCfg));
          if (selScriptHtml) {
            zip.add('04-Teacher-Coaching-Script.html', enc.encode(selScriptHtml));
            bundleFiles.push({ name: '04-Teacher-Coaching-Script.html', role: 'Teacher coaching', note: 'Teach-When-Calm Direct Instruction coaching script' });
          }
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: (builtCfg && builtCfg.title) || (state && state.title) || 'Focus & UDL Toolkit',
            maker: 'Focus, Calm & UDL Toolkit Maker',
            mode: 'practice',
            modeLabel: 'Self-Regulation & Executive Function Toolkit (unscored, private)',
            fontFamily: opts.font.docx,
            pageSize: opts.pageSize,
            homeLanguages: (builtCfg && builtCfg.homeLanguages) || (state && state.homeLanguages),
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var stem = String((builtCfg && builtCfg.title) || 'sel-toolkit').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'sel-toolkit';
        var zname = stem + '-classroom-bundle.zip';
        downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
        announce('Downloaded ' + zname + '.');
        return true;
      } catch (_) {
        announce('Could not create the classroom bundle.');
        return false;
      }
    };
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib) return finishBundle(null);
      var res = docxLib.buildGeneralHandoutDocx(payload, {
        zip: window.AlloPacketZip,
        filename: '03-SEL-Handout-Editable.docx',
        fontFamily: opts.font.docx,
        pageSize: opts.pageSize,
      });
      return finishBundle(res && res.bytes ? { name: '03-SEL-Handout-Editable.docx', bytes: res.bytes } : null);
    }).catch(function () {
      return finishBundle(null);
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  var readAloudLoadTried = false;
  function ensureReadAloudClips() {
    var hasClips = function () {
      return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.sel);
    };
    if (hasClips()) return Promise.resolve(true);
    if (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''))) {
      return Promise.resolve(false);
    }
    return loadLocalScript('packets_read_aloud_sel.js', 'data-allo-ra-sel', hasClips);
  }

  function buildNow() {
    if (!readAloudLoadTried
      && !(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.sel)
      && !(typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || '')))) {
      readAloudLoadTried = true;
      resetPreview();
      $('build-problem').hidden = true;
      $('summary').hidden = true;
      $('save').hidden = true;
      $('try').hidden = true;
      $('after-save').hidden = true;
      $('making').hidden = false;
      setText('making-line', 'Loading calm Read aloud voice clips...');
      ensureReadAloudClips().then(function () { buildNow(); }, function () { buildNow(); });
      return;
    }
    resetPreview();
    built = null;
    builtCfg = null;
    $('build-problem').hidden = true;
    $('summary').hidden = true;
    $('save').hidden = true;
    $('try').hidden = true;
    $('after-save').hidden = true;
    $('making').hidden = false;
    drawPaperSheet(null, null);
    setText('making-line', 'Building the toolkit file in this browser tab...');

    try {
      var cfg = buildLessonConfig();
      var list = batchList();
      var singleCode = list.names.length === 1 ? list.names[0] : '';
      var result = builder.buildSelPacket(Object.assign({}, cfg, {
        loader: loader,
        stationBilingual: bilingualMod,
        qrCrypto: window.AlloPacketQrCrypto,
        learner: singleCode,
      }));
      built = result;
      builtCfg = cfg;
      $('making').hidden = true;
      $('summary').hidden = false;
      $('save').hidden = false;
      $('try').hidden = false;
      var actionsRow = $('save') && $('save').parentNode;
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        var plBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
          return built && built.html ? { name: built.name || 'sel-toolkit.html', bytes: built.html } : null;
        });
        if (plBtn) plBtn.hidden = false;
      }
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        window.AlloPacketHandoff.renderReadinessBar(actionsRow, {
          bytes: result.bytes,
          homeLanguages: cfg.homeLanguages,
          stationMode: !!cfg.stationMode,
          qrSealed: !!cfg.qrPublicKey,
          nonScored: true,
        });
      }

      var actTitle = result.activity === 'mixed'
        ? 'Daily Executive Function & UDL Toolkit'
        : (builder.ADAPTERS[result.activity] ? builder.ADAPTERS[result.activity].title : result.activity);
      setText('summary-facts', result.name + ' (' + fileSize(result.bytes) + ') \u2014 ' + actTitle + ', non-scored, private reflections by default.');
      sizeWarning(result.bytes);
      setText('making-said', 'The file is ready: ' + result.name);

      var rows = $('summary-rows');
      rows.textContent = '';
      var addRow = function (k, v) {
        rows.appendChild(el('dt', '', k));
        rows.appendChild(el('dd', '', v));
      };
      addRow('Toolkit', actTitle);
      addRow('Privacy default', 'Personal notes stay on screen unless student checks opt-in share box');
      addRow('Scoring', 'Non-scored student support toolkit');
      addRow('File size', fileSize(result.bytes));
      addRow('Home languages', cfg.homeLanguages.length ? cfg.homeLanguages.join(', ') : 'English only');
      addRow('Station Mode', cfg.stationMode ? 'On (shared-device reset)' : 'Off');
      addRow('Sealed QR', cfg.qrPublicKey ? 'Enabled' : 'Off');
      addRow('Network access', 'None (connect-src none)');
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
        window.AlloPacketHandoff.mountSummaryCopyButton(rows, {
          id: 'sel-copy-summary',
          announce: announce,
          getText: function () {
            var langs = Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages.join(', ').toUpperCase() : 'English only';
            var lines = [
              'AlloFlow SEL & Executive Function Toolkit \u2014 ' + (cfg.title || actTitle || 'SEL Toolkit'),
              'Toolkit: ' + actTitle + ' \u00b7 Non-scored student support (private reflections by default)',
            ];
            if (result.activity === 'mixed' && Array.isArray(state && state.mixedTools) && state.mixedTools.length) {
              var toolNames = state.mixedTools.map(function (id) {
                return (builder && builder.ADAPTERS && builder.ADAPTERS[id] && builder.ADAPTERS[id].title) || id;
              });
              lines.push('Included tools: ' + toolNames.join(', '));
            }
            lines.push('File: ' + (result.name || 'sel-toolkit.html') + ' (' + fileSize(result.bytes) + ')');
            var glossN = cfg && cfg.bilingualGlossary ? Object.keys(cfg.bilingualGlossary).length : 0;
            lines.push('Home languages: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Station Mode: ' + (cfg.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (cfg.qrPublicKey ? 'Enabled' : 'Off'));
            lines.push('Printable support: includes paper backup and How-to-Use modeling steps (private reflections stay off storage by default).');
            lines.push('Runs offline with zero AI and zero network connections.');
            return lines.join('\n');
          },
        });
      }

      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(new Blob([result.html], { type: 'text/html;charset=utf-8' }));
        $('try').setAttribute('href', TRY_PAGE + '#' + previewUrl);
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.hostPreview === 'function') {
          previewSession = window.AlloPacketHandoff.hostPreview({ url: previewUrl, html: result.html });
        }
      } else {
        $('try').setAttribute('href', TRY_PAGE);
      }
      drawPaperSheet(cfg, result);
      drawBatch();
    } catch (err) {
      $('making').hidden = true;
      buildProblem(err);
    }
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
      onChange: function () { if (step === 3) buildNow(); },
    });
    if (sw && typeof sw.sync === 'function') sw.sync(String((state && state.qrPublicKey) || ''));
  }

  function downloadBlob(blob, filename) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.startDownload === 'function') {
      if (!ho.startDownload(document, blob, filename)) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.downloadBlob === 'function') {
      _h.downloadBlob(document, window, filename, blob, '', { revokeMs: 60000 });
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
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

  function saveFile() {
    if (!built) return;
    try {
      downloadBlob(new Blob([built.html], { type: 'text/html;charset=utf-8' }), built.name);
    } catch (_) {
      $('after-save').hidden = true;
      buildProblem(null, CANNOT_SAVE_SAID);
      announce(CANNOT_SAVE_SAID);
      return;
    }
    $('after-save').hidden = false;
    $('after-save').focus();
    announce('Saved ' + built.name + '.');
  }

  function saveBatchZip() {
    setText('batch-problem', '');
    var list = batchList();
    if (list.names.length < 2) { setText('batch-problem', 'Enter at least 2 code names to save a .zip.'); return; }
    if (!built || !built.baseHtml) { setText('batch-problem', 'Build the file first.'); return; }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      setText('batch-problem', 'The zip helper did not load. Load the page again.');
      return;
    }
    try {
      var zip = window.AlloPacketZip.create();
      var enc = new TextEncoder();
      list.names.forEach(function (who) {
        var html = builder.withCodeName(built.baseHtml, who);
        var fname = builder.fileName(built.lesson.title, who);
        zip.add(fname, enc.encode(html));
      });
      var parts = zip.finish();
      var zname = built.plain.replace(/\.html$/, '') + '__' + list.names.length + '-students.zip';
      downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
      setText('batch-said', 'Saved ' + zname + ' (' + fileSize(zip.bytes) + ').');
    } catch (err) {
      setText('batch-problem', (err && err.message) || 'Could not create the .zip file.');
    }
  }

  function gotoStep(next, focusHeading) {
    if (next === 3) {
      var problem = validateStep2();
      setText('step-2-problem', problem);
      if (problem) return;
    }
    step = next;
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
    if (step === 1) drawStep1();
    if (step === 2) drawStep2();
    if (step === 3) {
      $('f-title').value = state.title || '';
      if ($('f-ws-font')) $('f-ws-font').value = normalizePrintFont(state.wsFont);
      if ($('f-ws-page-size')) $('f-ws-page-size').value = normalizePageSize(state.wsPageSize);
      buildNow();
    }
    if (focusHeading) {
      var h = $('step-' + step + '-title');
      if (h && typeof h.focus === 'function') h.focus();
    }
  }

  function showReopenNote(line, notes, page) {
    setText('reopen-line', line);
    var ul = $('reopen-list');
    ul.textContent = '';
    (notes || []).forEach(function (n) { ul.appendChild(el('li', '', n)); });
    var link = $('reopen-page');
    if (page && page.href) {
      link.href = page.href;
      link.textContent = 'Open ' + (page.name || 'that page');
      link.hidden = false;
    } else {
      link.hidden = true;
    }
    $('reopen-note').hidden = false;
    $('reopen-note').focus();
  }

  function applyReopened(res) {
    state.starterId = (res && typeof res.quickBoardId === 'string') ? res.quickBoardId : '';
    state.activity = res.activity;
    state.title = res.title || state.title;
    state.homeLanguages = Array.isArray(res.homeLanguages) ? res.homeLanguages.slice() : [];
    state.glossaryText = formatGlossaryText(res.bilingualGlossary || {});
    state.stationMode = !!res.stationMode;
    state.qrPublicKey = typeof res.qrPublicKey === 'string' ? res.qrPublicKey : '';
    if (res.activity === 'mixed' && Array.isArray(res.blocks)) {
      state.mixedTools = res.blocks.map(function (b) { return b.activity; });
    }
    (res.blocks || []).forEach(function (b) {
      var it = b.items && b.items[0];
      if (!it) return;
      if (b.activity === 'sel_first_then') {
        state.firstThen = { firstLabel: it.firstLabel || '', thenLabel: it.thenLabel || '', stepsText: (it.steps || []).map(selStepText).filter(Boolean).join('\n') };
      } else if (b.activity === 'sel_task_chunks') {
        state.chunks = {
          taskTitle: it.taskTitle || 'Independent Assignment Plan',
          prompt: it.prompt || '',
          defaultFocusOnly: !!it.defaultFocusOnly,
          stepsText: formatChunkSteps(it.steps),
        };
      } else if (b.activity === 'sel_focus_timer') {
        state.timer = { focusMinutes: it.focusMinutes || 5, breakMinutes: it.breakMinutes || 2, ringOnDone: it.ringOnDone !== false, prompt: it.prompt || '' };
      } else if (b.activity === 'sel_calm_toolkit') {
        state.calm = {
          prompt: it.prompt || '',
          breakMinutes: it.breakMinutes || 3,
          breakCardTitle: it.breakCardTitle || '',
          breakCardText: it.breakCardText || '',
          bodyCues: Array.isArray(it.bodyCues) ? it.bodyCues.slice() : null,
        };
      } else if (b.activity === 'sel_udl_reflect') {
        state.reflect = {
          goalQuestion: it.goalQuestion || '',
          nextQuestion: it.nextQuestion || '',
          supportsText: (it.supportOptions || []).map(function (s) { return typeof s === 'string' ? s : s.label; }).join(', '),
        };
      }
    });
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    remember();
    gotoStep(2, false);
  }

  var reopenPending = null;

  function handleReopenBytes(bytes, fileName) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = builder.readSelPacket(u8, verifyCore);
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(u8, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-sel.html') ? owner : res.page;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && targetPage.href !== 'packets-sel.html') {
        reopenPending = {
          file: { name: String(fileName || 'packet.html').slice(0, 120), bytes: u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) },
          href: targetPage.href,
          hash: targetPage.hash || (targetPage.href === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file')),
        };
      } else {
        reopenPending = null;
      }
      showReopenNote(res.why || 'Could not read that file.', res.notes, targetPage);
      return;
    }
    reopenPending = null;
    applyReopened(res);
    showReopenNote('Loaded "' + res.title + '" into the editor.', res.notes, null);
  }

  function handleReopenFile(file) {
    if (!file) return;
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_REOPEN_BYTES) : file.size > MAX_REOPEN_BYTES) {
      reopenPending = null;
      showReopenNote('That file is larger than 60 MB.', [], null);
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { handleReopenBytes(new Uint8Array(reader.result), file.name); };
    reader.onerror = function () {
      reopenPending = null;
      showReopenNote('This browser could not read that file.', [], null);
    };
    reader.readAsArrayBuffer(file);
  }

  function applySelDraft(draft) {
    if (!draft || typeof draft !== 'object') return false;
    var st = (draft.starterId && typeof builder.findStarter === 'function' ? builder.findStarter(draft.starterId) : null)
      || (draft.starterId && typeof findQuickBoard === 'function' ? findQuickBoard(draft.starterId) : null)
      || null;
    state = applySharedUdlDefaults(defaultState());
    if ($('f-batch-names')) $('f-batch-names').value = '';
    if (st) {
      applyStarter(st);
    }
    if (draft.activity) state.activity = draft.activity;
    else if (st && st.activity) state.activity = st.activity;
    if (typeof draft.title === 'string' && draft.title.trim()) state.title = draft.title.trim().slice(0, 80);
    else if (st && st.title) state.title = st.title;
    if (Array.isArray(draft.homeLanguages)) {
      state.homeLanguages = draft.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c); });
    }
    if (draft.bilingualGlossary && typeof draft.bilingualGlossary === 'object' && !Array.isArray(draft.bilingualGlossary)) {
      state.glossaryText = formatGlossaryText(draft.bilingualGlossary);
    }
    if (typeof draft.stationMode === 'boolean') state.stationMode = draft.stationMode;
    if (typeof draft.qrPublicKey === 'string') state.qrPublicKey = draft.qrPublicKey.trim();
    if (typeof draft.fontFamily === 'string' && draft.fontFamily) state.wsFont = normalizePrintFont(draft.fontFamily);
    if (typeof draft.pageSize === 'string' && draft.pageSize) state.wsPageSize = normalizePageSize(draft.pageSize);
    if ($('f-batch-names') && Array.isArray(draft.studentCodes) && draft.studentCodes.length) {
      $('f-batch-names').value = draft.studentCodes.filter(Boolean).join('\n');
    }
    remember();
    gotoStep(2, false);
    showReopenNote('Loaded Focus & UDL toolkit draft "' + state.title + '".', [], null);
    return true;
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) return;
    var h = window.location ? window.location.hash : '';
    if (h === (handoff.HASH || '#open-file') && typeof handoff.take === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.take().then(function (file) {
        if (file && file.bytes) handleReopenBytes(file.bytes, file.name);
      }, function () {});
    } else if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (draft && (draft.kind === 'sel' || draft.kind === 'sel_toolkit')) applySelDraft(draft);
      }, function () {});
    } else if (/(?:^#|&)script=1(?:&|$)/i.test(h)) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      gotoStep(3, false);
      if ($('view-di-script') && !$('view-di-script').hidden) $('view-di-script').click();
    }
  }

  function wireEvents() {
    var actRadios = document.querySelectorAll('input[name="activity"]');
    for (var ai = 0; ai < actRadios.length; ai++) {
      actRadios[ai].addEventListener('change', function (e) {
        var prevTitle = String(state.title || '').trim();
        var wasDefault = !prevTitle || builder.STARTER_SETS.some(function (s) { return s.title === prevTitle; });
        state.activity = e.target.value;
        var defStarter = state.activity === 'mixed' ? builder.findStarter('sel_daily_toolkit_mix') : builder.defaultStarterFor(state.activity);
        state.starterId = defStarter ? defStarter.id : '';
        if (defStarter && wasDefault) state.title = defStarter.title;
        remember();
        drawStep1();
      });
    }

    $('f-ft-first').addEventListener('input', function (e) { state.firstThen.firstLabel = e.target.value; remember(); drawPrintPreview(); });
    $('f-ft-then').addEventListener('input', function (e) { state.firstThen.thenLabel = e.target.value; remember(); drawPrintPreview(); });
    $('f-ft-steps').addEventListener('input', function (e) { state.firstThen.stepsText = e.target.value; remember(); });

    if ($('f-ck-title')) $('f-ck-title').addEventListener('input', function (e) { state.chunks.taskTitle = e.target.value; remember(); });
    if ($('f-ck-prompt')) $('f-ck-prompt').addEventListener('input', function (e) { state.chunks.prompt = e.target.value; remember(); });
    if ($('f-ck-focus-default')) $('f-ck-focus-default').addEventListener('change', function (e) { state.chunks.defaultFocusOnly = !!e.target.checked; remember(); });
    if ($('f-ck-steps')) $('f-ck-steps').addEventListener('input', function (e) { state.chunks.stepsText = e.target.value; remember(); });

    $('f-tm-focus').addEventListener('input', function (e) { state.timer.focusMinutes = Number(e.target.value) || 5; remember(); });
    $('f-tm-break').addEventListener('input', function (e) { state.timer.breakMinutes = Number(e.target.value) || 2; remember(); });
    if ($('f-tm-ring')) $('f-tm-ring').addEventListener('change', function (e) { state.timer.ringOnDone = !!e.target.checked; remember(); });
    $('f-tm-prompt').addEventListener('input', function (e) { state.timer.prompt = e.target.value; remember(); });

    $('f-cm-prompt').addEventListener('input', function (e) { state.calm.prompt = e.target.value; remember(); });
    $('f-cm-mins').addEventListener('input', function (e) {
      var mins = Number(e.target.value) || 3;
      state.calm.breakMinutes = mins;
      if (!state.calm.breakCardText || /^I need \d+ quiet minutes to reset, then I will return to my task\.$/i.test(String(state.calm.breakCardText).trim())) {
        state.calm.breakCardText = 'I need ' + mins + ' quiet minutes to reset, then I will return to my task.';
      }
      remember();
    });
    $('f-cm-title').addEventListener('input', function (e) { state.calm.breakCardTitle = e.target.value; remember(); });

    $('f-ur-goal').addEventListener('input', function (e) { state.reflect.goalQuestion = e.target.value; remember(); });
    $('f-ur-next').addEventListener('input', function (e) { state.reflect.nextQuestion = e.target.value; remember(); });
    $('f-ur-supports').addEventListener('input', function (e) { state.reflect.supportsText = e.target.value; remember(); });

    var mixBoxes = document.querySelectorAll('#mixed-tools input[type="checkbox"]');
    for (var mx = 0; mx < mixBoxes.length; mx++) {
      mixBoxes[mx].addEventListener('change', function () {
        var picked = [];
        for (var k = 0; k < mixBoxes.length; k++) {
          if (mixBoxes[k].checked) picked.push(mixBoxes[k].value);
        }
        state.mixedTools = picked;
        remember();
        drawStep2();
      });
    }

    $('f-glossary').addEventListener('input', function (e) { state.glossaryText = e.target.value; remember(); updateSupportsSummary(); });
    $('f-qr-key').addEventListener('input', function (e) { state.qrPublicKey = e.target.value; remember(); updateSupportsSummary(); });
    $('f-station-mode').addEventListener('change', function (e) { state.stationMode = !!e.target.checked; remember(); updateSupportsSummary(); });

    var titleTimer = 0;
    $('f-title').addEventListener('input', function (e) {
      state.title = e.target.value;
      remember();
      clearTimeout(titleTimer);
      titleTimer = setTimeout(function () { if (step === 3) buildNow(); }, 180);
    });

    $('f-batch-names').addEventListener('input', function () {
      var list = batchList();
      var nextSingle = list.names.length === 1 ? list.names[0] : '';
      var prevSingle = built && built.learner ? built.learner : '';
      drawBatch();
      if (step === 3 && nextSingle !== prevSingle) buildNow();
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountBatchListHelper === 'function') {
      window.AlloPacketHandoff.mountBatchListHelper($('f-batch-names'), { maxNames: MAX_STUDENTS, announce: announce });
    }

    var tabs = document.querySelectorAll('.step-tab[data-go]');
    for (var ti = 0; ti < tabs.length; ti++) {
      (function (tab) {
        tab.addEventListener('click', function () { gotoStep(Number(tab.getAttribute('data-go')) || 1, true); });
      })(tabs[ti]);
    }
    $('next-1').addEventListener('click', function () { gotoStep(2, true); });
    $('back-2').addEventListener('click', function () { gotoStep(1, true); });
    $('next-2').addEventListener('click', function () { gotoStep(3, true); });
    $('back-3').addEventListener('click', function () { gotoStep(2, true); });
    $('retry').addEventListener('click', buildNow);
    $('fix-choices').addEventListener('click', function () { gotoStep(2, true); });
    $('save').addEventListener('click', saveFile);
    $('batch-make').addEventListener('click', saveBatchZip);

    var paperFold = $('paper-sel-fold');
    if (paperFold) {
      paperFold.addEventListener('toggle', function () {
        var sheet = $('paper-sel-sheet');
        if (sheet) sheet.hidden = !(paperFold.open && sheet.getAttribute('data-ready') === '1');
      });
    }
    var paperBtn = $('print-paper-sel');
    if (paperBtn) {
      paperBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var sheet = $('paper-sel-sheet');
        if (!sheet || sheet.getAttribute('data-ready') !== '1') return;
        if (paperFold) paperFold.open = true;
        sheet.hidden = false;
        announce('Opening print dialog for the desk toolkit sheet.');
        try { window.print(); } catch (_) {}
      });
    }
    var viewSelDiBtn = $('view-di-script');
    if (viewSelDiBtn) {
      viewSelDiBtn.addEventListener('click', function () {
        if (!built || !builtCfg) buildNow();
        var ho = window.AlloPacketHandoff;
        var payload = buildSelCoachingCfg(builtCfg);
        var openWith = function (pc) {
          if (pc && typeof pc.openSelCoachingScript === 'function') { pc.openSelCoachingScript(payload); return true; }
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
    }
    var dlSelDiBtn = $('download-di-script');
    if (dlSelDiBtn) {
      dlSelDiBtn.addEventListener('click', function () {
        if (!built || !builtCfg) buildNow();
        var ho = window.AlloPacketHandoff;
        if (!ho || typeof ho.buildSelCoachingScriptHtml !== 'function') return;
        var html = ho.buildSelCoachingScriptHtml(buildSelCoachingCfg(builtCfg));
        if (!html) return;
        var stem = String((builtCfg && builtCfg.title) || 'sel-toolkit').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'sel-toolkit';
        downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), stem + '-coaching-script.html');
        announce('Downloaded Teach-When-Calm coaching script.');
      });
    }
    var docxBtn = $('download-docx');
    if (docxBtn) {
      docxBtn.addEventListener('click', function () { downloadSelDocx(); });
    }
    var bundleBtn = $('download-bundle');
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () { downloadSelClassroomBundle(); });
    }
    var printHtmlBtn = $('download-print-html');
    if (printHtmlBtn) {
      printHtmlBtn.addEventListener('click', function () {
        if (!built || !builtCfg) buildNow();
        var html = buildPrintableSelHtml(builtCfg);
        if (!html) return;
        var stem = String((builtCfg && builtCfg.title) || 'sel-toolkit').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'sel-toolkit';
        downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), stem + '-printable.html');
        announce('Downloaded printable toolkit sheet.');
      });
    }
    var refreshPrintOpts = function () {
      if ($('f-ws-font')) state.wsFont = normalizePrintFont($('f-ws-font').value);
      if ($('f-ws-page-size')) state.wsPageSize = normalizePageSize($('f-ws-page-size').value);
      remember();
      if (built && builtCfg) drawPaperSheet(builtCfg, built);
    };
    if ($('f-ws-font')) $('f-ws-font').addEventListener('change', refreshPrintOpts);
    if ($('f-ws-page-size')) $('f-ws-page-size').addEventListener('change', refreshPrintOpts);

    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) handleReopenFile(e.target.files[0]);
      e.target.value = '';
    });
    $('reopen-close').addEventListener('click', function () { reopenPending = null; $('reopen-note').hidden = true; });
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
    var reopenBox = $('reopen');
    reopenBox.addEventListener('dragover', function (e) { e.preventDefault(); reopenBox.classList.add('is-dropping'); });
    reopenBox.addEventListener('dragleave', function () { reopenBox.classList.remove('is-dropping'); });
    reopenBox.addEventListener('drop', function (e) {
      e.preventDefault();
      reopenBox.classList.remove('is-dropping');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleReopenFile(e.dataTransfer.files[0]);
    });

    var scopeFold = $('sel-scope-fold');
    if (scopeFold) {
      scopeFold.addEventListener('toggle', function () {
        if (scopeFold.open) initScopeFold();
      });
    }
    if ($('sel-scope-grade')) {
      $('sel-scope-grade').addEventListener('change', function () {
        ensureScopeSequence().then(function (mod) { if (mod) populateScopeWeeks(mod); });
      });
    }
    if ($('sel-scope-week')) {
      $('sel-scope-week').addEventListener('change', function () {
        ensureScopeSequence().then(function (mod) { if (mod) renderScopePreview(mod); });
      });
    }
    if ($('sel-scope-dl-script')) $('sel-scope-dl-script').addEventListener('click', function () { downloadScopeExport('script'); });
    if ($('sel-scope-dl-family')) $('sel-scope-dl-family').addEventListener('click', function () { downloadScopeExport('family'); });
    if ($('sel-scope-dl-pacing')) $('sel-scope-dl-pacing').addEventListener('click', function () { downloadScopeExport('pacing'); });

    $('forget').addEventListener('click', function () {
      try { localStorage.removeItem(STORE_KEY); } catch (_) {}
      try {
        var scopeMod = window.AlloSelScopeSequence30Wk;
        if (scopeMod && scopeMod.CICO && scopeMod.CICO.STORE_KEY) localStorage.removeItem(scopeMod.CICO.STORE_KEY);
        if (scopeMod && scopeMod._cicoInstance && typeof scopeMod._cicoInstance.reset === 'function') scopeMod._cicoInstance.reset();
        if (scopeMod && scopeMod._mtssInstance && typeof scopeMod._mtssInstance.reset === 'function') scopeMod._mtssInstance.reset();
      } catch (_) {}
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.clearSavedQrPublicKey === 'function') window.AlloPacketHandoff.clearSavedQrPublicKey();
      state = defaultState();
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      setText('forget-said', 'Choices removed on this device.');
      gotoStep(1, false);
    });
  }

  var activeSelRole = 'advisory';

  function setSelRole(roleId, focusTab) {
    var nextRole = /^(advisory|counselor|family)$/.test(roleId) ? roleId : 'advisory';
    activeSelRole = nextRole;
    var tabBar = $('sel-role-tabs');
    if (tabBar) {
      var tabs = Array.prototype.slice.call(tabBar.querySelectorAll('[data-sel-role]'));
      tabs.forEach(function (btn) {
        var isOn = btn.getAttribute('data-sel-role') === nextRole;
        btn.setAttribute('aria-selected', String(isOn));
        btn.tabIndex = isOn ? 0 : -1;
        if (isOn && focusTab && typeof btn.focus === 'function') btn.focus();
      });
    }
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-sel-role-panel]'));
    panels.forEach(function (panel) {
      var isOn = panel.getAttribute('data-sel-role-panel') === nextRole;
      panel.classList.toggle('sel-role-hidden', !isOn);
    });
    if (nextRole === 'advisory' && $('sel-scope-fold')) $('sel-scope-fold').open = true;
    if (nextRole === 'counselor') {
      if ($('sel-mtss-fold')) $('sel-mtss-fold').open = true;
      if ($('sel-cico-fold')) $('sel-cico-fold').open = true;
    }
    if (nextRole === 'family' && $('sel-ppra-circles-fold')) $('sel-ppra-circles-fold').open = true;
    var roleLabels = {
      advisory: 'Teach Advisory',
      counselor: 'Counselor MTSS and CICO',
      family: 'Family PPRA, Calendar and Circles'
    };
    announce('Switched SEL view to ' + (roleLabels[nextRole] || nextRole) + '.');
  }

  function roleFromHash() {
    var h = (window.location && window.location.hash) ? String(window.location.hash).trim() : '';
    if (/^#(?:ppra|family|circles)(?:&|$)/i.test(h)) return 'family';
    if (/^#(?:counselor|mtss|cico)(?:&|$)/i.test(h)) return 'counselor';
    if (/^#advisory(?:&|$)/i.test(h)) return 'advisory';
    return '';
  }

  function bandFromHash() {
    var h = (window.location && window.location.hash) ? String(window.location.hash).trim() : '';
    var m = /(?:^#|&)band=([^&]+)/i.exec(h);
    if (!m) return '';
    try {
      var val = decodeURIComponent(m[1]).trim().toUpperCase();
      return /^(?:K-2|3-5|K-5|6-8|9-12)$/.test(val) ? val : '';
    } catch (_) {
      return '';
    }
  }

  function applyBandFromHash() {
    var b = bandFromHash();
    if (!b) return;
    var scopeBand = $('sel-scope-band');
    if (scopeBand && Array.prototype.some.call(scopeBand.options || [], function (o) { return o.value === b; })) {
      scopeBand.value = b;
      scopeBand.dispatchEvent(new Event('change', { bubbles: true }));
    }
    var famBand = $('sel-family-band');
    if (famBand && Array.prototype.some.call(famBand.options || [], function (o) { return o.value === b; })) {
      famBand.value = b;
      famBand.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function extractLangParam(raw) {
    var s = String(raw || '').replace(/^[?#]/, '').trim();
    if (!s) return '';
    var m = /(?:^|&)lang=([^&]+)/i.exec(s);
    if (!m) return '';
    try {
      var decoded = decodeURIComponent(m[1].replace(/\+/g, ' ')).trim().toLowerCase();
      var primary = decoded.split(/[-_]/)[0];
      return /^[a-z]{2}$/.test(primary) ? primary : '';
    } catch (_) {
      return '';
    }
  }

  function parseLangFromUrl(searchStr, hashStr, preferHash) {
    return preferHash
      ? (extractLangParam(hashStr) || extractLangParam(searchStr))
      : (extractLangParam(searchStr) || extractLangParam(hashStr));
  }

  function langFromUrl(preferHash) {
    if (!window.location) return '';
    return parseLangFromUrl(window.location.search || '', window.location.hash || '', !!preferHash);
  }

  function applySelectLang(selectEl, code) {
    if (!selectEl || !code) return false;
    var hasOpt = Array.prototype.some.call(selectEl.options || [], function (o) { return o.value === code; });
    if (!hasOpt) return false;
    if (selectEl.value !== code) {
      selectEl.value = code;
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return true;
  }

  function applyLangFromUrl(preferHash) {
    var code = langFromUrl(preferHash);
    if (!code) return '';
    var applied = false;
    var ids = ['ppra-lang', 'sel-family-lang', 'sel-scope-lang'];
    for (var i = 0; i < ids.length; i++) {
      if (applySelectLang($(ids[i]), code)) applied = true;
    }
    return applied ? code : '';
  }

  function svgNamespaceFor(doc) {
    var existing = doc && (doc.querySelector('.brand svg') || doc.querySelector('svg'));
    if (existing && existing.namespaceURI) return existing.namespaceURI;
    try {
      var parsed = new DOMParser().parseFromString('<svg></svg>', 'text/html');
      var node = parsed && parsed.querySelector('svg');
      if (node && node.namespaceURI) return node.namespaceURI;
    } catch (_) {}
    return '';
  }

  function buildOfflineQrSvg(payloadText, ariaLabel) {
    var qrLib = window.AlloPacketQrCrypto;
    if (!qrLib || typeof qrLib.qrMatrix !== 'function') return null;
    var ns = svgNamespaceFor(document);
    if (!ns || typeof document.createElementNS !== 'function') return null;
    var qr = qrLib.qrMatrix(String(payloadText || ''));
    var qz = 4;
    var total = qr.size + qz * 2;
    var svgEl = document.createElementNS(ns, 'svg');
    svgEl.setAttribute('viewBox', '0 0 ' + total + ' ' + total);
    svgEl.setAttribute('role', 'img');
    svgEl.setAttribute('focusable', 'false');
    svgEl.setAttribute('aria-label', ariaLabel || 'QR code for SEL class link');
    svgEl.setAttribute('class', 'assign-qr-svg');
    svgEl.setAttribute('shape-rendering', 'crispEdges');
    svgEl.setAttribute('data-qr-version', String(qr.version));
    svgEl.setAttribute('data-qr-size', String(qr.size));

    var bg = document.createElementNS(ns, 'rect');
    bg.setAttribute('x', '0');
    bg.setAttribute('y', '0');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#ffffff');
    svgEl.appendChild(bg);

    var cmds = [];
    for (var y = 0; y < qr.size; y++) {
      var runStart = -1;
      for (var x = 0; x <= qr.size; x++) {
        var dark = x < qr.size && qr.modules[y * qr.size + x] === 1;
        if (dark && runStart < 0) runStart = x;
        else if (!dark && runStart >= 0) {
          var runLen = x - runStart;
          cmds.push('M' + (runStart + qz) + ' ' + (y + qz) + 'h' + runLen + 'v1h-' + runLen + 'z');
          runStart = -1;
        }
      }
    }
    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', cmds.join(''));
    path.setAttribute('fill', '#000000');
    svgEl.appendChild(path);
    return { svg: svgEl, version: qr.version, size: qr.size };
  }

  function currentSelAssignContext() {
    var baseUrl = String((window.location && window.location.href) || 'packets-sel.html').split('#')[0];
    var role = activeSelRole || 'advisory';
    var band = '';
    if (role === 'family') {
      band = ($('sel-family-band') && $('sel-family-band').value) || '';
    } else if (role === 'advisory') {
      band = ($('sel-scope-band') && $('sel-scope-band').value) || '';
    }
    var hashPart = role === 'family' ? '#ppra' : (role === 'counselor' ? '#counselor' : '#advisory');
    if (band) hashPart += '&band=' + encodeURIComponent(band);
    var directUrl = baseUrl + hashPart;
    var roleTitle = role === 'family'
      ? 'Family PPRA Notice, Calendar & Restorative Circles'
      : (role === 'counselor'
        ? 'Counselor MTSS & CICO Companion'
        : ((state && state.title) ? String(state.title).trim() : 'Focus & Calm-Down Toolkit'));
    return {
      role: role,
      band: band,
      title: roleTitle + (band ? (' (Grades ' + band + ')') : ''),
      directUrl: directUrl,
    };
  }

  function buildSelAssignBlurb(ctx) {
    var c = ctx || currentSelAssignContext();
    var dirs = c.role === 'family'
      ? 'Open the link below to view the 12-language PPRA Caregiver Notice Kit, school-year advisory calendar, and restorative circle prompts. No account or personal student information is required.'
      : (c.role === 'counselor'
        ? 'Open the link below for the offline Counselor MTSS Fidelity Rollup and Tier 3 CICO Companion. Use pseudonym student codes only (never real names).'
        : 'Open the link below on your Chromebook or device for today’s calm focus and self-regulation routine. No account is needed, nothing is graded, and personal notes stay private on your screen.');
    return [
      'Activity: ' + c.title,
      'Directions: ' + dirs,
      'Link: ' + c.directUrl,
    ].join('\n\n');
  }

  function wireSelAssignModal() {
    var btn = $('sel-assign-btn');
    var modal = $('sel-assign-modal');
    var card = $('sel-assign-card');
    var closeBtn = $('sel-assign-close');
    var linkInput = $('sel-assign-link-input');
    var copyLinkBtn = $('sel-assign-copy-link');
    var qrHost = $('sel-assign-qr-host');
    var qrCaption = $('sel-assign-qr-caption');
    var fullBtn = $('sel-assign-fullscreen');
    var blurbEl = $('sel-assign-blurb');
    var copyBlurbBtn = $('sel-assign-copy-blurb');
    var statusEl = $('sel-assign-status');
    if (!btn || !modal || modal.getAttribute('data-wired')) return;
    modal.setAttribute('data-wired', '1');

    function copyText(val, fieldEl, okMsg) {
      var done = function () {
        if (statusEl) statusEl.textContent = okMsg;
        announce(okMsg);
      };
      var fallback = function () {
        var copied = false;
        try {
          if (fieldEl && typeof fieldEl.focus === 'function') { fieldEl.focus(); fieldEl.select(); }
          if (typeof document.execCommand === 'function') copied = document.execCommand('copy');
        } catch (_) { copied = false; }
        if (copied) done();
        else if (statusEl) statusEl.textContent = 'Clipboard blocked in this browser. The text is selected — press Ctrl+C (or Cmd+C) to copy.';
      };
      try {
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(val).then(done, fallback);
        } else {
          fallback();
        }
      } catch (_) { fallback(); }
    }

    function renderModal() {
      var ctx = currentSelAssignContext();
      if (linkInput) linkInput.value = ctx.directUrl;
      if (blurbEl) blurbEl.value = buildSelAssignBlurb(ctx);
      if (qrHost) {
        qrHost.textContent = '';
        var builtQr = buildOfflineQrSvg(ctx.directUrl, 'QR code for ' + ctx.title + ' (' + ctx.directUrl + ')');
        if (builtQr && builtQr.svg) {
          qrHost.appendChild(builtQr.svg);
          if (qrCaption) {
            qrCaption.textContent = 'Offline ISO/IEC 18004 QR (Version ' + builtQr.version + ' · ' + builtQr.size + '×' + builtQr.size + ' modules) — zero network.';
          }
        } else if (qrCaption) {
          qrCaption.textContent = 'Offline QR encoder unavailable.';
        }
      }
      if (statusEl) statusEl.textContent = '';
    }

    function setFullscreen(on) {
      var active = !!on;
      modal.classList.toggle('assign-modal-fullscreen', active);
      if (fullBtn) {
        fullBtn.setAttribute('aria-pressed', String(active));
        fullBtn.textContent = active ? 'Exit Fullscreen QR' : 'Fullscreen Board QR';
      }
      if (active && card && typeof card.requestFullscreen === 'function') {
        try { card.requestFullscreen().catch(function () {}); } catch (_) {}
      } else if (!active && document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        try { document.exitFullscreen().catch(function () {}); } catch (_) {}
      }
    }

    function closeModal() {
      if (modal.hidden) return;
      setFullscreen(false);
      modal.hidden = true;
      if (typeof btn.focus === 'function') btn.focus();
    }

    function openModal() {
      renderModal();
      modal.hidden = false;
      if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
    }

    btn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) closeModal();
    });
    modal.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        if (modal.classList.contains('assign-modal-fullscreen')) setFullscreen(false);
        else closeModal();
      }
    });
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', function () {
        copyText(linkInput ? linkInput.value : '', linkInput, 'Copied direct SEL link to clipboard.');
      });
    }
    if (copyBlurbBtn) {
      copyBlurbBtn.addEventListener('click', function () {
        copyText(blurbEl ? blurbEl.value : '', blurbEl, 'Copied Google Classroom blurb (zero PII) to clipboard.');
      });
    }
    if (fullBtn) {
      fullBtn.addEventListener('click', function () {
        setFullscreen(!modal.classList.contains('assign-modal-fullscreen'));
      });
    }
  }

  function wireSelRoleTabs() {
    var tabBar = $('sel-role-tabs');
    if (!tabBar || tabBar.getAttribute('data-wired')) return;
    tabBar.setAttribute('data-wired', '1');
    var tabs = Array.prototype.slice.call(tabBar.querySelectorAll('[data-sel-role]'));
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setSelRole(btn.getAttribute('data-sel-role'), false);
      });
    });
    tabBar.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight' && ev.key !== 'Home' && ev.key !== 'End') return;
      var idx = tabs.indexOf(document.activeElement);
      if (idx < 0 && ev.target) idx = tabs.indexOf(ev.target);
      if (idx < 0) return;
      ev.preventDefault();
      var nextIdx = ev.key === 'Home' ? 0
        : (ev.key === 'End' ? tabs.length - 1
          : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length);
      setSelRole(tabs[nextIdx].getAttribute('data-sel-role'), true);
    });
    window.addEventListener('hashchange', function () {
      var fromHash = roleFromHash();
      if (fromHash) setSelRole(fromHash, false);
      applyBandFromHash();
      applyLangFromUrl(true);
    });
    window.addEventListener('alloflow:advisory-ready', function () {
      applyBandFromHash();
      applyLangFromUrl(false);
    });
    setSelRole(roleFromHash() || 'advisory', false);
    applyBandFromHash();
    applyLangFromUrl(false);
  }

  function wireFamilyLettersCard() {
    var card = $('sel-family-letters-card');
    var bandSel = $('sel-family-band');
    var weekSel = $('sel-family-week');
    var langSel = $('sel-family-lang');
    var dlBtn = $('sel-family-letter-dl');
    if (!bandSel || !weekSel || !langSel || !dlBtn) return;
    if (card && card.getAttribute('data-wired')) return;
    if (card) card.setAttribute('data-wired', '1');

    function populate() {
      var scopeMod = window.AlloSelScopeSequence30Wk;
      if (!scopeMod) return;
      if (!weekSel.options.length && typeof scopeMod.listWeeks === 'function') {
        var weeks = scopeMod.listWeeks(bandSel.value || 'K-2');
        weeks.forEach(function (w) {
          var opt = document.createElement('option');
          opt.value = String(w.week);
          opt.textContent = 'Week ' + w.week + ' · ' + w.title;
          weekSel.appendChild(opt);
        });
      }
      if (!langSel.options.length && typeof scopeMod.listLanguages === 'function') {
        var langs = scopeMod.listLanguages();
        langs.forEach(function (l) {
          var opt = document.createElement('option');
          opt.value = l.code;
          opt.textContent = (l.nativeName || l.label || l.code) + (l.dir === 'rtl' ? ' (RTL)' : '');
          langSel.appendChild(opt);
        });
      }
      applyLangFromUrl(false);
    }

    populate();
    window.addEventListener('alloflow:advisory-ready', populate);

    bandSel.addEventListener('change', function () {
      var scopeMod = window.AlloSelScopeSequence30Wk;
      if (!scopeMod || typeof scopeMod.listWeeks !== 'function') return;
      var prev = weekSel.value || '1';
      weekSel.textContent = '';
      scopeMod.listWeeks(bandSel.value || 'K-2').forEach(function (w) {
        var opt = document.createElement('option');
        opt.value = String(w.week);
        opt.textContent = 'Week ' + w.week + ' · ' + w.title;
        weekSel.appendChild(opt);
      });
      weekSel.value = prev;
    });

    dlBtn.addEventListener('click', function () {
      var scopeMod = window.AlloSelScopeSequence30Wk;
      if (!scopeMod || typeof scopeMod.buildFamilyLetterHtml !== 'function') {
        setText('sel-family-letter-status', 'Advisory materials are still loading.');
        return;
      }
      var wk = Math.max(1, Math.min(30, Number(weekSel.value) || 1));
      var band = bandSel.value || 'K-2';
      var lang = langSel.value || 'en';
      var html = scopeMod.buildFamilyLetterHtml(wk, band, lang);
      var fname = 'family-letter-week-' + wk + '-' + band.toLowerCase() + '-' + lang + '.html';
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
      setText('sel-family-letter-status', 'Downloaded ' + fname + '.');
      announce('Downloaded 12-language family letter ' + fname + '.');
    });
  }

  function start() {
    wireSelRoleTabs();
    wireFamilyLettersCard();
    wireSelAssignModal();
    builder = window.AlloPacketSel || null;
    loader = window.AlloWordSoundsTakeHome || null;
    bilingualMod = window.AlloPacketStationBilingual || null;
    verifyCore = window.AlloPacketVerify || null;

    $('loading').hidden = true;
    if (!builder || !loader) {
      $('load-problem').hidden = false;
      return;
    }
    $('reopen').hidden = false;
    state = recall();
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'sel', initial: defaultState(), get: function () { return state; },
      validate: function (s) { return s.activity === 'mixed' || builder.ACTIVITIES.indexOf(s.activity) >= 0; },
      apply: function (next, startup) {
        state = next;
        if (startup) return;
        resetPreview();
        built = null;
        drawBilingualPills();
        gotoStep(1, true);
      }
    });
    if (drafts) drafts.loadLocal();
    if ($('f-ws-font')) $('f-ws-font').value = normalizePrintFont(state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = normalizePageSize(state.wsPageSize);
    wireEvents();
    window.addEventListener('pagehide', resetPreview);
    gotoStep(1, false);
    checkHandoff();
  }

  window.AlloPacketSelMaker = {
    QUICK_BOARDS: (window.AlloPacketSel && typeof window.AlloPacketSel.quickBoards === 'function') ? window.AlloPacketSel.quickBoards() : [],
    WS_PRINT_FONTS: WS_PRINT_FONTS,
    getPrintOpts: getPrintOpts,
    buildPrintableSelHtml: buildPrintableSelHtml,
    buildSelDocxPayload: buildSelDocxPayload,
    downloadSelDocx: downloadSelDocx,
    downloadClassroomBundle: downloadSelClassroomBundle,
    getState: function () { return state; },
    getActiveRole: function () { return activeSelRole; },
    setRole: setSelRole,
    parseLangFromUrl: parseLangFromUrl,
    applyLangFromUrl: applyLangFromUrl,
    buildOfflineQrSvg: buildOfflineQrSvg,
    buildAssignBlurb: buildSelAssignBlurb,
    getAssignContext: currentSelAssignContext,
    getScopeSequence: function () { return window.AlloSelScopeSequence30Wk || null; },
    getMtssRollup: function () { return (window.AlloSelScopeSequence30Wk && window.AlloSelScopeSequence30Wk.MTSS) || null; },
    getPpraKit: function () { return (window.AlloSelScopeSequence30Wk && window.AlloSelScopeSequence30Wk.PPRA) || null; },
    getRestorativeCircles: function () { return (window.AlloSelScopeSequence30Wk && window.AlloSelScopeSequence30Wk.CIRCLES) || null; },
    getPacingCalendar: function () { return (window.AlloSelScopeSequence30Wk && window.AlloSelScopeSequence30Wk.CALENDAR) || null; },
  };

  wireSelRoleTabs();
  wireFamilyLettersCard();
  wireSelAssignModal();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
