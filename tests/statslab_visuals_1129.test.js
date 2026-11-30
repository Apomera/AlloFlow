// Statistics Lab visuals pass (2026-11-29).
// The pictures must come from the tool's own statistics: the null curve and its
// shaded tail from the file's incomplete beta / gamma functions, the cutoffs from
// its own quantile search, the effect bands from effectSizeLabel, the shuffle
// frames from the shuffles permutationTest already ran.
// Reference values are textbook table values (t, chi-square, F, z at alpha .05).
// STATSLAB_VISUALS_SRC points the suite at another copy (fail-first against start.js).
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const SRC_PATH = process.env.STATSLAB_VISUALS_SRC || 'stem_lab/stem_tool_statslab.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const core = () => window.__StatsLabCore;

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

let mounted = [];
function mount(s) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  function Host() {
    const [td, setTd] = React.useState({ statsLab: s });
    return window.StemLab._registry.statsLab.render(makeCtx({ toolData: td, setToolData: (fn) => setTd((prev) => (typeof fn === 'function' ? fn(prev) : fn)) }));
  }
  const root = ReactDOMClient.createRoot(container);
  React.act(() => { root.render(React.createElement(Host)); });
  const m = { container, root };
  mounted.push(m);
  return m;
}
const saved = {};
beforeEach(() => {
  resetStemLab();
  delete window.jStat;
  saved.matchMedia = window.matchMedia; saved.raf = window.requestAnimationFrame; saved.caf = window.cancelAnimationFrame; saved.random = Math.random;
  loadTool(SRC_PATH, 'statsLab');
});
afterEach(() => {
  mounted.forEach((m) => { try { React.act(() => m.root.unmount()); } catch (e) { /* already unmounted */ } m.container.remove(); });
  mounted = [];
  window.matchMedia = saved.matchMedia; window.requestAnimationFrame = saved.raf; window.cancelAnimationFrame = saved.caf; Math.random = saved.random;
});

describe('null distribution: the tool\'s own functions against reference table values', () => {
  const T = (t, df) => ({ family: 't', stat: t, df, tails: 2 });
  const CHI = (x, df) => ({ family: 'chi', stat: x, df, tails: 1 });
  const F = (x, df1, df2) => ({ family: 'F', stat: x, df1, df2, tails: 1 });
  const Z = (z) => ({ family: 'z', stat: z, tails: 2 });

  it('alpha .05 cutoffs match the tables', () => {
    const C = core();
    expect(C.nullCrit(T(0, 10), 0.05)).toBeCloseTo(2.228, 3);
    expect(C.nullCrit(T(0, 26), 0.05)).toBeCloseTo(2.056, 3);
    expect(C.nullCrit(T(0, 1), 0.05)).toBeCloseTo(12.706, 2);
    expect(C.nullCrit(CHI(0, 1), 0.05)).toBeCloseTo(3.841, 3);
    expect(C.nullCrit(CHI(0, 2), 0.05)).toBeCloseTo(5.991, 3);
    expect(C.nullCrit(CHI(0, 10), 0.05)).toBeCloseTo(18.307, 3);
    expect(C.nullCrit(F(0, 2, 27), 0.05)).toBeCloseTo(3.354, 3);
    expect(C.nullCrit(F(0, 3, 36), 0.05)).toBeCloseTo(2.866, 3);
    expect(C.nullCrit(Z(0), 0.05)).toBeCloseTo(1.96, 3);
  });

  it('the shaded tail area at each cutoff is .05, and exact cases come out exact', () => {
    const C = core();
    expect(C.nullTailArea(T(2.228139, 10))).toBeCloseTo(0.05, 5);
    expect(C.nullTailArea(T(-2.228139, 10))).toBeCloseTo(0.05, 5);
    expect(C.nullTailArea(CHI(3.841459, 1))).toBeCloseTo(0.05, 5);
    expect(C.nullTailArea(F(3.354131, 2, 27))).toBeCloseTo(0.05, 5);
    expect(C.nullTailArea(Z(1.959964))).toBeCloseTo(0.05, 6);
    expect(C.nullTailArea(T(1, 1))).toBeCloseTo(0.5, 10);              // Cauchy: P(|T| >= 1) = 1/2
    expect(C.nullTailArea(CHI(2, 2))).toBeCloseTo(Math.exp(-1), 10);   // df 2: e^(-x/2)
    expect(C.nullTailArea(Z(1))).toBeCloseTo(0.3173105, 6);
    // F(1, df) is t squared with the same p.
    expect(C.nullTailArea(F(2.228139 * 2.228139, 1, 10))).toBeCloseTo(C.nullTailArea(T(2.228139, 10)), 8);
    // The tool's other offline t p-value (used by the CI lab) agrees.
    expect(C.nullTailArea(T(1.7, 14))).toBeCloseTo(C.tTwoTailedPOffline(1.7, 14), 6);
  });

  it('each drawn curve is a real density: closed-form spot checks and total area 1', () => {
    const C = core();
    expect(C.nullPdf(T(0, 1), 0)).toBeCloseTo(1 / Math.PI, 10);
    expect(C.nullPdf(CHI(0, 2), 3)).toBeCloseTo(0.5 * Math.exp(-1.5), 10);
    expect(C.nullPdf(Z(0), 0)).toBeCloseTo(0.3989423, 6);
    const area = (m, lo, hi) => { let s = 0; const n = 20000, h = (hi - lo) / n; for (let i = 0; i < n; i++) s += h * (C.nullPdf(m, lo + i * h) + C.nullPdf(m, lo + (i + 1) * h)) / 2; return s; };
    expect(area(T(0, 5), -60, 60)).toBeCloseTo(1, 3);
    expect(area(CHI(0, 4), 0, 60)).toBeCloseTo(1, 3);
    expect(area(F(0, 3, 20), 0, 200)).toBeCloseTo(1, 3);
    expect(area(Z(0), -8, 8)).toBeCloseTo(1, 6);
  });
});

describe('null distribution picture: geometry equals the numbers', () => {
  it('reads the statistic and df from the real test result', () => {
    const C = core();
    const r = C.ttestPaired(A, B);
    const m = C.nullModel(r);
    expect(m.family).toBe('t');
    expect(m.stat).toBe(r.t);
    expect(m.df).toBe(r.df);
    expect(m.tails).toBe(2);
    expect(m.pModel).toBeCloseTo(C.tTwoTailedPOffline(r.t, r.df), 6);
    const pear = C.nullModel(C.pearson(A, B));
    expect(pear.family).toBe('t');
    expect(pear.df).toBe(A.length - 2);
  });

  it('picks the right family for each kind of result', () => {
    const C = core();
    expect(C.nullModel({ test: 'One-way ANOVA', F: 4.2, dfBetween: 2, dfWithin: 27, p: 0.0257 })).toMatchObject({ family: 'F', df1: 2, df2: 27, tails: 1, pReported: 0.0257 });
    expect(C.nullModel({ test: 'Repeated-measures ANOVA', F: 4.2, dfCond: 2, dfError: 18 })).toMatchObject({ family: 'F', df1: 2, df2: 18 });
    expect(C.nullModel({ test: 'Chi-square goodness-of-fit', chiSquared: 1.45, df: 1 })).toMatchObject({ family: 'chi', df: 1, tails: 1 });
    expect(C.nullModel({ test: 'Kruskal-Wallis H test', H: 6.1, df: 2 })).toMatchObject({ family: 'chi', symbol: 'H', stat: 6.1 });
    expect(C.nullModel({ test: 'Mann-Whitney U test', U: 12, z: -2.1 })).toMatchObject({ family: 'z', stat: -2.1, tails: 2 });
    const two = { test: 'Two-way ANOVA', fA: 3, fB: 9, fAB: 1.5, dfA: 1, dfB: 2, dfAB: 2, dfWithin: 24, pA: 0.096, pB: 0.0012, pAB: 0.243 };
    expect(C.nullModel(two)).toMatchObject({ stat: 1.5, df1: 2, df2: 24, effect: 'AB' });
    expect(C.nullModel(two, 'A')).toMatchObject({ stat: 3, df1: 1, effect: 'A' });
    expect(C.nullModel(two, 'B')).toMatchObject({ stat: 9, df1: 2, effect: 'B' });
  });

  it('the striped shape has the area of the p-value, and its edges sit on the statistic', () => {
    const C = core();
    const cases = [
      C.nullModel({ test: 'x', t: 2.31, df: 10 }), C.nullModel({ test: 'x', t: -0.4, df: 30 }), C.nullModel({ test: 'x', t: 3.4, df: 7.6 }),
      C.nullModel({ test: 'x', chiSquared: 1.4523, df: 1 }), C.nullModel({ test: 'x', chiSquared: 7.22, df: 2 }), C.nullModel({ test: 'x', chiSquared: 14, df: 9 }),
      C.nullModel({ test: 'One-way ANOVA', F: 2.9, dfBetween: 3, dfWithin: 36 }), C.nullModel({ test: 'One-way ANOVA', F: 0.6, dfBetween: 1, dfWithin: 12 }),
      C.nullModel({ test: 'Mann-Whitney U test', z: -1.2 }),
    ];
    cases.forEach((m) => {
      const g = C.nullGeometry(m);
      expect(g.statOff).toBe(false);
      expect(Math.abs(g.drawnArea - m.pModel), JSON.stringify(m)).toBeLessThan(0.002);
      expect(g.statX).toBe(m.stat);
      if (m.tails === 2) {
        expect(g.tails.length).toBe(2);
        expect(g.tails[0][1]).toBeCloseTo(-Math.abs(m.stat), 12);
        expect(g.tails[1][0]).toBeCloseTo(Math.abs(m.stat), 12);
        expect(g.xMin).toBeCloseTo(-g.xMax, 12);
        expect(g.critLines).toEqual([-g.crit, g.crit]);
      } else {
        expect(g.tails).toEqual([[m.stat, g.xMax]]);
        expect(g.xMin).toBe(0);
      }
      // No drawn point leaves the frame.
      g.curve.forEach((pt) => { expect(pt[1]).toBeLessThanOrEqual(g.yMax); expect(g.sy(pt[1])).toBeGreaterThanOrEqual(g.pad.t - 1e-9); });
      expect(g.sx(g.xMin)).toBeCloseTo(g.pad.l, 9);
      expect(g.sx(g.xMax)).toBeCloseTo(g.W - g.pad.r, 9);
    });
  });

  it('a statistic far off the scale is pinned to the edge and flagged; the axis stays bounded', () => {
    const C = core();
    const m = C.nullModel({ test: 'x', t: -57.7, df: 14 });
    const g = C.nullGeometry(m);
    expect(g.statOff).toBe(true);
    expect(g.tails).toEqual([]);
    expect(g.statX).toBe(g.xMin);
    expect(g.xMax).toBeLessThanOrEqual(12);
    expect(m.pModel).toBeGreaterThan(0);
    const f = C.nullGeometry(C.nullModel({ test: 'One-way ANOVA', F: 18760, dfBetween: 2, dfWithin: 22 }));
    expect(f.statOff).toBe(true);
    expect(f.statX).toBe(f.xMax);
    expect(f.xMax).toBeLessThan(40);
  });

  it('hostile or incomplete results give no picture and never throw', () => {
    const C = core();
    [null, undefined, 'x', [], {}, { error: 'no' }, { t: 'x', df: 3 }, { t: NaN, df: 3 }, { t: 2, df: -1 }, { t: 2, df: Infinity }, { t: 2 }, { t: 1e300, df: 4 },
      { chiSquared: -1, df: 2 }, { chiSquared: 3, df: 0 }, { test: 'Two-way ANOVA' }, { test: 'One-way ANOVA', F: 3, dfBetween: 'a', dfWithin: 9 }, { test: 'Mann-Whitney U test', z: null },
    ].forEach((r) => { expect(C.nullModel(r), JSON.stringify(r)).toBeNull(); });
    expect(C.intervalModel({ test: 'One-sample t-test', ci95: ['a', {}], mean: 2 })).toBeNull();
    expect(C.intervalModel({ test: 'Paired-samples t-test', ci95: [NaN, 3], meanDiff: 2 })).toBeNull();
    expect(C.effectModel({ cohensD: Infinity })).toBeNull();
    // (Older code on this screen calls toFixed on p, ci95 and meanDiff, so those stay numeric or absent
    // here; the picture models above are the ones that take the hostile shapes.)
    const html = render(state({ lastTestType: 'ttest_paired', lastResult: { test: 'Paired-samples t-test', t: 1e308, df: 5, cohensD: Infinity, meanDiff: 3, n: 6, sd: 1 },
      permResult: { simStats: ['x', NaN, null, {}], observed: 2, pPerm: 0.5, moreExtreme: 'many', nReps: -4 } }));
    expect(html).toContain('statslab-tool-shell');
    expect(html).not.toContain('data-sl-fig="null-dist"');
    expect(html).not.toContain('data-sl-fig="perm-sim"');
    expect(html).toContain('data-sl-fig="perm-start"');
  });
});

describe('results screen shows the pictures', () => {
  it('a paired t-test gets the curve, the effect meter and the shuffle start; the label carries the tail area', () => {
    const C = core();
    const r = C.ttestPaired(A, B);
    const html = render(state({ lastTestType: 'ttest_paired', selectedTest: 'ttest_paired', lastResult: r, twoColData: { aLabel: 'Before', bLabel: 'After', a: A, b: B } }));
    expect(html).toContain('data-statslab-result-pictures="true"');
    expect(html).toContain('data-sl-fig="null-dist"');
    expect(html).toContain('data-sl-fig="effect-meter"');
    expect(html).toContain('data-sl-fig="perm-start"');
    expect(html).toContain('data-sl-fig="paired-lines"');
    const m = C.nullModel(r);
    expect(html).toContain('data-sl-null-p="' + String(m.pModel) + '"');
    expect(html).toContain('data-sl-stat="' + String(r.t) + '"');
    expect(html).toContain('data-sl-null-verdict="' + (m.pModel < 0.05 ? 'past' : 'inside') + '"');
    // Text inside the new pictures is 13 px in a 340-wide viewBox (12 px or more on a 390 px phone).
    const fig = html.slice(html.indexOf('data-sl-fig="null-dist"'), html.indexOf('</svg>', html.indexOf('data-sl-fig="null-dist"')));
    expect(fig).toContain('viewBox="0 0 340 ');
    (fig.match(/font-size="([\d.]+)"/g) || []).forEach((f) => expect(Number(f.replace(/[^\d.]/g, ''))).toBeGreaterThanOrEqual(13));
  });

  it('no result yet: no picture card (nothing is shown before a test is run)', () => {
    expect(render(state({ lastResult: null }))).not.toContain('data-statslab-result-pictures');
    expect(render(state({ mode: 'test', selectedTest: 'ttest_paired', twoColData: { aLabel: 'Before', bLabel: 'After', a: A, b: B } }))).not.toContain('data-sl-fig="null-dist"');
  });

  it('a test that does not use the two-column data no longer shows histograms of it', () => {
    const html = render(state({ selectedTest: 'chiSquareIndependence', lastTestType: 'chiSquareIndependence',
      lastResult: { test: 'Chi-square test of independence', chiSquared: 7.22, df: 2, cramersV: 0.147, n: 334 },
      twoColData: { aLabel: 'Left over A', bLabel: 'Left over B', a: A, b: B },
      chiIndepData: { rows: ['Right', 'Left'], cols: ['STEM', 'Hum', 'Arts'], table: [[120, 95, 65], [18, 14, 22]] } }));
    expect(html).toContain('data-sl-fig="share-bars"');
    expect(html).not.toContain('Histogram of Left over A');
  });
});

describe('interval line and effect meter', () => {
  it('the interval model carries the no-effect value and says whether it is inside', () => {
    const C = core();
    expect(C.intervalModel({ test: 'One-sample t-test', ci95: [1, 3], mean: 2, mu0: 0 })).toMatchObject({ lo: 1, hi: 3, est: 2, nullValue: 0, nullInside: false });
    expect(C.intervalModel({ test: 'One-sample t-test', ci95: [1, 3], mean: 2, mu0: 2.5 })).toMatchObject({ nullValue: 2.5, nullInside: true });
    expect(C.intervalModel({ test: 'Paired-samples t-test', ci95: [-3, 0.4], meanDiff: -1.3 })).toMatchObject({ nullValue: 0, nullInside: true });
    const iv = C.intervalModel({ test: "Independent t-test (Welch's)", ci95: [4.458, 8.075], meanDiff: 6.267 });
    expect(iv.nullInside).toBe(false);
    expect(iv.dMin).toBeLessThan(0);                       // the axis always reaches the no-effect value
    expect(iv.dMax).toBeGreaterThan(8.075);
    const pr = C.pearson([1, 2, 3, 4, 5], [2, 1, 4, 3, 5]);
    expect(C.intervalModel(pr)).toMatchObject({ dMin: -1, dMax: 1, est: pr.r, lo: pr.ci95[0], hi: pr.ci95[1], nullInside: true });
    expect(C.intervalModel({ test: 'Linear regression', ci95Slope: [0.116, 0.181], slope: 0.148 })).toMatchObject({ lo: 0.116, hi: 0.181, nullInside: false });
    expect(C.intervalModel({ test: 'One-way ANOVA', F: 3 })).toBeNull();
  });

  it('meter bands are the badge\'s bands, and the marker lands in the badge\'s band', () => {
    const C = core();
    const edges = (m) => m.bands.slice(1).map((b) => b.from);
    expect(edges(C.effectModel({ cohensD: 0.6 }))).toEqual([0.2, 0.5, 0.8]);
    expect(edges(C.effectModel({ etaSquared: 0.1 }))).toEqual([0.01, 0.06, 0.14]);
    expect(edges(C.effectModel({ r: -0.4 }))).toEqual([0.1, 0.3, 0.5]);
    expect(edges(C.effectModel({ cramersV: 0.147 }))).toEqual([0.1, 0.3, 0.5]);
    [['cohensD', 'd'], ['etaSquared', 'eta'], ['r', 'r'], ['cramersV', 'v']].forEach(([field, type]) => {
      [0, 0.005, 0.05, 0.1, 0.19, 0.2, 0.31, 0.5, 0.79, 0.8, 0.95].forEach((v) => {
        const m = C.effectModel({ [field]: v });
        expect(m.label, field + ' ' + v).toBe(C.effectSizeLabel(v, type).label);
        const band = m.bands.find((b) => v >= b.from && (v < b.to || b.to === m.max));
        expect(band.label, field + ' ' + v).toBe(m.label);
      });
    });
    const big = C.effectModel({ cohensD: -14.91 });
    expect(big).toMatchObject({ value: 14.91, max: 3, off: true, label: 'large' });
  });
});

describe('raw-data pictures', () => {
  it('a dot strip draws one dot per value, stacks ties, and caps what is drawn', () => {
    const C = core();
    const s = C.dotStrip([3, 1, 2, 2, 2, 'x', NaN], 1, 3, 10, 110, 5, 150);
    expect(s.total).toBe(5);
    expect(s.dots.length).toBe(5);
    expect(s.dots.filter((d) => d.value === 2).map((d) => d.level).sort()).toEqual([0, 1, 2]);
    expect(s.maxLevel).toBe(3);
    s.dots.forEach((d) => { expect(d.x).toBeGreaterThanOrEqual(10); expect(d.x).toBeLessThanOrEqual(110); });
    const big = C.dotStrip(Array.from({ length: 5000 }, (_, i) => i % 97), 0, 96, 10, 330, 4.5, 150);
    expect(big.total).toBe(5000);
    expect(big.shown).toBe(150);
    expect(big.dots.length).toBe(150);
    expect(C.dotStrip([], 0, 1, 0, 10, 4, 150).dots).toEqual([]);
    const flat = C.dotStrip([7, 7, 7, 7], 6, 8, 0, 100, 5, 150);
    expect(new Set(flat.dots.map((d) => d.x)).size).toBe(1);
    expect(flat.maxLevel).toBe(4);
  });

  it('paired lines count ups, downs and ties from every pair', () => {
    const C = core();
    expect(C.pairedCounts([[1, 2], [3, 3], [5, 4], [2, 9]])).toEqual({ up: 2, down: 1, same: 1, n: 4 });
    const html = render(state({ mode: 'test', selectedTest: 'ttest_paired', twoColData: { aLabel: 'Before', bLabel: 'After', a: A, b: B } }));
    const up = A.filter((v, i) => B[i] > v).length, down = A.filter((v, i) => B[i] < v).length, same = A.length - up - down;
    expect(html).toContain('data-sl-pairs="' + up + ',' + down + ',' + same + '"');
  });

  it('table bars: each row splits by its own counts, and the dashed lines are the pooled column shares', () => {
    const C = core();
    const s = C.tableShares([[120, 95, 65], [18, 14, 22]]);
    expect(s.grand).toBe(334);
    expect(s.pooled[0]).toBeCloseTo(138 / 334, 12);
    expect(s.pooled[1]).toBeCloseTo(109 / 334, 12);
    expect(s.rows[1]).toMatchObject({ total: 54, cells: [18, 14, 22] });
    // The pooled share is the expected count over the row total: E = row x col / N.
    expect(s.pooled[2] * s.rows[1].total).toBeCloseTo(54 * 87 / 334, 9);
    [null, [], [[1, 2]], [[1], [2]], ['a', 'b'], [[0, 0], [0, 0]]].forEach((t) => expect(C.tableShares(t)).toBeNull());
    expect(C.tableShares([[1, 'x', -4], [NaN, 2, 3]]).rows[0].cells).toEqual([1, 0, 0]);
  });

  it('the Data tab shows the picture for the loaded data; large and constant data still render', () => {
    const html = render(state({ mode: 'data', twoColData: { aLabel: 'Group A', bLabel: 'Group B', a: A, b: B } }));
    expect(html).toContain('data-statslab-data-picture="true"');
    expect(html).toContain('data-sl-fig="group-dots"');
    expect(render(state({ mode: 'data' }))).not.toContain('data-statslab-data-picture');
    const huge = Array.from({ length: 4000 }, (_, i) => (i * 7919) % 1000);
    const htmlBig = render(state({ mode: 'data', selectedTest: 'ttest_independent', twoColData: { aLabel: 'A', bLabel: 'B', a: huge, b: [5, 5, 5, 5] } }));
    expect(htmlBig).toContain('data-sl-fig="group-dots"');
    expect((htmlBig.match(/<circle/g) || []).length).toBeLessThan(400);
    expect(htmlBig).toContain('150 evenly picked dots');
    expect(htmlBig).not.toContain('NaN');
  });
});

describe('first screen: every sample card shows a small picture of its own data', () => {
  it('eleven cards, eleven pictures, each in the shape of its design, and none is an image for a screen reader', () => {
    const html = render(state({ mode: 'home', testsRun: 0 }));
    const kinds = (html.match(/data-sl-thumb="[a-z]+"/g) || []).map((s) => s.replace(/data-sl-thumb="|"/g, ''));
    expect(kinds).toEqual(['rows', 'pairs', 'scatter', 'rows', 'scatter', 'lines', 'bars', 'shares', 'rows', 'rows', 'scatter']);
    const thumbs = html.match(/<svg data-sl-thumb[^>]*>/g) || [];
    expect(thumbs.length).toBe(11);
    thumbs.forEach((t) => expect(t).toContain('aria-hidden="true"'));
    // The memory card's two rows hold one dot per value (15 + 15) and one mean mark per row.
    const first = html.slice(html.indexOf('data-sl-thumb="rows"'), html.indexOf('</svg>', html.indexOf('data-sl-thumb="rows"')));
    expect((first.match(/<circle/g) || []).length).toBe(30);
    expect((first.match(/<line/g) || []).length).toBe(2);
  });
});

describe('shuffle simulation: the animation only reveals shuffles that were already run', () => {
  function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  const dataState = () => state({ lastTestType: 'ttest_paired', selectedTest: 'ttest_paired', twoColData: { aLabel: 'Before', bLabel: 'After', a: A, b: B } });
  function makePerm(n) { Math.random = lcg(42); const perm = core().permutationTest(dataState(), 'ttest_paired', n || 200); Math.random = saved.random; return perm; }

  it('the last frame is the whole simulation and its striped count is the tool\'s count', () => {
    const C = core();
    const perm = makePerm(400);
    const end = C.permFrame(perm, 1);
    expect(end.done).toBe(true);
    expect(end.shown).toBe(perm.simStats.length);
    expect(end.extreme).toBe(perm.moreExtreme);
    expect(end.extremeBins.reduce((a, b) => a + b, 0)).toBe(perm.moreExtreme);
    expect(end.plain.reduce((a, b) => a + b, 0) + perm.moreExtreme).toBe(perm.simStats.length);
    expect(end.extreme / end.total).toBe(perm.pPerm);
    // One-sided statistics (F, H) count only the upper side.
    const one = C.permFrame({ simStats: [0.2, 1.1, 3.5, 4.2, 0.9], observed: 3.5, oneSided: true }, 1);
    expect(one.extreme).toBe(2);
    const twoSided = C.permFrame({ simStats: [-4, -1, 0.5, 3.5, 2], observed: 3.5, oneSided: false }, 1);
    expect(twoSided.extreme).toBe(2);
  });

  it('frames only ever add shuffles, in the order they were run', () => {
    const C = core();
    const perm = makePerm(400);
    const end = C.permFrame(perm, 1);
    let prev = 0;
    for (let i = 0; i <= 200; i++) {
      const fr = C.permFrame(perm, i / 200);
      expect(fr.shown).toBeGreaterThanOrEqual(prev);
      prev = fr.shown;
      const first = perm.simStats.slice(0, fr.shown);
      expect(fr.extreme).toBe(first.filter((v) => Math.abs(v) >= Math.abs(perm.observed)).length);
      fr.plain.forEach((c, b) => expect(c + fr.extremeBins[b]).toBeLessThanOrEqual(end.plain[b] + end.extremeBins[b]));
      if (fr.shown > 0) expect(fr.last).toBe(perm.simStats[fr.shown - 1]);
    }
    expect(C.permShownAt(1000, 0)).toBe(0);
    expect(C.permShownAt(1000, 0.44)).toBeLessThanOrEqual(8);     // the slow start: one at a time
    expect(C.permShownAt(1000, 1)).toBe(1000);
    expect(C.permShownAt(1000, 7)).toBe(1000);
    expect(C.permShownAt(5, 0.5)).toBe(2);
    expect(C.permShownAt(1000, NaN)).toBe(0);
  });

  it('hostile saved simulations are filtered, not drawn', () => {
    const C = core();
    expect(C.permFrame(null, 1)).toBeNull();
    expect(C.permFrame({ error: 'x' }, 1)).toBeNull();
    expect(C.permFrame({ simStats: ['a', NaN], observed: 1 }, 1)).toBeNull();
    expect(C.permFrame({ simStats: [1, 'a', NaN, 2, Infinity], observed: 1.5 }, 1)).toMatchObject({ total: 2, extreme: 1 });
    expect(C.permFrame({ simStats: [3, 3, 3], observed: 3 }, 1)).toMatchObject({ total: 3, extreme: 3 });
  });

  function rafHarness(reduced) {
    const q = []; let cancelled = 0; const listeners = [];
    const mq = { matches: !!reduced, addEventListener: (_n, fn) => listeners.push(fn), removeEventListener: (_n, fn) => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); } };
    window.matchMedia = () => mq;
    window.requestAnimationFrame = (fn) => { q.push(fn); return q.length; };
    window.cancelAnimationFrame = () => { cancelled++; };
    return { step: (ts) => { const fns = q.splice(0); React.act(() => { fns.forEach((fn) => fn(ts)); }); }, pending: () => q.length, cancelled: () => cancelled, listeners, mq };
  }
  const sim = (m) => m.container.querySelector('[data-sl-fig="perm-sim"]');

  it('reduced motion: the finished picture and its sentence appear at once', async () => {
    const H = rafHarness(true);
    const perm = makePerm(200);
    const m = mount({ ...dataState(), lastResult: core().ttestPaired(A, B), permResult: perm });
    expect(sim(m).getAttribute('data-sl-perm-done')).toBe('true');
    expect(sim(m).getAttribute('data-sl-perm-shown')).toBe(String(perm.simStats.length));
    expect(sim(m).getAttribute('data-sl-perm-extreme-total')).toBe(String(perm.moreExtreme));
    expect(H.pending()).toBe(0);
    expect(sim(m).textContent).toContain(perm.moreExtreme + ' of ' + perm.simStats.length);
    expect(sim(m).textContent).toContain('This is a simulation');
    await new Promise((res) => setTimeout(res, 80));
    expect(document.getElementById('allo-live-statslab').textContent).toContain('Shuffle simulation finished');
  });

  it('with motion: starts empty, fills in order, ends on the same outcome, and stops when the student leaves', () => {
    const H = rafHarness(false);
    const perm = makePerm(200);
    const m = mount({ ...dataState(), lastResult: core().ttestPaired(A, B), permResult: perm });
    expect(sim(m).getAttribute('data-sl-perm-shown')).toBe('0');
    expect(sim(m).getAttribute('data-sl-perm-done')).toBe('false');
    expect(sim(m).textContent).not.toContain('This is a simulation');
    H.step(1000); H.step(2000);                      // 1 s into the run
    const early = Number(sim(m).getAttribute('data-sl-perm-shown'));
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThanOrEqual(8);
    expect(sim(m).querySelector('[data-sl-perm-latest]')).not.toBeNull();
    H.step(1000 + 5000);
    const mid = Number(sim(m).getAttribute('data-sl-perm-shown'));
    expect(mid).toBeGreaterThan(early);
    expect(mid).toBeLessThan(perm.simStats.length);
    expect(sim(m).querySelector('[data-sl-perm-latest]')).toBeNull();
    H.step(1000 + 7000);
    expect(sim(m).getAttribute('data-sl-perm-done')).toBe('true');
    expect(sim(m).getAttribute('data-sl-perm-extreme-total')).toBe(String(perm.moreExtreme));
    expect(H.pending()).toBe(0);
    // Replay, then leave mid-run: the frame request is cancelled and the listener removed.
    const replay = [...m.container.querySelectorAll('button')].find((b) => /Replay these shuffles/.test(b.textContent));
    React.act(() => { replay.click(); });
    expect(sim(m).getAttribute('data-sl-perm-done')).toBe('false');
    H.step(10); H.step(900);
    const before = H.cancelled();
    React.act(() => { m.root.unmount(); });
    expect(H.cancelled()).toBeGreaterThan(before);
    expect(H.listeners.length).toBe(0);
    expect(() => H.step(5000)).not.toThrow();
  });

  it('turning reduced motion on mid-run jumps to the finished picture', () => {
    const H = rafHarness(false);
    const perm = makePerm(200);
    const m = mount({ ...dataState(), lastResult: core().ttestPaired(A, B), permResult: perm });
    H.step(0); H.step(700);
    expect(sim(m).getAttribute('data-sl-perm-done')).toBe('false');
    H.mq.matches = true;
    H.listeners.slice().forEach((fn) => fn({ matches: true }));
    H.step(760);
    expect(sim(m).getAttribute('data-sl-perm-done')).toBe('true');
    expect(sim(m).getAttribute('data-sl-perm-extreme-total')).toBe(String(perm.moreExtreme));
  });
});

describe('decision map', () => {
  it('marks only the branches the answers picked, and every leaf is a real test', () => {
    const C = core();
    expect(C.decisionPath({})).toEqual([]);
    expect(C.decisionPath({ q1: 'means' })).toEqual(['0']);
    expect(C.decisionPath({ q1: 'means', q2: 2 })).toEqual(['0', '0.0']);
    expect(C.decisionPath({ q1: 'means', q2: 3 })).toEqual(['0', '0.1']);
    expect(C.decisionPath({ q1: 'counts', q2: 3 })).toEqual(['2']);
    expect(C.decisionPath(null)).toEqual([]);
    const leaves = [];
    (function walk(nodes) { nodes.forEach((n) => { if (n.test) leaves.push(n.test); else walk(n.children); }); })(C.decisionTree());
    expect(leaves.length).toBe(12);
    expect(new Set(leaves).size).toBe(12);
    const html = render(state({ mode: 'wizard', wizardStep: 2, wizardAnswers: { q1: 'means', q2: 2 } }));
    expect(html).toContain('data-statslab-decision-map="true"');
    leaves.forEach((t) => expect(html).toContain('data-sl-map-test="' + t + '"'));
    expect((html.match(/data-sl-map-on="true"/g) || []).length).toBe(2);
    expect(html).toContain('Step 3: Are the two groups same subjects');   // the step questions are still there
  });

  it('picking a leaf on the map chooses that test and opens Run a test', () => {
    const m = mount(state({ mode: 'wizard' }));
    const leaf = m.container.querySelector('[data-sl-map-test="chiSquareIndependence"]');
    React.act(() => { leaf.click(); });
    expect(m.container.querySelector('#sl-test-select').value).toBe('chiSquareIndependence');
  });
});
