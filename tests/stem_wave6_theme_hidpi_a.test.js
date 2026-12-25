import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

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

beforeEach(() => {
  resetStemLab();
  delete window.__alloWheelAndFirePure;
  delete window.__alloPotteryPure;
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = prevAct;
  vi.restoreAllMocks();
});

describe('Wave 6A — Life Skills Lab dark-mode tokenization & ResizeObserver', () => {
  const src = readSource('stem_lab/stem_tool_lifeskills.js');

  it('registers with themeMode: native, injects scoped dark/contrast --allo-stem-* CSS, and observes 3D containers', () => {
    const cfg = loadTool('stem_lab/stem_tool_lifeskills.js', 'lifeSkills');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('--allo-stem-surface');
    expect(src).toContain('allo-lifeskills-theme-css');
    expect(src).toContain('new ResizeObserver(');

    const lightHtml = renderTool('lifeSkills', { lifeSkills: { tab: 'overview' } }, { isDark: false, isContrast: false, theme: 'light' });
    const darkHtml = renderTool('lifeSkills', { lifeSkills: { tab: 'overview' } }, { isDark: true, isContrast: false, theme: 'dark' });
    const contrastHtml = renderTool('lifeSkills', { lifeSkills: { tab: 'overview' } }, { isDark: false, isContrast: true, theme: 'contrast' });

    expect(lightHtml).toContain('lifeskills-tool-shell');
    expect(lightHtml).toContain('data-lifeskills-theme="light"');
    expect(darkHtml).toContain('data-lifeskills-theme="dark"');
    expect(darkHtml).toContain('--allo-stem-surface');
    expect(contrastHtml).toContain('data-lifeskills-theme="contrast"');
    expect(contrastHtml).toContain('background:#000000');

    const styleEl = document.getElementById('allo-lifeskills-theme-css');
    expect(styleEl, 'expected scoped lifeSkills theme stylesheet').toBeTruthy();
    expect(styleEl.textContent).toContain('.lifeskills-tool-shell[data-lifeskills-theme="dark"]');
    expect(styleEl.textContent).toContain('--allo-stem-card');
  });
});

describe('Wave 6A — Wheel & Fire theme parity, Clay Wall Cross-Section Visualizer & Fullscreen toggle', () => {
  const src = readSource('stem_lab/stem_tool_wheelandfire.js');

  it('registers with themeMode: native and adopts AlloStemTheme + --allo-stem-* tokens across Light/Dark/Contrast', () => {
    const cfg = loadTool('stem_lab/stem_tool_wheelandfire.js', 'wheelAndFire');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('--allo-stem-surface');

    const lightHtml = renderTool('wheelAndFire', { wheelAndFire: { view: 'shape' } }, { isDark: false, isContrast: false, theme: 'light' });
    const darkHtml = renderTool('wheelAndFire', { wheelAndFire: { view: 'shape' } }, { isDark: true, isContrast: false, theme: 'dark' });
    const contrastHtml = renderTool('wheelAndFire', { wheelAndFire: { view: 'shape' } }, { isDark: false, isContrast: true, theme: 'contrast' });

    expect(lightHtml).toContain('data-wf-theme="light"');
    expect(darkHtml).toContain('data-wf-theme="dark"');
    expect(darkHtml).toContain('--allo-stem-surface');
    expect(contrastHtml).toContain('data-wf-theme="contrast"');
    expect(contrastHtml).toContain('background:#000000');
  });

  it('exports computeClayWallStability on window.__alloWheelAndFirePure with physically monotonic stability/slump/buckling model', () => {
    loadTool('stem_lab/stem_tool_wheelandfire.js', 'wheelAndFire');
    const api = window.__alloWheelAndFirePure;
    expect(api, 'window.__alloWheelAndFirePure should be exported').toBeTruthy();
    expect(typeof api.computeClayWallStability).toBe('function');

    const stable = api.computeClayWallStability({
      wallThicknessCm: 1.2,
      heightCm: 10,
      moisture: 0.62,
      plasticity: 0.78,
      rpm: 40,
      radiusCm: 5.0,
    });
    expect(stable.riskBand).toBe('stable');
    expect(stable.stabilityScore).toBeGreaterThanOrEqual(65);
    expect(stable.overallRisk).toBeLessThan(35);
    expect(stable.profilePoints).toHaveLength(19);

    const risky = api.computeClayWallStability({
      wallThicknessCm: 0.3,
      heightCm: 28,
      moisture: 0.92,
      plasticity: 0.45,
      rpm: 120,
      radiusCm: 11.0,
    });
    expect(risky.riskBand).toBe('high-risk');
    expect(risky.overallRisk).toBeGreaterThanOrEqual(65);
    expect(risky.stabilityScore).toBeLessThanOrEqual(35);
    expect(risky.bucklingRisk).toBeGreaterThan(stable.bucklingRisk);
    expect(risky.slumpRisk).toBeGreaterThan(stable.slumpRisk);
    expect(risky.centrifugalRisk).toBeGreaterThan(stable.centrifugalRisk);
    expect(risky.slendernessRatio).toBeGreaterThan(stable.slendernessRatio);

    // Malformed inputs clamp cleanly without NaN or Infinity
    const malformed = api.computeClayWallStability({
      wallThicknessCm: NaN,
      heightCm: Infinity,
      moisture: -5,
      plasticity: 'bad',
      rpm: 9999,
    });
    expect(Number.isFinite(malformed.stabilityScore)).toBe(true);
    expect(Number.isFinite(malformed.overallRisk)).toBe(true);
    expect(malformed.summary).not.toMatch(/NaN|Infinity/);
  });

  it('renders WheelWallCrossSectionCanvas with clamped HiDPI DPR (<= 2.5), ResizeObserver, and >= 44px Fullscreen stage toggle', () => {
    loadTool('stem_lab/stem_tool_wheelandfire.js', 'wheelAndFire');
    const html = renderTool('wheelAndFire', { wheelAndFire: { view: 'shape' } }, { isDark: true, isContrast: false, theme: 'dark' });
    const parsed = new DOMParser().parseFromString(html, 'text/html');

    const visualizer = parsed.querySelector('[data-wf-wall-visualizer="true"]');
    expect(visualizer, 'expected WheelWallCrossSectionCanvas region').toBeTruthy();
    expect(visualizer.querySelector('canvas[data-wf-wall-canvas="true"]')).toBeTruthy();

    const fsBtn = parsed.querySelector('button[data-wf-fullscreen-toggle="true"]');
    expect(fsBtn, 'expected Fullscreen stage toggle button').toBeTruthy();
    expect(fsBtn.style.minHeight).toBe('44px');

    // Mount WheelWallCrossSectionCanvas directly and verify clamped DPR <= 2.5 + setTransform + ResizeObserver
    const setTransform = vi.fn();
    const fakeCtx = new Proxy({ setTransform }, {
      get: (target, prop) => (prop in target ? target[prop] : vi.fn()),
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeCtx);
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
      const m = mountReact(React.createElement(window.__alloWheelAndFirePure.WheelWallCrossSectionCanvas, {
        React,
        wallThicknessCm: 0.7,
        heightCm: 16,
        moisture: 0.74,
        plasticity: 0.72,
        rpm: 65,
        radiusCm: 6,
        theme: 'dark',
      }));
      const cv = m.host.querySelector('canvas[data-wf-wall-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: origDpr });
      globalThis.ResizeObserver = OrigRO;
    }
  });
});

describe('Wave 6A — Clamped HiDPI DPR ([1, 2.5]) + ResizeObserver across AreaModel, Fractions, Money, UnitConvert', () => {
  it('Area Model adopts themeMode: native, AlloStemTheme, --allo-stem-* tokens, and clamped DPR + setTransform + ResizeObserver', () => {
    const src = readSource('stem_lab/stem_tool_areamodel.js');
    const cfg = loadTool('stem_lab/stem_tool_areamodel.js', 'areamodel');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('--allo-stem-surface');
    expect(src).not.toMatch(/cvEl\.width\s*=\s*W\s*\*\s*2/);
    expect(src).toContain('Math.min(2.5');
    expect(src).toContain('c2.setTransform(dpr, 0, 0, dpr, 0, 0)');
    expect(src).toContain('new ResizeObserver(');

    const darkHtml = renderTool('areamodel', { areamodel: {} }, { isDark: true, isContrast: false, theme: 'dark' });
    expect(darkHtml).toContain('data-areamodel-theme="dark"');
    expect(darkHtml).toContain('--allo-stem-surface');
  });

  it('Fractions replaces hardcoded W * 2 canvas sizing on both 2D canvases with clamped DPR [1, 2.5] + setTransform + ResizeObserver', () => {
    const src = readSource('stem_lab/stem_tool_fractions.js');
    expect(src).not.toMatch(/cv(?:El)?\.width\s*=\s*W\s*\*\s*2/);
    expect(src).toContain('syncEfHiDpi');
    expect(src).toContain('syncPrHiDpi');
    expect((src.match(/Math\.min\(2\.5/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((src.match(/new ResizeObserver\(/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(src).toContain('cv._prRO');
  });

  it('Money fixes 1x NO-DPR drawAlloBotAvatar and hardcoded W * 2 cashier/dollar canvases to clamped DPR [1, 2.5] + setTransform + ResizeObserver', () => {
    const src = readSource('stem_lab/stem_tool_money.js');
    expect(src).not.toMatch(/cvEl\.width\s*=\s*W\s*\*\s*2/);
    expect(src).not.toMatch(/_tw\s*=\s*W\s*\*\s*2/);
    expect(src).not.toContain('if (canvas.width !== W) canvas.width = W;');
    expect(src).toContain('_moneyClampedDpr');
    expect(src).toContain('Math.min(2.5');
    expect(src).toContain('canvas._crRO');
    expect(src).toContain('canvas._botRO');
    expect(src).toContain('cvEl._dbRO');
    expect((src.match(/new ResizeObserver\(/g) || []).length).toBeGreaterThanOrEqual(3);
  });

  it('UnitConvert replaces hardcoded W * 2 metric prefix canvas sizing with clamped DPR [1, 2.5] + setTransform + ResizeObserver', () => {
    const src = readSource('stem_lab/stem_tool_unitconvert.js');
    expect(src).not.toMatch(/cvEl\.width\s*=\s*W\s*\*\s*2/);
    expect(src).toContain('Math.min(2.5');
    expect(src).toContain('c2.setTransform(mpDpr, 0, 0, mpDpr, 0, 0)');
    expect(src).toContain('new ResizeObserver(resizeMetricPrefixCanvas)');
  });
});

describe('Wave 6A — Space Colony native theme tokens & ResizeObserver', () => {
  const src = readSource('stem_lab/stem_tool_spacecolony.js');

  it('registers with themeMode: native, adopts AlloStemTheme + --allo-stem-* tokens, and wires ResizeObserver on 2D + 3D canvases', () => {
    const cfg = loadTool('stem_lab/stem_tool_spacecolony.js', 'spaceColony');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('--allo-stem-surface');
    expect(src).toContain('allo-spacecolony-theme-css');
    expect(src).toContain('cv._scMapRO');
    expect((src.match(/new ResizeObserver\(/g) || []).length).toBeGreaterThanOrEqual(2);

    const darkHtml = renderTool('spaceColony', {}, { isDark: true, isContrast: false, theme: 'dark' });
    const lightHtml = renderTool('spaceColony', {}, { isDark: false, isContrast: false, theme: 'light' });
    const hcHtml = renderTool('spaceColony', {}, { isDark: false, isContrast: true, theme: 'contrast' });

    expect(darkHtml).toContain('data-spacecolony-theme="dark"');
    expect(lightHtml).toContain('data-spacecolony-theme="light"');
    expect(hcHtml).toContain('data-spacecolony-theme="contrast"');
    expect(darkHtml).toContain('--allo-stem-border');
  });
});

describe('Wave 6A — Astronomy PBR 3D horizon ridges & collapsible inspector drawers', () => {
  const src = readSource('stem_lab/stem_tool_astronomy.js');

  it('upgrades 3D horizon ridges to PBR MeshStandardMaterial with moonlight rim lighting, vertex normals, and ResizeObserver', () => {
    expect(src).toContain('function makeNightHorizonMat(');
    expect(src).toContain('function makeObsHorizonMat(');
    expect(src).toContain('new THREE.MeshStandardMaterial(');
    expect(src).toContain('new THREE.HemisphereLight(');
    expect(src).toContain('moonRimLight');
    expect(src).toContain('rg.computeVertexNormals()');
    expect(src).toContain('geometry.computeVertexNormals()');
    expect((src.match(/new ResizeObserver\(/g) || []).length).toBeGreaterThanOrEqual(2);
  });

  it('groups secondary observatory/ephemeris slider clusters into collapsible astro-inspector-drawer details with >= 44px summary targets', () => {
    loadTool('stem_lab/stem_tool_astronomy.js', 'astronomy');
    expect(src).toContain('.astro-inspector-drawer>summary{min-height:44px');

    const obsHtml = renderTool('astronomy', { astronomy: { tab: 'observatory', observingList: [], obsSettingsOpen: true } });
    const obsDoc = new DOMParser().parseFromString(obsHtml, 'text/html');
    const obsDrawers = [...obsDoc.querySelectorAll('details.astro-inspector-drawer')];
    expect(obsDrawers.length).toBeGreaterThanOrEqual(2);
    for (const d of obsDrawers) {
      const sum = d.querySelector(':scope > summary');
      expect(sum).toBeTruthy();
      expect(sum.style.minHeight).toBe('44px');
    }
    // Ephemeris drawer starts collapsed so the 3D sky dome stays unobstructed
    const ephDrawer = obsDoc.querySelector('details[data-astro-inspector-drawer="observatory-ephemeris"]');
    expect(ephDrawer).toBeTruthy();
    expect(ephDrawer.hasAttribute('open')).toBe(false);

    const skyHtml = renderTool('astronomy', { astronomy: { tab: 'skymap', observingList: [] } });
    const skyDoc = new DOMParser().parseFromString(skyHtml, 'text/html');
    const skyDrawer = skyDoc.querySelector('details[data-astro-inspector-drawer="skymap-ephemeris"]');
    expect(skyDrawer).toBeTruthy();
    expect(skyDrawer.hasAttribute('open')).toBe(false);
    expect(skyDrawer.querySelector(':scope > summary').style.minHeight).toBe('44px');

    const observeHtml = renderTool('astronomy', { astronomy: { tab: 'observe', observingList: [] } });
    const observeDoc = new DOMParser().parseFromString(observeHtml, 'text/html');
    expect(observeDoc.querySelector('details[data-astro-inspector-drawer="scope-optics-sliders"]')).toBeTruthy();
    const eyDrawer = observeDoc.querySelector('details[data-astro-inspector-drawer="eyepiece-sky-sliders"]');
    expect(eyDrawer).toBeTruthy();
    expect(eyDrawer.hasAttribute('open')).toBe(false);
  });
});
