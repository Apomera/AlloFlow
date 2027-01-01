// Shared offline helpers for AlloFlow Packets Direct Instruction teaching studios.
// Zero dependencies, zero AI, zero network (connect-src 'none').
(function (root) {
  'use strict';

  var DEFAULT_MOVE_ON_DAYS = 2;
  var PROTO_BLOCK = { __proto__: 1, constructor: 1, prototype: 1 };
  var CSV_FORMULA_RE = /^[\uFEFF\u00A0 \t\r\n]*[=+\-@|]|^[\t\r\n]/;
  var ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

  var _nodeHelpers = null;
  if (typeof module === 'object' && module.exports && typeof require === 'function') {
    try { _nodeHelpers = require('./packets_studio_helpers.js'); } catch (_) {}
  }
  function studioHelpers() {
    return (root && root.AlloPacketStudioHelpers) || _nodeHelpers || null;
  }

  function escHtml(v) {
    var h = studioHelpers();
    if (h && typeof h.escHtml === 'function') return h.escHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max || 220);
  }

  function todayIso(now, opts) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    if (opts && opts.utc) return d.toISOString().slice(0, 10);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function localIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return todayIso(d) + 'T' +
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0') + ':' +
      String(d.getSeconds()).padStart(2, '0');
  }

  function safeParseJson(raw) {
    var h = studioHelpers();
    if (h && typeof h.safeJsonParse === 'function') return h.safeJsonParse(raw);
    try {
      var text = String(raw == null ? '' : raw);
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return JSON.parse(text, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function cleanCodeName(raw, max) {
    var t = String(raw == null ? '' : raw);
    try {
      t = (t.normalize ? t.normalize('NFC') : t)
        .replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      t = t.replace(/[^\w .-]+/g, '');
    }
    return t.replace(/\s+/g, ' ').trim().slice(0, max || 40).trim();
  }

  function parseLearnerCodes(raw, opts) {
    var o = opts || {};
    var maxCount = Math.max(1, Math.min(20, Math.floor(Number(o.max) || 6)));
    var maxLen = Math.max(8, Math.min(80, Math.floor(Number(o.maxLen) || 40)));
    var fallback = typeof o.fallback === 'string' ? o.fallback : 'SmallGroup';
    var dedupeCI = !!o.dedupeCI;
    var parts = String(raw || '').split(/[\r\n,;]+/).map(function (s) {
      return cleanCodeName(s, maxLen);
    }).filter(Boolean);
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < parts.length && out.length < maxCount; i++) {
      var key = dedupeCI ? parts[i].toLowerCase() : parts[i];
      if (seen[key]) continue;
      seen[key] = true;
      out.push(parts[i]);
    }
    return out.length ? out : [fallback];
  }

  function csvCell(v, opts) {
    var o = opts || {};
    var s = String(v == null ? '' : v);
    if (o.flattenNewlines) s = s.replace(/\r?\n/g, ' ');
    if (CSV_FORMULA_RE.test(s)) s = "'" + s;
    if (o.alwaysQuote || /[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function downloadBlob(a, b, c, d, e) {
    var doc, win, fileName, text, mime;
    if (typeof a === 'string') {
      // Overload: downloadBlob(content, filename, mime, doc)
      text = a;
      fileName = b;
      mime = c;
      doc = d || (typeof document !== 'undefined' ? document : null);
      win = (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
    } else {
      // Standard studio signature: downloadBlob(doc, win, fileName, text, mime)
      doc = a;
      win = b || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
      fileName = c;
      text = d;
      mime = e;
    }
    if (!doc || !win) return false;
    var h = studioHelpers();
    if (h && typeof h.downloadBlob === 'function') {
      return h.downloadBlob(doc, win, fileName, text, mime || 'text/plain;charset=utf-8');
    }
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob([text], { type: mime || 'text/plain;charset=utf-8' }))
      : '';
    if (!url) return false;
    var link = doc.createElement('a');
    link.href = url;
    link.download = fileName;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
    return true;
  }

  function copyTextViaTextarea(doc, text) {
    if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
    var ta = doc.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    var prev = doc.activeElement;
    doc.body.appendChild(ta);
    if (typeof ta.focus === 'function') ta.focus();
    ta.select();
    try { if (ta.setSelectionRange) ta.setSelectionRange(0, ta.value.length); } catch (_) {}
    var ok = false;
    try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    if (prev && typeof prev.focus === 'function') {
      try { prev.focus(); } catch (_) {}
    }
    return ok;
  }

  function copyTextOffline(docOrText, winOrDoc, text, onOk, onFail) {
    var doc, win, payload, okCb, failCb;
    if (typeof docOrText === 'string') {
      payload = docOrText;
      doc = winOrDoc || (typeof document !== 'undefined' ? document : null);
      win = (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
      okCb = text;
      failCb = onOk;
    } else {
      doc = docOrText;
      win = winOrDoc || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
      payload = String(text == null ? '' : text);
      okCb = onOk;
      failCb = onFail;
    }
    var h = studioHelpers();
    if (h && typeof h.copyTextSafe === 'function') {
      return !!h.copyTextSafe(payload, doc, win, { onOk: okCb, onFail: failCb });
    }
    var fallback = function () {
      var ok = copyTextViaTextarea(doc, payload);
      if (ok) {
        if (typeof okCb === 'function') okCb();
      } else if (typeof failCb === 'function') {
        failCb();
      }
      return ok;
    };
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var p = win.navigator.clipboard.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof okCb === 'function') okCb(); }, fallback);
          return true;
        }
      } catch (_) {}
    }
    return fallback();
  }

  function readFragmentParams(win, opts) {
    var o = opts || {};
    var out = Object.create(null);
    var hash = win && win.location && typeof win.location.hash === 'string' ? win.location.hash : '';
    if (!hash || hash === '#') return out;
    var body = hash.charAt(0) === '#' ? hash.slice(1) : hash;
    body.split('&').forEach(function (pair) {
      if (!pair) return;
      var eq = pair.indexOf('=');
      var rawKey = eq >= 0 ? pair.slice(0, eq) : pair;
      var rawVal = eq >= 0 ? pair.slice(eq + 1) : '';
      var k = '';
      var v = '';
      try { k = decodeURIComponent(rawKey).trim(); } catch (_) { k = rawKey.trim(); }
      try { v = decodeURIComponent(rawVal.replace(/\+/g, ' ')); } catch (_) { v = rawVal; }
      if (!k || Object.prototype.hasOwnProperty.call(PROTO_BLOCK, k)) return;
      out[k] = v;
    });
    if (o.clear !== false && win && win.history && typeof win.history.replaceState === 'function' && win.location) {
      try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
    }
    return out;
  }

  function buildFormHandoffHref(targetPage, title, linesText, defaultTitle) {
    var cleanTitle = String(title || defaultTitle || 'Quick Check')
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
    var l = encodeURIComponent(String(linesText || '').trim());
    if (!l || l.length > 12000) return '';
    return targetPage + '#form-title=' + encodeURIComponent(cleanTitle) + '&form-lines=' + l;
  }

  function buildDriveFormHandoffHref(title, linesText, defaultTitle) {
    return buildFormHandoffHref('packets-drive.html', title, linesText, defaultTitle || 'Quick Check');
  }

  function buildOfflineQuizHandoffHref(title, linesText, defaultTitle) {
    return buildFormHandoffHref('packets-quiz-export.html', title, linesText, defaultTitle || 'Exit Ticket');
  }

  function buildLessonBlockHandoffHref(presetOrOpts, learners, words) {
    var preset = '';
    var lIn = learners;
    var wIn = words;
    if (presetOrOpts && typeof presetOrOpts === 'object' && !Array.isArray(presetOrOpts)) {
      preset = String(presetOrOpts.preset || '').trim();
      lIn = presetOrOpts.learners;
      wIn = presetOrOpts.words;
    } else {
      preset = String(presetOrOpts || '').trim();
    }
    var parts = ['preset=' + encodeURIComponent(preset || 'literacy_k3_20')];
    var lList = (Array.isArray(lIn) ? lIn : [])
      .filter(function (c) { return c && c !== 'SmallGroup'; })
      .slice(0, 6);
    if (lList.length) parts.push('learners=' + encodeURIComponent(lList.join(',')));
    var wList = (Array.isArray(wIn) ? wIn : [])
      .map(function (w) { return String(w || '').trim(); })
      .filter(Boolean)
      .slice(0, 12);
    if (wList.length) parts.push('words=' + encodeURIComponent(wList.join(',')));
    return 'packets-lesson-block.html#' + parts.join('&');
  }

  function buildStoryTrailHandoffHref(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var subj = o.subject === 'math' ? 'math' : (o.subject === 'vocab' ? 'vocab' : 'phonics');
    var cleanTitle = cleanStr(o.title || 'Story Trail Errand', 64) || 'Story Trail Errand';
    var cleanSeed = cleanStr(o.seed || 'studio-1', 40) || 'studio-1';
    var rawItems = Array.isArray(o.words)
      ? o.words
      : String(o.words || '').split(subj === 'vocab' ? /\r?\n/ : /[\r\n,;]+/);
    var cleaned = rawItems.map(function (x) { return cleanStr(x, subj === 'vocab' ? 180 : 28); }).filter(Boolean).slice(0, 24);
    if (!cleaned.length) return '';
    var joined = cleaned.join(subj === 'vocab' ? '\n' : ', ');
    var href = 'packets-story-trail.html#subject=' + encodeURIComponent(subj)
      + '&title=' + encodeURIComponent(cleanTitle)
      + '&seed=' + encodeURIComponent(cleanSeed)
      + '&words=' + encodeURIComponent(joined);
    return href.length > 3200 ? '' : href;
  }

  function inferStoryTrailSubject(doc, studioId) {
    var path = String((doc && doc.location && doc.location.pathname) || '').toLowerCase();
    var id = String(studioId || '').toLowerCase();
    var target = id + ' ' + path;
    if (/(?:chain|spelling|morph)/.test(target) || /^(?:wc|sp|mo)$/.test(id)) return 'phonics';
    if (/vocab/.test(target) || id === 'vt') return 'vocab';
    if (/(?:math-teach|area-model-teach|balance-teach|fraction-teach|number-line-teach|place-value-teach|time-teach|word-problem-teach|coord-teach|ratio-teach|geom-teach|data-teach)/.test(target) || /^(?:mf|mft|mt|am|bs|fr|nl|pv|tm|wp|co|ra|ge|dt)$/.test(id)) return 'math';
    return '';
  }

  function createFirmUpQueueHelpers(config) {
    var cfg = config || {};
    var storeKey = String(cfg.storeKey || '');
    var kind = String(cfg.kind || storeKey);
    var bucket = cfg.mode === 'words' ? 'words' : (cfg.mode === 'facts' ? 'facts' : 'items');
    var defaultMoveDays = Math.max(1, Math.min(3, Math.floor(Number(cfg.defaultMoveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    var maxItems = Math.max(1, Math.floor(Number(cfg.maxItems) || 200));
    var keyOf = typeof cfg.keyOf === 'function'
      ? cfg.keyOf
      : function (entry) { return cleanStr(entry && (entry.key || entry.word || entry.id || ''), 80).toLowerCase(); };
    var normalizeEntry = typeof cfg.normalizeEntry === 'function' ? cfg.normalizeEntry : null;
    var toActiveEntry = typeof cfg.toActiveEntry === 'function' ? cfg.toActiveEntry : null;
    var formatQueued = typeof cfg.formatQueued === 'function' ? cfg.formatQueued : null;

    function emptyFirmUpStore() {
      var st = { kind: kind, moveOnDays: defaultMoveDays };
      st[bucket] = Object.create(null);
      return st;
    }

    function normalizeDays(rawDays) {
      var list = Array.isArray(rawDays) ? rawDays : [];
      var seen = Object.create(null);
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var d = String(list[i] || '');
        if (!ISO_DAY_RE.test(d) || seen[d]) continue;
        seen[d] = true;
        out.push(d);
      }
      return out.sort();
    }

    function normalizeFirmUpStore(raw) {
      var src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
      var moveDays = Math.max(1, Math.min(3, Math.floor(Number(src.moveOnDays) || defaultMoveDays)));
      var map = Object.create(null);
      var srcBucket = src[bucket] && typeof src[bucket] === 'object' && !Array.isArray(src[bucket]) ? src[bucket] : null;
      if (srcBucket) {
        var keys = Object.keys(srcBucket);
        for (var i = 0; i < keys.length && Object.keys(map).length < maxItems; i++) {
          var k = keys[i];
          if (Object.prototype.hasOwnProperty.call(PROTO_BLOCK, k)) continue;
          var item = srcBucket[k];
          if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
          if (normalizeEntry) {
            var norm = normalizeEntry(item, k, normalizeDays);
            if (!norm || !norm.key || Object.prototype.hasOwnProperty.call(PROTO_BLOCK, norm.key)) continue;
            map[norm.key] = norm.record;
          } else {
            var w = cleanStr(item.word || '', 64);
            if (!w) continue;
            var recKey = keyOf(item) || k.toLowerCase();
            if (!recKey || Object.prototype.hasOwnProperty.call(PROTO_BLOCK, recKey)) continue;
            map[recKey] = {
              word: w,
              note: cleanStr(item.note || '', 180),
              firstTryDays: normalizeDays(item.firstTryDays),
              active: item.active !== false
            };
          }
        }
      }
      var st = { kind: kind, moveOnDays: moveDays };
      st[bucket] = map;
      return st;
    }

    function applyOutcomesToFirmUp(store, outcomes, opts) {
      var st = normalizeFirmUpStore(store);
      var o = opts || {};
      var day = ISO_DAY_RE.test(String(o.day || '')) ? String(o.day) : todayIso();
      var moveDays = Math.max(1, Math.min(3, Math.floor(Number(o.moveOnDays || st.moveOnDays) || defaultMoveDays)));
      st.moveOnDays = moveDays;
      var map = st[bucket];
      (Array.isArray(outcomes) ? outcomes : []).forEach(function (out) {
        if (!out || typeof out !== 'object') return;
        var entry = out.entry || out;
        var k = keyOf(entry);
        if (!k || Object.prototype.hasOwnProperty.call(PROTO_BLOCK, k)) return;
        if (out.firstTryGotIt === false) {
          if (formatQueued) {
            map[k] = formatQueued(entry, day, map[k] || null);
          } else {
            map[k] = {
              word: cleanStr(entry.word || '', 64),
              note: cleanStr(entry.note || '', 180),
              firstTryDays: [],
              active: true
            };
          }
        } else if (out.firstTryGotIt === true && map[k]) {
          var rec = map[k];
          var isActive = bucket === 'items' ? rec.active !== false : rec.status === 'firm_up';
          if (!isActive) return;
          var days = normalizeDays((rec.firstTryDays || []).concat([day]));
          rec.firstTryDays = days;
          if (days.length >= moveDays) {
            if (bucket === 'items') rec.active = false;
            else rec.status = 'mastered';
          }
        }
      });
      return st;
    }

    function activeFirmUpEntries(store) {
      var st = normalizeFirmUpStore(store);
      var map = st[bucket];
      return Object.keys(map).map(function (k) { return map[k]; })
        .filter(function (rec) {
          return bucket === 'items' ? rec.active !== false : rec.status === 'firm_up';
        })
        .map(function (rec) {
          if (toActiveEntry) return toActiveEntry(rec);
          return { word: rec.word, note: rec.note || '' };
        });
    }

    function loadFirmUpStore(storage) {
      if (!storeKey || !storage || typeof storage.getItem !== 'function') return emptyFirmUpStore();
      var raw = null;
      try { raw = storage.getItem(storeKey); } catch (_) { raw = null; }
      return raw ? normalizeFirmUpStore(safeParseJson(raw)) : emptyFirmUpStore();
    }

    function saveFirmUpStore(storage, store) {
      if (!storeKey || !storage || typeof storage.setItem !== 'function') return false;
      try {
        storage.setItem(storeKey, JSON.stringify(normalizeFirmUpStore(store)));
        return true;
      } catch (_) {
        return false;
      }
    }

    return {
      STORE_KEY: storeKey,
      FIRMUP_KIND: kind,
      emptyFirmUpStore: emptyFirmUpStore,
      normalizeFirmUpStore: normalizeFirmUpStore,
      applyOutcomesToFirmUp: applyOutcomesToFirmUp,
      activeFirmUpEntries: activeFirmUpEntries,
      loadFirmUpStore: loadFirmUpStore,
      saveFirmUpStore: saveFirmUpStore
    };
  }

  function focusHeading(doc, id) {
    if (!doc || !id) return false;
    var el = doc.getElementById(id);
    if (!el || typeof el.focus !== 'function') return false;
    el.tabIndex = -1;
    try { el.focus(); return true; } catch (_) { return false; }
  }

  function wireBoardEscapeFocus(doc, opts) {
    var o = opts || {};
    var toggle = doc && o.toggleId ? doc.getElementById(o.toggleId) : null;
    if (!toggle) return false;
    if (typeof toggle.click === 'function') toggle.click();
    if (typeof toggle.focus === 'function') {
      try { toggle.focus(); } catch (_) {}
    }
    return true;
  }

  var BUILDER_PRESETS_KEY = 'alloflow-di-builder-presets/1';
  var MAX_BUILDER_PRESETS = 25;

  function loadBuilderPresetMap(win) {
    try {
      var st = win && win.localStorage;
      if (!st || typeof st.getItem !== 'function') return Object.create(null);
      var parsed = safeParseJson(st.getItem(BUILDER_PRESETS_KEY));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return Object.create(null);
      var out = Object.create(null);
      Object.keys(parsed).forEach(function (studioKey) {
        if (Object.prototype.hasOwnProperty.call(PROTO_BLOCK, studioKey)) return;
        var list = parsed[studioKey];
        if (!Array.isArray(list)) return;
        out[studioKey] = list.filter(function (it) {
          return it && typeof it === 'object' && !Array.isArray(it) && it.name && it.values && typeof it.values === 'object';
        }).slice(0, MAX_BUILDER_PRESETS).map(function (it) {
          var cleanVals = Object.create(null);
          Object.keys(it.values).slice(0, 40).forEach(function (k) {
            if (Object.prototype.hasOwnProperty.call(PROTO_BLOCK, k)) return;
            var v = it.values[k];
            if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
              cleanVals[k] = typeof v === 'string' ? v.slice(0, 200) : v;
            }
          });
          return { name: cleanStr(it.name, 60) || 'Preset', values: cleanVals };
        });
      });
      return out;
    } catch (_) {
      return Object.create(null);
    }
  }

  function saveBuilderPresetMap(win, map) {
    try {
      var st = win && win.localStorage;
      if (!st || typeof st.setItem !== 'function') return false;
      st.setItem(BUILDER_PRESETS_KEY, JSON.stringify(map));
      return true;
    } catch (_) {
      return false;
    }
  }

  function studioSlugForFold(doc, fold) {
    var fid = String((fold && fold.id) || '').replace(/-(?:custom-builder|builder-fold)$/i, '').replace(/[^a-z0-9_-]/gi, '').toLowerCase();
    if (fid) return fid;
    var path = String((doc && doc.location && doc.location.pathname) || '').split('/').pop() || 'studio';
    return path.replace(/\.html$/i, '').replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'studio';
  }

  function enhanceCustomBuilderFolds(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var folds = doc.querySelectorAll('.di-builder-fold, details[id$="-builder-fold"], details[id$="-custom-builder"]');
    var count = 0;

    Array.prototype.forEach.call(folds, function (fold) {
      if (!fold || fold.getAttribute('data-builder-extras-mounted') === '1') return;
      fold.setAttribute('data-builder-extras-mounted', '1');
      count += 1;

      var studioId = studioSlugForFold(doc, fold);
      var bar = doc.createElement('div');
      bar.className = 'di-builder-extras';

      var printBtn = doc.createElement('button');
      printBtn.type = 'button';
      printBtn.className = 'btn btn-small';
      printBtn.setAttribute('data-builder-action', 'print-script');
      printBtn.textContent = 'Print 1-page contrast script';

      var nameInput = doc.createElement('input');
      nameInput.type = 'text';
      nameInput.maxLength = 60;
      nameInput.placeholder = 'Preset name';
      nameInput.setAttribute('aria-label', 'Saved builder preset name');
      nameInput.setAttribute('data-builder-preset-name', '1');

      var saveBtn = doc.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-small';
      saveBtn.setAttribute('data-builder-action', 'save-preset');
      saveBtn.textContent = 'Save preset';

      var presetSel = doc.createElement('select');
      presetSel.setAttribute('aria-label', 'Saved builder presets');
      presetSel.setAttribute('data-builder-preset-select', '1');

      var loadBtn = doc.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn btn-small';
      loadBtn.setAttribute('data-builder-action', 'load-preset');
      loadBtn.textContent = 'Load';

      var delBtn = doc.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-small';
      delBtn.setAttribute('data-builder-action', 'delete-preset');
      delBtn.textContent = 'Delete';

      var statusEl = doc.createElement('span');
      statusEl.className = 'hint';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');

      function refreshSelect(selectName) {
        var map = loadBuilderPresetMap(w);
        var list = map[studioId] || [];
        presetSel.textContent = '';
        var blank = doc.createElement('option');
        blank.value = '';
        blank.textContent = list.length ? ('Saved presets (' + list.length + ')') : 'No saved presets';
        presetSel.appendChild(blank);
        list.forEach(function (it) {
          var opt = doc.createElement('option');
          opt.value = it.name;
          opt.textContent = it.name;
          presetSel.appendChild(opt);
        });
        if (selectName) presetSel.value = selectName;
      }

      function readFoldControlValues() {
        var vals = Object.create(null);
        var controls = fold.querySelectorAll('select, input');
        Array.prototype.forEach.call(controls, function (ctrl) {
          if (bar.contains(ctrl)) return;
          var key = ctrl.id || ctrl.name || '';
          if (!key || Object.prototype.hasOwnProperty.call(PROTO_BLOCK, key)) return;
          vals[key] = ctrl.type === 'checkbox' ? !!ctrl.checked : String(ctrl.value == null ? '' : ctrl.value).slice(0, 200);
        });
        return vals;
      }

      printBtn.addEventListener('click', function () {
        var di = w && w.AlloPacketDiBuilder;
        if (!di || typeof di.buildCustomContrastGuideHtml !== 'function') {
          statusEl.textContent = 'Contrast script helper unavailable on this page.';
          return;
        }
        var scope = fold.closest('section') || doc.querySelector('main') || doc.body;
        var ta = scope ? scope.querySelector('textarea') : null;
        var rawLines = ta ? String(ta.value || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
        if (rawLines.length === 1 && rawLines[0].indexOf(',') >= 0 && rawLines[0].indexOf('|') < 0) {
          rawLines = rawLines[0].split(/,+/).map(function (s) { return s.trim(); }).filter(Boolean);
        }
        var summaryEl = fold.querySelector('[role="status"]');
        var summaryTxt = (summaryEl && summaryEl.textContent ? summaryEl.textContent.trim() : '') || 'Custom studio set';
        var seedMatch = /seed\s+(\d+)/i.exec(summaryTxt);
        var h1 = doc.querySelector('h1');
        var studioTitle = h1 && h1.textContent ? h1.textContent.trim() : studioId;
        var html = di.buildCustomContrastGuideHtml({
          title: studioTitle + ' — 1-Page Contrast Script',
          studioLabel: studioTitle,
          focusSummary: summaryTxt,
          seed: seedMatch ? seedMatch[1] : 'custom',
          items: rawLines.slice(0, 20)
        });
        var fileName = 'Packets-di-script-' + studioId + '-' + todayIso() + '.html';
        var ok = downloadBlob(doc, w, fileName, html, 'text/html;charset=utf-8');
        statusEl.textContent = ok ? ('Downloaded ' + fileName) : 'Download unavailable in this browser.';
      });

      saveBtn.addEventListener('click', function () {
        var nm = cleanStr(nameInput.value, 60);
        if (!nm) {
          statusEl.textContent = 'Enter a preset name first.';
          return;
        }
        var map = loadBuilderPresetMap(w);
        var list = (map[studioId] || []).filter(function (it) { return it.name.toLowerCase() !== nm.toLowerCase(); });
        var vals = readFoldControlValues();
        var di = w && w.AlloPacketDiBuilder;
        if (di && typeof di.encodeBuilderPreset === 'function' && typeof di.decodeBuilderPreset === 'function') {
          try {
            var dec = di.decodeBuilderPreset(di.encodeBuilderPreset({ name: nm, studio: studioId, values: vals }));
            if (dec) vals = dec.values;
          } catch (_) {}
        }
        list.unshift({ name: nm, values: vals });
        map[studioId] = list.slice(0, MAX_BUILDER_PRESETS);
        var saved = saveBuilderPresetMap(w, map);
        refreshSelect(nm);
        statusEl.textContent = saved ? ('Saved preset "' + nm + '".') : 'Storage unavailable — preset not saved.';
      });

      loadBtn.addEventListener('click', function () {
        var selName = presetSel.value;
        if (!selName) {
          statusEl.textContent = 'Choose a saved preset first.';
          return;
        }
        var map = loadBuilderPresetMap(w);
        var found = (map[studioId] || []).find(function (it) { return it.name === selName; });
        if (!found) {
          statusEl.textContent = 'Preset not found.';
          return;
        }
        var EventCtor = (w && typeof w.Event === 'function') ? w.Event : null;
        Object.keys(found.values).forEach(function (k) {
          if (Object.prototype.hasOwnProperty.call(PROTO_BLOCK, k)) return;
          var ctrl = doc.getElementById(k) || fold.querySelector('[name="' + k.replace(/"/g, '') + '"]');
          if (!ctrl || bar.contains(ctrl)) return;
          if (ctrl.type === 'checkbox') ctrl.checked = !!found.values[k];
          else ctrl.value = String(found.values[k]);
          if (EventCtor) {
            ctrl.dispatchEvent(new EventCtor('input', { bubbles: true }));
            ctrl.dispatchEvent(new EventCtor('change', { bubbles: true }));
          }
        });
        nameInput.value = found.name;
        statusEl.textContent = 'Loaded preset "' + found.name + '".';
      });

      delBtn.addEventListener('click', function () {
        var selName = presetSel.value;
        if (!selName) {
          statusEl.textContent = 'Choose a saved preset to delete.';
          return;
        }
        var map = loadBuilderPresetMap(w);
        var next = (map[studioId] || []).filter(function (it) { return it.name !== selName; });
        map[studioId] = next;
        saveBuilderPresetMap(w, map);
        refreshSelect('');
        statusEl.textContent = 'Deleted preset "' + selName + '".';
      });

      refreshSelect('');
      bar.appendChild(printBtn);
      var trailSubj = inferStoryTrailSubject(doc, studioId);
      if (trailSubj) {
        var trailLink = doc.createElement('a');
        trailLink.className = 'btn btn-small';
        trailLink.setAttribute('data-builder-action', 'open-story-trail');
        trailLink.textContent = 'Practice in Story Trail';
        var refreshTrailHref = function () {
          var scope = fold.closest('section') || doc.querySelector('main') || doc.body;
          var ta = fold.querySelector('textarea') || (scope ? scope.querySelector('textarea') : null) || doc.querySelector('textarea');
          var rawText = ta ? String(ta.value || '').trim() : '';
          var summaryEl = fold.querySelector('[role="status"]');
          var summaryTxt = (summaryEl && summaryEl.textContent ? summaryEl.textContent.trim() : '') || '';
          var seedMatch = /seed\s+(\d+)/i.exec(summaryTxt);
          var h1 = doc.querySelector('h1');
          var studioTitle = h1 && h1.textContent ? h1.textContent.trim() : studioId;
          var href = buildStoryTrailHandoffHref({
            subject: trailSubj,
            title: studioTitle,
            seed: seedMatch ? ('studio-' + seedMatch[1]) : 'studio-1',
            words: rawText
          });
          trailLink.href = href || ('packets-story-trail.html#subject=' + encodeURIComponent(trailSubj));
        };
        refreshTrailHref();
        trailLink.addEventListener('focus', refreshTrailHref);
        trailLink.addEventListener('mouseenter', refreshTrailHref);
        trailLink.addEventListener('click', refreshTrailHref);
        bar.appendChild(trailLink);
      }
      bar.appendChild(nameInput);
      bar.appendChild(saveBtn);
      bar.appendChild(presetSel);
      bar.appendChild(loadBtn);
      bar.appendChild(delBtn);
      bar.appendChild(statusEl);
      fold.appendChild(bar);
    });
    return count;
  }

  // Read just the requested lesson before legacy studios consume their learner
  // codes. Never treat arbitrary fragment text as a lesson or a custom problem.
  function initialStudioPreset(presets, hash) {
    var requested = parseSharedStudioHash(null, { hash: hash || '', clear: false }).preset;
    return presets.find(function (entry) { return entry.id === requested; }) || presets[0];
  }

  function parseSharedStudioHash(win, opts) {
    var o = opts || {};
    var hashStr = typeof o.hash === 'string'
      ? o.hash
      : (win && win.location && typeof win.location.hash === 'string' ? win.location.hash : '');
    if ((!hashStr || hashStr === '#') && win && win.__alloSharedStudioHash && typeof win.__alloSharedStudioHash === 'object') {
      return Object.assign(Object.create(null), win.__alloSharedStudioHash);
    }
    var out = Object.create(null);
    if (!hashStr || hashStr === '#') return out;
    var body = hashStr.charAt(0) === '#' ? hashStr.slice(1) : hashStr;
    body.split('&').forEach(function (pair) {
      if (!pair) return;
      var eq = pair.indexOf('=');
      if (eq <= 0) return;
      var rawKey = pair.slice(0, eq);
      var rawVal = pair.slice(eq + 1);
      var k = '';
      var v = '';
      try { k = decodeURIComponent(rawKey).trim().toLowerCase(); } catch (_) { k = rawKey.trim().toLowerCase(); }
      var preservePlus = k === 'rehearse' || k === 'facts' || k === 'problems' || k === 'equations' || k === 'pairs';
      try { v = decodeURIComponent(preservePlus ? rawVal : rawVal.replace(/\+/g, ' ')); } catch (_) { v = rawVal; }
      if (!k || Object.prototype.hasOwnProperty.call(PROTO_BLOCK, k)) return;
      out[k] = v;
    });
    var normalized = Object.create(null);
    var learnersRaw = out.learners || out.learner || '';
    if (learnersRaw) {
      var codes = parseLearnerCodes(learnersRaw);
      if (codes.length && !(codes.length === 1 && codes[0] === 'SmallGroup' && !/smallgroup/i.test(learnersRaw))) {
        normalized.learners = codes;
        normalized.learnersText = codes.join(', ');
      }
    }
    var presetRaw = out.preset || out.family || '';
    if (presetRaw) normalized.preset = cleanStr(presetRaw, 64);
    var problemsRaw = out.problems || out.rehearse || out.facts || out.pairs || out.equations || out.words || '';
    if (problemsRaw) normalized.problems = String(problemsRaw).slice(0, 4000);
    if (out.lang) normalized.lang = cleanStr(out.lang, 16).toLowerCase();
    if (out.wait) normalized.wait = cleanStr(out.wait, 16).toLowerCase();
    if (out.pace) normalized.pace = cleanStr(out.pace, 16).toLowerCase();
    if (out.count) normalized.count = cleanStr(out.count, 16);
    if (out.quick === '1' || out.askonly === '1' || out.quick === 'true') normalized.quick = true;
    if (out.from) normalized.from = cleanStr(out.from, 40);
    normalized.raw = out;
    if (win) {
      win.__alloSharedStudioHash = normalized;
      if (normalized.wait) win.__alloPendingStudioWait = normalized.wait;
    }
    if (o.clear !== false && Object.keys(out).length && win && win.history && typeof win.history.replaceState === 'function' && win.location) {
      try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
    }
    return normalized;
  }

  var FROM_SOURCES = {
    console: { key: 'console', label: 'District Console', href: 'packets-district-console.html' },
    'district-console': { key: 'console', label: 'District Console', href: 'packets-district-console.html' },
    'week-planner': { key: 'week-planner', label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    week: { key: 'week-planner', label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    'lesson-block': { key: 'lesson-block', label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    block: { key: 'lesson-block', label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    results: { key: 'results', label: 'Add up results', href: 'packets-results.html' }
  };

  function resolveFromContext(fromKey) {
    var k = cleanStr(fromKey || '', 40).toLowerCase();
    if (!k || !Object.prototype.hasOwnProperty.call(FROM_SOURCES, k)) return null;
    return FROM_SOURCES[k];
  }

  function hasBothSidesEq(rawText) {
    var parts = String(rawText || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean);
    return parts.length >= 2 && parts.every(function (p) { return p.indexOf('=') >= 0; });
  }

  function ensureCustomPresetOption(doc, presetSelect) {
    if (!presetSelect || !presetSelect.options) return;
    var found = null;
    for (var i = 0; i < presetSelect.options.length; i++) {
      if (presetSelect.options[i].value === '__custom__') {
        found = presetSelect.options[i];
        break;
      }
    }
    if (!found && doc && typeof doc.createElement === 'function') {
      found = doc.createElement('option');
      found.value = '__custom__';
      found.textContent = 'Carried from handoff';
      presetSelect.appendChild(found);
    }
    presetSelect.value = '__custom__';
  }

  function mountReturnContextBanner(doc, win, opts) {
    if (!doc || typeof doc.createElement !== 'function') return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var shared = win && win.__alloSharedStudioHash && typeof win.__alloSharedStudioHash === 'object'
      ? win.__alloSharedStudioHash : null;
    var ctx = resolveFromContext(o.from || (shared && shared.from) || '');
    if (!ctx) return null;

    var rawLearners = o.learners != null ? o.learners : (shared && shared.learners);
    var learnerList = Array.isArray(rawLearners)
      ? rawLearners
      : (rawLearners ? parseLearnerCodes(rawLearners) : []);
    var names = learnerList.map(function (c) { return cleanCodeName(c, 40); })
      .filter(function (c) { return c && c !== 'SmallGroup'; })
      .slice(0, 6);

    var hosts = [];
    if (Array.isArray(o.hosts) && o.hosts.length) {
      hosts = o.hosts.slice();
    } else {
      if (o.setupHost) hosts.push(o.setupHost);
      if (o.doneHost) hosts.push(o.doneHost);
      if (o.hostEl) hosts.push(o.hostEl);
      if (!hosts.length && typeof doc.querySelector === 'function') {
        var autoSetup = doc.querySelector('section[id$="-setup"]');
        var autoDone = doc.querySelector('section[id$="-done"]');
        if (autoSetup) hosts.push(autoSetup);
        if (autoDone) hosts.push(autoDone);
      }
    }

    var uniqueHosts = [];
    hosts.forEach(function (h) {
      if (h && uniqueHosts.indexOf(h) < 0) uniqueHosts.push(h);
    });
    if (!uniqueHosts.length) return null;

    var msg = 'Launched from ' + ctx.label + (names.length ? (' for ' + names.join(', ')) : '');
    var mounted = [];
    uniqueHosts.forEach(function (host) {
      if (typeof host.querySelectorAll === 'function') {
        Array.prototype.forEach.call(host.querySelectorAll('[data-return-context-banner="1"]'), function (old) {
          if (old && old.parentNode) old.parentNode.removeChild(old);
        });
      }
      var box = doc.createElement('div');
      box.className = 'ts-firmup-box ts-return-banner';
      box.setAttribute('data-return-context-banner', '1');
      box.setAttribute('data-return-from', ctx.key);
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Launch context');

      var p = doc.createElement('p');
      var strong = doc.createElement('strong');
      strong.textContent = msg;
      p.appendChild(strong);
      box.appendChild(p);

      var actions = doc.createElement('div');
      actions.className = 'actions';
      var link = doc.createElement('a');
      link.className = 'btn btn-small';
      link.setAttribute('href', ctx.href);
      link.setAttribute('data-return-context-link', ctx.key);
      link.textContent = 'Return to ' + ctx.label;
      actions.appendChild(link);
      box.appendChild(actions);

      var heading = typeof host.querySelector === 'function' ? host.querySelector('h2') : null;
      if (heading && heading.parentNode === host) {
        host.insertBefore(box, heading.nextSibling);
      } else {
        host.insertBefore(box, host.firstChild || null);
      }
      mounted.push(box);
    });
    return mounted[0] || null;
  }

  function applySharedStudioHash(doc, win, opts) {
    var o = opts || {};
    var parsed = parseSharedStudioHash(win, { hash: o.hash, clear: o.clear !== false });
    if (!parsed || (!parsed.learners && !parsed.preset && !parsed.problems && !parsed.lang && !parsed.wait && !parsed.quick && !parsed.from)) {
      return parsed;
    }
    var EventCtor = (win && typeof win.Event === 'function') ? win.Event : (typeof Event === 'function' ? Event : null);
    if (parsed.learnersText && o.learnerInput) {
      o.learnerInput.value = parsed.learnersText;
      if (EventCtor) o.learnerInput.dispatchEvent(new EventCtor('input', { bubbles: true }));
    }
    if (parsed.preset && o.presetSelect) {
      var hasOpt = Array.prototype.some.call(o.presetSelect.options || [], function (opt) { return opt.value === parsed.preset; });
      if (hasOpt) {
        o.presetSelect.value = parsed.preset;
        if (EventCtor) o.presetSelect.dispatchEvent(new EventCtor('change', { bubbles: true }));
      }
    }
    var fromCtx = resolveFromContext(parsed.from || '');
    if (parsed.problems) {
      if (typeof o.onProblems === 'function') {
        o.onProblems(parsed.problems, parsed);
      } else if (o.problemsInput) {
        var text = String(parsed.problems).replace(/\r\n?/g, '\n').trim();
        if (o.problemJoin === '\n' && o.preserveSemicolon !== true && text.indexOf('\n') < 0 && text.indexOf(';') >= 0 && text.indexOf('|') < 0 && !hasBothSidesEq(text)) {
          text = text.split(';').map(function (s) { return s.trim(); }).filter(Boolean).join('\n');
        }
        var shouldApply = true;
        var finalText = text;
        var fallbackReason = '';
        if (typeof o.validateProblems === 'function') {
          var vRes = o.validateProblems(text, parsed);
          if (typeof vRes === 'boolean') {
            shouldApply = vRes;
          } else if (typeof vRes === 'number') {
            shouldApply = vRes > 0;
            parsed.problemsCount = vRes;
          } else if (vRes && typeof vRes === 'object') {
            shouldApply = vRes.ok !== undefined ? !!vRes.ok : (Number(vRes.count) > 0);
            if (typeof vRes.text === 'string' && vRes.text.trim()) finalText = vRes.text;
            if (vRes.count != null) parsed.problemsCount = Number(vRes.count) || 0;
            if (typeof vRes.fallbackReason === 'string') fallbackReason = vRes.fallbackReason;
          } else {
            shouldApply = false;
          }
        }
        if (shouldApply) {
          o.problemsInput.value = finalText;
          ensureCustomPresetOption(doc, o.presetSelect);
          if (EventCtor) o.problemsInput.dispatchEvent(new EventCtor('input', { bubbles: true }));
          ensureCustomPresetOption(doc, o.presetSelect);
          parsed.problemsApplied = true;
        } else {
          parsed.problemsApplied = false;
          parsed.problemsFallback = true;
          var statusTarget = o.statusEl || (doc && typeof doc.querySelector === 'function' ? doc.querySelector('[id$="-setup-status"]') : null);
          if (statusTarget) {
            statusTarget.textContent = fallbackReason || (
              'Carried reference problems' + (fromCtx ? (' from ' + fromCtx.label) : '') + ' — select a preset or edit the lines below.'
            );
          }
        }
      }
    }
    if (parsed.lang && o.langSelect) {
      var hasLang = Array.prototype.some.call(o.langSelect.options || [], function (opt) { return opt.value === parsed.lang; });
      if (hasLang) {
        o.langSelect.value = parsed.lang;
        if (EventCtor) o.langSelect.dispatchEvent(new EventCtor('change', { bubbles: true }));
      }
    }
    if (parsed.wait) {
      var waitSel = o.waitSelect || (doc && typeof doc.querySelector === 'function' ? doc.querySelector('[data-wait-pace-select="1"]') : null);
      if (waitSel && Array.prototype.some.call(waitSel.options || [], function (opt) { return opt.value === parsed.wait; })) {
        waitSel.value = parsed.wait;
        if (EventCtor) waitSel.dispatchEvent(new EventCtor('change', { bubbles: true }));
      }
    }
    if (parsed.quick && o.quickCheckbox) {
      o.quickCheckbox.checked = true;
    }
    if (fromCtx) {
      mountReturnContextBanner(doc, win, {
        from: fromCtx.key,
        learners: parsed.learners,
        setupHost: o.setupHost,
        doneHost: o.doneHost,
        hosts: o.returnHosts
      });
    }
    if (typeof o.onApplied === 'function') o.onApplied(parsed);
    return parsed;
  }

  function firmUpPartitionKey(learners) {
    var codes = Array.isArray(learners) ? learners : parseLearnerCodes(learners);
    var cleaned = codes.map(function (c) { return cleanCodeName(c, 40).toLowerCase(); })
      .filter(function (c) { return c && c !== 'smallgroup'; })
      .sort();
    if (!cleaned.length) return 'default';
    var joined = cleaned.join('|');
    var h = 2166136261 >>> 0;
    for (var i = 0; i < joined.length; i++) {
      h ^= joined.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return 'grp_' + ('00000000' + h.toString(16)).slice(-8);
  }

  function wireFirmUpControls(opts) {
    var o = opts || {};
    var doc = o.doc || (typeof document !== 'undefined' ? document : null);
    var win = o.win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
    var storageKey = String(o.storageKey || '');
    var kind = String(o.kind || storageKey);
    var bucket = o.bucket === 'facts' ? 'facts' : (o.bucket === 'words' ? 'words' : 'items');
    var normalizeStore = typeof o.normalizeStore === 'function' ? o.normalizeStore : function (x) { return x || { kind: kind, moveOnDays: 2 }; };
    var mergeStores = typeof o.mergeStores === 'function' ? o.mergeStores : function (_a, b) { return normalizeStore(b); };
    var activeEntries = typeof o.activeEntries === 'function' ? o.activeEntries : function () { return []; };
    var rememberBox = o.rememberCheckbox || null;
    var moveDaysEl = o.moveDaysSelect || null;
    var bannerEl = o.bannerEl || null;
    var learnerInput = o.learnerInput || null;
    var statusEl = o.statusEl || null;
    var onStoreChange = typeof o.onStoreChange === 'function' ? o.onStoreChange : function () {};

    var partitions = Object.create(null);
    var currentPartKey = firmUpPartitionKey(learnerInput ? learnerInput.value : '');
    partitions[currentPartKey] = normalizeStore(null);

    function getStorage() {
      try { return (win && win.localStorage) || null; } catch (_) { return null; }
    }

    function readEnvelopeFromStorage() {
      var st = getStorage();
      if (!storageKey || !st || typeof st.getItem !== 'function') return null;
      var raw = null;
      try { raw = st.getItem(storageKey); } catch (_) { raw = null; }
      if (!raw) return null;
      var parsed = safeParseJson(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      return parsed;
    }

    function loadInitial() {
      var env = readEnvelopeFromStorage();
      if (!env) {
        onStoreChange(getStore());
        return;
      }
      if (env.byGroup && typeof env.byGroup === 'object' && !Array.isArray(env.byGroup)) {
        Object.keys(env.byGroup).forEach(function (gk) {
          if (Object.prototype.hasOwnProperty.call(PROTO_BLOCK, gk)) return;
          partitions[gk] = normalizeStore(env.byGroup[gk]);
        });
      } else {
        // v1 backwards-compatible migration: preserve legacy global store under 'default' and initial partition
        var legacyNorm = normalizeStore(env);
        partitions['default'] = legacyNorm;
        if (currentPartKey !== 'default') partitions[currentPartKey] = normalizeStore(env);
      }
      if (!partitions[currentPartKey]) partitions[currentPartKey] = normalizeStore(null);
      if (rememberBox) rememberBox.checked = true;
      onStoreChange(getStore());
    }

    function buildEnvelope() {
      var mergedTop = normalizeStore(null);
      var byGroupOut = Object.create(null);
      var cur = getStore();
      var moveDays = (cur && cur.moveOnDays) || 2;
      Object.keys(partitions).forEach(function (gk) {
        if (Object.prototype.hasOwnProperty.call(PROTO_BLOCK, gk)) return;
        var norm = normalizeStore(partitions[gk]);
        byGroupOut[gk] = norm;
        var m = mergeStores(mergedTop, norm);
        mergedTop = (m && m.store) ? m.store : m;
      });
      mergedTop = normalizeStore(mergedTop);
      mergedTop.moveOnDays = moveDays;
      var out = Object.assign({}, mergedTop, { kind: kind, version: 2, moveOnDays: moveDays, byGroup: byGroupOut });
      if (!out[bucket]) out[bucket] = {};
      return out;
    }

    function hasAnyActiveRecords() {
      return Object.keys(partitions).some(function (gk) {
        var norm = normalizeStore(partitions[gk]);
        var map = norm && norm[bucket];
        return map && Object.keys(map).length > 0;
      });
    }

    function persist() {
      var st = getStorage();
      if (!storageKey || !st) return false;
      try {
        if (rememberBox && !rememberBox.checked) {
          if (typeof st.removeItem === 'function') st.removeItem(storageKey);
          return false;
        }
        if (!hasAnyActiveRecords()) {
          if (typeof st.removeItem === 'function') st.removeItem(storageKey);
          return true;
        }
        if (typeof st.setItem === 'function') {
          st.setItem(storageKey, JSON.stringify(buildEnvelope()));
          return true;
        }
      } catch (_) {}
      return false;
    }

    function getStore() {
      if (!partitions[currentPartKey]) partitions[currentPartKey] = normalizeStore(null);
      return partitions[currentPartKey];
    }

    function setStore(nextStore, shouldPersist) {
      partitions[currentPartKey] = normalizeStore(nextStore);
      if (shouldPersist !== false) persist();
      onStoreChange(getStore());
      return getStore();
    }

    function mergeImported(rawIncoming) {
      var res = mergeStores(getStore(), rawIncoming);
      if (res && res.ok === false) return res;
      var next = (res && res.store) ? res.store : res;
      partitions[currentPartKey] = normalizeStore(next);
      persist();
      onStoreChange(getStore());
      return res;
    }

    function clearActive() {
      var cur = getStore();
      var empty = normalizeStore({ kind: kind, moveOnDays: (cur && cur.moveOnDays) || 2 });
      partitions[currentPartKey] = empty;
      persist();
      onStoreChange(getStore());
      if (statusEl) statusEl.textContent = 'Cleared the firm-up list.';
      return empty;
    }

    function syncPartition() {
      var nextKey = firmUpPartitionKey(learnerInput ? learnerInput.value : '');
      if (nextKey === currentPartKey) return getStore();
      currentPartKey = nextKey;
      if (!partitions[currentPartKey]) partitions[currentPartKey] = normalizeStore(null);
      onStoreChange(getStore());
      return getStore();
    }

    if (rememberBox) {
      rememberBox.addEventListener('change', function () {
        persist();
      });
    }
    if (moveDaysEl) {
      moveDaysEl.addEventListener('change', function () {
        var cur = getStore();
        cur.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(moveDaysEl.value) || 2)));
        partitions[currentPartKey] = normalizeStore(cur);
        persist();
      });
    }
    if (learnerInput) {
      learnerInput.addEventListener('input', syncPartition);
      learnerInput.addEventListener('change', syncPartition);
    }

    var clearBtn = o.clearBtn || null;
    if (!clearBtn && bannerEl && doc) {
      clearBtn = bannerEl.querySelector('[data-clear-firmup="1"]');
      if (!clearBtn) {
        clearBtn = doc.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'btn btn-small';
        clearBtn.setAttribute('data-clear-firmup', '1');
        if (o.clearBtnId) clearBtn.id = o.clearBtnId;
        clearBtn.textContent = 'Clear firm-up list';
        var actionsWrap = bannerEl.querySelector('.actions');
        if (!actionsWrap) {
          actionsWrap = doc.createElement('p');
          actionsWrap.className = 'actions';
          bannerEl.appendChild(actionsWrap);
        }
        actionsWrap.appendChild(clearBtn);
      }
    }
    if (clearBtn && clearBtn.getAttribute('data-clear-firmup-wired') !== '1') {
      clearBtn.setAttribute('data-clear-firmup-wired', '1');
      clearBtn.addEventListener('click', clearActive);
    }

    loadInitial();

    return {
      getStore: getStore,
      setStore: setStore,
      mergeImported: mergeImported,
      clearActive: clearActive,
      persist: persist,
      syncPartition: syncPartition,
      getPartitionKey: function () { return currentPartKey; },
      activeCount: function () { return activeEntries(getStore()).length; }
    };
  }

  function applyOfflineOnlyStudioGuards(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return false;
    var meta = doc.querySelector('meta[name="alloflow-offline-only"][content="1"]');
    if (!meta) return false;
    var selectors = [
      'a[href*="packets-drive.html"]',
      '[id$="-open-form-drive"]',
      '[id$="-done-open-form"]',
      '[id$="-send-drive"]',
      '[id$="-send-sheets"]',
      '[id$="-practice-drive"]',
      '[id$="-build-form"]',
      '[id$="-copy-form-lines"]',
      '[id$="-done-copy-form"]'
    ];
    Array.prototype.forEach.call(doc.querySelectorAll(selectors.join(',')), function (el) {
      el.hidden = true;
      el.setAttribute('data-offline-hidden', '1');
    });
    return true;
  }

  function hasCustomizedGroupMarks(pendingMarks, learners) {
    if (!Array.isArray(learners) || learners.length <= 1 || !pendingMarks) return false;
    for (var i = 0; i < learners.length; i++) {
      var v = pendingMarks[learners[i]];
      if (v === false || v === 'prompted') return true;
    }
    return false;
  }

  function handleGroupMarkShortcut(session, pendingMarks, key) {
    if (!session) return false;
    var k = String(key || '').toLowerCase();
    var learners = typeof session.learners === 'function' ? session.learners() : [];
    if (learners.length <= 1) {
      if (k === 'g') { session.mark(true); return true; }
      if (k === 'n') { session.mark(false); return true; }
      return false;
    }
    var customized = hasCustomizedGroupMarks(pendingMarks, learners);
    if (k === 'g') {
      if (customized && typeof session.markGroup === 'function') session.markGroup(pendingMarks);
      else session.mark(true);
      return true;
    }
    if (k === 'n') {
      if (customized) return false; // Protect customized per-student marks from accidental all-Not-yet overwrite
      session.mark(false);
      return true;
    }
    return false;
  }

  function renderStudioBilingualGlossary(doc, hostEl, topicKey, langCode, stationBilingual) {
    if (!doc || !hostEl) return false;
    hostEl.replaceChildren();
    var code = cleanStr(langCode || '', 16).toLowerCase();
    if (!code || code === 'en' || !stationBilingual) {
      hostEl.hidden = true;
      return false;
    }
    var raw = null;
    if (typeof stationBilingual.getMathGlossary === 'function') {
      raw = stationBilingual.getMathGlossary(topicKey, code);
    } else if (typeof stationBilingual.getMathTerms === 'function') {
      raw = stationBilingual.getMathTerms(topicKey, code);
    }
    var terms = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.terms) ? raw.terms : []);
    if (!terms.length) {
      hostEl.hidden = true;
      return false;
    }
    var dir = (raw && (raw.dir === 'rtl' || raw.rtl)) ? 'rtl' : 'ltr';
    if (dir === 'ltr' && typeof stationBilingual.getLanguagePack === 'function') {
      var pk = stationBilingual.getLanguagePack(code);
      if (pk && (pk.dir === 'rtl' || pk.rtl)) dir = 'rtl';
    }
    hostEl.setAttribute('dir', dir);
    hostEl.setAttribute('lang', code);
    var title = doc.createElement('strong');
    title.textContent = (raw && raw.heading) ? String(raw.heading) : 'Key math words: ';
    hostEl.appendChild(title);
    terms.slice(0, 6).forEach(function (t, idx) {
      var en = typeof t === 'string' ? t : (t.en || t.term || t.word || '');
      var tr = typeof t === 'string' ? '' : (t.tr || t.translation || t.text || t.value || '');
      if (!en && !tr) return;
      if (idx > 0) hostEl.appendChild(doc.createTextNode(' · '));
      var span = doc.createElement('span');
      span.className = 'studio-gloss-item';
      span.textContent = tr ? (en + ' = ' + tr) : en;
      hostEl.appendChild(span);
    });
    hostEl.hidden = false;
    return true;
  }

  var SAFE_STUDIO_SCRIPTS = {
    'packets_math_render.js': 1,
    'packets_zip.js': 1,
    'packets_docx.js': 1,
    'packets_math_visual_practice.js': 1
  };
  var scriptLoadCache = Object.create(null);

  function loadStudioScript(doc, win, src) {
    var cleanSrc = String(src || '').trim();
    if (!Object.prototype.hasOwnProperty.call(SAFE_STUDIO_SCRIPTS, cleanSrc)) {
      return Promise.resolve(false);
    }
    var w = win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
    var d = doc || (w && w.document) || (typeof document !== 'undefined' ? document : null);
    if (cleanSrc === 'packets_math_render.js' && w && w.AlloPacketMathRender) return Promise.resolve(true);
    if (cleanSrc === 'packets_zip.js' && w && w.AlloPacketZip) return Promise.resolve(true);
    if (cleanSrc === 'packets_docx.js' && w && w.AlloPacketDocx) return Promise.resolve(true);
    if (cleanSrc === 'packets_math_visual_practice.js' && w && w.AlloPacketMathVisualPractice) return Promise.resolve(true);
    if (!d || typeof d.createElement !== 'function') return Promise.resolve(false);
    var head = d.head || d.documentElement || d.body;
    if (!head || typeof head.appendChild !== 'function') return Promise.resolve(false);
    var cacheKey = cleanSrc;
    if (d.querySelector && d.querySelector('script[src="' + cleanSrc + '"]') && scriptLoadCache[cacheKey]) {
      return scriptLoadCache[cacheKey];
    }
    var p = new Promise(function (resolve) {
      var el = d.createElement('script');
      el.src = cleanSrc;
      el.async = false;
      el.onload = function () { resolve(true); };
      el.onerror = function () {
        if (el.parentNode) { try { el.parentNode.removeChild(el); } catch (_) {} }
        delete scriptLoadCache[cacheKey];
        resolve(false);
      };
      head.appendChild(el);
    });
    scriptLoadCache[cacheKey] = p;
    return p;
  }

  function resolveStudioMathRender(doc, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    if (o.mathRender === false) return null;
    if (o.mathRender && typeof o.mathRender === 'object') return o.mathRender;
    var w = (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
    if (w && w.AlloPacketMathRender && typeof w.AlloPacketMathRender === 'object') return w.AlloPacketMathRender;
    if (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender === 'object') return root.AlloPacketMathRender;
    if (typeof require === 'function') {
      try {
        var mod = require('./packets_math_render.js');
        if (mod && typeof mod === 'object') return mod;
      } catch (_) {}
    }
    return null;
  }

  function renderStudioMath(doc, expr, langOrOpts) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || typeof d.createElement !== 'function') return null;
    var o = typeof langOrOpts === 'string'
      ? { lang: langOrOpts }
      : (langOrOpts && typeof langOrOpts === 'object' ? langOrOpts : {});
    var raw = String(expr == null ? '' : expr);
    var w = d.defaultView || (typeof window !== 'undefined' ? window : null);
    var lang = cleanStr(o.lang || 'en', 16).toLowerCase().split('-')[0] || 'en';
    var bi = o.stationBilingual || (w && w.AlloPacketStationBilingual) || (root && root.AlloPacketStationBilingual) || null;
    var mr = resolveStudioMathRender(d, o);
    if (mr && typeof mr.renderMathNodes === 'function') {
      var node = mr.renderMathNodes(d, raw, {
        lang: lang,
        stationBilingual: bi,
        display: !!o.display,
        className: o.className || '',
        plainFractions: !!o.plainFractions
      });
      if (node) return node;
    }
    // Graceful pure-DOM standalone fallback when AlloPacketMathRender is absent
    var span = d.createElement('span');
    span.className = 'am-math' + (o.display ? ' am-math-display' : '') + (o.className ? (' ' + cleanStr(o.className, 40)) : '');
    span.setAttribute('role', 'text');
    span.setAttribute('aria-label', raw);
    var vis = d.createElement('span');
    vis.className = 'am-math-vis';
    vis.setAttribute('aria-hidden', 'true');
    var norm = raw.replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3');
    var re = /\^(\d+)|([-\u2212])/g;
    var last = 0;
    var m;
    while ((m = re.exec(norm)) !== null) {
      if (m.index > last) vis.appendChild(d.createTextNode(norm.slice(last, m.index)));
      if (m[1]) {
        var sup = d.createElement('sup');
        sup.className = 'am-sup';
        sup.textContent = m[1];
        vis.appendChild(sup);
      } else {
        var prev = m.index > 0 ? norm.charAt(m.index - 1) : '';
        var next = norm.charAt(m.index + 1) || '';
        vis.appendChild(d.createTextNode((/[a-zA-Z]/.test(prev) && /[a-zA-Z]/.test(next)) ? '-' : '\u2212'));
      }
      last = m.index + m[0].length;
    }
    if (last < norm.length) vis.appendChild(d.createTextNode(norm.slice(last)));
    span.appendChild(vis);
    return span;
  }

  function mountStudioMath(doc, hostEl, expr, langOrOpts) {
    if (!doc || !hostEl) return null;
    hostEl.replaceChildren();
    var s = String(expr == null ? '' : expr);
    if (!s) return null;
    var node = renderStudioMath(doc, s, langOrOpts);
    if (node) {
      hostEl.appendChild(node);
      return node;
    }
    hostEl.textContent = s;
    return hostEl;
  }

  function buildSecondaryMathHandoffHref(strand, unit, learners) {
    var st = String(strand || 'algebra').trim().toLowerCase();
    if (st !== 'rational' && st !== 'algebra' && st !== 'geometry') st = 'algebra';
    var parts = ['strand=' + encodeURIComponent(st)];
    var cleanUnit = String(unit || '').replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 32);
    if (cleanUnit) parts.push('unit=' + encodeURIComponent(cleanUnit));
    var rawLearners = Array.isArray(learners) ? learners : parseLearnerCodes(learners);
    var cleanCodes = rawLearners
      .map(function (c) { return cleanCodeName(c); })
      .filter(function (c) { return c && c !== 'SmallGroup'; })
      .slice(0, 6);
    if (cleanCodes.length) parts.push('learners=' + encodeURIComponent(cleanCodes.join(',')));
    return 'packets-math-secondary.html#' + parts.join('&');
  }

  function serializeStudioSvg(svgOrStr) {
    if (!svgOrStr) return '';
    if (typeof svgOrStr === 'string') {
      var s = svgOrStr.trim();
      if (s.indexOf('<svg') !== 0) return '';
      return s.replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
        .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/javascript\s*:/gi, '');
    }
    var w = (svgOrStr.ownerDocument && svgOrStr.ownerDocument.defaultView) || (typeof window !== 'undefined' ? window : null);
    if (w && typeof w.XMLSerializer === 'function') {
      try {
        return serializeStudioSvg(new w.XMLSerializer().serializeToString(svgOrStr));
      } catch (_) {}
    }
    if (typeof svgOrStr.outerHTML === 'string') return serializeStudioSvg(svgOrStr.outerHTML);
    return '';
  }

  function downloadBinaryBlob(doc, win, fileName, bytes, mime) {
    if (!doc || !win || !bytes || !win.URL || typeof win.URL.createObjectURL !== 'function' || !doc.body) return false;
    var blob = new win.Blob([bytes], { type: mime || 'application/octet-stream' });
    var url = win.URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.hidden = true;
    var ok = false;
    try {
      doc.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, ok ? 15000 : 0);
    }
    return ok;
  }

  function downloadStudioVisualDocx(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var doc = o.doc || (typeof document !== 'undefined' ? document : null);
    var win = o.win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
    var statusEl = o.statusEl || null;
    var title = cleanStr(o.title || o.studioLabel || 'Visual Math Worksheet', 110) || 'Visual Math Worksheet';
    var prefix = String(o.studioKey || 'math').replace(/[^a-z0-9_-]+/gi, '').toLowerCase() || 'math';
    var fileName = cleanStr(o.fileName || ('Packets-' + prefix + '-worksheet-' + todayIso(o.now) + '.docx'), 120);
    var rawItems = Array.isArray(o.items) ? o.items : [];
    if (!rawItems.length) {
      if (statusEl) statusEl.textContent = 'Enter at least one problem first.';
      return Promise.resolve({ ok: false, fileName: fileName, bytes: null, error: 'empty' });
    }
    var learners = Array.isArray(o.learners) ? o.learners : parseLearnerCodes(o.learners);
    var homeLang = cleanStr(o.homeLang || '', 16).toLowerCase().split('-')[0];
    if (homeLang === 'en') homeLang = '';
    var bi = o.stationBilingual || (win && win.AlloPacketStationBilingual) || (root && root.AlloPacketStationBilingual) || null;
    var bilingualGlossary = o.bilingualGlossary || null;
    if (!bilingualGlossary && homeLang && bi && typeof bi.getMathGlossary === 'function') {
      try { bilingualGlossary = bi.getMathGlossary(o.studioKey || 'mt', homeLang); } catch (_) { bilingualGlossary = null; }
    }

    var normItems = rawItems.map(function (it, idx) {
      if (!it || typeof it !== 'object') return null;
      var svgMarkup = it.svg ? serializeStudioSvg(it.svg) : (it.svgEl ? serializeStudioSvg(it.svgEl) : '');
      var out = {
        number: idx + 1,
        prompt: cleanStr(it.prompt || it.expr || it.text || '', 360),
        expression: cleanStr(it.expression || it.expr || '', 220),
        answer: it.answer != null ? cleanStr(String(it.answer), 180) : '',
        note: cleanStr(it.note || it.hint || it.cue || '', 260),
        workspaceType: cleanStr(it.workspaceType || it.workspace || o.workspaceType || '', 40)
      };
      if (Array.isArray(it.steps) && it.steps.length) out.steps = it.steps.slice(0, 6);
      if (svgMarkup) out.svg = svgMarkup;
      if (typeof it.imageUri === 'string' && it.imageUri) out.imageUri = it.imageUri;
      if (typeof it.aidUri === 'string' && it.aidUri) out.aidUri = it.aidUri;
      if (it.imageAlt || it.aidLabel) out.imageAlt = cleanStr(it.imageAlt || it.aidLabel, 140);
      return out;
    }).filter(Boolean);

    var normExamples = (Array.isArray(o.workedExamples) ? o.workedExamples : []).map(function (ex) {
      if (!ex || typeof ex !== 'object') return ex;
      var copy = Object.assign({}, ex);
      if (copy.svgEl && !copy.svg) copy.svg = serializeStudioSvg(copy.svgEl);
      else if (copy.svg) copy.svg = serializeStudioSvg(copy.svg);
      delete copy.svgEl;
      return copy;
    });

    var lesson = {
      title: title,
      subtitle: cleanStr(o.subtitle || o.studioLabel || '', 120),
      directions: cleanStr(o.directions || 'Show your thinking using the visual model and workspace, then write your final answer.', 260),
      bigIdea: cleanStr(o.bigIdea || '', 240),
      strategyCue: cleanStr(o.strategyCue || '', 260),
      workspaceType: cleanStr(o.workspaceType || '', 40),
      homeLang: homeLang,
      homeLanguages: homeLang ? [homeLang] : [],
      bilingualGlossary: bilingualGlossary,
      headerFields: {
        name: learners.length && !(learners.length === 1 && learners[0] === 'SmallGroup') ? learners.join(', ') : '',
        date: todayIso(o.now)
      },
      workedExamples: normExamples,
      items: normItems,
      answerKeyOn: o.answerKeyOn !== false
    };

    function ensureDocxApis() {
      var docxApi = o.docx || (win && win.AlloPacketDocx) || (root && root.AlloPacketDocx) || null;
      if (docxApi && (typeof docxApi.buildVisualMathDocxAsync === 'function' || typeof docxApi.buildVisualMathDocx === 'function')) {
        return Promise.resolve(docxApi);
      }
      if (typeof require === 'function' && (!doc || !win || !doc.head)) {
        try {
          var loadedZip = require('./packets_zip.js');
          var loadedDocx = require('./packets_docx.js');
          if (win && loadedZip && !win.AlloPacketZip) win.AlloPacketZip = loadedZip;
          if (win && loadedDocx && !win.AlloPacketDocx) win.AlloPacketDocx = loadedDocx;
          if (loadedDocx) return Promise.resolve(loadedDocx);
        } catch (_) {}
      }
      return loadStudioScript(doc, win, 'packets_zip.js').then(function () {
        return loadStudioScript(doc, win, 'packets_docx.js');
      }).then(function () {
        return (win && win.AlloPacketDocx) || (root && root.AlloPacketDocx) || null;
      });
    }

    if (statusEl) statusEl.textContent = 'Building editable Word worksheet (.docx)...';

    return ensureDocxApis().then(function (docxApi) {
      if (!docxApi) {
        if (statusEl) statusEl.textContent = 'Word (.docx) export module is unavailable on this device.';
        return { ok: false, fileName: fileName, bytes: null, error: 'missing_docx' };
      }
      var zipApi = o.zip || (win && win.AlloPacketZip) || (root && root.AlloPacketZip) || null;
      var docxOpts = {
        title: title,
        subtitle: lesson.subtitle,
        filename: fileName,
        homeLang: homeLang,
        bilingualLang: homeLang,
        bilingualGlossary: bilingualGlossary,
        answerKeyOn: o.answerKeyOn !== false,
        workspaceType: lesson.workspaceType,
        win: win,
        doc: doc
      };
      if (zipApi) docxOpts.zip = zipApi;
      if (typeof o.rasterizer === 'function') docxOpts.rasterizer = o.rasterizer;
      var buildPromise = typeof docxApi.buildVisualMathDocxAsync === 'function'
        ? Promise.resolve(docxApi.buildVisualMathDocxAsync(lesson, docxOpts))
        : Promise.resolve(docxApi.buildVisualMathDocx(lesson, docxOpts));
      return buildPromise.then(function (res) {
        var bytes = (res instanceof Uint8Array) ? res : (res && res.bytes instanceof Uint8Array ? res.bytes : null);
        if (!bytes || !bytes.length) {
          if (statusEl) statusEl.textContent = 'Could not generate Word (.docx) worksheet.';
          return { ok: false, fileName: fileName, bytes: null, error: 'empty_bytes' };
        }
        var ok = o.skipDownload ? true : downloadBinaryBlob(
          doc, win, fileName, bytes,
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
        if (statusEl) {
          statusEl.textContent = ok
            ? ('Downloaded ' + fileName + ' (editable Word worksheet with visual models and key).')
            : 'Word (.docx) download is unavailable in this browser.';
        }
        return { ok: ok, fileName: fileName, bytes: bytes };
      });
    }).catch(function (err) {
      if (statusEl) statusEl.textContent = 'Could not build Word (.docx) worksheet.';
      return { ok: false, fileName: fileName, bytes: null, error: String((err && err.message) || err || 'error') };
    });
  }

  function downloadStudioQuickCheck(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var doc = o.doc || (typeof document !== 'undefined' ? document : null);
    var win = o.win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
    var statusEl = o.statusEl || null;
    var rawPrefix = String(o.prefix || o.studioKey || 'pv').replace(/[^a-z0-9_-]+/gi, '').toLowerCase() || 'pv';
    var validPrefixes = { mt: 1, pv: 1, am: 1, wp: 1, fr: 1, tm: 1, bs: 1, nl: 1, sec: 1 };
    var prefix = validPrefixes[rawPrefix] ? rawPrefix : 'pv';
    var studioTitle = cleanStr(o.studioTitle || o.studioLabel || 'Visual Math Check', 100) || 'Visual Math Check';
    var title = cleanStr(o.title || (studioTitle + ' — Quick Exit Check'), 120) || (studioTitle + ' — Quick Exit Check');
    var fileName = cleanStr(o.fileName || ('Packets-' + prefix + '-exit-check-' + todayIso(o.now) + '.html'), 120);
    var maxItems = Number(o.maxItems) > 0 ? Math.max(1, Math.min(5, Math.floor(Number(o.maxItems)))) : 5;
    var rawItems = Array.isArray(o.items) ? o.items : [];
    var checkItems = [];
    for (var i = 0; i < rawItems.length && checkItems.length < maxItems; i++) {
      var raw = rawItems[i];
      if (!raw || typeof raw !== 'object') continue;
      var prompt = cleanStr(raw.prompt || raw.expr || raw.equation || raw.word || '', 360);
      var targetVal = raw.target != null ? raw.target : (raw.ansDisp != null ? raw.ansDisp : raw.answer);
      var target = targetVal != null ? cleanStr(String(targetVal), 160) : '';
      if (!prompt || !target) continue;
      var svgMarkup = raw.svgPrompt ? serializeStudioSvg(raw.svgPrompt)
        : (raw.svg ? serializeStudioSvg(raw.svg) : (raw.svgEl ? serializeStudioSvg(raw.svgEl) : ''));
      var item = {
        id: cleanStr(raw.id || (prefix + '-chk-' + String(checkItems.length + 1).padStart(2, '0')), 40),
        prompt: prompt,
        word: cleanStr(raw.word || raw.expr || prompt, 80),
        target: target,
        answerKind: cleanStr(raw.answerKind || raw.kind || 'number', 24)
      };
      if (Array.isArray(raw.acceptedAnswers) && raw.acceptedAnswers.length) {
        item.acceptedAnswers = raw.acceptedAnswers.map(function (a) { return cleanStr(String(a), 160); }).filter(Boolean).slice(0, 8);
      }
      if (Array.isArray(raw.choices) && raw.choices.length >= 2) {
        item.choices = raw.choices.map(function (c) { return cleanStr(String(c), 120); }).filter(Boolean).slice(0, 6);
      }
      if (svgMarkup) item.svgPrompt = svgMarkup;
      if (raw.tag) item.tag = cleanStr(raw.tag, 60);
      // Check-mode integrity: hints, hintLadder, svgHint, solutionText, workedExample, diagHints are intentionally omitted.
      checkItems.push(item);
    }
    if (!checkItems.length) {
      if (statusEl) statusEl.textContent = 'Enter at least one problem before building an exit check.';
      return Promise.resolve({ ok: false, fileName: fileName, html: '', itemCount: 0, mode: 'check', form: prefix + '-check', error: 'empty' });
    }

    var learners = Array.isArray(o.learners) ? o.learners : parseLearnerCodes(o.learners);
    var homeLang = cleanStr(o.homeLang || '', 16).toLowerCase().split('-')[0];
    if (homeLang === 'en') homeLang = '';
    var bi = o.stationBilingual || (win && win.AlloPacketStationBilingual) || (root && root.AlloPacketStationBilingual) || null;
    var mr = o.mathRender === false ? false : (o.mathRender || (win && win.AlloPacketMathRender) || (root && root.AlloPacketMathRender) || null);

    function ensureVisualPracticeApi() {
      var vp = o.visualPractice || (win && win.AlloPacketMathVisualPractice) || (root && root.AlloPacketMathVisualPractice) || null;
      if (vp && typeof vp.buildHtml === 'function') return Promise.resolve(vp);
      if (typeof require === 'function' && (!doc || !win || !doc.head)) {
        try {
          var loadedVp = require('./packets_math_visual_practice.js');
          if (win && loadedVp && !win.AlloPacketMathVisualPractice) win.AlloPacketMathVisualPractice = loadedVp;
          if (loadedVp && typeof loadedVp.buildHtml === 'function') return Promise.resolve(loadedVp);
        } catch (_) {}
      }
      return loadStudioScript(doc, win, 'packets_math_visual_practice.js').then(function () {
        return (win && win.AlloPacketMathVisualPractice) || (root && root.AlloPacketMathVisualPractice) || null;
      });
    }

    if (statusEl) statusEl.textContent = 'Building offline Student Exit Check (.html)...';

    return ensureVisualPracticeApi().then(function (vp) {
      if (!vp || typeof vp.buildHtml !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Exit Check builder is unavailable on this device.';
        return { ok: false, fileName: fileName, html: '', itemCount: 0, mode: 'check', form: prefix + '-check', error: 'missing_builder' };
      }
      var html = vp.buildHtml({
        mode: 'check',
        prefix: prefix,
        studioTitle: studioTitle,
        title: title,
        fileName: fileName,
        learners: learners,
        learner: o.learner || '',
        homeLang: homeLang,
        stationBilingual: bi,
        mathRender: mr,
        items: checkItems,
        now: o.now
      });
      if (!html) {
        if (statusEl) statusEl.textContent = 'Could not generate offline Student Exit Check.';
        return { ok: false, fileName: fileName, html: '', itemCount: 0, mode: 'check', form: prefix + '-check', error: 'empty_html' };
      }
      var ok = o.skipDownload ? true : downloadBlob(doc, win, fileName, html, 'text/html;charset=utf-8');
      if (statusEl) {
        statusEl.textContent = ok
          ? ('Downloaded ' + fileName + ' (lean ' + checkItems.length + '-item offline Student Exit Check, hints stripped).')
          : 'Exit Check download is unavailable in this browser.';
      }
      return {
        ok: ok,
        fileName: fileName,
        html: html,
        itemCount: checkItems.length,
        mode: 'check',
        form: prefix + '-check'
      };
    }).catch(function (err) {
      if (statusEl) statusEl.textContent = 'Could not build offline Student Exit Check.';
      return { ok: false, fileName: fileName, html: '', itemCount: 0, mode: 'check', form: prefix + '-check', error: String((err && err.message) || err || 'error') };
    });
  }

  function sendCsvToAddUpResults(doc, win, opts) {
    var o = opts || {};
    var w = win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
    var csv = typeof o.getCsv === 'function' ? String(o.getCsv() || '') : String(o.csv || '');
    var name = cleanStr(o.name || ('Packets-studio-results-' + todayIso() + '.csv'), 160) || ('Packets-studio-results-' + todayIso() + '.csv');
    var statusEl = o.statusEl || null;
    if (!csv) {
      if (statusEl) statusEl.textContent = 'Finish at least one teaching step before sending results.';
      return Promise.resolve({ ok: false, method: 'none', name: name });
    }
    var fallbackDownload = function () {
      if (o.fallbackDownload !== false) {
        downloadBlob(doc, w, name, csv, 'text/csv;charset=utf-8');
        if (statusEl) statusEl.textContent = 'Saved ' + name + ' (open in Add up results).';
      }
      return { ok: true, method: 'download', name: name };
    };
    var handoff = w && w.AlloPacketHandoff;
    if (handoff && typeof handoff.redirect === 'function') {
      try {
        var Enc = (w && typeof w.TextEncoder === 'function' && w.TextEncoder) || (typeof TextEncoder === 'function' ? TextEncoder : null);
        if (Enc) {
          var bytes = new Enc().encode(csv);
          var buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
          return Promise.resolve(handoff.redirect({ name: name, bytes: buf }, 'packets-results.html', '#import-results'))
            .then(function () {
              if (statusEl) statusEl.textContent = 'Sent ' + name + ' to Add up results.';
              return { ok: true, method: 'handoff', name: name };
            }, fallbackDownload);
        }
      } catch (_) {}
    }
    return Promise.resolve(fallbackDownload());
  }

  function mountSendToResultsButton(doc, win, opts) {
    var o = opts || {};
    if (!doc || typeof doc.createElement !== 'function') return null;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = o.className || 'btn';
    if (o.id) btn.id = o.id;
    btn.setAttribute('data-studio-send-results', '1');
    btn.textContent = o.label || 'Send to Add Up Results';
    btn.addEventListener('click', function () {
      var csv = typeof o.getCsv === 'function' ? o.getCsv() : o.csv;
      var name = typeof o.getName === 'function' ? o.getName() : o.name;
      sendCsvToAddUpResults(doc, win, {
        csv: csv,
        name: name,
        statusEl: o.statusEl || null,
        fallbackDownload: o.fallbackDownload !== false
      });
    });
    if (o.host && typeof o.host.appendChild === 'function') o.host.appendChild(btn);
    return btn;
  }

  function enhanceStudioResultsActions(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var count = 0;
    var existingOpenBtns = doc.querySelectorAll('button[id$="-open-results"]');
    Array.prototype.forEach.call(existingOpenBtns, function (btn) {
      if (!btn.getAttribute('data-studio-send-results')) {
        btn.setAttribute('data-studio-send-results', '1');
        if (!btn.title) btn.title = 'Send results CSV directly to Add Up Results in 1 click';
      }
      count += 1;
    });
    if (count > 0) return count;
    var saveBtns = doc.querySelectorAll('button[id$="-save-csv"]');
    Array.prototype.forEach.call(saveBtns, function (saveBtn) {
      var host = saveBtn && saveBtn.parentNode;
      if (!host || typeof host.querySelector !== 'function') return;
      if (host.querySelector('[data-studio-send-results="1"]')) return;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.setAttribute('data-studio-send-results', '1');
      btn.textContent = 'Send to Add Up Results';
      btn.addEventListener('click', function () {
        var w = win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
        if (w && w.location) w.location.href = 'packets-results.html#import-results';
      });
      if (saveBtn.nextSibling) host.insertBefore(btn, saveBtn.nextSibling);
      else host.appendChild(btn);
      count += 1;
    });
    return count;
  }

  function mountShortcutToggle(doc, boardToolsEl, opts) {
    var o = opts || {};
    var host = boardToolsEl || null;
    if (!host && doc && o.toggleId) {
      var tg = doc.getElementById(o.toggleId);
      host = tg && tg.parentNode ? tg.parentNode : null;
    }
    if (!doc || !host || typeof host.querySelector !== 'function') return null;
    var viewWin = doc.defaultView || (typeof window !== 'undefined' ? window : null);
    try {
      enhanceCustomBuilderFolds(doc, viewWin);
      applyOfflineOnlyStudioGuards(doc);
    } catch (_) {}
    try {
      enhanceStudioResultsActions(doc, viewWin);
    } catch (_) {}
    var existing = host.querySelector('[data-studio-disable-shortcuts="1"]');
    if (existing) return existing;
    var label = doc.createElement('label');
    label.className = 'studio-shortcut-opt';
    var input = doc.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('data-studio-disable-shortcuts', '1');
    if (o.id) input.id = o.id;
    var span = doc.createElement('span');
    span.textContent = o.label || 'Disable single-key shortcuts';
    label.appendChild(input);
    label.appendChild(doc.createTextNode(' '));
    label.appendChild(span);
    host.appendChild(label);
    return input;
  }

  function isSingleKeyDisabled(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return false;
    var el = doc.querySelector('[data-studio-disable-shortcuts="1"]');
    return !!(el && el.checked);
  }

  function isEditableOrDialogTarget(doc, tgt) {
    if (doc && typeof doc.querySelector === 'function' && doc.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden])')) {
      return true;
    }
    var tag = tgt && tgt.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return true;
    if (tgt && typeof tgt.closest === 'function' && tgt.closest('[contenteditable]:not([contenteditable="false"]),dialog,[role="dialog"],[aria-modal="true"]')) {
      return true;
    }
    return false;
  }

  function findVisibleSpeakButton(doc, liveEl) {
    var scopes = [];
    if (liveEl && typeof liveEl.querySelectorAll === 'function') scopes.push(liveEl);
    if (doc && typeof doc.querySelectorAll === 'function') scopes.push(doc);
    for (var s = 0; s < scopes.length; s++) {
      var btns = scopes[s].querySelectorAll('[data-speak-prompt="1"]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (!b || b.hidden || b.disabled) continue;
        if (b.closest && b.closest('[hidden]')) continue;
        return b;
      }
    }
    return null;
  }

  function wireStudioShortcuts(doc, opts) {
    if (!doc || typeof doc.addEventListener !== 'function') return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var prefix = String(o.prefix || '').trim();
    var getEl = function (id) { return id && doc.getElementById ? doc.getElementById(id) : null; };
    var liveId = o.liveId || (prefix ? (prefix + '-live') : '');
    var boardClass = o.boardClass || (prefix ? (prefix + '-board-mode') : '');
    var boardToggleId = o.boardToggleId || (prefix ? (prefix + '-board-toggle') : '');
    var textSizeId = o.textSizeId || (prefix ? (prefix + '-text-size') : '');
    var saveGroupId = o.saveGroupId || (prefix ? (prefix + '-save-group-turn') : '');
    var checkPhase = o.checkPhase || 'check';
    var advancePhases = Array.isArray(o.advancePhases) ? o.advancePhases : [];

    var handler = function (ev) {
      var liveEl = liveId ? getEl(liveId) : null;
      if (liveEl && liveEl.hidden) return;
      var session = typeof o.getSession === 'function' ? o.getSession() : null;
      if (!session) return;
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      if (isEditableOrDialogTarget(doc, tgt)) return;
      var k = String(ev.key || '').toLowerCase();
      var ph = typeof session.phase === 'function' ? session.phase() : '';
      if (k === 'escape' && boardClass && doc.body && doc.body.classList && doc.body.classList.contains(boardClass)) {
        ev.preventDefault();
        wireBoardEscapeFocus(doc, { toggleId: boardToggleId });
        return;
      }
      if (k === 'escape') {
        var openDet = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || (doc.querySelector ? doc.querySelector('details[open]') : null);
        if (openDet) {
          ev.preventDefault();
          openDet.open = false;
          var sumEl = openDet.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          return;
        }
      }
      if ((k === 'arrowright' || k === 'arrowleft' || k === 'home' || k === 'end') && prefix && tgt && typeof tgt.closest === 'function') {
        var grp = tgt.closest('.' + prefix + '-board-tools, .' + prefix + '-controls, #' + prefix + '-group-marks');
        if (grp && typeof grp.querySelectorAll === 'function') {
          var gItems = Array.prototype.filter.call(grp.querySelectorAll('button, a[href]'), function (el) {
            return el && !el.hidden && !el.disabled && (!el.closest || !el.closest('[hidden]'));
          });
          var gIdx = gItems.indexOf(tgt);
          if (gIdx >= 0 && gItems.length >= 2) {
            var gNext = k === 'arrowright' ? (gIdx + 1) % gItems.length
              : k === 'arrowleft' ? (gIdx - 1 + gItems.length) % gItems.length
              : k === 'home' ? 0 : gItems.length - 1;
            ev.preventDefault();
            if (gItems[gNext] && typeof gItems[gNext].focus === 'function') gItems[gNext].focus();
            return;
          }
        }
      }
      if (isSingleKeyDisabled(doc)) return;
      if (k === 'a') {
        var textBtn = getEl(textSizeId);
        if (textBtn) { ev.preventDefault(); textBtn.click(); return; }
      }
      if (k === 'b') {
        var boardBtn = getEl(boardToggleId);
        if (boardBtn) { ev.preventDefault(); boardBtn.click(); return; }
      }
      if (k === 'c' && prefix) {
        var cvdBtn = getEl(prefix + '-cvd-toggle');
        if (cvdBtn) { ev.preventDefault(); cvdBtn.click(); return; }
      }
      if (k === 's') {
        if (typeof o.onSpeak === 'function') {
          if (o.onSpeak(ev) !== false) { ev.preventDefault(); return; }
        } else {
          var speakBtn = findVisibleSpeakButton(doc, liveEl);
          if (speakBtn) { ev.preventDefault(); speakBtn.click(); return; }
        }
      }
      if (k === 'z' && typeof session.canUndo === 'function' && session.canUndo()) {
        ev.preventDefault();
        if (session.undo()) {
          if (typeof o.onAfterUndo === 'function') o.onAfterUndo();
          else if (typeof o.renderLive === 'function') o.renderLive();
        }
        return;
      }
      if (typeof o.onKey === 'function' && o.onKey(k, ph, ev, tgt) === true) return;
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (advancePhases.indexOf(ph) >= 0) {
          ev.preventDefault();
          if (typeof o.onAdvance === 'function') o.onAdvance(ph);
          else {
            session.advancePhase();
            if (typeof o.renderLive === 'function') o.renderLive();
          }
        }
      } else if (k === 'r' && ph === checkPhase && typeof session.revealed === 'function' && !session.revealed()) {
        ev.preventDefault();
        if (typeof o.onReveal === 'function') o.onReveal();
        else {
          session.reveal();
          if (typeof o.renderLive === 'function') o.renderLive();
        }
      } else if ((k === 'g' || k === 'n') && ph === checkPhase) {
        ev.preventDefault();
        var pending = typeof o.getPendingMarks === 'function' ? o.getPendingMarks() : null;
        if (handleGroupMarkShortcut(session, pending, k)) {
          if (typeof o.onMarked === 'function') o.onMarked(k);
          else if (typeof o.renderLive === 'function') o.renderLive();
        } else if (k === 'n') {
          var saveBtn = getEl(saveGroupId);
          if (saveBtn && typeof saveBtn.focus === 'function') {
            try { saveBtn.focus(); } catch (_) {}
          }
        }
      }
    };
    doc.addEventListener('keydown', handler);
    return handler;
  }

  function mountVisualModelDisclosure(doc, host, spec, wasOpen) {
    if (!doc || !host || !spec || typeof spec !== 'object') return null;
    var w = doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var mr = (w && w.AlloPacketMathRender) || (root && root.AlloPacketMathRender) || null;
    var disc = null;
    if (mr && typeof mr.createVisualModelDisclosure === 'function') {
      try { disc = mr.createVisualModelDisclosure(doc, spec); } catch (_) { disc = null; }
    }
    if (!disc) {
      disc = doc.createElement('details');
      disc.className = 'math-model-table-disclosure';
      if (spec.kind) disc.setAttribute('data-model-kind', String(spec.kind));
      var sumEl = doc.createElement('summary');
      sumEl.textContent = String(spec.toggleLabel || 'Show visual model as text and table');
      disc.appendChild(sumEl);
      var body = doc.createElement('div');
      body.className = 'math-model-table-body';
      if (spec.summary) {
        var p = doc.createElement('p');
        p.className = 'math-model-text-summary';
        p.textContent = String(spec.summary);
        body.appendChild(p);
      }
      var headers = Array.isArray(spec.headers) && spec.headers.length ? spec.headers : ['Feature', 'Value'];
      var rows = Array.isArray(spec.rows) ? spec.rows : [];
      if (rows.length) {
        var tbl = doc.createElement('table');
        tbl.className = 'math-model-data-table';
        var cap = doc.createElement('caption');
        cap.textContent = String(spec.caption || 'Visual model data table');
        tbl.appendChild(cap);
        var thead = doc.createElement('thead');
        var htr = doc.createElement('tr');
        headers.forEach(function (hTxt) {
          var th = doc.createElement('th');
          th.setAttribute('scope', 'col');
          th.textContent = String(hTxt == null ? '' : hTxt);
          htr.appendChild(th);
        });
        thead.appendChild(htr);
        tbl.appendChild(thead);
        var tbody = doc.createElement('tbody');
        rows.forEach(function (rArr) {
          var tr = doc.createElement('tr');
          (Array.isArray(rArr) ? rArr : [rArr]).forEach(function (cellTxt, ci) {
            var cell = doc.createElement(ci === 0 ? 'th' : 'td');
            if (ci === 0) cell.setAttribute('scope', 'row');
            cell.textContent = String(cellTxt == null ? '' : cellTxt);
            tr.appendChild(cell);
          });
          tbody.appendChild(tr);
        });
        tbl.appendChild(tbody);
        body.appendChild(tbl);
      }
      disc.appendChild(body);
    }
    if (wasOpen) disc.open = true;
    host.appendChild(disc);
    return disc;
  }

  var api = {
    escHtml: escHtml,
    cleanStr: cleanStr,
    todayIso: todayIso,
    localIso: localIso,
    safeParseJson: safeParseJson,
    cleanCodeName: cleanCodeName,
    parseLearnerCodes: parseLearnerCodes,
    csvCell: csvCell,
    downloadBlob: downloadBlob,
    copyTextViaTextarea: copyTextViaTextarea,
    copyTextOffline: copyTextOffline,
    readFragmentParams: readFragmentParams,
    initialStudioPreset: initialStudioPreset,
    parseSharedStudioHash: parseSharedStudioHash,
    applySharedStudioHash: applySharedStudioHash,
    resolveFromContext: resolveFromContext,
    mountReturnContextBanner: mountReturnContextBanner,
    firmUpPartitionKey: firmUpPartitionKey,
    wireFirmUpControls: wireFirmUpControls,
    applyOfflineOnlyStudioGuards: applyOfflineOnlyStudioGuards,
    hasCustomizedGroupMarks: hasCustomizedGroupMarks,
    handleGroupMarkShortcut: handleGroupMarkShortcut,
    renderStudioBilingualGlossary: renderStudioBilingualGlossary,
    loadStudioScript: loadStudioScript,
    renderStudioMath: renderStudioMath,
    mountStudioMath: mountStudioMath,
    mountVisualModelDisclosure: mountVisualModelDisclosure,
    buildSecondaryMathHandoffHref: buildSecondaryMathHandoffHref,
    downloadStudioVisualDocx: downloadStudioVisualDocx,
    downloadStudioQuickCheck: downloadStudioQuickCheck,
    buildFormHandoffHref: buildFormHandoffHref,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildStoryTrailHandoffHref: buildStoryTrailHandoffHref,
    inferStoryTrailSubject: inferStoryTrailSubject,
    createFirmUpQueueHelpers: createFirmUpQueueHelpers,
    focusHeading: focusHeading,
    wireBoardEscapeFocus: wireBoardEscapeFocus,
    enhanceCustomBuilderFolds: enhanceCustomBuilderFolds,
    sendCsvToAddUpResults: sendCsvToAddUpResults,
    mountSendToResultsButton: mountSendToResultsButton,
    enhanceStudioResultsActions: enhanceStudioResultsActions,
    mountShortcutToggle: mountShortcutToggle,
    isSingleKeyDisabled: isSingleKeyDisabled,
    isEditableOrDialogTarget: isEditableOrDialogTarget,
    wireStudioShortcuts: wireStudioShortcuts
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketTeachCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
