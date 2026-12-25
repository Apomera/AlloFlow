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

function makeMockGraphAccess() {
  const state = { playingKey: null };
  const api = {
    describeGraph: vi.fn((samples, opts) => ({
      text: `Described ${(opts && opts.name) || 'series'} (${samples.length} pts).`,
      points: [],
    })),
    sonifyPlan: vi.fn((samples) => ({
      duration: 2.2,
      segments: [[{ t: 0, freq: 240 }, { t: 2.2, freq: 660 }]],
      cues: [],
      count: samples.length,
    })),
    playPlan: vi.fn((plan, opts) => {
      state.playingKey = (opts && opts.key) || 'k';
      return { key: state.playingKey, stop: () => { state.playingKey = null; } };
    }),
    isPlaying: vi.fn((k) => state.playingKey != null && (k == null || state.playingKey === k)),
    stop: vi.fn(() => { state.playingKey = null; }),
    announceNow: vi.fn((text, fn) => { if (typeof fn === 'function') fn(text); }),
  };
  return { api, state };
}

function withCanvasEnv(dprValue, fn, partialStub = false) {
  const setTransform = vi.fn();
  const fakeCtx = partialStub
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

function assert44pxButtons(host, selector) {
  const btns = [...host.querySelectorAll(selector)];
  expect(btns.length).toBeGreaterThanOrEqual(2);
  btns.forEach((b) => {
    expect(b.getAttribute('type')).toBe('button');
    expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloBakingSciencePure;
  delete window.__alloDnaPure;
  delete window.__alloEpidemicPure;
  delete window.__alloMicrobiologyPure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  document.documentElement.classList.remove('reduce-motion');
  document.body.classList.remove('reduce-motion');
  document.body.innerHTML = '';
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = prevAct;
  vi.restoreAllMocks();
});

describe('Wave 12 Bio-Health Polish — ARIA & i18n Gates', () => {
  const TARGETS = [
    ['stem_tool_bakingscience.js', 0],
    ['stem_tool_dna.js', 1],
    ['stem_tool_epidemic.js', 30],
    ['stem_tool_microbiology.js', 0],
  ];

  it.each(TARGETS)('%s meets ARIA-i18n baseline (<= %i)', (file, maxAllowed) => {
    const hits = ariaGate.scan(readSource(path.join('stem_lab', file)));
    const baseline = ariaBaseline[file] || 0;
    expect(hits.length).toBeLessThanOrEqual(Math.min(maxAllowed, baseline));
  });

  it('has zero unregistered __alloT keys across all 4 bio-health tools', () => {
    const rawUi = readSource('ui_strings.js');
    const ui = JSON.parse(rawUi.slice(rawUi.indexOf('{')).trim().replace(/;$/, ''));
    const stemReg = ui.stem || {};
    const keyRe = /__allo(?:[A-Z][A-Za-z0-9]*)?T\((['"])stem\.([A-Za-z0-9_]+)\.([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)\1(?=(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*(?:\r?\n|$))*[,\)])/g;
    function lookup(obj, dotted) {
      let cur = obj;
      for (const seg of dotted.split('.')) {
        if (cur === null || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, seg)) return undefined;
        cur = cur[seg];
      }
      return cur;
    }
    for (const [file] of TARGETS) {
      const src = readSource(path.join('stem_lab', file));
      const missing = [];
      for (let m = keyRe.exec(src); m; m = keyRe.exec(src)) {
        const reg = stemReg[m[2]] || {};
        if (lookup(reg, m[3]) === undefined) missing.push(`${m[2]}.${m[3]}`);
      }
      expect(missing, `${file} unregistered keys`).toEqual([]);
    }
  });
});

describe('Wave 12 Bio-Health Polish — GraphAccess, Pure Exports, 44px Controls & HiDPI/Stub Safety', () => {
  it('Baking Science exports describeWave12Graph, sets native themeMode, wires GraphAccess & clamps DPR [1, 2.5] safely', () => {
    const cfg = loadTool('stem_lab/stem_tool_bakingscience.js', 'bakingScience');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloBakingSciencePure;
    expect(api && typeof api.describeWave12Graph === 'function').toBe(true);
    expect(typeof api.simulateRadialBake).toBe('function');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    const described = api.describeWave12Graph({ ovenTempF: 400, bakeMinutes: 35 });
    expect(described.usedGraphAccess).toBe(true);
    expect(described.samples.length).toBeGreaterThan(10);
    expect(described.summary).toContain('Described');

    const radialBake = api.simulateRadialBake(375, 35);
    withCanvasEnv(4.0, ({ setTransform }) => {
      const m = mountReact(React.createElement(api.OvenRadialThermalCurveCanvas, {
        React, radialBake, unit: 'F', isDark: true, isContrast: false,
        cardSurfaceStyle: {}, themeInk: '#fff', themeMuted: '#cbd5e1',
      }));
      const cv = m.host.querySelector('canvas');
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(cv.getAttribute('aria-labelledby')).toBe('bk-radial-thermal-title');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      assert44pxButtons(m.host, '[data-bk-graph-access] button');

      React.act(() => { m.host.querySelector('[data-bk-graph-describe]').click(); });
      expect(m.host.querySelector('[data-bk-graph-description]').textContent).toContain('Described');
      React.act(() => { m.host.querySelector('[data-bk-graph-sonify]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalled();
      expect(ga.playPlan).toHaveBeenCalled();
    });

    withCanvasEnv(2, () => {
      expect(() => mountReact(React.createElement(api.OvenRadialThermalCurveCanvas, {
        React, radialBake, unit: 'F', isContrast: true,
        cardSurfaceStyle: {}, themeInk: '#ff0', themeMuted: '#ff0',
      }))).not.toThrow();
    }, true);
  });

  it('DNA Lab exports describeWave12Graph, preserves DnaLabPure exports, wires 44px GraphAccess bar & guards partial canvas stubs', () => {
    loadTool('stem_lab/stem_tool_dna.js', 'dnaLab');
    const api = window.__alloDnaPure;
    expect(api && typeof api.describeWave12Graph === 'function').toBe(true);
    expect(typeof api.complementDNA).toBe('function');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    const desc = api.describeWave12Graph({ sequence: 'ATGGCCTACGTTAGC', mode: 'helix' });
    expect(desc.usedGraphAccess).toBe(true);
    expect(desc.samples.length).toBe(15);
    expect(desc.summary).toContain('Described');

    const m = mountReact(React.createElement(api.DnaWave12GraphBar, {
      React, sequence: 'ATGGCCTACGTTAGC', mode: 'helix', isDark: false, isContrast: false,
    }));
    assert44pxButtons(m.host, '[data-dna-graph-access] button');
    React.act(() => { m.host.querySelector('[data-dna-graph-describe]').click(); });
    expect(m.host.querySelector('[data-dna-graph-description]').textContent).toContain('Described');
    React.act(() => { m.host.querySelector('[data-dna-graph-sonify]').click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    const html = renderTool('dnaLab', { dnaLab: { tab: 'build' } });
    expect(html).toContain('data-dna-graph-access="helix"');

    withCanvasEnv(3.5, () => {
      const dnaMount = mountReact(React.createElement(() => window.StemLab.renderTool('dnaLab', {
        React,
        t: (_k, f) => f,
        setStemLabTool: () => {},
        announceToSR: () => {},
        getXP: () => 0,
        awardXP: () => {},
        setToolSnapshots: () => {},
        addToast: () => {},
        gradeLevel: '8th Grade',
        toolData: { dnaLab: { tab: 'build' } },
        setToolData: () => {},
        reduceMotion: true,
      })));
      expect(dnaMount.host.querySelector('[data-dna-tool]')).toBeTruthy();
    }, true);
  });

  it('Epidemic Sim exports describeWave12Graph, preserves __EpidemicCore exports, wires 44px GraphAccess bar & clamps DPR safely', () => {
    loadTool('stem_lab/stem_tool_epidemic.js', 'epidemicSim');
    const api = window.__alloEpidemicPure;
    expect(api && typeof api.describeWave12Graph === 'function').toBe(true);
    expect(typeof api.solveSIR).toBe('function');
    expect(typeof api.epidemicPrefersReducedMotion).toBe('function');

    document.documentElement.classList.add('reduce-motion');
    expect(api.epidemicPrefersReducedMotion()).toBe(true);
    document.documentElement.classList.remove('reduce-motion');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    const desc = api.describeWave12Graph({ r0: 3.0, vaccRate: 10, infectPeriod: 10, simDays: 120 });
    expect(desc.usedGraphAccess).toBe(true);
    expect(desc.samples.length).toBeGreaterThan(10);
    expect(desc.summary).toContain('Described');

    const m = mountReact(React.createElement(api.EpidemicWave12GraphBar, {
      React, data: api.solveSIR({ r0: 2.5, vaccRate: 0, infectPeriod: 10, popSize: 1000000, simDays: 120, initialInfectedPct: 0.1 }),
      series: 'I', isDark: false, isContrast: false,
    }));
    assert44pxButtons(m.host, '[data-epi-graph-access] button');
    React.act(() => { m.host.querySelector('[data-epi-graph-describe]').click(); });
    expect(m.host.querySelector('[data-epi-graph-description]').textContent).toContain('Described');
    React.act(() => { m.host.querySelector('[data-epi-graph-sonify]').click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    const html = renderTool('epidemicSim', { epidemicSim: { tab: 'sir' } });
    expect(html).toContain('data-epi-graph-access="true"');

    withCanvasEnv(3.5, () => {
      expect(() => mountReact(React.createElement(() => window.StemLab.renderTool('epidemicSim', {
        React, toolData: { epidemicSim: { tab: 'sir', particleRunning: false } }, setToolData: () => {}, reduceMotion: true,
      })))).not.toThrow();
    }, true);
  });

  it('Microbiology Lab sets native themeMode, exports describeWave12Graph, wires 44px GraphAccess bar & guards microscope canvas stubs', () => {
    const cfg = loadTool('stem_lab/stem_tool_microbiology.js', 'microbiology');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloMicrobiologyPure;
    expect(api && typeof api.describeWave12Graph === 'function').toBe(true);
    expect(api.growth && typeof api.growth.simulateMonod4Phase === 'function').toBe(true);

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    const desc = api.describeWave12Graph({ tempC: 37, pH: 7, oxygen: 80 });
    expect(desc.usedGraphAccess).toBe(true);
    expect(desc.samples.length).toBeGreaterThan(20);
    expect(desc.summary).toContain('Described');

    const m = mountReact(React.createElement(api.MicrobiologyWave12GraphBar, {
      React, points: api.growth.simulateMonod4Phase(api.growth.normalizeConditions({}), { hours: 72 }).points,
      mode: 'monod', isDark: true, isContrast: false,
    }));
    assert44pxButtons(m.host, '[data-micro-graph-access] button');
    React.act(() => { m.host.querySelector('[data-micro-graph-describe]').click(); });
    expect(m.host.querySelector('[data-micro-graph-description]').textContent).toContain('Described');
    React.act(() => { m.host.querySelector('[data-micro-graph-sonify]').click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    const html = renderTool('microbiology', { microbiology: { tab: 'growthLab' } });
    expect(html).toContain('data-micro-graph-access="monod"');

    withCanvasEnv(3.8, ({ setTransform }) => {
      const scopeMount = mountReact(React.createElement(() => window.StemLab.renderTool('microbiology', {
        React, toolData: { microbiology: { tab: 'microscope' } }, setToolData: () => {}, reduceMotion: true,
      })));
      const cv = scopeMount.host.querySelector('canvas[data-micro-live-optics="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
    }, true);
  });
});
