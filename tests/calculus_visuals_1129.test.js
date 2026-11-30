// Calculus visuals pass (2026-11-29): the secant's rise and run, the shrink-h run, the slope strip that
// traces f′, the "add the pieces" and "watch n grow" runs on the Integral graph, and readable plot text.
// Every drawn slope, area and sum must equal the tool's own numbers. Fail-first: run this file with
// CALCULUS_VISUALS_FILE=C:/tmp/steam_visuals_1129/calculus/start.js and the new-picture tests go red.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.CALCULUS_VISUALS_FILE || 'stem_lab/stem_tool_calculus.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null, container = null, errors = [], reduce = false, C = null;

beforeEach(() => {
  resetStemLab();
  reduce = false;
  window.matchMedia = (q) => ({ matches: /reduce/.test(q) ? reduce : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy({ measureText: () => ({ width: 20 }), createLinearGradient: () => ({ addColorStop() {} }) }, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } }));
  errors = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a.map(String).join(' ').slice(0, 400)); });
  loadTool(FILE, 'calculus');
  C = window.__CalculusCore;
  container = document.createElement('div');
  document.body.appendChild(container);
});
afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  root = null;
  container.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function mount(init, extra) {
  const out = { latest: null, xp: [], said: [] };
  function App() {
    const [state, setState] = React.useState({ calculus: Object.assign({}, init || {}) });
    out.latest = state.calculus;
    return window.StemLab._registry.calculus.render(makeCtx(Object.assign({ toolData: state, setToolData: setState, awardXP: (id, n, why) => out.xp.push([id, n, why]), addToast: () => {}, announceToSR: (m) => out.said.push(String(m)), gradeBand: 'g912', gradeLevel: '11th Grade' }, extra || {})));
  }
  root = ReactDOMClient.createRoot(container);
  await React.act(async () => root.render(React.createElement(App)));
  return out;
}
const q = (s) => container.querySelector(s);
const qa = (s) => [...container.querySelectorAll(s)];
const num = (el, attr) => +el.getAttribute(attr);
async function click(el) { await React.act(async () => { el.click(); }); }
// One frame per step: each frame's timer is scheduled by an effect after React commits the last one.
async function tick(ms, step) { const s = step || 100; for (let t = 0; t < ms; t += s) await React.act(async () => { vi.advanceTimersByTime(Math.min(s, ms - t)); }); }
const sq = (x) => x * x;

describe('picture helpers agree with the tool’s own numbers', () => {
  it('the secant slope is the difference quotient the secant table prints, and closes in on f′', () => {
    const f = Math.sin, df = Math.cos;
    const rows = C.secantRows(f, df, 0);
    for (const r of rows) {
      expect(C.secantGeometry(f, 0, r.h, 'forward').slope).toBe(r.forward);
      expect(C.secantGeometry(f, 0, r.h, 'centred').slope).toBe(r.centred);
    }
    // d/dx sin at 0 is 1; x² at 1.5 has slope 3.
    expect(Math.abs(C.secantGeometry(f, 0, 0.001, 'forward').slope - 1)).toBeLessThan(1e-6);
    const g = C.secantGeometry(sq, 1.5, 1, 'forward');
    expect(g).toMatchObject({ x1: 1.5, x2: 2.5, run: 1, rise: 4, slope: 4, ok: true });
    const errs = C.hSweep(1).map((h) => Math.abs(C.secantGeometry(sq, 1.5, h, 'forward').slope - 3));
    for (let i = 1; i < errs.length; i++) expect(errs[i]).toBeLessThan(errs[i - 1]);
    expect(C.secantGeometry(sq, 1.5, 0.5, 'centred')).toMatchObject({ run: 1, slope: 3 });
  });

  it('the pieces add, left to right, to exactly the Riemann sum, which closes in on the integral', () => {
    const fns = [sq, Math.sin, (x) => Math.exp(x / 2), (x) => x * x * x - x];
    for (const f of fns) for (const m of ['left', 'right', 'midpoint', 'trapezoid', 'simpson']) for (const n of [1, 2, 5, 6, 20, 50]) {
      const r = C.riemann(f, -1, 3, n, m);
      expect(C.runningSum(r.pieces, r.pieces.length).total, m + ' n=' + n).toBe(r.value);
    }
    // ∫ x² on [0, 3] = 9. Left sums of a rising function sit under it and climb toward it.
    expect(C.integrate(sq, 0, 3).value).toBeCloseTo(9, 9);
    expect(C.riemann(sq, 0, 3, 6, 'left').value).toBe(6.875);
    const lefts = C.nSweep('left', 50).map((n) => C.riemann(sq, 0, 3, n, 'left').value);
    for (let i = 0; i < lefts.length; i++) { expect(lefts[i]).toBeLessThan(9); if (i) expect(lefts[i]).toBeGreaterThan(lefts[i - 1]); }
    expect(C.runningSum(C.riemann(sq, 0, 3, 6, 'left').pieces, 4).total).toBeCloseTo(0.5 * (0 + 0.25 + 1 + 2.25), 12);
  });

  it('run sequences are bounded and end where they say', () => {
    expect(C.hSweep(1)[0]).toBe(1);
    expect(C.hSweep(1).slice(-1)[0]).toBe(0.02);
    expect(C.hSweep(0.02).length).toBe(12);
    expect(C.hSweep(NaN).slice(-1)[0]).toBe(0.02);
    expect(C.nSweep('simpson', 50).every((n) => n % 2 === 0)).toBe(true);
    expect(C.nSweep('left', 50).slice(-1)[0]).toBe(50);
    const fr = C.sumFrames(200);
    expect(fr.length).toBeLessThanOrEqual(40);
    expect(fr.slice(-1)[0]).toBe(200);
    expect(C.sumFrames(6)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(C.xSweep(-0.5, 3.5, 40).length).toBe(41);
    expect(C.xSweep(3, 3, 40)).toEqual([]);
  });

  it('the slope strip reads the tool’s own f′ and drops hostile trail values', () => {
    const df = (x) => 2 * x;
    const S = C.slopeStrip(df, -0.5, 3.5, [0, 1, 1.001, NaN, 1e9, -Infinity, 2], 1.5, 4);
    expect(S.cur.s).toBe(3);
    expect(S.sec.s).toBe(4);
    expect(S.trail.map((p) => p.s)).toEqual([0, 2, 4]);
    const many = C.slopeStrip(df, 0, 3, Array.from({ length: 5000 }, (_, i) => i * 3 / 5000), 1, 2);
    expect(many.trail.length).toBeLessThanOrEqual(200);
  });

  it('plot text is sized to draw at 12 px or more on a phone', () => {
    const fu = C.svgUnits(12.5, 366, 440, 300, 420);
    expect(fu * 366 / 440).toBeGreaterThanOrEqual(12.5);
    expect(C.ticks(-0.5, 3.5, 8)).toContain(0);
    expect(C.ticks(-0.5, 3.5, 8).every((v) => Math.abs(v * 2 - Math.round(v * 2)) < 1e-9)).toBe(true);
  });
});

describe('Derivative tab pictures', () => {
  it('the secant readout, its rise and run, and the f′ dot equal the tool’s numbers (x² at 1.5)', async () => {
    await mount({ tab: 'derivative', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, x0: 1.5, secantH: 1 });
    expect(num(q('[data-calc-secant-readout]'), 'data-calc-secant-readout')).toBe(4);
    expect(num(q('[data-calc-rise-run]'), 'data-calc-rise-run')).toBe(4);
    expect(num(q('[data-calc-fprime-dot]'), 'data-calc-fprime-dot')).toBe(3);
    expect(num(q('[data-calc-secant-mark]'), 'data-calc-secant-mark')).toBe(4);
    expect(q('[data-calc-deriv-legend]').textContent).toContain('4.000 ÷ 1 = 4.000');
    // The main graph stays the first labelled picture, with its established accessible name.
    expect(q('svg[role="img"]').getAttribute('aria-label')).toContain('Tangent at x 1.5 has slope 3.000');
    expect(errors).toEqual([]);
  });

  it('a typed sin(x): the slope at 0 is 1, drawn and said', async () => {
    await mount({ tab: 'derivative', fnMode: 'typed', fnText: 'sin(x)', xMin: -3, xMax: 3, x0: 0, secantH: 0.5 });
    expect(num(q('[data-calc-fprime-dot]'), 'data-calc-fprime-dot')).toBeCloseTo(1, 9);
    expect(q('[data-calc-fig="slope-strip"]').getAttribute('aria-label')).toMatch(/f′ = 1\.000/);
  });

  it('shrink h: frames step through h, the saved h waits for the end, then the trail shows each secant', async () => {
    vi.useFakeTimers();
    const m = await mount({ tab: 'derivative', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, x0: 1.5, secantH: 1 });
    await click(q('[data-calc-run="h"]'));
    await tick(380 * 3);
    expect(m.latest.secantH).toBe(1);
    const midSlope = num(q('[data-calc-secant-readout]'), 'data-calc-secant-readout');
    expect(midSlope).toBeLessThan(4);
    expect(midSlope).toBeGreaterThan(3);
    expect(qa('[data-calc-ghost-secant]').length).toBeGreaterThan(0);
    await tick(380 * 20);
    expect(m.latest.secantH).toBe(0.02);
    expect(num(q('[data-calc-secant-readout]'), 'data-calc-secant-readout')).toBeCloseTo(3.02, 9);
    const ghosts = qa('[data-calc-ghost-secant]').map((g) => +g.getAttribute('data-calc-ghost-secant'));
    expect(ghosts.length).toBe(C.hSweep(1).length - 1);
    ghosts.forEach((s, i) => expect(s).toBe(C.secantGeometry(sq, 1.5, C.hSweep(1)[i], 'forward').slope));
    expect(m.said.join(' ')).toMatch(/secant slope went from 4\.000 to 3\.020\. The tangent slope is 3\.000/);
    expect(m.xp).toEqual([]);
  });

  it('reduced motion gives the final state at once, for both runs', async () => {
    reduce = true;
    const m = await mount({ tab: 'derivative', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, x0: 1.5, secantH: 1 });
    await click(q('[data-calc-run="h"]'));
    expect(m.latest.secantH).toBe(0.02);
    await click(q('[data-calc-run="x"]'));
    const dots = qa('[data-calc-trail]').map((c) => +c.getAttribute('data-calc-trail'));
    expect(dots.length).toBe(41);
    dots.forEach((s) => expect(Number.isFinite(s)).toBe(true));
    expect(dots[0]).toBeCloseTo(-1, 9);
    expect(dots[40]).toBeCloseTo(7, 9);
    expect(m.latest.x0).toBe(1.5);
    expect(m.xp).toEqual([]);
  });

  it('reduced motion switched on mid-run is read on the next step', async () => {
    vi.useFakeTimers();
    const m = await mount({ tab: 'derivative', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, x0: 1.5, secantH: 1 });
    await click(q('[data-calc-run="h"]'));
    await tick(380);
    reduce = true;
    await tick(400);
    expect(m.latest.secantH).toBe(0.02);
  });

  it('moving x₀ traces the slope at each spot; leaving the tab mid-run stops it and leaves no stray update', async () => {
    vi.useFakeTimers();
    const m = await mount({ tab: 'derivative', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, x0: 1.5, secantH: 1 });
    const slider = q('#calc-d-x0');
    const setVal = (v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, String(v)); slider.dispatchEvent(new Event('input', { bubbles: true })); };
    await React.act(async () => { setVal(2); });
    await React.act(async () => { setVal(2.5); });
    expect(qa('[data-calc-trail]').map((c) => +c.getAttribute('data-calc-trail'))).toEqual([3, 4, 5]);
    await click(q('[data-calc-run="x"]'));
    await tick(200);
    await click(q('#calculus-tab-integral'));
    await tick(5000);
    expect(m.latest.tab).toBe('integral');
    expect(m.latest.x0).toBe(2.5);
    await React.act(async () => root.unmount());
    root = null;
    await tick(5000);
    expect(errors).toEqual([]);
  });

  it('hostile saved state: h = 0, x₀ = 1e9 and junk h still draw finite pictures', async () => {
    for (const s of [{ secantH: 0, x0: 1e9 }, { secantH: 'x', x0: -1e9 }, { secantH: -5, x0: NaN }]) {
      await mount(Object.assign({ tab: 'derivative', a: 1, b: 0, c: 0, xMin: 0, xMax: 3 }, s));
      expect(Number.isFinite(num(q('[data-calc-secant-readout]'), 'data-calc-secant-readout'))).toBe(true);
      expect(container.textContent).not.toMatch(/\bNaN\b|Infinity/);
      await React.act(async () => root.unmount());
      root = null;
    }
    expect(errors).toEqual([]);
  });
});

describe('Integral tab pictures', () => {
  const X2 = { tab: 'integral', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, mode: 'left', n: 6 };

  it('each piece shows its own area, and the pieces add to the sum the tool reports', async () => {
    await mount(X2);
    const areas = qa('[data-calc-piece-area]').map((t) => +t.getAttribute('data-calc-piece-area'));
    expect(areas).toEqual([0, 0.125, 0.5, 1.125, 2, 3.125]);
    expect(areas.reduce((p, v) => p + v, 0)).toBe(C.riemann(sq, 0, 3, 6, 'left').value);
    // Axis numbers are on the plot.
    expect(qa('[data-calc-tick="x"]').map((t) => t.textContent)).toContain('3');
  });

  it('add the pieces: mid-run the drawn pieces and the running total agree; the end holds all of them', async () => {
    vi.useFakeTimers();
    const m = await mount(X2);
    await click(q('[data-calc-run="sum"]'));
    await tick(320 * 3);
    const shown = qa('[data-calc-piece-area]').length;
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(6);
    const want = C.runningSum(C.riemann(sq, 0, 3, 6, 'left').pieces, shown).total;
    expect(q('[data-calc-overlay]').textContent).toContain(want.toFixed(4));
    expect(q('[data-calc-sum-edge]')).toBeTruthy();
    await tick(320 * 10);
    expect(q('[data-calc-overlay]').textContent).toBe('All 6 pieces add to 6.8750');
    expect(m.xp).toEqual([]);
    expect(m.latest.nExplored).toBeUndefined();
  });

  it('nothing is revealed before a prediction: estimate mode hides piece areas and locks both runs', async () => {
    await mount(Object.assign({}, X2, { predictMode: true, predictSubmitted: false }));
    expect(qa('[data-calc-piece-area]').length).toBe(0);
    expect(q('[data-calc-run="sum"]').disabled).toBe(true);
    expect(q('[data-calc-run="n"]').disabled).toBe(true);
    expect(q('[data-calc-overlay]')).toBeNull();
  });

  it('watch n grow waits for the over/under answer, then ends at n = 50 without the explore flag or XP', async () => {
    reduce = true;
    const m = await mount(X2);
    expect(q('[data-calc-run="n"]').disabled).toBe(true);
    expect(q('[data-calc-n-locked]').textContent).toMatch(/over or under/);
    await React.act(async () => root.unmount());
    root = null;
    const m2 = await mount(Object.assign({}, X2, { ouAnswered: 'Q|1,0,0|0|3' }));
    await click(q('[data-calc-run="n"]'));
    expect(m2.latest.n).toBe(50);
    expect(m2.latest.nExplored).toBeUndefined();
    expect(m2.xp).toEqual([]);
    expect(m2.said.join(' ')).toMatch(/left sum went from 0\.0000 to 8\.7318\. The exact integral is 9\.0000/);
    expect(m.xp).toEqual([]);
  });

  it('hostile saved n = 1e9 is held to 200 and the add-the-pieces run still ends', async () => {
    reduce = true;
    await mount(Object.assign({}, X2, { n: 1e9 }));
    await click(q('[data-calc-run="sum"]'));
    expect(q('[data-calc-overlay]').textContent).toMatch(/^All 200 pieces add to /);
    expect(container.textContent).not.toMatch(/\bNaN\b|Infinity/);
    expect(errors).toEqual([]);
  });
});
