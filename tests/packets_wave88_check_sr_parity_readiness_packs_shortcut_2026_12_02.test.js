// Wave 88 verification (2026-12-02):
// - 100% Builder Parity (15/15): Copy activity summary + rich readiness badges on Math Check (#chk-copy-summary)
//   and Symbol Runner (#sr-copy-summary)
// - Rich Step 3 readiness badges on Vocabulary, Math Practice, and Read-Along
// - Starter Pack Library '/' quick-search keyboard shortcut (outside inputs/selects) with aria-keyshortcuts="/"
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
  w.URL.createObjectURL = () => 'blob:w88-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (txt) => {
        copied.push(String(txt));
        return Promise.resolve();
      },
    },
  });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, copied };
}

const chipsOf = (bar) => [...bar.querySelectorAll('.readiness-chip')].map((chip) => chip.textContent);

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 88 Task 1: Math Check & Symbol Runner Copy Activity Summary + Rich Readiness Badges', () => {
  it('mounts #chk-copy-summary and timing readiness badge on Math Check, and #sr-copy-summary + symbol/mode badge on Symbol Runner', async () => {
    // 1. Math Check
    const chk = mountPage('packets-check.html');
    const pick = (name, val) => {
      const r = chk.d.querySelector(`input[name="${name}"][value="${val}"]`);
      expect(r).toBeTruthy();
      r.checked = true;
      r.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    };
    pick('check', 'math_computation');
    chk.d.getElementById('next-1').click();
    pick('grade', '2');
    pick('version', 'A');
    chk.d.getElementById('next-2').click();
    await until(() => !chk.d.getElementById('summary').hidden, 5000, 'math check summary');

    // 2026-12-14: cf737513fd took the size, the count and the time out of this page's bar because the summary line
    // above it already says them ("The summary above already names the mode, number of questions and file size",
    // packets-vocab.js; #summary-facts is pinned by packets_check_page.test.js). The teacher still sees all three
    // at Step 3: read them from the summary line, and pin what the bar keeps.
    const chkBar = chk.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(chkBar).toBeTruthy();
    expect(chkBar.hidden).toBe(false);
    expect(chipsOf(chkBar)).toEqual(['Offline .html', 'English only']);
    expect(chk.d.getElementById('summary-facts').textContent).toMatch(/^\d+ problems\. \d+ minutes?\. \d+ KB\.$/);
    expect(chk.d.getElementById('summary-facts').compareDocumentPosition(chkBar) & chk.w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const chkBtn = chk.d.getElementById('chk-copy-summary');
    expect(chkBtn).toBeTruthy();
    chkBtn.click();
    await until(() => chk.copied.length === 1, 2000, 'math check copy');
    expect(chk.copied[0]).toContain('AlloFlow Math Check \u2014');
    expect(chk.copied[0]).toContain('Summary:');
    expect(chk.copied[0]).toContain('Runs offline in any browser with no internet connection.');
    expect(chkBtn.textContent).toBe('Copied');

    // 2. Symbol Runner
    const sr = mountPage('packets-symbol-runner.html');
    sr.d.getElementById('sr-next-1').click();
    sr.d.getElementById('sr-next-2').click();
    await until(() => !sr.d.getElementById('sr-summary').hidden && !!sr.d.getElementById('sr-copy-summary'), 5000, 'symbol runner summary');

    const srBar = await until(() => sr.d.querySelector('#step-3 [data-readiness-bar="1"]'), 5000, 'symbol runner readiness')
      .then(() => sr.d.querySelector('#step-3 [data-readiness-bar="1"]'));
    expect(srBar).toBeTruthy();
    expect(srBar.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(srBar.textContent).toMatch(/\d+ symbols? · (?:Practice|Check)/);

    const srBtn = sr.d.getElementById('sr-copy-summary');
    expect(srBtn).toBeTruthy();
    srBtn.click();
    await until(() => sr.copied.length === 1, 2000, 'symbol runner copy');
    expect(sr.copied[0]).toContain('AlloFlow quick-naming practice \u2014'); // 2026-12-09: plain wording (owner)
    expect(sr.copied[0]).toContain('Symbols (');
    expect(sr.copied[0]).toContain('Runs offline in any browser with no internet connection.');
    expect(srBtn.textContent).toBe('Copied');
  });
});

describe('Wave 88 Task 2: Rich Step 3 Readiness Badges on Vocabulary, Math Practice, and Read-Along', () => {
  it('displays question/card/sentence count alongside mode/method/voice status on all 3 core makers', async () => {
    // 1. Vocabulary
    const voc = mountPage('packets-vocab.html', { useLocalFetch: true });
    const vocWords = voc.d.getElementById('f-words');
    vocWords.value = 'habitat\npredator\nprey\ncamouflage\nadapt';
    vocWords.dispatchEvent(new voc.w.Event('input', { bubbles: true }));
    await until(() => /found in the word list/i.test(voc.d.getElementById('words-line').textContent || ''), 5000, 'vocab lookup');
    voc.d.getElementById('next-1').click();
    voc.d.getElementById('next-2').click();
    await until(() => !voc.d.getElementById('summary').hidden, 5000, 'vocab summary');
    // 2026-12-14: since cf737513fd the count and the mode (and the method, for Math Practice) are in the summary line
    // above the bar, not repeated in it (see the note in the Math Check test above). Both places are read here.
    expect(voc.d.getElementById('summary-facts').textContent).toMatch(/^\d+ questions\. Practice\. \d+ KB\.$/);
    expect(chipsOf(voc.d.querySelector('#step-3 [data-readiness-bar="1"]'))).toEqual(['Offline .html', 'English only']);

    // 2. Math Practice
    const mp = mountPage('packets-math-practice.html');
    const mpPick = (name, val) => {
      const r = mp.d.querySelector(`input[name="${name}"][value="${val}"]`);
      r.checked = true;
      r.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    };
    mpPick('kind', 'mul');
    mpPick('set', 'mul-7');
    mp.d.getElementById('next-1').click();
    mpPick('method', 'ccc');
    mp.d.getElementById('next-2').click();
    await until(() => !mp.d.getElementById('summary').hidden, 5000, 'math practice summary');
    expect(mp.d.getElementById('summary-facts').textContent).toMatch(/^\d+ cards\. No clock\. \d+ KB\.$/);
    expect(chipsOf(mp.d.querySelector('#step-3 [data-readiness-bar="1"]'))).toEqual(['Offline .html', 'Cover, copy, compare', 'English only']);

    // 3. Read-Along
    const ra = mountPage('packets-read-along.html');
    const raText = ra.d.getElementById('f-text');
    raText.value = 'A bright owl sat on the oak branch. It watched the quiet meadow below.';
    raText.dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await until(() => !ra.d.getElementById('save').hidden, 5000, 'read-along build');
    expect(ra.d.querySelector('[data-readiness-bar="1"]').textContent).toMatch(/2 sentences · Reading tools only/);
  });
});

describe('Wave 88 Task 3: Starter Pack Library "/" Quick-Search Shortcut', () => {
  it('focuses #f-search on "/" outside inputs, sets aria-keyshortcuts, and ignores "/" while focused in an input/select', () => {
    const { w, d } = mountPage('packets-packs.html');
    const search = d.getElementById('f-search');
    const subj = d.getElementById('f-subject');
    expect(search.getAttribute('aria-keyshortcuts')).toBe('/');
    expect(search.placeholder).toContain('press /');

    // Pressing '/' on document.body moves focus to #f-search
    d.body.focus();
    const ev1 = new w.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    d.body.dispatchEvent(ev1);
    expect(ev1.defaultPrevented).toBe(true);
    expect(d.activeElement).toBe(search);

    // Pressing '/' inside <select> does NOT hijack focus away
    subj.focus();
    const ev2 = new w.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    subj.dispatchEvent(ev2);
    expect(ev2.defaultPrevented).toBe(false);
    expect(d.activeElement).toBe(subj);
  });
});
