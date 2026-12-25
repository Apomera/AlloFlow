// @vitest-environment jsdom
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

describe('Wave-2 Visual Craft & 3D/2D Sandbox Overhaul', () => {
  // ── 1. Architecture Studio ──
  describe('1. stem_tool_archstudio.js — Deterministic ASCE-7 Seismic Solver & PBR', () => {
    function loadArch() {
      resetStemLab();
      loadTool('stem_lab/stem_tool_archstudio.js', 'archStudio');
      return {
        sim: window.__alloArchSimulateEarthquake,
        stress: window.__alloArchStructuralStress,
        pure: window.__ArchStudioPure
      };
    }

    it('is deterministic, guarantees ZERO floating survivors, and cascades soft-story collapse', () => {
      const { sim } = loadArch();
      // Soft-story structure: 1 brittle glass pillar at y=0 holding a heavy 3x3 stone deck at y=1..2
      const softStory = [{ x: 0, y: 0, z: 0, shape: 'pillar', material: 'glass' }];
      for (let x = -1; x <= 1; x++) {
        for (let z = -1; z <= 1; z++) {
          softStory.push({ x, y: 1, z, shape: 'block', material: 'stone' });
          softStory.push({ x, y: 2, z, shape: 'block', material: 'stone' });
        }
      }
      // Plus detached floating blocks high in the air
      softStory.push({ x: 5, y: 6, z: 5, shape: 'block', material: 'metal' });
      softStory.push({ x: 6, y: 6, z: 5, shape: 'block', material: 'stone' });

      const r1 = sim(softStory, 8, () => 0.001);
      const r2 = sim(softStory, 8, () => 0.999);
      expect(r1.survived).toBe(r2.survived);
      expect(r1.fallen).toBe(r2.fallen);
      expect(r1.floatingSurvivors).toBe(0);
      expect(r1.blocks).toHaveLength(0);
      expect(r1.fallen).toBe(softStory.length);
    });

    it('models ASCE height-scaled overturning: tall slender stone spire fails while wide braced steel frame survives', () => {
      const { sim, stress } = loadArch();
      const tallSpire = [];
      for (let y = 0; y < 9; y++) tallSpire.push({ x: 0, y, z: 0, shape: 'block', material: 'stone' });

      const wideBraced = [];
      for (let y = 0; y < 2; y++) {
        for (let x = 0; x < 3; x++) {
          for (let z = 0; z < 3; z++) {
            wideBraced.push({ x, y, z, shape: 'block', material: 'metal' });
          }
        }
      }

      const spireStress = stress(tallSpire, 7);
      const bracedStress = stress(wideBraced, 7);
      expect(spireStress.maxOverturningRatio).toBeGreaterThan(bracedStress.maxOverturningRatio * 3);
      expect(spireStress.maxStressRatio).toBeGreaterThan(1.0);
      expect(bracedStress.maxStressRatio).toBeLessThan(1.0);

      const spireQuake = sim(tallSpire, 7);
      const bracedQuake = sim(wideBraced, 7);
      expect(spireQuake.pct).toBeLessThan(bracedQuake.pct);
      expect(bracedQuake.pct).toBe(100);
      expect(spireQuake.stressByKey['0,0,0']).toBeGreaterThan(0);
    });

    it('replaces legacy MeshPhongMaterial with PBR MeshStandardMaterial/MeshPhysicalMaterial + PMREMGenerator IBL', () => {
      const src = fs.readFileSync('stem_lab/stem_tool_archstudio.js', 'utf8');
      expect(src).not.toContain('MeshPhongMaterial');
      expect(src).toContain('MeshStandardMaterial');
      expect(src).toContain('MeshPhysicalMaterial');
      expect(src).toContain('PMREMGenerator');
      expect(src).toContain('cachedNormalTexture');
      expect(src).toContain('cachedRoughnessTexture');
      expect(src).toContain('triggerQuakeShake');
    });
  });

  // ── 2. Climate Explorer ──
  describe('2. stem_tool_climateExplorer.js — N2O/Aerosol Forcing, RK4 2-Box Ocean & 3D Earth Globe', () => {
    function loadClimate() {
      resetStemLab();
      loadTool('stem_lab/stem_tool_climateExplorer.js', 'climateExplorer');
      return window.__ClimateExplorerPure;
    }

    it('includes N2O direct forcing (N2O_PREIND=270) and sulfate aerosol dimming / coal-phaseout unmasking', () => {
      const C = loadClimate();
      const base = C.computeRadiativeForcing({ co2Ppm: 427, ch4Ppb: 1923, n2oPpb: 270, aerosolWm2: 0, lambdaNet: -1.24 });
      const withN2o = C.computeRadiativeForcing({ co2Ppm: 427, ch4Ppb: 1923, n2oPpb: 337, aerosolWm2: 0, lambdaNet: -1.24 });
      const withAer = C.computeRadiativeForcing({ co2Ppm: 427, ch4Ppb: 1923, n2oPpb: 337, aerosolWm2: -0.9, coalPhaseoutUnmasking: false, lambdaNet: -1.24 });
      const unmasked = C.computeRadiativeForcing({ co2Ppm: 427, ch4Ppb: 1923, n2oPpb: 337, aerosolWm2: -0.9, coalPhaseoutUnmasking: true, lambdaNet: -1.24 });

      expect(base.dfN2o).toBe(0);
      expect(withN2o.dfN2o).toBeGreaterThan(0.15);
      expect(withN2o.dfN2o).toBeLessThan(0.30);
      expect(withN2o.dfTotal).toBeGreaterThan(base.dfTotal);
      expect(withAer.dfAerosol).toBeCloseTo(-0.9, 2);
      expect(withAer.dfTotal).toBeLessThan(withN2o.dfTotal);
      expect(unmasked.aerosolUnmaskingWm2).toBeGreaterThan(0.3);
      expect(unmasked.dfTotal).toBeGreaterThan(withAer.dfTotal);
    });

    it('integrates RK4 2-box transient ocean thermal inertia (TCR < ECS, ocean heat uptake) and ice-albedo hysteresis', () => {
      const C = loadClimate();
      const eb = C.computeEnergyBalance({ deltaF: 0, solarPct: 100, iceAlbedo: 0.60 });
      expect(eb.transient).toBeTruthy();
      expect(eb.transient.tcr).toBeGreaterThan(1.0);
      expect(eb.transient.tcr).toBeLessThan(eb.transient.ecs);
      expect(eb.transient.finalTd).toBeGreaterThan(0);
      expect(eb.transient.finalTd).toBeLessThan(eb.transient.finalTs);
      expect(eb.transient.oceanHeatUptakeWm2).toBeGreaterThan(0);
      expect(eb.transient.committedWarming).toBeGreaterThan(0);
      expect(eb.transient.series.length).toBeGreaterThan(10);

      expect(eb.hysteresis).toBeTruthy();
      expect(eb.hysteresis.hasHysteresis).toBe(true);
      expect(eb.hysteresis.maxHysteresisGapK).toBeGreaterThan(10);
      expect(eb.hysteresis.coolingPath.length).toBeGreaterThan(10);
      expect(eb.hysteresis.warmingPath.length).toBeGreaterThan(10);
    });

    it('upgrades kcStudy to a 3D Earth & Radiative-Layer Globe reusing earth-bluemarble-2k.png + GLSL ice shader', () => {
      const src = fs.readFileSync('stem_lab/stem_tool_climateExplorer.js', 'utf8');
      expect(src).toContain('earth-bluemarble-2k.png');
      expect(src).toContain('uSnowline');
      expect(src).toContain('_ceMakeProceduralEarthTexture');
      expect(src).toContain('S.tick = function');
      expect(src).toContain('simulateTwoBoxOcean');
    });
  });

  // ── 3. Punnett Square Lab ──
  describe('3. stem_tool_punnett.js — Unified Diploid Wright-Fisher, Linkage, Epistasis, Chi2 & Polygenic', () => {
    function loadPunnett() {
      resetStemLab();
      loadTool('stem_lab/stem_tool_punnett.js', 'punnett');
      return window.__punnettPure;
    }

    it('unifies diploid Wright-Fisher selection (including balancing selection), asymmetric mutation & migration', () => {
      const P = loadPunnett();
      // Multiplicative diploid matches genic step exactly at p=0.5, s=0.2 -> 4/9
      const mult = P.punDiploidStep({ p: 0.5, wAA: 0.64, wAa: 0.8, waa: 1.0 });
      expect(mult.pNext).toBeCloseTo(4 / 9, 6);

      // Balancing selection / heterozygote advantage converges to p* = (1 - 0.2)/(0.15 + 0.80) = 0.8421
      let pLow = 0.10, pHigh = 0.98;
      for (let gen = 0; gen < 60; gen++) {
        pLow = P.punDiploidStep({ p: pLow, wAA: 0.85, wAa: 1.0, waa: 0.20 }).pNext;
        pHigh = P.punDiploidStep({ p: pHigh, wAA: 0.85, wAa: 1.0, waa: 0.20 }).pNext;
      }
      expect(pLow).toBeCloseTo(0.8421, 2);
      expect(pHigh).toBeCloseTo(0.8421, 2);

      // Asymmetric mutation & migration move p in expected directions
      const mutStep = P.punDiploidStep({ p: 0.5, mu: 0.05, nu: 0.0 });
      expect(mutStep.pNext).toBeCloseTo(0.475, 5);
      const migStep = P.punDiploidStep({ p: 0.2, migration: 0.25, migrantP: 0.8 });
      expect(migStep.pNext).toBeCloseTo(0.35, 5);
    });

    it('computes genetic linkage (0-50 cM), epistasis presets (9:3:4, 9:7, 12:3:1), chi-square & polygenic distribution', () => {
      const P = loadPunnett();
      const unlinked = P.punLinkedDihybrid({ recombFrac: 0.5, phase: 'cis', crossType: 'testcross' });
      expect(unlinked.classes).toEqual({ DomDom: 0.25, DomRec: 0.25, RecDom: 0.25, RecRec: 0.25 });

      const linkedCis = P.punLinkedDihybrid({ recombFrac: 0.1, phase: 'cis', crossType: 'testcross' });
      expect(linkedCis.classes.DomDom).toBeCloseTo(0.45, 4);
      expect(linkedCis.classes.DomRec).toBeCloseTo(0.05, 4);
      expect(linkedCis.classes.RecDom).toBeCloseTo(0.05, 4);
      expect(linkedCis.classes.RecRec).toBeCloseTo(0.45, 4);

      const lab = P.punEpistasisCross('labrador');
      expect(lab.counts.black.count).toBe(9);
      expect(lab.counts.chocolate.count).toBe(3);
      expect(lab.counts.golden.count).toBe(4);

      const comp = P.punEpistasisCross('complementary');
      expect(comp.counts.purple.count).toBe(9);
      expect(comp.counts.white.count).toBe(7);

      const domEpi = P.punEpistasisCross('dominant');
      expect(domEpi.counts.white.count).toBe(12);
      expect(domEpi.counts.yellow.count).toBe(3);
      expect(domEpi.counts.green.count).toBe(1);

      const goodFit = P.punChiSquareTest([{ seen: 75, expected: 75 }, { seen: 25, expected: 25 }]);
      expect(goodFit.chi2).toBe(0);
      expect(goodFit.pValue).toBeCloseTo(1, 3);
      expect(goodFit.rejectNull).toBe(false);

      const badFit = P.punChiSquareTest([{ seen: 50, expected: 75 }, { seen: 50, expected: 25 }]);
      expect(badFit.chi2).toBeCloseTo(33.333, 2);
      expect(badFit.pValue).toBeLessThan(0.001);
      expect(badFit.rejectNull).toBe(true);

      const polyLowNoise = P.punPolygenicDistribution({ loci: 5, envSigma: 0.2 });
      const polyHighNoise = P.punPolygenicDistribution({ loci: 5, envSigma: 1.8 });
      expect(polyLowNoise.genoClasses).toHaveLength(11);
      expect(polyLowNoise.heritabilityH2).toBeGreaterThan(polyHighNoise.heritabilityH2);

      // Verify biological SVG phenotype cards & chi2 render in DOM
      const html = renderTool('punnett', {
        punnett: {
          subtool: 'cross',
          _simCross: { key: 'complete|A,a|A,a', seed: 101, n: 40, prev: 20, guess: 10, locked: true }
        }
      });
      expect(html).toContain('data-pn-bio-cards="true"');
      expect(html).toContain('data-pn-chi2="true"');
      expect(html).toContain('data-pn-advanced-genetics="true"');
    });
  });

  // ── 4. RoadReady ──
  describe('4. stem_tool_roadready.js — Signed Tailwind Drag, SUV Physics, Axle Load Transfer & PBR', () => {
    function loadRoadReady() {
      resetStemLab();
      loadTool('stem_lab/stem_tool_roadready.js', 'roadReady');
      return window.__RoadReadyPure;
    }

    it('fixes the tailwind drag sign bug when tailwind exceeds vehicle speed', () => {
      const RR = loadRoadReady();
      expect(RR.dragForce(15, 0.3, 2.2)).toBeGreaterThan(0);
      expect(RR.dragForce(-15, 0.3, 2.2)).toBeCloseTo(-RR.dragForce(15, 0.3, 2.2), 6);

      const sedan = { id: 'sedan', type: 'gas', mass: 1450, cd: 0.28, area: 2.2 };
      const calmMpg = RR.instantMPG(30, 0, sedan, 'clear', true, { headwindMph: 0 });
      const strongTailMpg = RR.instantMPG(30, 0, sedan, 'clear', true, { headwindMph: -50 });
      const headwindMpg = RR.instantMPG(30, 0, sedan, 'clear', true, { headwindMph: 20 });
      expect(strongTailMpg).toBeGreaterThan(calmMpg);
      expect(calmMpg).toBeGreaterThan(headwindMpg);
    });

    it('reconciles SUV stopping physics & models longitudinal/lateral axle load transfer + friction circle', () => {
      const RR = loadRoadReady();
      const sedan = { mass: 1450, cgHeight: 0.52, trackWidth: 1.56, wheelbase: 2.70 };
      const suv = { mass: 1950, cgHeight: 0.72, trackWidth: 1.64, wheelbase: 2.85 };
      const sdSedan = RR.stoppingDistance(60, 'clear', 1.5, sedan);
      const sdSuv = RR.stoppingDistance(60, 'clear', 1.5, suv);
      // Ideal Coulomb braking distance is equal; kinetic energy & rollover SSF differ physically
      expect(sdSedan.braking_ft).toBeCloseTo(sdSuv.braking_ft, 6);
      expect(sdSuv.kineticEnergyKJ).toBeGreaterThan(sdSedan.kineticEnergyKJ * 1.3);
      expect(sdSuv.rolloverSSF).toBeLessThan(sdSedan.rolloverSSF);
      expect(sdSuv.heavyBraking_ft).toBeGreaterThan(sdSedan.heavyBraking_ft);

      // Braking shifts load forward; acceleration shifts load rearward; cornering consumes friction circle
      const braking = RR.computeAxleLoadTransfer({ mass: 1950, cgHeight: 0.72, wheelbase: 2.85, trackWidth: 1.64, mu: 0.75, ax: -6.0, ay: 0 });
      const accel = RR.computeAxleLoadTransfer({ mass: 1950, cgHeight: 0.72, wheelbase: 2.85, trackWidth: 1.64, mu: 0.75, ax: 4.0, ay: 0 });
      const hardCorner = RR.computeAxleLoadTransfer({ mass: 1950, cgHeight: 0.72, wheelbase: 2.85, trackWidth: 1.64, mu: 0.4, ax: -3.5, ay: 3.5 });
      expect(braking.frontShare).toBeGreaterThan(0.55);
      expect(accel.rearShare).toBeGreaterThan(0.50);
      expect(hardCorner.exceedingGrip).toBe(true);

      const src = fs.readFileSync('stem_lab/stem_tool_roadready.js', 'utf8');
      expect(src).toContain('ACESFilmicToneMapping');
      expect(src).toContain('rrCreatePbrMat');
      expect((src.match(/new T\.MeshLambertMaterial\(/g) || []).length).toBeLessThanOrEqual(1);
      expect(src).toContain('GRIP ');
    });
  });

  // ── 5. Wave Simulator ──
  describe('5. stem_tool_wave.js — 2D FDTD Wave PDE Solver, DPR Hygiene, PBR 3D & Collapsible Groups', () => {
    function loadWave() {
      resetStemLab();
      loadTool('stem_lab/stem_tool_wave.js', 'wave');
      return window.StemLab._wave;
    }

    it('solves 2D FDTD wave PDE stably with Mur ABC, upstream barrier reflection & 1/sqrt(r) spreading', () => {
      const W = loadWave();
      // A. Open tank vs barrier tank: verify genuine upstream barrier reflection!
      const openGrid = W.createFdtdGrid(96, 60, { cfl: 0.48, damping: 0.001 });
      const wallGrid = W.createFdtdGrid(96, 60, { cfl: 0.48, damping: 0.001 });
      const wallX = 36;
      for (let y = 1; y < 59; y++) {
        // Single narrow slit at center y=30
        if (Math.abs(y - 30) > 3) wallGrid.wall[y * 96 + wallX] = 1;
      }
      for (let step = 0; step < 120; step++) {
        const val = Math.sin((step + 1) * 0.28);
        W.stepFdtdGrid(openGrid, [{ kind: 'planeLeft', x: 4, y0: 4, y1: 55, value: val }], 1);
        W.stepFdtdGrid(wallGrid, [{ kind: 'planeLeft', x: 4, y0: 4, y1: 55, value: val }], 1);
      }
      // Measure reflection difference UPSTREAM of the barrier (x=24, y=14)
      let upstreamDiff = 0;
      for (let x = 14; x <= 32; x++) {
        const idx = 14 * 96 + x;
        expect(Number.isFinite(wallGrid.uCurr[idx])).toBe(true);
        upstreamDiff += Math.abs(wallGrid.uCurr[idx] - openGrid.uCurr[idx]);
      }
      expect(upstreamDiff).toBeGreaterThan(1.0);
      // Verify energy diffracts through the slit into the downstream shadow region (x=50, y=22)
      let downstreamEnergy = 0;
      for (let y = 20; y <= 40; y++) downstreamEnergy += Math.abs(wallGrid.uCurr[y * 96 + 48]);
      expect(downstreamEnergy).toBeGreaterThan(0.2);

      // B. Point source exhibits radial spreading decay (near > far)
      const ptGrid = W.createFdtdGrid(96, 60, { cfl: 0.48, damping: 0.0 });
      let peakNear = 0, peakFar = 0;
      for (let step = 0; step < 100; step++) {
        W.stepFdtdGrid(ptGrid, [{ kind: 'point', x: 48, y: 30, softRadius: 2, value: Math.sin((step + 1) * 0.35) }], 1);
        peakNear = Math.max(peakNear, Math.abs(ptGrid.uCurr[30 * 96 + 56])); // r = 8
        peakFar = Math.max(peakFar, Math.abs(ptGrid.uCurr[30 * 96 + 76]));   // r = 28
      }
      expect(peakNear).toBeGreaterThan(peakFar * 1.4);
    });

    it('uses clamped devicePixelRatio, PBR MeshStandardMaterial 3D diorama, and 3 collapsible control groups', () => {
      const src = fs.readFileSync('stem_lab/stem_tool_wave.js', 'utf8');
      expect(src).toContain('waveGetDpr');
      expect(src).toContain('window.devicePixelRatio');
      expect(src).not.toContain('MeshPhongMaterial');
      expect(src).toContain("data-wave-ctrl-group': 'source'");
      expect(src).toContain("data-wave-ctrl-group': 'medium'");
      expect(src).toContain("data-wave-ctrl-group': 'measurement'");
    });
  });

  // ── 6. Plate Tectonics ──
  describe('6. stem_tool_platetectonics.js — PBR Displaced Topography, Thermal Plume & Elastic-Rebound Stick-Slip', () => {
    function loadPT() {
      resetStemLab();
      loadTool('stem_lab/stem_tool_platetectonics.js', 'plateTectonics');
      return window.__plateTectonicsPure;
    }

    it('accumulates elastic-rebound fault stress proportionally to plate velocity until seismic stick-slip rupture', () => {
      const PT = loadPT();
      const fastVel = PT.computePlateVelocity({ slabAgeMa: 160, dipDeg: 70, ridgeHeightKm: 3.5, dragFactor: 0.8 });
      const slowVel = PT.computePlateVelocity({ slabAgeMa: 20, dipDeg: 20, ridgeHeightKm: 1.5, dragFactor: 2.0 });
      expect(fastVel.plateSpeedCmYr).toBeGreaterThan(slowVel.plateSpeedCmYr * 2);

      // Step stress accrual: faster plate builds strictly more stress in the same dt
      const sFast = PT.stepElasticRebound({ stressMPa: 0, slipDeficitM: 0 }, fastVel.plateSpeedCmYr, 10000, 'convergent');
      const sSlow = PT.stepElasticRebound({ stressMPa: 0, slipDeficitM: 0 }, slowVel.plateSpeedCmYr, 10000, 'convergent');
      expect(sFast.stressMPa).toBeGreaterThan(sSlow.stressMPa * 2);

      // Continue accumulating until frictional threshold yields a rupture with energy release
      let st = { stressMPa: 0, slipDeficitM: 0 };
      let ruptureEvent = null;
      for (let i = 0; i < 40; i++) {
        const next = PT.stepElasticRebound(st, fastVel.plateSpeedCmYr, 25000, 'convergent');
        if (next.ruptured) { ruptureEvent = next; break; }
        st = next;
      }
      expect(ruptureEvent).toBeTruthy();
      expect(ruptureEvent.stressDropMPa).toBeGreaterThan(20);
      expect(ruptureEvent.magnitude).toBeGreaterThanOrEqual(5.5);
      expect(ruptureEvent.energyJoules).toBeGreaterThan(1e12);
      expect(ruptureEvent.stressMPa).toBeLessThan(ruptureEvent.thresholdMPa);
    });

    it('upgrades all 3D materials to PBR MeshStandardMaterial with displaced topography, ACESFilmicToneMapping & thermal plume shader', () => {
      const src = fs.readFileSync('stem_lab/stem_tool_platetectonics.js', 'utf8');
      expect(src).not.toContain('MeshLambertMaterial');
      expect(src).toContain('MeshStandardMaterial');
      expect(src).toContain('ACESFilmicToneMapping');
      expect(src).toContain('makeTopoRelief');
      expect(src).toContain('convective-asthenosphere-plume');
      expect(src).toContain('_ptStepElasticRebound');
    });
  });
});
