import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const manipBuilder = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const sheetsMod = require(path.join(ROOT, 'packets_stem_exploration_sheets.js'));
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const stationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const qrCrypto = require(path.join(ROOT, 'packets_qr_crypto.js'));
const zipMod = require(path.join(ROOT, 'packets_zip.js'));

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function bootMiniStemPacket(html) {
  const dom = new JSDOM(html, {
    url: 'https://packets.local/stem-w24.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      win.URL.createObjectURL = () => 'blob:w24-1';
      win.URL.revokeObjectURL = () => {};
    },
  });
  const doc = dom.window.document;
  return {
    dom,
    win: dom.window,
    doc,
    start(learner = 'Pine4') {
      const inp = doc.getElementById('learner-name');
      if (inp) inp.value = learner;
      const btn = doc.querySelector('button.primary');
      if (!btn) throw new Error('Start button not found');
      btn.click();
    },
  };
}

describe('Wave 24: Packets STEM & Manipulatives Parity', () => {
  it('1. packet_stem_lab_builder.js generates standalone packets with lockdown CSP, Okabe-Ito CVD toggle + CSS cues, aria-live, reduced-motion, forced-colors, and :focus-visible across all 4 labs', async () => {
    const labIds = [
      'circuit_series_basics',
      'data_plant_growth',
      'geom_area_perimeter',
      'forces_simple_machines',
    ];

    for (const id of labIds) {
      const st = stem.starterById(id);
      expect(st, `starter ${id}`).toBeTruthy();

      const built = stem.buildStemLabPacket({
        title: st.title,
        activity: st.activity,
        mode: 'practice',
        items: st.items,
        datasetCsv: st.datasetCsv,
        datasetTitle: st.title,
        unit: st.unit,
        loader,
      });

      // Lockdown CSP + verifyPacket closure
      const cspMatch = built.html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
      expect(cspMatch, `${id} CSP meta`).toBeTruthy();
      const csp = cspMatch[1];
      expect(csp).toContain("default-src 'none'");
      expect(csp).toContain("style-src 'unsafe-inline'");
      expect(csp).toContain("connect-src 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("base-uri 'none'");
      expect(csp).toContain("form-action 'none'");
      expect(csp).toContain('media-src data: blob:');
      expect(csp).toContain('img-src data:');
      expect(csp).toContain('font-src data:');

      const rep = verifyCore.verifyPacket(built.html);
      expect(rep.result, `${id} verifyPacket closed`).toBe('closed');
      expect(rep.counts.look, `${id} look=0`).toBe(0);
      expect(rep.counts.notExpected, `${id} notExpected=0`).toBe(0);

      // CSS parity assertions
      expect(built.html).toContain('data-cvd-toggle');
      expect(built.html).toContain('data-cvd-palette="okabe-ito"');
      expect(built.html).toContain('#0072B2');
      expect(built.html).toContain('#D55E00');
      expect(built.html).toContain('#009E73');
      expect(built.html).toContain('aria-live="polite"');
      expect(built.html).toMatch(/prefers-reduced-motion\s*:\s*reduce/i);
      expect(built.html).toMatch(/forced-colors\s*:\s*active/i);
      expect(built.html).toContain(':focus-visible');

      // Live DOM interaction: CVD toggle updates aria-pressed, root attribute, and announces politely
      const app = bootMiniStemPacket(built.html);
      app.start('Cedar7');
      const toggle = app.doc.querySelector('[data-cvd-toggle="1"]');
      expect(toggle, `${id} CVD toggle button`).toBeTruthy();
      expect(toggle.getAttribute('aria-pressed')).toBe('false');
      expect(app.doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

      toggle.click();
      expect(toggle.getAttribute('aria-pressed')).toBe('true');
      expect(app.doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');

      await new Promise((resolve) => setTimeout(resolve, 45));
      const live = app.doc.getElementById('live');
      expect(live && live.getAttribute('aria-live')).toBe('polite');
      expect(live && live.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

      toggle.click();
      expect(toggle.getAttribute('aria-pressed')).toBe('false');
      expect(app.doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
      app.dom.window.close();
    }

    // Fallback lockdown CSP guard when a custom minimal loader omits CSP
    const customOut = stem.buildStemLabPacket({
      title: 'Minimal Custom Loader Test',
      activity: 'stem_circuit',
      items: stem.starterById('circuit_series_basics').items,
      loader: {
        buildHtml() {
          return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Test</title></head><body></body></html>';
        },
      },
    });
    expect(customOut.html).toContain(
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    );
  });

  it('2. packets-stem-lab.js provides polite aria-live announcer (#stem-lab-sr-status) and respects prefers-reduced-motion: reduce', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-stem-lab.html'), 'utf8');
    const js = fs.readFileSync(path.join(ROOT, 'packets-stem-lab.js'), 'utf8');

    const scrollCalls = [];
    const dom = new JSDOM(html, {
      url: 'https://packets.local/packets-stem-lab.html',
      runScripts: 'outside-only',
    });
    const win = dom.window;
    const doc = win.document;

    win.matchMedia = (query) => ({
      matches: /prefers-reduced-motion\s*:\s*reduce/i.test(query),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    });
    win.HTMLElement.prototype.scrollIntoView = function (opts) {
      scrollCalls.push({ id: this.id, opts });
    };
    win.AlloPacketStemLab = stem;
    win.AlloWordSoundsTakeHome = loader;
    win.AlloPacketStationBilingual = stationBilingual;
    win.AlloPacketQrCrypto = qrCrypto;
    win.AlloPacketVerify = verifyCore;
    win.AlloStemExplorationSheets = sheetsMod;
    win.AlloPacketZip = zipMod;
    win.URL.createObjectURL = () => 'blob:stem-ui-1';
    win.URL.revokeObjectURL = () => {};

    win.eval(js);
    if (doc.readyState === 'loading') doc.dispatchEvent(new win.Event('DOMContentLoaded'));

    const sr = doc.getElementById('stem-lab-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('role')).toBe('status');

    // Lab selection announces
    const geoRadio = doc.querySelector('input[name="activity"][value="stem_geometry_grid"]');
    geoRadio.checked = true;
    geoRadio.dispatchEvent(new win.Event('change'));
    expect(sr.textContent).toMatch(/Selected lab workbench/i);

    // Starter template click announces
    const starterBtn = doc.querySelector('#starter-list button[data-starter-id]');
    expect(starterBtn).toBeTruthy();
    starterBtn.click();
    expect(sr.textContent).toMatch(/Loaded starter lab/i);

    // Parameter / toggle changes announce
    const adaptCb = doc.getElementById('f-adaptive');
    adaptCb.checked = true;
    adaptCb.dispatchEvent(new win.Event('change'));
    expect(sr.textContent).toMatch(/Adaptive scaffolding turned on/i);

    // Step navigation respects prefers-reduced-motion: reduce -> behavior: 'auto'
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Compile action (Step 3) announces build ready
    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built .* packet/i);

    // Printable STEM worksheet CSS parity
    const wsHtml = win.AlloStemLabPrint.buildPrintableHtml();
    expect(wsHtml).toContain(':focus-visible');
    expect(wsHtml).toContain('@media (prefers-reduced-motion: reduce)');
    expect(wsHtml).toContain('@media (forced-colors: active)');

    dom.window.close();
  });

  it('3. packets_stem_exploration_sheets.js generated printable & interactive sheets and cases include strict CSP, reduced-motion, forced-colors, and :focus-visible', () => {
    const printableSheet = sheetsMod.buildPrintableExplorationSheetHtml('ngss-circuit-series-parallel', { includeKey: true });
    expect(printableSheet).toContain(
      "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    );
    expect(printableSheet).not.toMatch(/<script\b/i);
    expect(printableSheet).toContain('@media (prefers-reduced-motion: reduce)');
    expect(printableSheet).toContain('@media (forced-colors: active)');
    expect(printableSheet).toContain(':focus-visible');

    const printableCase = sheetsMod.buildPrintableStemCaseHtml('case-casco-bay-red-tide', { includeKey: true });
    expect(printableCase).toContain(
      "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    );
    expect(printableCase).not.toMatch(/<script\b/i);
    expect(printableCase).toContain('@media (prefers-reduced-motion: reduce)');
    expect(printableCase).toContain('@media (forced-colors: active)');
    expect(printableCase).toContain(':focus-visible');

    const interactiveSheet = sheetsMod.buildInteractiveExplorationSheetHtml('ngss-circuit-series-parallel', { verifyCore });
    expect(interactiveSheet).toContain("default-src 'none'");
    expect(interactiveSheet).toContain("object-src 'none'");
    expect(interactiveSheet).toContain('@media (prefers-reduced-motion: reduce)');
    expect(interactiveSheet).toContain('@media (forced-colors: active)');
    expect(interactiveSheet).toContain(':focus-visible');
    const repSheet = verifyCore.verifyPacket(interactiveSheet);
    expect(repSheet.result).toBe('closed');
    expect(repSheet.counts.look).toBe(0);
    expect(repSheet.counts.notExpected).toBe(0);

    const interactiveCase = sheetsMod.buildInteractiveStemCaseHtml('case-casco-bay-red-tide', { verifyCore });
    expect(interactiveCase).toContain("default-src 'none'");
    expect(interactiveCase).toContain("object-src 'none'");
    expect(interactiveCase).toContain('@media (prefers-reduced-motion: reduce)');
    expect(interactiveCase).toContain('@media (forced-colors: active)');
    expect(interactiveCase).toContain(':focus-visible');
    const repCase = verifyCore.verifyPacket(interactiveCase);
    expect(repCase.result).toBe('closed');
    expect(repCase.counts.look).toBe(0);
    expect(repCase.counts.notExpected).toBe(0);
  });

  it('4. packets-manipulatives.js provides Okabe-Ito CVD toggle, aria-live="polite" announcer, keydown handling, reduced-motion, and :focus-visible', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-manipulatives.html'), 'utf8');
    const js = fs.readFileSync(path.join(ROOT, 'packets-manipulatives.js'), 'utf8');

    const scrollCalls = [];
    const dom = new JSDOM(html, {
      url: 'https://packets.local/packets-manipulatives.html',
      runScripts: 'outside-only',
    });
    const win = dom.window;
    const doc = win.document;

    win.matchMedia = (query) => ({
      matches: /prefers-reduced-motion\s*:\s*reduce/i.test(query),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    });
    win.HTMLElement.prototype.scrollIntoView = function (opts) {
      scrollCalls.push({ id: this.id, opts });
    };
    win.AlloPacketManipulatives = manipBuilder;
    win.AlloWordSoundsTakeHome = loader;
    win.AlloPacketStationBilingual = stationBilingual;
    win.AlloPacketQrCrypto = qrCrypto;
    win.AlloPacketVerify = verifyCore;
    win.AlloPacketZip = zipMod;
    win.URL.createObjectURL = () => 'blob:manip-ui-1';
    win.URL.revokeObjectURL = () => {};

    win.eval(js);
    if (doc.readyState === 'loading') doc.dispatchEvent(new win.Event('DOMContentLoaded'));

    // Polite aria-live status announcer
    const sr = doc.getElementById('manip-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('aria-live')).toBe('polite');

    // Okabe-Ito CVD palette toggle
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // Keydown Escape closes #reopen-note
    const note = doc.getElementById('reopen-note');
    note.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(note.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Step tab keydown ArrowRight moves focus to next tab
    const tabs = [...doc.querySelectorAll('.step-tab[data-go]')];
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    // Step navigation respects prefers-reduced-motion: reduce -> behavior: 'auto'
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Move to Step 3 to build + test printable manipulative HTML parity
    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built .* packet/i);

    const printableManip = win.AlloManipulativesPrint.buildPrintableHtml({
      activity: 'manip_fraction_bars',
      title: 'Fraction Bars Practice',
      items: manipBuilder.defaultStarterFor('manip_fraction_bars').items,
    });
    expect(printableManip).toContain('data-cvd-palette="okabe-ito"');
    expect(printableManip).toContain('#0072B2');
    expect(printableManip).toContain('@media (prefers-reduced-motion: reduce)');
    expect(printableManip).toContain('@media (forced-colors: active)');
    expect(printableManip).toContain(':focus-visible');

    dom.window.close();
  });

  it('5. preserves 3-copy SHA-256 parity across root, public, and build mirrors for all 4 owned files', () => {
    const owned = [
      'packet_stem_lab_builder.js',
      'packets-stem-lab.js',
      'packets_stem_exploration_sheets.js',
      'packets-manipulatives.js',
    ];
    for (const rel of owned) {
      const rootFile = path.join(ROOT, rel);
      const pubFile = path.join(PUBLIC_ROOT, rel);
      const buildFile = path.join(BUILD_ROOT, rel);
      expect(fs.existsSync(rootFile), `root ${rel}`).toBe(true);
      expect(fs.existsSync(pubFile), `public ${rel}`).toBe(true);
      const h = sha256(rootFile);
      expect(sha256(pubFile), `public parity ${rel}`).toBe(h);
      if (fs.existsSync(BUILD_ROOT)) {
        expect(fs.existsSync(buildFile), `build ${rel}`).toBe(true);
        expect(sha256(buildFile), `build parity ${rel}`).toBe(h);
      }
    }
  });
});
