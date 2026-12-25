import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const ROOT = process.cwd();
const readTool = (name) => fs.readFileSync(path.join(ROOT, 'stem_lab', name), 'utf8');

beforeEach(() => {
  resetStemLab();
});

// ═══════════════════════════════════════════════════════════════════════
// 1. DNA LAB — frame-1/2 ORF scanning, 3D purine/pyrimidine + H-bonds,
//    2D hydrophobic folding + exact MW, Leading/Lagging Okazaki toggle
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 1: stem_tool_dna.js', () => {
  it('scans nucleotide-by-nucleotide in pureTranslateMRNA to catch frame-1 and frame-2 ORFs', () => {
    loadTool('stem_lab/stem_tool_dna.js', 'dnaLab');
    const P = window.__DnaLabPure;
    expect(P).toBeTruthy();

    // Frame 0 (offset 0)
    const f0 = P.translateMRNA('AUGCGUACCUGA');
    expect(f0.map((r) => r.aa)).toEqual(['Met', 'Arg', 'Thr']);
    expect(f0.startPos).toBe(0);
    expect(f0.frame).toBe(1);
    expect(f0.stop).toEqual({ codon: 'UGA', pos: 9 });

    // Frame +2 (offset 1 — previously skipped completely by i += 3!)
    const f1 = P.translateMRNA('GAUGAAAUAA');
    expect(f1.map((r) => r.aa)).toEqual(['Met', 'Lys']);
    expect(f1.startPos).toBe(1);
    expect(f1.frame).toBe(2);
    expect(f1.stop).toEqual({ codon: 'UAA', pos: 7 });

    // Frame +3 (offset 2 — previously skipped completely by i += 3!)
    const f2 = P.translateMRNA('GCAUGGGCUAG');
    expect(f2.map((r) => r.aa)).toEqual(['Met', 'Gly']);
    expect(f2.startPos).toBe(2);
    expect(f2.frame).toBe(3);
    expect(f2.stop).toEqual({ codon: 'UAG', pos: 8 });

    // No AUG -> empty
    expect(P.translateMRNA('CCCGGGAAA')).toEqual([]);
  });

  it('distinguishes purine/pyrimidine rings and 2 vs 3 hydrogen bonds in model & 3D DnaGL', () => {
    loadTool('stem_lab/stem_tool_dna.js', 'dnaLab');
    const P = window.__DnaLabPure;
    expect(P.baseRingClass('A')).toBe('purine');
    expect(P.baseRingClass('G')).toBe('purine');
    expect(P.baseRingClass('T')).toBe('pyrimidine');
    expect(P.baseRingClass('C')).toBe('pyrimidine');
    expect(P.baseRingClass('U')).toBe('pyrimidine');
    expect(P.hydrogenBondCount('A', 'T')).toBe(2);
    expect(P.hydrogenBondCount('A', 'U')).toBe(2);
    expect(P.hydrogenBondCount('G', 'C')).toBe(3);

    const src = readTool('stem_tool_dna.js');
    expect(src).toContain("purineMesh.name = 'purine-double-rings'");
    expect(src).toContain("pyrMesh.name = 'pyrimidine-single-rings'");
    expect(src).toContain("hbMesh.name = 'hydrogen-bonds'");
  });

  it('renders exact protein MW, 2D hydrophobic-core fold preview, and Okazaki replication toggle', () => {
    loadTool('stem_lab/stem_tool_dna.js', 'dnaLab');
    const P = window.__DnaLabPure;

    // Exact residue MW (Gly-Trp vs Met-Arg-Thr — differs significantly from crude len * 110!)
    const glyHeavy = P.computeProteinMW([{ aa: 'Gly' }, { aa: 'Gly' }, { aa: 'Gly' }]);
    const trpHeavy = P.computeProteinMW([{ aa: 'Trp' }, { aa: 'Trp' }, { aa: 'Trp' }]);
    expect(glyHeavy.daltons).toBeCloseTo(18.015 + 3 * 57.05, 1);
    expect(trpHeavy.daltons).toBeCloseTo(18.015 + 3 * 186.21, 1);
    expect(trpHeavy.daltons).toBeGreaterThan(glyHeavy.daltons * 2.5);

    // 2D hydrophobic-core folding: nonpolar residues pull closer to core than charged residues
    const fold = P.computeProteinFold2D([
      { aa: 'Met' }, { aa: 'Val' }, { aa: 'Leu' }, { aa: 'Ile' }, { aa: 'Phe' },
      { aa: 'Arg' }, { aa: 'Lys' }, { aa: 'Asp' }, { aa: 'Glu' }, { aa: 'Ser' }
    ]);
    const avgHydro = fold.nodes.filter((n) => n.type === 'nonpolar').reduce((s, n) => s + n.rFromCore, 0) / 5;
    const avgCharged = fold.nodes.filter((n) => n.type === 'positive' || n.type === 'negative').reduce((s, n) => s + n.rFromCore, 0) / 4;
    expect(avgHydro).toBeLessThan(avgCharged);

    const protHtml = renderTool('dnaLab', { dnaLab: { tab: 'protein', dnaSequence: 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC' } });
    expect(protHtml).toContain('data-dna-protein-fold="true"');
    expect(protHtml).toContain('Exact MW:');
    expect(protHtml).not.toContain('Estimated MW: ~');

    const replHtml = renderTool('dnaLab', { dnaLab: { tab: 'replicate', replForkMode: 'okazaki', replStep: 8 } });
    expect(replHtml).toContain('dna-repl-mode-okazaki');
    expect(replHtml).toContain('data-dna-okazaki-panel="true"');
    expect(replHtml).toContain('Okazaki fragment');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 2. DECOMPOSER — bimodal mesophilic+thermophilic Q10 + WFPS moisture
//    + dynamic C:N/moisture-coupled 30-day compost thermal ODE
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 2: stem_tool_decomposer.js', () => {
  it('replaces step cliff with bimodal mesophilic/thermophilic Q10 and bell-shaped WFPS moisture', () => {
    loadTool('stem_lab/stem_tool_decomposer.js', 'decomposer');
    const D = window.DecomposerPure;
    expect(D).toBeTruthy();

    // Hot composting (58°C, 55% moisture, 85% O2) MUST thrive ('fast'), NOT collapse to 0.2x!
    const thermo = D.computeDecompositionRate({ tempC: 58, humidity: 55, oxygen: 85 });
    const meso = D.computeDecompositionRate({ tempC: 32, humidity: 55, oxygen: 85 });
    const cool = D.computeDecompositionRate({ tempC: 12, humidity: 55, oxygen: 85 });
    const frozen = D.computeDecompositionRate({ tempC: 0, humidity: 55, oxygen: 85 });
    const cooked = D.computeDecompositionRate({ tempC: 75, humidity: 55, oxygen: 85 });

    expect(thermo.category).toBe('fast');
    expect(thermo.rate).toBeGreaterThan(0.8);
    expect(meso.category).toBe('fast');
    expect(meso.rate).toBeGreaterThan(cool.rate * 2.5);
    expect(frozen.category).toBe('stopped');
    expect(cooked.rate).toBeLessThan(0.15);

    // WFPS moisture response: peaks near 55%, drops cleanly when waterlogged (95-100%)
    const optMoist = D.computeDecompositionRate({ tempC: 58, humidity: 55, oxygen: 85 });
    const logged = D.computeDecompositionRate({ tempC: 58, humidity: 95, oxygen: 85 });
    const flooded = D.computeDecompositionRate({ tempC: 58, humidity: 100, oxygen: 85 });
    expect(optMoist.rate).toBeGreaterThan(logged.rate * 3);
    expect(flooded.rate).toBeLessThan(logged.rate);
    expect(flooded.effectiveO2).toBeLessThan(20);
  });

  it('produces dynamic C:N and moisture-coupled compost curves rather than a fixed 11-point shape', () => {
    loadTool('stem_lab/stem_tool_decomposer.js', 'decomposer');
    const D = window.DecomposerPure;
    const ideal = D.computeCompostKinetics({ browns: 62, greens: 38, moisture: 55, aeration: 85 });
    const highCarbon = D.computeCompostKinetics({ browns: 95, greens: 5, moisture: 55, aeration: 85 });
    const waterlogged = D.computeCompostKinetics({ browns: 62, greens: 38, moisture: 95, aeration: 85 });

    expect(ideal.peakTempF).toBeGreaterThanOrEqual(131);
    expect(ideal.pathogenKillReached).toBe(true);
    expect(ideal.peakTempF).toBeGreaterThan(highCarbon.peakTempF + 20);
    expect(ideal.peakTempF).toBeGreaterThan(waterlogged.peakTempF + 20);
    // Curve shapes are NOT constant multiples of each other
    const normIdeal = ideal.curve.map((pt) => (pt.tempF - 60) / Math.max(1, ideal.peakTempF - 60));
    const normCarbon = highCarbon.curve.map((pt) => (pt.tempF - 60) / Math.max(1, highCarbon.peakTempF - 60));
    const maxDiff = Math.max(...normIdeal.map((v, idx) => Math.abs(v - normCarbon[idx])));
    expect(maxDiff).toBeGreaterThan(0.05);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 3. ECONOMICS LAB — true Ezekiel cobweb, Debt-to-GDP stock & drag,
//    clamped DPR + ResizeObserver + __alloGraphAccess
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 3: stem_tool_economicslab.js', () => {
  it('computes true Ezekiel cobweb dynamics (convergent, oscillating, divergent)', () => {
    const tool = loadTool('stem_lab/stem_tool_economicslab.js', 'economicsLab');
    const E = tool._engine;
    expect(E).toBeTruthy();

    // Convergent: |md / ms| = 0.5 < 1
    const conv = E.ezekielCobweb({ demInt: 90, demSlope: 0.5, supInt: 10, supSlope: 1.0, startQ: 30, cycles: 5 });
    expect(conv.regime).toBe('convergent');
    const convSupplyQs = conv.points.filter((p) => p.on === 'supply').map((p) => Math.abs(p.q - conv.eqQ));
    expect(convSupplyQs[convSupplyQs.length - 1]).toBeLessThan(convSupplyQs[0] * 0.25);

    // Stable cycle: |md / ms| = 1.0
    const osc = E.ezekielCobweb({ demInt: 90, demSlope: 0.8, supInt: 10, supSlope: 0.8, startQ: 35, cycles: 4 });
    expect(osc.regime).toBe('oscillating');
    const oscSupplyQs = osc.points.filter((p) => p.on === 'supply').map((p) => Math.abs(p.q - osc.eqQ));
    expect(oscSupplyQs[2]).toBeCloseTo(oscSupplyQs[0], 6);

    // Divergent: |md / ms| = 1.5 > 1
    const div = E.ezekielCobweb({ demInt: 90, demSlope: 1.2, supInt: 10, supSlope: 0.8, startQ: 45, cycles: 4 });
    expect(div.regime).toBe('divergent');
    const divSupplyQs = div.points.filter((p) => p.on === 'supply').map((p) => Math.abs(p.q - div.eqQ));
    expect(divSupplyQs[divSupplyQs.length - 1]).toBeGreaterThan(divSupplyQs[0] * 1.5);
  });

  it('tracks Debt-to-GDP stock accumulation and debt-service drag', () => {
    const tool = loadTool('stem_lab/stem_tool_economicslab.js', 'economicsLab');
    const E = tool._engine;
    const defStep = E.stepMacroDebt(60, { gdp: 2, inflation: 2, nominalRate: 5, spend: 3, tax: -3 });
    expect(defStep.nextDebt).toBeGreaterThan(66);
    expect(defStep.debtDrag).toBe(0);

    const highDebt = E.stepMacroDebt(130, { gdp: 1.5, inflation: 2, nominalRate: 6, spend: 3, tax: -2 });
    expect(highDebt.debtServicePct).toBeGreaterThan(7);
    expect(highDebt.riskSpread).toBeGreaterThan(1);
    expect(highDebt.debtDrag).toBeGreaterThan(0.5);

    const src = readTool('stem_tool_economicslab.js');
    expect(src).toContain('devicePixelRatio');
    expect(src).toContain('ResizeObserver');
    expect(src).toContain('__alloGraphAccess');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 4. ATC TOWER — 2D wind triangle, bank-limited turns, per-class perf,
//    directional FAA wake sep, active wxCells storm alerts, RO + drag
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 4: stem_tool_atctower.js', () => {
  const src = readTool('stem_tool_atctower.js');
  const modelSource = src.slice(src.indexOf('  var toRad ='), src.indexOf('  // ── AIRPORT CONFIGURATIONS ──'));
  const atc = new Function(
    modelSource +
    '\nreturn { advanceAircraft, aircraftSeparation, atcWindTriangle, atcBankLimitedTurnRate, ATC_CLASS_PERF, atcWeatherCellsWorld, atcCheckStormPenetration };'
  )();

  it('applies a true 2D wind triangle (groundspeed change + crosswind crab/drift)', () => {
    // Flying North (hdg 0) at 120 kt into 30 kt headwind from North (dir 0) -> GS = 90 kt
    const head = atc.atcWindTriangle(120, 0, { dir: 0, speed: 30 });
    expect(head.groundSpeed).toBeCloseTo(90, 5);
    expect(head.groundTrack).toBeCloseTo(0, 5);

    // Flying North (hdg 0) with 30 kt crosswind from West (dir 270 -> blows East) -> drifts East
    const cross = atc.atcWindTriangle(120, 0, { dir: 270, speed: 30 });
    expect(cross.groundSpeed).toBeCloseTo(Math.hypot(120, 30), 4);
    expect(cross.groundTrack).toBeGreaterThan(10);
    expect(Math.abs(cross.crabAngle)).toBeGreaterThan(10);

    // Live advanceAircraft shifts lateral position under crosswind
    const ac = { x: 200, y: 200, heading: 0, speed: 120, altitude: 5000, fuel: 100, type: { cat: 'Medium', speed: 120 }, state: 'inbound', targetHeading: null, targetSpeed: null, targetAltitude: null };
    atc.advanceAircraft(ac, 0.5, false, { dir: 270, speed: 30 });
    expect(ac.x).toBeGreaterThan(201); // drifted East (+X)
    expect(ac.groundSpeed).toBeCloseTo(Math.hypot(120, 30), 3);
  });

  it('enforces bank-limited turn rates and per-aircraft-class performance envelopes', () => {
    // At 250 kt and 25 deg bank cap -> ~2.04 deg/s (NOT 6 deg/s = 53.9 deg bank!)
    const omega250 = atc.atcBankLimitedTurnRate(250, 25, 6);
    expect(omega250).toBeGreaterThan(1.9);
    expect(omega250).toBeLessThan(2.2);

    // Fuel burn & climb differ between Light (C172) and Super (A388)
    const light = { x: 200, y: 200, heading: 90, speed: 90, altitude: 3000, fuel: 100, type: { cat: 'Light', speed: 90 }, state: 'inbound', targetAltitude: 6000 };
    const sup = { x: 200, y: 200, heading: 90, speed: 140, altitude: 3000, fuel: 100, type: { cat: 'Super', speed: 140 }, state: 'inbound', targetAltitude: 6000 };
    atc.advanceAircraft(light, 0.5, false);
    atc.advanceAircraft(sup, 0.5, false);
    expect(sup.fuel).toBeLessThan(light.fuel); // Super burns faster
    expect(sup.altitude).toBeGreaterThan(light.altitude); // Super climbs faster than C172
  });

  it('applies asymmetric directional FAA wake separation and active wxCells storm detection', () => {
    const heavyLead = { x: 200, y: 200, heading: 270, altitude: 5000, type: { cat: 'Heavy' } };
    const medBehind = { x: 213.5, y: 200, heading: 270, altitude: 5000, type: { cat: 'Medium' } }; // 4.5 NM BEHIND Heavy
    const medAhead = { x: 186.5, y: 200, heading: 270, altitude: 5000, type: { cat: 'Medium' } }; // 4.5 NM AHEAD of Heavy
    expect(atc.aircraftSeparation(heavyLead, medBehind)).toMatchObject({ min: 5, conflict: true });
    expect(atc.aircraftSeparation(heavyLead, medAhead)).toMatchObject({ min: 3, conflict: false });

    const superLead = { x: 200, y: 200, heading: 90, altitude: 5000, type: { cat: 'Super' } };
    const lightBehind = { x: 179, y: 200, heading: 90, altitude: 5000, type: { cat: 'Light' } }; // 7 NM behind Super (< 8 NM!)
    expect(atc.aircraftSeparation(superLead, lightBehind)).toMatchObject({ min: 8, conflict: true });

    // Active wxCells storm penetration detection
    const cells = atc.atcWeatherCellsWorld(0, { dir: 270, speed: 15 }, true);
    expect(cells.length).toBeGreaterThanOrEqual(3);
    const inside = { x: cells[0].x, y: cells[0].y, altitude: 5000, state: 'inbound' };
    const clear = { x: 200, y: 200, altitude: 5000, state: 'inbound' };
    expect(atc.atcCheckStormPenetration(inside, 0, { dir: 270, speed: 15 }, true)).toBeTruthy();
    expect(atc.atcCheckStormPenetration(clear, 0, { dir: 270, speed: 15 }, true)).toBeNull();

    // ResizeObserver & click-drag heading vectoring wired
    expect(src).toContain('ResizeObserver');
    expect(src).toContain('dragVector');
    expect(src).toContain('onMouseDown');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 5. SEMICONDUCTOR — Vbi(T, NA, ND) + unified Shockley+Rs (no null),
//    single-diode solar solver, MOSFET lambda + subthreshold, PBR 3D
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 5: stem_tool_semiconductor.js', () => {
  it('computes Vbi(T, NA, ND) and finite unified Shockley+Rs current across all voltages', () => {
    loadTool('stem_lab/stem_tool_semiconductor.js', 'semiconductor');
    const C = window.__SemiconductorCore;

    // No more null currentA at V >= 0.65 V!
    for (const v of [0.65, 0.7, 1.0, 2.0, 3.0]) {
      const pn = C.junction(v);
      expect(pn.currentA).not.toBeNull();
      expect(Number.isFinite(pn.currentA)).toBe(true);
      expect(pn.currentA).toBeGreaterThan(0);
    }
    expect(C.junction(2.0).currentA).toBeGreaterThan(C.junction(0.8).currentA);

    // Vbi responds physically to doping (higher NA/ND -> higher Vbi) and temperature (higher T -> lower Vbi)
    const lowDope = C.junction(0, { NA: 1e15, ND: 1e15, temperature: 300 });
    const highDope = C.junction(0, { NA: 1e18, ND: 1e18, temperature: 300 });
    const hot = C.junction(0, { NA: 1e17, ND: 1e17, temperature: 400 });
    const cool = C.junction(0, { NA: 1e17, ND: 1e17, temperature: 250 });
    expect(highDope.vbi).toBeGreaterThan(lowDope.vbi + 0.25);
    expect(hot.vbi).toBeLessThan(cool.vbi - 0.15);
  });

  it('uses an exact single-diode solar solver with realistic FF responding to T, G, Rs, Rsh', () => {
    loadTool('stem_lab/stem_tool_semiconductor.js', 'semiconductor');
    const C = window.__SemiconductorCore;
    const si = { eff: 0.22, Voc: 0.72 };
    const stc = C.solar(si, 1000, 298, 100, 100, false);
    const hot = C.solar(si, 1000, 355, 100, 100, false);
    const highRs = C.solar(si, 1000, 298, 100, 100, false, { rs: 0.15 });
    const lowRsh = C.solar(si, 1000, 298, 100, 100, false, { rsh: 2.0 });

    // No longer stuck at empirical 0.7153!
    expect(stc.FF).toBeGreaterThan(0.76);
    expect(hot.FF).toBeLessThan(stc.FF);
    expect(highRs.FF).toBeLessThan(stc.FF - 0.1);
    expect(highRs.Pmax).toBeLessThan(stc.Pmax);
    expect(lowRsh.FF).toBeLessThan(stc.FF - 0.05);
  });

  it('models MOSFET channel-length modulation (lambda), subthreshold swing, and PBR 3D materials', () => {
    loadTool('stem_lab/stem_tool_semiconductor.js', 'semiconductor');
    const C = window.__SemiconductorCore;

    const satLow = C.mosfet('mosfet-n', 3, 2.0, { physical: true, lambda: 0.03 });
    const satHigh = C.mosfet('mosfet-n', 3, 8.0, { physical: true, lambda: 0.03 });
    expect(satHigh.currentA).toBeGreaterThan(satLow.currentA * 1.15);

    const subLow = C.mosfet('mosfet-n', 0.8, 3.0, { physical: true });
    const subHi = C.mosfet('mosfet-n', 1.2, 3.0, { physical: true });
    expect(subHi.region).toBe('Subthreshold (weak inversion)');
    expect(subHi.currentA).toBeGreaterThan(subLow.currentA * 10);
    expect(subHi.subthresholdSwingMvDec).toBeGreaterThan(60);
    expect(subHi.subthresholdSwingMvDec).toBeLessThan(100);

    const src = readTool('stem_tool_semiconductor.js');
    expect(src).toContain('MeshStandardMaterial');
    expect(src).not.toContain('MeshPhongMaterial');
    expect(src).toContain('PointLight');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 6. AQUACULTURE — Benson-Krause O2_sat(T,S), Emerson NH3(T,pH),
//    2-stage nitrification + O2 consumption, ResizeObserver in initFarmSim
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 6: stem_tool_aquaculture.js', () => {
  it('models Benson-Krause O2 saturation, Emerson pH/T toxic NH3, and nitrification O2 demand', () => {
    loadTool('stem_lab/stem_tool_aquaculture.js', 'aquacultureLab');
    renderTool('aquacultureLab');
    const H = window.AquacultureLearningHelpers;
    expect(H).toBeTruthy();

    // Benson-Krause Henry's Law: cold freshwater >> warm seawater
    const o2ColdFresh = H.oxygenSaturationMgL(6, 0);
    const o2WarmSea = H.oxygenSaturationMgL(26, 35);
    expect(o2ColdFresh).toBeGreaterThan(12.0);
    expect(o2WarmSea).toBeLessThan(7.0);
    expect(o2WarmSea).toBeGreaterThan(6.3);

    // Emerson pH/T unionized NH3 fraction increases >10x from pH 7.2 to pH 8.5
    const fLow = H.unionizedAmmoniaFraction(20, 7.2).fraction;
    const fHigh = H.unionizedAmmoniaFraction(20, 8.5).fraction;
    expect(fHigh / fLow).toBeGreaterThan(12);

    // Higher pH at identical TAN spikes toxic unionized NH3 and lowers resilience / triggers warning
    const lowPh = H.calculateEcosystem({
      environmentId: 'ras',
      organisms: { salmon: 4 },
      water: { temperature: 20, salinity: 30, oxygen: 8.0, pH: 7.2, ammonia: 0.45, exchange: 60 },
      disturbanceId: 'none'
    });
    const highPh = H.calculateEcosystem({
      environmentId: 'ras',
      organisms: { salmon: 4 },
      water: { temperature: 20, salinity: 30, oxygen: 8.0, pH: 8.5, ammonia: 0.45, exchange: 60 },
      disturbanceId: 'none'
    });
    expect(highPh.unionizedNH3).toBeGreaterThan(lowPh.unionizedNH3 * 12);
    expect(highPh.resilience).toBeLessThan(lowPh.resilience);
    expect(highPh.warnings.some((w) => /unionized ammonia/i.test(w.text))).toBe(true);

    // Biofilter nitrification reduces TAN, creates NO2-/NO3-, and consumes O2 (~4.57 mg O2 / mg TAN)
    const noBio = H.calculateEcosystem({
      environmentId: 'ras',
      organisms: { trout: 3 },
      water: { temperature: 14, salinity: 1, oxygen: 9.0, pH: 7.6, ammonia: 0.4, exchange: 50 },
      disturbanceId: 'none'
    });
    const withBio = H.calculateEcosystem({
      environmentId: 'ras',
      organisms: { trout: 3, nitrifiers: 2 },
      water: { temperature: 14, salinity: 1, oxygen: 9.0, pH: 7.6, ammonia: 0.4, exchange: 50 },
      disturbanceId: 'none'
    });
    expect(withBio.nitrifiedTan).toBeGreaterThan(0.1);
    expect(withBio.nitrate).toBeGreaterThan(0);
    expect(withBio.nitrificationO2Demand).toBeCloseTo(withBio.nitrifiedTan * 4.57, 2);
    expect(withBio.oxygen).toBeLessThan(noBio.oxygen);

    const src = readTool('stem_tool_aquaculture.js');
    expect(src).toContain('farmResizeObserver');
    expect(src).toContain('new window.ResizeObserver');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 7. DATA STUDIO — pearsonR: null on zero variance, AlloStemTheme,
//    themeMode: 'native', ResizeObserver, __alloGraphAccess
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 7: stem_tool_datastudio.js', () => {
  it('returns null pearsonR & rSquared on zero-variance series and renders cleanly', () => {
    const tool = loadTool('stem_lab/stem_tool_datastudio.js', 'dataStudio');
    expect(tool.themeMode).toBe('native');
    const E = tool._engine;

    const constY = E.computeBivariateStats([{ x: 1, value: 5 }, { x: 2, value: 5 }, { x: 3, value: 5 }]);
    const constX = E.computeBivariateStats([{ x: 4, value: 1 }, { x: 4, value: 2 }, { x: 4, value: 9 }]);
    const empty = E.computeBivariateStats([]);
    expect(constY.pearsonR).toBeNull();
    expect(constY.rSquared).toBeNull();
    expect(constX.pearsonR).toBeNull();
    expect(constX.rSquared).toBeNull();
    expect(empty.pearsonR).toBeNull();

    const html = renderTool('dataStudio', {
      _dataStudio: {
        chartType: 'scatter',
        dataRows: [{ label: 'A', x: 1, value: 5 }, { label: 'B', x: 2, value: 5 }, { label: 'C', x: 3, value: 5 }]
      }
    });
    expect(html).toContain('Undefined (zero variance)');
    expect(html).toContain('data-datastudio-graph-access="true"');

    const src = readTool('stem_tool_datastudio.js');
    expect(src).toContain('AlloStemTheme');
    expect(src).toContain('ResizeObserver');
    expect(src).toContain('__alloGraphAccess');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 8. THROW LAB — Atmosphere mode toggle (Planet/Earth/Vacuum),
//    optional spin decay, ResizeObserver + clamped DPR
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 8: stem_tool_throwlab.js', () => {
  function loadThrowLabModel() {
    const src = readTool('stem_tool_throwlab.js');
    const win = { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }) };
    const doc = { getElementById: () => null, createElement: () => ({ setAttribute() {}, appendChild() {}, style: {} }), head: { appendChild() {} }, body: { appendChild() {} }, addEventListener() {} };
    win.document = doc; win.window = win;
    const ctx = vm.createContext({ window: win, document: doc, console: { log() {}, warn() {}, error() {} }, setTimeout, clearTimeout, navigator: {} });
    vm.runInContext(src, ctx, { filename: 'stem_tool_throwlab.js' });
    return win.StemLab.ThrowLabModel;
  }

  it('supports Planet Real (0 on Moon/Mercury, 0.02 Mars), Earth Air, Vacuum, and spin decay', () => {
    const M = loadThrowLabModel();
    expect(M.atmosphereRhoFor('moon', 'planet')).toBe(0);
    expect(M.atmosphereRhoFor('mercury', 'planet')).toBe(0);
    expect(M.atmosphereRhoFor('mars', 'planet')).toBeCloseTo(0.020, 4);
    expect(M.atmosphereRhoFor('earth', 'planet')).toBeCloseTo(1.225, 4);
    expect(M.atmosphereRhoFor('moon', 'earth')).toBeCloseTo(1.225, 4);
    expect(M.atmosphereRhoFor('earth', 'vacuum')).toBe(0);

    // Curveball on Moon in real planet atmosphere (vacuum): ZERO Magnus break!
    const baseCurve = Object.assign({ mode: 'pitching', throwerHand: 'right', gravityId: 'moon', windMph: 0, windDirDeg: 0 }, M.presetPatch('pitching', 'curve'));
    const moonReal = M.evaluateThrow(Object.assign({}, baseCurve, { atmosphereMode: 'planet' }));
    const moonEarthAir = M.evaluateThrow(Object.assign({}, baseCurve, { atmosphereMode: 'earth' }));
    expect(Math.abs(moonReal.read.spinShift.up)).toBeLessThan(1e-6);
    expect(Math.abs(moonReal.read.spinShift.side)).toBeLessThan(1e-6);
    expect(Math.abs(moonEarthAir.read.spinShift.up)).toBeGreaterThan(0.3);

    // Optional aerodynamic spin decay reduces spin over flight in air, not in vacuum
    const golfBase = Object.assign({ mode: 'golf', throwerHand: 'right', gravityId: 'earth', windMph: 0, windDirDeg: 0 }, M.presetPatch('golf', 'driver'));
    const constSpin = M.evaluateThrow(golfBase);
    const decaySpin = M.evaluateThrow(Object.assign({}, golfBase, { spinDecay: true }));
    expect(decaySpin.samples[decaySpin.samples.length - 1].omegaRpm).toBeLessThan(golfBase.spinRpm * 0.7);
    expect(decaySpin.read.land.z).toBeLessThan(constSpin.read.land.z);

    // UI renders Atmosphere toggle + Spin decay control + ResizeObserver
    loadTool('stem_lab/stem_tool_throwlab.js', 'throwlab');
    const html = renderTool('throwlab', { throwlab: { mode: 'pitching', gravityId: 'moon', atmosphereMode: 'planet' } });
    expect(html).toContain('data-throwlab-atmosphere-toggle="true"');
    expect(html).toContain('data-throwlab-spin-decay="true"');
    expect(readTool('stem_tool_throwlab.js')).toContain('ResizeObserver');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// 9. CIRCUIT BUILDER — Prominent 4-workbench switcher capability subtitles
//    & 1-click jump callout in Simple/Mixed mode (zero solver rewrites)
// ═══════════════════════════════════════════════════════════════════════
describe('Wave 2 Quick-Strike 9: stem_tool_circuit.js', () => {
  it('prominently surfaces Full MNA / Transient / Scope / Free breadboard without altering solvers', () => {
    loadTool('stem_lab/stem_tool_circuit.js', 'circuit');
    const simpleHtml = renderTool('circuit', { circuit: { workspaceTab: 'build' }, _circuit: {} });
    expect(simpleHtml).toContain('data-circuit-capability-strip="true"');
    expect(simpleHtml).toContain('Full MNA');
    expect(simpleHtml).toContain('Transient C/L');
    expect(simpleHtml).toContain('Arbitrary Node Breadboard');
    expect(simpleHtml).toContain('data-circuit-advanced-callout="true"');
    expect(simpleHtml).toContain('data-circuit-jump-mna="true"');
    expect(simpleHtml).toContain('data-circuit-jump-free="true"');

    // Callout hides once user is already on Connected circuits
    const mnaHtml = renderTool('circuit', { circuit: { workspaceTab: 'build' }, _circuit: { networkWorkbench: true } });
    expect(mnaHtml).not.toContain('data-circuit-advanced-callout="true"');
  });
});
