// @vitest-environment jsdom
// Wave 77 (2026-12-02):
// - 50 verified Starter Packs (4 new direct-download packs: Base-Ten Place Value, Partial-Products Area Model, Making Change & Budgeting, Community Independence Playlist)
// - 1-click "Copy examiner script" button on Literacy CBM Examiner (#lit-cbm-copy-script)
// - Live 43-stage catalog quick-filter (#pl-stage-filter) on Unit Playlists
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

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

async function until(fn, timeoutMs = 2500) {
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
  const copied = [];
  w.URL.createObjectURL = () => 'blob:w77-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (txt) => {
        copied.push(String(txt));
        return Promise.resolve();
      },
    },
  });
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d, copied };
}

describe('Wave 77 Task 1: 50 Verified Starter Packs', () => {
  it('ships 50 starter packs and builds all 4 new Wave 77 direct-download packs with closed verifyPacket verdicts', () => {
    // Expanded to 64 packs; stays >= 60.
    expect(SP.PACKS.length).toBeGreaterThanOrEqual(60);
    const wave77Ids = [
      'oer_manip_base_ten_k2',
      'oer_manip_area_model_g35',
      'oer_life_skills_money_g912',
      'oer_playlist_community_indep_g912',
    ];
    for (const id of wave77Ids) {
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

describe('Wave 77 Task 2: 1-Click Copy Examiner Script on Literacy CBM', () => {
  it('copies standardized student and examiner directions for ORF and NWF forms cleanly', async () => {
    const { w, d, copied } = mountPage('packets-literacy-cbm.html');
    const copyBtn = d.getElementById('lit-cbm-copy-script');
    expect(copyBtn).toBeTruthy();

    // Default ORF form
    copyBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('Oral Reading Fluency');
    expect(copied[0]).toContain('Say to student:');
    expect(copied[0]).toContain('Examiner notes:');
    expect(copyBtn.textContent).toBe('Copied');

    // Switch to NWF and copy again
    const kindSel = d.getElementById('f-lit-kind');
    kindSel.value = 'NWF';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    copyBtn.click();
    await until(() => copied.length === 2);
    expect(copied[1]).toContain('Nonsense Word Fluency');
    expect(copied[1]).toContain('Say to student:');
  });
});

describe('Wave 77 Task 3: Live 43-Stage Quick-Filter on Unit Playlists', () => {
  it('filters the 43-stage catalog live by keyword/domain/grade, handles 0 matches cleanly, and restores all stages when cleared', () => {
    const { w, d } = mountPage('packets-playlist.html');
    d.getElementById('next-1').click();
    const filterInp = d.getElementById('pl-stage-filter');
    const countNote = d.getElementById('pl-stage-filter-count');
    const sel = d.getElementById('f-add-stage');
    const addBtn = d.getElementById('btn-add-stage');
    expect(filterInp && countNote && sel && addBtn).toBeTruthy();

    expect(sel.querySelectorAll('option').length).toBe(43);
    expect(countNote.hidden).toBe(true);

    const before = [...sel.options].map(o => o.value);
    expect(before).toEqual(expect.arrayContaining(['st_morph_bridge_vccv', 'st_gram_builder_subord', 'st_comp_arg_solar']));

    // Filter to circuits
    filterInp.value = 'circuit';
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    const circuitOpts = [...sel.querySelectorAll('option')];
    expect(circuitOpts.length).toBeGreaterThanOrEqual(2);
    expect(circuitOpts.length).toBeLessThan(10);
    expect(countNote.hidden).toBe(false);
    expect(countNote.textContent).toContain('of 43 stages');

    // Zero matches disables Add stage cleanly
    filterInp.value = 'zzzzzz_no_match';
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(sel.querySelectorAll('option').length).toBe(0);
    expect(countNote.textContent).toContain('No matching stages');
    expect(addBtn.disabled).toBe(true);

    // Clearing restores all 43 stages and re-enables Add stage
    filterInp.value = '';
    filterInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(sel.querySelectorAll('option').length).toBe(43);
    expect(countNote.hidden).toBe(true);
    expect([...sel.options].map(o => o.value)).toEqual(before);
    expect(addBtn.disabled).toBe(false);
  });
});
