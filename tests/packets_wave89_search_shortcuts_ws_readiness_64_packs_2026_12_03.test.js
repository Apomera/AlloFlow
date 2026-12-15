// Wave 89 verification (2026-12-03):
// - Input-guarded '/' quick-search shortcuts (aria-keyshortcuts="/") on Unit Playlists, CBM-Maze, and Add Up Results
// - Word Sounds Step 3 rich readiness badge (question count + active help mode -> 15/15 builder parity)
// - Starter Pack Library expansion from 60 -> 64 verified packs (+4 direct-download Manipulatives packs + HTML count updates)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function loadModules(files) {
  const ctx = vm.createContext({
    console,
    TextEncoder,
    TextDecoder,
    URL,
    Blob,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

function until(pred, ms = 6000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
}

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && fs.existsSync(full) && fs.statSync(full).isFile()) {
    const buf = fs.readFileSync(full);
    const txt = buf.toString('utf8');
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: () => Promise.resolve(txt),
      json: () => Promise.resolve(JSON.parse(txt)),
      arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
    });
  }
  return Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
}

class FakeOfflineAudioContext {
  constructor(channels, length, rate) { this.length = length; this.sampleRate = rate; this.destination = {}; this.played = null; }
  decodeAudioData(buffer, done) { done({ duration: 0.004, bytes: new Uint8Array(buffer) }); }
  createBufferSource() { const self = this; return { connect() {}, start() {}, set buffer(v) { self.played = v; } }; }
  startRendering() {
    const from = (this.played && this.played.bytes) || new Uint8Array(4);
    const samples = new Float32Array(this.length);
    for (let i = 0; i < samples.length; i++) samples[i] = from[from.length - 1 - (i % from.length)] / 128 - 1;
    return Promise.resolve({ getChannelData: () => samples });
  }
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  w.URL.createObjectURL = () => 'blob:w89-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  if (opts.fakeAudio) w.OfflineAudioContext = FakeOfflineAudioContext;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 89 Task 1: "/" Quick-Search Shortcuts on Unit Playlists, CBM-Maze, and Add Up Results', () => {
  it('focuses visible filter inputs on "/" outside form fields and stays inactive when hidden or inside inputs', async () => {
    // 1. Unit Playlists (#pl-stage-filter only active when Step 2 is visible)
    const pl = mountPage('packets-playlist.html');
    pl.d.getElementById('next-1').click();
    const plInp = pl.d.getElementById('pl-stage-filter');
    expect(plInp).toBeTruthy();
    expect(plInp.getAttribute('aria-keyshortcuts')).toBe('/');
    pl.d.body.focus();
    const plEv = new pl.w.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    pl.d.body.dispatchEvent(plEv);
    expect(plEv.defaultPrevented).toBe(true);
    expect(pl.d.activeElement).toBe(plInp);

    // Move to Step 3 (Step 2 hidden) -> '/' does not steal focus to hidden filter
    pl.d.getElementById('next-2').click();
    pl.d.body.focus();
    const plHiddenEv = new pl.w.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    pl.d.body.dispatchEvent(plHiddenEv);
    expect(plHiddenEv.defaultPrevented).toBe(false);

    // 2. CBM-Maze (#mz-passage-filter on Step 1)
    const mz = mountPage('packets-maze.html');
    const mzInp = mz.d.getElementById('mz-passage-filter');
    expect(mzInp).toBeTruthy();
    expect(mzInp.getAttribute('aria-keyshortcuts')).toBe('/');
    mz.d.body.focus();
    const mzEv = new mz.w.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    mz.d.body.dispatchEvent(mzEv);
    expect(mzEv.defaultPrevented).toBe(true);
    expect(mz.d.activeElement).toBe(mzInp);

    // 3. Add Up Results (#group-search when 8+ students loaded)
    const res = mountPage('packets-results.html');
    const names = ['Alder1', 'Birch2', 'Cedar3', 'Delta4', 'Elm5', 'Fern6', 'Grove7', 'Hazel8', 'Iris9'];
    const files = names.map((nm, i) => {
      const payload = {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: `w89-sess-${i + 1}`,
        packet: { id: 'w89-math', version: '2026-12-03', form: '', mode: 'practice' },
        lessonId: 'w89-math',
        revision: '2026-12-03',
        lessonTitle: 'Fact Practice',
        mode: 'practice',
        learner: nm,
        startedLocal: '2026-12-03T10:00:00-05:00',
        finishedLocal: '2026-12-03T10:05:00-05:00',
        durationMs: 300000,
        activeMs: 120000,
        summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
        score: { items: 2, done: 2, firstTry: 2, correct: 2 },
        items: [
          { n: 1, itemId: 'i1', activity: 'math_ccc', word: '2 x 3', target: '6', responses: ['6'], attempts: 1, firstTry: true, correct: true, done: true },
          { n: 2, itemId: 'i2', activity: 'math_ccc', word: '3 x 4', target: '12', responses: ['12'], attempts: 1, firstTry: true, correct: true, done: true },
        ],
      };
      return new res.w.File([JSON.stringify(payload)], `${nm}.json`, { type: 'application/json' });
    });
    const picker = res.d.getElementById('files');
    Object.defineProperty(picker, 'files', { configurable: true, value: files });
    picker.dispatchEvent(new res.w.Event('change', { bubbles: true }));
    await until(() => !res.d.getElementById('state-results').hidden || !res.d.getElementById('state-check').hidden, 5000, 'results loaded');
    if (!res.d.getElementById('state-check').hidden) {
      res.d.getElementById('show-results').click();
      await until(() => !res.d.getElementById('state-results').hidden, 5000, 'results view');
    }
    const gs = res.d.getElementById('group-search');
    expect(gs).toBeTruthy();
    expect(gs.getAttribute('aria-keyshortcuts')).toBe('/');
    res.d.body.focus();
    const gsEv = new res.w.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    res.d.body.dispatchEvent(gsEv);
    expect(gsEv.defaultPrevented).toBe(true);
    expect(res.d.activeElement).toBe(gs);
  });
});

describe('Wave 89 Task 2: Word Sounds Step 3 Rich Readiness Badge', () => {
  it('shows both question count and active help mode in the Step 3 readiness bar', async () => {
    const ws = mountPage('packets-make.html', { useLocalFetch: true, fakeAudio: true });
    await until(() => {
      const quick = ws.d.getElementById('quick-make');
      return quick && !quick.disabled && !ws.d.getElementById('step-1').hidden;
    }, 8000, 'word sounds ready');
    ws.d.getElementById('quick-make').click();
    await until(() => !ws.d.getElementById('summary-more').hidden, 12000, 'word sounds summary');
    const bar = ws.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(bar).toBeTruthy();
    // 2026-12-14: cf737513fd took the size and the question count out of the bar because the summary line above it
    // already says them (#summary-facts, pinned by packets_site_pages.test.js); the bar keeps the help mode. Both the
    // count and the mode are still on Step 3: read each where it now is.
    expect(ws.d.getElementById('summary-facts').textContent).toMatch(/^\d+ questions?\. About \d+ minutes?\. \d+(?:\.\d)? (?:KB|MB)\.$/);
    const chips = [...bar.querySelectorAll('.readiness-chip')].map((chip) => chip.textContent);
    expect(chips[0]).toBe('Offline .html');
    expect(chips[1]).toMatch(/^(?:Practice|Practice with help|Dynamic check|Check mode|Custom help)$/);
    expect(chips[2]).toBe('English only');
    expect(chips).toHaveLength(3);
  });
});

describe('Wave 89 Task 3: 64 Verified Starter Packs Expansion', () => {
  it('ships 64 curated packs, builds all 4 new Manipulatives packs with closed verifyPacket verdicts, and updates HTML counts', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_manipulative_builder.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;
    const deps = {
      loader: ctx.AlloWordSoundsTakeHome,
      manipulatives: ctx.AlloPacketManipulatives,
      stationBilingual: ctx.AlloPacketStationBilingual,
    };

    // 2026-12-07: 65 packs (one Word Sounds pack that opens with Dynamic practice).
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const newIds = [
      'oer_manip_elapsed_time_g35',
      'oer_manip_compare_add_fracs_g35',
      'oer_manip_integers_line_g68',
      'oer_manip_two_step_balance_g68',
    ];
    for (const id of newIds) {
      const pack = SP.packById(id);
      expect(pack, `missing ${id}`).toBeTruthy();
      expect(pack.directDownload).toBe(true);
      expect(pack.title, `${id} grade-free`).not.toMatch(/\b(?:grade|k-2|3-5|6-8|9-12|\d+(?:st|nd|rd|th))\b/i);
      const built = SP.buildPackFile(pack, deps);
      expect(built.html).toContain('<!doctype html>');
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${id} verifyPacket`).toBe('closed');
      expect(rep.counts.notExpected, `${id} notExpected`).toBe(0);
      expect(rep.counts.look, `${id} look`).toBe(0);
    }

    expect(read('packets.html')).toContain('browse 67 open-source practice files');
    expect(read('packets-packs.html')).toContain('Browse 67 free, open-source, zero-AI starter packets');
    expect(read('packets-about.html')).toContain('Sixty-seven ready-to-use packs');
  });
});
