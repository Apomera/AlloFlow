import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');
const rr = require('../packets_results_reader.js');
const fu = require('../packets_followup.js');
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');
const mathInstr = require('../packets_math_instruction.js');

const openedDoms = [];
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

// Wave 10 Deep Enhancements regression test suite (2026-12-25):
//   Closes Wave 6-9 signal loop: error_analysis_pass, hint_step_1..3, visual_check,
//   Parallel Form A -> Form B Growth deltas, live UI + Brief .docx, and 1-click Printable Student Math Summary.
describe('Wave 10. Secondary Math Signal Loop, Form A->B Growth & Printable Student Math Summary (@results-class)', () => {
  function readDocxXml(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const s = text.indexOf('<w:document');
    const e = text.indexOf('</w:document>');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    return text.slice(s, e + '</w:document>'.length);
  }

  async function buildSecondarySessionCsv({ sid, learner, form, started, activity, items }) {
    const header = rr.COLUMNS.join(',');
    const rows = items.map((it, idx) => [
      'alloflow-packet-result/1', sid, 'math-sec-' + form.toLowerCase(), '1', form, 'practice', learner,
      started, started, '240', String(idx + 1), 'ms_alg_u5_' + (idx + 1), activity, 'Linear Equations (' + form + ')',
      '1', it.word, it.target, it.resp, it.ok ? '1' : '0', it.ok ? '1' : '0', it.ok ? '1' : '2', '4200', it.supports || '', '',
    ].map(rr.csvCell).join(','));
    const okCount = items.filter((i) => i.ok).length;
    const csv = [
      header,
      ...rows,
      ['#summary', sid, 'title=Line-by-Line 1- & 2-Step Equation Solver (Form ' + form + ')', 'items_given=' + items.length, 'attempted=' + items.length, 'correct=' + okCount].map(rr.csvCell).join(','),
    ].join('\n');
    const parsed = await rr.read(csv, 'secondary-form-' + form.toLowerCase() + '.csv');
    expect(parsed.ok).toBe(true);
    return parsed.sessions[0];
  }

  it('registers Wave 6-9 support tokens, tracks Error Analysis, Hint Ladder & Form A->B growth in secondaryMathReport/groupSecondaryMathReport, and builds Printable Student Math Summary + Brief DOCX', async () => {
    const resJs = read('packets-results.js');
    const fuJs = read('packets_followup.js');
    expect(resJs).not.toContain('(?<=');
    expect(fuJs).not.toContain('(?<=');
    for (const tok of ['error_analysis_pass', 'hint_step_1', 'hint_step_2', 'hint_step_3', 'visual_check']) {
      expect(fuJs, 'followup ' + tok).toContain(tok);
      expect(resJs, 'results ' + tok).toContain(tok);
    }
    for (const hook of ['data-secondary-math-card', 'data-secondary-math-signals', 'data-secondary-math-print', 'data-group-secondary-math', 'data-group-sec-math-signals', 'buildStudentMathSummaryHtml']) {
      expect(resJs, 'results hook ' + hook).toContain(hook);
    }

    // Form A (33% -> 1/3) followed by Form B (100% -> 3/3) => +67% Form A -> Form B growth!
    const sessA = await buildSecondarySessionCsv({
      sid: 'w10-river7-a',
      learner: 'River7',
      form: 'A',
      started: '2026-12-10T09:00:00',
      activity: 'math_sec_algebra',
      items: [
        { word: '2x + 5 = 17', target: '6', resp: '11', ok: false, supports: 'diag_wrong_inverse;hint_step_1;hint_step_2' },
        { word: '3x - 4 = 11', target: '5', resp: '5', ok: true, supports: 'error_analysis_pass;hint_step_1' },
        { word: '4x + 2 = 18', target: '4', resp: '5', ok: false, supports: 'hint_step_3;step_down_rescue' },
      ],
    });
    const sessB = await buildSecondarySessionCsv({
      sid: 'w10-river7-b',
      learner: 'River7',
      form: 'B',
      started: '2026-12-20T09:00:00',
      activity: 'math_sec_algebra',
      items: [
        { word: '3x + 4 = 28', target: '8', resp: '8', ok: true, supports: 'error_analysis_pass;rescue_transfer_pass' },
        { word: '5x - 2 = 18', target: '4', resp: '4', ok: true, supports: 'visual_check' },
        { word: '2x + 7 = 19', target: '6', resp: '6', ok: true, supports: '' },
      ],
    });

    const secRep = rr.secondaryMathReport([sessA, sessB], 'River7');
    expect(secRep && secRep.hasData).toBe(true);
    expect(secRep.errorAnalysisPassed).toBe(2);
    expect(secRep.hintLadderCounts).toEqual({ step1: 2, step2: 1, step3: 1 });
    expect(secRep.formGrowth && secRep.formGrowth.hasGrowth).toBe(true);
    expect(secRep.formGrowth.overall.formAPct).toBe(33);
    expect(secRep.formGrowth.overall.formBPct).toBe(100);
    expect(secRep.formGrowth.overall.deltaPct).toBe(67);

    const added = rr.addUp([sessA, sessB]);
    const gSec = rr.groupSecondaryMathReport(added.learners);
    expect(gSec && gSec.hasData).toBe(true);
    expect(gSec.errorAnalysisPassed).toBe(2);
    expect(gSec.hintLadderCounts).toEqual({ step1: 2, step2: 1, step3: 1 });
    expect(gSec.formGrowth && gSec.formGrowth.studentsWithGrowth).toBe(1);
    expect(gSec.formGrowth.avgDeltaPct).toBe(67);

    // Boot packets-results.js in JSDOM to verify buildStudentMathSummaryHtml + Brief .docx
    const dom = new JSDOM(read('packets-results.html'), { url: 'https://local.test/packets-results.html', runScripts: 'dangerously' });
    openedDoms.push(dom.window);
    dom.window.AlloPacketResults = rr;
    dom.window.AlloPacketFollowup = fu;
    dom.window.AlloPacketDocx = docx;
    dom.window.AlloPacketZip = zipLib;
    dom.window.AlloPacketMathInstruction = mathInstr;
    dom.window.eval(resJs);

    const ui = dom.window.AlloPacketResultsUi;
    expect(typeof ui.buildStudentMathSummaryHtml).toBe('function');
    const summaryHtml = ui.buildStudentMathSummaryHtml(secRep, 'River7');
    expect(summaryHtml).toContain("script-src 'none'");
    expect(summaryHtml).toContain("connect-src 'none'");
    expect(summaryHtml).toContain('River7');
    expect(summaryHtml).toMatch(/Form A/i);
    expect(summaryHtml).toMatch(/Form B/i);
    expect(summaryHtml).toMatch(/\+67%|67/);
    const body = summaryHtml.slice(summaryHtml.indexOf('<body'));
    expect(body).not.toContain('!');
    expect(body).not.toMatch(/\blearner\b/i);
    expect(body).not.toMatch(/\b(?:grade\s*[6-9]|grade\s*1[0-2]|[6-9]th\s+grade)\b/i);

    const briefModel = ui.buildMathSmallGroupBriefDocxModel(null, gSec, null, added.learners);
    const briefDocx = docx.buildGeneralHandoutDocx(briefModel, { zip: zipLib, mathTypography: true, hideHeaderFields: true, answerKeyOn: false });
    const xml = readDocxXml(briefDocx.bytes);
    expect(new DOMParser().parseFromString(xml, 'application/xml').querySelector('parsererror')).toBeNull();
    expect(xml).toMatch(/Form A|Error Analysis|Hint/i);
  });
});
