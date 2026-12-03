// Wave 86 verification (2026-12-02):
// - Step 3 readiness bar parity across Choice, Maze, Life Skills, and AAC (size/tiles/mode/timing/adaptive/scan badges)
// - 1-click Copy activity summary on Choice (#ch-copy-summary), Manipulatives (#mn-copy-summary), and STEM Labs (#st-copy-summary)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function until(pred, ms = 2500) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for condition'));
      setTimeout(tick, 15);
    })();
  });
}

function mountPage(htmlFile) {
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
  w.URL.createObjectURL = () => 'blob:w86-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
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

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 86 Task 1: Rich Step 3 Readiness Badges in Choice, Maze, Life Skills, and AAC', () => {
  it('shows activity + size/mode details on Choice, timing on Maze, adaptive hints on Life Skills, and bytes + tiles/grid/scan on AAC', async () => {
    // 1. Choice, Sort & Write (default Choice Board starter -> 3 pathways · Practice)
    const ch = mountPage('packets-choice.html');
    ch.d.getElementById('next-1').click();
    ch.d.getElementById('next-2').click();
    await until(() => !ch.d.getElementById('summary').hidden);
    const chBar = ch.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(chBar).toBeTruthy();
    expect(chBar.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(chBar.textContent).toMatch(/3 pathways · Practice/);

    // 2. CBM-Maze (default Check · 3 min, then Untimed accommodation)
    const mz = mountPage('packets-maze.html');
    mz.d.getElementById('next-1').click();
    mz.d.getElementById('next-2').click();
    await until(() => !mz.d.getElementById('summary').hidden);
    const mzBar = mz.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(mzBar).toBeTruthy();
    expect(mzBar.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(mzBar.textContent).toMatch(/\d+ blanks? · Check · \d+ min/);

    const mz2 = mountPage('packets-maze.html');
    const untimed = mz2.d.getElementById('f-untimed');
    untimed.checked = true;
    untimed.dispatchEvent(new mz2.w.Event('change', { bubbles: true }));
    mz2.d.getElementById('next-1').click();
    mz2.d.getElementById('next-2').click();
    await until(() => !mz2.d.getElementById('summary').hidden);
    expect(mz2.d.querySelector('#step-3 [data-readiness-bar="1"]').textContent).toMatch(/\d+ blanks? · Check · Untimed/);

    // 3. Life Skills (adaptive scaffolding badge)
    const ls = mountPage('packets-life-skills.html');
    const adapt = ls.d.getElementById('f-adaptive');
    adapt.checked = true;
    adapt.dispatchEvent(new ls.w.Event('change', { bubbles: true }));
    ls.d.getElementById('next-1').click();
    ls.d.getElementById('next-2').click();
    await until(() => !ls.d.getElementById('summary').hidden);
    const lsBar = ls.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(lsBar).toBeTruthy();
    expect(lsBar.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(lsBar.textContent).toMatch(/\d+ items? · Practice · Adaptive hints/);

    // 4. Offline AAC Boards (live KB size + tile/grid/scan mode + Non-scored support)
    const aac = mountPage('packets-aac.html');
    const scanSel = aac.d.getElementById('f-scan-mode');
    scanSel.value = 'two_switch';
    scanSel.dispatchEvent(new aac.w.Event('change', { bubbles: true }));
    aac.d.getElementById('next-1').click();
    aac.d.getElementById('next-2').click();
    await until(() => !aac.d.getElementById('summary').hidden);
    const aacBar = aac.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(aacBar).toBeTruthy();
    expect(aacBar.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(aacBar.textContent).toMatch(/\d+ buttons? · .*grid · 2-switch scan/);
    expect(aacBar.textContent).toContain('Non-scored support');
  });
});

describe('Wave 86 Tasks 2 & 3: 1-Click Copy Activity Summary on Choice, Manipulatives, and STEM Labs', () => {
  it('copies structured LMS/IEP activity summaries without duplicating buttons across rebuilds', async () => {
    // 1. Choice, Sort & Write
    const ch = mountPage('packets-choice.html');
    ch.d.getElementById('next-1').click();
    const chEs = ch.d.querySelector('#bilingual-langs input[value="es"]');
    if (chEs) {
      chEs.checked = true;
      chEs.dispatchEvent(new ch.w.Event('change', { bubbles: true }));
    }
    ch.d.getElementById('next-2').click();
    await until(() => !ch.d.getElementById('summary').hidden);
    const chBtn = ch.d.getElementById('ch-copy-summary');
    const chSaid = ch.d.getElementById('ch-copy-summary-said');
    expect(chBtn && chSaid).toBeTruthy();
    chBtn.click();
    await until(() => ch.copied.length === 1);
    expect(ch.copied[0]).toContain('AlloFlow Choice, Sort & Write \u2014');
    expect(ch.copied[0]).toContain('Pathways:');
    expect(ch.copied[0]).toContain('Home languages: ES');
    expect(ch.copied[0]).toContain('Runs offline with zero AI and zero network connections.');
    expect(chBtn.textContent).toBe('Copied');
    expect(chSaid.textContent).toContain('Copied activity summary');
    expect(ch.d.querySelectorAll('#ch-copy-summary').length).toBe(1);

    // 2. Visual Math Manipulatives
    const mn = mountPage('packets-manipulatives.html');
    mn.d.getElementById('next-1').click();
    mn.d.getElementById('next-2').click();
    await until(() => !mn.d.getElementById('summary').hidden);
    const mnBtn = mn.d.getElementById('mn-copy-summary');
    const mnSaid = mn.d.getElementById('mn-copy-summary-said');
    expect(mnBtn && mnSaid).toBeTruthy();
    mnBtn.click();
    await until(() => mn.copied.length === 1);
    expect(mn.copied[0]).toContain('AlloFlow Visual Math Manipulatives \u2014');
    expect(mn.copied[0]).toContain('Manipulative:');
    expect(mn.copied[0]).toContain('Adaptive scaffolding:');
    expect(mn.copied[0]).toContain('Runs offline with zero AI and zero network connections.');
    expect(mnBtn.textContent).toBe('Copied');
    expect(mnSaid.textContent).toContain('Copied activity summary');
    expect(mn.d.querySelectorAll('#mn-copy-summary').length).toBe(1);

    // 3. Interactive STEM Labs
    const st = mountPage('packets-stem-lab.html');
    st.d.getElementById('next-1').click();
    st.d.getElementById('next-2').click();
    await until(() => !st.d.getElementById('summary').hidden);
    const stBtn = st.d.getElementById('st-copy-summary');
    const stSaid = st.d.getElementById('st-copy-summary-said');
    expect(stBtn && stSaid).toBeTruthy();
    stBtn.click();
    await until(() => st.copied.length === 1);
    expect(st.copied[0]).toContain('AlloFlow Interactive STEM Lab \u2014');
    expect(st.copied[0]).toContain('Lab workbench:');
    expect(st.copied[0]).toContain('Runs offline with zero AI and zero network connections.');
    expect(stBtn.textContent).toBe('Copied');
    expect(stSaid.textContent).toContain('Copied activity summary');
    expect(st.d.querySelectorAll('#st-copy-summary').length).toBe(1);
  });
});
