import { createHash, webcrypto } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { paeWorker } from './pae_worker_harness.js';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const studyHtmlSource = readFileSync(resolve(root, 'dev-tools/pae-study/study.html'), 'utf8');
const page = readFileSync(resolve(root, 'pae-library.html'), 'utf8');
const manifestJson = JSON.parse(readFileSync(resolve(root, 'pae_audio/manifest.json'), 'utf8'));
const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const scriptBody = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function openStudyPage({ beforeParse, html = page, url = 'https://alloflow.example/pae-library.html' } = {}) {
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

    // Zero forbidden storage, network, or dynamic code execution in pae-library.html
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(/.test(scriptBody)).toBe(false);
    expect(/https?:\/\//i.test(scriptBody)).toBe(false);

    // 3-way mirror parity for pae-offline-sw.js, pae-library.html, and test_prep_hub_module.js
    const mirrorDirs = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'];
    for (const file of ['pae-offline-sw.js', 'pae-study.html', 'pae-library.html', 'test_prep_hub_module.js']) {
      const rootBytes = readFileSync(resolve(root, file), 'utf8');
      for (const dir of mirrorDirs) {
        const dest = resolve(root, dir, file);
        if (existsSync(dest)) {
          expect(readFileSync(dest, 'utf8'), `${dir}/${file}`).toBe(rootBytes);
        }
      }
    }

    // TEST_PREP_PAE_BUNDLE.librarySha256 matches built pae-library.html
    const hubSource = readFileSync(resolve(root, 'test_prep_hub_module.js'), 'utf8');
    expect(hubSource).toContain(`"librarySha256":"${sha256(page)}"`);

    // 237/237 audio manifest count intact
    expect(manifestJson.clipCount).toBe(237);
    expect(Object.keys(manifestJson.clips)).toHaveLength(237);
  });

  it('NEVER auto-registers pae-offline-sw.js on page load and handles file:// or unsupported browsers gracefully', async () => {
    const register = vi.fn();
    const getRegistration = vi.fn(async () => undefined);
    const fresh = openStudyPage({
      url: 'https://alloflow.example/pae-library.html',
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
    expect(fresh.$('pae-offline-save-btn').textContent).toContain('(~' + Math.round(data.offlineSizes.en.fullLibraryBytes / 1e6) + ' MB)');
    expect(fresh.$('pae-offline-save-btn').hidden).toBe(false);
    expect(fresh.$('pae-offline-progress-link').hidden).toBe(true);
    const tracks = [...fresh.$('pae-offline-track-buttons').querySelectorAll('[data-offline-track]')];
    expect(tracks).toHaveLength(5);
    for (const b of tracks) expect(b.querySelector('bdi[dir="ltr"]').textContent).toMatch(/ MB\)/);

    // Opening over file:// shows graceful message without throwing or calling register
    const fileSession = openStudyPage({
      url: 'file:///C:/Users/learner/pae-library.html',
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
    const denied = openStudyPage({
      beforeParse(w) {
        Object.defineProperty(w.navigator, 'serviceWorker', {
          get() { throw new w.DOMException('Blocked', 'SecurityError'); },
        });
      },
    });
    for (const { win, $, click } of [fileSession, denied]) {
      expect($('pae-offline-save-btn').hidden).toBe(true);
      expect($('pae-offline-home-shortcut').hidden).toBe(true);
      expect($('pae-offline-tracks-box').hidden).toBe(true);
      expect($('pae-offline-clear-btn').hidden).toBe(true);
      expect($('pae-offline-progress-link').hidden).toBe(false);
      $('more-tools-offline').open = true;
      click('pae-offline-progress-link');
      expect(win.document.activeElement).toBe($('save-bottom'));
      $('ui-lang').value = 'ar';
      $('ui-lang').dispatchEvent(new win.Event('change'));
      const hint = $('pae-offline-home-panel').querySelector('[data-i18n="offlineHomeUnsupported"]');
      expect(hint.textContent).toBe(data.i18n.languages.ar.strings.offlineHomeUnsupported);
    }
    expect(register).not.toHaveBeenCalled();
  });

  it('registers ./pae-offline-sw.js only on explicit click, tracks live progress, reveals Remove Offline Copy, clears cleanly, and localizes across all 16 languages', async () => {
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
      scope: 'https://alloflow.example/pae-',
      active: fakeWorker,
      unregister,
    };
    const register = vi.fn(async () => fakeReg);
    const getRegistration = vi.fn(async () => undefined);

    const { win, $, click } = openStudyPage({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        w.confirm = () => true;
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
    await vi.waitFor(() => expect(register).toHaveBeenCalledWith('./pae-offline-sw.js', { scope: './pae-', updateViaCache: 'none' }));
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

    // Click Remove Offline Copy -> sends CLEAR_PAE_OFFLINE, leaves other workers and unrelated caches alone
    click('pae-offline-clear-btn');
    await vi.waitFor(() => expect(postedToSw).toContainEqual({ type: 'CLEAR_PAE_OFFLINE' }));
    expect(unregister).not.toHaveBeenCalled();
    expect(cacheDelete).not.toHaveBeenCalled();
    for (const fn of swListeners) fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_CLEARED' } });
    expect($('pae-offline-clear-btn').hidden).toBe(true);

    // Verify 16-language localization including Arabic RTL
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
      const size = Math.round(data.offlineSizes[code].fullLibraryBytes / 1e6);
      const expected = strs.offlineHomeSaveBtn + ' (~' + size + ' MB)';
      expect($('pae-offline-save-btn').textContent).toBe(expected);
      expect($('pae-offline-home-shortcut').textContent).toBe(expected);
      expect($('pae-offline-clear-btn').textContent).toBe(strs.offlineHomeClearBtn);
    }
  });


  const save = { type: 'CACHE_PAE_OFFLINE', homeLang: 'en' };
  const check = { type: 'CHECK_PAE_OFFLINE', verify: true };
  const origin = 'https://alloflow.example';
  it('ignores off-site and unrelated clients, unknown languages, and unsafe requests', async () => {
    const h = paeWorker();
    expect(await h.message(save, 'https://other.example')).toEqual([]);
    expect(await h.message(save, origin, '/packets.html')).toEqual([]);
    expect(await h.message({ ...save, homeLang: '../so' })).toEqual([]);
    expect(await h.message({ ...save, mode: 'other' })).toEqual([]);
    expect(h.stores.size).toBe(0);
    expect(h.requests).toEqual([]);
    expect(h.fetch('pae-study.html', { method: 'POST' })).toBeUndefined();
    for (const bad of ['pae-study.html?v=abc123', 'pae-study.html?name=123', 'pae-library.html?lang=xx',
      'pae-library.html?goal=unknown', 'pae-library.html?theme=rainbow', 'pae-library.html?large=2',
      'pae-study.html?quiet=0', 'pae-library.html?lang=en&goal=english&email=a@b.example',
      'pae_audio/not-in-manifest.mp3', 'pae_bridge_audio/goal.mp3?x=1', 'pae_audio/manifest.json',
      'index.html', 'sub/pae-study.html', 'https://other.example/pae-study.html']) expect(h.fetch(bad)).toBeUndefined();
  });

  it('asks only neighboring study tabs to recheck and never broadcasts a language, progress or request ID', async () => {
    const alerts = [];
    const peer = (id, url) => ({ id, url: new URL(url, origin).href, postMessage: msg => alerts.push([id, msg]) });
    const h = paeWorker({ clients: [
      peer('sender', '/pae-study.html'),
      peer('library', '/pae-library?lang=ar#coach'),
      peer('second', '/pae-study.html?shared=1'),
      peer('outside', '/lessons/pae-study.html'),
      peer('another tool', '/pae-other.html'),
      peer('different site', 'https://other.example/pae-study.html'),
      { ...peer('closed', '/pae-library.html'), postMessage() { throw Error('Tab closed'); } }
    ] });
    const changed = [['library', { type: 'PAE_OFFLINE_CHANGED' }], ['second', { type: 'PAE_OFFLINE_CHANGED' }]];
    const result = await h.message({ ...save, mode: 'guided', homeLang: 'so', requestId: 17 });
    expect(result.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', lang: 'so', requestId: 17 });
    expect(alerts.splice(0)).toEqual(changed);
    await h.message({ ...check, verify: false });
    expect(alerts).toEqual([]);
    h.saved.delete(h.url('pae_bridge_audio/intro.mp3'));
    expect((await h.message({ ...check, mode: 'guided' })).at(-1).ready).toBe(false);
    expect(alerts.splice(0)).toEqual(changed);
    await h.message({ type: 'CLEAR_PAE_OFFLINE', requestId: 19 });
    expect(alerts).toEqual([['library', { type: 'PAE_OFFLINE_CLEARED' }], ['second', { type: 'PAE_OFFLINE_CLEARED' }]]);
  });

  it('finishes a removal before a neighboring tab can report an old copy or start a fresh save', async () => {
    const h = paeWorker();
    const guided = { ...save, mode: 'guided' };
    await h.message(guided);
    const removing = h.message({ type: 'CLEAR_PAE_OFFLINE' });
    const status = h.message({ ...check, verify: false, mode: 'guided' }, origin, '/pae-library.html', 'library');
    expect((await removing).at(-1).type).toBe('PAE_OFFLINE_CLEARED');
    expect((await status).at(-1)).toMatchObject({ ready: false, present: false });
    const duringSave = h.message(guided);
    const cancel = h.message({ type: 'CLEAR_PAE_OFFLINE' }, origin, '/pae-library.html', 'library');
    const retry = h.message(guided);
    expect((await duringSave).some(msg => msg.type === 'PAE_OFFLINE_READY')).toBe(false);
    expect((await cancel).at(-1).type).toBe('PAE_OFFLINE_CLEARED');
    expect((await retry).at(-1).type).toBe('PAE_OFFLINE_READY');
    expect((await h.message({ ...check, mode: 'guided' })).at(-1)).toMatchObject({ ready: true });
  });

  it('checks every saved file, including the actual English banks and selected language, then serves offline pages and ranges', async () => {
    const h = paeWorker();
    const bridgeClips = Object.values(JSON.parse(readFileSync(resolve(root, 'pae_bridge_audio/manifest.json'), 'utf8')).clips);
    const sharedBridge = bridgeClips.filter(c => c.lang === 'en' || (c.category === 'card-local' && c.file.endsWith('/card-pol-09.mp3')));
    const sharedCoreBridge = sharedBridge.filter(c => c.core === 1);
    const sharedLibraryBridge = sharedBridge.filter(c => c.core === 0);
    const somaliBridge = bridgeClips.filter(c => c.lang === 'so');
    expect(sharedCoreBridge).toHaveLength(147);
    expect(sharedLibraryBridge).toHaveLength(1940);
    expect(sharedCoreBridge.some(c => c.file.startsWith('ch-hiset-'))).toBe(false);
    expect(sharedLibraryBridge.filter(c => c.file.startsWith('ch-hiset-'))).toHaveLength(11);
    expect(somaliBridge).toHaveLength(79);
    const total = 237 + 60 + 11 + sharedBridge.length + 2;
    const replies = await h.message(save, origin, '/pae-library.html?lang=en');
    expect(replies[0]).toMatchObject({ type: 'PAE_OFFLINE_PROGRESS', cached: 0, total });
    expect(replies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', cached: total, total, libraryReady: true });
    expect(h.saved.size).toBe(total);
    expect(new Set(h.requests).size).toBe(total);
    expect(h.requests.filter(path => path.startsWith('pae_audio/'))).toHaveLength(237);
    expect((await h.message(check)).at(-1)).toMatchObject({ ready: true, cached: total, total, libraryReady: true });
    expect((await h.message({ ...check, homeLang: 'so' })).at(-1)).toMatchObject({
      ready: false, libraryReady: false, total: total + 59 + 48 + somaliBridge.length,
    });
    const arabic = await h.message({ ...save, homeLang: 'ar', mode: 'guided' });
    expect(arabic.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', libraryReady: false });
    expect((await h.message({ ...check, mode: 'guided', homeLang: 'ar' })).at(-1)).toMatchObject({ ready: true, libraryReady: false });
    h.offline();
    h.requests.length = 0;
    for (const url of [
      'pae-study.html?lang=ar',
      'pae-study.html?lang=pt-BR',
      'pae-study?v=1234abcd',
      'pae-study.html?shared=1',
      'pae-study.html?lang=ar&theme=night&large=1&quiet=1',
      'pae-library.html?lang=en',
      'pae-library.html?lang=en&goal=english&theme=contrast&large=1&quiet=1',
    ]) {
      const bytes = await (await h.fetch(url)).text();
      expect(sha256(bytes)).toBe(sha256(readFileSync(resolve(root, url.includes('library') ? 'pae-library.html' : 'pae-study.html'))));
    }
    const file = 'pae_bridge_audio/goal.mp3';
    const mp3 = readFileSync(resolve(root, file));
    for (const [range, start, end] of [['bytes=0-7', 0, 7], ['bytes=-4', mp3.length-4, mp3.length-1], ['bytes=8-', 8, mp3.length-1]]) {
      const part = await h.fetch(file, { range });
      expect(part.status).toBe(206);
      expect(part.headers.get('Content-Range')).toBe('bytes ' + start + '-' + end + '/' + mp3.length);
      expect(sha256(Buffer.from(await part.arrayBuffer()))).toBe(sha256(mp3.subarray(start, end + 1)));
    }
    for (const range of ['bytes=9-3', 'bytes=-', 'bytes=0-1,2-3', 'bytes=999999999-']) {
      expect((await h.fetch(file, { range })).status).toBe(416);
    }
    expect(h.requests).toEqual([]);
  }, 60000);

  it('includes both pages in pack sizes and gets back to the guide if the optional library is missing', async () => {
    const h = paeWorker();
    const html = readFileSync(resolve(root, 'pae-study.html'), 'utf8');
    const course = JSON.parse(html.match(/id="lesson-data">(.+?)<\/script>/)[1]);
    for (const lang of h.catalog.languages) {
      for (const mode of ['guided', 'library']) {
        const rows = Object.values(h.catalog.files).filter(([, , core, code]) =>
          (core || mode === 'library') && (!code || code === lang));
        expect(course.sizes[lang][mode]).toBe(rows.reduce((sum, [, bytes]) => sum + bytes, 0));
      }
      const status = (await h.message({ type: 'CHECK_PAE_OFFLINE', mode: 'library', homeLang: lang })).at(-1);
      expect(data.offlineSizes[lang].fullLibraryBytes).toBe(course.sizes[lang].library);
      expect(data.offlineSizes[lang].fullLibraryBytes).toBe(status.fullLibraryBytes);
      expect(data.offlineSizes[lang].trackSizes).toEqual({ ...status.trackSizes });
    }
    await h.message({ ...save, mode: 'guided', homeLang: 'ar' });
    const link = 'pae-library.html?lang=ar&shared=1&v=abcdef12';
    expect((await h.fetch(link)).status).toBe(200);
    h.offline();
    const result = await h.fetch(link);
    expect(result.status).toBe(302);
    expect(result.headers.get('location')).toBe(h.url('pae-study.html?lang=ar&shared=1#library-offline'));
    expect(await (await h.fetch(result.headers.get('location'))).text()).toBe(html);
    const handoffLink = 'pae-library.html?lang=ar&goal=english&theme=night&large=1&quiet=1&shared=1&v=abcdef12';
    const handoffRedirect = await h.fetch(handoffLink);
    expect(handoffRedirect.status).toBe(302);
    expect(handoffRedirect.headers.get('location')).toBe(h.url('pae-study.html?lang=ar&shared=1&theme=night&large=1&quiet=1#library-offline'));
    expect(await (await h.fetch(handoffRedirect.headers.get('location'))).text()).toBe(html);
    await expect(h.fetch(link, { mode: 'cors' })).rejects.toThrow('Offline');
  }, 20000);

  it('uses the verified page when a Wi-Fi connection returns a truncated or changed 200 response', async () => {
    const file = 'pae-study.html';
    let mutation = null;
    const h = paeWorker({ alter: (path, bytes) => path === file && mutation ? mutation(bytes) : bytes });
    expect((await h.message({ ...save, mode: 'guided' })).at(-1).type).toBe('PAE_OFFLINE_READY');
    const full = readFileSync(resolve(root, file));
    const good = await h.fetch(file + '?lang=ar');
    expect(good.url).toBe(h.url(file) + '?lang=ar');
    for (mutation of [bytes => bytes.subarray(0, bytes.length - 100), bytes => {
      bytes[bytes.length - 100] ^= 1;
      return bytes;
    }]) {
      const response = await h.fetch(file);
      expect(sha256(Buffer.from(await response.arrayBuffer()))).toBe(sha256(full));
    }
  }, 20000);

  it('detects missing or corrupted bytes even when the cache count looks correct and repairs them without starting over', async () => {
    const clip = 'pae_bridge_audio/intro.mp3';
    const altered = readFileSync(resolve(root, clip));
    altered[altered.length-1] ^= 1;
    let bad = true;
    const h = paeWorker({ alter: (path, buf) => path === clip && bad ? altered : buf });
    const guided = { ...save, mode: 'guided' };
    expect((await h.message(guided)).at(-1).type).toBe('PAE_OFFLINE_ERROR');
    expect((await h.message(check)).at(-1)).toMatchObject({ ready: false, cached: 0, present: true });
    bad = false;
    expect((await h.message(guided)).at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', libraryReady: false });
    expect(h.requests.filter(url => url === 'pae_bridge_audio/language.mp3')).toHaveLength(1);
    const verify = { ...check, mode: 'guided' };
    expect((await h.message(verify)).at(-1).ready).toBe(true);
    h.saved.set(h.url(clip), new Response(altered));
    expect((await h.message(verify)).at(-1).ready).toBe(false);
    const reopened = paeWorker({ stores:h.stores });
    expect((await reopened.message({ ...verify, verify: false })).at(-1)).toMatchObject({ ready:false, available:[] });
    expect(reopened.requests).toEqual([]);
    h.saved.delete(h.url(clip));
    h.saved.set(h.url('unknown'), new Response('extra'));
    expect((await h.message({ ...verify, verify: false })).at(-1).ready).toBe(false);
    h.requests.length = 0;
    expect((await h.message(guided)).at(-1).type).toBe('PAE_OFFLINE_READY');
    expect(h.requests).toEqual([clip]);
  }, 15000);

  it('distinguishes an unrequested language from a damaged one and leaves other language packs playable', async () => {
    const h = paeWorker();
    await h.message({ ...save, homeLang: 'so', mode: 'guided' });
    const library = { ...save, homeLang: 'ar' };
    await h.message(library);
    const verify = { ...check, homeLang: 'so', mode: 'guided', requestId: 37 };
    expect((await h.message({ ...verify, homeLang:'fr', verify:false })).at(-1)).toMatchObject({
      ready:false, requested:false, available:['ar','so'], requestId:37
    });
    const clip = 'pae_multilingual_audio/so/pb-hlth-02.mp3';
    expect(h.saved.has(h.url(clip))).toBe(true);
    h.saved.set(h.url(clip), new Response('partial'));
    const events = await h.message(verify);
    expect(events.every(msg => msg.requestId === 37)).toBe(true);
    expect(events[0].type).toBe('PAE_OFFLINE_PROGRESS');
    expect(events.at(-1)).toMatchObject({ready:false, requested:true, available:['ar']});
    const other = paeWorker({stores:h.stores, online:false});
    expect((await other.message({ ...check, homeLang:'ar', verify:false })).at(-1).libraryReady).toBe(true);
    expect((await other.fetch('pae-library.html?lang=ar')).status).toBe(200);
    expect(other.requests).toEqual([]);
    h.requests.length = 0;
    await h.message({ ...save, mode:'guided', homeLang:'so' });
    expect(h.requests).toEqual([clip]);
  }, 60000);

  it('never serves altered page or range bytes from disk and keeps a neighboring installation during removal', async () => {
    const h = paeWorker();
    await h.message(save);
    const foreignClip = h.url('app/pae_bridge_audio/intro.mp3');
    const ownClip = 'pae_bridge_audio/intro.mp3';
    const foreignPointer = h.url('app/pae-offline-sw.js');
    const catalog = h.stores.get('alloflow-pae-v2-catalog');
    catalog.set(foreignPointer, new Response('other location'));
    h.saved.set(foreignClip, new Response('other audio'));
    h.saved.set(h.url(ownClip), new Response('wrong recording'));
    h.saved.set(h.url('pae-library.html'), new Response('<html>Wrong page</html>'));
    h.offline();
    expect((await h.fetch('pae-library.html')).headers.get('location')).toContain('pae-study.html#library-offline');
    await expect(h.fetch(ownClip, {range:'bytes=0-5'})).rejects.toThrow('Offline');
    await h.message({type:'CLEAR_PAE_OFFLINE'});
    expect([...catalog.keys()]).toEqual([foreignPointer]);
    expect([...h.saved.keys()]).toEqual([foreignClip]);
    expect((await h.message(check)).at(-1)).toMatchObject({ready:false,present:false});
  }, 60000);

  it('preserves prior verified downloads through a failed update and clears only study assets with an explicit request', async () => {
    const h = paeWorker();
    await h.message({ ...save, mode: 'guided' });
    const prior = h.saved;
    const source = h.source.replace(h.catalog.version, '11111111111111111111');
    const updated = paeWorker({ stores: h.stores, source, online: false });
    expect((await updated.message(check)).at(-1)).toMatchObject({ ready: false, stale: true });
    expect((await updated.message(save)).at(-1).type).toBe('PAE_OFFLINE_ERROR');
    expect(h.saved).toBe(prior);
    expect((await updated.fetch('pae-study.html')).status).toBe(200);
    let onReadyCheck;
    const next = paeWorker({ stores: h.stores, source, onReply(msg) {
      if (msg.type === 'PAE_OFFLINE_READY') {
        // A first click on Verify saved files must not hit a still-busy save.
        onReadyCheck = next.message({ ...check, mode: 'guided' });
      }
    } });
    expect((await next.message(save)).at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', libraryReady: true });
    expect((await onReadyCheck).at(-1)).toMatchObject({ type: 'PAE_OFFLINE_STATUS', ready: true, libraryReady: true });
    expect(h.saved).toBeUndefined();
    expect(next.requests).not.toContain('pae_bridge_audio/intro.mp3');
    h.stores.set('foreign-cache', new Map());
    h.stores.set('alloflow-pae-offline-v1', new Map());
    expect((await next.message({ type: 'CLEAR_PAE_OFFLINE' })).at(-1).type).toBe('PAE_OFFLINE_CLEARED');
    expect([...h.stores.keys()]).toEqual(['foreign-cache']);
    expect((await next.message(check)).at(-1)).toMatchObject({ ready: false, present: false, cached: 0 });
  }, 60000);

  it('signals PAE_OFFLINE_ERROR with quota: true on QuotaExceededError during cache.put() without corrupting prior verified downloads', async () => {
    const baseline = paeWorker();
    const version = baseline.catalog.version;
    const makeThrowingStore = (failAt, errFactory) => {
      const store = new Map();
      let writes = 0;
      store.set = (key, value) => {
        if (++writes >= failAt) throw errFactory();
        return Map.prototype.set.call(store, key, value);
      };
      return store;
    };

    // 1. QuotaExceededError by err.name during guided cache.put()
    const guidedQuota = paeWorker({
      stores: new Map([['alloflow-pae-v2-' + version, makeThrowingStore(2, () => {
        const err = new Error('Storage limit reached');
        err.name = 'QuotaExceededError';
        return err;
      })]]),
    });
    const guidedReplies = await guidedQuota.message({ ...save, mode: 'guided', homeLang: 'en', requestId: 42 });
    expect({ ...guidedReplies.at(-1) }).toEqual({
      type: 'PAE_OFFLINE_ERROR', quota: true, lang: 'en', library: false, requestId: 42,
    });
    expect(guidedQuota.stores.get('alloflow-pae-v2-catalog')).toBeUndefined();

    // 2. Quota error matched by message during library cache.put()
    const libraryQuota = paeWorker({
      stores: new Map([['alloflow-pae-v2-' + version, makeThrowingStore(1, () => new Error('Cache storage quota exceeded'))]]),
    });
    const libraryReplies = await libraryQuota.message({ ...save, mode: 'library', homeLang: 'so', requestId: 43 });
    expect({ ...libraryReplies.at(-1) }).toEqual({
      type: 'PAE_OFFLINE_ERROR', quota: true, lang: 'so', library: true, requestId: 43,
    });

    // 3. Non-quota cache.put() error must NOT claim quota: true
    const ioFailure = paeWorker({
      stores: new Map([['alloflow-pae-v2-' + version, makeThrowingStore(1, () => new Error('Disk I/O failed'))]]),
    });
    const ioReplies = await ioFailure.message({ ...save, mode: 'guided', homeLang: 'en', requestId: 44 });
    expect({ ...ioReplies.at(-1) }).toEqual({
      type: 'PAE_OFFLINE_ERROR', lang: 'en', library: false, requestId: 44,
    });
    expect(ioReplies.at(-1).quota).toBeUndefined();

    // 4. QuotaExceededError while updating preserves prior verified offline release
    const existing = paeWorker();
    expect((await existing.message({ ...save, mode: 'guided', homeLang: 'en' })).at(-1).type).toBe('PAE_OFFLINE_READY');
    const nextVersion = '22222222222222222222';
    existing.stores.set('alloflow-pae-v2-' + nextVersion, makeThrowingStore(1, () => {
      const err = new Error('The quota has been exceeded.');
      err.name = 'QuotaExceededError';
      return err;
    }));
    const upgraded = paeWorker({ stores: existing.stores, source: existing.source.replace(version, nextVersion) });
    const upgradeReplies = await upgraded.message({ ...save, mode: 'guided', homeLang: 'en', requestId: 45 });
    expect({ ...upgradeReplies.at(-1) }).toEqual({
      type: 'PAE_OFFLINE_ERROR', quota: true, lang: 'en', library: false, requestId: 45,
    });
    upgraded.offline();
    expect((await upgraded.fetch('pae-study.html')).status).toBe(200);
  }, 20000);

  it('tracks quota state in downloads.js and calls navigator.storage.persist() strictly opt-in on PAE_OFFLINE_READY', async () => {
    const src = readFileSync(resolve(root, 'dev-tools/pae-study/bridge/downloads.js'), 'utf8');
    const scriptURL = 'https://alloflow.example/pae-offline-sw.js';
    const scope = 'https://alloflow.example/pae-';
    let onMessage;
    const posted = [];
    const persist = vi.fn(async () => true);
    const worker = { scriptURL, state: 'activated', postMessage: vi.fn(msg => posted.push(msg)) };
    const reg = { scope, active: worker };
    const ctx = vm.createContext({
      URL,
      setTimeout,
      clearTimeout,
      location: { href: 'https://alloflow.example/pae-study.html', origin: 'https://alloflow.example', protocol: 'https:' },
      window: { isSecureContext: true },
      navigator: {
        serviceWorker: {
          addEventListener(type, fn) { if (type === 'message') onMessage = fn; },
          getRegistration: vi.fn(async () => reg),
          register: vi.fn(async () => reg),
        },
        storage: { persist },
      },
      course: { languages: [{ code: 'en' }, { code: 'ar' }] },
      practiceRecordings: { checkAudio: vi.fn(async () => true) },
    });
    vm.runInContext(src + '\nthis.offlineCopies = offlineCopies;', ctx, { filename: 'downloads.js' });
    const updates = [];
    const downloads = ctx.offlineCopies(s => updates.push({ ...s }));
    const send = data => onMessage({ origin: 'https://alloflow.example', source: worker, data });

    // Never calls persist() on load or passive check()
    expect(downloads.state.quota).toBe(false);
    expect(downloads.state.error).toBe('');
    expect(persist).not.toHaveBeenCalled();

    await downloads.check('en');
    await send({ type: 'PAE_OFFLINE_STATUS', lang: 'en', ready: false, present: false, available: [], requestId: posted.at(-1).requestId });
    expect(persist).not.toHaveBeenCalled();
    expect(downloads.state.quota).toBe(false);

    // Active download hitting QuotaExceededError sets quota=true and error='storageFull'
    await downloads.run('en', 'library');
    await send({ type: 'PAE_OFFLINE_ERROR', quota: true, lang: 'en', library: true, requestId: posted.at(-1).requestId });
    expect(downloads.state.quota).toBe(true);
    expect(downloads.state.error).toBe('storageFull');
    expect(downloads.state.present).toBe(true);
    expect(persist).not.toHaveBeenCalled();

    // Language switch clears quota flag
    await downloads.check('ar');
    expect(downloads.state.quota).toBe(false);
    expect(downloads.state.error).toBe('');

    // Non-busy PAE_OFFLINE_ERROR with quota: true also sets quota=true and error='storageFull'
    await send({ type: 'PAE_OFFLINE_ERROR', quota: true, lang: 'ar', library: false });
    expect(downloads.state.quota).toBe(true);
    expect(downloads.state.error).toBe('storageFull');

    // New run() clears quota flag; PAE_OFFLINE_READY calls persist() once
    await downloads.run('ar', 'guided');
    expect(downloads.state.quota).toBe(false);
    expect(downloads.state.error).toBe('');
    await send({ type: 'PAE_OFFLINE_READY', lang: 'ar', cached: 10, total: 10, libraryReady: false, available: ['ar'], requestId: posted.at(-1).requestId });
    expect(downloads.state.ready).toBe(true);
    expect(downloads.state.quota).toBe(false);
    expect(downloads.state.error).toBe('');
    expect(persist).toHaveBeenCalledTimes(1);

    // PAE_OFFLINE_CLEARED and non-quota error keep quota=false and do not call persist() again
    await send({ type: 'PAE_OFFLINE_CLEARED' });
    expect(downloads.state.quota).toBe(false);
    expect(downloads.state.error).toBe('removed');
    await send({ type: 'PAE_OFFLINE_ERROR', lang: 'ar', library: false });
    expect(downloads.state.quota).toBe(false);
    expect(downloads.state.error).toBe('missing');
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it('ships inline SVG home-screen icon and mobile web-app metadata in bridge.html and pae-study.html under strict CSP', () => {
    for (const rel of ['dev-tools/pae-study/bridge/bridge.html', 'pae-study.html']) {
      const markup = readFileSync(resolve(root, rel), 'utf8');
      const { window: win } = new JSDOM(markup);
      const doc = win.document;
      try {
        const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
        expect(csp, rel).toContain("default-src 'none'");
        expect(csp, rel).toContain("connect-src 'none'");
        expect(csp, rel).toContain("worker-src 'self'");
        expect(csp, rel).toContain("img-src data:");

        expect(doc.querySelector('meta[name="apple-mobile-web-app-capable"]')?.getAttribute('content'), rel).toBe('yes');
        expect(doc.querySelector('meta[name="apple-mobile-web-app-title"]')?.getAttribute('content'), rel).toBe('AlloFlow');

        const icon = doc.querySelector('link[rel="icon"]');
        expect(icon?.getAttribute('type'), rel).toBe('image/svg+xml');
        const iconHref = icon?.getAttribute('href') || '';
        expect(iconHref.startsWith('data:image/svg+xml,'), rel).toBe(true);
        const decodedIcon = decodeURIComponent(iconHref.slice('data:image/svg+xml,'.length));
        expect(decodedIcon.startsWith('<svg '), rel).toBe(true);
        expect(decodedIcon.endsWith('</svg>'), rel).toBe(true);

        const touchIcon = doc.querySelector('link[rel="apple-touch-icon"]');
        const touchHref = touchIcon?.getAttribute('href') || '';
        expect(touchHref.startsWith('data:image/svg+xml,'), rel).toBe(true);
        expect(/https?:\/\//i.test(iconHref), rel).toBe(false);
        expect(/https?:\/\//i.test(touchHref), rel).toBe(false);
      } finally {
        win.close();
      }
    }
  });

  it('caches per-language bridge clips and all 16 greeting previews for so, km, and fa guided packs with SHA-256 and 206 range checks', async () => {
    const bridgeManifest = JSON.parse(readFileSync(resolve(root, 'pae_bridge_audio/manifest.json'), 'utf8'));
    const extraPreviews = ['km', 'rn', 'ps', 'fa'].map(code => `pae_bridge_audio/${code}/card-pol-09.mp3`);
    const libPreviews = ['en', 'pt', 'fr', 'ar', 'so', 'sw', 'es', 'ht', 'vi', 'zh', 'ln', 'rw'].map(
      code => `pae_multilingual_audio/${code}/pb-pol-09.mp3`,
    );
    const allPreviews = [...libPreviews, ...extraPreviews];
    const spokenLocalKeys = ['language', 'goal', 'helptext', 'english', 'school', 'citizen', 'drive', 'health', 'job',
      'say', 'picture', 'letter', 'word', 'reply', 'check', 'good', 'again', 'done'];

    for (const [lang, expectedExtraCard, forbiddenClips] of [
      ['so', null, [
        'pae_bridge_audio/ar/goal.mp3',
        'pae_bridge_audio/km/goal.mp3',
        'pae_bridge_audio/km/card-hlth-01.mp3',
        'pae_bridge_audio/fa/card-hlth-01.mp3',
        'pae_multilingual_audio/ar/pb-hlth-01.mp3',
      ]],
      ['km', 'pae_bridge_audio/km/card-hlth-01.mp3', [
        'pae_bridge_audio/so/goal.mp3',
        'pae_bridge_audio/fa/goal.mp3',
        'pae_bridge_audio/fa/card-hlth-01.mp3',
        'pae_bridge_audio/rn/card-hlth-01.mp3',
        'pae_multilingual_audio/so/pb-hlth-01.mp3',
      ]],
      ['fa', 'pae_bridge_audio/fa/card-hlth-01.mp3', [
        'pae_bridge_audio/so/goal.mp3',
        'pae_bridge_audio/km/goal.mp3',
        'pae_bridge_audio/km/card-hlth-01.mp3',
        'pae_bridge_audio/ps/card-hlth-01.mp3',
        'pae_multilingual_audio/ar/pb-hlth-01.mp3',
      ]],
    ]) {
      const h = paeWorker();
      const replies = await h.message({ ...save, mode: 'guided', homeLang: lang, requestId: 71 });
      expect(replies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', lang, library: false, libraryReady: false, requestId: 71 });

      // All 16 greeting previews must be cached offline for every guided pack
      for (const preview of allPreviews) {
        expect(h.saved.has(h.url(preview)), `${lang} missing preview ${preview}`).toBe(true);
      }
      // All 46 localized UI instruction, consent & reading-comfort clips for this language must be cached
      const ownUiClips = Object.values(bridgeManifest.clips)
        .filter(c => c.lang === lang && c.category === 'ui-local')
        .map(c => 'pae_bridge_audio/' + c.file);
      expect(ownUiClips, `${lang} ui-local count`).toHaveLength(46);
      for (const key of [...spokenLocalKeys, 'startintro', 'lab', 'privacynotice', 'privacy', 'download', 'verify', 'audiotest', 'revisitnote', 'largetext', 'highcontrast', 'nightmode']) {
        const file = `pae_bridge_audio/${lang}/${key}.mp3`;
        expect(ownUiClips, `${lang} manifest missing ${file}`).toContain(file);
        expect(h.saved.has(h.url(file)), `${lang} missing ${file}`).toBe(true);
      }
      for (const file of ['pae_bridge_audio/largetext.mp3', 'pae_bridge_audio/highcontrast.mp3', 'pae_bridge_audio/nightmode.mp3']) {
        expect(h.saved.has(h.url(file)), `${lang} guided missing EN ${file}`).toBe(true);
      }
      for (const file of ownUiClips) {
        expect(h.saved.has(h.url(file)), `${lang} missing ui clip ${file}`).toBe(true);
      }
      // For km/fa, every card-local gloss clip in bridge manifest for this language must be cached
      const ownCardClips = Object.values(bridgeManifest.clips)
        .filter(c => c.lang === lang && c.category === 'card-local')
        .map(c => 'pae_bridge_audio/' + c.file);
      if (expectedExtraCard) {
        expect(ownCardClips.length).toBeGreaterThanOrEqual(66);
        expect(ownCardClips).toContain(expectedExtraCard);
        for (const file of ownCardClips) {
          expect(h.saved.has(h.url(file)), `${lang} missing card clip ${file}`).toBe(true);
        }
      } else {
        expect(ownCardClips).toHaveLength(0);
      }
      // Exhaustively confirm zero other-language clips or library-only USCIS clips leaked into guided packs
      for (const other of forbiddenClips) {
        expect(h.saved.has(h.url(other)), `${lang} should exclude ${other}`).toBe(false);
      }
      let guidedBytes = 0;
      for (const cachedUrl of h.saved.keys()) {
        const rel = cachedUrl.slice(h.url('').length);
        guidedBytes += h.catalog.files[rel][1];
        expect(h.catalog.files[rel][2], `${lang} guided pack must include only core=1 file ${rel}`).toBe(1);
        expect(rel, `${lang} guided pack must exclude library-only clip ${rel}`).not.toMatch(/^pae_bridge_audio\/(?:uscis-|bmv-|casas-prac-|casas-doc-q-|casas-listen-|esol-q-|rp-model-|cna-math-|diag-|hiset-write-|hiset-lab-|nmrc-(?:ans|q)-|diglit-mod-|cna-exam-|cdl-exam-|mcq-|diglit-task-|hiset-passage-|leslla-num-|lesson-|pron-pair-|esol-sent-|esol-gram-|story-|vocab-|pps-(?:portal|msg)-|math-read-|job-task-|lib-guide-|(?:[a-z]{2})\/(?:lib-|leslla-num-))/);
        const bridgeLang = /^pae_bridge_audio\/([a-z]{2})\//.exec(rel)?.[1];
        if (bridgeLang && bridgeLang !== lang) {
          expect(rel, `${lang} leaked foreign bridge clip ${rel}`).toMatch(/^pae_bridge_audio\/(?:km|rn|ps|fa)\/card-pol-09\.mp3$/);
        }
        const multiLang = /^pae_(?:multilingual|prelit)_audio\/([a-z]{2})\//.exec(rel)?.[1];
        if (multiLang && multiLang !== 'en' && multiLang !== lang) {
          expect(rel, `${lang} leaked foreign library clip ${rel}`).toMatch(/^pae_multilingual_audio\/[a-z]{2}\/pb-pol-09\.mp3$/);
        }
      }
      expect(guidedBytes, `${lang} guided pack should stay compact`).toBeLessThan(12_000_000);

      // Full SHA-256 verification passes cleanly
      expect((await h.message({ ...check, mode: 'guided', homeLang: lang })).at(-1)).toMatchObject({
        ready: true, libraryReady: false, available: [lang],
      });

      // Offline 206 byte-range serving & tamper rejection on localized bridge clips
      h.offline();
      h.requests.length = 0;
      const probeFiles = [
        `pae_bridge_audio/${lang}/helptext.mp3`,
        expectedExtraCard || 'pae_bridge_audio/km/card-pol-09.mp3',
      ];
      for (const clip of probeFiles) {
        const mp3 = readFileSync(resolve(root, clip));
        const part = await h.fetch(clip, { range: 'bytes=0-15' });
        expect(part.status, `${lang} 206 ${clip}`).toBe(206);
        expect(part.headers.get('Content-Type')).toBe('audio/mpeg');
        expect(part.headers.get('Content-Range')).toBe(`bytes 0-15/${mp3.length}`);
        expect(sha256(Buffer.from(await part.arrayBuffer()))).toBe(sha256(mp3.subarray(0, 16)));
      }
      expect(h.requests).toEqual([]);

      // Corrupted localized bridge clip must be rejected offline and caught by verify check
      const target = probeFiles[0];
      h.saved.set(h.url(target), new Response('tampered-bytes'));
      await expect(h.fetch(target, { range: 'bytes=0-7' })).rejects.toThrow('Offline');
      expect((await h.message({ ...check, mode: 'guided', homeLang: lang })).at(-1)).toMatchObject({
        ready: false, available: [],
      });

      // Clean removal purges all nested pae_bridge_audio/<lang>/*.mp3 entries via belongsHere()
      expect((await h.message({ type: 'CLEAR_PAE_OFFLINE' })).at(-1).type).toBe('PAE_OFFLINE_CLEARED');
      expect(h.saved).toBeUndefined();
    }
  }, 45000);

  it('excludes all 118 library-only USCIS clips from Guided downloads and serves them with SHA-256 and 206 ranges in Full Study Library downloads', async () => {
    const bridgeManifest = JSON.parse(readFileSync(resolve(root, 'pae_bridge_audio/manifest.json'), 'utf8'));
    const allClips = Object.values(bridgeManifest.clips);
    const civicsClips = allClips.filter(c => c.category === 'library-uscis-civics');
    const n400Clips = allClips.filter(c => c.category === 'library-uscis-n400');
    const uscisFiles = [...civicsClips, ...n400Clips].map(c => 'pae_bridge_audio/' + c.file);
    expect(civicsClips).toHaveLength(100);
    expect(n400Clips).toHaveLength(18);
    expect([...civicsClips, ...n400Clips].every(c => c.core === 0 && c.lang === 'en')).toBe(true);
    expect(uscisFiles).toContain('pae_bridge_audio/uscis-civics-001.mp3');
    expect(uscisFiles).toContain('pae_bridge_audio/uscis-n400-01.mp3');

    const h = paeWorker();
    for (const file of uscisFiles) {
      expect(h.catalog.files[file]?.[2], `${file} must have core=0`).toBe(0);
      expect(h.catalog.files[file]?.[3], `${file} must have locale=''`).toBe('');
    }

    // 1. Guided pack excludes all 118 USCIS library-only clips and stays compact
    const guidedReplies = await h.message({ ...save, mode: 'guided', homeLang: 'en', requestId: 81 });
    expect(guidedReplies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', lang: 'en', library: false, libraryReady: false, requestId: 81 });
    expect([...h.saved.keys()].filter(u => u.includes('/pae_bridge_audio/uscis-'))).toEqual([]);
    for (const file of uscisFiles) {
      expect(h.saved.has(h.url(file)), `guided should exclude ${file}`).toBe(false);
    }
    const guidedBytes = [...h.saved.keys()].reduce((sum, u) => sum + h.catalog.files[u.slice(h.url('').length)][1], 0);
    h.offline();
    await expect(h.fetch('pae_bridge_audio/uscis-civics-001.mp3')).rejects.toThrow('Offline');
    await expect(h.fetch('pae_bridge_audio/uscis-n400-01.mp3')).rejects.toThrow('Offline');

    // 2. Full Study Library pack includes, SHA-256 verifies, and serves all 118 USCIS clips offline with 206 byte ranges
    const lib = paeWorker({ stores: h.stores });
    const libReplies = await lib.message({ ...save, mode: 'library', homeLang: 'en', requestId: 82 });
    expect(libReplies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', lang: 'en', library: true, libraryReady: true, requestId: 82 });
    for (const file of uscisFiles) {
      expect(lib.saved.has(lib.url(file)), `library missing ${file}`).toBe(true);
    }
    const uscisTotalBytes = uscisFiles.reduce((sum, file) => sum + lib.catalog.files[file][1], 0);
    const libraryBytes = [...lib.saved.keys()].reduce((sum, u) => sum + lib.catalog.files[u.slice(lib.url('').length)][1], 0);
    expect(libraryBytes - guidedBytes).toBeGreaterThan(uscisTotalBytes);
    expect((await lib.message({ ...check, mode: 'library', homeLang: 'en' })).at(-1)).toMatchObject({
      ready: true, libraryReady: true, available: ['en'],
    });

    lib.offline();
    lib.requests.length = 0;
    for (const clip of ['pae_bridge_audio/uscis-civics-001.mp3', 'pae_bridge_audio/uscis-n400-01.mp3']) {
      const mp3 = readFileSync(resolve(root, clip));
      for (const [range, start, end] of [['bytes=0-15', 0, 15], ['bytes=-8', mp3.length - 8, mp3.length - 1]]) {
        const part = await lib.fetch(clip, { range });
        expect(part.status, `${clip} ${range}`).toBe(206);
        expect(part.headers.get('Content-Type')).toBe('audio/mpeg');
        expect(part.headers.get('Content-Range')).toBe(`bytes ${start}-${end}/${mp3.length}`);
        expect(sha256(Buffer.from(await part.arrayBuffer()))).toBe(sha256(mp3.subarray(start, end + 1)));
      }
      expect((await lib.fetch(clip, { range: 'bytes=999999999-' })).status).toBe(416);
    }
    expect(lib.requests).toEqual([]);

    // 3. Corrupted USCIS clip is refused offline and caught by verify check; CLEAR_PAE_OFFLINE removes all 118
    const tampered = 'pae_bridge_audio/uscis-civics-001.mp3';
    lib.saved.set(lib.url(tampered), new Response('corrupted-uscis-bytes'));
    await expect(lib.fetch(tampered, { range: 'bytes=0-7' })).rejects.toThrow('Offline');
    expect((await lib.message({ ...check, mode: 'library', homeLang: 'en' })).at(-1)).toMatchObject({
      ready: false, libraryReady: false,
    });
    expect((await lib.message({ type: 'CLEAR_PAE_OFFLINE' })).at(-1).type).toBe('PAE_OFFLINE_CLEARED');
    expect(lib.saved).toBeUndefined();
  }, 60000);

  it('scopes Phase 4–24 library-only studio, per-sentence read-along, PPS parent, dual minimal-pair, NMRC question, supplemental USCIS civics, read-along vocab, ESOL shadowing, Math in words, Career job-task, and 16-language lib-guide-* / leslla-num-* / km/fa lib-* clips strictly to library mode and chosen language', async () => {
    const bridgeManifest = JSON.parse(readFileSync(resolve(root, 'pae_bridge_audio/manifest.json'), 'utf8'));
    const allClips = Object.values(bridgeManifest.clips);
    expect(allClips).toHaveLength(3700);
    expect(allClips.filter(c => c.core === 1)).toHaveLength(1097);
    expect(allClips.filter(c => c.core === 0)).toHaveLength(2603);
    const civicsAns = allClips.filter(c => c.category === 'library-uscis-civics-ans');
    const bmvSigns = allClips.filter(c => c.category === 'library-bmv-sign');
    const casasPrac = allClips.filter(c => c.category === 'library-casas-prac');
    const rpModels = allClips.filter(c => c.category === 'library-rp-model');
    const n400Ans = allClips.filter(c => c.category === 'library-n400-ans');
    const cnaMath = allClips.filter(c => c.category === 'library-cna-math');
    const diagPrompts = allClips.filter(c => c.category === 'library-diag');
    const hisetWrite = allClips.filter(c => c.category === 'library-hiset-write');
    const nmrcAns = allClips.filter(c => c.category === 'library-nmrc-ans');
    const diglitMod = allClips.filter(c => c.category === 'library-diglit-mod');
    const cnaExam = allClips.filter(c => c.category === 'library-cna-exam');
    const cdlExam = allClips.filter(c => c.category === 'library-cdl-exam');
    const casasDocQ = allClips.filter(c => c.category === 'library-casas-doc-q');
    const esolQ = allClips.filter(c => c.category === 'library-esol-q');
    const mcqHiset = allClips.filter(c => c.category === 'library-mcq-hiset');
    const mcqCasas = allClips.filter(c => c.category === 'library-mcq-casas');
    const mcqUscis = allClips.filter(c => c.category === 'library-mcq-uscis');
    const mcqCna = allClips.filter(c => c.category === 'library-mcq-cna');
    const mcqCdl = allClips.filter(c => c.category === 'library-mcq-cdl');
    const mcqAcc = allClips.filter(c => c.category === 'library-mcq-acc');
    const diglitTask = allClips.filter(c => c.category === 'library-diglit-task');
    const hisetPassage = allClips.filter(c => c.category === 'library-hiset-passage');
    const lesllaNum = allClips.filter(c => c.category === 'library-leslla-numeracy');
    const domainLessons = allClips.filter(c => c.category === 'library-domain-lesson');
    const pronPairs = allClips.filter(c => /^pron-pair-\d+\.mp3$/.test(c.file));
    const pronPairWords = allClips.filter(c => /^pron-pair-\d+-[ab]\.mp3$/.test(c.file));
    const nmrcQuestions = allClips.filter(c => /^nmrc-q-[a-z0-9-]+\.mp3$/.test(c.file));
    const esolSent = allClips.filter(c => c.category === 'library-esol-sentence');
    const esolGram = allClips.filter(c => c.category === 'library-esol-grammar');
    const readAlongStories = allClips.filter(c => c.category === 'library-read-along');
    const readAlongSentences = allClips.filter(c => /^story-[a-z0-9-]+-s\d+\.mp3$/.test(c.file));
    const ppsParentClips = allClips.filter(c => /^pps-(?:portal|msg)-\d+\.mp3$/.test(c.file));
    const civicsSupQ = allClips.filter(c => c.category === 'library-uscis-civics-sup');
    const civicsSupAns = allClips.filter(c => c.category === 'library-uscis-civics-sup-ans');
    const readAlongVocab = allClips.filter(c => c.category === 'library-read-along-vocab');
    const esolShadow = allClips.filter(c => c.category === 'library-esol-shadow');
    const mathReading = allClips.filter(c => c.category === 'library-math-reading');
    const jobTask = allClips.filter(c => c.category === 'library-job-task');
    const vocabCards = allClips.filter(c => c.category === 'library-vocab-card');
    const casasListening = allClips.filter(c => c.category === 'library-casas-listening');
    const hisetLabs = allClips.filter(c => c.category === 'library-hiset-lab');
    const libGuideEn = allClips.filter(c => c.category === 'library-guide-en');
    const libGuideLocal = allClips.filter(c => c.category === 'library-guide-local');
    const lesllaLocal = allClips.filter(c => c.category === 'library-leslla-local');
    const faLibGuide = libGuideLocal.filter(c => c.lang === 'fa');
    const kmLibGuide = libGuideLocal.filter(c => c.lang === 'km');
    const faLeslla = lesllaLocal.filter(c => c.lang === 'fa');
    const kmLeslla = lesllaLocal.filter(c => c.lang === 'km');
    const faLib = allClips.filter(c => c.lang === 'fa' && (c.category === 'library-extra-pb' || c.category === 'library-extra-prelit'));
    const kmLib = allClips.filter(c => c.lang === 'km' && (c.category === 'library-extra-pb' || c.category === 'library-extra-prelit'));
    expect(civicsAns).toHaveLength(100);
    expect(bmvSigns).toHaveLength(18);
    expect(casasPrac).toHaveLength(40);
    expect(rpModels).toHaveLength(30);
    expect(n400Ans).toHaveLength(18);
    expect(cnaMath).toHaveLength(18);
    expect(diagPrompts).toHaveLength(30);
    expect(hisetWrite).toHaveLength(6);
    expect(nmrcAns).toHaveLength(24);
    expect(diglitMod).toHaveLength(14);
    expect(cnaExam).toHaveLength(20);
    expect(cdlExam).toHaveLength(20);
    expect(casasDocQ).toHaveLength(36);
    expect(esolQ).toHaveLength(50);
    expect(mcqHiset).toHaveLength(100);
    expect(mcqCasas).toHaveLength(100);
    expect(mcqUscis).toHaveLength(100);
    expect(mcqCna).toHaveLength(100);
    expect(mcqCdl).toHaveLength(100);
    expect(mcqAcc).toHaveLength(100);
    expect(diglitTask).toHaveLength(70);
    expect(hisetPassage).toHaveLength(12);
    expect(lesllaNum).toHaveLength(25);
    expect(domainLessons).toHaveLength(30);
    expect(pronPairs).toHaveLength(20);
    expect(pronPairWords).toHaveLength(40);
    expect(nmrcQuestions).toHaveLength(24);
    expect(esolSent).toHaveLength(20);
    expect(esolGram).toHaveLength(25);
    expect(readAlongStories).toHaveLength(12);
    expect(readAlongSentences).toHaveLength(72);
    expect(ppsParentClips).toHaveLength(11);
    expect(civicsSupQ).toHaveLength(72);
    expect(civicsSupAns).toHaveLength(72);
    expect(readAlongVocab).toHaveLength(52);
    expect(esolShadow).toHaveLength(75);
    expect(mathReading).toHaveLength(34);
    expect(jobTask).toHaveLength(14);
    expect(vocabCards).toHaveLength(60);
    expect(casasListening).toHaveLength(24);
    expect(hisetLabs).toHaveLength(12);
    expect(libGuideEn).toHaveLength(8);
    expect(libGuideLocal).toHaveLength(120);
    expect(lesllaLocal).toHaveLength(375);
    expect(faLibGuide).toHaveLength(8);
    expect(kmLibGuide).toHaveLength(8);
    expect(faLeslla).toHaveLength(25);
    expect(kmLeslla).toHaveLength(25);
    expect(faLib).toHaveLength(42);
    expect(kmLib).toHaveLength(42);
    const phase5Clips = [...rpModels, ...n400Ans, ...cnaMath, ...diagPrompts, ...hisetWrite];
    const phase6Clips = [...nmrcAns, ...diglitMod, ...cnaExam, ...cdlExam];
    const phase7Clips = [...casasDocQ, ...esolQ];
    const phase8Clips = [...mcqHiset, ...mcqCasas, ...mcqUscis, ...mcqCna, ...mcqCdl, ...mcqAcc, ...diglitTask, ...hisetPassage];
    const phase11Clips = [...domainLessons, ...pronPairs, ...esolSent, ...esolGram];
    const phase16Clips = [...casasListening, ...hisetLabs];
    const phase21Clips = [...readAlongSentences, ...ppsParentClips];
    const phase22Clips = [...pronPairWords, ...nmrcQuestions];
    const phase23Clips = [...civicsSupQ, ...civicsSupAns, ...readAlongVocab, ...esolShadow];
    const phase24Clips = [...mathReading, ...jobTask];
    const recentLibraryClips = [...phase5Clips, ...phase6Clips, ...phase7Clips, ...phase8Clips, ...lesllaNum, ...phase11Clips, ...readAlongStories, ...vocabCards, ...phase16Clips, ...libGuideEn, ...phase21Clips, ...phase22Clips, ...phase23Clips, ...phase24Clips];
    expect(phase5Clips).toHaveLength(102);
    expect(phase6Clips).toHaveLength(78);
    expect(phase7Clips).toHaveLength(86);
    expect(phase8Clips).toHaveLength(682);
    expect(phase11Clips).toHaveLength(95);
    expect(phase16Clips).toHaveLength(36);
    expect(phase21Clips).toHaveLength(83);
    expect(phase22Clips).toHaveLength(64);
    expect(phase23Clips).toHaveLength(271);
    expect(phase24Clips).toHaveLength(48);
    expect([...civicsAns, ...bmvSigns, ...casasPrac, ...recentLibraryClips, ...libGuideLocal, ...lesllaLocal, ...faLib, ...kmLib].every(c => c.core === 0)).toBe(true);
    expect(recentLibraryClips.every(c => c.lang === 'en')).toBe(true);

    // 1. Guided download includes EN largetext/highcontrast/nightmode and adds 0 bytes / 0 clips from shared library-only clips, 120 localized lib-guide-* clips, or 375 localized leslla-num-* clips
    const guided = paeWorker();
    for (const clip of recentLibraryClips) {
      const rel = 'pae_bridge_audio/' + clip.file;
      expect(guided.catalog.files[rel]?.[2], `${rel} must have core=0`).toBe(0);
      expect(guided.catalog.files[rel]?.[3], `${rel} must have locale=''`).toBe('');
    }
    for (const clip of [...libGuideLocal, ...lesllaLocal]) {
      const rel = 'pae_bridge_audio/' + clip.file;
      expect(guided.catalog.files[rel]?.[2], `${rel} must have core=0`).toBe(0);
      expect(guided.catalog.files[rel]?.[3], `${rel} must have locale=${clip.lang}`).toBe(clip.lang);
    }
    expect((await guided.message({ ...save, mode: 'guided', homeLang: 'en', requestId: 83 })).at(-1)).toMatchObject({
      type: 'PAE_OFFLINE_READY', lang: 'en', library: false, libraryReady: false, requestId: 83,
    });
    expect(guided.saved.has(guided.url('pae_bridge_audio/largetext.mp3'))).toBe(true);
    expect(guided.saved.has(guided.url('pae_bridge_audio/highcontrast.mp3'))).toBe(true);
    expect(guided.saved.has(guided.url('pae_bridge_audio/nightmode.mp3'))).toBe(true);
    for (const clip of [...recentLibraryClips, ...libGuideLocal, ...lesllaLocal]) {
      expect(guided.saved.has(guided.url('pae_bridge_audio/' + clip.file)), `guided must exclude ${clip.file}`).toBe(false);
    }

    // 2. Download Persian Full Study Library: includes all shared core=0 studio clips (Phase 4–8) + fa/lib-* only, excludes km/lib-*
    const h = paeWorker();
    const replies = await h.message({ ...save, mode: 'library', homeLang: 'fa', requestId: 84 });
    expect(replies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', lang: 'fa', library: true, libraryReady: true, requestId: 84 });
    const sampleShared = [
      'pae_bridge_audio/uscis-civics-ans-001.mp3',
      'pae_bridge_audio/' + bmvSigns[0].file,
      'pae_bridge_audio/' + casasPrac[0].file,
      'pae_bridge_audio/' + rpModels[0].file,
      'pae_bridge_audio/' + n400Ans[0].file,
      'pae_bridge_audio/' + cnaMath[0].file,
      'pae_bridge_audio/' + diagPrompts[0].file,
      'pae_bridge_audio/' + hisetWrite[0].file,
      'pae_bridge_audio/' + nmrcAns[0].file,
      'pae_bridge_audio/' + diglitMod[0].file,
      'pae_bridge_audio/' + cnaExam[0].file,
      'pae_bridge_audio/' + cdlExam[0].file,
      'pae_bridge_audio/' + casasDocQ[0].file,
      'pae_bridge_audio/' + esolQ[0].file,
      'pae_bridge_audio/' + mcqHiset[0].file,
      'pae_bridge_audio/' + mcqAcc[0].file,
      'pae_bridge_audio/' + diglitTask[0].file,
      'pae_bridge_audio/' + hisetPassage[0].file,
      'pae_bridge_audio/' + lesllaNum[0].file,
      'pae_bridge_audio/' + domainLessons[0].file,
      'pae_bridge_audio/' + pronPairs[0].file,
      'pae_bridge_audio/' + esolSent[0].file,
      'pae_bridge_audio/' + esolGram[0].file,
      'pae_bridge_audio/' + readAlongStories[0].file,
      'pae_bridge_audio/' + vocabCards[0].file,
      'pae_bridge_audio/' + casasListening[0].file,
      'pae_bridge_audio/' + hisetLabs[0].file,
      'pae_bridge_audio/' + libGuideEn[0].file,
      'pae_bridge_audio/story-efl1-metro-s1.mp3',
      'pae_bridge_audio/pps-portal-1.mp3',
      'pae_bridge_audio/pps-msg-1.mp3',
      'pae_bridge_audio/pron-pair-01-b.mp3',
      'pae_bridge_audio/nmrc-q-nmrc-hc-01.mp3',
      'pae_bridge_audio/uscis-civics-sup-veto.mp3',
      'pae_bridge_audio/uscis-civics-sup-ans-veto.mp3',
      'pae_bridge_audio/' + readAlongVocab[0].file,
      'pae_bridge_audio/' + esolShadow[0].file,
      'pae_bridge_audio/' + mathReading[0].file,
      'pae_bridge_audio/' + jobTask[0].file,
    ];
    for (const clip of recentLibraryClips) {
      expect(h.saved.has(h.url('pae_bridge_audio/' + clip.file)), `fa library missing ${clip.file}`).toBe(true);
    }
    for (const file of sampleShared) {
      expect(h.saved.has(h.url(file)), `fa library missing ${file}`).toBe(true);
    }
    for (const clip of [...faLib, ...faLibGuide, ...faLeslla]) {
      expect(h.saved.has(h.url('pae_bridge_audio/' + clip.file)), `fa library missing ${clip.file}`).toBe(true);
    }
    for (const clip of [...kmLib, ...kmLibGuide, ...kmLeslla]) {
      expect(h.saved.has(h.url('pae_bridge_audio/' + clip.file)), `fa library must exclude ${clip.file}`).toBe(false);
    }
    expect((await h.message({ ...check, mode: 'library', homeLang: 'fa' })).at(-1)).toMatchObject({
      ready: true, libraryReady: true, available: ['fa'], savedLangs: ['fa'],
    });

    // 3. Offline 206 byte-range serving for Phase 4–19 shared studio clips + fa/lib-*, fa/lib-guide-* & fa/leslla-num-* clips
    h.offline();
    h.requests.length = 0;
    for (const clip of [...sampleShared, 'pae_bridge_audio/' + faLib[0].file, 'pae_bridge_audio/' + faLibGuide[0].file, 'pae_bridge_audio/' + faLeslla[0].file]) {
      const mp3 = readFileSync(resolve(root, clip));
      const part = await h.fetch(clip, { range: 'bytes=0-15' });
      expect(part.status, `206 ${clip}`).toBe(206);
      expect(part.headers.get('Content-Type')).toBe('audio/mpeg');
      expect(part.headers.get('Content-Range')).toBe(`bytes 0-15/${mp3.length}`);
      expect(sha256(Buffer.from(await part.arrayBuffer()))).toBe(sha256(mp3.subarray(0, 16)));
    }
    expect(h.requests).toEqual([]);
  }, 60000);

  it('removes a single language pack via REMOVE_PAE_LANG while preserving remaining packs and foreign caches, and clears cleanly when the last pack is removed', async () => {
    const alerts = [];
    const peer = { id: 'peer', url: origin + '/pae-library.html', postMessage: msg => alerts.push(msg) };
    const h = paeWorker({ clients: [peer] });

    // Install Somali (guided) + Arabic (library)
    expect((await h.message({ ...save, homeLang: 'so', mode: 'guided' })).at(-1).type).toBe('PAE_OFFLINE_READY');
    expect((await h.message({ ...save, homeLang: 'ar', mode: 'library' })).at(-1).type).toBe('PAE_OFFLINE_READY');

    // Add a foreign installation entry in the same cache to verify belongsHere() protection
    const foreignUrl = h.url('other-app/pae_bridge_audio/so/goal.mp3');
    h.saved.set(foreignUrl, new Response('foreign-install'));
    expect(h.saved.has(h.url('pae_bridge_audio/so/goal.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae_multilingual_audio/so/pb-hlth-02.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/ar/goal.mp3'))).toBe(true);
    alerts.length = 0;

    // Remove Somali only -> Somali-specific clips deleted; shared + Arabic + library + foreign preserved
    const rmSo = await h.message({ type: 'REMOVE_PAE_LANG', homeLang: 'so', mode: 'guided', requestId: 91 });
    expect({ ...rmSo.at(-1) }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS', lang: 'so', ready: false, requested: false, present: true, available: ['ar'], requestId: 91,
    });
    expect(alerts.map(a => a.type)).toEqual(['PAE_OFFLINE_CHANGED']);
    expect(h.saved.has(h.url('pae_bridge_audio/so/goal.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_multilingual_audio/so/pb-hlth-02.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_multilingual_audio/so/pb-pol-09.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/ar/goal.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae-library.html'))).toBe(true);
    expect(h.saved.has(foreignUrl)).toBe(true);

    // Remaining Arabic library pack still passes full SHA-256 verification
    expect((await h.message({ ...check, homeLang: 'ar', mode: 'library' })).at(-1)).toMatchObject({
      ready: true, libraryReady: true, available: ['ar'],
    });

    // Remove Arabic (last language) -> delegates cleanly to purgeAll and emits PAE_OFFLINE_CLEARED without duplicate CHANGED
    alerts.length = 0;
    const rmAr = await h.message({ type: 'REMOVE_PAE_LANG', homeLang: 'ar', mode: 'guided', requestId: 92 });
    expect(rmAr).toHaveLength(1);
    expect({ ...rmAr[0] }).toEqual({ type: 'PAE_OFFLINE_CLEARED', requestId: 92 });
    expect(alerts.map(a => a.type)).toEqual(['PAE_OFFLINE_CLEARED']);
    expect([...h.saved.keys()]).toEqual([foreignUrl]);
  }, 60000);

  it('protects English and active shells during library-mode REMOVE_PAE_LANG while freeing both guided and library language assets with accurate savedLangs and bytes', async () => {
    // 1. Removing the only non-English library pack ('so') deletes all 186 Somali-exclusive files (guided + library + 8 so/lib-guide-* + 25 so/leslla-num-*),
    //    protects EN + EN lib-guide-* + pae-study.html + pae-library.html + greeting previews, and promotes savedLangs to ['en']
    const h = paeWorker();
    const ready = (await h.message({ ...save, homeLang: 'so', mode: 'library', requestId: 111 })).at(-1);
    expect(ready).toMatchObject({ type: 'PAE_OFFLINE_READY', lang: 'so', library: true, savedLangs: ['so'], available: ['so'], requestId: 111 });
    expect(ready.cachedFiles).toBe(h.saved.size);
    expect(ready.cachedBytes).toBeGreaterThan(10_000_000);
    expect(ready.langBytes.so).toBeGreaterThan(0);
    const soBytes = ready.langBytes.so;

    const rmSo = (await h.message({ type: 'REMOVE_PAE_LANG', homeLang: 'so', mode: 'library', requestId: 112 })).at(-1);
    expect({ ...rmSo }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS',
      lang: 'so',
      library: true,
      removed: true,
      removedLang: 'so',
      removedFiles: 46 + 8 + 25 + 59 + 48,
      removedBytes: soBytes,
      savedLangs: ['en'],
      available: ['en'],
      cachedBytes: ready.cachedBytes - soBytes,
      requestId: 112,
    });
    expect(h.saved.has(h.url('pae-study.html'))).toBe(true);
    expect(h.saved.has(h.url('pae-library.html'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/lib-guide-welcome.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/so/lib-guide-welcome.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_bridge_audio/so/leslla-num-money-01.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_multilingual_audio/so/pb-pol-09.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/so/goal.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_multilingual_audio/so/pb-hlth-02.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_prelit_audio/so/prelit-sight-01.mp3'))).toBe(false);
    expect((await h.message({ ...check, homeLang: 'en', mode: 'library' })).at(-1)).toMatchObject({
      ready: true, libraryReady: true, savedLangs: ['en'],
    });

    // 2. Attempting to remove 'en' in library mode is strictly protected (0 files deleted)
    const rmEn = (await h.message({ type: 'REMOVE_PAE_LANG', homeLang: 'en', mode: 'library', requestId: 113 })).at(-1);
    expect({ ...rmEn }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS', lang: 'en', library: true, removed: false, protected: true, removedFiles: 0, removedBytes: 0, savedLangs: ['en'], requestId: 113,
    });
    expect(h.saved.has(h.url('pae-library.html'))).toBe(true);

    // 3. Removing an extra library pack ('fa' via lang alias) alongside 'km' deletes all 186 fa-exclusive files
    //    (46 ui-local + 8 fa/lib-guide-* + 25 fa/leslla-num-* + 65 non-preview card-local + 42 lib-*) while preserving fa/card-pol-09.mp3, km/lib-guide-*, km/leslla-num-*, EN, and shells
    const multi = paeWorker();
    expect((await multi.message({ ...save, homeLang: 'fa', mode: 'library' })).at(-1).type).toBe('PAE_OFFLINE_READY');
    expect((await multi.message({ ...save, homeLang: 'km', mode: 'library' })).at(-1).type).toBe('PAE_OFFLINE_READY');
    const rmFa = (await multi.message({ type: 'REMOVE_PAE_LANG', lang: 'fa', mode: 'library', requestId: 114 })).at(-1);
    expect({ ...rmFa }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS', lang: 'fa', library: true, removed: true, removedLang: 'fa', removedFiles: 46 + 8 + 25 + 65 + 42, savedLangs: ['km'], requestId: 114,
    });
    expect(multi.saved.has(multi.url('pae_bridge_audio/fa/card-pol-09.mp3'))).toBe(true);
    expect(multi.saved.has(multi.url('pae_bridge_audio/fa/goal.mp3'))).toBe(false);
    expect(multi.saved.has(multi.url('pae_bridge_audio/fa/card-hlth-01.mp3'))).toBe(false);
    expect(multi.saved.has(multi.url('pae_bridge_audio/fa/lib-pb-lab-01.mp3'))).toBe(false);
    expect(multi.saved.has(multi.url('pae_bridge_audio/fa/lib-guide-welcome.mp3'))).toBe(false);
    expect(multi.saved.has(multi.url('pae_bridge_audio/fa/leslla-num-money-01.mp3'))).toBe(false);
    expect(multi.saved.has(multi.url('pae_bridge_audio/km/lib-pb-lab-01.mp3'))).toBe(true);
    expect(multi.saved.has(multi.url('pae_bridge_audio/km/lib-guide-welcome.mp3'))).toBe(true);
    expect(multi.saved.has(multi.url('pae_bridge_audio/km/leslla-num-money-01.mp3'))).toBe(true);
    expect(multi.saved.has(multi.url('pae-library.html'))).toBe(true);

    // 4. Removing a library pack ('so') when another pack ('ar') is guided-only promotes 'en: true' to protect pae-library.html
    const mixed = paeWorker();
    expect((await mixed.message({ ...save, homeLang: 'so', mode: 'library' })).at(-1).type).toBe('PAE_OFFLINE_READY');
    expect((await mixed.message({ ...save, homeLang: 'ar', mode: 'guided' })).at(-1).type).toBe('PAE_OFFLINE_READY');
    const rmMixed = (await mixed.message({ type: 'REMOVE_PAE_LANG', homeLang: 'so', mode: 'library', requestId: 115 })).at(-1);
    expect({ ...rmMixed }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS', removed: true, removedLang: 'so', savedLangs: ['en', 'ar'], requestId: 115,
    });
    expect(mixed.saved.has(mixed.url('pae-library.html'))).toBe(true);
    expect(mixed.saved.has(mixed.url('pae_bridge_audio/ar/goal.mp3'))).toBe(true);
    expect(mixed.saved.has(mixed.url('pae_bridge_audio/so/goal.mp3'))).toBe(false);
  }, 90000);

  it('supports removeLang() and non-blocking read-only storageUsed/storageQuota estimates in downloads.js', async () => {
    const src = readFileSync(resolve(root, 'dev-tools/pae-study/bridge/downloads.js'), 'utf8');
    const scriptURL = 'https://alloflow.example/pae-offline-sw.js';
    const scope = 'https://alloflow.example/pae-';
    let onMessage;
    const posted = [];
    let estUsage = 14_000_000;
    const estQuota = 500_000_000;
    const estimate = vi.fn(async () => ({ usage: estUsage, quota: estQuota }));
    const persist = vi.fn(async () => true);
    const worker = { scriptURL, postMessage: vi.fn(msg => posted.push(msg)) };
    const reg = { scope, active: worker };
    const ctx = vm.createContext({
      URL,
      setTimeout,
      clearTimeout,
      location: { href: 'https://alloflow.example/pae-study.html', origin: 'https://alloflow.example', protocol: 'https:' },
      window: { isSecureContext: true },
      navigator: {
        serviceWorker: {
          addEventListener(type, fn) { if (type === 'message') onMessage = fn; },
          getRegistration: vi.fn(async () => reg),
          register: vi.fn(async () => reg),
        },
        storage: { estimate, persist },
      },
      course: { languages: [{ code: 'en' }, { code: 'so' }, { code: 'ar' }] },
      practiceRecordings: { checkAudio: vi.fn(async () => true) },
    });
    vm.runInContext(src + '\nthis.offlineCopies = offlineCopies;', ctx, { filename: 'downloads.js' });
    const downloads = ctx.offlineCopies(() => {});
    const send = data => onMessage({ origin: 'https://alloflow.example', source: worker, data });

    expect(downloads.state.storageUsed).toBe(0);
    expect(downloads.state.storageQuota).toBe(0);
    await downloads.check('en');
    await vi.waitFor(() => expect(downloads.state.storageUsed).toBe(14_000_000));
    expect(downloads.state.storageQuota).toBe(estQuota);
    expect(persist).not.toHaveBeenCalled();

    await send({ type: 'PAE_OFFLINE_STATUS', lang: 'en', ready: true, libraryReady: false, present: true, available: ['en', 'so'], requestId: posted.at(-1).requestId });
    expect(downloads.state.ready).toBe(true);
    expect([...downloads.state.available]).toEqual(['en', 'so']);

    // Removing another saved language ('so') while viewing 'en' keeps 'en' ready, updates available, and re-checks 'en'
    estUsage = 9_000_000;
    await downloads.removeLang('so');
    const rmReq = posted.at(-1);
    expect(rmReq).toMatchObject({ type: 'REMOVE_PAE_LANG', homeLang: 'so', mode: 'guided' });
    expect(downloads.state.busy).toBe(true);
    await send({ type: 'PAE_OFFLINE_STATUS', lang: 'so', ready: false, requested: false, present: true, available: ['en'], requestId: rmReq.requestId });
    await vi.waitFor(() => expect(downloads.state.storageUsed).toBe(9_000_000));
    expect(downloads.state.busy).toBe(false);
    expect(downloads.state.ready).toBe(true);
    expect([...downloads.state.available]).toEqual(['en']);
    expect(posted.at(-1)).toMatchObject({ type: 'CHECK_PAE_OFFLINE', homeLang: 'en' });
    await send({ type: 'PAE_OFFLINE_STATUS', lang: 'en', ready: true, libraryReady: false, present: true, available: ['en'], requestId: posted.at(-1).requestId });

    // Removing last remaining language handles PAE_OFFLINE_CLEARED cleanly
    estUsage = 0;
    await downloads.removeLang('en');
    await send({ type: 'PAE_OFFLINE_CLEARED', requestId: posted.at(-1).requestId });
    await vi.waitFor(() => expect(downloads.state.storageUsed).toBe(0));
    expect(downloads.state.present).toBe(false);
    expect(downloads.state.ready).toBe(false);
    expect([...downloads.state.available]).toEqual([]);
    expect(downloads.state.error).toBe('removed');
    expect(persist).not.toHaveBeenCalled();
  });

  it('retries once on a single transient network failure during download() while failing closed without retry on SHA-256 mismatch or HTTP 404', async () => {
    const target = 'pae_bridge_audio/goal.mp3';

    // 1. Single transient network error on 1 MP3 -> auto-retries once and completes the guided pack
    let droppedOnce = false;
    const flaky = paeWorker({
      alter(path, bytes) {
        if (path === target && !droppedOnce) {
          droppedOnce = true;
          throw new TypeError('Failed to fetch');
        }
        return bytes;
      },
    });
    const okReplies = await flaky.message({ ...save, mode: 'guided', homeLang: 'en', requestId: 101 });
    expect(okReplies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', lang: 'en', library: false, requestId: 101 });
    expect(flaky.requests.filter(p => p === target)).toHaveLength(2);
    expect((await flaky.message({ ...check, mode: 'guided', homeLang: 'en' })).at(-1)).toMatchObject({ ready: true });

    // 2. SHA-256 mismatch -> fails closed immediately with 0 retries (1 request only)
    const tampered = Buffer.from(readFileSync(resolve(root, target)));
    tampered[tampered.length - 1] ^= 1;
    const hashFail = paeWorker({ alter: (path, bytes) => path === target ? tampered : bytes });
    const hashReplies = await hashFail.message({ ...save, mode: 'guided', homeLang: 'en', requestId: 102 });
    expect(hashReplies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_ERROR', lang: 'en', library: false, requestId: 102 });
    expect(hashFail.requests.filter(p => p === target)).toHaveLength(1);

    // 3. HTTP 404 -> fails closed immediately with 0 retries (1 request only)
    const swSource = readFileSync(resolve(root, 'pae-offline-sw.js'), 'utf8');
    const urlOf = req => new URL(typeof req === 'string' ? req : req.url, origin).href;
    const stores = new Map();
    const listeners = {};
    const fetchCounts = new Map();
    const caches = {
      async keys() { return [...stores.keys()]; },
      async delete(name) { return stores.delete(name); },
      async match(req, opts) { return stores.get(opts.cacheName)?.get(urlOf(req))?.clone(); },
      async open(name) {
        if (!stores.has(name)) stores.set(name, new Map());
        const store = stores.get(name);
        return {
          async keys() { return [...store.keys()].map(url => ({ url })); },
          async delete(req) { return store.delete(urlOf(req)); },
          async put(req, resp) { store.set(urlOf(req), resp); },
          async match(req) { return store.get(urlOf(req))?.clone(); },
        };
      },
    };
    const swSelf = {
      location: new URL('/pae-offline-sw.js', origin),
      navigator: { onLine: true },
      crypto: webcrypto,
      addEventListener(type, cb) { listeners[type] = cb; },
      async skipWaiting() {},
      clients: { async claim() {}, async matchAll() { return []; } },
    };
    async function mockFetch(req) {
      const url = new URL(urlOf(req));
      const rel = url.pathname.slice(1);
      fetchCounts.set(rel, (fetchCounts.get(rel) || 0) + 1);
      if (rel === target) {
        const notFound = new Response('Not Found', { status: 404 });
        Object.defineProperty(notFound, 'url', { value: url.href });
        return notFound;
      }
      const bytes = readFileSync(resolve(root, rel));
      const resp = new Response(bytes, { headers: { 'Content-Type': rel.endsWith('.mp3') ? 'audio/mpeg' : 'text/html' } });
      Object.defineProperty(resp, 'url', { value: url.href });
      return resp;
    }
    const ctx = vm.createContext({
      self: swSelf, caches, Response, URL, fetch: mockFetch, btoa, AbortController, setTimeout, clearTimeout,
    });
    vm.runInContext(swSource, ctx, { filename: 'pae-offline-sw.js' });
    let work;
    const replies404 = [];
    listeners.message({
      origin,
      source: { id: 'sender', url: origin + '/pae-study.html', postMessage: msg => replies404.push(msg) },
      data: { ...save, mode: 'guided', homeLang: 'en', requestId: 103 },
      waitUntil(promise) { work = promise; },
    });
    await work;
    expect(replies404.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_ERROR', lang: 'en', library: false, requestId: 103 });
    expect(fetchCounts.get(target)).toBe(1);
  }, 30000);

  it('verifies the requested tracks after reopening, even when one selected recording is missing', async () => {
    const h = paeWorker();
    const select = { type: 'SAVE_PAE_OFFLINE', mode: 'library', homeLang: 'en', track: 'diglit' };
    await h.message(select);
    const reopened = paeWorker({ stores: h.stores });
    const verify = async () => (await reopened.message({ type: 'CHECK_PAE_OFFLINE', mode: 'library', homeLang: 'en', verify: true })).at(-1);
    const single = await verify();
    expect(single.libraryReady).toBe(false);
    expect(single.selection).toMatchObject({ guided: false, tracks: ['diglit'], total: h.saved.size, cached: h.saved.size });
    await reopened.message({ ...select, track: 'uscis' });
    const count = reopened.saved.size;
    const clip = 'pae_bridge_audio/diglit-task-dl-chromebook-1.mp3';
    expect(reopened.saved.delete(h.url(clip))).toBe(true);
    const damaged = await verify();
    expect(damaged.savedTracks).toEqual(['uscis']);
    expect(damaged.selection).toMatchObject({ tracks: ['uscis', 'diglit'], total: count, cached: count - 1 });
    const before = reopened.requests.length;
    await reopened.message(select);
    expect(reopened.requests.slice(before)).toEqual([clip]);
    expect((await verify()).selection).toMatchObject({ tracks: ['uscis', 'diglit'], total: count, cached: count });
  }, 30000);

  it('supports Phase 10–22 per-track selective offline downloads (SAVE_PAE_OFFLINE track) and exclusive removal (REMOVE_PAE_TRACK) while protecting core shells, en core audio, lib-guide-* orientation audio, and other saved tracks/languages', async () => {
    const bridgeManifest = JSON.parse(readFileSync(resolve(root, 'pae_bridge_audio/manifest.json'), 'utf8'));
    const allBridge = Object.values(bridgeManifest.clips);
    const p11Lessons = allBridge.filter(c => c.category === 'library-domain-lesson').map(c => 'pae_bridge_audio/' + c.file);
    const p15Vocab = allBridge.filter(c => c.category === 'library-vocab-card').map(c => 'pae_bridge_audio/' + c.file);
    const p16CasasListen = allBridge.filter(c => c.category === 'library-casas-listening').map(c => 'pae_bridge_audio/' + c.file);
    const p16HisetLab = allBridge.filter(c => c.category === 'library-hiset-lab').map(c => 'pae_bridge_audio/' + c.file);
    const p18GuideEn = allBridge.filter(c => c.category === 'library-guide-en').map(c => 'pae_bridge_audio/' + c.file);
    const p18GuideSo = allBridge.filter(c => c.category === 'library-guide-local' && c.lang === 'so').map(c => 'pae_bridge_audio/' + c.file);
    const p18GuideAr = allBridge.filter(c => c.category === 'library-guide-local' && c.lang === 'ar').map(c => 'pae_bridge_audio/' + c.file);
    const p19LesllaSo = allBridge.filter(c => c.category === 'library-leslla-local' && c.lang === 'so').map(c => 'pae_bridge_audio/' + c.file);
    const p19LesllaAr = allBridge.filter(c => c.category === 'library-leslla-local' && c.lang === 'ar').map(c => 'pae_bridge_audio/' + c.file);
    const p21StorySentences = allBridge.filter(c => /^story-[a-z0-9-]+-s\d+\.mp3$/.test(c.file)).map(c => 'pae_bridge_audio/' + c.file);
    const p21PpsParent = allBridge.filter(c => /^pps-(?:portal|msg)-\d+\.mp3$/.test(c.file)).map(c => 'pae_bridge_audio/' + c.file);
    const p22PronWords = allBridge.filter(c => /^pron-pair-\d+-[ab]\.mp3$/.test(c.file)).map(c => 'pae_bridge_audio/' + c.file);
    const p22NmrcQuestions = allBridge.filter(c => /^nmrc-q-[a-z0-9-]+\.mp3$/.test(c.file)).map(c => 'pae_bridge_audio/' + c.file);
    expect(p18GuideEn).toHaveLength(8);
    expect(p18GuideSo).toHaveLength(8);
    expect(p18GuideAr).toHaveLength(8);
    expect(p19LesllaSo).toHaveLength(25);
    expect(p19LesllaAr).toHaveLength(25);
    expect(p21StorySentences).toHaveLength(72);
    expect(p21PpsParent).toHaveLength(11);
    expect(p22PronWords).toHaveLength(40);
    expect(p22NmrcQuestions).toHaveLength(24);
    const p15VocabHiset = p15Vocab.filter(f => /^pae_bridge_audio\/vocab-hiset-/.test(f));
    const p15VocabCasas = p15Vocab.filter(f => /^pae_bridge_audio\/vocab-casas-/.test(f));
    const p15VocabUscis = p15Vocab.filter(f => /^pae_bridge_audio\/vocab-uscis-/.test(f));
    const p15VocabWorkforce = p15Vocab.filter(f => /^pae_bridge_audio\/vocab-(?:cna|cdl)-/.test(f));
    const p15VocabDiglit = p15Vocab.filter(f => /^pae_bridge_audio\/vocab-diglit-/.test(f));
    const p11Hiset = [...p11Lessons.filter(f => /^pae_bridge_audio\/lesson-(?:hiset|acc)-/.test(f)), ...p15VocabHiset, ...p16HisetLab];
    const p11Uscis = [...p11Lessons.filter(f => /^pae_bridge_audio\/lesson-uscis-/.test(f)), ...p15VocabUscis];
    const p11Workforce = [...p11Lessons.filter(f => /^pae_bridge_audio\/lesson-(?:cna|cdl)-/.test(f)), ...p15VocabWorkforce, ...p22NmrcQuestions];
    const p11Casas = p11Lessons.filter(f => /^pae_bridge_audio\/lesson-casas-/.test(f));
    const p11Pron = allBridge.filter(c => /^pron-pair-\d+\.mp3$/.test(c.file)).map(c => 'pae_bridge_audio/' + c.file);
    const p11Sent = allBridge.filter(c => c.category === 'library-esol-sentence').map(c => 'pae_bridge_audio/' + c.file);
    const p11Gram = allBridge.filter(c => c.category === 'library-esol-grammar').map(c => 'pae_bridge_audio/' + c.file);
    const p12Stories = allBridge.filter(c => c.category === 'library-read-along').map(c => 'pae_bridge_audio/' + c.file);
    const p11Esol = [...p11Casas, ...p11Pron, ...p22PronWords, ...p11Sent, ...p11Gram, ...p12Stories, ...p15VocabCasas, ...p16CasasListen, ...p21StorySentences];
    const p11AllNonDiglit = [...p11Hiset, ...p11Uscis, ...p11Workforce, ...p11Esol];
    expect(p15VocabHiset).toHaveLength(10);
    expect(p15VocabCasas).toHaveLength(10);
    expect(p15VocabUscis).toHaveLength(10);
    expect(p15VocabWorkforce).toHaveLength(20);
    expect(p15VocabDiglit).toHaveLength(10);
    expect(p16CasasListen).toHaveLength(24);
    expect(p16HisetLab).toHaveLength(12);
    expect(p11Hiset).toHaveLength(32);
    expect(p11Uscis).toHaveLength(15);
    expect(p11Workforce).toHaveLength(54);
    expect(p11Casas).toHaveLength(5);
    expect(p11Pron).toHaveLength(20);
    expect(p11Sent).toHaveLength(20);
    expect(p11Gram).toHaveLength(25);
    expect(p12Stories).toHaveLength(12);
    expect(p11AllNonDiglit).toHaveLength(329);
    expect(p11AllNonDiglit.length + p15VocabDiglit.length + p21PpsParent.length).toBe(350);

    const h = paeWorker();

    // 1. Empty-cache status check still exposes exact live trackSizes, fullLibraryBytes, guidedBytes, and savedTracks: []
    const emptyStatus = (await h.message({ type: 'CHECK_PAE_OFFLINE', mode: 'library', homeLang: 'en', requestId: 201 })).at(-1);
    expect({ ...emptyStatus }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS',
      lang: 'en',
      library: true,
      ready: false,
      libraryReady: false,
      savedTracks: [],
      requestId: 201,
    });
    expect(Object.keys({ ...emptyStatus.trackSizes }).sort()).toEqual(['diglit', 'esol', 'hiset', 'uscis', 'workforce']);
    expect(emptyStatus.trackSizes.diglit).toBeGreaterThan(5_000_000);
    expect(emptyStatus.trackSizes.diglit).toBeLessThan(emptyStatus.trackSizes.uscis);
    expect(emptyStatus.trackSizes.uscis).toBeLessThan(emptyStatus.trackSizes.workforce);
    expect(emptyStatus.trackSizes.hiset).toBeLessThan(emptyStatus.trackSizes.esol);
    expect(emptyStatus.trackSizes.esol).toBeLessThan(emptyStatus.fullLibraryBytes);
    expect(emptyStatus.guidedBytes).toBeGreaterThan(5_000_000);
    expect(emptyStatus.guidedBytes).toBeLessThan(12_000_000);

    // 2. Invalid track name is silently ignored without touching cache
    const badTrackReplies = await h.message({ type: 'SAVE_PAE_OFFLINE', mode: 'library', homeLang: 'en', track: 'unknown-track', requestId: 202 });
    expect(badTrackReplies).toEqual([]);
    expect(h.saved).toBeUndefined();

    // 3. Selective save of 'diglit' only downloads core shells + EN UI + 105 diglit clips (incl. 10 vocab-diglit-* + 11 pps-portal/msg-*; 0 non-diglit clips)
    const digReplies = await h.message({ type: 'SAVE_PAE_OFFLINE', mode: 'library', homeLang: 'en', track: 'diglit', requestId: 203 });
    const digReady = digReplies.at(-1);
    expect({ ...digReady }).toMatchObject({
      type: 'PAE_OFFLINE_READY',
      lang: 'en',
      library: true,
      track: 'diglit',
      savedTracks: ['diglit'],
      libraryReady: false,
      cachedBytes: emptyStatus.trackSizes.diglit,
      requestId: 203,
    });
    expect(h.saved.has(h.url('pae-library.html'))).toBe(true);
    expect(h.saved.has(h.url('pae-study.html'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/diglit-task-dl-chromebook-1.mp3'))).toBe(true);
    for (const rel of p18GuideEn) {
      expect(h.saved.has(h.url(rel)), `en diglit must include shared ${rel}`).toBe(true);
    }
    for (const rel of p18GuideSo) {
      expect(h.saved.has(h.url(rel)), `en diglit must exclude foreign ${rel}`).toBe(false);
    }
    for (const rel of p19LesllaSo) {
      expect(h.saved.has(h.url(rel)), `en diglit must exclude esol local ${rel}`).toBe(false);
    }
    for (const rel of [...p15VocabDiglit, ...p21PpsParent]) {
      expect(h.saved.has(h.url(rel)), `diglit must include ${rel}`).toBe(true);
    }
    expect(h.saved.has(h.url('pae_bridge_audio/pps-portal-1.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/pps-msg-1.mp3'))).toBe(true);
    expect(h.saved.has(h.url('pae_bridge_audio/story-efl1-metro-s1.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_bridge_audio/pron-pair-01-b.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_bridge_audio/nmrc-q-nmrc-hc-01.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_bridge_audio/mcq-uscis-001.mp3'))).toBe(false);
    expect(h.saved.has(h.url('pae_bridge_audio/leslla-num-money-01.mp3'))).toBe(false);
    for (const rel of p11AllNonDiglit) {
      expect(h.saved.has(h.url(rel)), `diglit must exclude ${rel}`).toBe(false);
    }

    // Offline 206 serving works for diglit with 0 network calls while non-selected tracks fail offline
    h.offline();
    h.requests.length = 0;
    const digMp3 = readFileSync(resolve(root, 'pae_bridge_audio/diglit-task-dl-chromebook-1.mp3'));
    const digRange = await h.fetch('pae_bridge_audio/diglit-task-dl-chromebook-1.mp3', { range: 'bytes=0-15' });
    expect(digRange.status).toBe(206);
    expect(sha256(Buffer.from(await digRange.arrayBuffer()))).toBe(sha256(digMp3.subarray(0, 16)));
    expect(h.requests).toEqual([]);
    await expect(h.fetch('pae_bridge_audio/mcq-uscis-001.mp3')).rejects.toThrow('Offline');
    expect(h.requests).toEqual(['pae_bridge_audio/mcq-uscis-001.mp3']);

    // 4. Additive selective save of 'uscis' (reopening online worker on same stores) preserves 'diglit' and adds all 389 USCIS clips (incl. 5 Phase 11 domain lessons)
    const online = paeWorker({ stores: h.stores });
    const uscisReady = (await online.message({ type: 'SAVE_PAE_OFFLINE', mode: 'library', homeLang: 'en', track: 'uscis', requestId: 204 })).at(-1);
    expect({ ...uscisReady }).toMatchObject({
      type: 'PAE_OFFLINE_READY',
      lang: 'en',
      library: true,
      track: 'uscis',
      savedTracks: ['uscis', 'diglit'],
      libraryReady: false,
      requestId: 204,
    });
    expect(online.saved.has(online.url('pae_bridge_audio/diglit-task-dl-chromebook-1.mp3'))).toBe(true);
    expect(online.saved.has(online.url('pae_bridge_audio/mcq-uscis-001.mp3'))).toBe(true);
    expect(online.saved.has(online.url('pae_bridge_audio/uscis-civics-001.mp3'))).toBe(true);
    for (const rel of p11Uscis) {
      expect(online.saved.has(online.url(rel)), `uscis must include ${rel}`).toBe(true);
    }
    for (const rel of [...p11Hiset, ...p11Workforce, ...p11Esol]) {
      expect(online.saved.has(online.url(rel)), `uscis+diglit must exclude ${rel}`).toBe(false);
    }

    // 5. REMOVE_PAE_TRACK 'uscis' deletes ONLY the 543 uscis-exclusive files (incl. 10 vocab-uscis-* + 144 Phase 23 supplemental civics), preserving diglit + shells + en core
    const rmUscis = (await online.message({ type: 'REMOVE_PAE_TRACK', homeLang: 'en', track: 'uscis', requestId: 205 })).at(-1);
    expect({ ...rmUscis }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS',
      lang: 'en',
      library: true,
      removed: true,
      removedTrack: 'uscis',
      removedFiles: 543,
      savedTracks: ['diglit'],
      cachedBytes: emptyStatus.trackSizes.diglit,
      requestId: 205,
    });
    expect(rmUscis.removedBytes).toBeGreaterThan(7_000_000);
    expect(online.saved.has(online.url('pae_bridge_audio/mcq-uscis-001.mp3'))).toBe(false);
    for (const rel of p11Uscis) {
      expect(online.saved.has(online.url(rel)), `removed uscis clip ${rel}`).toBe(false);
    }
    expect(online.saved.has(online.url('pae_bridge_audio/diglit-task-dl-chromebook-1.mp3'))).toBe(true);
    expect(online.saved.has(online.url('pae-library.html'))).toBe(true);
    expect(online.saved.has(online.url('pae-study.html'))).toBe(true);

    // 6. REMOVE_PAE_TRACK 'diglit' (last selective track) frees all 105 diglit clips (incl. 10 vocab-diglit-* + 11 pps-portal/msg-*) while protecting core shells & en core UI audio
    const rmDig = (await online.message({ type: 'REMOVE_PAE_TRACK', homeLang: 'en', track: 'diglit', requestId: 206 })).at(-1);
    expect({ ...rmDig }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS',
      lang: 'en',
      library: true,
      removed: true,
      removedTrack: 'diglit',
      removedFiles: 105,
      savedTracks: [],
      requestId: 206,
    });
    expect(online.saved.has(online.url('pae_bridge_audio/diglit-task-dl-chromebook-1.mp3'))).toBe(false);
    for (const rel of [...p15VocabDiglit, ...p21PpsParent]) {
      expect(online.saved.has(online.url(rel)), `removed diglit clip ${rel}`).toBe(false);
    }
    expect(online.saved.has(online.url('pae-library.html'))).toBe(true);
    expect(online.saved.has(online.url('pae-study.html'))).toBe(true);
    expect(online.saved.has(online.url('pae_bridge_audio/goal.mp3'))).toBe(true);

    // 7. Full Library save ('so') decomposes cleanly across track removals with 0 unclassified core=0 audio leaks
    const full = paeWorker();
    const fullSo = (await full.message({ type: 'SAVE_PAE_OFFLINE', mode: 'library', homeLang: 'so', requestId: 207 })).at(-1);
    expect({ ...fullSo }).toMatchObject({
      type: 'PAE_OFFLINE_READY',
      lang: 'so',
      library: true,
      libraryReady: true,
      savedLangs: ['so'],
      savedTracks: ['esol', 'hiset', 'uscis', 'workforce', 'diglit'],
      requestId: 207,
    });
    const rmHiset = (await full.message({ type: 'REMOVE_PAE_TRACK', homeLang: 'so', track: 'hiset', requestId: 208 })).at(-1);
    expect({ ...rmHiset }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS',
      lang: 'so',
      library: true,
      libraryReady: false,
      removed: true,
      removedTrack: 'hiset',
      removedFiles: 295,
      savedLangs: ['so'],
      savedTracks: ['esol', 'uscis', 'workforce', 'diglit'],
      requestId: 208,
    });
    expect(full.saved.has(full.url('pae_bridge_audio/mcq-hiset-001.mp3'))).toBe(false);
    expect(full.saved.has(full.url('pae_bridge_audio/ch-hiset-035.mp3'))).toBe(false);
    expect(full.saved.has(full.url('pae_bridge_audio/hiset-passage-hiset-transit-a.mp3'))).toBe(false);
    expect(full.saved.has(full.url('pae_bridge_audio/math-read-hiset-044.mp3'))).toBe(false);
    for (const rel of p11Hiset) expect(full.saved.has(full.url(rel)), `removed hiset ${rel}`).toBe(false);
    for (const rel of [...p11Uscis, ...p11Workforce, ...p11Esol]) expect(full.saved.has(full.url(rel)), `kept ${rel}`).toBe(true);
    expect(full.saved.has(full.url('pae_bridge_audio/leslla-num-money-01.mp3'))).toBe(true);
    expect(full.saved.has(full.url('pae_bridge_audio/story-efl1-metro-s1.mp3'))).toBe(true);
    expect(full.saved.has(full.url('pae_bridge_audio/pron-pair-01-b.mp3'))).toBe(true);
    expect(full.saved.has(full.url('pae_bridge_audio/nmrc-q-nmrc-hc-01.mp3'))).toBe(true);
    expect(full.saved.has(full.url('pae_bridge_audio/pps-portal-1.mp3'))).toBe(true);
    expect(full.saved.has(full.url('pae_bridge_audio/pps-msg-1.mp3'))).toBe(true);
    for (const rel of p19LesllaSo) expect(full.saved.has(full.url(rel)), `so esol keeps ${rel}`).toBe(true);
    for (const rel of p19LesllaAr) expect(full.saved.has(full.url(rel)), `so library excludes foreign ${rel}`).toBe(false);
    expect(full.saved.has(full.url('pae_bridge_audio/so/goal.mp3'))).toBe(true);
    expect(full.saved.has(full.url('pae-library.html'))).toBe(true);

    // 8. Removing workforce, esol, uscis, and diglit removes every Phase 11–22 track clip in its exact track and leaves only shared core=0 files
    const rmWork = (await full.message({ type: 'REMOVE_PAE_TRACK', homeLang: 'so', track: 'workforce', requestId: 209 })).at(-1);
    expect({ ...rmWork }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS', removed: true, removedTrack: 'workforce', removedFiles: 395,
      savedTracks: ['esol', 'uscis', 'diglit'], requestId: 209,
    });
    expect(full.saved.has(full.url('pae_bridge_audio/nmrc-q-nmrc-hc-01.mp3'))).toBe(false);
    expect(full.saved.has(full.url('pae_bridge_audio/job-task-01-q.mp3'))).toBe(false);
    expect(full.saved.has(full.url('pae_bridge_audio/ch-sign-school.mp3'))).toBe(false);
    expect(full.saved.has(full.url('pae_bridge_audio/ch-sign-stop.mp3'))).toBe(true);
    expect(full.saved.has(full.url('pae_bridge_audio/pron-pair-01-b.mp3'))).toBe(true);
    for (const rel of p11Workforce) expect(full.saved.has(full.url(rel)), `removed workforce ${rel}`).toBe(false);
    for (const rel of [...p11Uscis, ...p11Esol, ...p19LesllaSo, ...p21PpsParent]) expect(full.saved.has(full.url(rel)), `kept ${rel}`).toBe(true);

    const rmEsol = (await full.message({ type: 'REMOVE_PAE_TRACK', homeLang: 'so', track: 'esol', requestId: 210 })).at(-1);
    expect({ ...rmEsol }).toMatchObject({
      type: 'PAE_OFFLINE_STATUS', removed: true, removedTrack: 'esol',
      savedTracks: ['uscis', 'diglit'], requestId: 210,
    });
    expect(full.saved.has(full.url('pae_bridge_audio/pron-pair-01-b.mp3'))).toBe(false);
    for (const rel of [...p11Esol, ...p19LesllaSo]) expect(full.saved.has(full.url(rel)), `removed esol ${rel}`).toBe(false);
    for (const rel of [...p11Uscis, ...p21PpsParent]) expect(full.saved.has(full.url(rel)), `kept uscis/diglit ${rel}`).toBe(true);

    await full.message({ type: 'REMOVE_PAE_TRACK', homeLang: 'so', track: 'uscis', requestId: 211 });
    const rmLast = (await full.message({ type: 'REMOVE_PAE_TRACK', homeLang: 'so', track: 'diglit', requestId: 212 })).at(-1);
    expect({ ...rmLast }).toMatchObject({ type: 'PAE_OFFLINE_STATUS', removed: true, removedTrack: 'diglit', removedFiles: 105, savedTracks: [], requestId: 212 });
    for (const rel of p21PpsParent) expect(full.saved.has(full.url(rel)), `removed diglit ${rel}`).toBe(false);
    const remainingCore0 = [...full.saved.keys()]
      .map(u => u.slice(full.url('').length))
      .filter(rel => full.catalog.files[rel]?.[2] === 0)
      .sort();
    expect(remainingCore0).toEqual(['pae-library.html', ...p18GuideEn, ...p18GuideSo].sort());
    for (const rel of p18GuideAr) {
      expect(full.saved.has(full.url(rel)), `so library must exclude foreign ${rel}`).toBe(false);
    }
  }, 90000);
});
