// @vitest-environment jsdom
// Wave 74 (2026-12-02):
// - Math Check "My own problems" quick-add bar (#chk-quick-problem / #chk-quick-add / #chk-quick-preview) + 1-click Remove
// - Symbol Runner quick-add symbol bar (#sr-quick-sym / #sr-quick-add) + removable chip deck (#sr-custom-chips)
// - Live export readiness bar (AlloPacketHandoff.renderReadinessBar) on Sound Skills Check & Word Reading CAT
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

function mountPage(htmlFile) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  w.URL.createObjectURL = () => 'blob:w74-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 74 Task 1: Math Check Quick-Add Problem Bar & 1-Click Remove', () => {
  it('previews answers live, adds problems via click & Enter, and removes problems in 1 click without altering .w or .s', () => {
    const { w, d } = mountPage('packets-check.html');
    const ownRadio = d.querySelector('input[name="check"][value="own"]');
    ownRadio.checked = true;
    ownRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-1').click();

    const quickInp = d.getElementById('chk-quick-problem');
    const addBtn = d.getElementById('chk-quick-add');
    const preview = d.getElementById('chk-quick-preview');
    expect(quickInp && addBtn && preview).toBeTruthy();
    expect(preview.hidden).toBe(true);

    // Live preview for a valid problem
    quickInp.value = '7 x 8';
    quickInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(preview.hidden).toBe(false);
    expect(preview.textContent).toContain('56');

    // Add via click
    addBtn.click();
    expect(quickInp.value).toBe('');
    expect(preview.hidden).toBe(true);
    expect(d.querySelectorAll('#own-list > li')).toHaveLength(1);

    // Live warning for an invalid decimal
    quickInp.value = '2.5 + 1';
    quickInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(preview.hidden).toBe(false);
    expect(preview.textContent).toContain('Whole numbers only.');

    // Add two more via Enter
    quickInp.value = '24 / 6, 15 - 8';
    quickInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(d.querySelectorAll('#own-list > li')).toHaveLength(3);
    expect([...d.querySelectorAll('#own-list > li .w')].map((n) => n.textContent)).toHaveLength(3);

    // 1-click remove middle problem (24 / 6)
    const rmMid = d.querySelector('#own-list button[data-remove-problem="1"]');
    expect(rmMid).toBeTruthy();
    rmMid.click();
    expect(d.querySelectorAll('#own-list > li')).toHaveLength(2);
    expect(d.getElementById('f-problems').value).not.toContain('24 / 6');
  });
});

describe('Wave 74 Task 2: Symbol Runner Quick-Add Symbol Bar & Removable Chip Deck', () => {
  it('mounts #sr-quick-sym and #sr-custom-chips, appends symbols via click & Enter, and removes chips in 1 click', () => {
    const { w, d } = mountPage('packets-symbol-runner.html');
    const modeSel = d.getElementById('sr-mode');
    modeSel.value = 'custom';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const quickInp = d.getElementById('sr-quick-sym');
    const addBtn = d.getElementById('sr-quick-add');
    const chips = d.getElementById('sr-custom-chips');
    expect(quickInp && addBtn && chips).toBeTruthy();
    expect(chips.hidden).toBe(true);

    // Add via click
    quickInp.value = 'b d';
    addBtn.click();
    expect(d.getElementById('sr-custom').value).toBe('b, d');
    expect(chips.hidden).toBe(false);
    expect([...chips.querySelectorAll('.sr-chip span')].map((n) => n.textContent)).toEqual(['b', 'd']);

    // Add via Enter (preserves case distinction B vs b and deduplicates d)
    quickInp.value = 'd p q B';
    quickInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect([...chips.querySelectorAll('.sr-chip span')].map((n) => n.textContent)).toEqual(['b', 'd', 'p', 'q', 'B']);

    // 1-click remove "p"
    const rmP = chips.querySelector('button[data-remove-sr-sym="2"]');
    expect(rmP).toBeTruthy();
    rmP.click();
    expect([...chips.querySelectorAll('.sr-chip span')].map((n) => n.textContent)).toEqual(['b', 'd', 'q', 'B']);
    expect(d.getElementById('sr-custom').value).toBe('b, d, q, B');
  });
});

describe('Wave 74 Task 3: Live Export Readiness Bar on Sound Skills Check & Word Reading CAT', () => {
  it('renders and updates live readiness chips on packets-sound-check.html and packets-cat.html', () => {
    // Sound Skills Check
    const sc = mountPage('packets-sound-check.html');
    const scBar = sc.d.querySelector('[data-readiness-bar="1"]');
    expect(scBar).toBeTruthy();
    expect(scBar.hidden).toBe(false);
    expect(scBar.textContent).toContain('Offline .html');
    expect(scBar.textContent).toContain('Form A');
    expect(scBar.textContent).toContain('English only');

    const scForm = sc.d.getElementById('sc-form');
    scForm.value = 'B';
    scForm.dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    const scLang = sc.d.getElementById('sc-lang');
    scLang.value = 'so';
    scLang.dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    const scStation = sc.d.getElementById('sc-station-mode');
    scStation.checked = true;
    scStation.dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    expect(scBar.textContent).toContain('Form B');
    expect(scBar.textContent).toContain('English + SO');
    expect(scBar.textContent).toContain('Station Mode on');

    // Word Reading CAT
    const cat = mountPage('packets-cat.html');
    const catBar = cat.d.querySelector('[data-readiness-bar="1"]');
    expect(catBar).toBeTruthy();
    expect(catBar.hidden).toBe(false);
    expect(catBar.textContent).toContain('Offline .html');
    // 2026-12-07: the chip says "Step 3" since the 2026-12-04 wording pass ("Tier" kept for MTSS only).
    expect(catBar.textContent).toContain('Step 3');
    expect(catBar.textContent).not.toContain('Tier');

    const catStart = cat.d.getElementById('cat-start');
    catStart.value = '5';
    catStart.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    const catLang = cat.d.getElementById('cat-lang');
    catLang.value = 'fa';
    catLang.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    const catStation = cat.d.getElementById('cat-station-mode');
    catStation.checked = true;
    catStation.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    expect(catBar.textContent).toContain('Step 5');
    expect(catBar.textContent).toContain('English + FA');
    expect(catBar.textContent).toContain('Station Mode on');
  });
});
