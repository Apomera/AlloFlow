// Wave 84 verification (2026-12-02):
// - 60-Pack Starter Library Milestone (+Core First Words AAC, +Home & Daily Needs AAC, +Chunk It Checklist, +Calendar Planning)
// - 1-click Copy scan summary (#copy-collected-summary) on Collect by sealed QR (packets-qr.js)
// - 1-click Copy score summary on Sound Skills Check (#sc-copy-summary) & Word Reading CAT (#cat-copy-summary)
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

function until(pred, ms = 3000) {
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
  w.URL.createObjectURL = () => 'blob:w84-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = (url) => {
    if (opts.serveLocalJson && typeof url === 'string' && /^packets_cat_pools\/[a-z0-9_.-]+\.json$/i.test(url)) {
      const full = path.join(ROOT, url);
      if (fs.existsSync(full)) {
        const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(parsed) });
      }
    }
    return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  };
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

describe('Wave 84 Task 1: 60 Verified Starter Packs Milestone', () => {
  it('ships 60 curated starter packs and builds all 4 new Wave 84 packs with closed verifyPacket verdicts', () => {
    // 2026-12-03 Wave 89: expanded from 60 to 64 verified starter packs.
    expect(SP.PACKS.length).toBeGreaterThanOrEqual(60);
    expect(SP.filterPacks({ subject: 'AAC & Access' })).toHaveLength(5);
    expect(SP.filterPacks({ subject: 'SEL & Focus' })).toHaveLength(5);
    expect(SP.filterPacks({ subject: 'Life Skills' })).toHaveLength(6);
    expect(SP.filterPacks({ features: ['Switch-Accessible'] }).length).toBeGreaterThanOrEqual(11);

    for (const id of [
      'oer_aac_core_first_words',
      'oer_aac_home_daily',
      'oer_sel_chunk_it',
      'oer_life_skills_calendar_g912',
    ]) {
      const pack = SP.packById(id);
      expect(pack, `${id} should exist`).toBeTruthy();
      expect(pack.directDownload, `${id} directDownload`).toBe(true);
      expect(pack.title, `${id} grade-label free`).not.toMatch(/\b(?:grade|k-2|3-5|6-8|9-12|\d+(?:st|nd|rd|th))\b/i);
      const built = SP.buildPackFile(pack, PACK_DEPS);
      expect(built.html).toContain('<!doctype html>');
      const report = VERIFY.verifyPacket(built.html);
      expect(report.result, `${id} verifyPacket`).toBe('closed');
      expect(report.counts.notExpected).toBe(0);
      expect(report.counts.look).toBe(0);
    }
  });
});

describe('Wave 84 Task 2: Collect by Sealed QR 1-Click Copy Scan Summary', () => {
  it('copies a formatted per-student scan summary after unlocking sealed QR results', async () => {
    const { d, copied } = mountPage('packets-qr.html');
    d.getElementById('demo-start').click();
    await until(() => !d.getElementById('demo-panel').hidden);
    d.getElementById('demo-unlock').click();
    await until(() => !d.getElementById('collected-wrap').hidden && d.querySelectorAll('#collected-body tr').length === 3);

    const sumBtn = d.getElementById('copy-collected-summary');
    expect(sumBtn).toBeTruthy();
    sumBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('Sealed QR scan summary \u2014 3 results');
    expect(copied[0]).toContain('1. BlueHeron7 \u2014');
    expect(copied[0]).toContain('2. OakLeaf4 \u2014');
    expect(copied[0]).toContain('3. RiverStone2 \u2014');
    expect(copied[0]).toContain('Code names only. Unlocked locally in this browser tab without AI.');
    expect(sumBtn.textContent).toBe('Copied');
    expect(d.getElementById('collect-status').textContent).toContain('Copied scan summary for 3 results');
  });
});

describe('Wave 84 Task 3: Sound Skills Check & Word Reading CAT 1-Click Copy Score Summary', () => {
  it('copies formatted progress summaries from the completion screens of both adaptive screeners', async () => {
    // 1. Sound Skills Check
    const sc = mountPage('packets-sound-check.html');
    sc.d.getElementById('sc-adj').value = 'Alpine';
    sc.d.getElementById('sc-animal').value = 'Badger';
    sc.d.getElementById('sc-begin').click();
    await until(() => !sc.d.getElementById('sc-run').hidden);
    sc.d.getElementById('sc-btn-quick').click();
    sc.d.getElementById('sc-btn-missed').click();
    sc.d.getElementById('sc-stop').click();
    await until(() => !sc.d.getElementById('sc-done').hidden);

    const scCopyBtn = sc.d.getElementById('sc-copy-summary');
    expect(scCopyBtn).toBeTruthy();
    scCopyBtn.click();
    await until(() => sc.copied.length === 1);
    expect(sc.copied[0]).toContain('Sound Skills Check \u2014 Alpine Badger (Form A)');
    expect(sc.copied[0]).toContain('Score: 1 of 2 right');
    expect(sc.copied[0]).toContain('- Level ');
    expect(sc.copied[0]).toContain('Suggested next step:');
    expect(sc.copied[0]).toContain('Informal classroom progress check, made offline on this device.');
    expect(scCopyBtn.textContent).toBe('Copied');
    expect(sc.d.getElementById('sc-done-said').textContent).toContain('Copied score summary');

    // 2. Word Reading CAT
    const cat = mountPage('packets-cat.html', { serveLocalJson: true });
    await until(() => !cat.d.getElementById('cat-begin').disabled);
    const adultRadio = cat.d.querySelector('input[name="cat-mode"][value="adult"]');
    adultRadio.checked = true;
    adultRadio.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    cat.d.getElementById('cat-adj').value = 'Calm';
    cat.d.getElementById('cat-animal').value = 'Fox';
    cat.d.getElementById('cat-begin').click();
    await until(() => !cat.d.getElementById('cat-run').hidden);
    cat.d.getElementById('cat-btn-quick').click();
    cat.d.getElementById('cat-btn-missed').click();
    cat.d.getElementById('cat-stop').click();
    await until(() => !cat.d.getElementById('cat-done').hidden);

    const catCopyBtn = cat.d.getElementById('cat-copy-summary');
    expect(catCopyBtn).toBeTruthy();
    catCopyBtn.click();
    await until(() => cat.copied.length === 1);
    expect(cat.copied[0]).toContain('Word Reading Check \u2014 Calm Fox'); // 2026-12-09: plain wording (owner)
    expect(cat.copied[0]).toContain('Score: 1 of 2 right');
    expect(cat.copied[0]).toContain('- Step ');
    expect(cat.copied[0]).toContain('Suggested next step:');
    expect(cat.copied[0]).toContain('Informal classroom progress check, made offline on this device.');
    expect(catCopyBtn.textContent).toBe('Copied');
    expect(cat.d.getElementById('cat-done-said').textContent).toContain('Copied score summary');
  });
});
