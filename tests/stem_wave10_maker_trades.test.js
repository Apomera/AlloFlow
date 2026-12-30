import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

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

function assert44pxButtonsAndLabeledRanges(host, minButtons) {
  const btns = [...host.querySelectorAll('button')];
  expect(btns.length).toBeGreaterThanOrEqual(minButtons);
  btns.forEach((b) => {
    expect(b.getAttribute('type')).toBe('button');
    expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });
  const ranges = [...host.querySelectorAll('input[type="range"]')];
  expect(ranges.length).toBeGreaterThanOrEqual(3);
  ranges.forEach((inp) => {
    expect(inp.id).toBeTruthy();
    expect(host.querySelector(`label[for="${inp.id}"]`)).toBeTruthy();
  });
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloAutoRepairPure;
  delete window.__autoRepairPure;
  delete window.__alloPrintingPressPure;
  delete window.__alloPrintLabPure;
  delete window.__alloForgePure;
  delete window.__forgePure;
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

describe('Wave 10 — Auto Repair Otto Cycle, Braking Energy, Starter Voltage Drop & Thermo Canvas', () => {
  const src = readSource('stem_lab/stem_tool_autorepair.js');

  it('registers themeMode: native, preserves __autoRepairPure, and computes exact Otto efficiency, braking distance & starter crank drop', () => {
    const cfg = loadTool('stem_lab/stem_tool_autorepair.js', 'autoRepair');
    expect(cfg.themeMode).toBe('native');
    expect(window.__autoRepairPure).toBeTruthy();
    const api = window.__alloAutoRepairPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateOttoCycleAndBraking).toBe('function');

    const base = api.simulateOttoCycleAndBraking({
      compressionRatio: 10, gamma: 1.4, intakeKpa: 101.325,
      vehicleMassKg: 1500, speedKmh: 100, frictionMu: 0.8,
      batteryV: 12.6, loadOhms: 0.05, internalOhms: 0.01,
    });
    const highComp = api.simulateOttoCycleAndBraking({
      compressionRatio: 12, gamma: 1.4, intakeKpa: 101.325,
      vehicleMassKg: 1500, speedKmh: 200, frictionMu: 0.8,
      batteryV: 12.6, loadOhms: 0.05, internalOhms: 0.03,
    });

    // Exact ideal air-standard Otto efficiency eta = 1 - r^(1 - gamma)
    expect(base.ottoEfficiency).toBeCloseTo(1 - Math.pow(10, -0.4), 10);
    expect(highComp.ottoEfficiency).toBeCloseTo(1 - Math.pow(12, -0.4), 10);
    expect(highComp.ottoEfficiency).toBeGreaterThan(base.ottoEfficiency);

    // Exact First-Law consistency: W_net / Q_in === eta
    expect(base.otto.netWorkJ / base.otto.heatInJ).toBeCloseTo(base.ottoEfficiency, 10);
    expect(base.pvLoop.length).toBeGreaterThanOrEqual(50);

    // Exact braking physics: d = v^2 / (2 mu g) and rotor heat E = 1/2 m v^2
    const vBase = 100 / 3.6;
    expect(base.brakingDistanceM).toBeCloseTo((vBase * vBase) / (2 * 0.8 * 9.80665), 8);
    expect(base.rotorHeatJ).toBeCloseTo(0.5 * 1500 * vBase * vBase, 6);
    // Doubling speed quadruples stopping distance and rotor thermal energy
    expect(highComp.brakingDistanceM / base.brakingDistanceM).toBeCloseTo(4.0, 8);
    expect(highComp.rotorHeatJ / base.rotorHeatJ).toBeCloseTo(4.0, 8);

    // Exact battery starter cranking drop: I = Voc / (R_load + r_int), V_term = Voc - I * r_int
    expect(base.crankCurrentA).toBeCloseTo(12.6 / 0.06, 8);
    expect(base.voltageDropV).toBeCloseTo((12.6 / 0.06) * 0.01, 8);
    expect(base.terminalVoltageV).toBeCloseTo(10.5, 8);
    expect(base.crankStatus).toBe('healthy');

    expect(highComp.crankCurrentA).toBeCloseTo(12.6 / 0.08, 8);
    expect(highComp.terminalVoltageV).toBeCloseTo(12.6 - (12.6 / 0.08) * 0.03, 8);
    expect(highComp.terminalVoltageV).toBeLessThan(9.6);
    expect(highComp.crankStatus).toBe('weak-or-failed');

    // Malformed inputs clamp safely without NaN
    const bad = api.simulateOttoCycleAndBraking({ compressionRatio: NaN, speedKmh: -100, frictionMu: 0, internalOhms: Infinity });
    expect(Number.isFinite(bad.ottoEfficiency)).toBe(true);
    expect(Number.isFinite(bad.brakingDistanceM)).toBe(true);
    expect(Number.isFinite(bad.terminalVoltageV)).toBe(true);
  });

  it('mounts AutoRepairThermoCanvas wired to __alloGraphAccess with HiDPI DPR [1, 2.5], ResizeObserver, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_autorepair.js', 'autoRepair');
    const { AutoRepairThermoCanvas } = window.__alloAutoRepairPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    expect(src).toContain('window.AlloStemTheme');

    withHiDpiAndRO(4, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(AutoRepairThermoCanvas, { React, isDark: true, isContrast: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-autorepair-thermo-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      assert44pxButtonsAndLabeledRanges(m.host, 7);
      expect(m.host.textContent).not.toContain('->');

      React.act(() => { m.host.querySelector('button[data-autorepair-thermo-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-autorepair-thermo-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-autorepair-thermo-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    withHiDpiAndRO(0.5, ({ setTransform }) => {
      const m = mountReact(React.createElement(AutoRepairThermoCanvas, { React, isDark: false, reduceMotion: true }));
      expect(m.host.querySelector('canvas').getAttribute('data-hidpi-dpr')).toBe('1');
      expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(AutoRepairThermoCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Printing Press Platen Pressure, Murray-Davies Halftone Dot Gain & Loupe Canvas', () => {
  const src = readSource('stem_lab/stem_tool_printingpress.js');

  it('registers themeMode: native and computes exact platen pressure, Murray-Davies optical dot gain & angular visibility threshold', () => {
    const cfg = loadTool('stem_lab/stem_tool_printingpress.js', 'printingPress');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloPrintingPressPure;
    expect(api).toBeTruthy();
    expect(typeof api.computePressMechanicsAndHalftone).toBe('function');

    const news = api.computePressMechanicsAndHalftone({
      leverForceN: 120, mechAdvantage: 100, platenAreaCm2: 600,
      nominalDotPct: 50, dotGainPct: 15, screenLpi: 55, viewingDistCm: 30,
    });
    const fine = api.computePressMechanicsAndHalftone({
      leverForceN: 120, mechAdvantage: 100, platenAreaCm2: 600,
      nominalDotPct: 50, dotGainPct: 0, screenLpi: 175, viewingDistCm: 40,
    });

    // Exact platen force & pressure P = F / A (12000 N / 0.06 m^2 = 200,000 Pa = 200 kPa)
    expect(news.platenForceN).toBeCloseTo(12000, 8);
    expect(news.pressurePa).toBeCloseTo(200000, 6);
    expect(news.pressureKpa).toBeCloseTo(200, 8);
    expect(news.pressurePsi).toBeCloseTo(200000 / 6894.757293168, 6);

    // Exact Murray-Davies reflectance + optical dot-gain darkening at 50% midtone
    expect(news.effectiveDotPct).toBeCloseTo(65, 8);
    expect(fine.effectiveDotPct).toBeCloseTo(50, 8);
    const Rp = news.halftone.paperReflectance;
    const Rs = news.halftone.solidInkReflectance;
    expect(news.nominalReflectance).toBeCloseTo(0.5 * Rp + 0.5 * Rs, 10);
    expect(news.effectiveReflectance).toBeCloseTo(0.35 * Rp + 0.65 * Rs, 10);
    expect(news.effectiveReflectance).toBeLessThan(news.nominalReflectance);
    expect(news.opticalDarkening).toBeGreaterThan(0.1);
    expect(fine.effectiveReflectance).toBeCloseTo(fine.nominalReflectance, 10);

    // Pure paper (0%) and solid ink (100%) stay invariant under dot gain
    const paperOnly = api.computePressMechanicsAndHalftone({ nominalDotPct: 0, dotGainPct: 20 });
    const solidOnly = api.computePressMechanicsAndHalftone({ nominalDotPct: 100, dotGainPct: 20 });
    expect(paperOnly.effectiveDotPct).toBeCloseTo(0, 10);
    expect(solidOnly.effectiveDotPct).toBeCloseTo(100, 10);

    // Angular visibility threshold: 55 LPI @ 30 cm resolves dots; 175 LPI @ 40 cm blends smoothly
    expect(news.dotPitchMm).toBeCloseTo(25.4 / 55, 8);
    expect(news.angularPitchArcmin).toBeGreaterThan(2.0);
    expect(news.dotsResolved).toBe(true);
    expect(fine.angularPitchArcmin).toBeLessThan(2.0);
    expect(fine.dotsResolved).toBe(false);
    expect(fine.visibilityClass).toBe('continuous-tone');
  });

  it('mounts PrintingPressHalftoneCanvas with HiDPI DPR [1, 2.5], ResizeObserver, __alloGraphAccess, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_printingpress.js', 'printingPress');
    const { PrintingPressHalftoneCanvas } = window.__alloPrintingPressPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    expect(src).toContain('window.AlloStemTheme');

    withHiDpiAndRO(3.2, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(PrintingPressHalftoneCanvas, { React, isDark: true, isContrast: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-printingpress-halftone-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      assert44pxButtonsAndLabeledRanges(m.host, 7);
      expect(m.host.textContent).not.toContain('->');

      React.act(() => { m.host.querySelector('button[data-printingpress-halftone-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-printingpress-halftone-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-printingpress-halftone-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(PrintingPressHalftoneCanvas, { React, isContrast: true, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Print Lab FDM Overhang, Gibson-Ashby Infill, ABS-vs-PLA Warp & Canvas', () => {
  const src = readSource('stem_lab/stem_tool_printlab.js');

  it('registers themeMode: native, clamps 3D DPR [1, 2.5], preserves printLabPure & proves FDM overhang/Gibson-Ashby/warp physics', () => {
    const cfg = loadTool('stem_lab/stem_tool_printlab.js', 'printLab');
    expect(cfg.themeMode).toBe('native');
    expect(window.StemLab.printLabPure).toBeTruthy();
    expect(src).toContain('renderer.setPixelRatio(_plClampedDpr())');
    expect(src).toContain('ACESFilmicToneMapping');
    expect(src).toContain('MeshStandardMaterial');
    expect(src).toContain('window.AlloStemTheme');

    const api = window.__alloPrintLabPure;
    expect(api).toBeTruthy();
    expect(typeof api.analyzeFdmPrintPhysics).toBe('function');

    // Exact staircase overhang geometry: 45 deg @ 0.20 mm layer / 0.40 mm nozzle => 50% bead overlap, critical angle = 45.0 deg
    const std45 = api.analyzeFdmPrintPhysics({
      overhangDeg: 45, layerHeightMm: 0.20, nozzleMm: 0.40, infillPct: 20, materialId: 'PLA', partSpanMm: 100,
    });
    const steep60 = api.analyzeFdmPrintPhysics({
      overhangDeg: 60, layerHeightMm: 0.20, nozzleMm: 0.40, infillPct: 20, materialId: 'PLA', partSpanMm: 100,
    });
    const fineLayer = api.analyzeFdmPrintPhysics({
      overhangDeg: 60, layerHeightMm: 0.10, nozzleMm: 0.40, infillPct: 40, materialId: 'PLA', partSpanMm: 100,
    });

    expect(std45.supportedRatio).toBeCloseTo(0.5, 10);
    expect(std45.criticalOverhangDeg).toBeCloseTo(45.0, 8);
    expect(std45.needsSupports).toBe(false);
    expect(steep60.supportedRatio).toBeLessThan(0.5);
    expect(steep60.needsSupports).toBe(true);

    // Halving layer height doubles print time factor and raises overhang support ratio
    expect(fineLayer.timeFactorVs02mm).toBeCloseTo(2.0, 10);
    expect(fineLayer.supportedRatio).toBeGreaterThan(steep60.supportedRatio);
    expect(fineLayer.criticalOverhangDeg).toBeCloseTo(Math.atan(2) * 180 / Math.PI, 6);

    // Gibson-Ashby bending-dominated cellular infill scaling: E/Es = rho_rel^2
    expect(std45.cellularStiffnessRatio).toBeCloseTo(0.04, 10);
    expect(fineLayer.cellularStiffnessRatio).toBeCloseTo(0.16, 10);
    expect(fineLayer.cellularStiffnessRatio / std45.cellularStiffnessRatio).toBeCloseTo(4.0, 8);

    // Thermal warp risk ordering: ABS > PETG > PLA, increasing with part span
    const pla = api.analyzeFdmPrintPhysics({ materialId: 'PLA', infillPct: 30, partSpanMm: 120 });
    const petg = api.analyzeFdmPrintPhysics({ materialId: 'PETG', infillPct: 30, partSpanMm: 120 });
    const abs = api.analyzeFdmPrintPhysics({ materialId: 'ABS', infillPct: 30, partSpanMm: 120 });
    const absLong = api.analyzeFdmPrintPhysics({ materialId: 'ABS', infillPct: 30, partSpanMm: 220 });
    expect(abs.warpRiskIndex).toBeGreaterThan(petg.warpRiskIndex);
    expect(petg.warpRiskIndex).toBeGreaterThan(pla.warpRiskIndex);
    expect(absLong.warpRiskIndex).toBeGreaterThan(abs.warpRiskIndex);
  });

  it('mounts PrintLabFdmPhysicsCanvas wired to __alloGraphAccess with HiDPI DPR [1, 2.5], ResizeObserver, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_printlab.js', 'printLab');
    const { PrintLabFdmPhysicsCanvas } = window.__alloPrintLabPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(PrintLabFdmPhysicsCanvas, { React, isDark: true, isContrast: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-printlab-fdm-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      assert44pxButtonsAndLabeledRanges(m.host, 9);
      expect(m.host.textContent).not.toContain('->');

      React.act(() => { m.host.querySelector('button[data-printlab-fdm-mat="ABS"]').click(); });
      React.act(() => { m.host.querySelector('button[data-printlab-fdm-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-printlab-fdm-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-printlab-fdm-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(PrintLabFdmPhysicsCanvas, { React, isContrast: true, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Tool Forge Authentic Plugin Contract, Safety, UDL & Bundle Telemetry Canvas', () => {
  const src = readSource('stem_lab/stem_tool_forge.js');

  it('registers themeMode: native, preserves __forgePure, and scores conforming vs unsafe plugins accurately', () => {
    const cfg = loadTool('stem_lab/stem_tool_forge.js', 'forge');
    expect(cfg.themeMode).toBe('native');
    expect(window.__forgePure).toBeTruthy();
    expect(window.__forgePure.dprRange).toEqual([1, 2.5]);
    expect(typeof window.__forgePure.clampedDpr).toBe('function');

    const api = window.__alloForgePure;
    expect(api).toBeTruthy();
    expect(typeof api.analyzePluginContractMetrics).toBe('function');

    const goodPlugin = [
      "(function () {",
      "  'use strict';",
      "  function DemoApp(props) {",
      "    var ctx = props.ctx, h = ctx.React.createElement;",
      "    var isDark = !!ctx.isDark, isContrast = !!ctx.isContrast, red = !!ctx.reduceMotion;",
      "    var st = ctx.React.useState(0);",
      "    return h('section', { 'aria-labelledby': 'demo-h' },",
      "      h('h2', { id: 'demo-h' }, ctx.t('stem.demo.h', 'Demo')),",
      "      h('label', { htmlFor: 'demo-in' }, 'Value'),",
      "      h('input', { id: 'demo-in', type: 'range', value: st[0], onChange: function (e) { st[1](Number(e.target.value)); } }),",
      "      h('button', { type: 'button', onClick: function () { st[1](0); } }, 'Reset'),",
      "      h('canvas', { role: 'img', 'aria-labelledby': 'demo-h' })",
      "    );",
      "  }",
      "  window.StemLab.registerTool('demoTool', {",
      "    icon: '🧪', label: 'Demo', desc: 'Clean plugin', color: 'indigo', category: 'science',",
      "    render: function (ctx) { return ctx.React.createElement(DemoApp, { ctx: ctx }); }",
      "  });",
      "})();"
    ].join('\n');

    const unsafePlugin = [
      "window.StemLab.registerTool('badTool', {",
      "  label: 'Bad', desc: 'Unsafe', color: 'red', category: 'coding', icon: '!',",
      "  render: function (ctx) { eval('1+1'); document.body.innerHTML = 'x'; return ctx.React.createElement('div'); }",
      "});"
    ].join('\n');

    const noRegPlugin = "var x = 42;";

    const good = api.analyzePluginContractMetrics({ source: goodPlugin, interactions: 3, stateFields: 3, udlSupports: 5 });
    const bad = api.analyzePluginContractMetrics({ source: unsafePlugin, interactions: 3, stateFields: 3, udlSupports: 1 });
    const missing = api.analyzePluginContractMetrics({ source: noRegPlugin });

    expect(good.contractScore).toBe(100);
    expect(good.safetyScore).toBe(100);
    expect(good.safety.riskCount).toBe(0);
    expect(good.udlScore).toBeGreaterThanOrEqual(90);
    expect(good.readinessBand).toBe('ready');

    expect(bad.safety.riskCount).toBeGreaterThan(0);
    expect(bad.safetyScore).toBeLessThan(good.safetyScore);
    expect(bad.udlScore).toBeLessThan(good.udlScore);
    expect(bad.readinessBand).toBe('blocked');

    expect(missing.contract.registerCount).toBe(0);
    expect(missing.readinessBand).toBe('blocked');
    expect(good.axes).toHaveLength(5);
    expect(good.complexityCurve).toHaveLength(8);
  });

  it('mounts ForgeContractTelemetryCanvas wired to __alloGraphAccess with HiDPI DPR [1, 2.5], ResizeObserver, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_forge.js', 'forge');
    const { ForgeContractTelemetryCanvas } = window.__alloForgePure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    expect(src).toContain('window.AlloStemTheme');

    withHiDpiAndRO(3, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(ForgeContractTelemetryCanvas, { React, dark: true, hc: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-forge-telemetry-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      assert44pxButtonsAndLabeledRanges(m.host, 7);
      expect(m.host.textContent).not.toContain('->');

      React.act(() => { m.host.querySelector('button[data-forge-telemetry-preset="unsafeAnti"]').click(); });
      expect(m.host.textContent).toContain('BLOCKED');

      React.act(() => { m.host.querySelector('button[data-forge-telemetry-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-forge-telemetry-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-forge-telemetry-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(ForgeContractTelemetryCanvas, { React, hc: true, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Maker & Trades Cross-Cutting ARIA i18n (+0 delta) & Reduced-Motion Gates', () => {
  const files = [
    'stem_tool_autorepair.js',
    'stem_tool_printingpress.js',
    'stem_tool_printlab.js',
    'stem_tool_forge.js',
  ];

  it.each(files)('%s maintains +0 untranslated ARIA findings above baseline', (file) => {
    const src = readSource('stem_lab/' + file);
    const hits = ariaGate.scan(src);
    const allowed = ariaBaseline[file] || 0;
    expect(hits.length).toBeLessThanOrEqual(allowed);
  });

  it.each(files)('%s honours reduced-motion and document.hidden on animation loops', (file) => {
    const src = readSource('stem_lab/' + file);
    expect(src).toContain('reduce-motion');
    expect(src).toContain('prefers-reduced-motion: reduce');
    expect(src).toContain('document.hidden');
    expect(src).toContain('ResizeObserver');
  });
});
