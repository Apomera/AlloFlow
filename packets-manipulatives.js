// Educator maker controller for packets-manipulatives.html (Base-Ten Blocks, Fraction Bars, Interactive Number Line, Balance-Scale Equations, Interactive Clock & Elapsed Time, Area Model & Multiplication Arrays).
// Everything runs in this browser tab. Zero network, zero cookies, zero markup strings.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-manipulatives/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;

  function studioHelpers() {
    return (typeof window !== 'undefined' && window.AlloPacketStudioHelpers) ? window.AlloPacketStudioHelpers : null;
  }
  function parseJsonHelper(raw, fallback) {
    var sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { fallback: fallback });
    if (typeof raw !== 'string' || !raw) return fallback;
    try {
      return JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return fallback;
    }
  }
  function fileWithinLimit(file, maxBytes) {
    var sh = studioHelpers();
    if (sh && typeof sh.isFileWithinLimit === 'function') return sh.isFileWithinLimit(file, maxBytes);
    return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0 && file.size <= maxBytes);
  }

  var FORMAT_HINTS = {
    manip_base_ten: 'One problem per line: TargetNumber | Prompt | value or exact | optional start=H,T,O | optional hint | optional example=.... Example: 34 | Build 34 with base-ten blocks. | value',
    manip_fraction_bars: 'One problem per line: equiv|exact|add, TargetFrac (e.g. 2/4), Prompt, optional refs (1/2 or 1/2+1/4), optional hint. Or: compare | 2/3 > 3/6 | Prompt | optional hint.',
    manip_number_line: 'One problem per line: Start | Target | Min..Max (or Min..Max/4 for fourths) | Prompt | optional hint. Example: 6 | 13 | 0..20 | Start at 6 and hop +7.',
    manip_balance_scale: 'One problem per line: Equation (ax + b = c) | Prompt | optional hint. Example: 2x + 2 = 10 | Solve 2x + 2 = 10 on the balance scale.',
    manip_clock: 'One problem per line: set | TargetTime | Prompt | optional hint OR read | TargetTime | Prompt | optional hint OR elapsed | StartTime | TargetTime | Prompt | optional hint. Example: read | 3:15 | Read the analog clock.',
    manip_area_model: 'One problem per line: array | RowsxCols | Prompt | optional hint OR partial | 2digitx1digit | Prompt | optional hint OR partial2x2 | 2digitx2digit | Prompt | optional hint. Example: partial2x2 | 14x23 | Use the 4-box area model.',
  };

  var $ = function (id) { return document.getElementById(id); };
  var builder = null;
  var loader = null;
  var bilingualMod = null;
  var verifyCore = null;
  var step = 1;
  var built = null;
  var builtLearner = '';
  var previewSession = null;
  var previewUrl = '';
  var activeFilter = 'all';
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

  function ensureSrStatus() {
    var node = $('manip-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'manip-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    }
    return node;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
    setText('live-status', '');
    setTimeout(function () { setText('live-status', text); }, 25);
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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

  function applyCvdPalette(on) {
    var active = !!on;
    if (typeof document !== 'undefined' && document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('manip-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function mountCvdPaletteToggle() {
    if ($('manip-cvd-toggle') || typeof document === 'undefined') return $('manip-cvd-toggle');
    var host = $('tool-filters') || ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'manip-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', function () {
      state.cvdPalette = !state.cvdPalette;
      applyCvdPalette(state.cvdPalette);
      remember();
      if (built && builtCfg) drawPaperSheet(builtCfg, built);
      announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    });
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }

  function fileSize(bytes) {
    if (!(bytes > 0)) return '0 KB';
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function splitLines(text) {
    return String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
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


  // Keep the practice preference when a teacher switches to a one-try check.
  // A check never passes that preference to the student file.
  var LABEL_HELP = {
    manip_fraction_bars: {
      what: 'Unit fractions, shaded totals and comparison bars',
      after: 'Students build their own bars. Labels appear after the first answer.',
    },
    manip_base_ten: {
      what: 'Block counts and the total value',
      after: 'Students see the block counts. The total appears when the problem is solved.',
    },
    manip_number_line: {
      what: 'Numbers between the main marks on the line',
      after: 'The main marks stay visible. Extra numbers appear after students check their first answer.',
    },
    manip_balance_scale: {
      what: 'The divisor and the reminder to enter the value of x',
      after: 'Students choose how to split both sides. A reminder appears when x is alone.',
    },
    manip_clock: {
      what: 'Five-minute marks and the digital display for setting a clock',
      after: 'Students can ask to see the digital time when setting a clock. Five-minute marks appear after a try.',
    },
    manip_area_model: {
      what: 'Array totals and partial-product equations',
      after: 'Students use the array first. Products and partial-product equations appear with feedback.',
    },
  };

  function labelMode(value) {
    return value === 'always' || value === 'never' ? value : 'after';
  }

  function labelKey(activity) {
    return activity === 'manip_fraction_bars' ? 'fractionLabelMode' : 'manipLabelMode';
  }

  function labelPlan(source) {
    var activity = source.activity;
    var isCheck = source.mode === 'probe';
    var mode = isCheck ? 'never' : labelMode(source[labelKey(activity)]);
    var info = LABEL_HELP[activity];
    return {
      mode: mode,
      title: activity === 'manip_fraction_bars' ? 'Fraction labels' : 'Extra labels',
      choice: isCheck ? 'Hidden in Check' : mode === 'always' ? 'Show while solving' : mode === 'never' ? 'Keep hidden' : 'Let students try first',
      help: isCheck ? 'Check mode hides ' + info.what.charAt(0).toLowerCase() + info.what.slice(1) + '.'
        : mode === 'after' ? info.after
        : info.what + (mode === 'always' ? ' appear during practice.' : ' stay hidden during practice.'),
    };
  }

  function showLabelChoice() {
    var plan = labelPlan(state);
    var frac = state.activity === 'manip_fraction_bars';
    ['frac', 'manip'].forEach(function (id) {
      var visible = (id === 'frac') === frac;
      $(id + '-labels-field').hidden = !visible;
      var select = $('f-' + id + '-labels');
      select.disabled = !visible || state.mode === 'probe';
      if (visible) {
        select.value = plan.mode;
        setText(id + '-labels-hint', plan.help);
      }
    });
  }

  function defaultState() {
    var first = builder.STARTER_SETS[0];
    var texts = {};
    builder.ACTIVITIES.forEach(function (act) {
      var st = builder.defaultStarterFor(act);
      texts[act] = builder.formatItemsText(act, st.items);
    });
    return {
      starterId: first.id,
      activity: first.activity,
      mode: 'practice',
      title: first.title,
      adaptiveScaffold: false,
      fractionLabelMode: 'after',
      manipLabelMode: 'after',
      form: 'Form A',
      timeLimitMin: '',
      teacherCode: '',
      // 2026-11-29: on unless the teacher turns it off, so a check measures the math and not reading.
      allowReadAloudInCheck: true,
      itemsByActivity: texts,
      homeLanguages: [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
      wsForm: 'A',
      wsEasier: false,
      wsFont: 'arial',
      wsPageSize: 'letter',
      wsReflection: false,
      cvdPalette: false,
    };
  }

  // Saved choices carry READ_ALOUD_RULE. Choices saved before 2026-11-29 do not, and their Read aloud value was
  // only the old default (off), so it is not taken as the teacher's choice: those teachers get the new default once.
  var READ_ALOUD_RULE = 2;
  var READ_ALOUD_ON_SAID = 'On. Students can press Read aloud. Results show when it was used.';
  // What the builder is given: false = no Read aloud in the check; undefined = Read aloud is there. It is never
  // true, because true labels the file as a read-aloud accommodation, and a button every student has is not one.
  function readAloudForBuild() {
    return state.allowReadAloudInCheck === false ? false : undefined;
  }

  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    try {
      var toSave = Object.assign({}, state, { teacherCode: '', readAloudRule: READ_ALOUD_RULE });
      var serialized = JSON.stringify(toSave);
      var sh = studioHelpers();
      if (sh && typeof sh.writeStorageItem === 'function' && typeof window !== 'undefined') {
        sh.writeStorageItem(window, STORE_KEY, serialized);
      } else {
        localStorage.setItem(STORE_KEY, serialized);
      }
    } catch (_) {}
  }

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var sh = studioHelpers();
      var winRef = typeof window !== 'undefined' ? window : null;
      var raw = '';
      if (sh && typeof sh.readStorageItem === 'function' && winRef) {
        raw = sh.readStorageItem(winRef, SHARED_UDL_KEY, '') || '';
      } else {
        var ls = winRef ? winRef.localStorage : (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!ls || typeof ls.getItem !== 'function') return empty;
        raw = ls.getItem(SHARED_UDL_KEY);
      }
      if (!raw) return empty;
      var parsed = parseJsonHelper(raw, null);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var frmRaw = typeof parsed.form === 'string' ? parsed.form.trim().toLowerCase() : '';
      var frm = frmRaw === 'a' ? 'A' : (frmRaw === 'b' ? 'B' : (frmRaw === 'c' ? 'C' : (frmRaw === 'mix' ? 'mix' : '')));
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: frm,
        bilingualLang: /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : '',
      };
    } catch (_) {
      return empty;
    }
  }
  function applySharedUdlDefaults(base) {
    var udl = readSharedUdlDefaults();
    if (udl.fontFamily) base.wsFont = wsNormalizeFontFamily(udl.fontFamily);
    if (udl.pageSize) base.wsPageSize = wsNormalizePageSize(udl.pageSize);
    if (udl.form) base.wsForm = wsNormalizeForm(udl.form);
    if (udl.bilingualLang) base.homeLanguages = [udl.bilingualLang];
    return base;
  }

  function recall() {
    var base = defaultState();
    try {
      var sh = studioHelpers();
      var raw = (sh && typeof sh.readStorageItem === 'function' && typeof window !== 'undefined')
        ? sh.readStorageItem(window, STORE_KEY, '')
        : localStorage.getItem(STORE_KEY);
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = parseJsonHelper(raw, null);
      if (!parsed || typeof parsed !== 'object') return base;
      if (builder.ACTIVITIES.indexOf(parsed.activity) >= 0) base.activity = parsed.activity;
      if (typeof parsed.starterId === 'string') base.starterId = parsed.starterId;
      if (parsed.mode === 'probe' || parsed.mode === 'practice') base.mode = parsed.mode;
      if (typeof parsed.title === 'string' && parsed.title.trim()) base.title = parsed.title;
      base.adaptiveScaffold = !!parsed.adaptiveScaffold;
      base.fractionLabelMode = labelMode(parsed.fractionLabelMode);
      base.manipLabelMode = labelMode(parsed.manipLabelMode);
      if (typeof parsed.form === 'string') base.form = parsed.form;
      if (parsed.timeLimitMin != null) base.timeLimitMin = String(parsed.timeLimitMin);
      base.allowReadAloudInCheck = parsed.readAloudRule === READ_ALOUD_RULE ? parsed.allowReadAloudInCheck !== false : true;
      if (parsed.itemsByActivity && typeof parsed.itemsByActivity === 'object') {
        builder.ACTIVITIES.forEach(function (act) {
          if (typeof parsed.itemsByActivity[act] === 'string' && parsed.itemsByActivity[act].trim()) {
            base.itemsByActivity[act] = parsed.itemsByActivity[act];
          }
        });
      }
      if (Array.isArray(parsed.homeLanguages)) {
        base.homeLanguages = parsed.homeLanguages.filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c); });
      }
      if (typeof parsed.glossaryText === 'string') base.glossaryText = parsed.glossaryText;
      base.stationMode = !!parsed.stationMode;
      if (typeof parsed.qrPublicKey === 'string') base.qrPublicKey = parsed.qrPublicKey;
      base.wsForm = wsNormalizeForm(parsed.wsForm);
      base.wsEasier = !!parsed.wsEasier;
      base.wsFont = wsNormalizeFontFamily(parsed.wsFont);
      base.wsPageSize = wsNormalizePageSize(parsed.wsPageSize);
      base.wsReflection = !!parsed.wsReflection;
      base.cvdPalette = !!parsed.cvdPalette;
    } catch (_) {}
    return base;
  }

  function applyStarter(starter, workingCopy) {
    state.starterId = starter.id;
    state.activity = starter.activity;
    state.title = starter.title;
    state.itemsByActivity[starter.activity] = builder.formatItemsText(starter.activity, starter.items);
    if (!workingCopy) remember();
    drawStep1();
    if (step === 2) drawStep2();
    announce('Loaded starter set: ' + starter.name + '.');
  }

  function drawStarters() {
    var list = $('starter-list');
    if (!list) return;
    list.textContent = '';
    var shown = builder.STARTER_SETS.filter(function (s) {
      return activeFilter === 'all' || s.activity === activeFilter;
    });
    shown.forEach(function (s) {
      var actTitle = builder.ADAPTERS[s.activity] ? builder.ADAPTERS[s.activity].title : s.activity;
      var card = el('button', 'starter-card');
      card.type = 'button';
      card.setAttribute('data-starter-id', s.id);
      card.setAttribute('aria-pressed', state.starterId === s.id ? 'true' : 'false');
      var meta = el('span', 'starter-meta');
      meta.appendChild(el('span', 'starter-tag', actTitle));
      var gCount = s.suggestedGlossary && typeof s.suggestedGlossary === 'object' ? Object.keys(s.suggestedGlossary).length : 0;
      if (gCount > 0) {
        var gTag = el('span', 'starter-tag', gCount + '-term glossary');
        gTag.setAttribute('data-mn-glossary-cue', String(gCount));
        meta.appendChild(gTag);
      }
      meta.appendChild(el('span', '', s.gradeBand));
      card.appendChild(meta);
      card.appendChild(el('span', 'starter-name', s.name));
      card.appendChild(el('span', 'starter-summary', s.summary));
      card.addEventListener('click', function () { applyStarter(s); });
      list.appendChild(card);
    });
    if (window.AlloPacketPicker) {
      var selected = builder.findStarter(state.starterId);
      var activity = builder.ADAPTERS[state.activity];
      var count = builder.parseItemsText(state.activity, state.itemsByActivity[state.activity] || '').length;
      window.AlloPacketPicker(list, {
        singular: 'problem set', plural: 'problem sets', example: 'Try time, fractions or a grade',
        title: selected ? selected.name : state.title || 'Your own problems',
        note: (activity ? activity.title + ' · ' : '') + count + (count === 1 ? ' problem' : ' problems'),
        next: 'Review problems and supports', edit: 'Change math model', editor: 'model-options'
      });
    }
  }

  function drawStep1() {
    drawStarters();
    var actRadios = document.querySelectorAll('input[name="activity"]');
    for (var i = 0; i < actRadios.length; i++) {
      actRadios[i].checked = actRadios[i].value === state.activity;
    }
    var modeRadios = document.querySelectorAll('input[name="mode"]');
    for (var j = 0; j < modeRadios.length; j++) {
      modeRadios[j].checked = modeRadios[j].value === state.mode;
    }
    $('practice-extra').hidden = state.mode === 'probe';
    $('check-extra').hidden = state.mode !== 'probe';
    $('f-adaptive').checked = !!state.adaptiveScaffold;
    $('f-check-form').value = state.form || 'Form A';
    $('f-check-time').value = state.timeLimitMin || '';
    $('f-check-code').value = state.teacherCode || '';
    if ($('f-check-read-aloud')) $('f-check-read-aloud').checked = !!state.allowReadAloudInCheck;
    showLabelChoice();
    setText('step-1-problem', '');
  }

  function drawBilingualPills() {
    var box = $('bilingual-langs');
    if (!box) return;
    box.textContent = '';
    var langs = (bilingualMod && (bilingualMod.ALL_LANGUAGES || bilingualMod.SUPPORTED_LANGUAGES)) || ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    var packs = (bilingualMod && bilingualMod.LANGUAGES) || {};
    langs.forEach(function (code) {
      var pack = (bilingualMod && typeof bilingualMod.getLanguagePack === 'function' ? bilingualMod.getLanguagePack(code) : null) || packs[code] || WS_BILINGUAL_FALLBACK[code] || { name: code.toUpperCase(), nativeName: code.toUpperCase() };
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
        announce((cb.checked ? 'Added home language ' : 'Removed home language ') + pack.name + '.');
        if (bilingualMod && typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, box, state.homeLanguages, { allLanguages: true });
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', 'pill-name', pack.name + ' (' + pack.nativeName + ')'));
      box.appendChild(lbl);
    });
    if (bilingualMod && typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, box, state.homeLanguages, { allLanguages: true });
  }

  function updateSupportsSummary() {
    var plan = labelPlan(state);
    var parts = [plan.title + ' · ' + plan.choice];
    if (state.homeLanguages.length) parts.push('Languages: ' + state.homeLanguages.join(', '));
    else parts.push('English only');
    var glossCount = state.mode === 'probe' ? 0 : Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push(glossCount + (glossCount === 1 ? ' glossary term' : ' glossary terms'));
    if (state.stationMode) parts.push('Station Mode');
    if (state.qrPublicKey && state.qrPublicKey.trim()) parts.push('Sealed QR');
    setText('supports-now', parts.join(' \u00b7 '));
  }

  var FRACTION_TASKS = {
    equiv: 'Build an equivalent fraction',
    exact: 'Shade the exact fraction',
    add: 'Add fractions',
    compare: 'Compare two fractions',
  };

  function fractionInputs(parts) {
    var example = '';
    var values = parts.filter(function (value) {
      var match = /^example\s*=\s*(.+)$/i.exec(value);
      if (match) example = match[1];
      return !match;
    });
    if (values.length === 1 && /^\d+\s*\/\s*\d+$/.test(values[0])) values.unshift('equiv');
    var kind = (values[0] || '').toLowerCase();
    var compare = kind === 'compare';
    var goal = values[1] || '';
    var sides = compare && /^(.*?)\s*([<=>?])\s*(.*)$/.exec(goal);
    return {
      kind: kind, first: sides ? sides[1] : goal, second: sides ? sides[3] : '', sign: sides ? sides[2] : '',
      prompt: values[2] || '', refs: compare ? '' : values[3] || '',
      hint: values[compare ? 3 : 4] || '', example: example,
      extra: values.length > (compare ? 4 : 5) || parts.length - values.length > 1,
    };
  }

  function barValue(token) {
    var match = /^(\d+)\s*\/\s*(\d+)$/.exec(String(token || '').trim());
    if (!match || +match[2] < 1 || +match[2] > 12 || +match[1] > +match[2]) return null;
    return { num: +match[1], den: +match[2] };
  }

  function barSign(a, b) {
    if (!a || !b) return '?';
    var diff = a.num * b.den - a.den * b.num;
    return diff < 0 ? '<' : (diff > 0 ? '>' : '=');
  }

  // A paper bar cannot change size. Use the same reachable answer in the
  // teacher preview, printed workspace and answer key, never the initial
  // size of the interactive tool (which may be a deliberately poor fit).
  function fractionSolution(item) {
    var num = Number(item.targetNum), den = Number(item.targetDen);
    var matches = (item.denominators || [den]).filter(function (d) {
      return item.match === 'exact' ? d === den : d !== item.forbidDenom && (num * d) % den === 0;
    });
    if (!matches.length) return null;
    var size = matches.indexOf(den) >= 0 ? den : matches[0];
    var shaded = num * size / den;
    return { num: shaded, den: size, value: shaded + '/' + size, sizes: matches };
  }

  function fractionReview(parts) {
    var row = fractionInputs(parts);
    if (!Object.prototype.hasOwnProperty.call(FRACTION_TASKS, row.kind)) return { error: 'Choose a fraction task.' };
    if (row.extra) return { error: 'Remove extra separators or duplicate examples in the pasted list.' };
    if (row.prompt.length > 220) return { error: 'Shorten the student question to 220 characters.' };
    var first = barValue(row.first);
    var second = barValue(row.second);
    var problem = 'Use a fraction from 0 to 1 with up to 12 equal parts, such as 3/4.';
    if (!first) return { error: (row.kind === 'compare' ? 'First bar. ' : 'Target. ') + problem };
    if (row.kind === 'compare') {
      if (!second) return { error: 'Second bar. ' + problem };
      var sign = barSign(first, second);
      if (sign !== row.sign) return { error: 'Compare the shaded lengths. Use ' + row.first + ' ' + sign + ' ' + row.second + '.' };
      return { bars: [first, second], caption: row.first + ' ' + sign + ' ' + row.second };
    }
    var refs = row.refs ? row.refs.split('+').map(barValue) : [];
    if (refs.length > 2) return { error: 'Use one or two reference bars for each problem.' };
    if (refs.some(function (x) { return !x; })) return { error: 'Reference bar. ' + problem };
    if (row.kind === 'add' && refs.length) {
      if (refs.length !== 2) return { error: 'Give two fractions to add, such as 1/2 + 1/4.' };
      var a = refs[0], b = refs[1];
      var sum = { num: a.num * b.den + b.num * a.den, den: a.den * b.den };
      if (sum.num > sum.den) return { error: 'Choose two fractions that fit on one bar when added.' };
      if (barSign(sum, first) !== '=') return { error: 'The target must equal the sum of ' + row.refs + '. Check the target or the two addends.' };
    }
    if (row.kind === 'add' && !refs.length && !row.prompt) return { error: 'Give two addends in the question or reference bars.' };
    var item = builder.parseItemsText('manip_fraction_bars', parts.join('|'))[0];
    if (!item) return { error: 'Check the target and the reference bars.' };
    var solution = fractionSolution(item);
    if (!solution) return { error: 'No other bar up to 12 parts can show this amount. Choose the exact fraction task or a different target.' };
    var matches = solution.sizes;
    return {
      bars: refs.concat([solution]),
      label: item.forbidDenom ? 'One answer' : 'Target',
      caption: 'Target ' + row.first + ' · ' + (matches.length === 1 ? 'Use ' + matches[0] : 'Can use ' + matches.join(', ')) + ' equal parts',
    };
  }

  function renderFractionFields(fields, parts, index, commit) {
    var row = fractionInputs(parts);

    var firstRow = Object.assign({}, row);
    var inputs = {};
    var edited = {};
    var updateNote = '';
    var starter = null;
    builder.STARTER_SETS.some(function (set) {
      if (set.activity !== 'manip_fraction_bars') return false;
      starter = set.items.find(function (it) { return it.prompt && it.prompt === row.prompt; });
      return !!starter;
    });

    // Match starter text exactly. Preserve each field as soon as a teacher
    // edits it, even if a later change affects the numbers in the problem.
    function updateStarter() {
      var unchanged = row.kind === firstRow.kind && row.first === firstRow.first &&
        (row.kind === 'compare' ? row.second === firstRow.second : row.refs === firstRow.refs);
      var kept = false, refreshed = false;
      function adjust(key, original, replacement) {
        if (edited[key] || !starter || !original || firstRow[key] !== original) {
          if (row[key] && (key === 'prompt' || state.mode !== 'probe')) kept = true;
          return;
        }
        row[key] = unchanged ? firstRow[key] : replacement;
        if (inputs[key]) inputs[key].value = row[key];
        refreshed = true;
      }
      var tips = {
        compare: 'Start the bars at the same edge. Compare the lengths you shaded.',
        add: 'Find a bar size that can show both amounts in equal pieces. Count the pieces together.',
        exact: 'Choose a bar with as many equal parts as the bottom number. Then use the top number.',
        equiv: 'Keep the shaded length the same. Count the pieces on your new bar.',
      };
      adjust('prompt', starter && starter.prompt, '');
      adjust('hint', starter && starter.hint, tips[row.kind]);
      adjust('example', starter && starter.workedExample, '');
      updateNote = unchanged ? '' : kept ? 'Check that your wording still fits the new problem.'
        : refreshed ? 'The starter question now follows the numbers.' : '';
    }

    var task = el('select');
    var prefix = 'Problem ' + (index + 1) + ', ';
    fields.classList.add('fraction-fields');
    var taskCell = el('label', 'pipe-cell');
    taskCell.appendChild(el('span', 'pipe-cell-label', 'Task'));
    task.setAttribute('aria-label', prefix + 'task');
    task.setAttribute('data-pipe-col', '0');
    if (!Object.prototype.hasOwnProperty.call(FRACTION_TASKS, row.kind)) {
      var pick = el('option', '', 'Choose a task');
      pick.value = '';
      task.appendChild(pick);
    }
    Object.keys(FRACTION_TASKS).forEach(function (key) {
      var option = el('option', '', FRACTION_TASKS[key]);
      option.value = key;
      task.appendChild(option);
    });
    task.value = row.kind;
    taskCell.appendChild(task);
    fields.appendChild(taskCell);
    var body = el('div', 'fraction-body');
    var preview = el('div', 'fraction-sample');
    fields.appendChild(body);
    fields.appendChild(preview);

    function drawSample() {
      var valid = fractionReview(parts);
      preview.textContent = '';
      preview.classList.toggle('fraction-error', !!valid.error);
      if (valid.error) {
        preview.appendChild(el('p', '', valid.error));
        return;
      }
      preview.appendChild(el('strong', '', 'Teacher preview'));
      var sampleItem = builder.parseItemsText('manip_fraction_bars', parts.join('|'))[0];
      if (sampleItem) preview.appendChild(el('p', 'fraction-question', sampleItem.prompt));
      if (updateNote) preview.appendChild(el('p', 'hint fraction-update', updateNote));
      valid.bars.forEach(function (fraction, i) {
        var strip = el('div', 'fraction-strip');
        var value = fraction.num + '/' + fraction.den;
        var label = row.kind === 'compare' ? (i ? 'Second' : 'First') :
          (i === valid.bars.length - 1 ? valid.label : (row.kind === 'add' ? 'Addend' : 'Reference'));
        strip.appendChild(el('span', '', label + ' ' + value));
        var bar = el('span', 'fraction-cells');
        bar.setAttribute('aria-hidden', 'true');
        for (var n = 0; n < fraction.den; n++) bar.appendChild(el('span', n < fraction.num ? 'filled' : ''));
        strip.appendChild(bar);
        preview.appendChild(strip);
      });
      preview.appendChild(el('p', 'hint', valid.caption));
    }
    function write() {
      var compare = row.kind === 'compare';
      var target = compare ? row.first + ' ' + row.sign + ' ' + row.second : row.first;
      parts.length = 0;
      parts.push(row.kind, target, row.prompt);
      if (!compare) parts.push(row.refs);
      parts.push(row.hint);
      if (row.example) parts.push('example=' + row.example);
      commit();
      drawSample();
    }
    function input(parent, key, label, placeholder, col) {
      var cell = el('label', 'pipe-cell');
      cell.appendChild(el('span', 'pipe-cell-label', label));
      var longText = key === 'prompt' || key === 'hint' || key === 'example';
      var text = el(longText ? 'textarea' : 'input');
      if (longText) text.rows = key === 'example' ? 3 : 2;
      else text.type = 'text';
      text.value = row[key] || '';
      text.placeholder = placeholder || '';
      if (col != null) text.setAttribute('data-pipe-col', col);
      text.setAttribute('aria-label', prefix + label);
      inputs[key] = text;
      text.addEventListener('input', function () {
        row[key] = text.value.replace(/[|\r\n]+/g, ' ').trim();
        edited[key] = true;
        if (key === 'first' && row.kind === 'equiv' && firstRow.refs === firstRow.first && firstRow.first && !edited.refs) {
          row.refs = row.first;
          inputs.refs.value = row.refs;
        }
        if (key === 'first' || key === 'second' || key === 'refs') updateStarter();
        else if (key === 'prompt') updateNote = '';
        if ((key === 'first' || key === 'second') && row.kind === 'compare') row.sign = barSign(barValue(row.first), barValue(row.second));
        write();
      });
      cell.appendChild(text);
      parent.appendChild(cell);
    }
    function drawForm() {
      body.textContent = '';
      if (row.extra) {
        task.disabled = true;
        drawSample();
        return;
      }
      var numbers = el('div', 'fraction-inputs');
      body.appendChild(numbers);
      var compare = row.kind === 'compare';
      input(numbers, 'first', compare ? 'First bar' : (row.kind === 'add' ? 'Sum to shade' : 'Target fraction'), '1/2', '1');
      if (compare) input(numbers, 'second', 'Second bar', '2/3');
      else input(numbers, 'refs', row.kind === 'add' ? 'Addends' : 'Reference bars (optional)', row.kind === 'add' ? '1/2 + 1/4' : '1/2');
      input(body, 'prompt', 'Student question', 'Leave blank for the suggested question', '2');
      var more = el('details', 'fraction-help');
      more.hidden = state.mode === 'probe';
      more.appendChild(el('summary', '', 'Practice hint and worked example'));
      input(more, 'hint', 'Hint', 'Suggest a first move.');
      input(more, 'example', 'Worked example', 'Use different numbers to show the steps.');
      body.appendChild(more);
      drawSample();
    }
    task.addEventListener('change', function () {
      row.kind = task.value;
      if (!edited.refs && starter) {
        row.refs = row.kind === 'equiv' && firstRow.refs === firstRow.first ? row.first : row.kind === firstRow.kind ? firstRow.refs : '';
      }
      updateStarter();
      row.sign = barSign(barValue(row.first), barValue(row.second));
      write();
      drawForm();
    });
    drawForm();
  }


  function problemIssue(text) {
    var rows = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    var number = 0;
    for (var line = 0; line < rows.length; line++) {
      var raw = rows[line].trim();
      if (!raw) continue;
      number++;
      var at = 'Line ' + (line + 1) + ' · ';
      if (number > 20) return at + 'A packet holds up to 20 problems. Save the remaining lines for another packet.';
      if (state.activity === 'manip_fraction_bars') {
        var result = fractionReview(raw.split('|').map(function (s) { return s.trim(); }));
        if (result.error) return at + result.error;
      }
      if (state.activity === 'manip_number_line' && builder.numberLineSpec) {
        var lineParts = raw.split('|').map(function (s) { return s.trim(); }).filter(function (s) { return !/^example\s*=/i.test(s); });
        var range = builder.numberLineSpec(lineParts);
        if (range.error) return at + range.error;
      }
      if (!builder.parseItemsText(state.activity, raw).length) return at + 'Check “' + raw.slice(0, 42) + '”. Use the example in Paste a problem list.';
    }
    return '';
  }

  function updateParseNote() {
    var issue = problemIssue(state.itemsByActivity[state.activity]);
    if (issue) { setText('items-parse-note', issue); return; }
    var parsed = builder.parseItemsText(state.activity, state.itemsByActivity[state.activity] || '');
    if (!parsed.length) {
      setText('items-parse-note', 'Add a problem or paste a list to get started.');
    } else {
      setText('items-parse-note', parsed.length + (parsed.length === 1 ? ' problem ready.' : ' problems ready.'));
    }
  }

  function drawStep2() {
    showLabelChoice();
    var actTitle = builder.ADAPTERS[state.activity] ? builder.ADAPTERS[state.activity].title : state.activity;
    setText('editor-heading', actTitle + ' problems');
    setText('editor-format-hint', FORMAT_HINTS[state.activity] || '');
    $('f-items').value = state.itemsByActivity[state.activity] || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
      var MANIP_COLS = {
        manip_base_ten: [{ label: 'Target number' }, { label: 'Prompt' }, { label: 'Mode (value or exact)' }],
        manip_fraction_bars: [{ label: 'Mode (equiv/exact/add/compare)' }, { label: 'Target fraction' }, { label: 'Prompt' }],
        manip_number_line: [{ label: 'Start' }, { label: 'Target' }, { label: 'Range (0..20 or 0..2/4 for fourths)' }, { label: 'Prompt' }],
        manip_balance_scale: [{ label: 'Equation (ax + b = c)' }, { label: 'Prompt' }, { label: 'Optional hint' }],
        manip_clock: [{ label: 'Mode (set or elapsed)' }, { label: 'Time / Start time' }, { label: 'Target time or prompt' }],
        manip_area_model: [{ label: 'Mode (array or partial)' }, { label: 'Dimensions (e.g. 14x6)' }, { label: 'Prompt' }],
      };
      var MANIP_DEFAULTS = {
        manip_base_ten: '24 | Build 24 with base-ten blocks. | value',
        manip_fraction_bars: 'equiv | 1/2 | | 1/2',
        manip_number_line: '4 | 11 | 0..20 | Start at 4 and hop +7.',
        manip_balance_scale: '2x + 2 = 10 | Solve 2x + 2 = 10 on the balance scale.',
        manip_clock: 'set | 3:15 PM | Set the clock to 3:15 PM.',
        manip_area_model: 'partial | 14x6 | Split 14 x 6 into Tens and Ones.',
      };
      var editor = window.AlloPacketHandoff.mountPipeRowEditor($('f-items'), {
        itemLabel: 'Problem',
        maxRows: 20,
        renderFields: state.activity === 'manip_fraction_bars' ? renderFractionFields : null,
        columns: MANIP_COLS[state.activity] || [{ label: 'Value' }, { label: 'Prompt' }],
        defaultRow: MANIP_DEFAULTS[state.activity] || '10 | Solve this problem.',
      });
      if (editor && editor.node) {
        var bulk = editor.node.querySelector('.pipe-bulk-fold');
        var label = document.querySelector('label[for="f-items"]');
        if (bulk) {
          bulk.querySelector('summary').textContent = 'Paste a problem list';
          if (label) bulk.insertBefore(label, $('f-items'));
          bulk.insertBefore($('editor-format-hint'), $('f-items'));
        }
      }
    }
    drawBilingualPills();
    $('f-glossary').value = state.glossaryText || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') window.AlloPacketHandoff.mountGlossaryEditor($('f-glossary'));
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
      window.AlloPacketHandoff.mountStarterGlossaryButton($('f-glossary'), {
        buttonId: 'mn-load-starter-glossary',
        getGlossary: function () {
          var st = builder.findStarter(state.starterId) || builder.defaultStarterFor(state.activity) || builder.STARTER_SETS[0];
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
          announce('Loaded ' + termCount + ' unit glossary terms.');
        },
      });
    }
    $('f-station-mode').checked = !!state.stationMode;
    $('f-qr-key').value = state.qrPublicKey || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountQrKeyHelper === 'function') window.AlloPacketHandoff.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto });
    updateParseNote();
    updateSupportsSummary();
    setText('step-2-problem', '');
  }

  function validateStep2() {
    var rawText = String(state.itemsByActivity[state.activity] || '');
    var rawLines = rawText.replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    for (var li = 0; li < rawLines.length; li++) {
      var segs = rawLines[li].split('|').map(function (p) { return p.trim(); });
      var hasQ = (state.activity === 'manip_base_ten' && segs[0] === '?')
        || (state.activity === 'manip_fraction_bars' && (segs[1] === '?' || (String(segs[0] || '').toLowerCase() === 'compare' && /\s\?\s/.test(segs[1] || ''))))
        || (state.activity === 'manip_number_line' && segs[1] === '?')
        || (state.activity === 'manip_clock' && ((String(segs[0] || '').toLowerCase() === 'elapsed' && segs[2] === '?') || (String(segs[0] || '').toLowerCase() !== 'elapsed' && segs[1] === '?')))
        || (state.activity === 'manip_area_model' && segs[1] === '?');
      if (hasQ) {
        return 'Line ' + (li + 1) + ': Check files strip answer targets. Replace ? with the answer key before making the file.';
      }
    }
    var issue = problemIssue(rawText);
    if (issue) return issue;
    var items = builder.parseItemsText(state.activity, rawText);
    if (!items.length) return 'Add at least 1 valid problem line before making the file.';
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && window.AlloPacketQrCrypto && !window.AlloPacketQrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    var code = String(state.teacherCode || '').trim();
    if (state.mode === 'probe' && code && (code.length < 4 || code.length > 64)) {
      return 'The teacher code needs 4 to 64 characters (or leave it blank).';
    }
    return '';
  }

  function buildLessonConfig() {
    var items = builder.parseItemsText(state.activity, state.itemsByActivity[state.activity] || '');
    var timeMin = Number(state.timeLimitMin);
    var starter = builder.findStarter(state.starterId) || builder.defaultStarterFor(state.activity);
    var cfg = {
      starterId: starter ? starter.id : '',
      activity: state.activity,
      mode: state.mode,
      title: String(state.title || '').trim() || (starter ? starter.title : 'Visual Math Manipulatives'),
      items: items,
      adaptiveScaffold: state.mode !== 'probe' && !!state.adaptiveScaffold,
      form: state.form || 'Form A',
      timeLimitS: state.mode === 'probe' && isFinite(timeMin) && timeMin > 0 ? Math.round(timeMin * 60) : null,
      teacherCode: state.mode === 'probe' ? String(state.teacherCode || '').trim() : '',
      allowReadAloudInCheck: readAloudForBuild(),
      homeLanguages: state.homeLanguages.slice(),
      bilingualGlossary: state.mode === 'probe' ? undefined : parseGlossaryText(state.glossaryText),
      stationMode: !!state.stationMode,
      qrPublicKey: String(state.qrPublicKey || '').trim() || undefined,
    };
    cfg[labelKey(state.activity)] = labelPlan(state).mode;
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

  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };
  var WS_BILINGUAL_CODES = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var WS_BILINGUAL_FALLBACK = {
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', directionsHeading: 'Instrucciones (Espa\u00f1ol)', directionsText: 'Usa los modelos visuales para resolver cada problema. Puedes tomar tu tiempo y revisar tu trabajo.', familyNoteHeading: 'Nota para la familia', familyNote: 'Practiquen juntos en casa usando bloques, dibujos o la recta num\u00e9rica.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', directionsHeading: 'Consignes (Fran\u00e7ais)', directionsText: 'Utilise les mod\u00e8les visuels pour r\u00e9soudre chaque probl\u00e8me. Tu peux prendre ton temps et v\u00e9rifier ton travail.', familyNoteHeading: 'Note pour la famille', familyNote: 'Pratiquez ensemble \u00e0 la maison avec des dessins ou la droite num\u00e9rique.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', directionsText: '\u8bf7\u4f7f\u7528\u56fe\u5f62\u6a21\u578b\u89e3\u7b54\u6bcf\u4e00\u9053\u6570\u5b66\u9898\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\u5e76\u68c0\u67e5\u7b54\u6848\u3002', familyNoteHeading: '\u5bb6\u957f\u8bf4\u660e', familyNote: '\u8bf7\u5728\u5bb6\u4e0e\u5b69\u5b50\u4e00\u8d77\u7528\u56fe\u793a\u6216\u6570\u8f74\u7ec3\u4e60\u3002' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', directionsText: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u0646\u0645\u0627\u0630\u062c \u0627\u0644\u0628\u0635\u0631\u064a\u0629 \u0644\u062d\u0644 \u0643\u0644 \u0645\u0633\u0623\u0644\u0629. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u0639\u0645\u0644\u0643.', familyNoteHeading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629', familyNote: '\u062a\u062f\u0631\u0628\u0648\u0627 \u0645\u0639\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644 \u0628\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0627\u0644\u0631\u0633\u0648\u0645 \u0623\u0648 \u062e\u0637 \u0627\u0644\u0623\u0639\u062f\u0627\u062f.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', directionsText: 'H\u00e3y d\u00f9ng c\u00e1c m\u00f4 h\u00ecnh tr\u1ef1c quan \u0111\u1ec3 gi\u1ea3i t\u1eebng b\u00e0i to\u00e1n. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 ki\u1ec3m tra l\u1ea1i b\u00e0i.', familyNoteHeading: 'Ghi ch\u00fa cho gia \u0111\u00ecnh', familyNote: 'H\u00e3y c\u00f9ng con luy\u1ec7n t\u1eadp \u1edf nh\u00e0 b\u1eb1ng h\u00ecnh v\u1ebd ho\u1eb7c tr\u1ee5c s\u1ed1.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', directionsText: 'Use os modelos visuais para resolver cada problema. Voc\u00ea pode levar o tempo que precisar e revisar seu trabalho.', familyNoteHeading: 'Nota para a fam\u00edlia', familyNote: 'Pratiquem juntos em casa usando desenhos ou a reta num\u00e9rica.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', directionsHeading: 'Tilmaamaha (Soomaali)', directionsText: 'Isticmaal moodooyinka muuqaalka si aad u xalliso xisaab kasta. Waqti qaado oo dib u eeg shaqadaada.', familyNoteHeading: 'Qoraal loogu talagalay qoyska', familyNote: 'Guriga ku wada tababarta idinkoo adeegsanaya sawirro ama khadka tirooyinka.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)', directionsText: 'S\u00e8vi ak mod\u00e8l vizy\u00e8l yo pou rezoud chak pwobl\u00e8m. Ou ka pran tan ou epi verifye travay ou.', familyNoteHeading: 'N\u00f2t pou fanmi an', familyNote: 'Pratike ansanm lakay ou ak desen oswa liy nimewo a.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', directionsHeading: 'Maelekezo (Kiswahili)', directionsText: 'Tumia mifano ya kuona kutatua kila swali la hisabati. Unaweza kuchukua muda wako na kukagua kazi yako.', familyNoteHeading: 'Ujumbe kwa familia', familyNote: 'Fanyeni mazoezi pamoja nyumbani kwa michoro au mstari wa nambari.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', directionsText: '\u0627\u0632 \u0645\u062f\u0644\u200c\u0647\u0627\u06cc \u062a\u0635\u0648\u06cc\u0631\u06cc \u0628\u0631\u0627\u06cc \u062d\u0644 \u0647\u0631 \u0645\u0633\u0626\u0644\u0647 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u06a9\u0646\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0631\u0633\u06cc \u06a9\u0646\u06cc\u062f.', familyNoteHeading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647', familyNote: '\u062f\u0631 \u062e\u0627\u0646\u0647 \u0628\u0627 \u0647\u0645 \u0628\u0627 \u0646\u0642\u0627\u0634\u06cc \u06cc\u0627 \u0645\u062d\u0648\u0631 \u0627\u0639\u062f\u0627\u062f \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0646\u06cc\u062f.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', directionsHeading: 'Malako (Ling\u00e1la)', directionsText: 'Salel\u00e1 bililingi mpo na koyanola motuna mokomoko ya matematiki. Okoki kozwa nt\u00e1ngo na yo mpe kotala mosala na yo lisusu.', familyNoteHeading: 'Maloba mpo na libota', familyNote: 'B\u00f3mesana elongo na nd\u00e1ko na bililingi to na mol\u0254ng\u0254 ya mit\u00e1ngo.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', directionsHeading: 'Amabwiriza (Ikinyarwanda)', directionsText: 'Koresha amashusho n\'ibishushanyo kugira ngo ukemure buri kibazo. Ushobora gufata umwanya wawe no gusubiramo umukoro wawe.', familyNoteHeading: 'Ubutumwa bugenewe umuryango', familyNote: 'Mwitoze hamwe mu rugo mukoresheje uduce two kubakisha, ibishushanyo cyangwa umurongo w\'imibare.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', directionsHeading: 'Amabwirizwa (Ikirundi)', directionsText: 'Koresha amashusho n\'ibishushanyo kugira ngo utorere umuti ikibazo cose. Urashobora gufata umwanya wawe no gusubiramwo igikorwa cawe.', familyNoteHeading: 'Ubutumwa bwagenewe umuryango', familyNote: 'Mwimenyereze hamwe muhira mukoresheje uduce two kwubakisha, ibishushanyo canke umurongo w\'imibare.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', directionsText: '\u062f \u0647\u0631\u06d0 \u0645\u0633\u0626\u0644\u06d0 \u062f \u062d\u0644 \u0644\u067e\u0627\u0631\u0647 \u0627\u0646\u0681\u0648\u0631\u06cc\u0632 \u0645\u0627\u0689\u0644\u0648\u0646\u0647 \u0648\u06a9\u0627\u0631\u0648\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u062e\u067e\u0644 \u06a9\u0627\u0631 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.', familyNoteHeading: '\u06a9\u0648\u0631\u0646\u06cd \u062a\u0647 \u06cc\u0627\u062f\u069a\u062a', familyNote: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u062f \u0628\u0644\u0627\u06a9\u0648\u0646\u0648\u060c \u0627\u0646\u0681\u0648\u0631\u0648\u0646\u0648 \u06cc\u0627 \u062f \u0634\u0645\u06d0\u0631\u0648 \u062f \u06a9\u0631\u069a\u06d0 \u067e\u0647 \u0645\u0631\u0633\u062a\u0647 \u06cc\u0648\u0681\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646 \u0648\u06a9\u0693\u0626.' },
    uk: { code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr', directionsHeading: "Вказівки (Українська)", directionsText: "Використовуй візуальні моделі, щоб розв’язати кожну задачу. Можеш не поспішати й перевірити роботу.", familyNoteHeading: "Примітка для родини", familyNote: "Тренуйтеся разом удома за допомогою кубиків, малюнків або числової прямої." },
    ru: { code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr', directionsHeading: "Инструкции (Русский)", directionsText: "Используй наглядные модели для решения каждой задачи. Можно не спешить и проверить работу.", familyNoteHeading: "Заметка для семьи", familyNote: "Занимайтесь вместе дома с кубиками, рисунками или числовой прямой." },
    hi: { code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr', directionsHeading: "निर्देश (हिन्दी)", directionsText: "हर सवाल हल करने के लिए चित्र और मॉडल का उपयोग करो। तुम अपना समय ले सकते हो और काम जाँच सकते हो।", familyNoteHeading: "परिवार के लिए नोट", familyNote: "घर पर ब्लॉक, चित्र या संख्या रेखा के साथ मिलकर अभ्यास करें।" },
    bn: { code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr', directionsHeading: "নির্দেশনা (বাংলা)", directionsText: "প্রতিটি সমস্যা সমাধানে চিত্র ও মডেল ব্যবহার করো। তুমি সময় নিয়ে কাজ যাচাই করতে পারো।", familyNoteHeading: "পরিবারের জন্য বার্তা", familyNote: "বাড়িতে ব্লক, ছবি বা সংখ্যারেখা নিয়ে একসঙ্গে অনুশীলন করুন।" },
    ur: { code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl', directionsHeading: "ہدایات (اردو)", directionsText: "ہر سوال حل کرنے کے لیے تصویری ماڈل استعمال کرو۔ تم اپنا وقت لے سکتے ہو اور کام جانچ سکتے ہو۔", familyNoteHeading: "خاندان کے لیے نوٹ", familyNote: "گھر پر بلاکس، تصاویر یا عددی لکیر کے ساتھ مل کر مشق کریں۔" },
    ne: { code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr', directionsHeading: "निर्देशन (नेपाली)", directionsText: "हरेक प्रश्न हल गर्न दृश्यात्मक नमुना प्रयोग गर। तिमी आफ्नै समय लिएर काम जाँच्न सक्छौ।", familyNoteHeading: "परिवारका लागि सन्देश", familyNote: "घरमा ब्लक, चित्र वा संख्या रेखा प्रयोग गरी सँगै अभ्यास गर्नुहोस्।" },
    ko: { code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr', directionsHeading: "안내 (한국어)", directionsText: "각 문제를 풀 때 시각 모델을 활용해 보세요. 천천히 풀고 답을 확인해도 됩니다.", familyNoteHeading: "가족 안내", familyNote: "가정에서 블록, 그림 또는 수직선을 사용해 함께 연습해 보세요." },
    tl: { code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr', directionsHeading: "Mga tagubilin (Tagalog)", directionsText: "Gamitin ang mga biswal na modelo upang lutasin ang bawat suliranin. Maaari kang maglaan ng oras at suriin ang gawa mo.", familyNoteHeading: "Paalala para sa pamilya", familyNote: "Magsanay nang magkasama sa bahay gamit ang mga bloke, guhit, o number line." }
  };
  var FRACTION_COMPARE_CHOICES = [
    { sym: '<', label: 'Less than (<)' },
    { sym: '=', label: 'Equal (=)' },
    { sym: '>', label: 'Greater than (>)' }
  ];

  function wsEsc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function wsNormalizeForm(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase();
    if (s === 'b' || s === 'form b') return 'B';
    if (s === 'c' || s === 'form c') return 'C';
    if (s === 'mix' || s === 'mixed' || s === 'form mix') return 'mix';
    return 'A';
  }
  function wsFormBadgeLabel(form) {
    var f = wsNormalizeForm(form);
    if (f === 'B') return 'Form B';
    if (f === 'C') return 'Form C';
    if (f === 'mix') return 'Mix';
    return '';
  }
  function wsNormalizeFontFamily(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function wsFontEntry(value) {
    return WS_PRINT_FONTS[wsNormalizeFontFamily(value)] || WS_PRINT_FONTS.arial;
  }
  function wsNormalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }
  function wsNormalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return WS_BILINGUAL_CODES.indexOf(s) >= 0 ? s : '';
  }
  function wsBilingualPack(langCode, isCheckArg) {
    var code = wsNormalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = WS_BILINGUAL_FALLBACK[code];
    var mod = bilingualMod || (window && (window.AlloPacketStationBilingual || window.AlloStationBilingual));
    var src = mod && ((typeof mod.getLanguagePack === 'function' && mod.getLanguagePack(code)) || (mod.LANGUAGES && mod.LANGUAGES[code])) || null;
    var str = src && src.strings ? src.strings : null;
    var isCheck = typeof isCheckArg === 'boolean' ? isCheckArg : !!(state && (state.mode === 'probe' || state.mode === 'check'));
    var checkIntro = (str && str.intro_check) || (mod && mod.CHECK_INTROS && mod.CHECK_INTROS[code]) || '';
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      directionsHeading: (str && str.directions_heading) || (fb && fb.directionsHeading) || 'Directions',
      directionsText: isCheck
        ? (checkIntro || (fb && fb.directionsText) || '')
        : ((str && str.intro) || (fb && fb.directionsText) || ''),
      familyNoteHeading: (str && str.family_note_heading) || (fb && fb.familyNoteHeading) || 'Family note',
      familyNote: (str && str.family_note) || (fb && fb.familyNote) || ''
    };
  }
  function fnv1a32(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return (h >>> 0) || 1;
  }
  function makeSeededPrng(seedStr) {
    var st = fnv1a32(seedStr);
    return function () {
      st = (st + 0x6D2B79F5) >>> 0;
      var t = st;
      t = Math.imul ? Math.imul(t ^ (t >>> 15), t | 1) : (((t ^ (t >>> 15)) * (t | 1)) >>> 0);
      t ^= t + (Math.imul ? Math.imul(t ^ (t >>> 7), t | 61) : (((t ^ (t >>> 7)) * (t | 61)) >>> 0));
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seedStr) {
    var out = Array.isArray(arr) ? arr.slice() : [];
    if (out.length < 2) return out;
    var rng = makeSeededPrng(seedStr);
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }
  function sameArrOrder(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function shuffleForForm(list, form, seedBase) {
    var src = Array.isArray(list) ? list.slice() : [];
    var f = wsNormalizeForm(form);
    if (f === 'A' || src.length < 2) return src;
    var base = String(seedBase || 'manip');
    var formB = seededShuffle(src, base + '|form:B');
    if (sameArrOrder(formB, src)) formB = src.slice(1).concat(src.slice(0, 1));
    if (f === 'B') return formB;
    if (f === 'C') {
      var formC = seededShuffle(src, base + '|form:C');
      if (sameArrOrder(formC, src) || sameArrOrder(formC, formB)) {
        formC = src.slice().reverse();
        if (sameArrOrder(formC, src) || sameArrOrder(formC, formB)) {
          formC = formB.slice(1).concat(formB.slice(0, 1));
        }
      }
      return formC;
    }
    var formMix = seededShuffle(src, base + '|form:mix');
    if (sameArrOrder(formMix, src)) formMix = src.slice(1).concat(src.slice(0, 1));
    return formMix;
  }
  function trimChoicesEasier(arr, isRightFn, seedStr) {
    if (!Array.isArray(arr) || arr.length <= 2) return Array.isArray(arr) ? arr.slice() : [];
    var rightItem = null;
    var wrongs = [];
    for (var i = 0; i < arr.length; i++) {
      if (isRightFn(arr[i])) {
        if (rightItem === null) rightItem = arr[i];
      } else {
        wrongs.push(arr[i]);
      }
    }
    if (rightItem === null || !wrongs.length) return arr.slice();
    var pickIdx = fnv1a32(seedStr || 'easier') % wrongs.length;
    var wrongItem = wrongs[pickIdx];
    return arr.filter(function (c) { return c === rightItem || c === wrongItem; });
  }
  function getManipPrintOpts(cfg, overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var formSel = $('f-ws-form');
    var easierBox = $('f-ws-easier');
    var fontSel = $('f-ws-font');
    var pageSel = $('f-ws-page-size');
    var keyBox = $('f-paper-manip-key');
    var refBox = $('f-ws-reflection');
    var form = wsNormalizeForm(o.form !== undefined ? o.form : (formSel ? formSel.value : (state && state.wsForm)));
    var easier = o.easier !== undefined ? !!o.easier : (easierBox ? !!easierBox.checked : !!(state && state.wsEasier));
    var fontId = wsNormalizeFontFamily(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (fontSel ? fontSel.value : (state && state.wsFont))));
    var pageSize = wsNormalizePageSize(o.pageSize !== undefined ? o.pageSize : (pageSel ? pageSel.value : (state && state.wsPageSize)));
    var answerKey = o.answerKey !== undefined ? !!o.answerKey : (o.answerKeyOn !== undefined ? !!o.answerKeyOn : (!keyBox || !!keyBox.checked));
    var selfReflection = o.selfReflection !== undefined ? !!o.selfReflection : (refBox ? !!refBox.checked : !!(state && state.wsReflection));
    var rawLangs = [];
    if (Array.isArray(o.homeLanguages)) rawLangs = o.homeLanguages.slice();
    else if (o.bilingualLang) rawLangs = [o.bilingualLang];
    else if (cfg && Array.isArray(cfg.homeLanguages)) rawLangs = cfg.homeLanguages.slice();
    else if (state && Array.isArray(state.homeLanguages)) rawLangs = state.homeLanguages.slice();
    var bilingualLangs = [];
    rawLangs.forEach(function (c) {
      var norm = wsNormalizeBilingualLang(c);
      if (norm && bilingualLangs.indexOf(norm) < 0) bilingualLangs.push(norm);
    });
    var resolvedMode = o.mode !== undefined ? o.mode : ((cfg && cfg.mode) || (state && state.mode) || 'practice');
    var isCheckMode = resolvedMode === 'probe' || resolvedMode === 'check';
    var bilingualPacks = bilingualLangs.map(function (c) { return wsBilingualPack(c, isCheckMode); }).filter(Boolean);
    var formSeed = o.formSeed != null && String(o.formSeed).trim() !== '' ? String(o.formSeed).trim() : (cfg && cfg.title ? cfg.title : 'manip');
    return {
      form: form,
      formBadge: wsFormBadgeLabel(form),
      formSeed: formSeed,
      isCheck: isCheckMode,
      easier: isCheckMode ? false : easier,
      fontId: fontId,
      font: wsFontEntry(fontId),
      pageSize: pageSize,
      answerKey: answerKey,
      selfReflection: isCheckMode ? false : selfReflection,
      bilingualLangs: bilingualLangs,
      bilingualPacks: bilingualPacks,
      bilingualLang: bilingualPacks.length ? bilingualPacks[0].code : '',
      bilingual: bilingualPacks.length ? bilingualPacks[0] : null
    };
  }

  function wsSelfReflectionHtml(enabled) {
    if (!enabled) return '';
    return '<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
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

  function appendSelfReflectionDom(host) {
    if (!host) return;
    var aside = el('aside', 'ws-self-reflect');
    aside.setAttribute('data-self-reflection', 'true');
    aside.setAttribute('aria-label', 'Student self-reflection');
    aside.appendChild(el('p', 'ws-self-reflect-head', 'How did this feel?'));
    var checks = el('div', 'ws-self-reflect-checks');
    ['Felt confident', 'Needed a little help', 'Want more practice'].forEach(function (lbl) {
      var ci = el('span', 'ws-check-item');
      var cb = el('span', 'ws-checkbox');
      cb.setAttribute('aria-hidden', 'true');
      ci.appendChild(cb);
      ci.appendChild(document.createTextNode(' ' + lbl));
      checks.appendChild(ci);
    });
    aside.appendChild(checks);
    aside.appendChild(el('p', 'ws-self-reflect-prompt', 'One thing I noticed or want to ask:'));
    var line = el('div', 'ws-self-reflect-line');
    line.setAttribute('aria-label', 'writing line');
    aside.appendChild(line);
    host.appendChild(aside);
  }

  function prepareManipPrintData(cfg, opts) {
    if (!cfg) return null;
    var rawItems = Array.isArray(cfg.items) ? cfg.items.slice() : [];
    var seedBase = opts.formSeed + '|' + (cfg.activity || 'manip');
    var ordered = opts.form !== 'A' ? shuffleForForm(rawItems, opts.form, seedBase + ':items') : rawItems;
    var items = ordered.map(function (it, idx) {
      var next = Object.assign({}, it);
      if (cfg.activity === 'manip_fraction_bars' && next.task === 'compare') {
        var cmpList = FRACTION_COMPARE_CHOICES.slice();
        if (opts.form !== 'A') {
          cmpList = shuffleForForm(cmpList, opts.form, seedBase + ':cmp:' + idx + ':' + (next.prompt || ''));
        }
        if (opts.easier && cmpList.length > 2) {
          var wantSym = String(next.targetSymbol || next.target || '=').trim();
          cmpList = trimChoicesEasier(cmpList, function (c) {
            return c.sym === wantSym;
          }, seedBase + ':cmpeasy:' + (next.prompt || '') + ':' + idx);
        }
        next.printCompareChoices = cmpList;
      } else if (cfg.activity === 'manip_fraction_bars') {
        next.printSolution = fractionSolution(next);
        if (!next.printSolution) return null;
      } else if (Array.isArray(next.choices) && next.choices.length) {
        var ch = next.choices.slice();
        if (opts.form !== 'A' && ch.length > 1) {
          ch = shuffleForForm(ch, opts.form, seedBase + ':ch:' + idx + ':' + (next.prompt || ''));
        }
        if (opts.easier && ch.length > 2) {
          var wantAns = String(next.answer || next.target || '').trim().toLowerCase();
          ch = trimChoicesEasier(ch, function (c) {
            var lbl = String(c && c.label != null ? c.label : c).trim().toLowerCase();
            return lbl === wantAns;
          }, seedBase + ':easy:' + (next.prompt || '') + ':' + idx);
        }
        next.choices = ch;
      }
      return next;
    });
    if (items.indexOf(null) !== -1) return null;
    return {
      title: cfg.title || 'Visual Math Mat',
      activity: cfg.activity || 'manipulatives',
      items: items
    };
  }

  function appendFractionStrip(parent, labelText, denom, shaded) {
    var d = Math.max(1, Math.min(12, Math.floor(Number(denom) || 4)));
    var s = Math.max(0, Math.min(d, Math.floor(Number(shaded) || 0)));
    var row = el('div', 'paper-manip-bar-row');
    row.appendChild(el('span', 'paper-manip-bar-lbl', labelText));
    var strip = el('div', 'paper-manip-strip');
    strip.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < d; i++) {
      strip.appendChild(el('span', 'paper-manip-seg' + (i < s ? ' paper-manip-seg-on' : '')));
    }
    row.appendChild(strip);
    parent.appendChild(row);
  }

  function formatStopVal(val, denom) {
    var d = Math.max(1, Math.floor(Number(denom) || 1));
    if (d === 1) return String(Math.round(val));
    var num = Math.round(val * d);
    if (num === 0) return '0';
    if (num % d === 0) return String(num / d);
    return num + '/' + d;
  }

  function formatClockTime(minVal, useAmPm) {
    var n = ((Math.round(Number(minVal) || 0) % 1440) + 1440) % 1440;
    var h24 = Math.floor(n / 60);
    var h12 = h24 % 12 || 12;
    var mn = n % 60;
    return h12 + ':' + (mn < 10 ? '0' + mn : String(mn)) + (useAmPm ? (' ' + (h24 < 12 ? 'AM' : 'PM')) : '');
  }

  function buildPaperClockSvgDom(handsMin) {
    var SVG_NS = ['ht', 'tp', ':', '/', '/', 'www.', 'w3.org', '/2000/svg'].join('');
    var sEl = function (tag, attrs, text) {
      var n = document.createElementNS(SVG_NS, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      if (text != null) n.textContent = String(text);
      return n;
    };
    var svg = sEl('svg', { viewBox: '0 0 120 120', width: 110, height: 110, 'aria-hidden': 'true' });
    svg.appendChild(sEl('circle', { cx: 60, cy: 60, r: 54, fill: '#ffffff', stroke: '#000000', 'stroke-width': 2.5 }));
    for (var i = 0; i < 60; i++) {
      var isHr = i % 5 === 0;
      var rad = (i * 6 * Math.PI) / 180;
      var r1 = isHr ? 45 : 49;
      svg.appendChild(sEl('line', {
        x1: (60 + r1 * Math.sin(rad)).toFixed(2),
        y1: (60 - r1 * Math.cos(rad)).toFixed(2),
        x2: (60 + 52 * Math.sin(rad)).toFixed(2),
        y2: (60 - 52 * Math.cos(rad)).toFixed(2),
        stroke: isHr ? '#000000' : '#808080',
        'stroke-width': isHr ? 1.8 : 0.9,
      }));
    }
    for (var h = 1; h <= 12; h++) {
      var hr = (h * 30 * Math.PI) / 180;
      svg.appendChild(sEl('text', {
        x: (60 + 37 * Math.sin(hr)).toFixed(2),
        y: (60 - 37 * Math.cos(hr)).toFixed(2),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-size': 10,
        'font-weight': 700,
        fill: '#000000',
      }, String(h)));
    }
    if (typeof handsMin === 'number' && isFinite(handsMin)) {
      var mNorm = ((Math.round(handsMin) % 1440) + 1440) % 1440;
      var h24 = Math.floor(mNorm / 60);
      var mn = mNorm % 60;
      var mRad = (mn * 6 * Math.PI) / 180;
      var hRad = (((h24 % 12) + mn / 60) * 30 * Math.PI) / 180;
      svg.appendChild(sEl('line', { x1: 60, y1: 60, x2: (60 + 26 * Math.sin(hRad)).toFixed(2), y2: (60 - 26 * Math.cos(hRad)).toFixed(2), stroke: '#000000', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
      svg.appendChild(sEl('line', { x1: 60, y1: 60, x2: (60 + 39 * Math.sin(mRad)).toFixed(2), y2: (60 - 39 * Math.cos(mRad)).toFixed(2), stroke: '#000000', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    }
    svg.appendChild(sEl('circle', { cx: 60, cy: 60, r: 3, fill: '#000000' }));
    return svg;
  }

  function buildPaperClockSvgHtml(handsMin) {
    var parts = ['<svg viewBox="0 0 120 120" class="ws-clk-svg" aria-hidden="true" focusable="false">'];
    parts.push('<circle cx="60" cy="60" r="54" fill="#ffffff" stroke="#000000" stroke-width="2.5"></circle>');
    for (var i = 0; i < 60; i++) {
      var isHr = i % 5 === 0;
      var rad = (i * 6 * Math.PI) / 180;
      var r1 = isHr ? 45 : 49;
      parts.push('<line x1="' + (60 + r1 * Math.sin(rad)).toFixed(2) + '" y1="' + (60 - r1 * Math.cos(rad)).toFixed(2) + '" x2="' + (60 + 52 * Math.sin(rad)).toFixed(2) + '" y2="' + (60 - 52 * Math.cos(rad)).toFixed(2) + '" stroke="' + (isHr ? '#000000' : '#808080') + '" stroke-width="' + (isHr ? '1.8' : '0.9') + '"></line>');
    }
    for (var h = 1; h <= 12; h++) {
      var hr = (h * 30 * Math.PI) / 180;
      parts.push('<text x="' + (60 + 37 * Math.sin(hr)).toFixed(2) + '" y="' + (60 - 37 * Math.cos(hr)).toFixed(2) + '" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="#000000">' + h + '</text>');
    }
    if (typeof handsMin === 'number' && isFinite(handsMin)) {
      var mNorm = ((Math.round(handsMin) % 1440) + 1440) % 1440;
      var h24 = Math.floor(mNorm / 60);
      var mn = mNorm % 60;
      var mRad = (mn * 6 * Math.PI) / 180;
      var hRad = (((h24 % 12) + mn / 60) * 30 * Math.PI) / 180;
      parts.push('<line x1="60" y1="60" x2="' + (60 + 26 * Math.sin(hRad)).toFixed(2) + '" y2="' + (60 - 26 * Math.cos(hRad)).toFixed(2) + '" stroke="#000000" stroke-width="3.5" stroke-linecap="round"></line>');
      parts.push('<line x1="60" y1="60" x2="' + (60 + 39 * Math.sin(mRad)).toFixed(2) + '" y2="' + (60 - 39 * Math.cos(mRad)).toFixed(2) + '" stroke="#000000" stroke-width="2.2" stroke-linecap="round"></line>');
    }
    parts.push('<circle cx="60" cy="60" r="3" fill="#000000"></circle></svg>');
    return parts.join('');
  }

  function drawPaperSheet(cfg, result) {
    var sheet = $('paper-manip-sheet');
    var fold = $('paper-manip-fold');
    var docxBtn = $('download-docx');
    var wsBtn = $('download-worksheet');
    var viewDiBtn = $('view-di-script');
    var diBtn = $('download-di-script');
    var fluencyLink = $('manip-teach-fluency');
    var bundleBtn = $('download-bundle');
    if (!sheet) return;
    sheet.textContent = '';
    if (!cfg || !result) {
      sheet.setAttribute('data-ready', '0');
      sheet.hidden = true;
      if (docxBtn) docxBtn.hidden = true;
      if (wsBtn) wsBtn.hidden = true;
      if (viewDiBtn) viewDiBtn.hidden = true;
      if (diBtn) diBtn.hidden = true;
      if ($('manip-visual-studio-link')) $('manip-visual-studio-link').hidden = true;
      if ($('manip-lesson-block-link')) $('manip-lesson-block-link').hidden = true;
      if ($('manip-offline-quiz-link')) $('manip-offline-quiz-link').hidden = true;
      if (bundleBtn) bundleBtn.hidden = true;
      return;
    }

    var opts = getManipPrintOpts(cfg);
    var prep = prepareManipPrintData(cfg, opts);
    if (!prep) return;

    sheet.setAttribute('data-form', opts.form);
    sheet.setAttribute('data-easier', opts.easier ? '1' : '0');
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    if (opts.bilingualLang) sheet.setAttribute('data-bilingual-lang', opts.bilingualLang);
    else sheet.removeAttribute('data-bilingual-lang');

    var header = el('div', 'paper-manip-header');
    header.appendChild(el('h4', 'paper-manip-title', prep.title));
    if (opts.formBadge) header.appendChild(el('span', 'ws-form-badge', opts.formBadge));
    header.appendChild(el('p', 'paper-manip-fields', 'Name: ________________________   Date: ______________'));
    sheet.appendChild(header);

    opts.bilingualPacks.forEach(function (pack) {
      var biBox = el('div', 'ws-bilingual-box');
      biBox.setAttribute('lang', pack.code);
      biBox.setAttribute('dir', pack.dir);
      biBox.setAttribute('data-bilingual-lang', pack.code);
      biBox.appendChild(el('p', 'paper-manip-bar-lbl', pack.directionsHeading));
      biBox.appendChild(el('p', '', pack.directionsText));
      sheet.appendChild(biBox);
    });
    var manipMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var manipIsCheck = manipMode === 'probe' || manipMode === 'check';
    var manipPaperGloss = manipIsCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!manipIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var manipGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, manipPaperGloss, { homeLanguages: cfg && cfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (manipGlossCard) sheet.appendChild(manipGlossCard);
    }
    if (!manipIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesCard === 'function') {
      var manipExCard = window.AlloPacketHandoff.renderPaperWorkedExamplesCard(document, prep.items.map(function (it, i) {
        return { label: 'Parallel example ' + (i + 1), text: it.workedExample };
      }), { mode: manipMode, max: 3 });
      if (manipExCard) sheet.appendChild(manipExCard);
    }

    var itemsWrap = el('div', 'paper-manip-items');
    var items = prep.items;
    var keyEntries = [];

    items.forEach(function (it, idx) {
      var card = el('div', 'paper-manip-card');
      card.appendChild(el('p', 'paper-manip-prompt', (idx + 1) + '. ' + (it.prompt || it.word || 'Solve the problem.')));

      if (prep.activity === 'manip_base_ten') {
        var pv = el('table', 'paper-manip-pv');
        pv.setAttribute('aria-label', 'Place value chart: hundreds, tens, and ones');
        var pvh = el('thead');
        var hr = el('tr');
        ['Hundreds (100)', 'Tens (10)', 'Ones (1)'].forEach(function (h) { var th = el('th', '', h); th.scope = 'col'; hr.appendChild(th); });
        pvh.appendChild(hr);
        pv.appendChild(pvh);
        var pvb = el('tbody');
        var tr = el('tr');
        ['Draw squares', 'Draw rods', 'Draw dots'].forEach(function (hintTxt) { tr.appendChild(el('td', '', hintTxt)); });
        pvb.appendChild(tr);
        pv.appendChild(pvb);
        card.appendChild(pv);
        card.appendChild(el('p', 'paper-manip-ans', 'Hundreds: ____   Tens: ____   Ones: ____   Total = ________'));
        var tv = Math.max(0, Math.floor(Number(it.targetValue != null ? it.targetValue : it.target) || 0));
        var hCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.hundreds) || 0) : Math.floor(tv / 100);
        var tCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.tens) || 0) : Math.floor((tv % 100) / 10);
        var oCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.ones) || 0) : (tv % 10);
        keyEntries.push('Problem ' + (idx + 1) + ': ' + tv + ' (' + hCnt + 'H, ' + tCnt + 'T, ' + oCnt + 'O)');
      } else if (prep.activity === 'manip_fraction_bars') {
        var refs = Array.isArray(it.referenceBars) ? it.referenceBars : [];
        refs.forEach(function (rb) {
          appendFractionStrip(card, rb.label || (rb.num + '/' + rb.den), rb.den, rb.num);
        });
        if (it.task === 'compare') {
          var cmp = el('div', 'paper-manip-cmp');
          var cmpOpts = Array.isArray(it.printCompareChoices) ? it.printCompareChoices : FRACTION_COMPARE_CHOICES;
          cmpOpts.forEach(function (choiceObj) {
            var opt = el('span', 'paper-manip-cmp-opt');
            var bx = el('span', 'paper-manip-box');
            bx.setAttribute('aria-hidden', 'true');
            opt.appendChild(bx);
            opt.appendChild(el('span', '', choiceObj.label));
            cmp.appendChild(opt);
          });
          card.appendChild(cmp);
          keyEntries.push('Problem ' + (idx + 1) + ': ' + (it.targetSymbol || it.target || '='));
        } else {
          var workDen = it.printSolution.den;
          appendFractionStrip(card, 'Shade your fraction (' + workDen + ' equal parts):', workDen, 0);
          card.appendChild(el('p', 'paper-manip-ans', 'My Fraction = _____ / _____'));
          keyEntries.push('Problem ' + (idx + 1) + ': ' + it.printSolution.value);
        }
      } else if (prep.activity === 'manip_number_line') {
        var minV = Number(it.min != null ? it.min : 0);
        var maxV = Number(it.max != null ? it.max : 20);
        var denom = Math.max(1, Math.floor(Number(it.denom) || 1));
        var startV = Number(it.start != null ? it.start : minV);
        var span = Math.max(1, maxV - minV);
        var stopCount = Math.min(12, Math.max(4, Math.round(span * denom)));
        var stepV = span / stopCount;
        var nl = el('div', 'paper-manip-nl');
        var track = el('div', 'paper-manip-nl-track');
        for (var ti = 0; ti <= stopCount; ti++) {
          var val = minV + ti * stepV;
          var stopNode = el('div', 'paper-manip-nl-stop');
          stopNode.appendChild(el('span', 'paper-manip-nl-mark'));
          stopNode.appendChild(el('span', '', formatStopVal(val, denom)));
          track.appendChild(stopNode);
        }
        nl.appendChild(track);
        card.appendChild(nl);
        card.appendChild(el('p', 'paper-manip-ans', 'Start at: ' + formatStopVal(startV, denom) + '   Draw hops above the line.   Landing point = ________'));
        keyEntries.push('Problem ' + (idx + 1) + ': ' + (it.targetValue != null ? formatStopVal(Number(it.targetValue), denom) : String(it.target || '')));
      } else if (prep.activity === 'manip_clock') {
        var isEl = it.task === 'elapsed';
        var isRd = it.task === 'read';
        var useAp = it.useAmPm === true || (isEl && it.useAmPm !== false);
        var startM = Number(it.startMin != null ? it.startMin : 720);
        var targetM = Number(it.targetMin != null ? it.targetMin : startM);
        var tgtLabel = it.targetMin != null ? formatClockTime(it.targetMin, useAp) : String(it.target || '');
        var clkRow = el('div', 'paper-manip-cmp');
        if (isEl) {
          var boxStart = el('div', 'paper-manip-pan');
          boxStart.appendChild(el('div', 'paper-manip-bar-lbl', 'Start: ' + formatClockTime(startM, useAp)));
          boxStart.appendChild(buildPaperClockSvgDom(startM));
          clkRow.appendChild(boxStart);
          var boxEnd = el('div', 'paper-manip-pan');
          boxEnd.appendChild(el('div', 'paper-manip-bar-lbl', 'End Time (draw hands)'));
          boxEnd.appendChild(buildPaperClockSvgDom(null));
          clkRow.appendChild(boxEnd);
        } else if (isRd) {
          var boxRead = el('div', 'paper-manip-pan');
          boxRead.appendChild(el('div', 'paper-manip-bar-lbl', 'Read the hour and minute hands'));
          boxRead.appendChild(buildPaperClockSvgDom(targetM));
          clkRow.appendChild(boxRead);
        } else {
          var boxDraw = el('div', 'paper-manip-pan');
          boxDraw.appendChild(el('div', 'paper-manip-bar-lbl', 'Draw the hour and minute hands'));
          boxDraw.appendChild(buildPaperClockSvgDom(null));
          clkRow.appendChild(boxDraw);
        }
        card.appendChild(clkRow);
        card.appendChild(el('p', 'paper-manip-ans', 'Digital Time: ____ : ____' + (useAp ? '   AM / PM' : '')));
        keyEntries.push('Problem ' + (idx + 1) + ': ' + (isEl ? (formatClockTime(startM, useAp) + ' \u2192 ' + tgtLabel) : tgtLabel));
      } else if (prep.activity === 'manip_area_model') {
        if (it.task === 'partial2x2') {
          var fa2 = Math.max(11, Math.min(99, Math.floor(Number(it.factorA) || 14)));
          var fb2 = Math.max(11, Math.min(99, Math.floor(Number(it.factorB) || 23)));
          var aT2 = Math.floor(fa2 / 10) * 10, aO2 = fa2 % 10;
          var bT2 = Math.floor(fb2 / 10) * 10, bO2 = fb2 % 10;
          var p2tbl = el('table', 'paper-manip-pv');
          p2tbl.setAttribute('aria-label', '2-by-2 partial products area model');
          var p2h = el('thead');
          var p2hr = el('tr');
          ['\u00d7', String(bT2), String(bO2)].forEach(function (hTxt) { var th = el('th', '', hTxt); th.scope = 'col'; p2hr.appendChild(th); });
          p2h.appendChild(p2hr);
          p2tbl.appendChild(p2h);
          var p2b = el('tbody');
          var r1 = el('tr');
          var thR1 = el('th', '', String(aT2)); thR1.scope = 'row'; r1.appendChild(thR1);
          r1.appendChild(el('td', '', aT2 + ' \u00d7 ' + bT2 + ' = ______'));
          r1.appendChild(el('td', '', aT2 + ' \u00d7 ' + bO2 + ' = ______'));
          var r2 = el('tr');
          var thR2 = el('th', '', String(aO2)); thR2.scope = 'row'; r2.appendChild(thR2);
          r2.appendChild(el('td', '', aO2 + ' \u00d7 ' + bT2 + ' = ______'));
          r2.appendChild(el('td', '', aO2 + ' \u00d7 ' + bO2 + ' = ______'));
          p2b.appendChild(r1);
          p2b.appendChild(r2);
          p2tbl.appendChild(p2b);
          card.appendChild(p2tbl);
          card.appendChild(el('p', 'paper-manip-ans', fa2 + ' \u00d7 ' + fb2 + ' = ______ + ______ + ______ + ______ = ________'));
          keyEntries.push('Problem ' + (idx + 1) + ': ' + fa2 + ' \u00d7 ' + fb2 + ' = ' + (aT2 * bT2) + ' + ' + (aT2 * bO2) + ' + ' + (aO2 * bT2) + ' + ' + (aO2 * bO2) + ' = ' + (fa2 * fb2));
        } else if (it.task === 'partial') {
          var fa = Math.max(11, Math.min(99, Math.floor(Number(it.factorA) || 14)));
          var fb = Math.max(2, Math.min(9, Math.floor(Number(it.factorB) || 6)));
          var tp = Math.floor(fa / 10) * 10;
          var op = fa % 10;
          var ptbl = el('table', 'paper-manip-pv');
          ptbl.setAttribute('aria-label', 'Partial products area model');
          var pth = el('thead');
          var phr = el('tr');
          var thPt = el('th', '', 'Tens: ' + tp + ' \u00d7 ' + fb); thPt.scope = 'col'; phr.appendChild(thPt);
          var thPo = el('th', '', 'Ones: ' + op + ' \u00d7 ' + fb); thPo.scope = 'col'; phr.appendChild(thPo);
          pth.appendChild(phr);
          ptbl.appendChild(pth);
          var ptb = el('tbody');
          var ptr = el('tr');
          ptr.appendChild(el('td', '', 'Partial product = ______'));
          ptr.appendChild(el('td', '', 'Partial product = ______'));
          ptb.appendChild(ptr);
          ptbl.appendChild(ptb);
          card.appendChild(ptbl);
          card.appendChild(el('p', 'paper-manip-ans', fa + ' \u00d7 ' + fb + ' = ______ + ______ = ________'));
          keyEntries.push('Problem ' + (idx + 1) + ': ' + fa + ' \u00d7 ' + fb + ' = (' + tp + ' \u00d7 ' + fb + ' = ' + (tp * fb) + ') + (' + op + ' \u00d7 ' + fb + ' = ' + (op * fb) + ') = ' + (fa * fb));
        } else {
          var tr = Math.max(1, Math.min(10, Math.floor(Number(it.targetRows) || 4)));
          var tc = Math.max(1, Math.min(10, Math.floor(Number(it.targetCols) || 6)));
          var mr = Math.min(10, Math.max(6, tr));
          var mc = Math.min(10, Math.max(6, tc));
          var atbl = el('table', 'paper-manip-pv');
          atbl.setAttribute('aria-label', 'Multiplication array grid (' + mr + ' by ' + mc + ')');
          var atb = el('tbody');
          for (var ar = 0; ar < mr; ar++) {
            var atr = el('tr');
            for (var ac = 0; ac < mc; ac++) atr.appendChild(el('td', '', ''));
            atb.appendChild(atr);
          }
          atbl.appendChild(atb);
          card.appendChild(atbl);
          card.appendChild(el('p', 'paper-manip-ans', 'Rows: ____   \u00d7   Columns: ____   =   ________'));
          keyEntries.push('Problem ' + (idx + 1) + ': ' + tr + ' \u00d7 ' + tc + ' = ' + (tr * tc));
        }
      } else {
        var a = Math.max(1, Math.floor(Number(it.a) || 1));
        var b = Math.floor(Number(it.b) || 0);
        var c = Math.floor(Number(it.c) || 0);
        var tx = it.targetX != null ? Number(it.targetX) : (c - b) / a;
        var lhs = (a === 1 ? 'x' : (a + 'x')) + (b > 0 ? ' + ' + b : b < 0 ? ' \u2212 ' + Math.abs(b) : '');
        var scale = el('div', 'paper-manip-scale');
        scale.appendChild(el('div', 'paper-manip-pan', 'Left Pan: ' + lhs));
        scale.appendChild(el('span', 'paper-manip-eq', '='));
        scale.appendChild(el('div', 'paper-manip-pan', 'Right Pan: ' + c));
        card.appendChild(scale);
        card.appendChild(el('p', 'paper-manip-ans', 'Step 1 (same on both pans): ________________________   Result: ________________'));
        card.appendChild(el('p', 'paper-manip-ans', 'Step 2 (if needed): ________________________________   x = ________'));
        keyEntries.push('Problem ' + (idx + 1) + ': ' + lhs + ' = ' + c + ' \u2192 x = ' + tx);
      }

      itemsWrap.appendChild(card);
    });

    sheet.appendChild(itemsWrap);
    if (opts.selfReflection) appendSelfReflectionDom(sheet);

    if (keyEntries.length && opts.answerKey) {
      var keySec = el('div', 'paper-manip-key');
      keySec.appendChild(el('h4', '', 'Teacher Answer Key \u2014 ' + prep.title + (opts.formBadge ? ' (' + opts.formBadge + ')' : '')));
      var kul = el('ul', 'paper-manip-key-list');
      keyEntries.forEach(function (line) { kul.appendChild(el('li', '', line)); });
      keySec.appendChild(kul);
      sheet.appendChild(keySec);
    }

    sheet.setAttribute('data-ready', '1');
    sheet.hidden = !(fold && fold.open);
    if (docxBtn) docxBtn.hidden = false;
    if (wsBtn) wsBtn.hidden = false;
    var hideDi = manipIsCheck || !(window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildManipulativeDiScriptHtml === 'function');
    if (viewDiBtn) viewDiBtn.hidden = hideDi;
    if (diBtn) diBtn.hidden = hideDi;
    if (fluencyLink) {
      fluencyLink.hidden = hideDi;
      if (!hideDi) {
        var actNow = (cfg && cfg.activity) || '';
        if (actNow === 'manip_fraction_bars') {
          fluencyLink.href = 'packets-fraction-teach.html';
          fluencyLink.textContent = 'Teach fractions live on screen';
        } else {
          fluencyLink.textContent = 'Teach related math facts live';
          fluencyLink.href = actNow === 'manip_area_model' ? 'packets-math-teach.html#family=mul-6'
            : (actNow === 'manip_base_ten' ? 'packets-math-teach.html#family=add-make-10'
              : (actNow === 'manip_number_line' ? 'packets-math-teach.html#family=sub-from-10' : 'packets-math-teach.html'));
        }
      }
      var visStudioMap = {
        manip_base_ten: { href: 'packets-place-value-teach.html', label: 'Teach place value live on screen' },
        manip_number_line: { href: 'packets-number-line-teach.html', label: 'Teach number line live on screen' },
        manip_area_model: { href: 'packets-area-model-teach.html', label: 'Teach area model live on screen' },
        manip_clock: { href: 'packets-time-teach.html', label: 'Teach time live on screen' },
        manip_balance_scale: { href: 'packets-balance-teach.html', label: 'Teach equations live on screen' },
      };
      var visInfo = !hideDi && cfg && cfg.activity ? visStudioMap[cfg.activity] : null;
      var visLink = $('manip-visual-studio-link');
      if (!visLink && visInfo && fluencyLink.parentNode) {
        visLink = document.createElement('a');
        visLink.id = 'manip-visual-studio-link';
        visLink.className = 'btn';
        visLink.target = '_blank';
        visLink.rel = 'noopener';
        visLink.setAttribute('data-manip-visual-studio', '1');
        fluencyLink.parentNode.insertBefore(visLink, fluencyLink.nextSibling);
      }
      if (visLink) {
        visLink.hidden = !visInfo;
        if (visInfo) {
          visLink.href = visInfo.href;
          visLink.textContent = visInfo.label;
        }
      }
      var lbStudioMap = {
        manip_base_ten: 'place_value',
        manip_number_line: 'number_line',
        manip_area_model: 'area_model',
        manip_clock: 'time',
        manip_balance_scale: 'balance',
        manip_fraction_bars: 'fractions',
      };
      var lbKey = !hideDi && cfg && cfg.activity && lbStudioMap[cfg.activity] ? lbStudioMap[cfg.activity] : '';
      var lbLink = $('manip-lesson-block-link');
      if (!lbLink && lbKey && fluencyLink.parentNode) {
        lbLink = document.createElement('a');
        lbLink.id = 'manip-lesson-block-link';
        lbLink.className = 'btn';
        lbLink.target = '_blank';
        lbLink.rel = 'noopener';
        lbLink.setAttribute('data-manip-lesson-block', '1');
        lbLink.textContent = 'Launch Math Lesson Block';
        var lbAfter = visLink || fluencyLink;
        lbAfter.parentNode.insertBefore(lbLink, lbAfter.nextSibling);
      }
      if (lbLink) {
        lbLink.hidden = !lbKey;
        if (lbKey) {
          var lbTitle = String((cfg && cfg.title) || 'Visual Math Intervention Block').replace(/\|/g, '-').slice(0, 90);
          var lbSteps = [
            '8 | Live Visual Math Studio | ' + lbKey + ' | Concrete-to-abstract modeling with group tally',
            '4 | Related Math Fact Warm-Up | math | Firm up supporting arithmetic facts',
            '3 | 1-Minute Math Quick Check | math_check | Quick fluency check to close'
          ];
          lbLink.href = 'packets-lesson-block.html#title=' + encodeURIComponent(lbTitle) + '&steps=' + encodeURIComponent(lbSteps.join('\n'));
        }
      }
      var oqLink = $('manip-offline-quiz-link');
      if (!oqLink && lbKey && fluencyLink.parentNode) {
        oqLink = document.createElement('a');
        oqLink.id = 'manip-offline-quiz-link';
        oqLink.className = 'btn';
        oqLink.target = '_blank';
        oqLink.rel = 'noopener';
        oqLink.setAttribute('data-manip-offline-quiz', '1');
        oqLink.textContent = 'Offline / paper exit ticket';
        var oqAfter = lbLink || visLink || fluencyLink;
        oqAfter.parentNode.insertBefore(oqLink, oqAfter.nextSibling);
      }
      if (oqLink) {
        oqLink.hidden = !lbKey;
        if (lbKey) {
          var manipQuizMap = {
            manip_base_ten: [
              'How many ones equal 1 ten-rod? | *10 ones | 5 ones | 12 ones | 100 ones',
              'Solve 38 + 25 using tens and ones (regroup 10 ones into 1 ten). | *63 | 53 | 513 | 62',
              'Explain how you know when you need to trade 10 ones for 1 ten.'
            ],
            manip_fraction_bars: [
              'Compare 1/4 and 1/8 of the same whole. Which statement is true? | *1/4 > 1/8 | 1/4 < 1/8 | 1/4 = 1/8',
              'Which fraction is equivalent to 1/2? | *2/4 | 1/4 | 2/3 | 3/8',
              'Explain why a larger denominator means smaller pieces of the same whole.'
            ],
            manip_number_line: [
              'On an open number line, start at 28 and jump +2 to 30, then +5 more. Where do you land? | *35 | 33 | 37 | 23',
              'Which landmark helps you subtract 42 - 17 mentally? | *Jump back 2 to 40, then back 15 | Add 17 to 42 | Subtract 2 from 7 only',
              'Draw or describe two friendly jumps on a number line to solve 19 + 8.'
            ],
            manip_area_model: [
              'Break 14 into tens and ones to find 6 x 14 using partial products. | *60 + 24 = 84 | 60 + 14 = 74 | 10 + 24 = 34 | 64',
              'In an area model for 7 x 15, what are the two partial products? | *70 and 35 | 70 and 15 | 10 and 35 | 35 and 5',
              'Show how breaking a 2-digit number into tens and ones makes multiplying easier.'
            ],
            manip_clock: [
              'If it is 2:45 and 20 minutes pass, what time is it? | *3:05 | 2:65 | 3:15 | 2:25',
              'When the minute hand points to the 9, how many minutes past the hour is it? | *45 minutes | 9 minutes | 15 minutes | 30 minutes',
              'Explain why the hour hand looks close to the next hour at 4:50.'
            ],
            manip_balance_scale: [
              'Solve for x while keeping both pans balanced: x + 6 = 14 | *x = 8 | x = 20 | x = 6 | x = 9',
              'To isolate x in 3x = 18, what should you do to BOTH sides of the balance scale? | *Divide both sides by 3 | Subtract 3 from one side | Add 3 to both sides',
              'Explain how substituting your answer back into the equation proves the scale is balanced.'
            ],
          };
          var mqTitle = String((cfg && cfg.title) || 'Visual Math Exit Ticket').replace(/\|/g, '-').slice(0, 90);
          var mqLines = manipQuizMap[cfg.activity] || manipQuizMap.manip_base_ten;
          oqLink.href = 'packets-quiz-export.html#form-title=' + encodeURIComponent(mqTitle) + '&form-lines=' + encodeURIComponent(mqLines.join('\n'));
        }
      }
    }
    if (bundleBtn) bundleBtn.hidden = !(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
  }

  function buildPrintableManipHtml(cfg, overrides) {
    var opts = getManipPrintOpts(cfg, overrides);
    var prep = prepareManipPrintData(cfg, opts);
    if (!prep || !prep.items.length) return '';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var useCvd = !!(overrides && overrides.cvdPalette != null ? overrides.cvdPalette : (state && state.cvdPalette));
    var css = [
      pageRule,
      ':root { color-scheme: light; print-color-adjust: exact; -webkit-print-color-adjust: exact; }',
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.ws-title { margin: 0; font-size: 1.4em; font-weight: 700; color: #000000; }',
      '.ws-form-badge { display: inline-block; padding: 2px 8px; border: 1.5px solid #000000; font-weight: 700; font-size: 0.9em; background: #ffffff; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary, .paper-examples { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head, .paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.88em; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 4px; font-size: 0.88em; }',
      '.ws-items { display: grid; gap: 12px; margin-top: 10px; }',
      '.ws-card { padding: 10px 12px; border: 1.5px solid #000000; background: #ffffff; break-inside: avoid; }',
      '.ws-prompt { margin: 0 0 8px; font-weight: 700; color: #000000; }',
      '.ws-pv { width: 100%; border-collapse: collapse; margin: 6px 0; }',
      '.ws-pv th, .ws-pv td { border: 1.5px solid #000000; text-align: center; padding: 5px 8px; background: #ffffff; color: #000000; }',
      '.ws-pv td { height: 54px; vertical-align: bottom; font-size: 0.85em; color: #000000; }',
      '.ws-bar-row { display: grid; gap: 3px; margin-top: 6px; }',
      '.ws-bar-lbl { font-size: 0.88em; font-weight: 700; color: #000000; }',
      '.ws-strip { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); border: 1.5px solid #000000; height: 28px; }',
      '.ws-seg { border-right: 1px solid #000000; background: #ffffff; }',
      '.ws-seg:last-child { border-right: 0; }',
      '.ws-seg-on { background: #808080; print-color-adjust: exact; }',
      '.ws-cmp { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; font-weight: 700; }',
      '.ws-cmp-opt { display: inline-flex; align-items: center; gap: 5px; }',
      '.ws-box { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #000000; background: #ffffff; flex: none; }',
      '.ws-nl { margin: 8px 0 6px; padding-top: 10px; }',
      '.ws-nl-track { display: flex; justify-content: space-between; align-items: flex-start; border-top: 2px solid #000000; padding-top: 4px; gap: 3px; }',
      '.ws-nl-stop { display: flex; flex-direction: column; align-items: center; font-size: 0.85em; font-weight: 700; }',
      '.ws-nl-mark { width: 2px; height: 7px; background: #000000; margin-top: -8px; margin-bottom: 2px; }',
      '.ws-scale { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: center; margin: 6px 0; }',
      '.ws-pan { padding: 8px 10px; border: 1.5px solid #000000; text-align: center; font-weight: 700; background: #ffffff; }',
      '.ws-eq { font-size: 1.25em; font-weight: 800; }',
      '.ws-clk-row { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; margin: 8px 0; }',
      '.ws-clk-box { display: grid; justify-items: center; gap: 4px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-clk-lbl { font-size: 0.85em; font-weight: 700; color: #000000; }',
      '.ws-clk-svg { width: 108px; height: 108px; display: block; }',
      '.ws-am-grid { border-collapse: collapse; margin: 6px 0; }',
      '.ws-am-grid td { width: 22px; height: 22px; border: 1px solid #000000; background: #ffffff; padding: 0; }',
      '.ws-am-split { width: 100%; border-collapse: collapse; margin: 6px 0; }',
      '.ws-am-split th, .ws-am-split td { border: 1.5px solid #000000; text-align: center; padding: 6px 8px; background: #ffffff; color: #000000; }',
      '.ws-am-split td { height: 48px; vertical-align: middle; font-weight: 600; }',
      '.ws-ans { margin: 7px 0 0; font-weight: 600; }',
      '.ws-key { break-before: page; page-break-before: always; padding-top: 4px; }',
      '.ws-key h2 { margin: 0 0 6px; font-size: 1.2em; border-bottom: 2px solid #000000; padding-bottom: 4px; color: #000000; }',
      '.ws-key-note { margin: 0 0 8px; font-size: 0.86em; color: #000000; }',
      '.ws-key-list { margin: 0; padding-left: 20px; display: grid; gap: 4px; }',
      '.ws-self-reflect { margin: 16px 0 12px; padding: 10px 12px; border: 1.5px solid #000000; border-radius: 6px; background: #ffffff; color: #000000; break-inside: avoid; page-break-inside: avoid; }',
      '.ws-self-reflect-head { margin: 0 0 6px; font-size: 13.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-checks { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 13px; color: #000000; margin-bottom: 8px; }',
      '.ws-check-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.ws-checkbox { display: inline-block; width: 15px; height: 15px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-self-reflect-prompt { margin: 0 0 4px; font-size: 12.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-line { height: 24px; border-bottom: 1.5px solid #000000; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-card, .ws-model, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-key h2, .ws-line, .ws-box, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }'
    ];
    if (useCvd) {
      css.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-head { border-bottom: 3px solid #0072B2; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-card { border: 2px solid #0072B2; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-bilingual-box { border-color: #0072B2; border-left: 5px solid #D55E00; background: #F5FAFD; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-seg-on { background-color: #0072B2; background-image: repeating-linear-gradient(45deg, #0072B2 0, #0072B2 5px, #56B4E9 5px, #56B4E9 8px); }',
        ':root[data-cvd-palette="okabe-ito"] .ws-pan { border: 2px solid #0072B2; background: #F5FAFD; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-nl-mark { width: 3px; background: #D55E00; }'
      );
    }
    css = css.join('\n');

    var stripHtml = function (labelText, denom, shaded) {
      var d = Math.max(1, Math.min(12, Math.floor(Number(denom) || 4)));
      var s = Math.max(0, Math.min(d, Math.floor(Number(shaded) || 0)));
      var segs = [];
      for (var i = 0; i < d; i++) segs.push('<span class="ws-seg' + (i < s ? ' ws-seg-on' : '') + '"></span>');
      return '<div class="ws-bar-row"><span class="ws-bar-lbl">' + wsEsc(labelText) + '</span><div class="ws-strip" aria-hidden="true">' + segs.join('') + '</div></div>';
    };

    var body = [];
    var keyEntries = [];
    body.push('<main class="ws-sheet" data-form="' + wsEsc(opts.form) + '" data-easier="' + (opts.easier ? '1' : '0') + '" data-font="' + wsEsc(opts.fontId) + '" data-page-size="' + wsEsc(opts.pageSize) + '"' + (opts.bilingualLang ? ' data-bilingual-lang="' + wsEsc(opts.bilingualLang) + '"' : '') + '>');
    body.push('<header class="ws-head"><div class="ws-title-row"><h1 class="ws-title">' + wsEsc(prep.title) + '</h1>');
    if (opts.formBadge) body.push('<span class="ws-form-badge">' + wsEsc(opts.formBadge) + '</span>');
    body.push('</div><p class="ws-fields">Name: ________________________ &nbsp; Date: ______________</p></header>');

    opts.bilingualPacks.forEach(function (pack) {
      body.push('<div class="ws-bilingual-box" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-lang="' + wsEsc(pack.code) + '">');
      body.push('<p class="ws-bilingual-head">' + wsEsc(pack.directionsHeading) + '</p>');
      body.push('<p class="ws-bilingual-text">' + wsEsc(pack.directionsText) + '</p>');
      body.push('</div>');
    });
    var manipWsMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var manipWsIsCheck = manipWsMode === 'probe' || manipWsMode === 'check';
    var manipWsGloss = manipWsIsCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!manipWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var manipWsGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(manipWsGloss, { homeLanguages: cfg && cfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (manipWsGlossHtml) body.push(manipWsGlossHtml);
    }
    if (!manipWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var manipWsExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml(prep.items.map(function (it, i) {
        return { label: 'Parallel example ' + (i + 1), text: it.workedExample };
      }), { mode: manipWsMode, max: 3 });
      if (manipWsExHtml) body.push(manipWsExHtml);
    }

    body.push('<div class="ws-items">');
    prep.items.forEach(function (it, idx) {
      body.push('<article class="ws-card"><p class="ws-prompt">' + (idx + 1) + '. ' + wsEsc(it.prompt || it.word || 'Solve the problem.') + '</p>');
      if (prep.activity === 'manip_base_ten') {
        body.push('<table class="ws-pv" aria-label="Place value chart"><thead><tr><th scope="col">Hundreds (100)</th><th scope="col">Tens (10)</th><th scope="col">Ones (1)</th></tr></thead><tbody><tr><td>Draw squares</td><td>Draw rods</td><td>Draw dots</td></tr></tbody></table>');
        body.push('<p class="ws-ans">Hundreds: ____ &nbsp; Tens: ____ &nbsp; Ones: ____ &nbsp; Total = ________</p>');
        var tv = Math.max(0, Math.floor(Number(it.targetValue != null ? it.targetValue : it.target) || 0));
        var hCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.hundreds) || 0) : Math.floor(tv / 100);
        var tCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.tens) || 0) : Math.floor((tv % 100) / 10);
        var oCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.ones) || 0) : (tv % 10);
        keyEntries.push('Problem ' + (idx + 1) + ': ' + tv + ' (' + hCnt + 'H, ' + tCnt + 'T, ' + oCnt + 'O)');
      } else if (prep.activity === 'manip_fraction_bars') {
        (Array.isArray(it.referenceBars) ? it.referenceBars : []).forEach(function (rb) {
          body.push(stripHtml(rb.label || (rb.num + '/' + rb.den), rb.den, rb.num));
        });
        if (it.task === 'compare') {
          var cmpOpts = Array.isArray(it.printCompareChoices) ? it.printCompareChoices : FRACTION_COMPARE_CHOICES;
          body.push('<div class="ws-cmp ws-choices">');
          cmpOpts.forEach(function (cObj) {
            body.push('<span class="ws-cmp-opt ws-choice-item"><span class="ws-box" aria-hidden="true"></span><span>' + wsEsc(cObj.label) + '</span></span>');
          });
          body.push('</div>');
          keyEntries.push('Problem ' + (idx + 1) + ': ' + (it.targetSymbol || it.target || '='));
        } else {
          var workDen = it.printSolution.den;
          body.push(stripHtml('Shade your fraction (' + workDen + ' equal parts):', workDen, 0));
          body.push('<p class="ws-ans">My Fraction = _____ / _____</p>');
          keyEntries.push('Problem ' + (idx + 1) + ': ' + it.printSolution.value);
        }
      } else if (prep.activity === 'manip_number_line') {
        var minV = Number(it.min != null ? it.min : 0);
        var maxV = Number(it.max != null ? it.max : 20);
        var denom = Math.max(1, Math.floor(Number(it.denom) || 1));
        var startV = Number(it.start != null ? it.start : minV);
        var span = Math.max(1, maxV - minV);
        var stopCount = Math.min(12, Math.max(4, Math.round(span * denom)));
        var stepV = span / stopCount;
        body.push('<div class="ws-nl"><div class="ws-nl-track">');
        for (var ti = 0; ti <= stopCount; ti++) {
          body.push('<div class="ws-nl-stop"><span class="ws-nl-mark"></span><span>' + wsEsc(formatStopVal(minV + ti * stepV, denom)) + '</span></div>');
        }
        body.push('</div></div>');
        body.push('<p class="ws-ans">Start at: ' + wsEsc(formatStopVal(startV, denom)) + ' &nbsp; Draw hops above the line. &nbsp; Landing point = ________</p>');
        keyEntries.push('Problem ' + (idx + 1) + ': ' + (it.targetValue != null ? formatStopVal(Number(it.targetValue), denom) : String(it.target || '')));
      } else if (prep.activity === 'manip_clock') {
        var isEl = it.task === 'elapsed';
        var isRd = it.task === 'read';
        var useAp = it.useAmPm === true || (isEl && it.useAmPm !== false);
        var startM = Number(it.startMin != null ? it.startMin : 720);
        var targetM = Number(it.targetMin != null ? it.targetMin : startM);
        var tgtLabel = it.targetMin != null ? formatClockTime(it.targetMin, useAp) : String(it.target || '');
        body.push('<div class="ws-clk-row">');
        if (isEl) {
          body.push('<div class="ws-clk-box"><span class="ws-clk-lbl">Start: ' + wsEsc(formatClockTime(startM, useAp)) + '</span>' + buildPaperClockSvgHtml(startM) + '</div>');
          body.push('<div class="ws-clk-box"><span class="ws-clk-lbl">End Time (draw hands)</span>' + buildPaperClockSvgHtml(null) + '</div>');
        } else if (isRd) {
          body.push('<div class="ws-clk-box"><span class="ws-clk-lbl">Read the hour and minute hands</span>' + buildPaperClockSvgHtml(targetM) + '</div>');
        } else {
          body.push('<div class="ws-clk-box"><span class="ws-clk-lbl">Draw the hour and minute hands</span>' + buildPaperClockSvgHtml(null) + '</div>');
        }
        body.push('</div>');
        body.push('<p class="ws-ans">Digital Time: ____ : ____' + (useAp ? ' &nbsp; AM / PM' : '') + '</p>');
        keyEntries.push('Problem ' + (idx + 1) + ': ' + (isEl ? (formatClockTime(startM, useAp) + ' \u2192 ' + tgtLabel) : tgtLabel));
      } else if (prep.activity === 'manip_area_model') {
        if (it.task === 'partial2x2') {
          var fa2 = Math.max(11, Math.min(99, Math.floor(Number(it.factorA) || 14)));
          var fb2 = Math.max(11, Math.min(99, Math.floor(Number(it.factorB) || 23)));
          var aT2 = Math.floor(fa2 / 10) * 10, aO2 = fa2 % 10;
          var bT2 = Math.floor(fb2 / 10) * 10, bO2 = fb2 % 10;
          body.push('<table class="ws-am-split" aria-label="2-by-2 partial products area model"><thead><tr><th scope="col">&times;</th><th scope="col">' + bT2 + '</th><th scope="col">' + bO2 + '</th></tr></thead><tbody><tr><th scope="row">' + aT2 + '</th><td>' + aT2 + ' &times; ' + bT2 + ' = ______</td><td>' + aT2 + ' &times; ' + bO2 + ' = ______</td></tr><tr><th scope="row">' + aO2 + '</th><td>' + aO2 + ' &times; ' + bT2 + ' = ______</td><td>' + aO2 + ' &times; ' + bO2 + ' = ______</td></tr></tbody></table>');
          body.push('<p class="ws-ans">' + fa2 + ' &times; ' + fb2 + ' = ______ + ______ + ______ + ______ = ________</p>');
          keyEntries.push('Problem ' + (idx + 1) + ': ' + fa2 + ' \u00d7 ' + fb2 + ' = ' + (aT2 * bT2) + ' + ' + (aT2 * bO2) + ' + ' + (aO2 * bT2) + ' + ' + (aO2 * bO2) + ' = ' + (fa2 * fb2));
        } else if (it.task === 'partial') {
          var fa = Math.max(11, Math.min(99, Math.floor(Number(it.factorA) || 14)));
          var fb = Math.max(2, Math.min(9, Math.floor(Number(it.factorB) || 6)));
          var tp = Math.floor(fa / 10) * 10;
          var op = fa % 10;
          body.push('<table class="ws-am-split" aria-label="Tens and ones partial products area model"><thead><tr><th scope="col">Tens: ' + tp + ' &times; ' + fb + '</th><th scope="col">Ones: ' + op + ' &times; ' + fb + '</th></tr></thead><tbody><tr><td>Partial product = ______</td><td>Partial product = ______</td></tr></tbody></table>');
          body.push('<p class="ws-ans">' + fa + ' &times; ' + fb + ' = ______ + ______ = ________</p>');
          keyEntries.push('Problem ' + (idx + 1) + ': ' + fa + ' \u00d7 ' + fb + ' = (' + tp + ' \u00d7 ' + fb + ' = ' + (tp * fb) + ') + (' + op + ' \u00d7 ' + fb + ' = ' + (op * fb) + ') = ' + (fa * fb));
        } else {
          var tr = Math.max(1, Math.min(10, Math.floor(Number(it.targetRows) || 4)));
          var tc = Math.max(1, Math.min(10, Math.floor(Number(it.targetCols) || 6)));
          var mr = Math.min(10, Math.max(6, tr));
          var mc = Math.min(10, Math.max(6, tc));
          var rowsHtml = [];
          for (var ar = 0; ar < mr; ar++) {
            var cells = [];
            for (var ac = 0; ac < mc; ac++) cells.push('<td></td>');
            rowsHtml.push('<tr>' + cells.join('') + '</tr>');
          }
          body.push('<table class="ws-am-grid" aria-label="Multiplication array grid"><tbody>' + rowsHtml.join('') + '</tbody></table>');
          body.push('<p class="ws-ans">Rows: ____ &nbsp; &times; &nbsp; Columns: ____ &nbsp; = &nbsp; ________</p>');
          keyEntries.push('Problem ' + (idx + 1) + ': ' + tr + ' \u00d7 ' + tc + ' = ' + (tr * tc));
        }
      } else {
        var a = Math.max(1, Math.floor(Number(it.a) || 1));
        var b = Math.floor(Number(it.b) || 0);
        var c = Math.floor(Number(it.c) || 0);
        var tx = it.targetX != null ? Number(it.targetX) : (c - b) / a;
        var lhs = (a === 1 ? 'x' : (a + 'x')) + (b > 0 ? ' + ' + b : b < 0 ? ' \u2212 ' + Math.abs(b) : '');
        body.push('<div class="ws-scale"><div class="ws-pan">Left Pan: ' + wsEsc(lhs) + '</div><span class="ws-eq">=</span><div class="ws-pan">Right Pan: ' + wsEsc(c) + '</div></div>');
        body.push('<p class="ws-ans">Step 1 (same on both pans): ________________________ &nbsp; Result: ________________</p>');
        body.push('<p class="ws-ans">Step 2 (if needed): ________________________________ &nbsp; x = ________</p>');
        keyEntries.push('Problem ' + (idx + 1) + ': ' + lhs + ' = ' + c + ' \u2192 x = ' + tx);
      }
      body.push('</article>');
    });
    body.push('</div>');
    if (opts.selfReflection) body.push(wsSelfReflectionHtml(true));

    if (opts.answerKey && keyEntries.length) {
      body.push('<section class="ws-key"><h2>Teacher Answer Key \u2014 ' + wsEsc(prep.title) + (opts.formBadge ? ' (' + wsEsc(opts.formBadge) + ')' : '') + '</h2>');
      body.push('<p class="ws-key-note">For the teacher \u2014 keep apart from the student copy.</p><ul class="ws-key-list">');
      keyEntries.forEach(function (line) { body.push('<li>' + wsEsc(line) + '</li>'); });
      body.push('</ul></section>');
    }
    body.push('</main>');

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(prep.title) + (opts.formBadge ? ' (' + wsEsc(opts.formBadge) + ')' : '') + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body.join('\n') + '\n</body>\n</html>\n';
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

  var readAloudLoadTried = false;
  function ensureReadAloudClips() {
    var hasClips = function () {
      return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.manipulatives);
    };
    if (hasClips()) return Promise.resolve(true);
    if (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''))) {
      return Promise.resolve(false);
    }
    return loadLocalScript('packets_read_aloud_manipulatives.js', 'data-allo-ra-manip', hasClips);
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

  function buildManipDocxOptions(cfg, overrides) {
    var opts = getManipPrintOpts(cfg, overrides);
    var mode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var isCheck = mode === 'probe' || mode === 'check';
    var gloss = isCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    return {
      zip: window.AlloPacketZip,
      mode: mode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      bilingual: opts.bilingual,
      bilingualGlossary: gloss && Object.keys(gloss).length ? gloss : undefined,
      selfReflection: opts.selfReflection
    };
  }

  function buildManipDocxPayload(cfg, overrides) {
    if (!cfg) return null;
    var opts = getManipPrintOpts(cfg, overrides);
    var prep = prepareManipPrintData(cfg, opts);
    if (!prep || !prep.items.length) return null;
    var items = prep.items;
    var sections = [];
    var keyEntries = [];

    if (opts.bilingualPacks.length) {
      sections.push({
        heading: 'Home-Language Directions',
        type: 'boxes',
        columns: 1,
        items: opts.bilingualPacks.map(function (p) {
          return { title: p.directionsHeading, detail: p.directionsText };
        }),
      });
    }
    var manipDocxMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var manipIsCheckDocx = manipDocxMode === 'probe' || manipDocxMode === 'check';
    var manipExRows = (!manipIsCheckDocx && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.normalizePaperWorkedExamples === 'function')
      ? window.AlloPacketHandoff.normalizePaperWorkedExamples(items.map(function (it, i) {
        return { label: 'Parallel example ' + (i + 1), text: it.workedExample };
      }), { mode: manipDocxMode, max: 3 })
      : [];

    items.forEach(function (it, idx) {
      var pTitle = 'Problem ' + (idx + 1);
      var promptTxt = it.prompt || it.word || 'Solve the problem.';

      if (prep.activity === 'manip_base_ten') {
        sections.push({
          heading: pTitle,
          directions: promptTxt,
          type: 'table',
          columns: ['Hundreds (100)', 'Tens (10)', 'Ones (1)'],
          rows: [
            ['Draw squares', 'Draw rods', 'Draw dots'],
            ['Hundreds: ____', 'Tens: ____', 'Ones: ____   Total = ________'],
          ],
        });
        var tv = Math.max(0, Math.floor(Number(it.targetValue != null ? it.targetValue : it.target) || 0));
        var hCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.hundreds) || 0) : Math.floor(tv / 100);
        var tCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.tens) || 0) : Math.floor((tv % 100) / 10);
        var oCnt = it.targetBlocks ? Math.floor(Number(it.targetBlocks.ones) || 0) : (tv % 10);
        keyEntries.push(pTitle + ': ' + tv + ' (' + hCnt + 'H, ' + tCnt + 'T, ' + oCnt + 'O)');
      } else if (prep.activity === 'manip_fraction_bars') {
        var refs = Array.isArray(it.referenceBars) ? it.referenceBars : [];
        var refText = refs.map(function (rb) {
          return (rb.label || (rb.num + '/' + rb.den)) + ' (' + rb.num + ' of ' + rb.den + ' shaded)';
        }).join('  |  ');
        if (it.task === 'compare') {
          var cmpOpts = Array.isArray(it.printCompareChoices) ? it.printCompareChoices : FRACTION_COMPARE_CHOICES;
          sections.push({
            heading: pTitle,
            directions: refText ? ('Reference bars: ' + refText) : '',
            type: 'questions',
            items: [{ prompt: promptTxt, choices: cmpOpts.map(function (cObj) { return cObj.label; }) }],
          });
          keyEntries.push(pTitle + ': ' + (it.targetSymbol || it.target || '='));
        } else {
          var workDen = it.printSolution.den;
          var dirLine = (refText ? ('Reference: ' + refText + ' \u2014 ') : '') + promptTxt + '  My Fraction = ____ / ____';
          if (workDen <= 8) {
            var cols = [];
            var row = [];
            for (var fi = 0; fi < workDen; fi++) {
              cols.push('1/' + workDen);
              row.push('');
            }
            sections.push({ heading: pTitle, directions: dirLine, type: 'table', columns: cols, rows: [row] });
          } else {
            sections.push({
              heading: pTitle,
              directions: dirLine,
              type: 'boxes',
              columns: 1,
              items: [{ title: 'Fraction Bar Workspace (' + workDen + ' equal parts)', detail: 'Shade your target fraction and write the numerator and denominator above.', writeLines: 1 }],
            });
          }
          keyEntries.push(pTitle + ': ' + it.printSolution.value);
        }
      } else if (prep.activity === 'manip_number_line') {
        var minV = Number(it.min != null ? it.min : 0);
        var maxV = Number(it.max != null ? it.max : 20);
        var denom = Math.max(1, Math.floor(Number(it.denom) || 1));
        var startV = Number(it.start != null ? it.start : minV);
        var span = Math.max(1, maxV - minV);
        var stopCount = Math.min(12, Math.max(4, Math.round(span * denom)));
        var stepV = span / stopCount;
        var stops = [];
        for (var ti = 0; ti <= stopCount; ti++) {
          stops.push(formatStopVal(minV + ti * stepV, denom));
        }
        sections.push({
          heading: pTitle,
          directions: promptTxt,
          type: 'boxes',
          columns: 1,
          items: [{
            title: 'Number Line:  ' + stops.join('   |   '),
            detail: 'Start at: ' + formatStopVal(startV, denom) + '   |   Draw hops above the line   |   Landing point = ________',
            writeLines: 1,
          }],
        });
        keyEntries.push(pTitle + ': ' + (it.targetValue != null ? formatStopVal(Number(it.targetValue), denom) : String(it.target || '')));
      } else if (prep.activity === 'manip_clock') {
        var isElD = it.task === 'elapsed';
        var isRdD = it.task === 'read';
        var useApD = it.useAmPm === true || (isElD && it.useAmPm !== false);
        var startMD = Number(it.startMin != null ? it.startMin : 720);
        var startLblD = formatClockTime(startMD, useApD);
        var tgtLblD = it.targetMin != null ? formatClockTime(it.targetMin, useApD) : String(it.target || '');
        sections.push({
          heading: pTitle,
          directions: promptTxt,
          type: 'table',
          columns: isElD ? ['Start Time', 'Elapsed Steps', 'End Time'] : ['Analog Clock Face (12-Hour)', 'Digital Time'],
          rows: isElD
            ? [[startLblD, 'Show your hops (+60m, +15m, +5m, +1m)', '____ : ____' + (useApD ? ' AM / PM' : '')]]
            : isRdD
              ? [['Read the analog clock shown in the printable or digital packet', '____ : ____' + (useApD ? ' AM / PM' : '')]]
              : [['Draw hour hand (short) and minute hand (long)', '____ : ____' + (useApD ? ' AM / PM' : '')]],
        });
        keyEntries.push(pTitle + ': ' + (isElD ? (startLblD + ' \u2192 ' + tgtLblD) : tgtLblD));
      } else if (prep.activity === 'manip_area_model') {
        if (it.task === 'partial2x2') {
          var fa2D = Math.max(11, Math.min(99, Math.floor(Number(it.factorA) || 14)));
          var fb2D = Math.max(11, Math.min(99, Math.floor(Number(it.factorB) || 23)));
          var aT2D = Math.floor(fa2D / 10) * 10, aO2D = fa2D % 10;
          var bT2D = Math.floor(fb2D / 10) * 10, bO2D = fb2D % 10;
          sections.push({
            heading: pTitle,
            directions: promptTxt,
            type: 'table',
            columns: ['\u00d7', String(bT2D), String(bO2D)],
            rows: [
              [String(aT2D), aT2D + ' \u00d7 ' + bT2D + ' = ______', aT2D + ' \u00d7 ' + bO2D + ' = ______'],
              [String(aO2D), aO2D + ' \u00d7 ' + bT2D + ' = ______', aO2D + ' \u00d7 ' + bO2D + ' = ______'],
              ['Total', '______ + ______ + ______ + ______', '= ________'],
            ],
          });
          keyEntries.push(pTitle + ': ' + fa2D + ' \u00d7 ' + fb2D + ' = ' + (aT2D * bT2D) + ' + ' + (aT2D * bO2D) + ' + ' + (aO2D * bT2D) + ' + ' + (aO2D * bO2D) + ' = ' + (fa2D * fb2D));
        } else if (it.task === 'partial') {
          var faD = Math.max(11, Math.min(99, Math.floor(Number(it.factorA) || 14)));
          var fbD = Math.max(2, Math.min(9, Math.floor(Number(it.factorB) || 6)));
          var tpD = Math.floor(faD / 10) * 10;
          var opD = faD % 10;
          sections.push({
            heading: pTitle,
            directions: promptTxt,
            type: 'table',
            columns: ['Tens (' + tpD + ' \u00d7 ' + fbD + ')', 'Ones (' + opD + ' \u00d7 ' + fbD + ')', 'Combined Total'],
            rows: [
              ['Partial product = ______', 'Partial product = ______', '______ + ______ = ________'],
            ],
          });
          keyEntries.push(pTitle + ': ' + faD + ' \u00d7 ' + fbD + ' = (' + tpD + ' \u00d7 ' + fbD + ' = ' + (tpD * fbD) + ') + (' + opD + ' \u00d7 ' + fbD + ' = ' + (opD * fbD) + ') = ' + (faD * fbD));
        } else {
          var trD = Math.max(1, Math.min(10, Math.floor(Number(it.targetRows) || 4)));
          var tcD = Math.max(1, Math.min(10, Math.floor(Number(it.targetCols) || 6)));
          sections.push({
            heading: pTitle,
            directions: promptTxt,
            type: 'boxes',
            columns: 1,
            items: [{
              title: 'Multiplication Array Workspace (10 \u00d7 10 grid)',
              detail: 'Shade or draw the rectangular array, then complete: Rows: ____  \u00d7  Columns: ____  =  ________',
              writeLines: 2,
            }],
          });
          keyEntries.push(pTitle + ': ' + trD + ' \u00d7 ' + tcD + ' = ' + (trD * tcD));
        }
      } else {
        var a = Math.max(1, Math.floor(Number(it.a) || 1));
        var b = Math.floor(Number(it.b) || 0);
        var c = Math.floor(Number(it.c) || 0);
        var tx = it.targetX != null ? Number(it.targetX) : (c - b) / a;
        var lhs = (a === 1 ? 'x' : (a + 'x')) + (b > 0 ? ' + ' + b : b < 0 ? ' \u2212 ' + Math.abs(b) : '');
        sections.push({
          heading: pTitle,
          directions: promptTxt,
          type: 'table',
          columns: ['Left Pan', '=', 'Right Pan'],
          rows: [
            [lhs, '=', String(c)],
            ['Step 1 (same on both pans):', '=', 'Result:'],
            ['Step 2 (if needed):', '=', 'x = ________'],
          ],
        });
        keyEntries.push(pTitle + ': ' + lhs + ' = ' + c + ' \u2192 x = ' + tx);
      }
    });

    if (opts.selfReflection) {
      sections.push({
        heading: 'How did this feel?',
        type: 'boxes',
        columns: 1,
        items: [{
          title: '\u2610 Felt confident    \u2610 Needed a little help    \u2610 Want more practice',
          detail: 'One thing I noticed or want to ask:',
          writeLines: 1,
        }],
      });
    }

    var mnDocxMode = manipDocxMode;
    var mnDocxLangs = (cfg && Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length)
      ? cfg.homeLanguages.slice()
      : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []);
    var mnDocxGloss = manipIsCheckDocx ? {} : ((cfg && cfg.bilingualGlossary && typeof cfg.bilingualGlossary === 'object') ? cfg.bilingualGlossary : parseGlossaryText(state && state.glossaryText));
    var subBase = builder.ADAPTERS[prep.activity] ? builder.ADAPTERS[prep.activity].title : 'Visual Math Manipulatives';
    return {
      title: prep.title,
      subtitle: opts.formBadge ? (subBase + ' \u2014 ' + opts.formBadge) : subBase,
      kind: prep.activity || 'manipulatives',
      mode: mnDocxMode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      homeLanguages: mnDocxLangs,
      bilingualGlossary: Object.keys(mnDocxGloss).length ? mnDocxGloss : undefined,
      workedExamples: manipExRows.length ? manipExRows : undefined,
      bilingual: opts.bilingual,
      sections: sections,
      answerKey: keyEntries.length ? [{ heading: 'Problem Answers' + (opts.formBadge ? ' (' + opts.formBadge + ')' : ''), lines: keyEntries }] : [],
      answerKeyOn: opts.answerKey,
      selfReflection: opts.selfReflection,
    };
  }

  function downloadManipWorksheetHtml() {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) {
      announce('Build a visual math packet first to download a printable math mat.');
      return false;
    }
    var html = buildPrintableManipHtml(builtCfg);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'manipulatives');
    var fname = slugBase + '-worksheet.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadManipDocx() {
    if (!built || !builtCfg) buildNow();
    var payload = buildManipDocxPayload(builtCfg);
    if (!payload) {
      announce('Build a visual math packet first to download a Word math mat.');
      return Promise.resolve(false);
    }
    var btn = $('download-docx');
    if (btn) btn.disabled = true;
    announce('Preparing Word math mat (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        announce('Could not load the Word math mat builder. Load the page again.');
        return false;
      }
      var res = docxLib.buildGeneralHandoutDocx(payload, buildManipDocxOptions(builtCfg));
      if (docxLib.downloadDocx(res, window, document)) {
        announce('Downloaded ' + res.filename + '.');
        return true;
      }
      announce('This browser could not save the Word file.');
      return false;
    }).catch(function () {
      announce('Could not create the Word math mat.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function downloadManipDiScript() {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) {
      announce('Build a visual math packet first to download a teacher DI script.');
      return false;
    }
    var mMode = String(builtCfg.mode || (state && state.mode) || 'practice').toLowerCase();
    if (mMode === 'probe' || mMode === 'check') {
      announce('Teacher DI scripts are only made for Practice files, not Check files.');
      return false;
    }
    if (!window.AlloPacketHandoff || typeof window.AlloPacketHandoff.buildManipulativeDiScriptHtml !== 'function') {
      announce('The teacher DI script helper is not available on this page.');
      return false;
    }
    var html = window.AlloPacketHandoff.buildManipulativeDiScriptHtml(builtCfg);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'manipulatives');
    var fname = slugBase + '-teacher-di-script.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadManipClassroomBundle() {
    if (!built || !builtCfg || builtCfg.allowReadAloudInCheck !== readAloudForBuild()) buildNow();
    if (!built || !built.html || !builtCfg) {
      announce('Build a visual math packet first to download a classroom bundle.');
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
        var studentHtml = buildPrintableManipHtml(builtCfg, { answerKey: false });
        var teacherHtml = buildPrintableManipHtml(builtCfg, { answerKey: true });
        var mOpts = getManipPrintOpts(builtCfg);
        var bundleFiles = [
          { name: '01-Interactive-Packet.html', role: 'Student digital', note: 'Offline interactive visual math packet (open in any browser)' },
          { name: '02-Worksheet-Student.html', role: 'Student paper', note: 'Printable student worksheet (no answer key)' },
          { name: '03-Worksheet-With-Key.html', role: 'Teacher only', note: 'Printable worksheet with Teacher Answer Key' },
        ];
        zip.add('01-Interactive-Packet.html', enc.encode(built.html));
        zip.add('02-Worksheet-Student.html', enc.encode(studentHtml));
        zip.add('03-Worksheet-With-Key.html', enc.encode(teacherHtml));
        if (docxEntry && docxEntry.bytes) {
          zip.add(docxEntry.name, docxEntry.bytes);
          bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: 'Editable Word worksheet (.docx)' });
        }
        var bMode = String((builtCfg && builtCfg.mode) || (state && state.mode) || 'practice').toLowerCase();
        if (bMode !== 'probe' && bMode !== 'check' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildManipulativeDiScriptHtml === 'function') {
          var diScriptHtml = window.AlloPacketHandoff.buildManipulativeDiScriptHtml(builtCfg);
          if (diScriptHtml) {
            zip.add('05-Teacher-Script.html', enc.encode(diScriptHtml));
            bundleFiles.push({ name: '05-Teacher-Script.html', role: 'Teacher script', note: 'Printable 1-page CRA Direct Instruction Teacher Script' });
          }
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: (builtCfg && builtCfg.title) || (state && state.title) || 'Visual Math Manipulatives',
            maker: 'Visual Math Manipulatives Maker',
            mode: (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice',
            fontFamily: mOpts && mOpts.font ? mOpts.font.docx : '',
            pageSize: mOpts ? mOpts.pageSize : 'letter',
            homeLanguages: (builtCfg && builtCfg.homeLanguages) || (state && state.homeLanguages),
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var slugBase = (built.plain ? built.plain.replace(/\.html$/i, '') : 'manipulatives');
        var zname = slugBase + '-classroom-bundle.zip';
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
      var payload = buildManipDocxPayload(builtCfg);
      var docxOpts = Object.assign(buildManipDocxOptions(builtCfg), { filename: '04-Worksheet-Editable.docx' });
      var docxRes = payload ? docxLib.buildGeneralHandoutDocx(payload, docxOpts) : null;
      return finishBundle(docxRes ? { name: '04-Worksheet-Editable.docx', bytes: docxRes.bytes } : null);
    }).catch(function () {
      return finishBundle(null);
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  window.AlloManipulativesPrint = {
    getPrintOpts: getManipPrintOpts,
    prepareData: prepareManipPrintData,
    buildPrintableHtml: buildPrintableManipHtml,
    buildDocxPayload: buildManipDocxPayload,
    buildDocxOptions: buildManipDocxOptions,
    downloadWorksheetHtml: downloadManipWorksheetHtml,
    downloadDiScript: downloadManipDiScript,
    downloadClassroomBundle: downloadManipClassroomBundle
  };

  function formatManipSummary(result, cfg) {
    if (!result || !cfg) return '';
    var actTitle = builder && builder.ADAPTERS && builder.ADAPTERS[result.activity]
      ? builder.ADAPTERS[result.activity].title
      : result.activity;
    var modeLabel = result.mode === 'probe' ? 'Check mode (one try)' : 'Practice mode (feedback and retry)';
    var countText = result.itemCount + (result.itemCount === 1 ? ' problem' : ' problems');
    var lines = [];
    lines.push('AlloFlow Visual Math Manipulatives \u2014 ' + (cfg.title || (result.lesson && result.lesson.title) || actTitle || 'Manipulative'));
    lines.push('Manipulative: ' + actTitle + ' (' + countText + ') \u00b7 ' + modeLabel);
    var labels = labelPlan(cfg);
    lines.push(labels.title + ' · ' + labels.choice + '. ' + labels.help);
    if (result.mode === 'probe') {
      lines.push('Read aloud (Check): ' + (cfg.allowReadAloudInCheck === false ? 'Off' : READ_ALOUD_ON_SAID));
      lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
    } else {
      lines.push('Adaptive scaffolding: ' + (cfg.adaptiveScaffold ? 'On (hint card, reinforcement, Stretch Challenge)' : 'Off'));
      lines.push('Practice scaffolds: optional worked-example toggle and step-by-step hints available.');
    }
    lines.push('File: ' + (result.name || 'manipulatives-packet.html') + ' (' + fileSize(result.bytes) + ')');
    var langs = Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages.join(', ').toUpperCase() : 'English only';
    var glossN = result.mode !== 'probe' && cfg && cfg.bilingualGlossary ? Object.keys(cfg.bilingualGlossary).length : 0;
    lines.push('Home languages: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Station Mode: ' + (cfg.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (cfg.qrPublicKey ? 'Enabled' : 'Off'));
    lines.push('Runs offline with zero AI and zero network connections.');
    return lines.join('\n');
  }

  function mountManipSummaryCopy() {
    var rows = $('summary-rows');
    if (!rows || !rows.parentNode) return;
    var existing = $('mn-copy-summary-said');
    if (existing) existing.textContent = '';
    if ($('mn-copy-summary')) return;
    var wrap = el('p', 'row');
    wrap.id = 'mn-copy-summary-row';
    var btn = el('button', 'btn btn-text btn-small', 'Copy activity summary');
    btn.type = 'button';
    btn.id = 'mn-copy-summary';
    btn.setAttribute('data-copy-activity-summary', '1');
    var said = el('span', 'hint', '');
    said.id = 'mn-copy-summary-said';
    said.setAttribute('role', 'status');
    btn.addEventListener('click', function () {
      var text = formatManipSummary(built, builtCfg);
      if (!text) return;
      var onCopied = function () {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy activity summary'; }, 2000);
        said.textContent = 'Copied activity summary to clipboard.';
        announce('Copied activity summary to clipboard.');
      };
      var onFail = function () {
        said.textContent = 'Could not copy activity summary on this browser.';
      };
      var sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        sh.copyTextSafe(text, document, window, { onOk: onCopied, onFail: onFail });
        return;
      }
      var execFallback = function () {
        try {
          if (document.body && typeof document.execCommand === 'function') {
            var prev = document.activeElement;
            var ta = document.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
            document.body.appendChild(ta);
            var ok = false;
            try { ta.focus(); ta.select(); ok = document.execCommand('copy'); }
            finally {
              if (ta.parentNode) ta.parentNode.removeChild(ta);
              if (prev && typeof prev.focus === 'function') { try { prev.focus({ preventScroll: true }); } catch (_) { try { prev.focus(); } catch (__) {} } }
            }
            if (ok) { onCopied(); return; }
          }
        } catch (_) {}
        onFail();
      };
      try {
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    });
    wrap.appendChild(btn);
    wrap.appendChild(said);
    rows.parentNode.insertBefore(wrap, rows.nextSibling);
  }

  function buildNow() {
    if ((state.mode !== 'probe' || readAloudForBuild() !== false) && !(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.manipulatives) && !readAloudLoadTried) {
      readAloudLoadTried = true;
      if (!(typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || '')))) {
        $('making').hidden = false;
        setText('making-line', 'Loading read-aloud recordings...');
        ensureReadAloudClips().then(function () { buildNow(); });
        return;
      }
    }
    resetPreview();
    built = null;
    builtCfg = null;
    builtLearner = '';
    $('build-problem').hidden = true;
    $('summary').hidden = true;
    $('save').hidden = true;
    $('try').hidden = true;
    $('after-save').hidden = true;
    $('making').hidden = false;
    drawPaperSheet(null, null);
    setText('making-line', 'Building the file in this browser tab...');

    try {
      var cfg = buildLessonConfig();
      var list = batchList();
      var singleCode = list.names.length === 1 ? list.names[0] : '';
      var result = builder.buildManipulativePacket(Object.assign({}, cfg, {
        loader: loader,
        stationBilingual: bilingualMod,
        qrCrypto: window.AlloPacketQrCrypto,
        learner: singleCode,
      }));
      built = result;
      builtCfg = cfg;
      builtLearner = singleCode;
      $('making').hidden = true;
      $('summary').hidden = false;
      $('save').hidden = false;
      $('try').hidden = false;
      var actionsRow = $('save') && $('save').parentNode;
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        var plBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
          return built && built.html ? { name: built.name || 'manipulatives-packet.html', bytes: built.html } : null;
        });
        if (plBtn) plBtn.hidden = false;
      }
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        var readyMode = result.mode === 'probe' ? 'Check' : (cfg.adaptiveScaffold ? 'Practice \u00b7 Adaptive hints' : 'Practice');
        window.AlloPacketHandoff.renderReadinessBar(actionsRow, {
          bytes: result.bytes,
          homeLanguages: cfg.homeLanguages,
          stationMode: !!cfg.stationMode,
          qrSealed: !!cfg.qrPublicKey,
          extra: result.itemCount + (result.itemCount === 1 ? ' item' : ' items') + ' \u00b7 ' + readyMode,
        });
      }

      var actTitle = builder.ADAPTERS[result.activity] ? builder.ADAPTERS[result.activity].title : result.activity;
      var modeLabel = result.mode === 'probe' ? 'Check mode (one try)' : 'Practice mode (feedback and retry)';
      setText('summary-facts', result.name + ' (' + fileSize(result.bytes) + ') \u2014 ' + actTitle + ', ' + result.itemCount + ' items, ' + modeLabel + '.');
      sizeWarning(result.bytes);
      setText('making-said', 'The file is ready: ' + result.name);
      announce('Built ' + actTitle + ' packet: ' + result.name + '.');

      var rows = $('summary-rows');
      rows.textContent = '';
      var addRow = function (k, v) {
        rows.appendChild(el('dt', '', k));
        rows.appendChild(el('dd', '', v));
      };
      addRow('Manipulative', actTitle);
      addRow('Problems', String(result.itemCount));
      addRow('Mode', modeLabel);
    var labels = labelPlan(cfg);
    addRow(labels.title, labels.choice + '. ' + labels.help);
      if (result.mode === 'probe') addRow('Read aloud (Check)', cfg.allowReadAloudInCheck === false ? 'Off' : READ_ALOUD_ON_SAID);
      if (result.mode !== 'probe') addRow('Adaptive scaffolding', cfg.adaptiveScaffold ? 'On (hint card, reinforcement, Stretch Challenge)' : 'Off');
      addRow('File size', fileSize(result.bytes));
      addRow('Home languages', cfg.homeLanguages.length ? cfg.homeLanguages.join(', ') : 'English only');
      addRow('Station Mode', cfg.stationMode ? 'On (shared-device reset + QR deck)' : 'Off');
      addRow('Sealed QR', cfg.qrPublicKey ? 'Enabled' : 'Off');
      addRow('Network access', 'None (connect-src none)');
      mountManipSummaryCopy();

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
      if (pendingScriptFocus) {
        pendingScriptFocus = false;
        if ($('paper-manip-fold')) $('paper-manip-fold').open = true;
        var diFocusBtn = $('download-di-script');
        if (diFocusBtn && !diFocusBtn.hidden && typeof diFocusBtn.focus === 'function') {
          try { diFocusBtn.focus(); } catch (_) {}
        }
      }
    } catch (err) {
      $('making').hidden = true;
      buildProblem(err);
      announce('Could not build the visual math file.');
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
    var sh = studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
      if (!sh.downloadBlob(document, window, filename, blob, (blob && blob.type) || undefined, { revokeMs: 60000 })) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    if (a.parentNode) a.parentNode.removeChild(a);
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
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
        var fname = builder.fileName(built.lesson.title, built.mode, who);
        zip.add(fname, enc.encode(html));
      });
      var parts = zip.finish();
      var zname = built.plain.replace(/\.html$/, '') + '__' + list.names.length + '-students.zip';
      downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
      setText('batch-said', 'Saved ' + zname + ' (' + fileSize(zip.bytes) + ').');
      announce('Saved batch zip ' + zname + ' for ' + list.names.length + ' students.');
    } catch (err) {
      setText('batch-problem', (err && err.message) || 'Could not create the .zip file.');
    }
  }

  function gotoStep(next, focusHeading) {
    if (next === 3) {
      var problem = validateStep2();
      setText('step-2-problem', problem);
      if (problem) {
        if (step !== 2) { gotoStep(2, false); setText('step-2-problem', problem); }
        $('step-2-problem').tabIndex = -1;
        $('step-2-problem').focus();
        return;
      }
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
      if ($('f-ws-form')) $('f-ws-form').value = wsNormalizeForm(state.wsForm);
      if ($('f-ws-easier')) $('f-ws-easier').checked = !!state.wsEasier;
      if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state.wsFont);
      if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state.wsPageSize);
      if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
      buildNow();
    }
    if (focusHeading) {
      var h = $('step-' + step + '-title');
      if (h) {
        scrollIntoViewRespectingMotion(h, { block: 'start' });
        if (typeof h.focus === 'function') h.focus();
      }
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
    scrollIntoViewRespectingMotion($('reopen-note'), { block: 'nearest' });
    $('reopen-note').focus();
  }

  function applyReopened(res) {
    state.starterId = '';
    state.activity = res.activity;
    state.mode = res.mode || 'practice';
    state.title = res.title || state.title;
    state.adaptiveScaffold = !!res.adaptiveScaffold;
    if (res.mode !== 'probe') state[labelKey(res.activity)] = labelMode(res[labelKey(res.activity)]);
    state.form = res.form || 'Form A';
    state.timeLimitMin = res.timeLimitS ? String(Math.round(res.timeLimitS / 60)) : '';
    if (res.mode === 'probe') {
      state.allowReadAloudInCheck = res.allowReadAloudInCheck !== false;
    }
    state.homeLanguages = Array.isArray(res.homeLanguages) ? res.homeLanguages.slice() : [];
    state.glossaryText = formatGlossaryText(res.bilingualGlossary || {});
    state.stationMode = !!res.stationMode;
    state.qrPublicKey = typeof res.qrPublicKey === 'string' ? res.qrPublicKey : '';
    state.teacherCode = '';
    if (Array.isArray(res.items) && res.items.length) {
      state.itemsByActivity[res.activity] = builder.formatItemsText(res.activity, res.items);
    }
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    remember();
    gotoStep(2, false);
  }

  var reopenPending = null;

  function handleReopenBytes(bytes, fileName) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = builder.readManipulativePacket(u8, verifyCore);
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(u8, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-manipulatives.html') ? owner : res.page;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && targetPage.href !== 'packets-manipulatives.html') {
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
    if (res.allowReadAloudInCheck === undefined && verifyCore && typeof verifyCore.readParts === 'function') {
      try {
        // The file wins over the default: a check that was made with Read aloud off opens with it off.
        var rParts = verifyCore.readParts(u8);
        var rLesson = rParts && rParts.lesson;
        res.allowReadAloudInCheck = !(rLesson && rLesson.mode === 'probe' && rLesson.readAloud === false);
      } catch (_) {}
    }
    applyReopened(res);
    showReopenNote('Loaded "' + res.title + '" into the editor.', res.notes, null);
  }

  function handleReopenFile(file) {
    if (!file) return;
    if (typeof file.size === 'number' && !fileWithinLimit(file, MAX_REOPEN_BYTES)) {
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

  function applyFollowupDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'manipulatives') return false;
    var act = String(draft.activity || '').trim();
    var st = (draft.starterId && builder.findStarter(draft.starterId))
      || (act && builder.defaultStarterFor(act))
      || builder.STARTER_SETS[0];
    if (st) applyStarter(st);
    state.mode = 'practice';
    var key = labelKey(state.activity);
    if (draft[key]) state[key] = labelMode(draft[key]);
    if (typeof draft.title === 'string' && draft.title.trim()) state.title = draft.title.replace(/\s+/g, ' ').trim().slice(0, 80);
    var handoff = window.AlloPacketHandoff;
    var codes = (handoff && typeof handoff.cleanStudentCodes === 'function') ? handoff.cleanStudentCodes(draft.studentCodes) : [];
    if (codes.length && $('f-batch-names')) {
      $('f-batch-names').value = codes.join('\n');
      drawBatch();
    }
    var notes = [];
    if (codes.length) notes.push('Students (' + codes.length + ' pre-filled in batch list): ' + codes.join(', ') + '.');
    if (Array.isArray(draft.missedItems) && draft.missedItems.length) notes.push('Items to revisit: ' + draft.missedItems.slice(0, 8).join(', ') + '.');
    remember();
    gotoStep(2, false);
    showReopenNote('Follow-up practice ready: ' + (state.title || 'Visual Math Manipulatives') + '.', notes, null);
    return true;
  }

  var pendingScriptFocus = false;

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    var h = window.location ? String(window.location.hash || '') : '';
    if (/(?:^#|&)(?:(?:activity|starter|script|mode)=|(?:check|practice)-mode(?:&|$))/i.test(h)) {
      var params = Object.create(null);
      h.slice(1).split('&').forEach(function (seg) {
        var eq = seg.indexOf('=');
        if (eq <= 0) return;
        var k = seg.slice(0, eq).toLowerCase();
        var v = seg.slice(eq + 1);
        try { v = decodeURIComponent(v); } catch (_) {}
        params[k] = v;
      });
      var intent = /(?:^#|&)(check|practice)-mode(?:&|$)/.exec(h);
      var requested = intent ? intent[1] : params.mode;
      var checkRequested = requested === 'check' || requested === 'probe';
      var wantScriptOnly = (params.script === '1' || params.script === 'true') && !params.starter && !params.activity;
      var targetStarter = (params.starter && builder.findStarter(params.starter))
        || (params.activity && builder.defaultStarterFor(params.activity))
        || (wantScriptOnly && Array.isArray(builder.STARTER_SETS) ? builder.STARTER_SETS[0] : null)
        || null;
      if (targetStarter) {
        try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
        state.mode = checkRequested ? 'probe' : 'practice';
        if (!checkRequested && /^(after|always|never)$/.test(params.labels)) {
          state[labelKey(targetStarter.activity)] = params.labels;
        }
        applyStarter(targetStarter, true);
        var wantScript = params.script === '1' || params.script === 'true';
        if (wantScript) pendingScriptFocus = true;
        gotoStep(wantScript ? 3 : 2, false);
        showReopenNote('Opened ' + targetStarter.name + ' ready for ' + (checkRequested ? 'Check' : 'Practice') + (wantScript ? ' with the Teacher DI script below.' : '.'), [], null);
        return;
      }
      if (checkRequested || requested === 'practice') {
        // Apply an explicit link to the working copy without saving over a local draft on arrival.
        state.mode = checkRequested ? 'probe' : 'practice';
        drawStep1();
        return;
      }
    }
    if (!handoff) return;
    if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (!applyFollowupDraft(draft)) showReopenNote('The follow-up draft is not here any more. Choose a manipulative below.', [], null);
      }, function () {});
      return;
    }
    if (typeof handoff.take !== 'function' || h !== (handoff.HASH || '#open-file')) return;
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.take().then(function (file) {
      if (file && file.bytes) handleReopenBytes(file.bytes, file.name);
    }, function () {});
  }

  function wireEvents() {
    var filters = document.querySelectorAll('#tool-filters button[data-tool]');
    for (var fi = 0; fi < filters.length; fi++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          activeFilter = btn.getAttribute('data-tool') || 'all';
          for (var j = 0; j < filters.length; j++) {
            filters[j].setAttribute('aria-pressed', filters[j] === btn ? 'true' : 'false');
          }
          drawStarters();
          announce('Filtered starter sets: ' + (btn.textContent || activeFilter).trim() + '.');
        });
      })(filters[fi]);
    }

    var actRadios = document.querySelectorAll('input[name="activity"]');
    for (var ai = 0; ai < actRadios.length; ai++) {
      actRadios[ai].addEventListener('change', function (e) {
        var prevTitle = String(state.title || '').trim();
        var wasDefault = !prevTitle || builder.STARTER_SETS.some(function (s) { return s.title === prevTitle; });
        state.activity = e.target.value;
        var defStarter = builder.defaultStarterFor(state.activity);
        state.starterId = defStarter ? defStarter.id : '';
        if (defStarter && wasDefault) state.title = defStarter.title;
        remember();
        drawStep1();
        var actName = builder.ADAPTERS[state.activity] ? builder.ADAPTERS[state.activity].title : state.activity;
        announce('Selected manipulative: ' + actName + '.');
      });
    }

    var modeRadios = document.querySelectorAll('input[name="mode"]');
    for (var mi = 0; mi < modeRadios.length; mi++) {
      modeRadios[mi].addEventListener('change', function (e) {
        state.mode = e.target.value === 'probe' ? 'probe' : 'practice';
        remember();
        drawStep1();
        announce(state.mode === 'probe' ? 'Switched to Check mode.' : 'Switched to Practice mode.');
      });
    }

    ['f-frac-labels', 'f-manip-labels'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        if (this.disabled || state.mode === 'probe') return;
        state[labelKey(state.activity)] = labelMode(this.value);
        showLabelChoice();
        updateSupportsSummary();
        remember();
      });
    });
    $('f-adaptive').addEventListener('change', function (e) {
      state.adaptiveScaffold = !!e.target.checked;
      remember();
      announce(state.adaptiveScaffold ? 'Adaptive scaffolding turned on.' : 'Adaptive scaffolding turned off.');
    });
    $('f-check-form').addEventListener('input', function (e) { state.form = e.target.value; remember(); });
    $('f-check-time').addEventListener('input', function (e) { state.timeLimitMin = e.target.value; remember(); });
    $('f-check-code').addEventListener('input', function (e) { state.teacherCode = e.target.value; });
    if ($('f-check-read-aloud')) {
      $('f-check-read-aloud').addEventListener('change', function (e) {
        state.allowReadAloudInCheck = !!e.target.checked;
        remember();
        announce(state.allowReadAloudInCheck ? 'Read aloud in Check mode turned on.' : 'Read aloud in Check mode turned off.');
      });
    }

    $('f-items').addEventListener('input', function (e) {
      state.itemsByActivity[state.activity] = e.target.value;
      setText('step-2-problem', '');
      remember();
      updateParseNote();
    });
    $('btn-load-sample').addEventListener('click', function () {
      var st = builder.findStarter(state.starterId) || builder.defaultStarterFor(state.activity);
      if (st) {
        state.itemsByActivity[state.activity] = builder.formatItemsText(state.activity, st.items);
        remember();
        drawStep2();
        announce('Restored starter problems.');
      }
    });

    $('f-glossary').addEventListener('input', function (e) { state.glossaryText = e.target.value; remember(); updateSupportsSummary(); });
    $('f-qr-key').addEventListener('input', function (e) { state.qrPublicKey = e.target.value; remember(); updateSupportsSummary(); });
    $('f-station-mode').addEventListener('change', function (e) {
      state.stationMode = !!e.target.checked;
      remember();
      updateSupportsSummary();
      announce(state.stationMode ? 'Station Mode turned on.' : 'Station Mode turned off.');
    });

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
      drawBatch();
      if (step === 3 && nextSingle !== builtLearner) buildNow();
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountBatchListHelper === 'function') {
      window.AlloPacketHandoff.mountBatchListHelper($('f-batch-names'), { maxNames: MAX_STUDENTS, announce: announce });
    }

    var tabs = document.querySelectorAll('.step-tab[data-go]');
    for (var ti = 0; ti < tabs.length; ti++) {
      (function (tab, idx) {
        tab.addEventListener('click', function () { gotoStep(Number(tab.getAttribute('data-go')) || 1, true); });
        tab.addEventListener('keydown', function (ev) {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
            ev.preventDefault();
            var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
            if (tabs[nextIdx] && typeof tabs[nextIdx].focus === 'function') tabs[nextIdx].focus();
          }
        });
      })(tabs[ti], ti);
    }
    var toolFilterHost = $('tool-filters');
    if (toolFilterHost) {
      toolFilterHost.addEventListener('keydown', function (ev) {
        var btns = toolFilterHost.querySelectorAll('button');
        if (!btns.length) return;
        var cur = Array.prototype.indexOf.call(btns, document.activeElement);
        if (cur < 0) return;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
          ev.preventDefault();
          var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          if (btns[targetIdx] && typeof btns[targetIdx].focus === 'function') btns[targetIdx].focus();
        }
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      var note = $('reopen-note');
      if (note && !note.hidden) {
        ev.preventDefault();
        reopenPending = null;
        note.hidden = true;
        if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
        announce('Closed file notice.');
        return;
      }
      var fold = $('paper-manip-fold');
      if (fold && fold.open && document.activeElement && fold.contains(document.activeElement)) {
        ev.preventDefault();
        fold.open = false;
        var sum = fold.querySelector('summary');
        if (sum && typeof sum.focus === 'function') sum.focus();
        announce('Collapsed printable math mat section.');
      }
    });
    $('next-1').addEventListener('click', function () { gotoStep(2, true); });
    $('back-2').addEventListener('click', function () { gotoStep(1, true); });
    $('next-2').addEventListener('click', function () { gotoStep(3, true); });
    $('back-3').addEventListener('click', function () { gotoStep(2, true); });
    $('retry').addEventListener('click', buildNow);
    $('fix-choices').addEventListener('click', function () { gotoStep(2, true); });
    $('save').addEventListener('click', saveFile);
    $('batch-make').addEventListener('click', saveBatchZip);

    var paperFold = $('paper-manip-fold');
    if (paperFold) {
      paperFold.addEventListener('toggle', function () {
        var sheet = $('paper-manip-sheet');
        if (sheet) sheet.hidden = !(paperFold.open && sheet.getAttribute('data-ready') === '1');
      });
    }
    var paperKey = $('f-paper-manip-key');
    if (paperKey) {
      paperKey.addEventListener('change', function () {
        if (built && builtCfg) drawPaperSheet(builtCfg, built);
      });
    }
    var refreshPrintOpts = function () {
      if ($('f-ws-form')) state.wsForm = wsNormalizeForm($('f-ws-form').value);
      if ($('f-ws-easier')) state.wsEasier = !!$('f-ws-easier').checked;
      if ($('f-ws-font')) state.wsFont = wsNormalizeFontFamily($('f-ws-font').value);
      if ($('f-ws-page-size')) state.wsPageSize = wsNormalizePageSize($('f-ws-page-size').value);
      if ($('f-ws-reflection')) state.wsReflection = !!$('f-ws-reflection').checked;
      remember();
      if (built && builtCfg) drawPaperSheet(builtCfg, built);
    };
    ['f-ws-form', 'f-ws-easier', 'f-ws-font', 'f-ws-page-size', 'f-ws-reflection'].forEach(function (id) {
      var ctrl = $(id);
      if (ctrl) ctrl.addEventListener('change', refreshPrintOpts);
    });
    var paperBtn = $('print-paper-manip');
    if (paperBtn) {
      paperBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var sheet = $('paper-manip-sheet');
        if (!sheet || sheet.getAttribute('data-ready') !== '1') return;
        if (paperFold) paperFold.open = true;
        sheet.hidden = false;
        announce('Opening print dialog for the paper math mat.');
        try { window.print(); } catch (_) {}
      });
    }
    var wsBtn = $('download-worksheet');
    if (wsBtn) {
      wsBtn.addEventListener('click', function () { downloadManipWorksheetHtml(); });
    }
    var docxBtn = $('download-docx');
    if (docxBtn) {
      docxBtn.addEventListener('click', function () { downloadManipDocx(); });
    }
    var viewDiBtn = $('view-di-script');
    if (viewDiBtn) {
      viewDiBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var cfg = builtCfg || buildLessonConfig();
        if (!cfg || cfg.mode === 'probe' || cfg.mode === 'check') return;
        var st = {
          activity: cfg.activity,
          title: cfg.title,
          mode: cfg.mode,
          items: cfg.items,
          stretchItems: cfg.stretchItems,
          homeLanguages: Array.isArray(cfg.homeLanguages) ? cfg.homeLanguages.slice() : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []),
        };
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openManipulativeDiScript === 'function') {
          window.AlloPacketPrintCards.openManipulativeDiScript(st);
          return;
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.ensurePrintCards === 'function') {
          window.AlloPacketHandoff.ensurePrintCards(document, window).then(function (pc) {
            if (pc && typeof pc.openManipulativeDiScript === 'function') pc.openManipulativeDiScript(st);
            else downloadManipDiScript();
          }).catch(function () { downloadManipDiScript(); });
        } else {
          downloadManipDiScript();
        }
      });
    }
    var diBtn = $('download-di-script');
    if (diBtn) {
      diBtn.addEventListener('click', function () { downloadManipDiScript(); });
    }
    var bundleBtn = $('download-bundle');
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () { downloadManipClassroomBundle(); });
    }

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

    $('forget').addEventListener('click', function () {
      try { localStorage.removeItem(STORE_KEY); } catch (_) {}
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.clearSavedQrPublicKey === 'function') window.AlloPacketHandoff.clearSavedQrPublicKey();
      state = defaultState();
      if ($('f-ws-reflection')) $('f-ws-reflection').checked = false;
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      setText('forget-said', 'Choices removed on this device.');
      applyCvdPalette(false);
      announce('Choices removed on this device.');
      gotoStep(1, false);
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    builder = window.AlloPacketManipulatives || null;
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
      editor: 'manipulatives', initial: defaultState(), get: function () { return state; },
      validate: function (s) { return builder.ACTIVITIES.indexOf(s.activity) >= 0; },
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
    if ($('f-ws-form')) $('f-ws-form').value = wsNormalizeForm(state.wsForm);
    if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state.wsPageSize);
    if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
    drawBilingualPills();
    ensureSrStatus();
    mountCvdPaletteToggle();
    wireEvents();
    var syncManipLearners = function () {
      var h = window.AlloStudioHelpers || window.AlloPacketStudioHelpers;
      if (h && typeof h.mountLearnersRibbon === 'function') {
        h.mountLearnersRibbon(document, { id: 'manip-learners-ribbon', label: 'Small-group learners' });
      }
    };
    syncManipLearners();
    window.addEventListener('hashchange', syncManipLearners);
    window.addEventListener('pagehide', resetPreview);
    gotoStep(1, false);
    checkHandoff();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
