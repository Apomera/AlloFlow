// Wave 81 verification (2026-12-02):
// - 1-click Copy code names (#group-tier-copy) on the Results MTSS tier filter bar (packets-results.js)
// - Starter passage word-count labels and live fluency pacing cues in Read-Along (packets-read-along.js)
// - Expanded Starter Packs quick-goal chips for STEM Labs and Switch & Access (packets-packs.js)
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
  w.URL.createObjectURL = () => 'blob:w81-preview';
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

describe('Wave 81 Task 1: Results MTSS Tier Bar Copy Code Names', () => {
  it('mounts Copy code names beside Show all students when filtered to an MTSS tier and copies that exact small-group roster', async () => {
    const { d, copied } = mountPage('packets-results.html');
    d.getElementById('samples').click();
    await until(() => !d.getElementById('state-results').hidden);

    // Open MTSS huddle and click the first available tier filter button
    const fold = d.getElementById('group-mtss-fold');
    expect(fold).toBeTruthy();
    fold.open = true;
    const tierBtn = d.querySelector('[data-mtss-filter="tier3"], [data-mtss-filter="tier2"], [data-mtss-filter="tier1"]');
    expect(tierBtn).toBeTruthy();
    tierBtn.click();

    const tierBar = d.getElementById('group-tier-bar');
    const copyBtn = d.getElementById('group-tier-copy');
    const clearBtn = d.getElementById('group-tier-clear');
    expect(tierBar && copyBtn && clearBtn).toBeTruthy();

    const expectedNames = [...new Set(
      [...d.querySelectorAll('#group-table tbody tr th .name-link')].map((el) => el.textContent.trim()).filter(Boolean),
    )];
    expect(expectedNames.length).toBeGreaterThan(0);

    copyBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0].split('\n')).toEqual(expectedNames);
    expect(copyBtn.textContent).toBe('Copied');

    clearBtn.click();
    expect(d.getElementById('group-tier-bar')).toBeNull();
  });
});

describe('Wave 81 Task 2: Read-Along Starter Word Counts & Fluency Pacing Cues', () => {
  it('labels all 8 starter passage options with word counts and shows live fluency pacing cues across short, sprint, and guided lengths', async () => {
    const { w, d } = mountPage('packets-read-along.html');
    const sel = d.getElementById('f-starter-passage');
    const txt = d.getElementById('f-text');
    const stats = d.getElementById('passage-stats');
    expect(sel && txt && stats).toBeTruthy();

    const starterOpts = [...sel.options].slice(1);
    expect(starterOpts).toHaveLength(8);
    for (const opt of starterOpts) {
      expect(opt.textContent).toMatch(/\(\d+ words\)$/);
    }

    // Short (<45 words) -> short warm-up text
    txt.value = 'The red fox ran over the green hill. It stopped by a quiet stream.';
    txt.dispatchEvent(new w.Event('input', { bubbles: true }));
    await until(() => !stats.hidden && stats.textContent.includes('short warm-up text'));
    expect(stats.textContent).toContain('14 words');

    // Sprint (45-180 words) -> 1-minute repeated-reading sprint
    const sprintSentence = 'Students observe sunny clouds moving steadily above the quiet neighborhood garden today. ';
    txt.value = sprintSentence.repeat(8).trim();
    txt.dispatchEvent(new w.Event('input', { bubbles: true }));
    await until(() => stats.textContent.includes('1-minute repeated-reading sprint'));

    // Long (>180 words) -> multi-minute guided read-along
    txt.value = sprintSentence.repeat(18).trim();
    txt.dispatchEvent(new w.Event('input', { bubbles: true }));
    await until(() => stats.textContent.includes('multi-minute guided read-along'));
  });
});

describe('Wave 81 Task 3: Starter Packs STEM Labs & UDL Choice Quick-Goals', () => {
  it('renders 6 quick-goal chips and accurately filters and toggles STEM Labs and UDL Choice', () => {
    const { w, d } = mountPage('packets-packs.html');
    const sp = w.AlloPacketStarterPacks;
    const pills = [...d.querySelectorAll('#quick-goals [data-quick-goal]')];
    expect(pills.map((p) => p.getAttribute('data-quick-goal'))).toEqual([
      'early_literacy',
      'math_visuals',
      'stem_labs',
      'udl_choice',
      'switch_access',
      'bilingual_kits',
      'unit_playlists',
    ]);

    // Click STEM Labs
    const stemPill = d.querySelector('[data-quick-goal="stem_labs"]');
    stemPill.click();
    expect(stemPill.getAttribute('aria-pressed')).toBe('true');
    expect(d.getElementById('f-subject').value).toBe('STEM');
    const expectedStem = sp.filterPacks({ subject: 'STEM', gradeBand: 'All', features: [], query: '' }).length;
    expect(expectedStem).toBeGreaterThanOrEqual(6);
    expect(d.querySelectorAll('.pack-card')).toHaveLength(expectedStem);

    // Click UDL Choice
    const udlPill = d.querySelector('[data-quick-goal="udl_choice"]');
    udlPill.click();
    expect(udlPill.getAttribute('aria-pressed')).toBe('true');
    expect(stemPill.getAttribute('aria-pressed')).toBe('false');
    const expectedUdl = sp.filterPacks({ subject: 'All', gradeBand: 'All', features: ['UDL Choice'], query: '' }).length;
    expect(expectedUdl).toBeGreaterThanOrEqual(8);
    expect(d.querySelectorAll('.pack-card')).toHaveLength(expectedUdl);

    // Clicking again resets cleanly to all packs
    udlPill.click();
    expect(udlPill.getAttribute('aria-pressed')).toBe('false');
    expect(d.querySelectorAll('.pack-card')).toHaveLength(sp.PACKS.length);
  });
});
