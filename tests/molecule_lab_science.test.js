// Clean-room AP/General Chemistry verification suite for Molecule Lab
// (`stem_lab/stem_tool_molecule.js`, `window.__alloMoleculePure`).
//
// Independently tests textbook chemical laws across all pure chemistry engines:
// aqueous monoprotic acid charge balance (including 1e-8 M HCl autoionization
// and high-Ka numerical stability), Haber-Bosch van 't Hoff equilibrium & atom
// conservation, hydrogen atomic orbitals, gas laws/KMT, colligative properties,
// crystal atomic packing fractions, and precipitation/stoichiometry invariants.

import { describe, it, expect, beforeEach } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let pure;

beforeEach(() => {
  resetStemLab();
  loadTool('stem_lab/stem_tool_molecule.js', 'molecule');
  pure = window.__alloMoleculePure;
});

describe('Molecule Lab — exact aqueous acid charge balance & numerical stability', () => {
  it('keeps ultra-dilute strong and weak acids strictly acidic via water autoionization (1e-8 M HCl -> pH ~6.98)', () => {
    const pH_hcl = pure.weakAcidPH(1e7, 1e-8);
    // Textbook exact root of h^2 - 1e-8*h - 1e-14 = 0 is h = 1.051249e-7 M -> pH = 6.9783
    expect(pH_hcl).toBeLessThan(7.0);
    expect(pH_hcl).toBeCloseTo(6.9783, 3);

    const pH_acetic = pure.weakAcidPH(1.8e-5, 1e-8);
    expect(pH_acetic).toBeLessThan(7.0);
    expect(pH_acetic).toBeGreaterThan(6.97);
    expect(pH_acetic).toBeGreaterThan(pH_hcl);
  });

  it('avoids floating-point cancellation at extreme Ka (Ka = 1e15) while matching textbook weak-acid pH', () => {
    expect(pure.weakAcidPH(1e15, 0.01)).toBeCloseTo(2.0, 6);
    expect(pure.percentDissociated(1e15, 0.01)).toBeCloseTo(100, 6);
    expect(pure.weakAcidPH(1.8e-5, 0.10)).toBeCloseTo(2.8753, 3);
    expect(pure.percentDissociated(1.8e-5, 0.10)).toBeCloseTo(1.3327, 2);
  });
});

describe('Molecule Lab — Haber-Bosch equilibrium, atom conservation & Le Chatelier', () => {
  it('conserves total N and H atoms and lands exactly on Q = Kc across temperature and volume stresses', () => {
    const n1 = 1.5, n2 = 4.0, n3 = 0.5, V = 10, T = 550;
    const eq = pure.haberEquilibrium(n1, n2, n3, V, T);

    // Exact stoichiometry / atom conservation
    expect(2 * eq.N2 + eq.NH3).toBeCloseTo(2 * n1 + n3, 10);
    expect(2 * eq.H2 + 3 * eq.NH3).toBeCloseTo(2 * n2 + 3 * n3, 10);
    // Exact equilibrium convergence Q_eq === Kc
    const qEq = pure.haberQ(eq.N2, eq.H2, eq.NH3, V);
    expect(Math.abs(qEq - eq.Kc) / eq.Kc).toBeLessThan(1e-7);
    // Exact thermodynamic relation Kc = Kp * (RT)^(-delta_n) with delta_n = -2
    const RT = pure.HABER.Rbar * T;
    expect(eq.Kc).toBeCloseTo(eq.Kp * RT * RT, 6);
  });

  it('obeys Le Chatelier: compressing volume increases NH3 yield, while heating exothermic reaction lowers K and yield', () => {
    const base = pure.haberEquilibrium(1, 3, 0, 20, 600);
    const compressed = pure.haberEquilibrium(1, 3, 0, 5, 600);
    const heated = pure.haberEquilibrium(1, 3, 0, 20, 750);

    // 4 mol gas -> 2 mol gas: smaller volume shifts right (more NH3) at identical K
    expect(compressed.Kc).toBeCloseTo(base.Kc, 10);
    expect(compressed.NH3).toBeGreaterThan(base.NH3);
    // Exothermic (dH = -91.9 kJ/mol): raising T lowers K and NH3 yield
    expect(heated.Kp).toBeLessThan(base.Kp);
    expect(heated.NH3).toBeLessThan(base.NH3);
  });
});

describe('Molecule Lab — quantum numbers, hydrogen orbitals & atomic packing', () => {
  it('derives 2n^2 shell capacities and exact radial/angular node rules with 1s peak at Bohr radius a0 = 1', () => {
    for (let n = 1; n <= 5; n += 1) {
      expect(pure.shellCapacity(n)).toBe(2 * n * n);
    }
    expect(pure.orbNodes('1s')).toEqual({ radial: 0, angular: 0, total: 0 });
    expect(pure.orbNodes('2p')).toEqual({ radial: 0, angular: 1, total: 1 });
    expect(pure.orbNodes('3s')).toEqual({ radial: 2, angular: 0, total: 2 });
    expect(pure.orbNodes('3d')).toEqual({ radial: 0, angular: 2, total: 2 });
    expect(pure.orbPeakRadius('1s')).toBeCloseTo(1.0, 1);
    // 2s radial node sits exactly at r = 2 a0
    expect(pure.orbRadial('2s', 2.0)).toBeCloseTo(0, 12);
  });

  it('matches exact analytical sphere-packing fractions (SC, BCC, FCC = HCP, Diamond)', () => {
    expect(pure.latticePacking('sc').packing).toBeCloseTo(Math.PI / 6, 8);
    expect(pure.latticePacking('bcc').packing).toBeCloseTo((Math.sqrt(3) * Math.PI) / 8, 8);
    expect(pure.latticePacking('fcc').packing).toBeCloseTo((Math.sqrt(2) * Math.PI) / 6, 8);
    expect(pure.latticePacking('hcp').packing).toBeCloseTo(pure.latticePacking('fcc').packing, 10);
    expect(pure.latticePacking('diamond').packing).toBeCloseTo((Math.sqrt(3) * Math.PI) / 16, 8);
  });
});

describe('Molecule Lab — gas laws, KMT & colligative properties', () => {
  it('satisfies PV = nRT round-trips, N2 room-temp rms speed (~515 m/s), and Graham effusion scaling', () => {
    const P = pure.gasSolve({ V: 24.79, n: 1, T: 298.15 }, 'P');
    expect(P).toBeCloseTo(1.0, 3);
    expect(pure.gasSolve({ P, n: 1, T: 298.15 }, 'V')).toBeCloseTo(24.79, 4);
    expect(pure.gasSolve({ P, V: 24.79, T: 298.15 }, 'n')).toBeCloseTo(1.0, 6);
    expect(pure.gasSolve({ P, V: 24.79, n: 1 }, 'T')).toBeCloseTo(298.15, 4);

    // N2 (28.014 g/mol) at 298.15 K -> sqrt(3 * 8.31446 * 298.15 / 0.028014) ≈ 515.2 m/s
    expect(pure.gasRmsSpeed(28.014, 298.15)).toBeCloseTo(515.2, 0);
    // He (4) vs O2 (32) effusion ratio = sqrt(32 / 4) = sqrt(8)
    expect(pure.gasEffusionRatio(4, 32)).toBeCloseTo(Math.SQRT2 * 2, 6);
  });

  it('computes exact colligative boiling/freezing shifts and bar-to-atm osmotic pressure scaling with van t Hoff i', () => {
    const w = pure.COLLIG_SOLVENTS.water;
    // 1.0 m NaCl (i=2) in water -> dTf = 3.72 C, dTb = 1.024 C
    expect(pure.freezingPointDepression(2, w.kf, 1.0)).toBeCloseTo(3.72, 4);
    expect(pure.boilingPointElevation(2, w.kb, 1.0)).toBeCloseTo(1.024, 4);
    // 0.10 M sucrose (i=1) at 298.15 K -> pi = 0.10 * 0.082057 * 298.15 ≈ 2.4465 atm
    expect(pure.osmoticPressure(1, 0.10, 298.15)).toBeCloseTo(2.4465, 3);
    // Strict van 't Hoff ordering at equal molality: AlCl3 (4) > CaCl2 (3) > NaCl (2) > sugar (1)
    const shifts = ['sugar', 'nacl', 'cacl2', 'alcl3'].map((k) =>
      pure.freezingPointDepression(pure.COLLIG_SOLUTES[k].i, w.kf, 0.5),
    );
    expect(shifts[0]).toBeLessThan(shifts[1]);
    expect(shifts[1]).toBeLessThan(shifts[2]);
    expect(shifts[2]).toBeLessThan(shifts[3]);
  });
});
