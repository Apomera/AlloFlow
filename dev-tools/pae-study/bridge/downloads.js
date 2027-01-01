function offlineCopies(change) {
  // Some browsers deny even reading this property. Guest study and
  // private backup must work when browser downloads are unavailable.
  let api;
  try { if (/^https?:$/.test(location.protocol) && window.isSecureContext) api = navigator.serviceWorker; }
  catch (_) { /* Keep the rest of the guide available. */ }
  const supported = typeof api?.addEventListener === 'function';
  const script = new URL('./pae-offline-sw.js', location.href).href;
  const scope = new URL('./pae-', location.href).href;
  const state = { supported, busy: false, ready: false, present: false, trackOnly: false, error: '', quota: false,
    storageUsed: 0, storageQuota: 0, cachedBytes: 0, fullLibraryBytes: 0, guidedBytes: 0,
    current: 0, total: 0, library: false, available: [], savedTracks: [], trackSizes: {} };
  let locale, timeout, currentRequest = 0, refreshPending = false;
  function refreshEstimate() {
    try {
      if (!navigator.storage?.estimate) return;
      Promise.resolve(navigator.storage.estimate()).then(est => {
        if (!est || typeof est !== 'object') return;
        const used = Number.isFinite(est.usage) && est.usage >= 0 ? est.usage : 0;
        const quota = Number.isFinite(est.quota) && est.quota > 0 ? est.quota : 0;
        if (used !== state.storageUsed || quota !== state.storageQuota) {
          state.storageUsed = used;
          state.storageQuota = quota;
          change(state);
        }
      }).catch(() => {});
    } catch (_) {}
  }
  function finish(fields) {
    clearTimeout(timeout);
    Object.assign(state, { busy: false, trackOnly: false, verifying: false, removing: false }, fields);
    change(state);
    refreshEstimate();
    if (refreshPending) { refreshPending = false; check(locale); }
  }
  function uncertain(error, quota = false) {
    finish({ ready: false, library: false, stale: false, audioIssue: false, available: [], error, quota });
  }
  function watch() {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      currentRequest++;
      if (state.verifying) uncertain('missing');
      else finish({ error: 'missing', quota: false });
    }, 60000);
  }
  async function receive(event) {
    if ((event.origin && event.origin !== location.origin) || event.source?.scriptURL !== script) return;
    const msg = event.data;
    if (!msg || !msg.type || !msg.type.startsWith('PAE_OFFLINE_')) return;
    const id = currentRequest;
    if (msg.requestId !== undefined && msg.requestId !== id) return;
    if (msg.type === 'PAE_OFFLINE_CHANGED') {
      if (state.busy) refreshPending = true;
      else if (locale) return check(locale);
      return;
    }
    if (msg.type === 'PAE_OFFLINE_CLEARED') {
      // Invalidate late replies and audio probes from before the removal.
      currentRequest++;
      refreshPending = false;
      finish({ present: false, ready: false, library: false, available: [], savedTracks: [], stale: false, audioIssue: false, quota: false, cachedBytes: 0, error: 'removed' });
    } else if (msg.type === 'PAE_OFFLINE_ERROR') {
      const quota = msg.quota === true;
      const error = quota ? 'storageFull' : 'missing';
      if (state.verifying || !state.busy) uncertain(error, quota);
      else finish({ error, quota, present: true });
      if (msg.lang && msg.lang !== locale) return check(locale);
    } else if (msg.type === 'PAE_OFFLINE_PROGRESS') {
      watch();
      state.current = msg.cached;
      state.total = msg.total;
      change(state);
    } else if (msg.type === 'PAE_OFFLINE_STATUS' || msg.type === 'PAE_OFFLINE_READY') {
      const updated = msg.type === 'PAE_OFFLINE_READY';
      // A learner can change language during a download or a full verification.
      // Finish that job, then ask for the current language. A late background
      // status must never overwrite a newer selection or stop an active job.
      if (!updated && !msg.verify && !state.removing && (msg.lang !== locale || state.busy)) return;
      const ready = updated || msg.ready;
      const tested = ready && (updated || msg.verify) && msg.lang === locale;
      const audioIssue = tested ? !await practiceRecordings.checkAudio().catch(() => false) : state.audioIssue;
      if (id !== currentRequest) return;
      if (updated) {
        try { if (navigator.storage?.persist) Promise.resolve(navigator.storage.persist()).catch(() => {}); }
        catch (_) { /* Persistence is optional. */ }
      }
      const rawAvailable = Array.isArray(msg.available) ? msg.available : Array.isArray(msg.savedLangs) ? msg.savedLangs : [];
      const available = rawAvailable.filter(supportedCode);
      const savedTracks = Array.isArray(msg.savedTracks) ? msg.savedTracks.filter(t => typeof t === 'string') : state.savedTracks;
      const trackSizes = msg.trackSizes && typeof msg.trackSizes === 'object' ? { ...msg.trackSizes } : state.trackSizes;
      const fullLibraryBytes = Number.isFinite(msg.fullLibraryBytes) && msg.fullLibraryBytes >= 0 ? msg.fullLibraryBytes : state.fullLibraryBytes;
      const guidedBytes = Number.isFinite(msg.guidedBytes) && msg.guidedBytes >= 0 ? msg.guidedBytes : state.guidedBytes;
      const cachedBytes = Number.isFinite(msg.cachedBytes) && msg.cachedBytes >= 0 ? msg.cachedBytes : state.cachedBytes;
      if (locale && msg.lang !== locale) {
        finish({ ...(state.removing ? { available } : { ready: false, library: false, stale: false, audioIssue: false }),
          present: updated || msg.present, cachedBytes, savedTracks, trackSizes, fullLibraryBytes, guidedBytes, quota: false, error: '' });
        return check(locale);
      }
      // Study tracks can be saved independently of guided learning.
      const trackOnly = !ready && !msg.stale && msg.requested === false && savedTracks.length > 0;
      const partial = msg.present && !trackOnly && (msg.requested !== false || !available.length);
      finish({ ready, trackOnly, present: updated || msg.present, stale: msg.stale, audioIssue, available, savedTracks, trackSizes, fullLibraryBytes, guidedBytes, cachedBytes,
        library: msg.libraryReady, quota: false, error: msg.incomplete || (!ready && (msg.verify || partial)) ? 'missing' : '' });
    }
  }
  if (supported) api.addEventListener('message', receive);
  function supportedCode(code) { return course.languages.some(locale => locale.code === code); }
  async function check(lang, verify = false) {
    if (locale !== lang) {
      locale = lang;
      state.ready = false;
      state.trackOnly = false;
      state.library = false;
      state.stale = false;
      state.audioIssue = false;
      state.quota = false;
      state.error = '';
    }
    if (!supported || state.busy) return;
    refreshEstimate();
    const requestId = ++currentRequest;
    if (verify) { state.busy = state.verifying = true; state.quota = false; state.current = state.total = 0; watch(); change(state); }
    try {
      const reg = await api.getRegistration(location.href);
      if (requestId !== currentRequest) return;
      if (reg?.scope === scope && reg.active?.scriptURL === script) {
        reg.active.postMessage({ type: 'CHECK_PAE_OFFLINE', mode: 'guided', homeLang: lang, verify, requestId });
      } else if (verify || state.present) uncertain('missing');
    } catch (_) {
      if (requestId === currentRequest && (verify || state.present)) uncertain('unsupported');
    }
  }
  function active(reg) {
    const worker = reg.installing || reg.waiting || reg.active;
    if (!worker || worker.scriptURL !== script) throw Error('Service worker unavailable');
    if (worker.state === 'activated') return worker;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(reject, 20000);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') { clearTimeout(timer); resolve(worker); }
        if (worker.state === 'redundant') { clearTimeout(timer); reject(); }
      });
    });
  }
  async function run(lang, mode) {
    if (state.busy || !supported) return;
    locale = lang;
    const requestId = ++currentRequest;
    Object.assign(state, { busy: true, current: 0, total: 0, quota: false, error: '' });
    watch();
    change(state);
    try {
      const remove = mode === 'remove';
      const reg = remove ? await api.getRegistration(location.href) :
        await api.register('./pae-offline-sw.js', { scope: './pae-', updateViaCache: 'none' });
      if (!reg || reg.scope !== scope) throw Error('Unexpected scope');
      const worker = await active(reg);
      if (requestId !== currentRequest) return;
      worker.postMessage(remove ? { type: 'CLEAR_PAE_OFFLINE', requestId } : { type: 'CACHE_PAE_OFFLINE', homeLang: lang, mode, requestId });
    } catch (_) { if (requestId === currentRequest) finish({ error: 'missing', quota: false }); }
  }
  async function removeLang(lang) {
    if (state.busy || !supported || !supportedCode(lang)) return;
    const requestId = ++currentRequest;
    Object.assign(state, { busy: true, removing: true, current: 0, total: 0, quota: false, error: '' });
    watch();
    change(state);
    try {
      const reg = await api.getRegistration(location.href);
      if (!reg || reg.scope !== scope) throw Error('Unexpected scope');
      const worker = reg.active?.scriptURL === script ? reg.active : await active(reg);
      if (requestId !== currentRequest) return;
      worker.postMessage({ type: 'REMOVE_PAE_LANG', homeLang: lang, mode: 'guided', requestId });
    } catch (_) { if (requestId === currentRequest) finish({ error: 'missing', quota: false }); }
  }
  return { state, check, run, removeLang };
}
