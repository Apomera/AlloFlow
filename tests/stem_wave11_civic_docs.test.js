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
    pointText: vi.fn((p) => (p && p.label) || `x=${p.x}, y=${p.y}`),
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
  delete window.__alloSourcebookPure;
  delete window.__alloPaperTrailPure;
  delete window.__alloLawNavigatorPure;
  delete window.__alloEligibilityPure;
  delete window.__alloGraphAccess;
  delete window.AlloStemTheme;
  delete window.SourcebookProviders;
  delete window.PaperTrailPure;
  document.body.innerHTML = '';
});

afterEach(() => {
  for (const m of activeMounts.splice(0)) {
    try { m.unmount(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

describe('Wave 11 — Sourcebook: Print-DPI, Center-Crop Area Retention & Safe-Zone Canvas', () => {
  it('computes exact center-crop aspect-ratio retention, lost area, DPI blur thresholds & attribution checklist', () => {
    loadTool('stem_lab/stem_tool_sourcebook.js', 'sourcebook');
    const api = window.__alloSourcebookPure;
    expect(api).toBeTruthy();
    expect(typeof api.analyzeVisualSourceFit).toBe('function');

    // 2400x1800 (4:3) center-cropped to 1:1 -> 1800x1800 -> 75% retained, 25% lost; at 6 in wide -> 300 PPI exact
    const sq = api.analyzeVisualSourceFit({ srcWidthPx: 2400, srcHeightPx: 1800, targetPreset: '1:1', printWidthIn: 6, targetDpi: 300 });
    expect(sq.cropWidthPx).toBeCloseTo(1800, 6);
    expect(sq.cropHeightPx).toBeCloseTo(1800, 6);
    expect(sq.retainedAreaFraction).toBeCloseTo(0.75, 6);
    expect(sq.lostAreaFraction).toBeCloseTo(0.25, 6);
    expect(sq.retainedAreaFraction + sq.lostAreaFraction).toBeCloseTo(1, 10);
    expect(sq.effectiveDpi).toBeCloseTo(300, 6);
    expect(sq.upscaleBlurWarning).toBe('none');
    expect(sq.below300Dpi).toBe(false);
    expect(sq.below150Dpi).toBe(false);

    // 2400x1800 cropped to 16:9 -> 2400x1350 -> 75% retained, 25% lost; at 10 in wide -> 240 PPI (moderate upscale warning)
    const wide = api.analyzeVisualSourceFit({ srcWidthPx: 2400, srcHeightPx: 1800, targetPreset: '16:9', printWidthIn: 10, targetDpi: 300 });
    expect(wide.cropWidthPx).toBeCloseTo(2400, 6);
    expect(wide.cropHeightPx).toBeCloseTo(1350, 6);
    expect(wide.retainedAreaFraction).toBeCloseTo(0.75, 6);
    expect(wide.lostAreaFraction).toBeCloseTo(0.25, 6);
    expect(wide.effectiveDpi).toBeCloseTo(240, 6);
    expect(wide.upscaleBlurWarning).toBe('moderate-upscale');
    expect(wide.below300Dpi).toBe(true);
    expect(wide.below150Dpi).toBe(false);

    // 2400x1800 cropped to 3:4 -> 1350x1800 -> 56.25% retained, 43.75% lost; at 12 in wide -> 112.5 PPI (severe blur warning)
    const port = api.analyzeVisualSourceFit({ srcWidthPx: 2400, srcHeightPx: 1800, targetPreset: '3:4', printWidthIn: 12, targetDpi: 300 });
    expect(port.cropWidthPx).toBeCloseTo(1350, 6);
    expect(port.cropHeightPx).toBeCloseTo(1800, 6);
    expect(port.retainedAreaFraction).toBeCloseTo(0.5625, 6);
    expect(port.lostAreaFraction).toBeCloseTo(0.4375, 6);
    expect(port.effectiveDpi).toBeCloseTo(112.5, 6);
    expect(port.upscaleBlurWarning).toBe('severe-blur');
    expect(port.below150Dpi).toBe(true);

    // 2400x1800 cropped to 8:3 -> 2400x900 -> 50% retained, 50% lost
    const banner = api.analyzeVisualSourceFit({ srcWidthPx: 2400, srcHeightPx: 1800, targetPreset: '8:3', printWidthIn: 8, targetDpi: 300 });
    expect(banner.cropWidthPx).toBeCloseTo(2400, 6);
    expect(banner.cropHeightPx).toBeCloseTo(900, 6);
    expect(banner.retainedAreaFraction).toBeCloseTo(0.5, 6);
    expect(banner.lostAreaFraction).toBeCloseTo(0.5, 6);
    expect(banner.presetComparisons).toHaveLength(4);

    // Attribution completeness checklist & CC BY flag
    const fullMeta = api.analyzeVisualSourceFit({
      srcWidthPx: 1600, srcHeightPx: 1600, targetPreset: '1:1', printWidthIn: 4, targetDpi: 300,
      metadata: { title: 'Plate IV', creator: 'Botanical Atlas', sourceUrl: 'https://example.org/4', license: 'CC BY 4.0', rightsType: 'ccby', altTextReviewed: true },
    });
    expect(fullMeta.cropAxis).toBe('none');
    expect(fullMeta.lostAreaFraction).toBe(0);
    expect(fullMeta.attributionChecklist.isComplete).toBe(true);
    expect(fullMeta.attributionChecklist.completenessPct).toBe(100);
    expect(fullMeta.attributionChecklist.ccByRequired).toBe(true);

    // Malformed values clamp safely without NaN
    const bad = api.analyzeVisualSourceFit({ srcWidthPx: NaN, srcHeightPx: -5, printWidthIn: 0, targetDpi: Infinity });
    expect(Number.isFinite(bad.effectiveDpi)).toBe(true);
    expect(Number.isFinite(bad.retainedAreaFraction)).toBe(true);
  });

  it('mounts SourcebookCropDpiCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px controls & stubbed guard', async () => {
    loadTool('stem_lab/stem_tool_sourcebook.js', 'sourcebook');
    const { SourcebookCropDpiCanvas } = window.__alloSourcebookPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;
    window.AlloStemTheme = { palette: () => ({ canvas: '#020617', panel: '#0f172a', ink: '#f8fafc', muted: '#cbd5e1', border: '#334155', buttonBg: '#1e293b', buttonText: '#f8fafc' }) };

    await withHiDpiAndRO(4, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(SourcebookCropDpiCanvas, { React, isDark: true, isContrast: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-sourcebook-crop-dpi-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      assertAllButtons44pxAndLabels(m.host, 13, 4);

      React.act(() => { m.host.querySelector('button[data-sb-crop-preset="8:3"]').click(); });
      React.act(() => { m.host.querySelector('button[data-sb-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-sb-ga-description="true"]').textContent).toContain('8:3');

      React.act(() => { m.host.querySelector('button[data-sb-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(0.5, async ({ setTransform }) => {
      const m = mountReact(React.createElement(SourcebookCropDpiCanvas, { React, isDark: false, reduceMotion: true }));
      expect(m.host.querySelector('canvas').getAttribute('data-hidpi-dpr')).toBe('1');
      expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
    });

    await withHiDpiAndRO(2, async () => {
      expect(() => mountReact(React.createElement(SourcebookCropDpiCanvas, { React, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — PaperTrail: Pre-Offer Privacy Red Flag, 30% Rent Affordability & Budget Risk Canvas', () => {
  it('flags pre-offer SSN/bank requests, computes completion readiness, 30%/50% rent-to-income ratios & paycheck breakdown', () => {
    const cfg = loadTool('stem_lab/stem_tool_papertrail.js', 'paperTrail');
    expect(cfg.themeMode).toBe('native');
    expect(window.PaperTrailPure).toBeTruthy();
    const api = window.__alloPaperTrailPure;
    expect(api).toBeTruthy();
    expect(typeof api.analyzeFormDocumentReadiness).toBe('function');

    // Pre-offer application with 7/10 fields & $20/hr * 40hr/wk = $3466.67/mo gross, $900 rent (26.0% -> affordable)
    const preOffer = api.analyzeFormDocumentReadiness({
      formType: 'jobapp', fieldsCompleted: 7, totalFields: 10, sensitiveFieldStage: 'pre-offer',
      grossHourly: 20, hoursPerWeek: 40, monthlyRent: 900,
    });
    expect(preOffer.privacyRisk.preOfferRedFlag).toBe(true);
    expect(preOffer.privacyRisk.level).toBe('high');
    expect(preOffer.privacyRisk.ssnSafeToShare).toBe(false);
    expect(preOffer.privacyRisk.bankInfoSafeToShare).toBe(false);
    expect(preOffer.readiness.completionPct).toBeCloseTo(70, 4);
    expect(preOffer.readiness.blankSignatureRisk).toBe(true);
    expect(preOffer.paycheck.monthlyGross).toBeCloseTo((20 * 40 * 52) / 12, 1);
    expect(preOffer.paycheck.monthlyEstNet).toBeLessThan(preOffer.paycheck.monthlyGross);
    expect(preOffer.paycheck.monthlyEstNet + preOffer.paycheck.monthlyFederalTax + preOffer.paycheck.monthlyFicaTax)
      .toBeCloseTo(preOffer.paycheck.monthlyGross, 0);
    expect(preOffer.affordability.maxRecommendedRent30Pct).toBeCloseTo(preOffer.paycheck.monthlyGross * 0.30, 1);
    expect(preOffer.affordability.exceeds30PctRule).toBe(false);
    expect(preOffer.affordability.affordabilityBand).toBe('affordable');

    // Post-hire W-4 with 10/10 fields & $1200 rent (34.6% -> cost-burdened)
    const postHire = api.analyzeFormDocumentReadiness({
      formType: 'w4', fieldsCompleted: 10, totalFields: 10, sensitiveFieldStage: 'post-hire-onboarding',
      grossHourly: 20, hoursPerWeek: 40, monthlyRent: 1200,
    });
    expect(postHire.privacyRisk.preOfferRedFlag).toBe(false);
    expect(postHire.privacyRisk.level).toBe('low');
    expect(postHire.privacyRisk.ssnSafeToShare).toBe(true);
    expect(postHire.readiness.completionPct).toBe(100);
    expect(postHire.readiness.blankSignatureRisk).toBe(false);
    expect(postHire.affordability.exceeds30PctRule).toBe(true);
    expect(postHire.affordability.severelyCostBurdened).toBe(false);
    expect(postHire.affordability.affordabilityBand).toBe('cost-burdened');

    // Severe housing burden (>50% gross)
    const severe = api.analyzeFormDocumentReadiness({
      formType: 'lease', fieldsCompleted: 6, totalFields: 6, sensitiveFieldStage: 'verified-lease',
      grossHourly: 15, hoursPerWeek: 35, monthlyRent: 1300,
    });
    expect(severe.affordability.severelyCostBurdened).toBe(true);
    expect(severe.affordability.affordabilityBand).toBe('severely-cost-burdened');
  });

  it('mounts PaperTrailBudgetRiskCanvas in paperTrail home view with HiDPI DPR [1, 2.5], ResizeObserver, 44px controls & __alloGraphAccess', async () => {
    loadTool('stem_lab/stem_tool_papertrail.js', 'paperTrail');
    const { PaperTrailBudgetRiskCanvas } = window.__alloPaperTrailPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    await withHiDpiAndRO(3.5, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('paperTrail', { paperTrail: { view: 'home' } }, { isDark: false, reduceMotion: true });
      const lab = m.host.querySelector('[data-papertrail-budget-risk-lab="true"]');
      expect(lab).toBeTruthy();
      const cv = lab.querySelector('canvas[data-papertrail-budget-risk-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 8, 4);

      React.act(() => { lab.querySelector('button[data-pt-stage="post-hire-onboarding"]').click(); });
      React.act(() => { lab.querySelector('button[data-pt-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(lab.querySelector('[data-pt-ga-description="true"]').textContent).toContain('post-hire-onboarding');

      React.act(() => { lab.querySelector('button[data-pt-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(2, async () => {
      expect(() => mountReact(React.createElement(PaperTrailBudgetRiskCanvas, { React, isContrast: true, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — Law Navigator: IDEA Calendar vs. School-Day Timeline & Procedural-Safeguards Canvas', () => {
  it('computes exact 60-day calendar vs. school-day offsets, 30-day IEP, 365-day annual & 3-year triennial milestones', () => {
    const cfg = loadTool('stem_lab/stem_tool_lawnavigator.js', 'lawNavigator');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloLawNavigatorPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeIdeaTimeline).toBe('function');

    // Federal 60 calendar days from 2026-09-01 -> 2026-10-31; +30d IEP -> 2026-11-30; +365d annual -> 2027-11-30; +3yr triennial -> 2029-10-31
    const cal = api.computeIdeaTimeline({
      consentDateIso: '2026-09-01', evalWindowDays: 60, calendarMode: 'calendar', iepMeetingWindowDays: 30,
    });
    expect(cal.educationalReferenceOnly).toBe(true);
    expect(cal.isLegalAdvice).toBe(false);
    expect(cal.evaluationDueIso).toBe('2026-10-31');
    expect(cal.evaluationCalendarSpanDays).toBe(60);
    expect(cal.evaluationWeekendsSkipped).toBe(0);
    expect(cal.iepMeetingDueIso).toBe('2026-11-30');
    expect(cal.iepMeetingOffsetDays).toBe(90);
    expect(cal.annualReviewDueIso).toBe('2027-11-30');
    expect(cal.annualReviewOffsetDays).toBe(455);
    expect(cal.triennialReevalDueIso).toBe('2029-10-31');
    expect(cal.milestones).toHaveLength(5);
    expect(cal.safeguardsChecklist.length).toBeGreaterThanOrEqual(5);

    // 60 school days (M-F) from Tuesday 2026-09-01 -> 12 weeks = 84 calendar days -> Tuesday 2026-11-24 (24 weekend days skipped)
    const school60 = api.computeIdeaTimeline({
      consentDateIso: '2026-09-01', evalWindowDays: 60, calendarMode: 'school-days', iepMeetingWindowDays: 30,
    });
    expect(school60.evaluationDueIso).toBe('2026-11-24');
    expect(school60.evaluationCalendarSpanDays).toBe(84);
    expect(school60.evaluationWeekendsSkipped).toBe(24);
    expect(school60.iepMeetingDueIso).toBe('2026-12-24');
    expect(school60.triennialReevalDueIso).toBe('2029-11-24');
    expect(school60.modeComparison.deltaCalendarDays).toBe(24);

    // 45 school days from Tuesday 2026-09-01 -> 9 weeks = 63 calendar days -> Tuesday 2026-11-03
    const school45 = api.computeIdeaTimeline({
      consentDateIso: '2026-09-01', evalWindowDays: 45, calendarMode: 'school-days', iepMeetingWindowDays: 30,
    });
    expect(school45.evaluationDueIso).toBe('2026-11-03');
    expect(school45.evaluationCalendarSpanDays).toBe(63);
    expect(school45.evaluationWeekendsSkipped).toBe(18);
  });

  it('mounts LawNavigatorTimelineCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px controls & stubbed guard', async () => {
    loadTool('stem_lab/stem_tool_lawnavigator.js', 'lawNavigator');
    const { LawNavigatorTimelineCanvas } = window.__alloLawNavigatorPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    await withHiDpiAndRO(3, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(LawNavigatorTimelineCanvas, { React, isDark: true, isContrast: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-lawnav-timeline-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);

      assertAllButtons44pxAndLabels(m.host, 14, 3);

      React.act(() => { m.host.querySelector('button[data-ln-calendar-mode="school-days"]').click(); });
      React.act(() => { m.host.querySelector('button[data-ln-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-ln-ga-description="true"]').textContent).toContain('school days');

      React.act(() => { m.host.querySelector('button[data-ln-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    await withHiDpiAndRO(2, async () => {
      expect(() => mountReact(React.createElement(LawNavigatorTimelineCanvas, { React, isContrast: true, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — Eligibility: IDEA 3-Prong vs. Section 504 Triangulation & Safeguard Diagram', () => {
  it('models IDEA 3-prong gate logic, exclusionary-factor safeguard blocking, Section 504 distinction & multi-source convergence', () => {
    const cfg = loadTool('stem_lab/stem_tool_eligibility.js', 'diagnosisEligibility');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloEligibilityPure;
    expect(api).toBeTruthy();
    expect(typeof api.evaluateEligibilityTriangulation).toBe('function');

    // All 3 prongs + exclusionary factors cleared + 4 sources
    const full = api.evaluateEligibilityTriangulation({
      disabilityProng: true, adverseImpactProng: true, sdiNeedProng: true,
      exclusionaryFactorsCleared: true, dataSourcesCount: 4, substantialLimitation504: true,
    });
    expect(full.educationalReferenceOnly).toBe(true);
    expect(full.neverDecidesEligibility).toBe(true);
    expect(full.isLegalOrClinicalAdvice).toBe(false);
    expect(full.idea.allThreeProngsPresent).toBe(true);
    expect(full.idea.ideaThreeProngAligned).toBe(true);
    expect(full.idea.exclusionarySafeguardBlocked).toBe(false);
    expect(full.triangulation.singleSourceWarning).toBe(false);
    expect(full.triangulation.convergenceIndex).toBeGreaterThan(0.8);
    expect(full.warnings).toHaveLength(0);

    // Exclusionary factor uncleared blocks IDEA even when all 3 prongs are toggled
    const blocked = api.evaluateEligibilityTriangulation({
      disabilityProng: true, adverseImpactProng: true, sdiNeedProng: true,
      exclusionaryFactorsCleared: false, dataSourcesCount: 4, substantialLimitation504: false,
    });
    expect(blocked.idea.allThreeProngsPresent).toBe(true);
    expect(blocked.idea.exclusionarySafeguardBlocked).toBe(true);
    expect(blocked.idea.ideaThreeProngAligned).toBe(false);
    expect(blocked.warnings.some((w) => w.id === 'exclusionary-factor')).toBe(true);

    // Section 504 substantial limitation without IDEA SDI need
    const s504 = api.evaluateEligibilityTriangulation({
      disabilityProng: true, adverseImpactProng: false, sdiNeedProng: false,
      exclusionaryFactorsCleared: true, dataSourcesCount: 3, substantialLimitation504: true,
    });
    expect(s504.idea.ideaThreeProngAligned).toBe(false);
    expect(s504.section504.section504PathwayAligned).toBe(true);
    expect(s504.section504.distinctFromIdeaSdi).toBe(true);
    expect(s504.pathwayComparison).toBe('section504-access-modeled');

    // Single-source warning (<2 sources) & monotonic convergence index
    const src1 = api.evaluateEligibilityTriangulation({ disabilityProng: true, adverseImpactProng: true, sdiNeedProng: true, exclusionaryFactorsCleared: true, dataSourcesCount: 1, substantialLimitation504: false });
    const src3 = api.evaluateEligibilityTriangulation({ disabilityProng: true, adverseImpactProng: true, sdiNeedProng: true, exclusionaryFactorsCleared: true, dataSourcesCount: 3, substantialLimitation504: false });
    const src6 = api.evaluateEligibilityTriangulation({ disabilityProng: true, adverseImpactProng: true, sdiNeedProng: true, exclusionaryFactorsCleared: true, dataSourcesCount: 6, substantialLimitation504: false });
    expect(src1.triangulation.singleSourceWarning).toBe(true);
    expect(src1.warnings.some((w) => w.id === 'single-source')).toBe(true);
    expect(src1.triangulation.convergenceIndex).toBeLessThan(src3.triangulation.convergenceIndex);
    expect(src3.triangulation.convergenceIndex).toBeLessThan(src6.triangulation.convergenceIndex);
    expect(src6.triangulation.convergenceIndex).toBe(1);
  });

  it('mounts EligibilityProngCanvas in diagnosisEligibility preserving 3 fieldsets & zero extra checkboxes, with DPR [1, 2.5], ResizeObserver & __alloGraphAccess', async () => {
    loadTool('stem_lab/stem_tool_eligibility.js', 'diagnosisEligibility');
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    await withHiDpiAndRO(3, async ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = await mountToolInteractive('diagnosisEligibility', {}, { isDark: true, reduceMotion: true });
      // Preserves existing prep builder contract: exactly 3 fieldsets, zero text/file inputs
      expect(m.host.querySelectorAll('fieldset')).toHaveLength(3);
      expect(m.host.querySelector('textarea,input[type="text"],input[type="file"],[contenteditable="true"]')).toBeNull();

      const lab = m.host.querySelector('[data-elig-prong-lab="true"]');
      expect(lab).toBeTruthy();
      expect(lab.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
      const cv = lab.querySelector('canvas[data-elig-prong-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      assertAllButtons44pxAndLabels(lab, 13, 1);

      React.act(() => { lab.querySelector('button[data-elig-toggle="exclusionaryFactorsCleared"]').click(); });
      expect(lab.querySelector('[data-elig-prong-warnings]')).toBeTruthy();

      React.act(() => { lab.querySelector('button[data-elig-ga-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(lab.querySelector('[data-elig-ga-description="true"]').textContent).toContain('never decides eligibility');

      React.act(() => { lab.querySelector('button[data-elig-ga-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(observeSpy.mock.calls.length);
    });

    const { EligibilityProngCanvas } = window.__alloEligibilityPure;
    await withHiDpiAndRO(2, async () => {
      expect(() => mountReact(React.createElement(EligibilityProngCanvas, { React, isContrast: true, reduceMotion: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 11 — Civic Docs Quality Gates (+0 ARIA delta, AlloStemTheme, Reduced Motion)', () => {
  const files = [
    'stem_tool_sourcebook.js',
    'stem_tool_papertrail.js',
    'stem_tool_lawnavigator.js',
    'stem_tool_eligibility.js',
  ];

  it.each(files)('%s maintains +0 untranslated ARIA delta above baseline', (file) => {
    const src = readSource('stem_lab/' + file);
    const hits = ariaGate.scan(src);
    const allowed = ariaBaseline[file] || 0;
    expect(hits.length, `${file} ARIA hits exceeded baseline ${allowed}`).toBeLessThanOrEqual(allowed);
  });

  it.each(files)('%s references window.AlloStemTheme, document.hidden and reduce-motion guards', (file) => {
    const src = readSource('stem_lab/' + file);
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('document.hidden');
    expect(src).toContain('reduce-motion');
    expect(src).toContain('prefers-reduced-motion: reduce');
  });

  it('keeps Sourcebook completely free of collage framing', () => {
    expect(readSource('stem_lab/stem_tool_sourcebook.js').toLowerCase()).not.toContain('collage');
  });
});
