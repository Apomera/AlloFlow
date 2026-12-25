import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const ariaGate = require('../dev-tools/check_stem_aria_i18n.cjs');
const ariaBaseline = require('../dev-tools/stem_aria_i18n_baseline.json');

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

function withHiDpiAndRO(dprValue, fn, stubbedCanvas = false) {
  const setTransform = vi.fn();
  const fakeCtx = stubbedCanvas
    ? { setTransform }
    : new Proxy({ setTransform }, {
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
    return fn({ setTransform, observeSpy, disconnectSpy });
  } finally {
    getCtxSpy.mockRestore();
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: origDpr });
    globalThis.ResizeObserver = OrigRO;
  }
}

function makeMockGraphAccess() {
  const state = { playingKey: null };
  const api = {
    describeGraph: vi.fn((samples, opts) => ({
      text: `Described ${(opts && opts.name) || 'series'} (${samples.length} pts).`,
      points: [],
    })),
    sonifyPlan: vi.fn((samples) => ({
      duration: 2,
      segments: [[{ t: 0, freq: 260 }, { t: 2, freq: 640 }]],
      cues: [],
      count: samples.length,
    })),
    playPlan: vi.fn((plan, opts) => {
      state.playingKey = (opts && opts.key) || 'k';
      return { key: state.playingKey, stop: () => { state.playingKey = null; } };
    }),
    isPlaying: vi.fn((k) => state.playingKey != null && (k == null || state.playingKey === k)),
    stop: vi.fn(() => { state.playingKey = null; }),
  };
  return { api, state };
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloCoasterPure;
  delete window.__alloCityLabPure;
  delete window.__alloButterflyPure;
  delete window.__alloDecomposerPure;
  delete window.__alloGraphAccess;
  document.body.innerHTML = '';
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = prevAct;
  vi.restoreAllMocks();
});

describe('Wave 9 — Coaster Lab Clothoid vs. Circular Loop Physics, Energy Budget & Telemetry Canvas', () => {
  const src = readSource('stem_lab/stem_tool_coasterlab.js');

  it('adopts themeMode: native, AlloStemTheme, clamped 3D DPR [1, 2.5], ResizeObserver, ACESFilmicToneMapping & PCFSoftShadowMap', () => {
    const cfg = loadTool('stem_lab/stem_tool_coasterlab.js', 'coasterLab');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('renderer.setPixelRatio(_clabClampedDpr())');
    expect(src).toContain('ACESFilmicToneMapping');
    expect(src).toContain('PCFSoftShadowMap');
    expect(src).toContain('__clabResources.resizeObserver = ro;');
  });

  it('proves Euler clothoid loops slash peak bottom normal G-force vs. circular loops of identical height', () => {
    loadTool('stem_lab/stem_tool_coasterlab.js', 'coasterLab');
    const api = window.__alloCoasterPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateClothoidLoop).toBe('function');

    // Frictionless 36 m drop into a 24 m loop (R_circ = 12 m):
    // Circular bottom G = 1 + 2*36/12 = 7.0 g (exceeds ASTM 6.0 g limit);
    // Circular top G = -1 + 2*(36-24)/12 = +1.0 g.
    const cloth = api.simulateClothoidLoop({
      entryHeightM: 36, loopHeightM: 24, massKg: 800, frictionMu: 0, loopShape: 'clothoid',
    });
    const circ = api.simulateClothoidLoop({
      entryHeightM: 36, loopHeightM: 24, massKg: 800, frictionMu: 0, loopShape: 'circular',
    });

    expect(circ.peakNormalG).toBeCloseTo(7.0, 2);
    expect(circ.topNormalG).toBeCloseTo(1.0, 2);
    expect(circ.astmEnvelope.verticalSafe).toBe(false);

    // Clothoid slashes peak G substantially below circular and stays within ASTM 6.0 g limit
    expect(cloth.comparison.clothoidReducesPeakG).toBe(true);
    expect(cloth.peakNormalG).toBeLessThan(circ.peakNormalG - 1.5);
    expect(cloth.comparison.peakGReductionPct).toBeGreaterThan(20);
    expect(cloth.astmEnvelope.verticalSafe).toBe(true);
    expect(cloth.clearsLoop).toBe(true);

    // Clothoid curvature is gentle at entry (larger R) and tighter at apex (smaller R) than circular
    expect(cloth.entryRadiusM).toBeGreaterThan(circ.entryRadiusM);
    expect(cloth.apexRadiusM).toBeLessThan(circ.apexRadiusM);
    expect(cloth.topNormalG).toBeGreaterThan(circ.topNormalG);

    // Too low an entry height fails to clear the loop
    const lowDrop = api.simulateClothoidLoop({ entryHeightM: 20, loopHeightM: 24, frictionMu: 0.02, loopShape: 'circular' });
    expect(lowDrop.clearsLoop).toBe(false);
    expect(lowDrop.astmEnvelope.envelopeStatus).toBe('stall-risk');

    // Malformed inputs clamp safely without NaN
    const bad = api.simulateClothoidLoop({ entryHeightM: NaN, loopHeightM: Infinity, massKg: -50, frictionMu: -1 });
    expect(Number.isFinite(bad.peakNormalG)).toBe(true);
    expect(Number.isFinite(bad.topNormalG)).toBe(true);
  });

  it('conserves mechanical + rolling + aerodynamic drag energy along a coaster track', () => {
    loadTool('stem_lab/stem_tool_coasterlab.js', 'coasterLab');
    const { computeTrackEnergyBudget } = window.__alloCoasterPure;

    const pts = [
      { x: 0, y: 40, z: 0 },
      { x: 40, y: 5, z: 0 },
      { x: 80, y: 26, z: 0 },
      { x: 120, y: 10, z: 0 },
    ];
    const ideal = computeTrackEnergyBudget(pts, { massKg: 800, frictionMu: 0, dragCdA: 0 });
    expect(ideal.energyConserved).toBe(true);
    expect(ideal.maxEnergyResidualJ).toBeLessThan(1e-6);
    expect(ideal.totalThermalLossJ).toBeCloseTo(0, 8);
    expect(ideal.finalKeJ + ideal.finalPeJ).toBeCloseTo(ideal.initialEnergyJ, 4);

    const real = computeTrackEnergyBudget(pts, { massKg: 800, frictionMu: 0.02, dragCdA: 0.9 });
    expect(real.energyConserved).toBe(true);
    expect(real.maxEnergyResidualJ).toBeLessThan(1e-3);
    expect(real.rollingLossJ).toBeGreaterThan(0);
    expect(real.airDragLossJ).toBeGreaterThan(0);
    expect(real.peakSpeedMs).toBeLessThan(ideal.peakSpeedMs);
    expect(real.finalKeJ + real.finalPeJ + real.totalThermalLossJ).toBeCloseTo(real.initialEnergyJ, 4);

    const stall = computeTrackEnergyBudget([{ x: 0, y: 10, z: 0 }, { x: 40, y: 50, z: 0 }], { massKg: 800, initialSpeedMs: 0 });
    expect(stall.stalled).toBe(true);
  });

  it('mounts CoasterClothoidGCanvas wired to __alloGraphAccess with clamped DPR, ResizeObserver, 44px buttons & stubbed guard', () => {
    loadTool('stem_lab/stem_tool_coasterlab.js', 'coasterLab');
    const { CoasterClothoidGCanvas } = window.__alloCoasterPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(4, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(CoasterClothoidGCanvas, { React, isDark: true, isContrast: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-coaster-clothoid-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      const btns = [...m.host.querySelectorAll('button')];
      expect(btns.length).toBeGreaterThanOrEqual(7);
      btns.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-coaster-clothoid-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-coaster-clothoid-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-coaster-clothoid-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    // Lower bound DPR clamp (0.5 -> 1) and stubbed canvas safety
    withHiDpiAndRO(0.5, ({ setTransform }) => {
      const m = mountReact(React.createElement(CoasterClothoidGCanvas, { React, isDark: false, reduceMotion: true }));
      expect(m.host.querySelector('canvas').getAttribute('data-hidpi-dpr')).toBe('1');
      expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(CoasterClothoidGCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 9 — City Planning Lab SCS Runoff, Oke UHI Cooling, Transit Mode Share & Hydro Canvas', () => {
  const src = readSource('stem_lab/stem_tool_citylab.js');

  it('preserves existing __alloCityLabPure exports and computes SCS Curve Number, Rational Method Q=CiA & Oke UHI cooling', () => {
    loadTool('stem_lab/stem_tool_citylab.js', 'cityLab');
    const api = window.__alloCityLabPure;
    expect(api).toBeTruthy();
    expect(api.SCENARIOS).toBeTruthy();
    expect(typeof api.scorecard).toBe('function');
    expect(typeof api.computeUrbanHeatAndRunoff).toBe('function');

    const concrete = api.computeUrbanHeatAndRunoff({
      imperviousPct: 85, canopyPct: 5, albedo: 0.14, rainfallMmHr: 60, areaHa: 30,
    });
    const sponge = api.computeUrbanHeatAndRunoff({
      imperviousPct: 30, canopyPct: 45, albedo: 0.55, rainfallMmHr: 60, areaHa: 30,
    });

    // Exact Rational method identity Q = C * i * A / 360
    expect(concrete.peakRunoffM3s).toBeCloseTo((concrete.runoffCoeff * 60 * 30) / 360, 8);
    expect(sponge.peakRunoffM3s).toBeCloseTo((sponge.runoffCoeff * 60 * 30) / 360, 8);

    // Higher imperviousness => higher CN, runoff depth, peak Q, and UHI anomaly
    expect(concrete.curveNumber).toBeGreaterThan(sponge.curveNumber);
    expect(concrete.scsRunoffMm).toBeGreaterThan(sponge.scsRunoffMm);
    expect(concrete.peakRunoffM3s).toBeGreaterThan(sponge.peakRunoffM3s * 1.8);
    expect(concrete.bioswalePeakRunoffM3s).toBeLessThan(concrete.peakRunoffM3s);
    expect(concrete.bioswaleRunoffReductionPct).toBeGreaterThan(15);

    // Oke UHI cooled independently by tree canopy and by cool-roof albedo
    const baseHeat = api.computeUrbanHeatAndRunoff({ imperviousPct: 75, canopyPct: 10, albedo: 0.15, rainfallMmHr: 40, areaHa: 20 });
    const moreTrees = api.computeUrbanHeatAndRunoff({ imperviousPct: 75, canopyPct: 50, albedo: 0.15, rainfallMmHr: 40, areaHa: 20 });
    const coolRoof = api.computeUrbanHeatAndRunoff({ imperviousPct: 75, canopyPct: 10, albedo: 0.65, rainfallMmHr: 40, areaHa: 20 });
    expect(moreTrees.deltaTUhiC).toBeLessThan(baseHeat.deltaTUhiC);
    expect(coolRoof.deltaTUhiC).toBeLessThan(baseHeat.deltaTUhiC);
    expect(sponge.deltaTUhiC).toBeLessThan(concrete.deltaTUhiC);
    expect(concrete.hydrograph.length).toBeGreaterThanOrEqual(20);
  });

  it('computes normalized transit mode share, CO2 reduction, and higher corridor throughput', () => {
    loadTool('stem_lab/stem_tool_citylab.js', 'cityLab');
    const { computeTransitModeShare } = window.__alloCityLabPure;

    const sprawl = computeTransitModeShare({ population: 80000, densityPerKm2: 1000, transitFreqMin: 35, bikeLaneKm: 5 });
    const compact = computeTransitModeShare({ population: 80000, densityPerKm2: 12000, transitFreqMin: 4, bikeLaneKm: 120 });

    for (const r of [sprawl, compact]) {
      const sum = r.modeShare.auto + r.modeShare.transit + r.modeShare.bike + r.modeShare.walk;
      expect(sum).toBeCloseTo(1.0, 10);
      expect(r.perCapitaCo2KgYr).toBeGreaterThan(0);
    }
    expect(compact.modeShare.transit).toBeGreaterThan(sprawl.modeShare.transit);
    expect(compact.modeShare.auto).toBeLessThan(sprawl.modeShare.auto);
    expect(compact.activeAndTransitPct).toBeGreaterThan(sprawl.activeAndTransitPct);
    expect(compact.perCapitaCo2KgYr).toBeLessThan(sprawl.perCapitaCo2KgYr * 0.6);
    expect(compact.commuterThroughputPerHr).toBeGreaterThan(sprawl.commuterThroughputPerHr);
  });

  it('mounts CityClimateHydroCanvas wired to __alloGraphAccess with clamped DPR, ResizeObserver, 44px buttons & AlloStemTheme', () => {
    loadTool('stem_lab/stem_tool_citylab.js', 'cityLab');
    const { CityClimateHydroCanvas } = window.__alloCityLabPure;
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('S.renderer.setPixelRatio(_cityClampedDpr())');
    expect(src).toContain('S._cityResizeObserver = _cityRo;');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(CityClimateHydroCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-city-climate-hydro-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      const btns = [...m.host.querySelectorAll('button')];
      expect(btns.length).toBeGreaterThanOrEqual(6);
      btns.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-city-climate-preset="sponge"]').click(); });
      React.act(() => { m.host.querySelector('button[data-city-hydro-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-city-hydro-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-city-hydro-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(CityClimateHydroCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 9 — Butterfly Habitat Lab Degree-Day Metamorphosis, Migration Cohort & HiDPI Canvas', () => {
  const src = readSource('stem_lab/stem_tool_butterfly.js');

  it('adopts themeMode: native, AlloStemTheme, clamped 3D DPR [1, 2.5] & preserves ButterflyPure', () => {
    const cfg = loadTool('stem_lab/stem_tool_butterfly.js', 'butterfly');
    expect(cfg.themeMode).toBe('native');
    expect(window.ButterflyPure).toBeTruthy();
    expect(window.__alloButterflyPure).toBeTruthy();
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('gl.setPixelRatio(_bfClampedDpr())');
  });

  it('simulates GDD metamorphosis across Egg -> 5 Instars -> Chrysalis -> Adult, accelerating up to thermal stress', () => {
    loadTool('stem_lab/stem_tool_butterfly.js', 'butterfly');
    const { simulateDegreeDayMetamorphosis } = window.__alloButterflyPure;

    const cool = simulateDegreeDayMetamorphosis({ dailyTempC: 18, baseTempC: 11.5, startDay: 10 });
    const warm = simulateDegreeDayMetamorphosis({ dailyTempC: 24, baseTempC: 11.5, startDay: 10 });
    const opt = simulateDegreeDayMetamorphosis({ dailyTempC: 30, baseTempC: 11.5, startDay: 10 });
    const stress = simulateDegreeDayMetamorphosis({ dailyTempC: 36, baseTempC: 11.5, startDay: 10 });
    const cold = simulateDegreeDayMetamorphosis({ dailyTempC: 10, baseTempC: 11.5, startDay: 10 });

    // All 8 stages present and reached on viable temps
    expect(warm.stages.map((s) => s.id)).toEqual([
      'egg', 'instar1', 'instar2', 'instar3', 'instar4', 'instar5', 'chrysalis', 'adult',
    ]);
    expect(warm.completed).toBe(true);
    expect(warm.stages.every((s) => s.reached)).toBe(true);

    // Exact linear thermal time: 410 / (24 - 11.5) = 32.8 days
    expect(warm.totalDaysToAdult).toBeCloseTo(410 / 12.5, 4);
    expect(warm.eclosionDay).toBeCloseTo(10 + 410 / 12.5, 4);

    // Warmer accelerates development up to thermal optimum (30 C)
    expect(opt.totalDaysToAdult).toBeLessThan(warm.totalDaysToAdult);
    expect(warm.totalDaysToAdult).toBeLessThan(cool.totalDaysToAdult);
    expect(opt.thermalStress).toBe(false);

    // Above 30 C: thermal stress slows development compared to 30 C
    expect(stress.thermalStress).toBe(true);
    expect(stress.totalDaysToAdult).toBeGreaterThan(opt.totalDaysToAdult);

    // Below base temp: 0 GDD accumulated
    expect(cold.tooCold).toBe(true);
    expect(cold.completed).toBe(false);
    expect(cold.finalCumulativeGdd).toBe(0);
  });

  it('models monarch migration cohort survivorship monotonically with milkweed, nectar corridor, and storm effects', () => {
    loadTool('stem_lab/stem_tool_butterfly.js', 'butterfly');
    const { simulateMonarchMigrationCohort } = window.__alloButterflyPure;

    const noHost = simulateMonarchMigrationCohort({ initialCount: 1000, milkweedHa: 0, nectarCorridorQuality: 0.9, stormSeverity: 0.1 });
    const poor = simulateMonarchMigrationCohort({ initialCount: 1000, milkweedHa: 4, nectarCorridorQuality: 0.3, stormSeverity: 0.6 });
    const rich = simulateMonarchMigrationCohort({ initialCount: 1000, milkweedHa: 25, nectarCorridorQuality: 0.9, stormSeverity: 0.1 });

    expect(noHost.adultsEclosed).toBe(0);
    expect(noHost.overwinterSurvivors).toBe(0);

    for (const c of [noHost, poor, rich]) {
      for (let i = 1; i < c.stages.length; i++) {
        expect(c.stages[i].count).toBeLessThanOrEqual(c.stages[i - 1].count);
        expect(c.stages[i].count).toBeGreaterThanOrEqual(0);
      }
    }
    expect(rich.overwinterSurvivors).toBeGreaterThan(poor.overwinterSurvivors * 4);
    expect(rich.overallSurvivalPct).toBeGreaterThan(poor.overallSurvivalPct);
  });

  it('mounts ButterflyDegreeDayCanvas with clamped DPR [1, 2.5], ResizeObserver, 44px buttons & stubbed guard', () => {
    loadTool('stem_lab/stem_tool_butterfly.js', 'butterfly');
    const { ButterflyDegreeDayCanvas } = window.__alloButterflyPure;

    withHiDpiAndRO(3, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(ButterflyDegreeDayCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-butterfly-degreeday-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      const btns = [...m.host.querySelectorAll('button')];
      expect(btns.length).toBeGreaterThanOrEqual(5);
      btns.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-bf-gdd-preset="optimal"]').click(); });
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(ButterflyDegreeDayCanvas, { React, isDark: false }))).not.toThrow();
    }, true);
  });
});

describe('Wave 9 — Material Decomposer Q10 Carbon ODE, Mass-Balance Conservation, C:N Flip & Canvas', () => {
  const src = readSource('stem_lab/stem_tool_decomposer.js');

  it('adopts themeMode: native, AlloStemTheme, and clamps 3D & 2D DPR to [1, 2.5]', () => {
    const cfg = loadTool('stem_lab/stem_tool_decomposer.js', 'decomposer');
    expect(cfg.themeMode).toBe('native');
    expect(window.__alloDecomposerPure).toBeTruthy();
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('S.renderer.setPixelRatio(_dcClampedDpr())');
    expect(src).not.toContain('var ratio = window.devicePixelRatio || 1;');
  });

  it('conserves exact carbon mass balance (C_litter + C_humus + C_CO2 === C_initial), Q10=2 scaling, moisture bell optimum & C:N 25:1 flip', () => {
    loadTool('stem_lab/stem_tool_decomposer.js', 'decomposer');
    const { simulateSoilDecompositionODE } = window.__alloDecomposerPure;

    // Q10 = 2.0 check: 20 C -> 30 C doubles tempFactor and effectiveRateK exactly
    const t20 = simulateSoilDecompositionODE({ tempC: 20, moisturePct: 60, cnRatio: 20, initialCarbonG: 100, days: 90 });
    const t30 = simulateSoilDecompositionODE({ tempC: 30, moisturePct: 60, cnRatio: 20, initialCarbonG: 100, days: 90 });
    expect(t30.tempFactor / t20.tempFactor).toBeCloseTo(2.0, 6);
    expect(t30.effectiveRateK / t20.effectiveRateK).toBeCloseTo(2.0, 6);
    expect(t30.finalCo2G).toBeGreaterThan(t20.finalCo2G);

    // Bell-shaped moisture optimum around 55-65% WFPS
    const dry = simulateSoilDecompositionODE({ tempC: 22, moisturePct: 15, cnRatio: 20, initialCarbonG: 100, days: 60 });
    const optM = simulateSoilDecompositionODE({ tempC: 22, moisturePct: 60, cnRatio: 20, initialCarbonG: 100, days: 60 });
    const wet = simulateSoilDecompositionODE({ tempC: 22, moisturePct: 95, cnRatio: 20, initialCarbonG: 100, days: 60 });
    expect(optM.moistureFactor).toBeCloseTo(1.0, 6);
    expect(optM.moistureFactor).toBeGreaterThan(dry.moistureFactor * 2);
    expect(optM.moistureFactor).toBeGreaterThan(wet.moistureFactor * 2);
    expect(optM.effectiveRateK).toBeGreaterThan(dry.effectiveRateK);
    expect(optM.effectiveRateK).toBeGreaterThan(wet.effectiveRateK);

    // Nitrogen mineralization vs. immobilization flip across C:N = 25:1
    const lowCN = simulateSoilDecompositionODE({ tempC: 22, moisturePct: 60, cnRatio: 15, initialCarbonG: 100, days: 90 });
    const highCN = simulateSoilDecompositionODE({ tempC: 22, moisturePct: 60, cnRatio: 50, initialCarbonG: 100, days: 90 });
    expect(lowCN.nitrogenRegime).toBe('mineralization');
    expect(lowCN.netNitrogenFluxPerGC).toBeGreaterThan(0);
    expect(lowCN.cumulativeNetNitrogenG).toBeGreaterThan(0);
    expect(highCN.nitrogenRegime).toBe('immobilization');
    expect(highCN.netNitrogenFluxPerGC).toBeLessThan(0);
    expect(highCN.cumulativeNetNitrogenG).toBeLessThan(0);

    // Exact total carbon mass conservation across EVERY sample of every run
    for (const run of [t20, t30, dry, optM, wet, lowCN, highCN]) {
      expect(run.massConserved).toBe(true);
      expect(run.maxMassBalanceErrorG).toBeLessThan(1e-9);
      for (const s of run.samples) {
        expect(s.litterG + s.humusG + s.co2G).toBeCloseTo(run.initialCarbonG, 8);
      }
    }
  });

  it('mounts DecomposerCarbonCanvas wired to __alloGraphAccess with clamped DPR, ResizeObserver, 44px buttons & stubbed guard', () => {
    loadTool('stem_lab/stem_tool_decomposer.js', 'decomposer');
    const { DecomposerCarbonCanvas } = window.__alloDecomposerPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(DecomposerCarbonCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-decomposer-carbon-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      const btns = [...m.host.querySelectorAll('button')];
      expect(btns.length).toBeGreaterThanOrEqual(6);
      btns.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-dc-carbon-preset="sawdust"]').click(); });
      expect(m.host.textContent).toContain('immobilization');

      React.act(() => { m.host.querySelector('button[data-dc-carbon-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-dc-carbon-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-dc-carbon-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(DecomposerCarbonCanvas, { React, isDark: false }))).not.toThrow();
    }, true);
  });
});

describe('Wave 9 — Zero ARIA i18n Delta (+0) & Canvas Guard Invariants on All 4 Eng-Eco Tools', () => {
  const files = [
    'stem_tool_coasterlab.js',
    'stem_tool_citylab.js',
    'stem_tool_butterfly.js',
    'stem_tool_decomposer.js',
  ];

  it.each(files)('%s maintains +0 ARIA delta above baseline and includes ResizeObserver + stubbed-canvas guard', (file) => {
    const src = readSource(path.join('stem_lab', file));
    const hits = ariaGate.scan(src);
    const allowed = ariaBaseline[file] || 0;
    expect(hits.length, `${file} exceeded ARIA baseline (${hits.length} > ${allowed})`).toBeLessThanOrEqual(allowed);
    expect(src).toContain('new ResizeObserver(');
    expect(src).toContain("typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function'");
  });

  it('renders all 4 upgraded tools via renderTool smoke without throwing', () => {
    loadTool('stem_lab/stem_tool_coasterlab.js', 'coasterLab');
    loadTool('stem_lab/stem_tool_citylab.js', 'cityLab');
    loadTool('stem_lab/stem_tool_butterfly.js', 'butterfly');
    loadTool('stem_lab/stem_tool_decomposer.js', 'decomposer');

    expect(renderTool('coasterLab', { coasterLab: {} })).toContain('data-coaster-clothoid-canvas="true"');
    expect(renderTool('cityLab', { cityLab: {} })).toContain('data-city-climate-hydro-canvas="true"');
    expect(renderTool('butterfly', { butterfly: {} })).toContain('data-butterfly-degreeday-canvas="true"');
    expect(renderTool('decomposer', { decomposer: {} })).toContain('data-decomposer-carbon-canvas="true"');
  });
});
