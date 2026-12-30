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
  const fakeCtx = stubbedCanvas
    ? { setTransform }
    : new Proxy({ setTransform, fillRect, beginPath }, {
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
  const state = { playingKey: null };
  const api = {
    describeGraph: vi.fn((samples, opts) => ({
      text: `Described ${(opts && opts.name) || 'series'} (${samples.length} pts).`,
      points: [],
    })),
    sonifyPlan: vi.fn((samples) => ({
      duration: 2,
      segments: [[{ t: 0, freq: 240 }, { t: 2, freq: 640 }]],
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

function assert44pxButtonsAndLabeledRanges(host, minButtons) {
  const buttons = [...host.querySelectorAll('button')];
  expect(buttons.length).toBeGreaterThanOrEqual(minButtons);
  buttons.forEach((b) => {
    expect(b.getAttribute('type')).toBe('button');
    expect(parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });
  const ranges = [...host.querySelectorAll('input[type="range"], select')];
  ranges.forEach((inp) => {
    expect(inp.id).toBeTruthy();
    const lbl = host.querySelector(`label[for="${inp.id}"]`);
    expect(lbl, `missing <label htmlFor="${inp.id}">`).toBeTruthy();
  });
}

beforeEach(() => {
  resetStemLab();
  delete window.__alloPetsPure;
  delete window.__alloEchoTrainerPure;
  delete window.__alloOrganismIdPure;
  delete window.__alloA11yAuditorPure;
  delete window.__alloA11yPure;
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

describe('Wave 10 — Pets Lab Kleiber Allometric Metabolism (70 M^0.75) & HiDPI Canvas', () => {
  const src = readSource('stem_lab/stem_tool_pets.js');

  it('computes exact Kleiber RER = 70 * M^0.75, MER = k * RER, hydration, and sublinear M^-0.25 scaling', () => {
    const cfg = loadTool('stem_lab/stem_tool_pets.js', 'petsLab');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('Math.max(1, Math.min(2.5,');

    const api = window.__alloPetsPure;
    expect(api).toBeTruthy();
    expect(typeof api.computePetMetabolicNeeds).toBe('function');

    const kg1 = api.computePetMetabolicNeeds({ weightKg: 1, species: 'dog', lifeStage: 'adult_neutered' });
    const kg2 = api.computePetMetabolicNeeds({ weightKg: 2, species: 'dog', activityFactor: 1.6 });
    const kg16 = api.computePetMetabolicNeeds({ weightKg: 16, species: 'dog', activityFactor: 1.6 });
    const kg32 = api.computePetMetabolicNeeds({ weightKg: 32, species: 'dog', activityFactor: 1.6 });

    expect(kg1.rerKcalDay).toBeCloseTo(70, 8);
    expect(kg1.merKcalDay).toBeCloseTo(70 * 1.6, 8);
    expect(kg16.rerKcalDay).toBeCloseTo(70 * Math.pow(16, 0.75), 8); // exact 560 kcal/day
    expect(kg16.rerKcalDay).toBeCloseTo(560, 8);

    // Exact sublinear allometric scaling: 16x body mass (2 kg -> 32 kg) gives 8x total RER and 0.5x mass-specific RER/M
    expect(kg32.rerKcalDay / kg2.rerKcalDay).toBeCloseTo(8.0, 6);
    expect(kg32.rerPerKg / kg2.rerPerKg).toBeCloseTo(0.5, 6);
    expect(kg32.rerPerKg).toBeLessThan(kg2.rerPerKg);
    expect(kg32.rerPerKg).toBeCloseTo(70 * Math.pow(32, -0.25), 8);

    // Active life stage increases MER & daily hydration
    const active = api.computePetMetabolicNeeds({ weightKg: 16, species: 'dog', lifeStage: 'active_working' });
    expect(active.merKcalDay).toBeGreaterThan(kg16.merKcalDay);
    expect(active.hydrationMlDay).toBeGreaterThan(kg16.hydrationMlDay);

    // Rabbit carries higher water turnover per kcal than dog at equal MER multiplier
    const rabbit = api.computePetMetabolicNeeds({ weightKg: 2, species: 'rabbit', activityFactor: 1.6 });
    expect(rabbit.hydrationMlDay).toBeGreaterThan(kg2.hydrationMlDay);

    // Malformed inputs clamp cleanly without NaN
    const bad = api.computePetMetabolicNeeds({ weightKg: NaN, species: 'dragon', activityFactor: -10 });
    expect(Number.isFinite(bad.rerKcalDay)).toBe(true);
    expect(Number.isFinite(bad.hydrationMlDay)).toBe(true);
    expect(bad.educationalFraming).toMatch(/veterinarian/i);
  });

  it('mounts PetsKleiberMetabolismCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px buttons & stub guard', () => {
    loadTool('stem_lab/stem_tool_pets.js', 'petsLab');
    const { PetsKleiberMetabolismCanvas } = window.__alloPetsPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(4, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(PetsKleiberMetabolismCanvas, { React, isDark: true, isContrast: false }));
      const cv = m.host.querySelector('canvas[data-pets-kleiber-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledRanges(m.host, 9);

      React.act(() => { m.host.querySelector('button[data-pets-kleiber-preset="giant_dog"]').click(); });
      expect(m.host.textContent).toContain('60.0 kg');

      React.act(() => { m.host.querySelector('button[data-pets-kleiber-mode="specific"]').click(); });
      React.act(() => { m.host.querySelector('button[data-pets-kleiber-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-pets-kleiber-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-pets-kleiber-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(0.5, ({ setTransform }) => {
      const m = mountReact(React.createElement(PetsKleiberMetabolismCanvas, { React, isContrast: true }));
      expect(m.host.querySelector('canvas').getAttribute('data-hidpi-dpr')).toBe('1');
      expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(PetsKleiberMetabolismCanvas, { React }))).not.toThrow();
    }, true);

    // Mounted inside Pets Lab's nutrition view cleanly
    const html = renderTool('petsLab', { petsLab: { view: 'nutrition' } });
    expect(html).toContain('data-pets-kleiber-lab="true"');
  });
});

describe('Wave 10 — Echo Trainer Sabine RT60, 2d/c Echo Delay, Return Loss & Doppler Canvas', () => {
  const src = readSource('stem_lab/stem_tool_echotrainer.js');

  it('computes exact Sabine RT60, c(T) speed of sound, 2d/c echo delay, -40 log10(d) return attenuation, and Doppler shift', () => {
    const cfg = loadTool('stem_lab/stem_tool_echotrainer.js', 'echoTrainer');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    expect(src).toContain('new ResizeObserver(');

    const api = window.__alloEchoTrainerPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeRoomAcousticsAndEcho).toBe('function');

    const room = api.computeRoomAcousticsAndEcho({
      roomVolM3: 200, surfaceAreaM2: 200, avgAbsorption: 0.2, targetDistM: 10, tempC: 20, relativeSpeedMs: 0,
    });
    const expectedC = 331.3 + 0.606 * 20; // 343.42 m/s
    expect(room.speedOfSoundMs).toBeCloseTo(expectedC, 8);
    expect(room.rt60S).toBeCloseTo((0.161 * 200) / (200 * 0.2), 8); // exact 0.805 s
    expect(room.echoDelayS).toBeCloseTo((2 * 10) / expectedC, 8);
    expect(room.echoDelayMs).toBeCloseTo(((2 * 10) / expectedC) * 1000, 6);
    expect(room.returnAttenDb).toBeCloseTo(-40 * Math.log10(10), 8); // exact -40 dB
    expect(room.dopplerShiftHz).toBeCloseTo(0, 8);

    // Doubling absorption halves Sabine RT60
    const damped = api.computeRoomAcousticsAndEcho({
      roomVolM3: 200, surfaceAreaM2: 200, avgAbsorption: 0.4, targetDistM: 10, tempC: 20, relativeSpeedMs: 0,
    });
    expect(damped.rt60S).toBeCloseTo(room.rt60S / 2, 8);

    // Warmer air raises speed of sound and shortens echo delay
    const warm = api.computeRoomAcousticsAndEcho({
      roomVolM3: 200, surfaceAreaM2: 200, avgAbsorption: 0.2, targetDistM: 10, tempC: 35, relativeSpeedMs: 0,
    });
    expect(warm.speedOfSoundMs).toBeGreaterThan(room.speedOfSoundMs);
    expect(warm.echoDelayMs).toBeLessThan(room.echoDelayMs);

    // Two-way acoustic Doppler: approaching > source freq, receding < source freq
    const approaching = api.computeRoomAcousticsAndEcho({
      roomVolM3: 200, surfaceAreaM2: 200, avgAbsorption: 0.2, targetDistM: 10, tempC: 20, relativeSpeedMs: 10, sourceFreqHz: 3000,
    });
    const receding = api.computeRoomAcousticsAndEcho({
      roomVolM3: 200, surfaceAreaM2: 200, avgAbsorption: 0.2, targetDistM: 10, tempC: 20, relativeSpeedMs: -10, sourceFreqHz: 3000,
    });
    expect(approaching.echoFreqHz).toBeCloseTo(3000 * (expectedC + 10) / (expectedC - 10), 6);
    expect(approaching.dopplerShiftHz).toBeGreaterThan(0);
    expect(receding.dopplerShiftHz).toBeLessThan(0);

    // Malformed inputs clamp cleanly without NaN
    const bad = api.computeRoomAcousticsAndEcho({ roomVolM3: NaN, surfaceAreaM2: -10, avgAbsorption: 0, targetDistM: -2, tempC: Infinity });
    expect(Number.isFinite(bad.rt60S)).toBe(true);
    expect(Number.isFinite(bad.echoDelayMs)).toBe(true);
    expect(Number.isFinite(bad.returnAttenDb)).toBe(true);
  });

  it('mounts EchoAcousticsDecayCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px buttons & stub guard', () => {
    loadTool('stem_lab/stem_tool_echotrainer.js', 'echoTrainer');
    const { EchoAcousticsDecayCanvas } = window.__alloEchoTrainerPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.5, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(EchoAcousticsDecayCanvas, { React, isDark: true }));
      const cv = m.host.querySelector('canvas[data-echo-acoustics-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledRanges(m.host, 8);

      React.act(() => { m.host.querySelector('button[data-echo-acoustics-preset="cathedral"]').click(); });
      expect(m.host.textContent).toContain('9000 m³');

      React.act(() => { m.host.querySelector('button[data-echo-acoustics-mode="range"]').click(); });
      React.act(() => { m.host.querySelector('button[data-echo-acoustics-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-echo-acoustics-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-echo-acoustics-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(EchoAcousticsDecayCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);
  });
});

describe('Wave 10 — Organism ID Dichotomous Shannon Entropy, Information Gain & UPGMA Dendrogram Canvas', () => {
  const src = readSource('stem_lab/stem_tool_organismid.js');

  it('computes exact Shannon entropy, 1.0-bit balanced binary split information gain, symmetric similarity/distance matrices & UPGMA clades', () => {
    const cfg = loadTool('stem_lab/stem_tool_organismid.js', 'organismId');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');

    const api = window.__alloOrganismIdPure;
    expect(api).toBeTruthy();
    expect(typeof api.computeDichotomousEntropy).toBe('function');

    // Default 8 taxa -> log2(8) = 3.0 bits; bilateralSymmetry splits 4 vs 4 -> exact 1.000 bit IG!
    const res = api.computeDichotomousEntropy({ traitKey: 'bilateralSymmetry' });
    expect(res.taxaCount).toBe(8);
    expect(res.entropyBeforeBits).toBeCloseTo(3.0, 8);
    expect(res.conditionalEntropyBits).toBeCloseTo(2.0, 8);
    expect(res.informationGainBits).toBeCloseTo(1.0, 8);
    expect(res.maxInformationGainBits).toBeCloseTo(1.0, 8);

    // Unbalanced 1-vs-7 trait yields strictly less than 1.0 bit (exact H(1/8, 7/8) ~ 0.543564 bits)
    const unbalanced = api.computeDichotomousEntropy({ traitKey: 'volvaCup' });
    const expected17 = -(1 / 8) * Math.log2(1 / 8) - (7 / 8) * Math.log2(7 / 8);
    expect(unbalanced.informationGainBits).toBeCloseTo(expected17, 6);
    expect(unbalanced.informationGainBits).toBeLessThan(1.0);

    // Synthetic 2-class perfect binary split also yields exact 1.0-bit IG and 0 conditional entropy
    const synth = api.computeDichotomousEntropy({
      taxa: [
        { name: 'A1', group: 'Alpha', traits: { split: 1, constant: 1 } },
        { name: 'A2', group: 'Alpha', traits: { split: 1, constant: 1 } },
        { name: 'B1', group: 'Beta', traits: { split: 0, constant: 1 } },
        { name: 'B2', group: 'Beta', traits: { split: 0, constant: 1 } },
      ],
      traitKey: 'split',
      classKey: 'group',
    });
    expect(synth.entropyBeforeBits).toBeCloseTo(1.0, 8);
    expect(synth.conditionalEntropyBits).toBeCloseTo(0.0, 8);
    expect(synth.informationGainBits).toBeCloseTo(1.0, 8);
    expect(synth.bestTraitKey).toBe('split');
    const constRow = synth.traitRankings.find((r) => r.traitKey === 'constant');
    expect(constRow.informationGainBits).toBeCloseTo(0, 8);

    // Pairwise Hamming and Jaccard matrices are strictly symmetric with exact diagonals
    const n = res.taxaCount;
    for (let i = 0; i < n; i++) {
      expect(res.hammingDistanceMatrix[i][i]).toBe(0);
      expect(res.jaccardDistanceMatrix[i][i]).toBe(0);
      expect(res.jaccardSimilarityMatrix[i][i]).toBe(1);
      for (let j = 0; j < n; j++) {
        expect(res.hammingDistanceMatrix[i][j]).toBeCloseTo(res.hammingDistanceMatrix[j][i], 10);
        expect(res.jaccardSimilarityMatrix[i][j]).toBeCloseTo(res.jaccardSimilarityMatrix[j][i], 10);
        expect(res.jaccardDistanceMatrix[i][j]).toBeCloseTo(1 - res.jaccardSimilarityMatrix[i][j], 10);
      }
    }

    // UPGMA dendrogram completes in N - 1 merges with all leaves preserved and non-decreasing heights
    expect(res.dendrogram.merges.length).toBe(n - 1);
    expect(res.dendrogram.leafOrder.length).toBe(n);
    for (let k = 1; k < res.dendrogram.merges.length; k++) {
      expect(res.dendrogram.merges[k].height).toBeGreaterThanOrEqual(res.dendrogram.merges[k - 1].height - 1e-12);
    }
  });

  it('mounts OrganismIdEntropyCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px buttons & stub guard', () => {
    loadTool('stem_lab/stem_tool_organismid.js', 'organismId');
    const { OrganismIdEntropyCanvas } = window.__alloOrganismIdPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.0, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(OrganismIdEntropyCanvas, { React, isDark: true }));
      const cv = m.host.querySelector('canvas[data-organism-entropy-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledRanges(m.host, 7);

      React.act(() => { m.host.querySelector('button[data-organism-entropy-mode="dendrogram"]').click(); });
      React.act(() => { m.host.querySelector('button[data-organism-entropy-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-organism-entropy-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-organism-entropy-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(OrganismIdEntropyCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);

    const html = renderTool('organismId', { organismId: { activeView: 'tree' } });
    expect(html).toContain('data-organism-entropy-lab="true"');
  });
});

describe('Wave 10 — A11y Auditor WCAG 2.2 Luminance, APCA & Viénot/Machado CVD Contrast Canvas', () => {
  const src = readSource('stem_lab/stem_tool_a11yauditor.js');

  it('computes exact WCAG 2.2 21:1 black/white contrast, AA/AAA text-size rules, APCA Lc, and CVD red-green collapse', () => {
    const cfg = loadTool('stem_lab/stem_tool_a11yauditor.js', 'a11yAuditor');
    expect(cfg.themeMode).toBe('native');
    expect(src).toContain('window.AlloStemTheme');
    // Existing __alloA11yPure engine preserved intact
    expect(window.__alloA11yPure).toBeTruthy();
    expect(typeof window.__alloA11yPure.deterministicAudit).toBe('function');

    const api = window.__alloA11yAuditorPure;
    expect(api).toBeTruthy();
    expect(typeof api.evaluateWcagAndCvdContrast).toBe('function');

    // Exact WCAG 2.2 black on white = 21:1
    const bw = api.evaluateWcagAndCvdContrast({ fgHex: '#000000', bgHex: '#ffffff', fontSizePx: 16, isBold: false });
    expect(bw.fgLuminance).toBeCloseTo(0, 8);
    expect(bw.bgLuminance).toBeCloseTo(1, 8);
    expect(bw.contrastRatio).toBeCloseTo(21.0, 8);
    expect(bw.wcag.passAANormal).toBe(true);
    expect(bw.wcag.passAAANormal).toBe(true);
    expect(bw.wcag.verdict).toBe('AAA');
    expect(bw.apca.lc).toBeGreaterThan(100);
    expect(bw.apca.polarity).toBe('dark-on-light');

    // Identical colors = 1:1 fail, APCA Lc = 0
    const same = api.evaluateWcagAndCvdContrast({ fgHex: '#777777', bgHex: '#777777', fontSizePx: 16, isBold: false });
    expect(same.contrastRatio).toBeCloseTo(1.0, 8);
    expect(same.wcag.passAA).toBe(false);
    expect(same.wcag.verdict).toBe('Fail');
    expect(same.apca.lc).toBe(0);

    // Large text threshold: 3.5:1 fails normal 16px AA yet passes large 24px (or 19px bold) AA
    const medNorm = api.evaluateWcagAndCvdContrast({ fgHex: '#888888', bgHex: '#ffffff', fontSizePx: 16, isBold: false });
    const medLarge = api.evaluateWcagAndCvdContrast({ fgHex: '#888888', bgHex: '#ffffff', fontSizePx: 24, isBold: false });
    const medBold = api.evaluateWcagAndCvdContrast({ fgHex: '#888888', bgHex: '#ffffff', fontSizePx: 19, isBold: true });
    expect(medNorm.contrastRatio).toBeGreaterThan(3.0);
    expect(medNorm.contrastRatio).toBeLessThan(4.5);
    expect(medNorm.wcag.passAA).toBe(false);
    expect(medLarge.wcag.passAA).toBe(true);
    expect(medBold.wcag.passAA).toBe(true);

    // CVD red-green collapse: #ff3b30 on #007a33 collapses to ~1.02:1 and loses >95% color separation under protanopia
    const redGreen = api.evaluateWcagAndCvdContrast({ fgHex: '#ff3b30', bgHex: '#007a33', fontSizePx: 16, isBold: false });
    expect(redGreen.cvd.typical.colorDistance).toBeGreaterThan(200);
    expect(redGreen.cvd.protanopia.contrastRatio).toBeLessThan(1.1);
    expect(redGreen.cvd.protanopia.colorDistance).toBeLessThan(15);
    expect(redGreen.cvd.protanopia.colorRetentionPct).toBeLessThan(5);
    expect(redGreen.cvd.deuteranopia.colorDistance).toBeLessThan(redGreen.cvd.typical.colorDistance * 0.4);

    // Red on dark slate passes AA for typical vision (>=4.5:1) yet fails AA for protanopia (<4.5:1)
    const redSlate = api.evaluateWcagAndCvdContrast({ fgHex: '#ef4444', bgHex: '#111827', fontSizePx: 16, isBold: false });
    expect(redSlate.wcag.passAA).toBe(true);
    expect(redSlate.cvd.protanopia.passAA).toBe(false);
    expect(redSlate.cvd.protanopia.contrastRatio).toBeLessThan(redSlate.contrastRatio);
    expect(redSlate.contrastCurve.length).toBe(21);
  });

  it('mounts A11yContrastCvdCanvas wired to __alloGraphAccess with clamped DPR [1, 2.5], ResizeObserver, 44px buttons & stub guard', () => {
    loadTool('stem_lab/stem_tool_a11yauditor.js', 'a11yAuditor');
    const { A11yContrastCvdCanvas } = window.__alloA11yAuditorPure;
    const { api: ga } = makeMockGraphAccess();
    window.__alloGraphAccess = ga;

    withHiDpiAndRO(3.6, ({ setTransform, observeSpy, disconnectSpy }) => {
      const m = mountReact(React.createElement(A11yContrastCvdCanvas, { React, isDark: true }));
      const cv = m.host.querySelector('canvas[data-a11y-contrast-cvd-canvas="true"]');
      expect(cv).toBeTruthy();
      expect(cv.getAttribute('data-hidpi-dpr')).toBe('2.5');
      expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);
      expect(observeSpy).toHaveBeenCalledTimes(1);
      assert44pxButtonsAndLabeledRanges(m.host, 8);

      React.act(() => { m.host.querySelector('button[data-a11y-contrast-preset="bw_max"]').click(); });
      expect(m.host.textContent).toContain('21.00:1');

      React.act(() => { m.host.querySelector('button[data-a11y-bold-toggle="true"]').click(); });
      expect(m.host.textContent).toContain('Bold Weight: ON');

      React.act(() => { m.host.querySelector('button[data-a11y-contrast-describe="true"]').click(); });
      expect(ga.describeGraph).toHaveBeenCalled();
      expect(m.host.querySelector('[data-a11y-contrast-description="true"]').textContent).toContain('Described');

      React.act(() => { m.host.querySelector('button[data-a11y-contrast-sonify="true"]').click(); });
      expect(ga.sonifyPlan).toHaveBeenCalledTimes(1);
      expect(ga.playPlan).toHaveBeenCalledTimes(1);

      m.unmount();
      activeMounts = activeMounts.filter((x) => x !== m);
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    withHiDpiAndRO(2, () => {
      expect(() => mountReact(React.createElement(A11yContrastCvdCanvas, { React, isContrast: true }))).not.toThrow();
    }, true);

    const html = renderTool('a11yAuditor', { a11yAuditor: { tab: 'learn' } });
    expect(html).toContain('data-a11y-contrast-cvd-lab="true"');
  });
});

describe('Wave 10 Bio/Acoustics/A11y — +0 ARIA Delta & Zero Unregistered i18n Keys', () => {
  const FILES = [
    'stem_tool_pets.js',
    'stem_tool_echotrainer.js',
    'stem_tool_organismid.js',
    'stem_tool_a11yauditor.js',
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
