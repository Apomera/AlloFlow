import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');
const APP_BUILD_ROOT = path.join(ROOT, 'desktop', 'app-build');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const sheetsMod = require(path.join(ROOT, 'packets_stem_exploration_sheets.js'));
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const stationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const reader = require(path.join(ROOT, 'packets_results_reader.js'));

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function bootPacket(html) {
  const errors = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.local/wave25-stem.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      win.addEventListener('error', (ev) => errors.push(ev.message || String(ev.error || ev)));
      win.URL.createObjectURL = () => 'blob:w25-1';
      win.URL.revokeObjectURL = () => {};
    },
  });
  const doc = dom.window.document;
  return {
    dom,
    win: dom.window,
    doc,
    errors,
    start(learner = 'Cedar5') {
      const inp = doc.getElementById('learner-name');
      if (inp) inp.value = learner;
      const btn = doc.querySelector('button.primary');
      if (!btn) throw new Error('Start button not found');
      btn.click();
    },
  };
}

function bootInteractiveSheet(html) {
  const saved = [];
  const errors = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.local/wave25-sheet.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      win.addEventListener('error', (ev) => errors.push(ev.message || String(ev.error || ev)));
      let seq = 1;
      const blobs = new Map();
      win.URL.createObjectURL = (blob) => {
        const u = 'blob:w25-sheet-' + (seq++);
        blobs.set(u, blob);
        return u;
      };
      win.URL.revokeObjectURL = () => {};
      win.HTMLAnchorElement.prototype.click = function () {
        const dl = this.getAttribute('download');
        const href = this.getAttribute('href');
        if (dl && href && blobs.has(href)) saved.push({ name: dl, blob: blobs.get(href) });
      };
    },
  });
  return {
    dom,
    doc: dom.window.document,
    errors,
    async lastCsv() {
      const hit = saved.filter((s) => s.name.endsWith('.csv')).pop();
      return hit ? { name: hit.name, text: await hit.blob.text() } : null;
    },
  };
}

const NEW_STARTER_IDS = [
  'data_pollinator_beehive',
  'data_ecosystem_biomass',
  'data_weather_fronts',
  'data_punnett_inheritance',
  'circuit_solar_microgrid',
  'data_ai_fact_check_audit',
];

const ORIGINAL_STARTER_IDS = [
  'circuit_series_basics',
  'circuit_parallel_lab',
  'data_plant_growth',
  'data_ramp_speed',
  'geom_area_perimeter',
  'geom_angles_triangles',
  'forces_simple_machines',
  'forces_torque_ramps',
];

const NEW_SHEET_IDS = [
  'ngss-protein-folding-alphafold',
  'ngss-evolutionary-timetree',
  'iste-ai-claim-verification',
  'ngss-microbiology-antibiotics',
];

describe('Wave 25: Packets STEM Bio, Earth/Weather & AI Literacy Expansion', () => {
  it('1. appends 6 Bio/Earth/AI starters at the end of STARTER_LABS without shifting indices 0..7, with full worked examples, 6-term ES+AR glossaries, standards, and CER prompts', () => {
    const all = stem.starters();
    expect(all.length).toBe(14);
    expect(all.slice(0, 8).map((s) => s.id)).toEqual(ORIGINAL_STARTER_IDS);
    expect(all.slice(8).map((s) => s.id)).toEqual(NEW_STARTER_IDS);

    for (const id of NEW_STARTER_IDS) {
      const st = stem.starterById(id);
      expect(st, `starter ${id}`).toBeTruthy();
      expect(typeof st.standard === 'string' && st.standard.length >= 6, `${id} standard`).toBe(true);
      expect(typeof st.cerPrompt === 'string' && st.cerPrompt.length >= 30, `${id} cerPrompt`).toBe(true);
      expect(typeof st.pairedSteamLab === 'string' && st.pairedSteamLab.length >= 3, `${id} pairedSteamLab`).toBe(true);

      // 6-term ES + AR glossary parity (Wave 94/95 contract)
      const gloss = st.suggestedGlossary || {};
      const terms = Object.keys(gloss);
      expect(terms.length, `${id} glossary length`).toBe(6);
      for (const t of terms) {
        expect(typeof gloss[t].es === 'string' && gloss[t].es.trim().length > 0, `${id}:${t}:es`).toBe(true);
        expect(typeof gloss[t].ar === 'string' && gloss[t].ar.trim().length > 0, `${id}:${t}:ar`).toBe(true);
      }

      // Worked examples + hints on every item and stretchItem (Wave 93 contract)
      expect(st.items.length).toBeGreaterThanOrEqual(3);
      for (const it of st.items) {
        expect(typeof it.hint === 'string' && it.hint.trim().length > 10, `${id}:${it.id} hint`).toBe(true);
        expect(typeof it.workedExample === 'string' && it.workedExample.trim().length > 20, `${id}:${it.id} workedExample`).toBe(true);
      }
      expect(Array.isArray(st.stretchItems) && st.stretchItems.length >= 1, `${id} stretchItems`).toBe(true);
      for (const si of st.stretchItems) {
        expect(typeof si.workedExample === 'string' && si.workedExample.trim().length > 20, `${id}:stretch:${si.id} workedExample`).toBe(true);
      }
    }

    // Verify deterministic solver/statistics accuracy for all 6 new starters
    const bee = stem.parseCsvDataset(stem.starterById('data_pollinator_beehive').datasetCsv);
    expect(stem.computeDatasetStats(bee.rows, 'Native Meadow').mean).toBe(48);
    expect(stem.computeDatasetStats(bee.rows, 'Clover Border').range).toBe(6);
    expect(stem.computeDatasetStats(bee.rows, 'Native Meadow').mean - stem.computeDatasetStats(bee.rows, 'Mowed Lawn').mean).toBe(36);

    const eco = stem.parseCsvDataset(stem.starterById('data_ecosystem_biomass').datasetCsv);
    expect(stem.computeDatasetStats(eco.rows, 'Primary Consumers').median).toBe(100);
    expect(stem.computeDatasetStats(eco.rows, 'Decomposers').range).toBe(10);

    const wx = stem.parseCsvDataset(stem.starterById('data_weather_fronts').datasetCsv);
    expect(stem.computeDatasetStats(wx.rows, 'High Pressure Clear').mean).toBe(1024);
    expect(stem.computeDatasetStats(wx.rows, 'Cold Front Storm').min).toBe(990);
    expect(stem.computeDatasetStats(wx.rows, 'ALL').range).toBe(36);

    const pun = stem.parseCsvDataset(stem.starterById('data_punnett_inheritance').datasetCsv);
    expect(stem.computeDatasetStats(pun.rows, 'Bb x Bb (Expected 75%)').mean).toBe(75);
    expect(stem.computeDatasetStats(pun.rows, 'Bb x bb (Expected 50%)').range).toBe(8);

    const solItem = stem.starterById('circuit_solar_microgrid').items[0];
    expect(stem.solveCircuit(solItem, { swm: true, sw1: false, sw2: true }).totalCurrent).toBe(1);
    expect(stem.solveCircuit(solItem, { swm: true, sw1: true, sw2: true }).totalCurrent).toBe(4);
    expect(stem.solveCircuit(solItem, { swm: true, sw1: true, sw2: true }).totalResistance).toBe(3);

    const ai = stem.parseCsvDataset(stem.starterById('data_ai_fact_check_audit').datasetCsv);
    expect(stem.computeDatasetStats(ai.rows, 'Source-Grounded Prompt').mean).toBe(93);
    expect(stem.computeDatasetStats(ai.rows, 'High-Temp Creative Prompt').range).toBe(14);
    expect(stem.computeDatasetStats(ai.rows, 'Source-Grounded Prompt').mean - stem.computeDatasetStats(ai.rows, 'High-Temp Creative Prompt').mean).toBe(63);
  });

  it('2. compiles all 6 new starters via buildStemLabPacket into verified offline HTML packets with Okabe-Ito CVD toggle, lockdown CSP, and zero runtime errors', () => {
    for (const id of NEW_STARTER_IDS) {
      const st = stem.starterById(id);
      for (const mode of ['practice', 'probe']) {
        const built = stem.buildStemLabPacket({
          title: st.title,
          activity: st.activity,
          mode,
          items: st.items,
          datasetCsv: st.datasetCsv,
          datasetTitle: st.title,
          unit: st.unit,
          stretchItems: st.stretchItems,
          adaptiveScaffold: mode === 'practice',
          homeLanguages: ['es', 'ar'],
          bilingualGlossary: st.suggestedGlossary,
          stationBilingual,
          loader,
        });

        // Lockdown CSP checks
        const cspMatch = built.html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
        expect(cspMatch, `${id} (${mode}) CSP meta`).toBeTruthy();
        const csp = cspMatch[1];
        expect(csp).toContain("default-src 'none'");
        expect(csp).toContain("connect-src 'none'");
        expect(csp).toContain("object-src 'none'");
        expect(csp).toContain("base-uri 'none'");
        expect(csp).toContain("form-action 'none'");

        // Okabe-Ito CVD toggle & accessibility parity
        expect(built.html).toContain('data-cvd-toggle');
        expect(built.html).toContain('data-cvd-palette="okabe-ito"');
        expect(built.html).toContain('#0072B2');
        expect(built.html).toContain('#D55E00');
        expect(built.html).toContain('#009E73');
        expect(built.html).toMatch(/prefers-reduced-motion\s*:\s*reduce/i);
        expect(built.html).toMatch(/forced-colors\s*:\s*active/i);
        expect(built.html).toContain(':focus-visible');

        // SHA-256 verifyPacket closure
        const rep = verifyCore.verifyPacket(built.html);
        expect(rep.result, `${id} (${mode}) closed`).toBe('closed');
        expect(rep.counts.look, `${id} (${mode}) look=0`).toBe(0);
        expect(rep.counts.notExpected, `${id} (${mode}) notExpected=0`).toBe(0);

        // Live JSDOM boot + CVD toggle in Practice mode with zero runtime errors
        if (mode === 'practice') {
          const app = bootPacket(built.html);
          app.start('Birch5');
          const cvdBtn = app.doc.querySelector('[data-cvd-toggle="1"]');
          expect(cvdBtn, `${id} CVD toggle`).toBeTruthy();
          cvdBtn.click();
          expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
          expect(app.doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
          expect(app.errors, `${id} zero runtime errors`).toEqual([]);
          app.dom.window.close();
        }
      }
    }
  });

  it('3. appends 4 flagship Main-STEAM-aligned NGSS/ISTE Exploration Sheets with strict CSP, zero-PII, PRM/FC/FV CSS, and 0 timetree.org hits', async () => {
    const sheetsSrc = fs.readFileSync(path.join(ROOT, 'packets_stem_exploration_sheets.js'), 'utf8');
    expect(sheetsSrc.toLowerCase()).not.toContain('timetree.org');

    const all = sheetsMod.listSheets();
    expect(all.length).toBe(60);
    expect(all.slice(56).map((s) => s.id)).toEqual(NEW_SHEET_IDS);

    const expectedMeta = {
      'ngss-protein-folding-alphafold': { system: 'NGSS', tag: 'NGSS.HS-LS1-1', simKey: 'alphafold', mustMention: /pLDDT|ΔpLDDT/ },
      'ngss-evolutionary-timetree': { system: 'NGSS', tag: 'NGSS.MS-LS4-2', simKey: 'organismid', mustMention: /divergence|clade/i },
      'iste-ai-claim-verification': { system: 'ISTE', tag: 'ISTE.1.3.b', simKey: 'llm_literacy', mustMention: /primary source|citation/i },
      'ngss-microbiology-antibiotics': { system: 'NGSS', tag: 'NGSS.MS-LS4-4', simKey: 'microbiology', mustMention: /zone of inhibition|control/i },
    };

    for (const id of NEW_SHEET_IDS) {
      const s = sheetsMod.getSheetById(id);
      const want = expectedMeta[id];
      expect(s, `sheet ${id}`).toBeTruthy();
      expect(s.standardSystem).toBe(want.system);
      expect(s.standardTag).toBe(want.tag);
      expect(s.simKey).toBe(want.simKey);
      expect(fs.existsSync(path.join(ROOT, s.simFile)), `${id} simFile ${s.simFile} exists`).toBe(true);
      expect(s.vocabDefinitions.length).toBeGreaterThanOrEqual(4);
      expect(s.vocabDefinitions.length).toBeLessThanOrEqual(6);
      expect(s.assessment.length).toBe(5);

      // Printable strict-CSP (script-src 'none'), zero-PII, PRM/FC/FV, zero timetree.org
      const paperHtml = sheetsMod.buildPrintableExplorationSheetHtml(id, { includeKey: true });
      expect(paperHtml).toContain("script-src 'none'");
      expect(paperHtml).toContain("connect-src 'none'");
      expect(paperHtml).not.toMatch(/<script\b/i);
      expect(paperHtml).toContain('Code Name:');
      expect(paperHtml).not.toMatch(/student\s+email|real\s+name\s*:/i);
      expect(paperHtml).toContain('@media (prefers-reduced-motion: reduce)');
      expect(paperHtml).toContain('@media (forced-colors: active)');
      expect(paperHtml).toContain(':focus-visible');
      expect(paperHtml).toContain('table-layout:fixed');
      expect(paperHtml).toContain('overflow-wrap:anywhere');
      expect(paperHtml.toLowerCase()).not.toContain('timetree.org');
      expect(paperHtml).toMatch(want.mustMention);

      // Interactive offline HTML: SHA-256 CSP closure, zero-PII, PRM/FC/FV, zero timetree.org
      const interHtml = sheetsMod.buildInteractiveExplorationSheetHtml(id, { verifyCore });
      expect(interHtml).toContain("default-src 'none'");
      expect(interHtml).toContain("connect-src 'none'");
      expect(interHtml).toContain("object-src 'none'");
      expect(interHtml).toContain('never type your real name');
      expect(interHtml).toContain('@media (prefers-reduced-motion: reduce)');
      expect(interHtml).toContain('@media (forced-colors: active)');
      expect(interHtml).toContain(':focus-visible');
      expect(interHtml.toLowerCase()).not.toContain('timetree.org');

      const rep = verifyCore.verifyPacket(interHtml);
      expect(rep.ok, `${id} verify ok`).toBe(true);
      expect(rep.result, `${id} verify closed`).toBe('closed');
      expect(rep.counts.look, `${id} look=0`).toBe(0);
      expect(rep.counts.notExpected, `${id} notExpected=0`).toBe(0);
      expect(rep.script.verdict, `${id} script agree`).toBe('agree');

      // Live JSDOM interactive assessment & standard-tagged CSV export
      const app = bootInteractiveSheet(interHtml);
      app.doc.getElementById('ex-code').value = 'Spruce9';
      s.assessment.forEach((q, idx) => {
        const radios = [...app.doc.querySelectorAll(`input[name="q_${idx}"]`)];
        const match = radios.find((r) => r.value === q.choices[q.a]);
        expect(match, `${id} q${idx} radio`).toBeTruthy();
        match.checked = true;
      });
      app.doc.getElementById('ex-check').click();
      expect(app.doc.getElementById('ex-status').textContent).toContain('5 of 5 correct (100%)');
      app.doc.getElementById('ex-save').click();
      const csv = await app.lastCsv();
      expect(csv && csv.text).toContain(`std:${want.tag}`);
      const parsed = await reader.read(csv.text, { name: csv.name });
      expect(parsed.ok, `${id} csv parsed`).toBe(true);
      expect(parsed.sessions[0].items.every((it) => it.correct && it.supports.includes(`std:${want.tag}`))).toBe(true);
      expect(app.errors, `${id} zero runtime errors`).toEqual([]);
      app.dom.window.close();
    }
  });

  it('4. enforces static hygiene (zero British/promise words, sinks, unauthorized URLs) and preserves 3-copy SHA-256 mirror parity (root, public, build) for both owned builders', () => {
    const builderSrc = fs.readFileSync(path.join(ROOT, 'packet_stem_lab_builder.js'), 'utf8');
    const british = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    const promise = /\b(safe|secure|guarantee|certif\w*|compliant|tamper-proof|trusted|bulletproof)\b/i;
    const sinks = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
    const allowedUrls = new Set([
      'https://alloflow.dev/circuit',
      'https://alloflow.dev/data-lab',
      'https://alloflow.dev/geometry-world',
      'https://alloflow.dev/machine-lab',
    ]);
    expect(builderSrc).not.toMatch(british);
    expect(builderSrc).not.toMatch(promise);
    expect(builderSrc).not.toMatch(sinks);
    for (const u of builderSrc.match(/https?:\/\/[^\s"'`<>)]+/gi) || []) {
      expect(allowedUrls.has(u), `unexpected URL ${u}`).toBe(true);
    }

    for (const rel of ['packet_stem_lab_builder.js', 'packets_stem_exploration_sheets.js']) {
      const rootFile = path.join(ROOT, rel);
      const pubFile = path.join(PUBLIC_ROOT, rel);
      const buildFile = path.join(BUILD_ROOT, rel);
      expect(fs.existsSync(rootFile), `root ${rel}`).toBe(true);
      expect(fs.existsSync(pubFile), `public ${rel}`).toBe(true);
      const h = sha256(rootFile);
      expect(sha256(pubFile), `${rel} matches public`).toBe(h);
      if (fs.existsSync(BUILD_ROOT)) {
        expect(fs.existsSync(buildFile), `build ${rel}`).toBe(true);
        expect(sha256(buildFile), `${rel} matches build`).toBe(h);
      }
      const appBuildFile = path.join(APP_BUILD_ROOT, rel);
      if (fs.existsSync(APP_BUILD_ROOT)) {
        expect(fs.existsSync(appBuildFile), `app-build ${rel}`).toBe(true);
        expect(sha256(appBuildFile), `${rel} matches app-build`).toBe(h);
      }
    }
  });
});
