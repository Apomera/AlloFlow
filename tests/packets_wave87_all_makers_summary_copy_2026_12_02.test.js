// Wave 87 verification (2026-12-02):
// - Shared AlloPacketHandoff.mountSummaryCopyButton helper (clipboard, execCommand fallback, live updates, no dupes)
// - 1-click Copy activity summary across Extended Makers: Maze (#mz-copy-summary), Life Skills (#ls-copy-summary),
//   Offline AAC (#aac-copy-summary), and SEL Toolkits (#sel-copy-summary)
// - 1-click Copy activity summary across Core Makers: Word Sounds (#ws-copy-summary), Vocabulary (#voc-copy-summary),
//   Math Practice (#mp-copy-summary), and Read-Along (#ra-copy-summary + empty-state hide)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function until(pred, ms = 5000, label = 'condition') {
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
  const copied = [];
  w.URL.createObjectURL = () => 'blob:w87-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (opts.fakeAudio) w.OfflineAudioContext = FakeOfflineAudioContext;
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  if (opts.noClipboard) {
    Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: undefined });
  } else {
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (txt) => {
          copied.push(String(txt));
          return Promise.resolve();
        },
      },
    });
  }
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, copied };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 87 Helper: AlloPacketHandoff.mountSummaryCopyButton', () => {
  it('mounts once, updates getText dynamically, respects hidden, and falls back to execCommand when clipboard is unavailable', () => {
    const dom = new JSDOM('<!doctype html><html><body><dl id="summary-rows"></dl></body></html>', {
      url: 'https://alloflow.example/test.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    openWindows.push(w);
    Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: undefined });
    let execCopied = '';
    w.document.execCommand = (cmd) => {
      if (cmd !== 'copy') return false;
      const active = w.document.activeElement;
      execCopied = active ? active.value : '';
      return true;
    };
    vm.runInContext(read('packets_handoff.js'), dom.getInternalVMContext(), { filename: 'packets_handoff.js' });
    const ho = w.AlloPacketHandoff;
    expect(typeof ho.mountSummaryCopyButton).toBe('function');

    const anchor = w.document.getElementById('summary-rows');
    let announced = '';
    const b1 = ho.mountSummaryCopyButton(anchor, {
      id: 'demo-copy',
      getText: () => 'Summary v1',
      announce: (m) => { announced = m; },
    });
    const b2 = ho.mountSummaryCopyButton(anchor, {
      id: 'demo-copy',
      getText: () => 'Summary v2',
      announce: (m) => { announced = m; },
    });
    expect(b1).toBe(b2);
    expect(w.document.querySelectorAll('#demo-copy').length).toBe(1);

    b1.click();
    expect(execCopied).toBe('Summary v2');
    expect(b1.textContent).toBe('Copied');
    expect(announced).toContain('Copied activity summary');
    expect(w.document.getElementById('demo-copy-said').textContent).toContain('Copied activity summary');

    ho.mountSummaryCopyButton(anchor, { id: 'demo-copy', hidden: true, getText: () => 'Summary v2' });
    expect(w.document.getElementById('demo-copy-row').hidden).toBe(true);
  });
});

describe('Wave 87 Part 1: 1-Click Copy Activity Summary on Maze, Life Skills, AAC, and SEL', () => {
  it('mounts and copies clean LMS/IEP summaries on all 4 extended makers', async () => {
    // 1. CBM-Maze
    const mz = mountPage('packets-maze.html');
    mz.d.getElementById('next-1').click();
    mz.d.getElementById('next-2').click();
    await until(() => !mz.d.getElementById('summary').hidden);
    const mzBtn = mz.d.getElementById('mz-copy-summary');
    expect(mzBtn).toBeTruthy();
    mzBtn.click();
    await until(() => mz.copied.length === 1);
    expect(mz.copied[0]).toContain('AlloFlow CBM-Maze \u2014');
    expect(mz.copied[0]).toMatch(/blanks? · /);
    expect(mz.copied[0]).toContain('Runs offline with zero AI and zero network connections.');
    expect(mzBtn.textContent).toBe('Copied');

    // 2. Life Skills
    const ls = mountPage('packets-life-skills.html');
    ls.d.getElementById('next-1').click();
    ls.d.getElementById('next-2').click();
    await until(() => !ls.d.getElementById('summary').hidden);
    const lsBtn = ls.d.getElementById('ls-copy-summary');
    expect(lsBtn).toBeTruthy();
    lsBtn.click();
    await until(() => ls.copied.length === 1);
    expect(ls.copied[0]).toContain('AlloFlow Life Skills & Community Transition \u2014');
    expect(ls.copied[0]).toContain('Domain:');
    expect(ls.copied[0]).toContain('Runs offline with zero AI and zero network connections.');
    expect(lsBtn.textContent).toBe('Copied');

    // 3. Offline AAC Board
    const aac = mountPage('packets-aac.html');
    aac.d.getElementById('next-1').click();
    aac.d.getElementById('next-2').click();
    await until(() => !aac.d.getElementById('summary').hidden);
    const aacBtn = aac.d.getElementById('aac-copy-summary');
    expect(aacBtn).toBeTruthy();
    aacBtn.click();
    await until(() => aac.copied.length === 1);
    expect(aac.copied[0]).toContain('AlloFlow Offline AAC Board \u2014');
    expect(aac.copied[0]).toContain('Fitzgerald-key grid');
    expect(aac.copied[0]).toContain('Non-scored communication support');
    // 674ad195a5: an AAC board can carry recorded computer voices, so its summary no longer says "zero AI".
    expect(aac.copied[0]).toContain('Runs offline on this device, with no network connections.');
    expect(aacBtn.textContent).toBe('Copied');

    // 4. SEL Toolkit
    const sel = mountPage('packets-sel.html');
    sel.d.getElementById('next-1').click();
    sel.d.getElementById('next-2').click();
    await until(() => !sel.d.getElementById('summary').hidden);
    const selBtn = sel.d.getElementById('sel-copy-summary');
    expect(selBtn).toBeTruthy();
    selBtn.click();
    await until(() => sel.copied.length === 1);
    expect(sel.copied[0]).toContain('AlloFlow SEL & Executive Function Toolkit \u2014');
    expect(sel.copied[0]).toContain('Non-scored student support');
    expect(sel.copied[0]).toContain('Runs offline with zero AI and zero network connections.');
    expect(selBtn.textContent).toBe('Copied');
  });
});

describe('Wave 87 Part 2: 1-Click Copy Activity Summary on Word Sounds, Vocab, Math Practice, and Read-Along', () => {
  it('mounts and copies clean activity summaries on all 4 core makers and hides cleanly when Read-Along is cleared', async () => {
    // 1. Vocabulary (uses local vocab bank lookup via fetch, minimum 4 words)
    const voc = mountPage('packets-vocab.html', { useLocalFetch: true });
    const vocWords = voc.d.getElementById('f-words');
    vocWords.value = 'habitat\npredator\nprey\ncamouflage\nadapt';
    vocWords.dispatchEvent(new voc.w.Event('input', { bubbles: true }));
    await until(() => /found in the word list/i.test(voc.d.getElementById('words-line').textContent || ''), 5000, 'vocab lookup');
    voc.d.getElementById('next-1').click();
    await until(() => !voc.d.getElementById('step-2').hidden, 5000, 'vocab step 2');
    voc.d.getElementById('next-2').click();
    await until(() => !voc.d.getElementById('summary').hidden, 5000, 'vocab summary');
    const vocBtn = voc.d.getElementById('voc-copy-summary');
    expect(vocBtn).toBeTruthy();
    vocBtn.click();
    await until(() => voc.copied.length === 1, 2000, 'vocab copy');
    expect(voc.copied[0]).toContain('AlloFlow Vocabulary \u2014');
    expect(voc.copied[0]).toContain('Mode:');
    expect(voc.copied[0]).toContain('Runs offline in any browser with no internet connection.');
    expect(vocBtn.textContent).toBe('Copied');

    // 2. Math Practice (choose kind -> set -> step 2 method -> step 3 summary)
    const mp = mountPage('packets-math-practice.html');
    const pickRadio = (name, val) => {
      const r = mp.d.querySelector(`input[name="${name}"][value="${val}"]`);
      expect(r).toBeTruthy();
      r.checked = true;
      r.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    };
    pickRadio('kind', 'mul');
    pickRadio('set', 'mul-7');
    mp.d.getElementById('next-1').click();
    pickRadio('method', 'ccc');
    mp.d.getElementById('next-2').click();
    await until(() => !mp.d.getElementById('summary').hidden, 5000, 'math practice summary');
    const mpBtn = mp.d.getElementById('mp-copy-summary');
    expect(mpBtn).toBeTruthy();
    mpBtn.click();
    await until(() => mp.copied.length === 1, 2000, 'math practice copy');
    expect(mp.copied[0]).toContain('AlloFlow Math Practice \u2014');
    expect(mp.copied[0]).toContain('No clock');
    expect(mp.copied[0]).toContain('Runs offline in any browser with no internet connection.');
    expect(mpBtn.textContent).toBe('Copied');

    // 3. Read-Along (+ empty passage hides copy row while keeping #file-sub intact)
    const ra = mountPage('packets-read-along.html');
    const raText = ra.d.getElementById('f-text');
    raText.value = 'The red fox ran across the soft snow. It stopped near the tall pine tree.';
    raText.dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await until(() => !ra.d.getElementById('save').hidden, 5000, 'read-along build');
    const raBtn = ra.d.getElementById('ra-copy-summary');
    expect(raBtn).toBeTruthy();
    expect(ra.d.getElementById('ra-copy-summary-row').hidden).toBe(false);
    expect(ra.d.getElementById('file-sub').textContent).not.toContain('Copy activity summary');
    raBtn.click();
    await until(() => ra.copied.length === 1, 2000, 'read-along copy');
    expect(ra.copied[0]).toContain('AlloFlow Read-Along \u2014');
    expect(ra.copied[0]).toContain('2 sentences');
    expect(ra.copied[0]).toContain('Runs offline in any browser with no internet connection.');
    expect(raBtn.textContent).toBe('Copied');

    // Clearing passage hides the copy row cleanly
    raText.value = '';
    raText.dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await until(() => ra.d.getElementById('save').hidden, 5000, 'read-along clear');
    expect(ra.d.getElementById('ra-copy-summary-row').hidden).toBe(true);

    // 4. Word Sounds (uses local fetch to load real audio index & clips, then clicks #quick-make)
    const ws = mountPage('packets-make.html', { useLocalFetch: true, fakeAudio: true });
    await until(() => {
      const quick = ws.d.getElementById('quick-make');
      return quick && !quick.disabled && !ws.d.getElementById('step-1').hidden;
    }, 8000, 'word sounds ready');
    ws.d.getElementById('quick-make').click();
    await until(() => !ws.d.getElementById('summary-more').hidden && !!ws.d.getElementById('ws-copy-summary'), 12000, 'word sounds summary');
    const wsBtn = ws.d.getElementById('ws-copy-summary');
    expect(wsBtn).toBeTruthy();
    wsBtn.click();
    await until(() => ws.copied.length === 1, 2000, 'word sounds copy');
    expect(ws.copied[0]).toContain('AlloFlow phonics and sound practice \u2014'); // 2026-12-09: plain wording (owner)
    expect(ws.copied[0]).toContain('Words:');
    expect(ws.copied[0]).toContain('Activities:');
    expect(ws.copied[0]).toContain('Runs offline in any browser with no internet connection.');
    expect(wsBtn.textContent).toBe('Copied');
    expect(ws.d.querySelectorAll('#ws-copy-summary').length).toBe(1);
  }, 30000); // 2026-12-09: it boots four makers in turn, about 5.1 s alone (over 5 s on CI too).
});
