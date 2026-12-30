import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const ariaGate = require('../dev-tools/check_stem_aria_i18n.cjs');

const rootDir = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(rootDir, relPath), 'utf8');

let activeMounts = [];
const prevAct = globalThis.IS_REACT_ACT_ENVIRONMENT;

function mountReact(element) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  document.body.appendChild(host);
  const rootNode = ReactDOMClient.createRoot(host);
  React.act(() => {
    rootNode.render(element);
  });
  const handle = {
    host,
    unmount() {
      React.act(() => {
        rootNode.unmount();
      });
      host.remove();
    },
  };
  activeMounts.push(handle);
  return handle;
}

function withHiDpiAndRO(dprValue, fn) {
  const setTransform = vi.fn();
  const fillRect = vi.fn();
  const fakeCtx = new Proxy({ setTransform, fillRect }, {
    get: (target, prop) => (prop in target ? target[prop] : vi.fn()),
  });
  const getCtxSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeCtx);
  const origDpr = window.devicePixelRatio;
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: dprValue });
  const observeSpy = vi.fn();
  const disconnectSpy = vi.fn();
  const OrigRO = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class MockRO {
    observe(el) { observeSpy(el); }
    disconnect() { disconnectSpy(); }
  };
  try {
    return fn({ setTransform, fillRect, observeSpy, disconnectSpy });
  } finally {
    getCtxSpy.mockRestore();
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: origDpr });
    globalThis.ResizeObserver = OrigRO;
  }
}

function makeMockGraphAccess() {
  const state = { playingKey: null, calls: [] };
  const api = {
    describeGraph: vi.fn((samples, opts) => {
      state.calls.push(['describeGraph', samples.length, opts && opts.name]);
      return { text: `Described ${(opts && opts.name) || 'series'} (${samples.length} pts).`, points: [] };
    }),
    sonifyPlan: vi.fn((samples, opts) => {
      state.calls.push(['sonifyPlan', samples.length, opts]);
      return { duration: 2, segments: [[{ t: 0, freq: 240 }, { t: 2, freq: 620 }]], cues: [] };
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

beforeEach(() => {
  resetStemLab();
  delete window.__alloDinoLabPure;
  delete window.__alloPhysicsPure;
  delete window.__alloMultTablePure;
  delete window.__alloArithmeticPure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  document.body.innerHTML = '';
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = prevAct;
  vi.restoreAllMocks();
});

describe('Wave 8 — DinoLab Alexander Trackway Speed, Campione-Evans Allometry & HiDPI Canvas', () => {
  const src = readSource('stem_lab/stem_tool_dinolab.js');

  it('implements Alexander (1976) trackway speed equation with walk, trot, and run regimes', () => {
    loadTool('stem_lab/stem_tool_dinolab.js', 'dinoLab');
    const api = window.__alloDinoLabPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeAlexanderTrackwaySpeed).toBe('function');

    // Walk regime: lambda/h = 3.0 / 2.4 = 1.25 < 2.0
    const walk = api.computeAlexanderTrackwaySpeed({ strideLengthM: 3.0, hipHeightM: 2.4, gravity: 9.81 });
    const expectedWalkV = 0.25 * Math.sqrt(9.81) * Math.pow(3.0, 1.67) * Math.pow(2.4, -1.17);
    expect(walk.speedMs).toBeCloseTo(expectedWalkV, 6);
    expect(walk.speedKmh).toBeCloseTo(expectedWalkV * 3.6, 5);
    expect(walk.relativeStride).toBeCloseTo(1.25, 6);
    expect(walk.gait).toBe('walk');

    // Trot regime: lambda/h = 5.0 / 2.0 = 2.5 in [2.0, 2.9]
    const trot = api.computeAlexanderTrackwaySpeed({ strideLengthM: 5.0, hipHeightM: 2.0, gravity: 9.81 });
    expect(trot.relativeStride).toBeCloseTo(2.5, 6);
    expect(trot.gait).toBe('trot');
    expect(trot.speedMs).toBeGreaterThan(walk.speedMs);

    // Run regime: lambda/h = 3.2 / 1.0 = 3.2 > 2.9
    const run = api.computeAlexanderTrackwaySpeed({ strideLengthM: 3.2, hipHeightM: 1.0, gravity: 9.81 });
    expect(run.relativeStride).toBeCloseTo(3.2, 6);
    expect(run.gait).toBe('run');

    // Gravity scaling v ~ g^0.5
    const lowG = api.computeAlexanderTrackwaySpeed({ strideLengthM: 3.0, hipHeightM: 2.4, gravity: 9.81 / 4 });
    expect(lowG.speedMs).toBeCloseTo(walk.speedMs / 2, 6);

    // Malformed inputs clamp cleanly without NaN
    const bad = api.computeAlexanderTrackwaySpeed({ strideLengthM: NaN, hipHeightM: -5, gravity: Infinity });
    expect(Number.isFinite(bad.speedMs)).toBe(true);
    expect(['walk', 'trot', 'run']).toContain(bad.gait);
  });

  it('implements Campione & Evans (2012) M ~ C_f^2.73 allometry for bipedal and quadrupedal taxa', () => {
    loadTool('stem_lab/stem_tool_dinolab.js', 'dinoLab');
    const api = window.__alloDinoLabPure;
    expect(typeof api.computeAllometricBiomechanics).toBe('function');

    const smallBi = api.computeAllometricBiomechanics({ femurCircumferenceMm: 200, lengthM: 6, stance: 'bipedal' });
    const doubleBi = api.computeAllometricBiomechanics({ femurCircumferenceMm: 400, lengthM: 12, stance: 'bipedal' });
    expect(doubleBi.scalingExponent).toBeCloseTo(2.73, 4);
    expect(doubleBi.bodyMassKg / smallBi.bodyMassKg).toBeCloseTo(Math.pow(2, 2.73), 5);
    expect(doubleBi.limbStressFactor).toBeGreaterThan(smallBi.limbStressFactor);
    expect(doubleBi.safetyFactor).toBeLessThan(smallBi.safetyFactor);
    expect(doubleBi.dailyForageKg).toBeGreaterThan(smallBi.dailyForageKg);

    const quad = api.computeAllometricBiomechanics({ femurCircumferenceMm: 500, lengthM: 8, stance: 'quadrupedal' });
    const biSameCf = api.computeAllometricBiomechanics({ femurCircumferenceMm: 500, lengthM: 8, stance: 'bipedal' });
    expect(quad.stance).toBe('quadrupedal');
    expect(quad.bodyMassKg).toBeGreaterThan(biSameCf.bodyMassKg);
    expect(quad.bodyMassKg).toBeGreaterThan(6000);
    expect(quad.bodyMassKg).toBeLessThan(12000);
  });

  it('mounts DinoTrackwaySpeedCanvas with clamped HiDPI DPR [1, 2.5], ResizeObserver, 44px controls, and stubbed-canvas guard', () => {
    loadTool('stem_lab/stem_tool_dinolab.js', 'dinoLab');
    const api = window.__alloDinoLabPure;

    // 3D renderer DPR clamping and PBR/shadow/tonemapping contracts
    expect(src).toContain('PCFSoftShadowMap');
    expect(src).toContain('ACESFilmicToneMapping');
    expect(src).toContain('MeshStandardMaterial');
    expect(src).toContain('Math.max(1, Math.min(2.5,');

    withHiDpiAndRO(4, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.DinoTrackwaySpeedCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-dino-trackway-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      const buttons = [...m.host.querySelectorAll('button')];
      expect(buttons.length).toBeGreaterThanOrEqual(6);
      buttons.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      const raptorBtn = m.host.querySelector('button[data-dino-trackway-preset="velociraptor"]');
      React.act(() => { raptorBtn.click(); });
      expect(m.host.textContent).toContain('(run)');

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    });

    // Stubbed canvas without fillRect never crashes
    const stubSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    expect(() => {
      const m = mountReact(React.createElement(api.DinoTrackwaySpeedCanvas, { React }));
      m.unmount();
    }).not.toThrow();
    stubSpy.mockRestore();
  });
});

describe('Wave 8 — Physics Quadratic Air-Drag RK4, 1D Collisions & GraphAccess Visualizer', () => {
  const src = readSource('stem_lab/stem_tool_physics.js');

  it('proves RK4 quadratic drag shortens range and shifts optimal launch angle strictly below 45 degrees', () => {
    loadTool('stem_lab/stem_tool_physics.js', 'physics');
    const api = window.__alloPhysicsPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateProjectileWithDrag).toBe('function');

    const sim = api.simulateProjectileWithDrag({
      speedMs: 35, angleDeg: 45, launchHeightM: 0, massKg: 0.145, dragAreaCdA: 0.0022, airDensity: 1.225, gravity: 9.81,
    });
    const exactVacRange = (35 * 35 * Math.sin((90 * Math.PI) / 180)) / 9.81;
    expect(sim.vacuumRangeM).toBeCloseTo(exactVacRange, 4);
    expect(sim.optimalAngleVacuumDeg).toBeCloseTo(45, 4);
    expect(sim.rangeM).toBeLessThan(sim.vacuumRangeM);
    expect(sim.apexHeightM).toBeLessThan(sim.vacuumApexHeightM);
    expect(sim.dragShortensRange).toBe(true);
    expect(sim.optimalAngleDragDeg).toBeLessThan(45);
    expect(sim.optimalAngleDragDeg).toBeGreaterThan(25);
    expect(sim.optimalAngleShiftedBelow45).toBe(true);
    const expectedVt = Math.sqrt((0.145 * 9.81) / (0.5 * 1.225 * 0.0022));
    expect(sim.terminalSpeedMs).toBeCloseTo(expectedVt, 4);

    // Zero drag matches vacuum parabola exactly
    const noDrag = api.simulateProjectileWithDrag({
      speedMs: 30, angleDeg: 45, launchHeightM: 0, massKg: 1, dragAreaCdA: 0, airDensity: 1.225, gravity: 9.81,
    });
    expect(noDrag.rangeM).toBeCloseTo(noDrag.vacuumRangeM, 6);
    expect(noDrag.terminalSpeedMs).toBe(Infinity);
  });

  it('solves 1D collisions with exact momentum conservation across elastic and inelastic restitution regimes', () => {
    loadTool('stem_lab/stem_tool_physics.js', 'physics');
    const api = window.__alloPhysicsPure;
    expect(typeof api.solveCollision1D).toBe('function');

    // Elastic collision (e = 1): momentum conserved, KE 100% retained, equal-mass velocity swap
    const elastic = api.solveCollision1D({ m1: 2, v1: 6, m2: 2, v2: -4, restitution: 1 });
    expect(elastic.pFinal).toBeCloseTo(elastic.pInitial, 10);
    expect(elastic.momentumConserved).toBe(true);
    expect(elastic.v1Final).toBeCloseTo(-4, 8);
    expect(elastic.v2Final).toBeCloseTo(6, 8);
    expect(elastic.keRetainedFraction).toBeCloseTo(1, 8);
    expect(elastic.keLost).toBeCloseTo(0, 8);
    expect(elastic.regime).toBe('elastic');

    // Perfectly inelastic (e = 0): bodies coalesce at center-of-mass velocity, KE lost > 0
    const inelastic = api.solveCollision1D({ m1: 2, v1: 6, m2: 3, v2: -2, restitution: 0 });
    expect(inelastic.pFinal).toBeCloseTo(inelastic.pInitial, 10);
    expect(inelastic.momentumConserved).toBe(true);
    expect(inelastic.v1Final).toBeCloseTo(inelastic.vCenterOfMass, 8);
    expect(inelastic.v2Final).toBeCloseTo(inelastic.vCenterOfMass, 8);
    expect(inelastic.keRetainedFraction).toBeLessThan(1);
    expect(inelastic.keLost).toBeGreaterThan(0);
    expect(inelastic.impulseJ).toBeCloseTo(3 * (inelastic.v2Final - (-2)), 8);
    expect(inelastic.regime).toBe('perfectly-inelastic');

    // Partially inelastic (e = 0.5): intermediate KE retention
    const partial = api.solveCollision1D({ m1: 2, v1: 6, m2: 3, v2: -2, restitution: 0.5 });
    expect(partial.pFinal).toBeCloseTo(partial.pInitial, 10);
    expect(partial.keRetainedFraction).toBeGreaterThan(inelastic.keRetainedFraction);
    expect(partial.keRetainedFraction).toBeLessThan(1);
    expect(partial.regime).toBe('partially-inelastic');
  });

  it('mounts PhysicsDragCompareCanvas wired to __alloGraphAccess, clamped HiDPI DPR, ResizeObserver, and native theme', () => {
    const cfg = loadTool('stem_lab/stem_tool_physics.js', 'physics');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('document.hidden');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    const pure = window.__alloPhysicsPure;

    withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(pure.PhysicsDragCompareCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-physics-drag-compare-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      [...m.host.querySelectorAll('button')].forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-physics-drag-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-physics-drag-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-physics-drag-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalled();
      expect(ga.playPlan).toHaveBeenCalled();

      React.act(() => { m.host.querySelector('button[data-physics-drag-mode="collision"]').click(); });
      expect(m.host.textContent).toContain('Momentum');

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    });
  });
});

describe('Wave 8 — Multiplication Table Distributive Area, Prime Sieve & HiDPI Canvas', () => {
  const src = readSource('stem_lab/stem_tool_multtable.js');

  it('decomposes product areas with exact factor pairs, prime factorization, commutative twin, and tens/ones partial sums', () => {
    loadTool('stem_lab/stem_tool_multtable.js', 'multtable');
    const api = window.__alloMultTablePure;
    expect(api).toBeTruthy();
    expect(typeof api.decomposeProductArea).toBe('function');

    const d = api.decomposeProductArea(14, 13);
    expect(d.product).toBe(182);
    expect(d.commutativeTwin).toEqual({ a: 13, b: 14, product: 182, isSquare: false });
    expect(d.factorPairs).toEqual([[1, 182], [2, 91], [7, 26], [13, 14]]);
    expect(d.primeFactors).toEqual([2, 7, 13]);
    expect(d.primeFactors.reduce((a, b) => a * b, 1)).toBe(182);
    expect(d.distributive.aTens).toBe(10);
    expect(d.distributive.aOnes).toBe(4);
    expect(d.distributive.bTens).toBe(10);
    expect(d.distributive.bOnes).toBe(3);
    expect(d.distributive.quadrants.map((q) => q.value)).toEqual([100, 30, 40, 12]);
    expect(d.distributive.partialSum).toBe(182);
    expect(d.distributive.matchesProduct).toBe(true);

    // Perfect square & single-digit edge case
    const sq = api.decomposeProductArea(6, 6);
    expect(sq.commutativeTwin.isSquare).toBe(true);
    expect(sq.factorPairs).toEqual([[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]]);
    expect(sq.primeFactorization).toEqual([{ prime: 2, exponent: 2 }, { prime: 3, exponent: 2 }]);
    expect(sq.distributive.partialSum).toBe(36);
  });

  it('computes Sieve of Eratosthenes primes, perfect-square diagonal, and multiple/modulo pattern masks', () => {
    loadTool('stem_lab/stem_tool_multtable.js', 'multtable');
    const api = window.__alloMultTablePure;
    expect(typeof api.computeMultiplicationPatterns).toBe('function');

    const p100 = api.computeMultiplicationPatterns({ maxN: 100, highlightDivisor: 7 });
    expect(p100.primeCount).toBe(25);
    expect(p100.isPrimeMask[1]).toBe(false);
    expect(p100.isPrimeMask[2]).toBe(true);
    expect(p100.isPrimeMask[97]).toBe(true);
    expect(p100.isPrimeMask[91]).toBe(false);
    expect(p100.perfectSquares).toEqual([1, 4, 9, 16, 25, 36, 49, 64, 81, 100]);
    expect(p100.squareDiagonal).toHaveLength(10);
    expect(p100.multiples).toEqual([7, 14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84, 91, 98]);
    expect(p100.moduloMask).toHaveLength(100);
    const totalResidues = Object.values(p100.residueClasses).reduce((a, b) => a + b, 0);
    expect(totalResidues).toBe(100);
  });

  it('mounts MultTableAreaCanvas with clamped HiDPI DPR, ResizeObserver, 44px buttons, and native theme', () => {
    const cfg = loadTool('stem_lab/stem_tool_multtable.js', 'multtable');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');

    const darkHtml = renderTool('multtable', {}, { isDark: true, isContrast: false, theme: 'dark' });
    expect(darkHtml).toContain('data-mt-theme="dark"');
    expect(darkHtml).toContain('data-multtable-area-canvas="true"');

    const api = window.__alloMultTablePure;
    withHiDpiAndRO(3, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.MultTableAreaCanvas, { React, theme: 'dark', initialA: 14, initialB: 13 }));
      const cv = m.host.querySelector('canvas[data-multtable-area-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      [...m.host.querySelectorAll('button')].forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-mt-area-swap="true"]').click(); });
      expect(m.host.textContent).toContain('13 \u00D7 14 = 182');

      React.act(() => { m.host.querySelector('button[data-mt-area-mode="patterns"]').click(); });
      expect(m.host.textContent).toContain('Factor: 3');

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    });
  });
});

describe('Wave 8 — Arithmetic Base-10 Regrouping, Open Number-Line Hops & HiDPI Canvas', () => {
  const src = readSource('stem_lab/stem_tool_arithmetic.js');

  it('tracks column-by-column base-10 carries, borrows, partial products, and division quotient/remainder', () => {
    loadTool('stem_lab/stem_tool_arithmetic.js', 'arithmeticStudio');
    const api = window.__alloArithmeticPure;
    expect(api).toBeTruthy();
    expect(typeof api.computePlaceValueSteps).toBe('function');

    const add = api.computePlaceValueSteps({ a: 368, b: 457, op: 'add' });
    expect(add.result).toBe(825);
    expect(add.totalCarries).toBe(2);
    expect(add.steps[0].regrouped).toBe(true);
    expect(add.steps[1].regrouped).toBe(true);

    const sub = api.computePlaceValueSteps({ a: 402, b: 186, op: 'sub' });
    expect(sub.result).toBe(216);
    expect(sub.totalBorrows).toBe(2);
    expect(sub.steps[0].borrowedFromNext).toBe(true);
    expect(sub.steps[1].borrowedFromNext).toBe(true);

    const mul = api.computePlaceValueSteps({ a: 24, b: 13, op: 'mul' });
    expect(mul.result).toBe(312);
    expect(mul.partialSum).toBe(312);
    expect(mul.partialProducts.length).toBe(4);

    const div = api.computePlaceValueSteps({ a: 65, b: 6, op: 'div' });
    expect(div.valid).toBe(true);
    expect(div.quotient).toBe(10);
    expect(div.remainder).toBe(5);
    expect(div.checkIdentity).toBe(true);

    const divZero = api.computePlaceValueSteps({ a: 42, b: 0, op: 'div' });
    expect(divZero.valid).toBe(false);
  });

  it('builds contiguous friendly-number open number-line hops reaching the exact sum or difference', () => {
    loadTool('stem_lab/stem_tool_arithmetic.js', 'arithmeticStudio');
    const api = window.__alloArithmeticPure;
    expect(typeof api.computeOpenNumberLineStrategy).toBe('function');

    const addBridge = api.computeOpenNumberLineStrategy({ a: 58, b: 27, op: 'add' });
    expect(addBridge.finalValue).toBe(85);
    expect(addBridge.exactMatch).toBe(true);
    expect(addBridge.bridgeHops[0].to).toBe(60); // friendly 10

    const addComp = api.computeOpenNumberLineStrategy({ a: 58, b: 29, op: 'add' });
    expect(addComp.finalValue).toBe(87);
    expect(addComp.exactMatch).toBe(true);
    expect(addComp.compensationHops.map((hp) => hp.delta)).toEqual([30, -1]);

    const subBridge = api.computeOpenNumberLineStrategy({ a: 402, b: 186, op: 'sub' });
    expect(subBridge.finalValue).toBe(216);
    expect(subBridge.exactMatch).toBe(true);
    for (let i = 1; i < subBridge.hops.length; i++) {
      expect(subBridge.hops[i].from).toBe(subBridge.hops[i - 1].to);
    }

    const subComp = api.computeOpenNumberLineStrategy({ a: 73, b: 29, op: 'sub' });
    expect(subComp.finalValue).toBe(44);
    expect(subComp.exactMatch).toBe(true);
    expect(subComp.compensationHops.map((hp) => hp.delta)).toEqual([-30, 1]);
  });

  it('mounts ArithmeticVisualCanvas with clamped HiDPI DPR, ResizeObserver, 44px buttons, and native theme', () => {
    const cfg = loadTool('stem_lab/stem_tool_arithmetic.js', 'arithmeticStudio');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');

    const contrastHtml = renderTool('arithmeticStudio', { _arithmeticStudio: { tab: 'learn', operation: 'add', a: 58, b: 27 } }, { isDark: false, isContrast: true, theme: 'contrast' });
    expect(contrastHtml).toContain('data-arithmetic-theme="contrast"');
    expect(contrastHtml).toContain('data-arithmetic-visual-canvas="true"');
    expect(contrastHtml).toContain('background:#000000');

    const api = window.__alloArithmeticPure;
    withHiDpiAndRO(0.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.ArithmeticVisualCanvas, { React, a: 368, b: 457, op: 'add', isDark: true }));
      const cv = m.host.querySelector('canvas[data-arithmetic-visual-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('1'); // lower bound clamped to 1
      expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      [...m.host.querySelectorAll('button')].forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-arith-vis-mode="numberline"]').click(); });
      expect(m.host.textContent).toContain('825');

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    });
  });
});

describe('Wave 8 — Zero ARIA i18n Regression & Stubbed-Canvas Safety Across All 4 Tools', () => {
  const files = [
    'stem_lab/stem_tool_dinolab.js',
    'stem_lab/stem_tool_physics.js',
    'stem_lab/stem_tool_multtable.js',
    'stem_lab/stem_tool_arithmetic.js',
  ];

  it.each(files)('%s maintains 0 hardcoded English ARIA/title/alt/valuetext findings (+0 delta)', (relPath) => {
    const src = readSource(relPath);
    const hits = ariaGate.scan(src);
    expect(hits).toEqual([]);
    expect(src).toContain('new ResizeObserver(');
    expect(src).toContain("typeof ctx2d.fillRect !== 'function'");
  });
});
