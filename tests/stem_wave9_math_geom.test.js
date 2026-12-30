import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(rootDir, relPath), 'utf8');

function makeMockGraphAccess() {
  const state = { playingKey: null, calls: [] };
  const api = {
    describeGraph: vi.fn((samples, opts) => {
      state.calls.push(['describeGraph', samples.length, opts && opts.name]);
      return { text: `Summary of ${(opts && opts.name) || 'series'} (${samples.length} pts).`, points: [] };
    }),
    pointText: vi.fn((p) => `x=${p.x}, y=${p.y}`),
    stepperKeyDown: vi.fn((e, cfg) => {
      if (e.key === 'ArrowRight') {
        if (e.preventDefault) e.preventDefault();
        const next = Math.min((cfg.points || []).length - 1, (cfg.index < 0 ? -1 : cfg.index) + 1);
        if (typeof cfg.onMove === 'function') cfg.onMove(next);
        state.calls.push(['stepperKeyDown', e.key, next]);
        return true;
      }
      return false;
    }),
    sonifyPlan: vi.fn((samples, opts) => {
      state.calls.push(['sonifyPlan', samples.length, opts]);
      return { duration: 2, segments: [[{ t: 0, freq: 220 }, { t: 2, freq: 660 }]], cues: [] };
    }),
    playPlan: vi.fn((plan, opts) => {
      state.playingKey = (opts && opts.key) || 'k';
      state.calls.push(['playPlan', state.playingKey]);
      return { key: state.playingKey, stop: () => { state.playingKey = null; } };
    }),
    isPlaying: vi.fn((k) => state.playingKey != null && (k == null || state.playingKey === k)),
    stop: vi.fn(() => { state.playingKey = null; }),
    announceNow: vi.fn((text, fn) => { state.calls.push(['announceNow', text]); if (typeof fn === 'function') fn(text); }),
  };
  return { api, state };
}

let mountedRoot = null;
async function mountInteractive(toolId, initialToolData, extraCtx = {}) {
  document.body.innerHTML = '<div id="test-root"></div>';
  const container = document.getElementById('test-root');
  const announcements = [];
  function Host() {
    const [toolData, setToolData] = React.useState(initialToolData || {});
    const ctx = makeCtx(Object.assign({
      toolData,
      setToolData,
      update: (id, key, val) => setToolData((prev) => Object.assign({}, prev, { [id]: Object.assign({}, prev[id], { [key]: val }) })),
      updateMulti: (id, patch) => setToolData((prev) => Object.assign({}, prev, { [id]: Object.assign({}, prev[id], patch) })),
      announceToSR: (msg) => announcements.push(msg),
      awardXP: () => {},
      setStemLabTool: () => {},
    }, extraCtx));
    return window.StemLab._registry[toolId].render(ctx);
  }
  mountedRoot = ReactDOMClient.createRoot(container);
  await React.act(async () => {
    mountedRoot.render(React.createElement(Host));
  });
  return { container, announcements };
}

function stubResizeObserver() {
  const observed = [];
  const disconnected = [];
  class MockResizeObserver {
    constructor(cb) { this.cb = cb; }
    observe(el) { observed.push(el); }
    disconnect() { disconnected.push(true); }
  }
  const origRO = window.ResizeObserver;
  const origGlobalRO = globalThis.ResizeObserver;
  window.ResizeObserver = MockResizeObserver;
  globalThis.ResizeObserver = MockResizeObserver;
  return {
    observed,
    disconnected,
    restore() {
      window.ResizeObserver = origRO;
      globalThis.ResizeObserver = origGlobalRO;
    },
  };
}

let roStub = null;
const origDprDesc = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');

beforeEach(() => {
  resetStemLab();
  delete window.__alloFuncGrapherPure;
  delete window.__alloNumberLinePure;
  delete window.__alloVolumePure;
  delete window.__alloGeoSandboxPure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  document.body.innerHTML = '';
  roStub = stubResizeObserver();
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 4 });
});

afterEach(async () => {
  if (mountedRoot) {
    await React.act(async () => { mountedRoot.unmount(); });
    mountedRoot = null;
  }
  if (roStub) { roStub.restore(); roStub = null; }
  if (origDprDesc) Object.defineProperty(window, 'devicePixelRatio', origDprDesc);
  else delete window.devicePixelRatio;
  vi.restoreAllMocks();
});

describe('Wave 9 — Function Grapher: Secant→Tangent Convergence, Simpson Exactness & HiDPI Canvas', () => {
  it('computes exact central derivatives, monotonic secant→tangent convergence, and exact Simpson rule on cubics', () => {
    loadTool('stem_lab/stem_tool_funcgrapher.js', 'funcGrapher');
    const pure = window.__alloFuncGrapherPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.analyzeFunctionCalculus).toBe('function');

    // f(x) = x^3 - 3x on [-1, 2], x0 = 1: f'(1) = 0, f''(1) = 6, exact integral = [x^4/4 - 1.5x^2]_{-1}^2 = (4-6)-(0.25-1.5) = -0.75
    const cub = pure.analyzeFunctionCalculus({ presetId: 'cubic', x0: 1, h: 0.5, a: -1, b: 2, intervals: 8 });
    expect(cub.derivative).toBeCloseTo(0, 7);
    expect(cub.exactDerivative).toBeCloseTo(0, 10);
    expect(cub.secondDerivative).toBeCloseTo(6, 5);
    expect(cub.exactSecondDerivative).toBeCloseTo(6, 10);
    expect(cub.concavity).toBe('concave-up');
    expect(cub.exactIntegral).toBeCloseTo(-0.75, 12);
    // Simpson's 1/3 rule is exact for all polynomials of degree <= 3!
    expect(cub.riemann.simpson).toBeCloseTo(-0.75, 11);
    expect(cub.errors.simpson).toBeLessThan(1e-11);

    // Secant slope converges monotonically to f'(x0) as h shrinks
    const secErrors = cub.secantConvergence.map((pt) => pt.tangentError);
    for (let i = 1; i < secErrors.length; i++) {
      expect(secErrors[i]).toBeLessThan(secErrors[i - 1]);
    }
    expect(secErrors[secErrors.length - 1]).toBeLessThan(0.004);

    // On sin(x) over [0, pi], exact integral = 2, and Left/Midpoint/Trapezoid/Simpson converge monotonically with intervals
    const sinRes = pure.analyzeFunctionCalculus({ presetId: 'sine', x0: Math.PI / 3, h: 0.2, a: 0, b: Math.PI, intervals: 16 });
    expect(sinRes.exactDerivative).toBeCloseTo(0.5, 10);
    expect(sinRes.derivative).toBeCloseTo(0.5, 7);
    expect(sinRes.exactSecondDerivative).toBeCloseTo(-Math.sin(Math.PI / 3), 10);
    expect(sinRes.exactIntegral).toBeCloseTo(2, 12);
    expect(sinRes.errors.simpson).toBeLessThan(sinRes.errors.midpoint);
    expect(sinRes.errors.midpoint).toBeLessThan(sinRes.errors.left);
    for (let i = 1; i < sinRes.convergenceSeries.length; i++) {
      expect(sinRes.convergenceSeries[i].midpointError).toBeLessThan(sinRes.convergenceSeries[i - 1].midpointError);
      expect(sinRes.convergenceSeries[i].trapezoidError).toBeLessThan(sinRes.convergenceSeries[i - 1].trapezoidError);
      expect(sinRes.convergenceSeries[i].simpsonError).toBeLessThan(sinRes.convergenceSeries[i - 1].simpsonError);
    }

    // Custom function support: f(x) = 3x^2 + 2x on [0, 3], exact integral = 27 + 9 = 36
    const custom = pure.analyzeFunctionCalculus({ fn: (x) => 3 * x * x + 2 * x, x0: 2, h: 0.1, a: 0, b: 3, intervals: 6 });
    expect(custom.derivative).toBeCloseTo(14, 6);
    expect(custom.secondDerivative).toBeCloseTo(6, 4);
    expect(custom.riemann.simpson).toBeCloseTo(36, 10);
  });

  it('mounts FuncGrapherCalculusCanvas with clamped DPR <= 2.5, ResizeObserver, 44px controls, themeMode native, and __alloGraphAccess', async () => {
    loadTool('stem_lab/stem_tool_funcgrapher.js', 'funcGrapher');
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };
    expect(window.StemLab._registry.funcGrapher.themeMode).toBe('native');

    const { container } = await mountInteractive('funcGrapher', { funcGrapher: { fgStage: 'explore' } }, { isDark: true });
    const canvas = container.querySelector('canvas[data-fg-calc-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-fg-calc-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const lab = container.querySelector('[data-fg-calculus-lab="true"]');
    const btns = Array.from(lab.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(9);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    await React.act(async () => { lab.querySelector('button[data-fg-ga-describe="true"]').click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.announceNow).toHaveBeenCalled();

    await React.act(async () => { lab.querySelector('button[data-fg-ga-sonify="true"]').click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    await React.act(async () => {
      lab.querySelector('button[data-fg-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(ga.stepperKeyDown).toHaveBeenCalled();
  });
});

describe('Wave 9 — Number Line: Absolute-Value Intervals, Rational Density & Continued Fractions', () => {
  it('computes exact |x - c| <= r and > r intervals, pairwise distance/midpoint density, and alternating irrational convergents', () => {
    loadTool('stem_lab/stem_tool_numberline.js', 'numberline');
    const pure = window.__alloNumberLinePure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeNumberLineInterval).toBe('function');

    const bounded = pure.computeNumberLineInterval({ center: 2, radius: 3, op: '<=', compareA: -1.5, compareB: 4.5 });
    expect(bounded.leftEndpoint).toBe(-1);
    expect(bounded.rightEndpoint).toBe(5);
    expect(bounded.closedLeft).toBe(true);
    expect(bounded.closedRight).toBe(true);
    expect(bounded.intervalNotation).toBe('[-1, 5]');
    expect(bounded.contains(-1)).toBe(true);
    expect(bounded.contains(5)).toBe(true);
    expect(bounded.contains(5.01)).toBe(false);
    expect(bounded.distance).toBe(6);
    expect(bounded.midpoint).toBe(1.5);
    expect(bounded.midpointRational).toBe('3/2');
    expect(bounded.densityChain).toHaveLength(6);
    for (let i = 0; i < bounded.densityChain.length; i++) {
      expect(bounded.densityChain[i].strictlyBetween).toBe(true);
      if (i > 0) expect(bounded.densityChain[i].span).toBeCloseTo(bounded.densityChain[i - 1].span / 2, 12);
    }

    const exterior = pure.computeNumberLineInterval({ center: -1, radius: 2.5, op: '>' });
    expect(exterior.leftEndpoint).toBe(-3.5);
    expect(exterior.rightEndpoint).toBe(1.5);
    expect(exterior.closedLeft).toBe(false);
    expect(exterior.closedRight).toBe(false);
    expect(exterior.intervalNotation).toBe('(-∞, -3.5) ∪ (1.5, ∞)');
    expect(exterior.contains(1.5)).toBe(false);
    expect(exterior.contains(1.6)).toBe(true);
    expect(exterior.contains(-4)).toBe(true);
    expect(exterior.contains(0)).toBe(false);

    // Continued fractions for sqrt(2), pi, phi satisfy Dirichlet bound |p/q - alpha| < 1/q^2 and alternate below/above
    for (const key of ['sqrt2', 'pi', 'phi']) {
      const irr = bounded.irrationals[key];
      expect(irr.convergents.length).toBeGreaterThanOrEqual(5);
      for (let i = 0; i < irr.convergents.length; i++) {
        const c = irr.convergents[i];
        expect(c.satisfiesDirichlet).toBe(true);
        expect(c.error).toBeLessThan(1 / (c.q * c.q));
        expect(c.side).toBe(i % 2 === 0 ? 'below' : 'above');
        if (i > 0) expect(c.error).toBeLessThan(irr.convergents[i - 1].error);
      }
    }
    expect(bounded.irrationals.pi.convergents[1].label).toBe('22/7');
    expect(bounded.irrationals.pi.convergents[3].label).toBe('355/113');
    expect(bounded.irrationals.sqrt2.convergents[2].label).toBe('7/5');
    expect(bounded.irrationals.phi.convergents[5].label).toBe('13/8');
  });

  it('mounts NumberLineDensityCanvas with clamped DPR <= 2.5, ResizeObserver, 44px controls, themeMode native, and __alloGraphAccess', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    loadTool('stem_lab/stem_tool_numberline.js', 'numberline');
    expect(window.StemLab._registry.numberline.themeMode).toBe('native');

    const { container } = await mountInteractive('numberline', { _numberline: {} }, { isDark: true });
    const canvas = container.querySelector('canvas[data-nl-density-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-nl-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const lab = container.querySelector('[data-nl-density-lab="true"]');
    const btns = Array.from(lab.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(11);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    await React.act(async () => { lab.querySelector('button[data-nl-ga-describe="true"]').click(); });
    expect(ga.describeGraph).toHaveBeenCalled();

    await React.act(async () => { lab.querySelector('button[data-nl-ga-sonify="true"]').click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    await React.act(async () => {
      lab.querySelector('button[data-nl-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(ga.stepperKeyDown).toHaveBeenCalled();
  });
});

describe('Wave 9 — Volume: Cavalieri Shear Invariance, Archimedes 1:2:3 & Square-Cube SA/V', () => {
  it('proves Cavalieri volume invariance across shears, Square-Cube k^3/k^2 scaling, and Archimedes 1:2:3 ratio', () => {
    loadTool('stem_lab/stem_tool_volume.js', 'volume');
    const pure = window.__alloVolumePure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeCavalieriCrossSections).toBe('function');

    for (const shape of ['cylinder', 'cone', 'prism']) {
      const right = pure.computeCavalieriCrossSections({ shape, radius: 3, height: 6, shearOffset: 0, sliceFraction: 0.4, scaleK: 3 });
      const sheared = pure.computeCavalieriCrossSections({ shape, radius: 3, height: 6, shearOffset: 4.5, sliceFraction: 0.4, scaleK: 3 });

      expect(sheared.cavalieriPreserved).toBe(true);
      expect(sheared.shearedVolume).toBeCloseTo(right.volume, 12);
      expect(sheared.volumeDifference).toBe(0);
      expect(sheared.currentSlice.shearedArea).toBeCloseTo(right.currentSlice.rightArea, 12);
      expect(sheared.slices.every((s) => s.areaDifference === 0 && s.rightArea === s.shearedArea)).toBe(true);
      // Shearing strictly increases lateral surface area while keeping volume invariant!
      expect(sheared.obliqueSurfaceArea).toBeGreaterThan(right.surfaceArea);

      // Square-Cube Law: k = 3 => V scales by 27, SA scales by 9, SA/V scales by 1/3
      expect(right.scaled.volume / right.volume).toBeCloseTo(27, 10);
      expect(right.scaled.surfaceArea / right.surfaceArea).toBeCloseTo(9, 10);
      expect(right.scaled.saToVRatio / right.saToVRatio).toBeCloseTo(1 / 3, 10);
    }

    // Archimedes 1:2:3 ratio (Cone : Hemisphere : Cylinder of radius r and height r)
    const arch = pure.computeCavalieriCrossSections({ shape: 'hemisphere', radius: 4, sliceFraction: 0.6 }).archimedes;
    expect(arch.ratios.cone).toBeCloseTo(1, 12);
    expect(arch.ratios.hemisphere).toBeCloseTo(2, 12);
    expect(arch.ratios.cylinder).toBeCloseTo(3, 12);
    expect(arch.conePlusHemisphereEqualsCylinder).toBe(true);
    expect(arch.sliceIdentityAtZ.difference).toBeLessThan(1e-11);
  });

  it('mounts VolumeCavalieriCanvas with clamped DPR <= 2.5, ResizeObserver, 44px controls, themeMode native, and __alloGraphAccess', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    loadTool('stem_lab/stem_tool_volume.js', 'volume');
    expect(window.StemLab._registry.volume.themeMode).toBe('native');

    const { container } = await mountInteractive('volume', { _volume: { mode: 'slider' } }, { isDark: true });
    const canvas = container.querySelector('canvas[data-vol-cavalieri-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-vol-cavalieri-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const lab = container.querySelector('[data-vol-cavalieri-lab="true"]');
    const btns = Array.from(lab.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(8);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    await React.act(async () => { lab.querySelector('button[data-vol-ga-describe="true"]').click(); });
    expect(ga.describeGraph).toHaveBeenCalled();

    await React.act(async () => { lab.querySelector('button[data-vol-ga-sonify="true"]').click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    await React.act(async () => {
      lab.querySelector('button[data-vol-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(ga.stepperKeyDown).toHaveBeenCalled();
  });
});

describe('Wave 9 — Geometry Sandbox: Triangle Centers, Euler Line 1:2 Ratio & OI^2 = R(R-2r)', () => {
  it('proves exact Euler line collinearity, OG:GH = 1:2, nine-point circle R/2, and OI^2 = R(R - 2r)', () => {
    loadTool('stem_lab/stem_tool_geosandbox.js', 'geoSandbox');
    const pure = window.__alloGeoSandboxPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeTriangleCenters).toBe('function');

    // Classic 3-4-5 right triangle: A=(0,0), B=(4,0), C=(0,3)
    // Circumcenter O=(2, 1.5), R=2.5; Orthocenter H=(0,0); Incenter I=(1,1), r=1; Centroid G=(4/3, 1); Nine-point N=(1, 0.75), R9=1.25
    const rt = pure.computeTriangleCenters({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 });
    expect(rt.degenerate).toBe(false);
    expect(rt.area).toBeCloseTo(6, 12);
    expect(rt.O.x).toBeCloseTo(2, 10);
    expect(rt.O.y).toBeCloseTo(1.5, 10);
    expect(rt.H.x).toBeCloseTo(0, 10);
    expect(rt.H.y).toBeCloseTo(0, 10);
    expect(rt.I.x).toBeCloseTo(1, 10);
    expect(rt.I.y).toBeCloseTo(1, 10);
    expect(rt.G.x).toBeCloseTo(4 / 3, 10);
    expect(rt.G.y).toBeCloseTo(1, 10);
    expect(rt.N.x).toBeCloseTo(1, 10);
    expect(rt.N.y).toBeCloseTo(0.75, 10);
    expect(rt.R).toBeCloseTo(2.5, 10);
    expect(rt.r).toBeCloseTo(1, 10);
    expect(rt.ninePointRadius).toBeCloseTo(1.25, 10);
    expect(rt.maxNinePointError).toBeLessThan(1e-10);
    expect(rt.eulerIdentity.oiDistSq).toBeCloseTo(1.25, 10);
    expect(rt.eulerIdentity.rhs).toBeCloseTo(1.25, 10);
    expect(rt.eulerIdentity.residual).toBeLessThan(1e-11);
    expect(rt.eulerLine.isCollinear).toBe(true);
    expect(rt.eulerLine.gDividesOHIn1To2).toBe(true);
    expect(rt.eulerLine.ogToGhRatio).toBeCloseTo(0.5, 10);

    // General obtuse & scalene triangles satisfy all Euler & nine-point theorems
    for (const tri of [
      [{ x: -3.2, y: -1.8 }, { x: 3.6, y: -1.8 }, { x: -0.9, y: 2.9 }],
      [{ x: -4, y: -1 }, { x: 5, y: 0 }, { x: -3.5, y: 2.4 }],
    ]) {
      const res = pure.computeTriangleCenters(tri[0], tri[1], tri[2]);
      expect(res.degenerate).toBe(false);
      expect(res.maxCircumradiusError).toBeLessThan(1e-10);
      expect(res.altitudeOrthogonalityError).toBeLessThan(1e-10);
      expect(res.maxNinePointError).toBeLessThan(1e-10);
      expect(res.eulerIdentity.residual).toBeLessThan(1e-10);
      expect(res.eulerIdentity.inequalityHolds).toBe(true);
      expect(res.eulerLine.isCollinear).toBe(true);
      expect(res.eulerLine.gDividesOHIn1To2).toBe(true);
      expect(res.eulerLine.ogToGhRatio).toBeCloseTo(0.5, 10);
    }

    // Equilateral triangle: all 5 centers coincide and R = 2r => OI = 0
    const eq = pure.computeTriangleCenters(
      pure.TRIANGLE_PRESETS.equilateral.A,
      pure.TRIANGLE_PRESETS.equilateral.B,
      pure.TRIANGLE_PRESETS.equilateral.C
    );
    expect(eq.eulerLine.isEquilateral).toBe(true);
    expect(eq.R).toBeCloseTo(2 * eq.r, 10);
    expect(eq.eulerIdentity.oiDistSq).toBeLessThan(1e-10);
  });

  it('mounts GeoSandboxEulerCanvas with clamped DPR <= 2.5, ResizeObserver, 44px controls, and themeMode native', async () => {
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };
    loadTool('stem_lab/stem_tool_geosandbox.js', 'geoSandbox');
    expect(window.StemLab._registry.geoSandbox.themeMode).toBe('native');

    const { container } = await mountInteractive('geoSandbox', { _threeLoaded: true, geoSandbox: { mode: 'single' } }, { isDark: true });
    const canvas = container.querySelector('canvas[data-geo-euler-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-geo-euler-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const lab = container.querySelector('[data-geo-euler-lab="true"]');
    const btns = Array.from(lab.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(10);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    // Clicking Right preset switches aria-pressed cleanly
    const rightBtn = lab.querySelector('button[data-geo-euler-preset="right"]');
    expect(rightBtn.getAttribute('aria-pressed')).toBe('false');
    await React.act(async () => { rightBtn.click(); });
    expect(rightBtn.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('Wave 9 — Math & Geometry Static ARIA (+0 delta), i18n Registration & HiDPI/PBR Guards', () => {
  const FILES = [
    'stem_tool_funcgrapher.js',
    'stem_tool_numberline.js',
    'stem_tool_volume.js',
    'stem_tool_geosandbox.js',
  ];

  it('keeps +0 hardcoded English ARIA delta, 0 unregistered __alloT keys, ResizeObserver, DPR clamp, fillRect/beginPath guards, and themeMode native', () => {
    const { scan } = require(path.join(rootDir, 'dev-tools/check_stem_aria_i18n.cjs'));
    const ariaBaseline = require(path.join(rootDir, 'dev-tools/stem_aria_i18n_baseline.json'));
    const rawUi = readSource('ui_strings.js');
    const ui = JSON.parse(rawUi.slice(rawUi.indexOf('{')).trim().replace(/;$/, ''));
    const stemReg = ui.stem || {};
    const keyRe = /__allo(?:[A-Z][A-Za-z0-9]*)?T\((['"])stem\.([A-Za-z0-9_]+)\.([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)\1(?=(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*(?:\r?\n|$))*[,\)])/g;
    const lookup = (obj, dotted) => {
      let cur = obj;
      for (const seg of dotted.split('.')) {
        if (cur === null || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, seg)) return undefined;
        cur = cur[seg];
      }
      return cur;
    };

    for (const f of FILES) {
      const src = readSource('stem_lab/' + f);
      const hits = scan(src);
      expect(hits.length, f + ' ARIA baseline delta').toBeLessThanOrEqual(ariaBaseline[f] || 0);

      const seen = new Set();
      const missing = [];
      for (let m = keyRe.exec(src); m; m = keyRe.exec(src)) {
        const k = m[2] + '.' + m[3];
        if (seen.has(k)) continue;
        seen.add(k);
        if (lookup(stemReg[m[2]] || {}, m[3]) === undefined) missing.push(k);
      }
      expect(missing, f + ' unregistered __alloT keys').toEqual([]);
      expect(src, f + ' ResizeObserver').toContain('new ResizeObserver(');
      expect(src, f + ' clamped DPR').toContain('Math.min(2.5');
      expect(src, f + ' JSDOM fillRect/beginPath guard').toContain("typeof ctx2d.fillRect !== 'function' || typeof ctx2d.beginPath !== 'function'");
      expect(src, f + ' themeMode native').toContain("themeMode: 'native'");
      expect(src, f + ' AlloStemTheme').toContain('window.AlloStemTheme');
    }

    // 3D WebGL PBR checks on volume and geosandbox
    const volSrc = readSource('stem_lab/stem_tool_volume.js');
    expect(volSrc).toContain('ACESFilmicToneMapping');
    expect(volSrc).toContain('MeshStandardMaterial');
    const geoSrc = readSource('stem_lab/stem_tool_geosandbox.js');
    expect(geoSrc).toContain('ACESFilmicToneMapping');
    expect(geoSrc).toContain('MeshStandardMaterial');
  });
});
