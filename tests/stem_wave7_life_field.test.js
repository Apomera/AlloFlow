import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const root = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

let activeMounts = [];
const prevAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
const prevDpr = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
const prevRO = globalThis.ResizeObserver;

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

function installCanvasSpies(dprValue = 4) {
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: dprValue });
  const observed = [];
  const disconnected = vi.fn();
  globalThis.ResizeObserver = class {
    constructor(cb) { this._cb = cb; }
    observe(el) { observed.push(el); }
    unmount() {}
    disconnect() { disconnected(); }
  };
  const setTransform = vi.fn();
  const fakeCtx = new Proxy({ setTransform }, {
    get: (target, prop) => {
      if (prop in target) return target[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return () => ({ addColorStop: vi.fn() });
      }
      return vi.fn();
    },
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeCtx);
  return { observed, disconnected, setTransform };
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloFieldJourneysPure;
  delete window.__alloStewardshipPure;
  delete window.__alloAnatomyPhysiology;
  delete window.__alloKitchenLabPure;
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = prevAct;
  if (prevDpr) Object.defineProperty(window, 'devicePixelRatio', prevDpr);
  else delete window.devicePixelRatio;
  globalThis.ResizeObserver = prevRO;
  vi.restoreAllMocks();
});

describe('Wave 7 — Field Journeys Watershed & Grove Ecology Diorama', () => {
  const src = readSource('stem_lab/stem_tool_fieldjourneys.js');

  it('preserves lightBackground, adopts AlloStemTheme, and computes monotonic shade -> temp -> Henry DO -> habitat ecology', () => {
    const cfg = loadTool('stem_lab/stem_tool_fieldjourneys.js', 'fieldJourneys');
    expect(cfg.lightBackground).toBe(true);
    expect(src).toContain('window.AlloStemTheme');

    const api = window.__alloFieldJourneysPure;
    expect(api, 'window.__alloFieldJourneysPure should be exported').toBeTruthy();
    expect(typeof api.computeWatershedEcologyState).toBe('function');
    expect(typeof api.FieldJourneyDioramaCanvas).toBe('function');

    const shaded = api.computeWatershedEcologyState({
      forestBuffer: 92,
      headwaterStreams: 88,
      floodplainWetlands: 82,
      agriculturalWatershed: 85,
      suburbanEdges: 80,
      connectivity: 84,
      ambientAirC: 25,
    });
    const cleared = api.computeWatershedEcologyState({
      forestBuffer: 12,
      headwaterStreams: 22,
      floodplainWetlands: 20,
      agriculturalWatershed: 20,
      suburbanEdges: 18,
      connectivity: 25,
      ambientAirC: 25,
      stormRunoff: true,
    });

    expect(shaded.canopyShadePct).toBeGreaterThan(cleared.canopyShadePct);
    expect(shaded.streamTempC).toBeLessThan(cleared.streamTempC);
    // Henry's Law: colder water holds more dissolved O2 at saturation and higher actual DO
    expect(shaded.doSaturationMgL).toBeGreaterThan(cleared.doSaturationMgL);
    expect(shaded.dissolvedOxygenMgL).toBeGreaterThan(cleared.dissolvedOxygenMgL);
    expect(shaded.turbidityNtu).toBeLessThan(cleared.turbidityNtu);
    expect(shaded.brookTroutSuitability).toBeGreaterThan(cleared.brookTroutSuitability);
    expect(shaded.macroinvertebrateIndex).toBeGreaterThan(cleared.macroinvertebrateIndex);
    expect(shaded.habitatScore).toBeGreaterThan(cleared.habitatScore);
    expect(shaded.habitatBand).toBe('thriving');

    // Malformed inputs clamp cleanly without NaN/Infinity
    const bad = api.computeWatershedEcologyState({ forestBuffer: NaN, ambientAirC: Infinity, connectivity: 'bad' });
    expect(Number.isFinite(bad.canopyShadePct)).toBe(true);
    expect(Number.isFinite(bad.streamTempC)).toBe(true);
    expect(Number.isFinite(bad.dissolvedOxygenMgL)).toBe(true);
    expect(Number.isFinite(bad.habitatScore)).toBe(true);
  });

  it('mounts FieldJourneyDioramaCanvas with clamped DPR <= 2.5, ResizeObserver, and 44px type=button layer toggles', () => {
    loadTool('stem_lab/stem_tool_fieldjourneys.js', 'fieldJourneys');
    const spies = installCanvasSpies(4);
    const { FieldJourneyDioramaCanvas } = window.__alloFieldJourneysPure;

    const m = mountReact(React.createElement(FieldJourneyDioramaCanvas, {
      React,
      encounterState: { forestBuffer: 80, headwaterStreams: 76, floodplainWetlands: 70 },
      theme: 'dark',
    }));

    const canvas = m.host.querySelector('canvas[data-fj-diorama-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(spies.setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
    expect(spies.observed.length).toBeGreaterThan(0);

    const buttons = [...m.host.querySelectorAll('button')];
    expect(buttons.length).toBe(3);
    for (const b of buttons) {
      expect(b.type).toBe('button');
      expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    }
    m.unmount();
    expect(spies.disconnected).toHaveBeenCalled();
  });
});

describe('Wave 7 — Stewardship Bioregional Relief Map & Mechanic-Pairing Index', () => {
  const src = readSource('stem_lab/stem_tool_stewardship.js');

  it('registers with themeMode: native, exports 15 STEWARDSHIP_BIOREGIONS, and computes Maine+global mechanic pairings', () => {
    const cfg = loadTool('stem_lab/stem_tool_stewardship.js', 'stewardshipHub');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');

    const api = window.__alloStewardshipPure;
    expect(api, 'window.__alloStewardshipPure should be exported').toBeTruthy();
    expect(Array.isArray(api.STEWARDSHIP_BIOREGIONS)).toBe(true);
    expect(api.STEWARDSHIP_BIOREGIONS).toHaveLength(15);
    expect(api.STEWARDSHIP_BIOREGIONS.filter((b) => b.kind === 'maine')).toHaveLength(5);
    expect(api.STEWARDSHIP_BIOREGIONS.filter((b) => b.kind === 'global')).toHaveLength(10);

    const emptyIdx = api.computeStewardshipSystemIndex({});
    expect(emptyIdx.totalCompleted).toBe(0);
    expect(emptyIdx.pairedFamilies).toHaveLength(0);
    expect(emptyIdx.arcs).toHaveLength(10);
    expect(emptyIdx.systemIndex).toBe(0);

    const pairedIdx = api.computeStewardshipSystemIndex({
      completedIds: ['mosaic', 'yarralin', 'steward', 'klamath', 'pathway'],
      inProgressIds: ['conserve'],
      topTierIds: ['mosaic', 'steward'],
      activeFamily: 'watershed',
    });
    expect(pairedIdx.maineCompleted).toBe(3);
    expect(pairedIdx.globalCompleted).toBe(2);
    expect(pairedIdx.totalCompleted).toBe(5);
    expect(pairedIdx.pairedFamilies.sort()).toEqual(['fire', 'watershed']);
    expect(pairedIdx.systemIndex).toBeGreaterThan(emptyIdx.systemIndex);
    const watershedArcs = pairedIdx.arcs.filter((a) => a.family === 'watershed');
    expect(watershedArcs).toHaveLength(2);
    expect(watershedArcs.every((a) => a.highlighted)).toBe(true);
    expect(watershedArcs.find((a) => a.toId === 'klamath').status).toBe('paired');
  });

  it('mounts StewardshipBioregionMapCanvas with clamped DPR <= 2.5, ResizeObserver, and clickable 44px family filter pills', () => {
    loadTool('stem_lab/stem_tool_stewardship.js', 'stewardshipHub');
    const spies = installCanvasSpies(3.5);
    const { StewardshipBioregionMapCanvas } = window.__alloStewardshipPure;

    const onSelectFamily = vi.fn();
    const m = mountReact(React.createElement(StewardshipBioregionMapCanvas, {
      React,
      campaignsState: { completedIds: ['steward', 'klamath'] },
      activeFamily: 'all',
      onSelectFamily,
      theme: 'dark',
    }));

    const canvas = m.host.querySelector('canvas[data-stewardship-bioregion-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(spies.setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
    expect(spies.observed.length).toBeGreaterThan(0);

    const pills = [...m.host.querySelectorAll('button[data-stewardship-map-filter]')];
    expect(pills).toHaveLength(6);
    for (const pill of pills) {
      expect(pill.type).toBe('button');
      expect(parseInt(pill.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    }

    const watershedBtn = m.host.querySelector('button[data-stewardship-map-filter="watershed"]');
    React.act(() => { watershedBtn.click(); });
    expect(onSelectFamily).toHaveBeenCalledWith('watershed');

    // Also verifies hub view renders the interactive bioregion map
    const hubHtml = renderTool('stewardshipHub', { stewardshipHub: { tutorialSeen: true } }, { isDark: true, theme: 'dark' });
    expect(hubHtml).toContain('data-stewardship-bioregion-map="true"');
    expect(hubHtml).toContain('data-stewardship-bioregion-canvas="true"');
  });
});

describe('Wave 7 — Anatomy Continuous Physiological Homeostasis Simulators', () => {
  it('simulates Baroreceptor Reflex ODE: MAP dip -> baroreceptor firing drop -> sympathetic HR & TPR boost -> MAP recovery', () => {
    loadTool('stem_lab/stem_tool_anatomy.js', 'anatomy');
    const phys = window.__alloAnatomyPhysiology;
    expect(phys, 'window.__alloAnatomyPhysiology should be exported').toBeTruthy();

    const intact = phys.simulateBaroreceptorReflex({ challenge: 'orthostatic', baroreceptorGain: 1.0, intensity: 1.0, durationSec: 60 });
    const blocked = phys.simulateBaroreceptorReflex({ challenge: 'orthostatic', baroreceptorGain: 0.0, intensity: 1.0, durationSec: 60 });

    expect(intact.setpointMmHg).toBe(93);
    expect(intact.nadirMapMmHg).toBeLessThan(intact.setpointMmHg - 5);
    expect(intact.minBaroFiringHz).toBeLessThan(40);
    expect(intact.peakHrBpm).toBeGreaterThan(intact.baseline.hrBpm + 8);
    expect(intact.peakTprPru).toBeGreaterThan(intact.baseline.tprPru);
    expect(intact.finalMapMmHg).toBeGreaterThan(intact.nadirMapMmHg + 4);
    expect(Math.abs(intact.finalMapMmHg - 93)).toBeLessThan(12);
    // Intact negative feedback defends MAP far better than blocked reflex
    expect(intact.finalMapMmHg).toBeGreaterThan(blocked.finalMapMmHg + 8);

    const fluid = phys.simulateBaroreceptorReflex({ challenge: 'fluidLoss', baroreceptorGain: 1.0 });
    expect(fluid.peakHrBpm).toBeGreaterThan(fluid.baseline.hrBpm + 5);
    const exercise = phys.simulateBaroreceptorReflex({ challenge: 'exercise', baroreceptorGain: 1.0 });
    expect(exercise.peakHrBpm).toBeGreaterThan(100);
  });

  it('simulates Nephron Filtration (~125 mL/min baseline) & ADH Countercurrent Osmolarity (50-1200 mOsm/L)', () => {
    loadTool('stem_lab/stem_tool_anatomy.js', 'anatomy');
    const { simulateNephronFiltration } = window.__alloAnatomyPhysiology;

    const baseline = simulateNephronFiltration({ mapMmHg: 93, afferentResistance: 1.0, efferentResistance: 1.0, adhLevel: 50 });
    expect(baseline.gfrMlMin).toBeCloseTo(125, 0);
    expect(baseline.netFiltrationPressureMmHg).toBeCloseTo(10, 0);
    expect(baseline.segmentProfile).toHaveLength(7);

    const affConstricted = simulateNephronFiltration({ mapMmHg: 93, afferentResistance: 1.6, efferentResistance: 1.0, adhLevel: 50 });
    expect(affConstricted.pgcMmHg).toBeLessThan(baseline.pgcMmHg);
    expect(affConstricted.gfrMlMin).toBeLessThan(baseline.gfrMlMin);

    const effConstricted = simulateNephronFiltration({ mapMmHg: 93, afferentResistance: 1.0, efferentResistance: 1.5, adhLevel: 50 });
    expect(effConstricted.pgcMmHg).toBeGreaterThan(baseline.pgcMmHg);
    expect(effConstricted.gfrMlMin).toBeGreaterThan(baseline.gfrMlMin);

    const noAdh = simulateNephronFiltration({ adhLevel: 0 });
    const maxAdh = simulateNephronFiltration({ adhLevel: 100 });
    expect(noAdh.urineOsmolarityMosm).toBe(50);
    expect(maxAdh.urineOsmolarityMosm).toBe(1200);
    expect(maxAdh.waterReabsorptionPct).toBeGreaterThan(noAdh.waterReabsorptionPct);
    expect(maxAdh.urineFlowMlMin).toBeLessThan(noAdh.urineFlowMlMin);
  });

  it('mounts AnatomyHomeostasisLab with HiDPI DPR <= 2.5, ResizeObserver, and 44px controls inside homeoHunt tab', () => {
    loadTool('stem_lab/stem_tool_anatomy.js', 'anatomy');
    const spies = installCanvasSpies(3);
    const { AnatomyHomeostasisLab } = window.__alloAnatomyPhysiology;

    const m = mountReact(React.createElement(AnatomyHomeostasisLab, { React, theme: 'dark' }));
    const canvas = m.host.querySelector('canvas[data-anatomy-physiology-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(spies.setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
    expect(spies.observed.length).toBeGreaterThan(0);

    const nephronBtn = m.host.querySelector('button[data-anatomy-phys-mode="nephron"]');
    expect(nephronBtn.type).toBe('button');
    expect(parseInt(nephronBtn.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    React.act(() => { nephronBtn.click(); });
    expect(m.host.textContent).toContain('GFR');
    expect(m.host.textContent).toContain('mOsm/L');

    const homeoHtml = renderTool('anatomy', { anatomy: { system: 'organs', _activeTab: 'homeoHunt' } }, { gradeLevel: '9' });
    expect(homeoHtml).toContain('data-anatomy-physiology-lab="true"');
  });
});

describe('Wave 7 — Kitchen Lab 1D Slab Conduction, Arrhenius Maillard & USDA Lethality', () => {
  it('models 1D pan-to-core thermal conduction, dry-vs-wet Maillard crust gating, USDA D/z log-reduction, and danger zone curve', () => {
    loadTool('stem_lab/stem_tool_kitchenlab.js', 'kitchenLab');
    const api = window.__alloKitchenLabPure;
    expect(api, 'window.__alloKitchenLabPure should be exported').toBeTruthy();

    const drySear = api.simulatePanSearAndSafety({ foodId: 'steak', thicknessCm: 2.2, panTempF: 425, minutes: 6, surfaceWet: false });
    const wetSear = api.simulatePanSearAndSafety({ foodId: 'steak', thicknessCm: 2.2, panTempF: 425, minutes: 6, surfaceWet: true });

    expect(drySear.depthProfile).toHaveLength(12);
    expect(drySear.surfaceTempF).toBeGreaterThan(drySear.coreTempF);
    // Dry surface clears evaporation barrier fast and achieves dramatically higher Maillard crust browning!
    expect(drySear.maillardIndex).toBeGreaterThan(wetSear.maillardIndex + 15);

    // Thicker cut has slower core heat conduction than thinner cut at the same pan temp & duration
    const thinChicken = api.simulatePanSearAndSafety({ foodId: 'chicken', thicknessCm: 1.4, panTempF: 385, minutes: 8, surfaceWet: false });
    const thickChicken = api.simulatePanSearAndSafety({ foodId: 'chicken', thicknessCm: 4.2, panTempF: 385, minutes: 8, surfaceWet: false });
    expect(thinChicken.coreTempF).toBeGreaterThan(thickChicken.coreTempF + 25);
    expect(thinChicken.usdaLogReduction).toBeGreaterThan(thickChicken.usdaLogReduction);
    expect(thinChicken.usdaSafe).toBe(true);
    expect(thickChicken.usdaSafe).toBe(false);

    // Danger-zone bacterial doubling curve peaks between 80-110F and stops at <=40F and >=140F
    const pt35 = drySear.dangerZoneCurve.find((p) => p.tempF === 35);
    const pt95 = drySear.dangerZoneCurve.find((p) => p.tempF === 95);
    const pt150 = drySear.dangerZoneCurve.find((p) => p.tempF === 150);
    expect(pt35.growthRateNorm).toBe(0);
    expect(pt95.growthRateNorm).toBe(1);
    expect(pt150.growthRateNorm).toBe(0);

    // Malformed inputs clamp safely
    const bad = api.simulatePanSearAndSafety({ foodId: '__proto__', thicknessCm: NaN, panTempF: Infinity, minutes: -5 });
    expect(Number.isFinite(bad.coreTempF)).toBe(true);
    expect(Number.isFinite(bad.maillardIndex)).toBe(true);
    expect(Number.isFinite(bad.usdaLogReduction)).toBe(true);
  });

  it('mounts KitchenThermalSafetyCanvas with clamped DPR <= 2.5, ResizeObserver, and 44px controls in Safety & Maillard tabs', () => {
    loadTool('stem_lab/stem_tool_kitchenlab.js', 'kitchenLab');
    const spies = installCanvasSpies(3);
    const { KitchenThermalSafetyCanvas } = window.__alloKitchenLabPure;

    const m = mountReact(React.createElement(KitchenThermalSafetyCanvas, { React, units: 'F', initialFoodId: 'chicken' }));
    const canvas = m.host.querySelector('canvas[data-kl-thermal-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(spies.setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
    expect(spies.observed.length).toBeGreaterThan(0);

    const buttons = [...m.host.querySelectorAll('button')];
    expect(buttons.length).toBeGreaterThanOrEqual(7);
    for (const b of buttons) {
      expect(b.type).toBe('button');
      expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    }

    const maillardHtml = renderTool('kitchenLab', { kitchenLab: { activeSection: 'maillard' } }, {});
    expect(maillardHtml).toContain('data-kl-thermal-safety-lab="true"');
    const safetyHtml = renderTool('kitchenLab', { kitchenLab: { activeSection: 'safety' } }, {});
    expect(safetyHtml).toContain('data-kl-thermal-safety-lab="true"');
  });
});
