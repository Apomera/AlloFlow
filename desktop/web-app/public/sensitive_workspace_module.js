/* Protected clinical records. UI access codes are deliberately independent.
 * Persistence uses the existing authenticated-encryption vault and atomic
 * DeviceStorage repository. This module creates no shared clinical server.
 */
(function () {
  'use strict';

  function __alloT(key, fallback) {
    try {
      var host = (typeof window === 'object' && window) ? window : (typeof globalThis === 'object' && globalThis ? globalThis : {});
      var value = typeof host.__alloT === 'function' ? host.__alloT(key) : null;
      if (typeof value === 'string' && value !== '' && value !== key) return value;
    } catch (_) {}
    return fallback == null ? key : fallback;
  }
  var root = (typeof window === 'object' && window) ? window : (typeof globalThis === 'object' && globalThis ? globalThis : {});

  function _ensureSensitiveWorkspaceA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-sensitive-workspace-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-sensitive-workspace-a11y-css';
    var SC = '[data-sensitive-workspace="true"]';
    var RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
    var DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
    var HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
    var on = function (ps, suf) { return ps.map(function (p) { return p + ' ' + SC + suf; }).join(', '); };
    st.textContent = [
      SC + ' :where(button, input, select, summary, a, label) { touch-action: manipulation; }',
      SC + ' :where(button, input, select, summary, a, [tabindex]):focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }',
      '@media (prefers-reduced-motion: reduce) { ' + SC + ', ' + SC + ' * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }',
      '@media (forced-colors: active) { ' + SC + ', ' + SC + ' [data-sw-practice-door] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; } ' + SC + ' :where(button, input, select) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; } ' + SC + ' :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }',
      '@media screen {',
      RT + ' ' + SC + ', ' + RT + ' ' + SC + ' :where(div[style*="background"], [data-sw-practice-door]) { background: var(--allo-rt-surface, #faf5eb) !important; background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #64748b) !important; }',
      RT + ' ' + SC + ' :where(h1, h2, h3, p, span, label, li, strong, summary, code, div):not(button):not(button *) { color: var(--allo-rt-fg, #1f2937) !important; }',
      RT + ' ' + SC + ' :where(input:not([type="checkbox"]):not([type="radio"]), select) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #64748b) !important; }',
      RT + ' ' + SC + ' button[style*="#1e40af"] { background: #1e40af !important; color: #ffffff !important; border-color: #1e3a8a !important; }',
      RT + ' ' + SC + ' button:not([style*="#1e40af"]) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #1e40af) !important; }',
      on(DARK, '') + ' { background: #0f172a !important; background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #475569 !important; color-scheme: dark; }',
      on(DARK, ' :where(div[style*="background"], [data-sw-practice-door])') + ' { background: #1e293b !important; background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #64748b !important; }',
      on(DARK, ' :where(h1, h2, h3, p, span, label, li, strong, summary, code, div):not(button):not(button *)') + ' { color: #f1f5f9 !important; }',
      on(DARK, ' [role="alert"]') + ' { color: #fca5a5 !important; }',
      on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]), select)') + ' { background: #020617 !important; color: #f8fafc !important; border-color: #64748b !important; }',
      on(DARK, ' button[style*="#1e40af"]') + ' { background: #1d4ed8 !important; color: #ffffff !important; border-color: #60a5fa !important; }',
      on(DARK, ' button:not([style*="#1e40af"])') + ' { background: #1e293b !important; color: #f8fafc !important; border-color: #60a5fa !important; }',
      on(HC, '') + ', ' + on(HC, ' :where(div[style*="background"], [data-sw-practice-door])') + ' { background: #000000 !important; background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; color-scheme: dark; }',
      on(HC, ' :where(h1, h2, h3, p, span, label, li, strong, summary, code, div)') + ' { color: #ffffff !important; }',
      on(HC, ' [role="alert"]') + ' { color: #ffff00 !important; }',
      on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]), select)') + ' { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
      on(HC, ' button') + ' { background: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
      on(HC, ' :focus-visible') + ' { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }
  _ensureSensitiveWorkspaceA11yCss();

  function _announceSensitiveWorkspaceStatus(message) {
    var text = typeof message === 'string' ? message.trim() : '';
    if (!text) return;
    try {
      var doc = (root && root.document) || (typeof document !== 'undefined' ? document : null);
      if (doc && doc.body) {
        var region = doc.getElementById('allo-sensitive-workspace-status');
        if (!region) {
          region = doc.createElement('div');
          region.id = 'allo-sensitive-workspace-status';
          region.setAttribute('role', 'status');
          region.setAttribute('aria-live', 'polite');
          region.setAttribute('aria-atomic', 'true');
          region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
          doc.body.appendChild(region);
        }
        region.textContent = '';
        region.textContent = text;
      }
      if (root && typeof root.announceToSR === 'function') root.announceToSR(text);
    } catch (_) {}
  }
  var FEATURES = ['behavior-lens', 'dynamic-assessment', 'report-writer', 'educator-evaluation', 'sped-timelines', 'mtss-triage', 'meeting-docs'];
  var META = 'clinical-setup';
  var KIND = 'alloflow-clinical-record-bucket';
  var BACKUP_KIND = 'alloflow-sensitive-workspace-backup';
  var DELETION_KIND = 'alloflow-clinical-deletion-tombstone';
  var sessionOwners = new WeakMap();
  var PREFIXES = {
    'behavior-lens': ['behaviorLens_', 'bl_', 'allo_behaviorlens_'],
    'dynamic-assessment': ['alloflow_dynamic_assessment_', 'alloflow_da_'],
    'report-writer': ['allo_rw_'],
    'educator-evaluation': ['allo_educator_evaluation_'],
    'sped-timelines': ['allo_sped_'],
    'mtss-triage': ['allo_mtss_'],
    'meeting-docs': ['allo_meetdocs_']
  };
  var _swUnsafeKey = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
  var _swStr = function (v) { if (v === null || v === undefined || typeof v === 'symbol') return ''; if (typeof v === 'string') return v; try { return String(v); } catch (_) { return ''; } };
  var clone = function (x) { if (x == null) return x; var s = JSON.stringify(x); return s === undefined ? undefined : JSON.parse(s, function (k, v) { return _swUnsafeKey(k) ? undefined : v; }); };
  var own = function (x, k) { return Object.prototype.hasOwnProperty.call(x, k); };
  function failure(code, message) { var e = new Error(message); e.code = code; return e; }
  function aborted() { var e = failure('ALLOFLOW_PROTECTED_OPERATION_CANCELLED', 'The protected operation was cancelled.'); e.name = 'AbortError'; return e; }
  function checkFeature(feature) { if (FEATURES.indexOf(feature) < 0) throw failure('PROTECTED_FEATURE_INVALID', 'Unknown protected feature.'); }
  function matches(feature, key) { return PREFIXES[feature].some(function (p) { return key.indexOf(p) === 0; }); }
  function validData(data) {
    return data && typeof data === 'object' && !Array.isArray(data)
      && Object.keys(data).every(function (k) { return k.length > 0 && k.length <= 512 && !_swUnsafeKey(k) && typeof data[k] === 'string'; });
  }
  function policyData(value, allowed) {
    try {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
      var prototype = Object.getPrototypeOf(value);
      if (prototype !== null && prototype !== Object.prototype) return null;
      var data = Object.create(null), keys = Reflect.ownKeys(value);
      if (keys.length > allowed.length) return null;
      for (var key of keys) {
        if (typeof key !== 'string' || allowed.indexOf(key) < 0) return null;
        var descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (!descriptor || !own(descriptor, 'value')) return null;
        data[key] = descriptor.value;
      }
      // Optional fields must not inherit approval (or a legal-hold override).
      if (allowed.some(function (key) { return !own(value, key) && key in value; })) return null;
      return own(data, 'version') && data.version === 1 ? data : null;
    } catch (_) { return null; }
  }
  function policyFeatures(value) {
    try {
      if (!Array.isArray(value)) return null;
      var length = Object.getOwnPropertyDescriptor(value, 'length'), result = [];
      if (!length || !own(length, 'value') || !Number.isInteger(length.value) || length.value < 0 || length.value > FEATURES.length) return null;
      var keys = Reflect.ownKeys(value);
      if (keys.length !== length.value + 1) return null;
      for (var i = 0; i < length.value; i++) {
        var descriptor = Object.getOwnPropertyDescriptor(value, String(i));
        if (!descriptor || !own(descriptor, 'value') || FEATURES.indexOf(descriptor.value) < 0 || result.indexOf(descriptor.value) >= 0) return null;
        result.push(descriptor.value);
      }
      return result;
    } catch (_) { return null; }
  }
  function validatePolicy(value) {
    if (value === undefined) return { allowCanvasRecords: false, allowExternalAi: [] };
    var data = policyData(value, ['version', 'allowCanvasRecords', 'allowExternalAi']);
    if (!data || (own(data, 'allowCanvasRecords') && typeof data.allowCanvasRecords !== 'boolean')) return null;
    var features = own(data, 'allowExternalAi') ? policyFeatures(data.allowExternalAi) : [];
    if (!features) return null;
    return { allowCanvasRecords: data.allowCanvasRecords === true, allowExternalAi: features };
  }
  function isDeletionTombstone(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    var proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) return false;
    return own(value, 'kind') && own(value, 'version') && own(value, 'deletedAt')
      && value.kind === DELETION_KIND && value.version === 1
      && typeof value.deletedAt === 'string' && Number.isFinite(Date.parse(value.deletedAt))
      && Object.keys(value).every(function (k) { return ['kind', 'version', 'deletedAt', 'revision'].includes(k); });
  }
  function validateRetentionPolicy(value) {
    if (value === undefined) return { allowManualDeletion: true, legalHold: false };
    var data = policyData(value, ['version', 'allowManualDeletion', 'legalHold']);
    if (!data || (own(data, 'allowManualDeletion') && typeof data.allowManualDeletion !== 'boolean')
      || (own(data, 'legalHold') && typeof data.legalHold !== 'boolean')) return null;
    return { allowManualDeletion: data.allowManualDeletion !== false, legalHold: data.legalHold === true };
  }
  function requireDurableStorage(storage) {
    var s = storage && typeof storage.status === 'function' && storage.status();
    if (!s || !['direct', 'bridge-iframe', 'bridge-popup'].includes(s.backend) || s.connected !== true) throw failure('PROTECTED_STORAGE_NOT_DURABLE', 'Protected records need a connected, persistent device store. Existing records were preserved. Reconnect storage and retry.');
  }
  function createDurableRepository(storage, integration) {
    var raw = integration.createDeviceRepository(storage, { namespace: 'protected_clinical_records', key: 'store_v1', queue: false });
    return {
      async read() { requireDurableStorage(storage); var value = await raw.read(); requireDurableStorage(storage); return value; },
      async compareAndSwap(expected, next) { requireDurableStorage(storage); var value = await raw.compareAndSwap(expected, next); requireDurableStorage(storage); return value; }
    };
  }
  function createLegacyMirror(storage) {
    return {
      async read() { requireDurableStorage(storage); var value = await storage.get('ls_prefs', 'all'); requireDurableStorage(storage); return value == null ? null : clone(value); },
      async compareAndSwap(current, next) {
        requireDurableStorage(storage);
        var expected = current == null ? { mode: 'absent' } : Number.isSafeInteger(current.revision) && current.revision >= 1 ? current.revision : { mode: 'value', value: clone(current) };
        var result = await storage.compareAndSwap('ls_prefs', 'all', expected, next, { queue: false });
        requireDurableStorage(storage); return !!(result && result.applied === true);
      }
    };
  }
  function createService(options) {
    options = options || {};
    var repository = options.repository;
    var vaultModule = options.vaultModule;
    if (!repository || !vaultModule) throw failure('PROTECTED_DEPENDENCIES_MISSING', 'Protected storage has not loaded.');
    var listeners = new Set(), flushers = new Set(), capabilities = new WeakMap(), sessions = new Map(), activeStage = null, stageNotifyPending = false;
    var maps = new Map(), stamps = new Map(), dirty = new Map(), transfers = new Map();
    var generation = 0, epoch = 0, keyActive = false, initialized = false, pendingSeed = null, activeWrite = null, ticket = 0, disposed = false;
    var staging = false, stagedStore = null, stagedRevision = 0, setupBaseRevision = null, setupBaseDeletedMarker = null, lockInFlight = null, restoreTarget = null;
    var queue = Promise.resolve(), timer = null, credentialBusy = false, credentialCompletion = null, activeCredentialTicket = null, tick = 0, lastActivity = Date.now();
    var setupMeta = null, recoveryCode = '', verifiedBackup = null, idleTimer = null, idleSuspended = false, channel = null;
    var lifecycleListeners = [], viewCount = 0;
    var failedAuthAttempts = 0, authCooldownUntil = 0;
    var deletionPlan = null, deletionPlans = new WeakMap(), deletedMarker = null;
    var state = { phase: 'loading', enabled: false, pending: 0, error: '', idleMinutes: 0, recoveryEnabled: false, activeViews: 0 };
    var local = options.localStorage || null, sessionLocal = options.sessionStorage || null;
    var now = typeof options.now === 'function' ? options.now : Date.now;
    function safeNow() {
      try {
        var n = Number(now());
        return Number.isFinite(n) ? n : Date.now();
      } catch (_) {
        return Date.now();
      }
    }
    function date() { tick = Math.max(tick + 1, safeNow()); return new Date(tick).toISOString(); }
    function notify() {
      state.pending = dirty.size;
      // A subscriber must never inherit a registered editor's synchronous
      // final-save access through a notification triggered by its write.
      if (activeStage) { stageNotifyPending = true; return; }
      listeners.forEach(function (fn) { try { fn(status()); } catch (_) {} });
      if (options.lifecycle !== false && root.dispatchEvent && root.Event) {
        try { root.dispatchEvent(new root.Event('alloflow:sensitive-workspace-status')); } catch (_) {}
      }
    }
    function status() { return Object.assign({}, state, { epoch: epoch, setupRecoveryCode: state.phase === 'setup' ? recoveryCode : '' }); }
    function discardDeletionReview() { if (deletionPlan) deletionPlans.delete(deletionPlan); deletionPlan = null; state.deletionReview = null; }
    function context() {
      if (typeof options.getContext !== 'function') return {};
      var c = options.getContext();
      return (c && typeof c === 'object') ? c : { learner: true };
    }
    function policy() { return validatePolicy(typeof options.getPolicy === 'function' ? options.getPolicy() : options.policy); }
    function checkDeletionAllowed() {
      checkLocal();
      var p = validateRetentionPolicy(typeof options.getRetentionPolicy === 'function' ? options.getRetentionPolicy() : options.retentionPolicy);
      if (!p || !p.allowManualDeletion || p.legalHold) throw failure('PROTECTED_DELETION_HELD', 'Manual clinical-record deletion is blocked by the deployment retention policy or a legal hold. Contact the records owner.');
    }
    function checkLocal() {
      var p = policy(), c = context();
      if (!p || c.learner === true || Boolean(root.__alloQrStudentMode)) throw failure('PROTECTED_CONTEXT_BLOCKED', 'Student access does not open protected staff records.');
      if (c.isCanvas === true && !p.allowCanvasRecords) throw failure('PROTECTED_CANVAS_NOT_APPROVED', 'This Canvas deployment is not configured for real student records. Use the examples or a school-approved deployment.');
    }
    function checkAuthRateLimit() {
      var currentMs = safeNow();
      if (authCooldownUntil > currentMs) {
        var waitSec = Math.max(1, Math.ceil((authCooldownUntil - currentMs) / 1000));
        recordAudit('unlock-rate-limited', 'cooldown-' + waitSec + 's');
        throw failure('PROTECTED_RATE_LIMITED', 'Too many failed credential attempts. Wait ' + waitSec + ' seconds before trying again.');
      }
    }
    function noteAuthResult(ok, err) {
      if (ok) { failedAuthAttempts = 0; authCooldownUntil = 0; return; }
      if (err && (err.code === 'VAULT_PASSWORD_OR_CORRUPT' || err.code === 'VAULT_RECOVERY_KEY_OR_CORRUPT')) {
        failedAuthAttempts++;
        recordAudit('unlock-failed', err.code);
        if (failedAuthAttempts >= 5) {
          var delay = Math.min(300000, 5000 * Math.pow(2, failedAuthAttempts - 5));
          authCooldownUntil = safeNow() + delay;
        }
      }
    }
    function stamp(store, id) { var r = store && Array.isArray(store.records) && store.records.find(function (x) { return x && x.id === id; }); return r ? r.savedAt : null; }
    function restoreConflict() { return failure('PROTECTED_CONFLICT', 'Protected storage changed while the backup was being checked. Existing records or deletion were preserved. Review the current store before trying again.'); }
    function checkTicket(expected) { if (disposed || expected !== ticket) throw aborted(); }
    function checkCredential() { if (activeCredentialTicket != null) checkTicket(activeCredentialTicket); else if (disposed) throw aborted(); }
    var guardedRepository = {
      async read() {
        checkCredential(); if (staging) return { revision: stagedRevision, store: clone(stagedStore || pendingSeed) };
        var value = await repository.read(); checkCredential();
        if (restoreTarget && (!value || JSON.stringify(value.revision) !== JSON.stringify(restoreTarget.revision) || JSON.stringify(value.store) !== JSON.stringify(restoreTarget.store))) throw restoreConflict();
        return value;
      },
      async compareAndSwap(revision, next) {
        checkCredential();
        if (activeWrite) {
          var current = staging ? await guardedRepository.read() : await repository.read();
          checkCredential();
          if (stamp(current && current.store, activeWrite) !== (stamps.get(activeWrite) || null)) throw failure('PROTECTED_CONFLICT', 'Another window changed these records. Keep this window open and preserve its work before reopening.');
        }
        if (staging) { if (revision !== stagedRevision) return false; stagedStore = clone(next); stagedRevision++; return true; }
        if (restoreTarget && JSON.stringify(revision) !== JSON.stringify(restoreTarget.revision)) throw restoreConflict();
        var restoring = restoreTarget;
        var applied = await repository.compareAndSwap(restoring ? restoring.revision : revision, next); checkCredential();
        if (restoring && !applied) throw restoreConflict();
        return applied;
      }
    };
    var controller = vaultModule.createRecoveryVaultController({ repository: guardedRepository, crypto: options.crypto, cryptoOptions: options.cryptoOptions, now: function () { return new Date(safeNow()); } });
    function snapshot(id, data) { return { id: id, kind: KIND, version: 1, title: 'Protected clinical records', createdAt: date(), savedAt: date(), pinned: true, data: clone(data) }; }
    function decodePlain(plain) {
      if (!plain || typeof plain !== 'object' || !Array.isArray(plain.snapshots)) throw failure('PROTECTED_BACKUP_INVALID', 'This backup is not a protected clinical workspace.');
      var result = new Map(), meta = null, seen = new Set();
      plain.snapshots.forEach(function (s) {
        if (!s || typeof s !== 'object' || Array.isArray(s) || s.kind !== KIND || s.version !== 1 || (FEATURES.indexOf(s.id) < 0 && s.id !== META) || seen.has(s.id)) throw failure('PROTECTED_BACKUP_INVALID', 'This backup is not a protected clinical workspace.');
        seen.add(s.id);
        if (s.id === META) meta = clone(s.data);
        else { if (!validData(s.data)) throw failure('PROTECTED_BACKUP_INVALID', 'The protected records have an invalid format.'); result.set(s.id, Object.assign(Object.create(null), s.data)); }
      });
      if (!meta || meta.version !== 1 || !Array.isArray(meta.migrationPlan) || ![true, false].includes(meta.ready)) throw failure('PROTECTED_BACKUP_INVALID', 'The protected setup record is missing or invalid.');
      meta.migrationPlan.forEach(function (p) { if (!p || FEATURES.indexOf(p.feature) < 0 || !['local', 'session', 'prefs'].includes(p.source) || typeof p.key !== 'string' || !matches(p.feature, p.key) || (p.storedKey != null && (typeof p.storedKey !== 'string' || _swUnsafeKey(p.storedKey) || p.storedKey.length > 512))) throw failure('PROTECTED_BACKUP_INVALID', 'The migration record is invalid.'); });
      if (meta.archives != null && (!Array.isArray(meta.archives) || meta.archives.some(function (p) { return !p || FEATURES.indexOf(p.feature) < 0 || typeof p.key !== 'string' || _swUnsafeKey(p.key) || p.key.length > 512 || typeof p.storedKey !== 'string' || _swUnsafeKey(p.storedKey) || p.storedKey.length > 512 || !['local', 'session', 'prefs'].includes(p.source); }))) throw failure('PROTECTED_BACKUP_INVALID', 'The preserved-copy record is invalid.');
      FEATURES.forEach(function (f) { if (!result.has(f)) result.set(f, Object.create(null)); });
      return { maps: result, meta: meta };
    }
    async function hydrate(expectedTicket) {
      // Keep the decrypted buckets and their optimistic-write stamps tied to
      // one repository snapshot. A later head must never authorize stale data.
      var before = await guardedRepository.read();
      var decoded, v, head, hydrationError;
      try {
        decoded = decodePlain(await controller.readPlainStore());
        v = await controller.getStatus();
        head = await guardedRepository.read();
      } catch (error) {
        controller.lock(); hydrationError = error;
        // A concurrent deletion can make decoding fail before the normal
        // closing read. Reconcile changed storage, but preserve real corrupt-
        // backup errors when the encrypted snapshot itself has not changed.
        try { head = await guardedRepository.read(); } catch (_) { throw error; }
      }
      if (disposed || expectedTicket !== ticket) { controller.lock(); throw aborted(); }
      try { checkLocal(); } catch (error) { controller.lock(); throw error; }
      if (JSON.stringify(before.revision) !== JSON.stringify(head.revision) || JSON.stringify(before.store) !== JSON.stringify(head.store)) {
        controller.lock();
        // Restore/recovery may already have committed before hydration began.
        // Re-read their durable state so a rejected open can be retried safely.
        initialized = false; await init(); checkTicket(expectedTicket);
        throw failure('PROTECTED_CONFLICT', 'Protected records changed in another window while opening. Use the current saved-records password to reopen the latest records.');
      }
      if (hydrationError) throw hydrationError;
      maps = decoded.maps; setupMeta = decoded.meta; stamps.clear();
      ((head && head.store && head.store.records) || []).forEach(function (r) { if (!r || r.id == null) return; stamps.set(r.id, r.savedAt); tick = Math.max(tick, Date.parse(r.savedAt) || 0); });
      keyActive = true; generation++; epoch++; sessions.clear(); dirty.clear();
      discardDeletionReview(); deletedMarker = null;
      state.enabled = true; state.recoveryEnabled = v.recoveryEnabled === true;
      state.idleMinutes = [0, 5, 15, 30].includes(setupMeta.idleMinutes) ? setupMeta.idleMinutes : 0;
      state.phase = setupMeta.ready && state.recoveryEnabled ? 'ready' : 'setup'; state.error = ''; idleSuspended = false; lastActivity = safeNow(); notify();
    }
    async function init() {
      if (disposed) throw aborted();
      if (initialized) return status();
      var head = await repository.read();
      if (disposed) throw aborted();
      if (head.store != null && !vaultModule.isVaultStore(head.store) && !isDeletionTombstone(head.store)) throw failure('PROTECTED_STORE_INVALID', 'Protected storage is damaged or unsupported. Existing data has been preserved.');
      state.enabled = vaultModule.isVaultStore(head.store); state.phase = state.enabled ? 'locked' : 'new'; state.error = ''; initialized = true;
      if (isDeletionTombstone(head.store)) { deletedMarker = head.store.deletedAt; state.deletedAt = deletedMarker; }
      notify(); return status();
    }
    async function scanLegacy() {
      var buckets = new Map(), plan = [], archives = [];
      FEATURES.forEach(function (f) { buckets.set(f, Object.create(null)); });
      function preserve(k, value, source) {
        var f = FEATURES.find(function (feature) { return matches(feature, k); }); if (!f || typeof value !== 'string') return;
        var storedKey = k, data = buckets.get(f);
        if (own(data, k) && data[k] !== value) {
          storedKey = '__protected_migration_archive_' + archives.length;
          archives.push({ feature: f, source: source, key: k, storedKey: storedKey });
        }
        data[storedKey] = value; plan.push({ feature: f, source: source, key: k, storedKey: storedKey });
      }
      [[local, 'local'], [sessionLocal, 'session']].forEach(function (pair) {
        var store = pair[0]; if (!store) return;
        try {
          for (var i = 0; i < store.length; i++) {
            var k = store.key(i); if (typeof k !== 'string') continue;
            var value = store.getItem(k); if (value == null) continue;
            preserve(k, value, pair[1]);
          }
        } catch (_) {}
      });
      if (options.legacyMirror) { var mirror = await options.legacyMirror.read(); Object.keys(mirror || {}).forEach(function (k) { preserve(k, mirror[k], 'prefs'); }); }
      return { buckets: buckets, plan: plan, archives: archives };
    }
    async function credentialAction(fn) {
      if (disposed) throw aborted();
      if (credentialBusy || state.phase === 'locking') throw failure('PROTECTED_BUSY', 'Another protected operation is still running.');
      credentialBusy = true; var started = ++ticket; activeCredentialTicket = started;
      var finishCredential; credentialCompletion = new Promise(function (resolve) { finishCredential = resolve; });
      try { var value = await fn(started); if (disposed || started !== ticket) throw aborted(); return value; }
      finally { try { if (!disposed && started !== ticket) { initialized = false; await init(); } } finally { credentialBusy = false; activeCredentialTicket = null; finishCredential(); credentialCompletion = null; } }
    }
    function checkPassword(password) { if (typeof password !== 'string' || password.length < 10) throw failure('PROTECTED_PASSWORD_REQUIRED', 'Use a password or passphrase of at least 10 characters.'); }
    async function setup(password, idleMinutes) {
      return credentialAction(async function (started) {
        checkLocal(); checkPassword(password); await init();
        if (state.enabled) throw failure('PROTECTED_ALREADY_ENABLED', 'Unlock the existing workspace instead of replacing it.');
        var realHead = await repository.read();
        if (realHead.store != null && !isDeletionTombstone(realHead.store)) throw failure('PROTECTED_CONFLICT', 'Another window created protected records. Reopen protection before continuing.');
        var legacy = await scanLegacy(); if (started !== ticket || disposed) throw aborted(); setupBaseRevision = clone(realHead.revision); setupBaseDeletedMarker = isDeletionTombstone(realHead.store) ? realHead.store.deletedAt : null; staging = true; stagedStore = null; stagedRevision = 0;
        setupMeta = { version: 1, ready: false, migrationPlan: legacy.plan, archives: legacy.archives, idleMinutes: idleMinutes === undefined ? 15 : ([0, 5, 15, 30].includes(idleMinutes) ? idleMinutes : 0) };
        pendingSeed = vaultModule.emptyPlainStore();
        pendingSeed.snapshots = FEATURES.map(function (f) { return snapshot(f, legacy.buckets.get(f)); }).concat(snapshot(META, setupMeta));
        try {
          var created = await controller.enableProtection(password, { createRecoveryKey: true });
          if (started !== ticket || disposed) throw aborted();
          recoveryCode = created.recoveryCode || ''; verifiedBackup = null; await hydrate(started); return status();
        } finally { pendingSeed = null; }
      });
    }
    async function unlock(password) {
      return credentialAction(async function (started) {
        checkLocal(); checkAuthRateLimit(); await init();
        if (state.phase !== 'locked') throw failure('PROTECTED_LOCK_REQUIRED', 'Save and lock the current workspace before unlocking another copy.');
        try { await controller.unlock(password); noteAuthResult(true); }
        catch (err) { noteAuthResult(false, err); throw err; }
        await hydrate(started); recoveryCode = ''; verifiedBackup = null; recordAudit('unlock', 'password'); return status();
      });
    }
    async function renewRecovery() {
      return credentialAction(async function (started) {
      if (!keyActive || state.phase !== 'setup') throw failure('PROTECTED_SETUP_REQUIRED', 'Unlock the pending setup first.');
      var result = await controller.rotateRecoveryKey(); checkTicket(started); recoveryCode = result.recoveryCode; verifiedBackup = null; state.recoveryEnabled = true; notify(); return recoveryCode;
      });
    }
    async function write(id, data) {
      activeWrite = id;
      try {
        var s = snapshot(id, data), result = await controller.upsertSnapshot(s);
        if (!result.saved) throw failure('PROTECTED_CONFLICT', 'The protected record changed before it could be saved.');
        stamps.set(id, stamp(result.store, id)); return result;
      } finally { activeWrite = null; }
    }
    function cancelTimer() { if (timer != null) { clearTimeout(timer); timer = null; } }
    function flush() {
      cancelTimer();
      queue = queue.catch(function () {}).then(async function () {
        if (!keyActive) { if (dirty.size) throw failure('PROTECTED_LOCKED', 'Unlock protected records before saving.'); return; }
        try {
          while (dirty.size) {
            var entry = dirty.entries().next().value, f = entry[0], version = entry[1];
            await write(f, maps.get(f));
            if (dirty.get(f) === version) dirty.delete(f);
          }
          if (idleSuspended) lastActivity = safeNow();
          idleSuspended = false; state.error = ''; notify();
        } catch (error) {
          if (deletedMarker && !keyActive) throw aborted();
          state.error = error && error.code === 'PROTECTED_CONFLICT' ? error.message : 'Protected records could not be saved. Keep this window open and retry; work remains unlocked.';
          idleSuspended = true; notify(); throw failure((error && error.code) || 'PROTECTED_SAVE_FAILED', state.error);
        }
      });
      return queue;
    }
    function changed(f) { dirty.set(f, (dirty.get(f) || 0) + 1); verifiedBackup = null; cancelTimer(); timer = setTimeout(function () { timer = null; flush().catch(function () {}); }, options.saveDelayMs == null ? 150 : options.saveDelayMs); notify(); }
    function isSession(s, feature) { try { checkLocal(); var capability = capabilities.get(s); return !!capability && capability.generation === generation && keyActive && state.phase === 'ready' && (!feature || capability.feature === feature); } catch (_) { return false; } }
    function getSession(feature) {
      checkFeature(feature); checkLocal();
      if (!keyActive || state.phase !== 'ready') throw failure('PROTECTED_LOCKED', 'Unlock the protected workspace first.');
      if (sessions.has(feature)) return sessions.get(feature);
      var born = generation;
      function access() {
        if (!keyActive || born !== generation || !['ready', 'locking'].includes(state.phase)
          || (state.phase === 'locking' && (!activeStage || activeStage.feature !== feature || activeStage.generation !== born))) throw failure('PROTECTED_LOCKED', 'This protected workspace is locked.');
        if (state.phase === 'ready') checkLocal();
      }
      function sessionFlush() { access(); return flush(); }
      function current() { if (!isSession(s)) throw aborted(); checkLocal(); }
      function canTransmit(purpose) {
        current(); var p = policy();
        if (purpose !== 'ai' || !p || p.allowExternalAi.indexOf(feature) < 0
          || root.__alloStudentAiDisabled === true || root.__alloAiSecretsLocked === true || Boolean(root.__alloQrStudentMode)) {
          throw failure('PROTECTED_REMOTE_NOT_APPROVED', 'Sending protected records to AI is disabled. Your school must approve and configure this connection.');
        }
      }
      function createRequestControls(captured, assertOperation, inheritedControls) {
        function invalid() { return failure('managed-ai-blocked', 'The protected AI request approval check is invalid.'); }
        var inherited = null;
        if (assertOperation != null && typeof assertOperation !== 'function') throw invalid();
        if (inheritedControls != null) {
          if (typeof inheritedControls !== 'object' || Array.isArray(inheritedControls)) throw invalid();
          var keys = Reflect.ownKeys(inheritedControls), descriptor = Object.getOwnPropertyDescriptor(inheritedControls, 'beforeRequest');
          if (keys.length !== 1 || keys[0] !== 'beforeRequest' || !descriptor || !own(descriptor, 'value') || typeof descriptor.value !== 'function') throw invalid();
          inherited = descriptor.value;
        }
        function run(guard) {
          if (!guard) return;
          var result = guard();
          if (result && typeof result.then === 'function') { Promise.resolve(result).catch(function () {}); throw invalid(); }
          if (result !== undefined && result !== true) throw invalid();
        }
        function check() { if (captured !== epoch || born !== generation) throw aborted(); canTransmit('ai'); }
        var beforeRequest = function () { check(); run(assertOperation); run(inherited); check(); return true; };
        beforeRequest();
        return Object.freeze({ beforeRequest: beforeRequest });
      }
      var storage = {
        getItem: function (key) { access(); var data = maps.get(feature); var k = _swStr(key); return (k && own(data, k)) ? data[k] : null; },
        setItem: function (key, value) { access(); key = _swStr(key); value = _swStr(value); if (!key || key.length > 512 || _swUnsafeKey(key)) throw failure('PROTECTED_KEY_INVALID', 'The record key is invalid.'); var data = maps.get(feature); if (own(data, key) && data[key] === value) return; data[key] = value; changed(feature); },
        removeItem: function (key) { access(); var data = maps.get(feature); key = _swStr(key); if (key && own(data, key)) { delete data[key]; changed(feature); } },
        clear: function () { access(); if (Object.keys(maps.get(feature)).length) { maps.set(feature, Object.create(null)); changed(feature); } },
        key: function (i) { access(); var idx = typeof i === 'symbol' ? NaN : Number(i); if (!Number.isInteger(idx) || idx < 0) return null; return Object.keys(maps.get(feature))[idx] || null; },
        flush: sessionFlush
      };
      Object.defineProperty(storage, 'length', { get: function () { access(); return Object.keys(maps.get(feature)).length; } });
      var s = {
        feature: feature, isProtected: true, _generation: born, storage: storage, sessionStorage: storage,
        captureEpoch: function () { current(); return epoch; },
        isCurrent: function (captured) { try { return captured === epoch && isSession(s) && (checkLocal(), true); } catch (_) { return false; } },
        assertCurrent: function (captured) { if (!s.isCurrent(captured)) throw aborted(); },
        assertCanTransmit: canTransmit,
        createRequestControls: createRequestControls,
        assertCanExport: function (kind) { current(); if (kind === 'encrypted-backup') return; var confirm = options.confirmExport || (root.confirm && root.confirm.bind(root)); if (!confirm || !confirm('This creates a readable copy of protected clinical information. Save or share it only in a school-approved location. Continue?')) throw aborted(); current(); },
        confirmAndAssertCanExport: async function (kind) {
          current();
          if (kind === 'encrypted-backup') return;
          var msg = 'This creates a readable copy of protected clinical information. Save or share it only in a school-approved location. Continue?';
          if (typeof options.confirmExport === 'function') {
            var res = await Promise.resolve(options.confirmExport(msg));
            if (!res) throw aborted();
            current();
            return;
          }
          if (root.AlloFlowUX && typeof root.AlloFlowUX.confirm === 'function') {
            var ok = await root.AlloFlowUX.confirm(msg, { title: 'Export protected clinical copy?', confirmText: 'Continue export', cancelText: 'Cancel', tone: 'warning' }).catch(function () { return false; });
            if (!ok) throw aborted();
            current();
            return;
          }
          s.assertCanExport(kind);
        },
        registerFlush: function (fn) { current(); if (typeof fn !== 'function') throw new TypeError('A flush callback is required.'); var entry = { callback: fn, feature: feature, generation: born }; flushers.add(entry); return function () { flushers.delete(entry); }; },
        flush: sessionFlush,
        transfer: function (to, payload) { current(); checkFeature(to); transfers.set(to, { source: feature, payload: clone(payload) }); notify(); },
        consumeTransfer: function (source) { current(); var item = transfers.get(feature); if (!item || (source && source !== item.source)) return null; transfers.delete(feature); return clone(item.payload); }
      };
      s.getPreservedCopies = function () { current(); return clone((setupMeta.archives || []).filter(function (p) { return p.feature === feature; })); };
      s.exportPreservedCopy = function (storedKey) { s.assertCanExport('preserved-copy'); var p = (setupMeta.archives || []).find(function (a) { return a.feature === feature && a.storedKey === storedKey; }); if (!p || !own(maps.get(feature), p.storedKey)) throw failure('PROTECTED_ARCHIVE_MISSING', 'This preserved copy is unavailable.'); return { kind: 'alloflow-preserved-clinical-copy', version: 1, source: p.source, key: p.key, value: maps.get(feature)[p.storedKey] }; };
      capabilities.set(s, { generation: born, feature: feature }); sessions.set(feature, s); sessionOwners.set(s, { isSession: isSession }); return s;
    }
    async function stage(reason, forLock) {
      var callbacks = Array.from(flushers);
      for (var i = 0; i < callbacks.length; i++) {
        var entry = callbacks[i], pending;
        if (!keyActive || entry.generation !== generation) throw failure('PROTECTED_LOCKED', 'This protected workspace is locked.');
        // Only this registered editor may stage its captured work. Drop that
        // permission before any asynchronous continuation or subscriber runs.
        activeStage = entry;
        try { pending = entry.callback({ reason: reason, forLock: forLock === true }); }
        finally {
          activeStage = null;
          if (stageNotifyPending) { stageNotifyPending = false; notify(); }
        }
        await pending;
      }
    }
    function forgetDeleted(marker, external) {
      if (external) ticket++;
      cancelTimer(); controller.lock(); keyActive = false; generation++; epoch++;
      maps.clear(); stamps.clear(); dirty.clear(); sessions.clear(); flushers.clear(); transfers.clear();
      recoveryCode = ''; verifiedBackup = null; pendingSeed = null; stagedStore = null; staging = false; setupBaseDeletedMarker = null;
      discardDeletionReview(); setupMeta = null; deletedMarker = marker;
      state.phase = 'new'; state.enabled = false; state.recoveryEnabled = false; state.idleMinutes = 0; state.deletedAt = marker; state.error = ''; initialized = true; notify();
    }
    async function verifyDeletedMessage(marker) {
      if (typeof marker !== 'string' || !Number.isFinite(Date.parse(marker))) return false;
      if (marker === deletedMarker || (staging && marker === setupBaseDeletedMarker)) return false;
      var expectedTicket = ticket, expectedGeneration = generation;
      var head = await repository.read();
      if (disposed || expectedTicket !== ticket || expectedGeneration !== generation || (staging && marker === setupBaseDeletedMarker)) return false;
      if (!isDeletionTombstone(head.store) || head.store.deletedAt !== marker) return false;
      forgetDeleted(marker, true); initialized = false; await init(); return true;
    }
    async function prepareDeletion() {
      return credentialAction(async function (started) {
        checkDeletionAllowed();
        if (!keyActive || state.phase !== 'ready') throw failure('PROTECTED_LOCKED', 'Unlock protected clinical records before reviewing deletion.');
        state.phase = 'locking'; epoch++; discardDeletionReview(); notify();
        try {
          await stage('deletion-review', true); checkTicket(started); await flush(); checkTicket(started);
          checkDeletionAllowed();
          if ((await scanLegacy()).plan.length) throw failure('PROTECTED_DELETION_LEGACY_PRESENT', 'Readable clinical copies from an older window are present. Preserve and migrate those copies before deleting this encrypted store.');
          var head = await repository.read(); checkTicket(started); checkDeletionAllowed();
          if (!vaultModule.isVaultStore(head.store) || head.store.records.some(function (r) { return !FEATURES.concat(META).includes(r.id); })
            || FEATURES.concat(META).some(function (f) { return stamp(head.store, f) !== (stamps.get(f) || null); })) throw failure('PROTECTED_CONFLICT', 'Another window changed protected records, or this store contains an unknown record type. Review its work before preparing deletion again.');
          var summaries = FEATURES.map(function (f) { return Object.freeze({ feature: f, storedKeys: Object.keys(maps.get(f)).length, preservedCopies: (setupMeta.archives || []).filter(function (a) { return a.feature === f; }).length }); });
          var plan = Object.freeze({ kind: 'alloflow-clinical-deletion-review', version: 1, scope: 'all-protected-clinical-records-on-this-device', features: Object.freeze(summaries), pendingTransfers: transfers.size, reviewedAt: date() });
          generation++; epoch++; sessions.clear(); flushers.clear();
          deletionPlans.set(plan, { head: clone(head), generation: generation, epoch: epoch }); deletionPlan = plan;
          state.deletionReview = plan; state.phase = 'deletion-review'; state.error = ''; lastActivity = safeNow(); notify(); return plan;
        } catch (error) {
          if (disposed || started !== ticket) throw aborted();
          state.phase = 'ready'; state.error = (error && error.code === 'PROTECTED_UNSAVED_SESSION') ? error.message : 'Deletion review did not complete. Protected work remains available; resolve the reported storage or copy conflict before retrying.';
          idleSuspended = true; notify(); throw error;
        }
      });
    }
    function cancelDeletion() {
      if (state.phase !== 'deletion-review') throw failure('PROTECTED_DELETION_REVIEW_REQUIRED', 'Open a deletion review first.');
      discardDeletionReview(); epoch++; state.phase = 'ready'; state.error = ''; notify(); return status();
    }
    async function finishVerifiedDeletion(plan, marker, started) {
      var legacyAbsent = false;
      try { legacyAbsent = (await scanLegacy()).plan.length === 0; } catch (_) {}
      checkTicket(started);
      forgetDeleted(marker, false);
      if (!legacyAbsent) { state.error = 'The encrypted clinical store was deleted, but readable copies appeared or could not be checked. Those copies were not removed; review older windows and connected storage separately.'; notify(); }
      if (channel) { try { channel.postMessage({ kind: 'deleted', marker: marker }); } catch (_) {} }
      return { kind: 'alloflow-clinical-deletion-receipt', version: 1, scope: plan.scope, deletedAt: marker, connectedStoreVerified: true, knownLegacyCopiesAbsent: legacyAbsent, backupsAndOtherCopiesExcluded: true };
    }
    async function reconcileDeletion() {
      return credentialAction(async function (started) {
        checkLocal(); var plan = deletionPlan, review = plan && deletionPlans.get(plan);
        if (!review || !keyActive || state.phase !== 'deletion-unverified') throw failure('PROTECTED_DELETION_REVIEW_REQUIRED', 'There is no uncertain deletion to check.');
        var head = await repository.read(); checkTicket(started);
        if (isDeletionTombstone(head.store)) return finishVerifiedDeletion(plan, head.store.deletedAt, started);
        if (JSON.stringify(head) === JSON.stringify(review.head)) {
          review.attemptedMarker = null; state.phase = 'deletion-review'; state.error = 'The reviewed encrypted store is unchanged. No deletion is currently observed; you may cancel this review or try again.'; notify(); return { reconciled: true, deleted: false };
        }
        throw failure('PROTECTED_DELETION_STATE_CHANGED', 'The connected store changed. This paused copy cannot resume saving. Keep it secure, or lock without resaving before reopening the current records.');
      });
    }
    async function deleteClinicalRecords(plan, input) {
      return credentialAction(async function (started) {
        checkDeletionAllowed(); var review = plan && deletionPlans.get(plan);
        if (!review || plan !== deletionPlan || !keyActive || state.phase !== 'deletion-review' || review.generation !== generation || review.epoch !== epoch) throw failure('PROTECTED_DELETION_REVIEW_REQUIRED', 'Prepare a current deletion review before continuing.');
        if (!input || input.phrase !== 'DELETE PROTECTED RECORDS' || input.retentionApproved !== true || input.holdsReviewed !== true || input.otherClinicalWindowsClosed !== true) throw failure('PROTECTED_DELETION_CONFIRM_REQUIRED', 'Review the scope, retention requirements, holds and other clinical windows, then type the deletion phrase.');
        if (typeof input.password !== 'string' || !input.password) throw failure('PROTECTED_PASSWORD_REQUIRED', 'Re-enter the saved-records password before deleting clinical records.');
        state.phase = 'deleting'; state.error = ''; notify();
        var commitAttempted = false, verifier = vaultModule.createRecoveryVaultController({ crypto: options.crypto, cryptoOptions: options.cryptoOptions, repository: {
          async read() { return clone(review.head); }, async compareAndSwap() { return false; }
        } });
        try {
          checkAuthRateLimit();
          try { await verifier.unlock(input.password); noteAuthResult(true); }
          catch (err) { noteAuthResult(false, err); throw err; }
          decodePlain(await verifier.readPlainStore()); checkTicket(started); checkDeletionAllowed();
          if ((await scanLegacy()).plan.length) throw failure('PROTECTED_DELETION_LEGACY_PRESENT', 'An older window created readable clinical copies after review. Those copies were preserved; cancel and review them before deletion.');
          var head = await repository.read(); checkTicket(started); checkDeletionAllowed();
          if (JSON.stringify(head) !== JSON.stringify(review.head)) { commitAttempted = true; throw failure('PROTECTED_CONFLICT', 'Protected records changed after deletion review. Recheck the connected store before continuing.'); }
          var marker = date(), next = { kind: DELETION_KIND, version: 1, deletedAt: marker };
          commitAttempted = true; review.attemptedMarker = marker;
          if (!(await repository.compareAndSwap(review.head.revision, next))) throw failure('PROTECTED_CONFLICT', 'Protected records changed before deletion could be committed. Existing work was preserved.');
          checkTicket(started);
          var confirmed = await repository.read(); checkTicket(started);
          if (!isDeletionTombstone(confirmed.store) || confirmed.store.deletedAt !== marker) throw failure('PROTECTED_DELETION_UNVERIFIED', 'The deletion could not be verified. Keep this window secure and reconnect storage before reviewing its state.');
          recordAudit('delete-records', 'verified');
          return finishVerifiedDeletion(plan, marker, started);
        } catch (error) {
          if (disposed || started !== ticket) throw aborted();
          state.phase = commitAttempted ? 'deletion-unverified' : 'deletion-review';
          state.error = commitAttempted ? 'Deletion was not verified. This copy is paused and cannot resume saving until the connected store is checked. Keep this window secure and reconnect storage.' : 'Deletion did not proceed. Saved clinical work and this review remain available.';
          notify(); throw error;
        } finally { verifier.lock(); }
      });
    }
    var detachedWindows = new Set();
    var auditEvents = [];
    var MAX_AUDIT_EVENTS = 100;
    function recordAudit(action, detail) {
      try {
        auditEvents.push({
          at: date(),
          action: String(action || 'event').slice(0, 48),
          detail: detail ? String(detail).slice(0, 64) : ''
        });
        if (auditEvents.length > MAX_AUDIT_EVENTS) auditEvents.splice(0, auditEvents.length - MAX_AUDIT_EVENTS);
      } catch (_) {}
    }
    function registerDetachedWindow(win) {
      if (!win || typeof win.close !== 'function') return;
      detachedWindows.forEach(function (w) { try { if (!w || w.closed) detachedWindows.delete(w); } catch (_) { detachedWindows.delete(w); } });
      detachedWindows.add(win);
    }
    function closeDetachedWindows() {
      detachedWindows.forEach(function (w) {
        try { if (w && !w.closed) w.close(); } catch (_) {}
      });
      detachedWindows.clear();
    }
    function lock(reason) {
      if (lockInFlight) return lockInFlight;
      lockInFlight = performLock(reason).finally(function () { lockInFlight = null; }); return lockInFlight;
    }
    async function performLock(reason) {
      if (disposed) throw aborted();
      closeDetachedWindows();
      recordAudit('lock', reason || 'manual');
      // A deletion review is already staging the real editors. Let that save
      // settle before locking; cancelling it mid-flush could strand its draft.
      if (credentialBusy && state.phase === 'locking' && credentialCompletion) await credentialCompletion;
      if (disposed) throw aborted();
      ticket++; var lockTicket = ticket;
      discardDeletionReview();
      if (channel && reason !== 'other-window') { try { channel.postMessage({ kind: 'lock' }); } catch (_) {} }
      if (!keyActive) { controller.lock(); epoch++; recoveryCode = ''; verifiedBackup = null; staging = false; stagedStore = null; pendingSeed = null; initialized = false; await init(); return status(); }
      if (state.phase === 'locking') return queue.then(status, status);
      if (state.phase !== 'ready') {
        cancelTimer();
        controller.lock(); keyActive = false; generation++; epoch++; maps.clear(); dirty.clear(); stamps.clear(); sessions.clear(); transfers.clear(); flushers.clear(); setupMeta = null; recoveryCode = ''; verifiedBackup = null;
        staging = false; stagedStore = null; pendingSeed = null; initialized = false; await init(); return status();
      }
      state.phase = 'locking'; epoch++; notify();
      try {
        await stage(reason || 'manual', true);
        checkTicket(lockTicket);
        if (disposed) throw aborted();
        await flush();
        checkTicket(lockTicket);
        if (disposed) throw aborted();
        controller.lock(); keyActive = false; generation++; sessions.clear(); maps.clear(); transfers.clear(); flushers.clear(); setupMeta = null; recoveryCode = ''; verifiedBackup = null;
        state.phase = 'locked'; state.error = ''; notify(); return status();
      } catch (error) {
        if (disposed) throw aborted();
        if (deletedMarker && !keyActive) return status();
        state.phase = 'ready'; state.error = error && error.code === 'PROTECTED_UNSAVED_SESSION' ? error.message : 'Protected work could not be saved, so this window remains unlocked. Keep it open and retry.';
        idleSuspended = true; notify(); throw failure((error && error.code) || 'PROTECTED_LOCK_SAVE_FAILED', state.error);
      }
    }
    function checkBackupEnvelope(backup) {
      var generic = backup && backup.vaultBackup, vault = generic && generic.vault;
      if (!backup || typeof backup !== 'object' || Array.isArray(backup) || backup.kind !== BACKUP_KIND || backup.version !== 1
        || !generic || typeof generic !== 'object' || Array.isArray(generic) || generic.kind !== vaultModule.BACKUP_KIND || generic.version !== vaultModule.BACKUP_VERSION
        || !vaultModule.isVaultStore(vault) || !Array.isArray(vault.records) || !vault.records.length || vault.records.length > FEATURES.length + 1) throw failure('PROTECTED_BACKUP_INVALID', 'Choose an encrypted protected-records backup.');
      var ids = new Set();
      vault.records.forEach(function (record) {
        if (!record || typeof record !== 'object' || Array.isArray(record) || !FEATURES.concat(META).includes(record.id) || ids.has(record.id)) throw failure('PROTECTED_BACKUP_INVALID', 'The backup contains unsupported or repeated protected record types.');
        ids.add(record.id);
      });
      if (!ids.has(META)) throw failure('PROTECTED_BACKUP_INVALID', 'The protected-records setup information is missing from this backup.');
    }
    function captureBackup(backup) {
      checkBackupEnvelope(backup);
      var captured;
      try { captured = clone(backup); } catch (_) { throw failure('PROTECTED_BACKUP_INVALID', 'Choose an encrypted protected-records backup.'); }
      checkBackupEnvelope(captured); return captured;
    }
    async function verifyBackup(backup, secret, useRecovery) {
      checkBackupEnvelope(backup);
      var memory = null, rev = 0;
      var verifier = vaultModule.createRecoveryVaultController({ crypto: options.crypto, cryptoOptions: options.cryptoOptions, repository: {
        async read() { return { revision: rev, store: clone(memory) }; },
        async compareAndSwap(expected, next) { if (expected !== rev) return false; memory = clone(next); rev++; return true; }
      } });
      try { await verifier.importEncryptedBackup(backup.vaultBackup, secret, { useRecoveryKey: useRecovery === true, newPassword: secret, replace: true }); return decodePlain(await verifier.readPlainStore()); }
      finally { verifier.lock(); memory = null; }
    }
    async function backup() {
      var backupTicket = ticket, backupEpoch = epoch;
      checkLocal();
      if (keyActive && state.phase === 'ready') { await stage('backup', false); await flush(); }
      checkLocal(); checkTicket(backupTicket); if (epoch !== backupEpoch) throw aborted();
      var out = { kind: BACKUP_KIND, version: 1, exportedAt: date(), vaultBackup: await controller.exportEncryptedBackup() };
      checkLocal(); checkTicket(backupTicket); if (epoch !== backupEpoch) throw aborted();
      if (state.phase === 'setup') {
        if (!recoveryCode) throw failure('PROTECTED_RECOVERY_REQUIRED', 'Create a new recovery key to finish setup.');
        var verified = await verifyBackup(out, recoveryCode, true);
        checkLocal(); checkTicket(backupTicket); if (epoch !== backupEpoch) throw aborted();
        FEATURES.forEach(function (f) { if (JSON.stringify(verified.maps.get(f)) !== JSON.stringify(maps.get(f))) throw failure('PROTECTED_BACKUP_INVALID', 'Backup verification failed. Existing records were preserved.'); });
        verifiedBackup = JSON.stringify(out.vaultBackup.vault);
      }
      recordAudit('export-backup', state.phase);
      return out;
    }
    async function finishSetup(input) {
      return credentialAction(async function (started) {
      if (state.phase !== 'setup' || !keyActive || !recoveryCode || !input || input.backupSaved !== true || !controller.confirmRecoveryCode(recoveryCode, input.recoveryInput)) throw failure('PROTECTED_RECOVERY_CONFIRM_REQUIRED', 'Save the encrypted backup and confirm your recovery key before continuing.');
      var current = await controller.exportEncryptedBackup();
      checkTicket(started);
      if (!verifiedBackup || JSON.stringify(current.vault) !== verifiedBackup) throw failure('PROTECTED_BACKUP_REQUIRED', 'Download and verify a current encrypted backup first.');
      function originalValue(p) { return maps.get(p.feature)[p.storedKey || p.key]; }
      function verifySource(source, values) {
        Object.keys(values).forEach(function (k) {
          if (!FEATURES.some(function (f) { return matches(f, k); }) || values[k] == null) return;
          var p = setupMeta.migrationPlan.find(function (entry) { return entry.source === source && entry.key === k; });
          if (!p || values[k] !== originalValue(p)) throw failure('PROTECTED_LEGACY_CONFLICT', 'An older window changed a clinical record. Close older windows and preserve their work before trying migration again.');
        });
      }
      function browserValues(store) { var values = Object.create(null); if (store) { try { for (var i = 0; i < store.length; i++) { var k = store.key(i); if (typeof k === 'string') values[k] = store.getItem(k); } } catch (_) {} } return values; }
      verifySource('local', browserValues(local)); verifySource('session', browserValues(sessionLocal));
      if (options.legacyMirror) verifySource('prefs', await options.legacyMirror.read() || {});
      checkTicket(started);
      if (staging) {
        // Setup is staged only in memory until a verified backup and offline
        // recovery key have been acknowledged. Cancel leaves legacy work alone.
        var head = await repository.read(), copy = isDeletionTombstone(head.store) ? null : clone(head.store);
        checkTicket(started);
        if (copy) delete copy.revision;
        if (copy && JSON.stringify(copy) !== JSON.stringify(stagedStore)) throw failure('PROTECTED_CONFLICT', 'Another window changed protected storage. Existing records were preserved.');
        if (!copy && !(await repository.compareAndSwap(setupBaseRevision, stagedStore))) throw failure('PROTECTED_CONFLICT', 'Protected storage changed before setup could be saved. Existing records were preserved.');
        checkTicket(started);
        staging = false; stagedStore = null; setupBaseDeletedMarker = null;
      }
      // Remove only exact verified originals. A cleanup failure keeps setup
      // incomplete and the verified encrypted copy available for recovery.
      if (options.legacyMirror) {
        var cleaned = false;
        for (var attempt = 0; attempt < 5 && !cleaned; attempt++) {
          var mirrored = await options.legacyMirror.read(); checkTicket(started); verifySource('prefs', mirrored || {});
          var nextMirror = clone(mirrored || {}), removed = false;
          setupMeta.migrationPlan.filter(function (p) { return p.source === 'prefs'; }).forEach(function (p) { if (own(nextMirror, p.key)) { delete nextMirror[p.key]; removed = true; } });
          if (!removed) { cleaned = true; break; }
          await repository.read(); checkTicket(started);
          cleaned = await options.legacyMirror.compareAndSwap(mirrored, nextMirror); checkTicket(started);
        }
        if (!cleaned) throw failure('PROTECTED_LEGACY_CONFLICT', 'The preferences backup changed during migration. Existing records were preserved; close older windows and retry.');
      }
      for (var p of setupMeta.migrationPlan) {
        if (p.source === 'prefs') continue;
        await repository.read(); checkTicket(started);
        var store = p.source === 'local' ? local : sessionLocal;
        if (!store) throw failure('PROTECTED_LEGACY_UNAVAILABLE', 'Original browser storage is unavailable. Existing records were preserved.');
        var present = store.getItem(p.key);
        if (present != null && present !== originalValue(p)) throw failure('PROTECTED_LEGACY_CONFLICT', 'An older window changed a clinical record. Its readable copy was preserved.');
        if (present != null) { store.removeItem(p.key); if (store.getItem(p.key) != null) throw failure('PROTECTED_CLEANUP_FAILED', 'A readable browser copy could not be removed. Setup remains incomplete.'); }
      }
      verifySource('local', browserValues(local)); verifySource('session', browserValues(sessionLocal));
      if (options.legacyMirror) verifySource('prefs', await options.legacyMirror.read() || {});
      checkTicket(started);
      var completed = Object.assign({}, setupMeta, { ready: true, migrationPlan: [] });
      await write(META, completed); checkTicket(started); setupMeta = completed; recoveryCode = ''; verifiedBackup = null; state.phase = 'ready'; state.error = ''; notify(); return status();
      });
    }
    async function recover(code, password) {
      return credentialAction(async function (started) {
        checkLocal(); checkAuthRateLimit(); checkPassword(password); await init();
        if (state.phase !== 'locked') throw failure('PROTECTED_LOCK_REQUIRED', 'Save and lock the current workspace before recovering another copy.');
        try { await controller.recoverWithKey(code, password); noteAuthResult(true); }
        catch (err) { noteAuthResult(false, err); throw err; }
        await hydrate(started); recoveryCode = ''; verifiedBackup = null; recordAudit('recover', 'recovery-key'); return status();
      });
    }
    async function restore(backupValue, secret, recovery, newPassword) {
      return credentialAction(async function (started) {
        checkLocal();
        if (keyActive || staging) throw failure('PROTECTED_RESTORE_WOULD_REPLACE', 'Save and lock the current protected work before restoring a backup into an empty store.');
        // Keep verification and import tied to the same detached input and the
        // same destination generation, including a reviewed deletion marker.
        var captured = captureBackup(backupValue);
        await init(); var h = await repository.read();
        if ((h.store != null && !isDeletionTombstone(h.store)) || (await scanLegacy()).plan.length) throw failure('PROTECTED_RESTORE_WOULD_REPLACE', 'Restore into a clean browser profile to preserve this device\'s existing records.');
        restoreTarget = clone(h); var importAttempted = false;
        try {
          checkAuthRateLimit();
          try { await verifyBackup(captured, secret, recovery); noteAuthResult(true); }
          catch (verifyErr) { noteAuthResult(false, verifyErr); throw verifyErr; }
          if (recovery) checkPassword(newPassword);
          importAttempted = true;
          await controller.importEncryptedBackup(captured.vaultBackup, secret, { useRecoveryKey: recovery === true, newPassword: newPassword, replace: false });
          restoreTarget = null;
          await hydrate(started);
        } catch (error) {
          if (importAttempted || (error && error.code === 'PROTECTED_CONFLICT')) {
            controller.lock(); keyActive = false; restoreTarget = null; initialized = false;
            // A successful import may lose its acknowledgement or its next read.
            // Inspect the durable result without repeating the write; keep the
            // original failure if that inspection is unavailable as well.
            try { await init(); }
            catch (_) {
              initialized = false; state.phase = 'loading';
              state.error = 'The restore outcome could not be checked. Reconnect storage and recheck before opening records or retrying restore.'; notify();
            }
            checkTicket(started);
          }
          throw error;
        } finally { restoreTarget = null; }
        recoveryCode = ''; verifiedBackup = null; recordAudit('restore', recovery ? 'recovery-key' : 'password'); return status();
      });
    }
    function isIdleExpired() {
      return ['ready', 'deletion-review', 'deletion-unverified'].includes(state.phase)
        && !idleSuspended && state.idleMinutes > 0
        && safeNow() - lastActivity >= state.idleMinutes * 60000;
    }
    function touch() {
      if (isIdleExpired()) { lock('idle').catch(function () {}); return; }
      lastActivity = safeNow();
    }
    function dispose() {
      disposed = true; ticket++; cancelTimer(); if (idleTimer) clearInterval(idleTimer);
      closeDetachedWindows();
      lifecycleListeners.forEach(function (entry) { try { entry[0].removeEventListener(entry[1], entry[2]); } catch (_) {} }); lifecycleListeners = [];
      if (channel) { try { channel.close(); } catch (_) {} } channel = null;
      controller.lock(); keyActive = false; generation++; epoch++; maps.clear(); stamps.clear(); dirty.clear(); sessions.clear(); transfers.clear(); setupMeta = null; recoveryCode = ''; stagedStore = null; pendingSeed = null; staging = false; setupBaseDeletedMarker = null; listeners.clear(); flushers.clear(); discardDeletionReview();
    }
    if (options.lifecycle !== false && root.addEventListener) {
      function listen(name, fn, target) {
        var tgt = target || root;
        if (!tgt || typeof tgt.addEventListener !== 'function') return;
        tgt.addEventListener(name, fn, { passive: name !== 'beforeunload' });
        lifecycleListeners.push([tgt, name, fn]);
      }
      ['pointerdown', 'keydown', 'focus'].forEach(function (name) { listen(name, touch); });
      if (root.document && typeof root.document.addEventListener === 'function') {
        listen('visibilitychange', function () {
          if (root.document.visibilityState === 'visible' && isIdleExpired()) lock('idle').catch(function () {});
        }, root.document);
      }
      listen('beforeunload', function (e) { if (keyActive && (dirty.size || flushers.size)) { e.preventDefault(); e.returnValue = ''; } });
      listen('pagehide', function () { closeDetachedWindows(); });
      if (typeof root.BroadcastChannel === 'function') {
        try {
          channel = new root.BroadcastChannel('alloflow-protected-clinical-records-v1');
          channel.onmessage = function (event) {
            if (event && event.data && event.data.kind === 'lock') lock('other-window').catch(function () {});
            if (event && event.data && event.data.kind === 'deleted') verifyDeletedMessage(event.data.marker).catch(function () {});
          };
        } catch (_) { channel = null; }
      }
      idleTimer = setInterval(function () { if (isIdleExpired()) lock('idle').catch(function () {}); }, 15000);
    }
    return { init: init, setup: setup, unlock: unlock, renewRecovery: renewRecovery, finishSetup: finishSetup, recover: recover, restore: restore,
      getSession: getSession, isSession: isSession, getStatus: status, subscribe: function (fn) { listeners.add(fn); return function () { listeners.delete(fn); }; },
      flush: flush, lock: lock, exportBackup: backup, touch: touch, dispose: dispose, checkLocal: checkLocal,
      registerDetachedWindow: registerDetachedWindow, closeDetachedWindows: closeDetachedWindows,
      recordAuditEvent: recordAudit, getAuditLog: function () { return auditEvents.map(function (e) { return Object.assign({}, e); }); },
      prepareDeletion: prepareDeletion, cancelDeletion: cancelDeletion, deleteClinicalRecords: deleteClinicalRecords, reconcileDeletion: reconcileDeletion,
      attachView: function () { viewCount++; state.activeViews = viewCount; notify(); return function () { viewCount = Math.max(0, viewCount - 1); state.activeViews = viewCount; notify(); }; } };
  }

  var defaultPromise = null, defaultService = null;
  function safeBrowserStorage(name) { try { return root[name] || null; } catch (_) { return null; } }
  function readBackupText(file) {
    if (file && typeof file.text === 'function') return file.text();
    return new Promise(function (resolve, reject) {
      if (typeof root.FileReader !== 'function') { reject(failure('PROTECTED_BACKUP_INVALID', 'This browser cannot read the selected backup file.')); return; }
      var reader = new root.FileReader();
      reader.onerror = function () { reject(failure('PROTECTED_BACKUP_INVALID', 'Could not read the selected backup file.')); };
      reader.onabort = function () { reject(aborted()); };
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.readAsText(file);
    });
  }
  function ensure() {
    if (!defaultPromise) defaultPromise = Promise.resolve().then(async function () {
      if (typeof root.__alloLoadSensitiveWorkspaceStack !== 'function') throw failure('PROTECTED_DEPENDENCIES_MISSING', 'Protected storage is still loading. Reload the application and try again.');
      var stack = await root.__alloLoadSensitiveWorkspaceStack();
      await stack.storage.ready();
      var repo = createDurableRepository(stack.storage, stack.integration);
      var svc = createService({ repository: repo, vaultModule: stack.vault, crypto: stack.crypto,
        localStorage: safeBrowserStorage('localStorage'), sessionStorage: safeBrowserStorage('sessionStorage'), legacyMirror: createLegacyMirror(stack.storage),
        getContext: function () { return typeof root.__alloSensitiveWorkspaceContext === 'function' ? root.__alloSensitiveWorkspaceContext() : { learner: true }; },
        getPolicy: function () { return own(root, 'ALLOFLOW_SENSITIVE_WORKSPACE_POLICY') ? (root.ALLOFLOW_SENSITIVE_WORKSPACE_POLICY === undefined ? null : root.ALLOFLOW_SENSITIVE_WORKSPACE_POLICY) : undefined; },
        getRetentionPolicy: function () { return own(root, 'ALLOFLOW_SENSITIVE_RECORD_RETENTION_POLICY') ? (root.ALLOFLOW_SENSITIVE_RECORD_RETENTION_POLICY === undefined ? null : root.ALLOFLOW_SENSITIVE_RECORD_RETENTION_POLICY) : undefined; } });
      try {
        await svc.init();
      } catch (initErr) {
        try { svc.dispose(); } catch (_) {}
        throw initErr;
      }
      defaultService = svc;
      return defaultService;
    }).catch(function (e) { defaultPromise = null; throw e; });
    return defaultPromise;
  }
  function downloadJSON(value) {
    if (!root.URL || typeof root.URL.createObjectURL !== 'function' || !root.document || typeof root.document.createElement !== 'function') return;
    var url = root.URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json;charset=utf-8' }));
    try {
      var a = root.document.createElement('a');
      a.href = url; a.rel = 'noopener';
      a.download = 'CONFIDENTIAL-alloflow-protected-records-' + new Date().toISOString().slice(0, 10) + '.json';
      if (a.style) a.style.display = 'none';
      if (root.document.body && typeof root.document.body.appendChild === 'function') {
        root.document.body.appendChild(a);
        try { a.click(); } finally { if (a.parentNode) a.parentNode.removeChild(a); }
      } else {
        a.click();
      }
    }
    finally { setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, 5000); }
  }

  // Some launchers mount after a viewport-height app. Only the setup surface
  // needs a dialog. The unlocked tool owns its own focus and close behavior.
  function SetupDialog(props) {
    var React = props.React;
    var frame = React.useRef(null);
    var useTrap = React.useRef(root.__alloHooks && root.__alloHooks.useFocusTrap).current;
    if (useTrap) useTrap(frame, true, props.onBack);
    React.useEffect(function () {
      var panel = frame.current;
      if (!panel) return;
      var heading = panel.querySelector('h2');
      if (heading) heading.focus({ preventScroll: true });
      panel.scrollTop = 0;
    }, []);
    function standaloneKeys(event) {
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.preventDefault();
        props.onBack();
      } else if (event.key === 'Tab') {
        var panel = frame.current;
        var targets = Array.from(panel.querySelectorAll(':is(button,input,select,summary,a[href]):not([disabled])'))
          .filter(function (node) { return !node.closest('[hidden],[inert]') && (!node.closest('details:not([open])') || node.tagName === 'SUMMARY'); });
        var i = targets.indexOf(event.target);
        if (i < 0 || (event.shiftKey ? i === 0 : i === targets.length - 1)) {
          event.preventDefault();
          (targets[event.shiftKey ? targets.length - 1 : 0] || panel).focus();
        }
      }
    }
    return React.createElement('div', {
      ref: frame, role: 'dialog', 'aria-modal': true, 'aria-label': props.title + ' record protection',
      'data-sw-setup-dialog': true, tabIndex: -1, onKeyDown: useTrap ? undefined : standaloneKeys,
      style: { position: 'fixed', inset: 0, zIndex: 9998, overflowY: 'auto', overscrollBehavior: 'contain',
        padding: '0 12px', background: 'rgba(15,23,42,.64)', overflowWrap: 'anywhere', lineHeight: 1.5 }
    }, props.children);
  }

  function Boundary(props) {
    props = props || {};
    var React = props.React || root.React;
    if (!React || typeof React.createElement !== 'function') return null;
    var h = React.createElement;
    var feature = props.feature; checkFeature(feature);
    var serviceState = React.useState(null), service = serviceState[0], setService = serviceState[1];
    var statusState = React.useState({ phase: 'loading' }), status = statusState[0], setStatus = statusState[1];
    var errorState = React.useState(''), error = errorState[0], setError = errorState[1];
    var busyState = React.useState(false), busy = busyState[0], setBusy = busyState[1];
    var formState = React.useState({ password: '', confirm: '', recovery: '', saved: false, idle: 15, recover: false, backupSecret: '', restoreRecovery: false, restoreNewPassword: '', deletePassword: '', deletePhrase: '', retentionApproved: false, holdsReviewed: false, otherClinicalWindowsClosed: false }), form = formState[0], setForm = formState[1];
    var live = React.useRef(true), childRef = React.useRef(null), lockStatusRef = React.useRef(null), sessionRef = React.useRef(null), renderedChildRef = React.useRef(null);
    var actionOwnerRef = React.useRef({ source: props.service }), actionRef = React.useRef(null), resolvedServiceRef = React.useRef(null);
    // Invalidate pending UI work as soon as a different owner is rendered,
    // including the interval before its asynchronous initialization finishes.
    if (actionOwnerRef.current.source !== props.service) actionOwnerRef.current = { source: props.service };
    if (!resolvedServiceRef.current || resolvedServiceRef.current.owner !== actionOwnerRef.current) { service = null; status = { phase: 'loading' }; }
    var credentialContextRef = React.useRef(null);
    var deletionPanelRef = React.useRef(null), deletionTriggerRef = React.useRef(null), deletionPreviousPhase = React.useRef('loading'), deletionReturnFocusPending = React.useRef(false);
    function clearCredentials(f) { return Object.assign({}, f, { password: '', confirm: '', recovery: '', backupSecret: '', restoreNewPassword: '', deletePassword: '', deletePhrase: '', retentionApproved: false, holdsReviewed: false, otherClinicalWindowsClosed: false }); }
    function publishStatus(owner, value) {
      var previous = credentialContextRef.current;
      // Other clinical views and lifecycle events share this service. Never
      // repopulate credentials from an earlier unlock/recovery context.
      if (!previous || previous.owner !== owner || previous.phase !== value.phase || previous.epoch !== value.epoch || previous.recovery !== value.setupRecoveryCode) setForm(clearCredentials);
      if (previous && previous.phase !== value.phase) {
        var phaseMsgs = {
          ready: 'Protected records unlocked. Encrypted storage active.',
          locked: 'Protected records locked.',
          locking: 'Saving protected records before locking.',
          setup: 'Protected workspace created. Save your recovery key and encrypted backup.',
          'deletion-review': 'Clinical record deletion review opened.',
          deleting: 'Deleting and verifying protected clinical records.',
          'deletion-unverified': 'Clinical deletion status is not verified.'
        };
        if (own(phaseMsgs, value.phase)) _announceSensitiveWorkspaceStatus(phaseMsgs[value.phase]);
      }
      credentialContextRef.current = { owner: owner, phase: value.phase, epoch: value.epoch, recovery: value.setupRecoveryCode };
      setStatus(value);
    }
    React.useEffect(function () {
      live.current = true; var stop, observing = true, owner = actionOwnerRef.current;
      actionRef.current = null; setBusy(false); setError('');
      (props.service ? Promise.resolve(props.service) : ensure()).then(async function (s) { await s.init(); if (!observing || actionOwnerRef.current !== owner) return; resolvedServiceRef.current = { owner: owner, service: s }; setService(s); publishStatus(s, s.getStatus()); stop = s.subscribe(function (value) { if (observing && actionOwnerRef.current === owner) publishStatus(s, value); }); }).catch(function () { if (observing && actionOwnerRef.current === owner) setError('Protected storage could not load. Existing records have not been opened. Reload to retry.'); });
      return function () { observing = false; live.current = false; if (actionOwnerRef.current === owner) actionOwnerRef.current = { source: props.service }; if (stop) stop(); };
    }, [props.service]);
    React.useEffect(function () {
      var child = childRef.current, locking = status.phase === 'locking';
      if (child) {
        if (locking && root.document && child.contains(root.document.activeElement) && lockStatusRef.current) lockStatusRef.current.focus();
        child.inert = locking;
      }
    }, [status.phase]);
    React.useEffect(function () {
      if (['deletion-review', 'deletion-unverified'].includes(status.phase) && status.phase !== deletionPreviousPhase.current && deletionPanelRef.current) { var heading = deletionPanelRef.current.querySelector('h2'); if (heading) heading.focus(); }
      if (status.phase === 'ready' && deletionPreviousPhase.current === 'deletion-review') deletionReturnFocusPending.current = true;
      if (status.phase !== 'ready') deletionReturnFocusPending.current = false;
      if (deletionReturnFocusPending.current && !busy && deletionTriggerRef.current && !deletionTriggerRef.current.disabled) {
        deletionTriggerRef.current.focus(); deletionReturnFocusPending.current = false;
      }
      deletionPreviousPhase.current = status.phase;
    }, [status.phase, busy]);
    React.useEffect(function () { return service && service.attachView ? service.attachView() : undefined; }, [service]);
    async function act(fn) {
      if (busy || !service || !resolvedServiceRef.current || resolvedServiceRef.current.owner !== actionOwnerRef.current || resolvedServiceRef.current.service !== service || (actionRef.current && actionRef.current.owner === actionOwnerRef.current)) return;
      var action = { owner: actionOwnerRef.current }, context = service.getStatus(); actionRef.current = action; setBusy(true); setError('');
      function currentView() { return live.current && actionOwnerRef.current === action.owner && actionRef.current === action; }
      function assertView() { if (!currentView()) throw aborted(); }
      function assertContext() {
        assertView(); var latest = service.getStatus();
        if (latest.epoch !== context.epoch || latest.phase !== context.phase || latest.setupRecoveryCode !== context.setupRecoveryCode) throw aborted();
      }
      try { await fn(assertContext, assertView); if (currentView()) setForm(clearCredentials); }
      catch (e) { if (currentView() && (!e || e.name !== 'AbortError')) setError(e && /^PROTECTED_|^VAULT_/.test(e.code || '') ? e.message : 'The protected operation could not finish. Existing work was preserved.'); }
      finally { if (currentView()) { actionRef.current = null; setBusy(false); } }
    }
    function field(name, label, type) { return h('label', { style: { display: 'block', margin: '12px 0' } }, label,
      h('input', { type: type || 'password', value: form[name], autoComplete: 'off', disabled: busy, onChange: function (e) { var value = e.target.value; setForm(function (f) { var n = Object.assign({}, f); n[name] = value; return n; }); }, style: { boxSizing: 'border-box', display: 'block', width: '100%', maxWidth: '100%', fontSize: 16, padding: 10, border: '1px solid #64748b', borderRadius: 6 } })); }
    function button(label, fn, disabled, ref, key) { return h('button', { key: key, type: 'button', ref: ref, disabled: busy || disabled, onClick: fn, style: { boxSizing: 'border-box', minHeight: 44, maxWidth: '100%', whiteSpace: 'normal', textAlign: 'left', padding: '10px 14px', margin: '8px 8px 8px 0', background: '#1e40af', color: '#fff', border: '1px solid #1e3a8a', borderRadius: 6, fontSize: 16, cursor: 'pointer' } }, label); }
    var titleMap = {
      'behavior-lens': 'BehaviorLens',
      'dynamic-assessment': 'Dynamic Assessment',
      'report-writer': 'Report Writer',
      'educator-evaluation': 'Educator Evaluation',
      'sped-timelines': 'SPED Timelines',
      'mtss-triage': 'MTSS Triage',
      'meeting-docs': 'Meeting Documentation'
    };
    var title = own(titleMap, feature) ? titleMap[feature] : feature;
    var warning = error || status.error;
    if (service && status.phase === 'deletion-unverified') return h('section', { ref: deletionPanelRef, 'data-sensitive-workspace': 'true', 'aria-label': __alloT("sensitive_workspace.a11y_unverified_clinical_deletion", 'Unverified clinical deletion'), style: { maxWidth: 760, margin: '24px auto', padding: 24, color: '#0f172a', background: '#fff', border: '2px solid #991b1b', borderRadius: 12 } },
      h('h2', { tabIndex: -1 }, 'Deletion status is not verified'),
      h('p', null, 'This paused copy cannot resume saving until connected storage is checked. A deletion may already have committed. Keep this window secure; it will not automatically put the paused records back.'),
      warning ? h('p', { role: 'alert', style: { color: '#991b1b' } }, warning) : null,
      button('Recheck connected storage', function () { act(function () { return service.reconcileDeletion(); }); }),
      button('Lock without resaving the paused copy', function () { act(function () { return service.lock('unverified-deletion-lock'); }); }));
    if (service && ['deletion-review', 'deleting'].includes(status.phase) && status.deletionReview) {
      var deletion = status.deletionReview;
      function deletionAck(name, text) { return h('label', { style: { display: 'flex', alignItems: 'flex-start', gap: 10, minHeight: 44, margin: '8px 0' } }, h('input', { type: 'checkbox', checked: form[name], disabled: busy || status.phase === 'deleting', onChange: function (e) { var checked = e.target.checked; setForm(function (f) { var next = Object.assign({}, f); next[name] = checked; return next; }); } }), ' ', text); }
      return h('section', { ref: deletionPanelRef, 'data-sensitive-workspace': 'true', 'aria-label': __alloT("sensitive_workspace.a11y_review_protected_clinical_record_deletion", 'Review protected clinical record deletion'), style: { maxWidth: 760, margin: '24px auto', padding: 24, color: '#0f172a', background: '#fff', border: '2px solid #991b1b', borderRadius: 12 } },
        h('h2', { tabIndex: -1 }, 'Review deletion of all protected clinical records'),
        h('p', null, 'This removes every saved BehaviorLens, Dynamic Assessment, Report Writer, Educator Evaluation, SPED Timelines, and MTSS Triage record in this device’s currently connected encrypted clinical store, including preserved older copies and pending transfers. This does not select an individual student.'),
        h('ul', null, deletion.features.map(function (item) { return h('li', { key: item.feature }, item.feature + ': ' + item.storedKeys + ' stored entries; ' + item.preservedCopies + ' preserved older copies.'); })),
        h('p', null, 'Pending protected transfers: ' + deletion.pendingTransfers + '. Stored-entry counts are not counts of students or cases.'),
        h('p', null, 'Backups, exports, other tools, older application windows, remote services and provider copies are excluded. These acknowledgments record your review; they do not verify district approval. Other clinical windows must be closed.'),
        deletionAck('retentionApproved', 'I reviewed the applicable retention schedule and am authorized to delete these records.'),
        deletionAck('holdsReviewed', 'I checked that these records have no preservation or legal hold.'),
        deletionAck('otherClinicalWindowsClosed', 'I closed every other clinical-tool window using this device store.'),
        field('deletePhrase', 'Type DELETE PROTECTED RECORDS to confirm the scope', 'text'),
        field('deletePassword', 'Re-enter the saved-records password'),
        warning ? h('p', { role: 'alert', style: { color: '#991b1b' } }, warning) : null,
        button(status.phase === 'deleting' ? 'Deleting and verifying…' : 'Delete this device’s protected clinical records', function () { act(async function () { var input = { phrase: form.deletePhrase, password: form.deletePassword, retentionApproved: form.retentionApproved, holdsReviewed: form.holdsReviewed, otherClinicalWindowsClosed: form.otherClinicalWindowsClosed }; setForm(function (f) { return Object.assign({}, f, { deletePassword: '' }); }); await service.deleteClinicalRecords(deletion, input); }); }, status.phase === 'deleting'),
        button('Cancel deletion and return to records', function () { act(function () { return service.cancelDeletion(); }); }, status.phase === 'deleting'),
        button('Lock records without deleting', function () { act(function () { return service.lock('deletion-review-close'); }); }, status.phase === 'deleting'));
    }
    if (service && ['ready', 'locking'].includes(status.phase)) {
      var protectedSession;
      try { protectedSession = status.phase === 'ready' ? service.getSession(feature) : sessionRef.current; }
      catch (_) { protectedSession = null; }
      if (protectedSession) sessionRef.current = protectedSession;
      if (protectedSession && protectedSession.feature === feature) {
        if (status.phase === 'ready') renderedChildRef.current = typeof props.children === 'function' ? props.children(protectedSession) : props.children;
        return h('section', { 'data-sensitive-workspace': 'true', 'aria-label': title + ' protected workspace' },
        h('div', { style: { padding: 12, borderBottom: '1px solid #64748b', background: '#eff6ff', color: '#0f172a' } },
          h('strong', null, 'Protected records'), ' — saved with encryption on this device. ',
          status.pending ? h('span', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, 'Saving… ') : h('span', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, 'Encrypted storage active. '),
          button('Encrypted saved-records backup', function () { act(async function (assertContext) { var value = await service.exportBackup(); assertContext(); downloadJSON(value); _announceSensitiveWorkspaceStatus('Encrypted saved-records backup downloaded.'); }); }, status.phase === 'locking'),
          button(status.phase === 'locking' ? 'Saving before locking…' : 'Lock records', function () { act(function () { return service.lock('manual'); }); }, status.phase === 'locking'),
          typeof service.prepareDeletion === 'function' ? button('Review clinical-record deletion', function () { act(function () { return service.prepareDeletion(); }); }, status.phase === 'locking', deletionTriggerRef) : null,
          warning ? h('p', { role: 'alert', style: { color: '#991b1b' } }, warning) : null,
          status.phase === 'ready' && protectedSession.getPreservedCopies().length ? h('details', null, h('summary', null, 'Preserved older browser copies'),
            h('p', null, 'When browser stores differed, the current local copy was kept for this tool. Each other version remains encrypted and can be retrieved here. Downloaded copies are readable; use an approved location.'),
            protectedSession.getPreservedCopies().map(function (p, i) { return button('Retrieve preserved copy ' + (i + 1) + ' (' + p.source + ')', function () { act(function () { downloadJSON(protectedSession.exportPreservedCopy(p.storedKey)); _announceSensitiveWorkspaceStatus('Preserved copy ' + (i + 1) + ' downloaded.'); }); }, false, undefined, p.storedKey || ('preserved-' + i)); })) : null),
        status.phase === 'locking' ? h('p', { ref: lockStatusRef, role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', tabIndex: -1 }, 'Saving protected records before locking…') : null,
        h('div', { ref: childRef, 'aria-busy': status.phase === 'locking', hidden: status.phase === 'locking', 'aria-hidden': status.phase === 'locking' ? true : undefined }, renderedChildRef.current));
      }
    }
    var modal = props.setupDialog === true && typeof props.onClose === 'function';
    function back() {
      if (busy) return;
      // While initialization is pending there is no attached record session.
      if (modal && !service) { props.onClose(); return; }
      act(async function (_assertContext, assertView) {
        if (service) await service.lock('setup-close');
        assertView();
        props.onClose();
      });
    }
    var backButton = props.onClose ? button('Back to ordinary tools', back) : null;
    var practiceDoor = props.practiceDoor && typeof props.practiceDoor.onOpen === 'function' && (status.phase === 'new' || status.phase === 'setup' || status.phase === 'locked')
      ? h('div', { 'data-sw-practice-door': true, style: { margin: '16px 0', padding: 14, borderRadius: 10, border: '1px solid #818cf8', background: '#eef2ff' } },
          h('h3', { style: { margin: '0 0 6px 0', fontWeight: 750 } }, props.practiceDoor.title || ''),
          h('p', { style: { margin: '0 0 10px 0' } }, props.practiceDoor.description || ''),
          button(props.practiceDoor.buttonLabel || 'Open', function () { props.practiceDoor.onOpen(); }))
      : null;
    var heading = h('h2', modal ? { tabIndex: -1, style: { flex: '1 1 19rem', fontWeight: 780, fontSize: '1.2rem' } } : null, title + ': protect student records');
    var setup = h('section', { 'data-sensitive-workspace': 'true', 'aria-label': title + ' record protection', style: { boxSizing: 'border-box', width: '100%', maxWidth: 'min(760px, 100%)', margin: '24px auto', padding: 16, color: '#0f172a', background: '#fff', border: '1px solid #64748b', borderRadius: 12, overflowX: 'hidden' } },
      modal ? h('div', { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 } }, heading, backButton) : heading,
      h('p', null, 'Ordinary teaching tools and student activities do not need this password. Real clinical records use a separate encrypted workspace.'),
      modal && status.phase === 'new' ? practiceDoor : null,
      h('details', { open: !modal }, h('summary', { style: modal ? { minHeight: 44, padding: '10px 0', cursor: 'pointer', color: '#1e40af' } : undefined }, 'View a synthetic example'),
        h('p', null, feature === 'behavior-lens' ? 'Example learner: Student A. Observation: requested a break after a difficult task. Support: offer a short break and a visual first/then cue.'
          : feature === 'dynamic-assessment' ? 'Example learner: Student A. Baseline: 2 of 5 items. With a model and a visual cue: 4 of 5. Next step: fade the model and check independent use.'
          : feature === 'educator-evaluation' ? 'Example educator observation: Lesson included explicit learning goals and two visual checks for understanding. This example contains no real staff or student information.'
          : feature === 'sped-timelines' ? 'Example timeline: Synthetic referral date logged with 60-day evaluation checkpoint tracked. This example contains no real student information.'
          : feature === 'mtss-triage' ? 'Example tier summary: Student A received Tier 2 small-group fluency practice for 4 weeks and showed steady progress. This example contains no real student information.'
          : feature === 'meeting-docs' ? 'Example meeting record: Team reviewed Student A reading progress and agreed on a weekly check-in. This example contains no real student information.'
          : 'Example report: Student A participated in a synthetic learning task. Performance improved with a visual cue. This example contains no real student information.')),
      warning ? h('p', { role: 'alert', style: { color: '#991b1b' } }, warning) : null,
      status.deletedAt ? h('p', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, 'Protected clinical records were deleted from the connected device store at ' + status.deletedAt + '. Backups, exports, other tools and remote copies were not deleted.') : null,
      !service ? h('p', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, error ? 'Reload the page to retry protected storage.' : 'Loading protected storage…') : null,
      service && status.phase === 'loading' && status.error ? h('div', null,
        h('p', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, 'Reconnect storage, then check the saved result before continuing.'),
        button('Recheck protected storage', function () { act(function () { return service.init(); }); })) : null,
      service && status.phase === 'new' ? h('div', null,
        h('h3', null, 'Set up protected records'), h('p', null, 'Choose a passphrase. Next, save an encrypted backup and confirm an offline recovery key. Existing readable clinical copies are kept until verification finishes.'),
        field('password', 'New saved-records password (at least 10 characters)'), field('confirm', 'Confirm password'),
        h('label', null, 'Optional idle lock ', h('select', { value: form.idle, disabled: busy, onChange: function (e) { var n = Number(e.target.value); setForm(function (f) { return Object.assign({}, f, { idle: n }); }); } }, [0, 5, 15, 30].map(function (n) { return h('option', { key: n, value: n }, n ? n + ' minutes' : 'Manual locking'); }))),
        button('Create protected workspace', function () { act(function () { if (form.password !== form.confirm) throw failure('PROTECTED_PASSWORD_CONFIRM', 'The passwords do not match.'); return service.setup(form.password, form.idle); }); })) : null,
      service && status.phase === 'setup' ? h('div', null,
        h('h3', null, 'Save recovery before opening records'), h('p', null, 'Keep the recovery key separately from this device. Losing both password and key can make locked records inaccessible. This password is separate from the educator access code.'),
        h('p', null, 'If browser stores contain different versions, this device’s current local copy opens first. Other versions are preserved inside the encrypted backup and can be retrieved after unlocking.'),
        status.setupRecoveryCode ? h('p', null, h('code', { style: { overflowWrap: 'anywhere', userSelect: 'all' } }, status.setupRecoveryCode)) : button('Create recovery key', function () { act(function () { return service.renewRecovery(); }); }),
        button('Download verified encrypted backup', function () { act(async function (assertContext) { var value = await service.exportBackup(); assertContext(); downloadJSON(value); }); }, !status.setupRecoveryCode),
        field('recovery', 'Re-enter the recovery key to confirm it is saved', 'text'),
        h('label', { style: { display: 'block' } }, h('input', { type: 'checkbox', checked: form.saved, disabled: busy, onChange: function (e) { var checked = e.target.checked; setForm(function (f) { return Object.assign({}, f, { saved: checked }); }); } }), ' I saved the encrypted backup in an approved location and closed older clinical-tool windows.'),
        button('Verify and open protected records', function () { act(function () { return service.finishSetup({ recoveryInput: form.recovery, backupSaved: form.saved }); }); }),
        button('Lock and finish later', function () { act(function () { return service.lock('setup-cancel'); }); })) : null,
      service && status.phase === 'locked' ? h('div', null,
        h('h3', null, form.recover ? 'Recover with your offline key' : 'Unlock protected records'),
        form.recover ? field('recovery', 'Offline recovery key', 'text') : null,
        field('password', form.recover ? 'New saved-records password (at least 10 characters)' : 'Saved-records password'),
        button(form.recover ? 'Recover records' : 'Unlock records', function () { act(function () { return form.recover ? service.recover(form.recovery, form.password) : service.unlock(form.password); }); }),
        button(form.recover ? 'Use password instead' : 'Forgot password? Use recovery key', function () { setForm(function (f) { return Object.assign({}, f, { recover: !f.recover, password: '', recovery: '' }); }); }),
        button('Export encrypted backup while locked', function () { act(async function (assertContext) { var value = await service.exportBackup(); assertContext(); downloadJSON(value); }); })) : null,
      service && status.phase === 'new' ? h('div', { style: { marginTop: 16 } }, h('h3', null, 'Restore an encrypted backup into an empty workspace'),
        h('label', null, h('input', { type: 'checkbox', checked: form.restoreRecovery, disabled: busy, onChange: function (e) { var value = e.target.checked; setForm(function (f) { return Object.assign({}, f, { restoreRecovery: value, backupSecret: '' }); }); } }), ' Restore with the offline recovery key'),
        field('backupSecret', form.restoreRecovery ? 'Backup recovery key' : 'Backup password'),
        form.restoreRecovery ? field('restoreNewPassword', 'New saved-records password (at least 10 characters)') : null,
        h('label', null, 'Encrypted backup file ', h('input', { type: 'file', accept: '.json,application/json', disabled: busy, onChange: function (e) {
          var file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return;
          var snapSecret = form.backupSecret, snapRecovery = form.restoreRecovery, snapNewPassword = form.restoreNewPassword;
          act(async function (assertContext) {
            if (file.size > 200 * 1024 * 1024) throw failure('PROTECTED_BACKUP_INVALID', 'This backup exceeds the supported size.');
            var text = await readBackupText(file);
            if (typeof text !== 'string' || text.length > 200 * 1024 * 1024) throw failure('PROTECTED_BACKUP_INVALID', 'This backup exceeds the supported size.');
            assertContext();
            var data;
            try { data = JSON.parse(text, function (k, v) { return _swUnsafeKey(k) ? undefined : v; }); }
            catch (_) { throw failure('PROTECTED_BACKUP_INVALID', 'This backup file is not valid JSON.'); }
            await service.restore(data, snapSecret, snapRecovery, snapNewPassword);
          });
        } })), h('p', null, 'Enter the backup password or recovery key before choosing a file. Existing protected or readable clinical records are never replaced by this restore.')) : null,
      modal && status.phase === 'new' ? null : practiceDoor,
      modal ? null : backButton,
      h('p', { style: { fontSize: 14 } }, 'Protection here covers the clinical records in these tools on this device. School approval, managed devices, approved AI services, other application stores, and shared-service authorization remain separate requirements.'));
    return modal ? h(SetupDialog, { React: React, title: title, onBack: back }, setup) : setup;
  }
  function Indicator(props) {
    props = props || {};
    var React = props.React || root.React;
    if (!React || typeof React.createElement !== 'function') return null;
    var h = React.createElement, state = React.useState(0), errorState = React.useState('');
    var service = props.service || defaultService;
    var mountedRef = React.useRef(true);
    React.useEffect(function () {
      mountedRef.current = true;
      errorState[1]('');
      var refresh = function () {
        if (!mountedRef.current) return;
        state[1](function (n) { return n + 1; });
        try {
          var st = service && service.getStatus ? service.getStatus() : null;
          if (st && st.phase === 'locked') errorState[1]('');
        } catch (_) {}
      };
      if (root.addEventListener) root.addEventListener('alloflow:sensitive-workspace-status', refresh);
      var unsub = service && typeof service.subscribe === 'function' ? service.subscribe(refresh) : null;
      return function () {
        mountedRef.current = false;
        if (root.removeEventListener) root.removeEventListener('alloflow:sensitive-workspace-status', refresh);
        if (typeof unsub === 'function') unsub();
      };
    }, [service]);
    var status = service && service.getStatus();
    if (!status || !['ready', 'locking', 'deletion-review', 'deleting', 'deletion-unverified'].includes(status.phase) || status.activeViews > 0) return null;
    return h('aside', { 'data-sensitive-workspace': 'true', 'aria-label': __alloT("sensitive_workspace.a11y_protected_record_security", 'Protected record security'), style: { position: 'fixed', bottom: 16, left: 16, zIndex: 1400, maxWidth: 'calc(100vw - 32px)', padding: 12, color: '#0f172a', background: '#eff6ff', border: '2px solid #1e40af', borderRadius: 8 } },
      h('span', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, status.phase === 'locking' ? 'Saving before locking… ' : status.phase === 'deletion-review' ? 'Protected records are unlocked for deletion review. ' : status.phase === 'deletion-unverified' ? 'Clinical deletion is unverified; this copy is paused. ' : status.phase === 'deleting' ? 'Verifying clinical-record deletion… ' : 'Protected records are unlocked. '),
      h('button', { type: 'button', disabled: status.phase === 'locking' || status.phase === 'deleting', onClick: function () { errorState[1](''); _announceSensitiveWorkspaceStatus('Locking protected records.'); service.lock('manual').catch(function (e) { if (mountedRef.current) errorState[1]((e && e.message) || 'Could not lock protected records.'); }); }, style: { minHeight: 44, padding: '10px 14px', fontSize: 16, fontWeight: 'bold', textDecoration: 'underline', color: '#1e3a8a', background: '#ffffff', border: '1px solid #1e40af', borderRadius: 6, cursor: 'pointer' } }, 'Lock records'),
      status.error || errorState[0] ? h('p', { role: 'alert', style: { color: '#991b1b' } }, status.error || errorState[0]) : null);
  }
  var api = Object.freeze({ VERSION: 1, createService: createService, createDurableRepository: createDurableRepository, createLegacyMirror: createLegacyMirror, Boundary: Boundary, Indicator: Indicator, ensure: ensure,
    isSession: function (s, f) { var owner = s && sessionOwners.get(s); return owner ? owner.isSession(s, f) : false; },
    getSession: function (f) { return defaultService ? defaultService.getSession(f) : null; },
    getStatus: function () { return defaultService ? defaultService.getStatus() : { phase: 'loading' }; },
    lock: function (reason) { return defaultService ? defaultService.lock(reason) : Promise.resolve(); },
    registerDetachedWindow: function (win) { if (defaultService && typeof defaultService.registerDetachedWindow === 'function') defaultService.registerDetachedWindow(win); },
    recordAuditEvent: function (action, detail) { if (defaultService && typeof defaultService.recordAuditEvent === 'function') defaultService.recordAuditEvent(action, detail); },
    getAuditLog: function () { return defaultService && typeof defaultService.getAuditLog === 'function' ? defaultService.getAuditLog() : []; },
    FEATURES: Object.freeze(FEATURES.slice()), BACKUP_KIND: BACKUP_KIND });
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (typeof window === 'object' && window) {
    if (!root.AlloModules || typeof root.AlloModules !== 'object') root.AlloModules = {};
    root.AlloModules.SensitiveWorkspace = api;
    if (root.dispatchEvent && root.Event) { try { root.dispatchEvent(new root.Event('alloflow:module-registry-changed')); } catch (_) {} }
  }
})();
