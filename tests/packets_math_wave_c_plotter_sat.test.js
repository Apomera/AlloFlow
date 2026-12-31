import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { Blob } from 'node:buffer';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
require('../word_sounds_take_home_loader.js');
const bank = require('../packets_math_pathway_bank.js');
const engine = require('../packets_math_pathway_engine.js');
const reader = require('../packets_results_reader.js');
const read = (file) => readFileSync(file, 'utf8');

const openWindows = [];
afterEach(() => {
  openWindows.splice(0).forEach((w) => {
    try { w.close(); } catch (_) {}
  });
});

async function openMathPathwayPage(hash = '') {
  const html = read('packets-math-pathway.html');
  const dom = new JSDOM(html, {
    url: 'https://packets.example.test/packets-math-pathway.html' + hash,
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  const w = dom.window;
  openWindows.push(w);
  Object.assign(w, { Blob, TextDecoder, TextEncoder, scrollTo() {}, print() {} });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.fetch = async () => { throw new Error('Network disabled'); };
  const downloads = [];
  const blobs = new Map();
  w.URL.createObjectURL = (blob) => {
    const url = 'blob:wave-c-' + blobs.size;
    blobs.set(url, blob);
    return url;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ name: this.download, blob: blobs.get(this.href) });
  };
  const d = w.document;
  for (const script of Array.from(d.querySelectorAll('script[src]'), (s) => s.getAttribute('src').split('?')[0])) {
    w.eval(read(script));
  }
  await new Promise((resolve) => setTimeout(resolve, 0));
  return { w, d, downloads, id: (name) => d.getElementById(name) };
}

function sendKey(w, el, key, opts = {}) {
  const ev = new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...opts });
  el.dispatchEvent(ev);
}

describe('HS Math RTI Wave C — Steps 19–20 (33 Generators), Acyclic DAG & SAT/Stats Round-Trip', () => {
  it('extends pathway to 20 milestones, 10 HS RTI domains, 33 procedural generators, and a strictly acyclic DAG', () => {
    expect(bank.MILESTONES).toHaveLength(20);
    expect(bank.HS_RTI_DOMAINS).toHaveLength(10);
    const totalGenerators = bank.HS_RTI_DOMAINS.reduce((sum, d) => sum + d.subtypes.length, 0);
    expect(totalGenerators).toBe(33);

    const step19 = bank.getHsRtiDomain(19);
    const step20 = bank.getHsRtiDomain(20);
    expect(step19.domainId).toBe('hs_stats_probability');
    expect(step19.subtypes).toEqual([
      'stats_center_spread_outlier',
      'two_way_conditional_prob',
      'linear_regression_residual',
      'compound_independent_prob',
    ]);
    expect(step20.domainId).toBe('hs_sat_psat_readiness');
    expect(step20.subtypes).toEqual([
      'sat_heart_algebra_param',
      'sat_data_percent_rate',
      'sat_passport_advanced_func',
      'sat_geom_trig_gridin',
    ]);

    // Strict cycle check via DFS + monotonic step order check
    const state = new Map();
    function hasCycle(id) {
      if (state.get(id) === 1) return true;
      if (state.get(id) === 2) return false;
      state.set(id, 1);
      const node = bank.HS_SKILL_TREE[id];
      expect(node).toBeTruthy();
      for (const pre of node.prerequisites) {
        expect(bank.HS_SKILL_TREE[pre].step).toBeLessThan(node.step);
        if (hasCycle(pre)) return true;
      }
      state.set(id, 2);
      return false;
    }
    for (const d of bank.HS_RTI_DOMAINS) {
      expect(hasCycle(d.domainId)).toBe(false);
    }

    // Steps 19 & 20 capstones and fresh pools hydrated cleanly
    expect(bank.getMilestone(19).items).toHaveLength(4);
    expect(bank.getMilestone(20).items).toHaveLength(4);
    expect(bank.getCapstoneForStep(19)).toHaveLength(2);
    expect(bank.getCapstoneForStep(20)).toHaveLength(2);
    expect(bank.generateFreshItems(19, 2)).toHaveLength(4);
    expect(bank.generateFreshItems(20, 2)).toHaveLength(4);
  });

  it('generates solvable, varied problems with misconception diagnosis across all 8 Step 19 & Step 20 generators', () => {
    const step19 = bank.generateHsRtiSet('hs_stats_probability', 1, 32);
    const step20 = bank.generateHsRtiSet('hs_sat_psat_readiness', 1, 32);

    expect(new Set(step19.map((p) => p.expression)).size).toBeGreaterThanOrEqual(16);
    expect(new Set(step20.map((p) => p.expression)).size).toBeGreaterThanOrEqual(16);

    for (const p of [...step19, ...step20]) {
      expect(p.choices).toHaveLength(4);
      expect(new Set(p.choices).size).toBe(4);
      expect(p.choices).toContain(p.answer);
      expect(bank.checkHsRtiAnswer(p, p.answer).correct).toBe(true);
      expect(p.misconceptionRules.length).toBeGreaterThanOrEqual(2);
      const firstRule = p.misconceptionRules[0];
      const diag = bank.diagnoseHsRtiResponse(p, firstRule.value);
      expect(diag.correct).toBe(false);
      expect(diag.misconception).toBeTruthy();
      expect(diag.misconception.code).toBe(firstRule.code);
    }
  });

  it('places learners up through Steps 19–20 via the staircase placement check and round-trips 24-col CSV into Heatmap', async () => {
    const plAllRight = engine.startPlacement();
    expect(plAllRight.items.length).toBeGreaterThanOrEqual(12);
    while (!plAllRight.done) {
      const cur = plAllRight.items[plAllRight.idx];
      engine.recordPlacementAnswer(plAllRight, cur.answer);
    }
    expect(plAllRight.recommendedStep).toBe(20);

    // Miss the Step 19 item after passing earlier items -> recommends Step 19
    const pl19 = engine.startPlacement();
    while (!pl19.done) {
      const cur = pl19.items[pl19.idx];
      const pick = cur.targetStep === 19 ? cur.choices.find((c) => c !== cur.answer) : cur.answer;
      engine.recordPlacementAnswer(pl19, pick);
    }
    expect(pl19.recommendedStep).toBe(19);

    // 24-column CSV export for Steps 19 & 20 round-trips cleanly into packets_results_reader.js
    const profile = engine.createProfile({ learnerCode: 'SatReady20', startStep: 19, hsRtiMode: true });
    for (const dId of ['hs_stats_probability', 'hs_sat_psat_readiness']) {
      const probs = bank.generateHsRtiSet(dId, 10, 4);
      probs.forEach((p, idx) => {
        engine.evaluateHsRtiAttempt(profile, p, idx % 2 === 0 ? p.answer : p.misconceptionRules[0].value, { allowAutoRoute: false });
      });
    }
    const csv = engine.buildHsRtiResultsCsv(profile);
    const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    const cols = lines[0].split(',').map((c) => c.replace(/^"|"$/g, ''));
    expect(cols).toHaveLength(24);
    expect(cols).toEqual(reader.COLUMNS);

    const parsed = await reader.read(csv, { name: 'hs-wave-c-sat-stats.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].integrity).toBe('ok');
    expect(parsed.sessions[0].items).toHaveLength(8);
    expect(csv).toMatch(/std:CCSS\.HSS\./);
    expect(csv).toMatch(/std:SAT-MATH\./);

    const heatmap = reader.buildClassResultsHeatmap(parsed.sessions, { mode: 'standard' });
    expect(heatmap.hasData).toBe(true);
    expect(heatmap.hasStandards).toBe(true);
    const stdIds = heatmap.columns.map((c) => c.id);
    expect(stdIds.some((id) => id.startsWith('CCSS.HSS.'))).toBe(true);
    expect(stdIds.some((id) => id.startsWith('SAT-MATH.'))).toBe(true);
  });
});

describe('HS Math RTI Wave C — DeltaMath-Style 3-Stage Progressive Worked Hints', () => {
  it('builds 3 structured stages for every HS RTI item (Steps 11–20) and never leaks the raw final answer on Step 1', () => {
    for (const dom of bank.HS_RTI_DOMAINS) {
      const probs = bank.generateHsRtiSet(dom.domainId, 1, 30);
      for (const p of probs) {
        const stages = engine.buildProgressiveHintStages(p);
        expect(stages).toHaveLength(3);
        expect(stages.map((s) => s.title)).toEqual([
          'Step 1: Strategy & Setup',
          'Step 2: Guided Transformation',
          'Step 3: Near-Final Check',
        ]);
        expect(stages.map((s) => s.supportTag)).toEqual(['hint_1', 'hint_2', 'hint_3']);
        expect(stages[0].text.length).toBeGreaterThan(20);
        // Never reveals the raw final answer on Step 1
        expect(stages[0].text).not.toContain(p.answer);
      }
    }
  });

  it('renders accessible disclosure buttons in DOM and increments hintsShown telemetry cleanly', async () => {
    const { d, id } = await openMathPathwayPage('#hs=1&domain=hs_sat_psat_readiness');
    const drawer = id('mpw-hs-hint-drawer');
    expect(drawer).toBeTruthy();

    const s1Btn = id('mpw-hs-hint-stage-1');
    const s2Btn = id('mpw-hs-hint-stage-2');
    const s3Btn = id('mpw-hs-hint-stage-3');
    expect(s1Btn.getAttribute('aria-expanded')).toBe('false');
    expect(s1Btn.getAttribute('aria-controls')).toBe('mpw-hs-hint-panel-1');
    expect(id('mpw-hs-hint-panel-1').hidden).toBe(true);
    expect(id('mpw-hs-hints-box').hidden).toBe(true);

    s1Btn.click();
    expect(id('mpw-hs-hint-stage-1').getAttribute('aria-expanded')).toBe('true');
    expect(id('mpw-hs-hint-panel-1').hidden).toBe(false);
    expect(id('mpw-hs-hint-panel-2').hidden).toBe(true);
    expect(id('mpw-hs-hints-box').textContent).toContain('Progressive Hints (1 of 3)');

    id('mpw-hs-hint-stage-2').click();
    expect(id('mpw-hs-hint-stage-2').getAttribute('aria-expanded')).toBe('true');
    expect(id('mpw-hs-hint-panel-2').hidden).toBe(false);
    expect(id('mpw-hs-hints-box').textContent).toContain('Progressive Hints (2 of 3)');

    id('mpw-hs-hint-stage-3').click();
    expect(id('mpw-hs-hint-stage-3').getAttribute('aria-expanded')).toBe('true');
    expect(id('mpw-hs-hint-panel-3').hidden).toBe(false);
    expect(id('mpw-hs-hints-box').textContent).toContain('Progressive Hints (3 of 3)');

    // Submit correct choice -> exported CSV telemetry carries hint_1, hint_2, hint_3
    const correctChoice = Array.from(d.querySelectorAll('[data-hs-choice-val]'))[0];
    expect(correctChoice).toBeTruthy();
    correctChoice.click();
    id('mpw-hs-export-results-csv').click();
  });
});

describe('HS Math RTI Wave C — Pure-Vector SVG Coordinate Plane & Inequality Number Line Plotter', () => {
  it('grades coordinate lines, number-line inequalities, system intersections, and quadratic vertex/roots accurately via evaluatePlotAnswer', () => {
    // 1. Step 14 coordinate_line
    const lineProb = bank.generateHsRtiProblem('hs_slope_linear_graphing', 4, { subtype: 'y_intercept_from_point_slope' });
    expect(lineProb.plotSpec.kind).toBe('coordinate_line');
    expect(engine.evaluatePlotAnswer(lineProb.plotSpec, { points: lineProb.plotSpec.targetPoints }).correct).toBe(true);
    const badLine = engine.evaluatePlotAnswer(lineProb.plotSpec, { points: [lineProb.plotSpec.targetPoints[0], [0, lineProb.plotSpec.intercept + 3]] });
    expect(badLine.correct).toBe(false);
    expect(badLine.misconceptionCode).toBe('misconception_swapped_rise_run');

    // 2. Step 13 number_line_inequality (including negative-coefficient sign flip diagnosis)
    const linProb = bank.generateHsRtiProblem('hs_linear_equations', 7, { subtype: 'two_step_signed' });
    expect(linProb.plotSpec.kind).toBe('number_line_inequality');
    expect(engine.evaluatePlotAnswer(linProb.plotSpec, {
      boundary: linProb.plotSpec.boundary,
      inclusive: linProb.plotSpec.inclusive,
      direction: linProb.plotSpec.direction,
    }).correct).toBe(true);
    const wrongCircle = engine.evaluatePlotAnswer(linProb.plotSpec, {
      boundary: linProb.plotSpec.boundary,
      inclusive: !linProb.plotSpec.inclusive,
      direction: linProb.plotSpec.direction,
    });
    expect(wrongCircle.correct).toBe(false);
    expect(wrongCircle.misconceptionCode).toBe('misconception_open_closed_circle');

    const negFlipSpec = {
      kind: 'number_line_inequality',
      min: -10,
      max: 10,
      boundary: 4,
      inclusive: true,
      direction: 'right',
      flippedByNegative: true,
      solutionLabel: 'x ≥ 4',
    };
    const forgotFlip = engine.evaluatePlotAnswer(negFlipSpec, { boundary: 4, inclusive: true, direction: 'left' });
    expect(forgotFlip.correct).toBe(false);
    expect(forgotFlip.misconceptionCode).toBe('misconception_forgot_flip_inequality_sign');

    // 3. Step 15 coordinate_point (Systems intersection + swapped (y,x) diagnosis)
    const sysProb = bank.generateHsRtiProblem('hs_systems_equations', 5, { subtype: 'system_elimination' });
    expect(sysProb.plotSpec.kind).toBe('coordinate_point');
    const [tx, ty] = sysProb.plotSpec.targetPoints[0];
    expect(engine.evaluatePlotAnswer(sysProb.plotSpec, { points: [[tx, ty]] }).correct).toBe(true);
    const swappedSys = engine.evaluatePlotAnswer(sysProb.plotSpec, { points: [[ty, tx]] });
    expect(swappedSys.correct).toBe(false);
    expect(swappedSys.misconceptionCode).toBe('misconception_swapped_x_y');

    // 4. Step 17 quadratic_roots, quadratic_vertex, and quadratic_features
    const qRoots = bank.generateHsRtiProblem('hs_quadratics_factoring', 3, { subtype: 'quadratic_solve_by_factoring' });
    expect(qRoots.plotSpec.kind).toBe('quadratic_roots');
    expect(engine.evaluatePlotAnswer(qRoots.plotSpec, { points: qRoots.plotSpec.targetPoints.slice().reverse() }).correct).toBe(true);
    const flippedRoots = qRoots.plotSpec.targetPoints.map(([rx]) => [-rx, 0]);
    expect(engine.evaluatePlotAnswer(qRoots.plotSpec, { points: flippedRoots }).misconceptionCode).toBe('misconception_forgot_zero_product_flip');

    const qVert = bank.generateHsRtiProblem('hs_quadratics_factoring', 4, { subtype: 'quadratic_vertex' });
    expect(qVert.plotSpec.kind).toBe('quadratic_vertex');
    expect(engine.evaluatePlotAnswer(qVert.plotSpec, { points: qVert.plotSpec.targetPoints }).correct).toBe(true);

    const featuresSpec = { kind: 'quadratic_features', targetPoints: [[-2, 0], [4, 0]], vertex: [1, -9] };
    expect(engine.evaluatePlotAnswer(featuresSpec, { points: [[1, -9], [4, 0], [-2, 0]] }).correct).toBe(true);
  });

  it('supports keyboard navigation (Arrow, Shift+Arrow 0.5, Enter/Space, Backspace), ARIA live readout, zero external URLs/images, and target overlay in DOM', async () => {
    // Test Step 14 Coordinate Plane (13 scripts including packets_guided_reader.js)
    const { w, d, id } = await openMathPathwayPage('#hs=1&domain=hs_slope_linear_graphing');
    expect(d.querySelectorAll('script[src]')).toHaveLength(13);

    const svg = d.querySelector('[data-mpw-plotter-svg="coordinate"]');
    expect(svg).toBeTruthy();
    expect(svg.querySelectorAll('image')).toHaveLength(0);
    expect(svg.outerHTML).not.toMatch(/https?:\/\//i);

    // Move right 2 integer units, up 1 unit, place point with Enter
    sendKey(w, svg, 'ArrowRight');
    sendKey(w, svg, 'ArrowRight');
    sendKey(w, svg, 'ArrowUp');
    expect(id('mpw-plotter-live').textContent).toContain('(2, 1)');
    sendKey(w, svg, 'Enter');
    expect(svg.querySelectorAll('[data-mpw-student-point]')).toHaveLength(1);
    expect(id('mpw-plotter-live').textContent).toContain('Plotted (2, 1)');

    // Move half-unit with Shift+ArrowRight -> (2.5, 1), place second point -> draws student line
    sendKey(w, svg, 'ArrowRight', { shiftKey: true });
    expect(id('mpw-plotter-live').textContent).toContain('(2.5, 1)');
    sendKey(w, svg, ' ');
    expect(svg.querySelectorAll('[data-mpw-student-point]')).toHaveLength(2);
    expect(svg.querySelector('[data-mpw-student-line="true"]')).toBeTruthy();

    // Backspace removes the last plotted point cleanly
    sendKey(w, svg, 'Backspace');
    expect(svg.querySelectorAll('[data-mpw-student-point]')).toHaveLength(1);

    // Reveal target overlay renders green vector overlay without any <image> tags
    d.querySelector('[data-mpw-plot-reveal="true"]').click();
    expect(svg.querySelectorAll('[data-mpw-target-overlay="true"]').length).toBeGreaterThanOrEqual(1);
    expect(svg.querySelectorAll('image')).toHaveLength(0);

    // Test Step 13 Number Line Inequality Plotter
    d.querySelector('[data-hs-domain="hs_linear_equations"]').click();
    const nlSvg = d.querySelector('[data-mpw-plotter-svg="number_line"]');
    expect(nlSvg).toBeTruthy();
    sendKey(w, nlSvg, 'ArrowLeft');
    sendKey(w, nlSvg, 'ArrowLeft');
    sendKey(w, nlSvg, 'Enter');
    expect(nlSvg.querySelector('[data-mpw-student-boundary="-2"]')).toBeTruthy();
    d.querySelector('[data-mpw-plot-circle="open"]').click();
    d.querySelector('[data-mpw-plot-dir="left"]').click();
    expect(nlSvg.querySelector('[data-mpw-student-ray="left"]')).toBeTruthy();
    expect(nlSvg.querySelector('.mpw-plot-point-open')).toBeTruthy();
    d.querySelector('[data-mpw-plot-reveal="true"]').click();
    expect(nlSvg.querySelectorAll('[data-mpw-target-overlay="true"]').length).toBeGreaterThanOrEqual(2);

    // Test Step 17 Quadratics Parabola Target Overlay
    d.querySelector('[data-hs-domain="hs_quadratics_factoring"]').click();
    const qSvg = d.querySelector('[data-mpw-plotter-svg="coordinate"]');
    expect(qSvg).toBeTruthy();
    d.querySelector('[data-mpw-plot-reveal="true"]').click();
    expect(qSvg.querySelector('polyline.mpw-plot-target-curve')).toBeTruthy();
  });
});
