import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const swSource = readFileSync(resolve(root, 'pae-offline-sw.js'), 'utf8');
const studyHtmlSource = readFileSync(resolve(root, 'dev-tools/pae-study/study.html'), 'utf8');
const page = readFileSync(resolve(root, 'pae-study.html'), 'utf8');
const manifestJson = JSON.parse(readFileSync(resolve(root, 'pae_audio/manifest.json'), 'utf8'));
const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const scriptBody = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function openStudyPage({ beforeParse, html = page, url = 'https://alloflow.example/pae-study.html' } = {}) {
  const { window: win } = new JSDOM(html, {
    url,
    runScripts: 'dangerously',
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.print = vi.fn();
      beforeParse?.(w);
    },
  });
  sessions.push(win);
  const $ = id => win.document.getElementById(id);
  return { win, $, click: id => $(id).click() };
}

function makeFakeResponse(body, { ok = true, status = 200, type = 'basic' } = {}) {
  const textVal = typeof body === 'string' ? body : JSON.stringify(body);
  const make = () => ({
    ok,
    status,
    type,
    async text() { return textVal; },
    async json() { return JSON.parse(textVal); },
    clone() { return make(); },
  });
  return make();
}

function createSwHarness({ origin = 'https://alloflow.example', basePath = '/pae-offline-sw.js', fetchImpl } = {}) {
  const listeners = new Map();
  const stores = new Map();

  function normKey(req) {
    const raw = typeof req === 'string' ? req : req.url;
    return new URL(raw, origin + basePath).href;
  }

  function makeCacheObj(map) {
    return {
      async put(req, resp) { map.set(normKey(req), resp.clone()); },
      async match(req) {
        const hit = map.get(normKey(req));
        return hit ? hit.clone() : undefined;
      },
      async keys() { return Array.from(map.keys()).map(u => ({ url: u })); },
    };
  }

  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      return makeCacheObj(stores.get(name));
    },
    async has(name) { return stores.has(name); },
    async keys() { return Array.from(stores.keys()); },
    async delete(name) { return stores.delete(name); },
    async match(req) {
      for (const map of stores.values()) {
        const hit = map.get(normKey(req));
        if (hit) return hit.clone();
      }
      return undefined;
    },
  };

  const skipWaiting = vi.fn(() => Promise.resolve());
  const claim = vi.fn(() => Promise.resolve());
  const swFetch = vi.fn(fetchImpl || (async () => makeFakeResponse('', { ok: false, status: 404 })));

  const swSelf = {
    location: new URL(origin + basePath),
    caches,
    fetch: swFetch,
    skipWaiting,
    clients: {
      claim,
      matchAll: vi.fn(async () => []),
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
  };
  swSelf.self = swSelf;

  const ctx = vm.createContext({
    self: swSelf,
    URL,
    Set,
    Promise,
    Error,
    Object,
    Array,
    String,
    RegExp,
    JSON,
  });
  vm.runInContext(swSource, ctx, { filename: 'pae-offline-sw.js' });

  async function dispatchLifecycle(type) {
    const waits = [];
    const evt = { waitUntil: p => waits.push(Promise.resolve(p)) };
    for (const fn of listeners.get(type) || []) fn(evt);
    await Promise.all(waits);
  }

  async function dispatchMessage(dataObj, { msgOrigin = origin, sourceUrl = origin + '/pae-study.html' } = {}) {
    const posted = [];
    const waits = [];
    const evt = {
      origin: msgOrigin,
      data: dataObj,
      source: {
        url: sourceUrl,
        postMessage: msg => posted.push(msg),
      },
      waitUntil: p => waits.push(Promise.resolve(p)),
    };
    for (const fn of listeners.get('message') || []) fn(evt);
    await Promise.all(waits);
    return posted;
  }

  function dispatchFetch(url, { method = 'GET' } = {}) {
    let responded = false;
    let responsePromise = null;
    const evt = {
      request: { url, method },
      respondWith(p) {
        responded = true;
        responsePromise = Promise.resolve(p);
      },
    };
    for (const fn of listeners.get('fetch') || []) fn(evt);
    return { responded, responsePromise };
  }

  return { swSelf, stores, caches, swFetch, skipWaiting, claim, dispatchLifecycle, dispatchMessage, dispatchFetch };
}

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('Wave G — PAE Opt-In Offline Home Service Worker & CSP Security', () => {
  it('keeps connect-src none intact, adds worker-src self, has zero inline style= attrs, zero forbidden APIs, and 3-way mirror parity', () => {
    // CSP directives and exact SHA-256 script/style hashes
    expect(page.includes("default-src 'none'")).toBe(true);
    expect(page.includes("connect-src 'none'")).toBe(true);
    expect(page.includes("worker-src 'self'")).toBe(true);
    expect(page.includes("base-uri 'none'")).toBe(true);
    expect(page.includes("form-action 'none'")).toBe(true);
    expect(page.includes("media-src 'self' blob:")).toBe(true);
    expect(page.includes("img-src data:")).toBe(true);
    for (const [, body] of page.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(page.includes("'sha256-" + sha256(body, 'base64') + "'")).toBe(true);
    }

    // Zero inline style= attributes in study.html source
    expect(/\sstyle\s*=/i.test(studyHtmlSource)).toBe(false);

    // Zero forbidden storage, network, or dynamic code execution in pae-study.html
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(|https?:\/\//i.test(scriptBody)).toBe(false);

    // 3-way mirror parity for pae-offline-sw.js, pae-study.html, and test_prep_hub_module.js
    const mirrorDirs = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'];
    for (const file of ['pae-offline-sw.js', 'pae-study.html', 'test_prep_hub_module.js']) {
      const rootBytes = readFileSync(resolve(root, file), 'utf8');
      for (const dir of mirrorDirs) {
        const dest = resolve(root, dir, file);
        if (existsSync(dest)) {
          expect(readFileSync(dest, 'utf8'), `${dir}/${file}`).toBe(rootBytes);
        }
      }
    }

    // TEST_PREP_PAE_BUNDLE.sha256 matches built pae-study.html
    const hubSource = readFileSync(resolve(root, 'test_prep_hub_module.js'), 'utf8');
    expect(hubSource).toContain(`"sha256":"${sha256(page)}"`);

    // 237/237 audio manifest count intact
    expect(manifestJson.clipCount).toBe(237);
    expect(Object.keys(manifestJson.clips)).toHaveLength(237);
  });

  it('NEVER auto-registers pae-offline-sw.js on page load and handles file:// or unsupported browsers gracefully', async () => {
    const register = vi.fn();
    const getRegistration = vi.fn(async () => undefined);
    openStudyPage({
      url: 'https://alloflow.example/pae-study.html',
      beforeParse(w) {
        Object.defineProperty(w.navigator, 'serviceWorker', {
          configurable: true,
          value: {
            register,
            getRegistration,
            addEventListener: vi.fn(),
          },
        });
      },
    });
    await Promise.resolve();
    expect(register).not.toHaveBeenCalled();

    // Opening over file:// shows graceful message without throwing or calling register
    const fileSession = openStudyPage({
      url: 'file:///C:/Users/learner/pae-study.html',
      beforeParse(w) {
        Object.defineProperty(w.navigator, 'serviceWorker', {
          configurable: true,
          value: {
            register,
            getRegistration,
            addEventListener: vi.fn(),
          },
        });
      },
    });
    expect(fileSession.$('pae-offline-status').getAttribute('aria-live')).toBe('polite');
    fileSession.click('pae-offline-save-btn');
    await Promise.resolve();
    expect(register).not.toHaveBeenCalled();
    expect(fileSession.$('pae-offline-status').textContent).toContain('Save offline copy');
    expect(fileSession.$('pae-offline-clear-btn').hidden).toBe(true);
  });

  it('registers ./pae-offline-sw.js only on explicit click, tracks live progress, reveals Remove Offline Copy, clears cleanly, and localizes across all 12 PPS languages', async () => {
    const swListeners = [];
    const postedToSw = [];
    const unregister = vi.fn(async () => true);
    const cacheDelete = vi.fn(async () => true);
    const fakeWorker = {
      scriptURL: 'https://alloflow.example/pae-offline-sw.js',
      state: 'activated',
      postMessage: vi.fn(msg => postedToSw.push(msg)),
    };
    const fakeReg = {
      active: fakeWorker,
      unregister,
    };
    const register = vi.fn(async () => fakeReg);
    const getRegistration = vi.fn(async () => undefined);

    const { win, $, click } = openStudyPage({
      url: 'https://alloflow.example/pae-study.html',
      beforeParse(w) {
        w.caches = { delete: cacheDelete };
        Object.defineProperty(w.navigator, 'serviceWorker', {
          configurable: true,
          value: {
            register,
            getRegistration,
            addEventListener(type, fn) {
              if (type === 'message') swListeners.push(fn);
            },
          },
        });
      },
    });

    // Never auto-registered
    expect(register).not.toHaveBeenCalled();
    expect($('pae-offline-clear-btn').hidden).toBe(true);
    expect($('more-tools-offline').contains($('pae-offline-save-btn'))).toBe(true);

    // Click Save for Offline Home Use
    click('pae-offline-save-btn');
    await vi.waitFor(() => expect(register).toHaveBeenCalledWith('./pae-offline-sw.js', { scope: './' }));
    await vi.waitFor(() => expect(postedToSw).toContainEqual({ type: 'CACHE_PAE_OFFLINE' }));

    // Simulate SW progress message
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_PROGRESS', cached: 60, total: 239 } });
    }
    expect($('pae-offline-progress').hidden).toBe(false);
    expect($('pae-offline-progress').value).toBe(60);
    expect($('pae-offline-progress').max).toBe(239);
    expect($('pae-offline-status').textContent).toContain('60 / 239');

    // Simulate SW ready message -> reveals Remove Offline Copy
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_READY', cached: 239, total: 239 } });
    }
    expect($('pae-offline-progress').hidden).toBe(true);
    expect($('pae-offline-clear-btn').hidden).toBe(false);
    expect($('pae-offline-status').textContent).toContain('239 / 239');

    // Click Remove Offline Copy -> sends CLEAR_PAE_OFFLINE, unregisters, hides clear button
    click('pae-offline-clear-btn');
    await vi.waitFor(() => expect(postedToSw).toContainEqual({ type: 'CLEAR_PAE_OFFLINE' }));
    await vi.waitFor(() => expect(unregister).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(cacheDelete).toHaveBeenCalledWith('alloflow-pae-offline-v1'));
    expect($('pae-offline-clear-btn').hidden).toBe(true);

    // Verify 12-language localization including Arabic RTL
    const waveGKeys = [
      'offlineHomeTitle', 'offlineHomeSaveBtn', 'offlineHomeClearBtn',
      'offlineHomeHint', 'offlineHomeDownloading', 'offlineHomeReady',
      'offlineHomeCleared', 'offlineHomeUnsupported', 'offlineHomeError',
    ];
    for (const code of data.i18n.order) {
      const strs = data.i18n.languages[code].strings;
      for (const k of waveGKeys) {
        expect(typeof strs[k], `${code}.${k}`).toBe('string');
        expect(strs[k].trim().length, `${code}.${k}`).toBeGreaterThan(2);
      }
      $('ui-lang').value = code;
      $('ui-lang').dispatchEvent(new win.Event('change'));
      expect($('pae-offline-save-btn').textContent).toBe(strs.offlineHomeSaveBtn);
      expect($('pae-offline-home-shortcut').textContent).toBe(strs.offlineHomeSaveBtn);
      expect($('pae-offline-clear-btn').textContent).toBe(strs.offlineHomeClearBtn);
    }
  });

  it('caches pae-study.html + manifest + manifest-listed MP3s in batches of 6, checks status, clears cache, and enforces strict allowlist in fetch handler', async () => {
    let activeMp3Fetches = 0;
    let maxMp3Concurrency = 0;
    const smallClips = {};
    for (let i = 1; i <= 14; i += 1) {
      const id = `clip-${String(i).padStart(2, '0')}`;
      smallClips[id] = { file: `${id}.mp3` };
    }
    // Include malicious/invalid manifest entries that MUST be ignored
    smallClips['../escape'] = { file: '../escape.mp3' };
    smallClips['query-bad'] = { file: 'clip-01.mp3?token=1' };
    const testManifest = { clipCount: 14, clips: smallClips };

    let online = true;
    const harness = createSwHarness({
      fetchImpl: async req => {
        const url = typeof req === 'string' ? req : req.url;
        if (!online) throw new Error('offline');
        if (url.endsWith('pae_audio/manifest.json')) {
          return makeFakeResponse(testManifest);
        }
        if (url.endsWith('pae-study.html')) {
          return makeFakeResponse('<!doctype html><title>PAE Live</title>');
        }
        if (/pae_audio\/clip-\d+\.mp3$/.test(url)) {
          activeMp3Fetches += 1;
          maxMp3Concurrency = Math.max(maxMp3Concurrency, activeMp3Fetches);
          await new Promise(r => setTimeout(r, 5));
          activeMp3Fetches -= 1;
          return makeFakeResponse('MP3:' + url);
        }
        return makeFakeResponse('NETWORK:' + url);
      },
    });

    // Install must NOT fetch any files or populate cache
    await harness.dispatchLifecycle('install');
    expect(harness.skipWaiting).toHaveBeenCalledOnce();
    expect(harness.swFetch).not.toHaveBeenCalled();

    // Activate deletes stale alloflow-pae-offline-v0 but preserves unrelated caches
    harness.stores.set('alloflow-pae-offline-v0', new Map());
    harness.stores.set('alloflow-packets-open-shell-v6', new Map());
    await harness.dispatchLifecycle('activate');
    expect(harness.stores.has('alloflow-pae-offline-v0')).toBe(false);
    expect(harness.stores.has('alloflow-packets-open-shell-v6')).toBe(true);
    expect(harness.claim).toHaveBeenCalledOnce();

    // Cross-origin message MUST be ignored
    const evilMsgs = await harness.dispatchMessage(
      { type: 'CACHE_PAE_OFFLINE' },
      { msgOrigin: 'https://evil.example', sourceUrl: 'https://evil.example/hack.html' },
    );
    expect(evilMsgs).toHaveLength(0);
    expect(harness.stores.has('alloflow-pae-offline-v1')).toBe(false);

    // Same-origin CACHE_PAE_OFFLINE fills 2 + 14 = 16 files in batches of 6
    const msgs = await harness.dispatchMessage({ type: 'CACHE_PAE_OFFLINE' });
    expect(maxMp3Concurrency).toBeGreaterThan(1);
    expect(maxMp3Concurrency).toBeLessThanOrEqual(6);
    expect(msgs.some(m => m.type === 'PAE_OFFLINE_PROGRESS' && m.total === 16)).toBe(true);
    expect(msgs[msgs.length - 1]).toEqual({ type: 'PAE_OFFLINE_READY', cached: 16, total: 16 });
    expect(harness.stores.get('alloflow-pae-offline-v1').size).toBe(16);

    // CHECK_PAE_OFFLINE reports ready: true with exact count
    const statusMsgs = await harness.dispatchMessage({ type: 'CHECK_PAE_OFFLINE' });
    expect(statusMsgs).toEqual([{ type: 'PAE_OFFLINE_STATUS', cached: 16, total: 16, ready: true }]);

    // Fetch allowlist rejections (must NOT call respondWith)
    expect(harness.dispatchFetch('https://alloflow.example/pae-study.html', { method: 'POST' }).responded).toBe(false);
    expect(harness.dispatchFetch('https://alloflow.example/pae-study.html?v=abc123').responded).toBe(false);
    expect(harness.dispatchFetch('https://alloflow.example/pae_audio/clip-01.mp3?sig=1').responded).toBe(false);
    expect(harness.dispatchFetch('https://alloflow.example/index.html').responded).toBe(false);
    expect(harness.dispatchFetch('https://alloflow.example/student-hours.csv').responded).toBe(false);
    expect(harness.dispatchFetch('https://alloflow.example/sub/pae-study.html').responded).toBe(false);
    expect(harness.dispatchFetch('https://other.example/pae-study.html').responded).toBe(false);

    // Allowlisted MP3 is served cache-first (zero network calls!)
    harness.swFetch.mockClear();
    const mp3Fetch = harness.dispatchFetch('https://alloflow.example/pae_audio/clip-01.mp3');
    expect(mp3Fetch.responded).toBe(true);
    const mp3Resp = await mp3Fetch.responsePromise;
    expect(await mp3Resp.text()).toContain('MP3:./pae_audio/clip-01.mp3');
    expect(harness.swFetch).not.toHaveBeenCalled();

    // Unlisted MP3 is NEVER cached (passes straight through to network)
    const unlistedFetch = harness.dispatchFetch('https://alloflow.example/pae_audio/not-in-manifest.mp3');
    expect(unlistedFetch.responded).toBe(true);
    const unlistedResp = await unlistedFetch.responsePromise;
    expect(await unlistedResp.text()).toContain('NETWORK:https://alloflow.example/pae_audio/not-in-manifest.mp3');
    expect(harness.stores.get('alloflow-pae-offline-v1').size).toBe(16);

    // Offline fallback serves cached pae-study.html when network fails
    online = false;
    const offlinePage = harness.dispatchFetch('https://alloflow.example/pae-study.html');
    expect(offlinePage.responded).toBe(true);
    expect(await (await offlinePage.responsePromise).text()).toContain('PAE Live');

    // CLEAR_PAE_OFFLINE deletes cache and resets status
    const clearedMsgs = await harness.dispatchMessage({ type: 'CLEAR_PAE_OFFLINE' });
    expect(clearedMsgs).toEqual([{ type: 'PAE_OFFLINE_CLEARED' }]);
    expect(harness.stores.has('alloflow-pae-offline-v1')).toBe(false);
    const postClearStatus = await harness.dispatchMessage({ type: 'CHECK_PAE_OFFLINE' });
    expect(postClearStatus).toEqual([{ type: 'PAE_OFFLINE_STATUS', cached: 0, total: 0, ready: false }]);
  });

  it('handles the real 237-clip pae_audio/manifest.json cleanly (239 total cached entries)', async () => {
    const harness = createSwHarness({
      fetchImpl: async req => {
        const url = typeof req === 'string' ? req : req.url;
        if (url.endsWith('pae_audio/manifest.json')) return makeFakeResponse(manifestJson);
        if (url.endsWith('pae-study.html')) return makeFakeResponse('<!doctype html>');
        return makeFakeResponse('OK');
      },
    });
    const msgs = await harness.dispatchMessage({ type: 'CACHE_PAE_OFFLINE' });
    expect(msgs[msgs.length - 1]).toEqual({ type: 'PAE_OFFLINE_READY', cached: 239, total: 239 });
    expect(harness.stores.get('alloflow-pae-offline-v1').size).toBe(239);
  });
});
