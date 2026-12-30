import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { parseExpressionAt } from 'acorn';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import {
  React,
  ReactDOMClient,
  loadTool,
  makeCtx,
  renderTool,
  resetStemLab,
} from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const { act } = require(resolve(MODULES_DIR, 'react-dom/test-utils'));

vi.setConfig({ testTimeout: 30000 });

const SOLAR_SRC = readFileSync('stem_lab/stem_tool_solarsystem.js', 'utf8');
const SPACE_SRC = readFileSync('stem_lab/stem_tool_spacestation.js', 'utf8');
const CHEM_SRC = readFileSync('stem_lab/stem_tool_chembalance.js', 'utf8');
const EVO_SRC = readFileSync('stem_lab/stem_tool_evolab.js', 'utf8');

function loadVendorThree() {
  const box = {};
  runInNewContext(readFileSync('vendor/three-r128/three.min.js', 'utf8'), box);
  return box.THREE;
}

function makeCanvas2dStub() {
  const gradient = { addColorStop() {} };
  return new Proxy(
    {
      canvas: { width: 512, height: 256 },
      createRadialGradient: () => gradient,
      createLinearGradient: () => gradient,
      measureText: () => ({ width: 40 }),
      getImageData: () => ({ data: new Uint8ClampedArray(16) }),
      setTransform() {},
      clearRect() {},
      fillRect() {},
      strokeRect() {},
      beginPath() {},
      closePath() {},
      moveTo() {},
      lineTo() {},
      arc() {},
      ellipse() {},
      fill() {},
      stroke() {},
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      scale() {},
      fillText() {},
      strokeText() {},
      setLineDash() {},
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        return () => {};
      },
    }
  );
}

function makeThreeWithMockRenderer(baseThree) {
  const captured = [];
  class MockWebGLRenderer {
    constructor(opts) {
      this.domElement = (opts && opts.canvas) || document.createElement('canvas');
      this._pixelRatio = 1;
      this.toneMapping = null;
      this.toneMappingExposure = 1;
      this.outputEncoding = null;
      this.shadowMap = { enabled: false, type: null, needsUpdate: false };
      this.capabilities = { getMaxAnisotropy: () => 4 };
      this.scenes = [];
      this.sizeCalls = [];
      this.disposed = false;
      captured.push(this);
    }
    setPixelRatio(r) { this._pixelRatio = r; }
    getPixelRatio() { return this._pixelRatio; }
    setSize(w, h, updateStyle) {
      this.sizeCalls.push({ w, h, updateStyle });
      this.domElement.width = Math.round(w * this._pixelRatio);
      this.domElement.height = Math.round(h * this._pixelRatio);
    }
    setClearColor() {}
    render(scene, camera) {
      if (scene && this.scenes.indexOf(scene) === -1) this.scenes.push(scene);
      this.lastScene = scene;
      this.lastCamera = camera;
    }
    forceContextLoss() {}
    dispose() { this.disposed = true; }
  }
  const patched = Object.create(baseThree);
  patched.WebGLRenderer = MockWebGLRenderer;
  return { THREE: patched, captured };
}

function parseHtml(html) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return host;
}

function hasMinHeight44(el) {
  if (!el) return false;
  const style = (el.getAttribute('style') || '').replace(/\s+/g, '').toLowerCase();
  const cls = el.getAttribute('class') || '';
  return /min-height:\s*44px/i.test(style) || cls.includes('min-h-[44px]');
}

let origGetContext;
let origResizeObserver;
let origDprDescriptor;
let origThree;

beforeEach(() => {
  origGetContext = HTMLCanvasElement.prototype.getContext;
  origResizeObserver = globalThis.ResizeObserver;
  origDprDescriptor = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
  origThree = window.THREE;
  HTMLCanvasElement.prototype.getContext = function () { return makeCanvas2dStub(); };
  resetStemLab();
});

afterEach(() => {
  HTMLCanvasElement.prototype.getContext = origGetContext;
  globalThis.ResizeObserver = origResizeObserver;
  window.ResizeObserver = origResizeObserver;
  if (origDprDescriptor) {
    Object.defineProperty(window, 'devicePixelRatio', origDprDescriptor);
  } else {
    delete window.devicePixelRatio;
  }
  window.THREE = origThree;
  document.body.innerHTML = '';
});

// ═══════════════════════════════════════════════════════════════════════════
// 1. Solar System — Progressive Inspector Drawers, Clamped DPR & ResizeObserver
// ═══════════════════════════════════════════════════════════════════════════
describe('Wave 5B — SolarSystem progressive drawers, DPR & ResizeObserver', () => {
  it('defines .ss-inspector-drawer 44px summary CSS, clamps DPR <= 2.5, and guards ResizeObserver', () => {
    expect(SOLAR_SRC).toContain('.solar-cosmos details.ss-inspector-drawer>summary{min-height:44px');
    expect(SOLAR_SRC).toContain('Math.min(Math.max(1, Number(window.devicePixelRatio) || 1), 2.5)');
    expect(SOLAR_SRC).toContain('return Math.min(2, Math.max(1, rawDpr));');
    expect(SOLAR_SRC).toContain("if (typeof ResizeObserver === 'function')");
    expect(SOLAR_SRC).toContain('resizeObserver = new ResizeObserver(function ()');
  });

  it('renders progressive ss-inspector-drawer panels across Orrery, Orbital Workshop, and Transfers with 44px summaries', () => {
    loadTool('stem_lab/stem_tool_solarsystem.js', 'solarSystem');

    const orrHtml = renderTool('solarSystem', {
      solarSystem: { orreryMode: true, orr_tab: 0 },
    });
    const orrDom = parseHtml(orrHtml);
    const orrDrawer = orrDom.querySelector('details.ss-inspector-drawer[data-ss-inspector-drawer="orrery-display"]');
    expect(orrDrawer).toBeTruthy();
    expect(orrDrawer.hasAttribute('open')).toBe(true);
    expect(hasMinHeight44(orrDrawer.querySelector('summary'))).toBe(true);

    const wsHtml = renderTool('solarSystem', {
      solarSystem: { orreryMode: true, orr_tab: 4 },
    });
    const wsDom = parseHtml(wsHtml);
    const wsDrawer = wsDom.querySelector('details.ss-inspector-drawer[data-ss-inspector-drawer="orbital-workshop"]');
    expect(wsDrawer).toBeTruthy();
    expect(wsDrawer.hasAttribute('open')).toBe(true);
    expect(hasMinHeight44(wsDrawer.querySelector('summary'))).toBe(true);
    expect(wsDrawer.querySelector('#orrery-workshop-eccentricity')).toBeTruthy();

    const trHtml = renderTool('solarSystem', {
      solarSystem: { orreryMode: true, orr_tab: 5 },
    });
    const trDom = parseHtml(trHtml);
    const alignDrawer = trDom.querySelector('details.ss-inspector-drawer[data-ss-inspector-drawer="transfer-alignment"]');
    const exactDrawer = trDom.querySelector('details.ss-inspector-drawer[data-ss-inspector-drawer="transfer-exact"]');
    expect(alignDrawer).toBeTruthy();
    expect(alignDrawer.hasAttribute('open')).toBe(true);
    expect(hasMinHeight44(alignDrawer.querySelector('summary'))).toBe(true);
    expect(exactDrawer).toBeTruthy();
    expect(exactDrawer.hasAttribute('open')).toBe(false);
    expect(hasMinHeight44(exactDrawer.querySelector('summary'))).toBe(true);

    const exoHtml = renderTool('solarSystem', {
      solarSystem: { orreryMode: true, orr_tab: 8, w29ExoRevealed: true },
    });
    const exoDom = parseHtml(exoHtml);
    const exoDrawer = exoDom.querySelector('details.ss-inspector-drawer[data-ss-inspector-drawer="exoplanet-params"]');
    expect(exoDrawer).toBeTruthy();
    expect(exoDrawer.hasAttribute('open')).toBe(false);
    expect(hasMinHeight44(exoDrawer.querySelector('summary'))).toBe(true);
    expect(exoDrawer.querySelectorAll('input[type="range"]').length).toBe(4);
  });

  it('groups secondary Exoplanet, Orbital Mechanics, and Observatory controls into progressive drawers', () => {
    loadTool('stem_lab/stem_tool_solarsystem.js', 'solarSystem');

    const html = renderTool('solarSystem', {
      solarSystem: {
        tutorialDismissed: true,
        selectedPlanet: 'Earth',
        showOrbital: true,
        showBuilder: true,
        showHZ: true,
        showPVar: true,
        showDrake: true,
        showCoords: true,
        showExMth: true,
        showTools: true,
        showDeath: true,
      },
    });
    const dom = parseHtml(html);

    const expectedOpen = ['kepler-mechanics', 'exoplanet-hz'];
    const expectedCollapsed = [
      'planet-builder',
      'observatory-cepheid',
      'observatory-drake',
      'observatory-coords',
      'exoplanet-phase',
      'observatory-bortle',
      'observatory-stellar-mass',
    ];

    for (const id of expectedOpen) {
      const el = dom.querySelector(`details.ss-inspector-drawer[data-ss-inspector-drawer="${id}"]`);
      expect(el, `drawer ${id} should render`).toBeTruthy();
      expect(el.hasAttribute('open'), `primary drawer ${id} should default open`).toBe(true);
      expect(hasMinHeight44(el.querySelector('summary')), `drawer ${id} summary minHeight 44`).toBe(true);
    }

    for (const id of expectedCollapsed) {
      const el = dom.querySelector(`details.ss-inspector-drawer[data-ss-inspector-drawer="${id}"]`);
      expect(el, `secondary drawer ${id} should render`).toBeTruthy();
      expect(el.hasAttribute('open'), `secondary drawer ${id} should default collapsed`).toBe(false);
      expect(hasMinHeight44(el.querySelector('summary')), `drawer ${id} summary minHeight 44`).toBe(true);
    }

    // Drake drawer keeps 3 astronomical Data sliders visible and collapses the 4 Open sliders
    const drakeDrawer = dom.querySelector('details[data-ss-inspector-drawer="observatory-drake"]');
    expect(drakeDrawer.querySelectorAll('input[type="range"]').length).toBe(4);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 2. Space Station — PBR MeshStandardMaterial Exterior & Inspector Drawers
// ═══════════════════════════════════════════════════════════════════════════
describe('Wave 5B — SpaceStation PBR exterior upgrade & progressive drawers', () => {
  function extractNamedFn(src, name) {
    const start = indexOfOrThrow(src, 'function ' + name + '(', { file: 'stem_tool_spacestation.js', label: name });
    const node = parseExpressionAt(src, start, { ecmaVersion: 'latest' });
    return src.slice(node.start, node.end);
  }

  it('builds issExteriorScene with PBR MeshStandardMaterial (foil, matte carbon truss, specular solar panels), ACESFilmicToneMapping, and DPR <= 2.5', () => {
    const baseThree = loadVendorThree();
    const { THREE, captured } = makeThreeWithMockRenderer(baseThree);
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 4 });

    const modulesStart = indexOfOrThrow(SPACE_SRC, '  var MODULES =', { file: 'stem_tool_spacestation.js', label: 'MODULES' });
    const modulesNode = parseExpressionAt(SPACE_SRC, indexOfOrThrow(SPACE_SRC, '[', { from: modulesStart, file: 'stem_tool_spacestation.js', label: 'MODULES [' }), { ecmaVersion: 'latest' });
    const modulesLiteral = SPACE_SRC.slice(modulesNode.start, modulesNode.end);

    const neededFns = [
      'issOpenTrussGeometry',
      'issTrussHardwareGeometry',
      'issModuleHardwareGeometry',
      'issQuestGeometry',
      'issExteriorScene',
    ].map((n) => extractNamedFn(SPACE_SRC, n)).join('\n');

    const canvas = document.createElement('canvas');
    Object.defineProperty(canvas, 'clientWidth', { configurable: true, value: 640 });
    Object.defineProperty(canvas, 'clientHeight', { configurable: true, value: 360 });

    const runCtx = {
      window,
      document,
      navigator: { deviceMemory: 4 },
      Math,
      Number,
      Object,
      Array,
      Float32Array,
      Uint16Array,
      Uint32Array,
      ISS_TRUSS_Y: 0.72,
      ISS_REF_ALT: 408,
      ISS_R_EARTH: 6371,
      ISS_EVA_ANCHORS: [
        [1.28, 0.47, 0.41],
        [0.53, 0.58, 0.05],
        [0.55, 0.54, -0.77],
        [0.73, 1.17, -1.37],
        [1.37, 1.17, -1.37],
        [1.99, 1.17, -1.37],
        [2.54, 1.17, -1.37],
      ],
      issEarthCanvases: () => ({
        day: document.createElement('canvas'),
        cloud: document.createElement('canvas'),
        night: document.createElement('canvas'),
      }),
      issHullCanvas: () => document.createElement('canvas'),
      issModuleEndcapCanvas: () => document.createElement('canvas'),
      issStationSurfaceCanvases: () => ({
        front: document.createElement('canvas'),
        back: document.createElement('canvas'),
      }),
      THREE,
      canvas,
      result: null,
    };
    runInNewContext(
      `var MODULES = ${modulesLiteral};\n${neededFns}\nresult = issExteriorScene(THREE, canvas, false);`,
      runCtx
    );

    expect(captured.length).toBe(1);
    const renderer = captured[0];
    expect(renderer.getPixelRatio()).toBeLessThanOrEqual(2.5);
    expect(renderer.getPixelRatio()).toBe(2.5);
    expect(renderer.toneMapping).toBe(THREE.ACESFilmicToneMapping);
    expect(renderer.outputEncoding).toBe(THREE.sRGBEncoding);

    // Draw one EVA exterior frame to populate renderer.lastScene
    expect(runCtx.result && typeof runCtx.result.draw).toBe('function');
    runCtx.result.draw({
      pos: 0,
      view: 'Route',
      cargo: 20,
      bolts: 0,
      clips: [0, 0],
      reaction: { braced: false, angle: 0, time: 0 },
      yaw: 0,
      pitch: 0,
      motion: false,
      target: { current: null },
    });

    const scene = renderer.lastScene;
    expect(scene).toBeTruthy();

    const standardMats = [];
    const phongMats = [];
    let hemiLights = 0;
    let dirLights = 0;

    scene.traverse((obj) => {
      if (obj.isHemisphereLight) hemiLights++;
      if (obj.isDirectionalLight) dirLights++;
      if (obj.isMesh && obj.material) {
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of list) {
          if (m.isMeshStandardMaterial) standardMats.push(m);
          if (m.isMeshPhongMaterial) phongMats.push(m);
        }
      }
    });

    expect(phongMats.length).toBe(0);
    expect(standardMats.length).toBeGreaterThan(10);
    // Metallic thermal foil (Kapton gold/foil)
    expect(standardMats.some((m) => m.metalness >= 0.8 && m.roughness <= 0.3)).toBe(true);
    // Matte carbon truss (graphite)
    expect(standardMats.some((m) => m.roughness >= 0.7 && m.metalness <= 0.25)).toBe(true);
    // Specular photovoltaic solar array panels
    expect(standardMats.some((m) => m.roughness <= 0.2 && m.metalness >= 0.6)).toBe(true);
    // Balanced PBR lighting rig
    expect(hemiLights).toBeGreaterThanOrEqual(1);
    expect(dirLights).toBeGreaterThanOrEqual(2);
  });

  it('renders progressive iss-inspector-drawer panels with 44px summaries while preserving .iss-root summary rule', () => {
    expect(SPACE_SRC).toContain('.iss-root summary{min-height:24px}');
    expect(SPACE_SRC).toContain('.iss-root details.iss-inspector-drawer>summary{min-height:44px');

    loadTool('stem_lab/stem_tool_spacestation.js', 'spaceStation');

    // Map view: array joints & lighting beta drawers default open
    const mapDom = parseHtml(renderTool('spaceStation', { spaceStation: { tab: 'map' } }));
    const arrayDrawer = mapDom.querySelector('details.iss-inspector-drawer[data-iss-inspector-drawer="map-array-joints"]');
    const betaDrawer = mapDom.querySelector('details.iss-inspector-drawer[data-iss-inspector-drawer="map-lighting-beta"]');
    expect(arrayDrawer).toBeTruthy();
    expect(arrayDrawer.hasAttribute('open')).toBe(true);
    expect(hasMinHeight44(arrayDrawer.querySelector('summary'))).toBe(true);
    expect(betaDrawer).toBeTruthy();
    expect(betaDrawer.hasAttribute('open')).toBe(true);
    expect(hasMinHeight44(betaDrawer.querySelector('summary'))).toBe(true);

    // Orbit Lab: secondary drag parameters collapsed
    const orbitDom = parseHtml(renderTool('spaceStation', { spaceStation: { tab: 'orbit' } }));
    const orbitDrawer = orbitDom.querySelector('details.iss-inspector-drawer[data-iss-inspector-drawer="orbit-drag-secondary"]');
    expect(orbitDrawer).toBeTruthy();
    expect(orbitDrawer.hasAttribute('open')).toBe(false);
    expect(hasMinHeight44(orbitDrawer.querySelector('summary'))).toBe(true);

    // Operations ECLSS / Telemetry labs: secondary drawers collapsed with 44px summaries
    const sysChecks = [
      [{ tab: 'operations', opsMode: 'power' }, 'power-secondary'],
      [{ tab: 'operations', opsMode: 'eclss', opsEclssLab: 'water' }, 'water-secondary'],
      [{ tab: 'operations', opsMode: 'eclss', opsEclssLab: 'pressure' }, 'pressure-secondary'],
      [{ tab: 'operations', opsMode: 'eclss', opsEclssLab: 'air' }, 'air-secondary'],
      [{ tab: 'operations', opsMode: 'thermal' }, 'thermal-secondary'],
      [{ tab: 'operations', opsMode: 'attitude' }, 'attitude-secondary'],
      [{ tab: 'operations', opsMode: 'debris' }, 'debris-secondary'],
    ];
    for (const [stateSeed, drawerId] of sysChecks) {
      const sysDom = parseHtml(renderTool('spaceStation', { spaceStation: stateSeed }));
      const drawer = sysDom.querySelector(`details.iss-inspector-drawer[data-iss-inspector-drawer="${drawerId}"]`);
      expect(drawer, `operations:${stateSeed.opsMode}/${stateSeed.opsEclssLab || ''} drawer ${drawerId} should render`).toBeTruthy();
      expect(drawer.hasAttribute('open'), `secondary drawer ${drawerId} should default collapsed`).toBe(false);
      expect(hasMinHeight44(drawer.querySelector('summary')), `drawer ${drawerId} summary minHeight 44`).toBe(true);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 3. ChemBalance — Particulate Chamber, Limiting-Reagent Pure Math & 44px Pills
// ═══════════════════════════════════════════════════════════════════════════
describe('Wave 5B — ChemBalance particulate reaction chamber & grouped 44px UX diet', () => {
  it('exports computeLimitingReagentMolecules on window.__alloChemBalancePure with exact stoichiometry & atom conservation', () => {
    loadTool('stem_lab/stem_tool_chembalance.js', 'chemBalance');
    expect(window.__alloChemBalancePure).toBeTruthy();
    const { computeLimitingReagentMolecules } = window.__alloChemBalancePure;
    expect(typeof computeLimitingReagentMolecules).toBe('function');

    // 2 H2 + O2 -> 2 H2O with 6 H2 and 4 O2 => 3 events, H2 limiting, 1 O2 excess, 6 H2O
    const water = computeLimitingReagentMolecules('water', [6, 4]);
    expect(water.reactionEvents).toBe(3);
    expect(water.limitingFormulas).toEqual(['H2']);
    expect(water.excessFormulas).toEqual(['O2']);
    expect(water.reactants[0]).toMatchObject({ formula: 'H2', initial: 6, consumed: 6, excess: 0, isLimiting: true });
    expect(water.reactants[1]).toMatchObject({ formula: 'O2', initial: 4, consumed: 3, excess: 1, isLimiting: false });
    expect(water.products[0]).toMatchObject({ formula: 'H2O', produced: 6 });
    expect(water.totalExcessMolecules).toBe(1);
    expect(water.isStoichiometric).toBe(false);
    expect(water.atomsConserved).toBe(true);

    // N2 + 3 H2 -> 2 NH3 with 3 N2 and 6 H2 => 2 events, H2 limiting, 1 N2 excess, 4 NH3
    const ammonia = computeLimitingReagentMolecules('ammonia', [3, 6]);
    expect(ammonia.reactionEvents).toBe(2);
    expect(ammonia.limitingFormulas).toEqual(['H2']);
    expect(ammonia.reactants[0].excess).toBe(1);
    expect(ammonia.products[0].produced).toBe(4);
    expect(ammonia.atomsConserved).toBe(true);

    // CH4 + 2 O2 -> CO2 + 2 H2O with 3 CH4 and 4 O2 => 2 events, O2 limiting, 1 CH4 excess, 2 CO2 + 4 H2O
    const methane = computeLimitingReagentMolecules('methane', [3, 4]);
    expect(methane.reactionEvents).toBe(2);
    expect(methane.limitingFormulas).toEqual(['O2']);
    expect(methane.reactants[0].excess).toBe(1);
    expect(methane.products.map((p) => [p.formula, p.produced])).toEqual([['CO2', 2], ['H2O', 4]]);
    expect(methane.atomsConserved).toBe(true);

    // Exact stoichiometric mix: 2 Na + Cl2 -> 2 NaCl with [4, 2]
    const saltExact = computeLimitingReagentMolecules('salt', [4, 2]);
    expect(saltExact.reactionEvents).toBe(2);
    expect(saltExact.isStoichiometric).toBe(true);
    expect(saltExact.totalExcessMolecules).toBe(0);
    expect(saltExact.limitingFormulas).toEqual(['Na', 'Cl2']);
    expect(saltExact.products[0].produced).toBe(4);
    expect(saltExact.atomsConserved).toBe(true);

    // Zero reactant edge case: [0, 5] => 0 events, 5 excess lingering, atoms conserved
    const zero = computeLimitingReagentMolecules('water', [0, 5]);
    expect(zero.reactionEvents).toBe(0);
    expect(zero.totalProductMolecules).toBe(0);
    expect(zero.totalExcessMolecules).toBe(5);
    expect(zero.atomsConserved).toBe(true);
  });

  it('mounts HiDPI Particulate Reaction Chamber with ResizeObserver, clamped DPR <= 2.5, and 44px controls in stoich & balance', () => {
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    globalThis.ResizeObserver = window.ResizeObserver = class MockRO {
      constructor(cb) { this.cb = cb; }
      observe(el) { observeSpy(el); }
      disconnect() { disconnectSpy(); }
    };
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 4 });

    const cfg = loadTool('stem_lab/stem_tool_chembalance.js', 'chemBalance');
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);

    act(() => {
      root.render(
        React.createElement(() =>
          cfg.render(makeCtx({ toolData: { chemBalance: { subtool: 'stoich' } }, reduceMotion: true }))
        )
      );
    });

    const chamber = host.querySelector('[data-chem-particulate-chamber="true"]');
    expect(chamber).toBeTruthy();
    const canvas = chamber.querySelector('canvas[data-chem-particulate-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(observeSpy).toHaveBeenCalled();

    // Clamped DPR <= 2.5 (never 4x): width <= 2.5 * logical width (default wrap fallback 560)
    expect(canvas.width).toBeGreaterThan(0);
    expect(canvas.width).toBeLessThanOrEqual(Math.round(560 * 2.5));

    const reactBtn = chamber.querySelector('[data-chem-particulate-react="true"]');
    const resetBtn = chamber.querySelector('[data-chem-particulate-reset="true"]');
    expect(hasMinHeight44(reactBtn)).toBe(true);
    expect(hasMinHeight44(resetBtn)).toBe(true);

    act(() => { reactBtn.click(); });
    expect(reactBtn.textContent).toMatch(/Replay/i);

    act(() => { root.unmount(); });
    expect(disconnectSpy).toHaveBeenCalled();

    // Balance tab renders collapsible 44px particulate drawer
    const balDom = parseHtml(renderTool('chemBalance', { chemBalance: { subtool: 'balance', _everPicked: true } }));
    const balDrawer = balDom.querySelector('details[data-chem-particulate-drawer="true"]');
    expect(balDrawer).toBeTruthy();
    expect(hasMinHeight44(balDrawer.querySelector('summary'))).toBe(true);
  });

  it('groups the 39 sub-tools into 4 clean 44px category pills and wires Cross-Lab Bridges to molecule, titrationLab, nuclearLab, and particleLab3d', () => {
    const setToolSpy = vi.fn();
    const cfg = loadTool('stem_lab/stem_tool_chembalance.js', 'chemBalance');

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);

    act(() => {
      root.render(
        React.createElement(() =>
          cfg.render(makeCtx({ toolData: { chemBalance: { subtool: 'hub' } }, setStemLabTool: setToolSpy }))
        )
      );
    });

    const pillsBar = host.querySelector('[data-chem-category-pills="true"]');
    expect(pillsBar).toBeTruthy();
    const expectedPills = ['core_stoich', 'periodic_bonding', 'reactions_solutions', 'cross_lab'];
    for (const pillId of expectedPills) {
      const btn = pillsBar.querySelector(`[data-chem-category-pill="${pillId}"]`);
      expect(btn, `pill ${pillId} should exist`).toBeTruthy();
      expect(hasMinHeight44(btn), `pill ${pillId} should have minHeight 44`).toBe(true);
    }

    const bridgesPanel = host.querySelector('[data-chem-bridges-panel="true"]');
    expect(bridgesPanel).toBeTruthy();
    const expectedBridges = ['molecule', 'titrationLab', 'nuclearLab', 'particleLab3d'];
    for (const targetTool of expectedBridges) {
      const btn = bridgesPanel.querySelector(`[data-chem-bridge="${targetTool}"]`);
      expect(btn, `bridge ${targetTool} should exist`).toBeTruthy();
      expect(hasMinHeight44(btn), `bridge ${targetTool} should have minHeight 44`).toBe(true);
      act(() => { btn.click(); });
      expect(setToolSpy).toHaveBeenCalledWith(targetTool);
    }

    act(() => { root.unmount(); });
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 4. EvoLab — Sculpted PBR Organism Meshes, ACESFilmic, ResizeObserver & Drawers
// ═══════════════════════════════════════════════════════════════════════════
describe('Wave 5B — EvoLab PBR sculpted organisms, ResizeObserver & progressive drawers', () => {
  it('removes all MeshLambertMaterial usages from stem_tool_evolab.js', () => {
    expect(EVO_SRC).not.toContain('MeshLambertMaterial');
    expect(EVO_SRC).toContain('ACESFilmicToneMapping');
  });

  it('builds sculpted PBR MeshStandardMaterial Spriglet & Seedwing organisms driven by live selection traits with ACESFilmicToneMapping and ResizeObserver', () => {
    const baseThree = loadVendorThree();
    const { THREE, captured } = makeThreeWithMockRenderer(baseThree);
    window.THREE = THREE;
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 4 });

    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    globalThis.ResizeObserver = window.ResizeObserver = class MockRO {
      constructor(cb) { this.cb = cb; }
      observe(el) { observeSpy(el); }
      disconnect() { disconnectSpy(); }
    };

    const cfg = loadTool('stem_lab/stem_tool_evolab.js', 'evoLab');

    // 1) Mount Living Island 3D scene
    const islandHost = document.createElement('div');
    document.body.appendChild(islandHost);
    const islandRoot = ReactDOMClient.createRoot(islandHost);

    act(() => {
      islandRoot.render(
        React.createElement(() =>
          cfg.render(makeCtx({ toolData: { evoLab: { view: 'livingIsland' } }, reduceMotion: true }))
        )
      );
    });

    expect(captured.length).toBeGreaterThanOrEqual(1);
    const islandRenderer = captured[captured.length - 1];
    expect(islandRenderer.getPixelRatio()).toBeLessThanOrEqual(2.5);
    expect(islandRenderer.toneMapping).toBe(THREE.ACESFilmicToneMapping);
    expect(islandRenderer.outputEncoding).toBe(THREE.sRGBEncoding);
    expect(observeSpy).toHaveBeenCalled();

    const islandScene = islandRenderer.lastScene;
    expect(islandScene).toBeTruthy();

    let islandLambert = 0;
    const spriglets = [];
    islandScene.traverse((obj) => {
      if (obj.userData && obj.userData.pbrOrganism && obj.userData.islandResident) {
        spriglets.push(obj);
      }
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => { if (m.isMeshLambertMaterial) islandLambert++; });
      }
    });

    expect(islandLambert).toBe(0);
    expect(spriglets.length).toBeGreaterThan(0);

    // Every sculpted Spriglet has distinct PBR body, head, beak, wings, tail & trait metadata
    const sampleSpriglet = spriglets[0];
    expect(sampleSpriglet.userData.traits).toBeTruthy();
    expect(typeof sampleSpriglet.userData.traits.beakDepth).toBe('number');
    expect(typeof sampleSpriglet.userData.traits.camouflageColor).toBe('string');

    const sprigletParts = new Set();
    let sprigletStandardMeshes = 0;
    sampleSpriglet.traverse((n) => {
      if (n.isMesh) {
        if (n.name) sprigletParts.add(n.name);
        if (n.material && n.material.isMeshStandardMaterial) sprigletStandardMeshes++;
      }
    });
    expect(sprigletParts.has('Organism body')).toBe(true);
    expect(sprigletParts.has('Organism head')).toBe(true);
    expect(sprigletParts.has('Organism beak')).toBe(true);
    expect(sprigletParts.has('Organism wing')).toBe(true);
    expect(sprigletParts.has('Organism tail')).toBe(true);
    expect(sprigletStandardMeshes).toBeGreaterThanOrEqual(10);

    // Camouflage coat colors & beak depths vary across the genetically diverse population
    const uniqueCoats = new Set(spriglets.map((s) => s.userData.traits.camouflageColor));
    const uniqueBeaks = new Set(spriglets.map((s) => s.userData.traits.beakDepth.toFixed(4)));
    expect(uniqueCoats.size).toBeGreaterThan(1);
    expect(uniqueBeaks.size).toBeGreaterThan(1);

    act(() => { islandRoot.unmount(); });
    expect(disconnectSpy).toHaveBeenCalled();

    // 2) Mount Archipelago 3D scene (Seedwing birds + Shellseed plants)
    const archBefore = captured.length;
    const archHost = document.createElement('div');
    document.body.appendChild(archHost);
    const archRoot = ReactDOMClient.createRoot(archHost);

    act(() => {
      archRoot.render(
        React.createElement(() =>
          cfg.render(makeCtx({ toolData: { evoLab: { view: 'archipelago' } }, reduceMotion: true }))
        )
      );
    });

    expect(captured.length).toBeGreaterThan(archBefore);
    const archRenderer = captured[captured.length - 1];
    expect(archRenderer.getPixelRatio()).toBeLessThanOrEqual(2.5);
    expect(archRenderer.toneMapping).toBe(THREE.ACESFilmicToneMapping);
    expect(archRenderer.outputEncoding).toBe(THREE.sRGBEncoding);

    const archScene = archRenderer.lastScene;
    expect(archScene).toBeTruthy();

    let archLambert = 0;
    const birds = [];
    archScene.traverse((obj) => {
      if (obj.userData && obj.userData.pbrOrganism && obj.userData.species === 'birds') {
        birds.push(obj);
      }
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => { if (m.isMeshLambertMaterial) archLambert++; });
      }
    });

    expect(archLambert).toBe(0);
    expect(birds.length).toBeGreaterThan(0);

    const birdParts = new Set();
    let birdStandardMeshes = 0;
    birds[0].traverse((n) => {
      if (n.isMesh) {
        if (n.name) birdParts.add(n.name);
        if (n.material && n.material.isMeshStandardMaterial) birdStandardMeshes++;
      }
    });
    expect(birdParts.has('Seedwing body')).toBe(true);
    expect(birdParts.has('Seedwing head')).toBe(true);
    expect(birdParts.has('Seedwing beak')).toBe(true);
    expect(birdParts.has('Seedwing wing')).toBe(true);
    expect(birdParts.has('Seedwing tail')).toBe(true);
    expect(birdStandardMeshes).toBeGreaterThanOrEqual(10);

    const birdBeaks = new Set(birds.map((b) => b.userData.beakDepth.toFixed(4)));
    expect(birdBeaks.size).toBeGreaterThan(1);

    act(() => { archRoot.unmount(); });
  });

  it('groups secondary EvoLab population & simulation sliders into collapsible 44px evo-param-drawer panels', () => {
    expect(EVO_SRC).toContain('.ei-app summary{');
    loadTool('stem_lab/stem_tool_evolab.js', 'evoLab');

    const tabs = [
      ['archipelago', 'archipelago-climate'],
      ['hardyWeinberg', 'hardy-weinberg-advanced'],
      ['selectionSandbox', 'selection-advanced'],
      ['antibioticLab', 'antibiotic-advanced'],
      ['speciation', 'speciation-advanced'],
      ['climatePressure', 'climate-advanced'],
    ];

    for (const [view, drawerId] of tabs) {
      const html = renderTool('evoLab', { evoLab: { view } });
      const dom = parseHtml(html);
      const drawer = dom.querySelector(`details.evo-param-drawer[data-evo-param-drawer="${drawerId}"]`);
      expect(drawer, `evoLab:${view} drawer ${drawerId} should render`).toBeTruthy();
      expect(drawer.hasAttribute('open'), `evoLab:${view} secondary drawer should default collapsed`).toBe(false);
      expect(hasMinHeight44(drawer.querySelector('summary')), `drawer ${drawerId} summary minHeight 44`).toBe(true);
    }
  });
});
