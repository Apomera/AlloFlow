// Semiconductor Lab visuals pass, 2026-11-29: band-gap ruler, junction energy bands,
// doping carrier ladder, series potential staircase, amplifier output window, and the
// transistor VGS/VDS label fix. Every picture must equal the numbers beside it, and both
// must come from the lab's own model functions. Run against the pre-pass file with
//   SEMI_VIS_CANDIDATE=C:/tmp/steam_visuals_1129/semiconductor/start.js
// to see the fail-first state.
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.SEMI_VIS_CANDIDATE || 'stem_lab/stem_tool_semiconductor.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');

function block(startMark, endMark) {
  const a = SRC.indexOf(startMark);
  const b = a >= 0 ? SRC.indexOf(endMark, a) : -1;
  if (a < 0 || b < 0) throw new Error('block not found: ' + startMark);
  return SRC.slice(a, b); // end mark excluded
}
function loadPure() {
  const model = block('  function semiNumber(value, fallback, min, max) {', '\n  function semiMemory(');
  const early = block('  function semiBandGap(mat, temperature, key) {', '\n  function semiNumber(');
  return new Function('var _semiHasOwn = Object.prototype.hasOwnProperty;\n' + early + '\n' + model +
    '\nreturn { semiBandGap, semiIntrinsic, semiJunction, semiCarriers, semiSeries, semiAmplifier, semiGapLadder, semiCarrierLadder, semiJunctionBands, semiSeriesStaircase, semiAmpWindow, semiPow10Label };')();
}
const MATS = {
  silicon: { name: 'Silicon (Si)', bandGap: 1.12, tempCoeff: -0.00027, ni: 1.5e10 },
  germanium: { name: 'Germanium (Ge)', bandGap: 0.67, tempCoeff: -0.000377, ni: 2.4e13 },
  gaas: { name: 'GaAs', bandGap: 1.42, tempCoeff: -0.00045, ni: 1.8e6 },
  diamond: { name: 'Diamond (C)', bandGap: 5.47, tempCoeff: -0.00005, ni: 1e-27 },
  sic: { name: 'SiC (4H)', bandGap: 3.26, tempCoeff: -0.00033, ni: 6.9e-11 },
  gan: { name: 'GaN', bandGap: 3.4, tempCoeff: -0.00042, ni: 1.9e-10 },
  copper: { name: 'Copper (Cu)', bandGap: 0, tempCoeff: 0, ni: 8.5e22 },
  insulator: { name: 'Glass (SiO2)', bandGap: 9.0, tempCoeff: 0, ni: 0 },
};
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

describe('pure model-driven geometry', () => {
  let P;
  beforeAll(() => { P = loadPure(); });

  it('band-gap ruler: every bar is the model gap on ONE linear scale, labeled with the readout rounding', () => {
    for (const T of [50, 300, 800]) {
      const rows = Object.keys(MATS).map((k) => ({ key: k, name: MATS[k].name, gap: P.semiBandGap(MATS[k], T, k), selected: k === 'silicon' }));
      const g = P.semiGapLadder(rows, 1239.841984 / 550);
      g.rows.forEach((r, i) => {
        expect(close(r.barW, rows[i].gap * g.scale)).toBe(true);
        expect(r.label).toBe(rows[i].gap === 0 ? '0 eV · bands overlap' : rows[i].gap.toFixed(2) + ' eV');
        expect(r.barW).toBeLessThanOrEqual(g.width - 2 * g.x0 + 1e-9);
      });
      const dia = g.rows.find((r) => r.key === 'diamond'), gan = g.rows.find((r) => r.key === 'gan');
      expect(close(dia.barW / gan.barW, dia.gap / gan.gap, 1e-9)).toBe(true); // the canvas caps both near 3.4 eV
      expect(close(g.photonX, g.x0 + (1239.841984 / 550) * g.scale, 1e-9)).toBe(true);
    }
    const g = P.semiGapLadder([{ key: 'a', name: 'a', gap: 1 }], 2);
    expect(close(g.visible.x0, g.x0 + (1239.841984 / 750) * g.scale)).toBe(true);
    expect(close(g.visible.x1, g.x0 + (1239.841984 / 380) * g.scale)).toBe(true);
  });

  it('carrier ladder: n and p sit the same number of decades from ni, exactly as n x p = ni^2', () => {
    const dos = { silicon: 3.2e19, germanium: 1e19, gaas: 4.7e17 };
    let checked = 0;
    for (const k of Object.keys(dos)) for (const T of [250, 300, 420, 500]) for (const L of [10, 13, 15, 17]) {
      const gap = P.semiBandGap(MATS[k], T, k), ni = P.semiIntrinsic(MATS[k], T, gap), c = P.semiCarriers(ni, Math.pow(10, L));
      const limit = 0.1 * dos[k] * Math.pow(T / 300, 1.5), valid = c.n < limit;
      const lad = P.semiCarrierLadder({ nd: Math.pow(10, L), ni, n: c.n, p: c.p, valid, limit });
      const [nd, iRow, nRow, pRow] = lad.rows;
      expect(nd.text).toBe(Math.pow(10, L).toExponential(2) + ' cm⁻³');
      expect(iRow.text).toBe(ni.toExponential(2) + ' cm⁻³');
      if (!valid) { expect(nRow.x).toBeNull(); expect(pRow.x).toBeNull(); expect(lad.decadesAbove).toBeNull(); continue; }
      expect(nRow.text).toBe(c.n.toExponential(2) + ' cm⁻³');
      expect(pRow.text).toBe(c.p.toExponential(2) + ' cm⁻³');
      expect(Math.abs((nRow.x - iRow.x) - (iRow.x - pRow.x))).toBeLessThan(1e-6);
      expect(Math.abs(lad.decadesAbove - lad.decadesBelow)).toBeLessThan(1e-9);
      [nd, iRow, nRow, pRow].forEach((r) => { expect(r.x).toBeGreaterThanOrEqual(8); expect(r.x).toBeLessThanOrEqual(352); expect(r.below).toBe(false); });
      checked++;
    }
    expect(checked).toBeGreaterThan(30);
    const intrinsic = P.semiCarrierLadder({ nd: 0, ni: 1.5e10, n: 1.5e10, p: 1.5e10, valid: true, limit: 3.2e18 });
    expect(intrinsic.rows[0].x).toBeNull();
    expect(intrinsic.decadesAbove).toBe(0);
    expect(P.semiPow10Label(-10)).toBe('10⁻¹⁰');
    expect(P.semiPow10Label(20)).toBe('10²⁰');
  });

  it('junction bands: the step is 0.7 eV minus the bias, the gap is constant, and the Fermi levels split by the bias', () => {
    for (const V of [-3, -1.5, -1, -0.3, 0, 0.3, 0.5, 0.6, 0.64]) {
      const pn = P.semiJunction(V), b = P.semiJunctionBands(pn, 1.12);
      expect(b.valid).toBe(true);
      expect(close((b.yEcN - b.ecP) / b.pxPerEv, 0.7 - pn.bias, 1e-9)).toBe(true);
      expect(close(b.barrier, 0.7 - pn.bias)).toBe(true);
      expect(close(b.split, pn.bias, 1e-9)).toBe(true);
      expect(close(b.xr - b.xl, pn.widthUm * b.pxPerUm, 1e-9)).toBe(true);
      const ec = b.ecPath.match(/-?[\d.]+/g).map(Number), ev = b.evPath.match(/-?[\d.]+/g).map(Number);
      for (let i = 1; i < ec.length; i += 2) expect(Math.abs((ev[i] - ec[i]) - 1.12 * b.pxPerEv)).toBeLessThan(0.02);
      expect(close(b.energyAt(180), b.barrier / 2, 1e-9)).toBe(true);
      expect(b.ecP).toBeGreaterThanOrEqual(20);
      expect(b.evN).toBeLessThan(b.height - 50);
    }
    for (const V of [0.65, 0.7, 3]) expect(P.semiJunctionBands(P.semiJunction(V), 1.12).valid).toBe(false);
  });

  it('series staircase: the supply lifts to V, each drop is the solved part voltage, and the path ends at 0 V', () => {
    const sets = [['resistor'], ['resistor', 'led'], ['resistor', 'resistor'], ['diode', 'led', 'resistor'], ['led'], ['resistor', 'diode', 'diode', 'diode', 'resistor', 'resistor']];
    for (const types of sets) for (const V of [0, 0.5, 3, 5, 12]) {
      const parts = types.map((type) => ({ type, ohms: 1000 })), r = P.semiSeries(parts, V);
      const st = P.semiSeriesStaircase(r, V, parts.length);
      expect(st.solved).toBe(true);
      expect(st.points[1].y).toBe(st.yOf(V));
      st.slots.forEach((s, i) => {
        expect(s.drop).toBe(r.rows[i].voltage);
        expect(close(st.yOf(s.vTop) - st.yOf(s.vBottom), -(r.rows[i].voltage) * (st.yBot - st.yTop) / (V > 0 ? V : 1), 1e-9)).toBe(true);
      });
      expect(Math.abs(st.endLevel)).toBeLessThan(1e-6);
      expect(st.showDropText).toBe(parts.length <= 5);
    }
    const cap = P.semiSeries([{ type: 'resistor', ohms: 1000 }, { type: 'capacitor' }], 5);
    const st = P.semiSeriesStaircase(cap, 5, 2);
    expect(st.solved).toBe(false);
    expect(st.points).toBeNull();
  });

  it('amplifier window: the output swing fills its band like the input, and never past a supply rail', () => {
    const P2 = P;
    for (const [gain, vin, bias, vdd] of [[-10, 0.01, 2.5, 5], [-50, 0.2, 2.5, 5], [0.9, 0.05, 1, 5], [20, 0.001, 6, 12], [-10, 0, 2.5, 5]]) {
      const r = P2.semiAmplifier(gain, vin, 1000, vdd, 10000, bias, gain === 0.9);
      const w = P2.semiAmpWindow(r);
      expect(w.lo).toBeGreaterThanOrEqual(0);
      expect(w.hi).toBeLessThanOrEqual(vdd);
      expect(w.lo).toBeLessThanOrEqual(r.min + 1e-12);
      expect(w.hi).toBeGreaterThanOrEqual(r.max - 1e-12);
      if (!r.clipped && r.peak > 0.02 * vdd) expect((r.max - r.min) / (w.hi - w.lo)).toBeGreaterThan(0.7);
      if (r.clipped) expect(w.railLo || w.railHi).toBe(true);
    }
    // Before the pass the output panel used 0..VDD, so the default 10 mV x 9.95 swing filled 4% of it.
    const def = P2.semiAmplifier(-10, 0.01, 1000, 5, 10000, 2.5, false);
    expect((def.max - def.min) / 5).toBeLessThan(0.05);
    expect((def.max - def.min) / (P2.semiAmpWindow(def).hi - P2.semiAmpWindow(def).lo)).toBeGreaterThan(0.75);
  });
});

describe('source fixes', () => {
  it('labels the MOSFET voltages VGS and VDS instead of the old V_ls / V_xs escapes', () => {
    expect(SRC).not.toContain("'V\\u2097\\u209B = '");
    expect(SRC).not.toContain("'V\\u2093\\u209B = '");
    expect(SRC).toContain("cx.fillText('VGS = ' + Vg.toFixed(1)");
    expect(SRC).toContain("cx.fillText('VDS = ' + Vd.toFixed(1)");
  });
  it('the amplifier output panel is drawn through semiAmpWindow, not a fixed 0..VDD scale', () => {
    expect(SRC).toContain('var ampWin = semiAmpWindow(response);');
    expect(SRC).not.toContain('clipped / Vdd * (halfH-24)');
  });
  it('the flow animation is CSS-only and is switched off for reduced motion', () => {
    expect(SRC).toContain('@media(prefers-reduced-motion:reduce){.semi-flow{animation:none!important}}');
  });
});

describe('rendered figures agree with the readouts beside them', () => {
  beforeEach(() => {
    resetStemLab();
    loadTool(FILE, 'semiconductor');
  });
  function fig(html, id) {
    const m = new RegExp('data-semi-fig="' + id + '"[\\s\\S]*?role="img" aria-label="([^"]*)"').exec(html);
    if (!m) throw new Error('figure ' + id + ' not rendered');
    return m[1].replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
  }

  it('Band Gap shows the ruler with the same gap as the stat badge', () => {
    const html = renderTool('semiconductor', { semiconductor: { subtool: 'bandgap', material: 'diamond', temperature: 300, showPhoton: true, photonNm: 400 } });
    const label = fig(html, 'gap-ruler');
    expect(label).toContain('Diamond (C) 5.47 eV');
    expect(label).toContain('Glass (SiO₂) 9.00 eV');
    expect(label).toContain('Photon energy ' + (1239.841984 / 400).toFixed(2) + ' eV');
    expect(html).toContain('5.47 eV');
  });

  it('P-N Junction draws the band step for the current bias, and withholds it past the model', () => {
    const html = renderTool('semiconductor', { semiconductor: { subtool: 'pnjunction', pnBias: -1 } });
    const label = fig(html, 'junction-bands');
    expect(label).toContain('step of 1.70 eV');
    expect(label).toContain('Depletion region 0.66 µm');
    expect(html).toContain('Depletion region about 0.66 micrometres wide.');
    const hi = renderTool('semiconductor', { semiconductor: { subtool: 'pnjunction', pnBias: 1 } });
    expect(fig(hi, 'junction-bands')).toContain('not drawn');
  });

  it('Doping Discovery ladder uses the same carrier numbers as its readout, and withholds them out of model', () => {
    const html = renderTool('semiconductor', { semiconductor: { subtool: 'dopeHunt' } });
    const label = fig(html, 'carrier-ladder');
    expect(label).toContain('Electrons n: 1.00e+15 cm⁻³');
    expect(label).toContain('Holes p: 2.25e+5 cm⁻³');
    expect(html).toContain('Electrons n = 1.00e+15 cm⁻³');
    const deg = renderTool('semiconductor', { semiconductor: { subtool: 'dopeHunt', dopeHunt: { material: 'GaAs', donorLog: 17, tempK: 250 } } });
    expect(fig(deg, 'carrier-ladder')).toContain('Electrons n: withheld');
  });

  it('Circuit Lab staircase drops equal the table values and add back to the supply', () => {
    const parts = [{ id: 'a', type: 'resistor', ohms: 1000 }, { id: 'b', type: 'led' }];
    const html = renderTool('semiconductor', { semiconductor: { subtool: 'sandbox', circuitComponents: parts, circuitVoltage: 5 } });
    const label = fig(html, 'series-staircase');
    const P = loadPure(), r = P.semiSeries(parts, 5);
    expect(label).toContain('1: Resistor drops ' + r.rows[0].voltage.toFixed(3) + ' V');
    expect(label).toContain('2: Red LED drops ' + r.rows[1].voltage.toFixed(3) + ' V');
    expect(label).toContain('Current ' + (r.currentA * 1000).toFixed(3) + ' mA');
    expect(html).toContain('Series current: ' + (r.currentA * 1000).toFixed(3) + ' mA');
    const empty = renderTool('semiconductor', { semiconductor: { subtool: 'sandbox', circuitComponents: [] } });
    expect(empty).not.toContain('data-semi-fig="series-staircase"');
  });

  it('survives hostile saved state', () => {
    // A null entry in circuitComponents used to crash the component list at comp.id (lead fix: non-objects are dropped).
    for (const s of [{ subtool: 'sandbox', circuitComponents: [null, { id: 'r', type: 'resistor', ohms: 1000 }, 7] }, { subtool: 'sandbox', circuitComponents: [{ type: 'nmos' },{ type: 'resistor', ohms: 'abc' }] }, { subtool: 'sandbox', circuitComponents: [{ type: 'capacitor' }, { type: 'led' }], circuitVoltage: -4 }, { subtool: 'pnjunction', pnBias: 'x' }, { subtool: 'dopeHunt', dopeHunt: { donorLog: 'NaN', tempK: -5, material: '__proto__' } }, { subtool: 'bandgap', temperature: 1e9, material: 'constructor' }]) {
      expect(() => renderTool('semiconductor', { semiconductor: s })).not.toThrow();
    }
  });
});
