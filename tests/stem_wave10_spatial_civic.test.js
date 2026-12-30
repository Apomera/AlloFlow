import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const require = createRequire(import.meta.url);
const ariaGate = require('../dev-tools/check_stem_aria_i18n.cjs');
const ariaBaseline = require('../dev-tools/stem_aria_i18n_baseline.json');

const rootDir = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(rootDir, relPath), 'utf8');

let activeMounts = [];

function mountReact(element) {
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

async function mountToolInteractive(toolId, initialToolData, extraCtx = {}) {
  const host = document.createElement('div');
  document.body.appendChild(host);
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
  const rootNode = ReactDOMClient.createRoot(host);
  await React.act(async () => {
    rootNode.render(React.createElement(Host));
  });
  const handle = {
    host,
    announcements,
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

async function withHiDpiAndRO(dprValue, fn, stubbedCanvas = false) {
  const setTransform = vi.fn();
  const fakeCtx = stubbedCanvas
    ? { setTransform }
    : new Proxy({ setTransform }, {
        get: (target, prop) => (prop in target ? target[prop] : vi.fn()),
      });
  const getCtxSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeCtx);
  const origDprDesc = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: dprValue });
  const observeSpy = vi.fn();
  const disconnectSpy = vi.fn();
  const OrigRO = globalThis.ResizeObserver;
  const OrigWinRO = window.ResizeObserver;
  class MockRO {
    observe(el) { observeSpy(el); }
    disconnect() { disconnectSpy(); }
  }
  globalThis.ResizeObserver = MockRO;
  window.ResizeObserver = MockRO;
  try {
    return await fn({ setTransform, observeSpy, disconnectSpy });
  } finally {
    getCtxSpy.mockRestore();
    if (origDprDesc) Object.defineProperty(window, 'devicePixelRatio', origDprDesc);
    else delete window.devicePixelRatio;
    globalThis.ResizeObserver = OrigRO;
    window.ResizeObserver = OrigWinRO;
  }
}

function makeMockGraphAccess() {
  const state = { playingKey: null, calls: [] };
  const api = {
    describeGraph: vi.fn((samples, opts) => {
      state.calls.push(['describeGraph', samples.length, opts && opts.name]);
      return { text: `Described ${(opts && opts.name) || 'series'} (${samples.length} pts).`, points: [] };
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
      state.calls.push(['sonifyPlan', samples.length, opts && opts.name]);
      return { duration: 2, segments: [[{ t: 0, freq: 240 }, { t: 2, freq: 620 }]], cues: [] };
    }),
    playPlan: vi.fn((plan, opts) => {
      state.playingKey = (opts && opts.key) || 'k';
      state.calls.push(['playPlan', state.playingKey]);
      return { key: state.playingKey, stop: () => { state.playingKey = null; } };
    }),
    isPlaying: vi.fn((k) => state.playingKey != null && (k == null || state.playingKey === k)),
    stop: vi.fn(() => { state.playingKey = null; }),
    announceNow: vi.fn((text, fn) => {
      state.calls.push(['announceNow', text]);
      if (typeof fn === 'function') fn(text);
    }),
  };
  return { api, state };
}

function assertAllButtons44pxAndLabels(rootEl, minButtons) {
  const btns = [...rootEl.querySelectorAll('button')];
  expect(btns.length).toBeGreaterThanOrEqual(minButtons);
  for (const b of btns) {
    expect(b.getAttribute('type')).toBe('button');
    expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  }
  const ranges = [...rootEl.querySelectorAll('input[type="range"]')];
  expect(ranges.length).toBeGreaterThanOrEqual(1);
  for (const r of ranges) {
    expect(r.id).toBeTruthy();
    const lbl = rootEl.querySelector(`label[for="${r.id}"]`);
    expect(lbl, `Missing <label htmlFor="${r.id}">`).toBeTruthy();
  }
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloGeoPure;
  delete window.__alloGeomWorldBuilderPure;
  delete window.__alloWorldBuilderPure;
  delete window.__alloArcCityPure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  delete window.__geoWorldEngine;
  document.body.innerHTML = '';
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

describe('Wave 10 — Geo: 2D Affine Determinant, Rigid Isometry, Conic Eccentricity & HiDPI Canvas', () => {
  it('computes exact 2x2 determinant, signed area scaling, reflection flip, rigid isometry M^T M = I, and shear/scale decomposition', () => {
    loadTool('stem_lab/stem_tool_geo.js', 'geoQuiz');
    const pure = window.__alloGeoPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.analyzeAffineTransform2D).toBe('function');

    // Pure 45-degree rotation is a proper rigid isometry (det = +1, M^T M = I)
    const c = Math.cos(Math.PI / 4), s = Math.sin(Math.PI / 4);
    const rot = pure.analyzeAffineTransform2D({ matrix: [[c, -s], [s, c]] });
    expect(rot.determinant).toBeCloseTo(1, 10);
    expect(rot.absDeterminant).toBeCloseTo(1, 10);
    expect(rot.orientationPreserved).toBe(true);
    expect(rot.reflectionFlip).toBe(false);
    expect(rot.isIsometry).toBe(true);
    expect(rot.isProperRotation).toBe(true);
    expect(rot.isometryResidual).toBeLessThan(1e-10);
    expect(rot.decomposition.rotationDeg).toBeCloseTo(45, 8);
    expect(rot.decomposition.shearFactor).toBeCloseTo(0, 10);

    // Reflection across y = x is an improper isometry (det = -1, reflection flip)
    const refl = pure.analyzeAffineTransform2D({ matrix: [[0, 1], [1, 0]] });
    expect(refl.determinant).toBeCloseTo(-1, 10);
    expect(refl.absDeterminant).toBeCloseTo(1, 10);
    expect(refl.reflectionFlip).toBe(true);
    expect(refl.orientationPreserved).toBe(false);
    expect(refl.isIsometry).toBe(true);
    expect(refl.isReflectionIsometry).toBe(true);
    expect(refl.transformedSignedArea).toBeCloseTo(-1, 10);

    // Horizontal shear preserves area (det = 1) but is NOT an isometry
    const shear = pure.analyzeAffineTransform2D({ matrix: [[1, 1.5], [0, 1]] });
    expect(shear.determinant).toBeCloseTo(1, 10);
    expect(shear.isAreaPreserving).toBe(true);
    expect(shear.isIsometry).toBe(false);
    expect(shear.decomposition.shearFactor).toBeCloseTo(1.5, 10);
    expect(shear.transformKind).toBe('shear');

    // Custom polygon area scales by exact |det(M)| = 3 and sigma1 * sigma2 === |det(M)|
    const tri = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }];
    const scaled = pure.analyzeAffineTransform2D({ matrix: [[2, 0], [0, 1.5]], polygon: tri });
    expect(scaled.originalArea).toBeCloseTo(6, 10);
    expect(scaled.determinant).toBeCloseTo(3, 10);
    expect(scaled.transformedArea).toBeCloseTo(18, 10);
    expect(scaled.areaResidual).toBeLessThan(1e-11);
    expect(scaled.decomposition.singularValues[0] * scaled.decomposition.singularValues[1]).toBeCloseTo(3, 10);

    // Singular rank-1 projection collapses area to 0
    const sing = pure.analyzeAffineTransform2D({ matrix: [[2, 4], [1, 2]] });
    expect(sing.determinant).toBeCloseTo(0, 10);
    expect(sing.isSingular).toBe(true);
    expect(sing.rank).toBe(1);
    expect(sing.orientation).toBe('degenerate');
    expect(sing.transformedArea).toBeCloseTo(0, 10);
  });

  it('classifies circle (e=0), ellipse (0<e<1), parabola (e=1), and hyperbola (e>1) with exact focus-directrix geometry', () => {
    loadTool('stem_lab/stem_tool_geo.js', 'geoQuiz');
    const { classifyConicSection } = window.__alloGeoPure;

    const circle = classifyConicSection({ eccentricity: 0, semiMajor: 3 });
    expect(circle.type).toBe('circle');
    expect(circle.semiMinor).toBeCloseTo(3, 10);
    expect(circle.focalDistance).toBe(0);
    expect(circle.area).toBeCloseTo(9 * Math.PI, 10);
    expect(circle.bounded).toBe(true);
    expect(circle.maxFocusDirectrixError).toBeLessThan(1e-10);

    const ellipse = classifyConicSection({ eccentricity: 0.6, semiMajor: 5 });
    expect(ellipse.type).toBe('ellipse');
    expect(ellipse.focalDistance).toBeCloseTo(3, 10);
    expect(ellipse.semiMinor).toBeCloseTo(4, 10);
    expect(ellipse.semiLatusRectum).toBeCloseTo(3.2, 10);
    expect(ellipse.directrixDistance).toBeCloseTo(5 / 0.6, 10);
    expect(ellipse.area).toBeCloseTo(20 * Math.PI, 10);
    expect(ellipse.maxFocusDirectrixError).toBeLessThan(1e-10);

    const parabola = classifyConicSection({ eccentricity: 1, semiMajor: 4 });
    expect(parabola.type).toBe('parabola');
    expect(parabola.focalLength).toBeCloseTo(2, 10);
    expect(parabola.semiLatusRectum).toBeCloseTo(4, 10);
    expect(parabola.directrices).toEqual([-2]);
    expect(parabola.bounded).toBe(false);
    expect(parabola.maxFocusDirectrixError).toBeLessThan(1e-10);

    const hyperbola = classifyConicSection({ eccentricity: 1.25, semiMajor: 4 });
    expect(hyperbola.type).toBe('hyperbola');
    expect(hyperbola.focalDistance).toBeCloseTo(5, 10);
    expect(hyperbola.semiMinor).toBeCloseTo(3, 10);
    expect(hyperbola.asymptoteSlope).toBeCloseTo(0.75, 10);
    expect(hyperbola.directrixDistance).toBeCloseTo(3.2, 10);
    expect(hyperbola.bounded).toBe(false);
    expect(hyperbola.maxFocusDirectrixError).toBeLessThan(1e-10);
  });

  it('mounts GeoAffineDeterminantCanvas in geometryProver with clamped DPR [1, 2.5], ResizeObserver, 44px controls, themeMode native & __alloGraphAccess', async () => {
    loadTool('stem_lab/stem_tool_geo.js', 'geoQuiz');
    expect(window.StemLab._registry.geoQuiz.themeMode).toBe('native');
    expect(window.StemLab._registry.geometryProver.themeMode).toBe('native');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    await withHiDpiAndRO(4, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('geometryProver', { geometryProver: {} }, { isDark: true, reduceMotion: true });
      const lab = m.host.querySelector('[data-geo-affine-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-geo-affine-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 12);

      React.act(() => { lab.querySelector('button[data-geo-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(ga.announceNow).toHaveBeenCalled();
      expect(lab.querySelector('[data-geo-ga-description="true"]').textContent).toContain('Described');

      React.act(() => { lab.querySelector('button[data-geo-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      React.act(() => {
        lab.querySelector('button[data-geo-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      });
      expect(ga.stepperKeyDown).toHaveBeenCalled();

      // Reduced motion honours instant morph without scheduling rAF
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
      React.act(() => { lab.querySelector('button[data-geo-affine-animate="true"]').click(); });
      expect(rafSpy).not.toHaveBeenCalled();

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    // Stubbed JSDOM canvas safety (missing fillRect/beginPath)
    await withHiDpiAndRO(2, () => {
      const { GeoAffineDeterminantCanvas } = window.__alloGeoPure;
      expect(() => mountReact(React.createElement(GeoAffineDeterminantCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Geometry World Builder: Platonic V-E+F=2, Descartes 720° Defect, Dual Pairing & Schlegel Canvas', () => {
  function loadBuilderWithStubCore() {
    const lab = window.StemLab;
    lab.registerTool('geometryWorld', {
      aliases: [],
      render(ctx) {
        const h = ctx.React.createElement;
        return h('main', { id: 'geoworld-fs-workspace' }, h('div', { id: 'geoworld-fs-wrap', tabIndex: 0 }));
      },
    });
    if (!document.getElementById('allo-geometryworld-builder-css')) {
      const st = document.createElement('style');
      st.id = 'allo-geometryworld-builder-css';
      document.head.appendChild(st);
    }
    new Function(readSource('stem_lab/stem_tool_geometryworld_builder.js'))();
  }

  it('proves exact Euler V-E+F=2, Descartes 720° (4pi) defect, dihedral angles, SA/V, and dual pairings for all 5 Platonic solids + prisms & pyramids', () => {
    loadBuilderWithStubCore();
    const pure = window.__alloGeomWorldBuilderPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.analyzePolyhedronTopology).toBe('function');

    const platonics = [
      { id: 'tetrahedron', V: 4, E: 6, F: 4, dual: 'tetrahedron', defect: 180, dihedral: Math.acos(1 / 3) * 180 / Math.PI },
      { id: 'cube', V: 8, E: 12, F: 6, dual: 'octahedron', defect: 90, dihedral: 90 },
      { id: 'octahedron', V: 6, E: 12, F: 8, dual: 'cube', defect: 120, dihedral: Math.acos(-1 / 3) * 180 / Math.PI },
      { id: 'dodecahedron', V: 20, E: 30, F: 12, dual: 'icosahedron', defect: 36, dihedral: Math.acos(-1 / Math.sqrt(5)) * 180 / Math.PI },
      { id: 'icosahedron', V: 12, E: 30, F: 20, dual: 'dodecahedron', defect: 60, dihedral: Math.acos(-Math.sqrt(5) / 3) * 180 / Math.PI },
    ];

    for (const p of platonics) {
      const r1 = pure.analyzePolyhedronTopology({ solidId: p.id, edgeLen: 1 });
      const r2 = pure.analyzePolyhedronTopology({ solidId: p.id, edgeLen: 2 });
      expect(r1.V).toBe(p.V);
      expect(r1.E).toBe(p.E);
      expect(r1.F).toBe(p.F);
      expect(r1.eulerCharacteristic).toBe(2);
      expect(r1.satisfiesEulerConvex).toBe(true);
      expect(r1.perVertexDefectDeg).toBeCloseTo(p.defect, 10);
      expect(r1.descartesTotalDefectDeg).toBeCloseTo(720, 10);
      expect(r1.descartesTotalDefectRad).toBeCloseTo(4 * Math.PI, 10);
      expect(r1.dihedralDeg).toBeCloseTo(p.dihedral, 8);
      expect(r1.dualSolidId).toBe(p.dual);
      expect(r1.dualV).toBe(p.F);
      expect(r1.dualE).toBe(p.E);
      expect(r1.dualF).toBe(p.V);
      expect(r2.surfaceArea / r1.surfaceArea).toBeCloseTo(4, 10);
      expect(r2.volume / r1.volume).toBeCloseTo(8, 10);
      expect(r1.schlegel.vertices.length).toBe(p.V);
      expect(r1.schlegel.edges.length).toBe(p.E);
    }

    // Tetrahedron + Octahedron dihedral angles are supplementary (180 deg)
    const tet = pure.analyzePolyhedronTopology({ solidId: 'tetrahedron', edgeLen: 1 });
    const oct = pure.analyzePolyhedronTopology({ solidId: 'octahedron', edgeLen: 1 });
    expect(tet.dihedralDeg + oct.dihedralDeg).toBeCloseTo(180, 10);

    // Prisms & pyramids satisfy Euler chi=2 and Descartes 720 deg defect
    for (const id of ['triangular_prism', 'pentagonal_prism', 'hexagonal_prism', 'square_pyramid', 'pentagonal_pyramid']) {
      const s = pure.analyzePolyhedronTopology({ solidId: id, edgeLen: 2 });
      expect(s.eulerCharacteristic).toBe(2);
      expect(s.descartesTotalDefectDeg).toBeCloseTo(720, 10);
      expect(s.descartesTotalDefectRad).toBeCloseTo(4 * Math.PI, 10);
      expect(s.surfaceArea).toBeGreaterThan(0);
      expect(s.volume).toBeGreaterThan(0);
    }
    expect(pure.analyzePolyhedronTopology({ solidId: 'square_pyramid' }).isSelfDual).toBe(true);

    // Custom torus (V=16, E=32, F=16) has chi = 0, genus = 1, total angular defect = 0
    const torus = pure.analyzePolyhedronTopology({ solidId: 'custom', customV: 16, customE: 32, customF: 16 });
    expect(torus.eulerCharacteristic).toBe(0);
    expect(torus.genus).toBe(1);
    expect(torus.descartesTotalDefectDeg).toBe(0);
    expect(torus.satisfiesEulerConvex).toBe(false);
  });

  it('mounts GeomWorldEulerCanvas with clamped DPR [1, 2.5], ResizeObserver, 44px controls, themeMode native, and clamps 3D renderer DPR + ACESFilmicToneMapping', async () => {
    loadBuilderWithStubCore();
    expect(window.StemLab._registry.geometryWorld.themeMode).toBe('native');
    const { GeomWorldEulerCanvas } = window.__alloGeomWorldBuilderPure;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    await withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(GeomWorldEulerCanvas, { React, isDark: true, isContrast: false }));
      const lab = m.host.querySelector('[data-gwe-euler-lab="true"]');
      const cv = lab.querySelector('canvas[data-gwe-euler-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      assertAllButtons44pxAndLabels(lab, 8);

      const icoBtn = lab.querySelector('button[data-gwe-euler-solid="icosahedron"]');
      expect(icoBtn.getAttribute('aria-pressed')).toBe('false');
      React.act(() => { icoBtn.click(); });
      expect(icoBtn.getAttribute('aria-pressed')).toBe('true');
      expect(lab.textContent).toContain('Dodecahedron');

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    // Lower-bound DPR clamp (0.5 -> 1) and stubbed canvas guard
    await withHiDpiAndRO(0.5, ({ setTransform }) => {
      const m = mountReact(React.createElement(GeomWorldEulerCanvas, { React, isDark: false }));
      expect(m.host.querySelector('canvas').getAttribute('data-hidpi-dpr')).toBe('1');
      expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
    });

    await withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(GeomWorldEulerCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — World Builder: Lapse-Rate Cooling, Orographic Rain Shadow, Whittaker/Köppen Biomes & HiDPI Canvas', () => {
  it('simulates Hadley/Ferrel/Polar belts, exact -6.5°C/km lapse rate, leeward rain-shadow drying, and Whittaker/Köppen classification', () => {
    loadTool('stem_lab/stem_tool_worldbuilder.js', 'worldBuilder');
    const pure = window.__alloWorldBuilderPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.simulateWorldClimateBiome).toBe('function');

    // Exact environmental lapse rate: -6.5 C per 1000 m
    const sea = pure.simulateWorldClimateBiome({ latitudeDeg: 35, elevationM: 0, mountainBarrierM: 0, oceanDistKm: 100 });
    const high = pure.simulateWorldClimateBiome({ latitudeDeg: 35, elevationM: 2000, mountainBarrierM: 0, oceanDistKm: 100 });
    expect(sea.meanTempC - high.meanTempC).toBeCloseTo(13.0, 10);
    expect(high.lapseCoolingC).toBeCloseTo(-13.0, 10);

    // Three-cell atmospheric circulation belts
    expect(pure.simulateWorldClimateBiome({ latitudeDeg: 10 }).circulationCell).toBe('Hadley');
    expect(pure.simulateWorldClimateBiome({ latitudeDeg: 45 }).circulationCell).toBe('Ferrel');
    expect(pure.simulateWorldClimateBiome({ latitudeDeg: -72 }).circulationCell).toBe('Polar');

    // Orographic rain shadow: taller barrier amplifies windward precip & sharply depletes leeward precip
    const flat = pure.simulateWorldClimateBiome({ latitudeDeg: 47, elevationM: 200, mountainBarrierM: 0, oceanDistKm: 150 });
    const ridge = pure.simulateWorldClimateBiome({ latitudeDeg: 47, elevationM: 200, mountainBarrierM: 3800, oceanDistKm: 150 });
    expect(ridge.windwardPrecipMm).toBeGreaterThan(flat.windwardPrecipMm * 1.8);
    expect(ridge.leewardPrecipMm).toBeLessThan(flat.leewardPrecipMm * 0.2);
    expect(ridge.rainShadowRatio).toBeLessThan(0.15);
    expect(ridge.rainShadowDepletionPct).toBeGreaterThan(80);
    expect(ridge.leewardTempC).toBeGreaterThan(ridge.windwardTempC);

    // Biomes: Equatorial coastal -> Tropical Rainforest (Af); Subtropical interior rain-shadow -> Hot Desert (BWh); Polar -> Tundra/Ice
    const eq = pure.simulateWorldClimateBiome({ latitudeDeg: 0, elevationM: 100, mountainBarrierM: 200, oceanDistKm: 50 });
    expect(eq.windwardBiome.koppen).toBe('Af');
    expect(eq.windwardBiome.whittaker).toContain('Tropical Rainforest');

    const desert = pure.simulateWorldClimateBiome({ latitudeDeg: 26, elevationM: 300, mountainBarrierM: 2500, oceanDistKm: 1500 });
    expect(desert.leewardBiome.koppen).toBe('BWh');

    const arctic = pure.simulateWorldClimateBiome({ latitudeDeg: 82, elevationM: 400, mountainBarrierM: 500, oceanDistKm: 300 });
    expect(['ET', 'EF']).toContain(arctic.leewardBiome.koppen);
    expect(arctic.transect.length).toBe(25);
  });

  it('mounts WorldBuilderClimateCanvas inside worldBuilder with themeMode native, clamped DPR [1, 2.5], ResizeObserver, 44px controls & __alloGraphAccess', async () => {
    loadTool('stem_lab/stem_tool_worldbuilder.js', 'worldBuilder');
    expect(window.StemLab._registry.worldBuilder.themeMode).toBe('native');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    await withHiDpiAndRO(3.5, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('worldBuilder', { worldBuilder: {} }, { isDark: true });
      const lab = m.host.querySelector('[data-wb-climate-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-wb-climate-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 10);

      React.act(() => { lab.querySelector('button[data-wb-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(lab.querySelector('[data-wb-ga-description="true"]').textContent).toContain('Described');

      React.act(() => { lab.querySelector('button[data-wb-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      React.act(() => {
        lab.querySelector('button[data-wb-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      });
      expect(ga.stepperKeyDown).toHaveBeenCalled();

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(2, () => {
      const { WorldBuilderClimateCanvas } = window.__alloWorldBuilderPure;
      expect(() => mountReact(React.createElement(WorldBuilderClimateCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Arc City: Arch Thrust H=wL²/(8h), Hooke Catenary Middle-Third Stability vs. Semicircle & HiDPI Canvas', () => {
  it('verifies exact H=wL^2/(8h), inverse-rise shallow thrust growth, catenary middle-third safety, and semicircular haunch collapse', () => {
    loadTool('stem_lab/stem_tool_arccity.js', 'arccity');
    const pure = window.__alloArcCityPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeArchThrustLine).toBe('function');

    // Exact horizontal thrust H = w * L^2 / (8 * h): w=25, L=20, h=10 -> H = 25 * 400 / 80 = 125 kN
    const cat = pure.computeArchThrustLine({ spanM: 20, riseM: 10, archShape: 'catenary', uniformLoadKNm: 25, crownThicknessM: 1.2 });
    expect(cat.horizontalThrustKN).toBeCloseTo(125, 10);
    expect(cat.verticalReactionKN).toBeCloseTo(250, 10);
    expect(cat.maxEccentricityM).toBeLessThan(1e-9);
    expect(cat.withinMiddleThird).toBe(true);
    expect(cat.withinArchRing).toBe(true);
    expect(cat.stabilityStatus).toBe('compression-only');
    expect(cat.factorOfSafety).toBe(10);

    // Exact Hooke catenary boundary conditions: y(0)=h and y(+-L/2)=0
    const a = cat.catenaryParamA;
    expect(a * (Math.cosh(10 / a) - 1)).toBeCloseTo(10, 9);

    // Halving rise doubles horizontal thrust H exactly (shallow arch carries 2x lateral thrust!)
    const shallow = pure.computeArchThrustLine({ spanM: 20, riseM: 5, archShape: 'catenary', uniformLoadKNm: 25, crownThicknessM: 1.2 });
    expect(shallow.horizontalThrustKN).toBeCloseTo(250, 10);
    expect(shallow.horizontalThrustKN / cat.horizontalThrustKN).toBeCloseTo(2, 10);

    // Semicircular arch of identical L=20, h=10, t=1.2 bulges outside middle-third kern (t/6 = 0.20 m)
    const semi = pure.computeArchThrustLine({ spanM: 20, riseM: 10, archShape: 'semicircular', uniformLoadKNm: 25, crownThicknessM: 1.2 });
    expect(semi.maxEccentricityM).toBeGreaterThan(semi.middleThirdLimitM * 3);
    expect(semi.withinMiddleThird).toBe(false);
    expect(semi.factorOfSafety).toBeLessThan(cat.factorOfSafety);

    // Thin semicircular arch exits the masonry ring -> hinge-collapse (FOS < 1)
    const thinSemi = pure.computeArchThrustLine({ spanM: 24, riseM: 12, archShape: 'semicircular', uniformLoadKNm: 35, crownThicknessM: 0.6 });
    expect(thinSemi.withinArchRing).toBe(false);
    expect(thinSemi.factorOfSafety).toBeLessThan(1);
    expect(thinSemi.stabilityStatus).toBe('hinge-collapse');

    // Increasing crown thickness increases factor of safety monotonically
    const thickerSemi = pure.computeArchThrustLine({ spanM: 24, riseM: 12, archShape: 'semicircular', uniformLoadKNm: 35, crownThicknessM: 3.0 });
    expect(thickerSemi.factorOfSafety).toBeGreaterThan(thinSemi.factorOfSafety * 4);
  });

  it('mounts ArcCityThrustCanvas inside arccity with themeMode native, clamped DPR [1, 2.5], ResizeObserver, 44px controls & __alloGraphAccess', async () => {
    loadTool('stem_lab/stem_tool_arccity.js', 'arccity');
    expect(window.StemLab._registry.arccity.themeMode).toBe('native');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    await withHiDpiAndRO(4, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('arccity', { _arccity: { schemaVersion: 2, levelId: 'L1', byLevel: {}, tier: 'practice', badges: [], fired: false } }, { isDark: true });
      const lab = m.host.querySelector('[data-arccity-thrust-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-arccity-thrust-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 11);

      React.act(() => { lab.querySelector('button[data-arccity-thrust-preset="thin-collapse"]').click(); });
      expect(lab.textContent).toContain('hinge-collapse');

      React.act(() => { lab.querySelector('button[data-arccity-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(lab.querySelector('[data-arccity-ga-description="true"]').textContent).toContain('Described');

      React.act(() => { lab.querySelector('button[data-arccity-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      React.act(() => {
        lab.querySelector('button[data-arccity-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      });
      expect(ga.stepperKeyDown).toHaveBeenCalled();

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(2, () => {
      const { ArcCityThrustCanvas } = window.__alloArcCityPure;
      expect(() => mountReact(React.createElement(ArcCityThrustCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Spatial-Civic Static Guards: +0 ARIA Delta, 0 Unregistered __alloT, HiDPI DPR, ResizeObserver & PBR', () => {
  const FILES = [
    'stem_tool_geo.js',
    'stem_tool_geometryworld_builder.js',
    'stem_tool_worldbuilder.js',
    'stem_tool_arccity.js',
  ];

  it('enforces +0 ARIA delta, 0 unregistered __alloT keys, ResizeObserver, clamped DPR [1, 2.5], fillRect/beginPath guards, and AlloStemTheme', () => {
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
      const hits = ariaGate.scan(src);
      expect(hits.length, `${f} ARIA delta`).toBeLessThanOrEqual(ariaBaseline[f] || 0);

      const seen = new Set();
      const missing = [];
      for (let m = keyRe.exec(src); m; m = keyRe.exec(src)) {
        const k = m[2] + '.' + m[3];
        if (seen.has(k)) continue;
        seen.add(k);
        if (lookup(stemReg[m[2]] || {}, m[3]) === undefined) missing.push(k);
      }
      expect(missing, `${f} unregistered __alloT keys`).toEqual([]);
      expect(src, `${f} ResizeObserver`).toContain('new ResizeObserver(');
      expect(src, `${f} clamped DPR`).toContain('Math.min(2.5');
      expect(src, `${f} stubbed canvas guard`).toContain("typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function'");
      expect(src, `${f} AlloStemTheme`).toContain('window.AlloStemTheme');
    }

    // 3D WebGL PBR checks on geometryworld_builder & arccity DPR clamp
    const gwbSrc = readSource('stem_lab/stem_tool_geometryworld_builder.js');
    expect(gwbSrc).toContain('ACESFilmicToneMapping');
    expect(gwbSrc).toContain('MeshStandardMaterial');
    const arcSrc = readSource('stem_lab/stem_tool_arccity.js');
    expect(arcSrc).toContain('renderer.setPixelRatio(_arcClampedDpr())');
    expect(arcSrc).not.toContain('Math.min(window.devicePixelRatio || 1, 1.5)');
  });
});
