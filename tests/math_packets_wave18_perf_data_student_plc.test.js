// @vitest-environment jsdom
// Comprehensive regression suite for Wave 18 (18A #77, 18B #76, 18C #75):
// - Wave 18A: HS Equivalence Engine (point, solution_set, compound_inequality, scientific, not_scientific_notation),
//   Connected 3-Part Performance Tasks (carry-through consistency + partial credit 0/3-3/3), and
//   K-5 Contextual Word-Problem Transfer + 2-Step Strategy Hint Ladder.
// - Wave 18B: Live CRA Studio #12 (Data, Statistics & Probability), 23 Visual Math Routines (3 new 6-12 routines +
//   studio links), Studio Hub (12 studios / 50 skills), and Pathway Step 19 -> packets-data-teach.html.
// - Wave 18C: Student-facing Calm Math Growth & Resolved Celebrations (packets-my-progress), Class PLC Math Heatmap +
//   .docx, 5-Day Tiered Math CRA Rotation Planner + .docx, Studio #12 routing across MI/Reader/Triage/LessonBlock/SiteBuilder.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const rawLoader = require('../word_sounds_take_home_loader.js');
const Loader = (rawLoader && typeof rawLoader.buildHtml === 'function')
  ? rawLoader
  : (typeof window !== 'undefined' && window.AlloWordSoundsTakeHome) || globalThis.AlloWordSoundsTakeHome;

const MR = require('../packets_math_render.js');
const MS = require('../packet_math_secondary_builder.js');
const MSPage = require('../packets-math-secondary.js');
const MP = require('../packet_math_practice_builder.js');
const VerifyCore = require('../packets_verify_core.js');
const Zip = require('../packets_zip.js');
const Docx = require('../packets_docx.js');
const SB = require('../packets_station_bilingual.js');
const DT = require('../packets_data_teach_studio.js');
const Routines = require('../packets_math_routines.js');
const StudioHub = require('../packets-math-studio.js');
const MI = require('../packets_math_instruction.js');
const RR = require('../packets_results_reader.js');
const RMU = require('../packets_results_math_ui.js');
const WP = require('../packets_week_planner.js');
const Triage = require('../packets_di_triage.js');
const LessonBlock = require('../packets_lesson_block.js');
const MyProgress = require('../packets-my-progress.js');
const SiteBuilder = require('../dev-tools/build_packets_site.cjs');

const openedDoms = [];
afterEach(async () => {
  if (openedDoms.length) await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

function assertVerifyClosed(html) {
  const v = VerifyCore.verifyPacket(html);
  expect(v.result).toBe('closed');
  expect(v.counts && v.counts.notExpected).toBe(0);
  expect(v.counts && v.counts.look).toBe(0);
  return v;
}

function startOfflinePacket(doc) {
  const nameInp = doc.getElementById('learner-name');
  if (nameInp) nameInp.value = 'RiverFox';
  const startBtn = Array.from(doc.querySelectorAll('button')).find((b) => b.textContent.trim() === 'Start');
  expect(startBtn).toBeTruthy();
  startBtn.click();
}

function makeElHelper(doc) {
  return (tag, props, kids) => {
    const n = doc.createElement(tag);
    if (props) {
      Object.keys(props).forEach((k) => {
        if (k === 'text') n.textContent = props[k];
        else if (k === 'on') Object.keys(props[k]).forEach((ev) => n.addEventListener(ev, props[k][ev]));
        else if (k === 'hidden') n.hidden = true;
        else n.setAttribute(k, props[k]);
      });
    }
    (kids || []).forEach((c) => n.appendChild(c));
    return n;
  };
}

// =============================================================================
// 1. Wave 18A (#77): HS Equivalence Engine, 3-Part Performance Tasks & K-5 Stories/Hints
// =============================================================================
describe('Wave 18 — 1. Wave 18A: HS Equivalence Engine, 3-Part Performance Tasks & K-5 Stories/Strategy Hints (#77)', () => {
  it('packets_math_render.js grades point, solution_set, compound_inequality, scientific, auto, not_scientific_notation form mismatch & compact embedSource', () => {
    expect(MR.areEquivalent('(3, -2)', '( 3 , -2 )', 'point')).toBe(true);
    expect(MR.areEquivalent('3, -2', '(3, -2)', 'point')).toBe(true);
    expect(MR.areEquivalent('x = 3, y = -2', '(3, -2)', 'point')).toBe(true);
    expect(MR.areEquivalent('x=3 and y=-2', '(3, -2)', 'point')).toBe(true);
    expect(MR.areEquivalent('(3, -2)', '(-2, 3)', 'point')).toBe(false);
    expect(MR.areEquivalent('x = 8, y = 4', '(8, 4)', 'auto')).toBe(true);

    expect(MR.areEquivalent('x = -2, 7', '{-2, 7}', 'solution_set')).toBe(true);
    expect(MR.areEquivalent('7, -2', '{-2, 7}', 'solution_set')).toBe(true);
    expect(MR.areEquivalent('x = 7 or x = -2', '{-2, 7}', 'solution_set')).toBe(true);
    expect(MR.areEquivalent('-2 or 7', 'x = -2, 7', 'solution_set')).toBe(true);
    expect(MR.areEquivalent('{-2, 5}', '{-2, 7}', 'solution_set')).toBe(false);
    expect(MR.areEquivalent('x = 7 or x = -2', '{-2, 7}', 'auto')).toBe(true);

    expect(MR.areEquivalent('(-3, 5]', '-3 < x <= 5', 'compound_inequality')).toBe(true);
    expect(MR.areEquivalent('5 >= x > -3', '-3 < x <= 5', 'compound_inequality')).toBe(true);
    expect(MR.areEquivalent('-3 < x and x <= 5', '(-3, 5]', 'compound_inequality')).toBe(true);
    expect(MR.areEquivalent('[-3, 5]', '-3 < x <= 5', 'compound_inequality')).toBe(false);
    expect(MR.areEquivalent('[48, 52]', '48 <= x <= 52', 'compound_inequality')).toBe(true);
    expect(MR.areEquivalent('(-3, 5]', '-3 < x <= 5', 'auto')).toBe(true);

    expect(MR.areEquivalent('3.2 \u00d7 10^5', '3.2e5', 'scientific')).toBe(true);
    expect(MR.areEquivalent('3.2 * 10^5', '3.2 \u00d7 10^5', 'scientific')).toBe(true);
    expect(MR.areEquivalent('3.2 x 10^5', '3.2e5', 'scientific')).toBe(true);
    expect(MR.areEquivalent('4.5e-4', '4.5 \u00d7 10^-4', 'scientific')).toBe(true);
    expect(MR.areEquivalent('320000', '3.2 \u00d7 10^5', 'scientific')).toBe(false);
    expect(MR.areEquivalent('32 \u00d7 10^4', '3.2 \u00d7 10^5', 'scientific')).toBe(false);
    expect(MR.areEquivalent('320000', '3.2 \u00d7 10^5', 'auto')).toBe(true);

    const sciMismatch = MR.checkAnswerFormMismatch('320000', '3.2 \u00d7 10^5', 'Write 320,000 in scientific notation.');
    expect(sciMismatch && sciMismatch.mismatch).toBe(true);
    expect(sciMismatch.code).toBe('not_scientific_notation');
    expect(MR.checkAnswerFormMismatch('3.2e5', '3.2 \u00d7 10^5', 'Write 320,000 in scientific notation.')).toBeNull();

    const compact = MR.embedSource({ compact: true, lang: 'en' });
    expect(compact).toContain('compound_inequality');
    expect(compact).toContain('solution_set');
    expect(compact).toContain('not_scientific_notation');
  });

  it('Secondary Math ships 7 connected 3-Part Performance Tasks (opt-in default OFF), carry-through consistency, partial credit 0/3-3/3, #ms-include-perf-task toggle & VerifyCore closed 0/0', () => {
    ['rational', 'algebra', 'geometry', 'exp_log', 'systems', 'quadratics', 'normal_data'].forEach((k) => {
      expect(MS.PERFORMANCE_TASKS[k] && MS.PERFORMANCE_TASKS[k].parts.length).toBe(3);
    });

    // Default OFF preserves 3 items
    const defLes = MS.buildLesson({ unitId: 'ms_alg_u9', mode: 'practice' });
    expect(defLes.blocks[0].items.length).toBe(3);
    expect(defLes.blocks[0].items[0].answerKind).toBe('point');

    // Opt-in ON appends 4th performance_task item (Practice + Check both VerifyCore closed 0/0)
    const perfBuilt = MS.buildHtml({ unitId: 'ms_alg_u5', mode: 'practice', includePerformanceTask: true, loader: Loader, mathRender: MR });
    expect(perfBuilt.lesson.blocks[0].items.length).toBe(4);
    expect(perfBuilt.lesson.blocks[0].items[3].kind).toBe('performance_task');
    assertVerifyClosed(perfBuilt.html);

    const perfCheck = MS.buildHtml({ unitId: 'ms_alg_u9', mode: 'probe', includePerformanceTask: true, loader: Loader, mathRender: MR });
    assertVerifyClosed(perfCheck.html);

    // Live JSDOM: carry-through consistency + partial credit 0/3 -> 2/3 -> 3/3 + support tokens
    const singlePerfLes = MS.buildLesson({ unitId: 'ms_alg_u5', mode: 'practice', includePerformanceTask: true });
    singlePerfLes.blocks[0].items = [singlePerfLes.blocks[0].items[3]];
    const singleHtml = MS.buildHtml({ lesson: singlePerfLes, loader: Loader, mathRender: MR }).html;
    assertVerifyClosed(singleHtml);

    const pDom = new JSDOM(singleHtml, { runScripts: 'dangerously', url: 'http://localhost/' });
    openedDoms.push(pDom.window);
    const pDoc = pDom.window.document;
    startOfflinePacket(pDoc);

    const perfRoot = pDoc.querySelector('[data-ms-perf-task="1"]');
    expect(perfRoot).toBeTruthy();
    const inpA = perfRoot.querySelector('[data-perf-input="a"]');
    const inpB = perfRoot.querySelector('[data-perf-input="b"]');
    const inpC = perfRoot.querySelector('[data-perf-input="c"]');
    const subBtn = perfRoot.querySelector('[data-perf-submit="1"]');
    const scoreP = perfRoot.querySelector('[data-perf-score]');
    const carryP = perfRoot.querySelector('[data-perf-carry="1"]');

    // Wrong Part A (4 instead of 3) with consistent B & C -> 0/3 + carry-through banner
    inpA.value = '4';
    inpB.value = 'y = 4x + 5';
    inpC.value = '29';
    subBtn.click();
    expect(scoreP.getAttribute('data-perf-score')).toBe('0/3');
    expect(carryP.hidden).toBe(false);
    expect(carryP.textContent).toMatch(/follows? your Part A value/i);

    // Fix Part A & Part B, wrong Part C -> partial credit 2/3
    inpA.value = '3';
    inpB.value = 'y = 3x + 5';
    inpC.value = '99';
    subBtn.click();
    expect(scoreP.getAttribute('data-perf-score')).toBe('2/3');
    expect(carryP.hidden).toBe(true);

    // Fix Part C -> 3/3 mastered
    inpC.value = '23';
    subBtn.click();
    expect(scoreP.getAttribute('data-perf-score')).toBe('3/3');
    expect(subBtn.disabled).toBe(true);

    // Verify support tokens directly via adapter render
    const supTokens = [];
    const host = pDoc.createElement('div');
    pDoc.body.appendChild(host);
    MS.ADAPTERS.math_sec_algebra.render(singlePerfLes.blocks[0].items[0], {
      el: makeElHelper(pDoc), root: host, lesson: singlePerfLes, isDone: () => false,
      support: (tok) => supTokens.push(tok), answer: () => 'retry',
    });
    host.querySelector('[data-perf-input="a"]').value = '4';
    host.querySelector('[data-perf-input="b"]').value = 'y = 4x + 5';
    host.querySelector('[data-perf-input="c"]').value = '29';
    host.querySelector('[data-perf-submit="1"]').click();
    expect(supTokens).toContain('perf_carry_consistent');
    host.querySelector('[data-perf-input="a"]').value = '3';
    host.querySelector('[data-perf-input="b"]').value = 'y = 3x + 5';
    host.querySelector('[data-perf-input="c"]').value = '23';
    host.querySelector('[data-perf-submit="1"]').click();
    expect(supTokens).toEqual(expect.arrayContaining(['perf_part_a_ok', 'perf_part_b_ok', 'perf_part_c_ok']));

    // Capstone Performance Tasks exercise scientific, point, solution_set, compound_inequality
    [
      ['ms_rat_u11', '2', '250 * 2^x', '4e3'],
      ['ms_alg_u9', '10', 'x = 10, y = 4', '38'],
      ['ms_alg_u10', '7', 'x = 7 or x = -2', '36'],
      ['ms_geo_u11', '2', '[48, 52]', '54'],
    ].forEach(([uid, a, b, c]) => {
      const les = MS.buildLesson({ unitId: uid, mode: 'practice', includePerformanceTask: true });
      les.blocks[0].items = [les.blocks[0].items[3]];
      const html = MS.buildHtml({ lesson: les, loader: Loader, mathRender: MR }).html;
      assertVerifyClosed(html);
      const d = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
      openedDoms.push(d.window);
      startOfflinePacket(d.window.document);
      const r = d.window.document.querySelector('[data-ms-perf-task="1"]');
      r.querySelector('[data-perf-input="a"]').value = a;
      r.querySelector('[data-perf-input="b"]').value = b;
      r.querySelector('[data-perf-input="c"]').value = c;
      r.querySelector('[data-perf-submit="1"]').click();
      expect(r.querySelector('[data-perf-score]').getAttribute('data-perf-score')).toBe('3/3');
    });

    // Maker HTML & controller toggle #ms-include-perf-task + #file-count=eighteen + zero inline styles
    const secHtml = read('packets-math-secondary.html');
    expect(secHtml).toContain('<span id="file-count">eighteen</span>');
    expect(secHtml).toContain('id="ms-include-perf-task"');
    expect(secHtml).not.toMatch(/\sstyle\s*=/i);

    const secDom = new JSDOM(secHtml, { url: 'http://localhost/packets-math-secondary.html' });
    openedDoms.push(secDom.window);
    secDom.window.AlloPacketMathSecondary = MS;
    secDom.window.AlloWordSoundsTakeHome = Loader;
    secDom.window.AlloPacketMathRender = MR;
    secDom.window.AlloPacketZip = Zip;
    secDom.window.AlloPacketDocx = Docx;
    const ctrl = MSPage.initPage(secDom.window.document, secDom.window);
    expect(ctrl.buildSelectedUnit().itemCount).toBe(3);
    secDom.window.document.getElementById('ms-include-perf-task').checked = true;
    expect(ctrl.buildSelectedUnit().itemCount).toBe(4);
  });

  it('K-5 Practice builds contextual word problems (+/-/x/div) & 2-step strategy hints, renders opt-in Practice cards (VerifyCore closed 0/0), stays OFF by default & in Check mode, and wires Maker checkboxes', () => {
    [
      [{ a: 7, b: 8, op: 'mul' }, '(5 \u00d7 8) + (2 \u00d7 8)'],
      [{ a: 8, b: 5, op: 'add' }, 'Make 10'],
      [{ a: 13, b: 5, op: 'sub' }, 'Friendly ten'],
      [{ a: 56, b: 8, op: 'div' }, '8 \u00d7 5 = 40'],
    ].forEach(([fact, expectedHint]) => {
      const story = MP.buildContextualWordProblem(fact, 'w18');
      expect(story.length).toBeGreaterThan(25);
      expect(story).toContain(String(fact.a));
      expect(story).toContain(String(fact.b));
      const steps = MP.buildStrategyHintSteps(fact);
      expect(steps.length).toBe(2);
      expect(steps.join(' ')).toContain(expectedHint);
    });

    // Default OFF omits stories & hints
    const defLes = MP.lessonFromMathPractice({ loader: Loader, mode: 'ccc', facts: '7 x 8, 8 + 5, 13 - 5, 56 / 8' });
    expect(defLes.blocks[0].items.every((it) => !it.wordStory && !it.strategyHints)).toBe(true);
    const defPkt = MP.buildMathPracticePacket({ lesson: defLes, loader: Loader });
    assertVerifyClosed(defPkt.html);
    expect(defPkt.html).not.toContain('data-mp-word-story');
    expect(defPkt.html).not.toContain('data-mp-strategy-hint');

    // Probe/Check mode never attaches stories or strategy hints
    const probeLes = MP.lessonFromMathPractice({
      loader: Loader, mode: 'ccc', facts: '7 x 8, 8 + 5', includeWordProblems: true, includeStrategyHints: true,
    });
    expect(probeLes.blocks[0].items[0].wordStory).toBeTruthy();
    const forcedProbe = Object.assign({}, probeLes, { mode: 'probe' });
    expect(() => MP.buildMathPracticePacket({ lesson: forcedProbe, loader: Loader })).toThrow();

    // Opt-in ON renders [data-mp-word-story="1"] & [data-mp-strategy-hint="1"] in live JSDOM (CCC + Rehearsal)
    const onPkt = MP.buildMathPracticePacket({ lesson: probeLes, loader: Loader, includeWordProblems: true, includeStrategyHints: true });
    assertVerifyClosed(onPkt.html);
    const mpDom = new JSDOM(onPkt.html, { runScripts: 'dangerously', url: 'http://localhost/' });
    openedDoms.push(mpDom.window);
    startOfflinePacket(mpDom.window.document);
    expect(mpDom.window.document.querySelector('[data-mp-word-story="1"]').textContent.length).toBeGreaterThan(20);
    expect(mpDom.window.document.querySelectorAll('[data-mp-strategy-hint="1"] li').length).toBe(2);

    const rehLes = MP.lessonFromMathPractice({
      loader: Loader, mode: 'rehearsal', factSet: 'mul-7', includeWordProblems: true, includeStrategyHints: true,
    });
    assertVerifyClosed(MP.buildMathPracticePacket({ lesson: rehLes, loader: Loader }).html);

    // Maker HTML & UI checkboxes + Printable worksheet story opt-in
    const mpHtml = read('packets-math-practice.html');
    expect(mpHtml).toContain('<span id="file-count">twenty</span>');
    expect(mpHtml).toContain('id="f-word-problems"');
    expect(mpHtml).toContain('id="f-strategy-hints"');
    expect(mpHtml).not.toMatch(/\sstyle\s*=/i);

    const makerDom = new JSDOM(mpHtml, { url: 'http://localhost/packets-math-practice.html', runScripts: 'outside-only' });
    openedDoms.push(makerDom.window);
    expect(1 + makerDom.window.document.head.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="icon"]').length).toBe(20);
    makerDom.window.AlloWordSoundsTakeHome = Loader;
    makerDom.window.AlloPacketMathPractice = MP;
    makerDom.window.AlloPacketZip = Zip;
    makerDom.window.AlloPacketDocx = Docx;
    makerDom.window.eval(read('packets-math-practice.js'));
    expect(makerDom.window.document.getElementById('f-word-problems').checked).toBe(false);
    expect(makerDom.window.document.getElementById('f-strategy-hints').checked).toBe(false);
    const wsOn = makerDom.window.AlloMathWorksheet.buildMathWorksheetHtml({
      title: 'Word Stories', facts: [{ a: 7, b: 8, op: 'mul', word: '7 \u00d7 8', answer: '56' }], scaffolded: true, includeWordProblems: true,
    });
    const wsOff = makerDom.window.AlloMathWorksheet.buildMathWorksheetHtml({
      title: 'Plain Facts', facts: [{ a: 7, b: 8, op: 'mul', word: '7 \u00d7 8', answer: '56' }], scaffolded: true,
    });
    expect(wsOn).toContain('data-mp-word-story="1"');
    expect(wsOff).not.toContain('data-mp-word-story="1"');
  });
});

// =============================================================================
// 2. Wave 18B (#76): Data/Stats/Prob CRA Studio #12, 23 Visual Math Routines & Hub/Pathway
// =============================================================================
describe('Wave 18 — 2. Wave 18B: Data/Stats/Prob CRA Studio #12, 23 Visual Math Routines & Hub/Pathway (#76)', () => {
  it('Data Studio enforces strict CSP & zero inline styles, parses all 5 forms, wires clickable dots & 4 interactive SVG toggles, canonical DIAG_CODES & VerifyCore-closed Exit Check', () => {
    const dtHtml = read('packets-data-teach.html');
    const dtCss = read('packets-data-teach.css');
    const dtSrc = read('packets_data_teach_studio.js');
    expect(dtHtml).toContain("connect-src 'none'");
    expect(dtHtml).toContain("style-src 'self'");
    expect(dtHtml).not.toMatch(/\sstyle\s*=\s*"/i);
    expect(dtCss.length).toBeGreaterThan(80);
    expect(dtSrc).toMatch(/twoStateCheck\s*:\s*true/);
    expect(DT.DIAG_CODES).toEqual(expect.arrayContaining(['diag_median_unsorted', 'diag_data_measure', 'diag_wrong_operation']));

    // All 5 parse forms: dot (data:), box:, mean:, prob:, twoway:
    const parsed = DT.parseDataLines([
      'data: 9, 4, 14, 6, 7',
      'box: 2, 4, 6, 8, 12, 14, 18',
      'mean: 3, 5, 7, 9',
      'prob: 3 red, 5 blue, 2 green',
      'twoway: 12, 8 ; 6, 14',
    ].join('\n'));
    expect(parsed.length).toBe(5);
    expect(parsed.map((p) => p.kind)).toEqual(['dot', 'box', 'mean', 'prob', 'twoway']);

    // Pure-DOM SVG checks: clickable [data-dt-dot] and all 4 toggle actions
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom.window);
    const doc = dom.window.document;
    const dotSvg = DT.buildDataVisualSvg(doc, parsed[0], { interactive: true });
    expect(dotSvg.querySelectorAll('[data-dt-dot]').length).toBeGreaterThanOrEqual(5);
    const actions = Array.from(dotSvg.querySelectorAll('[data-dt-action]')).map((el) => el.getAttribute('data-dt-action'));
    expect(actions).toEqual(expect.arrayContaining(['toggle-sort', 'toggle-mean', 'toggle-iqr', 'toggle-outlier']));

    // Sealed Exit Check passes VerifyCore closed 0/0
    const exitHtml = DT.buildDataExitCheckHtml(parsed, { title: 'Data & Stats Exit Check', mathRender: MR, stationBilingual: SB });
    assertVerifyClosed(exitHtml);
  });

  it('Visual Math Routines ships 23 routines (3 new 6-12 routines + studioHref/studioLabel on all 23 + VerifyCore closed 0/0), Studio Hub lists 12 studios / 50 skills & Pathway Step 19 routes to Data Studio', () => {
    expect(Routines.routines.length).toBe(23);
    const byId = Object.fromEntries(Routines.routines.map((r) => [r.id, r]));
    expect(byId['linear-systems-intersect'].studioHref).toBe('packets-coord-teach.html');
    expect(byId['quadratic-area-factor'].studioHref).toBe('packets-area-model-teach.html');
    expect(byId['data-center-outlier'].studioHref).toBe('packets-data-teach.html');
    Routines.routines.forEach((r) => {
      expect(r.studioHref).toBeTruthy();
      expect(r.studioLabel).toBeTruthy();
    });
    expect(typeof Routines.studioForRoutine).toBe('function');
    expect(Routines.studioForRoutine('data-center-outlier').href).toBe('packets-data-teach.html');

    // Compile offline studentFile for each of the 3 new 6-12 routines via packets-math-routines.js -> VerifyCore closed 0/0
    const rootReq = createRequire(path.resolve('packets-math-routines.js'));
    const rMod = { exports: {} };
    vm.runInNewContext(read('packets-math-routines.js'), {
      module: rMod, exports: rMod.exports, require: rootReq, console,
      setTimeout, clearTimeout, TextEncoder, TextDecoder, URL, Uint8Array,
    }, { filename: 'packets-math-routines.js' });
    const mrApi = rMod.exports;
    ['linear-systems-intersect', 'quadratic-area-factor', 'data-center-outlier'].forEach((rid) => {
      const fresh = Routines.generateFreshPractice(rid, 'w18');
      expect(fresh && fresh.items && fresh.items.length).toBeGreaterThanOrEqual(3);
      const stuHtml = mrApi.studentFile(rid, 'main');
      assertVerifyClosed(stuHtml);
    });

    // Studio Hub: 12 live CRA studios, 50 skills, includes packets-data-teach.html
    expect(StudioHub.LIVE_TEACH_STUDIOS.length).toBe(12);
    expect(StudioHub.SKILL_CATALOG.length).toBe(50);
    expect(StudioHub.LIVE_TEACH_STUDIOS.some((s) => s.href === 'packets-data-teach.html')).toBe(true);

    // Load the real controller and check the rendered destination, including the lesson selection.
    const pwDom = new JSDOM(read('packets-math-pathway.html'), {
      runScripts: 'outside-only', url: 'http://localhost/packets-math-pathway.html#step=19&zen=0'
    });
    openedDoms.push(pwDom.window);
    const ctx = pwDom.getInternalVMContext();
    const doc = pwDom.window.document;
    pwDom.window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
    pwDom.window.fetch = async () => { throw new Error('Offline'); };
    for (const script of doc.querySelectorAll('script[src]')) {
      const filename = script.getAttribute('src').split('?')[0];
      vm.runInContext(read(filename), ctx, { filename });
    }
    if (doc.readyState === 'loading') doc.dispatchEvent(new pwDom.window.Event('DOMContentLoaded'));
    const studio = doc.getElementById('mpw-current-studio-link');
    const maker = doc.getElementById('mpw-current-manip-link');
    expect(studio.getAttribute('href')).toBe('packets-data-teach.html#preset=dot-center');
    expect(maker.hash).toContain('unit=ms_geo_u8');
    const picker = doc.getElementById('mpw-step-select');
    for (let step = 1; step <= 20; step++) {
      picker.value = String(step);
      doc.getElementById('mpw-jump-step').click();
      expect(studio.textContent).toContain('Step ' + step + ' ·');
      if (step < 14) expect(maker.hash).toMatch(/^#activity=manip_/);
      else {
        expect(maker.pathname).toBe('/packets-math-secondary.html');
        const params = new URLSearchParams(maker.hash.slice(1));
        expect(MS.unitById(params.get('unit')).strand).toBe(params.get('strand'));
      }
      if (step === 14) expect(studio.hash).toBe('#preset=slope_two_points_g78');
      if (step === 15) expect(studio.hash).toBe('#preset=linear_systems_g89');
      if (step === 17) expect(studio.hash).toContain('unit=ms_alg_u10');
      if (step === 18) expect(studio.hash).toBe('#preset=geom_pythagorean_g89');
    }
  });
});

// =============================================================================
// 3. Wave 18C (#75): Student Math Growth, Class PLC Heatmap, 5-Day CRA Rotation & Studio #12 Routing
// =============================================================================
describe('Wave 18 — 3. Wave 18C: Student Calm Math Growth, Class PLC Heatmap, 5-Day CRA Rotation & Studio #12 Routing (#75)', () => {
  const sampleSessions = [
    {
      id: 's1', sessionId: 's1', date: '2026-12-01', start: 1000, learner: 'Sky', title: 'Secondary Math Practice', mode: 'practice',
      items: [
        { itemId: 'ms_geo_u8_1', activity: 'math_sec_geometry', attempted: true, correct: false, supports: 'diag_sign_error:1;diag_median_unsorted:2' },
        { itemId: 'ms_alg_u5_1', activity: 'math_sec_algebra', attempted: true, correct: true, supports: '' },
      ],
    },
    {
      id: 's2', sessionId: 's2', date: '2026-12-10', start: 2000, learner: 'Sky', title: 'Secondary Math Practice', mode: 'practice',
      items: [
        { itemId: 'ms_geo_u8_2', activity: 'math_sec_geometry', attempted: true, correct: true, supports: 'diag_median_unsorted:1' },
        { itemId: 'ms_alg_u5_2', activity: 'math_sec_algebra', attempted: true, correct: true, supports: '' },
      ],
    },
    {
      id: 's3', sessionId: 's3', date: '2026-12-02', start: 1100, learner: 'Fox', title: 'Secondary Math Practice', mode: 'practice',
      items: [
        { itemId: 'ms_geo_u8_1', activity: 'math_sec_geometry', attempted: true, correct: false, supports: 'diag_median_unsorted:2' },
      ],
    },
    {
      id: 's4', sessionId: 's4', date: '2026-12-11', start: 2100, learner: 'Fox', title: 'Secondary Math Practice', mode: 'practice',
      items: [
        { itemId: 'ms_geo_u8_2', activity: 'math_sec_geometry', attempted: true, correct: false, supports: 'diag_median_unsorted:2' },
      ],
    },
  ];

  it('My Progress renders calm student-facing Math Skills Growing & Mastered (resolved celebrations + active next-step tip -> Data Studio, zero grade labels, zero inline styles)', async () => {
    const mpHtml = read('packets-my-progress.html');
    expect(mpHtml).toContain("connect-src 'none'");
    expect(mpHtml).toContain('<span id="file-count">ten</span>');
    expect(mpHtml).not.toMatch(/\sstyle\s*=\s*"/i);

    const dom = new JSDOM(mpHtml, { url: 'http://localhost/packets-my-progress.html' });
    expect(1 + dom.window.document.head.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="icon"]').length).toBe(10);
    openedDoms.push(dom.window);
    dom.window.AlloPacketResults = RR;
    dom.window.AlloPacketMathInstruction = MI;
    const ctrl = MyProgress.initPage(dom.window.document, dom.window);
    expect(ctrl).toBeTruthy();

    const snapshot = {
      schema: 'alloflow-packets-progress-snapshot/1',
      learner: 'Sky',
      sessions: sampleSessions.slice(0, 2),
    };
    const fakeFile = {
      name: 'sky-progress.json',
      size: 1024,
      text: async () => JSON.stringify(snapshot),
    };
    await ctrl.handleFiles([fakeFile]);

    const growthSec = dom.window.document.getElementById('math-growth-section');
    const growthHost = dom.window.document.querySelector('[data-student-math-growth="1"]');
    expect(growthSec && growthSec.hidden).toBe(false);
    expect(growthHost).toBeTruthy();
    expect(growthHost.querySelector('[data-student-resolved-skill="diag_sign_error"]')).toBeTruthy();
    const tipCard = growthHost.querySelector('[data-student-active-tip="diag_median_unsorted"]');
    expect(tipCard).toBeTruthy();
    expect(tipCard.innerHTML).toContain('packets-data-teach.html');
    expect(growthHost.textContent).not.toMatch(/\bGrade\s*\d/i);
    expect(growthHost.querySelector('[style]')).toBeNull();
  });

  it('Class PLC Math Heatmap renders pure-DOM matrix & builds valid .docx, and 5-Day CRA Math Rotation builds clean 5-day plan & .docx with zero dangling Focus:', () => {
    const cohort = RR.buildLongitudinalMathGrowth(sampleSessions);
    expect(cohort.hasData).toBe(true);
    expect(cohort.learners.length).toBe(2);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom.window);
    const panel = RMU.renderClassMathHeatmapPanel(dom.window.document, cohort, {
      mathInstruction: MI,
      onDownloadHeatmapDocx: () => {},
    });
    expect(panel && panel.getAttribute('data-class-math-heatmap')).toBe('1');
    expect(panel.querySelector('[data-heatmap-cell="resolved"]')).toBeTruthy();
    expect(panel.querySelector('[data-heatmap-cell="persistent"]')).toBeTruthy();
    expect(panel.querySelector('[data-download-class-heatmap-docx="1"]')).toBeTruthy();
    expect(panel.querySelector('[style]')).toBeNull();

    const hmModel = RMU.buildClassMathHeatmapDocxModel(cohort, { mathInstruction: MI });
    const hmDocx = Docx.buildGeneralHandoutDocx(hmModel, { zip: Zip });
    const hmBytes = hmDocx && (hmDocx.bytes || hmDocx);
    expect(hmBytes && hmBytes.length).toBeGreaterThan(10000);

    // 5-Day Tiered Math CRA Rotation Planner
    expect(WP.STUDIO_MAP.data && WP.STUDIO_MAP.data.href).toBe('packets-data-teach.html');
    const rot = WP.buildFiveDayMathRotation([
      { label: 'Data Group', topDiag: 'diag_median_unsorted', students: ['Fox', 'Owl'] },
      { label: 'Ratio Group', topDiag: 'diag_ratio_scale', students: ['Bear'] },
      { label: 'Coord Group', topDiag: 'diag_slope_inverted_run_rise', students: ['Hawk'] },
    ], { zip: Zip, docx: Docx });
    expect(rot.groups.length).toBe(3);
    expect(rot.groups[0].days.length).toBe(5);
    expect(rot.groups[0].days[0].href).toContain('packets-data-teach.html');
    expect(rot.groups[1].days[0].href).toContain('packets-ratio-teach.html');
    expect(rot.groups[2].days[0].href).toContain('packets-coord-teach.html');
    const rotBytes = rot.docx && (rot.docx.bytes || rot.docx);
    expect(rotBytes && rotBytes.length).toBeGreaterThan(10000);
    expect(rot.html).not.toMatch(/Focus:\s*(?:<|$)/);
  });

  it('Studio #12 (packets-data-teach.html) routes cleanly across MI, Results Reader, DI Triage, LessonBlock & SiteBuilder plan()', () => {
    expect(MI.resolveDiagCoaching('diag_median_unsorted').studioHref).toContain('packets-data-teach.html');
    expect(MI.resolveDiagCoaching('diag_data_measure').studioHref).toContain('packets-data-teach.html');

    expect(RR.mathDiagStudioHref('diag_median_unsorted')).toContain('packets-data-teach.html');
    expect(RR.mathDiagStudioHref('diag_data_measure')).toContain('packets-data-teach.html');
    expect(RR.mathDiagStudioHref('diag_area_perimeter_swap', 'stem_geometry_grid')).toContain('packets-stem-lab.html');

    expect(Triage.STUDIO_INFO.data && Triage.STUDIO_INFO.data.href).toBe('packets-data-teach.html');
    expect(Triage.studioForMathDiag('diag_median_unsorted').href).toBe('packets-data-teach.html');
    expect(Triage.studioForMathDiag('diag_data_measure').href).toBe('packets-data-teach.html');
    expect(LessonBlock.findUnknownStudioKeys(['data', 'coord', 'ratio', 'geom'])).toEqual([]);

    const plan = SiteBuilder.plan('.');
    expect(plan.files.has('packets-data-teach.html')).toBe(true);
    expect(plan.files.has('packets-data-teach.css')).toBe(true);
    expect(plan.files.has('packets_data_teach_studio.js')).toBe(true);
    expect(plan.files.has('packets_math_instruction.js')).toBe(true);
  });
});
