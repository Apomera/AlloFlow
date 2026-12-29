import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const sheetsMod = require(path.join(ROOT, 'packets_stem_exploration_sheets.js'));
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const reader = require(path.join(ROOT, 'packets_results_reader.js'));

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

describe('Gizmos-style NGSS Student Exploration Sheets (28 K-12 STEM Labs)', () => {
  it('provides 28 complete NGSS-tagged exploration sheets mapped to real stem_lab simulation files', () => {
    const all = sheetsMod.listSheets();
    expect(all.length).toBe(28);
    expect(sheetsMod.listSheets({ gradeBand: '3-5' }).length).toBe(8);
    expect(sheetsMod.listSheets({ gradeBand: '6-8' }).length).toBe(10);
    expect(sheetsMod.listSheets({ gradeBand: '9-12' }).length).toBe(10);

    const ids = new Set();
    for (const s of all) {
      expect(ids.has(s.id), `duplicate id ${s.id}`).toBe(false);
      ids.add(s.id);
      expect(s.ngss).toMatch(/^(?:[3-5]|MS|HS)-(?:PS|LS|ESS|ETS)\d-\d$/);
      expect(fs.existsSync(path.join(ROOT, s.simFile)), `${s.id} simFile ${s.simFile} exists`).toBe(true);
      expect(s.vocabulary.length).toBeGreaterThanOrEqual(3);
      expect(s.priorKnowledge.length).toBeGreaterThanOrEqual(2);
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

  it('builds zero-script printable paper exploration sheets with optional detached Teacher Answer Key', () => {
    const withKey = sheetsMod.buildPrintableExplorationSheetHtml('ngss-circuit-series-parallel', { includeKey: true });
    expect(withKey).toContain("script-src 'none'");
    expect(withKey).toContain("connect-src 'none'");
    expect(withKey).not.toMatch(/<script\b/i);
    expect(withKey).toContain('NGSS 4-PS3-2');
    expect(withKey).toContain('Part 1: Prior Knowledge Questions');
    expect(withKey).toContain('Claim–Evidence–Reasoning (CER) Synthesis:');
    expect(withKey).toContain('Teacher Guide &amp; Answer Key');

    const studentOnly = sheetsMod.buildPrintableExplorationSheetHtml('ngss-circuit-series-parallel', { includeKey: false });
    expect(studentOnly).not.toContain('Teacher Guide &amp; Answer Key');
  });

  it('builds SHA-256 CSP-verified interactive sheets that auto-grade and export NGSS-tagged CSVs into Add up results & Infinite Campus CSV', async () => {
    const sampleIds = [
      'ngss-circuit-series-parallel',
      'ngss-punnett-heredity',
      'ngss-chem-balancing-stoich',
    ];
    for (const id of sampleIds) {
      const html = sheetsMod.buildInteractiveExplorationSheetHtml(id, { verifyCore });
      const rep = verifyCore.verifyPacket(html);
      expect(rep.ok, `${id} verify ok`).toBe(true);
      expect(rep.result, `${id} verify closed`).toBe('closed');
      expect(rep.counts.look, `${id} look=0`).toBe(0);
      expect(rep.counts.notExpected, `${id} notExpected=0`).toBe(0);
      expect(rep.script.verdict, `${id} script agree`).toBe('agree');
    }

    const sheet = sheetsMod.getSheetById('ngss-punnett-heredity');
    const html = sheetsMod.buildInteractiveExplorationSheetHtml(sheet.id, { verifyCore });
    const app = bootInteractive(html);
    app.doc.getElementById('ex-code').value = 'PineJay7';
    // Answer 4 correct and 1 incorrect to test item analysis + mastery band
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
    expect(csv.text).toContain('std:NGSS.MS-LS3-2');

    const parsed = reader.readCsv(csv.text, csv.name);
    expect(parsed.ok).toBe(true);
    const analysis = reader.quizItemAnalysisReport(parsed.sessions);
    expect(analysis.hasData).toBe(true);
    expect(analysis.byStandard.length).toBe(1);
    expect(analysis.byStandard[0].standard).toBe('NGSS.MS-LS3-2');
    expect(analysis.byStandard[0].masteryPct).toBe(80);
    expect(analysis.byStandard[0].masteryBand).toBe('Mastery');

    const icCsv = reader.infiniteCampusGradebookCsv(parsed.sessions, { assignmentName: sheet.title });
    expect(icCsv).toContain('"PineJay7"');
    expect(icCsv).toContain('"80%"');
    expect(icCsv).toContain('"STD NGSS.MS-LS3-2 (%)"');
    app.dom.window.close();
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
