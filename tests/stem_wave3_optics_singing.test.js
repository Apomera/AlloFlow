import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadTool, renderTool, resetStemLab, React, ReactDOMServer, makeCtx } from './helpers/stem_widgets_smoke_harness.js';
import { withPrediction } from './helpers/optics_prediction.js';

const ROOT = process.cwd();
const OPTICS_PATH = path.join(ROOT, 'stem_lab/stem_tool_optics.js');
const SINGING_PATH = path.join(ROOT, 'stem_lab/stem_tool_singing.js');
const OPTICS_SRC = fs.readFileSync(OPTICS_PATH, 'utf8');
const SINGING_SRC = fs.readFileSync(SINGING_PATH, 'utf8');

function loadOpticsEngine() {
  resetStemLab();
  delete window.__alloOpticsEngine;
  loadTool('stem_lab/stem_tool_optics.js', 'opticsLab');
  return window.__alloOpticsEngine;
}

function renderOptics(state) {
  resetStemLab();
  loadTool('stem_lab/stem_tool_optics.js', 'opticsLab');
  return renderTool('opticsLab', { opticsLab: state });
}

function loadSingingEngine() {
  resetStemLab();
  delete window.__alloSingingEngine;
  loadTool('stem_lab/stem_tool_singing.js', 'singing');
  return window.__alloSingingEngine;
}

describe('Wave 3 Optics — Thick-Lens Snell Ray Tracing & Cauchy Dispersion', () => {
  it('computes accurate Cauchy refractive indices n(lambda) = A + B/lambda^2 across RGB wavelengths', () => {
    const eng = loadOpticsEngine();
    expect(eng).toBeTruthy();

    const nRedBk7 = eng.cauchyIndex(656.3, 'bk7');
    const nGreenBk7 = eng.cauchyIndex(587.6, 'bk7');
    const nBlueBk7 = eng.cauchyIndex(486.1, 'bk7');
    expect(nBlueBk7).toBeGreaterThan(nGreenBk7);
    expect(nGreenBk7).toBeGreaterThan(nRedBk7);
    expect(nGreenBk7).toBeCloseTo(1.5046 + 0.00420 / (0.5876 * 0.5876), 6);

    const spreadBk7 = nBlueBk7 - nRedBk7;
    const spreadSf11 = eng.cauchyIndex(486.1, 'sf11') - eng.cauchyIndex(656.3, 'sf11');
    expect(spreadSf11).toBeGreaterThan(spreadBk7 * 3);
  });

  it('satisfies exact Gullstrand thick-lens formula and spherical-surface vector Snell law', () => {
    const eng = loadOpticsEngine();
    // Gullstrand check: R1 = +20, R2 = -20, t = 4, n = 1.5
    const g = eng.thickLensParaxial(20, -20, 4, 1.5);
    const expectedPower = (1.5 - 1) * (1 / 20 - 1 / -20 + ((1.5 - 1) * 4) / (1.5 * 20 * -20));
    expect(g.power).toBeCloseTo(expectedPower, 10);
    expect(g.f).toBeCloseTo(1 / expectedPower, 8);
    // Thin limit t = 0 recovers Lensmaker's equation 1/f = (n-1)(1/R1 - 1/R2)
    const thin = eng.thickLensParaxial(20, -20, 0, 1.5);
    expect(thin.f).toBeCloseTo(20, 8);

    // Exact Snell's law verification at front spherical face
    const hit = eng.traceSphericalSurfaceRay(-30, 5, 1, 0, -2, 20, 1.0, 1.52, 10);
    expect(hit.tir).toBe(false);
    expect(hit.missed).toBeFalsy();
    expect(Math.sin(hit.theta1)).toBeCloseTo(1.52 * Math.sin(hit.theta2), 6);

    // Total internal reflection when exiting glass steeply into air
    const tirHit = eng.traceSphericalSurfaceRay(-1, 8, 0.2, 0.98, 2, -10, 1.8, 1.0, 12);
    expect(tirHit.tir || tirHit.missed).toBe(true);
  });

  it('exhibits real spherical aberration and Cauchy RGB chromatic focal shift in thick-lens bundles', () => {
    const eng = loadOpticsEngine();
    const sf11 = eng.traceThickLensBundle({
      lensType: 'converging', focalAbs: 12, thickness: 3.6, glassKey: 'sf11', chromatic: true
    });
    const bk7 = eng.traceThickLensBundle({
      lensType: 'converging', focalAbs: 12, thickness: 3.6, glassKey: 'bk7', chromatic: true
    });

    // Spherical aberration: marginal rays cross closer to converging lens than paraxial rays (LSA > 0)
    expect(sf11.paraxialFocusX).toBeGreaterThan(sf11.marginalFocusX);
    expect(sf11.sphericalAberrationCm).toBeGreaterThan(0.2);

    // Chromatic aberration: blue (486 nm) refracts more strongly and focuses closer than red (656 nm)
    expect(sf11.focusByColor.red.paraxialX).toBeGreaterThan(sf11.focusByColor.blue.paraxialX);
    expect(sf11.chromaticShiftCm).toBeGreaterThan(0.3);
    // SF11 dense flint disperses more strongly than BK7 crown glass
    expect(sf11.chromaticShiftCm).toBeGreaterThan(bk7.chromaticShiftCm);
    // RGB rays all traced
    expect(sf11.rays.some((r) => r.colorKey === 'red')).toBe(true);
    expect(sf11.rays.some((r) => r.colorKey === 'green')).toBe(true);
    expect(sf11.rays.some((r) => r.colorKey === 'blue')).toBe(true);
  });

  it('renders Real Thick Lens toggle and SVG aberration/dispersion bench cleanly', () => {
    const html = renderOptics(withPrediction('lenses', {
      mode: 'lenses', lensModel: 'thick', lensType: 'converging', lensFocal: 12, lensGlass: 'sf11', lensChromatic: true
    }));
    expect(html).toContain('data-op-lens-model-bar="true"');
    expect(html).toContain('Ideal Thin Lens');
    expect(html).toContain('Real Thick Lens (Aberration &amp; Dispersion)');
    expect(html).toContain('data-op-thick-lens-bench="true"');
    expect(html).toContain('data-op-thick-ray="red"');
    expect(html).toContain('data-op-thick-ray="green"');
    expect(html).toContain('data-op-thick-ray="blue"');
    expect(html).toContain('min-height:44px');
  });
});

describe('Wave 3 Optics — Multi-Element Compound 2-Lens Optical Bench', () => {
  it('traces Keplerian Telescope, Galilean Telescope, and Compound Microscope accurately', () => {
    const eng = loadOpticsEngine();

    // Keplerian Telescope: f1 = +20, f2 = +5, d = 25 (afocal, inverted M = -4)
    const kep = eng.traceCompoundTwoLens(eng.OPTICS_COMPOUND_PRESETS.keplerian);
    expect(kep.isAfocal).toBe(true);
    expect(kep.angularMag).toBeCloseTo(-4, 6);
    expect(kep.d_i1).toBeGreaterThan(20);
    expect(kep.rays.length).toBe(3);

    // Galilean Telescope: f1 = +20, f2 = -5, d = 15 (afocal, virtual object for lens 2, upright M = +4)
    const gal = eng.traceCompoundTwoLens(eng.OPTICS_COMPOUND_PRESETS.galilean);
    expect(gal.isAfocal).toBe(true);
    expect(gal.virtualObjForL2).toBe(true);
    expect(gal.d_o2).toBeLessThan(0);
    expect(gal.angularMag).toBeCloseTo(4, 6);

    // Compound Microscope: f1 = 4, f2 = 8, d = 22, d_o1 = 5.2
    const mic = eng.traceCompoundTwoLens(eng.OPTICS_COMPOUND_PRESETS.microscope);
    expect(mic.d_i1).toBeCloseTo((4 * 5.2) / (5.2 - 4), 4); // 17.333 cm
    expect(mic.d_o2).toBeCloseTo(22 - mic.d_i1, 4);         // 4.667 cm (< f2 = 8)
    expect(mic.d_i2).toBeLessThan(0);                        // virtual magnified final image
    expect(mic.finalIsReal).toBe(false);
    expect(Math.abs(mic.mTotal)).toBeGreaterThan(Math.abs(mic.m1));
  });

  it('renders Compound Bench mode with interactive presets and intermediate/final images', () => {
    const html = renderOptics({
      mode: 'lenses', lensModel: 'compound', compoundPreset: 'microscope',
      compoundF1: 4, compoundF2: 8, compoundSep: 22, compoundDo: 5.2
    });
    expect(html).toContain('data-op-compound-bench="true"');
    expect(html).toContain('Keplerian Telescope');
    expect(html).toContain('Galilean Telescope');
    expect(html).toContain('Compound Microscope');
    expect(html).toContain('data-op-compound-i1="true"');
    expect(html).toContain('data-op-compound-i2="true"');
  });
});

describe('Wave 3 Optics — PBR 3D Upgrades, Real-N Grating Irradiance Plot & Drawer De-Clutter', () => {
  it('upgrades all 5 WebGL renderers to PBR MeshPhysicalMaterial/MeshStandardMaterial + ACESFilmicToneMapping + shadowMap', () => {
    expect(OPTICS_SRC).toContain('new THREE.MeshPhysicalMaterial');
    expect(OPTICS_SRC).toContain('new THREE.MeshStandardMaterial');
    expect(OPTICS_SRC).toContain('THREE.ACESFilmicToneMapping');
    expect(OPTICS_SRC).toContain('renderer.shadowMap.enabled = true');
    expect(OPTICS_SRC).toContain('THREE.PCFSoftShadowMap');
    expect(OPTICS_SRC).toContain('new THREE.PMREMGenerator');
    expect((OPTICS_SRC.match(/_opConfigurePbrRenderer\(THREE, renderer\);/g) || []).length).toBe(5);
    expect((OPTICS_SRC.match(/_opSetupStudioLights\(THREE, scene, renderer\);/g) || []).length).toBe(5);
    expect((OPTICS_SRC.match(/new ResizeObserver\(/g) || []).length).toBeGreaterThanOrEqual(5);
  });

  it('replaces schematic visualGratingCount = 9 with real N-slit interference-envelope irradiance plot', () => {
    expect(OPTICS_SRC).not.toContain('visualGratingCount = 9');
    const eng = loadOpticsEngine();
    const d = 1e-3 / 600;
    const a = d * 0.5; // 50% open => m = ±2 is a missing order!
    const lam = 600e-9;

    // Central maximum is 1.0
    const center = eng.gratingIrradiance(0, lam, d, a, 50);
    expect(center.intensity).toBeCloseTo(1, 6);
    expect(center.envelope).toBeCloseTo(1, 6);

    // Missing order m = 2 at 50% duty cycle: interference = 1, envelope = 0 => intensity = 0
    const theta2 = Math.asin(2 * lam / d);
    const missing = eng.gratingIrradiance(theta2, lam, d, a, 50);
    expect(missing.interference).toBeCloseTo(1, 4);
    expect(missing.envelope).toBeLessThan(1e-6);
    expect(missing.intensity).toBeLessThan(1e-6);

    // Higher N sharpens peaks dramatically at slight off-order detuning
    const nearM0 = 0.004;
    const n4 = eng.gratingIrradiance(nearM0, lam, d, a, 4);
    const n50 = eng.gratingIrradiance(nearM0, lam, d, a, 50);
    expect(n50.intensity).toBeLessThan(n4.intensity);

    const html = renderOptics({ mode: 'diffraction', diffMode: 'grating', diffSlitCount: 16 });
    expect(html).toContain('data-op-grating-irradiance-plot="true"');
    expect(html).toContain('data-grating-n="16"');
    expect(html).toContain('data-op-grating-envelope-curve="true"');
    expect(html).toContain('data-op-grating-irradiance-curve="true"');
  });

  it('wraps secondary sim and calculator sliders inside collapsible inspector drawers', () => {
    const lensHtml = renderOptics({ mode: 'lenses' });
    expect(lensHtml).toContain('class="opticslab-inspector-drawer" data-op-slider-drawer="lenses"');
    const reflHtml = renderOptics({ mode: 'reflection' });
    expect(reflHtml).toContain('class="opticslab-inspector-drawer" data-op-slider-drawer="reflection"');
    const intHtml = renderOptics({ mode: 'interference' });
    expect(intHtml).toContain('class="opticslab-inspector-drawer" data-op-slider-drawer="interference"');
    const diffHtml = renderOptics({ mode: 'diffraction' });
    expect(diffHtml).toContain('class="opticslab-inspector-drawer" data-op-slider-drawer="diffraction"');
    const brewsterHtml = renderOptics({ mode: 'calcs', calcSubTool: 'brewster' });
    expect(brewsterHtml).toContain('data-op-slider-drawer="brewster"');
  });
});

describe('Wave 3 Singing Lab — Unified FFT-NSDF Engine, Standardized Vibrato, Ring Buffers & Dark Parity', () => {
  const SR = 48000;
  const N = 4096;

  function synthTone(freq, harmonics = [1, 0.5, 0.25], amp = 0.35) {
    const buf = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      for (let h = 0; h < harmonics.length; h++) {
        s += harmonics[h] * Math.sin((2 * Math.PI * freq * (h + 1) * i) / SR);
      }
      buf[i] = s * amp;
    }
    return buf;
  }

  it('unifies live pitch detection onto FFT McLeod NSDF engine with < 5 cents accuracy and spectral formant extraction', () => {
    const eng = loadSingingEngine();
    expect(eng).toBeTruthy();

    for (const freq of [110, 261.63, 440, 783.99]) {
      const r = eng.detectPitchUnified(synthTone(freq), SR);
      expect(r.engine).toBe('nsdf-fft');
      expect(r.freq).toBeGreaterThan(0);
      const centsErr = Math.abs(1200 * Math.log2(r.freq / freq));
      expect(centsErr, `${freq} Hz err`).toBeLessThan(5);
    }

    // Silence rejected cleanly
    expect(eng.detectPitchUnified(new Float32Array(N), SR).freq).toBe(-1);

    // Spectral singer's formant (2.5-3.5 kHz) & centroid extraction
    const bins = 2048;
    const binHz = (SR / 2) / bins;
    const flatDb = new Float32Array(bins).fill(-80);
    const ringDb = new Float32Array(bins).fill(-80);
    for (let i = 1; i < bins; i++) {
      const hz = i * binHz;
      if (hz >= 400 && hz <= 900) { flatDb[i] = -20; ringDb[i] = -20; }
      if (hz >= 2700 && hz <= 3300) { ringDb[i] = -12; }
    }
    const baseSpec = eng.extractSpectralTone(flatDb, SR);
    const ringSpec = eng.extractSpectralTone(ringDb, SR);
    expect(ringSpec.ring).toBeGreaterThan(baseSpec.ring);
    expect(ringSpec.ringPct).toBeGreaterThan(baseSpec.ringPct);
    expect(ringSpec.centroid).toBeGreaterThan(baseSpec.centroid);
  });

  it('standardizes vibrato metrics (+/- half-width AND 2x peak-to-peak cents) and enharmonic notes across BOTH engines', () => {
    const eng = loadSingingEngine();
    const rateHz = 6.0;
    const ampCents = 35; // +/- 35 cents => 70 cents peak-to-peak
    const sampleHz = 25;
    const durSec = 3;
    const history = [];
    const times = [];
    const centsArr = [];
    for (let i = 0; i < rateHz * 0 + durSec * sampleHz; i++) {
      const tSec = i / sampleHz;
      const devCents = ampCents * Math.sin(2 * Math.PI * rateHz * tSec);
      history.push({ midi: 60 + devCents / 100, time: 10000 + tSec * 1000 });
      times.push(tSec);
      centsArr.push(devCents);
    }

    const v1 = eng.analyzeVibrato(history);
    const v2 = eng.measureVibrato(times, centsArr);
    expect(v1.reliable).toBe(true);
    expect(v2).toBeTruthy();

    // Both engines report standardized plusMinusCents and peakToPeakCents = 2 * plusMinusCents
    expect(v1.plusMinusCents).toBeCloseTo(ampCents, 0);
    expect(v1.peakToPeakCents).toBeCloseTo(ampCents * 2, 0);
    expect(v1.extentCents).toBeCloseTo(v1.peakToPeakCents, 6);
    // Engine 2 detrends with a 0.35 s moving-average window (slight ~7% passband attenuation at 6 Hz),
    // while strictly enforcing the standardized peakToPeakCents === 2 * plusMinusCents contract:
    expect(v2.plusMinusCents).toBeGreaterThan(ampCents * 0.88);
    expect(v2.plusMinusCents).toBeLessThan(ampCents * 1.05);
    expect(v2.peakToPeakCents).toBeCloseTo(v2.plusMinusCents * 2, 6);
    expect(v2.extentCents).toBeCloseTo(v2.peakToPeakCents, 6);
    expect(Math.abs(v1.peakToPeakCents - v2.peakToPeakCents)).toBeLessThan(7);

    // Unified enharmonic formatting
    expect(eng.formatUnifiedNoteName(61, 'concert')).toBe('C\u266F4');
    expect(eng.formatUnifiedNoteName(63, 'concert')).toBe('E\u266D4');
    expect(eng.formatUnifiedNoteName(61, 'enharmonic')).toBe('C\u266F/D\u266D4');
    expect(eng.formatUnifiedNoteName(61, 'ascii')).toBe('C#4');
  });

  it('kills the 25 Hz React re-render storm using ring-buffer refs, <= 4.5 Hz HUD throttle, and AudioWorklet + HiDPI rAF', () => {
    const eng = loadSingingEngine();
    const rb = eng.createSingingRingBuffer(16);
    for (let i = 0; i < 25; i++) {
      rb.push({ midi: 60 + i * 0.1, cents: i, freq: 261.63, clarity: 0.95, time: 1000 + i * 40, noteStr: 'C4' });
    }
    expect(rb.length).toBe(16);
    expect(rb.at(0).time).toBe(1000 + 9 * 40);
    expect(rb.last().time).toBe(1000 + 24 * 40);
    rb.trimBefore(1000 + 20 * 40);
    expect(rb.length).toBe(5);
    rb.clear();
    expect(rb.length).toBe(0);

    // Source verification: no 25 Hz setPitchHistory / setVibratoHistory React re-renders
    expect(SINGING_SRC).not.toContain('setPitchHistory(');
    expect(SINGING_SRC).not.toContain('setVibratoHistory(');
    expect(SINGING_SRC).toContain('pitchHistoryRef.current.push(');
    expect(SINGING_SRC).toContain('vibratoHistoryRef.current.push(');
    expect(SINGING_SRC).toContain('var HUD_UPDATE_MS = 220;');
    expect(SINGING_SRC).toContain('detectPitchUnified(');
    expect(SINGING_SRC).toContain('mod_voice_analyzer.createTap(audioCtx)');
    expect(SINGING_SRC).toContain('_sgSyncHiDPICanvas(');
    expect(SINGING_SRC).toContain('new ResizeObserver(');
    expect(SINGING_SRC).toContain('_cleanupMicAudio');
  });

  it('declares themeMode: native so dark-mode vocal canvases avoid a stark #ffffff wrapper card', () => {
    resetStemLab();
    delete window.StemLab;
    delete globalThis.StemLab;
    new Function(fs.readFileSync(path.join(ROOT, 'stem_lab/stem_lab_module.js'), 'utf8'))();
    loadTool('stem_lab/stem_tool_singing.js', 'singing');
    expect(window.StemLab._registry.singing.themeMode).toBe('native');

    const ctx = makeCtx({ toolData: { singing: {} }, theme: 'dark' });
    const markup = ReactDOMServer.renderToStaticMarkup(
      React.createElement(() => window.StemLab.renderTool('singing', ctx))
    );
    expect(markup).toContain('data-stem-theme-mode="native"');
    expect(markup).not.toContain('background:#ffffff');
    expect(markup).toContain('data-sing-spectral-hud="true"');
  });
});
