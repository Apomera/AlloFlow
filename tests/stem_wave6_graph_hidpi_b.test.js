import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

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
    explorePoints: vi.fn((samples) => samples.map((p) => ({ x: p.x, y: p.y, kind: '', feature: p.label || '' }))),
    pointText: vi.fn((p) => `x = ${p.x}, y = ${p.y}`),
    stepIndex: vi.fn((pts, idx, key) => {
      if (key === 'ArrowRight') return { index: Math.min(pts.length - 1, idx + 1), handled: true };
      if (key === 'ArrowLeft') return { index: Math.max(0, idx - 1), handled: true };
      return { index: idx, handled: false };
    }),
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
      state.playingKey = opts && opts.key || 'k';
      state.calls.push(['playPlan', state.playingKey]);
      return { key: state.playingKey, stop: () => { state.playingKey = null; } };
    }),
    isPlaying: vi.fn((k) => state.playingKey != null && (k == null || state.playingKey === k)),
    stop: vi.fn(() => { state.playingKey = null; }),
    announceNow: vi.fn((text, fn) => { state.calls.push(['announceNow', text]); if (typeof fn === 'function') fn(text); }),
    speak: vi.fn((text) => { state.calls.push(['speak', text]); return true; }),
  };
  return { api, state };
}

let mountedRoot = null;
async function mountInteractive(toolId, initialToolData, extraCtx = {}) {
  document.body.innerHTML = '<div id="test-root"></div>';
  const container = document.getElementById('test-root');
  const announcements = [];
  let latestData = initialToolData || {};
  function Host() {
    const [toolData, setToolData] = React.useState(initialToolData || {});
    latestData = toolData;
    const ctx = makeCtx(Object.assign({
      toolData,
      setToolData,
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
  return { container, announcements, getToolData: () => latestData };
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloGraphAccess;
  delete window.__alloStemFsBind;
  delete window.__alloSpaceExplorerHiDpi;
  delete window.AlloStemTheme;
  delete window.DataStudioPure;
  document.body.innerHTML = '';
});

afterEach(async () => {
  if (mountedRoot) {
    await React.act(async () => { mountedRoot.unmount(); });
    mountedRoot = null;
  }
  vi.restoreAllMocks();
});

describe('Wave 6B — DataPlot & DataLab native theme, HiDPI/RO, Fullscreen & GraphAccess', () => {
  it('DataPlot adopts themeMode: native, AlloStemTheme/--allo-stem-* tokens, ResizeObserver, and Fullscreen stage bind (>= 44px)', async () => {
    const src = readSource('stem_lab/stem_tool_dataplot.js');
    expect(src).toContain("themeMode: 'native'");
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('--allo-stem-surface');
    expect(src).toContain('new ResizeObserver(');

    const fsBind = vi.fn();
    window.__alloStemFsBind = fsBind;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', ink: '#e2e8f0', muted: '#94a3b8', border: '#334155' }) };

    loadTool('stem_lab/stem_tool_dataplot.js', 'dataPlot');
    expect(window.StemLab._registry.dataPlot.themeMode).toBe('native');

    const { container } = await mountInteractive('dataPlot', {
      dataPlot: { points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }] },
    }, { isDark: true, theme: 'dark' });

    const stage = container.querySelector('[data-dataplot-stage]');
    expect(stage).toBeTruthy();
    expect(stage.getAttribute('data-allo-fs-stage')).toBe('true');
    const fsBtn = container.querySelector('button[data-dataplot-fs-btn="true"]');
    expect(fsBtn).toBeTruthy();
    expect(fsBtn.style.minHeight).toBe('44px');
    expect(fsBind).toHaveBeenCalledWith(fsBtn, stage);
  });

  it('DataLab adopts themeMode: native, clamped DPR [1, 2.5] + ResizeObserver Canvas2D, and wires __alloGraphAccess inside workbench without breaking launcher invariant', async () => {
    const src = readSource('stem_lab/stem_tool_datalab.js');
    expect(src).toContain("themeMode: 'native'");
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('--allo-stem-');
    expect(src).toContain('Math.max(1, Math.min(2.5');
    expect(src).toContain('new ResizeObserver(');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    loadTool('stem_lab/stem_tool_datalab.js', 'dataLab');
    expect(window.StemLab._registry.dataLab.themeMode).toBe('native');

    // Pure clamped HiDPI helper contract
    const hidpi = window.StemLab.dataLab._hidpi;
    expect(hidpi.clampDpr(0)).toBe(1);
    expect(hidpi.clampDpr(1.5)).toBe(1.5);
    expect(hidpi.clampDpr(4)).toBe(2.5);
    const setTransform = vi.fn();
    const fakeCanvas = { width: 0, height: 0, setAttribute: vi.fn(), getContext: () => ({ setTransform }) };
    const m = hidpi.syncCanvasHiDpi(fakeCanvas, 300, 100, 3.2);
    expect(m.dpr).toBe(2.5);
    expect(fakeCanvas.width).toBe(750);
    expect(fakeCanvas.height).toBe(250);
    expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);

    // Launcher initially keeps 0 canvas/svg elements (dataLab_engage invariant)
    const { container } = await mountInteractive('dataLab', { _dataLab: {} }, { isDark: true, theme: 'dark' });
    expect(container.querySelectorAll('svg, canvas').length).toBe(0);

    // Expanding workbench mounts HiDPI Canvas2D + GraphAccess controls
    const toggle = container.querySelector('[data-datalab-workbench-toggle="true"]');
    expect(toggle).toBeTruthy();
    await React.act(async () => { toggle.click(); });

    const hiCanvas = container.querySelector('canvas[data-datalab-hidpi-canvas="true"]');
    expect(hiCanvas).toBeTruthy();
    expect(Number(hiCanvas.getAttribute('data-datalab-dpr'))).toBeLessThanOrEqual(2.5);

    const descBtn = container.querySelector('button[data-datalab-ga-describe="true"]');
    const sonifyBtn = container.querySelector('button[data-datalab-ga-sonify="true"]');
    const stepBtn = container.querySelector('button[data-datalab-ga-step="true"]');
    expect(descBtn.style.minHeight).toBe('44px');
    expect(sonifyBtn.style.minHeight).toBe('44px');
    expect(stepBtn.style.minHeight).toBe('44px');

    await React.act(async () => { descBtn.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.announceNow).toHaveBeenCalled();
    expect(container.querySelector('[data-datalab-ga-summary="true"]')).toBeTruthy();

    await React.act(async () => { sonifyBtn.click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    await React.act(async () => {
      stepBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(ga.stepperKeyDown).toHaveBeenCalled();
  });
});

describe('Wave 6B — DataStudio direct Anscombe & Scatter point-dragging', () => {
  it('preserves #allo-datastudio-mob200-css and swings r, R², and OLS slope live on drag & keyboard nudges', async () => {
    const src = readSource('stem_lab/stem_tool_datastudio.js');
    expect(src).toContain("id='allo-datastudio-mob200-css'");

    loadTool('stem_lab/stem_tool_datastudio.js', 'dataStudio');
    const eng = window.DataStudioPure;
    expect(typeof eng.dragPointUpdate).toBe('function');

    // Pure engine verification on Anscombe III (index 2 is the high outlier at x=13, y=12.74)
    const q3 = eng.ANSCOMBE_QUARTET[2];
    const baseStats = eng.computeBivariateStats(q3.points);
    expect(baseStats.pearsonR).toBeCloseTo(0.816, 2);
    const dragged = eng.dragPointUpdate(q3.points, q3.highlightIndex, 13, 8.81, { xMin: 2, xMax: 20, yMin: 2, yMax: 14 });
    expect(dragged.stats.pearsonR).toBeGreaterThan(0.99);
    expect(dragged.stats.rSquared).toBeGreaterThan(0.98);
    expect(dragged.stats.slope).not.toBeCloseTo(baseStats.slope, 2);

    // Live interactive Anscombe UI mount + keyboard/button nudge swings live readout
    const { container } = await mountInteractive('dataStudio', {
      _dataStudio: { workspaceTab: 'literacy', literacyLab: 'anscombe', anscombeIdx: 2, anscombeShowAll: false },
    });
    const svg = container.querySelector('svg[data-anscombe-interactive="true"]');
    expect(svg).toBeTruthy();
    const draggableDots = container.querySelectorAll('[data-anscombe-draggable="true"]');
    expect(draggableDots.length).toBe(q3.points.length);

    const liveBox = container.querySelector('[data-anscombe-live-stats="true"]');
    const beforeText = liveBox.textContent;
    const nudgeDown = container.querySelector('button[data-anscombe-nudge="y-"]');
    expect(nudgeDown).toBeTruthy();
    expect(nudgeDown.style.minHeight).toBe('44px');
    await React.act(async () => { nudgeDown.click(); });
    await React.act(async () => { nudgeDown.click(); });

    const afterText = container.querySelector('[data-anscombe-live-stats="true"]').textContent;
    expect(afterText).not.toBe(beforeText);
    const resetBtn = container.querySelector('button[data-anscombe-reset="true"]');
    expect(resetBtn).toBeTruthy();
    expect(resetBtn.style.minHeight).toBe('44px');

    // Live main Chart Builder Scatter interactive drag handles
    const sc = await mountInteractive('dataStudio', {
      _dataStudio: {
        workspaceTab: 'chart',
        chartType: 'scatter',
        showTrendline: true,
        dataRows: [{ label: 'A', x: 1, value: 2 }, { label: 'B', x: 2, value: 4 }, { label: 'C', x: 3, value: 6 }],
      },
    });
    expect(sc.container.querySelector('svg[data-scatter-interactive="true"]')).toBeTruthy();
    const firstDot = sc.container.querySelector('[data-scatter-draggable="true"][data-scatter-point-idx="0"]');
    expect(firstDot).toBeTruthy();
    await React.act(async () => {
      firstDot.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    });
    expect(sc.getToolData()._dataStudio.dataRows[0].value).toBeGreaterThan(2);
  });
});

describe('Wave 6B — HiDPI, ResizeObserver, Idle-rAF & Fullscreen (AppLab, ZoomGallery, MachineLab, Oratory, SpaceExplorer)', () => {
  it('AppLab removes hardcoded W*2, clamps DPR [1, 2.5], wires RO + IO + visibilitychange pause, and renders >= 44px Live-App Fullscreen toggle', async () => {
    const src = readSource('stem_lab/stem_tool_applab.js');
    expect(src).not.toContain('var tw = W * 2, th = H * 2;');
    expect(src).toContain('Math.max(1, Math.min(2.5');
    expect(src).toContain('c2.setTransform(dpr, 0, 0, dpr, 0, 0)');
    expect(src).toContain('new ResizeObserver(');
    expect(src).toContain('new IntersectionObserver(');
    expect(src).toContain("document.addEventListener('visibilitychange'");
    expect(src).toContain('data-applab-live-fs-toggle');

    loadTool('stem_lab/stem_tool_applab.js', 'appLab');
    localStorage.setItem('alloAppLabDraft', JSON.stringify({ html: '<!doctype html><html><body><h1>Demo</h1></body></html>', prompt: 'Demo app' }));
    try {
      const html = renderTool('appLab', { appLab: {} });
      const host = document.createElement('div');
      host.innerHTML = html;
      const liveFsBtn = host.querySelector('button[data-applab-live-fs-toggle="true"]');
      expect(liveFsBtn).toBeTruthy();
      expect(liveFsBtn.style.minHeight).toBe('44px');
      const toolbarFsBtn = host.querySelector('button[data-applab-preview-fs-btn="true"]');
      expect(toolbarFsBtn).toBeTruthy();
      expect(toolbarFsBtn.style.minHeight).toBe('44px');
    } finally {
      localStorage.removeItem('alloAppLabDraft');
    }
  });

  it('ZoomGallery wires clamped DPR [1, 2.5], setTransform, and ResizeObserver with clean unmount disconnect', () => {
    const src = readSource('stem_lab/stem_tool_zoomgallery.js');
    expect(src).toContain('function clampZoomDpr(');
    expect(src).toContain('Math.max(1, Math.min(2.5');
    expect(src).toContain('c2d.setTransform(dpr, 0, 0, dpr, 0, 0)');
    expect(src).toContain('new ResizeObserver(');
    expect(src).toContain('ro.disconnect()');
  });

  it('MachineLab exports clamped DPR [1, 2.5] + ResizeObserver HiDPI canvas helpers while preserving physics contracts', () => {
    const src = readSource('stem_lab/stem_tool_machinelab.js');
    expect(src).toContain('function clampMachineDpr(');
    expect(src).toContain('c2.setTransform(dpr, 0, 0, dpr, 0, 0)');
    expect(src).toContain('new ResizeObserver(');
    expect(src).toContain('data-machinelab-hidpi-canvas');

    loadTool('stem_lab/stem_tool_machinelab.js', 'machineLab');
    const tool = window.StemLab._registry.machineLab;
    expect(tool._hidpi.clampDpr(3.5)).toBe(2.5);
    expect(tool._hidpi.clampDpr(0.5)).toBe(1);
    const setTransform = vi.fn();
    const fakeCv = { width: 0, height: 0, setAttribute: vi.fn(), getContext: () => ({ setTransform }) };
    const m = tool._hidpi.syncCanvasHiDpi(fakeCv, 340, 54, 3);
    expect(m.dpr).toBe(2.5);
    expect(fakeCv.width).toBe(850);
    expect(fakeCv.height).toBe(135);
    expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
    // Physics contract preserved
    expect(tool._math.leverMA(4, 2)).toBe(2);
  });

  it('Oratory & SpaceExplorer wire ResizeObserver cleanly with unmount disconnect and clamped DPR', () => {
    const oratorySrc = readSource('stem_lab/stem_tool_oratory.js');
    expect(oratorySrc).toContain('new ResizeObserver(');
    expect(oratorySrc).toContain('ro.disconnect()');
    expect(oratorySrc).toContain('canvasResizeTick');

    const spaceSrc = readSource('stem_lab/stem_tool_spaceexplorer.js');
    expect(spaceSrc).not.toContain('cvEl.width = W * 2; cvEl.height = H * 2;');
    expect(spaceSrc).not.toContain('var _tw = W * 2, _th = H * 2;');
    expect(spaceSrc).not.toContain('var _tw2 = W2 * 2, _th2 = H2 * 2;');
    expect(spaceSrc).toContain('function seClampDpr(');
    expect(spaceSrc).toContain('new ResizeObserver(');

    loadTool('stem_lab/stem_tool_spaceexplorer.js', 'spaceExplorer');
    expect(window.__alloSpaceExplorerHiDpi.clampDpr(4)).toBe(2.5);
    expect(window.__alloSpaceExplorerHiDpi.clampDpr(0)).toBe(1);
    const setTransform = vi.fn();
    const fakeCv = { width: 0, height: 0, setAttribute: vi.fn(), getContext: () => ({ setTransform }) };
    const m = window.__alloSpaceExplorerHiDpi.syncCanvasHiDpi(fakeCv, 400, 120, 3);
    expect(m.dpr).toBe(2.5);
    expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
  });
});

describe('Wave 6B — StemGraphAccess Parity Expansion across 5 Quantitative Tools', () => {
  it('Probability Lab wires __alloGraphAccess for empirical vs theoretical bars (>= 44px)', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    loadTool('stem_lab/stem_tool_probability.js', 'probability');

    const { container } = await mountInteractive('probability', {
      probability: { mode: 'coin', results: ['H', 'T', 'H', 'H', 'T'] },
    });
    expect(container.querySelector('[data-probability-graph-access="true"]')).toBeTruthy();
    const empBtn = container.querySelector('button[data-prob-ga-sonify="empirical"]');
    const theoBtn = container.querySelector('button[data-prob-ga-sonify="theoretical"]');
    const descBtn = container.querySelector('button[data-prob-ga-describe="true"]');
    const stepBtn = container.querySelector('button[data-prob-ga-step="true"]');
    for (const b of [empBtn, theoBtn, descBtn, stepBtn]) {
      expect(b).toBeTruthy();
      expect(b.style.minHeight).toBe('44px');
    }
    await React.act(async () => { descBtn.click(); empBtn.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();
  });

  it('Inequality Explorer wires __alloGraphAccess for 1D number-line and 2D half-plane/feasible region (>= 44px)', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    loadTool('stem_lab/stem_tool_inequality.js', 'inequality');

    const m1 = await mountInteractive('inequality', { inequality: { expr: 'x > 2', graphMode: '1d' } });
    expect(m1.container.querySelector('[data-inequality-graph-access="1d"]')).toBeTruthy();
    const btn1 = m1.container.querySelector('button[data-ineq-ga-sonify="1d"]');
    expect(btn1.style.minHeight).toBe('44px');
    await React.act(async () => { btn1.click(); });
    expect(ga.playPlan).toHaveBeenCalled();

    const m2 = await mountInteractive('inequality', { inequality: { expr: 'y >= 2x - 1', graphMode: '2d' } });
    expect(m2.container.querySelector('[data-inequality-graph-access="2d"]')).toBeTruthy();
    const btn2 = m2.container.querySelector('button[data-ineq-ga-describe="2d"]');
    expect(btn2.style.minHeight).toBe('44px');
    await React.act(async () => { btn2.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
  });

  it('Lumen wires ResizeObserver on chart stage and __alloGraphAccess on primary reactive series (>= 44px)', async () => {
    const src = readSource('stem_lab/stem_tool_lumen.js');
    expect(src).toContain('new ResizeObserver(');
    expect(src).toContain('ro.disconnect()');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    loadTool('stem_lab/stem_tool_lumen.js', 'lumen');

    const { container } = await mountInteractive('lumen', {
      lumen: {
        mode: 'data',
        variable: 'Plant height',
        unit: 'cm',
        observations: [
          { id: '1', x: 1, y: 4 },
          { id: '2', x: 2, y: 7 },
          { id: '3', x: 3, y: 11 },
          { id: '4', x: 4, y: 14 },
        ],
      },
    });
    expect(container.querySelector('[data-lumen-chart-stage="true"]')).toBeTruthy();
    expect(container.querySelector('[data-lumen-graph-access="true"]')).toBeTruthy();
    const sonifyBtn = container.querySelector('button[data-lumen-ga-sonify="true"]');
    const descBtn = container.querySelector('button[data-lumen-ga-describe="true"]');
    const stepBtn = container.querySelector('button[data-lumen-ga-step="true"]');
    for (const b of [sonifyBtn, descBtn, stepBtn]) {
      expect(b).toBeTruthy();
      expect(b.style.minHeight).toBe('44px');
    }
    await React.act(async () => { descBtn.click(); sonifyBtn.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();
  });

  it('AlgebraCAS renders LHS vs RHS curve preview + __alloGraphAccess while preserving Wave 1 offline CAS engine', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    loadTool('stem_lab/stem_tool_algebracas.js', 'algebraCAS');

    // Wave 1 offline CAS engine preserved
    const cas = window.StemLab._registry.algebraCAS._engine;
    expect(cas.solveLinear('2x + 5 = 13').answer).toBe('4');

    const { container } = await mountInteractive('algebraCAS', {
      algebraCAS: { tab: 'solve', mode: 'solve', expression: '2x + 5 = 13' },
    });
    expect(container.querySelector('[data-algebracas-graph-access="true"]')).toBeTruthy();
    expect(container.querySelector('svg[data-algebracas-preview-svg="true"]')).toBeTruthy();
    const lhsBtn = container.querySelector('button[data-cas-ga-sonify="lhs"]');
    const rhsBtn = container.querySelector('button[data-cas-ga-sonify="rhs"]');
    const descBtn = container.querySelector('button[data-cas-ga-describe="true"]');
    const stepBtn = container.querySelector('button[data-cas-ga-step="true"]');
    for (const b of [lhsBtn, rhsBtn, descBtn, stepBtn]) {
      expect(b).toBeTruthy();
      expect(b.style.minHeight).toBe('44px');
    }
    await React.act(async () => { descBtn.click(); lhsBtn.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();
  });

  it('ClimateExplorer wires __alloGraphAccess to Keeling Curve AND 2-Box RK4 transient warming trajectory while preserving Wave 2 ODE', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    loadTool('stem_lab/stem_tool_climateExplorer.js', 'climateExplorer');

    // Wave 2 2-box ODE preserved
    const twoBox = window.__ClimateExplorerPure.simulateTwoBoxOcean({ years: 100 });
    expect(twoBox.series.length).toBeGreaterThan(20);
    expect(twoBox.finalTs).toBeGreaterThan(0);

    // Keeling tab GraphAccess
    const mk = await mountInteractive('climateExplorer', { climateExplorer: { tab: 'keeling' } });
    expect(mk.container.querySelector('[data-climate-graph-access="keeling"]')).toBeTruthy();
    const kcCo2Btn = mk.container.querySelector('button[data-climate-ga-sonify="keeling-primary"]');
    const kcDescBtn = mk.container.querySelector('button[data-climate-ga-describe="keeling"]');
    expect(kcCo2Btn.style.minHeight).toBe('44px');
    expect(kcDescBtn.style.minHeight).toBe('44px');
    await React.act(async () => { kcDescBtn.click(); kcCo2Btn.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    // Tipping / 2-Box Ocean tab GraphAccess
    const mt = await mountInteractive('climateExplorer', { climateExplorer: { tab: 'tipping' } });
    expect(mt.container.querySelector('[data-climate-graph-access="twobox"]')).toBeTruthy();
    const tbBtn = mt.container.querySelector('button[data-climate-ga-sonify="twobox-primary"]');
    const tbStep = mt.container.querySelector('button[data-climate-ga-step="twobox"]');
    expect(tbBtn.style.minHeight).toBe('44px');
    expect(tbStep.style.minHeight).toBe('44px');
    await React.act(async () => { tbBtn.click(); });
    expect(ga.playPlan).toHaveBeenCalled();
  });
});
