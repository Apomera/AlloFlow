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
    var target = String(studioId || '').toLowerCase() + ' ' + path;
    if (/(?:chain|spelling|morph)/.test(target) || /^(?:wc|sp|mo)$/.test(String(studioId || '').toLowerCase())) return 'phonics';
    if (/vocab/.test(target) || String(studioId || '').toLowerCase() === 'vt') return 'vocab';
    if (/math-teach/.test(target) || String(studioId || '').toLowerCase() === 'mf') return 'math';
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
    buildFormHandoffHref: buildFormHandoffHref,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildStoryTrailHandoffHref: buildStoryTrailHandoffHref,
    createFirmUpQueueHelpers: createFirmUpQueueHelpers,
    focusHeading: focusHeading,
    wireBoardEscapeFocus: wireBoardEscapeFocus,
    enhanceCustomBuilderFolds: enhanceCustomBuilderFolds,
    sendCsvToAddUpResults: sendCsvToAddUpResults,
    mountSendToResultsButton: mountSendToResultsButton,
    enhanceStudioResultsActions: enhanceStudioResultsActions,
    mountShortcutToggle: mountShortcutToggle,
    isSingleKeyDisabled: isSingleKeyDisabled
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketTeachCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
