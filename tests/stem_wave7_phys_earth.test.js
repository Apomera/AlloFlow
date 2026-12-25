import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const root = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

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

function withHiDpiAndRO(fn) {
  const setTransform = vi.fn();
  const fakeCtx = new Proxy({ setTransform }, {
    get: (target, prop) => (prop in target ? target[prop] : vi.fn()),
  });
  const getCtxSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeCtx);
  const origDpr = window.devicePixelRatio;
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 4 });
  const observeSpy = vi.fn();
  const disconnectSpy = vi.fn();
  const OrigRO = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class MockRO {
    observe(el) { observeSpy(el); }
    disconnect() { disconnectSpy(); }
  };
  try {
    fn({ setTransform, observeSpy, disconnectSpy });
  } finally {
    getCtxSpy.mockRestore();
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: origDpr });
    globalThis.ResizeObserver = OrigRO;
  }
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloSwimLabPure;
  delete window.__alloHeatLabPure;
  delete window.__alloNuclearLabPure;
  delete window.__alloMagnetismPure;
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = prevAct;
  vi.restoreAllMocks();
});

describe('Wave 7 — SwimLab rip-current flow field, 1-1-10 hypothermia ODE, and native theme', () => {
  const src = readSource('stem_lab/stem_tool_swimlab.js');

  it('registers with themeMode: native and AlloStemTheme --allo-stem-* tokens across themes', () => {
    const cfg = loadTool('stem_lab/stem_tool_swimlab.js', 'swimLab');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('--allo-stem-surface');

    const lightHtml = renderTool('swimLab', { swimLab: { view: 'menu' } }, { isDark: false, isContrast: false, theme: 'light' });
    const darkHtml = renderTool('swimLab', { swimLab: { view: 'menu' } }, { isDark: true, isContrast: false, theme: 'dark' });
    const contrastHtml = renderTool('swimLab', { swimLab: { view: 'menu' } }, { isDark: false, isContrast: true, theme: 'contrast' });

    expect(lightHtml).toContain('data-swimlab-theme="light"');
    expect(darkHtml).toContain('data-swimlab-theme="dark"');
    expect(darkHtml).toContain('--allo-stem-surface');
    expect(contrastHtml).toContain('data-swimlab-theme="contrast"');
    expect(contrastHtml).toContain('background:#000000');
  });

  it('models 2D feeder-neck-head rip field and proves parallel escape beats swimming straight shoreward', () => {
    loadTool('stem_lab/stem_tool_swimlab.js', 'swimLab');
    const api = window.__alloSwimLabPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeRipCurrentField).toBe('function');
    expect(typeof api.simulateRipEscape).toBe('function');

    // Neck center flows strongly offshore (+y); surf zone outside channel has shoreward return (-y)
    const neck = api.computeRipCurrentField(0, 22, 1.6);
    const surf = api.computeRipCurrentField(24, 20, 1.6);
    const feederRight = api.computeRipCurrentField(14, 5, 1.6);
    const headFar = api.computeRipCurrentField(0, 74, 1.6);

    expect(neck.inNeck).toBe(true);
    expect(neck.vy).toBeGreaterThan(1.3);
    expect(surf.inNeck).toBe(false);
    expect(surf.vy).toBeLessThan(0);
    expect(feederRight.vx).toBeLessThan(0); // feeder pulls water inward toward x = 0
    expect(headFar.vy).toBeLessThan(neck.vy * 0.35); // head disperses beyond sandbar

    // Swimming straight shoreward against a 1.6 m/s rip at 0.9 m/s stalls & exhausts
    const straight = api.simulateRipEscape('straight', 0.9, 1.6);
    const parallel = api.simulateRipEscape('parallel', 0.9, 1.6);
    const floatPlan = api.simulateRipEscape('float', 0.9, 1.6);

    expect(straight.escaped).toBe(false);
    expect(straight.outcome).toBe('exhausted');
    expect(straight.energyRemaining).toBe(0);
    expect(parallel.escaped).toBe(true);
    expect(parallel.outcome).toBe('escaped');
    expect(parallel.energyRemaining).toBeGreaterThan(20);
    expect(floatPlan.escaped).toBe(true);
    expect(floatPlan.energyRemaining).toBeGreaterThan(25);

    // Malformed inputs clamp safely with zero NaN
    const bad = api.simulateRipEscape('unknown', NaN, Infinity);
    expect(Number.isFinite(bad.durationSec)).toBe(true);
    expect(Number.isFinite(bad.energyRemaining)).toBe(true);
  });

  it('models 1-1-10 cold-water core-temperature ODE showing water-temp and HELP/Huddle advantages', () => {
    loadTool('stem_lab/stem_tool_swimlab.js', 'swimLab');
    const api = window.__alloSwimLabPure;
    expect(typeof api.simulateColdWaterCoreTemp).toBe('function');

    const huddle10 = api.simulateColdWaterCoreTemp({ waterTempC: 10, posture: 'huddle', hasPfd: true, durationMin: 120 });
    const help10 = api.simulateColdWaterCoreTemp({ waterTempC: 10, posture: 'help', hasPfd: true, durationMin: 120 });
    const tread10 = api.simulateColdWaterCoreTemp({ waterTempC: 10, posture: 'tread', hasPfd: true, durationMin: 120 });
    const swim10 = api.simulateColdWaterCoreTemp({ waterTempC: 10, posture: 'swim', hasPfd: true, durationMin: 120 });
    const helpCold = api.simulateColdWaterCoreTemp({ waterTempC: 4, posture: 'help', hasPfd: true, durationMin: 120 });
    const helpWarm = api.simulateColdWaterCoreTemp({ waterTempC: 20, posture: 'help', hasPfd: true, durationMin: 120 });

    expect(huddle10.educationalOnly).toBe(true);
    expect(huddle10.educationalNote).toMatch(/Educational/i);
    expect(huddle10.coldShockMin).toBe(1);
    expect(huddle10.series).toHaveLength(121);

    // Posture heat-retention ranking: Huddle >= HELP > Treading > Swimming
    expect(huddle10.finalCoreTempC).toBeGreaterThanOrEqual(help10.finalCoreTempC);
    expect(help10.finalCoreTempC).toBeGreaterThan(tread10.finalCoreTempC);
    expect(tread10.finalCoreTempC).toBeGreaterThan(swim10.finalCoreTempC);

    // Colder water cools faster than warmer water
    expect(helpCold.finalCoreTempC).toBeLessThan(help10.finalCoreTempC);
    expect(help10.finalCoreTempC).toBeLessThan(helpWarm.finalCoreTempC);

    // Malformed inputs clamp safely
    const malformed = api.simulateColdWaterCoreTemp({ waterTempC: NaN, posture: 'invalid', durationMin: -10 });
    expect(Number.isFinite(malformed.finalCoreTempC)).toBe(true);
  });

  it('mounts SwimRipFlowCanvas and SwimHypothermiaCanvas with clamped HiDPI DPR (<= 2.5), ResizeObserver, and >= 44px buttons', () => {
    loadTool('stem_lab/stem_tool_swimlab.js', 'swimLab');
    const api = window.__alloSwimLabPure;

    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const m1 = mountReact(React.createElement(api.SwimRipFlowCanvas, { React, theme: 'dark' }));
      const cv1 = m1.host.querySelector('canvas[data-swim-rip-flow-canvas="true"]');
      expect(cv1).toBeTruthy();
      expect(cv1.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      m1.host.querySelectorAll('button').forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      const m2 = mountReact(React.createElement(api.SwimHypothermiaCanvas, { React, theme: 'dark' }));
      const cv2 = m2.host.querySelector('canvas[data-swim-hypothermia-canvas="true"]');
      expect(cv2).toBeTruthy();
      expect(cv2.getAttribute('data-hidpi-dpr')).toBe('2.5');
      m2.host.querySelectorAll('button').forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      expect(observeSpy).toHaveBeenCalledTimes(2);
      m1.unmount();
      m2.unmount();
      activeMounts = activeMounts.filter((x) => x !== m1 && x !== m2);
      expect(disconnectSpy).toHaveBeenCalledTimes(2);
    });
  });
});

describe('Wave 7 — HeatLab 2D Boussinesq buoyancy-driven convection plume simulator', () => {
  const src = readSource('stem_lab/stem_tool_heatlab.js');

  it('demonstrates bottom-heated rising plumes vs top-heated stable thermal stratification', () => {
    loadTool('stem_lab/stem_tool_heatlab.js', 'heatLab');
    const api = window.__alloHeatLabPure;
    expect(api).toBeTruthy();
    expect(typeof api.createBoussinesqPlume).toBe('function');
    expect(typeof api.stepBoussinesqPlume).toBe('function');

    let bottom = api.createBoussinesqPlume({ heatPos: 'bottom', powerW: 95, viscosity: 1.0 });
    let top = api.createBoussinesqPlume({ heatPos: 'top', powerW: 95, viscosity: 1.0 });
    let viscous = api.createBoussinesqPlume({ heatPos: 'bottom', powerW: 95, viscosity: 4.0 });

    for (let i = 0; i < 40; i++) {
      bottom = api.stepBoussinesqPlume(bottom, { heatPos: 'bottom', powerW: 95, viscosity: 1.0, dt: 0.08 });
      top = api.stepBoussinesqPlume(top, { heatPos: 'top', powerW: 95, viscosity: 1.0, dt: 0.08 });
      viscous = api.stepBoussinesqPlume(viscous, { heatPos: 'bottom', powerW: 95, viscosity: 4.0, dt: 0.08 });
    }

    // Bottom heating drives vigorous convection; top heating traps warm fluid aloft in stable stratification
    expect(bottom.regime).toBe('buoyant-plume');
    expect(bottom.stratified).toBe(false);
    expect(top.regime).toBe('stratified-conduction');
    expect(top.stratified).toBe(true);
    expect(top.meanTopTempC).toBeGreaterThan(top.meanBottomTempC + 2);
    expect(bottom.rmsVelocity).toBeGreaterThan(top.rmsVelocity * 4);
    expect(bottom.rmsVelocity).toBeGreaterThan(viscous.rmsVelocity);
    expect(bottom.maxBuoyancyAccel).toBeGreaterThan(0.05);

    // Malformed step arguments stay finite
    const safe = api.stepBoussinesqPlume(bottom, { powerW: NaN, viscosity: -3, dt: Infinity });
    expect(Number.isFinite(safe.rmsVelocity)).toBe(true);
    expect(Number.isFinite(safe.meanTopTempC)).toBe(true);
  });

  it('mounts HeatConvectionPlumeCanvas with clamped HiDPI DPR, ResizeObserver, document.hidden pause, and >= 44px buttons', () => {
    loadTool('stem_lab/stem_tool_heatlab.js', 'heatLab');
    const api = window.__alloHeatLabPure;
    expect(src).toContain('document.hidden');

    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.HeatConvectionPlumeCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-heat-plume-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      m.host.querySelectorAll('button').forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });
      expect(observeSpy).toHaveBeenCalledTimes(1);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Wave 7 — NuclearLab RK4 I-135 → Xe-135 Xenon Pit ODE & 3D reactor polish', () => {
  const src = readSource('stem_lab/stem_tool_nuclearlab.js');

  it('integrates exact RK4 Bateman ODEs producing the classic ~9–11 hr post-shutdown Xenon-135 poisoning pit', () => {
    loadTool('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab');
    const api = window.__alloNuclearLabPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateXenonTransient).toBe('function');

    const scram = api.simulateXenonTransient({ powerBeforePct: 100, powerAfterPct: 0, hours: 48 });
    const drop20 = api.simulateXenonTransient({ powerBeforePct: 100, powerAfterPct: 20, hours: 48 });
    const startup = api.simulateXenonTransient({ powerBeforePct: 0, powerAfterPct: 100, hours: 48 });

    // Classic post-shutdown Xe-135 peak near 9-11 hours with deep negative reactivity insertion
    expect(scram.peakTimeHours).toBeGreaterThanOrEqual(9.0);
    expect(scram.peakTimeHours).toBeLessThanOrEqual(11.0);
    expect(scram.peakXenonNorm).toBeGreaterThan(3.0);
    expect(scram.peakReactivityPcm).toBeLessThan(scram.initialReactivityPcm * 3);
    expect(scram.inXenonPit).toBe(true);
    expect(scram.deadTimeHours).toBeGreaterThan(5);
    // Decays well below peak by 48 h
    const lastPt = scram.series[scram.series.length - 1];
    expect(lastPt.xenonNorm).toBeLessThan(scram.peakXenonNorm * 0.25);

    // Partial power drop builds a shallower Xenon peak than full SCRAM
    expect(drop20.peakXenonNorm).toBeGreaterThan(drop20.initialXenonNorm * 1.4);
    expect(drop20.peakXenonNorm).toBeLessThan(scram.peakXenonNorm);

    // Cold startup builds smoothly toward ~1.0x equilibrium without a shutdown overshoot
    expect(startup.initialXenonNorm).toBe(0);
    expect(startup.peakXenonNorm).toBeLessThanOrEqual(1.05);
    expect(startup.series[startup.series.length - 1].xenonNorm).toBeGreaterThan(0.95);
  });

  it('configures PCFSoftShadowMap, ACESFilmicToneMapping, ResizeObserver, PBR materials, and Cherenkov glow', () => {
    loadTool('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab');
    const api = window.__alloNuclearLabPure;

    expect(src).toContain('PCFSoftShadowMap');
    expect(src).toContain('ACESFilmicToneMapping');
    expect(src).toContain('MeshStandardMaterial');
    expect(src).toContain('Cherenkov halo');

    const fakeTHREE = { PCFSoftShadowMap: 2, ACESFilmicToneMapping: 4 };
    const fakeRenderer = {
      shadowMap: { enabled: false, type: 0 },
      toneMapping: 0,
      toneMappingExposure: 1,
      setPixelRatio: vi.fn(),
    };
    const fakeContainer = document.createElement('div');
    withHiDpiAndRO(({ observeSpy }) => {
      const ro = api.configureReactorRenderer(fakeTHREE, fakeRenderer, fakeContainer, () => {});
      expect(fakeRenderer.shadowMap.enabled).toBe(true);
      expect(fakeRenderer.shadowMap.type).toBe(2);
      expect(fakeRenderer.toneMapping).toBe(4);
      expect(fakeRenderer.setPixelRatio).toHaveBeenCalledWith(2.5);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      if (ro) ro.disconnect();
    });
  });

  it('mounts NuclearXenonPitCanvas with clamped HiDPI DPR, ResizeObserver, and >= 44px buttons', () => {
    loadTool('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab');
    const api = window.__alloNuclearLabPure;

    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.NuclearXenonPitCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-nk-xenon-pit-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      m.host.querySelectorAll('button').forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });
      expect(observeSpy).toHaveBeenCalledTimes(1);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Wave 7 — Magnetism Biot–Savart loop axis, Lenz eddy-current braking ODE, and 3D PBR polish', () => {
  const src = readSource('stem_lab/stem_tool_magnetism.js');

  it('evaluates exact Biot–Savart on-axis field for circular loops and finite solenoids', () => {
    loadTool('stem_lab/stem_tool_magnetism.js', 'magnetism');
    const api = window.__alloMagnetismPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeBiotSavartLoopAxis).toBe('function');

    const MU0 = 4 * Math.PI * 1e-7;
    const R = 0.05;
    const I = 4.0;
    const N = 25;
    const center = api.computeBiotSavartLoopAxis(0, R, I, N);
    const expectedCenter = (MU0 * N * I) / (2 * R);
    expect(center.B_T).toBeCloseTo(expectedCenter, 10);
    expect(center.centerRatio).toBeCloseTo(1, 5);

    // At z = ±R, B_z(R) = B(0) / 2^(3/2) = 0.353553...
    const atR = api.computeBiotSavartLoopAxis(R, R, I, N);
    const atNegR = api.computeBiotSavartLoopAxis(-R, R, I, N);
    expect(atR.B_T).toBeCloseTo(expectedCenter / Math.pow(2, 1.5), 10);
    expect(atNegR.B_T).toBeCloseTo(atR.B_T, 12);
    expect(atR.centerRatio).toBeCloseTo(0.35355, 4);

    // Finite-solenoid axial field matches exact finite-solenoid integral
    const solCenter = api.computeBiotSavartLoopAxis(0, R, I, N, 0.12);
    const expectedSol = (MU0 * N * I) / (2 * Math.sqrt(R * R + 0.06 * 0.06));
    expect(solCenter.B_T).toBeCloseTo(expectedSol, 10);

    // Far-field monotonic decay
    const far = api.computeBiotSavartLoopAxis(5 * R, R, I, N);
    expect(far.B_T).toBeLessThan(atR.B_T);
    expect(far.B_T).toBeGreaterThan(0);
  });

  it('models Lenz eddy-current magnetic braking showing Copper >> Aluminum >> PVC drop times and terminal speed', () => {
    loadTool('stem_lab/stem_tool_magnetism.js', 'magnetism');
    const api = window.__alloMagnetismPure;
    expect(typeof api.simulateEddyBraking).toBe('function');

    const common = { magnetMoment: 0.8, tubeRadius: 0.012, dropHeightM: 1.0 };
    const cu = api.simulateEddyBraking({ ...common, conductivityS: api.EDDY_TUBE_CONDUCTIVITIES.copper });
    const al = api.simulateEddyBraking({ ...common, conductivityS: api.EDDY_TUBE_CONDUCTIVITIES.aluminum });
    const pvc = api.simulateEddyBraking({ ...common, conductivityS: api.EDDY_TUBE_CONDUCTIVITIES.pvc });

    // PVC matches free fall t = sqrt(2h/g) ~= 0.4515 s
    const freeFallSec = Math.sqrt((2 * 1.0) / 9.81);
    expect(pvc.dropTimeSec).toBeCloseTo(freeFallSec, 2);
    expect(pvc.terminalSpeedMs).toBeNull();
    expect(pvc.dampingCoeff).toBe(0);

    // Copper brakes dramatically harder than Aluminum, which brakes dramatically harder than PVC
    expect(cu.reachedTerminal).toBe(true);
    expect(al.reachedTerminal).toBe(true);
    expect(cu.dropTimeSec).toBeGreaterThan(al.dropTimeSec * 1.5);
    expect(al.dropTimeSec).toBeGreaterThan(pvc.dropTimeSec * 4.0);
    expect(cu.terminalSpeedMs).toBeLessThan(al.terminalSpeedMs);
    expect(cu.impactSpeedMs).toBeLessThan(pvc.impactSpeedMs * 0.15);

    // Stronger magnet moment slows the fall further
    const strongCu = api.simulateEddyBraking({ ...common, magnetMoment: 1.2, conductivityS: api.EDDY_TUBE_CONDUCTIVITIES.copper });
    expect(strongCu.dropTimeSec).toBeGreaterThan(cu.dropTimeSec * 1.8);
  });

  it('mounts MagnetismEddyDropCanvas with clamped HiDPI DPR, ResizeObserver, >= 44px buttons, and PBR 3D upgrades', () => {
    loadTool('stem_lab/stem_tool_magnetism.js', 'magnetism');
    const api = window.__alloMagnetismPure;
    expect(src).toContain('_magClampedDpr()');
    expect(src).not.toContain('renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))');

    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.MagnetismEddyDropCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-mag-eddy-drop-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      m.host.querySelectorAll('button').forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });
      expect(observeSpy).toHaveBeenCalledTimes(1);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Wave 7 — Zero ARIA i18n regressions on all 4 phys-earth files', () => {
  it('holds ARIA baseline delta at +0 on swimlab, heatlab, nuclearlab, and magnetism', async () => {
    const { createRequire } = await import('node:module');
    const req = createRequire(import.meta.url);
    const { scan } = req(path.join(root, 'dev-tools', 'check_stem_aria_i18n.cjs'));
    const base = req(path.join(root, 'dev-tools', 'stem_aria_i18n_baseline.json'));

    for (const f of ['stem_tool_swimlab.js', 'stem_tool_heatlab.js', 'stem_tool_nuclearlab.js', 'stem_tool_magnetism.js']) {
      const hits = scan(readSource(path.join('stem_lab', f)));
      expect(hits.length, `${f} exceeded ARIA baseline`).toBeLessThanOrEqual(base[f] || 0);
    }
  });
});
