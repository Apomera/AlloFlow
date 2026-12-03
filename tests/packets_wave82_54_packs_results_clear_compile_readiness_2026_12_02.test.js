// Wave 82 verification (2026-12-02):
// - 54 verified Starter Packs (+4 direct-download AAC & SEL Switch-Accessible packs)
// - 1-click Clear chip (#group-search-clear) & Escape-to-clear in Results 8+ student search bar (packets-results.js)
// - Rich live readiness bar (KB + item/mode chip) and 1-click Copy compile summary on Compile Activity (packets-compile.js)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SB = require('../packets_station_bilingual.js');
const MP = require('../packet_math_practice_builder.js');
const SW = require('../packet_sort_write_adapters.js');
const CH = require('../packet_choice_builder.js');
const MZ = require('../packet_maze_builder.js');
const MN = require('../packet_manipulative_builder.js');
const ST = require('../packet_stem_lab_builder.js');
const LS = require('../packet_life_skills_builder.js');
const AAC = require('../packet_aac_builder.js');
const SEL = require('../packet_sel_builder.js');
const PL = require('../packet_playlist_builder.js');
const SP = require('../packets_starter_packs.js');
const VERIFY = require('../packets_verify_core.js');

const PACK_DEPS = {
  loader: TH,
  stationBilingual: SB,
  mathPractice: MP,
  sortWrite: SW,
  choice: CH,
  maze: MZ,
  manipulatives: MN,
  stemLab: ST,
  lifeSkills: LS,
  aac: AAC,
  sel: SEL,
  playlist: PL,
};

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
  w.URL.createObjectURL = () => 'blob:w82-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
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

describe('Wave 82 Task 1: 54 Verified Starter Packs (AAC & SEL Coverage Boost)', () => {
  it('ships 54 starter packs and builds all 4 new AAC & SEL direct-download packs with closed verifyPacket verdicts', () => {
    // 2026-12-02 Wave 84: expanded from 56 to 60 packs (AAC & Access -> 5, SEL & Focus -> 5, Switch-Accessible -> 11).
    expect(SP.PACKS.length).toBeGreaterThanOrEqual(54);
    expect(SP.filterPacks({ subject: 'AAC & Access' }).length).toBeGreaterThanOrEqual(3);
    expect(SP.filterPacks({ subject: 'SEL & Focus' }).length).toBeGreaterThanOrEqual(3);
    expect(SP.filterPacks({ features: ['Switch-Accessible'] }).length).toBeGreaterThanOrEqual(5);

    const wave82Ids = [
      'oer_aac_classroom_board',
      'oer_aac_feelings_sensory',
      'oer_sel_calm_reset',
      'oer_sel_first_then',
    ];
    for (const id of wave82Ids) {
      const pack = SP.packById(id);
      expect(pack, `${id} should exist`).toBeTruthy();
      expect(pack.directDownload, `${id} should be directDownload`).toBe(true);
      expect(pack.title, `${id} title must stay grade-label free`).not.toMatch(/\b(?:grade|k-2|3-5|6-8|9-12|\d+(?:st|nd|rd|th))\b/i);
      const built = SP.buildPackFile(pack, PACK_DEPS);
      expect(built.html).toContain('<!doctype html>');
      const report = VERIFY.verifyPacket(built.html);
      expect(report.result, `${id} verifyPacket result`).toBe('closed');
      expect(report.counts.notExpected, `${id} notExpected`).toBe(0);
      expect(report.counts.look, `${id} look`).toBe(0);
    }
  });
});

describe('Wave 82 Task 2: Results 8+ Student Roster Search 1-Click Clear & Escape', () => {
  it('shows Clear chip when searching 9 students and restores all rows via Clear click or Escape', async () => {
    const { w, d } = mountPage('packets-results.html');
    const names = ['Alder1', 'Birch2', 'Cedar3', 'Delta4', 'Elm5', 'Fern6', 'Grove7', 'Hazel8', 'Iris9'];
    const files = names.map((nm, i) => {
      const payload = {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: `w82-sess-${i + 1}`,
        packet: { id: 'w82-math', version: '2026-12-02', form: '', mode: 'practice' },
        lessonId: 'w82-math',
        revision: '2026-12-02',
        lessonTitle: 'Fact Practice',
        mode: 'practice',
        learner: nm,
        startedLocal: '2026-12-02T10:00:00-05:00',
        finishedLocal: '2026-12-02T10:05:00-05:00',
        durationMs: 300000,
        activeMs: 120000,
        summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
        score: { items: 2, done: 2, firstTry: 2, correct: 2 },
        items: [
          { n: 1, itemId: 'i1', activity: 'math_ccc', word: '2 x 3', target: '6', responses: ['6'], attempts: 1, firstTry: true, correct: true, done: true },
          { n: 2, itemId: 'i2', activity: 'math_ccc', word: '3 x 4', target: '12', responses: ['12'], attempts: 1, firstTry: true, correct: true, done: true },
        ],
      };
      return new w.File([JSON.stringify(payload)], `${nm}.json`, { type: 'application/json' });
    });

    const picker = d.getElementById('files');
    Object.defineProperty(picker, 'files', { configurable: true, value: files });
    picker.dispatchEvent(new w.Event('change', { bubbles: true }));
    await until(() => !d.getElementById('state-results').hidden || !d.getElementById('state-check').hidden);
    if (!d.getElementById('state-check').hidden) {
      d.getElementById('show-results').click();
      await until(() => !d.getElementById('state-results').hidden);
    }

    const searchInp = d.getElementById('group-search');
    const clearBtn = d.getElementById('group-search-clear');
    expect(searchInp && clearBtn).toBeTruthy();
    expect(clearBtn.hidden).toBe(true);
    expect(d.querySelectorAll('#group-table tbody tr')).toHaveLength(9);

    // Type 'Hazel' -> narrows to 1 row, shows Clear chip
    searchInp.value = 'Hazel';
    searchInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(clearBtn.hidden).toBe(false);
    expect(d.querySelectorAll('#group-table tbody tr')).toHaveLength(1);

    // Click Clear -> restores all 9 rows, hides Clear chip, returns focus
    clearBtn.click();
    expect(searchInp.value).toBe('');
    expect(clearBtn.hidden).toBe(true);
    expect(d.querySelectorAll('#group-table tbody tr')).toHaveLength(9);
    expect(d.activeElement).toBe(searchInp);

    // Escape key also clears search cleanly
    searchInp.value = 'Birch';
    searchInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.querySelectorAll('#group-table tbody tr')).toHaveLength(1);
    searchInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(searchInp.value).toBe('');
    expect(clearBtn.hidden).toBe(true);
    expect(d.querySelectorAll('#group-table tbody tr')).toHaveLength(9);
  });
});

describe('Wave 82 Task 3: Compile Activity Readiness Bar & Copy Compile Summary', () => {
  it('shows live offline KB size and item/mode chip in readiness bar and copies formatted compile summary', async () => {
    const { d, copied } = mountPage('packets-compile.html');
    d.getElementById('next-1').click();
    d.getElementById('next-2').click();

    const readiness = d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(readiness).toBeTruthy();
    expect(readiness.hidden).toBe(false);
    expect(readiness.textContent).toMatch(/Offline \.html · \d+ KB/);
    expect(readiness.textContent).toMatch(/\d+ items? · Practice/);

    const copyBtn = d.getElementById('compile-copy-summary');
    const said = d.getElementById('compile-copy-said');
    expect(copyBtn && said).toBeTruthy();

    copyBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('AlloFlow Compiled Offline Packet \u2014');
    expect(copied[0]).toContain('Activity:');
    expect(copied[0]).toContain('Sanitizer:');
    expect(copied[0]).toContain('0 network connections');
    expect(copyBtn.textContent).toBe('Copied');
    expect(said.textContent).toContain('Copied compile summary');
  });
});
