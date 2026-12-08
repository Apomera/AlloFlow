// Clean-room physical chemistry & statistical mechanics verification for
// Particle Lab 3D (`stem_lab/stem_tool_particlelab3d.js`).
//
// Complements `tests/particle_lab_enhancements.test.js` (UI + workbench cards)
// by independently verifying the 3D hard-sphere molecular dynamics integrator
// (`makeParticles`, `advanceParticles`, `metrics`, `diffusionMetrics`,
// `energyDistribution`, `gasLawRatio`, `thermostatScale`) and NIST/textbook
// SI reference landmarks (`solveRealAndIdealGasState`, `solveDaltonGasMixture`,
// `waterSaturationVaporAtm`, `collisionKineticsMetrics`).

import { describe, it, expect, beforeEach } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let pure;

function totalKineticEnergy(particles, massRatioB = 1) {
  let ke = 0;
  for (const p of particles) {
    const m = p.type ? massRatioB : 1;
    ke += 0.5 * m * (p.vx * p.vx + p.vy * p.vy + p.vz * p.vz);
  }
  return ke;
}

function runChamber({ count, preset = 'gas', temperature, seed = 42, massRatioB = 1, boxSize = 11, steps = 300, dt = 0.02, settingsExtra = {} }) {
  const particles = pure.makeParticles(count, preset, temperature, seed, massRatioB, boxSize);
  const settings = Object.assign({
    preset,
    boxSize,
    particleDiameter: 0.58,
    massRatioB,
    attraction: 0,
    gravity: 0,
    wallVelocity: 0,
    membrane: false,
    permeability: 0,
    membraneSelectivity: 'both',
    selectedParticle: 0,
  }, settingsExtra);

  let totalImpulse = 0;
  let totalWallHits = 0;
  let totalParticleHits = 0;
  for (let s = 0; s < steps; s += 1) {
    const step = pure.advanceParticles(particles, settings, dt);
    totalImpulse += step.impulse;
    totalWallHits += step.wallCollisions;
    totalParticleHits += Math.max(0, step.collisions - step.wallCollisions);
  }
  const elapsed = steps * dt;
  return {
    particles,
    elapsed,
    totalImpulse,
    totalWallHits,
    totalParticleHits,
    metrics: pure.metrics(particles, totalImpulse, boxSize, elapsed, massRatioB),
  };
}

beforeEach(() => {
  resetStemLab();
  loadTool('stem_lab/stem_tool_particlelab3d.js', 'particleLab3d');
  pure = window.__alloParticleLabPure;
});

describe('Particle Lab 3D — 3D hard-sphere conservation & deterministic seeding', () => {
  it('seeds deterministic initial states and hits the exact Kelvin setpoint on frame 0', () => {
    for (const targetK of [80, 300, 650]) {
      const a = pure.makeParticles(64, 'gas', targetK, 2048, 1, 11);
      const b = pure.makeParticles(64, 'gas', targetK, 2048, 1, 11);
      expect(a).toEqual(b);
      const m = pure.metrics(a, 0, 11, 1, 1);
      expect(m.temperature).toBe(targetK);
    }
  });

  it('conserves total kinetic energy to floating-point precision across elastic 3D collisions (single and binary masses)', () => {
    for (const massRatioB of [1, 2.5]) {
      const particles = pure.makeParticles(60, 'diffusion', 360, 777, massRatioB, 8.5);
      const keInitial = totalKineticEnergy(particles, massRatioB);
      const settings = {
        preset: 'gas',
        boxSize: 8.5,
        particleDiameter: 0.72,
        massRatioB,
        attraction: 0,
        gravity: 0,
        wallVelocity: 0,
        membrane: false,
        permeability: 1,
        selectedParticle: 0,
      };
      let particleCollisions = 0;
      for (let s = 0; s < 250; s += 1) {
        const res = pure.advanceParticles(particles, settings, 0.015);
        particleCollisions += Math.max(0, res.collisions - res.wallCollisions);
      }
      expect(particleCollisions).toBeGreaterThan(20);
      const keFinal = totalKineticEnergy(particles, massRatioB);
      expect(Math.abs(keFinal - keInitial) / keInitial).toBeLessThan(1e-10);
    }
  });

  it('keeps all particles strictly inside container walls with zero NaN/Infinity across extreme settings', () => {
    const boxSize = 7.5;
    const radius = 0.75 / 2;
    const run = runChamber({
      count: 48,
      preset: 'gas',
      temperature: 900,
      seed: 1337,
      boxSize,
      steps: 200,
      dt: 0.015,
      settingsExtra: { particleDiameter: 0.75, attraction: 1.2, gravity: 1.5 },
    });
    const bound = boxSize / 2 - radius + 1e-6;
    for (const p of run.particles) {
      expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z)).toBe(true);
      expect(Number.isFinite(p.vx) && Number.isFinite(p.vy) && Number.isFinite(p.vz)).toBe(true);
      expect(Math.abs(p.x)).toBeLessThanOrEqual(bound);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(bound);
      expect(Math.abs(p.z)).toBeLessThanOrEqual(bound);
    }
  });
});

describe('Particle Lab 3D — emergent Gas Laws & thermodynamics from live 3D wall impulses', () => {
  it('reproduces Boyle, Gay-Lussac, and Avogadro scaling emergently (PV / NT stays invariant)', () => {
    const base = runChamber({ count: 72, temperature: 300, boxSize: 12, steps: 900, dt: 0.02, seed: 101 });
    const compressed = runChamber({ count: 72, temperature: 300, boxSize: 9.5, steps: 900, dt: 0.02, seed: 101 });
    const heated = runChamber({ count: 72, temperature: 600, boxSize: 12, steps: 900, dt: 0.02, seed: 101 });
    const moreGas = runChamber({ count: 144, temperature: 300, boxSize: 12, steps: 900, dt: 0.02, seed: 101 });

    // Qualitative directional laws
    expect(compressed.metrics.pressure).toBeGreaterThan(base.metrics.pressure * 1.6);
    expect(heated.metrics.pressure).toBeGreaterThan(base.metrics.pressure * 1.6);
    expect(moreGas.metrics.pressure).toBeGreaterThan(base.metrics.pressure * 1.6);

    // Quantitative ideal-gas invariant PV / (N T) within 15% across Boyle, Gay-Lussac, and Avogadro runs
    const boyleCheck = pure.gasLawAgreement(
      { pressure: base.metrics.pressure, boxSize: 12, count: 72, temperature: base.metrics.temperature },
      { pressure: compressed.metrics.pressure, boxSize: 9.5, count: 72, temperature: compressed.metrics.temperature },
    );
    const gayLussacCheck = pure.gasLawAgreement(
      { pressure: base.metrics.pressure, boxSize: 12, count: 72, temperature: base.metrics.temperature },
      { pressure: heated.metrics.pressure, boxSize: 12, count: 72, temperature: heated.metrics.temperature },
    );
    const avogadroCheck = pure.gasLawAgreement(
      { pressure: base.metrics.pressure, boxSize: 12, count: 72, temperature: base.metrics.temperature },
      { pressure: moreGas.metrics.pressure, boxSize: 12, count: 144, temperature: moreGas.metrics.temperature },
    );
    expect(boyleCheck.spread).toBeLessThan(0.15);
    expect(gayLussacCheck.spread).toBeLessThan(0.15);
    expect(avogadroCheck.spread).toBeLessThan(0.15);
  });

  it('heats the gas under inward piston compression (wallVelocity < 0) and cools under expansion (wallVelocity > 0)', () => {
    const startTemp = 300;
    const squeeze = runChamber({
      count: 64,
      temperature: startTemp,
      boxSize: 10,
      steps: 120,
      dt: 0.02,
      seed: 55,
      settingsExtra: { wallVelocity: -0.25 },
    });
    const expand = runChamber({
      count: 64,
      temperature: startTemp,
      boxSize: 10,
      steps: 120,
      dt: 0.02,
      seed: 55,
      settingsExtra: { wallVelocity: 0.25 },
    });
    expect(squeeze.metrics.temperature).toBeGreaterThan(startTemp + 40);
    expect(expand.metrics.temperature).toBeLessThan(startTemp - 40);
  });

  it('equipartitions kinetic energy between light and heavy species while light species moves faster (Graham scaling)', () => {
    const massRatioB = 3;
    const run = runChamber({
      count: 96,
      preset: 'diffusion',
      temperature: 400,
      boxSize: 10,
      massRatioB,
      steps: 450,
      dt: 0.02,
      seed: 909,
    });
    const energyDist = pure.energyDistribution(run.particles, massRatioB, 10);
    const kin = pure.speciesKinetics(run.particles, massRatioB, 10);
    // Equipartition: mean KE of species A and B remain closely matched despite 3x mass difference
    const keRatio = energyDist.a.mean / energyDist.b.mean;
    expect(keRatio).toBeGreaterThan(0.8);
    expect(keRatio).toBeLessThan(1.25);
    // Graham's Law: lighter species A moves ~sqrt(3) ≈ 1.732 times faster than species B
    const speedRatio = kin.a.mean / kin.b.mean;
    expect(speedRatio).toBeGreaterThan(1.45);
    expect(speedRatio).toBeLessThan(2.05);
  });

  it('blocks all crossing when divider permeability is 0 and increases mixing/entropy when opened', () => {
    const closed = runChamber({
      count: 64,
      preset: 'diffusion',
      temperature: 320,
      boxSize: 11,
      steps: 200,
      dt: 0.02,
      seed: 314,
      settingsExtra: { membrane: true, permeability: 0 },
    });
    const closedDiff = pure.diffusionMetrics(closed.particles, 11);
    expect(closedDiff.rightACount).toBe(0);
    expect(closedDiff.leftBCount).toBe(0);
    expect(closedDiff.mixing).toBe(0);

    const open = runChamber({
      count: 64,
      preset: 'diffusion',
      temperature: 320,
      boxSize: 11,
      steps: 350,
      dt: 0.02,
      seed: 314,
      settingsExtra: { membrane: false, permeability: 1 },
    });
    const openDiff = pure.diffusionMetrics(open.particles, 11);
    expect(openDiff.mixing).toBeGreaterThan(0.5);
    expect(openDiff.entropy).toBeGreaterThan(0.5);
  });

  it('converges temperature monotonically toward setpoint under thermostatScale', () => {
    let measured = 600;
    const setpoint = 300;
    for (let i = 0; i < 60; i += 1) {
      const scale = pure.thermostatScale(measured, setpoint, 0.1);
      expect(scale).toBeLessThan(1);
      measured = measured * scale * scale;
    }
    expect(Math.abs(measured - setpoint)).toBeLessThan(5);
  });
});

describe('Particle Lab 3D — NIST/textbook SI gas, vapor pressure & Arrhenius benchmarks', () => {
  it('matches IUPAC standard molar volume (1.000 mol at 273.15 K, 22.414 L -> 1.000 atm) and real-gas compressibility', () => {
    const stp = pure.solveRealAndIdealGasState({ gasId: 'N2', moles: 1, volumeL: 22.414, temperatureK: 273.15 });
    expect(stp.pIdealAtm).toBeCloseTo(1.0, 3);
    expect(stp.pIdealKpa).toBeCloseTo(101.325, 1);
    expect(stp.compressibilityZ).toBeCloseTo(1.0, 2);

    // High-pressure CO2 near ambient T shows attractive Z < 1; ultra-compressed He shows repulsive Z > 1
    const co2Dense = pure.solveRealAndIdealGasState({ gasId: 'CO2', moles: 1, volumeL: 0.6, temperatureK: 300 });
    expect(co2Dense.compressibilityZ).toBeLessThan(0.95);
    expect(co2Dense.regime).toBe('attractive');

    const heCompressed = pure.solveRealAndIdealGasState({ gasId: 'He', moles: 5, volumeL: 0.5, temperatureK: 300 });
    expect(heCompressed.compressibilityZ).toBeGreaterThan(1.05);
    expect(heCompressed.regime).toBe('repulsive');
  });

  it('matches Antoine water saturation vapor pressure at 25 °C (~23.8 mmHg) and normal boiling at 100 °C (~760 mmHg)', () => {
    const p25MmHg = pure.waterSaturationVaporAtm(298.15) * 760;
    const p100MmHg = pure.waterSaturationVaporAtm(373.15) * 760;
    expect(p25MmHg).toBeGreaterThan(23.3);
    expect(p25MmHg).toBeLessThan(24.2);
    expect(p100MmHg).toBeGreaterThan(755);
    expect(p100MmHg).toBeLessThan(765);
  });

  it('obeys Dalton partial pressures, water-vapor correction, and exact Graham rms speed ratio for He/O2', () => {
    const mix = pure.solveDaltonGasMixture({
      gasIdA: 'He',
      gasIdB: 'O2',
      molesA: 0.75,
      molesB: 0.25,
      volumeL: 24.465,
      temperatureK: 298.15,
      overWater: true,
    });
    expect(mix.xA + mix.xB).toBeCloseTo(1.0, 10);
    expect(mix.pAAtm + mix.pBAtm).toBeCloseTo(mix.pDryAtm, 10);
    expect(mix.pDryAtm + mix.pWaterAtm).toBeCloseTo(mix.pTotalAtm, 10);
    expect(mix.pDryAtm).toBeCloseTo(1.0, 2);
    expect(mix.pWaterMmHg).toBeGreaterThan(23.3);
    expect(mix.pWaterMmHg).toBeLessThan(24.2);
    // Graham's Law: sqrt(M(O2) / M(He)) = sqrt(31.999 / 4.0026) ≈ 2.827
    expect(mix.vRmsRatioAB).toBeCloseTo(Math.sqrt(mix.gasB.molarMass / mix.gasA.molarMass), 6);
    expect(mix.vRmsRatioAB).toBeGreaterThan(2.8);
    expect(mix.vRmsRatioAB).toBeLessThan(2.86);
  });

  it('verifies Arrhenius catalysis (lowering Ea multiplies k by exact exp(deltaEa/RT)) and thermal Q10 dominance', () => {
    const T = 350;
    const R = 8.314462618;
    const uncatalyzed = pure.collisionKineticsMetrics({
      temperature: T,
      gasAId: 'N2',
      gasBId: 'CO2',
      activationEnergyKjMol: 60,
      stericFactor: 0.5,
    });
    const catalyzed = pure.collisionKineticsMetrics({
      temperature: T,
      gasAId: 'N2',
      gasBId: 'CO2',
      activationEnergyKjMol: 40,
      stericFactor: 0.5,
    });
    const expectedFactor = Math.exp(((60 - 40) * 1000) / (R * T));
    expect(catalyzed.rateConstantLMolS / uncatalyzed.rateConstantLMolS).toBeCloseTo(expectedFactor, 4);
    // Exponential barrier boost dominates sqrt(T) collision-frequency boost over a 10 K rise
    expect(uncatalyzed.expBoost10K).toBeGreaterThan(uncatalyzed.freqBoost10K);
    expect(uncatalyzed.q10Ratio).toBeCloseTo(uncatalyzed.freqBoost10K * uncatalyzed.expBoost10K, 5);
  });
});
