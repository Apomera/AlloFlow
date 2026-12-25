// Wave 1 Math, Statistics, DSP & 3D Turtle fixes verification suite.
// Numerically verifies every fix across the 6 owned tools:
//   1. stem_lab/stem_tool_statslab.js
//   2. stem_lab/stem_tool_graphcalc.js
//   3. stem_lab/stem_tool_algebracas.js
//   4. stem_lab/stem_tool_funcgrapher.js
//   5. stem_lab/stem_tool_music.js
//   6. stem_lab/stem_tool_coding.js

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

function readSrc(rel) {
  return readFileSync(resolve(process.cwd(), rel), 'utf8');
}

function loadCodingInterp() {
  const src = readSrc('stem_lab/stem_tool_coding.js');
  const a = src.indexOf('/* __CODING_INTERP_START__ */');
  const b = src.indexOf('/* __CODING_INTERP_END__ */');
  if (a < 0 || b < 0) throw new Error('CodingInterp sentinels not found');
  const block = src.slice(a, b);
  const eq = block.indexOf('var CodingInterp =');
  // eslint-disable-next-line no-eval
  return eval('(function(){ ' + block.slice(eq).replace(/^var CodingInterp =/, 'return') + ' })()');
}

// Autocorrelation pitch estimator for verifying Karplus-Strong synthesis accuracy
function estimatePitchHz(samples, sampleRate, fMin, fMax) {
  const start = Math.floor(sampleRate * 0.08);
  const win = Math.min(4096, samples.length - start - Math.ceil(sampleRate / fMin) - 2);
  const lagMin = Math.max(2, Math.floor(sampleRate / fMax));
  const lagMax = Math.min(Math.ceil(sampleRate / fMin), samples.length - start - win - 1);
  let bestLag = lagMin;
  let bestCorr = -Infinity;
  const corrs = new Float64Array(lagMax + 2);
  for (let lag = lagMin; lag <= lagMax; lag++) {
    let s = 0;
    for (let i = 0; i < win; i++) s += samples[start + i] * samples[start + i + lag];
    corrs[lag] = s;
    if (s > bestCorr) { bestCorr = s; bestLag = lag; }
  }
  // Parabolic interpolation around peak lag
  let refined = bestLag;
  if (bestLag > lagMin && bestLag < lagMax) {
    const y0 = corrs[bestLag - 1], y1 = corrs[bestLag], y2 = corrs[bestLag + 1];
    const denom = 2 * (y0 - 2 * y1 + y2);
    if (Math.abs(denom) > 1e-12) refined = bestLag + (y0 - y2) / denom;
  }
  return sampleRate / refined;
}

describe('1. Stats Lab — offline distributions, tail direction, 2-way ANOVA & non-parametrics', () => {
  beforeEach(() => {
    resetStemLab();
    delete window.jStat;
    window._isDesktopBundledApp = true;
    loadTool('stem_lab/stem_tool_statslab.js', 'statsLab');
  });
  afterEach(() => {
    delete window._isDesktopBundledApp;
    delete window.jStat;
  });

  it('computes exact textbook p-values and critical values completely offline without jStat', () => {
    const S = window.AlloStats;
    expect(window.jStat).toBeUndefined();
    expect(S._pTwoTailedT(2.228139, 10)).toBeCloseTo(0.05, 4);
    expect(S._pChiSq(3.841459, 1)).toBeCloseTo(0.05, 4);
    expect(S._pF(3.68232, 2, 15)).toBeCloseTo(0.05, 4);
    expect(S._tCrit(10, 0.05)).toBeCloseTo(2.228139, 4);
    expect(S._zCrit(0.05)).toBeCloseTo(1.959964, 4);

    // Every inferential routine succeeds offline (never NaN or "jStat library required.")
    const t1 = S.ttest_oneSample([12, 14, 15, 16, 18, 20], 10);
    expect(Number.isFinite(t1.p)).toBe(true);
    expect(t1.ci95.every(Number.isFinite)).toBe(true);

    const tp = S.ttest_paired([10, 12, 14, 16, 18], [13, 15, 16, 20, 21]);
    expect(Number.isFinite(tp.p)).toBe(true);

    const ti = S.ttest_independent([10, 12, 14, 16], [20, 22, 24, 26]);
    expect(Number.isFinite(ti.p)).toBe(true);

    const a1 = S.anova_oneWay([[1, 2, 3], [5, 6, 7], [9, 10, 11]]);
    expect(Number.isFinite(a1.p)).toBe(true);
    expect(a1.p).toBeLessThan(0.01);

    const pc = S.powerCorrelation({ r: 0.3, alpha: 0.05, power: 0.8, solve: 'n' });
    expect(pc.error).toBeUndefined();
    expect(pc.n).toBe(85); // Standard Fisher-z sample size for r=0.3, alpha=0.05, power=0.80

    const ci = S.ciMean([10, 12, 14, 16, 18], 0.95);
    expect(ci.error).toBeUndefined();
    expect(ci.ci[0]).toBeLessThan(14);
    expect(ci.ci[1]).toBeGreaterThan(14);
  });

  it('respects explicit tail direction in _pOneTailedT and t-tests (never takes Math.abs(t))', () => {
    const S = window.AlloStats;
    expect(S._pOneTailedT(2.228139, 10, 'greater')).toBeCloseTo(0.025, 4);
    expect(S._pOneTailedT(-2.228139, 10, 'greater')).toBeCloseTo(0.975, 4);
    expect(S._pOneTailedT(-2.228139, 10, 'less')).toBeCloseTo(0.025, 4);
    expect(S._pOneTailedT(2.228139, 10, 'less')).toBeCloseTo(0.975, 4);

    // Opposite-sign t yields 1 - p, never a false significant p
    const resGreater = S.ttest_oneSample([1, 2, 3, 4, 5], 10, { tail: 'greater' });
    const resLess = S.ttest_oneSample([1, 2, 3, 4, 5], 10, { tail: 'less' });
    expect(resGreater.t).toBeLessThan(0);
    expect(resGreater.p).toBeGreaterThan(0.99);
    expect(resLess.p).toBeLessThan(0.01);
    expect(resGreater.p + resLess.p).toBeCloseTo(1, 10);
  });

  it('handles zero-variance msW === 0 and unbalanced Type-III SS cleanly in anova_twoWay', () => {
    const S = window.AlloStats;
    const zeroVar = S.anova_twoWay([[[5, 5], [7, 7]], [[9, 9], [11, 11]]], 'A', 'B');
    expect(zeroVar.error).toMatch(/Zero within-cell variance/i);

    // Balanced design preserves exact SS identity
    const bal = S.anova_twoWay([[[2, 4], [6, 8]], [[10, 12], [14, 16]]], 'A', 'B');
    expect(bal.balanced).toBe(true);
    expect(bal.ssA + bal.ssB + bal.ssAB + bal.ssWithin).toBeCloseTo(bal.ssTotal, 10);

    // Unbalanced 2x2 design matches exact Type-III / harmonic-n unweighted-means SS
    const c11 = [2, 4, 6];       // n=3, mean=4
    const c12 = [8, 10];         // n=2, mean=9
    const c21 = [12, 14, 16, 18];// n=4, mean=15
    const c22 = [20, 22];        // n=2, mean=21
    const unbal = S.anova_twoWay([[c11, c12], [c21, c22]], 'A', 'B');
    expect(unbal.unbalanced).toBe(true);
    expect(unbal.ssMethod).toBe('Type III');
    const nH = 4 / (1 / 3 + 1 / 2 + 1 / 4 + 1 / 2);
    const expSSA = nH * 0.25 * Math.pow((4 + 9) - (15 + 21), 2);
    const expSSB = nH * 0.25 * Math.pow((4 + 15) - (9 + 21), 2);
    const expSSAB = nH * 0.25 * Math.pow((4 - 9) - (15 - 21), 2);
    expect(unbal.ssA).toBeCloseTo(expSSA, 8);
    expect(unbal.ssB).toBeCloseTo(expSSB, 8);
    expect(unbal.ssAB).toBeCloseTo(expSSAB, 8);
    expect(Number.isFinite(unbal.pA) && Number.isFinite(unbal.pB) && Number.isFinite(unbal.pAB)).toBe(true);
  });

  it('guards sd === 0 and perfect linear regression fits cleanly', () => {
    const S = window.AlloStats;
    expect(Number.isNaN(S.skewness([5, 5, 5, 5]))).toBe(true);
    expect(Number.isNaN(S.kurtosis([5, 5, 5, 5]))).toBe(true);

    const lr = S.linearRegression([1, 2, 3, 4], [3, 5, 7, 9]);
    expect(lr.error).toBeUndefined();
    expect(lr.slope).toBeCloseTo(2, 10);
    expect(lr.seSlope).toBe(0);
    expect(lr.p).toBe(0);
    expect(lr.pF).toBe(0);
    expect(lr.ci95Slope).toEqual([2, 2]);
  });

  it('applies exact small-n p-values, tie corrections, and continuity corrections in non-parametrics', () => {
    const S = window.AlloStats;
    // Mann-Whitney exact small-n: C(8,4) = 70, U = 0 -> exact two-tailed p = 2/70
    const mwExact = S.mannWhitneyU([1, 2, 3, 4], [5, 6, 7, 8]);
    expect(mwExact.exact).toBe(true);
    expect(mwExact.p).toBeCloseTo(2 / 70, 8);

    // Mann-Whitney with ties (offline, tie correction < 1)
    const mwTies = S.mannWhitneyU([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4], [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5]);
    expect(mwTies.hasTies).toBe(true);
    expect(mwTies.tieCorrection).toBeLessThan(1);
    expect(Number.isFinite(mwTies.p)).toBe(true);

    // All-identical edge case (no NaN)
    const mwConst = S.mannWhitneyU([5, 5, 5], [5, 5, 5]);
    expect(mwConst.p).toBe(1);

    // Wilcoxon signed-rank exact small-n: n=6, W=0 -> 2/64 = 0.03125
    const wExact = S.wilcoxonSignedRank([10, 12, 14, 16, 18, 20], [1, 2, 3, 4, 5, 6]);
    expect(wExact.exact).toBe(true);
    expect(wExact.p).toBeCloseTo(2 / 64, 8);

    // Kruskal-Wallis tie correction boosts H when ties exist
    const kwTies = S.kruskalWallis([[1, 1, 2, 2], [2, 3, 3, 3], [4, 4, 4, 5]]);
    expect(kwTies.hasTies).toBe(true);
    expect(kwTies.tieCorrection).toBeLessThan(1);
    expect(kwTies.H).toBeGreaterThan(kwTies.Hraw);
    expect(Number.isFinite(kwTies.p)).toBe(true);

    const kwConst = S.kruskalWallis([[5, 5, 5], [5, 5, 5]]);
    expect(kwConst.H).toBe(0);
    expect(kwConst.p).toBe(1);
  });

  it('registers themeMode: native, attaches ResizeObserver, and wires __alloGraphAccess', () => {
    expect(window.StemLab._registry.statsLab.themeMode).toBe('native');
    const src = readSrc('stem_lab/stem_tool_statslab.js');
    expect(src).toContain('ResizeObserver');
    expect(src).toContain('__alloGraphAccess');
  });
});

describe('2. Graphing Calculator — offline compiler parity, asymptotes & canvas interactions', () => {
  beforeEach(() => {
    resetStemLab();
    delete window.math;
    loadTool('stem_lab/stem_tool_graphcalc.js', 'graphCalc');
  });

  it('compiles and evaluates full math expressions offline without window.math', () => {
    const GC = window.GraphCalcPure;
    expect(window.math).toBeUndefined();
    const ev = (expr, scope) => GC.compileExpr(expr).evaluate(scope || {});
    expect(ev('2x', { x: 4 })).toBeCloseTo(8, 10);
    expect(ev('x(x+1)', { x: 3 })).toBeCloseTo(12, 10);
    expect(ev('(x+1)(x-1)', { x: 5 })).toBeCloseTo(24, 10);
    expect(ev('-x^2', { x: 3 })).toBeCloseTo(-9, 10);
    expect(ev('(-x)^2', { x: 3 })).toBeCloseTo(9, 10);
    expect(ev('2^-3', {})).toBeCloseTo(0.125, 10);
    expect(ev('sin(pi/2) + cos(0)', {})).toBeCloseTo(2, 10);
    expect(ev('tan(0) + asin(0.5) - pi/6', {})).toBeCloseTo(0, 10);
    expect(ev('acos(1) + atan(0) + abs(-7)', {})).toBeCloseTo(7, 10);
    expect(ev('sqrt(16) + cbrt(-8)', {})).toBeCloseTo(2, 10);
    expect(ev('ln(e) + log(100) + exp(0)', {})).toBeCloseTo(4, 10);
    expect(ev('floor(2.9) + ceil(2.1)', {})).toBeCloseTo(5, 10);
    expect(ev('a*x^2 + b*x + c', { x: 2, a: 3, b: -1, c: 5 })).toBeCloseTo(15, 10);
    expect(ev('ax^2 + bx + c', { x: 2, a: 3, b: -1, c: 5 })).toBeCloseTo(15, 10);
  });

  it('detects true poles (1/x, tan(x)) without false asymptotes on steep continuous curves (x^5)', () => {
    const GC = window.GraphCalcPure;
    const polesRecip = GC.detectAsymptotes((x) => 1 / x, -10, 10, -10, 10, 600);
    expect(polesRecip.length).toBe(1);
    expect(Math.abs(polesRecip[0])).toBeLessThan(0.05);

    const polesTan = GC.detectAsymptotes((x) => Math.tan(x), -5, 5, -10, 10, 600);
    // On [-5, 5], tan(x) has 4 true poles: ±pi/2 (±1.571) and ±3pi/2 (±4.712)
    expect(polesTan.length).toBe(4);
    expect(polesTan[0]).toBeCloseTo(-3 * Math.PI / 2, 1);
    expect(polesTan[1]).toBeCloseTo(-Math.PI / 2, 1);
    expect(polesTan[2]).toBeCloseTo(Math.PI / 2, 1);
    expect(polesTan[3]).toBeCloseTo(3 * Math.PI / 2, 1);

    const polesX5 = GC.detectAsymptotes((x) => Math.pow(x, 5), -10, 10, -10, 10, 600);
    expect(polesX5.length).toBe(0);

    const polesSteep = GC.detectAsymptotes((x) => 100 * Math.pow(x, 5), -10, 10, -10, 10, 600);
    expect(polesSteep.length).toBe(0);
  });

  it('eliminates hard window.math gates and wires wheel zoom, drag-pan & ResizeObserver', () => {
    const src = readSrc('stem_lab/stem_tool_graphcalc.js');
    expect(src).not.toMatch(/if\s*\(!window\.math\)\s*continue;/);
    expect(src).toContain('_gcHandleWheel');
    expect(src).toContain('_gcPanDrag');
    expect(src).toContain('ResizeObserver');
  });
});

describe('3. Algebra CAS — offline polynomial CAS, odd-denominator roots & adaptive grading', () => {
  beforeEach(() => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_algebracas.js', 'algebraCAS');
  });

  it('handles expand, simplify, factor, and quadratic/polynomial solve completely offline', () => {
    const CAS = window.__alloCASPure;

    const exp1 = CAS.solveCASLocal('(x + 3)(x - 2)', 'expand');
    expect(exp1.ok).toBe(true);
    expect(CAS.gradeAnswer(exp1.answer, 'x^2 + x - 6').correct).toBe(true);

    const exp2 = CAS.solveCASLocal('(2x + 1)^2', 'expand');
    expect(exp2.ok).toBe(true);
    expect(CAS.gradeAnswer(exp2.answer, '4x^2 + 4x + 1').correct).toBe(true);

    const simp1 = CAS.solveCASLocal('2(x + 3) - (x - 1)', 'simplify');
    expect(simp1.ok).toBe(true);
    expect(CAS.gradeAnswer(simp1.answer, 'x + 7').correct).toBe(true);

    const simp2 = CAS.solveCASLocal('(3x^2 + 6x)/(3x)', 'simplify');
    expect(simp2.ok).toBe(true);
    expect(CAS.gradeAnswer(simp2.answer, 'x + 2').correct).toBe(true);

    const facDiff = CAS.solveCASLocal('x^2 - 9', 'factor');
    expect(facDiff.ok).toBe(true);
    expect(facDiff.answer).toContain('x - 3');
    expect(facDiff.answer).toContain('x + 3');

    const facGcf = CAS.solveCASLocal('2x^2 - 8', 'factor');
    expect(facGcf.ok).toBe(true);
    expect(CAS.gradeAnswer(facGcf.answer, '2(x - 2)(x + 2)').correct).toBe(true);

    const facBig = CAS.solveCASLocal('6x^2 + 11x - 10', 'factor');
    expect(facBig.ok).toBe(true);
    expect(CAS.gradeAnswer(facBig.answer, '(2x + 5)(3x - 2)').correct).toBe(true);

    const facCubic = CAS.solveCASLocal('x^3 - 6x^2 + 11x - 6', 'factor');
    expect(facCubic.ok).toBe(true);
    expect(CAS.gradeAnswer(facCubic.answer, '(x - 1)(x - 2)(x - 3)').correct).toBe(true);

    const solveQ = CAS.solveCASLocal('x^2 - 5x + 6 = 0', 'solve');
    expect(solveQ.ok).toBe(true);
    expect(solveQ.roots).toEqual([2, 3]);

    const solveComplex = CAS.solveCASLocal('x^2 + 1 = 0', 'solve');
    expect(solveComplex.ok).toBe(true);
    expect(solveComplex.answer).toContain('i');
  });

  it('evaluates real odd-denominator fractional roots of negative bases accurately', () => {
    const CAS = window.__alloCASPure;
    expect(CAS.evalAt('(-8)^(1/3)', 0)).toBeCloseTo(-2, 10);
    expect(CAS.evalAt('(-27)^(2/3)', 0)).toBeCloseTo(9, 10);
    expect(CAS.evalAt('(-32)^(1/5)', 0)).toBeCloseTo(-2, 10);
    expect(Number.isNaN(CAS.evalAt('(-4)^(1/2)', 0))).toBe(true);
  });

  it('grades domain-shifted expressions via adaptive multi-interval probing', () => {
    const CAS = window.__alloCASPure;
    expect(CAS.gradeAnswer('2*sqrt(x - 10)', 'sqrt(x - 10) + sqrt(x - 10)')).toMatchObject({ decidable: true, correct: true });
    expect(CAS.gradeAnswer('sqrt(x - 10)', 'sqrt(x - 11)')).toMatchObject({ decidable: true, correct: false });
    expect(CAS.gradeAnswer('2*ln(x - 6)', 'ln((x - 6)^2)')).toMatchObject({ decidable: true, correct: true });
    expect(CAS.gradeAnswer('ln(x - 6)', 'ln(x - 5)')).toMatchObject({ decidable: true, correct: false });
  });

  it('supports native themeMode and AlloStemTheme tokens', () => {
    expect(window.StemLab._registry.algebraCAS.themeMode).toBe('native');
    const src = readSrc('stem_lab/stem_tool_algebracas.js');
    expect(src).toContain('--allo-stem-canvas');
    expect(src).toContain('AlloStemTheme');
  });
});

describe('4. Function Grapher — true Zoo Log curve, DPR/RO/visibility rAF & direct zoom/pan', () => {
  beforeEach(() => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_funcgrapher.js', 'funcGrapher');
  });

  it('plots genuine ln(x) strictly for x > 0 with no negative-x S-curve', () => {
    const FG = window.FuncGrapherPure;
    expect(Number.isNaN(FG.zooLog(-5))).toBe(true);
    expect(Number.isNaN(FG.zooLog(-0.1))).toBe(true);
    expect(Number.isNaN(FG.zooLog(0))).toBe(true);
    expect(FG.zooLog(1)).toBeCloseTo(0, 10);
    expect(FG.zooLog(Math.E)).toBeCloseTo(1, 10);
    expect(FG.zooLog(0.1)).toBeCloseTo(Math.log(0.1), 10);
  });

  it('replaces W*2 hardcoding with DPR + RO + visibility rAF gate and wires wheel zoom + drag-pan', () => {
    const src = readSrc('stem_lab/stem_tool_funcgrapher.js');
    expect(src).not.toContain('cvEl.width = W * 2');
    expect(src).toContain('devicePixelRatio');
    expect(src).toContain('IntersectionObserver');
    expect(src).toContain('_fgHandleWheel');
    expect(src).toContain('_fgPanDrag');
  });
});

describe('5. Music Synth Lab — FM routing, Karplus-Strong pitch accuracy, swing & clock', () => {
  beforeEach(() => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_music.js', 'musicSynth');
  });

  it('synthesizes pitch-accurate Karplus-Strong plucked strings across C2–C7 (no 344 Hz ceiling)', () => {
    const M = window.__MusicSynthPure;
    const sr = 44100;
    const targets = [
      ['C2', 65.41],
      ['A4', 440.0],
      ['C5', 523.25],
      ['C6', 1046.5],
      ['C7', 2093.0]
    ];
    for (const [label, targetHz] of targets) {
      const buf = M.synthesizeKarplusStrong(targetHz, sr, 0.6, 0.85, 0.996);
      expect(buf.length).toBe(Math.round(sr * 0.6));
      const detected = estimatePitchHz(buf, sr, targetHz * 0.8, targetHz * 1.25);
      const relErr = Math.abs(detected - targetHz) / targetHz;
      expect(relErr, `${label} (${targetHz} Hz) detected ${detected.toFixed(2)} Hz`).toBeLessThan(0.015);
    }
  });

  it('applies true musical swing polarity (downbeat->offbeat LONGER, offbeat->downbeat SHORTER)', () => {
    const M = window.__MusicSynthPure;
    // 120 BPM -> base 16th = 125 ms; 30% swing -> step 0: 162.5 ms, step 1: 87.5 ms
    const d0 = M.computeSequencerStepDelayMs(120, '30', 0);
    const d1 = M.computeSequencerStepDelayMs(120, '30', 1);
    expect(d0).toBeCloseTo(162.5, 6);
    expect(d1).toBeCloseTo(87.5, 6);
    expect(d0).toBeGreaterThan(d1);
    expect(d0 + d1).toBeCloseTo(250, 6);
  });

  it('removes FM double connection, uses Web Audio lookahead sequencer, XY glide, HarmonyPad stop & DPR scope', () => {
    const src = readSrc('stem_lab/stem_tool_music.js');
    // FM modGain must NOT connect directly to carrier.frequency
    expect(src).not.toContain('modGain.connect(carrier.frequency)');
    expect(src).toContain('modGain.connect(modEnv); modEnv.connect(carrier.frequency);');
    // Lookahead sequencer + corrected swing polarity
    expect(src).toContain('SEQ_LOOKAHEAD_SEC');
    expect(src).toContain('var isDownbeat = step % 2 === 0;');
    // XY pad glides via setTargetAtTime
    expect(src).toContain('activeXy.osc.frequency.setTargetAtTime');
    // stopNote handles HarmonyPad { oscs, master } and cancelAndHoldAtTime
    expect(src).toContain('cancelAndHoldAtTime');
    expect(src).toContain('Array.isArray(entry.oscs)');
    // Main oscilloscope uses devicePixelRatio + ResizeObserver
    expect(src).toContain('syncScopeCanvasSize');
    expect(src).toContain('_synthVizRO');
  });
});

describe('6. Coding Playground — 3D orthonormal turtle basis, falsy-zero, arc & parser', () => {
  const START = { x: 250, y: 250, angle: -90, penDown: true, color: '#6366f1', width: 2 };

  it('rotates 3D orthonormal basis accurately for yaw, pitch, roll, and forward3D', () => {
    const CI = loadCodingInterp();

    // yaw(90) + forward3D(100): starting facing (0, -1, 0), yaw(+90) turns to (+1, 0, 0)
    const sYaw = CI.simulate([{ type: 'yaw', degrees: 90 }, { type: 'forward3D', distance: 100 }], START);
    expect(sYaw.finalTurtle.x).toBeCloseTo(350, 6);
    expect(sYaw.finalTurtle.y).toBeCloseTo(250, 6);
    expect(sYaw.finalZ).toBeCloseTo(0, 6);

    // roll(90) + pitch(90) + forward3D(100): roll maps +up to -X, so pitch(90) points along -X
    const sRollPitch = CI.simulate([
      { type: 'roll', degrees: 90 },
      { type: 'pitch', degrees: 90 },
      { type: 'forward3D', distance: 100 }
    ], START);
    expect(sRollPitch.finalTurtle.x).toBeCloseTo(150, 6);
    expect(sRollPitch.finalTurtle.y).toBeCloseTo(250, 6);
    expect(sRollPitch.finalZ).toBeCloseTo(0, 6);

    // 3D helix maintains orthonormal right-handed basis (det === +1) and climbs in Z
    const helix = CI.simulate([{
      type: 'repeat',
      times: 12,
      children: [
        { type: 'pitch', degrees: 10 },
        { type: 'yaw', degrees: 30 },
        { type: 'forward3D', distance: 20 }
      ]
    }], START);
    expect(helix.finalLines3D.length).toBe(12);
    expect(Math.abs(helix.finalZ)).toBeGreaterThan(10);
    const { fwd, left, up } = helix.finalBasis3D;
    const norm = (v) => Math.hypot(v[0], v[1], v[2]);
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    expect(norm(fwd)).toBeCloseTo(1, 10);
    expect(norm(left)).toBeCloseTo(1, 10);
    expect(norm(up)).toBeCloseTo(1, 10);
    expect(dot(fwd, left)).toBeCloseTo(0, 10);
    expect(dot(fwd, up)).toBeCloseTo(0, 10);
    expect(dot(left, up)).toBeCloseTo(0, 10);
    // Right-handed determinant fwd · (left × up) === +1
    const det = fwd[0] * (left[1] * up[2] - left[2] * up[1])
      - fwd[1] * (left[0] * up[2] - left[2] * up[0])
      + fwd[2] * (left[0] * up[1] - left[1] * up[0]);
    expect(det).toBeCloseTo(1, 10);
  });

  it('fixes falsy-zero bugs across repeat, forward, right, pitch, forward3D & blocksToText', () => {
    const CI = loadCodingInterp();
    const sRep0 = CI.simulate([{ type: 'repeat', times: 0, children: [{ type: 'forward', distance: 50 }] }], START);
    expect(sRep0.finalLines.length).toBe(0);
    expect(sRep0.frames.length).toBe(0);

    const sZero = CI.simulate([
      { type: 'forward', distance: 0 },
      { type: 'right', degrees: 0 },
      { type: 'pitch', degrees: 0 },
      { type: 'forward3D', distance: 0 }
    ], START);
    expect(sZero.finalTurtle.x).toBeCloseTo(250, 8);
    expect(sZero.finalTurtle.y).toBeCloseTo(250, 8);
    expect(sZero.finalZ).toBeCloseTo(0, 8);

    const txt = CI.blocksToText([
      { type: 'repeat', times: 0, children: [{ type: 'forward', distance: 0 }, { type: 'pitch', degrees: 0 }, { type: 'forward3D', distance: 0 }] }
    ]);
    expect(txt).toContain('repeat(0,');
    expect(txt).toContain('forward(0)');
    expect(txt).toContain('pitch(0)');
    expect(txt).toContain('forward3D(0)');
  });

  it('advances turtle position along pen-up arc and normalizes left() angles to [0, 360)', () => {
    const CI = loadCodingInterp();
    const sDown = CI.simulate([{ type: 'arc', arcAngle: 180, arcRadius: 40 }], START);
    const sUp = CI.simulate([{ type: 'penup' }, { type: 'arc', arcAngle: 180, arcRadius: 40 }], START);
    expect(sDown.finalLines.length).toBeGreaterThan(0);
    expect(sUp.finalLines.length).toBe(0);
    expect(sUp.finalTurtle.x).toBeCloseTo(sDown.finalTurtle.x, 8);
    expect(sUp.finalTurtle.y).toBeCloseTo(sDown.finalTurtle.y, 8);
    expect(sUp.finalTurtle.angle).toBeCloseTo(sDown.finalTurtle.angle, 8);

    const sLeft = CI.simulate([{ type: 'left', degrees: 450 }], START);
    expect(sLeft.finalTurtle.angle).toBeGreaterThanOrEqual(0);
    expect(sLeft.finalTurtle.angle).toBeLessThan(360);
    expect(sLeft.finalTurtle.angle).toBeCloseTo(180, 8);
  });

  it('parses signed decimals & $variables on 3D commands and executes dynamic repeat($n)', () => {
    const CI = loadCodingInterp();
    const code = [
      'setVar("sides", 5)',
      'setVar("ang", -22.5)',
      'repeat($sides) {',
      '  pitch($ang)',
      '  yaw(15.5)',
      '  roll(-10.25)',
      '  forward3D(25.5)',
      '  moveUp(-5.5)',
      '  moveDown(2.5)',
      '}'
    ].join('\n');
    const parsed = CI.parseWithErrors(code);
    expect(parsed.errors).toEqual([]);
    const sim = CI.simulate(parsed.blocks, START);
    expect(sim.finalLines3D.length).toBe(15); // 5 iterations x (forward3D + moveUp + moveDown)
  });

  it('wires HiDPI DPR + ResizeObserver on Coding Playground 2D & 3D canvases', () => {
    const src = readSrc('stem_lab/stem_tool_coding.js');
    expect(src).toContain('syncCodingHiDPI');
    expect(src).toContain('ensureCodingResizeObserver');
    expect(src).toContain('devicePixelRatio');
  });
});
