// Wave 85 verification (2026-12-02):
// - 1-click Copy filtered list (#btn-copy-filter-list) in Starter Pack Library (packets-packs.js)
// - 1-click Copy unit outline (#pl-copy-outline) in Unit Playlists Step 3 (packets-playlist.js)
// - Rich Step 3 readiness badges (item count + Practice/Check/Adaptive hints) in Manipulatives & STEM Labs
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
  w.URL.createObjectURL = () => 'blob:w85-preview';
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

describe('Wave 85 Task 1: Starter Pack Library 1-Click Copy Filtered List', () => {
  it('copies the active filtered starter pack list with UDL defaults and disables cleanly on 0 matches', async () => {
    const { w, d, copied } = mountPage('packets-packs.html');
    const copyListBtn = d.getElementById('btn-copy-filter-list');
    expect(copyListBtn).toBeTruthy();
    expect(copyListBtn.disabled).toBe(false);

    // Filter via Switch-Accessible quick-goal
    const expectedSw = w.AlloPacketStarterPacks.filterPacks({ features: ['Switch-Accessible'] }).length;
    d.querySelector('#quick-goals [data-quick-goal="switch_access"]').click();
    copyListBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain(`AlloFlow Packets \u2014 Starter Pack List (${expectedSw} starter packs)`);
    expect(copied[0]).toContain('Filters: Features: Switch-Accessible');
    expect(copied[0]).toContain('Classroom UDL defaults:');
    expect(copied[0]).toContain('1. ');
    expect(copied[0]).toContain(`${expectedSw}. `);
    expect(copied[0]).toContain('Student files stay grade-label free and run offline with zero AI.');
    expect(copyListBtn.textContent).toBe('Copied');
    expect(d.getElementById('pack-action-status').textContent).toContain(`Copied list of ${expectedSw} starter packs`);

    // 0 matches disables Copy filtered list cleanly
    const search = d.getElementById('f-search');
    search.value = 'xyznomatch999';
    search.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(copyListBtn.disabled).toBe(true);
  });
});

describe('Wave 85 Task 2: Unit Playlists 1-Click Copy Unit Plan Outline', () => {
  it('copies a structured unit outline with stage titles, subjects, item count, and options on Step 3', async () => {
    const { d, copied } = mountPage('packets-playlist.html');
    d.getElementById('next-1').click();
    d.getElementById('next-2').click();
    await until(() => !d.getElementById('summary').hidden);

    const copyBtn = d.getElementById('pl-copy-outline');
    const said = d.getElementById('pl-copy-outline-said');
    expect(copyBtn && said).toBeTruthy();

    copyBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('AlloFlow Unit Playlist \u2014');
    expect(copied[0]).toContain('Summary:');
    expect(copied[0]).toContain('Stages:');
    expect(copied[0]).toContain('1. ');
    expect(copied[0]).toContain('Home languages:');
    expect(copied[0]).toContain('Runs offline with zero AI and zero network connections.');
    expect(copyBtn.textContent).toBe('Copied');
    expect(said.textContent).toContain('Copied unit outline');
  });
});

describe('Wave 85 Task 3: Manipulatives & STEM Labs Rich Step 3 Readiness Badges', () => {
  it('surfaces live item count and Practice/Check/Adaptive mode inside the Step 3 readiness bar on both makers', async () => {
    const mn = mountPage('packets-manipulatives.html');
    mn.d.getElementById('next-1').click();
    mn.d.getElementById('next-2').click();
    await until(() => !mn.d.getElementById('summary').hidden);
    const mnBar = mn.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(mnBar).toBeTruthy();
    expect(mnBar.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(mnBar.textContent).toMatch(/\d+ items? · Practice/);

    const st = mountPage('packets-stem-lab.html');
    st.d.getElementById('next-1').click();
    const adaptCb = st.d.getElementById('f-adaptive');
    if (adaptCb && !adaptCb.checked) {
      adaptCb.checked = true;
      adaptCb.dispatchEvent(new st.w.Event('change', { bubbles: true }));
    }
    st.d.getElementById('next-2').click();
    await until(() => !st.d.getElementById('summary').hidden);
    const stBar = st.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(stBar).toBeTruthy();
    expect(stBar.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(stBar.textContent).toMatch(/\d+ items? · Practice(?: · Adaptive hints)?/);
    if (adaptCb) expect(stBar.textContent).toContain('Adaptive hints');
  });
});
