// AlloFlow Packets: Shared Teach Studio Shell (offline-first, strict CSP, zero inline styles).
// Provides sessionStorage crash/refresh recovery (zero PII), uniform 1-click Copy Recap,
// anti-spoiler pre-reveal visual shield (V shortcut), and thin firm-up queue delegation
// across all 8 Math Teach Studios.
(function (root) {
  'use strict';

  var RECOVERY_VERSION = 1;
  var MAX_RECOVERY_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours max in tab sessionStorage

  function getCore() {
    if (root && root.AlloPacketTeachCore) return root.AlloPacketTeachCore;
    if (typeof require === 'function') {
      try { return require('./packets_teach_studio_core.js'); } catch (_) {}
    }
    return null;
  }

  function safeSessionStorage(explicit) {
    if (explicit && typeof explicit.getItem === 'function' && typeof explicit.setItem === 'function') {
      return explicit;
    }
    try {
      if (root && root.sessionStorage && typeof root.sessionStorage.getItem === 'function') {
        return root.sessionStorage;
      }
    } catch (_) {}
    return null;
  }

  function cleanStr(val, maxLen) {
    return String(val == null ? '' : val).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen || 160);
  }

  // Strip any PII-like fields before storing in tab-only sessionStorage.
  function sanitizeSnapshot(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var out = {
      v: RECOVERY_VERSION,
      savedAt: Number(raw.savedAt) > 0 ? Number(raw.savedAt) : Date.now(),
      prefix: cleanStr(raw.prefix || '', 12),
      title: cleanStr(raw.title || '', 120),
      preset: cleanStr(raw.preset || '', 80),
      itemsText: String(raw.itemsText || '').slice(0, 4000),
      index: Math.max(0, Math.floor(Number(raw.index) || 0)),
      total: Math.max(0, Math.floor(Number(raw.total) || 0)),
      phase: cleanStr(raw.phase || '', 32),
      completedCount: Math.max(0, Math.floor(Number(raw.completedCount) || 0)),
      homeLang: cleanStr(raw.homeLang || '', 16),
      extra: null,
    };
    if (raw.extra && typeof raw.extra === 'object' && !Array.isArray(raw.extra)) {
      var safeExtra = Object.create(null);
      Object.keys(raw.extra).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        if (/name|student|learner|email|phone|id$/i.test(k)) return;
        var val = raw.extra[k];
        if (typeof val === 'string') safeExtra[k] = val.slice(0, 400);
        else if (typeof val === 'number' && Number.isFinite(val)) safeExtra[k] = val;
        else if (typeof val === 'boolean') safeExtra[k] = val;
      });
      out.extra = safeExtra;
    }
    return out;
  }

  function createSessionRecovery(storageKey, opts) {
    var key = cleanStr(storageKey || '', 80);
    var o = opts && typeof opts === 'object' ? opts : {};
    var storage = safeSessionStorage(o.storage);

    function load() {
      if (!key || !storage) return null;
      var raw = null;
      try { raw = storage.getItem(key); } catch (_) { return null; }
      if (!raw) return null;
      var parsed = null;
      try {
        parsed = JSON.parse(raw, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) { return null; }
      if (!parsed || typeof parsed !== 'object' || parsed.v !== RECOVERY_VERSION) return null;
      if (Number(parsed.savedAt) > 0 && (Date.now() - Number(parsed.savedAt)) > MAX_RECOVERY_AGE_MS) {
        clear();
        return null;
      }
      if (!parsed.itemsText && !parsed.total) return null;
      return sanitizeSnapshot(parsed);
    }

    function save(stateObj) {
      if (!key || !storage) return false;
      var src = stateObj !== undefined ? stateObj : (typeof o.snapshot === 'function' ? o.snapshot() : null);
      var clean = sanitizeSnapshot(src);
      if (!clean || (!clean.itemsText && !clean.total)) return false;
      try {
        storage.setItem(key, JSON.stringify(clean));
        return true;
      } catch (_) { return false; }
    }

    function clear() {
      if (!key || !storage) return false;
      try { storage.removeItem(key); return true; } catch (_) { return false; }
    }

    function mountPrompt(hostEl, docOpt) {
      var snap = load();
      if (!snap) return null;
      if (typeof o.onPrompt === 'function') {
        try { o.onPrompt(snap, { resume: function () { if (typeof o.restore === 'function') o.restore(snap); }, clear: clear }); } catch (_) {}
      }
      var host = hostEl || o.hostEl;
      var doc = docOpt || o.doc || (host && host.ownerDocument) || (root && root.document) || null;
      if (!host || !doc || typeof doc.createElement !== 'function') return snap;
      var bannerId = (snap.prefix || 'ts') + '-recover-banner';
      var existing = doc.getElementById ? doc.getElementById(bannerId) : null;
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

      var box = doc.createElement('div');
      box.id = bannerId;
      box.className = 'ts-recover-banner';
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Resume previous teaching session');
      box.setAttribute('data-ts-recover', '1');

      var title = doc.createElement('p');
      title.className = 'ts-recover-title';
      title.textContent = 'Previous live session paused in this tab';
      box.appendChild(title);

      var meta = doc.createElement('p');
      meta.className = 'ts-recover-meta';
      var progressPart = snap.total > 0
        ? ('Item ' + Math.min(snap.total, snap.index + 1) + ' of ' + snap.total + (snap.completedCount > 0 ? (' · ' + snap.completedCount + ' completed') : ''))
        : 'Saved problem list ready to restore';
      meta.textContent = (snap.title ? (snap.title + ' — ') : '') + progressPart + ' (tab-only, no student names stored).';
      box.appendChild(meta);

      var actions = doc.createElement('div');
      actions.className = 'ts-recover-actions';

      var resumeBtn = doc.createElement('button');
      resumeBtn.type = 'button';
      resumeBtn.className = 'btn btn-primary btn-small';
      resumeBtn.setAttribute('data-ts-resume', '1');
      resumeBtn.textContent = 'Resume previous session';
      resumeBtn.addEventListener('click', function () {
        box.hidden = true;
        if (typeof o.restore === 'function') o.restore(snap);
      });

      var freshBtn = doc.createElement('button');
      freshBtn.type = 'button';
      freshBtn.className = 'btn btn-small';
      freshBtn.setAttribute('data-ts-dismiss', '1');
      freshBtn.textContent = 'Start fresh';
      freshBtn.addEventListener('click', function () {
        clear();
        box.hidden = true;
      });

      actions.appendChild(resumeBtn);
      actions.appendChild(freshBtn);
      box.appendChild(actions);

      if (host.firstChild) host.insertBefore(box, host.firstChild);
      else host.appendChild(box);
      return box;
    }

    return {
      storageKey: key,
      load: load,
      save: save,
      clear: clear,
      mountPrompt: mountPrompt,
    };
  }

  function buildDefaultRecapText(summary, opts) {
    if (!summary || typeof summary !== 'object') return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = cleanStr(o.title || summary.title || 'Math Teach Studio Recap', 120);
    var dateStr = cleanStr(o.date || '', 16) || new Date().toISOString().slice(0, 10);
    var outcomes = Array.isArray(summary.outcomes) ? summary.outcomes : [];
    var total = Number(summary.total || outcomes.length || 0);
    var firstTry = Number(summary.firstTryGotIt != null ? summary.firstTryGotIt : outcomes.filter(function (x) { return x && x.firstTryGotIt === true; }).length);
    var pct = total > 0 ? Math.round((firstTry / total) * 100) : 0;
    var needList = Array.isArray(summary.needFirmUp) ? summary.needFirmUp : outcomes.filter(function (x) { return x && x.firstTryGotIt === false; });
    var lines = [
      title + ' (' + dateStr + ')',
      'First-try mastery: ' + firstTry + '/' + total + ' (' + pct + '%)',
    ];
    if (Array.isArray(summary.learners) && summary.learners.length) {
      lines.push('Learner code(s): ' + summary.learners.join(', '));
    }
    if (needList.length) {
      var labels = needList.slice(0, 10).map(function (r) {
        if (typeof r === 'string') return r;
        return cleanStr((r && (r.expr || r.label || r.equation || r.prompt || (r.entry && (r.entry.expr || r.entry.label || r.entry.equation || r.entry.key)) || r.key)) || '', 80);
      }).filter(Boolean);
      lines.push('Needs 1-minute firm-up (' + needList.length + '): ' + (labels.length ? labels.join('; ') : String(needList.length) + ' item(s)'));
    } else if (total > 0) {
      lines.push('Needs 1-minute firm-up: None — ready for independent transfer check.');
    }
    if (o.note) lines.push(cleanStr(o.note, 200));
    lines.push('Generated offline by AlloFlow Packets (no AI, code names only).');
    return lines.join('\n');
  }

  function wireCopyRecapButton(doc, btnId, buildTextFn, statusId) {
    if (!doc || typeof doc.getElementById !== 'function') return false;
    var btn = doc.getElementById(btnId);
    if (!btn || btn.getAttribute('data-ts-recap-wired') === '1') return false;
    btn.setAttribute('data-ts-recap-wired', '1');
    var core = getCore();
    btn.addEventListener('click', function () {
      var txt = '';
      try { txt = typeof buildTextFn === 'function' ? String(buildTextFn() || '') : ''; } catch (_) { txt = ''; }
      var statusEl = statusId ? doc.getElementById(statusId) : null;
      if (!txt.trim()) {
        if (statusEl) statusEl.textContent = 'Finish a teaching session first to copy a recap.';
        return;
      }
      var done = function (ok) {
        if (statusEl) {
          statusEl.textContent = ok
            ? 'Copied plain-text teaching recap to clipboard.'
            : 'Could not copy automatically — download the CSV or select the summary text.';
        }
      };
      if (core && typeof core.copyTextOffline === 'function') {
        core.copyTextOffline(doc, (doc.defaultView || root), txt, done);
        return;
      }
      var nav = (doc.defaultView && doc.defaultView.navigator) || (root && root.navigator);
      if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
        nav.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
    return true;
  }

  function wireAntiSpoilerVisualShield(doc, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var prefix = cleanStr(o.prefix || 'ts', 12);
    var getEl = function (id) { return id && doc && typeof doc.getElementById === 'function' ? doc.getElementById(id) : null; };
    var visualEl = getEl(o.visualElId || (prefix + '-visual'));
    var shieldEl = getEl(o.shieldId || (prefix + '-visual-shield'));
    var toggleBtn = getEl(o.toggleBtnId || (prefix + '-hide-visual-pre'));
    var hiddenPreReveal = o.initialHidden !== false;

    // Create a pure-DOM anti-spoiler shield banner if the studio HTML doesn't have one yet
    if (!shieldEl && visualEl && visualEl.parentNode && doc && typeof doc.createElement === 'function') {
      shieldEl = doc.createElement('div');
      shieldEl.id = o.shieldId || (prefix + '-visual-shield');
      shieldEl.className = 'ts-visual-shield';
      shieldEl.hidden = true;
      shieldEl.setAttribute('data-ts-visual-shield', '1');
      var note = doc.createElement('p');
      note.className = 'ts-visual-shield-note';
      note.textContent = 'Visual model shielded before reveal (anti-spoiler). Press V or click below to peek.';
      var peekBtn = doc.createElement('button');
      peekBtn.type = 'button';
      peekBtn.className = 'btn btn-small ts-shield-toggle';
      peekBtn.setAttribute('data-ts-shield-peek', '1');
      peekBtn.textContent = 'Show visual model (V)';
      peekBtn.addEventListener('click', function () {
        toggle();
      });
      shieldEl.appendChild(note);
      shieldEl.appendChild(peekBtn);
      visualEl.parentNode.insertBefore(shieldEl, visualEl);
    }

    function syncButton() {
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(hiddenPreReveal));
      }
    }

    function sync(context) {
      var ctx = context && typeof context === 'object' ? context : {};
      var inCheck = ctx.inCheckPhase !== undefined
        ? Boolean(ctx.inCheckPhase)
        : (typeof o.isCheckPhase === 'function' ? Boolean(o.isCheckPhase()) : false);
      var revealed = ctx.revealed !== undefined
        ? Boolean(ctx.revealed)
        : (typeof o.isRevealed === 'function' ? Boolean(o.isRevealed()) : false);
      var hintShown = Boolean(ctx.hintShown);
      var shouldShield = hiddenPreReveal && inCheck && !revealed && !hintShown;
      if (visualEl) {
        if (shouldShield) visualEl.classList.add('ts-visual-hidden');
        else visualEl.classList.remove('ts-visual-hidden');
      }
      if (shieldEl) shieldEl.hidden = !shouldShield;
      syncButton();
      return shouldShield;
    }

    function toggle() {
      hiddenPreReveal = !hiddenPreReveal;
      syncButton();
      var shielded = sync();
      if (typeof o.onToggle === 'function') {
        try { o.onToggle(hiddenPreReveal, shielded); } catch (_) {}
      }
      return hiddenPreReveal;
    }

    if (toggleBtn && toggleBtn.getAttribute('data-ts-shield-wired') !== '1' && o.bindToggleBtn !== false) {
      toggleBtn.setAttribute('data-ts-shield-wired', '1');
      toggleBtn.addEventListener('click', function () { toggle(); });
    }
    syncButton();

    return {
      isHidden: function () { return hiddenPreReveal; },
      setHidden: function (val) { hiddenPreReveal = Boolean(val); return sync(); },
      toggle: toggle,
      sync: sync,
      shieldEl: shieldEl,
    };
  }

  function createFirmUpQueueHelpers(config) {
    var core = getCore();
    if (core && typeof core.createFirmUpQueueHelpers === 'function') {
      return core.createFirmUpQueueHelpers(config);
    }
    return null;
  }

  var api = {
    RECOVERY_VERSION: RECOVERY_VERSION,
    createSessionRecovery: createSessionRecovery,
    buildDefaultRecapText: buildDefaultRecapText,
    wireCopyRecapButton: wireCopyRecapButton,
    wireAntiSpoilerVisualShield: wireAntiSpoilerVisualShield,
    createFirmUpQueueHelpers: createFirmUpQueueHelpers,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPacketTeachStudioShell = api;
})(typeof window !== 'undefined' ? window : globalThis);
