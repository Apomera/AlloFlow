// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const readUtf8 = (rel) => fs.readFileSync(path.resolve(root, rel), 'utf8').replace(/\r\n?/g, '\n');
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);

const swSource = readUtf8('allopedia-offline-sw.js');
const manifestRaw = readUtf8('allopedia_audio/manifest.json');
const manifestObj = JSON.parse(manifestRaw);
const i18n = JSON.parse(readUtf8('allopedia/interface.json'));
const api = require(path.resolve(root, 'allopedia_k3_articles.js'));

function makeResponse(body, { ok = true, status = 200, type = 'basic' } = {}) {
  return {
    ok,
    status,
    type,
    body,
    clone() {
      return makeResponse(body, { ok, status, type });
    },
    text() {
      return Promise.resolve(String(body));
    },
    json() {
      return Promise.resolve(JSON.parse(String(body)));
    },
  };
}

function createSwHarness({ baseUrl = 'https://alloflow.pps.example/allopedia-offline-sw.js', fetchImpl } = {}) {
  const listeners = new Map();
  const stores = new Map();
  const normalizeKey = (req) => {
    const raw = typeof req === 'string' ? req : (req && req.url ? req.url : String(req));
    return new URL(raw, baseUrl).href;
  };
  const makeCache = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const map = stores.get(name);
    return {
      match(req) {
        return Promise.resolve(map.get(normalizeKey(req)));
      },
      put(req, resp) {
        map.set(normalizeKey(req), resp);
        return Promise.resolve();
      },
      keys() {
        return Promise.resolve(Array.from(map.keys()).map((url) => ({ url })));
      },
      delete(req) {
        return Promise.resolve(map.delete(normalizeKey(req)));
      },
    };
  };

  const cachesApi = {
    open(name) {
      return Promise.resolve(makeCache(name));
    },
    has(name) {
      return Promise.resolve(stores.has(name));
    },
    keys() {
      return Promise.resolve(Array.from(stores.keys()));
    },
    delete(name) {
      return Promise.resolve(stores.delete(name));
    },
  };

  const skipWaiting = vi.fn(() => Promise.resolve());
  const claim = vi.fn(() => Promise.resolve());
  const fetchMock = vi.fn(fetchImpl || ((req) => {
    const url = typeof req === 'string' ? req : req.url;
    const u = new URL(url, baseUrl);
    if (u.pathname.endsWith('/allopedia-k3.html')) {
      return Promise.resolve(makeResponse('<!doctype html><title>AlloPedia</title>'));
    }
    if (u.pathname.endsWith('/allopedia_audio/manifest.json')) {
      return Promise.resolve(makeResponse(manifestRaw));
    }
    if (/\/allopedia_audio\/(?:cat-[a-z0-9-]+-(en|es|fr|pt|ar|so)|[a-z0-9-]+-(en|es|fr|pt|ar|so)(?:-(title|t[1-4]|g[0-2]|act))?)\.mp3$/.test(u.pathname)) {
      return Promise.resolve(makeResponse('ID3-MP3-DATA'));
    }
    return Promise.resolve(makeResponse('Not Found', { ok: false, status: 404 }));
  }));

  const selfEnv = {
    location: new URL(baseUrl),
    URL,
    caches: cachesApi,
    fetch: fetchMock,
    skipWaiting,
    clients: {
      claim,
      matchAll: vi.fn(() => Promise.resolve([])),
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
  };
  selfEnv.self = selfEnv;

  vm.runInNewContext(swSource, selfEnv, { filename: 'allopedia-offline-sw.js' });

  async function dispatchLifecycle(type) {
    const waits = [];
    for (const fn of listeners.get(type) || []) {
      fn({ waitUntil: (p) => waits.push(Promise.resolve(p)) });
    }
    await Promise.all(waits);
  }

  async function dispatchMessage(data, { origin = selfEnv.location.origin, sourceUrl = new URL('./allopedia-k3.html', baseUrl).href } = {}) {
    const posted = [];
    const waits = [];
    const source = {
      url: sourceUrl,
      postMessage: (msg) => posted.push(msg),
    };
    for (const fn of listeners.get('message') || []) {
      fn({
        data,
        origin,
        source,
        waitUntil: (p) => waits.push(Promise.resolve(p)),
      });
    }
    await Promise.all(waits);
    return posted;
  }

  function dispatchFetch(url, { method = 'GET' } = {}) {
    let responded = false;
    let responsePromise = null;
    for (const fn of listeners.get('fetch') || []) {
      fn({
        request: { url, method },
        respondWith(p) {
          responded = true;
          responsePromise = Promise.resolve(p);
        },
      });
    }
    return { responded, responsePromise };
  }

  return { selfEnv, stores, fetchMock, skipWaiting, claim, dispatchLifecycle, dispatchMessage, dispatchFetch };
}

describe('Wave G — AlloPedia K–3 Opt-In Offline Home Service Worker', () => {
  let host;
  let cleanup;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it('SW install/activate never precaches unrequested assets and cleans up stale cache versions only', async () => {
    const sw = createSwHarness();
    sw.stores.set('alloflow-allopedia-offline-v0', new Map([['old', 'v0']]));
    sw.stores.set('unrelated-app-cache-v1', new Map([['keep', 'yes']]));

    await sw.dispatchLifecycle('install');
    expect(sw.skipWaiting).toHaveBeenCalledOnce();
    expect(sw.fetchMock).not.toHaveBeenCalled();

    await sw.dispatchLifecycle('activate');
    expect(sw.claim).toHaveBeenCalledOnce();
    expect(sw.stores.has('alloflow-allopedia-offline-v0')).toBe(false);
    expect(sw.stores.has('unrelated-app-cache-v1')).toBe(true);
  });

  it('CACHE_ALLOPEDIA_LANG caches ONLY the selected language (1,047 MP3s across all 10 article sections + 7 categories) in batches of <=6, supports adding a 2nd language, handles Somali (so) gracefully, and clears cleanly', async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const sw = createSwHarness({
      fetchImpl: (req) => {
        const url = typeof req === 'string' ? req : req.url;
        const u = new URL(url, 'https://alloflow.pps.example/allopedia-offline-sw.js');
        if (u.pathname.endsWith('/allopedia-k3.html')) {
          return Promise.resolve(makeResponse('<!doctype html><title>AlloPedia</title>'));
        }
        if (u.pathname.endsWith('/allopedia_audio/manifest.json')) {
          return Promise.resolve(makeResponse(manifestRaw));
        }
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        return Promise.resolve().then(() => {
          inFlight -= 1;
          return makeResponse('ID3-MP3-' + u.pathname);
        });
      },
    });

    // 1. Cache English only (104 × 10 article sections + 7 categories = 1,047 MP3s)
    const enMsgs = await sw.dispatchMessage({ type: 'CACHE_ALLOPEDIA_LANG', lang: 'en' });
    expect(maxInFlight).toBeGreaterThan(0);
    expect(maxInFlight).toBeLessThanOrEqual(6);

    const enProgress = enMsgs.filter((m) => m.type === 'ALLOPEDIA_OFFLINE_PROGRESS');
    expect(enProgress.length).toBeGreaterThanOrEqual(175); // initial + ceil(1047/6)=175 batches
    const enReady = enMsgs.find((m) => m.type === 'ALLOPEDIA_OFFLINE_READY');
    expect(enReady).toBeTruthy();
    expect(enReady.lang).toBe('en');
    expect(enReady.audioCount).toBe(1047);
    expect(enReady.cached).toBe(1049);
    expect(enReady.total).toBe(1049);
    expect(enReady.cachedLanguages).toEqual(['en']);
    expect(enReady.hasHtml).toBe(true);

    // Ensure ZERO non-English MP3s were fetched
    const fetchedUrls = sw.fetchMock.mock.calls.map(([r]) => String(typeof r === 'string' ? r : r.url));
    const fetchedMp3s = fetchedUrls.filter((u) => u.endsWith('.mp3'));
    expect(fetchedMp3s).toHaveLength(1047);
    expect(fetchedMp3s.every((u) => /-en(?:-(?:title|t[1-4]|g[0-2]|act))?\.mp3$/.test(u))).toBe(true);

    // 2. Switch to Spanish and add Spanish (1,047 MP3s) alongside English
    const esMsgs = await sw.dispatchMessage({ type: 'CACHE_ALLOPEDIA_LANG', lang: 'es' });
    const esReady = esMsgs.find((m) => m.type === 'ALLOPEDIA_OFFLINE_READY');
    expect(esReady.lang).toBe('es');
    expect(esReady.audioCount).toBe(1047);
    expect(esReady.cachedLanguages).toEqual(['en', 'es']);
    expect(esReady.audioByLang).toEqual({ en: 1047, es: 1047 });

    // 3. CHECK_ALLOPEDIA_OFFLINE reports exact cached count & languages
    const checkMsgs = await sw.dispatchMessage({ type: 'CHECK_ALLOPEDIA_OFFLINE' });
    expect(checkMsgs).toHaveLength(1);
    expect(checkMsgs[0]).toMatchObject({
      type: 'ALLOPEDIA_OFFLINE_STATUS',
      cachedCount: 2096, // html + manifest + 1047 en + 1047 es
      cachedLanguages: ['en', 'es'],
      hasHtml: true,
      audioByLang: { en: 1047, es: 1047 },
    });

    // 4. CLEAR_ALLOPEDIA_OFFLINE wipes cache completely
    const clearMsgs = await sw.dispatchMessage({ type: 'CLEAR_ALLOPEDIA_OFFLINE' });
    expect(clearMsgs[0]).toMatchObject({
      type: 'ALLOPEDIA_OFFLINE_CLEARED',
      cachedCount: 0,
      cachedLanguages: [],
      hasHtml: false,
    });
    expect(sw.stores.has('alloflow-allopedia-offline-v1')).toBe(false);

    // 5. Somali (so) caches allopedia-k3.html + manifest.json + all 1,047 Somali studio MP3s
    sw.fetchMock.mockClear();
    const soMsgs = await sw.dispatchMessage({ type: 'CACHE_ALLOPEDIA_LANG', lang: 'so' });
    const soReady = soMsgs.find((m) => m.type === 'ALLOPEDIA_OFFLINE_READY');
    expect(soReady).toMatchObject({
      type: 'ALLOPEDIA_OFFLINE_READY',
      cached: 1049,
      total: 1049,
      lang: 'so',
      audioCount: 1047,
      hasHtml: true,
      cachedLanguages: ['so'],
      audioByLang: { so: 1047 },
    });
    const soFetchedUrls = sw.fetchMock.mock.calls.map(([r]) => String(typeof r === 'string' ? r : r.url));
    const soFetchedMp3s = soFetchedUrls.filter((u) => u.endsWith('.mp3'));
    expect(soFetchedMp3s).toHaveLength(1047);
    expect(soFetchedMp3s.every((u) => /-so(?:-(?:title|t[1-4]|g[0-2]|act))?\.mp3$/.test(u))).toBe(true);

    // 6. Cross-origin message is silently ignored
    const evilMsgs = await sw.dispatchMessage(
      { type: 'CLEAR_ALLOPEDIA_OFFLINE' },
      { origin: 'https://evil.example', sourceUrl: 'https://evil.example/attack.html' }
    );
    expect(evilMsgs).toHaveLength(0);
    expect(sw.stores.has('alloflow-allopedia-offline-v1')).toBe(true);
  });

  it('SW fetch handler enforces strict same-origin allowlist (no query strings, no POST, no external URLs), cache-first for MP3s, and network-first with cache fallback for HTML', async () => {
    let networkOnline = true;
    let htmlVersion = 'v1-cached';
    const sw = createSwHarness({
      fetchImpl: (req) => {
        if (!networkOnline) return Promise.reject(new Error('offline'));
        const url = typeof req === 'string' ? req : req.url;
        const u = new URL(url, 'https://alloflow.pps.example/allopedia-offline-sw.js');
        if (u.pathname.endsWith('/allopedia-k3.html')) {
          return Promise.resolve(makeResponse(`<!doctype html><!--${htmlVersion}-->`));
        }
        if (u.pathname.endsWith('/allopedia_audio/manifest.json')) {
          return Promise.resolve(makeResponse(manifestRaw));
        }
        if (u.pathname.endsWith('/allopedia_audio/sea-otter-en.mp3')) {
          return Promise.resolve(makeResponse('MP3-BYTES-EN'));
        }
        return Promise.resolve(makeResponse('OK'));
      },
    });

    await sw.dispatchMessage({ type: 'CACHE_ALLOPEDIA_LANG', lang: 'en' });
    sw.fetchMock.mockClear();

    // Non-allowlisted / unsafe requests are NEVER intercepted
    expect(sw.dispatchFetch('https://alloflow.pps.example/allopedia-k3.html?token=1').responded).toBe(false);
    expect(sw.dispatchFetch('https://alloflow.pps.example/allopedia_audio/sea-otter-en.mp3?v=2').responded).toBe(false);
    expect(sw.dispatchFetch('https://evil.example/allopedia-k3.html').responded).toBe(false);
    expect(sw.dispatchFetch('https://alloflow.pps.example/allopedia-k3.html', { method: 'POST' }).responded).toBe(false);
    expect(sw.dispatchFetch('https://alloflow.pps.example/index.html').responded).toBe(false);
    expect(sw.dispatchFetch('https://alloflow.pps.example/pae-study.html').responded).toBe(false);
    expect(sw.dispatchFetch('https://alloflow.pps.example/allopedia_audio/sea-otter-zz.mp3').responded).toBe(false);
    expect(sw.dispatchFetch('https://alloflow.pps.example/other/allopedia-k3.html').responded).toBe(false);

    // Somali studio MP3 IS allowlisted
    const soMp3Res = sw.dispatchFetch('https://alloflow.pps.example/allopedia_audio/sea-otter-so.mp3');
    expect(soMp3Res.responded).toBe(true);
    await soMp3Res.responsePromise;
    sw.fetchMock.mockClear();

    // Immutable studio MP3 -> cache-first (zero network calls!)
    const mp3Res = sw.dispatchFetch('https://alloflow.pps.example/allopedia_audio/sea-otter-en.mp3');
    expect(mp3Res.responded).toBe(true);
    const mp3Body = await (await mp3Res.responsePromise).text();
    expect(mp3Body).toBe('MP3-BYTES-EN');
    expect(sw.fetchMock).not.toHaveBeenCalled();

    // HTML -> network-first when online (updates cached copy)
    htmlVersion = 'v2-fresh';
    const htmlOnline = sw.dispatchFetch('https://alloflow.pps.example/allopedia-k3.html');
    expect(htmlOnline.responded).toBe(true);
    expect(await (await htmlOnline.responsePromise).text()).toContain('v2-fresh');
    expect(sw.fetchMock).toHaveBeenCalledTimes(1);

    // HTML -> falls back to cached copy when offline
    networkOnline = false;
    const htmlOffline = sw.dispatchFetch('https://alloflow.pps.example/allopedia-k3.html');
    expect(htmlOffline.responded).toBe(true);
    expect(await (await htmlOffline.responsePromise).text()).toContain('v2-fresh');
  });

  it('Reader UI never auto-registers on load, registers ONLY on click, supports 2nd language + Somali + 1-click Remove, localizes all 6 languages, and handles file:// gracefully', async () => {
    const swListeners = new Set();
    const postedToWorker = [];
    const unregisterMock = vi.fn(() => Promise.resolve(true));
    const fakeWorker = {
      scriptURL: 'http://localhost/allopedia-offline-sw.js',
      state: 'activated',
      postMessage: vi.fn((msg) => postedToWorker.push(msg)),
    };
    let currentReg = null;
    const registerMock = vi.fn(async () => {
      currentReg = {
        active: fakeWorker,
        unregister: unregisterMock,
      };
      return currentReg;
    });
    const getRegistrationMock = vi.fn(async () => currentReg);
    const fakeSwApi = {
      register: registerMock,
      getRegistration: getRegistrationMock,
      addEventListener: (type, fn) => { if (type === 'message') swListeners.add(fn); },
      removeEventListener: (type, fn) => { if (type === 'message') swListeners.delete(fn); },
    };
    const emitFromSw = (data) => {
      for (const fn of swListeners) fn({ data });
    };

    const origSwDesc = Object.getOwnPropertyDescriptor(window.navigator, 'serviceWorker');
    Object.defineProperty(window.navigator, 'serviceWorker', {
      configurable: true,
      value: fakeSwApi,
    });

    try {
      cleanup = api.mount(host);
      await Promise.resolve();

      // Opt-in invariant: NEVER auto-registered on page load!
      expect(registerMock).not.toHaveBeenCalled();

      const saveBtn = host.querySelector('#allopedia-offline-save-btn');
      const clearBtn = host.querySelector('#allopedia-offline-clear-btn');
      expect(saveBtn).not.toBeNull();
      expect(clearBtn).not.toBeNull();
      expect(clearBtn.hidden).toBe(true);
      expect(saveBtn.textContent).toContain('Save Offline');

      // Click Save Offline for English
      saveBtn.click();
      await vi.waitFor(() => expect(registerMock).toHaveBeenCalledWith('./allopedia-offline-sw.js', { scope: './' }));
      await vi.waitFor(() => expect(postedToWorker).toContainEqual({ type: 'CACHE_ALLOPEDIA_LANG', lang: 'en' }));

      // Live progress updates politely
      emitFromSw({ type: 'ALLOPEDIA_OFFLINE_PROGRESS', cached: 26, total: 106, lang: 'en', audioCount: 24 });
      expect(host.querySelector('.ap-status').textContent).toContain('26 / 106');

      // Ready state shows Remove Offline Copy button
      emitFromSw({
        type: 'ALLOPEDIA_OFFLINE_READY',
        cached: 106,
        total: 106,
        lang: 'en',
        audioCount: 104,
        cachedLanguages: ['en'],
        hasHtml: true,
      });
      expect(host.querySelector('#allopedia-offline-clear-btn').hidden).toBe(false);
      expect(host.querySelector('#allopedia-offline-save-btn').getAttribute('data-offline-lang-saved')).toBe('true');
      expect(host.querySelector('.ap-status').textContent).toContain('104');

      // Switch to Spanish -> user can save Spanish too while Remove stays visible
      const langSelect = host.querySelector('[data-setting="lang"]');
      langSelect.value = 'es';
      langSelect.dispatchEvent(new Event('change', { bubbles: true }));
      expect(host.querySelector('#allopedia-offline-save-btn').textContent).toContain(i18n.es.offlineSave);
      expect(host.querySelector('#allopedia-offline-save-btn').getAttribute('data-offline-lang-saved')).toBe('false');
      expect(host.querySelector('#allopedia-offline-clear-btn').hidden).toBe(false);

      // Switch to Somali -> caches all 104 Somali studio MP3s cleanly just like the other 5 languages
      const langSelect2 = host.querySelector('[data-setting="lang"]');
      langSelect2.value = 'so';
      langSelect2.dispatchEvent(new Event('change', { bubbles: true }));
      host.querySelector('#allopedia-offline-save-btn').click();
      await vi.waitFor(() => expect(postedToWorker).toContainEqual({ type: 'CACHE_ALLOPEDIA_LANG', lang: 'so' }));
      emitFromSw({
        type: 'ALLOPEDIA_OFFLINE_READY',
        cached: 106,
        total: 106,
        lang: 'so',
        audioCount: 104,
        cachedLanguages: ['en', 'so'],
        hasHtml: true,
      });
      expect(host.querySelector('#allopedia-offline-save-btn').getAttribute('data-offline-lang-saved')).toBe('true');
      expect(host.querySelector('.ap-status').textContent).toBe(
        i18n.so.offlineReady.replace('{lang}', i18n.so.name).replace('{count}', '104')
      );

      // 1-click Remove Offline Copy clears cache & unregisters SW
      host.querySelector('#allopedia-offline-clear-btn').click();
      await vi.waitFor(() => expect(unregisterMock).toHaveBeenCalledOnce());
      expect(postedToWorker).toContainEqual({ type: 'CLEAR_ALLOPEDIA_OFFLINE' });
      expect(host.querySelector('#allopedia-offline-clear-btn').hidden).toBe(true);
      expect(host.querySelector('.ap-status').textContent).toBe(i18n.so.offlineRemoved);

      // Verify all 6 PPS languages localize Save Offline & Remove Offline Copy
      for (const code of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
        const sel = host.querySelector('[data-setting="lang"]');
        sel.value = code;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        expect(host.querySelector('#allopedia-offline-save-btn').textContent).toContain(i18n[code].offlineSave);
        expect(host.querySelector('#allopedia-offline-clear-btn').textContent).toContain(i18n[code].offlineClear);
        expect(host.querySelector('.ap-reader').dir).toBe(code === 'ar' ? 'rtl' : 'ltr');
      }
    } finally {
      if (origSwDesc) Object.defineProperty(window.navigator, 'serviceWorker', origSwDesc);
      else delete window.navigator.serviceWorker;
    }
  });

  it('handles file:// protocol gracefully without attempting SW registration', () => {
    const html = readUtf8('allopedia-k3.html');
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM(html, {
      url: 'file:///C:/offline/allopedia-k3.html',
      runScripts: 'dangerously',
    });
    try {
      const saveBtn = dom.window.document.getElementById('allopedia-offline-save-btn');
      expect(saveBtn).not.toBeNull();
      expect(dom.window.document.querySelectorAll('[style]')).toHaveLength(0);
      saveBtn.click();
      const status = dom.window.document.querySelector('.ap-status');
      expect(status.textContent).toBe(i18n.en.offlineFileNote);
    } finally {
      dom.window.close();
    }
  });

  it('preserves CSP invariants (connect-src none + worker-src self + exact SHA-256 hashes), zero inline style=, >=44px targets, and 3-way mirror parity', () => {
    const html = readUtf8('allopedia-k3.html');
    const script = readUtf8('allopedia_k3_articles.js');
    const css = readUtf8('allopedia/reader.css');

    expect(html).toContain("default-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("media-src 'self'");
    expect(html).toContain("worker-src 'self'");
    expect(html).toContain("script-src 'sha256-" + sha256(script, 'base64') + "'");
    expect(html).toContain("style-src 'sha256-" + sha256(css, 'base64') + "'");
    const htmlWithoutScript = html.replace(/<script>[\s\S]*?<\/script>/g, '');
    expect(htmlWithoutScript).not.toMatch(/\sstyle\s*=/i);
    expect(script).not.toMatch(/style\s*=\s*["'`]/i);
    expect(script).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|document\.cookie/);
    expect(css).toMatch(/\.ap-offline-save[^}]*min-height:\s*46px/);
    expect(css).toMatch(/\.ap-offline-clear[^}]*min-height:\s*46px/);

    // Verify 3-way mirrors match root byte-for-byte
    const mirrors = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'];
    for (const file of ['allopedia-offline-sw.js', 'allopedia-k3.html', 'allopedia_k3_articles.js']) {
      const rootBytes = fs.readFileSync(path.resolve(root, file));
      for (const dir of mirrors) {
        if (fs.existsSync(path.resolve(root, dir))) {
          const destBytes = fs.readFileSync(path.resolve(root, dir, file));
          expect(destBytes.equals(rootBytes), `${dir}/${file}`).toBe(true);
        }
      }
    }

    // Confirm 6,282 studio MP3s in manifest match expected 6 × (104 × 10 + 7) across en, es, fr, pt, ar, so
    expect(manifestObj.clipCount).toBe(6282);
    expect(manifestObj.hasCategoryAudio).toBe(true);
    expect(manifestObj.sections).toEqual(['t0', 'title', 't1', 't2', 't3', 't4', 'g0', 'g1', 'g2', 'act']);
    expect(manifestObj.articleIds).toHaveLength(104);
    expect(manifestObj.supportedLanguages).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so']);
  });
});
