// Wave 83 verification (2026-12-02):
// - 56 verified Starter Packs (+Visual Focus & Break Timer, +Transit & Schedule Reading) & Switch-Accessible quick-goal chip
// - 1-click Copy scanned code names (#copy-collected-names) in Collect by sealed QR (packets-qr.js)
// - 1-click Copy examiner directions on Sound Skills Check (#sc-copy-directions) & Word Reading CAT (#cat-copy-directions)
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
const QR_CRYPTO = require('../packets_qr_crypto.js');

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
  w.URL.createObjectURL = () => 'blob:w83-preview';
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

describe('Wave 83 Task 1: 56 Verified Starter Packs & Switch-Accessible Quick-Goal Chip', () => {
  it('ships 56 starter packs, builds both new Wave 83 packs closed/0/0, and filters Switch-Accessible (7 packs) via quick-goal chip', () => {
    // 2026-12-02 Wave 84: expanded from 56 to 60 packs (Switch-Accessible 7 -> 11).
    expect(SP.PACKS.length).toBeGreaterThanOrEqual(56);
    for (const id of ['oer_sel_focus_timer', 'oer_life_skills_transit_g912']) {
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

    const { d } = mountPage('packets-packs.html');
    const swPill = d.querySelector('#quick-goals [data-quick-goal="switch_access"]');
    expect(swPill).toBeTruthy();
    swPill.click();
    expect(swPill.getAttribute('aria-pressed')).toBe('true');
    const expectedSw = SP.filterPacks({ subject: 'All', gradeBand: 'All', features: ['Switch-Accessible'], query: '' }).length;
    expect(expectedSw).toBeGreaterThanOrEqual(7);
    expect(d.querySelectorAll('.pack-card')).toHaveLength(expectedSw);
  });
});

describe('Wave 83 Task 2: Collect by Sealed QR 1-Click Copy Scanned Code Names', () => {
  it('unlocks sealed QR codes and copies unique scanned student code names in one click', async () => {
    const { d, copied } = mountPage('packets-qr.html');
    const demoStart = d.getElementById('demo-start');
    expect(demoStart).toBeTruthy();
    demoStart.click();
    await until(() => !d.getElementById('demo-panel').hidden);
    const demoUnlock = d.getElementById('demo-unlock');
    expect(demoUnlock).toBeTruthy();
    demoUnlock.click();
    await until(() => !d.getElementById('collected-wrap').hidden && d.querySelectorAll('#collected-body tr').length === 3);

    const copyBtn = d.getElementById('copy-collected-names');
    expect(copyBtn).toBeTruthy();
    copyBtn.click();
    await until(() => copied.length === 1);
    expect(copied[0].split('\n')).toEqual(['BlueHeron7', 'OakLeaf4', 'RiverStone2']);
    expect(copyBtn.textContent).toBe('Copied');
    expect(d.getElementById('collect-status').textContent).toContain('Copied 3 scanned code names');
  });
});

describe('Wave 83 Task 3: Sound Skills Check & Word Reading CAT Copy Examiner Directions', () => {
  it('copies formatted examiner directions including active mode and optional home language on both adaptive screeners', async () => {
    const sc = mountPage('packets-sound-check.html');
    sc.d.getElementById('sc-lang').value = 'es';
    sc.d.getElementById('sc-lang').dispatchEvent(new sc.w.Event('change', { bubbles: true }));
    const scCopy = sc.d.getElementById('sc-copy-directions');
    expect(scCopy).toBeTruthy();
    scCopy.click();
    await until(() => sc.copied.length === 1);
    expect(sc.copied[0]).toContain('Sound Skills Check \u2014 Examiner Directions');
    expect(sc.copied[0]).toContain('Say to student:');
    expect(sc.copied[0]).toContain('Home language (Espa\u00f1ol):');
    expect(scCopy.textContent).toBe('Copied');
    expect(sc.d.getElementById('sc-setup-said').textContent).toContain('Copied examiner directions');

    const cat = mountPage('packets-cat.html');
    cat.d.getElementById('cat-lang').value = 'ar';
    cat.d.getElementById('cat-lang').dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    const catCopy = cat.d.getElementById('cat-copy-directions');
    expect(catCopy).toBeTruthy();
    catCopy.click();
    await until(() => cat.copied.length === 1);
    expect(cat.copied[0]).toContain('Word Reading Check \u2014 Examiner Directions'); // 2026-12-09: plain wording (owner)
    expect(cat.copied[0]).toContain('Say to student:');
    expect(cat.copied[0]).toContain('Home language (\u0627\u0644\u0639\u0631\u0628\u064a\u0629):');
    expect(catCopy.textContent).toBe('Copied');
    expect(cat.d.getElementById('cat-setup-said').textContent).toContain('Copied examiner directions');
  });
});
