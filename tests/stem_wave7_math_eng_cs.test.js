import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const rootDir = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(rootDir, relPath), 'utf8');

function makeMockGraphAccess() {
  const state = { playingKey: null, calls: [] };
  const api = {
    describeGraph: vi.fn((samples, opts) => {
      state.calls.push(['describeGraph', samples.length, opts && opts.name]);
      return { text: `Summary of ${(opts && opts.name) || 'series'} (${samples.length} pts).`, points: [] };
    }),
    pointText: vi.fn((p) => `t=${p.x}, a=${p.y}`),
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

beforeEach(() => {
  resetStemLab();
  delete window.__alloOpenBimPure;
  delete window.__alloUniverseCosmology;
  delete window.__alloTrajectoryPure;
  delete window.__alloBikeLabPure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  document.body.innerHTML = '';
});

afterEach(async () => {
  if (mountedRoot) {
    await React.act(async () => { mountedRoot.unmount(); });
    mountedRoot = null;
  }
  vi.restoreAllMocks();
});

describe('Wave 7 — OpenBIM Interactive 2D Floor-Plan & ADA Egress Editor', () => {
  it('validates gross/net area, ADA 36" doors, 60" wheelchair turning circles, 44" egress corridor, and 8% daylight ratio', () => {
    loadTool('stem_lab/stem_tool_openbim.js', 'openBim');
    const pure = window.__alloOpenBimPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.validateBimFloorPlan).toBe('function');

    const okRes = pure.validateBimFloorPlan(pure.DEFAULT_BIM_ROOMS);
    expect(okRes.grossAreaM2).toBeGreaterThan(okRes.netAreaM2);
    expect(okRes.adaDoorCompliant).toBe(true);
    expect(okRes.adaTurningCompliant).toBe(true);
    expect(okRes.egressCorridorCompliant).toBe(true);
    expect(okRes.daylightCompliant).toBe(true);
    expect(okRes.allPassed).toBe(true);

    // Narrow 32" door fails ADA 36" clear opening check
    const badDoor = pure.validateBimFloorPlan([
      { id: 'r1', name: 'Office', x: 0, y: 0, w: 4, d: 4, type: 'room', doorWidthIn: 32, windowAreaM2: 2.0 },
      { id: 'c1', name: 'Corridor', x: 0, y: 4, w: 4, d: 1.4, type: 'corridor', doorWidthIn: 36, windowAreaM2: 0.5 },
    ]);
    expect(badDoor.adaDoorCompliant).toBe(false);
    expect(badDoor.minDoorWidthIn).toBe(32);
    expect(badDoor.failingDoors).toHaveLength(1);

    // Tight 1.3m room fails 60" (1.524m) turning circle; narrow 1.0m (39.4") corridor fails 44" egress; 0 windows fails 8% daylight
    const badPlan = pure.validateBimFloorPlan([
      { id: 'r1', name: 'Closet Studio', x: 0, y: 0, w: 1.3, d: 3.0, type: 'room', doorWidthIn: 36, windowAreaM2: 0 },
      { id: 'c1', name: 'Tight Hall', x: 1.3, y: 0, w: 4.0, d: 1.0, type: 'corridor', doorWidthIn: 36, windowAreaM2: 0 },
    ]);
    expect(badPlan.adaTurningCompliant).toBe(false);
    expect(badPlan.egressCorridorCompliant).toBe(false);
    expect(badPlan.daylightCompliant).toBe(false);
    expect(badPlan.adaCompliant).toBe(false);
    expect(badPlan.issues.length).toBeGreaterThanOrEqual(3);
  });

  it('mounts HiDPI OpenBimFloorPlanCanvas with 44px controls, turning-circle toggle, and PBR 3D massing sync', async () => {
    const src = readSource('stem_lab/stem_tool_openbim.js');
    expect(src).toContain('OpenBimFloorPlanCanvas');
    expect(src).toContain('MeshStandardMaterial');
    expect(src).toContain('new ResizeObserver(');

    loadTool('stem_lab/stem_tool_openbim.js', 'openBim');
    const { container } = await mountInteractive('openBim', { openBim: {} });

    const canvas = container.querySelector('canvas[data-openbim-floorplan-canvas="true"]');
    expect(canvas).toBeTruthy();
    const dpr = Number(canvas.getAttribute('data-openbim-dpr') || '1');
    expect(dpr).toBeGreaterThanOrEqual(1);
    expect(dpr).toBeLessThanOrEqual(2.5);

    const toggleBtn = container.querySelector('button[data-openbim-turning-toggle="true"]');
    expect(toggleBtn).toBeTruthy();
    expect(toggleBtn.type).toBe('button');
    expect(toggleBtn.style.minHeight).toBe('44px');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    await React.act(async () => { toggleBtn.click(); });
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
  });
});

describe('Wave 7 — Universe Friedmann-Lemaitre Cosmology ODE, Native Theme & Drawers', () => {
  it('accurately reproduces ΛCDM (~13.8 Gyr), Einstein-de Sitter, Coasting, and Big Crunch collapse', () => {
    loadTool('stem_lab/stem_tool_universe.js', 'universe');
    const cosmo = window.__alloUniverseCosmology;
    expect(cosmo).toBeTruthy();
    expect(typeof cosmo.simulateFriedmannCosmology).toBe('function');

    const lcdm = cosmo.simulateFriedmannCosmology({ omegaM: 0.315, omegaL: 0.685, omegaR: 0.000092, H0: 67.4 });
    expect(lcdm.ageGyr).toBeGreaterThan(13.6);
    expect(lcdm.ageGyr).toBeLessThan(14.0);
    expect(lcdm.fate).toBe('accelerating');
    expect(lcdm.q0).toBeLessThan(0);
    expect(lcdm.collapsed).toBe(false);

    const eds = cosmo.simulateFriedmannCosmology({ omegaM: 1.0, omegaL: 0.0, omegaR: 0.0, H0: 67.4 });
    expect(eds.ageGyr).toBeCloseTo(9.67, 1);
    expect(eds.q0).toBeCloseTo(0.5, 2);
    expect(eds.collapsed).toBe(false);

    const coasting = cosmo.simulateFriedmannCosmology({ omegaM: 0.0, omegaL: 0.0, omegaR: 0.0, H0: 67.4 });
    expect(coasting.ageGyr).toBeCloseTo(14.51, 1);
    expect(coasting.fate).toBe('coasting');
    expect(coasting.q0).toBeCloseTo(0, 3);

    const crunch = cosmo.simulateFriedmannCosmology({ omegaM: 2.4, omegaL: 0.0, omegaR: 0.0, H0: 67.4 });
    expect(crunch.collapsed).toBe(true);
    expect(crunch.fate).toBe('big-crunch');
    expect(crunch.maxScaleFactor).toBeGreaterThan(1.4);
    expect(crunch.turnaroundTimeGyr).toBeGreaterThan(crunch.ageGyr);
    expect(crunch.crunchTimeGyr).toBeGreaterThan(crunch.turnaroundTimeGyr);
  });

  it('adopts themeMode native, AlloStemTheme tokens, collapsible 44px univ-inspector-drawer, and __alloGraphAccess sonification', async () => {
    const src = readSource('stem_lab/stem_tool_universe.js');
    expect(src).toContain("themeMode: 'native'");
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('univ-inspector-drawer');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', border: '#475569' }) };

    loadTool('stem_lab/stem_tool_universe.js', 'universe');
    expect(window.StemLab._registry.universe.themeMode).toBe('native');

    const { container } = await mountInteractive('universe', { universe: { tutorialDismissed: true } }, { isDark: true });
    const canvas = container.querySelector('canvas[data-univ-friedmann-canvas="true"]');
    expect(canvas).toBeTruthy();
    const drawer = container.querySelector('details.univ-inspector-drawer');
    expect(drawer).toBeTruthy();

    const descBtn = container.querySelector('button[data-univ-ga-describe="true"]');
    const sonifyBtn = container.querySelector('button[data-univ-ga-sonify="true"]');
    const stepBtn = container.querySelector('button[data-univ-ga-step="true"]');
    expect(descBtn.style.minHeight).toBe('44px');
    expect(sonifyBtn.style.minHeight).toBe('44px');
    expect(stepBtn.style.minHeight).toBe('44px');

    await React.act(async () => { descBtn.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.announceNow).toHaveBeenCalled();

    await React.act(async () => { sonifyBtn.click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    await React.act(async () => {
      stepBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(ga.stepperKeyDown).toHaveBeenCalled();
  });
});

describe('Wave 7 — Trajectory Computing RK4 Re-Entry Corridor & Native Theme', () => {
  it('distinguishes Skip-Out, Safe Splashdown Corridor, and Steep High-G Burn-Up outcomes with physical G-loads', () => {
    loadTool('stem_lab/stem_tool_trajectorycomputing.js', 'trajectoryComputing');
    const pure = window.__alloTrajectoryPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.simulateReentryTrajectory).toBe('function');

    const skip = pure.simulateReentryTrajectory({ entryAngleDeg: 2.0, speedKmS: 10.6, altKm: 120, dragCoeff: 1.2 });
    const safe = pure.simulateReentryTrajectory({ entryAngleDeg: 6.2, speedKmS: 10.6, altKm: 120, dragCoeff: 1.2 });
    const steep = pure.simulateReentryTrajectory({ entryAngleDeg: 13.0, speedKmS: 10.6, altKm: 120, dragCoeff: 1.2 });

    expect(skip.outcome).toBe('skip-out');
    expect(skip.outcomeLabel).toBe('Skip-Out');
    expect(skip.minAltKm).toBeGreaterThan(50);

    expect(safe.outcome).toBe('safe-corridor');
    expect(safe.outcomeLabel).toBe('Safe Splashdown Corridor');
    expect(safe.peakG).toBeGreaterThan(2);
    expect(safe.peakG).toBeLessThanOrEqual(12);
    expect(safe.minAltKm).toBeLessThan(1);

    expect(steep.outcome).toBe('steep-burnup');
    expect(steep.outcomeLabel).toBe('Steep High-G Burn-Up');
    expect(steep.peakG).toBeGreaterThan(15);
    expect(steep.peakG).toBeGreaterThan(safe.peakG);
    expect(steep.maxHeatingProxy).toBeGreaterThan(safe.maxHeatingProxy);
  });

  it('adopts themeMode native, AlloStemTheme, and mounts HiDPI TrajectoryOrbitCanvas with 44px controls', async () => {
    const src = readSource('stem_lab/stem_tool_trajectorycomputing.js');
    expect(src).toContain("themeMode: 'native'");
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('TrajectoryOrbitCanvas');

    window.AlloStemTheme = { palette: () => ({ canvas: '#020617', panel: '#0f172a', ink: '#e2e8f0', border: '#334155' }) };
    loadTool('stem_lab/stem_tool_trajectorycomputing.js', 'trajectoryComputing');
    expect(window.StemLab._registry.trajectoryComputing.themeMode).toBe('native');

    const { container } = await mountInteractive('trajectoryComputing', { _trajectoryComputing: {} }, { isDark: true });
    const shell = container.querySelector('[data-trajectory-lab="true"]');
    expect(shell.getAttribute('data-tc-theme')).toBe('dark');
    const canvas = container.querySelector('canvas[data-tc-orbit-canvas="true"]');
    expect(canvas).toBeTruthy();
    const btns = Array.from(container.querySelectorAll('[data-tc-orbit-plotter="true"] button'));
    expect(btns.length).toBeGreaterThanOrEqual(4);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }
  });
});

describe('Wave 7 — BikeLab Climb Force-Balance, Cadence-Torque-Power & HiDPI/PBR', () => {
  it('computes exact climb power balance, wheel/crank torque, pedal force, gear-inches, gain ratio, and cadence', () => {
    loadTool('stem_lab/stem_tool_bikelab.js', 'bikeLab');
    const pure = window.__alloBikeLabPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeBikeClimbPhysics).toBe('function');

    const res = pure.computeBikeClimbPhysics({
      massKg: 80, gradePct: 6, speedMs: 4.5, windMs: 0,
      crr: 0.005, cda: 0.38, chainring: 34, cog: 28, wheelDiamM: 0.68,
    });
    const theta = Math.atan(0.06);
    const expectedF = 80 * 9.80665 * Math.sin(theta) + 0.005 * 80 * 9.80665 * Math.cos(theta) + 0.5 * 1.225 * 0.38 * 4.5 * 4.5;
    const expectedP = expectedF * 4.5;
    expect(res.totalForceN).toBeCloseTo(expectedF, 1);
    expect(res.requiredPowerW).toBeCloseTo(expectedP, 1);
    expect(res.gravityPowerW + res.rollingPowerW + res.aeroPowerW).toBeCloseTo(res.requiredPowerW, 1);

    // Drivetrain checks
    const ratio = 34 / 28;
    expect(res.gearRatio).toBeCloseTo(ratio, 3);
    expect(res.gearInches).toBeCloseTo(ratio * 0.68 * 39.37007874, 1);
    expect(res.gainRatio).toBeCloseTo((0.34 / 0.1725) * ratio, 2);
    expect(res.wheelTorqueNm).toBeCloseTo(res.totalForceN * 0.34, 1);
    expect(res.crankTorqueNm).toBeCloseTo(res.wheelTorqueNm * ratio, 1);
    expect(res.pedalCrankForceN).toBeCloseTo(res.crankTorqueNm / 0.1725, 0);
    // Power conservation: crankTorque * omega_crank === requiredPowerW
    const omegaCrank = (res.cadenceRpm * 2 * Math.PI) / 60;
    expect(res.crankTorqueNm * omegaCrank).toBeCloseTo(res.requiredPowerW, 0);

    // Headwind increases aero power
    const headwind = pure.computeBikeClimbPhysics({
      massKg: 80, gradePct: 6, speedMs: 4.5, windMs: 5.5,
      crr: 0.005, cda: 0.38, chainring: 34, cog: 28, wheelDiamM: 0.68,
    });
    expect(headwind.aeroPowerW).toBeGreaterThan(res.aeroPowerW * 4);

    // DPR clamp [1, 2.5]
    expect(pure.clampBikeDpr(0.5)).toBe(1);
    expect(pure.clampBikeDpr(1.75)).toBe(1.75);
    expect(pure.clampBikeDpr(4.0)).toBe(2.5);
  });

  it('mounts HiDPI BikePowerClimbCanvas in GearingLab with clamped DPR and PBR MeshStandardMaterial', async () => {
    const src = readSource('stem_lab/stem_tool_bikelab.js');
    expect(src).toContain('BikePowerClimbCanvas');
    expect(src).toContain('MeshStandardMaterial');
    expect(src).toContain('Math.max(1, Math.min(2.5');

    loadTool('stem_lab/stem_tool_bikelab.js', 'bikeLab');
    const { container } = await mountInteractive('bikeLab', { bikeLab: { view: 'gearing' } });
    const canvas = container.querySelector('canvas[data-bikelab-climb-canvas="true"]');
    expect(canvas).toBeTruthy();
    const dpr = Number(canvas.getAttribute('data-bikelab-dpr') || '1');
    expect(dpr).toBeGreaterThanOrEqual(1);
    expect(dpr).toBeLessThanOrEqual(2.5);
  });
});
