// Statistics Lab visuals pass, round 2 (2026-11-29).
// The older charts were re-lettered (340-wide viewBox, 13 px text, width 100%), the
// bootstrap, sampling (CLT) and confidence-interval pictures became simulations that
// replay results the tool already computed, and the two-curve power picture now has
// alpha, beta and power as areas. Everything drawn must come from the tool's own
// functions: these tests compare the pictures with reference values worked out here.
// STATSLAB_VISUALS_R2_SRC points the suite at another copy (fail-first against start_r2.js).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const SRC_PATH = process.env.STATSLAB_VISUALS_R2_SRC || 'stem_lab/stem_tool_statslab.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const core = () => window.__StatsLabCore;

// ── reference math, independent of the tool ──
function erf(x) {
  const ax = Math.abs(x);
  let s = 0, term = ax;
  for (let n = 0; n < 400; n++) { s += term / (2 * n + 1); term *= -ax * ax / (n + 1); if (Math.abs(term) < 1e-17) break; }
  const v = ax > 5 ? 1 : 2 / Math.sqrt(Math.PI) * s;
  return x < 0 ? -v : v;
}
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
function PhiInv(p) { let lo = -10, hi = 10; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (Phi(mid) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; }
const refPower = (d, alpha, n) => { const ncp = Math.abs(d) * Math.sqrt(n / 2), z = PhiInv(1 - alpha / 2); return Phi(ncp - z) + Phi(-ncp - z); };
const refMean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const refQuantile = (a, p) => { const x = a.slice().sort((u, v) => u - v), idx = p * (x.length - 1), lo = Math.floor(idx), hi = Math.ceil(idx); return lo === hi ? x[lo] : x[lo] + (idx - lo) * (x[hi] - x[lo]); };
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

// A stand-in for the jStat library (the real one is a CDN script). Only what the screens call.
function installJStat() {
  window.jStat = {
    normal: { inv: (p) => PhiInv(p), cdf: (z) => Phi(z) },
    studentt: { cdf: () => 0.99, inv: () => 2.05 },
    centralF: { cdf: () => 0.99 },
    chisquare: { cdf: () => 0.9 },
  };
}

function state(overrides = {}) {
  return {
    testsRun: 1, mode: 'results', wizardStep: 0, wizardAnswers: {}, selectedTest: null, sampleId: null,
    twoColData: { aLabel: 'Before', bLabel: 'After', a: [], b: [] },
    multiColData: { groups: [{ label: 'Group 1', values: [] }, { label: 'Group 2', values: [] }] },
    oneColData: { values: [], mu0: 0 },
    chiGofData: { observed: [], expected: [], labels: [] },
    chiIndepData: { rows: ['Row 1', 'Row 2'], cols: ['Col 1', 'Col 2'], table: [[0, 0], [0, 0]] },
    twoWayData: null, multiRegData: { x: [], y: [], xLabels: ['X1'] },
    lastResult: null, lastTestType: null, ...overrides,
  };
}
const render = (s) => renderTool('statsLab', { statsLab: s });
const A = [12, 15, 11, 18, 14, 16, 13, 17, 15, 14];
const B = [14, 15, 15, 21, 13, 19, 16, 18, 19, 15];
const SLEEP = [4, 5, 5, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 6, 7, 8, 5, 9, 6, 7];
const SCORE = [62, 68, 71, 75, 78, 82, 79, 85, 88, 84, 90, 92, 89, 73, 81, 87, 65, 91, 76, 83];
const MATRIX = [[[8, 9, 10, 8, 9], [14, 15, 16, 15, 14]], [[7, 9, 8, 10, 8], [18, 19, 20, 18, 19]], [[5, 6, 4, 5, 6], [9, 10, 8, 9, 11]]];
// A stored independent-t result with every field the Results screen prints.
const INDEP_RESULT = { test: "Independent t-test (Welch's)", welch: true, t: -2.2, df: 17.2, p: 0.03, pTwoTailed: 0.03, pOneTailed: 0.015, cohensD: -0.9, meanDiff: -2, se: 0.9, ci95: [-3.9, -0.1], n1: 10, n2: 10, mean1: 14.5, mean2: 16.5, sd1: 2.2, sd2: 2.6 };

let mounted = [];
function mount(s, ctxOver = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  function Host() {
    const [td, setTd] = React.useState({ statsLab: s });
    return window.StemLab._registry.statsLab.render(makeCtx({ toolData: td, setToolData: (fn) => setTd((prev) => (typeof fn === 'function' ? fn(prev) : fn)), ...ctxOver }));
  }
  const root = ReactDOMClient.createRoot(container);
  React.act(() => { root.render(React.createElement(Host)); });
  const m = { container, root };
  mounted.push(m);
  return m;
}
function rafHarness(reduced) {
  const q = []; let cancelled = 0; const listeners = [];
  const mq = { matches: !!reduced, addEventListener: (_n, fn) => listeners.push(fn), removeEventListener: (_n, fn) => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); } };
  window.matchMedia = () => mq;
  window.requestAnimationFrame = (fn) => { q.push(fn); return q.length; };
  window.cancelAnimationFrame = () => { cancelled++; };
  return { step: (ts) => { const fns = q.splice(0); React.act(() => { fns.forEach((fn) => fn(ts)); }); }, pending: () => q.length, cancelled: () => cancelled, listeners, mq };
}
const saved = {};
beforeEach(() => {
  resetStemLab();
  delete window.jStat;
  saved.matchMedia = window.matchMedia; saved.raf = window.requestAnimationFrame; saved.caf = window.cancelAnimationFrame; saved.random = Math.random;
  saved.rect = Element.prototype.getBoundingClientRect; saved.siv = Element.prototype.scrollIntoView;
  loadTool(SRC_PATH, 'statsLab');
});
afterEach(() => {
  mounted.forEach((m) => { try { React.act(() => m.root.unmount()); } catch (e) { /* already unmounted */ } m.container.remove(); });
  mounted = [];
  window.matchMedia = saved.matchMedia; window.requestAnimationFrame = saved.raf; window.cancelAnimationFrame = saved.caf; Math.random = saved.random;
  Element.prototype.getBoundingClientRect = saved.rect; Element.prototype.scrollIntoView = saved.siv;
  delete window.jStat;
});

// Every picture (svg role="img") in a piece of markup: its viewBox width and its font sizes.
function pictures(html) {
  const out = [];
  const re = /<svg\b[^>]*role="img"[^>]*>[\s\S]*?<\/svg>/g;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0].slice(0, indexOfOrThrow(m[0], '>') + 1);
    out.push({
      viewBox: (/viewBox="([^"]+)"/.exec(tag) || [])[1] || '',
      fluid: /width:\s*100%/.test(tag),
      fixedWidth: /\swidth="\d+"/.test(tag),
      label: (/aria-label="([^"]*)"/.exec(tag) || [])[1] || '',
      fonts: (m[0].match(/font-size="([\d.]+)"/g) || []).map((f) => Number(f.replace(/[^\d.]/g, ''))),
    });
  }
  return out;
}
function expectReadable(html, atLeast) {
  const pics = pictures(html);
  expect(pics.length, 'pictures on this screen').toBeGreaterThanOrEqual(atLeast);
  pics.forEach((p) => {
    expect(p.viewBox, p.label).toMatch(/^0 0 340 /);          // 13 px in a 340 box is 12 px or more on a 390 px phone
    expect(p.fluid, p.label).toBe(true);
    expect(p.fixedWidth, p.label).toBe(false);
    expect(p.label.length, 'aria-label').toBeGreaterThan(10);
    p.fonts.forEach((f) => expect(f, p.label).toBeGreaterThanOrEqual(13));
  });
  return pics;
}

describe('every older chart is re-lettered: 340 viewBox, 13 px text, fluid width', () => {
  it('independent t: box plots and Q-Q plots, before and after the run', () => {
    installJStat();
    const two = { aLabel: 'Visualization', bLabel: 'Rote rehearsal', a: A, b: B };
    const pre = expectReadable(render(state({ mode: 'test', selectedTest: 'ttest_independent', twoColData: two })), 4);
    expect(pre.some((p) => /^Box plots of 2 groups/.test(p.label))).toBe(true);
    expect(pre.filter((p) => /^Q-Q plot of/.test(p.label)).length).toBe(2);
    expectReadable(render(state({ selectedTest: 'ttest_independent', lastTestType: 'ttest_independent', twoColData: two,
      lastResult: INDEP_RESULT })), 6);
  });

  it('paired t: histogram and Q-Q plot of the differences', () => {
    installJStat();
    const pics = expectReadable(render(state({ mode: 'test', selectedTest: 'ttest_paired', twoColData: { aLabel: 'Before', bLabel: 'After', a: A, b: B } })), 3);
    expect(pics.some((p) => /^Histogram of Before minus After difference scores/.test(p.label))).toBe(true);
  });

  it('correlation: scatter with its fit line; chi-square: observed and expected bars; two-way: interaction plot', () => {
    installJStat();
    expectReadable(render(state({ mode: 'test', selectedTest: 'pearson', twoColData: { aLabel: 'Hours of sleep', bLabel: 'Test score (%)', a: SLEEP, b: SCORE } })), 3);
    const gof = expectReadable(render(state({ mode: 'test', selectedTest: 'chiSquareGoodnessOfFit', chiGofData: { observed: [212, 416, 172], expected: [0.25, 0.5, 0.25], labels: ['AA homozygous', 'Aa heterozygous', 'aa homozygous'] } })), 1);
    expect(gof[0].label).toContain('AA homozygous: observed 212, expected 200.0');   // 800 x .25
    const tw = expectReadable(render(state({ mode: 'test', selectedTest: 'anova_twoWay', twoWayData: { factorAName: 'Fertilizer', factorBName: 'Light', factorALevels: ['Organic', 'Synthetic', 'None'], factorBLevels: ['Low', 'High'], matrix: MATRIX } })), 1);
    expect(tw[0].label).toContain('Organic: 8.8, 14.8');
    expect(tw[0].label).toContain('None: 5.2, 9.4');
  });

  it('power tab, the two labs and the Explore tab', () => {
    rafHarness(true);
    expectReadable(render(state({ mode: 'power', testsRun: 0 })), 1);
    expectReadable(render(state({ mode: 'inquiry' })), 2);
    const clt = mount(state({ mode: 'power', powerLabView: 'clt', cltState: { shape: 'right_skewed', n: 5, seed: 1, forecastPick: 1, forecastChecked: true, drawn: true } }));
    expectReadable(clt.container.innerHTML, 1);
    const ci = mount(state({ mode: 'power', powerLabView: 'ci_pvalue' }));
    expectReadable(ci.container.innerHTML, 1);
  });
});

describe('re-lettered charts: geometry still comes from the same data', () => {
  it('histogram: bins hold every value, and the marks are the mean and the median', () => {
    const C = core();
    const vals = [-3, 1, 1, 2, 4, 4, 4, 7, 9, 12, 'x', NaN];
    const clean = vals.filter((v) => typeof v === 'number' && isFinite(v));
    const m = C.histModel(vals);
    expect(m.n).toBe(10);
    expect(m.nBins).toBe(5);                                   // max(5, ceil(sqrt(10)))
    expect(m.bins.reduce((a, b) => a + b, 0)).toBe(10);
    const binW = (12 - -3) / 5;
    const ref = [0, 0, 0, 0, 0];
    clean.forEach((v) => { ref[Math.min(4, Math.floor((v + 3) / binW))]++; });
    expect(m.bins).toEqual(ref);
    expect(m.mean).toBeCloseTo(refMean(clean), 12);
    expect(m.median).toBe(4);
    expect(C.histModel([5])).toBeNull();
    // Every value the same: one bar in the middle of a 5-wide axis (it used to be bin 0 of a zero-width axis).
    const flat = C.histModel([2, 2, 2]);
    expect(flat.bins).toEqual([0, 0, 3, 0, 0]);
    expect([flat.lo, flat.hi]).toEqual([-0.5, 4.5]);
    const html = render(state({ mode: 'test', selectedTest: 'ttest_oneSample', oneColData: { values: clean, mu0: 3 } }));
    expect(html).toContain('data-sl-hist-bins="' + ref.join(',') + '"');
    expect(html).toContain('data-sl-mean="' + String(refMean(clean)) + '"');
    expect(html).toContain('data-sl-median="4"');
    expect(html).toContain('the mean, ' + refMean(clean).toFixed(1));
  });

  it('box plot: quartiles, whiskers and outliers by the 1.5 x IQR rule', () => {
    const C = core();
    const vals = [1, 2, 3, 4, 100];
    const b = C.boxModel(vals);
    expect([b.q1, b.q2, b.q3]).toEqual([refQuantile(vals, 0.25), refQuantile(vals, 0.5), refQuantile(vals, 0.75)]);
    expect([b.q1, b.q2, b.q3]).toEqual([2, 3, 4]);
    expect(b.outliers).toEqual([100]);                         // fences are -1 and 7
    expect([b.whiskerLow, b.whiskerHigh]).toEqual([1, 4]);
    expect(b.mean).toBe(22);
    const html = render(state({ mode: 'test', selectedTest: 'anova_oneWay', multiColData: { groups: [{ label: 'G1', values: vals }, { label: 'G2', values: [5, 6, 7, 8, 9] }, { label: 'G3', values: [2, 2, 3, 9, 4] }] } }));
    expect(html).toContain('data-sl-box="2,3,4,1,4"');
    expect(html).toContain('data-sl-outlier="100"');
    expect(html).toContain('data-sl-box-median="7"');
    // Every number the old chart printed is still on the screen, for every group.
    expect(html).toContain('n = 5, M = 22.0, Q1 2.0, Md 3.0, Q3 4.0');
    expect(html).toContain('n = 5, M = 7.0, Q1 6.0, Md 7.0, Q3 8.0');
    expect(html).toContain('Open circles: outliers');
    expect(C.boxModel([3])).toBeNull();
  });

  it('Q-Q plot: rankit positions against a real normal quantile, and the line is mean + sd x z', () => {
    const C = core();
    const vals = [3, 9, 4, 12, 7, 5, 8];
    const m = C.qqModel(vals);
    expect(m.n).toBe(7);
    const sorted = vals.slice().sort((a, b) => a - b);
    m.pts.forEach((p, i) => {
      expect(p[1]).toBe(sorted[i]);
      expect(Phi(p[0])).toBeCloseTo((i + 1 - 0.375) / (7 + 0.25), 6);
    });
    expect(m.pts[3][0]).toBeCloseTo(0, 8);                     // the middle value sits at z = 0
    expect(m.mean).toBeCloseTo(refMean(vals), 12);
    const sd = Math.sqrt(vals.reduce((s, v) => s + (v - refMean(vals)) ** 2, 0) / 6);
    expect(m.sd).toBeCloseTo(sd, 12);
    installJStat();
    const html = render(state({ mode: 'test', selectedTest: 'ttest_oneSample', oneColData: { values: vals, mu0: 5 } }));
    expect(html).toContain('data-sl-qq-line="' + m.mean + ',' + m.sd + '"');
    expect(C.qqModel([1, 2, 3])).toBeNull();
  });

  it('scatter: the line is the least-squares fit and the note keeps equation, r and r squared', () => {
    const C = core();
    const m = C.scatterModel([1, 2, 3, 4, 5, 'x'], [10, 8, 7, 4, 2, 9]);
    expect(m.n).toBe(5);
    expect(m.slope).toBeCloseTo(-2, 12);                        // Sxy -20 / Sxx 10
    expect(m.intercept).toBeCloseTo(12.2, 12);
    expect(m.r).toBeCloseTo(-20 / Math.sqrt(408), 10);
    const html = render(state({ mode: 'test', selectedTest: 'linearRegression', twoColData: { aLabel: 'X', bLabel: 'Y', a: [1, 2, 3, 4, 5], b: [10, 8, 7, 4, 2] } }));
    expect(html).toContain('data-sl-fit="' + m.intercept + ',' + m.slope + '"');
    expect(html).toContain('ŷ = 12.20 − 2.00x  (r=-0.99, r²=0.98)');
    expect(C.scatterModel([1], [2])).toBeNull();
    expect(C.scatterModel([2, 2, 2], [1, 5, 9]).hasFit).toBe(false);   // a vertical cloud has no slope: dots only
  });

  it('bars and interaction plot: heights and points are the counts and the cell means', () => {
    const C = core();
    const bars = C.barsModel([212, 416, 172], [200, 400, 200], ['AA', 'Aa', 'aa']);
    expect(bars.rows.map((r) => [r.observed, r.expected])).toEqual([[212, 200], [416, 400], [172, 200]]);
    expect(bars.maxV).toBe(416);
    expect(C.barsModel([], [], [])).toBeNull();
    const inter = C.interactionModel(MATRIX);
    expect(inter.cellMeans).toEqual(MATRIX.map((row) => row.map((cell) => refMean(cell))));
    expect([inter.min, inter.max]).toEqual([5.2, 18.8]);
    expect(C.interactionModel([[[], []]])).toBeNull();
    const html = render(state({ mode: 'test', selectedTest: 'anova_twoWay', twoWayData: { factorAName: 'Fertilizer', factorBName: 'Light', factorALevels: ['Organic', 'Synthetic', 'None'], factorBLevels: ['Low', 'High'], matrix: MATRIX } }));
    expect(html).toContain('data-sl-series="8.8,14.8"');
    expect(html).toContain('data-sl-series="5.2,9.4"');
    // Lines are told apart by dash and marker shape, not only by color.
    const fig = html.slice(indexOfOrThrow(html, 'data-sl-fig="interaction"'));
    expect(fig).toContain('stroke-dasharray="7 4"');
    expect(fig).toContain('stroke-dasharray="2 4"');
  });

  it('tick labels are thinned until neighbours do not touch, and narrow bands get numbers', () => {
    const C = core();
    const ticks = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const kept = C.thinTicks(ticks, (v) => v * 10, () => 25);
    for (let i = 1; i < kept.length; i++) expect((kept[i] - kept[i - 1]) * 10).toBeGreaterThanOrEqual(25);
    expect(C.thinTicks(ticks, (v) => v * 100, () => 25)).toEqual(ticks);
    expect(C.bandNames(['Alpha', 'Beta'], 140)).toMatchObject({ numbered: false, short: ['Alpha', 'Beta'] });
    expect(C.bandNames(['Organic fertilizer', 'Synthetic', 'None'], 20)).toMatchObject({ numbered: true, short: ['1', '2', '3'] });
  });
});

describe('two-curve power picture: the areas drawn are alpha, beta and power', () => {
  const GRID = [[0.5, 0.05, 30], [0.5, 0.05, 64], [0, 0.05, 30], [0.2, 0.01, 200], [1, 0.001, 30], [2, 0.2, 200], [1.5, 0.05, 5], [0.05, 0.2, 5], [0.8, 0.1, 12]];

  it('the tool\'s power model matches the two-sided normal formula', () => {
    const C = core();
    GRID.forEach(([d, a, n]) => expect(C.inquiryPowerModel(d, a, n).power, [d, a, n].join(',')).toBeCloseTo(refPower(d, a, n), 5));
    expect(C.inquiryPowerModel(0.5, 0.05, 30).power.toFixed(3)).toBe('0.491');
  });

  it('each shaded shape has the area of its number, across the slider range', () => {
    const C = core();
    GRID.forEach(([d, a, n]) => {
      const g = C.powerGeometry(d, a, n), tag = [d, a, n].join(',');
      expect(g.power, tag).toBe(C.inquiryPowerModel(d, a, n).power);
      expect(Math.abs(g.areas.power - g.power), 'power ' + tag).toBeLessThan(0.002);
      expect(Math.abs(g.areas.beta - (1 - g.power)), 'beta ' + tag).toBeLessThan(0.002);
      expect(Math.abs(g.areas.alpha - a), 'alpha ' + tag).toBeLessThan(0.002);
      expect(g.areas.power + g.areas.beta).toBeCloseTo(1, 2);          // the H1 curve is split in two, nothing else
      // The cutoffs are where the shapes meet.
      expect(g.regions.beta[0][0][0]).toBeCloseTo(-g.crit, 12);
      expect(g.regions.beta[0][g.regions.beta[0].length - 1][0]).toBeCloseTo(g.crit, 12);
      expect(g.regions.alpha[1][0][0]).toBeCloseTo(g.crit, 12);
      expect(g.crit).toBeCloseTo(PhiInv(1 - a / 2), 5);
      // Nothing leaves the frame.
      g.curve0.concat(g.curve1).forEach((p) => { expect(g.sy(p[1])).toBeGreaterThanOrEqual(g.pad.t - 1e-6); expect(g.sx(p[0])).toBeGreaterThanOrEqual(g.pad.l - 1e-6); expect(g.sx(p[0])).toBeLessThanOrEqual(g.W - g.pad.r + 1e-6); });
    });
  });

  it('no effect: the power area is the alpha area', () => {
    const g = core().powerGeometry(0, 0.05, 30);
    expect(g.power).toBeCloseTo(0.05, 6);
    expect(g.areas.power).toBeCloseTo(g.areas.alpha, 10);
  });

  it('hostile slider values are clamped by the model, never drawn as NaN', () => {
    const C = core();
    [[NaN, NaN, NaN], ['x', null, undefined], [-3, 9, -5], [1e9, 1e-12, 1e9], [0.5, 0, 0]].forEach(([d, a, n]) => {
      const g = C.powerGeometry(d, a, n);
      expect(g).not.toBeNull();
      ['alpha', 'beta', 'power'].forEach((k) => { expect(Number.isFinite(g.areas[k])).toBe(true); expect(g.areas[k]).toBeGreaterThanOrEqual(0); expect(g.areas[k]).toBeLessThanOrEqual(1.001); });
    });
  });

  it('the Power tab and the Explore tab both draw it from the current slider values', () => {
    const C = core();
    const pw = render(state({ mode: 'power', testsRun: 0, powerInputs: { test: 'ttest_independent', effectSize: 0.5, alpha: 0.05, power: 0.8, n: null, solveFor: 'n', vizD: 0.8, vizN: 20, vizAlpha: 0.01 } }));
    expect(pw).toContain('data-sl-power="' + String(C.inquiryPowerModel(0.8, 0.01, 20).power) + '"');
    expect(pw).toContain('Power = ' + refPower(0.8, 0.01, 20).toFixed(3));
    expect(pw).toContain('β = ' + (1 - refPower(0.8, 0.01, 20)).toFixed(3) + ' (Type II)');
    expect(pw).toContain('α = 0.010 (Type I)');
    ['alpha', 'beta', 'power'].forEach((k) => expect(pw).toContain('data-sl-region="' + k + '"'));
    const iq = render(state({ mode: 'inquiry', inquiry: { effect: 0.3, alpha: 0.1, nGroup: 80, log: [] } }));
    expect(iq).toContain('data-sl-power="' + String(C.inquiryPowerModel(0.3, 0.1, 80).power) + '"');
    expect(iq).toContain('data-sl-power-here="80,' + String(C.inquiryPowerModel(0.3, 0.1, 80).power) + '"');
    expect(iq).toContain('Approximate power ' + (refPower(0.3, 0.1, 80) * 100).toFixed(0) + '%');   // the pill and the pictures agree
  });

  it('the power-against-n picture marks the student\'s own logged designs, recomputed by the model', () => {
    const C = core();
    const log = [{ t: '10:00:00', effect: 0.5, alpha: 0.05, nGroup: 30 }, { t: '10:01:00', effect: 0.5, alpha: 0.05, nGroup: 60 }, { t: '10:02:00', effect: 0.9, alpha: 0.05, nGroup: 60 }, { junk: true }, null];
    const m = C.powerNModel(0.5, 0.05, 40, log);
    expect(m.marks.map((k) => [k.n, k.onCurve])).toEqual([[30, true], [60, true], [60, false]]);
    expect(m.marks[0].power).toBeCloseTo(refPower(0.5, 0.05, 30), 5);
    expect(m.marks[2].power).toBeCloseTo(refPower(0.9, 0.05, 60), 5);
    expect(m.pts.length).toBe(40);
    expect(m.pts[0]).toEqual([5, C.inquiryPowerModel(0.5, 0.05, 5).power]);
    for (let i = 1; i < m.pts.length; i++) expect(m.pts[i][1]).toBeGreaterThanOrEqual(m.pts[i - 1][1]);   // power never falls as n grows
    expect(C.powerNModel(0.5, 0.05, 40, 'nope').marks).toEqual([]);
    // With nothing logged the picture is the same whatever was explained (no hidden answer in it).
    expect(render(state({ mode: 'inquiry', inquiry: { effect: 0.5, alpha: 0.05, nGroup: 30, log: [] } }))).not.toContain('Squares: the designs you logged');
  });
});

describe('bootstrap: the pile replays the resamples in the order they were drawn', () => {
  const dataState = () => state({ lastTestType: 'ttest_independent', selectedTest: 'ttest_independent', twoColData: { aLabel: 'A', bLabel: 'B', a: A, b: B } });
  function makeBoot(seed) { Math.random = lcg(seed); const boot = core().bootstrapCI(dataState(), 'ttest_independent', 0.95, 1000); Math.random = saved.random; return boot; }
  function replay(seed) {
    const rnd = lcg(seed), out = [];
    for (let k = 0; k < 1000; k++) {
      const ra = A.map(() => A[Math.floor(rnd() * A.length)]), rb = B.map(() => B[Math.floor(rnd() * B.length)]);
      out.push(refMean(ra) - refMean(rb));
    }
    return out;
  }

  it('bootstrapCI now reports the draw order, and the sorted list and interval are unchanged', () => {
    const boot = makeBoot(21), drawn = replay(21);
    expect(boot.samples.length).toBe(1000);
    for (let i = 1; i < boot.samples.length; i++) expect(boot.samples[i]).toBeGreaterThanOrEqual(boot.samples[i - 1]);
    const sorted = drawn.slice().sort((a, b) => a - b);
    boot.samples.forEach((s, i) => expect(s).toBeCloseTo(sorted[i], 9));
    expect(boot.ci).toEqual([boot.samples[25], boot.samples[974]]);
    expect(boot.order.length).toBe(1000);
    expect(new Set(boot.order).size).toBe(1000);
    boot.order.forEach((place, k) => expect(boot.samples[place]).toBeCloseTo(drawn[k], 9));   // the k-th resample drawn
  });

  it('the last frame is every resample, and the solid bars are exactly the resamples inside the interval', () => {
    const C = core();
    const boot = makeBoot(21);
    const inside = boot.samples.filter((v) => v >= boot.ci[0] && v <= boot.ci[1]).length;
    const end = C.bootFrame(boot, 1);
    expect(end.done).toBe(true);
    expect(end.shown).toBe(1000);
    expect(end.inside).toBe(inside);
    expect(end.inBins.reduce((a, b) => a + b, 0)).toBe(inside);
    expect(end.outBins.reduce((a, b) => a + b, 0)).toBe(1000 - inside);
    expect(inside).toBeGreaterThanOrEqual(950);                 // 25 are cut from each end; ties at the ends stay inside
    // The old picture colored a whole bin by its midpoint. On the same data that rule does not give the count.
    const bd = C.bootData(boot);
    let oldRule = 0;
    for (let b = 0; b < bd.nBins; b++) { const mid = bd.lo + (b + 0.5) * bd.binW; if (mid >= boot.ci[0] && mid <= boot.ci[1]) oldRule += end.inBins[b] + end.outBins[b]; }
    expect(oldRule).not.toBe(inside);
  });

  it('frames only ever add resamples, in draw order', () => {
    const C = core();
    const boot = makeBoot(5), drawn = replay(5);
    const end = C.bootFrame(boot, 1);
    let prev = 0;
    for (let i = 0; i <= 100; i++) {
      const fr = C.bootFrame(boot, i / 100);
      expect(fr.shown).toBeGreaterThanOrEqual(prev);
      prev = fr.shown;
      if (fr.shown > 0) expect(fr.last).toBeCloseTo(drawn[fr.shown - 1], 9);
      expect(fr.inside).toBe(drawn.slice(0, fr.shown).filter((v) => v >= boot.ci[0] - 1e-12 && v <= boot.ci[1] + 1e-12).length);
      fr.inBins.forEach((c, b) => expect(c + fr.outBins[b]).toBeLessThanOrEqual(end.inBins[b] + end.outBins[b]));
    }
    expect(C.bootFrame(boot, 0).shown).toBe(0);
    expect(C.bootFrame(boot, 0.2).shown).toBeLessThanOrEqual(8);          // the slow start: one at a time
  });

  it('saved results with no order, a broken order, or junk show the finished picture or nothing', () => {
    const C = core();
    const boot = makeBoot(8);
    const old = { ...boot }; delete old.order;
    expect(C.bootData(old).ordered).toBe(false);
    expect(C.bootFrame(old, 0)).toMatchObject({ shown: 1000, done: true });   // nothing to replay: finished at once
    expect(C.bootData({ ...boot, order: boot.order.map(() => 0) }).ordered).toBe(false);
    expect(C.bootData({ ...boot, order: boot.order.slice(1) }).ordered).toBe(false);
    expect(C.bootData({ ...boot, order: boot.order.map((v) => v + 0.5) }).ordered).toBe(false);
    [null, 'x', [], {}, { error: 'no' }, { samples: [1, 2], ci: ['a', 2], observed: 1 }, { samples: ['a', NaN], ci: [0, 1], observed: 1 }, { samples: [1, 2], ci: [0, 3] }].forEach((b) => expect(C.bootData(b), JSON.stringify(b)).toBeNull());
    expect(C.bootFrame({ samples: [1, NaN, 2, 3, 'x'], ci: [3, 1], observed: 2 }, 0)).toMatchObject({ total: 3, shown: 3, inside: 3 });
    const html = render(state({ ...dataState(), lastResult: INDEP_RESULT, bootResult: { samples: [1, 2, 3], ci: [1, 3], observed: 2, statName: 'M₁ - M₂', level: 0.95, nReps: 3, requested: 3, dropped: 0 } }));
    expect(html).toContain('data-sl-fig="boot-sim"');
    expect(html).toContain('data-sl-boot-done="true"');
  });

  const sim = (m) => m.container.querySelector('[data-sl-fig="boot-sim"]');
  it('reduced motion: the finished picture, the interval marks and the sentence appear at once', async () => {
    const H = rafHarness(true);
    const boot = makeBoot(21);
    const m = mount({ ...dataState(), lastResult: INDEP_RESULT, bootResult: boot });
    const inside = boot.samples.filter((v) => v >= boot.ci[0] && v <= boot.ci[1]).length;
    expect(sim(m).getAttribute('data-sl-boot-done')).toBe('true');
    expect(sim(m).getAttribute('data-sl-boot-inside')).toBe(String(inside));
    expect(H.pending()).toBe(0);
    expect(sim(m).querySelector('[data-sl-boot-ci]')).not.toBeNull();
    expect(sim(m).textContent).toContain(inside + ' of 1000 resamples (' + (inside / 10).toFixed(1) + '%) landed between ' + boot.ci[0].toFixed(3) + ' and ' + boot.ci[1].toFixed(3));
    expect(sim(m).textContent).toContain('Bootstrap 95% CI for M₁ - M₂: [' + boot.ci[0].toFixed(3) + ', ' + boot.ci[1].toFixed(3) + ']  (observed = ' + boot.observed.toFixed(3) + ')');
    const striped = [...sim(m).querySelectorAll('[data-sl-boot-out]')].reduce((s, el) => s + Number(el.getAttribute('data-sl-boot-out')), 0);
    const solid = [...sim(m).querySelectorAll('[data-sl-boot-in]')].reduce((s, el) => s + Number(el.getAttribute('data-sl-boot-in')), 0);
    expect([solid, striped]).toEqual([inside, 1000 - inside]);
    await new Promise((res) => setTimeout(res, 80));
    expect(document.getElementById('allo-live-statslab').textContent).toContain('Bootstrap simulation finished');
  });

  it('with motion: starts empty with no interval shown, fills in draw order, ends on the same outcome, and stops on leaving', () => {
    const H = rafHarness(false);
    const boot = makeBoot(21);
    const m = mount({ ...dataState(), lastResult: INDEP_RESULT, bootResult: boot });
    expect(sim(m).getAttribute('data-sl-boot-shown')).toBe('0');
    expect(sim(m).querySelector('[data-sl-boot-ci]')).toBeNull();
    expect(sim(m).textContent).not.toContain('Bootstrap 95% CI');            // the interval is not given away before the resamples are in
    H.step(1000); H.step(2000);
    const early = Number(sim(m).getAttribute('data-sl-boot-shown'));
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThanOrEqual(8);
    expect(sim(m).querySelector('[data-sl-boot-latest]')).not.toBeNull();
    H.step(1000 + 5000);
    expect(Number(sim(m).getAttribute('data-sl-boot-shown'))).toBeGreaterThan(early);
    expect(sim(m).getAttribute('data-sl-boot-done')).toBe('false');
    H.step(1000 + 7000);
    expect(sim(m).getAttribute('data-sl-boot-done')).toBe('true');
    expect(sim(m).querySelector('[data-sl-boot-ci]')).not.toBeNull();
    expect(H.pending()).toBe(0);
    const replayBtn = [...m.container.querySelectorAll('button')].find((b) => /Replay these resamples/.test(b.textContent));
    React.act(() => { replayBtn.click(); });
    expect(sim(m).getAttribute('data-sl-boot-done')).toBe('false');
    H.step(10); H.step(900);
    const skip = [...m.container.querySelectorAll('button')].find((b) => /Skip to the end/.test(b.textContent));
    React.act(() => { skip.click(); });
    expect(sim(m).getAttribute('data-sl-boot-done')).toBe('true');
    React.act(() => { replayBtn.isConnected ? replayBtn.click() : [...m.container.querySelectorAll('button')].find((b) => /Replay these resamples/.test(b.textContent)).click(); });
    H.step(20); H.step(600);
    const before = H.cancelled();
    React.act(() => { m.root.unmount(); });
    expect(H.cancelled()).toBeGreaterThan(before);
    expect(H.listeners.length).toBe(0);
    expect(() => H.step(9000)).not.toThrow();
  });
});

describe('sampling (CLT) lab: sample means pile up, from the tool\'s seeded generator', () => {
  const cltState = (over = {}) => state({ mode: 'power', powerLabView: 'clt', cltState: { shape: 'right_skewed', n: 5, seed: 1, forecastPick: 1, forecastChecked: true, drawn: true, ...over } });

  it('the values shown for a sample are the values behind its mean', () => {
    const C = core();
    [['right_skewed', 5, 1], ['uniform', 30, 4], ['bimodal', 1, 2]].forEach(([shape, n, seed]) => {
      const sim = C.runCltSimulation(shape, n, 200, seed);
      const draws = C.cltSamples(shape, n, 200, seed);
      expect(draws.length).toBe(200);
      draws.forEach((vals, k) => {
        expect(vals.length).toBe(n);
        let acc = 0; vals.forEach((v) => { acc += v; });
        expect(acc / n).toBe(sim.sampleMeans[k]);              // bit for bit: same generator, same order
      });
    });
    expect(C.cltSamples('uniform', 5, 200, 1, 3).length).toBe(3);
    expect(C.cltSamples('uniform', 5, 200, 1)).toEqual(C.cltSamples('uniform', 5, 200, 1));   // seeded: the same every time
  });

  it('frames only add means, in order, and the last frame is the tool\'s own histogram', () => {
    const C = core();
    const sim = C.runCltSimulation('bimodal', 15, 200, 3);
    const end = C.cltFrameAt(sim, 200);
    expect(end.done).toBe(true);
    expect(end.counts).toEqual(sim.bins.map((b) => b.count));
    expect(end.counts.reduce((a, b) => a + b, 0)).toBe(200);
    let prev = 0;
    for (let k = 0; k <= 200; k += 7) {
      const fr = C.cltFrameAt(sim, k);
      expect(fr.shown).toBe(k);
      expect(fr.counts.reduce((a, b) => a + b, 0)).toBe(k);
      fr.counts.forEach((c, b) => expect(c).toBeLessThanOrEqual(end.counts[b]));
      if (k > 0) expect(fr.last).toBe(sim.sampleMeans[k - 1]);
      expect(fr.shown).toBeGreaterThanOrEqual(prev); prev = fr.shown;
    }
    expect(C.cltFrameAt(sim, 9999).shown).toBe(200);
    expect(C.cltFrameAt(null, 5)).toMatchObject({ shown: 0, total: 0 });
  });

  it('nothing is drawn before the forecast is checked', () => {
    rafHarness(true);
    const m = mount(cltState({ forecastPick: null, forecastChecked: false, drawn: false }));
    expect(m.container.querySelector('[data-sl-fig="clt-sim"]')).toBeNull();
    expect(m.container.textContent).toContain('Commit your forecast above');
  });

  const fig = (m) => m.container.querySelector('[data-sl-fig="clt-sim"]');
  it('reduced motion: the finished pile, the curve and the summary numbers appear at once', () => {
    const H = rafHarness(true);
    const sim = core().runCltSimulation('right_skewed', 5, 200, 1);
    const m = mount(cltState());
    expect(fig(m).getAttribute('data-sl-clt-done')).toBe('true');
    expect(H.pending()).toBe(0);
    const drawn = [...fig(m).querySelectorAll('[data-sl-clt-bin]')].reduce((s, el) => s + Number(el.getAttribute('data-sl-clt-bin')), 0);
    expect(drawn).toBe(200);
    expect(fig(m).querySelector('[data-sl-clt-curve]')).not.toBeNull();
    expect(fig(m).textContent).toContain('They center on ' + sim.empiricalMean.toFixed(2));
    expect(fig(m).textContent).toContain(sim.theoreticalSE.toFixed(3));
    expect(fig(m).textContent).toContain(sim.empiricalSE.toFixed(3));
    expect(fig(m).textContent).toContain('Skewness of 200 x̄');
    // The sample on the top line is sample 200, with its own values.
    const last = core().cltSamples('right_skewed', 5, 200, 1)[199];
    expect(fig(m).querySelector('[data-sl-clt-sample]').getAttribute('data-sl-clt-sample')).toBe('199');
    expect(fig(m).querySelectorAll('[data-sl-clt-sample] circle, [data-sl-clt-sample] [data-sl-clt-off]').length).toBe(last.length);
  });

  it('with motion: one sample at a time first, then the rest; the curve and numbers wait for the end; no XP for watching', () => {
    const H = rafHarness(false);
    const awardXP = vi.fn();
    const sim = core().runCltSimulation('right_skewed', 5, 200, 1);
    const m = mount(cltState(), { awardXP });
    expect(fig(m).getAttribute('data-sl-clt-shown')).toBe('0');
    expect(fig(m).querySelector('[data-sl-clt-curve]')).toBeNull();
    expect(fig(m).textContent).not.toContain('Skewness of 200');
    H.step(1000); H.step(2000);                                  // 1 s in: the slow start
    const early = Number(fig(m).getAttribute('data-sl-clt-shown'));
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThanOrEqual(8);
    expect(fig(m).querySelector('[data-sl-clt-sample]').getAttribute('data-sl-clt-sample')).toBe(String(early - 1));
    expect(fig(m).textContent).toContain('Sample ' + early + ' of 200: its mean is');
    H.step(1000 + 6000);
    const mid = Number(fig(m).getAttribute('data-sl-clt-shown'));
    expect(mid).toBeGreaterThan(8);
    expect(mid).toBeLessThan(200);
    expect(fig(m).querySelector('[data-sl-clt-sample]')).toBeNull();          // no flicker of dots while the rest pour in
    H.step(1000 + 7100);
    expect(fig(m).getAttribute('data-sl-clt-done')).toBe('true');
    expect(fig(m).textContent).toContain(sim.empiricalSE.toFixed(3));
    const replay = [...m.container.querySelectorAll('button')].find((b) => /Replay these samples/.test(b.textContent));
    React.act(() => { replay.click(); });
    expect(fig(m).getAttribute('data-sl-clt-done')).toBe('false');
    expect(awardXP).not.toHaveBeenCalled();
    H.step(5); H.step(400);
    H.mq.matches = true; H.listeners.slice().forEach((fn) => fn({ matches: true }));   // reduced motion turned on mid-run
    H.step(460);
    expect(fig(m).getAttribute('data-sl-clt-done')).toBe('true');
    const before = H.cancelled();
    React.act(() => { m.root.unmount(); });
    expect(H.listeners.length).toBe(0);
    expect(H.cancelled()).toBeGreaterThanOrEqual(before);
  });
});

describe('confidence-interval lab: twenty intervals arrive one at a time', () => {
  const ciState = (over = {}) => state({ mode: 'power', powerLabView: 'ci_pvalue', ciLabState: { level: 0.95, n: 25, seed: 1, challengeIdx: 0, pickedByIdx: {}, checkedByIdx: {}, ...over } });

  it('the count on the last frame is the tool\'s count, and a miss is an interval that does not hold the true mean', () => {
    const C = core();
    [[0.95, 25, 1], [0.9, 10, 3], [0.99, 100, 2], [0.9, 10, 7]].forEach(([lvl, n, seed]) => {
      const sim = C.runCiSimulation(lvl, n, 50, 15, seed);
      const end = C.ciFrameAt(sim, 20);
      expect(end.done).toBe(true);
      expect(end.captured).toBe(sim.capturedCount);
      expect(end.missed).toBe(sim.missedCount);
      expect(sim.intervals.filter((iv) => iv.lo <= 50 && iv.hi >= 50).length).toBe(sim.capturedCount);
      for (let k = 0; k <= 20; k++) {
        const fr = C.ciFrameAt(sim, k);
        expect(fr.captured).toBe(sim.intervals.slice(0, k).filter((iv) => iv.captures).length);
        expect(fr.captured + fr.missed).toBe(k);
      }
    });
    expect(C.ciFrameAt(null, 4)).toMatchObject({ shown: 0, total: 0 });
  });

  it('intervals arrive one at a time, never more than 3 a second', () => {
    const C = core();
    expect(C.stepShownAt(20, 0)).toBe(0);
    expect(C.stepShownAt(20, 0.001)).toBe(1);
    expect(C.stepShownAt(20, 1)).toBe(20);
    expect(C.stepShownAt(20, NaN)).toBe(0);
    let prev = 0;
    for (let ms = 0; ms <= 8000; ms += 100) { const k = C.stepShownAt(20, ms / 8000); expect(k - prev).toBeLessThanOrEqual(1); expect(k).toBeGreaterThanOrEqual(prev); prev = k; }
    // 20 intervals over the 8 second run is 2.5 a second.
    expect(C.stepShownAt(20, 1000 / 8000)).toBeLessThanOrEqual(3);
  });

  const fig = (m) => m.container.querySelector('[data-sl-fig="ci-sim"]');
  it('reduced motion: all twenty at once; misses are marked by a dashed line and a cross, not only by color', () => {
    rafHarness(true);
    const sim = core().runCiSimulation(0.9, 10, 50, 15, 3);
    expect(sim.missedCount).toBeGreaterThan(0);
    const m = mount(ciState({ level: 0.9, n: 10, seed: 3 }));
    expect(fig(m).getAttribute('data-sl-ci-done')).toBe('true');
    const rows = [...fig(m).querySelectorAll('[data-sl-ci-row]')];
    expect(rows.length).toBe(20);
    expect(rows.map((r) => r.getAttribute('data-sl-ci-row'))).toEqual(sim.intervals.map((iv) => (iv.captures ? 'covers' : 'misses')));
    rows.forEach((r) => {
      const miss = r.getAttribute('data-sl-ci-row') === 'misses';
      expect(!!r.querySelector('line[stroke-dasharray="5 3"]')).toBe(miss);
      expect(r.querySelectorAll('line').length).toBe(miss ? 5 : 3);            // a miss adds the two strokes of the cross
      expect(r.querySelectorAll('circle[fill="var(--sl-chart-secondary)"]').length).toBe(miss ? 0 : 1);
    });
    expect(fig(m).textContent).toContain(sim.capturedCount + ' of 20 intervals cover the true mean, 50. ' + sim.missedCount + ' missed it.');
    expect(fig(m).textContent).toContain(sim.capturedCount + ' / 20 (' + sim.captureRatePct + '%)');
    expect(fig(m).textContent).toContain('±' + sim.tCrit.toFixed(3));
    expect(fig(m).textContent).toContain(sim.avgWidth.toFixed(2));
  });

  it('with motion: the running count is the count of what is on screen, and changing a setting starts a new run', () => {
    const H = rafHarness(false);
    const sim = core().runCiSimulation(0.95, 25, 50, 15, 1);
    const m = mount(ciState());
    expect(fig(m).getAttribute('data-sl-ci-shown')).toBe('0');
    H.step(1000); H.step(1000 + 900);
    const k = Number(fig(m).getAttribute('data-sl-ci-shown'));
    expect(k).toBe(3);
    expect(fig(m).querySelectorAll('[data-sl-ci-row]').length).toBe(3);
    expect(fig(m).getAttribute('data-sl-ci-captured')).toBe(String(sim.intervals.slice(0, 3).filter((iv) => iv.captures).length));
    expect(fig(m).textContent).not.toContain('Captured true μ');                // the summary waits for the end
    H.step(1000 + 8100);
    expect(fig(m).getAttribute('data-sl-ci-done')).toBe('true');
    expect(fig(m).getAttribute('data-sl-ci-captured')).toBe(String(sim.capturedCount));
    const again = [...m.container.querySelectorAll('button')].find((b) => /Draw 20 new samples/.test(b.textContent));
    React.act(() => { again.click(); });
    expect(fig(m).getAttribute('data-sl-ci-done')).toBe('false');
    expect(fig(m).getAttribute('data-sl-ci-shown')).toBe('0');
    H.step(20000); H.step(20000 + 8200);
    expect(fig(m).getAttribute('data-sl-ci-captured')).toBe(String(core().runCiSimulation(0.95, 25, 50, 15, 2).capturedCount));
  });
});

describe('tab panel and the result card', () => {
  it('the tab panel holds the active mode\'s content, not only the heading band', () => {
    rafHarness(true);
    [['home', '[data-sl-thumb]'], ['wizard', '[data-statslab-decision-map]'], ['test', '#sl-test-select'], ['power', '#sl-viz-d'], ['inquiry', '[data-statslab-live-inquiry]']].forEach(([mode, sel]) => {
      const m = mount(state({ mode, testsRun: 0 }));
      const panels = m.container.querySelectorAll('[role="tabpanel"]');
      expect(panels.length, mode).toBe(1);
      expect(panels[0].id).toBe('statslab-panel-' + mode);
      expect(panels[0].getAttribute('aria-labelledby')).toBe('statslab-tab-' + mode);
      const tab = m.container.querySelector('[role="tab"][aria-selected="true"]');
      expect(tab.id, mode).toBe('statslab-tab-' + mode);
      expect(tab.getAttribute('aria-controls')).toBe(panels[0].id);
      expect(panels[0].querySelector(sel), mode + ' content inside the panel').not.toBeNull();
      expect(panels[0].querySelector('h3'), 'heading band inside the panel').not.toBeNull();
      expect(panels[0].querySelector('[role="tablist"]')).toBeNull();           // the tabs themselves stay outside
    });
  });

  it('running a test brings the result card into view and moves focus to it', async () => {
    installJStat();
    rafHarness(true);
    const scrolled = [];
    Element.prototype.scrollIntoView = function(opts) { scrolled.push([this.id, opts]); };
    // As on a phone: the card starts above the visible part of the page.
    Element.prototype.getBoundingClientRect = function() { return { top: -420, bottom: -300, left: 0, right: 300, width: 300, height: 120 }; };
    const m = mount(state({ mode: 'test', testsRun: 0, selectedTest: 'ttest_independent', twoColData: { aLabel: 'A', bLabel: 'B', a: A, b: B } }));
    const run = [...m.container.querySelectorAll('button')].find((b) => /Run test/.test(b.textContent));
    await React.act(async () => { run.click(); await Promise.resolve(); await Promise.resolve(); });
    await React.act(async () => { await new Promise((res) => setTimeout(res, 220)); });
    const card = m.container.querySelector('#statslab-result-top');
    expect(card, 'result card').not.toBeNull();
    expect(card.getAttribute('tabindex')).toBe('-1');
    expect(scrolled.some((s) => s[0] === 'statslab-result-top')).toBe(true);
    expect(document.activeElement).toBe(card);
    expect(card.closest('[role="tabpanel"]').id).toBe('statslab-panel-results');
  });

  it('a card that is already in view is focused without scrolling the page', async () => {
    installJStat();
    rafHarness(true);
    const scrolled = [];
    Element.prototype.scrollIntoView = function() { scrolled.push(this.id); };
    Element.prototype.getBoundingClientRect = function() { return { top: 90, bottom: 210, left: 0, right: 300, width: 300, height: 120 }; };
    const m = mount(state({ mode: 'test', testsRun: 0, selectedTest: 'ttest_independent', twoColData: { aLabel: 'A', bLabel: 'B', a: A, b: B } }));
    const run = [...m.container.querySelectorAll('button')].find((b) => /Run test/.test(b.textContent));
    await React.act(async () => { run.click(); await Promise.resolve(); await Promise.resolve(); });
    await React.act(async () => { await new Promise((res) => setTimeout(res, 220)); });
    expect(scrolled).not.toContain('statslab-result-top');
    expect(document.activeElement).toBe(m.container.querySelector('#statslab-result-top'));
  });
});

// Added by the second worker on this pass (review + finish).
describe('finishing checks: whole slider range, edge data, every number kept', () => {
  it('power picture: across every Power-tab and Explore-tab slider setting the drawn areas are within 0.001 of the numbers', () => {
    const C = core();
    let worst = 0, count = 0;
    const alphas = [0.001, 0.01, 0.05, 0.1, 0.2];
    for (let di = 0; di <= 40; di++) {
      const d = di * 0.05;                                         // Power tab: 0 to 2.0; Explore: 0.05 to 1.5
      for (let n = 4; n <= 200; n += 4) {
        alphas.forEach((a) => {
          const g = C.powerGeometry(d, a, n);
          const err = Math.max(Math.abs(g.areas.power - g.power), Math.abs(g.areas.beta - (1 - g.power)), Math.abs(g.areas.alpha - g.alpha));
          worst = Math.max(worst, err); count++;
        });
      }
    }
    expect(count).toBe(41 * 50 * 5);
    expect(worst).toBeLessThan(0.001);
  });

  it('power picture: the H1 curve is the H0 curve moved by the model\'s ncp, and the cutoffs are the model\'s', () => {
    const C = core();
    [[0.5, 0.05, 30], [1.5, 0.001, 200], [0, 0.2, 4]].forEach(([d, a, n]) => {
      const g = C.powerGeometry(d, a, n), m = C.inquiryPowerModel(d, a, n);
      expect(g.ncp).toBe(m.ncp);
      expect(g.crit).toBe(m.criticalZ);
      const peak1 = g.curve1.reduce((best, p) => (p[1] > best[1] ? p : best), [0, -1]);
      expect(Math.abs(peak1[0] - m.ncp)).toBeLessThan((g.xMax - g.xMin) / 100);
    });
  });

  it('histogram of identical values: one bar in the middle, nothing drawn at NaN', () => {
    installJStat();
    const html = render(state({ mode: 'test', selectedTest: 'ttest_oneSample', oneColData: { values: [7, 7, 7, 7, 7], mu0: 5 } }));
    const figAt = indexOfOrThrow(html, 'data-sl-fig="histogram"');
    const fig = html.slice(figAt, figAt + 6000);
    expect(fig).toContain('data-sl-hist-bins="0,0,5,0,0"');
    expect(html).not.toMatch(/="NaN"|NaN,|,NaN/);
  });

  it('box plots: more than 8 groups keeps every group\'s numbers in the list under the chart', () => {
    const groups = [];
    for (let i = 0; i < 10; i++) groups.push({ label: 'G' + (i + 1), values: [i, i + 1, i + 2, i + 3] });
    const html = render(state({ mode: 'test', selectedTest: 'anova_oneWay', multiColData: { groups } }));
    expect((html.match(/data-sl-box="/g) || []).length).toBe(8);   // the chart draws the first 8
    for (let i = 0; i < 10; i++) expect(html).toContain('G' + (i + 1) + ': </b>n = 4, M = ' + (i + 1.5).toFixed(1));
    expect(html).toContain('the list has them all');
  });

  it('observed and expected bars: more than 10 categories keeps every count in the list', () => {
    const observed = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
    const expected = observed.map(() => 1 / 12);
    const html = render(state({ mode: 'test', selectedTest: 'chiSquareGoodnessOfFit', chiGofData: { observed, expected, labels: observed.map((_v, i) => 'C' + (i + 1)) } }));
    expect((html.match(/data-sl-obs="/g) || []).length).toBe(10);
    expect(html).toContain('data-sl-bars-list="true"');
    expect(html).toContain('C12: </b>observed 16, expected 10.5');   // 126 x 1/12
    expect(core().barsModel(observed, expected, []).rows.length).toBe(12);
  });

  it('sampling lab with samples of 1: the strip says "1 value", not "1 values"', () => {
    rafHarness(true);
    const m = mount(state({ mode: 'power', powerLabView: 'clt', cltState: { shape: 'bimodal', n: 1, seed: 1, forecastPick: 1, forecastChecked: true, drawn: true } }));
    const fig = m.container.querySelector('[data-sl-fig="clt-sim"]');
    expect(fig.textContent).toMatch(/Sample 200: 1 value, /);
    expect(fig.textContent).not.toContain('1 values');
  });
});
