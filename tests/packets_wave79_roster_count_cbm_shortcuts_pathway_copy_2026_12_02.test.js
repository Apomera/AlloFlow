// Wave 79 verification (2026-12-02):
// - Live batch roster count, duplicate/cap notices, and 1-click Clean list deduplication in packets_handoff.js
// - Hands-free Literacy CBM examiner keyboard shortcuts (P/Space, L, 1-6, Ctrl/Cmd+Z) and closed legend (#lit-cbm-shortcuts)
// - 1-click Copy pathway list ([data-pathway-copy]) across all K-12 Starter Packs scope pathway cards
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
  w.URL.createObjectURL = () => 'blob:w79-preview';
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

describe('Wave 79 Task 1: Live Batch Roster Count & Clean List Control', () => {
  it('shows live unique counts, flags duplicates and over-cap rows, and cleans the textarea in one click', () => {
    const { w, d } = mountPage('packets-choice.html');
    const helper = d.querySelector('[data-batch-helper="1"]');
    expect(helper).toBeTruthy();
    const countEl = helper.querySelector('[data-batch-count="1"]');
    const cleanBtn = helper.querySelector('[data-batch-dedupe="1"]');
    const said = helper.querySelector('[data-batch-helper-said="1"]');
    const ta = d.getElementById('f-batch-names');
    expect(countEl && cleanBtn && said && ta).toBeTruthy();

    expect(countEl.hidden).toBe(true);
    expect(cleanBtn.hidden).toBe(true);

    // Paste list with 2 case-insensitive duplicates
    ta.value = 'BlueOwl1\nCedarFox2\nblueowl1\nMapleJay3\nCEDARFOX2\n';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(countEl.hidden).toBe(false);
    expect(countEl.textContent).toBe('3 code names \u00b7 2 duplicates skipped.');
    expect(cleanBtn.hidden).toBe(false);

    // Click Clean list -> deduplicates textarea, hides Clean list, updates count & status
    cleanBtn.click();
    expect(ta.value).toBe('BlueOwl1\nCedarFox2\nMapleJay3');
    expect(cleanBtn.hidden).toBe(true);
    expect(countEl.textContent).toBe('3 code names.');
    expect(said.textContent).toContain('Cleaned list to 3 distinct code names.');
    expect(d.activeElement).toBe(ta);

    // Paste 45 unique names -> shows cap warning and Clean list trims cleanly to 40
    const many = Array.from({ length: 45 }, (_, i) => `Student${i + 1}`);
    ta.value = many.join('\n');
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(countEl.textContent).toContain('40 code names');
    expect(countEl.textContent).toContain('max 40 (5 over limit)');
    expect(cleanBtn.hidden).toBe(false);

    cleanBtn.click();
    expect(ta.value.split('\n')).toHaveLength(40);
    expect(cleanBtn.hidden).toBe(true);
    expect(countEl.textContent).toBe('40 code names.');
  });
});

describe('Wave 79 Task 2: Literacy CBM Examiner Keyboard Shortcuts & Legend', () => {
  it('mounts a closed shortcut legend and handles P/Space timer toggle, 1-6/L mode switching, Ctrl+Z undo, and input-focus guards', () => {
    const { w, d } = mountPage('packets-literacy-cbm.html');
    const legend = d.getElementById('lit-cbm-shortcuts');
    expect(legend).toBeTruthy();
    expect(legend.open).toBe(false);
    expect(legend.textContent).toContain('Keyboard shortcuts for live scoring');

    const startBtn = d.getElementById('lit-cbm-timer-start');
    const pauseBtn = d.getElementById('lit-cbm-timer-pause');
    expect(startBtn.disabled).toBe(false);
    expect(pauseBtn.disabled).toBe(true);

    // P starts and pauses the timer
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(startBtn.disabled).toBe(true);
    expect(pauseBtn.disabled).toBe(false);
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(startBtn.disabled).toBe(false);
    expect(pauseBtn.disabled).toBe(true);

    // Space outside interactive controls starts/pauses timer; Space on a button does not
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(startBtn.disabled).toBe(true);
    startBtn.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(startBtn.disabled).toBe(true);
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(startBtn.disabled).toBe(false);

    // Keys inside text inputs do not hijack timer or tap mode
    const learnerInp = d.getElementById('f-lit-learner');
    learnerInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(startBtn.disabled).toBe(false);
    learnerInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'l', bubbles: true }));
    expect(d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]').getAttribute('aria-pressed')).toBe('false');

    // L toggles Set Last Word; 4 selects Told
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'l', bubbles: true }));
    expect(d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]').getAttribute('aria-pressed')).toBe('true');
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: '4', bubbles: true }));
    expect(d.querySelector('#lit-cbm-mode-bar button[data-lit-mode="told"]').getAttribute('aria-pressed')).toBe('true');

    // Tap a word with Told mode, then Ctrl+Z undoes cleanly
    const wordBtn = d.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]');
    wordBtn.click();
    expect(wordBtn.getAttribute('data-miscue')).toBe('told');
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    expect(wordBtn.getAttribute('data-miscue')).toBeNull();
  });
});

describe('Wave 79 Task 3: Starter Pack Library Copy Pathway List', () => {
  it('renders Copy pathway list on all four general and two reading cards and copies a clean numbered pack summary', async () => {
    const { w, d, copied } = mountPage('packets-packs.html');
    const copyBtns = [...d.querySelectorAll('#pathway-grid [data-pathway-copy]')];
    expect(copyBtns.map((b) => b.getAttribute('data-pathway-copy'))).toEqual(['K-2', '3-5', '6-8', '9-12', '6-8', '9-12']);

    const k2Btn = d.querySelector('#pathway-grid [data-pathway-copy="K-2"]');
    const k2Packs = w.AlloPacketStarterPacks.filterPacks({ subject: 'All', gradeBand: 'K-2', features: [], query: '' });
    expect(k2Packs.length).toBeGreaterThan(5);

    k2Btn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('AlloFlow Packets \u2014');
    expect(copied[0]).toContain(`(${k2Packs.length} starter packs)`);
    expect(copied[0]).toContain(`1. ${k2Packs[0].title}`);
    expect(copied[0]).toContain('Student files stay grade-label free and run offline with zero AI.');
    expect(k2Btn.textContent).toBe('Copied');
    expect(d.getElementById('pack-action-status').textContent).toContain(`(${k2Packs.length} starter packs)`);
    const c = w.AlloPacketStarterPacks;
    for (const [i, units] of [c.MS_READING_UNITS, c.HS_READING_UNITS].entries()) {
      const card = copyBtns[4 + i].closest('article');
      copyBtns[4 + i].click();
      await until(() => copied.length === i + 2);
      const summary = copied.at(-1);
      expect(summary).toContain('(37 starter packs)');
      expect(summary).toContain(c.HS_READING_PLACEMENT.title);
      expect(summary).not.toContain('One-Step Equations Balance Scale');
      for (const unit of units) expect(summary).toContain(unit.title);
      card.querySelector('[data-apply-pathway]').click();
      expect(d.getElementById('hs-reading-pathway').getAttribute('data-reading-band-active')).toBe(i ? '9-12' : '6-8');
      expect(d.activeElement.id).toBe('hs-reading-title');
    }
  });
});
