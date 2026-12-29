import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const sheetsMod = require(path.join(ROOT, 'packets_stem_exploration_sheets.js'));
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const reader = require(path.join(ROOT, 'packets_results_reader.js'));
const siteBuild = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));

function bootInteractive(html) {
  const saved = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.local/ngss-sheet.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      let nextUrl = 1;
      const blobs = new Map();
      win.URL.createObjectURL = (blob) => {
        const u = 'blob:ngss-' + (nextUrl++);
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
    saved,
    async lastCsv() {
      const hit = saved.filter((s) => s.name.endsWith('.csv')).pop();
      return hit ? { name: hit.name, text: await hit.blob.text() } : null;
    },
  };
}

describe('Gizmos-style NGSS/CCSS Student Exploration Sheets (56 K-12 Labs) & 6 Maine STEM Cases', () => {
  it('provides 60 complete NGSS/CCSS/ISTE exploration sheets balanced across grades 3-12 and mapped to real stem_lab sims', () => {
    const all = sheetsMod.listSheets();
    // 2026-12-28 (Wave 25): 60 sheets (56 original + 4 flagship Main-STEAM-aligned NGSS/ISTE sheets).
    expect(all.length).toBe(60);
    expect(sheetsMod.listSheets({ gradeBand: '3-5' }).length).toBe(16);
    expect(sheetsMod.listSheets({ gradeBand: '6-8' }).length).toBe(22);
    expect(sheetsMod.listSheets({ gradeBand: '9-12' }).length).toBe(22);
    expect(sheetsMod.listSheets({ standardSystem: 'NGSS' }).length).toBe(47);
    expect(sheetsMod.listSheets({ standardSystem: 'CCSS' }).length).toBe(12);
    expect(sheetsMod.listSheets({ standardSystem: 'ISTE' }).length).toBe(1);
    expect(sheetsMod.listSheets({ domain: 'Mathematics' }).length).toBe(12);

    const ids = new Set();
    for (const s of all) {
      expect(ids.has(s.id), `duplicate id ${s.id}`).toBe(false);
      ids.add(s.id);
      if (s.standardSystem === 'NGSS') {
        expect(s.ngss, `${s.id} NGSS code`).toMatch(/^(?:[3-5]|MS|HS)-(?:PS|LS|ESS|ETS)\d-\d$/);
        expect(s.standardTag).toBe(`NGSS.${s.ngss}`);
      } else if (s.standardSystem === 'ISTE') {
        expect(s.iste, `${s.id} ISTE code`).toMatch(/^\d+\.\d+\.[a-z]$/);
        expect(s.standardTag).toBe(`ISTE.${s.iste}`);
      } else {
        expect(s.standardSystem).toBe('CCSS');
        expect(s.ccss.length).toBeGreaterThan(3);
        expect(s.standardTag).toBe(`CCSS.${s.ccss}`);
      }
      expect(fs.existsSync(path.join(ROOT, s.simFile)), `${s.id} simFile ${s.simFile} exists`).toBe(true);
      expect(s.vocabDefinitions.length, `${s.id} vocabDefinitions`).toBeGreaterThanOrEqual(4);
      expect(s.vocabDefinitions.length, `${s.id} vocabDefinitions <= 6`).toBeLessThanOrEqual(6);
      for (const v of s.vocabDefinitions) {
        expect(v.term.length).toBeGreaterThan(1);
        expect(v.def.length).toBeGreaterThan(12);
      }
      expect(s.vocabulary.length).toBe(s.vocabDefinitions.length);
      expect(s.priorKnowledge.length).toBeGreaterThanOrEqual(2);
      expect(s.warmUp && s.warmUp.setup.length).toBeGreaterThan(15);
      expect(s.warmUp && s.warmUp.prompts.length).toBeGreaterThanOrEqual(2);
      expect(s.activityA.tableHeaders.length).toBeGreaterThanOrEqual(3);
      expect(s.activityA.tableRows.length).toBeGreaterThanOrEqual(3);
      expect(s.activityA.analysis.length).toBeGreaterThanOrEqual(2);
      expect(s.activityB.tableHeaders.length).toBeGreaterThanOrEqual(3);
      expect(s.activityB.tableRows.length).toBeGreaterThanOrEqual(3);
      expect(s.activityB.analysis.length).toBeGreaterThanOrEqual(2);
      expect(s.cerPrompt.length).toBeGreaterThan(20);
      expect(s.teacherNotes.length).toBeGreaterThan(20);
      expect(s.assessment.length).toBe(5);
      for (const q of s.assessment) {
        expect(q.choices.length).toBe(4);
        expect(q.a).toBeGreaterThanOrEqual(0);
        expect(q.a).toBeLessThan(4);
        expect(q.exp.length).toBeGreaterThan(10);
      }
    }
  });

  it('provides 6 Maine/NGSS STEM Investigation Cases mapped to real stem_lab simulations with full inquiry scaffolding', () => {
    const cases = sheetsMod.listCases();
    expect(cases.length).toBe(6);

    const expectedTitles = [
      'Casco Bay Water Quality & Red Tide Investigator',
      'Maine Moose & Ecosystem Balance Analyst',
      'Hospital Antibiotic Resistance Lab',
      'Casco Bay Bridge Load & Structural Failure Engineer',
      'Portland Harbor Tidal & Ocean Acidification Specialist',
      'Acadia Storm & Atmospheric Pressure Forecaster',
    ];
    expect(cases.map((c) => c.title)).toEqual(expectedTitles);

    const ids = new Set();
    for (const c of cases) {
      expect(ids.has(c.id), `duplicate case id ${c.id}`).toBe(false);
      ids.add(c.id);
      expect(fs.existsSync(path.join(ROOT, c.simFile)), `${c.id} simFile ${c.simFile} exists`).toBe(true);
      expect(c.ngss).toMatch(/^(?:MS|HS)-(?:PS|LS|ESS|ETS)\d-\d$/);
      expect(c.role.length).toBeGreaterThan(5);
      expect(c.location.length).toBeGreaterThan(5);
      expect(c.briefing.headline.length).toBeGreaterThan(10);
      expect(c.briefing.missionObjective.length).toBeGreaterThan(20);
      expect(c.vocabDefinitions.length).toBeGreaterThanOrEqual(4);
      expect(c.evidenceLog.tableHeaders.length).toBeGreaterThanOrEqual(4);
      expect(c.evidenceLog.tableRows.length).toBeGreaterThanOrEqual(3);
      expect(c.evidenceLog.guidingQuestions.length).toBeGreaterThanOrEqual(2);
      expect(c.hypotheses.length).toBeGreaterThanOrEqual(2);
      expect(c.hypotheses.filter((h) => h.supported).length).toBe(1);
      expect(c.cerReport.evidenceChecklist.length).toBeGreaterThanOrEqual(3);
      expect(c.assessment.length).toBe(5);
      for (const q of c.assessment) {
        expect(q.choices.length).toBe(4);
        expect(q.a).toBeGreaterThanOrEqual(0);
        expect(q.a).toBeLessThan(4);
      }
    }
  });

  it('builds zero-script printable paper exploration sheets and printable STEM case packets with optional detached Teacher Keys', () => {
    const ngssPaper = sheetsMod.buildPrintableExplorationSheetHtml('ngss-circuit-series-parallel', { includeKey: true });
    expect(ngssPaper).toContain("script-src 'none'");
    expect(ngssPaper).toContain("connect-src 'none'");
    expect(ngssPaper).not.toMatch(/<script\b/i);
    expect(ngssPaper).toContain('NGSS 4-PS3-2');
    expect(ngssPaper).toContain('Vocabulary Sheet');
    expect(ngssPaper).toContain('Part 1: Prior Knowledge Questions');
    expect(ngssPaper).toContain('Part 2: Simulation Warm-Up');
    expect(ngssPaper).toContain('Claim–Evidence–Reasoning (CER) Synthesis:');
    expect(ngssPaper).toContain('Teacher Guide &amp; Answer Key');

    const studentOnly = sheetsMod.buildPrintableExplorationSheetHtml('ccss-fractions-equivalence', { includeKey: false });
    expect(studentOnly).toContain('CCSS 4.NF.A.1');
    expect(studentOnly).not.toContain('Teacher Guide &amp; Answer Key');

    const casePaper = sheetsMod.buildPrintableStemCaseHtml('case-casco-bay-red-tide', { includeKey: true });
    expect(casePaper).toContain("script-src 'none'");
    expect(casePaper).toContain("connect-src 'none'");
    expect(casePaper).not.toMatch(/<script\b/i);
    expect(casePaper).toContain('Marine Environmental Scientist');
    expect(casePaper).toContain('Hypothesis Testing Matrix');
    expect(casePaper).toContain('Guided CER Scientific Report');
    expect(casePaper).toContain('Teacher Rubric &amp; Answer Key');

    const caseStudentOnly = sheetsMod.buildPrintableStemCaseHtml('case-acadia-storm-pressure', { includeKey: false });
    expect(caseStudentOnly).toContain('Meteorologist');
    expect(caseStudentOnly).not.toContain('Teacher Rubric &amp; Answer Key');
  });

  it('verifies SHA-256 CSP closure (closed, look=0, notExpected=0, agree) across all 56 interactive sheets and all 6 interactive STEM cases', () => {
    for (const s of sheetsMod.listSheets()) {
      const html = sheetsMod.buildInteractiveExplorationSheetHtml(s.id, { verifyCore });
      const rep = verifyCore.verifyPacket(html);
      expect(rep.ok, `${s.id} verify ok`).toBe(true);
      expect(rep.result, `${s.id} verify closed`).toBe('closed');
      expect(rep.counts.look, `${s.id} look=0`).toBe(0);
      expect(rep.counts.notExpected, `${s.id} notExpected=0`).toBe(0);
      expect(rep.script.verdict, `${s.id} script agree`).toBe('agree');
    }
    for (const c of sheetsMod.listCases()) {
      const html = sheetsMod.buildInteractiveStemCaseHtml(c.id, { verifyCore });
      const rep = verifyCore.verifyPacket(html);
      expect(rep.ok, `${c.id} verify ok`).toBe(true);
      expect(rep.result, `${c.id} verify closed`).toBe('closed');
      expect(rep.counts.look, `${c.id} look=0`).toBe(0);
      expect(rep.counts.notExpected, `${c.id} notExpected=0`).toBe(0);
      expect(rep.script.verdict, `${c.id} script agree`).toBe('agree');
    }
  });

  it('auto-grades NGSS & CCSS interactive exploration sheets and exports standard-tagged CSV readable by packets_results_reader.js', async () => {
    for (const { id, expectedStd, codeName } of [
      { id: 'ngss-punnett-heredity', expectedStd: 'std:NGSS.MS-LS3-2', codeName: 'PineJay7' },
      { id: 'ccss-fractions-equivalence', expectedStd: 'std:CCSS.4.NF.A.1', codeName: 'MapleOwl4' },
    ]) {
      const sheet = sheetsMod.getSheetById(id);
      const html = sheetsMod.buildInteractiveExplorationSheetHtml(sheet.id, { verifyCore });
      const app = bootInteractive(html);
      expect(app.doc.body.textContent).toContain('Vocabulary Sheet');
      expect(app.doc.body.textContent).toContain('Part 2: Simulation Warm-Up');

      app.doc.getElementById('ex-code').value = codeName;
      sheet.assessment.forEach((q, idx) => {
        const targetChoice = idx === 4 ? q.choices[(q.a + 1) % 4] : q.choices[q.a];
        const radios = [...app.doc.querySelectorAll(`input[name="q_${idx}"]`)];
        const match = radios.find((r) => r.value === targetChoice);
        expect(match).toBeTruthy();
        match.checked = true;
      });
      app.doc.getElementById('ex-check').click();
      expect(app.doc.getElementById('ex-status').textContent).toContain('4 of 5 correct (80%)');

      app.doc.getElementById('ex-save').click();
      const csv = await app.lastCsv();
      expect(csv).toBeTruthy();
      expect(csv.text).toContain(expectedStd);

      const parsed = await reader.read(csv.text, { name: csv.name });
      expect(parsed.ok, `${id} read ok`).toBe(true);
      expect(parsed.sessions.length).toBe(1);
      expect(parsed.sessions[0].learner).toBe(codeName);
      expect(parsed.sessions[0].items.length).toBe(5);
      expect(parsed.sessions[0].items.every((it) => it.supports.includes(expectedStd))).toBe(true);

      const summary = reader.addUp(parsed.sessions);
      expect(summary.learners.length).toBe(1);
      if (typeof reader.buildClassResultsHeatmap === 'function') {
        const hm = reader.buildClassResultsHeatmap(parsed.sessions, { mode: 'standard' });
        expect(hm.hasData).toBe(true);
        expect(hm.columns.length).toBe(1);
        expect(hm.columns[0].id).toBe(expectedStd.replace(/^std:/, ''));
        expect(hm.rows[0].cells[0].pct).toBe(80);
        expect(hm.rows[0].cells[0].band).toBe('green');
      }
      app.dom.window.close();
    }
  });

  it('runs interactive STEM Case hypothesis testing, CER inputs, auto-graded mastery check, and std:NGSS CSV export', async () => {
    const sc = sheetsMod.getCaseById('case-casco-bay-red-tide');
    const html = sheetsMod.buildInteractiveStemCaseHtml(sc.id, { verifyCore });
    const app = bootInteractive(html);

    app.doc.getElementById('case-code').value = 'HarborSeal9';
    // Test refuted hypothesis first, then supported hypothesis
    const refuted = sc.hypotheses.find((h) => !h.supported);
    const supported = sc.hypotheses.find((h) => h.supported);
    app.doc.querySelector(`input[name="case_hyp"][value="${refuted.id}"]`).checked = true;
    app.doc.getElementById('case-hyp-check').click();
    expect(app.doc.getElementById('case-hyp-fb').textContent).toContain('Not Supported');

    app.doc.querySelector(`input[name="case_hyp"][value="${supported.id}"]`).checked = true;
    app.doc.getElementById('case-hyp-check').click();
    expect(app.doc.getElementById('case-hyp-fb').textContent).toContain('Evidence Match!');

    // Answer all 5 case mastery questions correctly
    sc.assessment.forEach((q, idx) => {
      const radios = [...app.doc.querySelectorAll(`input[name="cq_${idx}"]`)];
      const match = radios.find((r) => r.value === q.choices[q.a]);
      expect(match).toBeTruthy();
      match.checked = true;
    });
    app.doc.getElementById('case-check').click();
    expect(app.doc.getElementById('case-status').textContent).toContain('5 of 5 correct (100%)');

    app.doc.getElementById('case-save').click();
    const csv = await app.lastCsv();
    expect(csv).toBeTruthy();
    expect(csv.text).toContain('stem_case');
    expect(csv.text).toContain('std:NGSS.MS-LS2-4');

    const parsed = await reader.read(csv.text, { name: csv.name });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].learner).toBe('HarborSeal9');
    expect(parsed.sessions[0].items.length).toBe(5);
    expect(parsed.sessions[0].items.every((it) => it.correct && it.supports.includes('std:NGSS.MS-LS2-4'))).toBe(true);
    if (typeof reader.buildClassResultsHeatmap === 'function') {
      const hm = reader.buildClassResultsHeatmap(parsed.sessions, { mode: 'standard' });
      expect(hm.hasData).toBe(true);
      expect(hm.columns[0].id).toBe('NGSS.MS-LS2-4');
      expect(hm.rows[0].cells[0].pct).toBe(100);
      expect(hm.rows[0].cells[0].band).toBe('green');
    }
    app.dom.window.close();
  });

  it('wires accessible Exploration Sheets & STEM Investigation Cases tabs in packets-stem-lab.html and passes site plan drift', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-stem-lab.html'), 'utf8');
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const tablist = doc.getElementById('ex-library-tabs');
    expect(tablist && tablist.getAttribute('role')).toBe('tablist');
    const tabSheets = doc.getElementById('ex-tab-sheets');
    const tabCases = doc.getElementById('ex-tab-cases');
    expect(tabSheets && tabSheets.getAttribute('role')).toBe('tab');
    expect(tabCases && tabCases.getAttribute('role')).toBe('tab');
    expect(tabSheets.getAttribute('aria-controls')).toBe('ex-panel-sheets');
    expect(tabCases.getAttribute('aria-controls')).toBe('ex-panel-cases');
    expect(tabSheets.hasAttribute('aria-pressed')).toBe(false);
    expect(tabCases.hasAttribute('aria-pressed')).toBe(false);
    expect(doc.getElementById('ex-panel-sheets').getAttribute('role')).toBe('tabpanel');
    expect(doc.getElementById('ex-panel-cases').getAttribute('role')).toBe('tabpanel');
    expect(doc.getElementById('ex-panel-cases').hidden).toBe(true);

    const plan = siteBuild.plan();
    expect(plan.files.has('packets_stem_exploration_sheets.js')).toBe(true);
    expect(plan.files.has('packets-stem-lab.html')).toBe(true);
    expect(plan.files.has('packets-stem-lab.js')).toBe(true);

    // Boot maker page scripts in JSDOM to verify live keyboard tab switching & filtering
    const bootDom = new JSDOM(html, { url: 'https://packets.local/packets-stem-lab.html', runScripts: 'outside-only' });
    const win = bootDom.window;
    const bDoc = win.document;
    for (const s of [
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'word_sounds_take_home_loader.js',
      'packet_stem_lab_builder.js',
      'packets_stem_exploration_sheets.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packets-stem-lab.js',
    ]) {
      vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), bootDom.getInternalVMContext(), { filename: s });
    }
    bDoc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
    expect(bDoc.querySelectorAll('#ex-sheet-select option').length).toBe(60);
    expect(bDoc.querySelectorAll('#case-select option').length).toBe(6);
    expect(bDoc.querySelectorAll('#case-card-grid button[data-case-id]').length).toBe(6);

    // Keyboard ArrowRight switches from Exploration Sheets tab to STEM Investigation Cases tab
    bDoc.getElementById('ex-library-tabs').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(bDoc.getElementById('ex-tab-cases').getAttribute('aria-selected')).toBe('true');
    expect(bDoc.getElementById('ex-panel-cases').hidden).toBe(false);
    expect(bDoc.getElementById('ex-panel-sheets').hidden).toBe(true);

    // Home returns to Exploration Sheets tab
    bDoc.getElementById('ex-library-tabs').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(bDoc.getElementById('ex-tab-sheets').getAttribute('aria-selected')).toBe('true');
    expect(bDoc.getElementById('ex-panel-sheets').hidden).toBe(false);
    expect(bDoc.getElementById('ex-panel-cases').hidden).toBe(true);

    // Filter to Mathematics -> 12 CCSS sheets
    const domSel = bDoc.getElementById('ex-domain-filter');
    domSel.value = 'Mathematics';
    domSel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(bDoc.querySelectorAll('#ex-sheet-select option').length).toBe(12);
    bootDom.window.close();
  });

  it('keeps packets_stem_exploration_sheets.js, packets-stem-lab.html, and packets-stem-lab.js byte-identical with public mirrors', () => {
    for (const file of ['packets_stem_exploration_sheets.js', 'packets-stem-lab.html', 'packets-stem-lab.js']) {
      const rootBuf = fs.readFileSync(path.join(ROOT, file));
      const mirrorPath = path.join(ROOT, 'desktop', 'web-app', 'public', file);
      expect(fs.existsSync(mirrorPath), `${mirrorPath} exists`).toBe(true);
      expect(fs.readFileSync(mirrorPath).equals(rootBuf), `${file} mirror matches root`).toBe(true);
    }
  });
});
