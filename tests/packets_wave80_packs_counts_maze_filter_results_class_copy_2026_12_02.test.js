// Wave 80 verification (2026-12-02):
// - Dynamic live option counts in Starter Packs Subject and Grade Band dropdowns (packets-packs.js)
// - 150-passage topic quick-filter (#mz-passage-filter) with cross-band fallback, 1-click clear & Escape (packets-maze.js)
// - 1-click Copy class summary (#copy-class-summary) in Add up results Group view with clipboard + manual fallback (packets-results.js)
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
  w.URL.createObjectURL = () => 'blob:w80-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  if (!opts.noClipboard) {
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (txt) => {
          copied.push(String(txt));
          return Promise.resolve();
        },
      },
    });
  } else {
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: () => Promise.reject(new Error('blocked')),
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

describe('Wave 80 Task 1: Starter Packs Dynamic Dropdown Option Counts', () => {
  it('shows live counts in #f-subject and #f-grade while preserving exact option values across filter transitions', () => {
    const { w, d } = mountPage('packets-packs.html');
    const sp = w.AlloPacketStarterPacks;
    const subjSel = d.getElementById('f-subject');
    const gradeSel = d.getElementById('f-grade');
    expect(subjSel && gradeSel).toBeTruthy();

    // Unfiltered counts match catalog totals
    const allSubjOpt = [...subjSel.options].find((o) => o.value === 'All');
    const mathOpt = [...subjSel.options].find((o) => o.value === 'Math');
    const k2Opt = [...gradeSel.options].find((o) => o.value === 'K-2');
    const expectedMath = sp.filterPacks({ subject: 'Math', gradeBand: 'All', features: [], query: '' }).length;
    const expectedK2 = sp.filterPacks({ subject: 'All', gradeBand: 'K-2', features: [], query: '' }).length;
    const totalCount = sp.PACKS.length;
    expect(allSubjOpt.textContent).toBe(`All subjects (${totalCount})`);
    expect(mathOpt.textContent).toBe(`Math (${expectedMath})`);
    expect(k2Opt.textContent).toBe(`K-2 (${expectedK2})`);

    // Filter to K-2 -> Subject counts dynamically update to K-2 subset while option values stay exact
    gradeSel.value = 'K-2';
    gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const expectedMathK2 = sp.filterPacks({ subject: 'Math', gradeBand: 'K-2', features: [], query: '' }).length;
    expect(allSubjOpt.textContent).toBe(`All subjects (${expectedK2})`);
    expect(mathOpt.value).toBe('Math');
    expect(mathOpt.textContent).toBe(`Math (${expectedMathK2})`);

    // Reset restores full counts
    d.getElementById('btn-clear-filters').click();
    expect(allSubjOpt.textContent).toBe(`All subjects (${totalCount})`);
    expect(mathOpt.textContent).toBe(`Math (${expectedMath})`);
  });
});

describe('Wave 80 Task 2: Maze Reading 150-Passage Topic Quick-Filter', () => {
  it('filters passages live, falls back transparently across all 150 passages when absent from active band, and resets via Clear or Escape', () => {
    const { w, d } = mountPage('packets-maze.html');
    const allPassages = w.AlloPacketMaze.passages();
    expect(allPassages).toHaveLength(150);

    const filterInp = d.getElementById('mz-passage-filter');
    const clearBtn = d.getElementById('mz-passage-filter-clear');
    const countNote = d.getElementById('mz-passage-filter-count');
    expect(filterInp && clearBtn && countNote).toBeTruthy();

    // Default active band (2-3) has 30 cards; clear button & count hidden
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(30);
    expect(clearBtn.hidden).toBe(true);
    expect(countNote.hidden).toBe(true);

    // Pick a unique word from a 2-3 passage title -> filters cleanly within 2-3
    const sample23 = allPassages.find((p) => p.bandKey === '2-3');
    filterInp.value = sample23.title;
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(clearBtn.hidden).toBe(false);
    expect(countNote.hidden).toBe(false);
    expect(d.querySelectorAll('#passage-list .template-card').length).toBeGreaterThanOrEqual(1);
    expect(d.querySelectorAll('#passage-list .template-card').length).toBeLessThan(30);

    // Search a title from 9-12 while still on 2-3 band -> automatically surfaces match across all 150
    const sample912 = allPassages.find((p) => p.bandKey === '9-12');
    filterInp.value = sample912.title;
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('#passage-list .template-card').length).toBeGreaterThanOrEqual(1);
    expect(countNote.textContent).toContain('across all 150 passages');

    // Unmatched query displays helpful empty state
    filterInp.value = 'xyznomatchpassage999';
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(0);
    expect(d.getElementById('passage-list').textContent).toContain('No starter passages match');

    // Clear filter restores the 30-card 2-3 band and focuses input
    clearBtn.click();
    expect(filterInp.value).toBe('');
    expect(clearBtn.hidden).toBe(true);
    expect(countNote.hidden).toBe(true);
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(30);
    expect(d.activeElement).toBe(filterInp);

    // Escape key also clears filter cleanly
    filterInp.value = sample23.title;
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(clearBtn.hidden).toBe(false);
    filterInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(filterInp.value).toBe('');
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(30);
  });
});

describe('Wave 80 Task 3: Add Up Results 1-Click Copy Class Summary', () => {
  it('copies an anonymized PLC class progress snapshot from the Group view and falls back to manual textarea when clipboard is blocked', async () => {
    const { d, copied } = mountPage('packets-results.html');
    // Load built-in sample results
    d.getElementById('samples').click();
    await until(() => !d.getElementById('state-results').hidden);

    const copyBtn = d.getElementById('copy-class-summary');
    const saidSpan = d.getElementById('copy-class-said');
    expect(copyBtn && saidSpan).toBeTruthy();
    expect(d.getElementById('group-copy-bar').hidden).toBe(false);

    copyBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('Class progress summary \u2014');
    expect(copied[0]).toContain('Group medians (timed checks):');
    expect(copied[0]).toContain('Suggested MTSS bands:');
    expect(copied[0]).toContain('Code names only. Informal classroom progress data generated offline in this browser.');
    expect(copyBtn.textContent).toBe('Copied');
    expect(saidSpan.hidden).toBe(false);
    expect(saidSpan.textContent).toContain('Copied class summary for');

    // Clipboard blocked -> falls back cleanly to manual selectable textarea
    const noClip = mountPage('packets-results.html', { noClipboard: true });
    noClip.d.getElementById('samples').click();
    await until(() => !noClip.d.getElementById('state-results').hidden);
    noClip.d.getElementById('copy-class-summary').click();
    await until(() => !noClip.d.getElementById('copy-class-box').hidden);
    const ta = noClip.d.querySelector('#copy-class-box textarea');
    expect(ta).toBeTruthy();
    expect(ta.value).toContain('Class progress summary \u2014');
  });
});
