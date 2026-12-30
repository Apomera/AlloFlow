import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(rootDir, relPath), 'utf8');

function makeMockGraphAccess() {
  const state = { playingKey: null, calls: [] };
  const api = {
    describeGraph: vi.fn((samples, opts) => {
      state.calls.push(['describeGraph', samples.length, opts && opts.name]);
      return { text: `Summary of ${(opts && opts.name) || 'series'} (${samples.length} pts).`, points: [] };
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

function stubResizeObserver() {
  const observed = [];
  const disconnected = [];
  class MockResizeObserver {
    constructor(cb) { this.cb = cb; }
    observe(el) { observed.push(el); }
    disconnect() { disconnected.push(true); }
  }
  const origRO = window.ResizeObserver;
  const origGlobalRO = globalThis.ResizeObserver;
  window.ResizeObserver = MockResizeObserver;
  globalThis.ResizeObserver = MockResizeObserver;
  return {
    observed,
    disconnected,
    restore() {
      window.ResizeObserver = origRO;
      globalThis.ResizeObserver = origGlobalRO;
    },
  };
}

let roStub = null;
const origDprDesc = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');

beforeEach(() => {
  resetStemLab();
  delete window.__alloRatiosPure;
  delete window.__alloAreaPerimPure;
  delete window.__alloAnglesPure;
  delete window.__alloTimeSchedulePure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  document.body.innerHTML = '';
  roStub = stubResizeObserver();
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 4 });
});

afterEach(async () => {
  if (mountedRoot) {
    await React.act(async () => { mountedRoot.unmount(); });
    mountedRoot = null;
  }
  if (roStub) { roStub.restore(); roStub = null; }
  if (origDprDesc) Object.defineProperty(window, 'devicePixelRatio', origDprDesc);
  else delete window.devicePixelRatio;
  vi.restoreAllMocks();
});

describe('Wave 8 — Ratios: Pure GCD/Tape Partition, Additive Trap Diagnosis & Linked Canvas', () => {
  it('computes GCD-reduced ratio, unit rate, part-to-whole fractions, tape partition ak+bk=T, and y=kx ray points', () => {
    loadTool('stem_lab/stem_tool_ratios.js', 'ratioLab');
    const pure = window.__alloRatiosPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeRatioEquivalents).toBe('function');
    expect(typeof pure.checkProportionality).toBe('function');

    const res = pure.computeRatioEquivalents({ a: 6, b: 9, scaleFactors: [1, 2, 3, 5], targetTotal: 45 });
    expect(res.gcd).toBe(3);
    expect(res.reducedA).toBe(2);
    expect(res.reducedB).toBe(3);
    expect(res.reducedLabel).toBe('2:3');
    expect(res.unitRate).toBeCloseTo(1.5, 6);
    expect(res.partToWholeA).toBeCloseTo(0.4, 6);
    expect(res.partToWholeB).toBeCloseTo(0.6, 6);
    expect(res.partToWholeFractions.a).toMatchObject({ num: 2, den: 5, percent: 40 });
    expect(res.partToWholeFractions.b).toMatchObject({ num: 3, den: 5, percent: 60 });
    expect(res.tapePartition).toMatchObject({
      targetTotal: 45, k: 3, partA: 18, partB: 27, sumCheck: 45,
      reducedBlocksA: 2, reducedBlocksB: 3, valuePerReducedBlock: 9,
    });
    expect(res.rayPoints[0]).toMatchObject({ x: 0, y: 0 });
    expect(res.rayPoints.slice(1).every((pt) => Math.abs(pt.y / pt.x - 1.5) < 1e-9)).toBe(true);

    // Decimal ratio reduces cleanly too
    const dec = pure.computeRatioEquivalents({ a: 1.5, b: 2.5, targetTotal: 40 });
    expect(dec.reducedLabel).toBe('3:5');
    expect(dec.tapePartition.partA).toBeCloseTo(15, 6);
    expect(dec.tapePartition.partB).toBeCloseTo(25, 6);
  });

  it('distinguishes constant-ratio proportionality from additive y = x + c misconceptions and non-origin shifts', () => {
    loadTool('stem_lab/stem_tool_ratios.js', 'ratioLab');
    const { checkProportionality } = window.__alloRatiosPure;

    const prop = checkProportionality([[0, 0], [2, 5], [4, 10], [6, 15]]);
    expect(prop.isProportional).toBe(true);
    expect(prop.constantOfProportionality).toBeCloseTo(2.5, 6);
    expect(prop.isAdditiveMisconception).toBe(false);
    expect(prop.pattern).toBe('proportional');

    const additive = checkProportionality([{ x: 2, y: 5 }, { x: 4, y: 7 }, { x: 6, y: 9 }]);
    expect(additive.isProportional).toBe(false);
    expect(additive.isAdditiveMisconception).toBe(true);
    expect(additive.additiveConstant).toBe(3);
    expect(additive.pattern).toBe('additive');
    expect(additive.passesThroughOrigin).toBe(false);
    expect(additive.diagnosis).toMatch(/Additive/i);

    const affine = checkProportionality([{ x: 1, y: 5 }, { x: 2, y: 7 }, { x: 3, y: 9 }]);
    expect(affine.isProportional).toBe(false);
    expect(affine.isAdditiveMisconception).toBe(false);
    expect(affine.pattern).toBe('linear-nonzero-intercept');
    expect(affine.intercept).toBe(3);

    const originFail = checkProportionality([[0, 4], [2, 6]]);
    expect(originFail.isProportional).toBe(false);
    expect(originFail.passesThroughOrigin).toBe(false);
  });

  it('mounts HiDPI RatiosProportionalCanvas with DPR clamp <= 2.5, ResizeObserver, 44px controls, themeMode native, and __alloGraphAccess', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', surface: '#0f172a', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    loadTool('stem_lab/stem_tool_ratios.js', 'ratioLab');
    expect(window.StemLab._registry.ratioLab.themeMode).toBe('native');

    const { container } = await mountInteractive('ratioLab', { _ratioLab: {} }, { isDark: true });
    const canvas = container.querySelector('canvas[data-ratios-prop-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-ratios-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const section = container.querySelector('[data-ratios-prop-visualizer="true"]');
    const btns = Array.from(section.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(4);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    const descBtn = section.querySelector('button[data-ratios-ga-describe="true"]');
    const sonBtn = section.querySelector('button[data-ratios-ga-sonify="true"]');
    const stepBtn = section.querySelector('button[data-ratios-ga-step="true"]');
    const trapBtn = section.querySelector('button[data-ratios-additive-toggle="true"]');

    await React.act(async () => { descBtn.click(); });
    expect(ga.describeGraph).toHaveBeenCalled();
    expect(ga.announceNow).toHaveBeenCalled();

    await React.act(async () => { sonBtn.click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    await React.act(async () => {
      stepBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(ga.stepperKeyDown).toHaveBeenCalled();

    expect(trapBtn.getAttribute('aria-pressed')).toBe('false');
    await React.act(async () => { trapBtn.click(); });
    expect(trapBtn.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('Wave 8 — Area & Perimeter: Isoperimetric Square Max, Composite L-Shape Boundary & Parabola Canvas', () => {
  it('proves A(w) = w(P/2 - w) peaks uniquely at the square w = h = P/4', () => {
    loadTool('stem_lab/stem_tool_areaperimeter.js', 'areaPerimeter');
    const pure = window.__alloAreaPerimPure;
    expect(pure).toBeTruthy();

    const p24 = pure.analyzeFixedPerimeterRectangles(24);
    expect(p24.integerRectangles).toHaveLength(11);
    expect(p24.integerRectangles.every((r) => r.perimeter === 24)).toBe(true);
    expect(p24.optimalSquare).toMatchObject({ width: 6, height: 6, area: 36, perimeter: 24, isInteger: true });
    expect(p24.maxIntegerRectangle).toMatchObject({ width: 6, height: 6, area: 36, isSquare: true });
    for (const r of p24.integerRectangles) {
      if (!r.isSquare) expect(r.area).toBeLessThan(36);
    }

    const p18 = pure.analyzeFixedPerimeterRectangles(18);
    expect(p18.optimalSquare).toMatchObject({ width: 4.5, height: 4.5, area: 20.25, isInteger: false });
    expect(p18.maxIntegerRectangle.area).toBe(20);
    expect(p18.continuousCurve.some((pt) => pt.isPeak && pt.width === 4.5 && pt.area === 20.25)).toBe(true);
  });

  it('computes exact unit-grid union area & boundary perimeter proving corner notches preserve perimeter while reducing area', () => {
    loadTool('stem_lab/stem_tool_areaperimeter.js', 'areaPerimeter');
    const { computeCompositeShapeMetrics } = window.__alloAreaPerimPure;

    // 6x5 bounding box (area 30, perimeter 22) minus a 3x3 corner notch -> L-shape area 21, perimeter STILL 22!
    const lShape = computeCompositeShapeMetrics([
      { x: 0, y: 0, w: 6, h: 2 },
      { x: 0, y: 2, w: 3, h: 3 },
    ]);
    expect(lShape.unionArea).toBe(21);
    expect(lShape.boundingBox).toMatchObject({ width: 6, height: 5, area: 30, perimeter: 22 });
    expect(lShape.notchAreaRemoved).toBe(9);
    expect(lShape.boundaryPerimeter).toBe(22);
    expect(lShape.perimeterPreserved).toBe(true);
    expect(lShape.perimeterDifference).toBe(0);

    // Overlapping rectangles deduplicate union area cleanly
    const overlap = computeCompositeShapeMetrics([
      { x: 0, y: 0, w: 4, h: 3 },
      { x: 2, y: 0, w: 4, h: 3 },
    ]);
    expect(overlap.unionArea).toBe(18);
    expect(overlap.boundaryPerimeter).toBe(18);

    // U-notch (inward pocket in middle of edge) increases perimeter by 2 * notch depth
    const uShape = computeCompositeShapeMetrics([
      { x: 0, y: 0, w: 5, h: 2 },
      { x: 0, y: 2, w: 2, h: 2 },
      { x: 3, y: 2, w: 2, h: 2 },
    ]);
    expect(uShape.unionArea).toBe(18);
    expect(uShape.boundingBox.perimeter).toBe(18);
    expect(uShape.boundaryPerimeter).toBe(22);
    expect(uShape.perimeterPreserved).toBe(false);
    expect(uShape.perimeterDifference).toBe(4);
  });

  it('mounts HiDPI AreaPerimeterOptimizeCanvas with clamped DPR, ResizeObserver, 44px buttons, themeMode native, and __alloGraphAccess', async () => {
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', surface: '#0f172a', card: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    loadTool('stem_lab/stem_tool_areaperimeter.js', 'areaPerimeter');
    expect(window.StemLab._registry.areaPerimeter.themeMode).toBe('native');

    const { container } = await mountInteractive('areaPerimeter', { _areaPerimeter: { mode: 'explore' } }, { isDark: true });
    const canvas = container.querySelector('canvas[data-ap-opt-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-ap-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const section = container.querySelector('[data-ap-opt-visualizer="true"]');
    const btns = Array.from(section.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(7);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    await React.act(async () => { section.querySelector('button[data-ap-ga-describe="true"]').click(); });
    expect(ga.describeGraph).toHaveBeenCalled();

    await React.act(async () => { section.querySelector('button[data-ap-ga-sonify="true"]').click(); });
    expect(ga.sonifyPlan).toHaveBeenCalled();
    expect(ga.playPlan).toHaveBeenCalled();

    await React.act(async () => {
      section.querySelector('button[data-ap-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(ga.stepperKeyDown).toHaveBeenCalled();

    const modeBtn = section.querySelector('button[data-ap-opt-mode-toggle="true"]');
    expect(modeBtn.getAttribute('aria-pressed')).toBe('false');
    await React.act(async () => { modeBtn.click(); });
    expect(modeBtn.getAttribute('aria-pressed')).toBe('true');
    expect(section.textContent).toContain('perimeter preserved at 22');
  });
});

describe('Wave 8 — Angles: Parallel-Transversal 8-Angle Proofs, Polygon Triangulation & HiDPI Canvas', () => {
  it('computes all 8 transversal angles and verifies vertical, corresponding, alternate interior/exterior, and consecutive-interior identities', () => {
    loadTool('stem_lab/stem_tool_angles.js', 'protractor');
    const pure = window.__alloAnglesPure;
    expect(pure).toBeTruthy();

    const t55 = pure.computeTransversalAngles(55);
    expect(t55.acuteDeg).toBe(55);
    expect(t55.obtuseDeg).toBe(125);
    expect(t55.angles).toEqual({ 1: 125, 2: 55, 3: 125, 4: 55, 5: 125, 6: 55, 7: 125, 8: 55 });

    for (const [a, b] of t55.pairs.vertical) expect(t55.angles[a]).toBe(t55.angles[b]);
    for (const [a, b] of t55.pairs.corresponding) expect(t55.angles[a]).toBe(t55.angles[b]);
    for (const [a, b] of t55.pairs.alternateInterior) expect(t55.angles[a]).toBe(t55.angles[b]);
    for (const [a, b] of t55.pairs.alternateExterior) expect(t55.angles[a]).toBe(t55.angles[b]);
    for (const [a, b] of t55.pairs.consecutiveInterior) expect(t55.angles[a] + t55.angles[b]).toBe(180);
    for (const [a, b] of t55.pairs.linearPairs) expect(t55.angles[a] + t55.angles[b]).toBe(180);

    const t90 = pure.computeTransversalAngles(90);
    expect(t90.isRight).toBe(true);
    expect(Object.values(t90.angles).every((deg) => deg === 90)).toBe(true);
  });

  it('computes exact polygon interior sum (n-2)*180, triangulation count n-2, and regular interior/exterior angles', () => {
    loadTool('stem_lab/stem_tool_angles.js', 'protractor');
    const { computePolygonAngleSum } = window.__alloAnglesPure;

    for (let n = 3; n <= 12; n++) {
      const p = computePolygonAngleSum(n);
      expect(p.sides).toBe(n);
      expect(p.triangleCount).toBe(n - 2);
      expect(p.triangles).toHaveLength(n - 2);
      expect(p.interiorSumDeg).toBe((n - 2) * 180);
      expect(p.exteriorSumDeg).toBe(360);
      expect(p.regularInteriorDeg).toBeCloseTo(((n - 2) * 180) / n, 6);
      expect(p.regularExteriorDeg).toBeCloseTo(360 / n, 6);
      expect(p.interiorPlusExteriorDeg).toBeCloseTo(180, 6);
    }
    expect(computePolygonAngleSum(6).name).toBe('Hexagon');
    expect(computePolygonAngleSum(8).regularInteriorDeg).toBe(135);
  });

  it('mounts HiDPI AnglesTheoremCanvas with 44px controls, ResizeObserver, clamped DPR, and themeMode native', async () => {
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };
    loadTool('stem_lab/stem_tool_angles.js', 'protractor');
    expect(window.StemLab._registry.protractor.themeMode).toBe('native');

    const { container } = await mountInteractive('protractor', { protractor: {} }, { isDark: true });
    const rootEl = container.querySelector('[data-angles-root="true"]');
    expect(rootEl.getAttribute('data-angles-theme')).toBe('dark');

    const canvas = container.querySelector('canvas[data-angles-theorem-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-angles-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const lab = container.querySelector('[data-angles-theorem-lab="true"]');
    const btns = Array.from(lab.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(10);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    await React.act(async () => { lab.querySelector('button[data-angles-pair-mode="consecutiveInterior"]').click(); });
    expect(lab.textContent).toContain('co-interior');
    expect(lab.textContent).toContain('= 180°');

    await React.act(async () => { lab.querySelector('button[data-angles-poly-inc="true"]').click(); });
    expect(lab.textContent).toContain('Heptagon');
    expect(lab.textContent).toContain('900°');
  });
});

describe('Wave 8 — Time & Schedule: Midnight-Crossing Jumps, Schedule Conflicts & Linked Clock/Timeline Canvas', () => {
  it('decomposes same-day and midnight-crossing intervals into mountain/hill/rock jumps summing to exact totalMinutes', () => {
    loadTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule');
    const pure = window.__alloTimeSchedulePure;
    expect(pure).toBeTruthy();

    // Same-day: 9:45 AM (585) -> 11:18 AM (678) = 93 min (1h 33m)
    // Expected: +60 (mountain) -> 10:45, +15 (to-hour) -> 11:00, +10 (hill) -> 11:10, 8x +1 (rock) -> 11:18
    const same = pure.computeElapsedTimeJumps(585, 678);
    expect(same.totalMinutes).toBe(93);
    expect(same.hours).toBe(1);
    expect(same.minutes).toBe(33);
    expect(same.crossesMidnight).toBe(false);
    expect(same.counts).toEqual({ mountains: 1, toHour: 1, hills: 1, rocks: 8 });
    expect(same.jumps.reduce((s, j) => s + j.minutes, 0)).toBe(93);
    expect(same.jumps[same.jumps.length - 1].to).toBe(678);

    // Midnight-crossing: 11:35 PM (1415) -> 12:25 AM (25) = 50 min
    const mid = pure.computeElapsedTimeJumps(1415, 25);
    expect(mid.totalMinutes).toBe(50);
    expect(mid.hours).toBe(0);
    expect(mid.minutes).toBe(50);
    expect(mid.crossesMidnight).toBe(true);
    expect(mid.counts).toEqual({ mountains: 0, toHour: 1, hills: 2, rocks: 5 });
    expect(mid.jumps[0]).toMatchObject({ kind: 'to-hour', minutes: 25, to: 0, crossesMidnight: true });
    expect(mid.jumps.reduce((s, j) => s + j.minutes, 0)).toBe(50);

    // Midnight-crossing with whole hour: 23:20 (1400) -> 01:07 (67) = 107 min (1h 47m)
    const overnight = pure.computeElapsedTimeJumps(1400, 67);
    expect(overnight.totalMinutes).toBe(107);
    expect(overnight.hours).toBe(1);
    expect(overnight.minutes).toBe(47);
    expect(overnight.crossesMidnight).toBe(true);
    expect(overnight.counts).toEqual({ mountains: 1, toHour: 1, hills: 0, rocks: 7 });
    expect(overnight.jumps.reduce((s, j) => s + j.minutes, 0)).toBe(107);
  });

  it('detects schedule overlap conflicts, free gaps, and merged scheduled vs free minutes', () => {
    loadTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule');
    const { analyzeScheduleBlocks } = window.__alloTimeSchedulePure;

    const clean = analyzeScheduleBlocks([
      { name: 'Morning meeting', start: 495, end: 515 },
      { name: 'Math workshop', start: 525, end: 575 },
      { name: 'Science lab', start: 590, end: 640 },
    ]);
    expect(clean.hasConflicts).toBe(false);
    expect(clean.conflicts).toHaveLength(0);
    expect(clean.scheduledMinutes).toBe(120);
    expect(clean.freeMinutes).toBe(25);
    expect(clean.freeGaps).toEqual([
      { startMin: 515, endMin: 525, minutes: 10 },
      { startMin: 575, endMin: 590, minutes: 15 },
    ]);
    expect(clean.totalSpanMinutes).toBe(145);

    const conflict = analyzeScheduleBlocks([
      { name: 'Math lab', start: 540, end: 615 },
      { name: 'Choir rehearsal', start: 600, end: 645 },
      { name: 'Lunch', start: 690, end: 730 },
    ]);
    expect(conflict.hasConflicts).toBe(true);
    expect(conflict.conflicts).toEqual([
      { first: 'Math lab', second: 'Choir rehearsal', startMin: 600, endMin: 615, minutes: 15 },
    ]);
    expect(conflict.conflictMinutes).toBe(15);
    expect(conflict.rawBlockMinutes).toBe(160);
    expect(conflict.scheduledMinutes).toBe(145); // merged union avoids double-counting 15m overlap
    expect(conflict.freeMinutes).toBe(45);
    expect(conflict.freeMinutesInDay).toBe(1440 - 145);
  });

  it('mounts HiDPI TimeElapsedVisualCanvas with clamped DPR, ResizeObserver, 44px controls, and themeMode native', async () => {
    window.AlloStemTheme = { palette: () => ({ canvas: '#0f172a', panel: '#1e293b', surface: '#0f172a', card: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', border: '#475569', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };
    loadTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule');
    expect(window.StemLab._registry.timeSchedule.themeMode).toBe('native');

    const { container } = await mountInteractive('timeSchedule', { _timeSchedule: { tab: 'clock' } }, { isDark: true });
    const canvas = container.querySelector('canvas[data-ts-elapsed-canvas="true"]');
    expect(canvas).toBeTruthy();
    expect(Number(canvas.getAttribute('data-ts-dpr'))).toBe(2.5);
    expect(roStub.observed.length).toBeGreaterThanOrEqual(1);

    const lab = container.querySelector('[data-ts-visual-lab="true"]');
    const btns = Array.from(lab.querySelectorAll('button'));
    expect(btns.length).toBeGreaterThanOrEqual(7);
    for (const b of btns) {
      expect(b.type).toBe('button');
      expect(b.style.minHeight).toBe('44px');
    }

    const conflictBtn = lab.querySelector('button[data-ts-conflict-toggle="true"]');
    expect(conflictBtn.getAttribute('aria-pressed')).toBe('false');
    await React.act(async () => { conflictBtn.click(); });
    expect(conflictBtn.getAttribute('aria-pressed')).toBe('true');
    expect(lab.textContent).toContain('1 overlap conflict (15 min)');
  });
});

describe('Wave 8 — Foundational Math Static ARIA (+0 delta), i18n Registration & HiDPI Guards', () => {
  const FILES = [
    'stem_tool_ratios.js',
    'stem_tool_areaperimeter.js',
    'stem_tool_angles.js',
    'stem_tool_timeschedule.js',
  ];

  it('keeps +0 hardcoded English ARIA delta and 0 unregistered __alloT keys across all 4 files', () => {
    const { scan } = require(path.join(rootDir, 'dev-tools/check_stem_aria_i18n.cjs'));
    const ariaBaseline = require(path.join(rootDir, 'dev-tools/stem_aria_i18n_baseline.json'));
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
      const hits = scan(src);
      expect(hits.length, f + ' ARIA baseline delta').toBeLessThanOrEqual(ariaBaseline[f] || 0);

      const seen = new Set();
      const missing = [];
      for (let m = keyRe.exec(src); m; m = keyRe.exec(src)) {
        const k = m[2] + '.' + m[3];
        if (seen.has(k)) continue;
        seen.add(k);
        if (lookup(stemReg[m[2]] || {}, m[3]) === undefined) missing.push(k);
      }
      expect(missing, f + ' unregistered __alloT keys').toEqual([]);
      expect(src, f + ' ResizeObserver').toContain('new ResizeObserver(');
      expect(src, f + ' clamped DPR').toContain('Math.min(2.5');
      expect(src, f + ' JSDOM fillRect guard').toContain("typeof ctx2d.fillRect !== 'function'");
      expect(src, f + ' themeMode native').toContain("themeMode: 'native'");
      expect(src, f + ' AlloStemTheme').toContain('window.AlloStemTheme');
    }
  });
});
