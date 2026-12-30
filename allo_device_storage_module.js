/**
 * AlloFlow Device Storage adapter (2026-07-13).
 *
 * Persistent on-device key-value storage that works in the Gemini Canvas
 * iframe, where the app's own origin is ephemeral (localStorage/IndexedDB
 * vanish between sessions). Three backends, picked per environment:
 *
 *   direct        — the app runs on a stable origin (self-hosted shell,
 *                   desktop app): use our own IndexedDB, no bridge needed.
 *   bridge-iframe — Canvas, and the DEFAULT: an offscreen iframe of
 *                   storage_bridge.html on the stable alloflow-cdn.pages.dev
 *                   origin, speaking protocol "ds2" over a document-bound
 *                   MessagePort after a minimal window handshake. Chrome
 *                   partitions its IndexedDB by (top-level site, frame origin),
 *                   independently of the requesting app's origin. Storage
 *                   partitioning alone does not authorize a client. The frame
 *                   opens a separate approval-only window when needed; that
 *                   window confirms access without opening/moving the data.
 *                   Saved grants match an exact concrete origin and channel.
 *                   Opaque origins require approval each connection.
 *   bridge-popup  — legacy / stable-origin debugging only. window.open of the
 *                   same page. DO NOT use it on Canvas alongside the iframe: a
 *                   popup is top-level, so it reads the UNPARTITIONED bucket
 *                   and shows a different (empty) store under the same DB name.
 *   memory        — explicit session-only choice; never a bridge fallback.
 *
 * These backends store their own records on the device; other application
 * services and exports have separate data boundaries. Direct bridge review
 * covers the partition it opens, not every Canvas iframe's partition.
 * Protocol must stay in sync with storage_bridge.html (same repo root).
 */
(function () {
  'use strict';
var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === 'function' ? _alloS2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
  if (typeof window !== 'object' || !window) return;
  if (window.AlloModules && typeof window.AlloModules === 'object' && window.AlloModules.DeviceStorageModule) {
    try { if (typeof console !== 'undefined' && console && typeof console.log === 'function') console.log('[CDN] DeviceStorageModule already loaded, skipping'); } catch (_) {}
    return;
  }

  function _ensureDeviceStorageA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-device-storage-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-device-storage-a11y-css';
    var SCOPES = ['[data-allo-device-storage-confirm]', '[data-allo-probe-alert]', '[data-allo-consent-frame]', '[role="dialog"][aria-labelledby="allo-device-storage-probe-title"]'];
    var RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
    var DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
    var HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
    var on = function (ps, suf) { return ps.map(function (p) { return SCOPES.map(function (sc) { return p + ' ' + sc + suf; }).join(', '); }).join(', '); };
    var rtOn = function (suf) { return SCOPES.map(function (sc) { return RT + ' ' + sc + suf; }).join(', '); };
    var PROBE = '[role="dialog"][aria-labelledby="allo-device-storage-probe-title"]';
    st.textContent = [
      '[data-allo-device-storage-confirm] :where(button, input, a), [data-allo-probe-alert] :where(button, a), ' + PROBE + ' :where(button, input, a) { touch-action: manipulation; }',
      '[data-allo-device-storage-confirm] :where(button, input, a, [tabindex]):focus-visible, [data-allo-probe-alert] :focus-visible, ' + PROBE + ' :focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }',
      '@media (prefers-reduced-motion: reduce) { [data-allo-device-storage-confirm], [data-allo-device-storage-confirm] *, [data-allo-probe-alert], ' + PROBE + ', ' + PROBE + ' * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }',
      '@media (forced-colors: active) { [data-allo-device-storage-confirm] > :is(div, form), [data-allo-probe-alert], ' + PROBE + ' { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; } [data-allo-device-storage-confirm] :where(button, input), ' + PROBE + ' :where(button, input) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; } [data-allo-device-storage-confirm] :focus-visible, ' + PROBE + ' :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }',
      '@media print { [data-allo-device-storage-confirm], [data-allo-probe-alert], [data-allo-consent-frame], ' + PROBE + ' { display: none !important; } }',
      '@media screen {',
      RT + ' [data-allo-device-storage-confirm] > :is(div, form), ' + RT + ' [data-allo-probe-alert], ' + RT + ' ' + PROBE + ' { background: var(--allo-rt-surface, #faf5eb) !important; background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #b45309) !important; }',
      rtOn(' :where(h1, h2, h3, p, label, span, div):not(button):not(button *)') + ' { color: var(--allo-rt-fg, #1f2937) !important; }',
      RT + ' [data-allo-device-storage-confirm] input, ' + RT + ' ' + PROBE + ' input { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #64748b) !important; }',
      RT + ' [data-allo-device-storage-confirm] button:not([style*="#b91c1c"]):not([style*="#1d4ed8"]), ' + RT + ' ' + PROBE + ' button { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #64748b) !important; }',
      RT + ' [data-allo-device-storage-confirm] button[style*="#b91c1c"] { background: #b91c1c !important; color: #ffffff !important; border-color: #991b1b !important; }',
      RT + ' [data-allo-device-storage-confirm] button[style*="#1d4ed8"] { background: #1d4ed8 !important; color: #ffffff !important; border-color: #1e3a8a !important; }',
      DARK.map(function (p) { return p + ' [data-allo-device-storage-confirm] > :is(div, form), ' + p + ' [data-allo-probe-alert], ' + p + ' ' + PROBE; }).join(', ') + ' { background: #0f172a !important; background-color: #0f172a !important; color: #f1f5f9 !important; border: 2px solid #f59e0b !important; color-scheme: dark; }',
      on(DARK, ' :where(h1, h2, h3, p, label, span, div):not(button):not(button *)') + ' { color: #f1f5f9 !important; }',
      DARK.map(function (p) { return p + ' [data-allo-device-storage-confirm] [role="alert"], ' + p + ' ' + PROBE + ' [role="alert"]'; }).join(', ') + ' { color: #fca5a5 !important; }',
      DARK.map(function (p) { return p + ' [data-allo-device-storage-confirm] input, ' + p + ' ' + PROBE + ' input'; }).join(', ') + ' { background: #020617 !important; color: #f8fafc !important; border-color: #64748b !important; }',
      DARK.map(function (p) { return p + ' [data-allo-device-storage-confirm] button:not([style*="#b91c1c"]):not([style*="#1d4ed8"]), ' + p + ' ' + PROBE + ' button'; }).join(', ') + ' { background: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }',
      DARK.map(function (p) { return p + ' [data-allo-device-storage-confirm] button[style*="#b91c1c"]'; }).join(', ') + ' { background: #b91c1c !important; color: #ffffff !important; border-color: #f87171 !important; }',
      DARK.map(function (p) { return p + ' [data-allo-device-storage-confirm] button[style*="#1d4ed8"]'; }).join(', ') + ' { background: #1d4ed8 !important; color: #ffffff !important; border-color: #60a5fa !important; }',
      HC.map(function (p) { return p + ' [data-allo-device-storage-confirm] > :is(div, form), ' + p + ' [data-allo-probe-alert], ' + p + ' ' + PROBE; }).join(', ') + ' { background: #000000 !important; background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; color-scheme: dark; }',
      on(HC, ' :where(h1, h2, h3, p, label, span, div)') + ' { color: #ffffff !important; }',
      HC.map(function (p) { return p + ' [data-allo-device-storage-confirm] [role="alert"], ' + p + ' ' + PROBE + ' [role="alert"]'; }).join(', ') + ' { color: #ffff00 !important; }',
      HC.map(function (p) { return p + ' [data-allo-device-storage-confirm] input, ' + p + ' ' + PROBE + ' input'; }).join(', ') + ' { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
      HC.map(function (p) { return p + ' [data-allo-device-storage-confirm] button, ' + p + ' ' + PROBE + ' button'; }).join(', ') + ' { background: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
      on(HC, ' :focus-visible') + ' { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }
  _ensureDeviceStorageA11yCss();

  function _dsStr(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'symbol') return '';
    try { return String(value); } catch (_) { return ''; }
  }
  function _dsNum(value) {
    if (typeof value === 'number') return value;
    if (typeof value === 'symbol' || value === null || value === undefined) return NaN;
    try { return Number(value); } catch (_) { return NaN; }
  }

  var PROTO = 'ds2';
  var DEFAULT_BRIDGE_URL = 'https://alloflow-cdn.pages.dev/storage_bridge.html?v=ds8-document-port';
  var NS_RE = /^[a-z0-9_.-]{1,64}$/i;
  var REQUEST_TIMEOUT_MS = 8000;
  var CONNECT_TIMEOUT_MS = 12000;
  var APPROVAL_TIMEOUT_MS = 120000;

  function validateNs(ns) { return typeof ns === 'string' && NS_RE.test(ns); }
  function validateKey(key) { return typeof key === 'string' && key.length > 0 && key.length <= 512; }
  function isLoopbackHostname(hostname) {
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  }
  function parseBridgeUrl(value) {
    var parsed;
    try { parsed = new URL(String(value || '')); }
    catch (_) { throw storageError('allo/bridge-url-invalid', 'The device storage bridge URL is invalid.'); }
    var secure = parsed.protocol === 'https:';
    var localDevelopment = parsed.protocol === 'http:' && isLoopbackHostname(parsed.hostname);
    if ((!secure && !localDevelopment) || parsed.username || parsed.password) {
      throw storageError('allo/bridge-url-insecure',
        'The device storage bridge must use HTTPS (HTTP is allowed only on loopback during local development).');
    }
    parsed.hash = '';
    return { href: parsed.href, origin: parsed.origin };
  }
  function currentClientOrigin() {
    try {
      var origin = window.location && window.location.origin;
      if (!origin || origin === 'null') return 'null';
      return new URL(origin).origin;
    } catch (_) { return 'null'; }
  }
  function makeNonce() {
    var random = window.crypto;
    if (!random || typeof random.getRandomValues !== 'function') {
      throw storageError('allo/secure-random-unavailable',
        'Secure randomness is unavailable, so device storage cannot connect safely.');
    }
    try {
      var bytes = new Uint8Array(16);
      random.getRandomValues(bytes);
      return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    } catch (_) {
      throw storageError('allo/secure-random-unavailable',
        'Secure randomness failed, so device storage cannot connect safely.');
    }
  }
  function buildEnvelope(nonce, id, op, params) {
    var msg = { allo: PROTO, nonce: nonce, id: id, op: op };
    if (params) {
      if (params.ns !== undefined) msg.ns = params.ns;
      if (params.key !== undefined) msg.key = params.key;
      if (params.value !== undefined) msg.value = params.value;
      if (params.expected !== undefined) msg.expected = params.expected;
      if (params.nextValue !== undefined) msg.nextValue = params.nextValue;
      if (params.mutation !== undefined) msg.mutation = params.mutation;
      if (params.channel !== undefined) msg.channel = params.channel;
    }
    return msg;
  }
  function isValidResponse(msg, nonce) {
    return !!(msg && msg.allo === PROTO && msg.nonce === nonce &&
      typeof msg.id === 'string' && typeof msg.ok === 'boolean');
  }
  function storageError(code, message) {
    var err = new Error(message || code);
    err.code = code;
    return err;
  }
  function isSafeRevision(value) {
    return typeof value === 'number' && isFinite(value) &&
      Math.floor(value) === value && value >= 0 && value <= Number.MAX_SAFE_INTEGER;
  }
  function casMetadata(current, exists) {
    return {
      exists: !!exists,
      revision: exists && current && isSafeRevision(current.revision) ? current.revision : null
    };
  }
  function exactLegacyValue(current, expected) {
    try {
      return JSON.stringify(current) === JSON.stringify(expected);
    } catch (_) {
      return false;
    }
  }
  function nextCasValue(nextValue, revision) {
    if (!nextValue || typeof nextValue !== 'object' || Array.isArray(nextValue)) {
      throw storageError('allo/cas-next-invalid', 'Compare-and-swap nextValue must be an object.');
    }
    var stored = {};
    Object.keys(nextValue).forEach(function (name) {
      if (name === 'revision') return;
      Object.defineProperty(stored, name, {
        value: nextValue[name], enumerable: true, configurable: true, writable: true
      });
    });
    stored.revision = revision;
    return stored;
  }
  function applyCompareAndSwap(current, exists, expected, nextValue) {
    var currentMeta = casMetadata(current, exists);
    var matches = false;
    var nextRevision = 1;
    if (isSafeRevision(expected)) {
      matches = expected === 0
        ? !exists
        : !!(exists && currentMeta.revision === expected);
      nextRevision = expected + 1;
    } else if (expected && expected.mode === 'revision' && isSafeRevision(expected.revision)) {
      matches = expected.revision === 0
        ? !exists
        : !!(exists && currentMeta.revision === expected.revision);
      nextRevision = expected.revision + 1;
    } else if (expected && expected.mode === 'absent') {
      matches = !exists;
      nextRevision = 1;
    } else if (expected && expected.mode === 'value' &&
               Object.prototype.hasOwnProperty.call(expected, 'value')) {
      matches = !!(exists && currentMeta.revision === null &&
        exactLegacyValue(current, expected.value));
      nextRevision = 1;
    } else {
      throw storageError('allo/cas-expected-invalid',
        'Expected must be a revision number, {mode:"revision"}, {mode:"absent"}, or {mode:"value"}.');
    }
    if (!isSafeRevision(nextRevision)) {
      throw storageError('allo/cas-revision-overflow', 'The stored revision cannot be incremented safely.');
    }
    if (!matches) return { applied: false, current: currentMeta };
    var stored = nextCasValue(nextValue, nextRevision);
    return { applied: true, revision: nextRevision, value: stored };
  }
  var RECOVERY_NAMESPACE = 'workspace_recovery';
  var RECOVERY_KEY = 'store_v1';
  var RECOVERY_VERSION = 1;
  var RECOVERY_MAX_SNAPSHOTS = 20;
  var RECOVERY_COMPACT_MAX_SNAPSHOTS = 4;
  // Paired size budget: snapshots embed karaoke base64 audio, so a pure count
  // cap lets a tight device force the app to strip the NEWEST workspace's
  // read-aloud. Evict the oldest instead. Mirrors ALLO_WORKSPACE_RECOVERY.
  var RECOVERY_MAX_TOTAL_BYTES = 150 * 1024 * 1024;
  var RECOVERY_COMPACT_MAX_TOTAL_BYTES = 50 * 1024 * 1024;
  var RECOVERY_COMPACT_DRAFT_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
  var RECOVERY_EPOCH = '1970-01-01T00:00:00.000Z';
  function normalizeRecoveryPolicyId(value, fallback) {
    var id = typeof value === 'string' ? value.toLowerCase() : '';
    if (id === 'automatic' || id === 'compact' || id === 'standard') return id;
    return fallback !== undefined ? fallback : 'standard';
  }
  function resolveRecoveryPolicy(requested, effectiveOverride) {
    var id = normalizeRecoveryPolicyId(requested, 'standard');
    var effectiveId = id === 'automatic'
      ? normalizeRecoveryPolicyId(effectiveOverride, 'standard')
      : id;
    if (effectiveId === 'automatic') effectiveId = 'standard';
    var compact = effectiveId === 'compact';
    return {
      id: id,
      effectiveId: effectiveId,
      maxSnapshots: compact ? RECOVERY_COMPACT_MAX_SNAPSHOTS : RECOVERY_MAX_SNAPSHOTS,
      maxTotalBytes: compact ? RECOVERY_COMPACT_MAX_TOTAL_BYTES : RECOVERY_MAX_TOTAL_BYTES,
      draftMaxAgeMs: compact ? RECOVERY_COMPACT_DRAFT_MAX_AGE_MS : null
    };
  }
  function recoveryError(code, message) {
    return storageError(code, message);
  }
  function own(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }
  function assertRecoveryVersion(value, label) {
    if (value != null && value !== RECOVERY_VERSION) {
      throw recoveryError('allo/recovery-version-unsupported',
        (label || 'Recovery payload') + ' uses unsupported version ' + _dsStr(value) + '.');
    }
  }
  function recoveryId(value, label, strict) {
    if (typeof value === 'string' && value.length > 0 && value.length <= 120 &&
        value !== '__proto__' && value !== 'constructor' && value !== 'prototype') return value;
    if (strict) throw recoveryError('allo/recovery-mutation-invalid', (label || 'Snapshot') + ' requires a valid id.');
    return null;
  }
  function recoverySavedAt(value, label, strict) {
    var ms = typeof value === 'string' ? Date.parse(value) : NaN;
    if (isFinite(ms)) return new Date(ms).toISOString();
    if (strict) throw recoveryError('allo/recovery-mutation-invalid', (label || 'Snapshot') + ' requires a valid savedAt.');
    return null;
  }
  function hasMeaningfulRecoveryDraft(value, depth) {
    depth = depth || 0;
    if (depth > 5 || value == null) return false;
    if (typeof value === 'string') return !!value.trim();
    if (typeof value === 'number') return isFinite(value) && value > 0;
    if (typeof value === 'boolean') return value;
    if (Array.isArray(value)) return value.some(function (item) { return hasMeaningfulRecoveryDraft(item, depth + 1); });
    if (typeof value !== 'object') return false;
    return Object.keys(value).some(function (key) {
      if (/^(?:version|savedAt|createdAt|updatedAt|source|historySignature)$/i.test(key)) return false;
      return hasMeaningfulRecoveryDraft(value[key], depth + 1);
    });
  }
  function normalizeRecoverySnapshot(candidate, strict) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      if (strict) throw recoveryError('allo/recovery-mutation-invalid', 'Recovery snapshot must be an object.');
      return null;
    }
    assertRecoveryVersion(candidate.version, 'Recovery snapshot');
    var id = recoveryId(candidate.id, 'Recovery snapshot', strict);
    var savedAt = recoverySavedAt(candidate.savedAt, 'Recovery snapshot', strict);
    if (!id || !savedAt) return null;
    var workspace = candidate.workspace && typeof candidate.workspace === 'object' ? candidate.workspace : null;
    var history = workspace && Array.isArray(workspace.history)
      ? workspace.history.filter(function (item) { return item && typeof item === 'object'; })
      : null;
    var meaningfulDraft = !!(workspace && (
      (typeof workspace.inputText === 'string' && workspace.inputText.trim())
      || (typeof workspace.sourceTopic === 'string' && workspace.sourceTopic.trim())
      || hasMeaningfulRecoveryDraft(workspace.builderDraft)
      || (Array.isArray(workspace.units) && workspace.units.length > 0)
      || (Array.isArray(workspace.profiles) && workspace.profiles.length > 0)
      || hasMeaningfulRecoveryDraft(workspace.guidedProgress)
      || hasMeaningfulRecoveryDraft(workspace.projectState)
      || hasMeaningfulRecoveryDraft(workspace.wordSoundsState)
    ));
    if (!workspace || !history || (!history.length && !meaningfulDraft)) {
      if (strict) throw recoveryError('allo/recovery-mutation-invalid', 'Recovery snapshot is empty.');
      return null;
    }
    var snapshot = {};
    Object.keys(candidate).forEach(function (key) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return;
      snapshot[key] = candidate[key];
    });
    snapshot.version = RECOVERY_VERSION;
    snapshot.id = id;
    snapshot.savedAt = savedAt;
    snapshot.pinned = candidate.pinned === true;
    snapshot.resourceCount = history.length;
    var safeWorkspace = {};
    Object.keys(workspace).forEach(function (wKey) {
      if (wKey === '__proto__' || wKey === 'constructor' || wKey === 'prototype') return;
      safeWorkspace[wKey] = workspace[wKey];
    });
    safeWorkspace.history = history;
    snapshot.workspace = safeWorkspace;
    return snapshot;
  }
  function putRecoveryTombstone(target, id, removedAt) {
    Object.defineProperty(target, id, {
      value: removedAt,
      enumerable: true,
      configurable: true,
      writable: true
    });
  }
  function normalizeRecoveryTombstones(candidate) {
    var tombstones = Object.create(null);
    if (Array.isArray(candidate)) {
      candidate.forEach(function (id) {
        id = recoveryId(id, 'Recovery tombstone', false);
        if (id) putRecoveryTombstone(tombstones, id, RECOVERY_EPOCH);
      });
      return tombstones;
    }
    if (!candidate || typeof candidate !== 'object') return tombstones;
    Object.keys(candidate).forEach(function (id) {
      var validId = recoveryId(id, 'Recovery tombstone', false);
      if (!validId) return;
      var removedAt = recoverySavedAt(candidate[id], 'Recovery tombstone', false) || RECOVERY_EPOCH;
      putRecoveryTombstone(tombstones, validId, removedAt);
    });
    return tombstones;
  }
  // Newest-first, stop at the first workspace that does not fit so the kept
  // set stays contiguous. The newest is always kept even when it alone
  // exceeds the budget — never drop the save the teacher just made.
  function capRecoverySnapshots(snapshots, policy, nowMs) {
    snapshots = Array.isArray(snapshots)
      ? snapshots.filter(function (item) { return item && typeof item === 'object'; })
      : [];
    policy = policy || resolveRecoveryPolicy('standard');
    var parsedNow = _dsNum(nowMs);
    nowMs = isFinite(parsedNow) ? parsedNow : Date.now();
    if (policy.draftMaxAgeMs && snapshots.length > 1) {
      var newestId = snapshots[0] && snapshots[0].id;
      snapshots = snapshots.filter(function (snapshot) {
        var draftOnly = _dsNum(snapshot.resourceCount) === 0;
        var ageMs = Math.max(0, nowMs - Date.parse(snapshot.savedAt));
        return !draftOnly || snapshot.pinned || snapshot.id === newestId || ageMs <= policy.draftMaxAgeMs;
      });
    }
    var protectedIds = Object.create(null);
    snapshots.forEach(function (snapshot, index) {
      if (snapshot.pinned || index === 0) protectedIds[snapshot.id] = true;
    });
    var kept = snapshots.filter(function (snapshot) { return own(protectedIds, snapshot.id); });
    var keptBytes = kept.reduce(function (sum, snapshot) {
      var sz = _dsNum(snapshot && snapshot.approximateBytes);
      return sum + Math.max(0, isFinite(sz) ? sz : 0);
    }, 0);
    for (var i = 0; i < snapshots.length; i++) {
      var candidate = snapshots[i];
      if (own(protectedIds, candidate.id)) continue;
      if (kept.length >= policy.maxSnapshots) break;
      var cSize = _dsNum(candidate.approximateBytes);
      var size = Math.max(0, isFinite(cSize) ? cSize : 0);
      if (keptBytes + size > policy.maxTotalBytes) break;
      keptBytes += size;
      kept.push(candidate);
    }
    kept.sort(function (a, b) { return Date.parse(b.savedAt) - Date.parse(a.savedAt); });
    return kept;
  }
  function normalizeRecoveryStore(candidate, options) {
    if (candidate != null && (typeof candidate !== 'object' || Array.isArray(candidate))) {
      throw recoveryError('allo/recovery-store-invalid', 'Recovery store must be an object.');
    }
    options = options || {};
    candidate = candidate || {};
    assertRecoveryVersion(candidate.version, 'Recovery store');
    var policy = resolveRecoveryPolicy(
      candidate.retentionPolicy,
      options.effectivePolicyId || candidate.effectiveRetentionPolicy
    );
    var source = Array.isArray(candidate.snapshots)
      ? candidate.snapshots
      : (candidate.workspace ? [candidate] : []);
    var tombstones = normalizeRecoveryTombstones(candidate.removedSnapshotIds);
    var byId = Object.create(null);
    source.forEach(function (entry) {
      var snapshot = normalizeRecoverySnapshot(entry, false);
      if (!snapshot || own(tombstones, snapshot.id)) return;
      var previous = byId[snapshot.id];
      if (!previous || Date.parse(snapshot.savedAt) > Date.parse(previous.savedAt)) byId[snapshot.id] = snapshot;
    });
    var snapshots = Object.keys(byId).map(function (id) { return byId[id]; });
    snapshots.sort(function (a, b) {
      var byTime = Date.parse(b.savedAt) - Date.parse(a.savedAt);
      if (byTime) return byTime;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });
    return {
      version: RECOVERY_VERSION,
      retentionPolicy: policy.id,
      effectiveRetentionPolicy: policy.effectiveId,
      legacyMigrationComplete: !!candidate.legacyMigrationComplete,
      removedSnapshotIds: tombstones,
      snapshots: capRecoverySnapshots(snapshots, policy, options.nowMs)
    };
  }
  function applyRecoveryUpsert(store, snapshot) {
    if (own(store.removedSnapshotIds, snapshot.id)) {
      return { store: store, applied: false, reason: 'removed-snapshot' };
    }
    if (!(_dsNum(snapshot.approximateBytes) > 0)) {
      try { snapshot.approximateBytes = JSON.stringify(snapshot).length; } catch (_e) { snapshot.approximateBytes = 0; }
    }
    var existing = null;
    for (var i = 0; i < store.snapshots.length; i++) {
      if (store.snapshots[i].id === snapshot.id) { existing = store.snapshots[i]; break; }
    }
    if (existing && Date.parse(snapshot.savedAt) <= Date.parse(existing.savedAt)) {
      return { store: store, applied: false, reason: 'stale-snapshot' };
    }
    if (existing) snapshot.pinned = existing.pinned === true;
    store.snapshots = [snapshot].concat(store.snapshots.filter(function (entry) { return entry.id !== snapshot.id; }));
    store = normalizeRecoveryStore(store);
    return { store: store, applied: true, reason: 'upserted' };
  }
  function stripRecoveryMedia(snapshot, reason) {
    if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
      return { assetPolicy: 'text-only', omittedAssets: 0, omittedAssetManifest: [], approximateBytes: 0 };
    }
    reason = reason || 'user-remove-media';
    var sourceManifest = Array.isArray(snapshot.omittedAssetManifest) ? snapshot.omittedAssetManifest : [];
    var manifest = sourceManifest.slice(0, 500);
    if (!manifest.some(function (entry) { return entry && entry.reason === 'user-remove-media'; })) {
      for (var removalIndex = 500; removalIndex < sourceManifest.length; removalIndex++) {
        var explicitRemoval = sourceManifest[removalIndex];
        if (explicitRemoval && explicitRemoval.reason === 'user-remove-media') {
          manifest[499] = explicitRemoval;
          break;
        }
      }
    }
    var seen = Object.create(null);
    manifest.forEach(function (entry) {
      seen[_dsStr(entry && entry.path) + '\u0000' + _dsStr(entry && entry.kind) + '\u0000' + _dsStr(entry && entry.reason)] = true;
    });
    var priorOmitted = _dsNum(snapshot.omittedAssets);
    var omitted = Math.max(manifest.length, isFinite(priorOmitted) ? priorOmitted : 0);
    function record(entry) {
      var key = _dsStr(entry && entry.path) + '\u0000' + _dsStr(entry && entry.kind) + '\u0000' + _dsStr(entry && entry.reason);
      if (own(seen, key)) return;
      seen[key] = true;
      omitted += 1;
      if (manifest.length < 500) manifest.push(entry);
      else if (entry.reason === 'user-remove-media'
          && !manifest.some(function (item) { return item && item.reason === 'user-remove-media'; })) {
        manifest[499] = entry;
      }
    }
    var activeObjects = [];
    function visit(value, path, depth) {
      if (depth > 32) return null;
      if (typeof value === 'string') {
        var dataMatch = value.match(/^data:((?:image|audio|video)[/][^;,]+|application[/]pdf)[;,]/i);
        var mediaKey = /(?:image|audio|video|media|attachment|avatar|scene|thumbnail|karaoke|recording)/i.test(path);
        var unprefixedBase64 = mediaKey && value.length > 4096 && !/[^a-z0-9+=/]/i.test(value);
        if (dataMatch || /^blob:/i.test(value) || unprefixedBase64) {
          record({
            path: path,
            kind: dataMatch ? dataMatch[1].toLowerCase() : (/^blob:/i.test(value) ? 'blob-url' : 'base64-media'),
            approximateBytes: Math.round(value.length * (dataMatch || unprefixedBase64 ? 0.75 : 1)),
            reason: reason
          });
          return null;
        }
        return value;
      }
      if (typeof Blob !== 'undefined' && value instanceof Blob) {
        record({ path: path, kind: value.type || 'blob', approximateBytes: value.size || 0, reason: reason });
        return null;
      }
      if (typeof ArrayBuffer !== 'undefined' && (value instanceof ArrayBuffer || ArrayBuffer.isView(value))) {
        record({ path: path, kind: 'binary-media', approximateBytes: value.byteLength || 0, reason: reason });
        return null;
      }
      if (Array.isArray(value)) {
        if (activeObjects.indexOf(value) !== -1) return null;
        activeObjects.push(value);
        try {
          return value.map(function (item, index) { return visit(item, path + '[' + index + ']', depth + 1); });
        } finally {
          activeObjects.pop();
        }
      }
      if (!value || typeof value !== 'object') return value;
      var prototype = Object.getPrototypeOf(value);
      if (prototype !== Object.prototype && prototype !== null) return value;
      if (activeObjects.indexOf(value) !== -1) return null;
      activeObjects.push(value);
      try {
        var out = {};
        Object.keys(value).forEach(function (key) {
          if (key === '__proto__' || key === 'constructor' || key === 'prototype') return;
          out[key] = visit(value[key], path ? path + '.' + key : key, depth + 1);
        });
        return out;
      } finally {
        activeObjects.pop();
      }
    }
    var stripped = visit(snapshot, 'snapshot', 0);
    if (!stripped || typeof stripped !== 'object') stripped = {};
    stripped.assetPolicy = 'text-only';
    stripped.omittedAssets = omitted;
    stripped.omittedAssetManifest = manifest;
    try { stripped.approximateBytes = JSON.stringify(stripped).length; } catch (_e) { stripped.approximateBytes = 0; }
    return stripped;
  }
  function applyRecoveryMutation(current, mutation) {
    if (!mutation || typeof mutation !== 'object' || Array.isArray(mutation)) {
      throw recoveryError('allo/recovery-mutation-invalid', 'Recovery mutation must be an object.');
    }
    assertRecoveryVersion(mutation.version, 'Recovery mutation');
    assertRecoveryVersion(mutation.schemaVersion, 'Recovery mutation');
    var action = mutation.action;
    if (action !== 'upsert' && action !== 'remove' && action !== 'markLegacyMigrated' &&
        action !== 'setPolicy' && action !== 'setPinned' && action !== 'removeMedia') {
      throw recoveryError('allo/recovery-mutation-invalid', 'Unknown recovery mutation action: ' + _dsStr(action));
    }
    var snapshot = null;
    if (action === 'upsert' || mutation.snapshot != null) {
      snapshot = normalizeRecoverySnapshot(mutation.snapshot, true);
    }
    var snapshotId = null;
    if (action === 'remove' || action === 'setPinned' || action === 'removeMedia') {
      snapshotId = recoveryId(mutation.snapshotId, 'Recovery snapshot mutation', true);
    }
    var store = normalizeRecoveryStore(current);
    if (action === 'upsert') return applyRecoveryUpsert(store, snapshot);
    if (action === 'setPolicy') {
      var policyId = normalizeRecoveryPolicyId(mutation.policyId, '');
      if (!policyId) throw recoveryError('allo/recovery-mutation-invalid', 'Recovery policy must be automatic, compact, or standard.');
      var effectiveId = policyId === 'automatic'
        ? normalizeRecoveryPolicyId(mutation.effectivePolicyId, 'standard')
        : policyId;
      if (effectiveId === 'automatic') effectiveId = 'standard';
      store.retentionPolicy = policyId;
      store.effectiveRetentionPolicy = effectiveId;
      return { store: normalizeRecoveryStore(store), applied: true, reason: 'policy-updated' };
    }
    if (action === 'setPinned') {
      var pinTarget = null;
      store.snapshots.forEach(function (entry) { if (entry.id === snapshotId) pinTarget = entry; });
      if (!pinTarget) return { store: store, applied: false, reason: 'snapshot-not-found' };
      var shouldPin = mutation.pinned === true;
      if (pinTarget.pinned === shouldPin) return { store: store, applied: false, reason: shouldPin ? 'already-pinned' : 'already-unpinned' };
      pinTarget.pinned = shouldPin;
      return {
        store: normalizeRecoveryStore(store),
        applied: true,
        reason: shouldPin ? 'pinned' : 'unpinned'
      };
    }
    if (action === 'removeMedia') {
      var mediaTarget = null;
      store.snapshots.forEach(function (entry) { if (entry.id === snapshotId) mediaTarget = entry; });
      if (!mediaTarget) return { store: store, applied: false, reason: 'snapshot-not-found' };
      var prevOmittedNum = _dsNum(mediaTarget.omittedAssets);
      var previousOmitted = Math.max(0, isFinite(prevOmittedNum) ? prevOmittedNum : 0);
      var stripped = stripRecoveryMedia(mediaTarget, 'user-remove-media');
      var strippedOmittedNum = _dsNum(stripped.omittedAssets);
      var removedMedia = Math.max(0, isFinite(strippedOmittedNum) ? strippedOmittedNum : 0) > previousOmitted;
      if (!removedMedia) return { store: store, applied: false, reason: 'no-media' };
      var normalizedStripped = normalizeRecoverySnapshot(stripped, false);
      if (!normalizedStripped) return { store: store, applied: false, reason: 'would-empty-workspace' };
      store.snapshots = store.snapshots.map(function (entry) { return entry.id === snapshotId ? normalizedStripped : entry; });
      store = normalizeRecoveryStore(store);
      return {
        store: store,
        applied: true,
        reason: 'media-removed'
      };
    }
    if (action === 'markLegacyMigrated') {
      if (store.legacyMigrationComplete) return { store: store, applied: false, reason: 'already-migrated' };
      if (snapshot) store = applyRecoveryUpsert(store, snapshot).store;
      store.legacyMigrationComplete = true;
      return { store: normalizeRecoveryStore(store), applied: true, reason: 'legacy-migrated' };
    }
    var hadSnapshot = store.snapshots.some(function (entry) { return entry.id === snapshotId; });
    var hadTombstone = own(store.removedSnapshotIds, snapshotId);
    store.snapshots = store.snapshots.filter(function (entry) { return entry.id !== snapshotId; });
    if (!hadTombstone) {
      var removedAt = recoverySavedAt(mutation.removedAt, 'Recovery remove mutation', false) || new Date().toISOString();
      putRecoveryTombstone(store.removedSnapshotIds, snapshotId, removedAt);
    }
    store.legacyMigrationComplete = true;
    store = normalizeRecoveryStore(store);
    return {
      store: store,
      applied: hadSnapshot || !hadTombstone,
      reason: hadSnapshot || !hadTombstone ? 'removed' : 'already-removed'
    };
  }
  // Mirrors the monolith's _isCanvasEnv hostname heuristic (ANTI ~3403) so
  // consumers can init({}) without plumbing that flag through.
  function detectSurface() {
    try {
      var host = window.location.hostname || '';
      var href = window.location.href || '';
      if (href.indexOf('blob:') === 0) return 'canvas';
      if (host.indexOf('googleusercontent') !== -1 || host.indexOf('scf.usercontent') !== -1 ||
          host.indexOf('code-server') !== -1 || host.indexOf('idx.google') !== -1 ||
          host.indexOf('run.app') !== -1) return 'canvas';
      return 'stable';
    } catch (_) { return 'canvas'; }
  }

  // The bridge iframe lives offscreen while it works. It is only brought on
  // screen when the bridge asks for consent, and hidden after approval. The
  // embedded button opens a separate review window; it cannot itself approve
  // storage access. This keeps an embedder from clickjacking the approval.
  var HIDDEN_FRAME_CSS = 'position:fixed;width:1px;height:1px;left:-9999px;top:-9999px;border:0;';
  var CONSENT_FRAME_CSS = [
    'position:fixed', 'inset:0', 'width:100%', 'height:100%',
    'border:0', 'z-index:2147483647', 'background:rgba(15,23,42,0.72)'
  ].join(';') + ';';

  // ── Document-bound MessagePort transport to the bridge ─────────
  function BridgeTransport(kind) {
    this.kind = kind;            // 'popup' | 'iframe'
    this.win = null;             // target Window
    this.frameEl = null;         // iframe element (iframe kind)
    this.nonce = null;
    this.bridgeOrigin = null;
    this.clientOrigin = null;
    this.ready = false;
    this.pending = Object.create(null); // id -> {resolve, reject, timer}
    this.seq = 0;
    this.onMessage = null;
    this.helloTimer = null;
    this.connectPromise = null;
    this.connectTimer = null;
    this.connectReject = null;
    this.port = null;
    this.remotePort = null;      // retained only to close on failed transfer
    this.portTransferred = false;
    this.onPageHide = null;
    this.consentGuard = null;    // MutationObserver keeping the consent frame interactive
  }
  BridgeTransport.prototype.alive = function () {
    if (!this.win) return false;
    if (this.kind === 'popup') { try { return !this.win.closed; } catch (_) { return false; } }
    return !!(this.frameEl && this.frameEl.isConnected);
  };
  // While a person is answering the consent prompt, no app dialog may make the
  // frame inert. App dialogs isolate every other <body> child (the Canvas
  // recovery dialog opens while it waits for this very approval), and an inert
  // frame ignores clicks, so the prompt looked live but could not be answered.
  BridgeTransport.prototype.guardConsentFrame = function () {
    var frame = this.frameEl;
    if (!frame || this.consentGuard || typeof MutationObserver !== 'function') return;
    frame.setAttribute('data-allo-consent-frame', '');
    var clear = function () {
      var changed = false;
      if (frame.hasAttribute('inert') || frame.inert) {
        try { frame.inert = false; } catch (_) {}
        frame.removeAttribute('inert');
        changed = true;
      }
      if (frame.getAttribute('aria-hidden') === 'true') { frame.removeAttribute('aria-hidden'); changed = true; }
      if (changed && document.activeElement !== frame) { try { frame.focus(); } catch (_) {} }
    };
    var observer = new MutationObserver(clear);
    observer.observe(frame, { attributes: true, attributeFilter: ['inert', 'aria-hidden'] });
    this.consentGuard = observer;
    clear();
  };
  BridgeTransport.prototype.releaseConsentGuard = function () {
    if (this.consentGuard) { try { this.consentGuard.disconnect(); } catch (_) {} this.consentGuard = null; }
    if (this.frameEl) this.frameEl.removeAttribute('data-allo-consent-frame');
  };
  BridgeTransport.prototype.connect = function (bridgeUrl) {
    var self = this;
    if (self.ready && self.alive()) return Promise.resolve(self);
    if (self.connectPromise) return self.connectPromise;
    self.connectPromise = new Promise(function (resolve, reject) {
      var bridge;
      try {
        bridge = parseBridgeUrl(bridgeUrl);
        self.nonce = makeNonce();
        if (typeof window.MessageChannel !== 'function') {
          throw storageError('allo/message-port-unavailable', 'Secure device storage needs MessageChannel support. Update this browser and reopen the app.');
        }
      } catch (error) {
        reject(error);
        return;
      }
      self.bridgeOrigin = bridge.origin;
      self.clientOrigin = currentClientOrigin();
      var target;
      try {
        target = new URL(bridge.href);
      } catch (_) {
        reject(storageError('allo/bridge-url-invalid', 'The device storage bridge URL is invalid.'));
        return;
      }
      target.hash = 'allo-ds=' + encodeURIComponent(self.nonce);
      var url = target.href;
      if (self.kind === 'popup') {
        var win = null;
        try { win = window.open(url, 'alloflow_device_storage', 'width=420,height=520,popup=yes'); } catch (_) {}
        if (!win) {
          reject(storageError('allo/popup-blocked', 'The storage window was blocked. Allow popups for this site and try again.'));
          return;
        }
        self.win = win;
      } else {
        if (typeof document === 'undefined' || !document || !document.body) {
          reject(storageError('allo/storage-dom-unavailable', 'Device storage bridge requires document.body.'));
          return;
        }
        var frame = document.createElement('iframe');
        frame.src = url;
        frame.setAttribute('aria-hidden', 'true');
        frame.setAttribute('title', _alloS2T("device_storage.ui.alloflow_device_storage_bridge", "AlloFlow device storage bridge"));
        frame.style.cssText = HIDDEN_FRAME_CSS;
        document.body.appendChild(frame);
        self.frameEl = frame;
        self.win = frame.contentWindow;
      }

      var settled = false;
      var fail = function (error) {
        if (settled) { self.teardown(error); return; }
        settled = true;
        if (self.connectTimer) clearTimeout(self.connectTimer);
        if (self.helloTimer) clearInterval(self.helloTimer);
        self.connectTimer = null;
        self.helloTimer = null;
        self.connectReject = null;
        self.teardown(error);
        reject(error);
      };
      self.connectReject = reject;
      var receivePort = function (event) {
        var msg = event.data;
        if (!msg || msg.allo !== PROTO || msg.nonce !== self.nonce) return;
        if (msg.type === 'allo-bridge-error' || msg.type === 'allo-bridge-disconnected') {
          fail(storageError((msg.error && msg.error.code) || (msg.type === 'allo-bridge-disconnected' ? 'allo/storage-disconnected' : 'allo/bridge-rejected'),
            (msg.error && msg.error.message) || 'The storage bridge rejected this connection.'));
          return;
        }
        if (!settled && msg.type === 'allo-bridge-consent-required') {
          // A human is now being asked a question, so the connect deadline that
          // assumed a machine-speed handshake no longer applies. Swap it for the
          // approval deadline, or the frame gets torn down mid-question.
          if (self.frameEl) {
            self.frameEl.style.cssText = CONSENT_FRAME_CSS;
            self.frameEl.removeAttribute('aria-hidden');
            self.guardConsentFrame();
            try { self.frameEl.focus(); } catch (_) {}
          }
          if (self.connectTimer) clearTimeout(self.connectTimer);
          self.connectTimer = setTimeout(function () {
            fail(storageError('allo/consent-timeout',
              'Device storage was not approved in time.'));
          }, APPROVAL_TIMEOUT_MS);
          return;
        }
        if (msg.type === 'allo-bridge-ready') {
          self.releaseConsentGuard();
          if (self.frameEl) {
            self.frameEl.style.cssText = HIDDEN_FRAME_CSS;
            self.frameEl.setAttribute('aria-hidden', 'true');
          }
          if (!settled) {
            settled = true;
            if (self.connectTimer) clearTimeout(self.connectTimer);
            if (self.helloTimer) clearInterval(self.helloTimer);
            self.connectTimer = null;
            self.helloTimer = null;
            self.connectReject = null;
            self.ready = true;
            resolve(self);
          }
          return;
        }
        if (self.ready && isValidResponse(msg, self.nonce) && Object.prototype.hasOwnProperty.call(self.pending, msg.id)) {
          var entry = self.pending[msg.id];
          delete self.pending[msg.id];
          clearTimeout(entry.timer);
          if (msg.ok) entry.resolve(msg.value);
          else entry.reject(storageError((msg.error && msg.error.code) || 'allo/storage-error',
                                         (msg.error && msg.error.message) || 'Storage bridge error'));
        }
      };
      self.onMessage = function (event) {
        if (event.source !== self.win || event.origin !== self.bridgeOrigin) return;
        var msg = event.data;
        if (!msg || msg.nonce !== self.nonce || self.portTransferred) return;
        // Legacy replies may reject an incompatible connection, never approve
        // it. Window readiness, consent, errors and result data carry no grant.
        if (msg.allo === 'ds1' && msg.type === 'allo-bridge-error' && msg.error && msg.error.code === 'allo/bridge-upgrade-required') {
          fail(storageError('allo/bridge-upgrade-required', 'Update and reopen the app and storage bridge to connect securely.'));
          return;
        }
        if (msg.allo !== PROTO || msg.type !== 'allo-bridge-port-required') return;
        try {
          var channel = new window.MessageChannel();
          self.port = channel.port1; self.remotePort = channel.port2;
          var boundPort = self.port;
          boundPort.onmessage = function (portEvent) { if (self.port === boundPort) receivePort(portEvent); };
          boundPort.onmessageerror = function () { if (self.port === boundPort) fail(storageError('allo/storage-port-error', 'The secure storage connection could not read a message. Reopen it and try again.')); };
          boundPort.start();
          self.portTransferred = true;
          if (self.helloTimer) clearInterval(self.helloTimer);
          self.helloTimer = null;
          self.win.postMessage({ allo: PROTO, type: 'allo-bridge-connect', nonce: self.nonce,
            clientOrigin: self.clientOrigin, channel: self.kind }, self.bridgeOrigin, [self.remotePort]);
        } catch (_) {
          fail(storageError('allo/storage-port-transfer-failed', 'The secure storage connection could not be created. Update and reopen the app and storage bridge.'));
        }
      };
      if (typeof window.addEventListener === 'function') window.addEventListener('message', self.onMessage);
      self.onPageHide = function () { self.teardown(); };
      if (typeof window.addEventListener === 'function') window.addEventListener('pagehide', self.onPageHide);

      var timeoutMs = self.kind === 'popup' ? APPROVAL_TIMEOUT_MS : CONNECT_TIMEOUT_MS;
      self.connectTimer = setTimeout(function () {
        fail(storageError('allo/bridge-timeout',
          self.kind === 'popup'
            ? 'The storage bridge did not connect in time. Update and reopen the app and storage bridge, then approve the connection.'
            : 'The storage bridge did not answer securely. Update and reopen the app and storage bridge, then check connectivity and approval.'));
      }, timeoutMs);

      var sendHello = function () {
        if (settled || self.portTransferred || !self.alive()) return;
        try {
          self.win.postMessage({
            allo: PROTO,
            type: 'allo-bridge-hello',
            nonce: self.nonce,
            clientOrigin: self.clientOrigin,
            channel: self.kind
          }, self.bridgeOrigin);
        } catch (_) {}
      };
      self.helloTimer = setInterval(sendHello, 250);
      sendHello();
    });
    var pendingConnect = self.connectPromise;
    return pendingConnect.then(function (value) {
      if (self.connectPromise === pendingConnect) self.connectPromise = null;
      return value;
    }, function (error) {
      if (self.connectPromise === pendingConnect) self.connectPromise = null;
      throw error;
    });
  };
  BridgeTransport.prototype.request = function (op, params) {
    var self = this;
    if (!self.ready || !self.alive() || !self.port) {
      return Promise.reject(storageError('allo/storage-disconnected', 'Device storage is not connected.'));
    }
    var id = 'r' + (++self.seq) + '-' + Date.now().toString(36);
    var msg = buildEnvelope(self.nonce, id, op, params);
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () {
        delete self.pending[id];
        var error = storageError('allo/storage-timeout', 'Device storage request timed out. Reopen the connection and try again.');
        reject(error); self.teardown(error);
      }, REQUEST_TIMEOUT_MS);
      self.pending[id] = { resolve: resolve, reject: reject, timer: timer };
      try {
        self.port.postMessage(msg);
      } catch (e) {
        delete self.pending[id];
        clearTimeout(timer);
        var error = storageError('allo/storage-post-failed', 'The secure storage request could not be sent. Reopen the connection and try again.');
        reject(error); self.teardown(error);
      }
    });
  };
  BridgeTransport.prototype.teardown = function (reason) {
    this.releaseConsentGuard();
    var connectReject = this.connectReject;
    if (this.connectTimer) clearTimeout(this.connectTimer);
    if (this.helloTimer) clearInterval(this.helloTimer);
    this.connectTimer = null;
    this.helloTimer = null;
    this.connectReject = null;
    if (this.onMessage) { if (typeof window.removeEventListener === 'function') window.removeEventListener('message', this.onMessage); this.onMessage = null; }
    if (this.onPageHide) { if (typeof window.removeEventListener === 'function') window.removeEventListener('pagehide', this.onPageHide); this.onPageHide = null; }
    if (this.port) {
      try { this.port.postMessage({ allo: PROTO, nonce: this.nonce, type: 'allo-bridge-disconnect' }); } catch (_) {}
      this.port.onmessage = null; this.port.onmessageerror = null;
      try { this.port.close(); } catch (_) {}
    }
    if (this.remotePort) { try { this.remotePort.close(); } catch (_) {} }
    this.port = null; this.remotePort = null; this.portTransferred = false;
    Object.keys(this.pending).forEach(function (id) {
      clearTimeout(this.pending[id].timer);
      this.pending[id].reject(reason || storageError('allo/storage-disconnected', 'Bridge closed.'));
    }, this);
    this.pending = Object.create(null);
    if (this.kind === 'popup' && this.win) { try { this.win.close(); } catch (_) {} }
    if (this.frameEl) { try { this.frameEl.remove(); } catch (_) {} }
    this.win = null;
    this.frameEl = null;
    this.nonce = null;
    this.bridgeOrigin = null;
    this.clientOrigin = null;
    this.connectPromise = null;
    this.ready = false;
    if (connectReject) connectReject(storageError('allo/storage-disconnected', 'Bridge closed before it connected.'));
  };

  // ── Direct backend (own-origin IndexedDB; stable-origin surfaces) ──
  var DIRECT_DB = 'allo_device_storage';
  var DIRECT_STORE = 'kv';
  var _directDb = null;
  function directDb() {
    if (_directDb) return _directDb;
    _directDb = new Promise(function (resolve, reject) {
      if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') {
        _directDb = null;
        reject(storageError('allo/idb-unavailable', 'IndexedDB is unavailable in this environment.'));
        return;
      }
      var req;
      try {
        req = indexedDB.open(DIRECT_DB, 1);
      } catch (err) {
        _directDb = null;
        reject(err || storageError('allo/idb-open-failed'));
        return;
      }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(DIRECT_STORE)) {
          db.createObjectStore(DIRECT_STORE, { keyPath: 'k' }).createIndex('ns', 'ns', { unique: false });
        }
      };
      req.onsuccess = function () {
        var db = req.result;
        db.onclose = function () { _directDb = null; };
        db.onversionchange = function () {
          _directDb = null;
          try { db.close(); } catch (_) {}
        };
        resolve(db);
      };
      req.onerror = function () {
        _directDb = null;
        reject(req.error || storageError('allo/idb-open-failed'));
      };
      req.onblocked = function () {
        _directDb = null;
        reject(storageError('allo/idb-blocked', 'IndexedDB open was blocked by another tab.'));
      };
    });
    return _directDb;
  }
  function readOriginStorageFacts() {
    var facts = { persisted: null, usage: null, quota: null };
    if (typeof navigator === 'undefined' || !navigator || !navigator.storage) return Promise.resolve(facts);
    var tasks = [];
    if (typeof navigator.storage.persisted === 'function') {
      tasks.push(Promise.resolve(navigator.storage.persisted()).then(function (value) {
        facts.persisted = !!value;
      }).catch(function () {}));
    }
    if (typeof navigator.storage.estimate === 'function') {
      tasks.push(Promise.resolve(navigator.storage.estimate()).then(function (estimate) {
        var u = _dsNum(estimate && estimate.usage);
        var q = _dsNum(estimate && estimate.quota);
        facts.usage = Math.max(0, isFinite(u) ? u : 0);
        facts.quota = Math.max(0, isFinite(q) ? q : 0);
      }).catch(function () {}));
    }
    return Promise.all(tasks).then(function () { return facts; });
  }
  var directBackend = {
    request: function (op, params) {
      if (op === 'estimate') return readOriginStorageFacts();
      return directDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var mode = (op === 'get' || op === 'list' || op === 'getAll' || op === 'namespaces') ? 'readonly' : 'readwrite';
          var t;
          try {
            t = db.transaction(DIRECT_STORE, mode);
          } catch (txErr) {
            _directDb = null;
            reject(txErr || storageError('allo/idb-tx-failed'));
            return;
          }
          var store = t.objectStore(DIRECT_STORE);
          var k = params && (params.ns + ' ' + params.key);
          var result;
          var operationError = null;
          if (op === 'get') {
            var g = store.get(k);
            g.onsuccess = function () { result = g.result ? g.result.value : null; };
          } else if (op === 'set') {
            store.put({ k: k, ns: params.ns, key: params.key, value: params.value, updatedAt: new Date().toISOString() });
            result = true;
          } else if (op === 'compareAndSwap') {
            var casGet = store.get(k);
            casGet.onsuccess = function () {
              try {
                var casExists = !!casGet.result;
                result = applyCompareAndSwap(
                  casExists ? casGet.result.value : undefined,
                  casExists,
                  params.expected,
                  params.nextValue
                );
                if (result.applied) {
                  store.put({
                    k: k, ns: params.ns, key: params.key,
                    value: result.value, updatedAt: new Date().toISOString()
                  });
                }
              } catch (error) {
                operationError = error;
                try { t.abort(); } catch (_) {}
              }
            };
          } else if (op === 'mutateRecovery') {
            var recoveryGet = store.get(k);
            recoveryGet.onsuccess = function () {
              try {
                result = applyRecoveryMutation(recoveryGet.result ? recoveryGet.result.value : null, params.mutation);
                if (result && result.applied !== false) {
                  store.put({ k: k, ns: params.ns, key: params.key, value: result.store, updatedAt: new Date().toISOString() });
                }
              } catch (error) {
                operationError = error;
                try { t.abort(); } catch (_) {}
              }
            };
          } else if (op === 'delete') {
            store.delete(k);
            result = true;
          } else if (op === 'list' || op === 'getAll') {
            var a = store.index('ns').getAll(params.ns);
            a.onsuccess = function () {
              var rows = a.result || [];
              result = op === 'list'
                ? rows.map(function (r) { return r.key; })
                : rows.map(function (r) { return { key: r.key, value: r.value, updatedAt: r.updatedAt }; });
            };
          } else if (op === 'clearNamespace') {
            var c = store.index('ns').openCursor(params.ns);
            result = 0;
            c.onsuccess = function () {
              var cur = c.result;
              if (cur) { cur.delete(); result++; cur.continue(); }
            };
          } else if (op === 'namespaces') {
            var all = store.getAll();
            all.onsuccess = function () {
              var by = Object.create(null);
              (all.result || []).forEach(function (r) {
                var b = by[r.ns] = by[r.ns] || { ns: r.ns, count: 0, bytes: 0 };
                b.count++;
                try {
                  var bv = r.value;
                  // Binary values (model weights, media) stringify to nothing —
                  // count their real bytes so the Storage manager stays honest.
                  if (typeof bv === 'string') b.bytes += bv.length;
                  else if (bv && bv instanceof ArrayBuffer) b.bytes += bv.byteLength;
                  else if (bv && ArrayBuffer.isView(bv)) b.bytes += bv.byteLength;
                  else if (bv && typeof Blob !== 'undefined' && bv instanceof Blob) b.bytes += bv.size || 0;
                  else b.bytes += JSON.stringify(bv).length;
                } catch (_) {}
              });
              result = Object.keys(by).sort().map(function (k) { return by[k]; });
            };
          } else if (op === 'ping') {
            result = { pong: true, proto: PROTO };
          } else {
            t.abort();
            reject(storageError('allo/bad-op', 'Unknown op: ' + _dsStr(op)));
            return;
          }
          t.oncomplete = function () { resolve(result); };
          t.onerror = function () { reject(operationError || t.error || storageError('allo/idb-tx-failed')); };
          t.onabort = function () { reject(operationError || t.error || storageError('allo/idb-tx-failed')); };
        });
      });
    }
  };

  // ── Memory fallback ──────────────────────────────────────────────
  var _mem = Object.create(null);
  var memoryBackend = {
    request: function (op, params) {
      var ns = params && params.ns, key = params && params.key;
      var readBucket = (typeof ns === 'string' && own(_mem, ns)) ? _mem[ns] : null;
      var ensureBucket = function () {
        if (typeof ns !== 'string') throw storageError('allo/bad-ns', 'Namespace must be a string.');
        return _mem[ns] = _mem[ns] || Object.create(null);
      };
      switch (op) {
        case 'get': return Promise.resolve(readBucket && own(readBucket, key) ? readBucket[key] : null);
        case 'set': ensureBucket()[key] = params.value; return Promise.resolve(true);
        case 'compareAndSwap':
          try {
            var casBucket = ensureBucket();
            var casExists = own(casBucket, key);
            var casResult = applyCompareAndSwap(
              casExists ? casBucket[key] : undefined,
              casExists,
              params.expected,
              params.nextValue
            );
            if (casResult.applied) casBucket[key] = casResult.value;
            return Promise.resolve(casResult);
          } catch (error) { return Promise.reject(error); }
        case 'mutateRecovery':
          try {
            var recBucket = ensureBucket();
            var recoveryResult = applyRecoveryMutation(own(recBucket, key) ? recBucket[key] : null, params.mutation);
            if (recoveryResult && recoveryResult.applied !== false) {
              recBucket[key] = recoveryResult.store;
            }
            return Promise.resolve(recoveryResult);
          } catch (error) { return Promise.reject(error); }
        case 'delete': if (readBucket) delete readBucket[key]; return Promise.resolve(true);
        case 'list': return Promise.resolve(readBucket ? Object.keys(readBucket) : []);
        case 'getAll': return Promise.resolve(readBucket ? Object.keys(readBucket).map(function (k) { return { key: k, value: readBucket[k] }; }) : []);
        case 'clearNamespace': { var n = readBucket ? Object.keys(readBucket).length : 0; if (typeof ns === 'string') delete _mem[ns]; return Promise.resolve(n); }
        case 'namespaces': return Promise.resolve(Object.keys(_mem).sort().map(function (k) {
          return { ns: k, count: Object.keys(_mem[k]).length, bytes: 0 };
        }));
        case 'estimate': return Promise.resolve({ persisted: null, usage: null, quota: null });
        case 'ping': return Promise.resolve({ pong: true, proto: PROTO });
        default: return Promise.reject(storageError('allo/bad-op', 'Unknown op: ' + _dsStr(op)));
      }
    }
  };

  // ── Public API ───────────────────────────────────────────────────
  var state = {
    backendName: 'unset',      // unset | direct | bridge-popup | bridge-iframe | memory
    backend: null,
    transport: null,
    bridgeUrl: DEFAULT_BRIDGE_URL,
    writeQueue: [],            // {op, params} queued while a bridge backend is disconnected
    flushPromise: null,
    // Set when the person presses Deny or leaves the prompt unanswered until it
    // expires. Every save calls connect(), and each new frame would ask again
    // (and take focus), so this lasts for the visit; only connectWithApproval()
    // (an explicit "Open device storage") asks again.
    declined: false,
    declinedCode: ''
  };
  var DENIED = 'allo/approval-denied';
  var TIMED_OUT = 'allo/consent-timeout';
  var MAX_WRITE_QUEUE = 500;
  var DECLINE_MESSAGES = Object.create(null);
  DECLINE_MESSAGES[DENIED] = 'Device storage access was denied. AlloFlow will not ask again until you choose Open device storage.';
  DECLINE_MESSAGES[TIMED_OUT] = 'Device storage was not approved in time. AlloFlow will not ask again until you choose Open device storage.';

  function activeBackend() {
    if (state.backendName === 'direct') return directBackend;
    if (state.backendName === 'memory') return memoryBackend;
    if (state.transport && state.transport.ready && state.transport.alive()) return state.transport;
    return null;
  }
  function flushQueue() {
    if (state.flushPromise) return state.flushPromise;
    var backend = activeBackend();
    if (!backend) return Promise.resolve(0);
    var queued = state.writeQueue.splice(0);
    var chain = Promise.resolve();
    var applied = 0;
    queued.forEach(function (item) {
      chain = chain.then(function () {
        return backend.request(item.op, item.params).then(function () { applied += 1; });
      });
    });
    state.flushPromise = chain.then(function () {
      state.flushPromise = null;
      return queued.length;
    }, function (error) {
      // Preserve the failed write and everything after it for a later retry.
      state.writeQueue = queued.slice(applied).concat(state.writeQueue);
      state.flushPromise = null;
      throw error;
    });
    return state.flushPromise;
  }
  function guarded(op, params, opts) {
    var safeParams = (params && typeof params === 'object') ? params : null;
    if (safeParams && safeParams.ns !== undefined && !validateNs(safeParams.ns)) {
      return Promise.reject(storageError('allo/bad-namespace', 'Namespace must match ' + NS_RE));
    }
    if ((op === 'get' || op === 'set' || op === 'delete' || op === 'compareAndSwap' || op === 'mutateRecovery') && (!safeParams || !validateKey(safeParams.key))) {
      return Promise.reject(storageError('allo/bad-key', 'Key must be a 1-512 char string.'));
    }
    if (op === 'mutateRecovery' && (!safeParams || safeParams.ns !== RECOVERY_NAMESPACE || safeParams.key !== RECOVERY_KEY)) {
      return Promise.reject(storageError('allo/recovery-target-invalid',
        'Atomic recovery mutations are restricted to workspace_recovery/store_v1.'));
    }
    var backend = activeBackend();
    if (backend) {
      if (state.flushPromise) return state.flushPromise.then(function () { return guarded(op, safeParams, opts); });
      return backend.request(op, safeParams);
    }
    var isWrite = op === 'set' || op === 'delete' || op === 'clearNamespace' ||
      op === 'compareAndSwap' || op === 'mutateRecovery';
    if (isWrite && op !== 'compareAndSwap' && (!opts || opts.queue !== false)) {
      if (op === 'set' && safeParams) {
        for (var qi = state.writeQueue.length - 1; qi >= 0; qi--) {
          var qItem = state.writeQueue[qi];
          if (qItem && qItem.op === 'set' && qItem.params && qItem.params.ns === safeParams.ns && qItem.params.key === safeParams.key) {
            state.writeQueue[qi] = { op: op, params: safeParams };
            return Promise.resolve({ queued: true });
          }
        }
      }
      if (state.writeQueue.length >= MAX_WRITE_QUEUE) {
        return Promise.reject(storageError('allo/queue-full', 'Device storage write queue is full. Reconnect storage and try again.'));
      }
      state.writeQueue.push({ op: op, params: safeParams });
      return Promise.resolve({ queued: true });
    }
    return Promise.reject(storageError('allo/storage-disconnected',
      'Device storage is not connected. Call alloDeviceStorage.connect() from a user gesture.'));
  }

  var api = {
    /**
     * Pick a backend. opts:
     *   surface: 'canvas' | 'stable'  (omit to auto-detect — same hostname
     *            heuristic as the monolith's _isCanvasEnv)
     *   bridgeUrl: override the hosted bridge page URL
     *   mode: 'popup' | 'iframe'      (bridge flavor for Canvas; default
     *            iframe, which is now the ONLY channel Canvas should use. The
     *            iframe's IndexedDB is partitioned to (top-level site, bridge
     *            origin) and the popup's is not, so the two see different
     *            buckets under the same DB name. Mixing them loses work.
     *            The iframe keeps this bucket when a separate approval-only
     *            popup is needed. Opaque clients approve each connection.)
     * Does NOT open anything — bridge backends connect lazily via connect().
     */
    init: function (opts) {
      opts = opts || {};
      if (opts.bridgeUrl) state.bridgeUrl = parseBridgeUrl(opts.bridgeUrl).href;
      var surface = opts.surface || detectSurface();
      if (surface === 'stable') {
        state.backendName = 'direct';
      } else {
        state.backendName = opts.mode === 'popup' ? 'bridge-popup' : 'bridge-iframe';
      }
      return api.status();
    },
    /** init (if needed) + connect. Iframe approval can require a user gesture. */
    ready: function () {
      if (state.backendName === 'unset') api.init({});
      return api.connect();
    },
    /** Open the bridge (popup needs a user gesture). Resolves when ready. */
    connect: function () {
      if (state.backendName === 'unset') api.init({});
      if (state.backendName === 'direct' || state.backendName === 'memory') {
        return flushQueue().then(function () { return api.status(); });
      }
      if (state.declined) {
        var code = state.declinedCode || DENIED;
        return Promise.reject(storageError(code, DECLINE_MESSAGES[code]));
      }
      var kind = state.backendName === 'bridge-iframe' ? 'iframe' : 'popup';
      if (!state.transport || state.transport.kind !== kind || !state.transport.alive()) {
        if (state.transport) state.transport.teardown();
        state.transport = new BridgeTransport(kind);
      }
      return state.transport.connect(state.bridgeUrl).then(function () {
        state.declined = false;
        state.declinedCode = '';
        return flushQueue();
      }, function (error) {
        if (error && (error.code === DENIED || error.code === TIMED_OUT)) {
          state.declined = true;
          state.declinedCode = error.code;
        }
        throw error;
      }).then(function () { return api.status(); });
    },
    /**
     * Retry the existing storage channel and its approval flow. Canvas keeps
     * the iframe's partition even when approval uses a separate popup.
     */
    connectWithApproval: function () {
      if (state.backendName === 'direct') return Promise.resolve(api.status());
      if (state.transport) { state.transport.teardown(); state.transport = null; }
      // This no longer switches to the popup, and must not. A popup is a
      // TOP-LEVEL window on the bridge origin, so its IndexedDB is a different
      // storage partition from the iframe's (same DB name, different bucket).
      // Now that the iframe serves Canvas, sending a teacher to the popup after
      // a denial would open an empty store and read as total data loss.
      // Tearing the frame down and reconnecting gives the bridge a fresh
      // document, which clears its in-session denial and re-raises the consent
      // prompt against the bucket that actually holds their work.
      if (state.backendName === 'unset') api.init({});
      state.declined = false;  // the person asked to be asked again
      state.declinedCode = '';
      return api.connect();
    },
    disconnect: function () {
      if (state.transport) { state.transport.teardown(); state.transport = null; }
      return api.status();
    },
    /** Fall back to in-memory for this session (e.g. popup permanently blocked). */
    useMemory: function () {
      var pendingFlush = state.flushPromise;
      api.disconnect();
      state.backendName = 'memory';
      return (pendingFlush ? pendingFlush.catch(function () {}) : Promise.resolve()).then(function () {
        return flushQueue();
      }).then(function () { return api.status(); });
    },
    get: function (ns, key) { return guarded('get', { ns: ns, key: key }); },
    set: function (ns, key, value, opts) { return guarded('set', { ns: ns, key: key, value: value }, opts); },
    compareAndSwap: function (ns, key, expected, nextValue, opts) {
      return guarded('compareAndSwap', {
        ns: ns, key: key, expected: expected, nextValue: nextValue
      }, opts);
    },
    mutateRecovery: function (ns, key, mutation, opts) {
      return guarded('mutateRecovery', { ns: ns, key: key, mutation: mutation }, opts);
    },
    remove: function (ns, key, opts) { return guarded('delete', { ns: ns, key: key }, opts); },
    list: function (ns) { return guarded('list', { ns: ns }); },
    getAll: function (ns) { return guarded('getAll', { ns: ns }); },
    clearNamespace: function (ns, opts) { return guarded('clearNamespace', { ns: ns }, opts); },
    namespaces: function () { return guarded('namespaces', {}); },
    estimate: function () { return guarded('estimate', {}); },
    status: function () {
      return {
        backend: state.backendName,
        connected: !!activeBackend(),
        declined: state.declined,
        queuedWrites: state.writeQueue.length,
        bridgeUrl: state.bridgeUrl
      };
    },
    /** Open transiently: connect → run fn(api) → close the bridge. */
    withConnection: function (fn) {
      return api.connect().then(function () { return fn(api); }).then(function (result) {
        api.disconnect();
        return result;
      }, function (err) {
        api.disconnect();
        throw err;
      });
    },
    /**
     * Persistence probe for the Canvas smoke test. Run once per Canvas
     * session (from a user gesture, for the popup half); the SECOND run in a
     * FRESH session tells the truth: previous !== null ⇒ that channel
     * persists across Canvas reloads.
     */
    probe: function (opts) {
      opts = opts || {};
      var bridgeUrl = opts.bridgeUrl || state.bridgeUrl;
      var out = { proto: PROTO, bridgeUrl: bridgeUrl, when: new Date().toISOString(), popup: null, iframe: null };
      var iframeT = new BridgeTransport('iframe');
      var iframeRun = iframeT.connect(bridgeUrl).then(function () {
        return iframeT.request('probe', { channel: 'iframe' });
      }).then(function (r) { out.iframe = r; }, function (e) {
        out.iframe = { error: (e && e.code) || _dsStr(e && e.message || e) };
      }).then(function () { iframeT.teardown(); });
      var popupT = new BridgeTransport('popup');
      var popupRun = popupT.connect(bridgeUrl).then(function () {
        return popupT.request('probe', { channel: 'popup' });
      }).then(function (r) { out.popup = r; }, function (e) {
        out.popup = { error: (e && e.code) || _dsStr(e && e.message || e) };
      }).then(function () { popupT.teardown(); });
      return Promise.all([iframeRun, popupRun]).then(function () {
        function verdict(r) {
          if (!r || r.error) return 'FAILED: ' + (r && r.error);
          if (r.previous) return 'PERSISTS across sessions (seen ' + (r.current && r.current.count) + 'x, last ' + r.previous.t + ')';
          return 'first run on this device — run again in a FRESH Canvas session to confirm persistence';
        }
        out.summary = { popup: verdict(out.popup), iframe: verdict(out.iframe) };
        return out;
      });
    },
    _internal: Object.freeze({
      buildEnvelope: buildEnvelope,
      isValidResponse: isValidResponse,
      makeNonce: makeNonce,
      parseBridgeUrl: parseBridgeUrl,
      currentClientOrigin: currentClientOrigin,
      applyCompareAndSwap: applyCompareAndSwap,
      validateNs: validateNs,
      validateKey: validateKey,
      applyRecoveryMutation: applyRecoveryMutation,
      normalizeRecoveryStore: normalizeRecoveryStore,
      normalizeRecoverySnapshot: normalizeRecoverySnapshot,
      resolveRecoveryPolicy: resolveRecoveryPolicy,
      stripRecoveryMedia: stripRecoveryMedia,
      PROTO: PROTO,
      DEFAULT_BRIDGE_URL: DEFAULT_BRIDGE_URL
    })
  };

  // ── On-screen probe panel (no DevTools needed) ───────────────────
  // Opened via Ctrl+Alt+Shift+D (bootstrap in text_utility_helpers_module)
  // or window.alloDeviceStorage.__openProbePanel(). Plain DOM on purpose —
  // must work before/without React and inside any surface.
  var _probePanel = null;
  function confirmDeviceStorageErase(info, opener) {
    return new Promise(function (resolve) {
      if (typeof document === 'undefined' || !document || !document.body) { resolve(false); return; }
      var safeInfo = (info && typeof info === 'object') ? info : {};
      var blocked = Array.prototype.slice.call(document.body.children).map(function (el) {
        return { el: el, hadInert: el.hasAttribute('inert'), ariaHidden: el.getAttribute('aria-hidden') };
      });
      var overlay = document.createElement('div');
      overlay.setAttribute('data-allo-device-storage-confirm', '');
      overlay.setAttribute('role', 'presentation');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';
      var dialog = document.createElement('div');
      dialog.setAttribute('role', 'alertdialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-labelledby', 'allo-device-storage-confirm-title');
      dialog.setAttribute('aria-describedby', 'allo-device-storage-confirm-description');
      dialog.style.cssText = 'box-sizing:border-box;width:min(100%,480px);max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#0f172a;border:2px solid #f59e0b;border-radius:16px;padding:24px;box-shadow:0 24px 70px rgba(0,0,0,.45);font:15px/1.55 system-ui,-apple-system,sans-serif;';
      var title = document.createElement('h2');
      title.id = 'allo-device-storage-confirm-title';
      title.textContent = _alloS2T("device_storage.ui.erase_stored_app_data", "Erase stored app data?");
      title.style.cssText = 'margin:0 0 10px;font-size:20px;line-height:1.3;color:#0f172a;';
      var description = document.createElement('p');
      description.id = 'allo-device-storage-confirm-description';
      description.textContent = _dsStr(safeInfo.count) + (" " + _alloS2T("device_storage.ui.record_s_in", "record(s) in") + " ") + _dsStr(safeInfo.ns) + (" " + _alloS2T("device_storage.ui.will_be_permanently_removed_from_this", "will be permanently removed from this device. This cannot be undone."));
      description.style.cssText = 'margin:0 0 20px;color:#334155;';
      var actions = document.createElement('div');
      actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end;';
      var cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = _alloS2T("device_storage.ui.cancel", "Cancel");
      cancel.style.cssText = 'min-height:44px;padding:10px 18px;border:1px solid #64748b;border-radius:10px;background:#fff;color:#1e293b;font:inherit;font-weight:800;cursor:pointer;';
      var erase = document.createElement('button');
      erase.type = 'button';
      erase.textContent = _alloS2T("device_storage.ui.erase_data", "Erase data");
      erase.style.cssText = 'min-height:44px;padding:10px 18px;border:1px solid #991b1b;border-radius:10px;background:#b91c1c;color:#fff;font:inherit;font-weight:800;cursor:pointer;';
      actions.appendChild(cancel);
      actions.appendChild(erase);
      dialog.appendChild(title);
      dialog.appendChild(description);
      dialog.appendChild(actions);
      overlay.appendChild(dialog);

      var finished = false;
      var finish = function (confirmed) {
        if (finished) return;
        finished = true;
        document.removeEventListener('keydown', onDialogKey, true);
        try { overlay.remove(); } catch (_) {}
        blocked.forEach(function (entry) {
          if (!entry.hadInert) entry.el.removeAttribute('inert');
          if (entry.ariaHidden === null) entry.el.removeAttribute('aria-hidden');
          else entry.el.setAttribute('aria-hidden', entry.ariaHidden);
        });
        if (opener && opener.isConnected && opener.focus) {
          try { opener.focus(); } catch (_) {}
        }
        resolve(!!confirmed);
      };
      var onDialogKey = function (event) {
        if (event.key === 'Escape') {
          if (event.isComposing || event.keyCode === 229) return;
          event.preventDefault();
          event.stopPropagation();
          finish(false);
          return;
        }
        if (event.key !== 'Tab') return;
        var focusable = [cancel, erase];
        var current = focusable.indexOf(document.activeElement);
        if (event.shiftKey && current <= 0) {
          event.preventDefault();
          erase.focus();
        } else if (!event.shiftKey && current === focusable.length - 1) {
          event.preventDefault();
          cancel.focus();
        }
      };
      cancel.onclick = function () { finish(false); };
      erase.onclick = function () { finish(true); };
      overlay.addEventListener('click', function (event) { if (event.target === overlay) finish(false); });
      blocked.forEach(function (entry) {
        entry.el.setAttribute('inert', '');
        entry.el.setAttribute('aria-hidden', 'true');
      });
      document.body.appendChild(overlay);
      document.addEventListener('keydown', onDialogKey, true);
      cancel.focus();
    });
  }
  api.__openProbePanel = function () {
    if (typeof document === 'undefined' || !document.body) return null;
    if (_probePanel && _probePanel.isConnected) {
      if (typeof _probePanel._alloClose === 'function') _probePanel._alloClose(true);
      else { _probePanel.remove(); _probePanel = null; }
      return null;
    }
    var panelOpener = document.activeElement;
    var dark = false;
    try { dark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (_) {}
    var panel = document.createElement('div');
    _probePanel = panel;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'allo-device-storage-probe-title');
    panel.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;width:360px;max-width:92vw;' +
      'font:13px/1.5 system-ui,-apple-system,sans-serif;border-radius:12px;padding:14px;text-align:left;' +
      (dark ? 'background:#1e293b;color:#e2e8f0;border:1px solid #475569;'
            : 'background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;') +
      'box-shadow:0 8px 30px rgba(0,0,0,.35);';
    var btnCss = 'font:inherit;font-weight:600;min-height:44px;padding:5px 12px;border-radius:999px;cursor:pointer;' +
      (dark ? 'background:#334155;color:#e2e8f0;border:1px solid #64748b;'
            : 'background:#f1f5f9;color:#0f172a;border:1px solid #94a3b8;');
    var close = function (restoreFocus) {
      document.removeEventListener('keydown', onKey, true);
      panel.remove();
      _probePanel = null;
      if (restoreFocus !== false && panelOpener && panelOpener.isConnected && panelOpener.focus) {
        try { panelOpener.focus(); } catch (_) {}
      }
    };
    panel._alloClose = close;
    var onKey = function (e) {
      if (e.key === 'Escape' && !document.querySelector('[data-allo-device-storage-confirm]')) {
        if (e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        e.stopPropagation();
        close(true);
      }
    };
    document.addEventListener('keydown', onKey, true);

    var head = document.createElement('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;';
    var title = document.createElement('strong');
    title.id = 'allo-device-storage-probe-title';
    title.textContent = _alloS2T("device_storage.ui.device_storage_probe", "🔌 Device storage probe");
    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = '✕';
    x.setAttribute('aria-label', _alloS2T("device_storage.ui.close_probe_panel", "Close probe panel"));
    x.style.cssText = btnCss;
    x.onclick = function () { close(true); };
    head.appendChild(title); head.appendChild(x);

    var blurb = document.createElement('p');
    blurb.style.cssText = 'margin:0 0 10px;opacity:.85;';
    blurb.textContent = (_alloS2T("device_storage.ui.tests_whether_on_device_storage_survives", "Tests whether on-device storage survives Canvas reloads.") + " ") +
      (_alloS2T("device_storage.ui.run_once_then_run_again_in", "Run once, then run again in a completely fresh session — the second run gives the verdict.") + " ") +
      _alloS2T("device_storage.ui.a_small_window_may_flash_open", "A small window may flash open; that is the storage bridge.");

    var isProbeBlockedForLearner = function () {
      try {
        if (window.__alloQrStudentMode) return true;
        if (window.__alloStudentView === true) return true;
        var ctxRaw = window.__alloSensitiveWorkspaceContext;
        var ctx = typeof ctxRaw === 'function' ? ctxRaw() : ctxRaw;
        if (ctx && typeof ctx === 'object' && ctx.learner === true) return true;
      } catch (_) { return true; }
      return false;
    };

    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;';
    var runBtn = document.createElement('button');
    runBtn.type = 'button';
    runBtn.textContent = _alloS2T("device_storage.ui.run_probe", "▶ Run probe");
    runBtn.style.cssText = btnCss;
    var reviewBtn = document.createElement('button');
    reviewBtn.type = 'button';
    reviewBtn.textContent = _alloS2T("device_storage.ui.open_review_page", "🔍 Open review page");
    reviewBtn.style.cssText = btnCss;
    reviewBtn.onclick = function () {
      if (isProbeBlockedForLearner()) { out.textContent = _alloS2T("device_storage.ui.device_storage_review_is_disabled_in", "Device storage review is disabled in student mode."); return; }
      try { window.open(state.bridgeUrl, '_blank', 'noopener'); } catch (_) {}
    };
    // The standalone review page sees the FIRST-PARTY bucket only. The iframe
    // channel's storage is partitioned under the Canvas top-level site, so
    // the app's own data must be reviewable from HERE, through the same
    // transport the app uses.
    var dataBtn = document.createElement('button');
    dataBtn.type = 'button';
    dataBtn.textContent = _alloS2T("device_storage.ui.view_app_data", "📂 View app data");
    dataBtn.style.cssText = btnCss;
    row.appendChild(runBtn); row.appendChild(reviewBtn); row.appendChild(dataBtn);

    var out = document.createElement('div');
    out.setAttribute('aria-live', 'polite');
    out.style.cssText = 'white-space:pre-wrap;word-break:break-word;font-size:12px;';

    var dataLoadSeq = 0;
    dataBtn.onclick = function () {
      if (isProbeBlockedForLearner()) {
        out.textContent = _alloS2T("device_storage.ui.viewing_stored_app_data_is_disabled", "Viewing stored app data is disabled in student mode.");
        return;
      }
      var loadId = ++dataLoadSeq;
      out.textContent = _alloS2T("device_storage.ui.loading_stored_data", "Loading stored data…");
      api.ready().then(function () { return api.namespaces(); }).then(function (list) {
        if (loadId !== dataLoadSeq) return;
        out.textContent = '';
        if (!list || !list.length) {
          out.textContent = (_alloS2T("device_storage.ui.nothing_stored_by_the_app_on", "Nothing stored by the app on this device yet (backend:") + " ") + state.backendName + ').';
          return;
        }
        var note = document.createElement('div');
        note.style.cssText = 'opacity:.75;margin-bottom:6px;';
        note.textContent = (_alloS2T("device_storage.ui.backend", "Backend:") + " ") + state.backendName + (" " + _alloS2T("device_storage.ui.data_stays_on_this_device", "— data stays on this device."));
        out.appendChild(note);
        var probeNotice = function (msg) {
          var prev = out.querySelector('[data-allo-probe-alert="1"]');
          if (prev) try { prev.remove(); } catch (_) {}
          var al = document.createElement('div');
          al.setAttribute('role', 'alert');
          al.setAttribute('data-allo-probe-alert', '1');
          al.style.cssText = 'margin-top:6px;padding:6px 8px;border-radius:6px;background:#fef2f2;color:#991b1b;font-weight:700;';
          al.textContent = msg;
          out.appendChild(al);
        };
        var isClinicalDeletionHeld = function (ns) {
          if (ns !== 'protected_clinical_records') return false;
          try {
            if (Object.prototype.hasOwnProperty.call(window, 'ALLOFLOW_SENSITIVE_RECORD_RETENTION_POLICY')) {
              var pol = window.ALLOFLOW_SENSITIVE_RECORD_RETENTION_POLICY;
              if (!pol || typeof pol !== 'object' || Array.isArray(pol)) return true;
              var polProto = Object.getPrototypeOf(pol);
              if (polProto !== Object.prototype && polProto !== null) return true;
              if (!Object.prototype.hasOwnProperty.call(pol, 'version') || pol.version !== 1) return true;
              if (Object.prototype.hasOwnProperty.call(pol, 'allowManualDeletion') && typeof pol.allowManualDeletion !== 'boolean') return true;
              if (Object.prototype.hasOwnProperty.call(pol, 'legalHold') && typeof pol.legalHold !== 'boolean') return true;
              if (pol.allowManualDeletion === false || pol.legalHold === true) return true;
            }
            if (typeof localStorage !== 'undefined' && localStorage.getItem('alloflow_retention_legal_hold_v1') === '1') return true;
            var sw = window.AlloModules && window.AlloModules.SensitiveWorkspace;
            if (sw && typeof sw.getStatus === 'function') {
              var st = sw.getStatus();
              if (st && (st.phase === 'deleting' || st.phase === 'deletion-unverified' || st.legalHold === true || st.allowManualDeletion === false)) return true;
            }
          } catch (_) { return true; }
          return false;
        };
        var verifyEducatorCodeForProbe = function (openerBtn) {
          var dac = window.AlloModules && window.AlloModules.DeviceAccessCode;
          if (!dac || typeof dac.isConfigured !== 'function' || !dac.isConfigured()) return Promise.resolve(true);
          return new Promise(function (resolve) {
            if (typeof document === 'undefined' || !document || !document.body) { resolve(false); return; }
            var background = [];
            Array.prototype.slice.call(document.body.children).forEach(function (child) {
              if (child.tagName === 'SCRIPT' || child.tagName === 'STYLE' || child.tagName === 'LINK') return;
              background.push({ node: child, inert: child.hasAttribute('inert'), ariaHidden: child.getAttribute('aria-hidden') });
              child.setAttribute('inert', '');
              child.setAttribute('aria-hidden', 'true');
            });
            var overlay = document.createElement('div');
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-modal', 'true');
            overlay.setAttribute('data-allo-device-storage-confirm', '');
            overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;';
            var box = document.createElement('form');
            box.style.cssText = 'background:#fff;color:#0f172a;border-radius:12px;padding:18px;width:min(100%,380px);font:14px/1.45 system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.4);';
            var heading = document.createElement('h3');
            heading.id = 'allo-device-storage-code-title';
            overlay.setAttribute('aria-labelledby', heading.id);
            heading.textContent = _alloS2T("device_storage.ui.educator_access_code_required", "Educator access code required");
            heading.style.cssText = 'margin:0 0 8px;font-size:16px;';
            var inputLabel = document.createElement('label');
            inputLabel.setAttribute('for', 'allo-device-storage-code-input');
            inputLabel.textContent = _alloS2T("device_storage.ui.educator_access_code", "Educator access code");
            inputLabel.style.cssText = 'display:block;font-weight:600;margin-bottom:4px;color:#0f172a;';
            var input = document.createElement('input');
            input.id = 'allo-device-storage-code-input';
            input.type = 'password';
            input.autocomplete = 'off';
            input.placeholder = _alloS2T("device_storage.ui.enter_educator_access_code", "Enter educator access code");
            input.style.cssText = 'width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border:1px solid #64748b;border-radius:8px;margin-bottom:8px;font:inherit;color:#0f172a;background:#fff;';
            var err = document.createElement('div');
            err.setAttribute('role', 'alert');
            err.style.cssText = 'color:#991b1b;min-height:18px;font-size:12px;margin-bottom:8px;';
            var row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;';
            var cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.textContent = _alloS2T("device_storage.ui.cancel", "Cancel");
            cancel.style.cssText = 'min-height:44px;padding:10px 14px;border:1px solid #475569;border-radius:8px;background:#fff;color:#0f172a;font-weight:600;cursor:pointer;';
            var submit = document.createElement('button');
            submit.type = 'submit';
            submit.textContent = _alloS2T("device_storage.ui.verify", "Verify");
            submit.style.cssText = 'min-height:44px;padding:10px 14px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:700;cursor:pointer;';
            row.appendChild(cancel);
            row.appendChild(submit);
            box.appendChild(heading);
            box.appendChild(inputLabel);
            box.appendChild(input);
            box.appendChild(err);
            box.appendChild(row);
            overlay.appendChild(box);
            document.body.appendChild(overlay);
            var finished = false;
            var onModalKey = function (ev) {
              if (ev.key === 'Escape') {
                if (ev.isComposing || ev.keyCode === 229) return;
                ev.preventDefault();
                ev.stopPropagation();
                finish(false);
                return;
              }
              if (ev.key === 'Tab') {
                var focusables = [input, cancel, submit].filter(function (el) { return el && !el.disabled; });
                if (!focusables.length) return;
                var first = focusables[0];
                var last = focusables[focusables.length - 1];
                if (ev.shiftKey && (document.activeElement === first || focusables.indexOf(document.activeElement) === -1)) {
                  ev.preventDefault();
                  last.focus();
                } else if (!ev.shiftKey && (document.activeElement === last || focusables.indexOf(document.activeElement) === -1)) {
                  ev.preventDefault();
                  first.focus();
                }
              }
            };
            document.addEventListener('keydown', onModalKey, true);
            var finish = function (ok) {
              if (finished) return;
              finished = true;
              document.removeEventListener('keydown', onModalKey, true);
              background.forEach(function (entry) {
                if (!entry.inert) entry.node.removeAttribute('inert');
                if (entry.ariaHidden === null) entry.node.removeAttribute('aria-hidden');
                else entry.node.setAttribute('aria-hidden', entry.ariaHidden);
              });
              try { overlay.remove(); } catch (_) {}
              if (openerBtn && openerBtn.isConnected && openerBtn.focus) try { openerBtn.focus(); } catch (_) {}
              resolve(!!ok);
            };
            cancel.onclick = function () { finish(false); };
            box.onsubmit = function (ev) {
              ev.preventDefault();
              if (finished) return;
              submit.disabled = true;
              err.textContent = '';
              Promise.resolve().then(function () { return dac.verify(input.value); }).then(function (res) {
                if (finished) return;
                submit.disabled = false;
                if (res && res.ok) { finish(true); return; }
                err.textContent = res && res.reason === 'backoff' ? _alloS2T("device_storage.ui.too_many_attempts_wait_before_trying", "Too many attempts. Wait before trying again.") : _alloS2T("device_storage.ui.incorrect_access_code", "Incorrect access code.");
                if (input.isConnected) input.focus();
              }, function () {
                if (finished) return;
                submit.disabled = false;
                err.textContent = _alloS2T("device_storage.ui.could_not_verify_access_code", "Could not verify access code.");
              });
            };
            try { input.focus(); } catch (_) {}
          });
        };
        var runAfterEducatorVerify = function (openerBtn, next) {
          var dac = window.AlloModules && window.AlloModules.DeviceAccessCode;
          if (!dac || typeof dac.isConfigured !== 'function' || !dac.isConfigured()) { next(); return; }
          verifyEducatorCodeForProbe(openerBtn).then(function (ok) { if (ok) next(); });
        };
        list.forEach(function (info) {
          var line = document.createElement('div');
          line.style.cssText = 'display:flex;align-items:center;gap:8px;margin:3px 0;';
          var label = document.createElement('span');
          label.style.cssText = 'flex:1;';
          label.textContent = info.ns + ' — ' + info.count + (" " + _alloS2T("device_storage.ui.record_s", "record(s), ~")) + info.bytes + ' B';
          var exp = document.createElement('button');
          exp.type = 'button';
          exp.textContent = _alloS2T("device_storage.ui.export", "Export");
          exp.style.cssText = btnCss + 'padding:2px 8px;';
          exp.onclick = function () {
            if (isProbeBlockedForLearner()) { probeNotice('Export is disabled in student mode.'); return; }
            runAfterEducatorVerify(exp, function () {
              api.getAll(info.ns).then(function (rows) {
                var blob = new Blob([JSON.stringify({ ns: info.ns, exportedAt: new Date().toISOString(), records: rows }, null, 2)], { type: 'application/json;charset=utf-8' });
                var a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'alloflow_' + info.ns + '_export.json';
                a.click();
                setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
              }).catch(function (e) { out.appendChild(document.createTextNode('\nExport failed: ' + ((e && (e.code || e.message)) || _dsStr(e)))); });
            });
          };
          var del = document.createElement('button');
          del.type = 'button';
          del.textContent = _alloS2T("device_storage.ui.erase", "Erase");
          del.style.cssText = btnCss + 'padding:2px 10px;' + (dark ? 'background:#7f1d1d;color:#fecaca;border-color:#f87171;' : 'background:#fef2f2;color:#991b1b;border-color:#b91c1c;');
          del.onclick = function () {
            if (isProbeBlockedForLearner()) { probeNotice('Erasing stored data is disabled in student mode.'); return; }
            if (isClinicalDeletionHeld(info.ns)) { probeNotice('Manual clinical-record deletion is blocked by retention policy or legal hold.'); return; }
            runAfterEducatorVerify(del, function () {
              if (isClinicalDeletionHeld(info.ns)) { probeNotice('Manual clinical-record deletion is blocked by retention policy or legal hold.'); return; }
              confirmDeviceStorageErase(info, del).then(function (confirmed) {
                if (confirmed) {
                  api.clearNamespace(info.ns).then(function () { dataBtn.onclick(); }).catch(function (e) {
                    probeNotice('Erase failed: ' + ((e && (e.code || e.message)) || _dsStr(e)));
                  });
                }
              });
            });
          };
          line.appendChild(label); line.appendChild(exp); line.appendChild(del);
          out.appendChild(line);
        });
      }).catch(function (e) {
        if (loadId !== dataLoadSeq) return;
        out.textContent = (_alloS2T("device_storage.ui.could_not_load_stored_data", "Could not load stored data:") + " ") + ((e && (e.code || e.message)) || _dsStr(e));
      });
    };

    runBtn.onclick = function () {
      if (isProbeBlockedForLearner()) {
        out.textContent = _alloS2T("device_storage.ui.device_storage_review_is_disabled_in", "Device storage review is disabled in student mode.");
        return;
      }
      runBtn.disabled = true;
      runBtn.textContent = _alloS2T("device_storage.ui.probing_up_to_15s", "… probing (up to ~15s)");
      out.textContent = '';
      api.probe().then(function (res) {
        out.textContent =
          (_alloS2T("device_storage.ui.popup_channel", "POPUP channel:") + "  ") + res.summary.popup + '\n\n' +
          (_alloS2T("device_storage.ui.iframe_channel", "IFRAME channel:") + " ") + res.summary.iframe + '\n\n' +
          (_alloS2T("device_storage.ui.popup_needs_the_click_you_just", "(popup needs the click you just made; iframe needs no gesture —") + " ") +
          _alloS2T("device_storage.ui.if_the_iframe_persists_features_can", "if the iframe persists, features can save silently)");
      }, function (err) {
        out.textContent = (_alloS2T("device_storage.ui.probe_failed", "Probe failed:") + " ") + ((err && (err.code || err.message)) || _dsStr(err));
      }).then(function () {
        runBtn.disabled = false;
        runBtn.textContent = _alloS2T("device_storage.ui.run_probe_again", "▶ Run probe again");
      });
    };

    panel.appendChild(head);
    panel.appendChild(blurb);
    panel.appendChild(row);
    panel.appendChild(out);
    document.body.appendChild(panel);
    try { runBtn.focus(); } catch (_) {}
    return panel;
  };

  window.alloDeviceStorage = api;
  if (!window.AlloModules || typeof window.AlloModules !== 'object') window.AlloModules = {};
  window.AlloModules.DeviceStorageModule = true;
  try { if (typeof console !== 'undefined' && console && typeof console.log === 'function') console.log('[DeviceStorage] adapter registered (backend: lazy)'); } catch (_) {}
})();
