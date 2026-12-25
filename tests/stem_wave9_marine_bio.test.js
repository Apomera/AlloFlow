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

function withHiDpiAndRO(dprValue, fn) {
  const setTransform = vi.fn();
  const fillRect = vi.fn();
  const beginPath = vi.fn();
  const fakeCtx = new Proxy({ setTransform, fillRect, beginPath }, {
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
    return fn({ setTransform, fillRect, beginPath, observeSpy, disconnectSpy });
  } finally {
    getCtxSpy.mockRestore();
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: origDpr });
    globalThis.ResizeObserver = OrigRO;
  }
}

function makeMockGraphAccess() {
  const state = { playingKey: null, calls: [] };
  const api = {
    describeGraph: vi.fn((samples, opts) => {
      state.calls.push(['describeGraph', samples.length, opts && opts.name]);
      return { text: `Described ${(opts && opts.name) || 'series'} (${samples.length} pts).`, points: [] };
    }),
    sonifyPlan: vi.fn((samples, opts) => {
      state.calls.push(['sonifyPlan', samples.length, opts]);
      return { duration: 2, segments: [[{ t: 0, freq: 240 }, { t: 2, freq: 620 }]], cues: [] };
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

beforeEach(() => {
  resetStemLab();
  delete window.__alloCephalopodPure;
  delete window.__alloCoralReefPure;
  delete window.__alloAlphaFoldPure;
  delete window.__alloPerceptionPure;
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

describe('Wave 9 — Cephalopod Jet Propulsion, Chromatophore Camouflage & HiDPI Biomech Canvas', () => {
  const src = readSource('stem_lab/stem_tool_cephalopodlab.js');

  it('computes unsteady momentum-flux jet impulse, drag-reduced burst speed, and exact Froude efficiency', () => {
    const cfg = loadTool('stem_lab/stem_tool_cephalopodlab.js', 'cephalopodLab');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloCephalopodPure;
    expect(api).toBeTruthy();
    expect(typeof api.simulateCephalopodJetPropulsion).toBe('function');

    const noDrag = api.simulateCephalopodJetPropulsion({
      mantleVolumeL: 0.4, funnelDiamMm: 22, pulseDurationS: 0.35, bodyMassKg: 3.0, dragCdA: 0,
    });
    const rho = 1025;
    const area = Math.PI * Math.pow(0.011, 2);
    const vj = (0.4e-3 / 0.35) / area;
    const expectedImpulse = rho * area * vj * vj * 0.35;
    const expectedMeanThrust = rho * area * vj * vj;
    expect(noDrag.jetVelocityMs).toBeCloseTo(vj, 6);
    expect(noDrag.jetImpulseNs).toBeCloseTo(expectedImpulse, 6);
    expect(noDrag.peakThrustN).toBeCloseTo(expectedMeanThrust * (Math.PI / 2), 5);
    expect(noDrag.burstSpeedMs).toBeCloseTo(expectedImpulse / 3.0, 4);
    expect(noDrag.froudeEfficiency).toBeCloseTo((2 * noDrag.burstSpeedMs) / (noDrag.burstSpeedMs + vj), 6);

    // Hydrodynamic drag reduces peak burst escape speed below ideal J/m
    const withDrag = api.simulateCephalopodJetPropulsion({
      mantleVolumeL: 0.4, funnelDiamMm: 22, pulseDurationS: 0.35, bodyMassKg: 3.0, dragCdA: 0.025,
    });
    expect(withDrag.burstSpeedMs).toBeLessThan(noDrag.burstSpeedMs);
    expect(withDrag.froudeEfficiency).toBeGreaterThan(0);
    expect(withDrag.froudeEfficiency).toBeLessThan(1);
    expect(withDrag.thrustCurve.length).toBeGreaterThan(20);

    // Narrower funnel nozzle increases exit speed & peak thrust for same mantle volume & duration
    const narrow = api.simulateCephalopodJetPropulsion({
      mantleVolumeL: 0.4, funnelDiamMm: 14, pulseDurationS: 0.35, bodyMassKg: 3.0, dragCdA: 0.012,
    });
    expect(narrow.jetVelocityMs).toBeGreaterThan(withDrag.jetVelocityMs);
    expect(narrow.peakThrustN).toBeGreaterThan(withDrag.peakThrustN);

    // Malformed inputs clamp cleanly without NaN
    const bad = api.simulateCephalopodJetPropulsion({ mantleVolumeL: NaN, funnelDiamMm: -5, pulseDurationS: Infinity, bodyMassKg: 0, dragCdA: -1 });
    expect(Number.isFinite(bad.jetImpulseNs)).toBe(true);
    expect(Number.isFinite(bad.froudeEfficiency)).toBe(true);
  });

  it('models subtractive chromatophores + structural iridophore reflectance and predator Delta E detection risk', () => {
    loadTool('stem_lab/stem_tool_cephalopodlab.js', 'cephalopodLab');
    const api = window.__alloCephalopodPure;
    expect(typeof api.computeChromatophoreCamouflage).toBe('function');

    const pale = api.computeChromatophoreCamouflage({ bgLuma: 70, bgHueDeg: 45, yellowPct: 10, redPct: 5, brownPct: 5, iridophorePct: 0 });
    const dark = api.computeChromatophoreCamouflage({ bgLuma: 70, bgHueDeg: 45, yellowPct: 10, redPct: 5, brownPct: 90, iridophorePct: 0 });
    expect(dark.skinLuma).toBeLessThan(pale.skinLuma);
    expect(dark.deltaE).toBeGreaterThan(pale.deltaE);
    expect(dark.predatorDetectionRisk).toBeGreaterThan(pale.predatorDetectionRisk);
    expect(dark.camouflageScore).toBeLessThan(pale.camouflageScore);

    // Yellow sacs selectively absorb blue; iridophores boost structural blue-green reflectance
    const lowYel = api.computeChromatophoreCamouflage({ bgLuma: 50, bgHueDeg: 40, yellowPct: 0, redPct: 0, brownPct: 0, iridophorePct: 0 });
    const highYel = api.computeChromatophoreCamouflage({ bgLuma: 50, bgHueDeg: 40, yellowPct: 90, redPct: 0, brownPct: 0, iridophorePct: 0 });
    expect(highYel.reflectance.b).toBeLessThan(lowYel.reflectance.b);

    const highIrid = api.computeChromatophoreCamouflage({ bgLuma: 40, bgHueDeg: 180, yellowPct: 20, redPct: 10, brownPct: 60, iridophorePct: 90 });
    const noIrid = api.computeChromatophoreCamouflage({ bgLuma: 40, bgHueDeg: 180, yellowPct: 20, redPct: 10, brownPct: 60, iridophorePct: 0 });
    expect(highIrid.reflectance.b).toBeGreaterThan(noIrid.reflectance.b);
    expect(highIrid.reflectance.g).toBeGreaterThan(noIrid.reflectance.g);
    expect(['cryptic', 'moderate', 'high']).toContain(highIrid.riskBand);
  });

  it('mounts CephalopodBiomechCanvas with clamped HiDPI DPR [1, 2.5], ResizeObserver, 44px controls, reduced-motion guard, and stubbed-canvas safety', () => {
    loadTool('stem_lab/stem_tool_cephalopodlab.js', 'cephalopodLab');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('Math.max(1, Math.min(2.5,');
    const api = window.__alloCephalopodPure;

    withHiDpiAndRO(4, ({ setTransform, observeSpy, disconnectSpy }) => {
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(11);
      const m = mountReact(React.createElement(api.CephalopodBiomechCanvas, { React, isDark: true, isContrast: false, reduceMotion: true }));
      const cv = m.host.querySelector('canvas[data-cephalopod-biomech-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();
      // Reduced motion skips rAF scheduling
      expect(rafSpy).not.toHaveBeenCalled();

      const buttons = [...m.host.querySelectorAll('button')];
      expect(buttons.length).toBeGreaterThanOrEqual(6);
      buttons.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-ceph-biomech-mode="camo"]').click(); });
      expect(m.host.textContent).toContain('predator detection risk');

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();

      // .reduce-motion class and document.hidden also suppress rAF scheduling
      document.documentElement.classList.add('reduce-motion');
      const mRm = mountReact(React.createElement(api.CephalopodBiomechCanvas, { React, isDark: true, reduceMotion: false }));
      expect(rafSpy).not.toHaveBeenCalled();
      mRm.unmount();
      document.documentElement.classList.remove('reduce-motion');

      const hiddenSpy = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
      const mHid = mountReact(React.createElement(api.CephalopodBiomechCanvas, { React, isDark: true, reduceMotion: false }));
      expect(rafSpy).not.toHaveBeenCalled();
      mHid.unmount();
      hiddenSpy.mockRestore();
    });

    // Stubbed canvas without fillRect/beginPath never throws
    const stubSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    expect(() => {
      const m = mountReact(React.createElement(api.CephalopodBiomechCanvas, { React, reduceMotion: true }));
      m.unmount();
    }).not.toThrow();
    stubSpy.mockRestore();
  });
});

describe('Wave 9 — Coral Reef Carbonate Chemistry, NOAA DHW Bleaching & GraphAccess Phase Canvas', () => {
  const src = readSource('stem_lab/stem_tool_coralreef.js');

  it('computes carbonate chemistry pH/Omega_arag acidification, (Omega-1) calcification scaling, and NOAA 4 & 8 DHW thresholds', () => {
    const cfg = loadTool('stem_lab/stem_tool_coralreef.js', 'coralReef');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloCoralReefPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeCoralAcidificationAndBleaching).toBe('function');

    const pre = api.computeCoralAcidificationAndBleaching({ pCO2ppm: 280, tempAnomalyC: 0, durationWeeks: 0, lightStress: 0.4 });
    const today = api.computeCoralAcidificationAndBleaching({ pCO2ppm: 420, tempAnomalyC: 1.0, durationWeeks: 4, lightStress: 0.5 });
    const severe = api.computeCoralAcidificationAndBleaching({ pCO2ppm: 650, tempAnomalyC: 2.0, durationWeeks: 5, lightStress: 0.8 });
    const dissolution = api.computeCoralAcidificationAndBleaching({ pCO2ppm: 4000, tempAnomalyC: 1.5, durationWeeks: 6, lightStress: 0.6 });

    expect(pre.pH).toBeCloseTo(8.18, 2);
    expect(pre.omegaArag).toBeCloseTo(4.2, 2);
    expect(pre.calcificationRatePct).toBeCloseTo(100, 1);
    expect(pre.dhw).toBe(0);
    expect(pre.bleachingStatus).toBe('no-stress');
    expect(pre.bleachingThresholdReached).toBe(false);

    // Acidification lowers pH, Omega_arag, and calcification proportionally to (Omega - 1)
    expect(today.pH).toBeLessThan(pre.pH);
    expect(today.omegaArag).toBeLessThan(pre.omegaArag);
    expect(today.calcificationRelative).toBeCloseTo((today.omegaArag - 1) / (4.2 - 1), 6);
    expect(severe.omegaArag).toBeLessThan(today.omegaArag);
    expect(dissolution.omegaArag).toBeLessThan(1.0);
    expect(dissolution.netDissolution).toBe(true);
    expect(dissolution.calcificationRelative).toBeLessThan(0);

    // Exact NOAA DHW thresholds at 4 and 8 degC-weeks
    expect(today.dhw).toBeCloseTo(4.0, 6);
    expect(today.bleachingThresholdReached).toBe(true);
    expect(today.mortalityThresholdReached).toBe(false);
    expect(today.bleachingStatus).toBe('bleaching-likely');

    const below4 = api.computeCoralAcidificationAndBleaching({ pCO2ppm: 420, tempAnomalyC: 0.9, durationWeeks: 4, lightStress: 0.5 });
    expect(below4.dhw).toBeCloseTo(3.6, 6);
    expect(below4.bleachingThresholdReached).toBe(false);
    expect(below4.bleachingStatus).toBe('watch');

    expect(severe.dhw).toBeCloseTo(10.0, 6);
    expect(severe.mortalityThresholdReached).toBe(true);
    expect(severe.bleachingStatus).toBe('severe-mortality');

    // Light stress amplifies effective heat-bleaching risk
    const lowLight = api.computeCoralAcidificationAndBleaching({ pCO2ppm: 420, tempAnomalyC: 1.5, durationWeeks: 4, lightStress: 0.1 });
    const highLight = api.computeCoralAcidificationAndBleaching({ pCO2ppm: 420, tempAnomalyC: 1.5, durationWeeks: 4, lightStress: 0.95 });
    expect(highLight.bleachingRiskPct).toBeGreaterThan(lowLight.bleachingRiskPct);
  });

  it('mounts CoralCarbonateDhwCanvas wired to __alloGraphAccess with clamped DPR, ResizeObserver, and 44px climate presets', () => {
    loadTool('stem_lab/stem_tool_coralreef.js', 'coralReef');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('Math.max(1, Math.min(2.5,');
    const api = window.__alloCoralReefPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.2, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.CoralCarbonateDhwCanvas, { React, theme: 'dark', isDark: true }));
      const cv = m.host.querySelector('canvas[data-coral-carbonate-dhw-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      const buttons = [...m.host.querySelectorAll('button')];
      expect(buttons.length).toBeGreaterThanOrEqual(6);
      buttons.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-coral-climate-preset="preindustrial"]').click(); });
      expect(m.host.textContent).toContain('280 ppm');
      React.act(() => { m.host.querySelector('button[data-coral-climate-preset="plus25"]').click(); });
      expect(m.host.textContent).toContain('650 ppm');

      React.act(() => { m.host.querySelector('button[data-coral-dhw-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-coral-dhw-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-coral-dhw-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalled();
      expect(ga.playPlan).toHaveBeenCalled();

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    });

    // Stubbed canvas without fillRect/beginPath never throws
    const stubSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    expect(() => {
      const m = mountReact(React.createElement(api.CoralCarbonateDhwCanvas, { React }));
      m.unmount();
    }).not.toThrow();
    stubSpy.mockRestore();
  });
});

describe('Wave 9 — AlphaFold pLDDT Bands, Ramachandran Classifier, PAE Heatmap & GraphAccess Canvas', () => {
  const src = readSource('stem_lab/stem_tool_alphafold.js');

  it('classifies pLDDT bands, Ramachandran steric regions, and intra- vs inter-domain PAE symmetry', () => {
    const cfg = loadTool('stem_lab/stem_tool_alphafold.js', 'alphaFoldExplorer');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloAlphaFoldPure;
    expect(api).toBeTruthy();
    expect(typeof api.analyzeProteinStructureConfidence).toBe('function');

    // Explicit Ramachandran region classification
    expect(api.classifyRamachandran(-63, -43).region).toBe('alpha-helix');
    expect(api.classifyRamachandran(-120, 130).region).toBe('beta-sheet');
    expect(api.classifyRamachandran(58, 46).region).toBe('left-handed-alpha');
    expect(api.classifyRamachandran(95, -95).region).toBe('outlier');
    expect(api.classifyRamachandran(95, -95).outlier).toBe(true);

    // Preset 1: Ubiquitin globular -> high pLDDT, single rigid domain, low intra-domain PAE, 0 outliers
    const ubq = api.analyzeProteinStructureConfidence(api.ALPHAFOLD_PRESETS.ubiquitin);
    expect(ubq.meanPlddt).toBeGreaterThan(90);
    expect(ubq.plddtBands.counts.veryHigh).toBeGreaterThan(15);
    expect(ubq.ramachandran.counts.alphaHelix).toBeGreaterThan(0);
    expect(ubq.ramachandran.counts.betaSheet).toBeGreaterThan(0);
    expect(ubq.ramachandran.counts.leftHandedAlpha).toBeGreaterThan(0);
    expect(ubq.ramachandran.counts.outlier).toBe(0);
    expect(ubq.pae.meanIntraDomainPae).toBeLessThan(5);
    expect(ubq.pae.symmetryRmsd).toBeCloseTo(0, 8);
    expect(ubq.pae.packingAssessment).toBe('single-domain-rigid');

    // Preset 2: Calmodulin 2-domain flexible linker -> inter-domain PAE much higher than intra-domain PAE
    const cam = api.analyzeProteinStructureConfidence(api.ALPHAFOLD_PRESETS.calmodulin);
    expect(cam.pae.meanInterDomainPae).not.toBeNull();
    expect(cam.pae.meanInterDomainPae).toBeGreaterThan(cam.pae.meanIntraDomainPae + 10);
    expect(cam.pae.symmetryRmsd).toBeCloseTo(0, 8);
    expect(cam.pae.packingAssessment).toBe('multi-domain-flexible');

    // Preset 3: IDP -> majority disordered (<50 pLDDT) with steric outliers
    const idp = api.analyzeProteinStructureConfidence(api.ALPHAFOLD_PRESETS.idp);
    expect(idp.disorderedFraction).toBeGreaterThan(0.5);
    expect(idp.ramachandran.counts.outlier).toBeGreaterThan(0);
    expect(idp.pae.packingAssessment).toBe('disordered');
  });

  it('mounts AlphaFoldPaeRamachandranCanvas wired to __alloGraphAccess with clamped DPR, ResizeObserver, and 44px presets', () => {
    loadTool('stem_lab/stem_tool_alphafold.js', 'alphaFoldExplorer');
    expect(src).toContain('window.AlloStemTheme');
    const api = window.__alloAlphaFoldPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.AlphaFoldPaeRamachandranCanvas, { React, theme: 'dark', isDark: true }));
      const cv = m.host.querySelector('canvas[data-alphafold-rama-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      const buttons = [...m.host.querySelectorAll('button')];
      expect(buttons.length).toBeGreaterThanOrEqual(5);
      buttons.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-alphafold-rama-preset="calmodulin"]').click(); });
      expect(m.host.textContent).toContain('multi-domain-flexible');

      React.act(() => { m.host.querySelector('button[data-alphafold-rama-preset="idp"]').click(); });
      expect(m.host.textContent).toContain('disordered');

      React.act(() => { m.host.querySelector('button[data-alphafold-rama-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-alphafold-rama-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-alphafold-rama-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalled();
      expect(ga.playPlan).toHaveBeenCalled();

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    });

    // Stubbed canvas without fillRect/beginPath never throws
    const stubSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    expect(() => {
      const m = mountReact(React.createElement(api.AlphaFoldPaeRamachandranCanvas, { React }));
      m.unmount();
    }).not.toThrow();
    stubSpy.mockRestore();
  });
});

describe('Wave 9 — Perception Weber-Fechner, Stevens Power Law, Opponent-Process LMS & GraphAccess Canvas', () => {
  const src = readSource('stem_lab/stem_tool_perception.js');

  it('verifies exact Weber JND threshold, Fechner log law, Stevens power law scaling, and LMS opponent channels', () => {
    const cfg = loadTool('stem_lab/stem_tool_perception.js', 'perceptionLab');
    expect(cfg.themeMode).toBe('native');
    const api = window.__alloPerceptionPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeWeberFechnerPsychophysics).toBe('function');

    // Weber fraction deltaI / I vs threshold k = 0.08
    const sub = api.computeWeberFechnerPsychophysics({ modality: 'brightness', baseIntensity: 100, deltaIntensity: 6, weberK: 0.08, stevensExp: 0.33 });
    const sup = api.computeWeberFechnerPsychophysics({ modality: 'brightness', baseIntensity: 100, deltaIntensity: 10, weberK: 0.08, stevensExp: 0.33 });
    expect(sub.weberFraction).toBeCloseTo(0.06, 6);
    expect(sub.jndThresholdDeltaI).toBeCloseTo(8.0, 6);
    expect(sub.isDetectable).toBe(false);
    expect(sup.weberFraction).toBeCloseTo(0.10, 6);
    expect(sup.isDetectable).toBe(true);
    expect(sup.detectionProbability).toBeGreaterThan(sub.detectionProbability);

    // Fechner logarithmic law: equal intensity ratios yield equal sensation increments
    const f1 = api.computeWeberFechnerPsychophysics({ modality: 'brightness', baseIntensity: 20, deltaIntensity: 20, weberK: 0.08 });
    const f2 = api.computeWeberFechnerPsychophysics({ modality: 'brightness', baseIntensity: 100, deltaIntensity: 100, weberK: 0.08 });
    expect(f1.fechnerDeltaS).toBeCloseTo(f2.fechnerDeltaS, 8);
    expect(f1.fechnerLog).toBeCloseTo(Math.log(20), 6);

    // Stevens power-law scaling: compressive (n < 1), linear (n = 1), expansive (n > 1)
    const comp = api.computeWeberFechnerPsychophysics({ modality: 'brightness', baseIntensity: 16, stevensExp: 0.5 });
    const lin = api.computeWeberFechnerPsychophysics({ modality: 'length', baseIntensity: 16, stevensExp: 1.0 });
    const expv = api.computeWeberFechnerPsychophysics({ modality: 'weight', baseIntensity: 16, stevensExp: 1.5 });
    expect(comp.stevensSensation).toBeCloseTo(4, 6);
    expect(comp.stevensRegime).toBe('compressive');
    expect(lin.stevensSensation).toBeCloseTo(16, 6);
    expect(lin.stevensRegime).toBe('linear');
    expect(expv.stevensSensation).toBeCloseTo(64, 6);
    expect(expv.stevensRegime).toBe('expansive');

    // Opponent-process LMS -> Luminance / R-G / B-Y transform
    const gray = api.computeOpponentChannels({ l: 0.5, m: 0.5, s: 0.5 });
    expect(gray.luminance).toBeCloseTo(0.5, 6);
    expect(gray.redGreen).toBeCloseTo(0, 6);
    expect(gray.blueYellow).toBeCloseTo(0, 6);

    const reddish = api.computeOpponentChannels({ l: 0.9, m: 0.3, s: 0.3 });
    const bluish = api.computeOpponentChannels({ l: 0.2, m: 0.2, s: 0.9 });
    expect(reddish.redGreen).toBeGreaterThan(0.5);
    expect(bluish.blueYellow).toBeGreaterThan(0.5);
  });

  it('mounts PerceptionPsychophysicsCanvas wired to __alloGraphAccess with clamped DPR, ResizeObserver, and 44px controls', () => {
    loadTool('stem_lab/stem_tool_perception.js', 'perceptionLab');
    expect(src).toContain('window.AlloStemTheme');
    const api = window.__alloPerceptionPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.8, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(api.PerceptionPsychophysicsCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-perception-psychophysics-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalled();

      const buttons = [...m.host.querySelectorAll('button')];
      expect(buttons.length).toBeGreaterThanOrEqual(7);
      buttons.forEach((b) => {
        expect(b.getAttribute('type')).toBe('button');
        expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      });

      React.act(() => { m.host.querySelector('button[data-perception-psy-modality="weight"]').click(); });
      expect(m.host.textContent).toContain('expansive');

      React.act(() => { m.host.querySelector('button[data-perception-psy-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-perception-psy-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-perception-psy-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalled();
      expect(ga.playPlan).toHaveBeenCalled();

      m.unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    });

    // Stubbed canvas without fillRect/beginPath never throws
    const stubSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    expect(() => {
      const m = mountReact(React.createElement(api.PerceptionPsychophysicsCanvas, { React }));
      m.unmount();
    }).not.toThrow();
    stubSpy.mockRestore();
  });
});

describe('Wave 9 Marine/Bio — ARIA +0 Delta & i18n Registration Hygiene', () => {
  const TARGETS = [
    'stem_tool_cephalopodlab.js',
    'stem_tool_coralreef.js',
    'stem_tool_alphafold.js',
    'stem_tool_perception.js',
  ];

  it.each(TARGETS)('%s has +0 untranslated ARIA delta above baseline', (file) => {
    const hits = ariaGate.scan(readSource('stem_lab/' + file));
    const allowed = ariaBaseline[file] || 0;
    expect(hits.length).toBeLessThanOrEqual(allowed);
  });

  it.each(TARGETS)('%s has 0 unregistered __alloT keys in ui_strings.js', (file) => {
    const raw = readSource('ui_strings.js');
    const registry = JSON.parse(raw.slice(raw.indexOf('{')).trim().replace(/;$/, '')).stem || {};
    const src = readSource('stem_lab/' + file);
    const re = /__allo(?:[A-Z][A-Za-z0-9]*)?T\((['"])stem\.([A-Za-z0-9_]+)\.([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)\1(?=(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*(?:\r?\n|$))*[,\)])/g;
    const missing = [];
    const seen = new Set();
    for (let m = re.exec(src); m; m = re.exec(src)) {
      const full = m[2] + '.' + m[3];
      if (seen.has(full)) continue;
      seen.add(full);
      let cur = registry[m[2]] || {};
      let ok = true;
      for (const seg of m[3].split('.')) {
        if (!cur || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, seg)) { ok = false; break; }
        cur = cur[seg];
      }
      if (!ok) missing.push(full);
    }
    expect(missing).toEqual([]);
  });

  it('renders native-themed host markup without throwing for all 4 tools', () => {
    loadTool('stem_lab/stem_tool_cephalopodlab.js', 'cephalopodLab');
    loadTool('stem_lab/stem_tool_coralreef.js', 'coralReef');
    loadTool('stem_lab/stem_tool_alphafold.js', 'alphaFoldExplorer');
    loadTool('stem_lab/stem_tool_perception.js', 'perceptionLab');

    expect(renderTool('cephalopodLab', { cephalopodLab: { activeSection: 'jet' } }, { isDark: true, theme: 'dark' })).toContain('data-cephalopod-biomech-canvas="true"');
    expect(renderTool('coralReef', { coralReef: { section: 'science' } }, { isDark: true, theme: 'dark' })).toContain('data-coral-carbonate-dhw-canvas="true"');
    expect(renderTool('alphaFoldExplorer', {}, { isDark: true, theme: 'dark' })).toContain('data-alphafold-rama-canvas="true"');
    expect(renderTool('perceptionLab', {}, { isDark: true, theme: 'dark' })).toContain('data-perception-psychophysics-canvas="true"');
  });
});
