// Wave 78 verification (2026-12-02):
// - Shared batch roster Copy code names control in packets_handoff.js across batch-capable makers
// - 1-click filter reset chips (+ Escape-to-clear) on Unit Playlists and Starter Pack Library
// - Live probe pacing/accuracy meter (#lit-cbm-pacing) and 1-click Copy score summary (#lit-cbm-copy-score) on Literacy CBM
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
  w.URL.createObjectURL = () => 'blob:w78-preview';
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

describe('Wave 78 Task 1: Batch Roster Copy Code Names Control', () => {
  it('mounts Copy code names inside the shared batch helper, copies clean deduped names, and toggles with Clear list', async () => {
    const { w, d, copied } = mountPage('packets-choice.html');
    const helper = d.querySelector('[data-batch-helper="1"]');
    expect(helper).toBeTruthy();
    const genCount = helper.querySelector('[data-batch-gen-count="1"]');
    const genBtn = helper.querySelector('[data-batch-gen="1"]');
    const copyBtn = helper.querySelector('[data-batch-copy="1"]');
    const clearBtn = helper.querySelector('[data-batch-clear="1"]');
    const said = helper.querySelector('[data-batch-helper-said="1"]');
    const ta = d.getElementById('f-batch-names');
    expect(genCount && genBtn && copyBtn && clearBtn && said && ta).toBeTruthy();

    // Hidden while roster textarea is empty
    expect(copyBtn.hidden).toBe(true);
    expect(clearBtn.hidden).toBe(true);

    // Generate 5 code names -> Copy button becomes visible and copies exact newline-separated list
    genCount.value = '5';
    genBtn.click();
    expect(copyBtn.hidden).toBe(false);
    expect(clearBtn.hidden).toBe(false);
    const expectedLines = ta.value.split('\n').filter(Boolean);
    expect(expectedLines).toHaveLength(5);

    copyBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toBe(expectedLines.join('\n'));
    expect(copyBtn.textContent).toBe('Copied');
    expect(said.textContent).toContain('Copied 5 code names');

    // Manual edit with header + duplicate still copies deduped clean names
    ta.value = 'student_code\nBlueOwl1\nCedarFox2\nblueowl1\n';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(copyBtn.hidden).toBe(false);
    copyBtn.click();
    await until(() => copied.length === 2);
    expect(copied[1]).toBe('BlueOwl1\nCedarFox2');
    expect(said.textContent).toContain('Copied 2 code names');

    // Clear list hides both Copy and Clear buttons cleanly
    clearBtn.click();
    expect(ta.value).toBe('');
    expect(copyBtn.hidden).toBe(true);
    expect(clearBtn.hidden).toBe(true);
  });
});

describe('Wave 78 Task 2: 1-Click Filter Reset Chips on Unit Playlists & Starter Packs', () => {
  it('restores every Unit Playlist stage via the Clear filter button or Escape', () => {
    const { w, d } = mountPage('packets-playlist.html');
    d.getElementById('next-1').click();
    const filterInp = d.getElementById('pl-stage-filter');
    const clearBtn = d.getElementById('pl-stage-filter-clear');
    const sel = d.getElementById('f-add-stage');
    expect(filterInp && clearBtn && sel).toBeTruthy();

    expect(clearBtn.hidden).toBe(true);
    const allStages = [...sel.options].map(option => option.value);
    expect(allStages).toHaveLength(43);
    expect(new Set(allStages).size).toBe(43);

    // Filter down -> Clear filter chip appears and resets cleanly on click
    filterInp.value = 'civics';
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(clearBtn.hidden).toBe(false);
    expect(sel.querySelectorAll('option').length).toBeLessThan(15);

    clearBtn.click();
    expect(filterInp.value).toBe('');
    expect(clearBtn.hidden).toBe(true);
    expect([...sel.options].map(option => option.value)).toEqual(allStages);
    expect(d.activeElement).toBe(filterInp);

    // Escape key inside filter input also clears cleanly
    filterInp.value = 'zzzzzz_none';
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(sel.querySelectorAll('option').length).toBe(0);
    filterInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(filterInp.value).toBe('');
    expect(clearBtn.hidden).toBe(true);
    expect([...sel.options].map(option => option.value)).toEqual(allStages);
  });

  it('provides 1-click Reset filters in Starter Packs quick-goals, empty-state Reset all filters, and Escape-to-clear search', () => {
    const { w, d } = mountPage('packets-packs.html');
    const totalPacks = d.querySelectorAll('.pack-card').length;
    expect(totalPacks).toBe(w.AlloPacketStarterPacks.PACKS.length);
    expect(totalPacks).toBeGreaterThanOrEqual(54);

    const quickReset = d.getElementById('btn-quick-reset');
    const emptyReset = d.getElementById('btn-empty-reset');
    const searchInp = d.getElementById('f-search');
    const emptyBox = d.getElementById('packs-empty');
    expect(quickReset && emptyReset && searchInp && emptyBox).toBeTruthy();
    expect(quickReset.hidden).toBe(true);

    // Apply a quick-goal filter -> Reset filters chip becomes visible and restores all 50 packs
    d.querySelector('[data-quick-goal="math_visuals"]').click();
    expect(quickReset.hidden).toBe(false);
    expect(d.querySelectorAll('.pack-card').length).toBeLessThan(totalPacks);
    quickReset.click();
    expect(quickReset.hidden).toBe(true);
    expect(d.querySelectorAll('.pack-card').length).toBe(totalPacks);

    // Trigger 0 matches -> empty-state Reset all filters restores all 50 packs
    searchInp.value = 'xyznomatch999';
    searchInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(emptyBox.hidden).toBe(false);
    expect(d.querySelectorAll('.pack-card').length).toBe(0);
    emptyReset.click();
    expect(emptyBox.hidden).toBe(true);
    expect(searchInp.value).toBe('');
    expect(d.querySelectorAll('.pack-card').length).toBe(totalPacks);

    // Escape key inside search clears search query
    searchInp.value = 'fraction';
    searchInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('.pack-card').length).toBeLessThan(totalPacks);
    searchInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(searchInp.value).toBe('');
    expect(d.querySelectorAll('.pack-card').length).toBe(totalPacks);
  });
});

describe('Wave 78 Task 3: Literacy CBM Live Pacing Meter & Copy Score Summary', () => {
  it('updates live probe pacing and ORF accuracy band on tap, switches cleanly across measures, and copies formatted progress summary', async () => {
    const { w, d, copied } = mountPage('packets-literacy-cbm.html');
    const pacing = d.getElementById('lit-cbm-pacing');
    const copyScoreBtn = d.getElementById('lit-cbm-copy-score');
    const copySaid = d.getElementById('lit-cbm-copy-score-said');
    expect(pacing && copyScoreBtn && copySaid).toBeTruthy();

    // Default ORF probe shows word/line pacing before any taps
    expect(pacing.hidden).toBe(false);
    expect(pacing.textContent).toContain('words across');
    expect(pacing.textContent).toContain('60s fluency target');

    // Switch to Grade 2 ORF for a full multi-line passage, then tap 2 errors and mark item 30 as last -> 28/30 = 93% Instructional band
    const gradeSel = d.getElementById('f-lit-grade');
    gradeSel.value = '2';
    gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const gridBtns = [...d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')];
    expect(gridBtns.length).toBeGreaterThan(30);
    gridBtns[2].click(); // sub
    d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="told"]').click();
    gridBtns[5].click(); // told
    d.getElementById('lit-cbm-timer-stop-mark').click();
    gridBtns[29].click(); // last word = 30

    expect(pacing.textContent).toContain('Reached 30 of');
    expect(pacing.textContent).toContain('93% accuracy');
    expect(pacing.textContent).toContain('Instructional 90');

    // Fill student code name & date, then Copy score summary
    d.getElementById('f-lit-learner').value = 'RiverOtter4';
    d.getElementById('f-lit-date').value = '2026-12-02';
    copyScoreBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('Oral Reading Fluency');
    expect(copied[0]).toContain('Student: RiverOtter4');
    expect(copied[0]).toContain('Date: 2026-12-02');
    expect(copied[0]).toContain('28 WCPM');
    expect(copied[0]).toContain('28 of 30 correct (93% accuracy)');
    expect(copied[0]).toContain('Miscues: Sub 1, Om 0, Ins 0, Told 1, SC 0');
    expect(copied[0]).toContain('Flagged items:');
    expect(copyScoreBtn.textContent).toBe('Copied');
    expect(copySaid.textContent).toContain('Copied progress summary');

    // Switch to NWF -> pacing meter updates to pseudowords / max CLS and clears stale copy message
    const kindSel = d.getElementById('f-lit-kind');
    kindSel.value = 'NWF';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(pacing.textContent).toContain('pseudowords');
    expect(pacing.textContent).toContain('max CLS');
    expect(copySaid.textContent).toBe('');

    // Switch to RAN -> pacing meter updates to untimed stopwatch
    kindSel.value = 'RAN';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(pacing.textContent).toContain('stopwatch (scored in seconds');
  });
});
