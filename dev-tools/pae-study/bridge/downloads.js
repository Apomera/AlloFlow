function offlineCopies(change) {
  const api = navigator.serviceWorker;
  const supported = !!api && /^https?:$/.test(location.protocol) && window.isSecureContext;
  const script = new URL('./pae-offline-sw.js', location.href).href;
  const scope = new URL('./pae-', location.href).href;
  const state = { supported, busy: false, ready: false, present: false, error: '', current: 0, total: 0, library: false, available: [] };
  let locale, timeout, currentRequest = 0, refreshPending = false;
  function finish(fields) {
    clearTimeout(timeout);
    Object.assign(state, { busy: false, verifying: false }, fields);
    change(state);
    if (refreshPending) { refreshPending = false; check(locale); }
  }
  function uncertain(error) {
    finish({ ready: false, library: false, stale: false, audioIssue: false, available: [], error });
  }
  function watch() {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      currentRequest++;
      if (state.verifying) uncertain('missing');
      else finish({ error: 'missing' });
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
      finish({ present: false, ready: false, library: false, available: [], stale: false, audioIssue: false, error: 'removed' });
    } else if (msg.type === 'PAE_OFFLINE_ERROR') {
      if (state.verifying || !state.busy) uncertain('missing');
      else finish({ error: 'missing', present: true });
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
      if (!updated && !msg.verify && (msg.lang !== locale || state.busy)) return;
      const ready = updated || msg.ready;
      const tested = ready && (updated || msg.verify) && msg.lang === locale;
      const audioIssue = tested ? !await practiceRecordings.checkAudio().catch(() => false) : state.audioIssue;
      if (id !== currentRequest) return;
      if (msg.lang !== locale) {
        finish({ ready: false, library: false, present: updated || msg.present, stale: false, audioIssue: false, error: '' });
        return check(locale);
      }
      const available = Array.isArray(msg.available) ? msg.available.filter(supportedCode) : [];
      const partial = msg.present && (msg.requested !== false || !available.length);
      finish({ ready, present: updated || msg.present, stale: msg.stale, audioIssue, available,
        library: msg.libraryReady, error: msg.incomplete || (!ready && (msg.verify || partial)) ? 'missing' : '' });
    }
  }
  if (supported) api.addEventListener('message', receive);
  function supportedCode(code) { return course.languages.some(locale => locale.code === code); }
  async function check(lang, verify = false) {
    if (locale !== lang) {
      locale = lang;
      state.ready = false;
      state.library = false;
      state.stale = false;
      state.audioIssue = false;
      state.error = '';
    }
    if (!supported || state.busy) return;
    const requestId = ++currentRequest;
    if (verify) { state.busy = state.verifying = true; state.current = state.total = 0; watch(); change(state); }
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
    Object.assign(state, { busy: true, current: 0, total: 0, error: '' });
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
    } catch (_) { if (requestId === currentRequest) finish({ error: 'missing' }); }
  }
  return { state, check, run };
}
