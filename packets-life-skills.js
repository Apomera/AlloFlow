// Educator and family maker controller for packets-life-skills.html
// (Making Change & Budgeting, Transit Schedules, Kitchen Safety, Laundry Care Sorting, Community & Emergency Signs).
// Everything runs in this browser tab. Zero network, zero cookies, zero markup strings.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-life-skills/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;

  var FORMAT_HINTS = {
    life_money: 'One scenario per line: pay | 2.75 | Prompt | hint=..., OR change | 6.35 | 10.00 | Prompt | hint=..., OR budget | 12.00 | min=3 | Bread=3.50*, Milk=3.25*, Apples=2.00 | Prompt | hint=... | explain=....',
    life_transit: 'One scenario per line: Route | Stop1, Stop2, Stop3 | Bus A=8:10,8:25,8:40 / Bus B=8:35,8:50,9:05 | Prompt | Choice 1; *Correct Choice; Choice 3 | service=... | hint=... | explain=....',
    life_kitchen: 'One scenario per line: decision | Area | Prompt | Choice 1; *Correct Choice; Choice 3 | scenario=... | hint=..., OR sequence | Area | Prompt | Step 1; Step 2; Step 3; Step 4 | scenario=... | hint=....',
    life_laundry: 'One scenario per line: sort | Prompt | White Shirt=lights; Dark Jeans=darks; Wool Sweater=delicates | hint=..., OR setting | Wool Sweater (Cold, Air Dry) | Prompt | Option 1; *Correct Option | hint=... | explain=....',
    life_signs: 'One scenario per line: tone (exit|danger|caution|info|crosswalk|emergency) | SIGN TITLE | Subtitle | Prompt | Choice 1; *Correct Choice; Choice 3 | location=... | hint=... | explain=....',
    life_calendar: 'One scenario per line: week|month | Period Label | Day @ Time @ Event @ Details; Day @ Time @ Event @ Details | Prompt | Choice 1; *Correct Choice; Choice 3 | service=... | scenario=... | hint=... | explain=....',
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
    var node = $('ls-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'ls-sr-status';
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

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  var LIFE_DOMAIN_CUES = {
    life_money: { sym: '[$]', kind: 'budget' },
    life_transit: { sym: '[Bus]', kind: 'routine' },
    life_kitchen: { sym: '[Safe]', kind: 'safety' },
    life_laundry: { sym: '[Care]', kind: 'routine' },
    life_signs: { sym: '[Sign]', kind: 'safety' },
    life_calendar: { sym: '[Cal]', kind: 'routine' },
    mixed: { sym: '[Mix]', kind: 'routine' },
  };

  function applyCvdPalette(on) {
    var active = !!on;
    if (typeof document !== 'undefined' && document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('ls-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function toggleCvdPalette() {
    if (!state) return;
    state.cvdPalette = !state.cvdPalette;
    applyCvdPalette(state.cvdPalette);
    remember();
    if (built && builtCfg) drawPaperSheet(builtCfg, built);
    announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('ls-cvd-toggle') || typeof document === 'undefined') return $('ls-cvd-toggle');
    var host = $('domain-filters') || ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'ls-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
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
      form: 'Form A',
      timeLimitMin: '',
      teacherCode: '',
      // 2026-11-29: on unless the teacher turns it off, so a check measures the life skill and not reading.
      allowReadAloudInCheck: true,
      // Community & Emergency Signs: reading the sign is the skill, so sign questions are read aloud only when the
      // teacher turned the box on by hand while signs were in the file. The default never sets this.
      readSignsAloudInCheck: false,
      itemsByActivity: texts,
      mixedDomains: builder.mixedDefaultBlocks().map(function (b) { return b.activity; }),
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

  // Saved choices carry READ_ALOUD_RULE. Choices saved before 2026-11-29 do not, and their Read aloud "off" was
  // only the old default, so it is not taken as the teacher's choice: those teachers get the new default once.
  var READ_ALOUD_RULE = 2;
  var READ_ALOUD_HINT = 'On unless you turn it off, so the check measures the life skill and not reading. Results show when a student used it.';
  var READ_ALOUD_SIGNS_HINT = 'Off for Community & Emergency Signs unless you turn it on, because reading the sign is the skill. Turn it on only for a student who needs signs read aloud.';
  function signsOnly() { return state.activity === 'life_signs'; }
  function signsInMix() { return state.activity === 'mixed' && state.mixedDomains.indexOf('life_signs') >= 0; }
  // What the builder is given. false = no Read aloud in the check. undefined = Read aloud is there, but a sign
  // question stays silent (the builder never reads a sign aloud without true). true = every question can be read
  // aloud, signs too, and the file is labeled as a read-aloud accommodation. In a signs check the box is the choice
  // to read signs aloud; in a mix that choice is the second box, which shows only then.
  function readAloudForBuild() {
    if (signsOnly()) return state.readSignsAloudInCheck ? true : false;
    if (!state.allowReadAloudInCheck) return false;
    return signsInMix() && state.readSignsAloudInCheck ? true : undefined;
  }
  function readAloudSummary(cfg) {
    var signsIn = cfg.activity === 'life_signs' || (Array.isArray(cfg.blocks) && cfg.blocks.some(function (b) { return b && b.activity === 'life_signs'; }));
    if (cfg.allowReadAloudInCheck === true) return 'On, and signs are read aloud too. Results show when it was used.';
    if (cfg.allowReadAloudInCheck === false) return cfg.activity === 'life_signs' ? 'Off. Reading the sign is the skill.' : 'Off';
    return signsIn ? 'On, but not for the sign question. Results show when it was used.' : 'On. Students can press Read aloud. Results show when it was used.';
  }
  function drawReadAloudOption() {
    if ($('f-check-read-aloud')) $('f-check-read-aloud').checked = signsOnly() ? !!state.readSignsAloudInCheck : !!state.allowReadAloudInCheck;
    setText('check-read-aloud-hint', signsOnly() ? READ_ALOUD_SIGNS_HINT : READ_ALOUD_HINT);
    if ($('check-read-signs-field')) $('check-read-signs-field').hidden = !(signsInMix() && state.allowReadAloudInCheck);
    if ($('f-check-read-signs')) $('f-check-read-signs').checked = !!state.readSignsAloudInCheck;
  }

  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    try {
      var toSave = Object.assign({}, state, { teacherCode: '', readAloudRule: READ_ALOUD_RULE });
      localStorage.setItem(STORE_KEY, JSON.stringify(toSave));
    } catch (_) {}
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
      var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, STORE_KEY, null) : localStorage.getItem(STORE_KEY);
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed || typeof parsed !== 'object') return base;
      if (parsed.activity === 'mixed' || builder.ACTIVITIES.indexOf(parsed.activity) >= 0) base.activity = parsed.activity;
      if (typeof parsed.starterId === 'string') base.starterId = parsed.starterId;
      if (parsed.mode === 'probe' || parsed.mode === 'practice') base.mode = parsed.mode;
      if (typeof parsed.title === 'string' && parsed.title.trim()) base.title = parsed.title;
      base.adaptiveScaffold = !!parsed.adaptiveScaffold;
      if (typeof parsed.form === 'string') base.form = parsed.form;
      if (parsed.timeLimitMin != null) base.timeLimitMin = String(parsed.timeLimitMin);
      if (parsed.readAloudRule === READ_ALOUD_RULE) {
        base.allowReadAloudInCheck = parsed.allowReadAloudInCheck !== false;
        base.readSignsAloudInCheck = parsed.readSignsAloudInCheck === true;
      } else {
        // Before 2026-11-29 a stored true was a box the teacher turned on by hand (it read signs aloud too): kept.
        base.allowReadAloudInCheck = true;
        base.readSignsAloudInCheck = parsed.allowReadAloudInCheck === true;
      }
      if (parsed.itemsByActivity && typeof parsed.itemsByActivity === 'object') {
        builder.ACTIVITIES.forEach(function (act) {
          if (typeof parsed.itemsByActivity[act] === 'string' && parsed.itemsByActivity[act].trim()) {
            base.itemsByActivity[act] = parsed.itemsByActivity[act];
          }
        });
      }
      if (Array.isArray(parsed.mixedDomains)) {
        var validD = parsed.mixedDomains.filter(function (d) { return builder.ACTIVITIES.indexOf(d) >= 0; });
        if (validD.length >= 2) base.mixedDomains = validD;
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

  function applyStarter(starter) {
    state.starterId = starter.id;
    state.activity = starter.activity;
    state.title = starter.title;
    if (starter.activity !== 'mixed' && Array.isArray(starter.items)) {
      state.itemsByActivity[starter.activity] = builder.formatItemsText(starter.activity, starter.items);
    } else if (starter.activity === 'mixed') {
      state.mixedDomains = builder.mixedDefaultBlocks().map(function (b) { return b.activity; });
    }
    remember();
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
      var actTitle = s.activity === 'mixed' ? 'All 5 Domains' : (builder.ADAPTERS[s.activity] ? builder.ADAPTERS[s.activity].title : s.activity);
      var card = el('button', 'starter-card');
      card.type = 'button';
      card.setAttribute('data-starter-id', s.id);
      card.setAttribute('aria-pressed', state.starterId === s.id ? 'true' : 'false');
      var meta = el('span', 'starter-meta');
      var cueInfo = LIFE_DOMAIN_CUES[s.activity] || { sym: '[Task]', kind: 'routine' };
      var domTag = el('span', 'starter-tag', cueInfo.sym + ' ' + actTitle);
      domTag.setAttribute('data-ls-domain-cue', cueInfo.kind);
      meta.appendChild(domTag);
      var gCount = s.suggestedGlossary && typeof s.suggestedGlossary === 'object' ? Object.keys(s.suggestedGlossary).length : 0;
      if (gCount > 0) {
        var gTag = el('span', 'starter-tag', gCount + '-term glossary');
        gTag.setAttribute('data-ls-glossary-cue', String(gCount));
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
    drawReadAloudOption();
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
        if (bilingualMod && typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, box, state.homeLanguages, { allLanguages: true });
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

  function updateParseNote() {
    if (state.activity === 'mixed') {
      var n = state.mixedDomains.length;
      setText('mixed-parse-note', n < 2 ? 'Select at least 2 domains for a mixed transition packet.' : (n + ' domains selected (' + n + ' scenarios ready).'));
      return;
    }
    var lineErr = typeof builder.validateItemsText === 'function'
      ? builder.validateItemsText(state.activity, state.itemsByActivity[state.activity] || '')
      : '';
    if (lineErr) {
      setText('items-parse-note', lineErr);
      return;
    }
    var parsed = builder.parseItemsText(state.activity, state.itemsByActivity[state.activity] || '');
    if (!parsed.length) {
      setText('items-parse-note', 'No valid scenarios parsed yet. Follow the line format shown above.');
    } else {
      setText('items-parse-note', parsed.length + (parsed.length === 1 ? ' scenario ready.' : ' scenarios ready.'));
    }
  }

  function drawStep2() {
    var isMix = state.activity === 'mixed';
    $('single-editor').hidden = isMix;
    $('mixed-editor').hidden = !isMix;
    if (isMix) {
      var boxes = document.querySelectorAll('#mixed-domains input[type="checkbox"]');
      for (var i = 0; i < boxes.length; i++) {
        boxes[i].checked = state.mixedDomains.indexOf(boxes[i].value) >= 0;
      }
    } else {
      var actTitle = builder.ADAPTERS[state.activity] ? builder.ADAPTERS[state.activity].title : state.activity;
      setText('editor-heading', actTitle + ' scenarios');
      setText('editor-format-hint', FORMAT_HINTS[state.activity] || '');
      $('f-items').value = state.itemsByActivity[state.activity] || '';
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
        var LIFE_COLS = {
          life_money: [{ label: 'Mode (pay/change/budget)' }, { label: 'Amount or cost' }, { label: 'Prompt or paid amount' }],
          life_transit: [{ label: 'Route' }, { label: 'Stops' }, { label: 'Schedule' }, { label: 'Prompt' }],
          life_kitchen: [{ label: 'Mode (decision/sequence)' }, { label: 'Kitchen area' }, { label: 'Prompt' }, { label: 'Choices or steps (;)' }],
          life_laundry: [{ label: 'Mode (sort/setting)' }, { label: 'Prompt or garment' }, { label: 'Items or prompt' }],
          life_signs: [{ label: 'Tone (exit/danger/caution)' }, { label: 'Sign title' }, { label: 'Subtitle' }, { label: 'Prompt' }],
          life_calendar: [{ label: 'View (week/month)' }, { label: 'Period label' }, { label: 'Events (Day @ Time @ Event)' }, { label: 'Prompt' }],
        };
        var LIFE_DEFAULTS = {
          life_money: 'pay | 2.75 | Pay $2.75 using bills and coins.',
          life_transit: 'Bus 12 | Main St, Library, Park | Bus A=8:10,8:25,8:40 / Bus B=8:35,8:50,9:05 | Which bus arrives at the Park by 8:45? | *Bus A; Bus B',
          life_kitchen: 'decision | Stove | A pan handle sticks out over the edge of the stove. What should you do? | *Turn the handle inward; Leave it sticking out; Pour water on it',
          life_laundry: 'sort | Sort these laundry items into lights, darks, and delicates. | White Shirt=lights; Dark Jeans=darks; Wool Sweater=delicates',
          life_signs: 'exit | EXIT | Keep clear at all times | What does this sign show? | *Way out of the building; Restroom ahead; Staff only',
          life_calendar: 'week | Week of May 4 | Mon @ 3:00 PM @ Dentist @ 123 Oak St; Wed @ 4:30 PM @ Soccer @ Field 2 | What time is the dentist appointment? | *3:00 PM; 4:30 PM; 2:00 PM',
        };
        window.AlloPacketHandoff.mountPipeRowEditor($('f-items'), {
          itemLabel: 'Scenario',
          maxRows: 16,
          columns: LIFE_COLS[state.activity] || [{ label: 'Type' }, { label: 'Prompt' }],
          defaultRow: LIFE_DEFAULTS[state.activity] || 'pay | 2.50 | Pay $2.50.',
        });
      }
    }
    drawBilingualPills();
    $('f-glossary').value = state.glossaryText || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') window.AlloPacketHandoff.mountGlossaryEditor($('f-glossary'));
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
      window.AlloPacketHandoff.mountStarterGlossaryButton($('f-glossary'), {
        buttonId: 'ls-load-starter-glossary',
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
    if (state.activity === 'mixed') {
      if (state.mixedDomains.length < 2) return 'Select at least 2 domains for a mixed transition packet.';
    } else {
      var lineErr = typeof builder.validateItemsText === 'function'
        ? builder.validateItemsText(state.activity, state.itemsByActivity[state.activity] || '')
        : '';
      if (lineErr) return lineErr;
      var items = builder.parseItemsText(state.activity, state.itemsByActivity[state.activity] || '');
      if (!items.length) return 'Add at least 1 valid scenario line before making the file.';
    }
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
    var timeMin = Number(state.timeLimitMin);
    var starter = builder.findStarter(state.starterId) || builder.defaultStarterFor(state.activity);
    var cfg = {
      starterId: starter ? starter.id : '',
      activity: state.activity,
      mode: state.mode,
      title: String(state.title || '').trim() || (starter ? starter.title : 'Life Skills Practice'),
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
    if (state.activity === 'mixed') {
      cfg.blocks = state.mixedDomains.map(function (dom) {
        var st = builder.defaultStarterFor(dom);
        return { activity: dom, items: [st.items[0]] };
      });
    } else {
      cfg.items = builder.parseItemsText(state.activity, state.itemsByActivity[state.activity] || '');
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
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', directionsHeading: 'Instrucciones (Espa\u00f1ol)', directionsText: 'Lee cada situaci\u00f3n con atenci\u00f3n y elige o escribe la mejor respuesta. Puedes tomar tu tiempo y revisar tu trabajo.', familyNoteHeading: 'Nota para la familia', familyNote: 'Practiquen juntos estas habilidades diarias en casa o en la comunidad.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', directionsHeading: 'Consignes (Fran\u00e7ais)', directionsText: 'Lis attentivement chaque situation et choisis ou \u00e9cris la meilleure r\u00e9ponse. Tu peux prendre ton temps et v\u00e9rifier ton travail.', familyNoteHeading: 'Note pour la famille', familyNote: 'Pratiquez ensemble ces activit\u00e9s du quotidien \u00e0 la maison.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', directionsText: '\u8bf7\u4ed4\u7ec6\u9605\u8bfb\u6bcf\u4e2a\u751f\u6d3b\u60c5\u5883\uff0c\u7136\u540e\u9009\u62e9\u6216\u5199\u51fa\u6700\u4f73\u7b54\u6848\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\u5e76\u68c0\u67e5\u7b54\u6848\u3002', familyNoteHeading: '\u5bb6\u957f\u8bf4\u660e', familyNote: '\u8bf7\u5728\u5bb6\u4e0e\u5b69\u5b50\u4e00\u8d77\u7ec3\u4e60\u8fd9\u4e9b\u65e5\u5e38\u751f\u6d3b\u6280\u80fd\u3002' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', directionsText: '\u0627\u0642\u0631\u0623 \u0643\u0644 \u0645\u0648\u0642\u0641 \u0628\u0639\u0646\u0627\u064a\u0629 \u0648\u0627\u062e\u062a\u0631 \u0623\u0648 \u0627\u0643\u062a\u0628 \u0623\u0641\u0636\u0644 \u0625\u062c\u0627\u0628\u0629. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u0639\u0645\u0644\u0643.', familyNoteHeading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629', familyNote: '\u062a\u062f\u0631\u0628\u0648\u0627 \u0645\u0639\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644 \u0639\u0644\u0649 \u0647\u0630\u0647 \u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062a \u0627\u0644\u064a\u0648\u0645\u064a\u0629.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', directionsText: 'H\u00e3y \u0111\u1ecdc k\u1ef9 t\u1eebng t\u00ecnh hu\u1ed1ng v\u00e0 ch\u1ecdn ho\u1eb7c vi\u1ebft c\u00e2u tr\u1ea3 l\u1eddi \u0111\u00fang nh\u1ea5t. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 ki\u1ec3m tra l\u1ea1i b\u00e0i.', familyNoteHeading: 'Ghi ch\u00fa cho gia \u0111\u00ecnh', familyNote: 'H\u00e3y c\u00f9ng con luy\u1ec7n t\u1eadp c\u00e1c k\u1ef9 n\u0103ng s\u1ed1ng h\u1eb1ng ng\u00e0y t\u1ea1i nh\u00e0.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', directionsText: 'Leia cada situa\u00e7\u00e3o com aten\u00e7\u00e3o e escolha ou escreva a melhor resposta. Voc\u00ea pode levar o tempo que precisar e revisar seu trabalho.', familyNoteHeading: 'Nota para a fam\u00edlia', familyNote: 'Pratiquem juntos essas habilidades do dia a dia em casa.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', directionsHeading: 'Tilmaamaha (Soomaali)', directionsText: 'Si taxaddar leh u akhri xaalad kasta oo dooro ama qor jawaabta ugu fiican. Waqti qaado oo dib u eeg shaqadaada.', familyNoteHeading: 'Qoraal loogu talagalay qoyska', familyNote: 'Guriga ku wada tababarta xirfadahan nolol-maalmeedka ah.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)', directionsText: 'Li chak sitiyasyon ak atansyon epi chwazi oswa ekri pi bon repons lan. Ou ka pran tan ou epi verifye travay ou.', familyNoteHeading: 'N\u00f2t pou fanmi an', familyNote: 'Pratike ansanm konpetans lavi chak jou sa yo lakay ou.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', directionsHeading: 'Maelekezo (Kiswahili)', directionsText: 'Soma kila hali kwa makini kisha chagua au andika jibu bora. Unaweza kuchukua muda wako na kukagua kazi yako.', familyNoteHeading: 'Ujumbe kwa familia', familyNote: 'Fanyeni mazoezi pamoja ya stadi hizi za maisha ya kila siku nyumbani.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', directionsText: '\u0647\u0631 \u0645\u0648\u0642\u0639\u06cc\u062a \u0631\u0627 \u0628\u0627 \u062f\u0642\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647\u062a\u0631\u06cc\u0646 \u067e\u0627\u0633\u062e \u0631\u0627 \u0627\u0646\u062a\u062e\u0627\u0628 \u06cc\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0631\u0633\u06cc \u06a9\u0646\u06cc\u062f.', familyNoteHeading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647', familyNote: '\u0627\u06cc\u0646 \u0645\u0647\u0627\u0631\u062a\u200c\u0647\u0627\u06cc \u0631\u0648\u0632\u0645\u0631\u0647 \u0631\u0627 \u062f\u0631 \u062e\u0627\u0646\u0647 \u0628\u0627 \u0647\u0645 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0646\u06cc\u062f.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', directionsHeading: 'Malako (Ling\u00e1la)', directionsText: 'T\u00e1ng\u00e1 likambo mokomoko mal\u00e1mu mpe p\u0254n\u00e1 to kom\u00e1 eyano oyo eleki mal\u00e1mu. Okoki kozwa nt\u00e1ngo na yo mpe kotala mosala na yo lisusu.', familyNoteHeading: 'Maloba mpo na libota', familyNote: 'B\u00f3mesana elongo na nd\u00e1ko na misala oyo ya bomoi ya mok\u0254l\u0254 na mok\u0254l\u0254.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', directionsHeading: 'Amabwiriza (Ikinyarwanda)', directionsText: 'Soma witonze buri mimerere ivugwa, maze uhitemo cyangwa wandike igisubizo cyiza kurusha ibindi. Ushobora gufata umwanya wawe no gusubiramo umukoro wawe.', familyNoteHeading: 'Ubutumwa bugenewe umuryango', familyNote: 'Mwitoze hamwe ubu bumenyi bwa buri munsi, mu rugo cyangwa aho mutuye.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', directionsHeading: 'Amabwirizwa (Ikirundi)', directionsText: 'Soma witonze imimerere yose ivugwa, maze uhitemo canke wandike inyishu nziza kuruta izindi. Urashobora gufata umwanya wawe no gusubiramwo igikorwa cawe.', familyNoteHeading: 'Ubutumwa bwagenewe umuryango', familyNote: 'Mwimenyereze hamwe ubu bumenyi bwa misi yose, muhira canke mu kibano.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', directionsText: '\u0647\u0631 \u062d\u0627\u0644\u062a \u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u062a\u0631 \u067c\u0648\u0644\u0648 \u069a\u0647 \u0681\u0648\u0627\u0628 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626 \u06cc\u0627 \u06cc\u06d0 \u0648\u0644\u06cc\u06a9\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u062e\u067e\u0644 \u06a9\u0627\u0631 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.', familyNoteHeading: '\u06a9\u0648\u0631\u0646\u06cd \u062a\u0647 \u06cc\u0627\u062f\u069a\u062a', familyNote: '\u062f\u0627 \u0648\u0631\u0681\u0646\u064a \u0645\u0647\u0627\u0631\u062a\u0648\u0646\u0647 \u067e\u0647 \u06a9\u0648\u0631 \u06cc\u0627 \u067c\u0648\u0644\u0646\u0647 \u06a9\u06d0 \u06cc\u0648\u0681\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0693\u0626.' },
    uk: { code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr', directionsHeading: "Вказівки (Українська)", directionsText: "Уважно прочитай кожну ситуацію й вибери або запиши найкращу відповідь. Можеш не поспішати й перевірити роботу.", familyNoteHeading: "Примітка для родини", familyNote: "Тренуйте ці щоденні навички разом удома або в громаді." },
    ru: { code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr', directionsHeading: "Инструкции (Русский)", directionsText: "Внимательно прочитай каждую ситуацию и выбери или запиши лучший ответ. Можно не спешить и проверить работу.", familyNoteHeading: "Заметка для семьи", familyNote: "Тренируйте эти повседневные навыки вместе дома или в повседневных делах." },
    hi: { code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr', directionsHeading: "निर्देश (हिन्दी)", directionsText: "हर परिस्थिति को ध्यान से पढ़ो और सबसे अच्छा उत्तर चुनो या लिखो। तुम अपना समय ले सकते हो और काम जाँच सकते हो।", familyNoteHeading: "परिवार के लिए नोट", familyNote: "घर या समुदाय में इन दैनिक कौशलों का साथ अभ्यास करें।" },
    bn: { code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr', directionsHeading: "নির্দেশনা (বাংলা)", directionsText: "প্রতিটি পরিস্থিতি মন দিয়ে পড়ো এবং সেরা উত্তর বেছে নাও বা লেখো। তুমি সময় নিয়ে কাজ যাচাই করতে পারো।", familyNoteHeading: "পরিবারের জন্য বার্তা", familyNote: "বাড়িতে বা আশপাশে এই দৈনন্দিন দক্ষতাগুলো একসঙ্গে অনুশীলন করুন।" },
    ur: { code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl', directionsHeading: "ہدایات (اردو)", directionsText: "ہر صورت حال کو غور سے پڑھو اور بہترین جواب چنو یا لکھو۔ تم اپنا وقت لے سکتے ہو اور کام جانچ سکتے ہو۔", familyNoteHeading: "خاندان کے لیے نوٹ", familyNote: "گھر یا معاشرے میں ان روزمرہ مہارتوں کی ساتھ مشق کریں۔" },
    ne: { code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr', directionsHeading: "निर्देशन (नेपाली)", directionsText: "हरेक परिस्थिति ध्यान दिएर पढ अनि उत्तम उत्तर छान वा लेख। तिमी आफ्नै समय लिएर काम जाँच्न सक्छौ।", familyNoteHeading: "परिवारका लागि सन्देश", familyNote: "घर वा समुदायमा यी दैनिक सीपहरू सँगै अभ्यास गर्नुहोस्।" },
    ko: { code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr', directionsHeading: "안내 (한국어)", directionsText: "각 상황을 주의 깊게 읽고 가장 알맞은 답을 고르거나 써 보세요. 천천히 풀고 확인해도 됩니다.", familyNoteHeading: "가족 안내", familyNote: "가정이나 지역 사회에서 이러한 생활 기술을 함께 연습해 보세요." },
    tl: { code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr', directionsHeading: "Mga tagubilin (Tagalog)", directionsText: "Basahin nang mabuti ang bawat sitwasyon at piliin o isulat ang pinakamainam na sagot. Maaari kang maglaan ng oras at suriin ang gawa mo.", familyNoteHeading: "Paalala para sa pamilya", familyNote: "Magsanay nang magkasama sa mga kasanayang ito sa bahay o sa komunidad." }
  };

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
    var base = String(seedBase || 'life-skills');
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
  function getLifeSkillsPrintOpts(cfg, overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var formSel = $('f-ws-form');
    var easierBox = $('f-ws-easier');
    var fontSel = $('f-ws-font');
    var pageSel = $('f-ws-page-size');
    var keyBox = $('f-paper-ls-key');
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
    var formSeed = o.formSeed != null && String(o.formSeed).trim() !== '' ? String(o.formSeed).trim() : (cfg && cfg.title ? cfg.title : 'life-skills');
    return {
      form: form,
      formBadge: wsFormBadgeLabel(form),
      formSeed: formSeed,
      easier: easier,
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

  function fmtCents(c) {
    var a = Math.abs(Math.round(Number(c) || 0));
    var d = Math.floor(a / 100);
    var rem = a % 100;
    return '$' + d + '.' + (rem < 10 ? '0' : '') + rem;
  }

  function paperMixedSteps(list) {
    var src = Array.isArray(list) ? list.slice() : [];
    if (src.length < 2) return src;
    var out = [];
    for (var s = 0; s < 2; s++) {
      for (var i = s; i < src.length; i += 2) out.push(src[i]);
    }
    if (out.length > 2 && out[0] === src[0]) out.push(out.shift());
    return out;
  }

  function choiceLabelFor(choices, id) {
    var want = String(id || '').trim();
    var hit = (Array.isArray(choices) ? choices : []).filter(function (c) {
      return String(c && (c.id != null ? c.id : c.label)) === want;
    })[0];
    return hit && hit.label ? hit.label : want;
  }

  function prepareLifeSkillsPrintData(cfg, opts) {
    if (!cfg) return null;
    var blocks = cfg.activity === 'mixed' && Array.isArray(cfg.blocks)
      ? cfg.blocks
      : [{ activity: cfg.activity, items: Array.isArray(cfg.items) ? cfg.items : [] }];
    var flat = [];
    blocks.forEach(function (blk) {
      var act = blk.activity;
      (Array.isArray(blk.items) ? blk.items : []).forEach(function (item) {
        flat.push({ activity: act, item: Object.assign({}, item) });
      });
    });
    var seedBase = opts.formSeed + '|' + (cfg.activity || 'life-skills');
    var ordered = opts.form !== 'A' ? shuffleForForm(flat, opts.form, seedBase + ':entries') : flat;
    var entries = ordered.map(function (entry, idx) {
      var act = entry.activity;
      var item = Object.assign({}, entry.item);
      if (Array.isArray(item.choices) && item.choices.length) {
        var ch = item.choices.slice();
        if (opts.form !== 'A' && ch.length > 1) {
          ch = shuffleForForm(ch, opts.form, seedBase + ':ch:' + idx + ':' + (item.prompt || item.signTitle || ''));
        }
        if (opts.easier && ch.length > 2) {
          var want = String(item.targetId != null ? item.targetId : (item.target != null ? item.target : '')).trim().toLowerCase();
          ch = trimChoicesEasier(ch, function (c) {
            var cid = String(c && c.id != null ? c.id : '').trim().toLowerCase();
            var clbl = String(c && c.label != null ? c.label : c).trim().toLowerCase();
            return (cid && cid === want) || (clbl && clbl === want);
          }, seedBase + ':easy:' + (item.prompt || item.signTitle || '') + ':' + idx);
        }
        item.choices = ch;
      }
      if (act === 'life_kitchen' && item.task === 'sequence' && Array.isArray(item.steps)) {
        item.printBankSteps = opts.form !== 'A'
          ? shuffleForForm(item.steps, opts.form, seedBase + ':ksteps:' + idx)
          : paperMixedSteps(item.steps);
      }
      if (act === 'life_laundry' && item.task !== 'setting' && Array.isArray(item.garments) && opts.form !== 'A') {
        item.garments = shuffleForForm(item.garments, opts.form, seedBase + ':garments:' + idx);
      }
      if (act === 'life_money' && item.task === 'budget' && Array.isArray(item.storeItems) && opts.form !== 'A') {
        item.storeItems = shuffleForForm(item.storeItems, opts.form, seedBase + ':store:' + idx);
      }
      return { activity: act, item: item };
    });
    return {
      title: cfg.title || 'Life Skills Practice',
      activity: cfg.activity || 'life-skills',
      entries: entries
    };
  }

  function appendChoiceList(card, choices) {
    var ul = el('ul', 'paper-ls-choices');
    (Array.isArray(choices) ? choices : []).forEach(function (ch) {
      var li = el('li');
      var bx = el('span', 'paper-ls-box');
      bx.setAttribute('aria-hidden', 'true');
      li.appendChild(bx);
      li.appendChild(el('span', '', ch && ch.label ? ch.label : String(ch || '')));
      ul.appendChild(li);
    });
    card.appendChild(ul);
  }

  function drawPaperSheet(cfg, result) {
    var sheet = $('paper-ls-sheet');
    var fold = $('paper-ls-fold');
    var docxBtn = $('download-docx');
    var wsBtn = $('download-worksheet');
    var viewDiBtn = $('view-di-script');
    var diBtn = $('download-di-script');
    var lifeMathLive = $('life-teach-math-live');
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
      if (lifeMathLive) lifeMathLive.hidden = true;
      if ($('life-lesson-block-link')) $('life-lesson-block-link').hidden = true;
      if ($('life-offline-quiz-link')) $('life-offline-quiz-link').hidden = true;
      if (bundleBtn) bundleBtn.hidden = true;
      return;
    }

    var opts = getLifeSkillsPrintOpts(cfg);
    var prep = prepareLifeSkillsPrintData(cfg, opts);
    if (!prep) return;

    sheet.setAttribute('data-form', opts.form);
    sheet.setAttribute('data-easier', opts.easier ? '1' : '0');
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    if (opts.bilingualLang) sheet.setAttribute('data-bilingual-lang', opts.bilingualLang);
    else sheet.removeAttribute('data-bilingual-lang');

    var header = el('div', 'paper-ls-header');
    header.appendChild(el('h4', 'paper-ls-title', prep.title));
    if (opts.formBadge) header.appendChild(el('span', 'ws-form-badge', opts.formBadge));
    header.appendChild(el('p', 'paper-ls-fields', 'Name: ________________________   Date: ______________'));
    sheet.appendChild(header);

    opts.bilingualPacks.forEach(function (pack) {
      var biBox = el('div', 'ws-bilingual-box');
      biBox.setAttribute('lang', pack.code);
      biBox.setAttribute('dir', pack.dir);
      biBox.setAttribute('data-bilingual-lang', pack.code);
      biBox.appendChild(el('p', 'paper-ls-sub', pack.directionsHeading));
      biBox.appendChild(el('p', '', pack.directionsText));
      sheet.appendChild(biBox);
    });
    var lsMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var lsIsCheck = lsMode === 'probe' || lsMode === 'check';
    var lsPaperGloss = lsIsCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!lsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var lsGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, lsPaperGloss, { homeLanguages: cfg && cfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (lsGlossCard) sheet.appendChild(lsGlossCard);
    }
    if (!lsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesCard === 'function') {
      var lsExCard = window.AlloPacketHandoff.renderPaperWorkedExamplesCard(document, (prep.entries || []).map(function (entry, i) {
        var it = entry && entry.item ? entry.item : {};
        return { label: it.word || ('Scenario ' + (i + 1)), text: it.workedExample };
      }), { mode: lsMode, max: 3 });
      if (lsExCard) sheet.appendChild(lsExCard);
    }

    var itemsWrap = el('div', 'paper-ls-items');
    var keyEntries = [];

    prep.entries.forEach(function (entry, eIdx) {
      var idx = eIdx + 1;
      var act = entry.activity;
      var item = entry.item;
      var domLabel = builder.ADAPTERS[act] ? builder.ADAPTERS[act].title : act;
      var card = el('div', 'paper-ls-card');
      card.appendChild(el('p', 'paper-ls-kicker', 'Scenario ' + idx + ' \u00b7 ' + domLabel));
      card.appendChild(el('p', 'paper-ls-prompt', item.prompt || item.word || 'Complete the task below.'));

      if (act === 'life_money') {
        if (item.task === 'budget') {
          var tbl = el('table', 'paper-ls-table');
          tbl.setAttribute('aria-label', 'Store item prices');
          var thead = el('thead');
          var hr = el('tr');
          ['Pick', 'Store Item', 'Price'].forEach(function (h) { var th = el('th', '', h); th.scope = 'col'; hr.appendChild(th); });
          thead.appendChild(hr);
          tbl.appendChild(thead);
          var tbody = el('tbody');
          (Array.isArray(item.storeItems) ? item.storeItems : []).forEach(function (si) {
            var tr = el('tr');
            var tdPick = el('td');
            var bx = el('span', 'paper-ls-box');
            bx.setAttribute('aria-hidden', 'true');
            tdPick.appendChild(bx);
            tr.appendChild(tdPick);
            tr.appendChild(el('td', '', si.name + (si.required ? ' (required)' : '')));
            tr.appendChild(el('td', '', fmtCents(si.cents)));
            tbody.appendChild(tr);
          });
          tbl.appendChild(tbody);
          card.appendChild(tbl);
          card.appendChild(el('p', 'paper-ls-answer-line', 'My Basket Total: $________   (Budget limit: ' + fmtCents(item.budgetCents) + ')'));
          var reqNames = (Array.isArray(item.storeItems) ? item.storeItems : []).filter(function (s) { return s.required; }).map(function (s) { return s.name; });
          keyEntries.push('Scenario ' + idx + ': At least ' + (item.minItems || 1) + ' items at or under ' + fmtCents(item.budgetCents) + (reqNames.length ? ' (must include ' + reqNames.join(', ') + ')' : '') + '.');
        } else {
          var mTbl = el('table', 'paper-ls-table');
          mTbl.setAttribute('aria-label', 'Bills and coins count workspace');
          var mHead = el('thead');
          var mhr = el('tr');
          ['$20', '$10', '$5', '$1', '25\u00a2', '10\u00a2', '5\u00a2', '1\u00a2'].forEach(function (d) { var th = el('th', '', d); th.scope = 'col'; mhr.appendChild(th); });
          mHead.appendChild(mhr);
          mTbl.appendChild(mHead);
          var mBody = el('tbody');
          var mtr = el('tr');
          for (var c = 0; c < 8; c++) mtr.appendChild(el('td', '', '\u00a0'));
          mBody.appendChild(mtr);
          mTbl.appendChild(mBody);
          card.appendChild(mTbl);
          card.appendChild(el('p', 'paper-ls-answer-line', 'Counted Amount: $________'));
          keyEntries.push('Scenario ' + idx + ': ' + (item.target || fmtCents(item.targetCents)) + '.');
        }
      } else if (act === 'life_transit') {
        if (item.route || item.serviceNote) {
          card.appendChild(el('p', 'paper-ls-sub', [item.route, item.serviceNote].filter(Boolean).join(' \u00b7 ')));
        }
        var stops = Array.isArray(item.stops) ? item.stops : [];
        var runs = Array.isArray(item.runs) ? item.runs : [];
        if (stops.length && runs.length) {
          var tt = el('table', 'paper-ls-table');
          tt.setAttribute('aria-label', 'Transit schedule timetable');
          var tth = el('thead');
          var tthr = el('tr');
          var thRun = el('th', '', 'Run'); thRun.scope = 'col'; tthr.appendChild(thRun);
          stops.forEach(function (st) { var th = el('th', '', st); th.scope = 'col'; tthr.appendChild(th); });
          tth.appendChild(tthr);
          tt.appendChild(tth);
          var ttb = el('tbody');
          runs.forEach(function (run) {
            var tr = el('tr');
            tr.appendChild(el('td', '', run.label || ''));
            (Array.isArray(run.times) ? run.times : []).forEach(function (tm) { tr.appendChild(el('td', '', tm)); });
            ttb.appendChild(tr);
          });
          tt.appendChild(ttb);
          card.appendChild(tt);
        }
        appendChoiceList(card, item.choices);
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      } else if (act === 'life_kitchen') {
        if (item.scenario) card.appendChild(el('p', 'paper-ls-sub', item.scenario));
        if (item.task === 'sequence' && Array.isArray(item.steps)) {
          item.steps.forEach(function (_, si) {
            var row = el('div', 'paper-ls-line-row');
            row.appendChild(el('span', '', (si + 1) + '.'));
            row.appendChild(el('span', 'paper-ls-line'));
            card.appendChild(row);
          });
          var bank = el('div', 'paper-ls-bank');
          bank.appendChild(el('p', 'paper-ls-sub', 'Steps to place in order (write step letter or text above):'));
          var bul = el('ul');
          var bankSteps = Array.isArray(item.printBankSteps) ? item.printBankSteps : paperMixedSteps(item.steps);
          bankSteps.forEach(function (st, si) {
            bul.appendChild(el('li', '', String.fromCharCode(65 + (si % 26)) + '. ' + (st.text || st)));
          });
          bank.appendChild(bul);
          card.appendChild(bank);
          keyEntries.push('Scenario ' + idx + ': ' + item.steps.map(function (st, si) { return (si + 1) + '. ' + (st.text || st); }).join(' \u2192 '));
        } else {
          appendChoiceList(card, item.choices);
          keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
        }
      } else if (act === 'life_laundry') {
        if (item.task === 'setting') {
          var g = item.garment || {};
          if (g.name) {
            var badgeStr = Array.isArray(g.badges) && g.badges.length ? ' [' + g.badges.join(' | ') + ']' : '';
            card.appendChild(el('p', 'paper-ls-sub', 'Garment care tag: ' + g.name + (g.color ? ' (' + g.color + ')' : '') + badgeStr));
          }
          appendChoiceList(card, item.choices);
          keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
        } else {
          var baskets = Array.isArray(item.baskets) ? item.baskets : [];
          var garments = Array.isArray(item.garments) ? item.garments : [];
          var basketMap = Object.create(null);
          baskets.forEach(function (b) { basketMap[b.id] = b.label; });
          var lt = el('table', 'paper-ls-table');
          lt.setAttribute('aria-label', 'Laundry sorting checklist');
          var lth = el('thead');
          var lthr = el('tr');
          var thGm = el('th', '', 'Garment & Care Tags'); thGm.scope = 'col'; lthr.appendChild(thGm);
          baskets.forEach(function (b) { var th = el('th', '', b.label); th.scope = 'col'; lthr.appendChild(th); });
          lth.appendChild(lthr);
          lt.appendChild(lth);
          var ltb = el('tbody');
          var ansParts = [];
          garments.forEach(function (gm) {
            var tr = el('tr');
            var tagTxt = Array.isArray(gm.badges) && gm.badges.length ? ' (' + gm.badges.join(', ') + ')' : '';
            tr.appendChild(el('td', '', gm.name + (gm.color ? ' \u2014 ' + gm.color : '') + tagTxt));
            baskets.forEach(function () {
              var td = el('td');
              var bx = el('span', 'paper-ls-box');
              bx.setAttribute('aria-hidden', 'true');
              td.appendChild(bx);
              tr.appendChild(td);
            });
            ltb.appendChild(tr);
            ansParts.push(gm.name + ' \u2192 ' + (basketMap[gm.basket] || gm.basket));
          });
          lt.appendChild(ltb);
          card.appendChild(lt);
          keyEntries.push('Scenario ' + idx + ': ' + ansParts.join('; ') + '.');
        }
      } else if (act === 'life_signs') {
        var placard = el('div', 'paper-ls-sign');
        placard.appendChild(el('p', 'paper-ls-sign-head', item.signTitle || 'SIGN'));
        if (item.signSub) placard.appendChild(el('p', 'paper-ls-sign-sub', item.signSub));
        card.appendChild(placard);
        if (item.location) card.appendChild(el('p', 'paper-ls-sub', 'Location: ' + item.location));
        appendChoiceList(card, item.choices);
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      } else if (act === 'life_calendar') {
        var calSub = [item.view === 'month' ? 'Monthly Calendar' : 'Weekly Calendar', item.periodLabel, item.serviceNote].filter(Boolean).join(' \u00b7 ');
        if (calSub) card.appendChild(el('p', 'paper-ls-sub', calSub));
        if (item.scenario) card.appendChild(el('p', 'paper-ls-sub', item.scenario));
        var calEvents = Array.isArray(item.events) ? item.events : [];
        if (calEvents.length) {
          var ct = el('table', 'paper-ls-table');
          ct.setAttribute('aria-label', 'Calendar schedule events');
          var cth = el('thead');
          var cthr = el('tr');
          ['Date / Day', 'Time', 'Event', 'Details'].forEach(function (h) { var th = el('th', '', h); th.scope = 'col'; cthr.appendChild(th); });
          cth.appendChild(cthr);
          ct.appendChild(cth);
          var ctb = el('tbody');
          calEvents.forEach(function (ev) {
            var tr = el('tr');
            tr.appendChild(el('td', '', ev.day || ''));
            tr.appendChild(el('td', '', ev.time || ''));
            tr.appendChild(el('td', '', ev.title || ''));
            tr.appendChild(el('td', '', ev.note || ''));
            ctb.appendChild(tr);
          });
          ct.appendChild(ctb);
          card.appendChild(ct);
        }
        appendChoiceList(card, item.choices);
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      }

      itemsWrap.appendChild(card);
    });

    sheet.appendChild(itemsWrap);
    if (opts.selfReflection) appendSelfReflectionDom(sheet);

    if (keyEntries.length && opts.answerKey) {
      var keySec = el('div', 'paper-ls-key');
      keySec.appendChild(el('h4', '', 'Teacher Answer Key \u2014 ' + prep.title + (opts.formBadge ? ' (' + opts.formBadge + ')' : '')));
      var kul = el('ul', 'paper-ls-key-list');
      keyEntries.forEach(function (line) { kul.appendChild(el('li', '', line)); });
      keySec.appendChild(kul);
      sheet.appendChild(keySec);
    }

    sheet.setAttribute('data-ready', '1');
    sheet.hidden = !(fold && fold.open);
    if (docxBtn) docxBtn.hidden = false;
    if (wsBtn) wsBtn.hidden = false;
    var hideLsDi = lsIsCheck || !(window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildLifeSkillsMathDiScriptHtml === 'function');
    if (viewDiBtn) viewDiBtn.hidden = hideLsDi;
    if (diBtn) diBtn.hidden = hideLsDi;
    if (lifeMathLive) {
      var lAct = (cfg && cfg.activity) || '';
      var isLifeMath = lAct === 'life_kitchen' || lAct === 'life_money' || lAct === 'life_calendar' || lAct === 'life_transit';
      lifeMathLive.hidden = hideLsDi || !isLifeMath;
      if (!hideLsDi && isLifeMath) {
        if (lAct === 'life_kitchen') {
          lifeMathLive.href = 'packets-fraction-teach.html';
          lifeMathLive.textContent = 'Teach fractions live on screen';
        } else if (lAct === 'life_calendar' || lAct === 'life_transit') {
          lifeMathLive.href = 'packets-time-teach.html';
          lifeMathLive.textContent = 'Teach time & schedules live on screen';
        } else {
          lifeMathLive.href = 'packets-word-problem-teach.html';
          lifeMathLive.textContent = 'Teach word-problem schemas live';
        }
      }
      var lLbLink = $('life-lesson-block-link');
      if (!lLbLink && !hideLsDi && isLifeMath && lifeMathLive.parentNode) {
        lLbLink = document.createElement('a');
        lLbLink.id = 'life-lesson-block-link';
        lLbLink.className = 'btn';
        lLbLink.target = '_blank';
        lLbLink.rel = 'noopener';
        lLbLink.setAttribute('data-life-lesson-block', '1');
        lLbLink.textContent = 'Launch Life-Math Lesson Block';
        lifeMathLive.parentNode.insertBefore(lLbLink, lifeMathLive.nextSibling);
      }
      if (lLbLink) {
        lLbLink.hidden = hideLsDi || !isLifeMath;
        if (!hideLsDi && isLifeMath) {
          var lLbKey = lAct === 'life_kitchen' ? 'fractions'
            : ((lAct === 'life_calendar' || lAct === 'life_transit') ? 'time' : 'word_problem');
          var lLbTitle = String((cfg && cfg.title) || 'Life Skills Math Block').replace(/\|/g, '-').slice(0, 90);
          var lLbSteps = [
            '8 | Real-World Math Modeling | ' + lLbKey + ' | Model scenario visually step by step',
            '4 | Supporting Math Facts | math | Practice quick mental calculation'
          ];
          lLbLink.href = 'packets-lesson-block.html#title=' + encodeURIComponent(lLbTitle) + '&steps=' + encodeURIComponent(lLbSteps.join('\n'));
        }
      }
      var lOqLink = $('life-offline-quiz-link');
      if (!lOqLink && !hideLsDi && lifeMathLive.parentNode) {
        lOqLink = document.createElement('a');
        lOqLink.id = 'life-offline-quiz-link';
        lOqLink.className = 'btn';
        lOqLink.target = '_blank';
        lOqLink.rel = 'noopener';
        lOqLink.setAttribute('data-life-offline-quiz', '1');
        lOqLink.textContent = 'Offline / paper exit ticket';
        var lOqAfter = lLbLink || lifeMathLive;
        lOqAfter.parentNode.insertBefore(lOqLink, lOqAfter.nextSibling);
      }
      if (lOqLink) {
        lOqLink.hidden = hideLsDi;
        if (!hideLsDi) {
          var lifeQuizMap = {
            life_money: [
              'An item costs $3.75 and you pay with a $5.00 bill. How much change should you get? | *$1.25 | $2.25 | $1.75 | $0.75',
              'Which strategy helps check if you have enough money before checkout? | *Round each price up to the next dollar and add | Ignore cents and guess | Pay without checking the total',
              'Write one real-life step you use to double-check your change at a store.'
            ],
            life_transit: [
              'Your bus arrives at 8:15 AM and the ride takes 25 minutes. What time do you arrive? | *8:40 AM | 8:30 AM | 8:50 AM | 9:05 AM',
              'What should you check first on a transit schedule? | *Route number, direction, and departure time | Bus color only | Any random row',
              'Explain why arriving at the stop 5 minutes early helps keep your schedule on track.'
            ],
            life_kitchen: [
              'A recipe needs 1/2 cup of oats, and you want to make a double batch. How much do you need? | *1 cup | 1/4 cup | 2 cups | 1/2 cup',
              'Which safety step comes first before preparing food? | *Wash hands with soap and warm water | Turn every burner to high | Skip reading the recipe',
              'Name two steps you follow in order during a safe kitchen routine.'
            ],
            life_laundry: [
              'Why should dark clothes and white clothes be sorted before washing? | *To stop dark dyes from bleeding onto white clothes | To make the washer heavier | Sorting does not matter',
              'Before starting the dryer, what safety step should you always check? | *Clean the lint trap | Add liquid detergent | Leave the door open',
              'Write one care-label symbol or sorting rule you practiced today.'
            ],
            life_signs: [
              'When you see a red octagonal STOP or DO NOT ENTER sign, what should you do? | *Stop and look carefully before moving | Speed up past it | Ignore it',
              'In an emergency inside a building, which sign guides you out safely? | *Green or red lit EXIT sign | Wet Floor sign | Staff Only sign',
              'Describe one community or safety sign from today’s practice and what action it means.'
            ],
            life_calendar: [
              'Your appointment is on Tuesday at 2:30 PM and takes 45 minutes. When does it end? | *3:15 PM | 2:75 PM | 3:30 PM | 3:00 PM',
              'Why is writing both the date and start time on a calendar important? | *So you arrive on the right day with travel time planned | Only the month matters | Times never change',
              'Write one reminder step you can use the night before an important appointment.'
            ],
          };
          var lOqTitle = String((cfg && cfg.title) || 'Life Skills Exit Ticket').replace(/\|/g, '-').slice(0, 90);
          var lOqLines = lifeQuizMap[lAct] || lifeQuizMap.life_money;
          lOqLink.href = 'packets-quiz-export.html#form-title=' + encodeURIComponent(lOqTitle) + '&form-lines=' + encodeURIComponent(lOqLines.join('\n'));
        }
      }
    }
    if (bundleBtn) bundleBtn.hidden = !(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
  }

  function buildPrintableLifeSkillsHtml(cfg, overrides) {
    var opts = getLifeSkillsPrintOpts(cfg, overrides);
    var prep = prepareLifeSkillsPrintData(cfg, opts);
    if (!prep || !prep.entries.length) return '';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var useCvd = !!(overrides && overrides.cvdPalette != null ? overrides.cvdPalette : (state && state.cvdPalette));
    var cssLines = [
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
      '.ws-kicker { margin: 0 0 4px; font-size: 0.8em; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #000000; }',
      '.ws-prompt { margin: 0 0 6px; font-weight: 700; color: #000000; }',
      '.ws-sub { margin: 5px 0 4px; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 0.9em; }',
      '.ws-table th, .ws-table td { padding: 4px 6px; border: 1px solid #000000; text-align: left; background: #ffffff; color: #000000; }',
      '.ws-table th { font-weight: 700; border-bottom: 2px solid #000000; }',
      '.ws-choices { margin: 6px 0 0; padding: 0; list-style: none; display: grid; gap: 5px; }',
      '.ws-choices li { display: flex; align-items: flex-start; gap: 6px; }',
      '.ws-box { display: inline-block; width: 13px; height: 13px; margin-top: 2px; border: 1.5px solid #000000; background: #ffffff; flex: none; }',
      '.ws-sign { margin: 6px 0 8px; padding: 8px 10px; border: 2.5px solid #000000; text-align: center; background: #ffffff; }',
      '.ws-sign-head { margin: 0; font-size: 1.15em; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }',
      '.ws-sign-sub { margin: 3px 0 0; font-size: 0.9em; font-weight: 600; }',
      '.ws-bank { margin-top: 6px; padding: 6px 8px; border: 1.5px dashed #000000; }',
      '.ws-bank ul { margin: 4px 0 0; padding-left: 18px; }',
      '.ws-line-row { display: grid; grid-template-columns: 24px 1fr; gap: 6px; align-items: end; margin-top: 6px; }',
      '.ws-line { border-bottom: 1.5px solid #000000; height: 20px; }',
      '.ws-ans { margin: 7px 0 0; font-weight: 700; }',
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
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-card, .ws-bank, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-key h2, .ws-line, .ws-box, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }'
    ];
    if (useCvd) {
      cssLines.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-head { border-bottom: 3px solid #0072B2; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-card { border: 2px solid #0072B2; border-left: 5px solid #009E73; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-bilingual-box { border-color: #0072B2; border-left: 5px solid #D55E00; background: #F5FAFD; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-sign { border: 3px double #D55E00; background: #FFF8F2; }'
      );
    }
    var css = cssLines.join('\n');

    var choicesHtml = function (list) {
      var out = ['<ul class="ws-choices">'];
      (Array.isArray(list) ? list : []).forEach(function (ch) {
        var lbl = ch && ch.label ? ch.label : String(ch || '');
        out.push('<li class="ws-choice-item"><span class="ws-box" aria-hidden="true"></span><span>' + wsEsc(lbl) + '</span></li>');
      });
      out.push('</ul>');
      return out.join('');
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
    var lsWsMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var lsWsIsCheck = lsWsMode === 'probe' || lsWsMode === 'check';
    var lsWsGloss = lsWsIsCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!lsWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var lsWsGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(lsWsGloss, { homeLanguages: cfg && cfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (lsWsGlossHtml) body.push(lsWsGlossHtml);
    }
    if (!lsWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var lsWsExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml((prep.entries || []).map(function (entry, i) {
        var it = entry && entry.item ? entry.item : {};
        return { label: it.word || ('Scenario ' + (i + 1)), text: it.workedExample };
      }), { mode: lsWsMode, max: 3 });
      if (lsWsExHtml) body.push(lsWsExHtml);
    }

    body.push('<div class="ws-items">');
    prep.entries.forEach(function (entry, eIdx) {
      var idx = eIdx + 1;
      var act = entry.activity;
      var item = entry.item;
      var domLabel = builder.ADAPTERS[act] ? builder.ADAPTERS[act].title : act;
      body.push('<article class="ws-card"><p class="ws-kicker">Scenario ' + idx + ' \u00b7 ' + wsEsc(domLabel) + '</p>');
      body.push('<p class="ws-prompt">' + wsEsc(item.prompt || item.word || 'Complete the task below.') + '</p>');

      if (act === 'life_money') {
        if (item.task === 'budget') {
          body.push('<table class="ws-table" aria-label="Store items and prices"><thead><tr><th scope="col">Pick</th><th scope="col">Store Item</th><th scope="col">Price</th></tr></thead><tbody>');
          (Array.isArray(item.storeItems) ? item.storeItems : []).forEach(function (si) {
            body.push('<tr><td><span class="ws-box" aria-hidden="true"></span></td><td>' + wsEsc(si.name + (si.required ? ' (required)' : '')) + '</td><td>' + wsEsc(fmtCents(si.cents)) + '</td></tr>');
          });
          body.push('</tbody></table>');
          body.push('<p class="ws-ans">My Basket Total: $________ &nbsp; (Budget limit: ' + wsEsc(fmtCents(item.budgetCents)) + ')</p>');
          var reqNames = (Array.isArray(item.storeItems) ? item.storeItems : []).filter(function (s) { return s.required; }).map(function (s) { return s.name; });
          keyEntries.push('Scenario ' + idx + ': At least ' + (item.minItems || 1) + ' items at or under ' + fmtCents(item.budgetCents) + (reqNames.length ? ' (must include ' + reqNames.join(', ') + ')' : '') + '.');
        } else {
          body.push('<table class="ws-table" aria-label="Money denominations counting mat"><thead><tr><th scope="col">$20</th><th scope="col">$10</th><th scope="col">$5</th><th scope="col">$1</th><th scope="col">25\u00a2</th><th scope="col">10\u00a2</th><th scope="col">5\u00a2</th><th scope="col">1\u00a2</th></tr></thead><tbody><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table>');
          body.push('<p class="ws-ans">Counted Amount: $________</p>');
          keyEntries.push('Scenario ' + idx + ': ' + (item.target || fmtCents(item.targetCents)) + '.');
        }
      } else if (act === 'life_transit') {
        if (item.route || item.serviceNote) body.push('<p class="ws-sub">' + wsEsc([item.route, item.serviceNote].filter(Boolean).join(' \u00b7 ')) + '</p>');
        var stops = Array.isArray(item.stops) ? item.stops : [];
        var runs = Array.isArray(item.runs) ? item.runs : [];
        if (stops.length && runs.length) {
          body.push('<table class="ws-table" aria-label="Transit schedule"><thead><tr><th scope="col">Run</th>' + stops.map(function (st) { return '<th scope="col">' + wsEsc(st) + '</th>'; }).join('') + '</tr></thead><tbody>');
          runs.forEach(function (run) {
            body.push('<tr><td>' + wsEsc(run.label || '') + '</td>' + (Array.isArray(run.times) ? run.times : []).map(function (tm) { return '<td>' + wsEsc(tm) + '</td>'; }).join('') + '</tr>');
          });
          body.push('</tbody></table>');
        }
        body.push(choicesHtml(item.choices));
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      } else if (act === 'life_kitchen') {
        if (item.scenario) body.push('<p class="ws-sub">' + wsEsc(item.scenario) + '</p>');
        if (item.task === 'sequence' && Array.isArray(item.steps)) {
          item.steps.forEach(function (_, si) {
            body.push('<div class="ws-line-row"><span>' + (si + 1) + '.</span><span class="ws-line"></span></div>');
          });
          var bankSteps = Array.isArray(item.printBankSteps) ? item.printBankSteps : paperMixedSteps(item.steps);
          body.push('<div class="ws-bank"><p class="ws-sub">Steps to place in order (write step letter or text above):</p><ul>');
          bankSteps.forEach(function (st, si) {
            body.push('<li>' + wsEsc(String.fromCharCode(65 + (si % 26)) + '. ' + (st.text || st)) + '</li>');
          });
          body.push('</ul></div>');
          keyEntries.push('Scenario ' + idx + ': ' + item.steps.map(function (st, si) { return (si + 1) + '. ' + (st.text || st); }).join(' \u2192 '));
        } else {
          body.push(choicesHtml(item.choices));
          keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
        }
      } else if (act === 'life_laundry') {
        if (item.task === 'setting') {
          var g = item.garment || {};
          if (g.name) {
            var badgeStr = Array.isArray(g.badges) && g.badges.length ? ' [' + g.badges.join(' | ') + ']' : '';
            body.push('<p class="ws-sub">' + wsEsc('Garment care tag: ' + g.name + (g.color ? ' (' + g.color + ')' : '') + badgeStr) + '</p>');
          }
          body.push(choicesHtml(item.choices));
          keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
        } else {
          var baskets = Array.isArray(item.baskets) ? item.baskets : [];
          var garments = Array.isArray(item.garments) ? item.garments : [];
          var basketMap = Object.create(null);
          baskets.forEach(function (b) { basketMap[b.id] = b.label; });
          body.push('<table class="ws-table" aria-label="Garment laundry sorting chart"><thead><tr><th scope="col">Garment &amp; Care Tags</th>' + baskets.map(function (b) { return '<th scope="col">' + wsEsc(b.label) + '</th>'; }).join('') + '</tr></thead><tbody>');
          var ansParts = [];
          garments.forEach(function (gm) {
            var tagTxt = Array.isArray(gm.badges) && gm.badges.length ? ' (' + gm.badges.join(', ') + ')' : '';
            body.push('<tr><td>' + wsEsc(gm.name + (gm.color ? ' \u2014 ' + gm.color : '') + tagTxt) + '</td>' + baskets.map(function () { return '<td><span class="ws-box" aria-hidden="true"></span></td>'; }).join('') + '</tr>');
            ansParts.push(gm.name + ' \u2192 ' + (basketMap[gm.basket] || gm.basket));
          });
          body.push('</tbody></table>');
          keyEntries.push('Scenario ' + idx + ': ' + ansParts.join('; ') + '.');
        }
      } else if (act === 'life_signs') {
        body.push('<div class="ws-sign"><p class="ws-sign-head">' + wsEsc(item.signTitle || 'SIGN') + '</p>' + (item.signSub ? '<p class="ws-sign-sub">' + wsEsc(item.signSub) + '</p>' : '') + '</div>');
        if (item.location) body.push('<p class="ws-sub">' + wsEsc('Location: ' + item.location) + '</p>');
        body.push(choicesHtml(item.choices));
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      } else if (act === 'life_calendar') {
        var calHead = [item.view === 'month' ? 'Monthly Calendar' : 'Weekly Calendar', item.periodLabel, item.serviceNote].filter(Boolean).join(' \u00b7 ');
        if (calHead) body.push('<p class="ws-sub">' + wsEsc(calHead) + '</p>');
        if (item.scenario) body.push('<p class="ws-sub">' + wsEsc(item.scenario) + '</p>');
        var calEvs = Array.isArray(item.events) ? item.events : [];
        if (calEvs.length) {
          body.push('<table class="ws-table" aria-label="Calendar event schedule"><thead><tr><th scope="col">Date / Day</th><th scope="col">Time</th><th scope="col">Event</th><th scope="col">Details</th></tr></thead><tbody>');
          calEvs.forEach(function (ev) {
            body.push('<tr><td>' + wsEsc(ev.day || '') + '</td><td>' + wsEsc(ev.time || '') + '</td><td>' + wsEsc(ev.title || '') + '</td><td>' + wsEsc(ev.note || '') + '</td></tr>');
          });
          body.push('</tbody></table>');
        }
        body.push(choicesHtml(item.choices));
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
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
      return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.life_skills);
    };
    if (hasClips()) return Promise.resolve(true);
    if (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''))) {
      return Promise.resolve(false);
    }
    return loadLocalScript('packets_read_aloud_life_skills.js', 'data-allo-ra-life', hasClips);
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

  function buildLifeSkillsDocxOptions(cfg, overrides) {
    var opts = getLifeSkillsPrintOpts(cfg, overrides);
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

  function buildLifeSkillsDocxPayload(cfg, overrides) {
    if (!cfg) return null;
    var opts = getLifeSkillsPrintOpts(cfg, overrides);
    var prep = prepareLifeSkillsPrintData(cfg, opts);
    if (!prep || !prep.entries.length) return null;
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
    var lsDocxMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var lsIsCheckDocx = lsDocxMode === 'probe' || lsDocxMode === 'check';
    var lsExRows = (!lsIsCheckDocx && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.normalizePaperWorkedExamples === 'function')
      ? window.AlloPacketHandoff.normalizePaperWorkedExamples((prep.entries || []).map(function (entry, i) {
        var it = entry && entry.item ? entry.item : {};
        return { label: it.word || ('Scenario ' + (i + 1)), text: it.workedExample };
      }), { mode: lsDocxMode, max: 3 })
      : [];

    prep.entries.forEach(function (entry, eIdx) {
      var idx = eIdx + 1;
      var act = entry.activity;
      var item = entry.item;
      var domLabel = builder.ADAPTERS[act] ? builder.ADAPTERS[act].title : act;
      var head = 'Scenario ' + idx + ' \u00b7 ' + domLabel;
      var promptTxt = item.prompt || item.word || 'Complete the task below.';
      var choiceTexts = (Array.isArray(item.choices) ? item.choices : []).map(function (c) {
        return c && c.label ? c.label : String(c || '');
      }).filter(Boolean);

      if (act === 'life_money') {
        if (item.task === 'budget') {
          var bRows = (Array.isArray(item.storeItems) ? item.storeItems : []).map(function (si) {
            return ['\u2610', si.name + (si.required ? ' (required)' : ''), fmtCents(si.cents)];
          });
          bRows.push(['', 'My Basket Total (Budget limit: ' + fmtCents(item.budgetCents) + ')', '$________']);
          sections.push({
            heading: head,
            directions: promptTxt,
            type: 'table',
            columns: ['Pick', 'Store Item', 'Price'],
            rows: bRows,
          });
          var reqNames = (Array.isArray(item.storeItems) ? item.storeItems : []).filter(function (s) { return s.required; }).map(function (s) { return s.name; });
          keyEntries.push('Scenario ' + idx + ': At least ' + (item.minItems || 1) + ' items at or under ' + fmtCents(item.budgetCents) + (reqNames.length ? ' (must include ' + reqNames.join(', ') + ')' : '') + '.');
        } else {
          sections.push({
            heading: head,
            directions: promptTxt + '  Counted Amount: $________',
            type: 'table',
            columns: ['$20', '$10', '$5', '$1', '25\u00a2', '10\u00a2', '5\u00a2', '1\u00a2'],
            rows: [['', '', '', '', '', '', '', '']],
          });
          keyEntries.push('Scenario ' + idx + ': ' + (item.target || fmtCents(item.targetCents)) + '.');
        }
      } else if (act === 'life_transit') {
        var stops = Array.isArray(item.stops) ? item.stops : [];
        var runs = Array.isArray(item.runs) ? item.runs : [];
        if (stops.length && runs.length) {
          var maxCols = Math.min(7, stops.length);
          var tCols = ['Run'].concat(stops.slice(0, maxCols));
          var tRows = runs.map(function (run) {
            return [run.label || ''].concat((Array.isArray(run.times) ? run.times : []).slice(0, maxCols));
          });
          sections.push({
            heading: head,
            directions: [item.route, item.serviceNote].filter(Boolean).join(' \u00b7 '),
            type: 'table',
            columns: tCols,
            rows: tRows,
          });
        }
        sections.push({
          heading: (stops.length && runs.length) ? ('Scenario ' + idx + ' Question') : head,
          type: 'questions',
          items: [{ prompt: promptTxt, choices: choiceTexts.length ? choiceTexts : undefined, writeLines: 2 }],
        });
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      } else if (act === 'life_kitchen') {
        if (item.task === 'sequence' && Array.isArray(item.steps)) {
          sections.push({
            heading: head,
            directions: [item.scenario, promptTxt].filter(Boolean).join(' \u2014 '),
            type: 'table',
            columns: ['Step Order', 'Action'],
            rows: item.steps.map(function (_, si) { return [(si + 1) + '.', '']; }),
          });
          var bankSteps = Array.isArray(item.printBankSteps) ? item.printBankSteps : paperMixedSteps(item.steps);
          sections.push({
            heading: 'Scenario ' + idx + ' Steps to Order',
            type: 'checklist',
            items: bankSteps.map(function (st, si) {
              return String.fromCharCode(65 + (si % 26)) + '. ' + (st.text || st);
            }),
          });
          keyEntries.push('Scenario ' + idx + ': ' + item.steps.map(function (st, si) { return (si + 1) + '. ' + (st.text || st); }).join(' \u2192 '));
        } else {
          sections.push({
            heading: head,
            directions: item.scenario || '',
            type: 'questions',
            items: [{ prompt: promptTxt, choices: choiceTexts.length ? choiceTexts : undefined, writeLines: 2 }],
          });
          keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
        }
      } else if (act === 'life_laundry') {
        if (item.task === 'setting') {
          var g = item.garment || {};
          var tagLine = g.name
            ? ('Garment care tag: ' + g.name + (g.color ? ' (' + g.color + ')' : '') + (Array.isArray(g.badges) && g.badges.length ? ' [' + g.badges.join(' | ') + ']' : ''))
            : '';
          sections.push({
            heading: head,
            directions: tagLine,
            type: 'questions',
            items: [{ prompt: promptTxt, choices: choiceTexts.length ? choiceTexts : undefined, writeLines: 2 }],
          });
          keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
        } else {
          var baskets = Array.isArray(item.baskets) ? item.baskets : [];
          var garments = Array.isArray(item.garments) ? item.garments : [];
          var basketMap = Object.create(null);
          baskets.forEach(function (b) { basketMap[b.id] = b.label; });
          var ansParts = [];
          var lCols = ['Garment & Care Tags'].concat(baskets.map(function (b) { return b.label; }));
          var lRows = garments.map(function (gm) {
            var tagTxt = Array.isArray(gm.badges) && gm.badges.length ? ' (' + gm.badges.join(', ') + ')' : '';
            ansParts.push(gm.name + ' \u2192 ' + (basketMap[gm.basket] || gm.basket));
            return [gm.name + (gm.color ? ' \u2014 ' + gm.color : '') + tagTxt].concat(baskets.map(function () { return '\u2610'; }));
          });
          sections.push({
            heading: head,
            directions: promptTxt,
            type: 'table',
            columns: lCols,
            rows: lRows,
          });
          keyEntries.push('Scenario ' + idx + ': ' + ansParts.join('; ') + '.');
        }
      } else if (act === 'life_signs') {
        sections.push({
          heading: head,
          directions: item.location ? ('Location: ' + item.location) : '',
          type: 'boxes',
          columns: 1,
          items: [{ title: item.signTitle || 'SIGN', detail: item.signSub || '' }],
        });
        sections.push({
          heading: 'Scenario ' + idx + ' Action',
          type: 'questions',
          items: [{ prompt: promptTxt, choices: choiceTexts.length ? choiceTexts : undefined, writeLines: 2 }],
        });
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      } else if (act === 'life_calendar') {
        var dEvs = Array.isArray(item.events) ? item.events : [];
        var dDir = [item.view === 'month' ? 'Monthly Calendar' : 'Weekly Calendar', item.periodLabel, item.serviceNote, item.scenario].filter(Boolean).join(' \u00b7 ');
        if (dEvs.length) {
          sections.push({
            heading: head,
            directions: dDir,
            type: 'table',
            columns: ['Date / Day', 'Time', 'Event', 'Details'],
            rows: dEvs.map(function (ev) { return [ev.day || '', ev.time || '', ev.title || '', ev.note || '']; }),
          });
        }
        sections.push({
          heading: dEvs.length ? ('Scenario ' + idx + ' Question') : head,
          directions: dEvs.length ? '' : dDir,
          type: 'questions',
          items: [{ prompt: promptTxt, choices: choiceTexts.length ? choiceTexts : undefined, writeLines: 2 }],
        });
        keyEntries.push('Scenario ' + idx + ': ' + choiceLabelFor(item.choices, item.targetId || item.target) + '.');
      }
    });

    if (!sections.length) return null;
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
    var lsDocxLangs = (cfg && Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length)
      ? cfg.homeLanguages.slice()
      : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []);
    var lsDocxGloss = lsIsCheckDocx ? {} : ((cfg && cfg.bilingualGlossary && typeof cfg.bilingualGlossary === 'object') ? cfg.bilingualGlossary : parseGlossaryText(state && state.glossaryText));
    var subBase = 'Functional Life Skills & Transition Handout';
    return {
      title: prep.title,
      subtitle: opts.formBadge ? (subBase + ' \u2014 ' + opts.formBadge) : subBase,
      kind: prep.activity || 'life-skills',
      mode: lsDocxMode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      homeLanguages: lsDocxLangs,
      bilingualGlossary: Object.keys(lsDocxGloss).length ? lsDocxGloss : undefined,
      workedExamples: lsExRows.length ? lsExRows : undefined,
      bilingual: opts.bilingual,
      sections: sections,
      answerKey: keyEntries.length ? [{ heading: 'Scenario Answers' + (opts.formBadge ? ' (' + opts.formBadge + ')' : ''), lines: keyEntries }] : [],
      answerKeyOn: opts.answerKey,
      selfReflection: opts.selfReflection,
    };
  }

  function downloadLifeSkillsWorksheetHtml() {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) {
      announce('Build a life skills packet first to download a printable worksheet.');
      return false;
    }
    var html = buildPrintableLifeSkillsHtml(builtCfg);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'life-skills');
    var fname = slugBase + '-worksheet.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadLifeSkillsDocx() {
    if (!built || !builtCfg) buildNow();
    var payload = buildLifeSkillsDocxPayload(builtCfg);
    if (!payload) {
      announce('Build a life skills packet first to download a Word handout.');
      return Promise.resolve(false);
    }
    var btn = $('download-docx');
    if (btn) btn.disabled = true;
    announce('Preparing Word handout (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        announce('Could not load the Word handout builder. Load the page again.');
        return false;
      }
      var res = docxLib.buildGeneralHandoutDocx(payload, buildLifeSkillsDocxOptions(builtCfg));
      if (docxLib.downloadDocx(res, window, document)) {
        announce('Downloaded ' + res.filename + '.');
        return true;
      }
      announce('This browser could not save the Word file.');
      return false;
    }).catch(function () {
      announce('Could not create the Word handout.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function downloadLifeSkillsDiScript() {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) return false;
    var mode = (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice';
    if (mode === 'probe' || mode === 'check') {
      announce('Teacher DI scripts are available in Practice mode only.');
      return false;
    }
    if (!window.AlloPacketHandoff || typeof window.AlloPacketHandoff.buildLifeSkillsMathDiScriptHtml !== 'function') {
      announce('Teacher DI script builder did not load.');
      return false;
    }
    var html = window.AlloPacketHandoff.buildLifeSkillsMathDiScriptHtml(builtCfg);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'life-skills');
    var fname = slugBase + '-teacher-di-script.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadLifeSkillsClassroomBundle() {
    if (!built || !builtCfg || builtCfg.allowReadAloudInCheck !== readAloudForBuild()) buildNow();
    if (!built || !built.html || !builtCfg) {
      announce('Build a life skills packet first to download a classroom bundle.');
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
        var studentHtml = buildPrintableLifeSkillsHtml(builtCfg, { answerKey: false });
        var teacherHtml = buildPrintableLifeSkillsHtml(builtCfg, { answerKey: true });
        var lsOpts = getLifeSkillsPrintOpts(builtCfg);
        var bundleFiles = [
          { name: '01-Interactive-Packet.html', role: 'Student digital', note: 'Offline interactive life skills packet (open in any browser)' },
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
        var lsModeNow = (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice';
        if (lsModeNow !== 'probe' && lsModeNow !== 'check' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildLifeSkillsMathDiScriptHtml === 'function') {
          var lsDiHtml = window.AlloPacketHandoff.buildLifeSkillsMathDiScriptHtml(builtCfg);
          if (lsDiHtml) {
            zip.add('05-Teacher-DI-Script.html', enc.encode(lsDiHtml));
            bundleFiles.push({ name: '05-Teacher-DI-Script.html', role: 'Teacher script', note: 'Printable Teacher Direct Instruction script (Practice mode)' });
          }
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: (builtCfg && builtCfg.title) || (state && state.title) || 'Life Skills Packet',
            maker: 'Functional Life Skills & Transition Maker',
            mode: (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice',
            fontFamily: lsOpts && lsOpts.font ? lsOpts.font.docx : '',
            pageSize: lsOpts ? lsOpts.pageSize : 'letter',
            homeLanguages: (builtCfg && builtCfg.homeLanguages) || (state && state.homeLanguages),
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var slugBase = (built.plain ? built.plain.replace(/\.html$/i, '') : 'life-skills');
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
      var payload = buildLifeSkillsDocxPayload(builtCfg);
      var docxOpts = Object.assign(buildLifeSkillsDocxOptions(builtCfg), { filename: '04-Worksheet-Editable.docx' });
      var docxRes = payload ? docxLib.buildGeneralHandoutDocx(payload, docxOpts) : null;
      return finishBundle(docxRes ? { name: '04-Worksheet-Editable.docx', bytes: docxRes.bytes } : null);
    }).catch(function () {
      return finishBundle(null);
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  window.AlloLifeSkillsPrint = {
    getPrintOpts: getLifeSkillsPrintOpts,
    prepareData: prepareLifeSkillsPrintData,
    buildPrintableHtml: buildPrintableLifeSkillsHtml,
    buildDocxPayload: buildLifeSkillsDocxPayload,
    buildDocxOptions: buildLifeSkillsDocxOptions,
    downloadWorksheetHtml: downloadLifeSkillsWorksheetHtml,
    downloadClassroomBundle: downloadLifeSkillsClassroomBundle
  };

  function buildNow() {
    if ((state.mode !== 'probe' || readAloudForBuild() !== false) && !(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.life_skills) && !readAloudLoadTried) {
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
      var result = builder.buildLifeSkillsPacket(Object.assign({}, cfg, {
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
          return built && built.html ? { name: built.name || 'life-skills-packet.html', bytes: built.html } : null;
        });
        if (plBtn) plBtn.hidden = false;
      }
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        var readyMode = result.mode === 'probe'
          ? 'Check'
          : (cfg.adaptiveScaffold ? 'Practice \u00b7 Adaptive hints' : 'Practice');
        window.AlloPacketHandoff.renderReadinessBar(actionsRow, {
          bytes: result.bytes,
          homeLanguages: cfg.homeLanguages,
          stationMode: !!cfg.stationMode,
          qrSealed: !!cfg.qrPublicKey,
          extra: result.itemCount + (result.itemCount === 1 ? ' item' : ' items') + ' \u00b7 ' + readyMode,
        });
      }

      var actTitle = result.activity === 'mixed'
        ? 'Community Transition Mix'
        : (builder.ADAPTERS[result.activity] ? builder.ADAPTERS[result.activity].title : result.activity);
      var modeLabel = result.mode === 'probe' ? 'Check mode (one try)' : 'Practice mode (feedback and retry)';
      setText('summary-facts', result.name + ' (' + fileSize(result.bytes) + ') \u2014 ' + actTitle + ', ' + result.itemCount + ' items, ' + modeLabel + '.');
      sizeWarning(result.bytes);
      setText('making-said', 'The file is ready: ' + result.name);

      var rows = $('summary-rows');
      rows.textContent = '';
      var addRow = function (k, v) {
        rows.appendChild(el('dt', '', k));
        rows.appendChild(el('dd', '', v));
      };
      addRow('Domain', actTitle);
      addRow('Scenarios', String(result.itemCount));
      addRow('Mode', modeLabel);
      if (result.mode === 'probe') addRow('Read aloud (Check)', readAloudSummary(cfg));
      if (result.mode !== 'probe') addRow('Adaptive scaffolding', cfg.adaptiveScaffold ? 'On (hint card, reinforcement, Stretch Challenge)' : 'Off');
      addRow('File size', fileSize(result.bytes));
      addRow('Home languages', cfg.homeLanguages.length ? cfg.homeLanguages.join(', ') : 'English only');
      addRow('Station Mode', cfg.stationMode ? 'On (shared-device reset + QR deck)' : 'Off');
      addRow('Sealed QR', cfg.qrPublicKey ? 'Enabled' : 'Off');
      addRow('Network access', 'None (connect-src none)');
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
        window.AlloPacketHandoff.mountSummaryCopyButton(rows, {
          id: 'ls-copy-summary',
          announce: announce,
          getText: function () {
            var langs = Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages.join(', ').toUpperCase() : 'English only';
            var lines = [
              'AlloFlow Life Skills & Community Transition \u2014 ' + (cfg.title || actTitle || 'Life Skills'),
              'Domain: ' + actTitle + ' (' + result.itemCount + (result.itemCount === 1 ? ' scenario' : ' scenarios') + ') \u00b7 ' + modeLabel,
            ];
            if (result.mode === 'probe') {
              lines.push('Read aloud (Check): ' + readAloudSummary(cfg));
              lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
            } else {
              lines.push('Adaptive scaffolding: ' + (cfg.adaptiveScaffold ? 'On (hint card, reinforcement, Stretch Challenge)' : 'Off'));
              lines.push('Practice scaffolds: optional worked-example toggle and step-by-step hints available.');
            }
            lines.push('File: ' + (result.name || 'life-skills-packet.html') + ' (' + fileSize(result.bytes) + ')');
            var glossN = result.mode !== 'probe' && cfg && cfg.bilingualGlossary ? Object.keys(cfg.bilingualGlossary).length : 0;
            lines.push('Home languages: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Station Mode: ' + (cfg.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (cfg.qrPublicKey ? 'Enabled' : 'Off'));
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
      announce('Built ' + result.name + ' (' + fileSize(result.bytes) + ').');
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
        var fname = builder.fileName(built.lesson.title, built.mode, who);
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
        if (typeof h.focus === 'function') h.focus();
        scrollIntoViewRespectingMotion(h, { behavior: 'smooth', block: 'nearest' });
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
    $('reopen-note').focus();
  }

  function applyReopened(res) {
    state.starterId = '';
    state.activity = res.activity;
    state.mode = res.mode || 'practice';
    state.title = res.title || state.title;
    state.adaptiveScaffold = !!res.adaptiveScaffold;
    state.form = res.form || 'Form A';
    state.timeLimitMin = res.timeLimitS ? String(Math.round(res.timeLimitS / 60)) : '';
    state.allowReadAloudInCheck = res.allowReadAloudInCheck !== false;
    state.readSignsAloudInCheck = res.readSignsAloudInCheck === true;
    state.homeLanguages = Array.isArray(res.homeLanguages) ? res.homeLanguages.slice() : [];
    state.glossaryText = formatGlossaryText(res.bilingualGlossary || {});
    state.stationMode = !!res.stationMode;
    state.qrPublicKey = typeof res.qrPublicKey === 'string' ? res.qrPublicKey : '';
    state.teacherCode = '';
    if (res.activity === 'mixed' && Array.isArray(res.blocks)) {
      state.mixedDomains = res.blocks.map(function (b) { return b.activity; });
    } else if (Array.isArray(res.items) && res.items.length) {
      state.itemsByActivity[res.activity] = builder.formatItemsText(res.activity, res.items);
    }
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    remember();
    gotoStep(2, false);
  }

  var reopenPending = null;

  function handleReopenBytes(bytes, fileName) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = builder.readLifeSkillsPacket(u8, verifyCore);
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(u8, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-life-skills.html') ? owner : res.page;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && targetPage.href !== 'packets-life-skills.html') {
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
    if ((res.allowReadAloudInCheck === undefined || res.readSignsAloudInCheck === undefined) && verifyCore && typeof verifyCore.readParts === 'function') {
      try {
        // The file wins over the default. A check made with Read aloud off opens with it off (a signs check is
        // off by default anyway, so that one tells nothing about the other activities). Signs are read aloud
        // again only if the file was labeled as a read-aloud accommodation and has signs in it.
        var rParts = verifyCore.readParts(u8);
        var rLesson = rParts && rParts.lesson;
        var rProbe = !!(rLesson && rLesson.mode === 'probe');
        var rBlocks = rLesson && Array.isArray(rLesson.blocks) ? rLesson.blocks : [];
        var rSigns = rBlocks.some(function (b) { return b && b.activity === 'life_signs'; });
        var rSignsOnly = rSigns && rBlocks.every(function (b) { return b && b.activity === 'life_signs'; });
        var rMarked = !!(rProbe && rLesson.check && rLesson.check.readAloudAccommodation === true);
        res.readSignsAloudInCheck = rMarked && rSigns;
        res.allowReadAloudInCheck = rMarked || rSignsOnly || !(rProbe && rLesson.readAloud === false);
      } catch (_) {}
    }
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

  function applyFollowupDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'life_skills') return false;
    var act = String(draft.activity || '').trim();
    var st = (draft.starterId && builder.findStarter(draft.starterId))
      || (act && builder.defaultStarterFor(act))
      || builder.STARTER_SETS[0];
    if (st) applyStarter(st);
    state.mode = 'practice';
    if (typeof draft.title === 'string' && draft.title.trim()) state.title = draft.title.replace(/\s+/g, ' ').trim().slice(0, 80);
    var handoff = window.AlloPacketHandoff;
    var codes = (handoff && typeof handoff.cleanStudentCodes === 'function') ? handoff.cleanStudentCodes(draft.studentCodes) : [];
    if (codes.length && $('f-batch-names')) {
      $('f-batch-names').value = codes.join('\n');
      drawBatch();
    }
    var notes = [];
    if (codes.length) notes.push('Students (' + codes.length + ' pre-filled in batch list): ' + codes.join(', ') + '.');
    if (Array.isArray(draft.missedItems) && draft.missedItems.length) notes.push('Scenarios to revisit: ' + draft.missedItems.slice(0, 8).join(', ') + '.');
    remember();
    gotoStep(2, false);
    showReopenNote('Follow-up practice ready: ' + (state.title || 'Life Skills & Transition') + '.', notes, null);
    return true;
  }

  function applyHashRoute() {
    var h = window.location ? String(window.location.hash || '') : '';
    if (!h || h.charAt(0) !== '#' || h.indexOf('=') < 0) return false;
    var params = Object.create(null);
    h.slice(1).split('&').forEach(function (pair) {
      var at = pair.indexOf('=');
      if (at < 1) return;
      var k = pair.slice(0, at).trim().toLowerCase();
      var v = pair.slice(at + 1).trim();
      try { v = decodeURIComponent(v); } catch (_) {}
      if (k) params[k] = v;
    });
    var wantScriptOnly = (params.script === '1' || params.script === 'true') && !params.activity && !params.starter;
    if (!params.activity && !params.starter && !wantScriptOnly) return false;
    var chosen = (params.starter && builder.findStarter(params.starter))
      || (params.activity && (params.activity === 'mixed' ? builder.findStarter('ls_community_mix') : builder.defaultStarterFor(params.activity)))
      || (wantScriptOnly && Array.isArray(builder.STARTER_SETS) && builder.STARTER_SETS.length ? builder.STARTER_SETS[0] : null)
      || null;
    if (!chosen) return false;
    applyStarter(chosen);
    state.mode = 'practice';
    remember();
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    if (params.script === '1') {
      gotoStep(3, false);
      if ($('paper-ls-fold')) $('paper-ls-fold').open = true;
      showReopenNote('Loaded "' + (state.title || chosen.title) + '" in Practice mode. Your Teacher DI script is ready under Print paper transition worksheet.', [], null);
    } else {
      gotoStep(2, false);
      showReopenNote('Loaded "' + (state.title || chosen.title) + '" in Practice mode.', [], null);
    }
    return true;
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) { applyHashRoute(); return; }
    var h = window.location ? window.location.hash : '';
    if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (!applyFollowupDraft(draft)) showReopenNote('The follow-up draft is not here any more. Choose a life skills set below.', [], null);
      }, function () {});
      return;
    }
    if (typeof handoff.take !== 'function' || h !== (handoff.HASH || '#open-file')) {
      applyHashRoute();
      return;
    }
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.take().then(function (file) {
      if (file && file.bytes) handleReopenBytes(file.bytes, file.name);
    }, function () {});
  }

  function wireEvents() {
    var filters = document.querySelectorAll('#domain-filters button[data-domain]');
    for (var fi = 0; fi < filters.length; fi++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          activeFilter = btn.getAttribute('data-domain') || 'all';
          for (var j = 0; j < filters.length; j++) {
            filters[j].setAttribute('aria-pressed', filters[j] === btn ? 'true' : 'false');
          }
          drawStarters();
          announce('Filtered life skills sets: ' + (btn.textContent || activeFilter) + '.');
        });
      })(filters[fi]);
    }

    var actRadios = document.querySelectorAll('input[name="activity"]');
    for (var ai = 0; ai < actRadios.length; ai++) {
      actRadios[ai].addEventListener('change', function (e) {
        var prevTitle = String(state.title || '').trim();
        var wasDefault = !prevTitle || builder.STARTER_SETS.some(function (s) { return s.title === prevTitle; });
        state.activity = e.target.value;
        var defStarter = state.activity === 'mixed' ? builder.findStarter('ls_community_mix') : builder.defaultStarterFor(state.activity);
        state.starterId = defStarter ? defStarter.id : '';
        if (defStarter && wasDefault) state.title = defStarter.title;
        remember();
        drawStep1();
        var domName = state.activity === 'mixed' ? 'Mixed Domains' : (builder.ADAPTERS[state.activity] ? builder.ADAPTERS[state.activity].title : state.activity);
        announce('Selected domain: ' + domName + '.');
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

    $('f-adaptive').addEventListener('change', function (e) { state.adaptiveScaffold = !!e.target.checked; remember(); });
    $('f-check-form').addEventListener('input', function (e) { state.form = e.target.value; remember(); });
    $('f-check-time').addEventListener('input', function (e) { state.timeLimitMin = e.target.value; remember(); });
    $('f-check-code').addEventListener('input', function (e) { state.teacherCode = e.target.value; });
    if ($('f-check-read-aloud')) {
      $('f-check-read-aloud').addEventListener('change', function (e) {
        if (signsOnly()) state.readSignsAloudInCheck = !!e.target.checked;
        else state.allowReadAloudInCheck = !!e.target.checked;
        remember();
        drawReadAloudOption();
      });
    }
    if ($('f-check-read-signs')) {
      $('f-check-read-signs').addEventListener('change', function (e) {
        state.readSignsAloudInCheck = !!e.target.checked;
        remember();
      });
    }

    $('f-items').addEventListener('input', function (e) {
      state.itemsByActivity[state.activity] = e.target.value;
      remember();
      updateParseNote();
    });
    $('btn-load-sample').addEventListener('click', function () {
      var st = builder.findStarter(state.starterId) || builder.defaultStarterFor(state.activity);
      if (st && Array.isArray(st.items)) {
        state.itemsByActivity[state.activity] = builder.formatItemsText(state.activity, st.items);
        remember();
        drawStep2();
        announce('Restored starter scenarios.');
      }
    });

    var mixBoxes = document.querySelectorAll('#mixed-domains input[type="checkbox"]');
    for (var mx = 0; mx < mixBoxes.length; mx++) {
      mixBoxes[mx].addEventListener('change', function () {
        var picked = [];
        for (var k = 0; k < mixBoxes.length; k++) {
          if (mixBoxes[k].checked) picked.push(mixBoxes[k].value);
        }
        state.mixedDomains = picked;
        remember();
        updateParseNote();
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
    var domFilterHost = $('domain-filters');
    if (domFilterHost) {
      domFilterHost.addEventListener('keydown', function (ev) {
        var btns = domFilterHost.querySelectorAll('button');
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
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'Escape') {
        var note = $('reopen-note');
        if (note && !note.hidden) {
          ev.preventDefault();
          reopenPending = null;
          note.hidden = true;
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
          announce('Closed file notice.');
          return;
        }
        var fold = $('paper-ls-fold');
        if (fold && fold.open && document.activeElement && fold.contains(document.activeElement)) {
          ev.preventDefault();
          fold.open = false;
          var sum = fold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          announce('Collapsed printable transition worksheet section.');
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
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

    var paperFold = $('paper-ls-fold');
    if (paperFold) {
      paperFold.addEventListener('toggle', function () {
        var sheet = $('paper-ls-sheet');
        if (sheet) sheet.hidden = !(paperFold.open && sheet.getAttribute('data-ready') === '1');
      });
    }
    var paperKey = $('f-paper-ls-key');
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
    var paperBtn = $('print-paper-ls');
    if (paperBtn) {
      paperBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var sheet = $('paper-ls-sheet');
        if (!sheet || sheet.getAttribute('data-ready') !== '1') return;
        if (paperFold) paperFold.open = true;
        sheet.hidden = false;
        announce('Opening print dialog for the paper transition worksheet.');
        try { window.print(); } catch (_) {}
      });
    }
    var wsBtn = $('download-worksheet');
    if (wsBtn) {
      wsBtn.addEventListener('click', function () { downloadLifeSkillsWorksheetHtml(); });
    }
    var docxBtn = $('download-docx');
    if (docxBtn) {
      docxBtn.addEventListener('click', function () { downloadLifeSkillsDocx(); });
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
          blocks: cfg.blocks,
          homeLanguages: Array.isArray(cfg.homeLanguages) ? cfg.homeLanguages.slice() : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []),
        };
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openLifeSkillsDiScript === 'function') {
          window.AlloPacketPrintCards.openLifeSkillsDiScript(st);
          return;
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.ensurePrintCards === 'function') {
          window.AlloPacketHandoff.ensurePrintCards(document, window).then(function (pc) {
            if (pc && typeof pc.openLifeSkillsDiScript === 'function') pc.openLifeSkillsDiScript(st);
            else downloadLifeSkillsDiScript();
          }).catch(function () { downloadLifeSkillsDiScript(); });
        } else {
          downloadLifeSkillsDiScript();
        }
      });
    }
    var diBtn = $('download-di-script');
    if (diBtn) {
      diBtn.addEventListener('click', function () { downloadLifeSkillsDiScript(); });
    }
    var bundleBtn = $('download-bundle');
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () { downloadLifeSkillsClassroomBundle(); });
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
    builder = window.AlloPacketLifeSkills || null;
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
      editor: 'life-skills', initial: defaultState(), get: function () { return state; },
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
    if ($('f-ws-form')) $('f-ws-form').value = wsNormalizeForm(state.wsForm);
    if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state.wsPageSize);
    if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
    drawBilingualPills();
    ensureSrStatus();
    mountCvdPaletteToggle();
    wireEvents();
    window.addEventListener('pagehide', resetPreview);
    gotoStep(1, false);
    checkHandoff();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
