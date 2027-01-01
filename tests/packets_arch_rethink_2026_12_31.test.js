// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

const openWindows = [];
afterEach(() => {
  for (const w of openWindows.splice(0)) {
    try { w.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

describe('Track 1 — packets_runtime unification & packets_shared_primitives', () => {
  it('keeps packets_results_reader.js byte-identical across root, packets_runtime/, and public mirrors with merged typing/gradebook features', async () => {
    const paths = [
      'packets_results_reader.js',
      'packets_runtime/packets_results_reader.js',
      'desktop/web-app/public/packets_results_reader.js',
      'desktop/web-app/public/packets_runtime/packets_results_reader.js',
    ];
    const hashes = paths.map((p) => sha256(fs.readFileSync(path.join(ROOT, p))));
    expect(new Set(hashes).size).toBe(1);

    const rr = require(path.join(ROOT, 'packets_results_reader.js'));
    // Merged typing QR non-comparable practice support & gradebook filtering
    const assistedQr = JSON.stringify({ k: 'tp-qr/1', s: 'Kid1', t: 'Home Row', w: 28, a: 94, mc: false });
    const parsedQr = await rr.read(assistedQr, 'typing-qr.json');
    expect(parsedQr.ok).toBe(true);
    expect(parsedQr.sessions).toHaveLength(1);
    const sess = parsedQr.sessions[0];
    expect(sess.typingMetrics.metricComparable).toBe(false);
    expect(sess.items[0].scored).not.toBe(true);
    expect(sess.items[0].target).toBe('Practice only');

    // Non-comparable typing drills are excluded from SIS gradebook CSV exports
    const icCsv = rr.infiniteCampusGradebookCsv([sess]);
    expect(icCsv).not.toContain('Kid1');

    // Merged math pathway step max = 20 in readStudentBackpack via rr.read()
    const backpack = JSON.stringify({
      kind: 'alloflow-student-backpack/2',
      learner: 'Nova7',
      sessions: [{
        domain: 'math',
        activity: 'guided_math_pathway',
        pathwayStep: 19,
        items: [{ prompt: 'Solve 2x = 10', answer: '5', target: '5', correct: true }],
      }],
    });
    const bpRes = await rr.read(backpack, 'nova7-backpack.json');
    expect(bpRes.ok).toBe(true);
    expect(bpRes.sessions[0].pathwayStep).toBe(19);
  });

  it('provides frozen zero-dependency packets_shared_primitives helpers with XSS/CSV/proto/local-voice guards', () => {
    const prim = require(path.join(ROOT, 'packets_shared_primitives.js'));
    expect(Object.isFrozen(prim)).toBe(true);
    expect(prim.escHtml('<script>"a&b\'</script>')).toBe('&lt;script&gt;&quot;a&amp;b&#39;&lt;/script&gt;');
    expect(prim.csvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(prim.csvCell('plain, "quoted"')).toBe('"plain, ""quoted"""');

    const safeObj = prim.safeJsonParse('{"a":1,"__proto__":{"polluted":true}}', null);
    expect(safeObj.a).toBe(1);
    expect(({}).polluted).toBeUndefined();

    expect(prim.toSpokenMath('3/4 + 1/8 = 7/8')).toContain('plus');
    expect(prim.toSpokenMath('x² ≥ 9')).toContain('squared');
    expect(prim.toSpokenMath('x² ≥ 9')).toContain('greater than or equal to');

    // Never selects a cloud/non-local SpeechSynthesis voice
    const cloudOnly = [{ name: 'CloudVoice', lang: 'en-US', localService: false }];
    expect(prim.pickLocalVoice(cloudOnly, 'en-US')).toBeNull();
    const mixed = [
      { name: 'CloudVoice', lang: 'en-US', localService: false },
      { name: 'LocalVoice', lang: 'en-US', localService: true },
    ];
    expect(prim.pickLocalVoice(mixed, 'en-US').name).toBe('LocalVoice');

    // Mirror parity
    expect(sha256(fs.readFileSync(path.join(ROOT, 'packets_shared_primitives.js'))))
      .toBe(sha256(fs.readFileSync(path.join(ROOT, 'desktop/web-app/public/packets_shared_primitives.js'))));
  });
});

describe('Track 2 — Drop duplicate math monoliths, lazy 6-lang AAC shards & AlloPedia binary audio packs', () => {
  const siteBuild = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
  let cachedFullPlan = null;
  const getFullPlan = () => { if (!cachedFullPlan) cachedFullPlan = siteBuild.plan(); return cachedFullPlan; };

  it('drops both 15+ MiB unsharded math monoliths from site plan and ships lazy shard indices + 6 AAC language shards', { timeout: 45000 }, () => {
    const full = getFullPlan();
    expect(full.files.has('packets_read_aloud_math_routines.js')).toBe(false);
    expect(full.files.has('packets_read_aloud_math_secondary.js')).toBe(false);
    expect(full.files.has('packets_aac_audio_bank.js')).toBe(false);

    expect(full.files.has('packets_math_routines_audio_shards/index.js')).toBe(true);
    expect(full.files.has('packets_math_secondary_audio_shards/index.js')).toBe(true);
    expect(full.files.has('packets_aac_audio_shards/index.js')).toBe(true);
    for (const lang of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
      expect(full.files.has(`packets_aac_audio_shards/${lang}.js`), `AAC shard ${lang}`).toBe(true);
    }
  });

  it('lazily loads only requested AAC language shards via packets_aac_audio_shards/index.js', async () => {
    const ctx = { window: {}, globalThis: {} };
    ctx.window = ctx;
    ctx.globalThis = ctx;
    vm.runInNewContext(read('packets_aac_audio_shards/index.js'), ctx, { filename: 'packets_aac_audio_shards/index.js' });
    const loader = ctx.AlloPacketAacAudioLoader;
    expect(loader).toBeTruthy();
    expect(loader.langs).toEqual(['ar', 'en', 'es', 'fr', 'pt', 'so']);
    expect(Object.keys(ctx.AlloPacketAacAudioBank.clips)).toHaveLength(0);

    // Load only Spanish shard in Node context
    vm.runInNewContext(read('packets_aac_audio_shards/es.js'), ctx, { filename: 'packets_aac_audio_shards/es.js' });
    expect(ctx.AlloPacketAacAudioBank.loadedLangs.es).toBe(true);
    expect(ctx.AlloPacketAacAudioBank.loadedLangs.fr).toBeUndefined();
    const esKeys = Object.keys(ctx.AlloPacketAacAudioBank.clips);
    expect(esKeys.length).toBeGreaterThanOrEqual(10);
    expect(esKeys.every((k) => ctx.AlloPacketAacAudioBank.clips[k].startsWith('data:audio/mpeg;base64,'))).toBe(true);
  });

  it('packs 6,282 AlloPedia MP3s into 42 binary .mp3pack bundles, cuts 6,239 site files in --pack-allopedia-audio mode, and serves byte-sliced MP3s in SW', { timeout: 45000 }, async () => {
    const packIdx = JSON.parse(read('allopedia_audio/packs/index.json'));
    expect(packIdx.format).toBe('alloflow-allopedia-mp3pack/1');
    expect(packIdx.packCount).toBe(42);
    expect(packIdx.clipCount).toBe(6282);
    for (const pm of Object.values(packIdx.packs)) {
      expect(pm.bytes).toBeLessThan(24 * 1024 * 1024);
    }

    const loosePlan = getFullPlan();
    const packedPlan = siteBuild.plan({ packAllopediaAudio: true });
    expect(loosePlan.files.size - packedPlan.files.size).toBe(6239);
    expect(packedPlan.files.has('allopedia_audio/packs/index.json')).toBe(true);
    expect(packedPlan.files.has('allopedia_audio/packs/en-maine.mp3pack')).toBe(true);
    expect(packedPlan.files.has('allopedia_audio/cat-maine-en.mp3')).toBe(false);

    // Exercise pack-aware caching & byte-range slicing in allopedia-offline-sw.js
    const swSrc = read('allopedia-offline-sw.js');
    const manifestRaw = read('allopedia_audio/manifest.json');
    const packIdxRaw = read('allopedia_audio/packs/index.json');
    const maineBuf = fs.readFileSync(path.join(ROOT, 'allopedia_audio/packs/en-maine.mp3pack'));
    const maineAb = maineBuf.buffer.slice(maineBuf.byteOffset, maineBuf.byteOffset + maineBuf.byteLength);

    const listeners = new Map();
    const cacheMap = new Map();
    const baseUrl = 'https://packets.local/allopedia-offline-sw.js';
    const norm = (req) => new URL(typeof req === 'string' ? req : req.url, baseUrl).href;
    const mkResp = (body, ab = null) => ({
      ok: true,
      status: 200,
      type: 'basic',
      clone() { return mkResp(body, ab); },
      text() { return Promise.resolve(String(body)); },
      arrayBuffer() { return Promise.resolve(ab || new ArrayBuffer(0)); },
    });
    const fetchCalls = [];
    class FakeResponse {
      constructor(buf, init) { this.body = buf; this.status = init.status; this.headers = init.headers; }
    }
    const env = {
      location: new URL(baseUrl),
      URL,
      Response: FakeResponse,
      caches: {
        open: () => Promise.resolve({
          match: (r) => Promise.resolve(cacheMap.get(norm(r))),
          put: (r, resp) => { cacheMap.set(norm(r), resp); return Promise.resolve(); },
          keys: () => Promise.resolve([...cacheMap.keys()].map((url) => ({ url }))),
          delete: (r) => Promise.resolve(cacheMap.delete(norm(r))),
        }),
        has: () => Promise.resolve(true),
        keys: () => Promise.resolve(['alloflow-allopedia-offline-v1']),
        delete: () => Promise.resolve(true),
      },
      fetch: (req) => {
        const u = new URL(typeof req === 'string' ? req : req.url, baseUrl);
        fetchCalls.push(u.pathname);
        if (u.pathname.endsWith('/allopedia-k3.html')) return Promise.resolve(mkResp('<!doctype html>'));
        if (u.pathname.endsWith('/allopedia_audio/manifest.json')) return Promise.resolve(mkResp(manifestRaw));
        if (u.pathname.endsWith('/allopedia_audio/packs/index.json')) return Promise.resolve(mkResp(packIdxRaw));
        if (u.pathname.endsWith('/allopedia_audio/packs/en-maine.mp3pack')) return Promise.resolve(mkResp('', maineAb));
        if (/\/allopedia_audio\/packs\/en-[a-z-]+\.mp3pack$/.test(u.pathname)) return Promise.resolve(mkResp('', new ArrayBuffer(16)));
        return Promise.resolve({ ok: false, status: 404, type: 'basic', clone() { return this; }, text: () => Promise.resolve('') });
      },
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve(), matchAll: () => Promise.resolve([]) },
      addEventListener: (t, fn) => { if (!listeners.has(t)) listeners.set(t, []); listeners.get(t).push(fn); },
    };
    env.self = env;
    vm.runInNewContext(swSrc, env, { filename: 'allopedia-offline-sw.js' });

    const msgs = [];
    const waits = [];
    for (const fn of listeners.get('message')) {
      fn({
        data: { type: 'CACHE_ALLOPEDIA_LANG', lang: 'en' },
        origin: env.location.origin,
        source: { url: 'https://packets.local/allopedia-k3.html', postMessage: (m) => msgs.push(m) },
        waitUntil: (p) => waits.push(Promise.resolve(p)),
      });
    }
    await Promise.all(waits);
    const ready = msgs.find((m) => m.type === 'ALLOPEDIA_OFFLINE_READY');
    expect(ready).toBeTruthy();
    expect(ready.packed).toBe(true);
    expect(ready.audioTotal).toBe(1047);
    // Only 10 fetches total (html + manifest + packs/index + 7 .mp3pack) instead of 1,049!
    expect(fetchCalls.length).toBe(10);

    // Fetch an individual clip URL -> SW serves exact byte slice from cached en-maine.mp3pack!
    let slicedResp = null;
    for (const fn of listeners.get('fetch')) {
      fn({
        request: { url: 'https://packets.local/allopedia_audio/cat-maine-en.mp3', method: 'GET' },
        respondWith: (p) => { slicedResp = p; },
      });
    }
    const resp = await slicedResp;
    expect(resp).toBeInstanceOf(FakeResponse);
    expect(resp.headers['Content-Type']).toBe('audio/mpeg');
    const origMp3 = fs.readFileSync(path.join(ROOT, 'allopedia_audio/cat-maine-en.mp3'));
    expect(Buffer.from(resp.body).equals(origMp3)).toBe(true);
  });
});

describe('Track 3 — Hub 5-Second Goal & IEP Command Finder, Universal UDL Bar & Offline Packs UI', () => {
  it('keeps packets.html lean (6 loaded files incl. Guided Reader) and powers IEP search, Ctrl+K shortcut, and zero-AI filter pills', () => {
    const html = read('packets.html');
    const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)].map((m) => m[1]);
    expect(['packets.html', ...refs]).toHaveLength(6);

    const dom = new JSDOM(html, { url: 'https://packets.local/packets.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    vm.runInContext(read('packets-page.js'), dom.getInternalVMContext(), { filename: 'packets-page.js' });
    const doc = dom.window.document;

    // Filter pills exist and work with zero search text
    const pills = [...doc.querySelectorAll('#home-quick-find-pills .home-qf-pill')];
    expect(pills.length).toBeGreaterThanOrEqual(8);
    const braillePill = doc.querySelector('[data-qf-filter="braille"]');
    braillePill.click();
    expect(braillePill.getAttribute('aria-pressed')).toBe('true');
    const brailleLinks = [...doc.querySelectorAll('.home-quick-find-link')].map((a) => a.getAttribute('href'));
    expect(brailleLinks.length).toBeGreaterThan(0);

    // Clear resets filter pill & input
    doc.querySelector('#home-quick-find .btn').click();
    expect(braillePill.getAttribute('aria-pressed')).toBe('false');

    // IEP synonym lookup ("braille brf" finds packets-quiz-export.html immediately)
    const qfInp = doc.getElementById('home-quick-find-input');
    qfInp.value = 'braille brf';
    qfInp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    const hits = [...doc.querySelectorAll('.home-quick-find-link')].map((a) => a.getAttribute('href'));
    expect(hits).toContain('packets-quiz-export.html');

    // Ctrl+K focuses search input
    qfInp.blur();
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    expect(doc.activeElement).toBe(qfInp);
  });

  it('auto-mounts #udl-comfort-bar after <main> <h1> on interactive makers without data-udl-comfort-host (zero pre-opt-in storage writes) and skips excluded static pages', () => {
    for (const page of ['packets-make.html', 'packets-math-teach.html', 'packets-graphcalc.html']) {
      const dom = new JSDOM(read(page), { url: 'https://packets.local/' + page, runScripts: 'outside-only' });
      openWindows.push(dom.window);
      vm.runInContext(read('packets-page.js'), dom.getInternalVMContext(), { filename: 'packets-page.js' });
      const doc = dom.window.document;
      const bar = doc.getElementById('udl-comfort-bar');
      expect(bar, page + ' should auto-mount #udl-comfort-bar').toBeTruthy();
      expect(bar.open).toBe(false);
      expect(dom.window.localStorage.length).toBe(0);
    }

    for (const excluded of ['packets-vpat.html', 'packets-it.html', 'packets-about.html']) {
      const dom = new JSDOM(read(excluded), { url: 'https://packets.local/' + excluded, runScripts: 'outside-only' });
      openWindows.push(dom.window);
      vm.runInContext(read('packets-page.js'), dom.getInternalVMContext(), { filename: 'packets-page.js' });
      expect(dom.window.document.getElementById('udl-comfort-bar'), excluded + ' must stay clean').toBeNull();
    }
  });

  it('keeps packets-open.html at exact 12 files and mounts opt-in Chromebook offline tool packs with zero automatic SW registration', async () => {
    const html = read('packets-open.html');
    const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)].map((m) => m[1]);
    expect(['packets-open.html', ...refs]).toHaveLength(12);

    const dom = new JSDOM(html, { url: 'https://packets.local/packets-open.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const win = dom.window;
    const registerCalls = [];
    Object.defineProperty(win.navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistration: vi.fn(() => Promise.resolve(null)),
        register: vi.fn((url, opts) => {
          registerCalls.push({ url, opts });
          return Promise.resolve({
            scope: opts.scope,
            active: {
              state: 'activated',
              scriptURL: new URL('packets-offline-sw.js', win.location.href).href,
              addEventListener: () => {},
              removeEventListener: () => {},
              postMessage: (msg, ports) => {
                if (ports && ports[0] && typeof ports[0].postMessage === 'function') {
                  ports[0].postMessage({ type: 'PACK_CACHED', pack: msg.pack, cached: 12, failed: 0, total: 12 });
                }
              },
            },
          });
        }),
      },
    });
    win.MessageChannel = class {
      constructor() {
        this.port1 = { onmessage: null, close() {} };
        this.port2 = { postMessage: (data) => { if (this.port1.onmessage) this.port1.onmessage({ data }); } };
      }
    };

    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_handoff.js', 'packets_mailbox_lite_turnin.js', 'packets-open.js']) {
      vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
    }
    expect(registerCalls).toHaveLength(0);

    const fold = win.document.getElementById('offline-packs-fold');
    expect(fold).toBeTruthy();
    expect(fold.open).toBe(false);
    const typingRow = fold.querySelector('[data-offline-pack="typing"]');
    expect(typingRow).toBeTruthy();
    typingRow.querySelector('button').click();
    await new Promise((r) => setTimeout(r, 30));
    expect(registerCalls).toHaveLength(1);
    expect(registerCalls[0].url).toContain('packets-offline-sw.js');
    expect(registerCalls[0].opts.scope).toBe('https://packets.local/packets-typing');
    expect(typingRow.querySelector('.offline-pack-status').textContent).toContain('Ready offline (12 files cached)');
  });
});

describe('Track 4 — iPad/iOS Safari MP3 audio parity & single-TTS WASM build profile', () => {
  it('ships 100% iPad-compatible audio/mpeg across audio_bank/{phonemes,instructions,letters,isolation}.json and word_audio_kokoro_bank.json', () => {
    for (const rel of ['audio_bank/phonemes.json', 'audio_bank/instructions.json', 'audio_bank/letters.json', 'audio_bank/isolation.json']) {
      const bank = JSON.parse(read(rel));
      const vals = Object.values(bank);
      expect(vals.length).toBeGreaterThan(0);
      expect(vals.every((u) => typeof u === 'string' && u.startsWith('data:audio/mpeg;base64,'))).toBe(true);
    }
    const kokoro = JSON.parse(read('word_audio_kokoro_bank.json'));
    const words = Object.values(kokoro.words || {});
    expect(words.length).toBe(1072);
    expect(words.every((u) => typeof u === 'string' && u.startsWith('data:audio/mpeg;base64,'))).toBe(true);
  });

  it('omits duplicate Kokoro & Piper WASM runtimes in --single-tts-engine profile while retaining local ort121 ONNX voices', { timeout: 45000 }, () => {
    const siteBuild = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
    const full = siteBuild.plan();
    const single = siteBuild.plan({ singleTtsEngine: true });
    expect(full.files.has('kokoro_tts_loader.js')).toBe(true);
    expect(full.files.has('piper_tts_loader.js')).toBe(true);
    expect(single.files.has('kokoro_tts_loader.js')).toBe(false);
    expect(single.files.has('piper_tts_loader.js')).toBe(false);
    expect(single.files.has('kokoro_fast_tts_loader.js')).toBe(true);
    expect(single.files.has('runtime_assets/tts/heart_v2g_noint8.onnx')).toBe(true);
    const fullBytes = [...full.files.keys()].reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
    const singleBytes = [...single.files.keys()].reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
    expect(fullBytes - singleBytes).toBeGreaterThan(60 * 1024 * 1024);
  });
});

describe('Track 5 — Refreshable Braille (.brf) export & unified karaoke read-aloud controller', () => {
  it('generates strict 40-cell NABCC ASCII Braille (.brf) with UEB Grade 1, Nemeth math delimiters, tactile captions, and 25-line pagination', () => {
    const docx = require(path.join(ROOT, 'packets_docx.js'));
    const manyItems = Array.from({ length: 18 }, (_, i) => ({
      prompt: `Problem ${i + 1}: Compute 3/4 + ${i + 1}/8 = ?`,
      graphicDescription: i === 0 ? 'Fraction bar showing three fourths shaded' : '',
      choices: ['7/8', '1/2'],
    }));
    const brf = docx.exportBrailleBrf({
      title: 'Grade 5 Fractions Practice',
      directions: 'Show each step carefully.',
      items: manyItems,
    });
    expect(/[^\x20-\x5F\r\n\f]/.test(brf)).toBe(false);
    const unwrappedBrf = brf.replace(/\r\n[ ]*/g, ' ');
    expect(unwrappedBrf).toContain('_% ?3/4# + ?1/8# .K ? _:');
    expect(unwrappedBrf).toContain('TACTILE GRAPHIC');
    expect(brf).toContain('\f'); // 25-line multi-page pagination
    const pages = brf.split('\r\n\f');
    expect(pages.length).toBeGreaterThanOrEqual(2);
    for (const pg of pages) {
      const lines = pg.split('\r\n');
      expect(lines.length).toBeLessThanOrEqual(26);
      for (const ln of lines) {
        expect(ln.length).toBeLessThanOrEqual(40);
      }
    }
    // Page 2 carries top-right Braille page number #B
    expect(pages[1].split('\r\n')[0].trim()).toBe('#B');
  });

  it('wires 1-click Braille Ready File (.brf) export inside packets-quiz-export without altering [data-tvi-copy] buttons or leaking teacher answers', async () => {
    const dom = new JSDOM(read('packets-quiz-export.html'), { url: 'http://localhost/packets-quiz-export.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const win = dom.window;
    const doc = win.document;
    const downloads = [];
    win.URL.createObjectURL = vi.fn((blob) => { const id = 'blob:brf-' + downloads.length; downloads.push({ id, blob, name: '' }); return id; });
    win.URL.revokeObjectURL = vi.fn();
    doc.addEventListener('click', (ev) => {
      const a = ev.target && ev.target.closest ? ev.target.closest('a[download]') : null;
      if (!a) return;
      ev.preventDefault();
      const rec = downloads.find((d) => d.id === a.href);
      if (rec) rec.name = a.download;
    });
    for (const s of [...doc.querySelectorAll('script[src]')].map((n) => n.getAttribute('src'))) {
      if (s && !/^https?:/i.test(s)) vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
    }
    if (!win.AlloPacketDocx) vm.runInContext(read('packets_docx.js'), dom.getInternalVMContext(), { filename: 'packets_docx.js' });
    doc.dispatchEvent(new win.Event('DOMContentLoaded'));

    doc.getElementById('qe-title').value = 'Nemeth Quiz';
    doc.getElementById('qe-items').value = 'What is 3/4 + 1/8? | *7/8 | 4/12';
    doc.getElementById('qe-items').dispatchEvent(new win.Event('input'));

    expect(doc.querySelectorAll('#qe-tvi-exports [data-tvi-copy]')).toHaveLength(3);
    const brfBtn = doc.querySelector('#qe-tvi-exports [data-tvi-brf="1"]');
    expect(brfBtn).toBeTruthy();
    brfBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].name).toBe('nemeth-quiz-braille.brf');
    const brfText = await new Promise((res) => {
      const fr = new win.FileReader();
      fr.onload = () => res(fr.result);
      fr.readAsText(downloads[0].blob);
    });
    expect(brfText).toContain('_% ?3/4# + ?1/8# _:');
    expect(brfText).not.toContain('ANSWER KEY');
  });

  it('runs unified karaoke read-aloud controller with Pause/Resume/Stop, speed presets, word highlighting, and Screen-Reader Quiet Mode compliance', () => {
    const ctrlMod = require(path.join(ROOT, 'packets_read_aloud_controller.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    openWindows.push(dom.window);
    const win = dom.window;
    const doc = win.document;

    const highlights = [];
    const blocked = [];
    const states = [];
    const ctrl = ctrlMod.createController({
      window: win,
      document: doc,
      onHighlight: (h) => highlights.push(h),
      onBlocked: (r) => blocked.push(r),
      onStateChange: (s) => states.push(s.state),
    });

    // SR quiet blocks automatic playback unless explicitClick is true
    doc.documentElement.setAttribute('data-udl-sr-quiet', '1');
    expect(ctrl.play(['Hello bright morning!'])).toBe(false);
    expect(blocked).toEqual(['sr-quiet']);

    // Explicit click overrides block, plays, pauses, resumes, updates speed, and stops on SR-quiet toggle event
    expect(ctrl.play(['Hello bright morning!'], { explicitClick: true })).toBe(true);
    expect(ctrl.getState().state).toBe('playing');
    expect(highlights.length).toBeGreaterThanOrEqual(1);
    expect(highlights[0].word).toBe('Hello');

    expect(ctrl.pause()).toBe(true);
    expect(ctrl.getState().state).toBe('paused');
    expect(ctrl.setRate(0.75)).toBe(0.75);
    expect(ctrl.resume()).toBe(true);
    expect(ctrl.getState().state).toBe('playing');

    // Live alloflow-udl-change srQuiet=true immediately stops playback
    win.dispatchEvent(new win.CustomEvent('alloflow-udl-change', { detail: { srQuiet: true } }));
    expect(ctrl.getState().state).toBe('stopped');

    // Pure-DOM control bar mounts with zero inline style=
    const ui = ctrl.mountControls(doc.getElementById('host'), { getItems: () => ['One two three'] });
    expect(ui.bar.querySelectorAll('[style]')).toHaveLength(0);
    expect(ui.playPauseBtn.textContent).toBe('Read aloud');
    ctrl.destroy();
  });
});
