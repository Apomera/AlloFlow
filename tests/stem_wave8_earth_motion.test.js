import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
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

function withHiDpiAndRO(fn, stubbedCanvas = false) {
  const setTransform = vi.fn();
  const fakeCtx = stubbedCanvas
    ? { setTransform } // deliberately omits fillRect to test JSDOM stubbed-canvas guard
    : new Proxy({ setTransform }, {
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
  delete window.__alloGeologyPure;
  delete window.__alloRocksPure;
  delete window.__alloGisPure;
  delete window.__alloSkateLabPure;
  delete window.__alloGraphAccess;
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = prevAct;
  vi.restoreAllMocks();
});

describe('Wave 8 — Geology Explorer stratigraphy, radiometric clocks, metamorphic P-T facies, and HiDPI canvas', () => {
  const src = readSource('stem_lab/stem_tool_geologyexplorer.js');

  it('adopts themeMode: native, AlloStemTheme tokens, clamped 3D DPR [1, 2.5], PCFSoftShadowMap, ACESFilmicToneMapping, and PBR materials', () => {
    const cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('renderer.setPixelRatio(_geoClampedDpr())');
    expect(src).toContain('PCFSoftShadowMap');
    expect(src).toContain('ACESFilmicToneMapping');
    expect(src).toContain('MeshStandardMaterial');

    const contrastHtml = renderTool('geologyExplorer', { geologyExplorer: {} }, { isDark: false, isContrast: true, theme: 'contrast' });
    expect(contrastHtml).toContain('data-geology-theme="contrast"');
    expect(contrastHtml).toContain('background:#000000');
  });

  it('models Superposition, Cross-Cutting, unconformities, and exact 14C / 40K-40Ar / 238U-206Pb radiometric decay', () => {
    loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer');
    const api = window.__alloGeologyPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeStratigraphicColumn).toBe('function');

    const col = api.computeStratigraphicColumn({
      faultThrowM: 95,
      intrusionAgeMa: 1250, // exactly 1 half-life of 40K -> 40Ar
      erosionUnconformity: 40,
      layers: [
        { id: 'base', name: 'Gneiss', thicknessM: 300, ageMa: 4468, cutByIntrusion: true, aboveUnconformity: false },
        { id: 'mid', name: 'Limestone', thicknessM: 200, ageMa: 2000, cutByIntrusion: true, aboveUnconformity: false },
        { id: 'top', name: 'Alluvium', thicknessM: 20, ageMa: 0.00573, cutByIntrusion: false, aboveUnconformity: true },
      ],
    });

    // Superposition: oldest deepest -> youngest shallowest
    expect(col.oldestLayer.id).toBe('base');
    expect(col.youngestLayer.id).toBe('top');
    expect(col.layersFromOldest[0].baseDepthM).toBeGreaterThan(col.layersFromOldest[2].baseDepthM);
    expect(col.crossCuttingConsistent).toBe(true);
    expect(col.faultKind).toBe('reverse');
    expect(col.erosionUnconformity).toBe(true);
    expect(col.chronologyOldestToYoungest.some((e) => e.principle === 'cross-cutting' && e.type === 'intrusion')).toBe(true);
    expect(col.chronologyOldestToYoungest.some((e) => e.principle === 'unconformity')).toBe(true);

    // Exact 1 half-life radiometric decay checks: N/N0 = 0.5, D/P = 1.0
    expect(col.radiometric.intrusion.k40Ar40.parentFraction).toBeCloseTo(0.5, 6);
    expect(col.radiometric.intrusion.k40Ar40.daughterParentRatio).toBeCloseTo(1.0, 6);
    expect(col.radiometric.intrusion.k40Ar40.inRange).toBe(true);
    expect(col.radiometric.intrusion.c14.parentFraction).toBeCloseTo(0, 6);
    expect(col.radiometric.intrusion.c14.inRange).toBe(false);

    // 238U -> 206Pb at 4468 Ma (1 half-life) and 14C at 5730 yr = 0.00573 Ma (1 half-life)
    const baseU = col.layersFromOldest[0].radiometric.u238Pb206;
    const topC14 = col.layersFromOldest[2].radiometric.c14;
    expect(baseU.parentFraction).toBeCloseTo(0.5, 6);
    expect(baseU.daughterFraction).toBeCloseTo(0.5, 6);
    expect(topC14.parentFraction).toBeCloseTo(0.5, 6);
    expect(topC14.inRange).toBe(true);

    // Two half-lives check: 2500 Ma for 40K -> 25% parent, 75% daughter, D/P = 3
    const twoHL = col.radiometric.evaluateAtMa(2500).k40Ar40;
    expect(twoHL.parentFraction).toBeCloseTo(0.25, 6);
    expect(twoHL.daughterParentRatio).toBeCloseTo(3.0, 6);
  });

  it('classifies all 8 metamorphic facies with depth ~= 35*P_GPa km and geothermal gradient regimes', () => {
    loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer');
    const { classifyMetamorphicFacies } = window.__alloGeologyPure;

    const cases = [
      [{ tempC: 180, pressureGPa: 0.15 }, 'Zeolite', 5.25],
      [{ tempC: 550, pressureGPa: 0.12 }, 'Hornfels', 4.2],
      [{ tempC: 320, pressureGPa: 0.90 }, 'Blueschist', 31.5],
      [{ tempC: 390, pressureGPa: 0.40 }, 'Greenschist', 14.0],
      [{ tempC: 600, pressureGPa: 0.65 }, 'Amphibolite', 22.75],
      [{ tempC: 800, pressureGPa: 0.85 }, 'Granulite', 29.75],
      [{ tempC: 620, pressureGPa: 1.80 }, 'Eclogite', 63.0],
      [{ tempC: 960, pressureGPa: 0.75 }, 'Anatexis', 26.25],
    ];
    for (const [input, expectedFacies, expectedDepth] of cases) {
      const res = classifyMetamorphicFacies(input);
      expect(res.facies).toBe(expectedFacies);
      expect(res.depthKm).toBeCloseTo(expectedDepth, 5);
      expect(res.geothermalGradientCPerKm).toBeCloseTo(input.tempC / expectedDepth, 4);
      expect(res.indexMinerals.length).toBeGreaterThan(0);
    }
    expect(classifyMetamorphicFacies({ tempC: 320, pressureGPa: 0.9 }).gradientRegime).toBe('subduction');
    expect(classifyMetamorphicFacies({ tempC: 550, pressureGPa: 0.12 }).gradientRegime).toBe('contact');

    const malformed = classifyMetamorphicFacies({ tempC: NaN, pressureGPa: Infinity });
    expect(Number.isFinite(malformed.depthKm)).toBe(true);
    expect(Number.isFinite(malformed.geothermalGradientCPerKm)).toBe(true);
  });

  it('mounts GeologyPTFaciesCanvas with clamped DPR <= 2.5, ResizeObserver, 44px buttons, and stubbed-canvas guard', () => {
    loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer');
    const { GeologyPTFaciesCanvas } = window.__alloGeologyPure;

    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(GeologyPTFaciesCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-geology-pt-facies-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      const btns = m.host.querySelectorAll('button');
      expect(btns.length).toBeGreaterThanOrEqual(5);
      btns.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });
      expect(observeSpy).toHaveBeenCalledTimes(1);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    // Stubbed canvas without fillRect must not crash
    withHiDpiAndRO(() => {
      expect(() => mountReact(React.createElement(GeologyPTFaciesCanvas, { React, isDark: false }))).not.toThrow();
    }, true);
  });
});

describe('Wave 8 — Rocks & Minerals Bowen igneous cooling, Mohs mineral ID, 3D PBR polish, and HiDPI micrograph', () => {
  const src = readSource('stem_lab/stem_tool_rocks.js');

  it('simulates Bowen crystallization sequence, water solidus depression, and monotonic cooling-rate grain textures', () => {
    loadTool('stem_lab/stem_tool_rocks.js', 'rocks');
    const api = window.__alloRocksPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateIgneousCooling).toBe('function');

    const glassy = api.simulateIgneousCooling({ magmaType: 'felsic', depthKm: 0, coolingRateCPerKyr: 100000, waterPct: 1 });
    const aphanitic = api.simulateIgneousCooling({ magmaType: 'felsic', depthKm: 0.2, coolingRateCPerKyr: 2500, waterPct: 1 });
    const porphyritic = api.simulateIgneousCooling({ magmaType: 'felsic', depthKm: 1.5, coolingRateCPerKyr: 120, waterPct: 1 });
    const phaneritic = api.simulateIgneousCooling({ magmaType: 'felsic', depthKm: 8, coolingRateCPerKyr: 8, waterPct: 1 });
    const pegmatitic = api.simulateIgneousCooling({ magmaType: 'felsic', depthKm: 12, coolingRateCPerKyr: 0.5, waterPct: 5 });

    expect(glassy.texture).toBe('glassy');
    expect(aphanitic.texture).toBe('aphanitic');
    expect(porphyritic.texture).toBe('porphyritic');
    expect(phaneritic.texture).toBe('phaneritic');
    expect(pegmatitic.texture).toBe('pegmatitic');

    // Strictly larger crystals with slower cooling
    expect(glassy.meanGrainSizeMm).toBeLessThan(aphanitic.meanGrainSizeMm);
    expect(aphanitic.meanGrainSizeMm).toBeLessThan(porphyritic.meanGrainSizeMm);
    expect(porphyritic.meanGrainSizeMm).toBeLessThan(phaneritic.meanGrainSizeMm);
    expect(phaneritic.meanGrainSizeMm).toBeLessThan(pegmatitic.meanGrainSizeMm);

    // Liquidus/solidus petrology: ultramafic > mafic > intermediate > felsic, and dissolved H2O lowers solidus
    const ultra = api.simulateIgneousCooling({ magmaType: 'ultramafic', depthKm: 10, waterPct: 0 });
    const maficDry = api.simulateIgneousCooling({ magmaType: 'mafic', depthKm: 10, waterPct: 0 });
    const maficWet = api.simulateIgneousCooling({ magmaType: 'mafic', depthKm: 10, waterPct: 4 });
    const felsicDry = api.simulateIgneousCooling({ magmaType: 'felsic', depthKm: 10, waterPct: 0 });
    expect(ultra.liquidusC).toBeGreaterThan(maficDry.liquidusC);
    expect(maficDry.liquidusC).toBeGreaterThan(felsicDry.liquidusC);
    expect(maficWet.solidusC).toBeLessThan(maficDry.solidusC);
    expect(maficWet.liquidusC).toBeLessThan(maficDry.liquidusC);

    // Bowen order: crystallization temperature decreases monotonically across sequence
    for (let i = 1; i < felsicDry.bowenSequence.length; i++) {
      expect(felsicDry.bowenSequence[i - 1].crystallizationTempC).toBeGreaterThanOrEqual(felsicDry.bowenSequence[i].crystallizationTempC);
    }
    expect(ultra.bowenSequence[0].mineral).toBe('Olivine');
    expect(felsicDry.bowenSequence[felsicDry.bowenSequence.length - 1].mineral).toBe('Quartz');
  });

  it('identifies diagnostic Mohs minerals cleanly from physical & chemical tests', () => {
    loadTool('stem_lab/stem_tool_rocks.js', 'rocks');
    const { computeMohsMineralId } = window.__alloRocksPure;

    expect(computeMohsMineralId({ hardness: 3, acidFizz: true, cleavagePlanes: 3, luster: 'vitreous' }).topMatch.id).toBe('calcite');
    expect(computeMohsMineralId({ hardness: 7, luster: 'vitreous', cleavagePlanes: 0, streakColor: 'white' }).topMatch.id).toBe('quartz');
    expect(computeMohsMineralId({ hardness: 6.5, luster: 'metallic', streakColor: 'greenish-black', densityGcm3: 5.0 }).topMatch.id).toBe('pyrite');
    expect(computeMohsMineralId({ hardness: 2.5, luster: 'metallic', cleavagePlanes: 3, densityGcm3: 7.5 }).topMatch.id).toBe('galena');
    expect(computeMohsMineralId({ hardness: 1, luster: 'pearly', streakColor: 'white' }).topMatch.id).toBe('talc');
    expect(computeMohsMineralId({ hardness: 6, streakColor: 'reddish-brown', densityGcm3: 5.2 }).topMatch.id).toBe('hematite');

    const bad = computeMohsMineralId({ hardness: NaN, densityGcm3: -99 });
    expect(bad.topMatch).toBeTruthy();
    expect(Number.isFinite(bad.confidence)).toBe(true);
  });

  it('configures 3D rocks renderer with clamped DPR [1, 2.5], ACESFilmicToneMapping, and mounts RocksBowenCoolingCanvas', () => {
    loadTool('stem_lab/stem_tool_rocks.js', 'rocks');
    const api = window.__alloRocksPure;
    expect(src).toContain('_rkClampedDpr()');
    expect(src).toContain('ACESFilmicToneMapping');
    expect(src).toContain('MeshStandardMaterial');

    const fakeTHREE = { ACESFilmicToneMapping: 4, PCFSoftShadowMap: 2 };
    const fakeRenderer = { setPixelRatio: vi.fn(), shadowMap: { enabled: false, type: 0 }, toneMapping: 0, toneMappingExposure: 1 };
    const fakeBox = document.createElement('div');
    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const ro = api.configureRocksRenderer(fakeTHREE, fakeRenderer, fakeBox, () => {});
      expect(fakeRenderer.setPixelRatio).toHaveBeenCalledWith(2.5);
      expect(fakeRenderer.toneMapping).toBe(4);
      expect(fakeRenderer.shadowMap.enabled).toBe(true);
      if (ro) ro.disconnect();

      const m = mountReact(React.createElement(api.RocksBowenCoolingCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-rocks-bowen-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      m.host.querySelectorAll('button').forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });
      expect(observeSpy).toHaveBeenCalledTimes(2);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(2);
    });

    withHiDpiAndRO(() => {
      expect(() => mountReact(React.createElement(api.RocksBowenCoolingCanvas, { React, isDark: false }))).not.toThrow();
    }, true);
  });
});

describe('Wave 8 — GIS Studio Tissot Indicatrix, Haversine geodesic vs. buffer error, and HiDPI Canvas2D', () => {
  const src = readSource('stem_lab/stem_tool_gisstudio.js');

  it('adopts themeMode: native and AlloStemTheme tokens', () => {
    const cfg = loadTool('stem_lab/stem_tool_gisstudio.js', 'gisStudio');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
  });

  it('satisfies exact Tissot conformal (Mercator) and equal-area (Gall-Peters) invariants plus Equirectangular & Robinson', () => {
    loadTool('stem_lab/stem_tool_gisstudio.js', 'gisStudio');
    const { computeMapProjectionDistortion } = window.__alloGisPure;

    // Mercator is strictly conformal (omega = 0) with area inflation sec^2(lat) = 4 at 60 deg
    for (const lat of [0, 30, 45, 60, 75]) {
      const m = computeMapProjectionDistortion({ projection: 'mercator', latDeg: lat, lonDeg: 0 });
      const sec = 1 / Math.cos((lat * Math.PI) / 180);
      expect(m.isConformal).toBe(true);
      expect(m.a).toBeCloseTo(sec, 6);
      expect(m.b).toBeCloseTo(sec, 6);
      expect(m.areaScale).toBeCloseTo(sec * sec, 6);
      expect(m.maxAngularDistortionDeg).toBeCloseTo(0, 8);
    }
    expect(computeMapProjectionDistortion({ projection: 'mercator', latDeg: 60 }).areaScale).toBeCloseTo(4.0, 5);

    // Gall-Peters & Lambert Equal-Area preserve exact area (a*b = 1) everywhere
    for (const lat of [0, 30, 45, 60, 75]) {
      const gp = computeMapProjectionDistortion({ projection: 'gall-peters', latDeg: lat, lonDeg: 0 });
      const eq = computeMapProjectionDistortion({ projection: 'equal-area', latDeg: lat, lonDeg: 0 });
      expect(gp.isEqualArea).toBe(true);
      expect(gp.areaScale).toBeCloseTo(1.0, 6);
      expect(eq.areaScale).toBeCloseTo(1.0, 6);
    }
    // Gall-Peters standard parallel at 45 deg has zero angular distortion; 0 deg & 60 deg distort shapes
    expect(computeMapProjectionDistortion({ projection: 'gall-peters', latDeg: 45 }).maxAngularDistortionDeg).toBeCloseTo(0, 5);
    expect(computeMapProjectionDistortion({ projection: 'gall-peters', latDeg: 0 }).maxAngularDistortionDeg).toBeGreaterThan(15);
    expect(computeMapProjectionDistortion({ projection: 'gall-peters', latDeg: 60 }).maxAngularDistortionDeg).toBeGreaterThan(15);

    // Equirectangular: h = 1, k = sec(lat), area = sec(lat)
    const er60 = computeMapProjectionDistortion({ projection: 'equirectangular', latDeg: 60 });
    expect(er60.a).toBeCloseTo(2.0, 5);
    expect(er60.b).toBeCloseTo(1.0, 5);
    expect(er60.areaScale).toBeCloseTo(2.0, 5);

    // Robinson compromise balances area vs. angular distortion at 60 deg
    const rob60 = computeMapProjectionDistortion({ projection: 'robinson', latDeg: 60, lonDeg: 0 });
    const merc60 = computeMapProjectionDistortion({ projection: 'mercator', latDeg: 60, lonDeg: 0 });
    const lam60 = computeMapProjectionDistortion({ projection: 'equal-area', latDeg: 60, lonDeg: 0 });
    expect(rob60.areaScale).toBeLessThan(merc60.areaScale * 0.5);
    expect(rob60.maxAngularDistortionDeg).toBeLessThan(lam60.maxAngularDistortionDeg);
  });

  it('computes exact WGS84 Haversine distance, bearing, rhumb excess, and geodesic vs. planar-degree buffer error', () => {
    loadTool('stem_lab/stem_tool_gisstudio.js', 'gisStudio');
    const { computeHaversineAndBuffer } = window.__alloGisPure;

    // NYC -> London: ~5570 km, initial bearing ~51 deg, rhumb longer than great-circle
    const nycLon = computeHaversineAndBuffer({ lat1: 40.7128, lon1: -74.006, lat2: 51.5074, lon2: -0.1278, bufferKm: 200 });
    expect(nycLon.distanceKm).toBeGreaterThan(5550);
    expect(nycLon.distanceKm).toBeLessThan(5590);
    expect(nycLon.initialBearingDeg).toBeGreaterThan(48);
    expect(nycLon.initialBearingDeg).toBeLessThan(55);
    expect(nycLon.rhumbDistanceKm).toBeGreaterThan(nycLon.distanceKm);
    expect(nycLon.rhumbExcessKm).toBeGreaterThan(100);

    // Planar-degree buffer error is ~0% at equator and ~50% at 60 deg latitude
    const eqBuf = computeHaversineAndBuffer({ lat1: 0, lon1: 0, lat2: 0, lon2: 1, bufferKm: 100 });
    const hiBuf = computeHaversineAndBuffer({ lat1: 60, lon1: 0, lat2: 60, lon2: 1, bufferKm: 100 });
    expect(eqBuf.distanceKm).toBeCloseTo(111.195, 1);
    expect(eqBuf.bufferAreaErrorPct).toBeCloseTo(0, 3);
    expect(hiBuf.bufferAreaErrorPct).toBeCloseTo(50, 1);
    expect(hiBuf.mercatorAreaInflation).toBeCloseTo(4.0, 2);
  });

  it('mounts GisProjectionTissotCanvas with clamped DPR <= 2.5, ResizeObserver, 44px buttons, and stubbed-canvas guard', () => {
    loadTool('stem_lab/stem_tool_gisstudio.js', 'gisStudio');
    const { GisProjectionTissotCanvas } = window.__alloGisPure;

    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(GisProjectionTissotCanvas, { React, theme: 'dark' }));
      const cv = m.host.querySelector('canvas[data-gis-projection-tissot-canvas="true"]');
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

    withHiDpiAndRO(() => {
      expect(() => mountReact(React.createElement(GisProjectionTissotCanvas, { React, theme: 'light' }))).not.toThrow();
    }, true);
  });
});

describe('Wave 8 — Skate Lab energy partitioning, loop-the-loop h_min, RK4 conservation, and GraphAccess canvas', () => {
  const src = readSource('stem_lab/stem_tool_skatelab.js');

  it('computes exact translational/rotational KE partitioning, centripetal G-force, and loop-the-loop h_min', () => {
    loadTool('stem_lab/stem_tool_skatelab.js', 'skatelab');
    const { computeTrackEnergyAndGForce } = window.__alloSkateLabPure;

    // Frictionless drop from h0 = R = 3 m with point mass (beta = 0): v^2 = 2gR => N/mg = 1 + 2 = 3.0 g
    const ideal = computeTrackEnergyAndGForce({
      massKg: 60, startHeightM: 3.0, currentHeightM: 0, radiusOfCurvatureM: 3.0,
      frictionMu: 0, arcLengthM: 0, wheelInertiaFactor: 0,
    });
    expect(ideal.rotationalKeJ).toBeCloseTo(0, 8);
    expect(ideal.translationalKeJ).toBeCloseTo(ideal.initialEnergyJ, 6);
    expect(ideal.normalForceG).toBeCloseTo(3.0, 6);
    // Point-mass loop-the-loop minimum height h_min = 2.5 * R = 7.5 m
    expect(ideal.hMinNoFrictionM).toBeCloseTo(7.5, 6);
    expect(ideal.hMinM).toBeCloseTo(7.5, 6);
    expect(ideal.clearsLoop).toBe(false);

    // Rolling solid sphere (beta = 0.4) partitions KE 1/(1.4) trans & 0.4/(1.4) rot, h_min = 2.7 * R = 8.1 m
    const rolling = computeTrackEnergyAndGForce({
      massKg: 60, startHeightM: 8.2, currentHeightM: 0, radiusOfCurvatureM: 3.0,
      frictionMu: 0, arcLengthM: 0, wheelInertiaFactor: 0.4,
    });
    expect(rolling.translationalKeJ + rolling.rotationalKeJ).toBeCloseTo(rolling.totalKineticEnergyJ, 8);
    expect(rolling.rotationalKeJ / rolling.translationalKeJ).toBeCloseTo(0.4, 6);
    expect(rolling.hMinM).toBeCloseTo(8.1, 6);
    expect(rolling.clearsLoop).toBe(true);

    // Friction dissipates exact mu*m*g*s into thermal loss and raises h_min
    const fric = computeTrackEnergyAndGForce({
      massKg: 60, startHeightM: 8.2, currentHeightM: 0, radiusOfCurvatureM: 3.0,
      frictionMu: 0.08, arcLengthM: 10, wheelInertiaFactor: 0.05,
    });
    expect(fric.thermalLossJ).toBeCloseTo(0.08 * 60 * 9.81 * 10, 4);
    expect(fric.energyResidualJ).toBeLessThan(1e-6);
    expect(fric.hMinM).toBeGreaterThan(fric.hMinNoFrictionM);
  });

  it('integrates halfpipe, w-track, and ramp passes with RK4 conserving |Ek + Ep + Eth - E0| < 1e-3 J', () => {
    loadTool('stem_lab/stem_tool_skatelab.js', 'skatelab');
    const { simulateHalfPipePass } = window.__alloSkateLabPure;

    const ice = simulateHalfPipePass({ trackType: 'halfpipe', startHeightM: 3.5, massKg: 62, frictionMu: 0, gravity: 9.81, durationSec: 6.0 });
    const wood = simulateHalfPipePass({ trackType: 'halfpipe', startHeightM: 3.5, massKg: 62, frictionMu: 0.04, gravity: 9.81, durationSec: 6.0 });
    const wTrack = simulateHalfPipePass({ trackType: 'w-track', startHeightM: 3.0, massKg: 62, frictionMu: 0.05, gravity: 9.81, durationSec: 6.0 });

    expect(ice.energyConserved).toBe(true);
    expect(ice.maxEnergyDriftJ).toBeLessThan(1e-3);
    expect(ice.finalThermalJ).toBeCloseTo(0, 8);
    expect(ice.peakNormalForceG).toBeGreaterThan(2.0);

    expect(wood.energyConserved).toBe(true);
    expect(wood.maxEnergyDriftJ).toBeLessThan(1e-3);
    expect(wood.finalThermalJ).toBeGreaterThan(100);
    expect(wood.peakSpeedMs).toBeLessThan(ice.peakSpeedMs);

    expect(wTrack.energyConserved).toBe(true);
    expect(wTrack.maxEnergyDriftJ).toBeLessThan(1e-3);
  });

  it('mounts SkateEnergyPhaseCanvas wired to __alloGraphAccess with clamped DPR <= 2.5, ResizeObserver, document.hidden pause, and 44px buttons', () => {
    loadTool('stem_lab/stem_tool_skatelab.js', 'skatelab');
    const { SkateEnergyPhaseCanvas } = window.__alloSkateLabPure;
    expect(src).toContain('document.hidden');
    expect(src).toContain('var dpr = _skClampedDpr();');

    const describeGraph = vi.fn(() => ({ text: 'Normal force peaks at trough.', points: [] }));
    const sonifyPlan = vi.fn(() => ({ notes: [440, 520] }));
    const playPlan = vi.fn(() => ({ stop: vi.fn() }));
    const stop = vi.fn();
    window.__alloGraphAccess = { describeGraph, sonifyPlan, playPlan, isPlaying: () => false, stop };

    withHiDpiAndRO(({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(SkateEnergyPhaseCanvas, { React, look: 'night' }));
      const cv = m.host.querySelector('canvas[data-skate-energy-phase-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(describeGraph).toHaveBeenCalled();

      const btns = Array.from(m.host.querySelectorAll('button'));
      btns.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      const sonifyBtn = btns.find((b) => /Sonify/i.test(b.textContent || ''));
      expect(sonifyBtn).toBeTruthy();
      React.act(() => { sonifyBtn.click(); });
      expect(sonifyPlan).toHaveBeenCalledTimes(1);
      expect(playPlan).toHaveBeenCalledTimes(1);

      expect(observeSpy).toHaveBeenCalledTimes(1);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(() => {
      expect(() => mountReact(React.createElement(SkateEnergyPhaseCanvas, { React, look: 'day' }))).not.toThrow();
    }, true);
  });
});

describe('Wave 8 — Zero ARIA i18n and __alloT registration regressions on all 4 earth-motion files', () => {
  it('holds ARIA baseline delta at +0 on geologyexplorer, rocks, gisstudio, and skatelab', () => {
    const req = createRequire(import.meta.url);
    const { scan } = req(path.join(root, 'dev-tools', 'check_stem_aria_i18n.cjs'));
    const base = req(path.join(root, 'dev-tools', 'stem_aria_i18n_baseline.json'));

    for (const f of ['stem_tool_geologyexplorer.js', 'stem_tool_rocks.js', 'stem_tool_gisstudio.js', 'stem_tool_skatelab.js']) {
      const hits = scan(readSource(path.join('stem_lab', f)));
      expect(hits.length, `${f} exceeded ARIA baseline (${hits.length} > ${base[f] || 0})`).toBeLessThanOrEqual(base[f] || 0);
    }
  });
});
