import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const ROOT = process.cwd();
const readTool = (name) => fs.readFileSync(path.join(ROOT, 'stem_lab', name), 'utf8');

beforeEach(() => {
  resetStemLab();
});

// ═══════════════════════════════════════════════════════════════════════
// 1. WEATHER SYSTEMS (hypsometric pressure, front sync, geostrophic/Ekman, 3D)
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 1 Fix 1: stem_tool_weathersystems.js', () => {
  it('computes exact hypsometric station pressure (~60 hPa drop at 520 m West Ridge)', () => {
    loadTool('stem_lab/stem_tool_weathersystems.js', 'weatherSystems');
    const K = window.WeatherSystemsKernel;
    expect(K).toBeTruthy();

    const p0 = 1013.25;
    const elevM = 520;
    const tempC = 15;
    const pStation = K.stationPressureFromSeaLevel(p0, elevM, tempC);
    const analytical = p0 * Math.exp(-(9.80665 * 0.0289644 * elevM) / (8.31446 * (tempC + 273.15)));
    expect(Math.abs(pStation - analytical)).toBeLessThan(0.15);

    const dropHpa = p0 - pStation;
    expect(dropHpa).toBeGreaterThan(55);
    expect(dropHpa).toBeLessThan(66);

    const westRidge = K.stations.find((s) => s.elevation >= 500);
    expect(westRidge).toBeTruthy();
    const obs = K.stationObservation(K.resolvedState({ scenario: 'coldFront', simHour: 0 }), westRidge);
    expect(obs.seaLevelPressure - obs.pressure).toBeGreaterThan(50);
  });

  it('couples regional frontal timing dynamically to frontSpeed (no hardcoded hour desync)', () => {
    loadTool('stem_lab/stem_tool_weathersystems.js', 'weatherSystems');
    const K = window.WeatherSystemsKernel;
    const slow = K.resolvedState({ scenario: 'coldFront', frontSpeed: 20, simHour: 6 });
    const fast = K.resolvedState({ scenario: 'coldFront', frontSpeed: 60, simHour: 6 });
    const slowArr = K.regionalFrontArrivalHour(slow);
    const fastArr = K.regionalFrontArrivalHour(fast);
    expect(slowArr).toBeGreaterThan(fastArr * 2.5);

    // At hours = 6: fast front has already passed (cooled), slow front has not yet arrived
    const projSlow = K.projectConditions(K.resolvedState({ scenario: 'coldFront', frontSpeed: 15 }), 6);
    const projFast = K.projectConditions(K.resolvedState({ scenario: 'coldFront', frontSpeed: 70 }), 6);
    expect(projFast.temperature).toBeLessThan(projSlow.temperature);
  });

  it('computes physical geostrophic + Ekman surface wind and reverses Coriolis across hemispheres', () => {
    loadTool('stem_lab/stem_tool_weathersystems.js', 'weatherSystems');
    const K = window.WeatherSystemsKernel;
    const fNorth = K.coriolisParameter(45, 'N');
    const fSouth = K.coriolisParameter(45, 'S');
    expect(fNorth).toBeGreaterThan(1.0e-4);
    expect(fNorth).toBeLessThan(1.1e-4);
    expect(fSouth).toBeCloseTo(-fNorth, 8);

    const northW = K.computeGeostrophicEkmanWind({ dPdxHpaPer100km: 3.0, dPdyHpaPer100km: 0, latitudeDeg: 45, hemisphere: 'N', surface: 'land' });
    const southW = K.computeGeostrophicEkmanWind({ dPdxHpaPer100km: 3.0, dPdyHpaPer100km: 0, latitudeDeg: 45, hemisphere: 'S', surface: 'land' });
    expect(northW.geostrophicSpeedKmh).toBeGreaterThan(20);
    expect(northW.surfaceSpeedKmh).toBeLessThan(northW.geostrophicSpeedKmh);
    expect(northW.coriolisF).toBeGreaterThan(0);
    expect(southW.coriolisF).toBeLessThan(0);
    expect(northW.geostrophicDir).not.toBe(southW.geostrophicDir);
    expect(northW.vg).toBeCloseTo(-southW.vg, 1);
  });

  it('uses persistent 3D state sync and continuous heightmap terrain without 4-sided pyramid ridges', () => {
    const src = readTool('stem_tool_weathersystems.js');
    expect(src).toContain('syncWeatherState');
    expect(src).not.toMatch(/ConeGeometry\([^)]*,\s*4\s*\)/);
    expect(src).not.toContain('BoxGeometry(0.18, 0.08, 32)');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 2. ECHOLOCATION (unit wavefront radius, concentric, Doppler, absorption, dt)
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 1 Fix 2: stem_tool_echolocation.js', () => {
  it('enforces 1:1 3D wavefront radius parity, realistic two-way Doppler, ISO-9613 attenuation, and dt-scaled 2D sonar', () => {
    loadTool('stem_lab/stem_tool_echolocation.js', 'echolocation');
    const M = window.__alloEcholocationModel;
    expect(M).toBeTruthy();

    // 1. Unit base sphere radius -> visible world radius === physical collision radius
    expect(M.WAVEFRONT_BASE_RADIUS).toBe(1);
    expect(M.wavefrontRadius3D(1.5, 10)).toBeCloseTo(15, 6);

    // 2. Physical two-way Doppler shift at 5 m/s approach (~+1.36 kHz, NOT +/-14 kHz Mach-0.3 bug)
    const callHz = 46000;
    const fApproach = M.twoWayDopplerWall(callHz, 5, 343);
    const expectedApproach = callHz * ((343 + 5) / (343 - 5));
    expect(fApproach).toBeCloseTo(expectedApproach, 3);
    expect(fApproach - callHz).toBeGreaterThan(1000);
    expect(fApproach - callHz).toBeLessThan(2000);

    const fRecede = M.twoWayDopplerWall(callHz, -5, 343);
    expect(fRecede).toBeLessThan(callHz);

    // 3. Monotonic frequency-dependent ultrasonic air absorption alpha(f)
    const a20 = M.ultrasonicAbsorptionDbPerM(20000, 16, 70);
    const a50 = M.ultrasonicAbsorptionDbPerM(50000, 16, 70);
    const a80 = M.ultrasonicAbsorptionDbPerM(80000, 16, 70);
    expect(a20).toBeGreaterThan(0);
    expect(a50).toBeGreaterThan(a20);
    expect(a80).toBeGreaterThan(a50);
    expect(M.twoWayEchoAttenuation(10, 80000, 16, 70)).toBeLessThan(M.twoWayEchoAttenuation(10, 20000, 16, 70));

    // 4. Frame-rate-independent 2D sonar velocity
    const r60 = M.stepPulseRadius2D(0, 1 / 60);
    const r120Twice = M.stepPulseRadius2D(M.stepPulseRadius2D(0, 1 / 120), 1 / 120);
    expect(r60).toBeCloseTo(5, 5);
    expect(r120Twice).toBeCloseTo(r60, 5);
  });

  it('removes forward wavefront translation, uses Raycaster occlusion, sculpted limestone, and ResizeObserver', () => {
    const src = readTool('stem_tool_echolocation.js');
    expect(src).toContain('new THREE.SphereGeometry(WAVEFRONT_BASE_RADIUS, 28, 20)');
    expect(src).not.toContain('addScaledVector(p._dir, 3 * dt)');
    expect(src).toContain('THREE.Raycaster');
    expect(src).toContain('ResizeObserver');
    expect(src).toContain('sculptLimestoneBox');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 3. BAKING SCIENCE (stoichiometry, densities, Maillard, 1D radial bake)
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 1 Fix 3: stem_tool_bakingscience.js', () => {
  it('computes accurate 1:1 molar leavening stoichiometry, limiting reagent, and two-stage baking powder', () => {
    loadTool('stem_lab/stem_tool_bakingscience.js', 'bakingScience');
    const E = window.BakingSciencePure;
    expect(E).toBeTruthy();

    // No impossible 2x CO2 formula
    const bp = E.computeLeavening('none', 'baking_powder', 50);
    expect(bp.reactionFormula).not.toContain('2× CO');
    expect(bp.reactionFormula).not.toContain('2\u00d7 CO');
    expect(bp.stage1Fraction).toBeCloseTo(0.35, 2);
    expect(bp.stage2Fraction).toBeCloseTo(0.65, 2);
    expect(bp.stage2OvenCo2Ml).toBeGreaterThan(bp.stage1RoomCo2Ml);

    // Baking soda with no acid -> zero CO2, unreacted residual soda flavor warning
    const sodaNoAcid = E.computeLeavening('none', 'baking_soda', 60);
    expect(sodaNoAcid.molesNaHCO3).toBeGreaterThan(0);
    expect(sodaNoAcid.molesCO2).toBe(0);
    expect(sodaNoAcid.residualSodaMoles).toBeCloseTo(sodaNoAcid.molesNaHCO3, 4);
    expect(sodaNoAcid.residualSodaFlavor).toBe(true);

    // Baking soda + buttermilk -> limiting reagent obeys 1:1 molar stoichiometry
    const sodaAcid = E.computeLeavening('buttermilk', 'baking_soda', 50);
    expect(sodaAcid.molesCO2).toBeGreaterThan(0);
    expect(sodaAcid.molesCO2).toBeLessThanOrEqual(sodaAcid.molesNaHCO3 + 1e-6);
    expect(sodaAcid.molesCO2).toBeLessThanOrEqual(sodaAcid.molesAcid + 1e-6);
  });

  it('uses per-ingredient cup densities instead of universal 150 g/cup', () => {
    loadTool('stem_lab/stem_tool_bakingscience.js', 'bakingScience');
    const E = window.BakingSciencePure;
    expect(E.densityGramsPerCup('All-purpose flour', 'flour')).toBe(120);
    expect(E.densityGramsPerCup('Bread flour', 'flour')).toBe(127);
    expect(E.densityGramsPerCup('Whole milk', 'liquid')).toBe(237);
    expect(E.densityGramsPerCup('Unsalted butter', 'fat')).toBe(227);
    expect(E.densityGramsPerCup('White sugar', 'sugar')).toBe(200);
    expect(E.densityGramsPerCup('Brown sugar', 'sugar')).toBe(220);
    expect(E.densityGramsPerCup('Salt', 'other')).toBe(288);
    expect(E.densityGramsPerCup('Cocoa powder', 'other')).toBe(85);
    expect(E.densityGramsPerCup('Honey', 'sugar')).toBe(340);

    const scaled = E.scaleBakersFormula('bread', 1, { unit: 'cups' });
    const flourIng = scaled.ingredients.find((i) => i.role === 'flour');
    const liqIng = scaled.ingredients.find((i) => i.role === 'liquid');
    expect(flourIng.gramsPerCup).not.toBe(liqIng.gramsPerCup);
  });

  it('couples Maillard browning to reducing sugars & wet-surface evaporative pinning near 212 F', () => {
    loadTool('stem_lab/stem_tool_bakingscience.js', 'bakingScience');
    const E = window.BakingSciencePure;
    const dryBread = E.computeBrowningBalance('bread', 350, 8, true);
    const wetBread = E.computeBrowningBalance('bread', 350, 8, false);
    expect(dryBread.reducingSugar).toBeGreaterThan(0);
    expect(wetBread.effectiveSurfaceTempF).toBeLessThan(dryBread.effectiveSurfaceTempF);
    expect(wetBread.maillardRate).toBeLessThan(dryBread.maillardRate);
    expect(wetBread.totalBrown).toBeLessThan(dryBread.totalBrown);

    // Pure sugar has zero protein -> zero Maillard, nonzero caramelization at 360 F
    const pureSugar = E.computeBrowningBalance('sugar', 360, 10, true);
    expect(pureSugar.maillardRate).toBe(0);
    expect(pureSugar.caramelRate).toBeGreaterThan(0);

    const src = readTool('stem_tool_bakingscience.js');
    expect(src).not.toContain('if (!isDry && temp < 250)');
  });

  it('runs a 1D radial crust-vs-crumb bake model pinning crumb <=212 F while crust browns >300 F', () => {
    loadTool('stem_lab/stem_tool_bakingscience.js', 'bakingScience');
    const E = window.BakingSciencePure;
    const bake = E.simulateRadialBake(375, 35);
    expect(bake.points.length).toBeGreaterThan(10);
    expect(bake.finalCrumbF).toBeGreaterThanOrEqual(185);
    expect(bake.finalCrumbF).toBeLessThanOrEqual(213);
    expect(bake.finalCrustF).toBeGreaterThanOrEqual(300);
    expect(bake.finalCrustF).toBeLessThanOrEqual(375);
    expect(bake.finalBrowningPct).toBeGreaterThan(0);
    expect(bake.crumbPinnedAtBoiling).toBe(true);
    expect(bake.crustReachedMaillard).toBe(true);

    const ov = E.ovenEventsAtTemp(375);
    expect(ov.radialBake).toBeTruthy();
    expect(ov.radialBake.finalCrustF).toBeGreaterThan(ov.radialBake.finalCrumbF + 80);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 4. EPIDEMIC LAB (RK4 SIR/SEIR conservation & accuracy, exp recovery, particle cal)
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 1 Fix 4: stem_tool_epidemic.js', () => {
  it('conserves S+I+R and matches analytical Measles (R0=15) peak via RK4 without Euler overshoot', () => {
    loadTool('stem_lab/stem_tool_epidemic.js', 'epidemicSim');
    const C = window.__EpidemicCore;
    expect(C).toBeTruthy();

    const r0 = 15;
    const i0Frac = 0.001; // 0.1%
    const s0Frac = 1 - i0Frac;
    const sir = C.solveSIR({ r0, vaccRate: 0, infectPeriod: 7, simDays: 120, initialInfectedPct: 0.1 });
    for (const row of sir) {
      expect(row.S + row.I + row.R).toBeCloseTo(100, 6);
      expect(row.S).toBeGreaterThanOrEqual(0);
      expect(row.I).toBeGreaterThanOrEqual(0);
      expect(row.R).toBeGreaterThanOrEqual(0);
    }

    // Exact SIR phase-plane invariant peak: I_max = 1 - (1/R0)*(1 + ln(R0 * S0))
    const exactPeakPct = (1 - (1 + Math.log(r0 * s0Frac)) / r0) * 100;
    const rk4PeakPct = Math.max(...sir.map((r) => r.I));
    expect(Math.abs(rk4PeakPct - exactPeakPct)).toBeLessThan(0.6);

    // SEIR conservation with R0 = 15
    const seir = C.solveSEIR({ r0: 15, vaccRate: 0, infectPeriod: 7, latentPeriod: 5, simDays: 150, initialInfectedPct: 0.1 });
    for (const row of seir) {
      expect(row.S + row.E + row.I + row.R).toBeCloseTo(100, 6);
    }
  });

  it('supports waning immunity, leaky vaccine efficacy, ICU capacity, exact exp recovery, and R0-calibrated particles', () => {
    loadTool('stem_lab/stem_tool_epidemic.js', 'epidemicSim');
    const C = window.__EpidemicCore;

    // Waning immunity sustains endemic infection instead of decaying to 0
    const noWane = C.solveSIR({ r0: 4, vaccRate: 0, infectPeriod: 7, simDays: 300, initialInfectedPct: 0.5 });
    const waning = C.solveSIR({ r0: 4, vaccRate: 0, infectPeriod: 7, simDays: 300, initialInfectedPct: 0.5, immunityDays: 90 });
    expect(waning[300].I).toBeGreaterThan(noWane[300].I + 1);

    // Leaky vaccine (VE = 0.6) gives higher peak than sterilizing vaccine (VE = 1.0)
    const perfectVax = C.solveSIR({ r0: 4, vaccRate: 60, vaccineEfficacy: 1.0, infectPeriod: 7, simDays: 150 });
    const leakyVax = C.solveSIR({ r0: 4, vaccRate: 60, vaccineEfficacy: 0.6, infectPeriod: 7, simDays: 150 });
    expect(Math.max(...leakyVax.map((r) => r.I))).toBeGreaterThan(Math.max(...perfectVax.map((r) => r.I)));

    // Hospital / ICU load telemetry
    expect(noWane.some((r) => r.icuOverCapacity === true && r.icuLoadPct > 100)).toBe(true);

    // Exact exponential step recovery probability 1 - exp(-1 / infectPeriod)
    expect(C.exactStepProbability(1 / 7, 1)).toBeCloseTo(1 - Math.exp(-1 / 7), 10);
    expect(C.exactStepProbability(1 / 7, 1)).toBeLessThan(1 / 7);

    // Particle transmission calibration scales cleanly with R0
    const pLow = C.calibrateParticlePInf(1.5, 7, 120, 14, 520, 260);
    const pHigh = C.calibrateParticlePInf(6.0, 7, 120, 14, 520, 260);
    expect(pLow).toBeGreaterThan(0);
    expect(pHigh).toBeGreaterThan(pLow);
    expect(pHigh).toBeLessThanOrEqual(0.95);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 5. MICROBIOLOGY (Hill/Emax PD, Kirby-Bauer spatial, fitness cost, Monod 4-phase, Abbe NA)
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 1 Fix 5: stem_tool_microbiology.js', () => {
  it('replaces flat dose=33.3 plateau with sigmoidal Hill/Emax pharmacodynamics and Kirby-Bauer spatial diffusion', () => {
    loadTool('stem_lab/stem_tool_microbiology.js', 'microbiology');
    const M = window.__MicrobiologyCore;
    expect(M).toBeTruthy();

    // Hill half-maximal identity: k(MIC) === 0.5 * Emax
    expect(M.hillKillProbability(25, 25, 2.6, 0.98)).toBeCloseTo(0.49, 6);

    // Strictly sigmoidal — no plateau at dose = 33.3
    const p34 = M.getResistanceKillProbabilities(34);
    const p60 = M.getResistanceKillProbabilities(60);
    const p85 = M.getResistanceKillProbabilities(85);
    const p100 = M.getResistanceKillProbabilities(100);
    expect(p60.resistant).toBeGreaterThan(p34.resistant * 2);
    expect(p85.resistant).toBeGreaterThan(p60.resistant);
    expect(p100).toEqual({ sensitive: 1, resistant: 0.05 });

    // Kirby-Bauer radial disk diffusion concentration & spatial kill gradient
    const cCenter = M.kirbyBauerConcentration(60, 0);
    const cMid = M.kirbyBauerConcentration(60, 45);
    const cRim = M.kirbyBauerConcentration(60, 90);
    expect(cCenter).toBeGreaterThan(cMid);
    expect(cMid).toBeGreaterThan(cRim);
    expect(cRim).toBeGreaterThan(0);

    const kCenter = M.getSpatialKillProbabilities(60, 0);
    const kRim = M.getSpatialKillProbabilities(60, 90);
    expect(kCenter.sensitive).toBeGreaterThan(kRim.sensitive);
    expect(kCenter.sensitive).toBeGreaterThan(kCenter.resistant);
  });

  it('models resistance fitness cost at dose=0 and neighbor-contact conjugation (HGT)', () => {
    loadTool('stem_lab/stem_tool_microbiology.js', 'microbiology');
    const M = window.__MicrobiologyCore;

    // Fitness cost at dose=0: with 20 alive sensitive + 20 alive resistant + 40 open slots,
    // using a deterministic mid-range RNG (0.22 sits between divRes=0.16 and divSens=0.30),
    // sensitive cells reproduce while resistant cells do not.
    const pop = [];
    for (let i = 0; i < 80; i++) {
      pop.push({
        x: 100 + (i % 10) * 5,
        y: 100 + Math.floor(i / 10) * 5,
        resistant: i >= 20 && i < 40,
        alive: i < 40,
        jitter: 1
      });
    }
    const stepped = M.stepResistanceCulture(pop, 0, {
      random: () => 0.22,
      allowMutation: false,
      allowConjugation: false
    });
    const sensAfter = stepped.bact.filter((b) => b.alive && !b.resistant).length;
    const resAfter = stepped.bact.filter((b) => b.alive && b.resistant).length;
    expect(sensAfter).toBeGreaterThan(20);
    expect(resAfter).toBe(20);

    // Neighbor-contact plasmid conjugation (HGT) when adjacent cells touch and rng < 0.045
    const hgtPop = [
      { x: 100, y: 100, resistant: true, alive: true, jitter: 1 },
      { x: 108, y: 100, resistant: false, alive: true, jitter: 1 }
    ];
    const hgtStep = M.stepResistanceCulture(hgtPop, 0, {
      random: () => 0.01,
      allowMutation: false,
      allowConjugation: true
    });
    expect(hgtStep.conjugations).toBe(1);
    expect(hgtStep.bact.filter((b) => b.resistant).length).toBe(2);
  });

  it('models 4-phase Monod substrate-limited ODE (Lag->Log->Stationary->Death) with fermentation pH drop & Abbe NA optics', () => {
    loadTool('stem_lab/stem_tool_microbiology.js', 'microbiology');
    const M = window.__MicrobiologyCore;

    const lacto = M.growth.simulateMonod4Phase({ profile: 'lactobacillus', tempC: 37, pH: 6.2, oxygen: 20 }, { hours: 72 });
    const phases = new Set(lacto.points.map((p) => p.phase));
    expect(phases.has('lag')).toBe(true);
    expect(phases.has('log')).toBe(true);
    expect(phases.has('death')).toBe(true);
    expect(lacto.peakPopulation).toBeGreaterThan(lacto.finalPopulation);
    expect(lacto.finalSubstrate).toBeLessThan(15);
    expect(lacto.phDrop).toBeGreaterThan(0.5);
    expect(lacto.finalPH).toBeLessThan(6.2);

    // Abbe diffraction limit: d = lambda / (2 * NA)
    const oil1000 = M.optics.computeAbbeResolution('brightfield', 1000);
    const high400 = M.optics.computeAbbeResolution('brightfield', 400);
    const gfp1000 = M.optics.computeAbbeResolution('gfp', 1000);
    expect(oil1000.resolutionUm).toBeCloseTo(0.55 / (2 * 1.25), 5);
    expect(high400.resolutionUm).toBeCloseTo(0.55 / (2 * 0.65), 5);
    expect(oil1000.resolutionUm).toBeLessThan(high400.resolutionUm);
    expect(gfp1000.resolutionUm).toBeLessThan(oil1000.resolutionUm);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 6. BEHAVIOR LAB (newWeights hoisting fix, Fleshler-Hoffman & FI clamp, sandbox schedules, native theme)
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 1 Fix 6: stem_tool_behaviorlab.js', () => {
  it('fixes the var newWeights hoisting overwrite in advanceTick so proximity shaping persists', () => {
    const src = readTool('stem_tool_behaviorlab.js');
    const start = src.indexOf('function advanceTick()');
    const end = src.indexOf('function drawChamber(', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const body = src.slice(start, end);

    const decls = body.match(/\bvar\s+newWeights\s*=/g) || [];
    expect(decls).toHaveLength(1);
    const declIdx = body.indexOf('var newWeights = Object.assign({}, blWeights)');
    const shapingIdx = body.indexOf('if (blProxRelevant && proxDelta > 5)');
    const extinctionIdx = body.indexOf('Natural extinction drift');
    expect(declIdx).toBeGreaterThan(-1);
    expect(declIdx).toBeLessThan(shapingIdx);
    expect(shapingIdx).toBeLessThan(extinctionIdx);
    expect(body).not.toContain('var w2 = Object.assign({}, newWeights)');
  });

  it('uses Fleshler-Hoffman constant-probability progression for VR/VI and clamps FI probability <= 0.98', () => {
    const src = readTool('stem_tool_behaviorlab.js');
    const start = src.indexOf('function blScheduleRecord(');
    const end = src.indexOf('function blScheduleBlocks(', start);
    const fnSrc = src.slice(start, end);

    expect(fnSrc).toContain('buildFleshlerHoffman');
    expect(fnSrc).toContain('Math.min(0.98');
    expect(fnSrc).not.toContain('1.15 * frac * frac * frac');

    // Verify Fleshler-Hoffman mathematical mean matches requested mean
    const m = fnSrc.match(/function buildFleshlerHoffman[\s\S]*?\n            \}/);
    expect(m).toBeTruthy();
    // eslint-disable-next-line no-new-func
    const fh = new Function(m[0] + '\nreturn buildFleshlerHoffman;')();
    const vals = fh(10, 12);
    expect(vals).toHaveLength(12);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    expect(mean).toBeGreaterThan(8.5);
    expect(mean).toBeLessThan(11.5);
    expect(vals[vals.length - 1]).toBeGreaterThan(vals[0] * 5);
  });

  it('registers themeMode native, exposes live Sandbox schedule controls (CRF/FR/VR/FI/VI/EXT), ResizeObserver, and scrolling history', () => {
    const tool = loadTool('stem_lab/stem_tool_behaviorlab.js', 'behaviorLab');
    expect(tool.themeMode).toBe('native');

    const html = renderTool('behaviorLab', { blLevel: 6, blPhase: 'running', blSandboxSchedule: 'VR', blSandboxParam: 5 });
    expect(html).toContain('Schedules of Reinforcement');
    expect(html).toContain('CRF');
    expect(html).toContain('VR-5');
    expect(html).toContain('EXT (Extinction)');

    const src = readTool('stem_tool_behaviorlab.js');
    expect(src).toContain('ResizeObserver');
    expect(src).toContain('2000');
    expect(src).toContain('data-cum-scroll');
  });
});
