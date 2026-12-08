// Clean-room wave optics, acoustics, standing resonators & relativistic Doppler
// verification suite for Wave Simulator (`stem_lab/stem_tool_wave.js`).
//
// Independently checks fundamental physics identities against textbook formulas:
// wave kinematics (v = f*lambda, omega/k = v), Snell's Law, exact Brewster zero
// TM reflection, exact quarter-wave anti-reflection cancellation, TIR critical
// angle & FTIR energy conservation (R^2 + T = 1), standing-wave boundary nodes,
// Mersenne's string law, air speed of sound, Airy ocean dispersion limits,
// inverse-square vs cylindrical acoustic dB attenuation, Nyquist/SQNR, and
// Lorentz relativistic Doppler reciprocity.

import { describe, it, expect, beforeEach } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let W;

beforeEach(() => {
  resetStemLab();
  loadTool('stem_lab/stem_tool_wave.js', 'wave');
  W = window.StemLab._wave;
});

describe('Wave Lab — kinematics, string speed, air acoustics & ocean dispersion', () => {
  it('enforces exact wave relations v = f*lambda, T = 1/f, and omega / k = v', () => {
    const m = W.computeWaveMetrics({ waveSpeed: 340, frequency: 4, amplitude: 25 });
    expect(m.wavelength).toBeCloseTo(85, 6);
    expect(m.period).toBeCloseTo(0.25, 6);
    expect(m.angularFreq / m.wavenumber).toBeCloseTo(340, 6);
  });

  it('matches Mersenne string speed v = sqrt(T/mu) and air sound speed at 0 °C and 20 °C', () => {
    // T = 100 N, mu = 4.0 g/m = 0.004 kg/m -> sqrt(25000) = 158.11 m/s
    expect(W.computeStringSpeed(100, 4.0)).toBeCloseTo(158.1, 1);
    // Quadrupling tension doubles string speed
    expect(W.computeStringSpeed(400, 4.0) / W.computeStringSpeed(100, 4.0)).toBeCloseTo(2.0, 2);
    // Dry air sound speed: 331.3 m/s at 0 C, ~343.2 m/s at 20 C
    expect(W.computeAirSoundSpeed(0)).toBeCloseTo(331.3, 1);
    expect(W.computeAirSoundSpeed(20)).toBeCloseTo(343.2, 1);
  });

  it('reproduces Airy ocean wave dispersion deep-water (vg/vp = 0.5) and shallow-water (vg/vp -> 1.0) limits', () => {
    const deep = W.computeOceanDispersion(0.95);
    const shallow = W.computeOceanDispersion(0.02);
    expect(deep.regime).toBe('deep');
    expect(deep.vgOverVp).toBeCloseTo(0.5, 3);
    expect(shallow.regime).toBe('shallow');
    expect(shallow.vgOverVp).toBeGreaterThan(0.97);
    expect(shallow.vgOverVp).toBeLessThanOrEqual(1.0);
  });

  it('obeys spherical (-6.02 dB/doubling) vs cylindrical (-3.01 dB/doubling) spreading laws', () => {
    const sph2 = W.computeAcousticAttenuation(80, 50, 2, 'spherical');
    const sph4 = W.computeAcousticAttenuation(80, 50, 4, 'spherical');
    const cyl2 = W.computeAcousticAttenuation(80, 50, 2, 'cylindrical');
    const cyl4 = W.computeAcousticAttenuation(80, 50, 4, 'cylindrical');
    expect(sph2.dropDb).toBeCloseTo(6.0, 1);
    expect(sph4.dropDb - sph2.dropDb).toBeCloseTo(6.0, 1);
    expect(cyl2.dropDb).toBeCloseTo(3.0, 1);
    expect(cyl4.dropDb - cyl2.dropDb).toBeCloseTo(3.0, 1);
    expect(sph4.intensityRatio).toBeCloseTo(1 / 16, 4);
    expect(cyl4.intensityRatio).toBeCloseTo(1 / 4, 4);
  });
});

describe('Wave Lab — Fresnel reflection, Brewster angle, AR coating & FTIR tunneling', () => {
  it('obeys Snell Law, vanishes TM reflection at Brewster angle, and cancels normal reflection with quarter-wave AR coating', () => {
    // Air (n1=1) to crown glass (n2=1.5) -> medium2Ratio = v2/v1 = n1/n2 = 2/3
    const ratio = 2 / 3;
    const m30 = W.computeWaveMetrics({
      waveMode: 'reflection',
      medium2Ratio: ratio,
      incidentAngleDeg: 30,
      impedanceCoupled: true,
      fresnelPolarization: 's',
      antiReflectionCoating: false,
    });
    // Snell's Law: sin(theta2) = (v2/v1) * sin(theta1) = (2/3) * 0.5 = 1/3 -> 19.471 deg
    expect(m30.refractedAngleDeg).toBeCloseTo(Math.asin(1 / 3) * (180 / Math.PI), 3);

    // Brewster angle: atan(n2/n1) = atan(1.5) = 56.3099 deg -> exact zero TM reflection
    const thetaB = W.computeBrewsterAngle(ratio);
    expect(thetaB).toBeCloseTo(56.31, 2);
    const atBrewster = W.computeWaveMetrics({
      waveMode: 'reflection',
      medium2Ratio: ratio,
      incidentAngleDeg: thetaB,
      impedanceCoupled: true,
      fresnelPolarization: 'p',
      antiReflectionCoating: false,
    });
    expect(atBrewster.effectiveReflectivity).toBeLessThan(1e-3);
    expect(atBrewster.transmittedEnergyPct).toBe(100);

    // Quarter-wave AR coating (n_c = sqrt(n1*n2)) at normal incidence -> exact zero reflection for both TE and TM
    for (const pol of ['s', 'p']) {
      const coated = W.computeWaveMetrics({
        waveMode: 'reflection',
        medium2Ratio: ratio,
        incidentAngleDeg: 0,
        impedanceCoupled: true,
        fresnelPolarization: pol,
        antiReflectionCoating: true,
      });
      expect(coated.effectiveReflectivity).toBeLessThan(1e-6);
      expect(coated.transmittedEnergyPct).toBe(100);
    }
  });

  it('predicts exact TIR critical angle and conserves energy (R^2 + T = 1) during FTIR evanescent tunneling', () => {
    // Glass (n1=1.5) to air (n2=1.0) -> medium2Ratio = 1.5 -> theta_c = asin(1/1.5) = 41.81 deg
    const below = W.computeWaveMetrics({
      waveMode: 'reflection',
      medium2Ratio: 1.5,
      incidentAngleDeg: 35,
      impedanceCoupled: true,
    });
    expect(below.criticalAngleDeg).toBeCloseTo(Math.asin(1 / 1.5) * (180 / Math.PI), 3);
    expect(below.isTotalInternalReflection).toBe(false);

    const tir = W.computeEvanescentTunneling(100, 1.5, 55, true, 0.2);
    const widerGap = W.computeEvanescentTunneling(100, 1.5, 55, true, 0.8);
    expect(tir.isTIR).toBe(true);
    // Energy conservation R^2 + T = 1
    expect(tir.ftirReflectivity * tir.ftirReflectivity + tir.tunnelTransmission).toBeCloseTo(1.0, 3);
    // Exponential evanescent decay: wider gap transmits strictly less energy
    expect(widerGap.tunnelTransmission).toBeLessThan(tir.tunnelTransmission);
  });
});

describe('Wave Lab — standing boundary modes, sampling theory & relativistic Doppler', () => {
  it('places standing envelope zeros at every predicted node, +/-1 at antinodes, and conserves PE + KE = 1', () => {
    for (const boundary of ['bothFixed', 'openOpen', 'fixedFree']) {
      for (let h = 1; h <= 4; h += 1) {
        const geom = W.standingGeometry(h, boundary);
        for (const uNode of geom.nodePositions) {
          expect(Math.abs(W.standingEnvelope(uNode, h, boundary))).toBeLessThan(1e-10);
        }
        for (const uAnti of geom.antinodePositions) {
          expect(Math.abs(W.standingEnvelope(uAnti, h, boundary))).toBeCloseTo(1.0, 10);
        }
        const dec = W.computeStandingDecomposition(0.37, 0.9, h, boundary);
        expect(dec.yStanding).toBeCloseTo(dec.yForward + dec.yBackward, 12);
        expect(dec.totalEnergyNorm).toBeCloseTo(1.0, 12);
      }
    }
    // Closed-open pipe supports only odd harmonics (1, 3, 5, ...)
    expect(W.standingGeometry(1, 'fixedFree').effectiveHarmonic).toBe(1);
    expect(W.standingGeometry(2, 'fixedFree').effectiveHarmonic).toBe(3);
    expect(W.standingGeometry(3, 'fixedFree').effectiveHarmonic).toBe(5);
  });

  it('enforces exact relativistic Doppler reciprocity (f_app * f_rec = f0^2), H-alpha shift, and low-speed acoustic limit', () => {
    const rel = W.computeRelativisticDoppler(100, 0.6, 0.2);
    expect(rel.approachingFreq * rel.recedingFreq).toBeCloseTo(100 * 100, 5);
    expect(rel.hAlphaAppNm).toBeLessThan(656.3); // blueshift
    expect(rel.hAlphaRecNm).toBeGreaterThan(656.3); // redshift
    // At betaS = 0.6, betaO = 0: sqrt((1+0.6)/(1-0.6)) = sqrt(4) = 2.0 exact!
    const exactTwo = W.computeRelativisticDoppler(10, 0.6, 0);
    expect(exactTwo.approachingFreq).toBeCloseTo(20.0, 6);
    expect(exactTwo.recedingFreq).toBeCloseTo(5.0, 6);

    // Low-speed correspondence: acoustic and relativistic Doppler converge at v = 0.01c
    const relSlow = W.computeRelativisticDoppler(10, 0.01, 0.01);
    const acSlow = W.computeWaveMetrics({ dopplerRegime: 'acoustic', frequency: 10, sourceSpeed: 0.01, observerSpeed: 0.01 });
    expect(Math.abs(relSlow.approachingFreq - acSlow.approachingFreq)).toBeLessThan(1e-3);
    expect(Math.abs(relSlow.recedingFreq - acSlow.recedingFreq)).toBeLessThan(1e-3);
  });

  it('enforces Nyquist aliasing threshold and ideal ADC SQNR = 6.0206*N + 1.7609 dB', () => {
    const clean = W.computeDigitalSampling(2, 4, 8);
    expect(clean.isFundamentalAliased).toBe(false);
    expect(clean.nyquistFreqHz).toBeCloseTo(4.0, 4);
    expect(clean.sqnrDb).toBeCloseTo(6.0206 * 8 + 1.7609, 1);

    const aliased = W.computeDigitalSampling(2, 1.5, 16);
    expect(aliased.isFundamentalAliased).toBe(true);
    expect(aliased.aliasFreqHz).toBeCloseTo(1.0, 2); // |2 - 1*3| = 1 Hz foldback
    expect(aliased.sqnrDb).toBeCloseTo(6.0206 * 16 + 1.7609, 1);
  });
});
