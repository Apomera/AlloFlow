// Fraction Lab visuals (2026-11-29): every drawn length or area equals the fraction it shows, equal parts are
// equal, re-cut bars keep the same shaded length, number-line positions equal the value, nothing is revealed
// before the student commits, and hostile saved state cannot break or freeze the pictures.
// Fail-first: FRV_SRC=C:/tmp/steam_visuals_1129/fractions/start.js npx vitest run tests/fractions_visuals_1129.test.js
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SRC = process.env.FRV_SRC || 'stem_lab/stem_tool_fractions.js';
const X0 = 18, X1 = 322; // the figures' number-line ends in viewBox units
const close = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-6;
let root;
beforeEach(() => {
  const drawing = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (k === 'createRadialGradient' || k === 'createLinearGradient') ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 20 }) : () => {}) });
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue(drawing);
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  resetStemLab(); document.body.innerHTML = '<div id="root"></div>';
  delete window.__FractionsCore;
  loadTool(SRC, 'fractionViz'); window.__fracTabTracked = true;
});
afterEach(async () => { if (root) await React.act(() => root.unmount()); root = null; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const geo = () => (window.__FractionsCore && window.__FractionsCore.frvGeometry) || {};
const core = () => window.__FractionsCore;
async function mount(patch = {}) {
  let latest; const awardXP = vi.fn();
  function App() {
    const [state, setState] = React.useState({ _fractions: { navMode: 'learn', tab: 'practice', ...patch } });
    latest = state;
    return window.StemLab._registry.fractionViz.render(makeCtx({ toolData: state, setToolData: setState, awardXP }));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  return { state: () => latest._fractions, awardXP };
}
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
async function click(label) {
  const el = $$('button').find((b) => b.textContent.trim() === label || b.getAttribute('aria-label') === label);
  expect(el, label).toBeTruthy();
  await React.act(() => el.click());
}
function filledWidth(svgOrGroup) { return [...svgOrGroup.querySelectorAll('rect[data-frv-piece="filled"]')].reduce((s, r) => s + Number(r.getAttribute('width')), 0); }
function markerX(fig, label) { const c = $('[data-frv-fig="' + fig + '"] circle[data-frv-marker="' + label + '"]'); expect(c, fig + ' marker ' + label).toBeTruthy(); return Number(c.getAttribute('cx')); }

describe('pure geometry', () => {
  it('cuts every whole into d EQUAL pieces and shades exactly n/d of the unit', () => {
    const { frvStrip } = geo();
    for (let d = 1; d <= 20; d++) for (let n = 0; n <= d; n++) {
      const s = frvStrip(n, d, 10, 300);
      expect(s.pieces).toHaveLength(d);
      s.pieces.forEach((p, i) => { expect(close(p.w, 300 / d)).toBe(true); expect(close(p.x, 10 + i * 300 / d)).toBe(true); });
      const shaded = s.pieces.filter((p) => p.filled).reduce((a, p) => a + p.w, 0);
      expect(close(shaded, n / d * 300)).toBe(true);
      expect(close(s.shadedLength, n / d * 300)).toBe(true);
    }
  });
  it('draws an improper fraction as more than one whole', () => {
    const s = geo().frvStrip(7, 4, 0, 100);
    expect(s.wholes).toBe(2); expect(s.pieces).toHaveLength(8); expect(s.pieces.filter((p) => p.filled)).toHaveLength(7);
    expect(close(s.shadedLength, 175)).toBe(true);
  });
  it('re-cut rows keep the same value and the same shaded length', () => {
    const { frvRecutRows, frvStrip } = geo();
    for (const [n, d] of [[1, 2], [2, 3], [3, 4], [5, 6], [7, 4], [0, 5]]) {
      const rows = frvRecutRows(n, d, [1, 2, 3]);
      expect(rows.map((r) => r.d)).toEqual([d, 2 * d, 3 * d]);
      const lengths = rows.map((r) => frvStrip(r.n, r.d, 0, 240, 2).shadedLength);
      lengths.forEach((L) => expect(close(L, n / d * 240)).toBe(true));
    }
    expect(frvRecutRows(1, 0)).toEqual([]);
    expect(frvRecutRows('x', 4)).toEqual([]);
  });
  it('the join model agrees with independent fraction arithmetic for every small case', () => {
    const { frvJoinModel } = geo(); const norm = core().normalizeFractionPair;
    for (let d1 = 1; d1 <= 6; d1++) for (let d2 = 1; d2 <= 6; d2++) for (let n1 = 0; n1 <= 7; n1++) for (let n2 = 0; n2 <= 7; n2++) {
      const add = frvJoinModel('add', n1, d1, n2, d2), sub = frvJoinModel('sub', n1, d1, n2, d2);
      expect(add.result).toEqual(norm(n1 * d2 + n2 * d1, d1 * d2));
      expect(sub.result).toEqual(norm(n1 * d2 - n2 * d1, d1 * d2));
      expect(close(add.bStart, n1 / d1)).toBe(true);
      expect(close(sub.bStart + n2 / d2, n1 / d1)).toBe(true);
      expect(add.lo).toBe(0); expect(add.hi).toBeGreaterThanOrEqual(Math.ceil(add.resultValue));
      expect(sub.lo).toBeLessThanOrEqual(Math.min(0, sub.resultValue));
    }
  });
  it('rejects hostile operands instead of drawing them', () => {
    const { frvJoinModel, frvFraction } = geo();
    for (const bad of [[1, 0], [1, 1e9], [NaN, 2], ['abc', 2], [1.5, 2], [-1, 2], [21, 2], [1, Infinity]]) {
      expect(frvJoinModel('add', bad[0], bad[1], 1, 2).ok).toBe(false);
      expect(frvFraction(bad[0], bad[1])).toBeNull();
    }
  });
  it('division groups lay B end to end along A and stop exactly at A', () => {
    const { frvDivisionStrip } = geo(); const model = core().buildFractionQuantityModel;
    const m = model('div', 7, 4, 3, 4);
    const all = frvDivisionStrip(m, m.groupSteps);
    expect(all.groups.map((g) => [g.start, g.end, g.full])).toEqual([[0, 0.75, true], [0.75, 1.5, true], [1.5, 1.75, false]]);
    expect(close(all.covered, 7 / 4)).toBe(true);
    expect(frvDivisionStrip(m, 0).groups).toEqual([]);
    expect(close(frvDivisionStrip(m, 1).covered, 0.75)).toBe(true);
    for (let n1 = 0; n1 <= 6; n1++) for (let d1 = 1; d1 <= 5; d1++) for (let n2 = 1; n2 <= 5; n2++) for (let d2 = 1; d2 <= 5; d2++) {
      const mm = model('div', n1, d1, n2, d2); const s = frvDivisionStrip(mm, mm.groupSteps);
      expect(close(s.covered, n1 / d1)).toBe(true);
      expect(s.groups.filter((g) => g.full)).toHaveLength(Math.floor((n1 * d2) / (d1 * n2) + 1e-9));
      s.groups.filter((g) => g.full).forEach((g) => expect(close(g.end - g.start, n2 / d2)).toBe(true));
    }
    expect(frvDivisionStrip(model('div', 1, 2, 0, 3), 1)).toBeNull();
  });
  it('area-model bands: A band is A of the unit, B band is B, the overlap is A × B', () => {
    const { frvProductBand } = geo();
    for (const [n1, d1, n2, d2] of [[3, 4, 2, 3], [7, 4, 3, 2], [1, 1, 1, 1], [0, 3, 2, 5], [5, 2, 1, 6]]) {
      const rows = Math.max(n1, d1), cols = Math.max(n2, d2);
      let both = 0, aBand = 0, bBand = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const band = frvProductBand(r, c, n1, d1, n2, d2);
        if (band === 'both') both++;
        // inside one unit of width, the A band (with the overlap) is A tall; inside one unit of height, the B band is B wide
        if (c < d2 && (band === 'a' || band === 'both')) aBand++;
        if (r < d1 && (band === 'b' || band === 'both')) bBand++;
      }
      // every cell is 1/(d1*d2) of a square unit
      expect(both).toBe(n1 * n2);
      expect(close(aBand / (d1 * d2), n1 / d1)).toBe(true);
      expect(close(bBand / (d1 * d2), n2 / d2)).toBe(true);
    }
  });
  it('number-line positions are linear in the value', () => {
    const { frvLineX } = geo();
    expect(frvLineX(0, 0, 1, X0, X1)).toBe(X0); expect(frvLineX(1, 0, 1, X0, X1)).toBe(X1);
    expect(close(frvLineX(0.375, 0, 1, X0, X1), X0 + 0.375 * (X1 - X0))).toBe(true);
    expect(close(frvLineX(-0.25, -1, 1, X0, X1), X0 + 0.375 * (X1 - X0))).toBe(true);
  });
});

describe('Build: number line under the model', () => {
  it('puts the point and the colored rail at n/d', async () => {
    await mount({ pieces: { numerator: 3, denominator: 8 } });
    expect(close(markerX('build-line', '3/8'), X0 + 3 / 8 * (X1 - X0))).toBe(true);
    expect($('[data-frv-fig="build-line"] [data-frv-rail]').getAttribute('data-frv-rail')).toBe((3 / 8).toFixed(6));
    expect($$('[data-frv-fig="build-line"] [data-frv-minor]')).toHaveLength(7);
  });
  it('an open "how many pieces are filled?" challenge shows no numerals for the answer until it is checked', async () => {
    const question = 'Look at the shaded pieces. How many pieces are filled?';
    await mount({ pieces: { numerator: 3, denominator: 8 }, challenge: { type: 'identify', question, answer: 3 } });
    const grid = () => $('.fraction-lab-practice-grid').textContent;
    expect($('#fraction-practice-title').textContent).toBe('Count the shaded parts');
    expect(grid()).not.toContain('3/8'); expect(grid()).not.toContain('0.375'); expect(grid()).not.toContain('37.5');
    expect($('[data-frv-fig="build-line"] circle[data-frv-marker]')).toBeNull();
    expect($('[data-frv-fig="build-line"] circle')).toBeTruthy();
    if (root) await React.act(() => root.unmount());
    await mount({ pieces: { numerator: 3, denominator: 8 }, challenge: { type: 'identify', question, answer: 3, answered: true } });
    expect(grid()).toContain('3/8'); expect(grid()).toContain('37.5');
  });
  it('a huge or broken saved denominator cannot freeze Build or draw thousands of parts', async () => {
    await mount({ pieces: { numerator: 3, denominator: 400 } });
    expect($$('.fraction-lab-strip-segment').length).toBeLessThanOrEqual(20);
    if (root) await React.act(() => root.unmount());
    await mount({ pieces: { numerator: 'x', denominator: 0 } });
    expect($$('.fraction-lab-strip-segment').length).toBeLessThanOrEqual(20);
    expect($('[data-fraction-practice-grid], .fraction-lab-practice-grid')).toBeTruthy();
  });
});

describe('Compare', () => {
  const cmp = (extra = {}) => ({ navMode: 'practice', tab: 'compare', mode: 'bar', num1: 2, den1: 3, num2: 3, den2: 4, ...extra });
  it('both fractions sit on ONE whole: shaded widths equal the values', async () => {
    await mount(cmp());
    const fig = $('[data-frv-fig="compare-same"]'); expect(fig).toBeTruthy();
    const groupsA = [...fig.querySelectorAll('rect[data-frv-piece]')].filter((r) => Number(r.getAttribute('y')) < 60);
    const groupsB = [...fig.querySelectorAll('rect[data-frv-piece]')].filter((r) => Number(r.getAttribute('y')) > 60);
    const sum = (list) => list.filter((r) => r.getAttribute('data-frv-piece') === 'filled').reduce((s, r) => s + Number(r.getAttribute('width')), 0);
    expect(close(sum(groupsA), 2 / 3 * (X1 - X0))).toBe(true);
    expect(close(sum(groupsB), 3 / 4 * (X1 - X0))).toBe(true);
    expect($$('[data-frv-fig="compare-same"] [data-frv-benchmark="half"]')).toHaveLength(1);
    await click('Cut both into same-size pieces');
    expect($$('[data-frv-fig="compare-same"] rect[data-frv-piece]')).toHaveLength(24);
    expect($$('[data-frv-fig="compare-same"] rect[data-frv-piece="filled"]')).toHaveLength(8 + 9);
  });
  it('a waiting quiz shows no verdict: no decimals, no percents, no line positions, no aligned bars', async () => {
    const quiz = { n1: 2, d1: 3, n2: 3, d2: 4, answer: '3/4', opts: ['2/3', '3/4', 'They are equal'], answered: false };
    await mount(cmp({ quiz }));
    expect($('[data-frv-fig="compare-same"]')).toBeNull();
    expect($$('[data-frv-readouts="hidden"]')).toHaveLength(2);
    expect($$('[data-compare-wholes]').length).toBe(2);
    const cards = $$('[data-frv-readouts]').map((e) => e.textContent).join(' ');
    expect(cards).not.toMatch(/%|0\.\d/);
    const lineText = [...$('[data-compare-line]').querySelectorAll('text')].map((t) => t.textContent);
    expect(lineText).not.toContain('A'); expect(lineText).not.toContain('B');
    await click('3/4');
    expect($('[data-frv-fig="compare-same"]')).toBeTruthy();
    expect([...$('[data-compare-line]').querySelectorAll('text')].map((t) => t.textContent)).toContain('A');
    expect($$('[data-frv-readouts="shown"]')).toHaveLength(2);
  });
  it('marks the 1/2 benchmark on the comparison number line', async () => {
    await mount(cmp());
    expect($$('[data-compare-line] [data-compare-half]')).toHaveLength(1);
  });
  it('negative values carried from operations draw no same-whole bars (the signed line still shows them)', async () => {
    await mount(cmp({ num1: -7, den1: 4, num2: 0, den2: 4 }));
    expect($('[data-frv-fig="compare-same"]')).toBeNull();
    expect($('[data-compare-line]')).toBeTruthy();
  });
});

describe('Equivalents: the same bar re-cut', () => {
  it('every A row has the same shaded length; the guide sits at A; an equivalent B ends on it', async () => {
    await mount({ navMode: 'practice', tab: 'equivalents', num1: 1, den1: 2, num2: 3, den2: 6 });
    const rows = $$('[data-frv-fig="equiv-recut"] [data-frv-row]');
    const aRows = rows.filter((r) => r.getAttribute('data-frv-row') !== 'b');
    expect(aRows.map((r) => r.getAttribute('data-frv-row'))).toEqual(['k1', 'k2', 'k3']);
    const L = (r) => Number(r.getAttribute('data-frv-shaded-length'));
    aRows.forEach((r) => { expect(close(L(r), 0.5 * (X1 - X0))).toBe(true); expect(close(filledWidth(r), L(r))).toBe(true); });
    expect(aRows.map((r) => r.querySelectorAll('rect[data-frv-piece]').length)).toEqual([2, 4, 6]);
    const b = rows.find((r) => r.getAttribute('data-frv-row') === 'b');
    expect(close(L(b), L(aRows[0]))).toBe(true);
    expect($('[data-frv-guide]').getAttribute('data-frv-guide')).toBe((0.5).toFixed(6));
    expect(document.body.textContent).toContain('B ends on the dashed line');
  });
  it('shows the simplest form when A is not simplified, and handles hostile input without a picture', async () => {
    await mount({ navMode: 'practice', tab: 'equivalents', num1: 2, den1: 4, num2: 1, den2: 3 });
    expect($$('[data-frv-fig="equiv-recut"] [data-frv-row]').map((r) => r.getAttribute('data-frv-row'))).toEqual(['simp', 'k1', 'k2', 'k3', 'b']);
    expect(document.body.textContent).toContain('B does not end on the dashed line');
    if (root) await React.act(() => root.unmount());
    await mount({ navMode: 'practice', tab: 'equivalents', num1: 5, den1: 99999, num2: 1, den2: 3 });
    expect($('[data-frv-fig="equiv-recut"]')).toBeNull();
    expect(document.body.textContent).toContain('Use whole numbers up to 60');
  });
});

describe('Operations: join and take away', () => {
  const ops = (extra = {}) => ({ navMode: 'practice', tab: 'operations', opMode: 'add', num1: 1, den1: 2, num2: 1, den2: 4, ...extra });
  it('walks own pieces -> same-size pieces -> join, and the joined end equals the sum', async () => {
    const app = await mount(ops());
    expect($('[data-frv-mover]').getAttribute('data-frv-mover')).toBe('home');
    expect($('[data-frv-caption]').textContent).toContain('different sizes');
    await click('2. Same-size pieces');
    expect($('[data-frv-caption]').textContent).toContain('Cut every whole into 4 equal parts');
    // both rows now use pieces of the same width
    const widths = new Set($$('[data-frv-fig="op-join"] rect[data-frv-piece]').map((r) => Number(r.getAttribute('width')).toFixed(6)));
    expect(widths.size).toBe(1);
    await click('3. Join');
    const mover = $('[data-frv-mover]');
    expect(mover.getAttribute('data-frv-mover')).toBe('moved');
    expect(close(mover.getAttribute('data-frv-dx'), 0.5 * (X1 - X0))).toBe(true);
    expect(close(markerX('op-join', '= 3/4'), X0 + 0.75 * (X1 - X0))).toBe(true);
    expect($('[data-frv-caption]').textContent).toContain('That is 3/4');
    expect($('[data-frv-caption]').getAttribute('aria-live')).toBe('polite');
    expect(app.awardXP).not.toHaveBeenCalled();
    expect($$('[data-fraction-operations] [data-fraction-model="bar"]')).toHaveLength(0);
  });
  it('a sum past one whole draws two wholes and lands past 1', async () => {
    await mount(ops({ num1: 3, den1: 4, num2: 2, den2: 3, opJoinStep: 3 }));
    const unit = (X1 - X0) / 2;
    expect(close(markerX('op-join', '= 17/12'), X0 + 17 / 12 * unit)).toBe(true);
    expect($$('[data-frv-fig="op-join"] [data-frv-whole]').length).toBeGreaterThanOrEqual(4);
  });
  it('subtraction takes B off the end of A; a negative result goes left of zero', async () => {
    await mount(ops({ opMode: 'sub', num1: 3, den1: 4, num2: 1, den2: 2, opJoinStep: 3 }));
    expect(close(markerX('op-join', '= 1/4'), X0 + 0.25 * (X1 - X0))).toBe(true);
    expect(close($('[data-frv-taken]').getAttribute('data-frv-taken'), 0.5)).toBe(true);
    if (root) await React.act(() => root.unmount());
    await mount(ops({ opMode: 'sub', num1: 1, den1: 4, num2: 1, den2: 2, opJoinStep: 3 }));
    expect(close(markerX('op-join', '= -1/4'), X0 + 0.75 / 2 * (X1 - X0))).toBe(true);
    expect($('[data-frv-below-zero]')).toBeTruthy();
    expect($('[data-frv-caption]').textContent).toContain('goes past zero');
  });
  it('signed mode keeps its own prediction gate: no join picture', async () => {
    await mount(ops({ signedFractions: true, num1: -1 }));
    expect($('[data-frv-fig="op-join"]')).toBeNull();
  });
  it('hostile saved operands draw no join picture and do not throw', async () => {
    await mount(ops({ den1: 0 }));
    expect($('[data-frv-fig="op-join"]')).toBeNull();
    if (root) await React.act(() => root.unmount());
    await mount(ops({ num1: 1e9, opJoinStep: 99 }));
    expect($('[data-frv-fig="op-join"]')).toBeNull();
  });
  it('multiplication: the overlap is A × B, the bands are A and B, and nothing shows before the prediction is checked', async () => {
    await mount(ops({ opMode: 'mul', num1: 3, den1: 4, num2: 2, den2: 3 }));
    expect($$('[data-product-band="both"]')).toHaveLength(6);
    expect($$('[data-product-band="a"]').length + 6).toBe(3 * 3);
    expect($$('[data-product-band="b"]').length + 6).toBe(4 * 2);
    expect($('[data-frv-mul-legend]').textContent).toContain('3/4 of the height');
    if (root) await React.act(() => root.unmount());
    await mount(ops({ opMode: 'mul', num1: 3, den1: 4, num2: 2, den2: 3, opMagnitudePredict: true }));
    expect($('[data-product-band]')).toBeNull();
    expect($('[data-frv-mul-legend]')).toBeNull();
  });
  it('division: groups of B measured along A follow the walkthrough step', async () => {
    await mount(ops({ opMode: 'div', num1: 7, den1: 4, num2: 3, den2: 4 }));
    const covered = () => Number($('[data-frv-div-covered]').getAttribute('data-frv-div-covered'));
    expect(close(covered(), 7 / 4)).toBe(true);
    expect($$('[data-frv-group="full"]')).toHaveLength(2);
    expect($$('[data-frv-group="partial"]')).toHaveLength(1);
    await click('Start grouping');
    expect(close(covered(), 0)).toBe(true); expect($$('[data-frv-group]')).toHaveLength(0); expect($('[data-frv-next-group]')).toBeTruthy();
    await click('Next group');
    expect(close(covered(), 0.75)).toBe(true);
    const g = $('[data-frv-group="full"]');
    expect(close(g.getAttribute('data-frv-group-end'), 0.75)).toBe(true);
  });
});

describe('Compare strips and Converter', () => {
  it('each strip is a point at its own value on one number line', async () => {
    await mount({ navMode: 'learn', tab: 'numberline', strips: [{ id: 'a', n: 1, d: 2 }, { id: 'b', n: 2, d: 3 }, { id: 'c', n: 5, d: 4 }, { id: 'z', n: 'x', d: 0 }] });
    const unit = (X1 - X0) / 2;
    expect(close(markerX('strips-line', '1/2'), X0 + 0.5 * unit)).toBe(true);
    expect(close(markerX('strips-line', '2/3'), X0 + 2 / 3 * unit)).toBe(true);
    expect(close(markerX('strips-line', '5/4'), X0 + 1.25 * unit)).toBe(true);
    expect($$('[data-frv-fig="strips-line"] circle[data-frv-marker]')).toHaveLength(3);
  });
  it('converter: the bar and the decimal point both end at n/d, past 1 for an improper fraction', async () => {
    await mount({ navMode: 'practice', tab: 'converter', convNum: 7, convDen: 4 });
    const fig = $('[data-frv-fig="converter"]'); expect(fig).toBeTruthy();
    const unit = (X1 - X0) / 2;
    expect(close(filledWidth(fig), 1.75 * unit)).toBe(true);
    expect(close(Number(fig.querySelector('circle').getAttribute('cx')), X0 + 1.75 * unit)).toBe(true);
    expect(fig.textContent).toContain('7/4 = 1.75');
    if (root) await React.act(() => root.unmount());
    await mount({ navMode: 'practice', tab: 'converter', convNum: 99, convDen: 1 });
    expect($('[data-frv-fig="converter"]')).toBeNull();
  });
});

describe('motion and rewards', () => {
  it('motion is CSS-only and the reduced-motion media query turns it off live', async () => {
    await mount({ navMode: 'practice', tab: 'operations', opMode: 'add', num1: 1, den1: 2, num2: 1, den2: 4 });
    const css = document.getElementById('allo-fractions-frv-1129-css');
    expect(css).toBeTruthy();
    expect(css.textContent).toMatch(/@media \(prefers-reduced-motion:reduce\)\{\.frv-slide\{transition:none!important\}\.frv-late\{animation:none!important\}\}/);
  });
  it('looking at and stepping through pictures awards no XP and writes no mastery data', async () => {
    const app = await mount({ navMode: 'practice', tab: 'operations', opMode: 'add', num1: 1, den1: 2, num2: 1, den2: 4 });
    const before = JSON.stringify({ s: app.state().score, b: app.state().badges });
    await click('2. Same-size pieces'); await click('3. Join'); await click('1. Own pieces');
    expect(app.awardXP).not.toHaveBeenCalled();
    expect(JSON.stringify({ s: app.state().score, b: app.state().badges })).toBe(before);
  });
});
