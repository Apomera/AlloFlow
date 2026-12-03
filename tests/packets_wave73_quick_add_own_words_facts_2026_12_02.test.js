// @vitest-environment jsdom
// Wave 73 (2026-12-02):
// - Word Sounds "Use my own words" quick-add bar (#ws-quick-word / #ws-quick-add) + 1-click Remove buttons
// - Math Fact Practice quick-add fact bar (#mp-quick-fact / #mp-quick-add / #mp-quick-add-turn) with live answer & turnaround preview + 1-click Remove
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

async function until(fn, timeoutMs = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 25));
  }
  return fn();
}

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
  w.URL.createObjectURL = () => 'blob:w73-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 73 Task 1: Word Sounds Own-Words Quick-Add & 1-Click Remove', () => {
  it('mounts #ws-quick-word, appends deduplicated words via click & Enter, and removes words in 1 click without displacing Edit this word', async () => {
    const { w, d } = mountPage('packets-make.html');
    const quickInp = await until(() => d.getElementById('ws-quick-word'));
    const quickBtn = d.getElementById('ws-quick-add');
    expect(quickInp && quickBtn).toBeTruthy();

    // Switch to "Use my own words"
    const ownRadio = d.querySelector('input[name="mode"][value="own"]');
    ownRadio.checked = true;
    ownRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Add via click
    quickInp.value = 'cat';
    quickBtn.click();
    expect(d.getElementById('f-own').value).toBe('cat');
    expect(quickInp.value).toBe('');

    // Add multiple + duplicate via Enter
    quickInp.value = 'cat, sun, frog';
    quickInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(d.getElementById('f-own').value).toBe('cat\nsun\nfrog');

    const wordsBefore = [...d.querySelectorAll('#own-list > li .w')].map((n) => n.textContent);
    expect(wordsBefore).toEqual(['cat', 'sun', 'frog']);

    // 1-click remove for "sun"
    const rmSun = d.querySelector('#own-list button[data-remove-own-word="sun"]');
    expect(rmSun).toBeTruthy();
    rmSun.click();
    expect([...d.querySelectorAll('#own-list > li .w')].map((n) => n.textContent)).toEqual(['cat', 'frog']);
    expect(d.getElementById('f-own').value).toBe('cat\nfrog');
  });
});

describe('Wave 73 Task 2: Math Fact Practice Quick-Add Fact Bar & Turnaround Preview', () => {
  it('shows live answer + turnaround preview, adds single or turnaround pairs, flags invalid decimals, and removes facts in 1 click', () => {
    const { w, d } = mountPage('packets-math-practice.html');
    const ownRadio = d.querySelector('input[name="kind"][value="own"]');
    ownRadio.checked = true;
    ownRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    const quickInp = d.getElementById('mp-quick-fact');
    const addBtn = d.getElementById('mp-quick-add');
    const turnBtn = d.getElementById('mp-quick-add-turn');
    const preview = d.getElementById('mp-quick-preview');
    expect(quickInp && addBtn && turnBtn && preview).toBeTruthy();
    expect(preview.hidden).toBe(true);
    expect(turnBtn.hidden).toBe(true);

    // Typing a commutative multiplication fact previews answer + turnaround
    quickInp.value = '7 x 8';
    quickInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(preview.hidden).toBe(false);
    expect(preview.textContent).toContain('= 56');
    expect(preview.textContent).toContain('Turnaround:');
    expect(turnBtn.hidden).toBe(false);

    // Click "+ Add with turnaround" adds both 7 x 8 and 8 × 7
    turnBtn.click();
    expect(quickInp.value).toBe('');
    expect(preview.hidden).toBe(true);
    expect(d.querySelectorAll('#own-list > li')).toHaveLength(2);
    expect([...d.querySelectorAll('#own-list > li .w')].map((n) => n.textContent)).toEqual(['7 \u00d7 8', '8 \u00d7 7']);

    // Typing an invalid decimal warns live and hides turnaround button
    quickInp.value = '2.5 + 1';
    quickInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(preview.hidden).toBe(false);
    expect(preview.textContent).toContain('Whole numbers only.');
    expect(turnBtn.hidden).toBe(true);

    // Pressing Enter on a subtraction fact adds it without turnaround
    quickInp.value = '12 - 5';
    quickInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(turnBtn.hidden).toBe(true);
    quickInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(d.querySelectorAll('#own-list > li')).toHaveLength(3);

    // 1-click remove on the middle fact (8 × 7)
    const rmMid = d.querySelector('#own-list button[data-remove-fact="1"]');
    expect(rmMid).toBeTruthy();
    rmMid.click();
    expect([...d.querySelectorAll('#own-list > li .w')].map((n) => n.textContent)).toEqual(['7 \u00d7 8', '12 \u2212 5']);
  });
});
