// Educator maker controller for packets-playlist.html (Multi-Activity Unit Playlists / Arc Builder).
// Everything runs in this browser tab. Zero network, zero cookies, zero markup strings.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-playlist/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  function studioHelpers() { return window.AlloPacketStudioHelpers || null; }
  function safeLocalStorage() {
    var h = studioHelpers();
    if (h && typeof h.safeLocalStorage === 'function') return h.safeLocalStorage(window);
    try { return window.localStorage || null; } catch (_) { return null; }
  }
  function safeJsonParse(raw) {
    var h = studioHelpers();
    if (h && typeof h.safeJsonParse === 'function') return h.safeJsonParse(raw);
    try {
      var text = String(raw == null ? '' : raw);
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) { return null; }
  }
  function isFileWithinLimit(f, maxBytes) {
    var h = studioHelpers();
    if (h && typeof h.isFileWithinLimit === 'function') return h.isFileWithinLimit(f, maxBytes);
    return !!(f && typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= maxBytes);
  }
  function copyTextSafe(text, onOk, onFail) {
    var h = studioHelpers();
    if (h && typeof h.copyTextSafe === 'function') {
      h.copyTextSafe(text, document, window, { onOk: onOk, onFail: onFail });
      return;
    }
    var runFb = function () {
      var ok = false;
      try {
        if (document.body && typeof document.execCommand === 'function') {
          var prev = document.activeElement;
          var ta = document.createElement('textarea');
          ta.value = String(text == null ? '' : text); ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          document.body.appendChild(ta);
          try { ta.focus(); ta.select(); ok = !!document.execCommand('copy'); }
          finally {
            if (ta.parentNode) ta.parentNode.removeChild(ta);
            if (prev && typeof prev.focus === 'function') { try { prev.focus({ preventScroll: true }); } catch (_) { try { prev.focus(); } catch (__) {} } }
          }
        }
      } catch (_) { ok = false; }
      if (ok) { if (typeof onOk === 'function') onOk(); } else if (typeof onFail === 'function') onFail();
    };
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(String(text == null ? '' : text)).then(function () { if (typeof onOk === 'function') onOk(); }, runFb);
        return;
      }
    } catch (_) {}
    runFb();
  }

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

  function ensureSrStatus() {
    var node = $('pl-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'pl-sr-status';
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

  function applyCvdPalette(on) {
    var active = !!on;
    if (typeof document !== 'undefined' && document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('pl-cvd-toggle');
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
    if (built) drawPaperSheet(built);
    announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('pl-cvd-toggle') || typeof document === 'undefined') return $('pl-cvd-toggle');
    var host = ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'pl-cvd-toggle';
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

  function stageEntryFromCatalog(stageId) {
    var cat = builder.stageById(stageId);
    if (!cat) return null;
    return {
      stageId: cat.id,
      source: cat.source,
      activity: cat.activity,
      starterId: cat.starterId,
      unitId: cat.source === 'mathSecondary' ? (cat.starterId || '') : undefined,
      domain: cat.domain,
      label: cat.label,
      summary: cat.summary || '',
      maxItems: cat.defaultMaxItems || 0,
    };
  }

  var SECONDARY_MATH_STRAND_META = {
    rational: { label: 'Rational Numbers & Integers', activity: 'math_sec_rational' },
    algebra: { label: 'Proportions & Algebra', activity: 'math_sec_algebra' },
    geometry: { label: 'Linear, Geometry & Data', activity: 'math_sec_geometry' },
  };
  var SECONDARY_MATH_ZONE_LABELS = { 1: 'Bridge', 2: 'Builder', 3: 'Stretch' };
  var SECONDARY_MATH_UNITS_FALLBACK = [
    { id: 'ms_rat_u1', strand: 'rational', zone: 1, title: 'Signed Integer Sums & Differences on an Open Number Line' },
    { id: 'ms_rat_u2', strand: 'rational', zone: 1, title: 'Integer Multiplication & Division Sign Rules' },
    { id: 'ms_rat_u3', strand: 'rational', zone: 1, title: 'Fraction, Decimal & Percent Equivalence Table' },
    { id: 'ms_rat_u4', strand: 'rational', zone: 2, title: 'Adding & Subtracting Unlike & Mixed Rational Numbers' },
    { id: 'ms_rat_u5', strand: 'rational', zone: 2, title: 'Multiplying & Dividing Signed Fractions & Decimals' },
    { id: 'ms_rat_u6', strand: 'rational', zone: 2, title: 'Step-by-Step Order of Operations Evaluator' },
    { id: 'ms_rat_u7', strand: 'rational', zone: 2, title: 'Benchmark Percents & Percent of a Number' },
    { id: 'ms_rat_u8', strand: 'rational', zone: 3, title: 'Multi-Step Discounts, Sales Tax & Percent Change' },
    { id: 'ms_alg_u1', strand: 'algebra', zone: 1, title: 'Unit Rates & Interactive Ratio Table / Double Number Line' },
    { id: 'ms_alg_u2', strand: 'algebra', zone: 1, title: 'Proportional Graphs & Constant of Proportionality (k = y/x)' },
    { id: 'ms_alg_u3', strand: 'algebra', zone: 1, title: 'Evaluating Expressions & Combining Like Terms' },
    { id: 'ms_alg_u4', strand: 'algebra', zone: 2, title: 'Distributive Property with Interactive Area-Model Box' },
    { id: 'ms_alg_u5', strand: 'algebra', zone: 2, title: 'Line-by-Line 1- & 2-Step Equation Solver' },
    { id: 'ms_alg_u6', strand: 'algebra', zone: 3, title: 'Variables on Both Sides & Distributive Equations' },
    { id: 'ms_alg_u7', strand: 'algebra', zone: 3, title: 'Linear Inequalities with Open/Closed Ray Plotter' },
    { id: 'ms_alg_u8', strand: 'algebra', zone: 3, title: 'Literal Equations & Systems by Substitution Preview' },
    { id: 'ms_geo_u1', strand: 'geometry', zone: 1, title: 'Coordinate Plane Plotting & Grid Distance' },
    { id: 'ms_geo_u2', strand: 'geometry', zone: 2, title: 'Interactive Rise/Run Slope Triangle (m = \u0394y/\u0394x)' },
    { id: 'ms_geo_u3', strand: 'geometry', zone: 2, title: 'Slope-Intercept (y = mx + b) Table, Graph & Equation' },
    { id: 'ms_geo_u4', strand: 'geometry', zone: 1, title: 'Angle Relationships (Complementary, Supplementary & Triangles)' },
    { id: 'ms_geo_u5', strand: 'geometry', zone: 2, title: 'Composite 2D Area, Perimeter & Circles' },
    { id: 'ms_geo_u6', strand: 'geometry', zone: 2, title: '3D Prism & Cylinder Volume and Surface Area' },
    { id: 'ms_geo_u7', strand: 'geometry', zone: 3, title: 'Pythagorean Theorem Visual Right-Triangle Solver' },
    { id: 'ms_geo_u8', strand: 'geometry', zone: 3, title: 'Interactive Dot-Plot & Box-Plot (Mean, Median, IQR & Outliers)' },
  ];

  function secondaryMathUnitsCatalog() {
    if (window.AlloPacketMathSecondary && Array.isArray(window.AlloPacketMathSecondary.UNITS) && window.AlloPacketMathSecondary.UNITS.length) {
      return window.AlloPacketMathSecondary.UNITS;
    }
    return SECONDARY_MATH_UNITS_FALLBACK;
  }

  function findSecondaryMathUnit(unitId) {
    var list = secondaryMathUnitsCatalog();
    var key = String(unitId || '').trim();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === key) return list[i];
    }
    return list[0] || null;
  }

  function appendMathPreviewText(host, text) {
    var raw = String(text || '').trim();
    if (!raw || !host) return;
    var mr = window.AlloPacketMathRender || null;
    if (mr && typeof mr.renderMathNodes === 'function') {
      try {
        host.appendChild(mr.renderMathNodes(document, raw, { plainFractions: false }));
        return;
      } catch (_) {}
    }
    host.appendChild(document.createTextNode(raw));
  }

  function renderSecondaryUnitPreview(host, unit, isCheck) {
    if (!host) return;
    host.textContent = '';
    if (!unit) { host.hidden = true; return; }
    var strandInfo = SECONDARY_MATH_STRAND_META[unit.strand] || { label: 'Secondary Math' };
    var zoneLabel = SECONDARY_MATH_ZONE_LABELS[unit.zone] || ('Zone ' + (unit.zone || 1));
    var items = Array.isArray(unit.items) ? unit.items : [];
    var metaLine = el('p', 'hint stage-summary', strandInfo.label + ' \u00b7 ' + zoneLabel + ' track' + (items.length ? (' \u00b7 ' + items.length + ' interactive items') : ' \u00b7 Interactive 3-stage rescue'));
    metaLine.setAttribute('data-sec-preview-meta', unit.id);
    host.appendChild(metaLine);
    if (items.length && items[0] && items[0].prompt) {
      var sampleP = el('p', 'hint stage-summary', '');
      sampleP.setAttribute('data-sec-preview-sample', unit.id);
      sampleP.appendChild(el('strong', '', 'Sample item: '));
      appendMathPreviewText(sampleP, items[0].prompt);
      host.appendChild(sampleP);
    }
    if (!isCheck && unit.workedModel && unit.workedModel.problem) {
      var modelP = el('p', 'hint stage-summary', '');
      modelP.setAttribute('data-sec-preview-model', unit.id);
      modelP.appendChild(el('strong', '', (unit.workedModel.heading || 'Worked model') + ': '));
      appendMathPreviewText(modelP, unit.workedModel.problem);
      host.appendChild(modelP);
    }
    host.hidden = false;
  }

  function stagesForArc(arc) {
    return (arc.stageIds || []).map(stageEntryFromCatalog).filter(Boolean);
  }

  function defaultState() {
    var arc = builder.STARTER_ARCS[0];
    return {
      arcId: arc.id,
      title: arc.title,
      stages: stagesForArc(arc),
      adaptiveScaffold: true,
      homeLanguages: [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
      wsFont: 'arial',
      wsPageSize: 'letter',
      cvdPalette: false,
    };
  }

  var drafts = null;
  var stageKeys = 'stageId source activity starterId domain label summary mode maxItems';

  // Carry only normalized lesson data. The source HTML and player scripts never enter a draft.
  function readActivity(text, activity) {
    var h = window.AlloPacketTeacherDrafts;
    h.check(!/<(?:script|iframe|object|embed|form)\b|(?:javascript|vbscript):|data:text\/html|#practice=|AFSK1\./i.test(text));
    var data = JSON.parse(text);
    h.checkData(data);
    h.check(h.exact(data, 'blocks images audio extraMeta') && Array.isArray(data.blocks) && data.blocks.length > 0
      && data.blocks.length <= 100 && h.object(data.images) && h.object(data.audio) && h.object(data.extraMeta));
    data.blocks.forEach(function (block) {
      h.check(h.exact(block, 'activity items') && typeof block.activity === 'string' && /^[a-z0-9_]+$/.test(block.activity)
        && !/^(?:playlist_roadmap|word_reading_cat|sound_check)$/.test(block.activity)
        && Array.isArray(block.items) && block.items.length > 0 && block.items.length <= 1000);
      block.items.forEach(function (item) { h.check(h.object(item) && !item.sealed); });
    });
    h.check(data.blocks[0].activity === activity);
    Object.keys(data.images).forEach(function (key) { h.checkMedia({ kind: 'picture', label: '', data: data.images[key] }); });
    Object.keys(data.audio).forEach(function (key) { h.checkMedia({ kind: 'recording', label: '', data: data.audio[key] }); });
    return data;
  }

  function setupPlaylistDraft() {
    var h = window.AlloPacketTeacherDrafts;
    if (!h) return;
    drafts = h.stateEditor({
      editor: 'playlist', initial: defaultState(), get: function () { return state; },
      note: 'After reopening, review each imported activity before making the student file.',
      capture: function (data, media) {
        data.stages = state.stages.map(function (st, i) {
          var row = h.pick(st, stageKeys);
          if (st.importedPacket || st.heldImport || !st.stageId) {
            var text = null;
            if (!media.local) {
              if (st.heldImport) text = st.pendingData;
              else text = JSON.stringify({
                blocks: st.blocks || [{ activity: st.activity, items: st.items }],
                images: st.images || {}, audio: st.audio || {}, extraMeta: st.extraMeta || {}
              });
            }
            row.ref = media.add('activity', 'Stage ' + (i + 1) + ' · ' + (st.label || st.activity), text);
          }
          return row;
        });
      },
      validate: function (data, media) {
        return data.stages.length <= builder.MAX_STAGES && data.stages.every(function (st) {
          if (!h.object(st) || typeof st.label !== 'string' || typeof st.activity !== 'string'
            || !Object.keys(st).every(function (k) { return k === 'ref' || stageKeys.split(' ').indexOf(k) >= 0; })) return false;
          if (!Object.prototype.hasOwnProperty.call(st, 'ref')) {
            var match = builder.stageById(st.stageId);
            return !!match && match.activity === st.activity;
          }
          var text = media.get(st.ref, 'activity');
          if (text) readActivity(text, st.activity);
          return true;
        });
      },
      apply: function (next, startup, media) {
        next.stages = next.stages.map(function (st) {
          var row = h.pick(st, stageKeys);
          if (Object.prototype.hasOwnProperty.call(st, 'ref')) {
            row.heldImport = true;
            row.pendingData = media.get(st.ref, 'activity');
          }
          return row;
        });
        state = next;
        if (startup) return;
        buildRun++;
        resetPreview();
        built = null;
        gotoStep(2, true);
      }
    });
    if (drafts) drafts.loadLocal();
  }

  function drawHeldStage(li, st, idx) {
    function replace(data) {
      if (state.stages[idx] !== st) return;
      state.stages[idx] = Object.assign({}, data, {
        importedPacket: true, label: st.label, maxItems: st.maxItems || 0
      });
      remember();
      drawStageList({ idx: idx, role: 'label' });
      setText('step-2-problem', '');
      announce('Stage ' + (idx + 1) + ' is ready.');
    }
    if (st.pendingData) {
      var details = el('details', 'stage-review');
      details.appendChild(el('summary', '', 'Review imported activity · inactive'));
      var part = readActivity(st.pendingData, st.activity);
      part.blocks.forEach(function (block) {
        details.appendChild(el('p', '', block.activity + ' · ' + block.items.length + ' items'));
        var list = el('ol');
        block.items.forEach(function (item) {
          list.appendChild(el('li', '', String(item.prompt || item.word || item.title || item.question || item.id || 'Activity item').slice(0, 500)));
        });
        details.appendChild(list);
      });
      var allow = el('button', 'btn btn-small', 'Use reviewed activity');
      allow.type = 'button';
      allow.addEventListener('click', function () {
        replace(Object.assign({}, window.AlloPacketTeacherDrafts.pick(st, stageKeys), part, { items: part.blocks[0].items }));
      });
      details.appendChild(allow);
      li.appendChild(details);
    } else {
      var label = el('label', '', 'Missing activity. Choose its original practice file for stage ' + (idx + 1) + '. ');
      var slot = el('input');
      slot.type = 'file';
      slot.accept = '.html,.htm,text/html';
      slot.addEventListener('change', function () {
        var file = slot.files && slot.files[0];
        if (!isFileWithinLimit(file, MAX_REOPEN_BYTES)) { setText('step-2-problem', 'Choose a practice file up to 60 MiB.'); return; }
        var reader = new FileReader();
        reader.onerror = function () { setText('step-2-problem', 'Could not read that activity. Try again.'); };
        reader.onload = function () {
          var result = builder.importPacketAsStage(new Uint8Array(reader.result), { verifyCore: verifyCore });
          if (!result.ok || result.stage.activity !== st.activity) {
            setText('step-2-problem', 'Choose a matching activity for this stage.'); return;
          }
          replace(result.stage);
        };
        reader.readAsArrayBuffer(file);
      });
      label.appendChild(slot);
      li.appendChild(label);
    }
  }

  function remember() {
    if (drafts) return drafts.saveLocal();
    try {
      var slimStages = (state.stages || []).map(function (st) {
        return {
          heldImport: !!(st.importedPacket || st.heldImport),
          stageId: st.stageId || '',
          source: st.source || '',
          activity: st.activity || '',
          starterId: st.starterId || '',
          unitId: st.unitId || undefined,
          domain: st.domain || '',
          label: st.label || '',
          summary: st.summary || '',
          mode: (st.mode === 'probe' || st.mode === 'check') ? st.mode : undefined,
          maxItems: st.maxItems != null ? st.maxItems : 0,
        };
      });
      var slim = Object.assign({}, state, {
        stages: slimStages,
      });
      var h = studioHelpers();
      if (h && typeof h.writeStorageItem === 'function') h.writeStorageItem(window, STORE_KEY, JSON.stringify(slim));
      else { var ls = safeLocalStorage(); if (ls) ls.setItem(STORE_KEY, JSON.stringify(slim)); }
    } catch (_) {}
  }

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var ls = safeLocalStorage();
      if (!ls || typeof ls.getItem !== 'function') return empty;
      var raw = ls.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = safeJsonParse(raw);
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
    if (udl.bilingualLang) base.homeLanguages = [udl.bilingualLang];
    return base;
  }

  function recall() {
    var base = defaultState();
    try {
      var ls = safeLocalStorage();
      var raw = ls && typeof ls.getItem === 'function' ? ls.getItem(STORE_KEY) : null;
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      if (typeof parsed.arcId === 'string') base.arcId = parsed.arcId;
      if (typeof parsed.title === 'string' && parsed.title.trim()) base.title = parsed.title;
      if (Array.isArray(parsed.stages) && parsed.stages.length >= builder.MIN_STAGES) {
        var cleanStages = parsed.stages.slice(0, builder.MAX_STAGES).filter(function (s) {
          return s && typeof s === 'object' && (s.stageId || s.activity);
        });
        if (cleanStages.length >= builder.MIN_STAGES) base.stages = cleanStages;
      }
      if (typeof parsed.adaptiveScaffold === 'boolean') base.adaptiveScaffold = parsed.adaptiveScaffold;
      if (Array.isArray(parsed.homeLanguages)) {
        base.homeLanguages = parsed.homeLanguages.filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c); });
      }
      if (typeof parsed.glossaryText === 'string') base.glossaryText = parsed.glossaryText;
      base.stationMode = !!parsed.stationMode;
      if (typeof parsed.qrPublicKey === 'string') base.qrPublicKey = parsed.qrPublicKey;
      if (typeof parsed.wsFont === 'string') base.wsFont = normalizePrintFont(parsed.wsFont);
      if (typeof parsed.wsPageSize === 'string') base.wsPageSize = normalizePageSize(parsed.wsPageSize);
      if (typeof parsed.cvdPalette === 'boolean') base.cvdPalette = parsed.cvdPalette;
    } catch (_) {}
    return base;
  }

  function applyArc(arc) {
    state.arcId = arc.id;
    state.title = arc.title;
    state.stages = stagesForArc(arc);
    state.adaptiveScaffold = arc.adaptiveScaffold !== false;
    remember();
    drawStep1();
    if (step === 2) drawStep2();
    announce('Loaded unit arc: ' + arc.name + '.');
  }

  function drawStep1() {
    var list = $('arc-list');
    if (!list) return;
    list.textContent = '';
    var arcs = typeof builder.allStarterArcs === 'function' ? builder.allStarterArcs() : builder.STARTER_ARCS;
    arcs.forEach(function (arc) {
      var card = el('button', 'arc-card');
      card.type = 'button';
      card.setAttribute('data-arc-id', arc.id);
      card.setAttribute('data-cvd-cue', String(arc.subject || 'unit').toLowerCase().replace(/[^a-z0-9]+/g, '-'));
      card.setAttribute('data-pl-arc-cue', String(arc.stageIds.length) + '-stages');
      card.setAttribute('aria-pressed', state.arcId === arc.id ? 'true' : 'false');
      var meta = el('span', 'arc-meta');
      meta.appendChild(el('span', 'arc-tag', '\u25C6 ' + arc.stageIds.length + ' stages'));
      var glossN = arc.suggestedGlossary && typeof arc.suggestedGlossary === 'object' ? Object.keys(arc.suggestedGlossary).length : 0;
      if (glossN > 0) {
        var gTag = el('span', 'arc-tag', glossN + '-term glossary');
        gTag.setAttribute('data-arc-glossary-cue', String(glossN));
        meta.appendChild(gTag);
      }
      meta.appendChild(el('span', '', arc.gradeBand + ' \u00b7 ' + arc.subject));
      card.appendChild(meta);
      card.appendChild(el('span', 'arc-name', arc.name));
      card.appendChild(el('span', 'arc-summary', arc.summary));
      card.addEventListener('click', function () { applyArc(arc); });
      list.appendChild(card);
    });
    setText('step-1-problem', '');
  }

  var stageFilterQuery = '';

  function foldStageFilterText(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (!s) return '';
    try {
      s = s.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC');
    } catch (_) {
      s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
    }
    return s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064a');
  }

  function mountStageFilterInput() {
    var sel = $('f-add-stage');
    if (!sel || !sel.parentNode || $('pl-stage-filter')) return;
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.id = 'pl-stage-filter';
    inp.maxLength = 50;
    inp.autocomplete = 'off';
    inp.placeholder = 'Filter ' + builder.STAGE_CATALOG.length + ' stages (e.g. circuits, civics, K-2, SEL) (press /)';
    inp.setAttribute('aria-label', 'Filter stage catalog by skill, subject, or grade band');
    inp.setAttribute('aria-keyshortcuts', '/');
    var clearBtn = el('button', 'btn btn-text btn-small', 'Clear filter');
    clearBtn.type = 'button';
    clearBtn.id = 'pl-stage-filter-clear';
    clearBtn.setAttribute('data-pl-filter-clear', '1');
    clearBtn.hidden = true;
    var note = el('span', 'hint', '');
    note.id = 'pl-stage-filter-count';
    note.setAttribute('role', 'status');
    note.hidden = true;
    inp.addEventListener('input', function () {
      stageFilterQuery = foldStageFilterText(inp.value);
      drawAddStageSelect();
    });
    inp.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape' && inp.value) {
        ev.preventDefault();
        inp.value = '';
        stageFilterQuery = '';
        drawAddStageSelect();
      }
    });
    clearBtn.addEventListener('click', function () {
      inp.value = '';
      stageFilterQuery = '';
      drawAddStageSelect();
      try { inp.focus(); } catch (_) {}
    });
    sel.parentNode.insertBefore(inp, sel);
    sel.parentNode.insertBefore(clearBtn, sel);
    sel.parentNode.insertBefore(note, sel);
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.key !== '/' || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = ev.target;
      var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (t && typeof t.closest === 'function' && t.closest('[role="dialog"]')) return;
      if (inp.disabled || inp.hidden || (inp.closest && inp.closest('[hidden]'))) return;
      ev.preventDefault();
      if (typeof inp.focus === 'function') inp.focus();
      if (typeof inp.select === 'function') inp.select();
    });
  }

  function drawAddStageSelect() {
    var sel = $('f-add-stage');
    if (!sel) return;
    mountStageFilterInput();
    var prev = sel.value;
    sel.textContent = '';
    var q = stageFilterQuery;
    var clearBtn = $('pl-stage-filter-clear');
    if (clearBtn) clearBtn.hidden = !q;
    var matched = builder.STAGE_CATALOG.filter(function (st) {
      if (!q) return true;
      var hay = foldStageFilterText([st.label, st.domain, st.gradeBand, st.summary, st.activity].join(' '));
      return hay.indexOf(q) >= 0;
    });
    var groups = Object.create(null);
    var order = [];
    matched.forEach(function (st) {
      var d = st.domain || 'Other';
      if (!groups[d]) { groups[d] = []; order.push(d); }
      groups[d].push(st);
    });
    order.forEach(function (domain) {
      var og = document.createElement('optgroup');
      og.label = domain;
      groups[domain].forEach(function (st) {
        var opt = document.createElement('option');
        opt.value = st.id;
        opt.textContent = st.label + ' (' + st.gradeBand + ')';
        og.appendChild(opt);
      });
      sel.appendChild(og);
    });
    var countNote = $('pl-stage-filter-count');
    if (countNote) {
      if (!q) {
        countNote.textContent = '';
        countNote.hidden = true;
      } else {
        countNote.textContent = matched.length
          ? ('Showing ' + matched.length + ' of ' + builder.STAGE_CATALOG.length + ' stages')
          : 'No matching stages. Clear the filter to see all ' + builder.STAGE_CATALOG.length + '.';
        countNote.hidden = false;
      }
    }
    var addBtn = $('btn-add-stage');
    if (addBtn) addBtn.disabled = !matched.length || (state && Array.isArray(state.stages) && state.stages.length >= builder.MAX_STAGES);
    if (prev && matched.some(function (st) { return st.id === prev; })) sel.value = prev;
  }

  function drawBilingualPills() {
    var box = $('bilingual-langs');
    if (!box) return;
    box.textContent = '';
    var langs = (bilingualMod && Array.isArray(bilingualMod.ALL_LANGUAGES) && bilingualMod.ALL_LANGUAGES)
      || (bilingualMod && Array.isArray(bilingualMod.SUPPORTED_LANGUAGES) && bilingualMod.SUPPORTED_LANGUAGES)
      || ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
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
        if (bilingualMod && typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, box, state.homeLanguages);
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', 'pill-name', pack.name + ' (' + pack.nativeName + ')'));
      box.appendChild(lbl);
    });
    if (bilingualMod && typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, box, state.homeLanguages);
  }

  function updateSupportsSummary() {
    var parts = [];
    parts.push(state.adaptiveScaffold ? 'Adaptive hints on' : 'Adaptive hints off');
    if (state.homeLanguages.length) parts.push('Languages: ' + state.homeLanguages.join(', '));
    var glossCount = Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push(glossCount + (glossCount === 1 ? ' glossary term' : ' glossary terms'));
    if (state.stationMode) parts.push('Station Mode');
    if (state.qrPublicKey && state.qrPublicKey.trim()) parts.push('Sealed QR');
    setText('supports-now', parts.join(' \u00b7 '));
  }

  function syncArcGlossaryButton() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.mountStarterGlossaryButton !== 'function' || !$('f-glossary')) return;
    handoff.mountStarterGlossaryButton($('f-glossary'), {
      buttonId: 'pl-load-arc-glossary',
      getGlossary: function () {
        var arc = builder.arcById(state.arcId) || builder.STARTER_ARCS[0];
        return arc && arc.suggestedGlossary ? arc.suggestedGlossary : null;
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
        var curArc = builder.arcById(state.arcId) || builder.STARTER_ARCS[0];
        announce('Loaded ' + termCount + ' unit glossary terms for ' + ((curArc && curArc.title) || 'this unit') + '.');
      },
    });
  }

  function drawStageList(focusTarget) {
    var list = $('stage-list');
    if (!list) return;
    list.textContent = '';
    var count = state.stages.length;
    setText('stage-count-note', count + ' of ' + builder.MAX_STAGES + ' stages in this unit (choose between ' + builder.MIN_STAGES + ' and ' + builder.MAX_STAGES + ').');
    var addBtn = $('btn-add-stage');
    if (addBtn) addBtn.disabled = count >= builder.MAX_STAGES;
    var impBtn = $('btn-import-packet');
    if (impBtn) impBtn.disabled = count >= builder.MAX_STAGES;
    var impFolderBtn = $('btn-import-folder');
    if (impFolderBtn) impFolderBtn.disabled = count >= builder.MAX_STAGES;

    var focusRefs = [];
    state.stages.forEach(function (st, idx) {
      var info = (builder && typeof builder.describeActivity === 'function' && builder.describeActivity(st.activity)) || null;
      var domainLabel = st.domain || (info && info.domain) || '';
      var summaryText = st.summary || (info && info.summary) || '';
      var li = el('li', 'stage-card');
      var stIsCheck = !!(st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]));
      li.setAttribute('data-stage-index', String(idx));
      li.setAttribute('data-cvd-cue', stIsCheck ? 'check-stage' : ('stage-' + (idx + 1)));
      li.setAttribute('data-pl-stage-cue', stIsCheck ? 'check' : 'practice');
      if (st.activity) li.setAttribute('data-stage-activity', st.activity);
      if (domainLabel) li.setAttribute('data-stage-domain', domainLabel);

      var head = el('div', 'stage-head');
      var badgeEl = el('span', 'stage-badge', String(idx + 1));
      badgeEl.setAttribute('data-cvd-cue', 'stage-' + (idx + 1));
      head.appendChild(badgeEl);
      var domNode = el('span', 'stage-domain', (stIsCheck ? '\u25B2 ' : '\u25CF ') + 'Stage ' + (idx + 1) + (domainLabel ? ' \u00b7 ' + domainLabel : ''));
      domNode.setAttribute('data-stage-badge', domainLabel);
      domNode.setAttribute('data-cvd-cue', stIsCheck ? 'check' : 'practice');
      head.appendChild(domNode);

      var stageNameForAria = 'stage ' + (idx + 1) + (st.label ? (': ' + st.label) : '');
      var upBtn = el('button', 'btn btn-small', 'Move up');
      upBtn.type = 'button';
      upBtn.setAttribute('data-stage-up', String(idx));
      upBtn.setAttribute('aria-label', 'Move ' + stageNameForAria + ' up');
      upBtn.setAttribute('aria-keyshortcuts', 'Alt+ArrowUp');
      upBtn.title = 'Move up (Alt+Up)';
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', function () {
        if (idx <= 0) return;
        var tmp = state.stages[idx - 1];
        state.stages[idx - 1] = state.stages[idx];
        state.stages[idx] = tmp;
        state.arcId = '';
        remember();
        drawStageList({ idx: idx - 1, role: idx - 1 === 0 ? 'down' : 'up' });
        announce('Moved stage ' + st.label + ' to stage ' + idx + ' of ' + state.stages.length + '.');
      });

      var downBtn = el('button', 'btn btn-small', 'Move down');
      downBtn.type = 'button';
      downBtn.setAttribute('data-stage-down', String(idx));
      downBtn.setAttribute('aria-label', 'Move ' + stageNameForAria + ' down');
      downBtn.setAttribute('aria-keyshortcuts', 'Alt+ArrowDown');
      downBtn.title = 'Move down (Alt+Down)';
      downBtn.disabled = idx >= count - 1;
      downBtn.addEventListener('click', function () {
        if (idx >= state.stages.length - 1) return;
        var tmp = state.stages[idx + 1];
        state.stages[idx + 1] = state.stages[idx];
        state.stages[idx] = tmp;
        state.arcId = '';
        remember();
        drawStageList({ idx: idx + 1, role: idx + 1 >= state.stages.length - 1 ? 'up' : 'down' });
        announce('Moved stage ' + st.label + ' to stage ' + (idx + 2) + ' of ' + state.stages.length + '.');
      });

      li.addEventListener('keydown', function (ev) {
        if (!ev || !ev.altKey || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey) return;
        if (ev.key === 'ArrowUp' && !upBtn.disabled) {
          ev.preventDefault();
          upBtn.click();
        } else if (ev.key === 'ArrowDown' && !downBtn.disabled) {
          ev.preventDefault();
          downBtn.click();
        }
      });

      var remBtn = el('button', 'btn btn-small', 'Remove');
      remBtn.type = 'button';
      remBtn.setAttribute('data-stage-remove', String(idx));
      remBtn.setAttribute('aria-label', 'Remove ' + stageNameForAria);
      remBtn.disabled = count <= builder.MIN_STAGES;
      remBtn.addEventListener('click', function () {
        if (state.stages.length <= builder.MIN_STAGES) return;
        var removed = state.stages.splice(idx, 1)[0];
        state.arcId = '';
        remember();
        var nextIdx = Math.min(idx, state.stages.length - 1);
        drawStageList({ idx: nextIdx, role: 'label' });
        announce('Removed stage ' + (removed ? removed.label : '') + '.');
      });

      var ctrls = el('div', 'stage-controls');
      ctrls.appendChild(upBtn);
      ctrls.appendChild(downBtn);
      ctrls.appendChild(remBtn);

      var top = el('div', 'stage-top');
      top.appendChild(head);
      top.appendChild(ctrls);
      li.appendChild(top);

      var isMaze = st.activity === 'maze_reading';
      var fields = el('div', 'stage-fields' + (isMaze ? ' has-limit' : ''));
      var lblField = el('div', 'field');
      var lblId = 'f-stage-label-' + idx;
      var lbl = el('label', '', 'Stage ' + (idx + 1) + ' heading');
      lbl.setAttribute('for', lblId);
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.id = lblId;
      inp.maxLength = 80;
      inp.autocomplete = 'off';
      inp.value = st.label || '';
      inp.addEventListener('input', function (e) {
        st.label = e.target.value;
        remember();
      });
      lblField.appendChild(lbl);
      lblField.appendChild(inp);
      fields.appendChild(lblField);

      if (isMaze) {
        var limField = el('div', 'field');
        var limId = 'f-stage-limit-' + idx;
        var limLbl = el('label', '', 'Maze blanks');
        limLbl.setAttribute('for', limId);
        var limSel = document.createElement('select');
        limSel.id = limId;
        [['4', '4 blanks'], ['6', '6 blanks'], ['10', '10 blanks'], ['0', 'All blanks']].forEach(function (pair) {
          var o = document.createElement('option');
          o.value = pair[0];
          o.textContent = pair[1];
          limSel.appendChild(o);
        });
        limSel.value = String(st.maxItems != null ? st.maxItems : 6);
        limSel.addEventListener('change', function (e) {
          st.maxItems = Math.max(0, Math.floor(Number(e.target.value) || 0));
          delete st.items;
          remember();
        });
        limField.appendChild(limLbl);
        limField.appendChild(limSel);
        fields.appendChild(limField);
      }

      var isSecMath = st.source === 'mathSecondary' || /^math_sec_/.test(String(st.activity || ''));
      var secPreviewBox = null;
      if (isSecMath && !st.importedPacket) {
        var secUnits = secondaryMathUnitsCatalog();
        var curUnitId = st.unitId || st.starterId || (st.activity === 'math_sec_rational' ? 'ms_rat_u1' : (st.activity === 'math_sec_geometry' ? 'ms_geo_u2' : 'ms_alg_u5'));
        var curUnit = findSecondaryMathUnit(curUnitId);
        if (curUnit) {
          st.unitId = curUnit.id;
          st.starterId = curUnit.id;
        }
        var uField = el('div', 'field');
        var uId = 'f-stage-sec-unit-' + idx;
        var uLbl = el('label', '', 'Secondary Math unit');
        uLbl.setAttribute('for', uId);
        var uSel = document.createElement('select');
        uSel.id = uId;
        uSel.setAttribute('data-stage-sec-unit', String(idx));
        ['rational', 'algebra', 'geometry'].forEach(function (sk) {
          var strandUnits = secUnits.filter(function (u) { return u && u.strand === sk; });
          if (!strandUnits.length) return;
          var og = document.createElement('optgroup');
          og.label = (SECONDARY_MATH_STRAND_META[sk] && SECONDARY_MATH_STRAND_META[sk].label) || sk;
          strandUnits.forEach(function (u) {
            var opt = document.createElement('option');
            opt.value = u.id;
            var zTag = SECONDARY_MATH_ZONE_LABELS[u.zone] ? (' [' + SECONDARY_MATH_ZONE_LABELS[u.zone] + ']') : '';
            opt.textContent = u.title + zTag;
            og.appendChild(opt);
          });
          uSel.appendChild(og);
        });
        if (curUnit) uSel.value = curUnit.id;
        secPreviewBox = el('div', 'stage-sec-preview');
        secPreviewBox.setAttribute('data-stage-sec-preview', String(idx));
        var stIsCheck = st.mode === 'probe' || st.mode === 'check';
        renderSecondaryUnitPreview(secPreviewBox, curUnit, stIsCheck);
        uSel.addEventListener('change', function (e) {
          var nextU = findSecondaryMathUnit(e.target.value);
          if (!nextU) return;
          var prevU = findSecondaryMathUnit(st.unitId || st.starterId);
          var prevTitle = prevU ? prevU.title : '';
          st.unitId = nextU.id;
          st.starterId = nextU.id;
          var sMeta = SECONDARY_MATH_STRAND_META[nextU.strand];
          if (sMeta && sMeta.activity) st.activity = sMeta.activity;
          if (!st.label || st.label === prevTitle || (st.stageId && builder.stageById(st.stageId) && st.label === builder.stageById(st.stageId).label)) {
            st.label = nextU.title;
            inp.value = nextU.title;
          }
          st.summary = nextU.title;
          delete st.items;
          state.arcId = '';
          remember();
          renderSecondaryUnitPreview(secPreviewBox, nextU, st.mode === 'probe' || st.mode === 'check');
          announce('Selected Secondary Math unit: ' + nextU.title + '.');
        });
        uField.appendChild(uLbl);
        uField.appendChild(uSel);
        fields.appendChild(uField);
        if (!window.AlloPacketMathSecondary && !isJsdomEnv()) {
          var lazySec = ensureOptionalStageScripts([st]);
          if (lazySec) {
            lazySec.then(function () {
              if (step === 2 && window.AlloPacketMathSecondary) drawStageList(null);
            }, function () {});
          }
        }
      }

      li.appendChild(fields);
      if (secPreviewBox) li.appendChild(secPreviewBox);
      if (st.heldImport) drawHeldStage(li, st, idx);
      if (summaryText) {
        var sumNode = el('p', 'hint stage-summary', summaryText);
        sumNode.setAttribute('data-stage-summary', '');
        li.appendChild(sumNode);
      }
      list.appendChild(li);
      focusRefs.push({ up: upBtn, down: downBtn, rem: remBtn, label: inp });
    });

    if (focusTarget && focusRefs[focusTarget.idx]) {
      var ref = focusRefs[focusTarget.idx];
      var node = ref[focusTarget.role] || ref.label;
      if (node && !node.disabled) {
        try { node.focus(); } catch (_) {}
      } else if (ref.label) {
        try { ref.label.focus(); } catch (_) {}
      }
    }
  }

  function drawStep2() {
    drawAddStageSelect();
    drawStageList(null);
    $('f-adaptive').checked = !!state.adaptiveScaffold;
    drawBilingualPills();
    $('f-glossary').value = state.glossaryText || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') window.AlloPacketHandoff.mountGlossaryEditor($('f-glossary'));
    syncArcGlossaryButton();
    $('f-station-mode').checked = !!state.stationMode;
    $('f-qr-key').value = state.qrPublicKey || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountQrKeyHelper === 'function') window.AlloPacketHandoff.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto });
    updateSupportsSummary();
    setText('step-2-problem', '');
  }

  function validateStep2() {
    if (state.stages.some(function (st) { return st.heldImport; })) {
      return 'Review or replace each imported activity before making this playlist.';
    }
    if (!Array.isArray(state.stages) || state.stages.length < builder.MIN_STAGES) {
      return 'Add at least ' + builder.MIN_STAGES + ' stages before making the unit playlist.';
    }
    if (state.stages.length > builder.MAX_STAGES) {
      return 'A unit playlist can include at most ' + builder.MAX_STAGES + ' stages.';
    }
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && window.AlloPacketQrCrypto && !window.AlloPacketQrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    return '';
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
    var wk = $('playlist-week-planner');
    if (n >= 1 && btn && btn.parentNode) {
      if (!wk) {
        wk = el('a', 'btn btn-small', 'Schedule in Weekly Rotation');
        wk.id = 'playlist-week-planner';
        wk.target = '_blank';
        wk.rel = 'noopener';
        wk.setAttribute('data-playlist-week-planner', '1');
        btn.parentNode.appendChild(wk);
      }
      var titlePart = state && state.title ? ('&title=' + encodeURIComponent(String(state.title).slice(0, 60))) : '';
      wk.href = 'packets-week-planner.html#learners=' + encodeURIComponent(list.names.join(',')) + titlePart;
      wk.hidden = false;
    } else if (wk) {
      wk.hidden = true;
    }
  }

  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };

  function wsEsc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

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
    var fontSel = $('f-ws-font');
    var pageSel = $('f-ws-page-size');
    var fontId = normalizePrintFont(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (fontSel ? fontSel.value : (state && state.wsFont))));
    var pageSize = normalizePageSize(o.pageSize !== undefined ? o.pageSize : (pageSel ? pageSel.value : (state && state.wsPageSize)));
    return {
      fontId: fontId,
      font: fontEntryFor(fontId),
      pageSize: pageSize
    };
  }

  function syncPassportPrintStyle(opts) {
    if (!document || !document.documentElement) return;
    var legacy = $('pl-print-page-style');
    if (legacy && legacy.parentNode) legacy.parentNode.removeChild(legacy);
    var ps = opts && opts.pageSize === 'a4' ? 'a4' : 'letter';
    var fid = (opts && opts.fontId) ? String(opts.fontId) : 'arial';
    document.documentElement.setAttribute('data-print-page-size', ps);
    document.documentElement.setAttribute('data-print-font', fid);
    var sheet = $('paper-pl-sheet');
    if (sheet) {
      sheet.setAttribute('data-print-page-size', ps);
      sheet.setAttribute('data-print-font', fid);
    }
  }

  var CHECK_ONLY_ACTS = {
    maze_reading: true,
    math_computation: true,
    missing_number: true,
    quantity_discrimination: true,
    sound_check: true,
    word_reading_cat: true,
  };

  function collectPlaylistWorkedExamples(resultArg) {
    var res = resultArg || built;
    if (!res || !res.lesson || !Array.isArray(res.lesson.blocks)) return [];
    var stateStages = Array.isArray(state && state.stages) ? state.stages : [];
    var metaStages = Array.isArray(res.stages) ? res.stages : [];
    var out = [];
    var seen = Object.create(null);
    var pushEx = function (label, text) {
      var clean = String(text || '').replace(/\s+/g, ' ').trim();
      if (!clean || seen[clean] || out.length >= 4) return;
      seen[clean] = true;
      out.push({ label: String(label || 'Worked example').replace(/\s+/g, ' ').trim().slice(0, 72), text: clean.slice(0, 260) });
    };
    var stageIdx = 0;
    res.lesson.blocks.forEach(function (blk) {
      if (!blk || blk.activity === 'playlist_roadmap') return;
      var stMeta = metaStages[stageIdx] || {};
      var stSrc = stateStages[stageIdx] || {};
      stageIdx++;
      if (CHECK_ONLY_ACTS[blk.activity]) return;
      if (stMeta.mode === 'probe' || stMeta.mode === 'check' || stSrc.mode === 'probe' || stSrc.mode === 'check') return;
      var stageTitle = stMeta.label || stSrc.label || (res.lesson.activityTitles && res.lesson.activityTitles[blk.activity]) || ('Stage ' + stageIdx);
      (Array.isArray(blk.items) ? blk.items : []).forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        if (it.workedExample) pushEx(stageTitle, it.workedExample);
        if (Array.isArray(it.pathways)) {
          it.pathways.forEach(function (pw) {
            if (pw && pw.data && pw.data.workedExample) {
              pushEx(stageTitle + (pw.title ? (' \u2014 ' + pw.title) : ''), pw.data.workedExample);
            }
          });
        }
      });
    });
    return out;
  }

  function buildPrintablePassportHtml(resultArg, overrides) {
    var res = resultArg || built;
    var stages = (res && Array.isArray(res.stages) && res.stages.length)
      ? res.stages
      : (state && Array.isArray(state.stages) ? state.stages : []);
    if (!stages.length) return '';
    var opts = getPrintOpts(overrides);
    var useCvd = !!(overrides && overrides.cvdPalette != null ? overrides.cvdPalette : (state && state.cvdPalette));
    var titleText = String((state && state.title) || '').trim() || 'Unit Learning Playlist';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var cssLines = [
      pageRule,
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 10px; }',
      '.ws-title { margin: 0; font-size: 1.35em; font-weight: 700; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-intro { margin: 8px 0 12px; padding: 8px 10px; border-left: 3px solid #000000; background: #ffffff; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.9em; }',
      '.paper-glossary-item { margin: 0; break-inside: avoid; }',
      '.paper-examples { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 3px; font-size: 0.9em; }',
      '.paper-examples-item { margin: 0; break-inside: avoid; }',
      '.ws-stages { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }',
      '.ws-stage { padding: 10px 12px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-stage-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 4px 10px; margin-bottom: 6px; }',
      '.ws-stage-name { margin: 0; font-weight: 700; font-size: 1.02em; color: #000000; }',
      '.ws-stage-meta { font-size: 0.86em; font-weight: 600; color: #595959; }',
      '.ws-checks { display: flex; flex-wrap: wrap; gap: 6px 14px; font-weight: 600; font-size: 0.92em; margin-bottom: 6px; }',
      '.ws-check { display: inline-flex; align-items: center; gap: 6px; }',
      '.ws-box { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-note { margin: 4px 0 0; font-size: 0.88em; color: #595959; }',
      '.ws-foot { margin-top: 12px; padding-top: 10px; border-top: 1.5px dashed #000000; color: #000000; break-inside: avoid; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-stage, .ws-card, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-line, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }'
    ];
    if (useCvd) {
      cssLines.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-head { border-bottom: 3px solid #0072B2; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-stage { border: 2px solid #0072B2; border-left: 5px solid #009E73; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-stage[data-stage-mode="check"] { border-left: 5px solid #D55E00; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-bilingual-box { border-color: #0072B2; border-left: 5px solid #D55E00; background: #F5FAFD; }'
      );
    }
    var css = cssLines.join('\n');

    var supportsLine = 'Complete each stage in order and check off your progress as you go.';
    var allCheck = stages.length > 0 && stages.every(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    var anyCheck = stages.some(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    if (!allCheck && state && state.homeLanguages && state.homeLanguages.length) {
      supportsLine += ' Home-language directions available in file: ' + state.homeLanguages.join(', ') + '.';
    }
    if (allCheck) {
      supportsLine += ' Check mode: hints, worked examples, and bilingual glossary are omitted.';
    } else if (state && state.adaptiveScaffold) {
      supportsLine += ' Step-by-step hints and stretch challenges are turned on.';
    }

    var ov = overrides && typeof overrides === 'object' ? overrides : {};
    var rawPlLangs = allCheck
      ? []
      : (Array.isArray(ov.homeLanguages) && ov.homeLanguages.length
        ? ov.homeLanguages
        : (ov.bilingualLang ? [ov.bilingualLang] : ((state && Array.isArray(state.homeLanguages) && state.homeLanguages.length) ? state.homeLanguages : [])));
    var plBiLangs = rawPlLangs.map(function (c) { return String(c || '').trim().toLowerCase().split(/[-_]/)[0]; })
      .filter(function (c, i, arr) { return /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c) && arr.indexOf(c) === i; });
    var plBiBannerHtml = (!allCheck && plBiLangs.length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderBilingualDirectionsHtml === 'function')
      ? window.AlloPacketHandoff.renderBilingualDirectionsHtml(plBiLangs, 'playlist', { allCheck: allCheck })
      : '';

    var body = [];
    body.push('<main class="ws-sheet" data-font="' + wsEsc(opts.fontId) + '" data-page-size="' + wsEsc(opts.pageSize) + '"' + (plBiLangs.length ? (' data-bilingual-lang="' + wsEsc(plBiLangs[0]) + '"') : '') + '>');
    body.push('<header class="ws-head"><h1 class="ws-title">' + wsEsc(titleText + ' \u2014 Unit Passport') + '</h1><p class="ws-fields">Name: ________________________ &nbsp; Date: ______________</p></header>');
    body.push('<p class="ws-intro">' + wsEsc(supportsLine) + '</p>');
    if (plBiBannerHtml) body.push(plBiBannerHtml);
    var plGlossObj = anyCheck ? {} : parseGlossaryText(state && state.glossaryText);
    if (!anyCheck && Object.keys(plGlossObj).length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var plGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(plGlossObj, { homeLanguages: state && state.homeLanguages });
      if (plGlossHtml) body.push(plGlossHtml);
    }
    var plExList = anyCheck ? [] : collectPlaylistWorkedExamples(res);
    if (!anyCheck && plExList.length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var plExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml(plExList, { mode: 'practice' });
      if (plExHtml) body.push(plExHtml);
    }
    body.push('<ol class="ws-stages">');
    stages.forEach(function (st, idx) {
      var stIsCheck = allCheck || (st && (st.mode === 'probe' || st.mode === 'check')) || !!(st && CHECK_ONLY_ACTS[st.activity]);
      var countTxt = st.itemCount ? (st.itemCount + (st.itemCount === 1 ? ' item' : ' items')) : '';
      var metaBits = [st.domain || '', stIsCheck ? 'Check' : '', countTxt].filter(Boolean);
      body.push('<li class="ws-stage"' + (stIsCheck ? ' data-stage-mode="check"' : ' data-stage-mode="practice"') + '><div class="ws-stage-head"><p class="ws-stage-name">Stage ' + (idx + 1) + ': ' + wsEsc(st.label || st.activity || 'Activity') + '</p>');
      if (metaBits.length) body.push('<span class="ws-stage-meta">' + wsEsc(metaBits.join(' \u00b7 ')) + '</span>');
      body.push('</div>');
      if (stIsCheck) {
        body.push('<p class="ws-note">Check stage: hints, worked examples, and bilingual glossary are omitted.</p>');
      }
      body.push('<div class="ws-checks">');
      (stIsCheck ? ['Started', 'Finished check', 'Saved / scanned result'] : ['Started', 'Finished stage', 'Checked feedback']).forEach(function (lbl) {
        body.push('<span class="ws-check"><span class="ws-box" aria-hidden="true"></span><span>' + wsEsc(lbl) + '</span></span>');
      });
      body.push('</div><p class="ws-note">My quick note or question: ________________________________________________</p></li>');
    });
    body.push('</ol>');
    body.push('<div class="ws-foot"><span class="ws-check"><span class="ws-box" aria-hidden="true"></span><span>All ' + stages.length + ' stages completed and final work saved.</span></span><p class="ws-note">One support that helped me during this unit: ________________________________________</p></div>');
    body.push('</main>');

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(titleText) + ' \u2014 Unit Passport</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
      + body.join('\n')
      + '\n</body>\n</html>\n';
  }

  function playlistMathTeachHref(stages) {
    var list = Array.isArray(stages) ? stages : [];
    var mathActs = [];
    list.forEach(function (st) {
      if (!st) return;
      var act = String(st.activity || '');
      var isCheck = st.mode === 'probe' || st.mode === 'check' || !!CHECK_ONLY_ACTS[act];
      if (isCheck) return;
      if (/^(?:manip_|math_|stem_geometry_grid)/i.test(act)) mathActs.push(act);
    });
    if (!mathActs.length) return '';
    if (mathActs.indexOf('manip_area_model') >= 0) {
      return 'packets-area-model-teach.html';
    }
    if (mathActs.indexOf('manip_base_ten') >= 0) {
      return 'packets-place-value-teach.html';
    }
    if (mathActs.indexOf('manip_number_line') >= 0) {
      return 'packets-number-line-teach.html';
    }
    if (mathActs.indexOf('math_visual_routine') >= 0) {
      return 'packets-math-routines.html';
    }
    if (mathActs.indexOf('math_studio_worksheet') >= 0) {
      return 'packets-math-studio.html';
    }
    if (mathActs.indexOf('math_placement_item') >= 0 || mathActs.indexOf('math_placement_summary') >= 0) {
      return 'packets-math-placement.html';
    }
    if (mathActs.indexOf('math_sec_rational') >= 0) {
      return 'packets-number-line-teach.html';
    }
    if (mathActs.indexOf('math_sec_algebra') >= 0) {
      return 'packets-balance-teach.html';
    }
    if (mathActs.indexOf('math_sec_geometry') >= 0) {
      return 'packets-math-secondary.html#strand=geometry';
    }
    if (mathActs.indexOf('stem_geometry_grid') >= 0) {
      return 'packets-math-teach.html#family=mul-6';
    }
    if (mathActs.indexOf('manip_fraction_bars') >= 0) {
      return 'packets-fraction-teach.html';
    }
    if (mathActs.indexOf('manip_clock') >= 0) {
      return 'packets-time-teach.html';
    }
    if (mathActs.indexOf('manip_balance_scale') >= 0) {
      return 'packets-balance-teach.html';
    }
    if (mathActs.indexOf('math_visual_practice') >= 0) {
      return 'packets-math-routines.html';
    }
    return 'packets-math-teach.html';
  }

  // 2026-12-13 (Wave 21): Literacy live-teaching launch helper for non-Check Playlist stages
  // (parity with playlistMathTeachHref).
  function playlistLitTeachAction(stages) {
    var list = Array.isArray(stages) ? stages : [];
    var hasPhonics = false, hasVocab = false, hasQuickNaming = false, hasReadAlong = false, hasMaze = false;
    var words = [];
    var seenW = Object.create(null);
    var pushW = function (raw) {
      var clean = String(raw || '').replace(/\s+/g, ' ').trim();
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z' -]{0,24}$/.test(clean) || clean.split(/\s+/).length > 2 || seenW[low] || words.length >= 12) return;
      seenW[low] = true;
      words.push(clean);
    };
    list.forEach(function (st, idx) {
      if (!st) return;
      var srcSt = (state && state.stages && state.stages[idx]) || {};
      var act = String(st.activity || srcSt.activity || '').toLowerCase();
      var isCheck = st.mode === 'probe' || st.mode === 'check' || srcSt.mode === 'probe' || srcSt.mode === 'check' || !!CHECK_ONLY_ACTS[act];
      if (isCheck) return;
      if (/^(?:isolation|blending|segmentation|counting|mapping|missing_letter|orthography|word_scramble|spelling_bee|decoding|rhyming|word_families|sound_sort|syllable_blending|syllable_counting|manipulation|read_sentence|sentence_match|read_passage)$/.test(act)) {
        hasPhonics = true;
      } else if (/^vocab_/.test(act)) {
        hasVocab = true;
      } else if (act === 'symbol_runner') {
        hasQuickNaming = true;
      } else if (act === 'read_along') {
        hasReadAlong = true;
      } else if (act === 'maze_reading') {
        hasMaze = true;
      } else {
        return;
      }
      var itemArr = Array.isArray(st.items) ? st.items : (Array.isArray(srcSt.items) ? srcSt.items : []);
      itemArr.forEach(function (it) {
        if (!it) return;
        if (typeof it === 'string') pushW(it);
        else pushW(it.word || it.target || '');
      });
      if (Array.isArray(st.words)) st.words.forEach(pushW);
    });
    if (hasPhonics) {
      var singleW = words.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
      return {
        label: 'Teach & blend words live',
        href: singleW.length
          ? ('packets-make.html#rehearse=' + encodeURIComponent(singleW.join(',')) + '&teach=words')
          : 'packets-make.html#teach=words',
      };
    }
    if (hasVocab) {
      return {
        label: 'Word-Card DI drill',
        href: words.length
          ? ('packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1')
          : 'packets-present-export.html#script=1',
      };
    }
    if (hasQuickNaming) return { label: 'Quick Naming DI script', href: 'packets-symbol-runner.html#script=1' };
    if (hasReadAlong) return { label: 'Read-Along DI script', href: 'packets-read-along.html#practice-mode&script=1' };
    if (hasMaze) return { label: 'Maze DI script', href: 'packets-maze.html#practice-mode&script=1' };
    return null;
  }

  function playlistLitStudioAction(stages) {
    var list = Array.isArray(stages) ? stages : [];
    var hasVocab = false, hasMorphology = false, hasPhonics = false, hasFluency = false, hasWriting = false;
    var words = [];
    var seenW = Object.create(null);
    var pushW = function (raw) {
      var clean = String(raw || '').replace(/\s+/g, ' ').trim();
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z' -]{0,24}$/.test(clean) || clean.split(/\s+/).length > 2 || seenW[low] || words.length >= 12) return;
      seenW[low] = true;
      words.push(clean);
    };
    list.forEach(function (st, idx) {
      if (!st) return;
      var srcSt = (state && state.stages && state.stages[idx]) || {};
      var act = String(st.activity || srcSt.activity || '').toLowerCase();
      var isCheck = st.mode === 'probe' || st.mode === 'check' || srcSt.mode === 'probe' || srcSt.mode === 'check' || !!CHECK_ONLY_ACTS[act];
      if (isCheck) return;
      if (/^vocab_/.test(act)) hasVocab = true;
      else if (act === 'syllable_blending' || act === 'syllable_counting') hasMorphology = true;
      else if (/^(?:decoding|mapping|missing_letter|orthography|word_scramble|spelling_bee|blending|segmentation|manipulation)$/.test(act)) hasPhonics = true;
      else if (act === 'read_along' || act === 'maze_reading') hasFluency = true;
      else if (act === 'tiered_writing') hasWriting = true;
      else return;
      var itemArr = Array.isArray(st.items) ? st.items : (Array.isArray(srcSt.items) ? srcSt.items : []);
      itemArr.forEach(function (it) {
        if (!it) return;
        if (typeof it === 'string') pushW(it);
        else pushW(it.word || it.target || '');
      });
      if (Array.isArray(st.words)) st.words.forEach(pushW);
    });
    if (hasVocab) {
      return {
        label: 'Teach vocab live first',
        href: words.length ? ('packets-vocab-teach.html#words=' + encodeURIComponent(words.join(','))) : 'packets-vocab-teach.html',
      };
    }
    if (hasMorphology) {
      var morphW = words.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
      return {
        label: 'Peel morphemes live first',
        href: morphW.length ? ('packets-morphology-teach.html#words=' + encodeURIComponent(morphW.join(','))) : 'packets-morphology-teach.html',
      };
    }
    if (hasPhonics) {
      var singleW = words.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
      return {
        label: 'Teach spelling live first',
        href: singleW.length ? ('packets-spelling-teach.html#words=' + encodeURIComponent(singleW.join(','))) : 'packets-spelling-teach.html',
      };
    }
    if (hasFluency) return { label: 'Teach fluency live first', href: 'packets-fluency-teach.html' };
    if (hasWriting) return { label: 'Teach sentences live first', href: 'packets-sentence-teach.html' };
    return null;
  }

  function playlistLessonBlockHref(stages, title) {
    var list = Array.isArray(stages) ? stages : [];
    var stepLines = [];
    var words = [];
    var seenW = Object.create(null);
    var pushWord = function (raw) {
      var clean = String(raw || '').replace(/\s+/g, ' ').trim();
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z'-]{1,23}$/.test(clean) || seenW[low] || words.length >= 16) return;
      seenW[low] = true;
      words.push(clean);
    };
    var studioForAct = function (act) {
      if (act === 'math_ccc' || act === 'math_rehearsal' || act === 'math_placement_item' || act === 'math_placement_summary') return 'math';
      if (act === 'manip_base_ten') return 'place_value';
      if (act === 'manip_area_model') return 'area_model';
      if (act === 'manip_fraction_bars') return 'fractions';
      if (act === 'manip_clock' || act === 'life_calendar' || act === 'life_transit') return 'time';
      if (act === 'manip_balance_scale') return 'balance';
      if (act === 'manip_number_line') return 'number_line';
      if (act === 'math_visual_routine' || act === 'math_visual_practice') return 'math_routines';
      if (act === 'math_sec_rational' || act === 'math_sec_algebra' || act === 'math_sec_geometry') return 'math_secondary';
      if (act === 'math_studio_worksheet') return 'math_studio';
      if (act === 'word_problem') return 'word_problem';
      if (act.indexOf('manip_') === 0) return 'manipulatives';
      if (act.indexOf('vocab_') === 0) return 'vocab';
      if (act === 'syllable_blending' || act === 'syllable_counting') return 'morphology';
      if (/^(?:spelling_bee|orthography|mapping|missing_letter|decoding|word_scramble)$/.test(act)) return 'spelling';
      if (/^(?:blending|segmentation|manipulation|isolation|rhyming|word_families|sound_sort)$/.test(act)) return 'chain';
      if (act === 'read_along' || act === 'maze_reading') return 'fluency';
      if (act === 'tiered_writing') return 'sentence';
      return 'phonics';
    };
    list.forEach(function (st, idx) {
      if (!st || stepLines.length >= 6) return;
      var srcSt = (state && state.stages && state.stages[idx]) || {};
      var act = String(st.activity || srcSt.activity || '').toLowerCase();
      var isCheck = st.mode === 'probe' || st.mode === 'check' || srcSt.mode === 'probe' || srcSt.mode === 'check' || !!CHECK_ONLY_ACTS[act];
      if (isCheck) return;
      var sk = studioForAct(act);
      var stageTitle = String(st.title || srcSt.title || ('Stage ' + (idx + 1))).replace(/\|/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80);
      var mins = list.length <= 2 ? 6 : 5;
      if (sk === 'vocab' || sk === 'morphology' || sk === 'spelling' || sk === 'chain') {
        var itemArr = Array.isArray(st.items) ? st.items : (Array.isArray(srcSt.items) ? srcSt.items : []);
        itemArr.forEach(function (it) {
          if (!it) return;
          pushWord(typeof it === 'string' ? it : (it.word || it.target || ''));
        });
        if (Array.isArray(st.words)) st.words.forEach(pushWord);
      }
      stepLines.push([mins, stageTitle, sk, 'Live DI pre-teach for ' + stageTitle].join(' | '));
    });
    if (!stepLines.length) return '';
    var blockTitle = String(title || (state && state.title) || 'Unit Playlist Live Lesson Block').replace(/\s+/g, ' ').trim().slice(0, 100);
    var parts = [
      'title=' + encodeURIComponent(blockTitle || 'Unit Playlist Live Lesson Block'),
      'steps=' + encodeURIComponent(stepLines.join('\n'))
    ];
    if (words.length) parts.push('words=' + encodeURIComponent(words.join(',')));
    return 'packets-lesson-block.html#' + parts.join('&');
  }

  function playlistOfflineQuizHref(stages, title) {
    var list = Array.isArray(stages) ? stages : [];
    var lines = [];
    var cleanPipe = function (s) {
      return String(s || '').replace(/\|/g, '-').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    };
    list.forEach(function (st, idx) {
      if (!st || lines.length >= 8) return;
      var srcSt = (state && Array.isArray(state.stages) && state.stages[idx]) || {};
      var act = String(st.activity || srcSt.activity || '').toLowerCase();
      var isCheck = st.mode === 'probe' || st.mode === 'check' || srcSt.mode === 'probe' || srcSt.mode === 'check' || !!CHECK_ONLY_ACTS[act];
      if (isCheck) return;
      var stTitle = cleanPipe(st.title || srcSt.title || ('Stage ' + (idx + 1)));
      var stWords = [];
      var itemArr = Array.isArray(st.items) ? st.items : (Array.isArray(srcSt.items) ? srcSt.items : []);
      itemArr.forEach(function (it) {
        if (!it || stWords.length >= 3) return;
        var w = cleanPipe(typeof it === 'string' ? it : (it.word || it.target || ''));
        if (w && stWords.indexOf(w) < 0) stWords.push(w);
      });
      if (Array.isArray(st.words)) {
        st.words.forEach(function (w) {
          var cw = cleanPipe(w);
          if (cw && stWords.length < 3 && stWords.indexOf(cw) < 0) stWords.push(cw);
        });
      }
      if (stWords.length) {
        lines.push('From "' + stTitle + '", show or explain your answer for: ' + stWords.join(', ') + '.');
      } else {
        lines.push('From "' + stTitle + '", write one key strategy or worked example you learned.');
      }
    });
    if (!lines.length) return '';
    var qTitle = cleanPipe((title || (state && state.title) || 'Unit Playlist') + ' Exit Ticket').slice(0, 110);
    var encLines = encodeURIComponent(lines.join('\n'));
    if (!encLines || encLines.length > 11000) return '';
    return 'packets-quiz-export.html#form-title=' + encodeURIComponent(qTitle) + '&form-lines=' + encLines;
  }

  function drawPaperSheet(result) {
    var sheet = $('paper-pl-sheet');
    var fold = $('paper-pl-fold');
    if (!sheet) return;
    sheet.textContent = '';
    if (!result || !Array.isArray(result.stages) || !result.stages.length) {
      sheet.setAttribute('data-ready', '0');
      sheet.hidden = true;
      if ($('print-pl-di-script')) $('print-pl-di-script').hidden = true;
      if ($('pl-teach-math-live')) $('pl-teach-math-live').hidden = true;
      if ($('pl-teach-lit-live')) $('pl-teach-lit-live').hidden = true;
      if ($('pl-teach-lit-studio')) $('pl-teach-lit-studio').hidden = true;
      if ($('pl-launch-lesson-block')) $('pl-launch-lesson-block').hidden = true;
      if ($('pl-offline-quiz')) $('pl-offline-quiz').hidden = true;
      if ($('download-math-docx')) $('download-math-docx').hidden = true;
      return;
    }

    var opts = getPrintOpts();
    if ($('f-ws-font') && $('f-ws-font').value !== opts.fontId) $('f-ws-font').value = opts.fontId;
    if ($('f-ws-page-size') && $('f-ws-page-size').value !== opts.pageSize) $('f-ws-page-size').value = opts.pageSize;
    syncPassportPrintStyle(opts);
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    sheet.style.fontFamily = opts.font.css;

    var titleText = String(state.title || '').trim() || 'Unit Learning Playlist';
    var header = el('div', 'paper-pl-header');
    header.appendChild(el('h4', 'paper-pl-title', titleText + ' \u2014 Unit Passport'));
    header.appendChild(el('p', 'paper-pl-fields', 'Name: ________________________   Date: ______________'));
    sheet.appendChild(header);

    var sheetAllCheck = result.stages.length > 0 && result.stages.every(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    var sheetAnyCheck = result.stages.some(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    var supportsLine = 'Complete each stage in order and check off your progress as you go.';
    if (!sheetAllCheck && state.homeLanguages && state.homeLanguages.length) {
      supportsLine += ' Home-language directions available in file: ' + state.homeLanguages.join(', ') + '.';
    }
    if (sheetAllCheck) {
      supportsLine += ' Check mode: hints, worked examples, and bilingual glossary are omitted.';
    } else if (state.adaptiveScaffold) {
      supportsLine += ' Step-by-step hints and stretch challenges are turned on.';
    }
    sheet.appendChild(el('p', 'paper-pl-intro', supportsLine));
    if (!sheetAnyCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var plGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, parseGlossaryText(state.glossaryText), { homeLanguages: state.homeLanguages });
      if (plGlossCard) sheet.appendChild(plGlossCard);
    }
    if (!sheetAnyCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesCard === 'function') {
      var plExCard = window.AlloPacketHandoff.renderPaperWorkedExamplesCard(document, collectPlaylistWorkedExamples(result), { mode: 'practice' });
      if (plExCard) sheet.appendChild(plExCard);
    }

    var list = el('ol', 'paper-pl-stages');
    result.stages.forEach(function (st, idx) {
      var stIsCheck = sheetAllCheck || (st && (st.mode === 'probe' || st.mode === 'check')) || !!(st && CHECK_ONLY_ACTS[st.activity]);
      var li = el('li', 'paper-pl-stage');
      li.setAttribute('data-stage-mode', stIsCheck ? 'check' : 'practice');
      var head = el('div', 'paper-pl-stage-head');
      head.appendChild(el('p', 'paper-pl-stage-name', 'Stage ' + (idx + 1) + ': ' + (st.label || st.activity || 'Activity')));
      var countTxt = st.itemCount ? (st.itemCount + (st.itemCount === 1 ? ' item' : ' items')) : '';
      var metaBits = [st.domain || '', stIsCheck ? 'Check' : '', countTxt].filter(Boolean);
      if (metaBits.length) head.appendChild(el('span', 'paper-pl-stage-meta', metaBits.join(' \u00b7 ')));
      li.appendChild(head);
      if (stIsCheck) {
        li.appendChild(el('p', 'paper-pl-note', 'Check stage: hints, worked examples, and bilingual glossary are omitted.'));
      }

      var checks = el('div', 'paper-pl-checks');
      (stIsCheck ? ['Started', 'Finished check', 'Saved / scanned result'] : ['Started', 'Finished stage', 'Checked feedback']).forEach(function (lbl) {
        var c = el('span', 'paper-pl-check');
        var bx = el('span', 'paper-pl-box');
        bx.setAttribute('aria-hidden', 'true');
        c.appendChild(bx);
        c.appendChild(el('span', '', lbl));
        checks.appendChild(c);
      });
      li.appendChild(checks);
      li.appendChild(el('p', 'paper-pl-note', 'My quick note or question: ________________________________________________'));
      list.appendChild(li);
    });
    sheet.appendChild(list);

    var foot = el('div', 'paper-pl-footer');
    var endCheck = el('span', 'paper-pl-check');
    var endBx = el('span', 'paper-pl-box');
    endBx.setAttribute('aria-hidden', 'true');
    endCheck.appendChild(endBx);
    endCheck.appendChild(el('span', '', 'All ' + result.stages.length + ' stages completed and final work saved.'));
    foot.appendChild(endCheck);
    foot.appendChild(el('p', 'paper-pl-note', 'One support that helped me during this unit: ________________________________________'));
    sheet.appendChild(foot);

    sheet.setAttribute('data-ready', '1');
    sheet.hidden = !(fold && fold.open);
    if ($('print-pl-di-script')) $('print-pl-di-script').hidden = !!sheetAllCheck;
    var plMathLive = $('pl-teach-math-live');
    if (plMathLive) {
      var plMathHref = sheetAllCheck ? '' : playlistMathTeachHref(result.stages);
      plMathLive.hidden = !plMathHref;
      plMathLive.href = plMathHref || 'packets-math-teach.html';
      var mathLiveLabels = {
        'packets-area-model-teach.html': 'Teach area models live first',
        'packets-place-value-teach.html': 'Teach place value live first',
        'packets-number-line-teach.html': 'Teach number lines live first',
        'packets-math-routines.html': 'Open Visual Math Lessons first',
        'packets-math-studio.html': 'Open Math Intervention Studio',
        'packets-math-placement.html': 'Open Math Practice-Track Check',
        'packets-fraction-teach.html': 'Teach fractions live first',
        'packets-time-teach.html': 'Teach time live first',
        'packets-balance-teach.html': 'Teach equations live first',
      };
      plMathLive.textContent = mathLiveLabels[plMathHref] || 'Teach math facts live first';
    }
    var plLitAct = sheetAllCheck ? null : playlistLitTeachAction(result.stages);
    var plLitLive = $('pl-teach-lit-live');
    if (!plLitLive && plLitAct) {
      var litAnchor = plMathLive || $('print-pl-di-script');
      if (litAnchor && litAnchor.parentNode) {
        plLitLive = document.createElement('a');
        plLitLive.id = 'pl-teach-lit-live';
        plLitLive.className = 'btn btn-small';
        plLitLive.target = '_blank';
        plLitLive.rel = 'noopener';
        plLitLive.setAttribute('data-pl-teach-lit-live', '1');
        litAnchor.parentNode.insertBefore(plLitLive, litAnchor.nextSibling);
      }
    }
    if (plLitLive) {
      plLitLive.hidden = !plLitAct;
      if (plLitAct) {
        plLitLive.textContent = plLitAct.label;
        plLitLive.href = plLitAct.href;
      }
    }
    var plLitStAct = sheetAllCheck ? null : playlistLitStudioAction(result.stages);
    var plLitStudio = $('pl-teach-lit-studio');
    if (!plLitStudio && plLitStAct) {
      var stAnchor = plLitLive || plMathLive || $('print-pl-di-script');
      if (stAnchor && stAnchor.parentNode) {
        plLitStudio = document.createElement('a');
        plLitStudio.id = 'pl-teach-lit-studio';
        plLitStudio.className = 'btn btn-small';
        plLitStudio.target = '_blank';
        plLitStudio.rel = 'noopener';
        plLitStudio.setAttribute('data-pl-teach-lit-studio', '1');
        stAnchor.parentNode.insertBefore(plLitStudio, stAnchor.nextSibling);
      }
    }
    if (plLitStudio) {
      plLitStudio.hidden = !plLitStAct;
      if (plLitStAct) {
        plLitStudio.textContent = plLitStAct.label;
        plLitStudio.href = plLitStAct.href;
      }
    }
    var plLbHref = sheetAllCheck ? '' : playlistLessonBlockHref(result.stages, result.title || (state && state.title));
    var plLbLink = $('pl-launch-lesson-block');
    if (!plLbLink && plLbHref) {
      var lbAnchor = plLitStudio || plLitLive || plMathLive || $('print-pl-di-script');
      if (lbAnchor && lbAnchor.parentNode) {
        plLbLink = document.createElement('a');
        plLbLink.id = 'pl-launch-lesson-block';
        plLbLink.className = 'btn btn-small';
        plLbLink.target = '_blank';
        plLbLink.rel = 'noopener';
        plLbLink.setAttribute('data-pl-launch-lesson-block', '1');
        plLbLink.textContent = 'Launch as live Lesson Block';
        lbAnchor.parentNode.insertBefore(plLbLink, lbAnchor.nextSibling);
      }
    }
    if (plLbLink) {
      plLbLink.hidden = !plLbHref;
      if (plLbHref) plLbLink.href = plLbHref;
    }
    var plOqHref = sheetAllCheck ? '' : playlistOfflineQuizHref(result.stages, result.title || (state && state.title));
    var plOqLink = $('pl-offline-quiz');
    if (!plOqLink && plOqHref) {
      var oqAnchor = plLbLink || plLitStudio || plLitLive || plMathLive || $('print-pl-di-script');
      if (oqAnchor && oqAnchor.parentNode) {
        plOqLink = document.createElement('a');
        plOqLink.id = 'pl-offline-quiz';
        plOqLink.className = 'btn btn-small';
        plOqLink.target = '_blank';
        plOqLink.rel = 'noopener';
        plOqLink.setAttribute('data-pl-offline-quiz', '1');
        plOqLink.textContent = 'Offline / paper exit ticket';
        oqAnchor.parentNode.insertBefore(plOqLink, oqAnchor.nextSibling);
      }
    }
    if (plOqLink) {
      plOqLink.hidden = !plOqHref;
      if (plOqHref) plOqLink.href = plOqHref;
    }
    var hasMathDocx = hasMathPlaylistStages(result);
    var mathDocxBtn = $('download-math-docx');
    if (!mathDocxBtn && hasMathDocx) {
      var docxAnchor = $('download-docx');
      if (docxAnchor && docxAnchor.parentNode) {
        mathDocxBtn = el('button', 'btn btn-small', 'Download math companion (.docx)');
        mathDocxBtn.type = 'button';
        mathDocxBtn.id = 'download-math-docx';
        mathDocxBtn.setAttribute('data-pl-math-docx', '1');
        mathDocxBtn.addEventListener('click', function () { downloadMathPlaylistDocx(); });
        docxAnchor.parentNode.insertBefore(mathDocxBtn, docxAnchor.nextSibling);
      }
    }
    if (mathDocxBtn) mathDocxBtn.hidden = !hasMathDocx;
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
        if (timer) { try { window.clearTimeout(timer); } catch (_) {} timer = 0; }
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
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 12000);
        (document.head || document.documentElement || document.body).appendChild(sc);
      } catch (_) {
        finish();
      }
    });
    return lazyScriptPromises[file];
  }

  function ensurePrintCards() {
    if (document && document.head && typeof document.createElement === 'function'
      && !(document.querySelector && document.querySelector('link[href="packets-print-cards.css"]'))) {
      try {
        var lnk = document.createElement('link');
        lnk.rel = 'stylesheet';
        lnk.href = 'packets-print-cards.css';
        lnk.setAttribute('data-allo-print-cards-css', '1');
        document.head.appendChild(lnk);
      } catch (_) {}
    }
    var hasCards = function () {
      return !!(window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openPlaylistDiScript === 'function');
    };
    return loadLocalScript('packets-print-cards.js', 'data-allo-print-cards', hasCards).then(function (ok) {
      return ok ? window.AlloPacketPrintCards : null;
    });
  }

  function playlistDiScriptState(resultArg) {
    var res = resultArg || built;
    var rawStages = (res && Array.isArray(res.stages) && res.stages.length)
      ? res.stages
      : (state && Array.isArray(state.stages) ? state.stages : []);
    var stages = rawStages.map(function (st, idx) {
      var srcSt = (state && state.stages && state.stages[idx]) || {};
      var act = (st && st.activity) || srcSt.activity || '';
      var isCheck = !!((st && (st.mode === 'probe' || st.mode === 'check'))
        || srcSt.mode === 'probe' || srcSt.mode === 'check' || CHECK_ONLY_ACTS[act]);
      return {
        index: idx + 1,
        label: (st && st.label) || srcSt.label || act || ('Stage ' + (idx + 1)),
        activity: act,
        domain: (st && st.domain) || srcSt.domain || '',
        mode: isCheck ? 'probe' : 'practice',
        itemCount: Number((st && st.itemCount) || 0),
        summary: String((st && st.summary) || srcSt.summary || ''),
      };
    });
    var anyCheck = stages.some(function (st) { return st.mode === 'probe'; });
    var gloss = anyCheck ? null : parseGlossaryText(state && state.glossaryText);
    return {
      kind: 'playlist_di_script',
      title: String((state && state.title) || (res && res.title) || '').trim() || 'Unit Learning Playlist',
      stages: stages,
      adaptiveScaffold: !!(state && state.adaptiveScaffold),
      homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingualGlossary: gloss && Object.keys(gloss).length ? gloss : null,
      stationMode: !!(state && state.stationMode),
    };
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && typeof window.AlloPacketDocx.buildPlaylistPassportDocx === 'function'
        && typeof window.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }

  function buildPlaylistDocxPayload(overrides) {
    if (!built || !Array.isArray(built.stages) || !built.stages.length) return null;
    var opts = getPrintOpts(overrides);
    var titleText = String(state.title || '').trim() || 'Unit Learning Playlist';
    var allCheckStages = built.stages.length > 0 && built.stages.every(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    var anyCheckStages = built.stages.some(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    return {
      title: titleText,
      mode: allCheckStages ? 'probe' : 'practice',
      stages: built.stages.map(function (st, idx) {
        var srcSt = (state.stages && state.stages[idx]) || {};
        var act = st.activity || srcSt.activity || '';
        var stMode = (st.mode === 'probe' || st.mode === 'check' || srcSt.mode === 'probe' || srcSt.mode === 'check' || CHECK_ONLY_ACTS[act]) ? 'probe' : 'practice';
        return {
          label: st.label || srcSt.label || act || ('Stage ' + (idx + 1)),
          activity: act,
          domain: st.domain || srcSt.domain || '',
          mode: stMode,
          itemCount: st.itemCount || 0,
          summary: st.summary || srcSt.summary || '',
        };
      }),
      adaptiveScaffold: !!state.adaptiveScaffold && !allCheckStages,
      homeLanguages: Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingualGlossary: !anyCheckStages && Object.keys(parseGlossaryText(state.glossaryText)).length ? parseGlossaryText(state.glossaryText) : undefined,
      workedExamples: anyCheckStages ? undefined : collectPlaylistWorkedExamples(built),
      stationMode: !!state.stationMode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
    };
  }

  function handoffPlaylistDocxToDrive(overrides) {
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.redirect !== 'function') {
      announce('Use Download Word (.docx), then open Send to Google Drive.');
      return Promise.resolve(false);
    }
    var ready = built ? Promise.resolve(built) : Promise.resolve(buildNow());
    return ready.then(function () {
      var opts = getPrintOpts(overrides);
      var payload = buildPlaylistDocxPayload(overrides);
      if (!payload) {
        announce('Build the unit playlist before sending the Word passport.');
        return false;
      }
      var btn = $('send-docx-drive');
      if (btn) btn.disabled = true;
      announce('Preparing Word unit passport for Send to Google Drive...');
      return ensureDocxTools().then(function (docxLib) {
        if (!docxLib || !window.AlloPacketZip) {
          announce('Could not load the Word passport builder. Use Download Word (.docx) instead.');
          return false;
        }
        var res = docxLib.buildPlaylistPassportDocx(payload, {
          zip: window.AlloPacketZip,
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
        });
        if (!res || !res.bytes) {
          announce('Could not prepare the Word unit passport.');
          return false;
        }
        var raw = res.bytes;
        var buf = raw.buffer.slice(raw.byteOffset || 0, (raw.byteOffset || 0) + raw.byteLength);
        return handoff.redirect({ name: res.filename || 'unit-passport.docx', bytes: buf }, 'packets-drive.html', '#deliver-file').then(function () {
          return true;
        });
      }).catch(function () {
        announce('Could not hand off to Send to Google Drive. Use Download Word (.docx) instead.');
        return false;
      }).then(function (ok) {
        if (btn) btn.disabled = false;
        return ok;
      });
    });
  }

  function handoffPlaylistHtmlToDrive() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.redirect !== 'function') {
      announce('Use Save the file, then open Send to Google Drive.');
      return Promise.resolve(false);
    }
    var ready = (built && built.html) ? Promise.resolve(built) : Promise.resolve(buildNow());
    return ready.then(function () {
      if (!built || !built.html) {
        announce('Build the unit playlist before sending it to Google Drive.');
        return false;
      }
      var btn = $('send-html-drive');
      if (btn) btn.disabled = true;
      var enc = new TextEncoder();
      var raw = enc.encode(built.html);
      var fname = (built.filename || 'unit-playlist.html');
      return handoff.redirect(
        { name: fname, bytes: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) },
        'packets-drive.html',
        '#deliver-file'
      ).then(function () { return true; }, function () {
        announce('Could not hand off to Send to Google Drive. Use Save the file instead.');
        return false;
      }).then(function (ok) {
        if (btn) btn.disabled = false;
        return ok;
      });
    });
  }

  function hasMathPlaylistStages(resultArg) {
    var res = resultArg || built;
    var stages = (res && Array.isArray(res.stages) && res.stages.length)
      ? res.stages
      : (state && Array.isArray(state.stages) ? state.stages : []);
    return stages.some(function (st) {
      if (!st) return false;
      var act = String(st.activity || '');
      return st.source === 'mathSecondary' || st.source === 'mathPlacement'
        || /^(?:math_sec_|math_visual_|math_placement_|manip_|math_rehearsal$|math_ccc$|math_computation$|missing_number$|quantity_discrimination$|stem_geometry_grid$|math_studio_worksheet$)/i.test(act);
    });
  }

  function buildMathCompanionDocxModel(resultArg, overrides) {
    var res = resultArg || built;
    if (!res || !builder || typeof builder.buildMathCompanionDocxModel !== 'function') return null;
    var opts = getPrintOpts(overrides);
    var allCheck = Array.isArray(res.stages) && res.stages.length > 0 && res.stages.every(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    var anyCheck = Array.isArray(res.stages) && res.stages.some(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    var gloss = anyCheck ? undefined : parseGlossaryText(state && state.glossaryText);
    return builder.buildMathCompanionDocxModel(res, {
      title: String((state && state.title) || res.title || 'Math Unit Companion Handout').trim(),
      mode: allCheck ? 'probe' : 'practice',
      homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingualGlossary: gloss && Object.keys(gloss).length ? gloss : undefined,
      stationBilingual: bilingualMod || window.AlloPacketStationBilingual || null,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
    });
  }

  function downloadMathPlaylistDocx(overrides) {
    var ready = built ? Promise.resolve(built) : Promise.resolve(buildNow());
    return ready.then(function () {
      var opts = getPrintOpts(overrides);
      var model = buildMathCompanionDocxModel(built, overrides);
      if (!model) {
        announce('Add a math stage before downloading the math companion Word handout.');
        return false;
      }
      var btn = $('download-math-docx');
      if (btn) btn.disabled = true;
      announce('Preparing editable Word math companion handout (.docx)...');
      return ensureDocxTools().then(function (docxLib) {
        if (!docxLib || !window.AlloPacketZip || (typeof docxLib.buildVisualMathDocxAsync !== 'function' && typeof docxLib.buildVisualMathDocx !== 'function')) {
          announce('Could not load the Word math handout builder. Load the page again.');
          return false;
        }
        var stem = String((built && (built.plain || built.name)) || 'math-playlist').replace(/\.html$/i, '') || 'math-playlist';
        var docxOpts = {
          zip: window.AlloPacketZip,
          filename: stem + '-math-companion.docx',
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
          bilingualLang: model.bilingualLang || '',
          bilingualGlossary: model.bilingualGlossary || undefined,
          win: window,
          doc: document,
        };
        var p = typeof docxLib.buildVisualMathDocxAsync === 'function'
          ? Promise.resolve(docxLib.buildVisualMathDocxAsync(model, docxOpts))
          : Promise.resolve(docxLib.buildVisualMathDocx(model, docxOpts));
        return p.then(function (res) {
          if (res && res.bytes && docxLib.downloadDocx(res, window, document)) {
            announce('Downloaded ' + (res.filename || docxOpts.filename) + '.');
            return true;
          }
          announce('This browser could not save the math companion Word file.');
          return false;
        });
      }).catch(function () {
        announce('Could not create the math companion Word handout.');
        return false;
      }).then(function (ok) {
        if (btn) btn.disabled = false;
        return ok;
      });
    });
  }

  function downloadPlaylistDocx(overrides) {
    var ready = built ? Promise.resolve(built) : Promise.resolve(buildNow());
    return ready.then(function () {
      var opts = getPrintOpts(overrides);
      var payload = buildPlaylistDocxPayload(overrides);
      if (!payload) {
        announce('Build the unit playlist before downloading the Word passport.');
        return false;
      }
      var btn = $('download-docx');
      if (btn) btn.disabled = true;
      announce('Preparing Word unit passport (.docx)...');
      return ensureDocxTools().then(function (docxLib) {
        if (!docxLib || !window.AlloPacketZip) {
          announce('Could not load the Word passport builder. Load the page again.');
          return false;
        }
        var res = docxLib.buildPlaylistPassportDocx(payload, {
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
        announce('Could not create the Word unit passport.');
        return false;
      }).then(function (ok) {
        if (btn) btn.disabled = false;
        return ok;
      });
    });
  }

  function downloadClassroomBundle(overrides) {
    var ready = (built && built.html) ? Promise.resolve(built) : Promise.resolve(buildNow());
    return ready.then(function () {
      if (!built || !built.html) {
        announce('Build the unit playlist before downloading the classroom bundle.');
        return false;
      }
      return downloadClassroomBundleReady(overrides);
    });
  }
  function downloadClassroomBundleReady(overrides) {
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      announce('The zip helper did not load. Load the page again.');
      return Promise.resolve(false);
    }
    var opts = getPrintOpts(overrides);
    var payload = buildPlaylistDocxPayload(overrides);
    var passportHtml = buildPrintablePassportHtml(built, overrides);
    if (!payload || !passportHtml) {
      announce('Build the unit playlist before downloading the classroom bundle.');
      return Promise.resolve(false);
    }
    var btn = $('download-bundle');
    if (btn) btn.disabled = true;
    announce('Preparing classroom bundle (.zip)...');
    var plStagesPre = (built && Array.isArray(built.stages) && built.stages.length) ? built.stages : (state && state.stages) || [];
    var plAllCheckPre = plStagesPre.length > 0 && plStagesPre.every(function (st) {
      return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
    });
    return Promise.all([
      ensureDocxTools(),
      plAllCheckPre ? Promise.resolve(null) : ensurePrintCards().catch(function () { return null; })
    ]).then(function (pair) {
      var docxLib = pair[0];
      var printCardsLib = pair[1];
      var docxBytes = null;
      if (docxLib && typeof docxLib.buildPlaylistPassportDocx === 'function') {
        var res = docxLib.buildPlaylistPassportDocx(payload, {
          zip: window.AlloPacketZip,
          filename: '03-Student-Passport-Editable.docx',
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
        });
        if (res && res.bytes) docxBytes = res.bytes;
      }
      var mathDocxPromise = Promise.resolve(null);
      if (docxLib && hasMathPlaylistStages(built)) {
        var mathModel = buildMathCompanionDocxModel(built, overrides);
        if (mathModel && (typeof docxLib.buildVisualMathDocxAsync === 'function' || typeof docxLib.buildVisualMathDocx === 'function')) {
          var mOpts = {
            zip: window.AlloPacketZip,
            filename: '05-Math-Companion-Handout.docx',
            fontFamily: opts.font.docx,
            pageSize: opts.pageSize,
            bilingualLang: mathModel.bilingualLang || '',
            bilingualGlossary: mathModel.bilingualGlossary || undefined,
            win: window,
            doc: document,
          };
          mathDocxPromise = (typeof docxLib.buildVisualMathDocxAsync === 'function'
            ? Promise.resolve(docxLib.buildVisualMathDocxAsync(mathModel, mOpts))
            : Promise.resolve(docxLib.buildVisualMathDocx(mathModel, mOpts))
          ).then(function (r) { return r && r.bytes ? r.bytes : null; }, function () { return null; });
        }
      }
      return mathDocxPromise.then(function (mathDocxBytes) {
      var zip = window.AlloPacketZip.create();
      var enc = new TextEncoder();
      var bundleFiles = [
        { name: '01-Unit-Playlist.html', role: 'Student digital', note: 'Offline multi-stage Unit Learning Playlist (open in any browser)' },
        { name: '02-Student-Passport-Printable.html', role: 'Student paper', note: 'Printable monochrome Student Unit Passport' },
      ];
      zip.add('01-Unit-Playlist.html', enc.encode(built.html));
      zip.add('02-Student-Passport-Printable.html', enc.encode(passportHtml));
      if (docxBytes) {
        zip.add('03-Student-Passport-Editable.docx', docxBytes);
        bundleFiles.push({ name: '03-Student-Passport-Editable.docx', role: 'Editable Word', note: 'Editable Word Student Unit Passport (.docx)' });
      }
      if (!plAllCheckPre && printCardsLib && typeof printCardsLib.buildPlaylistDiScriptHtml === 'function') {
        var scriptHtml = printCardsLib.buildPlaylistDiScriptHtml(playlistDiScriptState(built));
        if (scriptHtml) {
          zip.add('04-Unit-Teacher-Script.html', enc.encode(scriptHtml));
          bundleFiles.push({ name: '04-Unit-Teacher-Script.html', role: 'Teacher script', note: 'Direct Instruction Teacher launch guide (I do, we do, you do)' });
        }
      }
      if (mathDocxBytes) {
        zip.add('05-Math-Companion-Handout.docx', mathDocxBytes);
        bundleFiles.push({ name: '05-Math-Companion-Handout.docx', role: 'Editable Word math handout', note: 'Editable Word math companion worksheet with workspaces and Teacher Answer Key (.docx)' });
      }
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
        var plStages = (built && Array.isArray(built.stages) && built.stages.length) ? built.stages : (state && state.stages) || [];
        var plAllCheck = plStages.length > 0 && plStages.every(function (st) {
          return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
        });
        zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
          title: (state && state.title) || 'Unit Learning Playlist',
          maker: 'Unit Learning Playlist Builder',
          mode: plAllCheck ? 'probe' : 'practice',
          fontFamily: opts.font.docx,
          pageSize: opts.pageSize,
          homeLanguages: plAllCheck ? [] : (state && state.homeLanguages),
          stationMode: !!(state && state.stationMode),
          files: bundleFiles,
        })));
      }
      var parts = zip.finish();
      var stem = String(built.plain || built.name || 'unit-playlist').replace(/\.html$/i, '') || 'unit-playlist';
      var zname = stem + '-classroom-bundle.zip';
      downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
      announce('Downloaded ' + zname + '.');
      return true;
      });
    }).catch(function () {
      announce('Could not create the classroom bundle.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  var READ_ALOUD_SCRIPT_MAP = {
    manipulatives: { file: 'packets_read_aloud_manipulatives.js', key: 'manipulatives', attr: 'data-ra-manip' },
    stemLab: { file: 'packets_read_aloud_stem_lab.js', key: 'stem_lab', attr: 'data-ra-stem' },
    lifeSkills: { file: 'packets_read_aloud_life_skills.js', key: 'life_skills', attr: 'data-ra-life' },
    sel: { file: 'packets_read_aloud_sel.js', key: 'sel', attr: 'data-ra-sel' },
    choice: { file: 'packets_read_aloud_choice.js', key: 'choice', attr: 'data-ra-choice' },
    mathPlacement: { file: 'packets_math_secondary_audio_shards/index.js', key: 'math_secondary', attr: 'data-ra-math-sec', loaderGlobal: 'AlloPacketReadAloudMathSecondaryLoader' },
    mathSecondary: { file: 'packets_math_secondary_audio_shards/index.js', key: 'math_secondary', attr: 'data-ra-math-sec', loaderGlobal: 'AlloPacketReadAloudMathSecondaryLoader' },
  };
  function isJsdomEnv() {
    return typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''));
  }
  function ensureOptionalStageScripts(stages) {
    if (isJsdomEnv()) return null;
    var tasks = [];
    var seen = Object.create(null);
    (stages || []).forEach(function (st) {
      var src = st && st.source;
      var raSpec = READ_ALOUD_SCRIPT_MAP[src];
      if (raSpec && !seen[raSpec.file]) {
        seen[raSpec.file] = true;
        if (raSpec.loaderGlobal) {
          var hasLoader = function () { return !!window[raSpec.loaderGlobal]; };
          tasks.push(loadLocalScript(raSpec.file, raSpec.attr, hasLoader).then(function () {
            var ldr = window[raSpec.loaderGlobal];
            return (ldr && typeof ldr.ensureAll === 'function') ? ldr.ensureAll() : null;
          }).catch(function () {}));
        } else {
          var hasClips = function () { return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips[raSpec.key]); };
          if (!hasClips()) tasks.push(loadLocalScript(raSpec.file, raSpec.attr, hasClips));
        }
      }
      var blks = (st && Array.isArray(st.blocks) && st.blocks.length) ? st.blocks : (st && st.activity ? [{ activity: st.activity }] : []);
      blks.forEach(function (b) {
        var act = b && b.activity;
        var actSrc = builder && typeof builder.describeActivity === 'function' && builder.describeActivity(act) ? builder.describeActivity(act).source : '';
        if ((src === 'wordSounds' || actSrc === 'wordSounds') && !seen['word_sounds_core.js'] && !window.WS_CORE && typeof window.createWordSoundsCore !== 'function') {
          seen['word_sounds_core.js'] = true;
          tasks.push(loadLocalScript('word_sounds_core.js', 'data-allo-wscore', function () { return !!(window.WS_CORE || typeof window.createWordSoundsCore === 'function'); }));
        }
        if ((src === 'aac' || act === 'aac_board') && !seen['packet_aac_builder.js'] && !window.AlloPacketAac) {
          seen['packet_aac_builder.js'] = true;
          tasks.push(loadLocalScript('packet_aac_builder.js', 'data-allo-aac', function () { return !!window.AlloPacketAac; }));
        }
        if ((src === 'morphology' || actSrc === 'morphology' || /^morph_/.test(String(act || ''))) && !seen['packet_morphology_builder.js'] && !window.AlloPacketMorphology) {
          seen['packet_morphology_builder.js'] = true;
          tasks.push(loadLocalScript('packets_morphology_bank.js', 'data-allo-morph-bank', function () { return !!window.AlloMorphologyBank; }).then(function () {
            return loadLocalScript('packet_morphology_builder.js', 'data-allo-morph-builder', function () { return !!window.AlloPacketMorphology; });
          }));
        }
        if ((src === 'comprehension' || actSrc === 'comprehension' || /^comp_/.test(String(act || ''))) && !seen['packet_comprehension_builder.js'] && !window.AlloPacketComprehension) {
          seen['packet_comprehension_builder.js'] = true;
          tasks.push(loadLocalScript('packets_comp_passages.js', 'data-allo-comp-bank', function () { return !!window.AlloCompPassages; }).then(function () {
            return loadLocalScript('packet_comprehension_builder.js', 'data-allo-comp-builder', function () { return !!window.AlloPacketComprehension; });
          }));
        }
        if ((src === 'grammar' || actSrc === 'grammar' || /^gram_/.test(String(act || ''))) && !seen['packet_grammar_builder.js'] && !window.AlloPacketGrammar) {
          seen['packet_grammar_builder.js'] = true;
          tasks.push(loadLocalScript('packets_grammar_bank.js', 'data-allo-gram-bank', function () { return !!window.AlloGrammarBank; }).then(function () {
            return loadLocalScript('packet_grammar_builder.js', 'data-allo-gram-builder', function () { return !!window.AlloPacketGrammar; });
          }));
        }
        if ((src === 'mathPlacement' || actSrc === 'mathPlacement' || /^(?:math_placement_|math_visual_)/.test(String(act || ''))) && !seen['packet_math_placement_builder.js'] && !window.AlloPacketMathPlacement) {
          seen['packet_math_placement_builder.js'] = true;
          tasks.push(loadLocalScript('packet_math_placement_builder.js', 'data-allo-math-placement', function () { return !!window.AlloPacketMathPlacement; }));
        }
        if ((src === 'mathSecondary' || actSrc === 'mathSecondary' || /^math_sec_/.test(String(act || ''))) && !seen['packet_math_secondary_builder.js'] && !window.AlloPacketMathSecondary) {
          seen['packet_math_secondary_builder.js'] = true;
          tasks.push(
            loadLocalScript('packets_math_render.js', 'data-allo-math-render', function () { return !!window.AlloPacketMathRender; }).catch(function () {}).then(function () {
              return loadLocalScript('packet_math_secondary_builder.js', 'data-allo-math-secondary', function () { return !!window.AlloPacketMathSecondary; });
            })
          );
        }
        if ((src === 'mathSecondary' || src === 'mathPlacement' || actSrc === 'mathSecondary' || actSrc === 'mathPlacement' || /^(?:math_sec_|math_placement_|math_visual_)/.test(String(act || ''))) && !seen['packets_math_secondary_audio_shards/index.js']) {
          seen['packets_math_secondary_audio_shards/index.js'] = true;
          var hasSecLoader = function () { return !!window.AlloPacketReadAloudMathSecondaryLoader; };
          tasks.push(loadLocalScript('packets_math_secondary_audio_shards/index.js', 'data-ra-math-sec', hasSecLoader).then(function () {
            var ldr = window.AlloPacketReadAloudMathSecondaryLoader;
            return (ldr && typeof ldr.ensureAll === 'function') ? ldr.ensureAll() : null;
          }).catch(function () {}));
        }
      });
    });
    return tasks.length ? Promise.all(tasks) : null;
  }

  function formatPlaylistOutline(result) {
    if (!result || !Array.isArray(result.stages)) return '';
    var lines = [];
    lines.push('AlloFlow Unit Playlist \u2014 ' + ((state && state.title) || result.title || 'Unit Playlist'));
    lines.push('Summary: ' + result.stages.length + ' stages \u00b7 ' + result.itemCount + ' items \u00b7 ' + fileSize(result.bytes) + ' offline single file');
    var domains = [];
    result.stages.forEach(function (s) {
      var d = s.domain || (builder && typeof builder.describeActivity === 'function' && builder.describeActivity(s.activity) && builder.describeActivity(s.activity).domain) || '';
      if (d && domains.indexOf(d) < 0) domains.push(d);
    });
    if (domains.length) lines.push('Subjects: ' + domains.join(', '));
    lines.push('');
    lines.push('Stages:');
    result.stages.forEach(function (s, idx) {
      var d = s.domain || (builder && typeof builder.describeActivity === 'function' && builder.describeActivity(s.activity) && builder.describeActivity(s.activity).domain) || '';
      lines.push((idx + 1) + '. ' + s.label + (d ? (' (' + d + ')') : ''));
    });
    lines.push('');
    var langs = state && Array.isArray(state.homeLanguages) && state.homeLanguages.length ? state.homeLanguages.join(', ').toUpperCase() : 'English only';
    var allCheckOutline = result.stages.length > 0 && result.stages.every(function (s) {
      return s && (s.mode === 'probe' || s.mode === 'check' || CHECK_ONLY_ACTS[s.activity]);
    });
    var glossN = allCheckOutline ? 0 : Object.keys(parseGlossaryText(state && state.glossaryText)).length;
    lines.push('Home languages: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Mastery branching: ' + (allCheckOutline ? 'Off (Check mode)' : (state && state.adaptiveScaffold ? 'On' : 'Off')) + (state && state.stationMode ? ' \u00b7 Station Mode on' : ''));
    var hasCheckStage = result.stages.some(function (s) {
      return s && (s.mode === 'probe' || s.mode === 'check' || CHECK_ONLY_ACTS[s.activity]);
    });
    if (allCheckOutline) {
      lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in scored Check stages.');
    } else {
      lines.push('Scaffolds: Practice worked examples and stage roadmap included in Practice stages' + (state && state.adaptiveScaffold ? ' (adaptive hints on)' : '') + '.');
      if (hasCheckStage) {
        lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in scored Check stages.');
      }
    }
    lines.push('Runs offline with zero AI and zero network connections.');
    return lines.join('\n');
  }

  function mountPlaylistOutlineCopy() {
    var rows = $('summary-rows');
    if (!rows || !rows.parentNode || $('pl-copy-outline')) return;
    var wrap = el('p', 'row');
    wrap.id = 'pl-copy-outline-row';
    var btn = el('button', 'btn btn-text btn-small', 'Copy unit outline');
    btn.type = 'button';
    btn.id = 'pl-copy-outline';
    btn.setAttribute('data-copy-playlist-outline', '1');
    var said = el('span', 'hint', '');
    said.id = 'pl-copy-outline-said';
    said.setAttribute('role', 'status');
    btn.addEventListener('click', function () {
      var text = formatPlaylistOutline(built);
      if (!text) return;
      var onCopied = function () {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy unit outline'; }, 2000);
        said.textContent = 'Copied unit outline to clipboard.';
        announce('Copied unit outline to clipboard.');
      };
      copyTextSafe(text, onCopied, function () {
        said.textContent = 'Could not copy unit outline on this browser.';
      });
    });
    wrap.appendChild(btn);
    wrap.appendChild(said);
    rows.parentNode.insertBefore(wrap, rows.nextSibling);
  }

  var buildRun = 0;
  function buildNow() {
    if (state.stages.some(function (st) { return st.heldImport; })) {
      built = null;
      setText('step-2-problem', validateStep2());
      return Promise.resolve(null);
    }
    var mine = ++buildRun;
    var pending = ensureOptionalStageScripts(state && state.stages);
    if (pending) {
      $('making').hidden = false;
      setText('making-line', 'Loading stage supports in this browser tab...');
      return pending.then(function () {
        if (mine !== buildRun || step !== 3) return null;
        buildNowSync();
        return built;
      }, function () {
        if (mine !== buildRun || step !== 3) return null;
        buildNowSync();
        return built;
      });
    }
    buildNowSync();
    return Promise.resolve(built);
  }

  function buildNowSync() {
    resetPreview();
    built = null;
    $('build-problem').hidden = true;
    $('summary').hidden = true;
    $('save').hidden = true;
    $('try').hidden = true;
    $('after-save').hidden = true;
    $('making').hidden = false;
    drawPaperSheet(null);
    setText('making-line', 'Assembling the unit playlist in this browser tab...');

    try {
      var list = batchList();
      var singleCode = list.names.length === 1 ? list.names[0] : '';
      var qrKey = String(state.qrPublicKey || '').trim() || undefined;
      var allCheckBuild = Array.isArray(state.stages) && state.stages.length > 0 && state.stages.every(function (st) {
        return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
      });
      var anyCheckBuild = Array.isArray(state.stages) && state.stages.some(function (st) {
        return st && (st.mode === 'probe' || st.mode === 'check' || CHECK_ONLY_ACTS[st.activity]);
      });
      var wsCore = window.WS_CORE || (typeof window.createWordSoundsCore === 'function' ? (window.WS_CORE = window.createWordSoundsCore()) : undefined);
      var result = builder.buildPlaylistPacket({
        loader: loader,
        core: wsCore,
        arcId: state.arcId || undefined,
        title: String(state.title || '').trim() || 'Unit Learning Playlist',
        stages: state.stages,
        adaptiveScaffold: !!state.adaptiveScaffold && !allCheckBuild,
        homeLanguages: state.homeLanguages.slice(),
        bilingualGlossary: anyCheckBuild ? undefined : parseGlossaryText(state.glossaryText),
        stationMode: !!state.stationMode,
        qrPublicKey: qrKey,
        qrCrypto: window.AlloPacketQrCrypto,
        stationBilingual: bilingualMod,
        mathRender: window.AlloPacketMathRender || null,
        learner: singleCode,
      });
      built = result;
      $('making').hidden = true;
      $('summary').hidden = false;
      $('save').hidden = false;
      $('try').hidden = false;
      var plActionsRow = $('save') && $('save').parentNode;
      if (plActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        window.AlloPacketHandoff.renderReadinessBar(plActionsRow, {
          bytes: result.bytes,
          homeLanguages: state.homeLanguages,
          stationMode: !!state.stationMode,
          qrSealed: !!qrKey,
          extra: result.stages.length + (result.stages.length === 1 ? ' stage' : ' stages'),
        });
      }

      setText('summary-facts', result.name + ' (' + fileSize(result.bytes) + ') \u2014 ' + result.stages.length + ' stages, ' + result.itemCount + ' items, offline single file.');
      var meterParts = ['Size: ' + fileSize(result.bytes)];
      if (result.bytes >= 10 * 1024 * 1024) {
        meterParts.push('Over 10 MB — consider splitting into two files for slower classroom connections.');
      }
      if (result.itemCount > 16 && qrKey) {
        meterParts.push('More than 16 items: Sealed QR fits compactly by omitting some right-answer wording; save JSON/CSV if you want full item text.');
      } else if (result.itemCount > 16) {
        meterParts.push('Best turned in by CSV or JSON results file (over 16 items).');
      } else if (qrKey) {
        meterParts.push('Fits cleanly in one Sealed QR code or CSV/JSON file.');
      }
      setText('playlist-meter', meterParts.join(' \u00b7 '));
      sizeWarning(result.bytes);
      setText('making-said', 'The file is ready: ' + result.name);
      announce('Built unit playlist: ' + result.name + '.');

      var rows = $('summary-rows');
      rows.textContent = '';
      var addRow = function (k, v) {
        rows.appendChild(el('dt', '', k));
        rows.appendChild(el('dd', '', v));
      };
      addRow('Unit stages', result.stages.map(function (s, i) { return (i + 1) + '. ' + s.label; }).join(' \u2192 '));
      var subjList = [];
      result.stages.forEach(function (s) {
        var d = s.domain || (builder && typeof builder.describeActivity === 'function' && builder.describeActivity(s.activity) && builder.describeActivity(s.activity).domain) || '';
        if (d && subjList.indexOf(d) < 0) subjList.push(d);
      });
      if (subjList.length) addRow('Subjects', subjList.join(', '));
      addRow('Total items', String(result.itemCount));
      addRow('Mastery branching', allCheckBuild ? 'Off (Check mode)' : (state.adaptiveScaffold ? 'On (hints & stretch items)' : 'Off'));
      addRow('File size', fileSize(result.bytes));
      addRow('Home languages', state.homeLanguages.length ? state.homeLanguages.join(', ') : 'English only');
      addRow('Station Mode', state.stationMode ? 'On (shared-device reset)' : 'Off');
      addRow('Sealed QR', qrKey ? 'Enabled' : 'Off');
      addRow('Network access', 'None (connect-src none)');
      mountPlaylistOutlineCopy();

      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(new Blob([result.html], { type: 'text/html;charset=utf-8' }));
        $('try').setAttribute('href', TRY_PAGE + '#' + previewUrl);
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.hostPreview === 'function') {
          previewSession = window.AlloPacketHandoff.hostPreview({ url: previewUrl, html: result.html });
        }
      } else {
        $('try').setAttribute('href', TRY_PAGE);
      }
      drawPaperSheet(result);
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
    var h = studioHelpers();
    if (h && typeof h.downloadBlob === 'function') {
      if (!h.downloadBlob(document, window, filename, blob, undefined, { revokeMs: 60000 })) throw new Error(CANNOT_SAVE_SAID);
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
      var usedNames = Object.create(null);
      list.names.forEach(function (who) {
        var html = builder.withCodeName(built.baseHtml, who);
        var fname = builder.fileName(built.lesson.title, who);
        var low = fname.toLowerCase();
        if (usedNames[low]) {
          var dupN = usedNames[low] + 1;
          var dot = fname.lastIndexOf('.');
          var basePart = dot > 0 ? fname.slice(0, dot) : fname;
          var extPart = dot > 0 ? fname.slice(dot) : '';
          while (usedNames[(basePart + '-' + dupN + extPart).toLowerCase()]) dupN += 1;
          usedNames[low] = dupN;
          fname = basePart + '-' + dupN + extPart;
        }
        usedNames[fname.toLowerCase()] = 1;
        zip.add(fname, enc.encode(html));
      });
      var parts = zip.finish();
      var zname = built.plain.replace(/\.html$/, '') + '__' + list.names.length + '-students.zip';
      downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
      setText('batch-said', 'Saved ' + zname + ' (' + fileSize(zip.bytes) + ').');
      announce('Saved ' + zname + '.');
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
    if (step !== 3 && next !== 3) buildRun += 1;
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
      scrollIntoViewRespectingMotion($('step-' + step), { block: 'start' });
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
    state.arcId = res.arcId || '';
    state.title = res.title || state.title;
    state.stages = Array.isArray(res.stages) && res.stages.length >= builder.MIN_STAGES ? res.stages.slice(0, builder.MAX_STAGES) : state.stages;
    state.adaptiveScaffold = !!res.adaptiveScaffold;
    state.homeLanguages = Array.isArray(res.homeLanguages) ? res.homeLanguages.slice() : [];
    state.glossaryText = formatGlossaryText(res.bilingualGlossary || {});
    state.stationMode = !!res.stationMode;
    state.qrPublicKey = typeof res.qrPublicKey === 'string' ? res.qrPublicKey : '';
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    remember();
    gotoStep(2, false);
  }

  function applyDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'playlist') return;
    if (draft.arcId && builder.arcById(draft.arcId)) {
      var arc = builder.arcById(draft.arcId);
      state.arcId = arc.id;
      state.title = draft.title || arc.title;
      state.stages = stagesForArc(arc);
    } else if (Array.isArray(draft.stageIds) && draft.stageIds.length >= builder.MIN_STAGES) {
      state.arcId = '';
      state.title = draft.title || 'Unit Learning Playlist';
      state.stages = draft.stageIds.slice(0, builder.MAX_STAGES).map(stageEntryFromCatalog).filter(Boolean);
    }
    if (typeof draft.adaptiveScaffold === 'boolean') state.adaptiveScaffold = draft.adaptiveScaffold;
    if (Array.isArray(draft.homeLanguages)) {
      state.homeLanguages = draft.homeLanguages.filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c); });
    } else {
      state.homeLanguages = [];
    }
    if (draft.bilingualGlossary && typeof draft.bilingualGlossary === 'object' && !Array.isArray(draft.bilingualGlossary)) {
      state.glossaryText = formatGlossaryText(draft.bilingualGlossary);
    } else if (typeof draft.glossaryText === 'string') {
      state.glossaryText = draft.glossaryText;
    } else {
      state.glossaryText = '';
    }
    state.stationMode = draft.stationMode === true;
    state.qrPublicKey = typeof draft.qrPublicKey === 'string' ? draft.qrPublicKey.trim() : '';
    if ($('f-batch-names')) {
      $('f-batch-names').value = Array.isArray(draft.studentCodes) ? draft.studentCodes.filter(Boolean).join('\n') : '';
    }
    remember();
    gotoStep(2, false);
    showReopenNote('Loaded starter playlist "' + state.title + '" from the Starter Pack Library.', [], null);
  }

  var reopenPending = null;

  function handleReopenBytes(bytes, fileName) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = builder.readPlaylistPacket(u8, verifyCore);
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(u8, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-playlist.html') ? owner : res.page;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && targetPage.href !== 'packets-playlist.html') {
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
    showReopenNote('Loaded "' + res.title + '" (' + res.stages.length + ' stages) into the editor.', res.notes, null);
  }

  function handleReopenFile(file) {
    if (!file) return;
    if (!isFileWithinLimit(file, MAX_REOPEN_BYTES)) {
      reopenPending = null;
      showReopenNote('That file is larger than 60 MB.', [], null);
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { handleReopenBytes(new Uint8Array(reader.result), file.name); };
    reader.onerror = function () { reopenPending = null; showReopenNote('This browser could not read that file.', [], null); };
    reader.readAsArrayBuffer(file);
  }

  function importStageBytes(bytes, fileName, fromHandoff) {
    if (!builder || typeof builder.importPacketAsStage !== 'function') return;
    if (state.stages.length >= builder.MAX_STAGES) {
      setText('import-stage-said', 'This playlist already has ' + builder.MAX_STAGES + ' stages. Remove one before adding another packet.');
      return;
    }
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = builder.importPacketAsStage(u8, { verifyCore: verifyCore });
    if (!res.ok) {
      setText('import-stage-said', res.why || 'Could not add that file as a playlist stage.');
      if (fromHandoff) showReopenNote(res.why || 'Could not add that file as a playlist stage.', [], null);
      return;
    }
    state.stages.push(res.stage);
    state.arcId = '';
    remember();
    gotoStep(2, false);
    var addedIdx = state.stages.length - 1;
    drawStageList({ idx: addedIdx, role: 'label' });
    var note = 'Added "' + res.stage.label + '" (' + (fileName || 'packet.html') + ') as Stage ' + state.stages.length + '.';
    setText('import-stage-said', note);
    if (fromHandoff) showReopenNote(note, [], null);
    announce(note);
  }

  function handleImportStageFile(file) {
    if (!file) return;
    if (!isFileWithinLimit(file, MAX_REOPEN_BYTES)) {
      setText('import-stage-said', 'That file is larger than 60 MB.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { importStageBytes(new Uint8Array(reader.result), file.name, false); };
    reader.onerror = function () { setText('import-stage-said', 'This browser could not read that file.'); };
    reader.readAsArrayBuffer(file);
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    var sh = window.AlloStudioHelpers || window.AlloPacketStudioHelpers || null;
    var h = window.location ? String(window.location.hash || '') : '';
    var plKind = '', plScript = false, plLearners = [];
    if (sh && typeof sh.parseLearnersHash === 'function') {
      plLearners = sh.parseLearnersHash(h);
    }
    if (h && h.charAt(0) === '#') {
      h.slice(1).split('&').forEach(function (seg) {
        var low = String(seg || '').trim().toLowerCase();
        if (low === 'check-mode') plKind = 'check';
        else if (low === 'practice-mode' && plKind !== 'check') plKind = 'practice';
        else if (low === 'script=1') plScript = true;
      });
    }
    if (plLearners.length) {
      if (sh && typeof sh.mountLearnersRibbon === 'function') {
        sh.mountLearnersRibbon(document, { learners: plLearners, label: 'Small-group learners' });
      }
      if ($('f-batch-names') && !String($('f-batch-names').value || '').trim()) {
        $('f-batch-names').value = plLearners.join('\n');
        try { $('f-batch-names').dispatchEvent(new window.Event('input', { bubbles: true })); } catch (_) {}
      }
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    }
    if (plKind || plScript) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      if (plScript && plKind !== 'check' && state && Array.isArray(state.stages) && state.stages.length) {
        var openHashPlScript = function () {
          var st = playlistDiScriptState(built);
          var allCheck = st.stages.length > 0 && st.stages.every(function (x) { return x.mode === 'probe'; });
          if (!st.stages.length || allCheck) return;
          ensurePrintCards().then(function (pc) {
            if (pc && typeof pc.openPlaylistDiScript === 'function') pc.openPlaylistDiScript(st);
          }).catch(function () {});
        };
        if (built) openHashPlScript();
        else Promise.resolve(buildNow()).then(openHashPlScript);
      }
      return;
    }
    if (!handoff) return;
    if (h === (handoff.PLAYLIST_HASH || '#add-playlist-stage') && typeof handoff.takePlaylistStage === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takePlaylistStage().then(function (file) {
        if (file && file.bytes) importStageBytes(file.bytes, file.name, true);
      }, function () {});
    } else if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (draft) applyDraft(draft);
      }, function () {});
    } else if (h === (handoff.HASH || '#open-file') && typeof handoff.take === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.take().then(function (file) {
        if (file && file.bytes) {
          var wantHandedScript = file.openScript === true;
          handleReopenBytes(file.bytes, file.name);
          if (wantHandedScript) {
            var openPlScript = function () {
              var st = playlistDiScriptState(built);
              var allCheck = st.stages.length > 0 && st.stages.every(function (x) { return x.mode === 'probe'; });
              if (!st.stages.length || allCheck) return;
              ensurePrintCards().then(function (pc) {
                if (pc && typeof pc.openPlaylistDiScript === 'function') pc.openPlaylistDiScript(st);
              }).catch(function () {});
            };
            if (built) openPlScript();
            else Promise.resolve(buildNow()).then(openPlScript);
          }
        }
      }, function () {});
    }
  }

  function wireEvents() {
    $('btn-add-stage').addEventListener('click', function () {
      if (state.stages.length >= builder.MAX_STAGES) return;
      var stageId = $('f-add-stage').value;
      var entry = stageEntryFromCatalog(stageId);
      if (!entry) return;
      state.stages.push(entry);
      state.arcId = '';
      remember();
      var addedIdx = state.stages.length - 1;
      drawStageList({ idx: addedIdx, role: 'label' });
      announce('Added stage ' + entry.label + '.');
    });
    if ($('btn-import-packet') && $('f-import-packet')) {
      $('btn-import-packet').addEventListener('click', function () { $('f-import-packet').click(); });
      $('f-import-packet').addEventListener('change', function (e) {
        if (e.target.files && e.target.files[0]) handleImportStageFile(e.target.files[0]);
        e.target.value = '';
      });
      if (typeof window.showDirectoryPicker === 'function' && !$('btn-import-folder') && $('btn-import-packet').parentNode) {
        var impFolderBtn = el('button', 'btn', 'Add folder of packets');
        impFolderBtn.type = 'button';
        impFolderBtn.id = 'btn-import-folder';
        impFolderBtn.addEventListener('click', function () {
          if (state.stages.length >= builder.MAX_STAGES) {
            setText('import-stage-said', 'This playlist already has the maximum of ' + builder.MAX_STAGES + ' stages.');
            return;
          }
          var pickP;
          try { pickP = window.showDirectoryPicker({ mode: 'read' }); }
          catch (_) { setText('import-stage-said', 'Could not open that folder. Use Add any saved packet (.html) instead.'); return; }
          Promise.resolve(pickP).then(async function (dir) {
            var found = [];
            var walk = async function (handle, depth) {
              if (!handle || depth > 2 || found.length >= 25) return;
              var iter = typeof handle.values === 'function' ? handle.values() : (typeof handle.entries === 'function' ? handle.entries() : null);
              if (!iter) return;
              for await (var entry of iter) {
                if (found.length >= 25) break;
                var item = Array.isArray(entry) ? entry[1] : entry;
                if (!item || !item.name || item.name.charAt(0) === '.') continue;
                if (item.kind === 'file' && /\.html?$/i.test(item.name)) {
                  try { found.push(await item.getFile()); } catch (_) {}
                } else if (item.kind === 'directory' && depth < 2) {
                  try { await walk(item, depth + 1); } catch (_) {}
                }
              }
            };
            await walk(dir, 0);
            found.sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || '')); });
            if (!found.length) {
              setText('import-stage-said', 'No .html packet files were found in that folder.');
              return;
            }
            var beforeCount = state.stages.length;
            for (var i = 0; i < found.length && state.stages.length < builder.MAX_STAGES; i++) {
              var f = found[i];
              if (!isFileWithinLimit(f, MAX_REOPEN_BYTES)) continue;
              try {
                var ab = typeof f.arrayBuffer === 'function' ? await f.arrayBuffer() : await new Promise(function (res, rej) {
                  var fr = new FileReader();
                  fr.onload = function () { res(fr.result); };
                  fr.onerror = function () { rej(new Error('read')); };
                  fr.readAsArrayBuffer(f);
                });
                importStageBytes(new Uint8Array(ab), f.name, false);
              } catch (_) {}
            }
            var addedCount = state.stages.length - beforeCount;
            if (addedCount > 0) {
              var msg = 'Added ' + addedCount + ' stage' + (addedCount === 1 ? '' : 's') + ' from folder (' + state.stages.length + ' of ' + builder.MAX_STAGES + ' total).';
              setText('import-stage-said', msg);
              announce(msg);
            } else {
              setText('import-stage-said', 'No compatible offline Packets files were added from that folder.');
            }
          }, function (err) {
            if (err && err.name === 'AbortError') return;
            setText('import-stage-said', 'Could not open that folder. Use Add any saved packet (.html) instead.');
          });
        });
        $('btn-import-packet').parentNode.insertBefore(impFolderBtn, $('btn-import-packet').nextSibling);
      }
    }
    var stageListEl = $('stage-list');
    if (stageListEl) {
      stageListEl.addEventListener('dragover', function (e) { e.preventDefault(); });
      stageListEl.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          e.preventDefault();
          handleImportStageFile(e.dataTransfer.files[0]);
        }
      });
    }

    $('f-adaptive').addEventListener('change', function (e) { state.adaptiveScaffold = !!e.target.checked; remember(); updateSupportsSummary(); });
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
      (function (tab, idx) {
        tab.addEventListener('click', function () { gotoStep(Number(tab.getAttribute('data-go')) || 1, true); });
        tab.addEventListener('keydown', function (ev) {
          if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
          ev.preventDefault();
          var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          if (tabs[targetIdx] && typeof tabs[targetIdx].focus === 'function') tabs[targetIdx].focus();
        });
      })(tabs[ti], ti);
    }
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.target && ev.target.closest && ev.target.closest('[role="dialog"]')) return;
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
        var active = document.activeElement;
        var fold = active && typeof active.closest === 'function' ? active.closest('details[open]') : null;
        if (fold) {
          ev.preventDefault();
          fold.open = false;
          var sum = fold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          announce('Collapsed section.');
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

    var paperFold = $('paper-pl-fold');
    if (paperFold) {
      paperFold.addEventListener('toggle', function () {
        var sheet = $('paper-pl-sheet');
        if (sheet) sheet.hidden = !(paperFold.open && sheet.getAttribute('data-ready') === '1');
      });
    }
    var paperBtn = $('print-paper-pl');
    if (paperBtn) {
      paperBtn.addEventListener('click', function () {
        var doPrint = function () {
          var sheet = $('paper-pl-sheet');
          if (!sheet || sheet.getAttribute('data-ready') !== '1') return;
          if (paperFold) paperFold.open = true;
          sheet.hidden = false;
          announce('Opening print dialog for the student unit passport.');
          try { window.print(); } catch (_) {}
        };
        if (built) { doPrint(); return; }
        Promise.resolve(buildNow()).then(doPrint);
      });
    }
    var diScriptBtn = $('print-pl-di-script');
    if (diScriptBtn) {
      diScriptBtn.addEventListener('click', function () {
        var openScript = function () {
          var st = playlistDiScriptState(built);
          var allCheck = st.stages.length > 0 && st.stages.every(function (x) { return x.mode === 'probe'; });
          if (!st.stages.length || allCheck) return;
          ensurePrintCards().then(function (pc) {
            if (pc && typeof pc.openPlaylistDiScript === 'function') pc.openPlaylistDiScript(st);
          }).catch(function () {
            announce('Could not open the Teacher script on this browser.');
          });
        };
        if (built) { openScript(); return; }
        Promise.resolve(buildNow()).then(openScript);
      });
    }
    var docxBtn = $('download-docx');
    if (docxBtn) {
      docxBtn.addEventListener('click', function () { downloadPlaylistDocx(); });
    }
    var bundleBtn = $('download-bundle');
    if ($('btn-pl-family-note')) {
      $('btn-pl-family-note').addEventListener('click', function () {
        var btn = $('btn-pl-family-note');
        btn.disabled = true;
        loadLocalScript('packets_family_note.js', 'data-allo-family-note', function () {
          return !!(window.AlloPacketFamilyNote && typeof window.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml === 'function');
        }).then(function (ok) {
          if (!ok) { announce('Could not load the Family Unit Note builder.'); return; }
          var stages = (built && Array.isArray(built.stages) && built.stages.length) ? built.stages : ((state && Array.isArray(state.stages)) ? state.stages : []);
          var items = stages.slice(0, 8).map(function (st, idx) {
            return { primary: 'Stage ' + (idx + 1) + ': ' + String((st && (st.title || st.label || st.activity)) || 'Practice'), secondary: String((st && st.summary) || '') };
          });
          var title = String((built && built.title) || (state && state.title) || 'Unit Playlist').trim();
          var firstLang = (state && Array.isArray(state.homeLanguages) && state.homeLanguages[0]) || 'en';
          var html = window.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml({
            title: title,
            studioLabel: 'AlloFlow Unit Playlist',
            homeLang: firstLang,
            literacySkill: 'comprehension_talk',
            items: items,
            stationBilingual: window.AlloPacketStationBilingual,
          });
          var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'unit-playlist';
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = slug + '__family-unit-note.html';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          announce('Downloaded 2-up Family Unit Note (' + slug + '__family-unit-note.html).');
        }).finally(function () { btn.disabled = false; });
      });
    }
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () { downloadClassroomBundle(); });
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.redirect === 'function' && bundleBtn.parentNode) {
        if (!$('send-docx-drive')) {
          var docxDriveBtn = el('button', 'btn btn-small', 'Send passport to Google Docs');
          docxDriveBtn.type = 'button';
          docxDriveBtn.id = 'send-docx-drive';
          docxDriveBtn.addEventListener('click', function () { handoffPlaylistDocxToDrive(); });
          bundleBtn.parentNode.appendChild(docxDriveBtn);
        }
        if (!$('send-html-drive')) {
          var htmlDriveBtn = el('button', 'btn btn-small', 'Send playlist to Google Drive');
          htmlDriveBtn.type = 'button';
          htmlDriveBtn.id = 'send-html-drive';
          htmlDriveBtn.addEventListener('click', function () { handoffPlaylistHtmlToDrive(); });
          bundleBtn.parentNode.appendChild(htmlDriveBtn);
        }
      }
    }
    var refreshPrintOpts = function () {
      if ($('f-ws-font')) state.wsFont = normalizePrintFont($('f-ws-font').value);
      if ($('f-ws-page-size')) state.wsPageSize = normalizePageSize($('f-ws-page-size').value);
      remember();
      if (built) drawPaperSheet(built);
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

    $('forget').addEventListener('click', function () {
      try { var ls = safeLocalStorage(); if (ls && typeof ls.removeItem === 'function') ls.removeItem(STORE_KEY); } catch (_) {}
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.clearSavedQrPublicKey === 'function') window.AlloPacketHandoff.clearSavedQrPublicKey();
      state = defaultState();
      applyCvdPalette(false);
      if ($('f-batch-names')) $('f-batch-names').value = '';
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      setText('forget-said', 'Choices removed on this device.');
      announce('Choices removed on this device.');
      gotoStep(1, false);
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    builder = window.AlloPacketPlaylist || null;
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
    ensureSrStatus();
    mountCvdPaletteToggle();
    setupPlaylistDraft();
    if ($('f-ws-font')) $('f-ws-font').value = normalizePrintFont(state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = normalizePageSize(state.wsPageSize);
    drawBilingualPills();
    wireEvents();
    window.addEventListener('pagehide', resetPreview);
    gotoStep(state.stages.some(function (st) { return st.heldImport; }) ? 2 : 1, false);
    checkHandoff();
  }

  window.AlloPlaylistPrint = {
    WS_PRINT_FONTS: WS_PRINT_FONTS,
    SECONDARY_MATH_UNITS_FALLBACK: SECONDARY_MATH_UNITS_FALLBACK,
    getPrintOpts: getPrintOpts,
    collectPlaylistWorkedExamples: collectPlaylistWorkedExamples,
    buildPrintablePassportHtml: buildPrintablePassportHtml,
    buildDocxPayload: buildPlaylistDocxPayload,
    buildMathCompanionDocxModel: buildMathCompanionDocxModel,
    hasMathPlaylistStages: hasMathPlaylistStages,
    playlistDiScriptState: playlistDiScriptState,
    playlistMathTeachHref: playlistMathTeachHref,
    playlistLessonBlockHref: playlistLessonBlockHref,
    playlistLitTeachAction: playlistLitTeachAction,
    downloadPlaylistDocx: downloadPlaylistDocx,
    downloadMathPlaylistDocx: downloadMathPlaylistDocx,
    downloadClassroomBundle: downloadClassroomBundle,
    getState: function () { return state; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
