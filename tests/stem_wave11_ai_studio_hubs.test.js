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
    pointText: vi.fn((p) => `${p.label || 'pt'}: x=${p.x}, y=${p.y}`),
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

function assertAllButtons44pxAndLabels(rootEl, minButtons, minRanges = 1) {
  const btns = [...rootEl.querySelectorAll('button')];
  expect(btns.length).toBeGreaterThanOrEqual(minButtons);
  for (const b of btns) {
    expect(b.getAttribute('type')).toBe('button');
    expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  }
  const ranges = [...rootEl.querySelectorAll('input[type="range"]')];
  expect(ranges.length).toBeGreaterThanOrEqual(minRanges);
  for (const r of ranges) {
    expect(r.id).toBeTruthy();
    const lbl = rootEl.querySelector(`label[for="${r.id}"]`);
    expect(lbl, `Missing <label htmlFor="${r.id}">`).toBeTruthy();
  }
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloBotSagePure;
  delete window.__alloFreeFormsPure;
  delete window.__alloTimelinePure;
  delete window.__alloParentingLabPure;
  delete window.__alloMoleculeShelfPure;
  delete window.__alloSimShelfPure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  document.body.innerHTML = '';
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

describe('Wave 11 — AlloBot Sage: Cross-Tool Mastery Graph, Spaced Review & Transfer Bridges', () => {
  it('computes exact domain mastery %, monotonic spaced-review urgency, prerequisite readiness, and STEAM transfer bridge density', () => {
    loadTool('stem_lab/stem_tool_allobotsage.js', 'alloBotSage');
    const pure = window.__alloBotSagePure;
    expect(pure).toBeTruthy();
    expect(typeof pure.analyzeStudyMasteryGraph).toBe('function');

    const domains = [
      { id: 'math', label: 'Math', prerequisites: [] },
      { id: 'physics', label: 'Physics', prerequisites: ['math'] },
      { id: 'writing', label: 'Writing', prerequisites: [] },
      { id: 'astronomy', label: 'Astronomy', prerequisites: ['math', 'physics'] },
    ];
    const res = pure.analyzeStudyMasteryGraph({
      domains,
      attempts: [
        { domainId: 'math', correct: true, daysAgo: 0 },
        { domainId: 'math', correct: true, daysAgo: 0 },
        { domainId: 'physics', correct: true, daysAgo: 10 },
        { domainId: 'physics', correct: false, daysAgo: 8 },
        { domainId: 'writing', correct: true, daysAgo: 1 },
        { domainId: 'writing', correct: true, daysAgo: 2 },
        { domainId: 'astronomy', correct: false, daysAgo: 5 },
      ],
    });

    const byId = Object.fromEntries(res.domains.map((d) => [d.id, d]));
    expect(byId.math.masteryPct).toBeCloseTo(100, 8);
    expect(byId.math.reviewUrgency).toBeCloseTo(0, 8);
    expect(byId.physics.masteryPct).toBeCloseTo(50, 8);
    expect(byId.astronomy.masteryPct).toBeCloseTo(0, 8);
    expect(byId.physics.reviewUrgency).toBeGreaterThan(byId.writing.reviewUrgency);
    expect(byId.physics.isReady).toBe(true);
    expect(byId.physics.prerequisiteReadiness).toBeCloseTo(1, 8);
    // Astronomy prereqs: math=100% (>=60 -> 1.0) and physics=50% (50/60 -> 0.8333)
    expect(byId.astronomy.isReady).toBe(false);
    expect(byId.astronomy.missingPrerequisites).toEqual(['physics']);
    expect(byId.astronomy.prerequisiteReadiness).toBeCloseTo((1 + 50 / 60) / 2, 6);

    // Fluent domains (>=50%): math, physics, writing (3 of 4) => C(3,2)/C(4,2) = 3/6 = 0.5
    expect(res.activeBridgeCount).toBe(3);
    expect(res.possibleBridgeCount).toBe(6);
    expect(res.transferBridgeDensity).toBeCloseTo(0.5, 10);

    // Increasing daysOffset strictly increases spaced-review urgency
    const later = pure.analyzeStudyMasteryGraph({ domains, attempts: [{ domainId: 'math', correct: true, daysAgo: 0 }], daysOffset: 10 });
    expect(later.domains[0].reviewUrgency).toBeGreaterThan(byId.math.reviewUrgency);
  });

  it('mounts AlloBotMasteryGraphCanvas with HiDPI DPR [1, 2.5], ResizeObserver, 44px controls, themeMode native, __alloGraphAccess, reduced motion & stubbed canvas guard', async () => {
    loadTool('stem_lab/stem_tool_allobotsage.js', 'alloBotSage');
    expect(window.StemLab._registry.alloBotSage.themeMode).toBe('native');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#020617', panel: '#0f172a', ink: '#f8fafc', muted: '#94a3b8', border: '#334155', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    await withHiDpiAndRO(3.5, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('alloBotSage', { alloBotSage: { phase: 'hub', lastVisit: Date.now() } }, { isDark: true, reduceMotion: true });
      const lab = m.host.querySelector('[data-allobot-mastery-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-allobot-mastery-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 9, 2);

      // Toggle Radar -> Bar
      React.act(() => { lab.querySelector('button[data-allobot-chart-mode="bar"]').click(); });
      expect(lab.querySelector('button[data-allobot-chart-mode="bar"]').getAttribute('aria-pressed')).toBe('true');

      // GraphAccess interactions
      React.act(() => { lab.querySelector('button[data-allobot-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(ga.announceNow).toHaveBeenCalled();
      expect(lab.querySelector('[data-allobot-ga-description="true"]').textContent).toContain('Described');

      React.act(() => { lab.querySelector('button[data-allobot-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      React.act(() => {
        lab.querySelector('button[data-allobot-ga-step="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      });
      expect(ga.stepperKeyDown).toHaveBeenCalled();

      // Reduced motion skips rAF
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
      React.act(() => { lab.querySelector('button[data-allobot-sweep-btn="true"]').click(); });
      expect(rafSpy).not.toHaveBeenCalled();

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    // Stubbed JSDOM canvas guard
    await withHiDpiAndRO(2, () => {
      const { AlloBotMasteryGraphCanvas } = window.__alloBotSagePure;
      expect(() => mountReact(React.createElement(AlloBotMasteryGraphCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — Free Forms: Graph Topology Entropy, Hub Centrality, Connectivity & Force Energy', () => {
  it('computes exact branching balance entropy, hub degree centrality, connected components, and spring-repulsion energy', () => {
    loadTool('stem_lab/stem_tool_freeforms.js', 'freeForms');
    const pure = window.__alloFreeFormsPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.analyzeFormGraphTopology).toBe('function');

    // Pure Star graph K_{1,4} has hub degree centrality === 1 and Freeman centralization === 1
    const star = pure.analyzeFormGraphTopology({
      archetype: 'Key Concept Map',
      nodes: [
        { id: 'c', x: 0, y: 0 },
        { id: 'a', x: 1, y: 0 },
        { id: 'b', x: -1, y: 0 },
        { id: 'd', x: 0, y: 1 },
        { id: 'e', x: 0, y: -1 },
      ],
      edges: [
        { fromId: 'c', toId: 'a' }, { fromId: 'c', toId: 'b' },
        { fromId: 'c', toId: 'd' }, { fromId: 'c', toId: 'e' },
      ],
    });
    expect(star.hubNodeId).toBe('c');
    expect(star.hubDegreeCentrality).toBeCloseTo(1, 10);
    expect(star.freemanCentralization).toBeCloseTo(1, 10);
    expect(star.isConnected).toBe(true);
    expect(star.componentCount).toBe(1);
    expect(star.springEnergy).toBeCloseTo(0, 10); // all edges exact length 1 === restLength
    expect(star.springRepulsionEnergy).toBeCloseTo(star.repulsionEnergy + star.springEnergy, 10);

    // Balanced vs skewed concept map entropy
    const balanced = pure.analyzeFormGraphTopology(pure.TOPOLOGY_PRESETS[0]);
    const skewed = pure.analyzeFormGraphTopology(pure.TOPOLOGY_PRESETS[1]);
    expect(balanced.branchingBalanceEntropy).toBeCloseTo(1, 8);
    expect(skewed.branchingBalanceEntropy).toBeLessThan(balanced.branchingBalanceEntropy);

    // Disconnected islands detection
    const disconn = pure.analyzeFormGraphTopology(pure.TOPOLOGY_PRESETS[3]);
    expect(disconn.isConnected).toBe(false);
    expect(disconn.componentCount).toBe(3);
    expect(disconn.isolatedNodeIds).toEqual(['iso']);

    // Crowded nodes produce strictly higher repulsion energy than well-spaced nodes
    const crowded = pure.analyzeFormGraphTopology({
      nodes: [{ id: '1', x: 0, y: 0 }, { id: '2', x: 0.1, y: 0 }],
      edges: [{ fromId: '1', toId: '2' }],
    });
    const spaced = pure.analyzeFormGraphTopology({
      nodes: [{ id: '1', x: 0, y: 0 }, { id: '2', x: 1.0, y: 0 }],
      edges: [{ fromId: '1', toId: '2' }],
    });
    expect(crowded.springRepulsionEnergy).toBeGreaterThan(spaced.springRepulsionEnergy);
  });

  it('mounts FreeFormsTopologyCanvas with clamped DPR [1, 2.5], ResizeObserver, 44px controls, themeMode native, __alloGraphAccess & stubbed canvas guard', async () => {
    loadTool('stem_lab/stem_tool_freeforms.js', 'freeForms');
    expect(window.StemLab._registry.freeForms.themeMode).toBe('native');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    await withHiDpiAndRO(3, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('freeForms', {}, { isDark: true, reduceMotion: true });
      const lab = m.host.querySelector('[data-freeforms-topology-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-freeforms-topology-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 8, 2);

      React.act(() => { lab.querySelector('button[data-ff-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(lab.querySelector('[data-ff-ga-description="true"]').textContent).toContain('Described');

      React.act(() => { lab.querySelector('button[data-ff-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
      React.act(() => { lab.querySelector('button[data-ff-relax-btn="true"]').click(); });
      expect(rafSpy).not.toHaveBeenCalled();

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(2, () => {
      const { FreeFormsTopologyCanvas } = window.__alloFreeFormsPure;
      expect(() => mountReact(React.createElement(FreeFormsTopologyCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — Timeline Studio: No-Year-0 BCE/CE Span & 10-Decade Log10 Deep-Time Scale', () => {
  it('proves 10 BCE -> 10 CE === 19 years (no Year 0), astronomical conversion, and log10 positions across 10 orders of magnitude', () => {
    loadTool('stem_lab/stem_tool_timeline.js', 'timelineStudio');
    const pure = window.__alloTimelinePure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeTimelineSpanAndLogScale).toBe('function');

    const tenToTen = pure.computeTimelineSpanAndLogScale({
      startYear: 10, startEra: 'BCE', endYear: 10, endEra: 'CE',
      milestones: [
        { id: 'now1', label: '1 yr ago', yearsAgo: 1 },
        { id: 'mid', label: '100k yr ago', yearsAgo: 1e5 },
        { id: 'deep', label: '10 Ga ago', yearsAgo: 1e10 },
      ],
    });
    expect(tenToTen.hasYearZero).toBe(false);
    expect(tenToTen.astroStart).toBe(-9);
    expect(tenToTen.astroEnd).toBe(10);
    expect(tenToTen.elapsedYears).toBe(19);
    expect(tenToTen.naiveSpanYears).toBe(20);
    expect(tenToTen.yearZeroCorrection).toBe(1);
    expect(tenToTen.crossesEraBoundary).toBe(true);
    expect(tenToTen.decadesSpan).toBe(10);
    expect(tenToTen.milestones[0].log10YearsAgo).toBeCloseTo(0, 10);
    expect(tenToTen.milestones[0].logNormalized).toBeCloseTo(0, 10);
    expect(tenToTen.milestones[1].log10YearsAgo).toBeCloseTo(5, 10);
    expect(tenToTen.milestones[1].logNormalized).toBeCloseTo(0.5, 10);
    expect(tenToTen.milestones[2].log10YearsAgo).toBeCloseTo(10, 10);
    expect(tenToTen.milestones[2].logNormalized).toBeCloseTo(1.0, 10);

    // 1 BCE -> 1 CE is exactly 1 year; 1 BCE is astronomical year 0
    const oneToOne = pure.computeTimelineSpanAndLogScale({ startYear: 1, startEra: 'BCE', endYear: 1, endEra: 'CE' });
    expect(oneToOne.astroStart).toBe(0);
    expect(oneToOne.astroEnd).toBe(1);
    expect(oneToOne.elapsedYears).toBe(1);

    // Same era has zero correction
    const sameEra = pure.computeTimelineSpanAndLogScale({ startYear: 50, startEra: 'BCE', endYear: 10, endEra: 'BCE' });
    expect(sameEra.crossesEraBoundary).toBe(false);
    expect(sameEra.yearZeroCorrection).toBe(0);
    expect(sameEra.elapsedYears).toBe(40);
  });

  it('mounts TimelineLogScaleCanvas with clamped DPR [1, 2.5], ResizeObserver, 44px controls, themeMode native, __alloGraphAccess & stubbed canvas guard', async () => {
    loadTool('stem_lab/stem_tool_timeline.js', 'timelineStudio');
    expect(window.StemLab._registry.timelineStudio.themeMode).toBe('native');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    await withHiDpiAndRO(4, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('timelineStudio', { timelineStudio: {} }, { isDark: true, reduceMotion: true });
      const lab = m.host.querySelector('[data-tl-logscale-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-tl-logscale-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 9, 2);

      React.act(() => { lab.querySelector('button[data-tl-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(lab.querySelector('[data-tl-ga-description="true"]').textContent).toContain('19 years');

      React.act(() => { lab.querySelector('button[data-tl-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
      React.act(() => { lab.querySelector('button[data-tl-sweep-animate="true"]').click(); });
      expect(rafSpy).not.toHaveBeenCalled();

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(2, () => {
      const { TimelineLogScaleCanvas } = window.__alloTimelinePure;
      expect(() => mountReact(React.createElement(TimelineLogScaleCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — Parenting Lab: Cohen U3, CLES, Distribution Overlap & 1/sqrt(N) Precision', () => {
  it('verifies exact Cohen U3 = Phi(d), CLES = Phi(d/sqrt(2)), overlap = 2*Phi(-|d|/2), and 1/sqrt(N) 95% CI scaling', () => {
    loadTool('stem_lab/stem_tool_parentinglab.js', 'parentingLab');
    const pure = window.__alloParentingLabPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.computeEffectSizeOverlap).toBe('function');

    const zero = pure.computeEffectSizeOverlap({ cohenD: 0, sampleN: 100, evidenceTier: 'popular' });
    expect(zero.u3).toBeCloseTo(0.5, 6);
    expect(zero.cles).toBeCloseTo(0.5, 6);
    expect(zero.overlap).toBeCloseTo(1.0, 6);
    expect(zero.spansZero).toBe(true);

    const d1 = pure.computeEffectSizeOverlap({ cohenD: 1.0, sampleN: 100, evidenceTier: 'rct' });
    expect(d1.u3).toBeCloseTo(0.8413447, 5);
    expect(d1.cles).toBeCloseTo(0.7602499, 5);
    expect(d1.overlap).toBeCloseTo(0.6170751, 5);
    expect(d1.nonOverlap).toBeCloseTo(1 - d1.overlap, 10);

    // Overlap is symmetric in sign of d
    const dNeg = pure.computeEffectSizeOverlap({ cohenD: -1.0, sampleN: 100, evidenceTier: 'rct' });
    expect(dNeg.overlap).toBeCloseTo(d1.overlap, 10);

    // Quadrupling sample size N halves 95% CI width exactly (1/sqrt(N) scaling)
    const d1N400 = pure.computeEffectSizeOverlap({ cohenD: 1.0, sampleN: 400, evidenceTier: 'rct' });
    expect(d1.ci95Width / d1N400.ci95Width).toBeCloseTo(2.0, 10);
  });

  it('mounts ParentingEvidenceCanvas with clamped DPR [1, 2.5], ResizeObserver, 44px controls, themeMode native, __alloGraphAccess & stubbed canvas guard', async () => {
    loadTool('stem_lab/stem_tool_parentinglab.js', 'parentingLab');
    expect(window.StemLab._registry.parentingLab.themeMode).toBe('native');

    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    await withHiDpiAndRO(3.2, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('parentingLab', { parentingLab: { view: 'menu' } }, { isDark: true, reduceMotion: true });
      const lab = m.host.querySelector('[data-pl-evidence-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-pl-evidence-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 12, 2);

      React.act(() => { lab.querySelector('button[data-pl-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(lab.querySelector('[data-pl-ga-description="true"]').textContent).toContain('Cohen d');

      React.act(() => { lab.querySelector('button[data-pl-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
      React.act(() => { lab.querySelector('button[data-pl-evidence-animate="true"]').click(); });
      expect(rafSpy).not.toHaveBeenCalled();

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(2, () => {
      const { ParentingEvidenceCanvas } = window.__alloParentingLabPure;
      expect(() => mountReact(React.createElement(ParentingEvidenceCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — Molecule Shelf & Sim Shelf: Pure Catalog Filters & 44px Native-Lab Jump Banners', () => {
  it('filters Molecule Shelf catalog by query, family, grade, and nativeToolId (with aliases) and wires 44px native jump buttons', async () => {
    loadTool('stem_lab/stem_tool_moleculeshelf.js', 'moleculeShelf');
    expect(window.StemLab._registry.moleculeShelf.themeMode).toBe('native');
    const pure = window.__alloMoleculeShelfPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.filterMoleculeCatalog).toBe('function');

    const byAlpha = pure.filterMoleculeCatalog({ nativeToolId: 'alphafold' });
    expect(byAlpha.filteredCount).toBeGreaterThanOrEqual(3);
    expect(byAlpha.items.every((x) => x.nativeToolId === 'alphaFoldExplorer')).toBe(true);
    expect(byAlpha.recommendedNativeTool.id).toBe('alphaFoldExplorer');

    const byChem = pure.filterMoleculeCatalog({ nativeToolId: 'chem', grade: 9 });
    expect(byChem.items.some((x) => x.pdb === '2LYZ')).toBe(true);
    expect(byChem.recommendedNativeTool.id).toBe('chemBalance');

    const byQuery = pure.filterMoleculeCatalog({ query: '1BNA' });
    expect(byQuery.filteredCount).toBe(1);
    expect(byQuery.items[0].label).toContain('DNA');

    const opened = [];
    const m = await mountToolInteractive('moleculeShelf', {}, { onOpenTool: (id) => opened.push(id), isDark: true });
    const banner = m.host.querySelector('[data-moleculeshelf-native-banner="true"]');
    expect(banner).toBeTruthy();
    const jumpBtns = [...banner.querySelectorAll('button[data-moleculeshelf-open-native]')];
    expect(jumpBtns.map((b) => b.getAttribute('data-moleculeshelf-open-native'))).toEqual(['molecule', 'alphaFoldExplorer', 'chemBalance']);
    for (const b of jumpBtns) {
      expect(b.getAttribute('type')).toBe('button');
      expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      React.act(() => { b.click(); });
    }
    expect(opened).toEqual(['molecule', 'alphaFoldExplorer', 'chemBalance']);
  });

  it('filters Sim Shelf catalog by domain, grade, and native AlloFlow alternative and wires 44px native jump buttons', async () => {
    loadTool('stem_lab/stem_tool_simshelf.js', 'simShelf');
    expect(window.StemLab._registry.simShelf.themeMode).toBe('native');
    const pure = window.__alloSimShelfPure;
    expect(pure).toBeTruthy();
    expect(typeof pure.filterSimCatalog).toBe('function');

    const optics = pure.filterSimCatalog({ nativeToolId: 'optics', grade: 8 });
    expect(optics.filteredCount).toBe(1);
    expect(optics.items[0].slug).toBe('bending-light');
    expect(optics.recommendedNativeTool.id).toBe('opticsLab');

    const gravity = pure.filterSimCatalog({ nativeToolId: 'gravity' });
    expect(gravity.items[0].slug).toBe('gravity-and-orbits');
    expect(gravity.recommendedNativeTool.id).toBe('solarSystem');

    const grade3 = pure.filterSimCatalog({ grade: 3 });
    expect(grade3.items.some((x) => x.slug === 'forces-and-motion-basics')).toBe(true);
    expect(grade3.items.some((x) => x.slug === 'bending-light')).toBe(false);

    // Test StemLab.openTool fallback as well
    const opened = [];
    window.StemLab.openTool = (id) => opened.push(id);
    const m = await mountToolInteractive('simShelf', {}, { isDark: true });
    const banner = m.host.querySelector('[data-simshelf-native-banner="true"]');
    expect(banner).toBeTruthy();
    const jumpBtns = [...banner.querySelectorAll('button[data-simshelf-open-native]')];
    expect(jumpBtns.map((b) => b.getAttribute('data-simshelf-open-native'))).toEqual(['physics', 'skatelab', 'circuit', 'opticsLab', 'solarSystem']);
    for (const b of jumpBtns) {
      expect(b.getAttribute('type')).toBe('button');
      expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      React.act(() => { b.click(); });
    }
    expect(opened).toEqual(['physics', 'skatelab', 'circuit', 'opticsLab', 'solarSystem']);
  });
});

describe('Wave 11 — Zero ARIA & i18n Registration Regression Across All 6 Owned Files', () => {
  const ownedFiles = [
    'stem_tool_allobotsage.js',
    'stem_tool_freeforms.js',
    'stem_tool_timeline.js',
    'stem_tool_parentinglab.js',
    'stem_tool_moleculeshelf.js',
    'stem_tool_simshelf.js',
  ];

  it.each(ownedFiles)('%s has +0 ARIA i18n delta above baseline and 0 unregistered __alloT keys', (file) => {
    const src = readSource('stem_lab/' + file);
    const hits = ariaGate.scan(src);
    expect(hits.length).toBeLessThanOrEqual(ariaBaseline[file] || 0);

    const rawUi = readSource('ui_strings.js');
    const stemReg = JSON.parse(rawUi.slice(rawUi.indexOf('{')).trim().replace(/;$/, '')).stem || {};
    const re = /__allo(?:[A-Z][A-Za-z0-9]*)?T\((['"])stem\.([A-Za-z0-9_]+)\.([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)\1(?=(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*(?:\r?\n|$))*[,\)])/g;
    const lookup = (o, d) => d.split('.').reduce((c, k) => (c && typeof c === 'object' && Object.prototype.hasOwnProperty.call(c, k) ? c[k] : undefined), o);
    const missing = [];
    for (let m = re.exec(src); m; m = re.exec(src)) {
      if (lookup(stemReg[m[2]] || {}, m[3]) === undefined) missing.push(`${m[2]}.${m[3]}`);
    }
    expect(missing).toEqual([]);
  });
});
