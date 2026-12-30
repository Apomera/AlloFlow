import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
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
    openStudyPage({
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
    const prompts = Object.keys(JSON.parse(readFileSync(resolve(root, 'pae_bridge_audio/manifest.json'), 'utf8')).clips);
    const total = 237 + 60 + 11 + prompts.length + 2;
    const replies = await h.message(save, origin, '/pae-library.html?lang=en');
    expect(replies[0]).toMatchObject({ type: 'PAE_OFFLINE_PROGRESS', cached: 0, total });
    expect(replies.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', cached: total, total, libraryReady: true });
    expect(h.saved.size).toBe(total);
    expect(new Set(h.requests).size).toBe(total);
    expect(h.requests.filter(path => path.startsWith('pae_audio/'))).toHaveLength(237);
    expect((await h.message(check)).at(-1)).toMatchObject({ ready: true, cached: total, total, libraryReady: true });
    expect((await h.message({ ...check, homeLang: 'so' })).at(-1)).toMatchObject({ ready: false, libraryReady: false, total: total + 59 + 48 });
    const arabic = await h.message({ ...save, homeLang: 'ar', mode: 'guided' });
    expect(arabic.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', libraryReady: false });
    expect((await h.message({ ...check, mode: 'guided', homeLang: 'ar' })).at(-1)).toMatchObject({ ready: true, libraryReady: false });
    h.offline();
    h.requests.length = 0;
    for (const url of ['pae-study.html?lang=ar', 'pae-study.html?lang=pt-BR', 'pae-study?v=1234abcd', 'pae-study.html?shared=1', 'pae-library.html?lang=en']) {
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
  }, 20000);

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
    }
    await h.message({ ...save, mode: 'guided', homeLang: 'ar' });
    const link = 'pae-library.html?lang=ar&shared=1&v=abcdef12';
    expect((await h.fetch(link)).status).toBe(200);
    h.offline();
    const result = await h.fetch(link);
    expect(result.status).toBe(302);
    expect(result.headers.get('location')).toBe(h.url('pae-study.html?lang=ar&shared=1#library-offline'));
    expect(await (await h.fetch(result.headers.get('location'))).text()).toBe(html);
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
  }, 30000);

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
  }, 30000);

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
    const next = paeWorker({ stores: h.stores, source });
    expect((await next.message(save)).at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', libraryReady: true });
    expect(h.saved).toBeUndefined();
    expect(next.requests).not.toContain('pae_bridge_audio/intro.mp3');
    h.stores.set('foreign-cache', new Map());
    h.stores.set('alloflow-pae-offline-v1', new Map());
    expect((await next.message({ type: 'CLEAR_PAE_OFFLINE' })).at(-1).type).toBe('PAE_OFFLINE_CLEARED');
    expect([...h.stores.keys()]).toEqual(['foreign-cache']);
    expect((await next.message(check)).at(-1)).toMatchObject({ ready: false, present: false, cached: 0 });
  }, 20000);
});
