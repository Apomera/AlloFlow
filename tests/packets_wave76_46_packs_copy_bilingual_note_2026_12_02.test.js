// @vitest-environment jsdom
// Wave 76 (2026-12-02):
// - 46 verified Starter Packs (6 new direct-download K-8 packs across Literacy Choice, Clock Manipulatives, STEM Labs, and STEM Engineering Playlist)
// - 1-click "Copy family note" button inside live bilingual previews across makers, Sound Check, CAT, Results, and Starter Packs UDL defaults
// - Live bilingual preview inside Classroom UDL defaults on packets-packs.html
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
  w.URL.createObjectURL = () => 'blob:w76-preview';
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

describe('Wave 76 Task 1: 46 Verified Starter Packs (6 New Direct-Download Packs)', () => {
  it('ships 46 starter packs and builds all 6 new direct-download packs with closed verifyPacket verdicts', () => {
    // Expanded to 64 packs; stays >= 60.
    expect(SP.PACKS.length).toBeGreaterThanOrEqual(60);
    const wave76Ids = [
      'oer_choice_story_elements_g35',
      'oer_manip_clock_time_k2',
      'oer_stem_area_perimeter_g35',
      'oer_stem_plant_growth_g35',
      'oer_stem_torque_ramps_g68',
      'oer_playlist_stem_engineering_g58',
    ];
    for (const id of wave76Ids) {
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

describe('Wave 76 Tasks 2 & 3: 1-Click Copy Family Note & Starter Packs UDL Live Bilingual Preview', () => {
  it('copies localized family notes from bilingual previews in Choice, Sound Check, CAT, Results, and Starter Packs UDL defaults', async () => {
    // 1. Maker using AlloPacketStationBilingual.renderBilingualPreview (Choice Board)
    const ch = mountPage('packets-choice.html');
    ch.d.getElementById('next-1').click();
    const chEs = ch.d.querySelector('#bilingual-langs input[value="es"]');
    chEs.checked = true;
    chEs.dispatchEvent(new ch.w.Event('change', { bubbles: true }));
    const chCopy = ch.d.querySelector('[data-bi-preview="1"] [data-copy-bi-note="1"]');
    expect(chCopy).toBeTruthy();
    chCopy.click();
    await until(() => ch.copied.length === 1);
    expect(ch.copied[0]).toContain(SB.LANGUAGES.es.strings.directions_heading);
    expect(ch.copied[0]).toContain(SB.LANGUAGES.es.strings.family_note);
    expect(chCopy.textContent).toBe('Copied');

    // 2. Sound Skills Check
    const sc = mountPage('packets-sound-check.html');
    const scLang = sc.d.getElementById('sc-lang');
    scLang.value = 'ar';
    scLang.dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    const scCopy = sc.d.querySelector('#sc-bi-preview [data-copy-bi-note="1"]');
    expect(scCopy).toBeTruthy();
    scCopy.click();
    await until(() => sc.copied.length === 1);
    expect(sc.copied[0]).toContain('\u0627\u0644\u0639\u0631\u0628\u064a\u0629');

    // 3. Word Reading CAT
    const cat = mountPage('packets-cat.html');
    const catLang = cat.d.getElementById('cat-lang');
    catLang.value = 'fa';
    catLang.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    const catCopy = cat.d.querySelector('#cat-bi-preview [data-copy-bi-note="1"]');
    expect(catCopy).toBeTruthy();
    catCopy.click();
    await until(() => cat.copied.length === 1);
    expect(cat.copied[0]).toContain('\u0641\u0627\u0631\u0633\u06cc');

    // 4. Add up results
    const res = mountPage('packets-results.html');
    const resLang = res.d.getElementById('f-report-lang');
    resLang.value = 'so';
    resLang.dispatchEvent(new res.w.Event('change', { bubbles: true }));
    const resCopy = res.d.querySelector('#report-lang-preview [data-copy-bi-note="1"]');
    expect(resCopy).toBeTruthy();
    resCopy.click();
    await until(() => res.copied.length === 1);
    expect(res.copied[0]).toContain('Koobidda qoyska');

    // 5. Starter Packs Classroom UDL Defaults live bilingual preview + copy + reset
    const pk = mountPage('packets-packs.html');
    const pkPreview = pk.d.querySelector('#packs-udl-defaults [data-bi-preview="1"]');
    expect(pkPreview).toBeTruthy();
    expect(pkPreview.hidden).toBe(true);
    const pkLang = pk.d.getElementById('f-packs-lang');
    pkLang.value = 'ar';
    pkLang.dispatchEvent(new pk.w.Event('change', { bubbles: true }));
    expect(pkPreview.hidden).toBe(false);
    expect(pkPreview.querySelector('[data-bi-preview-lang="ar"]')?.getAttribute('dir')).toBe('rtl');
    const pkCopy = pkPreview.querySelector('[data-copy-bi-note="1"]');
    expect(pkCopy).toBeTruthy();
    pkCopy.click();
    await until(() => pk.copied.length === 1);
    expect(pk.copied[0]).toContain(SB.LANGUAGES.ar.strings.family_note);

    pk.d.getElementById('btn-reset-udl-defaults').click();
    expect(pkPreview.hidden).toBe(true);
  });
});
