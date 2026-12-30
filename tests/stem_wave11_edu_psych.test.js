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

function withHiDpiAndRO(dprValue, fn, stubbedCanvas = false) {
  const setTransform = vi.fn();
  const fillRect = vi.fn();
  const beginPath = vi.fn();
  const stroke = vi.fn();
  const arc = vi.fn();
  const fakeCtx = stubbedCanvas
    ? { setTransform }
    : new Proxy({ setTransform, fillRect, beginPath, stroke, arc }, {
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
    return fn({ setTransform, fillRect, beginPath, stroke, arc, observeSpy, disconnectSpy });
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

function assert44pxButtonsAndLabeledInputs(host, minButtons) {
  const buttons = [...host.querySelectorAll('button')];
  expect(buttons.length).toBeGreaterThanOrEqual(minButtons);
  buttons.forEach((b) => {
    expect(b.getAttribute('type')).toBe('button');
    expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });
  const controls = [...host.querySelectorAll('input[type="range"], select')];
  expect(controls.length).toBeGreaterThanOrEqual(1);
  controls.forEach((inp) => {
    expect(inp.id).toBeTruthy();
    const lbl = host.querySelector(`label[for="${inp.id}"]`);
    expect(lbl, `missing <label htmlFor="${inp.id}">`).toBeTruthy();
  });
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloLearningLabPure;
  delete window.__alloAssessmentLitPure;
  delete window.__alloBehaviorLabPure;
  delete window.__alloSchoolBehaviorPure;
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

describe('Wave 11 — Learning Lab Ebbinghaus Decay, Bjork Spaced Retrieval & HiDPI Canvas', () => {
  const src = readSource('stem_lab/stem_tool_learning_lab.js');

  it('models exact Ebbinghaus R(t) = exp(-t/S) decay and shows spaced retrieval beats rereading and massed cramming', () => {
    const cfg = loadTool('stem_lab/stem_tool_learning_lab.js', 'learningLab');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('Math.max(1, Math.min(2.5,');

    const api = window.__alloLearningLabPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateSpacingAndRetrieval).toBe('function');

    const noRev = api.simulateSpacingAndRetrieval({ studyMode: 'no_review', difficulty: 0.5, days: 30 });
    const cram = api.simulateSpacingAndRetrieval({ studyMode: 'massed_cram', difficulty: 0.5, days: 30 });
    const reread = api.simulateSpacingAndRetrieval({ studyMode: 'spaced_reread', difficulty: 0.5, days: 30 });
    const spaced = api.simulateSpacingAndRetrieval({ studyMode: 'spaced_retrieval', difficulty: 0.5, days: 30 });

    // Exact Ebbinghaus exponential decay without review: R(t) = exp(-t / S0)
    const s0 = noRev.initialStabilityDays;
    expect(noRev.curve[1].retention).toBeCloseTo(Math.exp(-1 / s0), 5);
    expect(noRev.curve[7].retention).toBeCloseTo(Math.exp(-7 / s0), 5);
    expect(noRev.curve[30].retention).toBeCloseTo(Math.exp(-30 / s0), 5);

    // Spaced retrieval dramatically outperforms spaced rereading, massed cramming, and no review on Day-30 retention
    expect(spaced.day30RetentionPct).toBeGreaterThan(75);
    expect(spaced.day30RetentionPct).toBeGreaterThan(reread.day30RetentionPct + 20);
    expect(reread.day30RetentionPct).toBeGreaterThan(cram.day30RetentionPct + 20);
    expect(cram.finalStabilityDays).toBeGreaterThan(noRev.finalStabilityDays);

    // Lower study time per retention point (higher retention per study hour) for spaced retrieval
    expect(spaced.studyMinutesPerRetentionPct).toBeLessThan(reread.studyMinutesPerRetentionPct);
    expect(reread.studyMinutesPerRetentionPct).toBeLessThan(cram.studyMinutesPerRetentionPct);
    expect(spaced.retentionPerStudyHour).toBeGreaterThan(cram.retentionPerStudyHour * 5);

    // Higher difficulty lowers initial stability and final retention
    const easy = api.simulateSpacingAndRetrieval({ studyMode: 'spaced_retrieval', difficulty: 0.2, days: 30 });
    const hard = api.simulateSpacingAndRetrieval({ studyMode: 'spaced_retrieval', difficulty: 0.9, days: 30 });
    expect(hard.initialStabilityDays).toBeLessThan(easy.initialStabilityDays);
    expect(hard.day30RetentionPct).toBeLessThan(easy.day30RetentionPct);

    // Malformed inputs clamp cleanly without NaN
    const bad = api.simulateSpacingAndRetrieval({ reviewDays: ['x', -5, NaN], studyMode: 'bogus', difficulty: NaN, days: -20 });
    expect(Number.isFinite(bad.finalRetentionPct)).toBe(true);
    expect(Number.isFinite(bad.studyMinutesPerRetentionPct)).toBe(true);
  });

  it('mounts LearningMemoryCurveCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_learning_lab.js', 'learningLab');
    const { LearningMemoryCurveCanvas } = window.__alloLearningLabPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(LearningMemoryCurveCanvas, { React, isDark: true }));
      const cv = m.host.querySelector('canvas[data-ll-memory-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledInputs(m.host, 7);

      React.act(() => { m.host.querySelector('button[data-ll-memory-mode="massed_cram"]').click(); });
      React.act(() => { m.host.querySelector('button[data-ll-memory-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-ll-memory-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-ll-memory-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(0.5, ({ setTransform }) => {
      const m = mountReact(React.createElement(LearningMemoryCurveCanvas, { React, isContrast: true }));
      expect(m.host.querySelector('canvas').getAttribute('data-hidpi-dpr')).toBe('1');
      expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(LearningMemoryCurveCanvas, { React }))).not.toThrow();
    }, true);

    const html = renderTool('learningLab', { learningLab: { view: 'spaced' } });
    expect(html).toContain('data-learning-memory-curve="true"');
  });
});

describe('Wave 11 — Assessment Literacy Normal Percentile, SEM, True-Score CIs & SED Discrepancy Canvas', () => {
  const src = readSource('stem_lab/stem_tool_assessmentliteracy.js');

  it('computes exact z-score, erf normal percentile, SEM = SD*sqrt(1-r), 68/90/95% CIs, and SED discrepancy test', () => {
    const cfg = loadTool('stem_lab/stem_tool_assessmentliteracy.js', 'assessmentLiteracy');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('new ResizeObserver(');

    const api = window.__alloAssessmentLitPure;
    expect(api).toBeTruthy();
    expect(typeof api.computePsychometricScoreBand).toBe('function');

    const meanCase = api.computePsychometricScoreBand({ standardScore: 100, mean: 100, sd: 15, reliabilityRxx: 0.96, confidencePct: 95 });
    expect(meanCase.zScore).toBeCloseTo(0, 6);
    expect(meanCase.percentileRank).toBeCloseTo(50.0, 4);
    expect(meanCase.sem).toBeCloseTo(3.0, 6); // 15 * sqrt(0.04) = 3.0 exact
    expect(meanCase.ci68.low).toBeCloseTo(97.0, 4);
    expect(meanCase.ci68.high).toBeCloseTo(103.0, 4);
    expect(meanCase.ci90.halfWidth).toBeCloseTo(1.6448536 * 3.0, 4);
    expect(meanCase.ci95.halfWidth).toBeCloseTo(1.959964 * 3.0, 4);
    expect(meanCase.ci68.halfWidth).toBeLessThan(meanCase.ci90.halfWidth);
    expect(meanCase.ci90.halfWidth).toBeLessThan(meanCase.ci95.halfWidth);

    const plus1Sd = api.computePsychometricScoreBand({ standardScore: 115, mean: 100, sd: 15, reliabilityRxx: 0.91, confidencePct: 90 });
    const minus2Sd = api.computePsychometricScoreBand({ standardScore: 70, mean: 100, sd: 15, reliabilityRxx: 0.91, confidencePct: 95 });
    expect(plus1Sd.zScore).toBeCloseTo(1.0, 6);
    expect(plus1Sd.percentileRank).toBeCloseTo(84.1345, 3);
    expect(plus1Sd.sem).toBeCloseTo(4.5, 6); // 15 * sqrt(0.09) = 4.5 exact
    expect(minus2Sd.zScore).toBeCloseTo(-2.0, 6);
    expect(minus2Sd.percentileRank).toBeCloseTo(2.275, 3);

    // Exact SED = sqrt(SEM1^2 + SEM2^2) and reliable-discrepancy check
    const sigDiff = api.computePsychometricScoreBand({
      standardScore: 100, mean: 100, sd: 15, reliabilityRxx: 0.96, confidencePct: 95,
      compareScore: 85, compareRxx: 0.91,
    });
    const expectedSed = Math.sqrt(3.0 * 3.0 + 4.5 * 4.5); // sqrt(29.25) = 5.408327
    expect(sigDiff.sed).toBeCloseTo(expectedSed, 5);
    expect(sigDiff.discrepancy.sed).toBeCloseTo(expectedSed, 5);
    expect(sigDiff.discrepancy.absDiff).toBeCloseTo(15, 5);
    expect(sigDiff.discrepancy.isReliable95).toBe(true);
    expect(sigDiff.discrepancy.isReliableDiscrepancy).toBe(true);
    expect(sigDiff.discrepancy.pValueTwoTailed).toBeLessThan(0.01);

    const smallDiff = api.computePsychometricScoreBand({
      standardScore: 100, mean: 100, sd: 15, reliabilityRxx: 0.96, confidencePct: 95,
      compareScore: 95, compareRxx: 0.91,
    });
    expect(smallDiff.discrepancy.isReliable95).toBe(false);
    expect(smallDiff.discrepancy.isReliableDiscrepancy).toBe(false);

    const bad = api.computePsychometricScoreBand({ standardScore: NaN, mean: Infinity, sd: -3, reliabilityRxx: 5 });
    expect(Number.isFinite(bad.percentileRank)).toBe(true);
    expect(Number.isFinite(bad.sem)).toBe(true);
    expect(Number.isFinite(bad.sed)).toBe(true);
  });

  it('mounts AssessmentNormalCurveCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_assessmentliteracy.js', 'assessmentLiteracy');
    const { AssessmentNormalCurveCanvas } = window.__alloAssessmentLitPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(4.0, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(AssessmentNormalCurveCanvas, { React, isDark: true }));
      const cv = m.host.querySelector('canvas[data-al-normal-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledInputs(m.host, 9);

      React.act(() => { m.host.querySelector('button[data-al-normal-ci="90"]').click(); });
      expect(m.host.textContent).toContain('90% True-Score CI:');

      React.act(() => { m.host.querySelector('button[data-al-normal-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-al-normal-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-al-normal-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(AssessmentNormalCurveCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);

    const html = renderTool('assessmentLiteracy', { assessmentLiteracy: { view: 'inquiry' } });
    expect(html).toContain('data-assessment-normal-lab="true"');
  });
});

describe('Wave 11 — Behavior Lab Operant Schedules (FR/VR/FI/VI), Extinction Burst/PREE & Rescorla-Wagner Canvas', () => {
  const src = readSource('stem_lab/stem_tool_behaviorlab.js');

  it('produces signature FR pause, VR high steady rate, FI scallop, VI steady rate, extinction burst & PREE resistance', () => {
    const cfg = loadTool('stem_lab/stem_tool_behaviorlab.js', 'behaviorLab');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');

    const api = window.__alloBehaviorLabPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateOperantSchedule).toBe('function');
    expect(typeof api.simulateRescorlaWagner).toBe('function');

    const fr = api.simulateOperantSchedule({ scheduleType: 'FR', param: 5, totalSteps: 120 });
    const vr = api.simulateOperantSchedule({ scheduleType: 'VR', param: 5, totalSteps: 120 });
    const fi = api.simulateOperantSchedule({ scheduleType: 'FI', param: 14, totalSteps: 140 });
    const vi = api.simulateOperantSchedule({ scheduleType: 'VI', param: 14, totalSteps: 140 });

    // FR break-and-run post-reinforcement pause vs VR high steady responding
    expect(fr.meanPostReinforcementPause).toBeGreaterThanOrEqual(3);
    expect(vr.meanPostReinforcementPause).toBeLessThan(0.5);
    expect(vr.totalResponses).toBeGreaterThan(fr.totalResponses);

    // FI scallop acceleration (late half >> early half) vs VI steady rate
    expect(fi.intervalAccelerationRatio).toBeGreaterThan(2.0);
    expect(fi.intervalAccelerationRatio).toBeGreaterThan(vi.intervalAccelerationRatio * 1.5);
    expect(fi.meanPostReinforcementPause).toBeGreaterThan(vi.meanPostReinforcementPause);

    // Extinction burst + Partial Reinforcement Extinction Effect (VR/VI more resistant than FR/FI)
    const frExt = api.simulateOperantSchedule({ scheduleType: 'FR', param: 5, extinctionAtStep: 60, totalSteps: 140 });
    const vrExt = api.simulateOperantSchedule({ scheduleType: 'VR', param: 5, extinctionAtStep: 60, totalSteps: 140 });
    const fiExt = api.simulateOperantSchedule({ scheduleType: 'FI', param: 12, extinctionAtStep: 60, totalSteps: 140 });
    const viExt = api.simulateOperantSchedule({ scheduleType: 'VI', param: 12, extinctionAtStep: 60, totalSteps: 140 });

    expect(frExt.extinctionBurstPeakRate).toBeGreaterThan(frExt.preExtinctionRate);
    expect(frExt.extinctionBurstRatio).toBeGreaterThan(1.0);
    expect(vrExt.extinctionBurstPeakRate).toBeGreaterThan(vrExt.preExtinctionRate);
    expect(vrExt.resistanceIndex).toBeGreaterThan(frExt.resistanceIndex);
    expect(viExt.resistanceIndex).toBeGreaterThan(fiExt.resistanceIndex);
  });

  it('computes exact Rescorla-Wagner deltaV = alpha * beta * (lambda - sumV) acquisition and extinction', () => {
    loadTool('stem_lab/stem_tool_behaviorlab.js', 'behaviorLab');
    const { simulateRescorlaWagner } = window.__alloBehaviorLabPure;

    const rw = simulateRescorlaWagner({ alpha: 0.4, beta: 0.5, lambda: 1.0, acquisitionTrials: 15, extinctionTrials: 12 });
    const lr = 0.4 * 0.5; // 0.20 exact
    expect(rw.learningRate).toBeCloseTo(lr, 6);

    // Exact match to closed-form acquisition V_n = lambda * (1 - (1 - alpha*beta)^n)
    for (let n = 1; n <= 15; n++) {
      expect(rw.trials[n].associativeStrength).toBeCloseTo(1.0 * (1 - Math.pow(1 - lr, n)), 5);
      if (n > 1) {
        // Negatively accelerated: each trial adds less than the previous trial
        expect(rw.trials[n].deltaV).toBeLessThan(rw.trials[n - 1].deltaV);
        expect(rw.trials[n].deltaV).toBeGreaterThan(0);
      }
    }

    // Extinction decays exponentially from peak V toward 0
    const peakV = rw.finalAcquisitionV;
    expect(peakV).toBeGreaterThan(0.95);
    expect(peakV).toBeLessThanOrEqual(1.0);
    for (let k = 1; k <= 12; k++) {
      const tr = rw.trials[15 + k];
      expect(tr.deltaV).toBeLessThan(0);
      expect(tr.associativeStrength).toBeCloseTo(peakV * Math.pow(1 - lr, k), 5);
    }
    expect(rw.finalExtinctionV).toBeLessThan(peakV * 0.1);

    // Faster learning rate reaches half-asymptote in fewer trials
    const fast = simulateRescorlaWagner({ alpha: 0.8, beta: 0.5, lambda: 1.0, acquisitionTrials: 15, extinctionTrials: 10 });
    expect(fast.trialsToHalfAsymptote).toBeLessThan(rw.trialsToHalfAsymptote);
  });

  it('mounts BehaviorCumulativeRecordCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_behaviorlab.js', 'behaviorLab');
    const { BehaviorCumulativeRecordCanvas } = window.__alloBehaviorLabPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.2, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(BehaviorCumulativeRecordCanvas, { React, isDark: true }));
      const cv = m.host.querySelector('canvas[data-bl-pure-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledInputs(m.host, 9);

      React.act(() => { m.host.querySelector('button[data-bl-pure-sched="FI"]').click(); });
      React.act(() => { m.host.querySelector('button[data-bl-pure-mode="rw"]').click(); });
      expect(m.host.textContent).toContain('Acquisition Peak V:');

      React.act(() => { m.host.querySelector('button[data-bl-pure-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-bl-pure-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-bl-pure-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(BehaviorCumulativeRecordCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);

    const html = renderTool('behaviorLab', { blLevel: 1, blPhase: 'running' });
    expect(html).toContain('data-behaviorlab-pure-canvas-lab="true"');
  });
});

describe('Wave 11 — School Behavior Toolkit FBA Conditional Probability & Single-Case PND Canvas', () => {
  const src = readSource('stem_lab/stem_tool_schoolbehaviortoolkit.js');

  it('computes exact P(behavior | function) across ATT/ESC/TAN/AUT and exact Single-Case Design PND & trend reduction', () => {
    const cfg = loadTool('stem_lab/stem_tool_schoolbehaviortoolkit.js', 'schoolBehaviorToolkit');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('Math.max(1, Math.min(2.5,');

    const api = window.__alloSchoolBehaviorPure;
    expect(api).toBeTruthy();
    expect(typeof api.analyzeFbaFunctionProfile).toBe('function');

    // Trial-level observations array with clear Attention primary function
    const trialObs = [
      { function: 'ATT', behaviorOccurred: true },
      { function: 'ATT', behaviorOccurred: true },
      { function: 'ATT', behaviorOccurred: true },
      { function: 'ATT', behaviorOccurred: false }, // 3/4 = 0.75
      { function: 'ESC', behaviorOccurred: true },
      { function: 'ESC', behaviorOccurred: false },
      { function: 'ESC', behaviorOccurred: false },
      { function: 'ESC', behaviorOccurred: false }, // 1/4 = 0.25
      { function: 'TAN', behaviorOccurred: false },
      { function: 'TAN', behaviorOccurred: false }, // 0/2 = 0.00
      { function: 'AUT', behaviorOccurred: true },
      { function: 'AUT', behaviorOccurred: false },
      { function: 'AUT', behaviorOccurred: false },
      { function: 'AUT', behaviorOccurred: false },
      { function: 'AUT', behaviorOccurred: false }, // 1/5 = 0.20
    ];
    const res = api.analyzeFbaFunctionProfile({
      observations: trialObs,
      baselineRates: [8, 9, 7, 10, 8], // min = 7, mean = 8.4
      interventionRates: [6, 5, 4, 3, 2], // all 5 strictly < 7 => PND = 100%, mean = 4.0, slope = -1.0
    });

    expect(res.byCode.ATT.probability).toBeCloseTo(0.75, 6);
    expect(res.byCode.ESC.probability).toBeCloseTo(0.25, 6);
    expect(res.byCode.TAN.probability).toBeCloseTo(0.0, 6);
    expect(res.byCode.AUT.probability).toBeCloseTo(0.20, 6);
    expect(res.primaryFunction.code).toBe('ATT');
    expect(res.differentiationMargin).toBeCloseTo(0.50, 6);
    expect(res.isDifferentiated).toBe(true);

    // Exact Single-Case PND & trend metrics
    expect(res.singleCase.baselineMin).toBe(7);
    expect(res.singleCase.baselineMean).toBeCloseTo(8.4, 5);
    expect(res.singleCase.interventionMean).toBeCloseTo(4.0, 5);
    expect(res.singleCase.nonOverlappingCount).toBe(5);
    expect(res.singleCase.pndPct).toBeCloseTo(100, 5);
    expect(res.singleCase.pndCategory).toBe('Highly effective');
    expect(res.singleCase.percentReduction).toBeCloseTo(((8.4 - 4.0) / 8.4) * 100, 2);
    expect(res.singleCase.interventionSlope).toBeCloseTo(-1.0, 5);

    // Partial overlap PND: tie at baseline minimum counts as overlapping (not strictly below min)
    const partial = api.analyzeFbaFunctionProfile({
      observations: {
        ATT: { occurrences: 2, opportunities: 10 },
        ESC: { occurrences: 8, opportunities: 10 },
        TAN: { occurrences: 1, opportunities: 10 },
        AUT: { occurrences: 2, opportunities: 10 },
      },
      baselineRates: [6, 8, 7, 9], // min = 6
      interventionRates: [7, 6, 5, 4], // strictly < 6 => 2 of 4 = 50%
    });
    expect(partial.primaryFunction.code).toBe('ESC');
    expect(partial.singleCase.nonOverlappingCount).toBe(2);
    expect(partial.singleCase.pndPct).toBeCloseTo(50, 5);
    expect(partial.singleCase.pndCategory).toBe('Questionable');

    // Malformed inputs clamp cleanly without NaN
    const bad = api.analyzeFbaFunctionProfile({ observations: null, baselineRates: [NaN], interventionRates: [-5] });
    expect(Number.isFinite(bad.primaryFunction.probability)).toBe(true);
    expect(Number.isFinite(bad.singleCase.pndPct)).toBe(true);
  });

  it('mounts SchoolBehaviorFbaCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px controls & stub guard', () => {
    loadTool('stem_lab/stem_tool_schoolbehaviortoolkit.js', 'schoolBehaviorToolkit');
    const { SchoolBehaviorFbaCanvas } = window.__alloSchoolBehaviorPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.8, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(SchoolBehaviorFbaCanvas, { React, isDark: true }));
      const cv = m.host.querySelector('canvas[data-sbt-fba-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledInputs(m.host, 9);

      React.act(() => { m.host.querySelector('button[data-sbt-fba-preset="attention_cico"]').click(); });
      expect(m.host.textContent).toContain('Attention');

      React.act(() => { m.host.querySelector('button[data-sbt-fba-view="pnd"]').click(); });
      React.act(() => { m.host.querySelector('button[data-sbt-fba-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-sbt-fba-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-sbt-fba-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(SchoolBehaviorFbaCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);

    const html = renderTool('schoolBehaviorToolkit', { schoolBehaviorToolkit: { activeSection: 'fba' } });
    expect(html).toContain('data-sbt-fba-pnd-lab="true"');
  });
});

describe('Wave 11 Edu-Psych — +0 ARIA Delta & Zero Unregistered i18n Keys', () => {
  const FILES = [
    'stem_tool_learning_lab.js',
    'stem_tool_assessmentliteracy.js',
    'stem_tool_behaviorlab.js',
    'stem_tool_schoolbehaviortoolkit.js',
  ];

  it.each(FILES)('%s adds +0 hardcoded ARIA strings above baseline', (file) => {
    const src = readSource(path.join('stem_lab', file));
    const hits = ariaGate.scan(src);
    const allowed = ariaBaseline[file] || 0;
    expect(hits.length, `${file} ARIA findings (${hits.length}) exceeded baseline (${allowed})`).toBeLessThanOrEqual(allowed);
  });

  it('adds zero unregistered __alloT keys across all 4 tools', () => {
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
    for (const file of FILES) {
      const src = readSource(path.join('stem_lab', file));
      const missing = [];
      for (let m = keyRe.exec(src); m; m = keyRe.exec(src)) {
        const reg = stemReg[m[2]] || {};
        if (lookup(reg, m[3]) === undefined) missing.push(`${m[2]}.${m[3]}`);
      }
      expect(missing, `${file} has unregistered __alloT keys`).toEqual([]);
    }
  });
});
