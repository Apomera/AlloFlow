// @vitest-environment jsdom
// Chemistry Lab visuals pass (2026-11-29): the reaction stage (molecule picture + atom
// rearrangement) shared by the balancer, the reaction-type patterns, the classify game
// and the limiting-reagent bench; the mass scale; the composition bars.
// Expected values are derived HERE (from the preset table, from hand arithmetic, or from
// the formula text) and compared with what the picture draws, never copied from the tool.
// Fail-first: CHEMBALANCE_VISUALS_SRC=<path to the pre-pass file> runs this file against it.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SRC = process.env.CHEMBALANCE_VISUALS_SRC || 'stem_lab/stem_tool_chembalance.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let P, S;
let mounted = [];
const saved = {};
beforeEach(() => {
  window.localStorage.clear();
  resetStemLab();
  saved.matchMedia = window.matchMedia; saved.raf = window.requestAnimationFrame; saved.caf = window.cancelAnimationFrame;
  loadTool(SRC, 'chemBalance');
  P = window.__alloChemPure || {};
  S = P.stage || {};
});
afterEach(() => {
  mounted.forEach((m) => { try { React.act(() => m.root.unmount()); } catch (e) { /* already unmounted */ } m.container.remove(); });
  mounted = [];
  window.matchMedia = saved.matchMedia; window.requestAnimationFrame = saved.raf; window.cancelAnimationFrame = saved.caf;
});

const dom = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const balance = (data = {}, overrides) => dom(renderTool('chemBalance', { chemBalance: { subtool: 'balance', _everPicked: true, ...data } }, overrides));
const sub = (subtool, data = {}) => dom(renderTool('chemBalance', { chemBalance: { subtool, _everPicked: true, ...data } }));
function mount(state) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  function Host() {
    const [td, setTd] = React.useState({ chemBalance: state });
    return window.StemLab._registry.chemBalance.render(makeCtx({ toolData: td, setToolData: (fn) => setTd((prev) => (typeof fn === 'function' ? fn(prev) : fn)) }));
  }
  const root = ReactDOMClient.createRoot(container);
  React.act(() => { root.render(React.createElement(Host)); });
  const m = { container, root };
  mounted.push(m);
  return m;
}
function rafHarness(reduced) {
  const q = []; let cancelled = 0; const listeners = [];
  const mq = { matches: !!reduced, addEventListener: (_n, fn) => listeners.push(fn), removeEventListener: (_n, fn) => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); } };
  window.matchMedia = () => mq;
  window.requestAnimationFrame = (fn) => { q.push(fn); return q.length; };
  window.cancelAnimationFrame = () => { cancelled++; };
  return { step: (ts) => { const fns = q.splice(0); React.act(() => { fns.forEach((fn) => fn(ts)); }); }, pending: () => q.length, cancelled: () => cancelled, listeners, mq };
}
// Atom counts by element for one side of a preset, from its own table and a coefficient list.
function sideCounts(preset, coeffs, side) {
  const nLeft = preset.eq.split('→')[0].split('+').length;
  const out = {};
  for (const [el, per] of Object.entries(preset.atoms)) {
    let n = 0;
    per.forEach((k, i) => { if ((side === 'left') === (i < nLeft)) n += k * coeffs[i]; });
    if (n) out[el] = n;
  }
  return out;
}
const tally = (atoms) => atoms.reduce((m, a) => { m[a.el] = (m[a.el] || 0) + 1; return m; }, {});
function sceneFor(preset, coeffs) {
  const parts = preset.eq.split('→').map((s) => s.split('+').map((x) => x.trim()));
  const nLeft = parts[0].length;
  const species = (labels, offset) => labels.map((label, i) => ({
    label, count: coeffs[offset + i],
    atoms: Object.entries(preset.atoms).map(([el, per]) => ({ el, n: per[offset + i] })).filter((a) => a.n > 0),
  }));
  return S.scene(species(parts[0], 0), species(parts[1], nLeft));
}
const tr = (_k, fb) => fb;

describe('reaction stage: the picture holds exactly the atoms the equation has', () => {
  it('draws every atom of every preset at its balanced coefficients, at phone and desktop widths', () => {
    expect(P.BALANCE_PRESETS.length).toBe(26);
    for (const preset of P.BALANCE_PRESETS) {
      for (const avail of [334, 760]) {
        const scene = sceneFor(preset, preset.target);
        expect(scene.capped, preset.name).toBe(false);
        const lay = S.layout(scene, avail);
        expect(tally(lay.atomsL), preset.name + ' reactants').toEqual(sideCounts(preset, preset.target, 'left'));
        expect(tally(lay.atomsR), preset.name + ' products').toEqual(sideCounts(preset, preset.target, 'right'));
        // The picture is never wider than the space it was given, so 1 unit >= 1 CSS px
        // and the 12.5-unit labels never render below 12 px.
        expect(lay.W, preset.name + ' width at ' + avail).toBeLessThanOrEqual(avail);
        // Every atom sits fully inside its own side's panel.
        for (const [list, panel] of [[lay.atomsL, lay.panels.left], [lay.atomsR, lay.panels.right]]) {
          for (const a of list) {
            expect(a.x - a.r).toBeGreaterThanOrEqual(panel.x);
            expect(a.x + a.r).toBeLessThanOrEqual(panel.x + panel.w);
            expect(a.y - a.r).toBeGreaterThanOrEqual(panel.y);
            expect(a.y + a.r).toBeLessThanOrEqual(panel.y + panel.h);
            expect(a.r).toBe(11);
          }
        }
        // No two atoms overlap by more than touching.
        const all = lay.atomsL.concat(lay.atomsR);
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          expect(Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y), preset.name + ' atoms ' + i + ',' + j).toBeGreaterThan(2 * 11 - 0.01);
        }
      }
    }
  });

  it('a balanced equation moves every atom into a product place: none left, none missing', () => {
    for (const preset of P.BALANCE_PRESETS) {
      const scene = sceneFor(preset, preset.target);
      const lay = S.layout(scene, 760);
      const plan = S.plan(lay);
      expect(plan.leftover, preset.name).toEqual([]);
      expect(plan.missing, preset.name).toEqual([]);
      // One place per atom: the mapping is a bijection that keeps each atom's element.
      expect(new Set(plan.to).size).toBe(lay.atomsL.length);
      plan.to.forEach((j, i) => expect(lay.atomsR[j].el).toBe(lay.atomsL[i].el));
      const out = S.outcome(scene);
      expect(out.balanced).toBe(true);
      expect(out.moved).toBe(lay.atomsL.length);
    }
  });

  it('animation frames never make or lose an atom, and the last frame IS the product picture', () => {
    for (const name of ['Water Formation', 'Glucose Combustion', 'Lead Iodide Precipitate', 'Thermite Reaction']) {
      const preset = P.BALANCE_PRESETS.find((p) => p.name === name);
      for (const avail of [334, 760]) {
        const lay = S.layout(sceneFor(preset, preset.target), avail);
        const plan = S.plan(lay);
        for (let k = 0; k <= 40; k++) {
          const frame = S.frame(lay, plan, k / 40);
          expect(frame.length).toBe(lay.atomsL.length);
          for (const f of frame) {
            expect(Number.isFinite(f.x) && Number.isFinite(f.y)).toBe(true);
            expect(f.x).toBeGreaterThan(-20); expect(f.x).toBeLessThan(lay.W + 20);
            expect(f.y).toBeGreaterThan(-20); expect(f.y).toBeLessThan(lay.H + 20);
          }
        }
        S.frame(lay, plan, 0).forEach((f, i) => { expect(f.x).toBe(lay.atomsL[i].x); expect(f.y).toBe(lay.atomsL[i].y); });
        S.frame(lay, plan, 1).forEach((f, i) => { expect(f.x).toBe(lay.atomsR[plan.to[i]].x); expect(f.y).toBe(lay.atomsR[plan.to[i]].y); });
        // Out-of-range progress is clamped, not extrapolated.
        expect(S.frame(lay, plan, 7)).toEqual(S.frame(lay, plan, 1));
        expect(S.frame(lay, plan, -3)).toEqual(S.frame(lay, plan, 0));
        expect(S.frame(lay, plan, NaN)).toEqual(S.frame(lay, plan, 0));
      }
    }
  });

  it('an unbalanced equation shows what is left over and what is missing (hand-worked water cases)', () => {
    const water = P.BALANCE_PRESETS.find((p) => p.name === 'Water Formation');
    // 1 H2 + 1 O2 -> 1 H2O : H 2 vs 2, O 2 vs 1  => one O has nowhere to go.
    let scene = sceneFor(water, [1, 1, 1]);
    let out = S.outcome(scene);
    expect([out.moved, out.leftover, out.missing, out.balanced]).toEqual([3, 1, 0, false]);
    expect(S.outcomeText(out, tr)).toBe('Left over with no place to go: 1 O. Atoms cannot be made or destroyed, so this is not balanced yet.');
    let lay = S.layout(scene, 760); let plan = S.plan(lay);
    expect(plan.leftover.map((i) => lay.atomsL[i].el)).toEqual(['O']);
    expect(plan.missing).toEqual([]);
    // A left-over atom ends where it started.
    const last = S.frame(lay, plan, 1)[plan.leftover[0]];
    expect([last.x, last.y, last.leftover]).toEqual([lay.atomsL[plan.leftover[0]].x, lay.atomsL[plan.leftover[0]].y, true]);
    // 1 H2 + 1 O2 -> 2 H2O : H 2 vs 4, O 2 vs 2 => two H places stay empty.
    scene = sceneFor(water, [1, 1, 2]);
    out = S.outcome(scene);
    expect([out.moved, out.leftover, out.missing]).toEqual([4, 0, 2]);
    expect(S.outcomeText(out, tr)).toBe('Missing from the products: 2 H. Atoms cannot be made or destroyed, so this is not balanced yet.');
    lay = S.layout(scene, 760); plan = S.plan(lay);
    expect(plan.missing.map((j) => lay.atomsR[j].el)).toEqual(['H', 'H']);
    // 1 H2 + 2 O2 -> 2 H2O : 6 atoms on each side but the WRONG atoms: 2 O left over, 2 H missing.
    out = S.outcome(sceneFor(water, [1, 2, 2]));
    expect([out.leftTotal, out.rightTotal, out.leftover, out.missing, out.balanced]).toEqual([6, 6, 2, 2, false]);
    // 2 : 1 : 2 is the answer.
    expect(S.outcomeText(S.outcome(sceneFor(water, [2, 1, 2])), tr)).toBe('All 6 atoms moved into the products. None left over. None missing.');
  });

  it('the drawn rearrangement and the sentence under it always agree (every preset, many coefficient sets)', () => {
    let compared = 0;
    for (const preset of P.BALANCE_PRESETS) {
      const n = preset.target.length;
      for (let trial = 0; trial < 40; trial++) {
        // A fixed, spread-out walk through coefficient sets 1..5 (no randomness).
        const coeffs = Array.from({ length: n }, (_, i) => 1 + ((trial * (i + 2) + i * 3 + Math.floor(trial / 5)) % 5));
        const scene = sceneFor(preset, coeffs);
        if (scene.capped) continue;
        const lay = S.layout(scene, trial % 2 ? 334 : 760);
        const plan = S.plan(lay);
        const out = S.outcome(scene);
        // Independent count from the preset table.
        const L = sideCounts(preset, coeffs, 'left'), R = sideCounts(preset, coeffs, 'right');
        const els = Object.keys(preset.atoms);
        const leftover = els.reduce((s, el) => s + Math.max(0, (L[el] || 0) - (R[el] || 0)), 0);
        const missing = els.reduce((s, el) => s + Math.max(0, (R[el] || 0) - (L[el] || 0)), 0);
        expect([plan.leftover.length, plan.missing.length], preset.name + ' ' + coeffs).toEqual([leftover, missing]);
        expect([out.leftover, out.missing], preset.name + ' ' + coeffs).toEqual([leftover, missing]);
        expect(out.balanced).toBe(leftover === 0 && missing === 0);
        compared++;
      }
    }
    expect(compared).toBeGreaterThan(900);
  });

  it('caps what is DRAWN for big molecules times big coefficients, but counts with the real numbers', () => {
    const glucose = P.BALANCE_PRESETS.find((p) => p.name === 'Glucose Combustion');
    const scene = sceneFor(glucose, [12, 12, 12, 12]);
    expect(scene.capped).toBe(true);
    const sugar = scene.left[0];
    expect([sugar.k, sugar.count, sugar.drawn, sugar.hidden]).toEqual([24, 12, 2, 10]);   // 24 atoms each: 2 fit under the 60-atom cap
    expect(scene.left[1].drawn).toBe(12);                                                  // 12 O2 = 24 atoms, all drawn
    const out = S.outcome(scene);
    const row = Object.fromEntries(out.rows.map((r) => [r.el, [r.left, r.right]]));
    expect(row).toEqual({ C: [72, 12], H: [144, 24], O: [96, 36] });                      // 12*6, 12*12, 12*6+12*2 | 12, 12*2, 12*2+12
    const lay = S.layout(scene, 334);
    expect(lay.captions.find((c) => c.slot === 0)).toMatchObject({ text: '12 × C₆H₁₂O₆', hidden: 10, drawn: 2 });
    const el = balance({ equation: 'Glucose Combustion', coefficients: [12, 12, 12, 12] });
    const view = el.querySelector('[data-testid="chem-particle-view"]');
    expect(view.textContent).toContain('(only 2 drawn)');
    expect(view.textContent).toContain('Too many atoms to draw every molecule');
    expect(view.querySelector('[data-testid="chem-stage-run"]')).toBeNull();                // no animation of a partial picture
    expect(el.querySelector('[data-testid="chem-element-bars"] [data-bar-el="C"]').getAttribute('data-bar-left')).toBe('72');
  });

  it('survives malformed input: formulas, coefficients and scenes', () => {
    expect(S.formulaAtoms('Ca(OH)2')).toEqual([{ el: 'Ca', n: 1 }, { el: 'O', n: 2 }, { el: 'H', n: 2 }]);
    expect(S.formulaAtoms('Pb(NO₃)₂')).toEqual([{ el: 'Pb', n: 1 }, { el: 'N', n: 2 }, { el: 'O', n: 6 }]);
    for (const bad of ['', 'h2o', 'H2O)', '((', 'H0', '__proto__', 'H2 O!', null, undefined, {}, 'A'.repeat(80), 'H999', '()', 'H(']) {
      expect(S.formulaAtoms(bad), String(bad)).toBeNull();
    }
    expect(S.parseEquation('H2 + O2')).toBeNull();
    expect(S.parseEquation('→')).toBeNull();
    expect(S.parseEquation(42)).toBeNull();
    expect([1, '3', 'banana', NaN, 0, -4, 2.6, 1e9, null, undefined, {}, []].map(S.coef)).toEqual([1, 3, 1, 1, 1, 1, 3, 12, 1, 1, 1, 1]);
    const empty = S.scene(null, [{ label: 'x', count: 'many', atoms: 'nope' }, { label: 'Y', count: 1e12, atoms: [{ el: '__proto__', n: 3 }, { el: 'Y', n: -2 }] }]);
    expect(empty.left).toEqual([]); expect(empty.right).toEqual([]);
    const lay = S.layout(empty, NaN);
    expect(Number.isFinite(lay.W) && Number.isFinite(lay.H)).toBe(true);
    expect(S.frame(lay, S.plan(lay), 0.5)).toEqual([]);
    expect(S.outcome(empty).balanced).toBe(false);
    // A 200-atom molecule still fits its panel (drawn smaller), and nothing is dropped.
    const huge = S.scene([{ label: 'Big', count: 1, atoms: [{ el: 'C', n: 200 }] }], [{ label: 'C', count: 1, atoms: [{ el: 'C', n: 1 }] }]);
    const hugeLay = S.layout(huge, 334);
    expect(hugeLay.atomsL.length).toBe(200);
    for (const a of hugeLay.atomsL) { expect(a.x - a.r).toBeGreaterThanOrEqual(0); expect(a.x + a.r).toBeLessThanOrEqual(hugeLay.W); }
  });
});

describe('balancer screen', () => {
  it('saved coefficients that are not whole numbers from 1 to 12 are repaired, not printed as NaN', () => {
    const el = balance({ equation: 'Water Formation', coefficients: ['banana', null, 2.4] });
    expect(el.textContent).not.toContain('NaN');
    // banana -> 1, null -> 1, 2.4 -> 2 : 1 H2 + 1 O2 -> 2 H2O weighs 2.016 + 31.998 = 34.01 g against 2 * 18.015 = 36.03 g.
    const ledger = el.querySelector('[data-testid="chem-mass-ledger"]').textContent;
    expect(ledger).toContain('34.01');
    expect(ledger).toContain('36.03');
    expect(el.querySelectorAll('[data-testid="chem-particle-view"] [data-pv-slot="2"]').length).toBe(2);
    const big = balance({ equation: 'Water Formation', coefficients: [1e9, -5, 0] });
    expect(big.querySelectorAll('[data-testid="chem-particle-view"] [data-pv-slot="0"]').length).toBe(12);
    expect(big.querySelectorAll('[data-testid="chem-particle-view"] [data-pv-slot="1"]').length).toBe(1);
  });

  it('the picture sits above the coefficient steppers, and the weighing and counting below them', () => {
    const html = renderTool('chemBalance', { chemBalance: { subtool: 'balance', _everPicked: true } });
    const picture = html.indexOf('data-testid="chem-particle-view"');
    const stepper = html.indexOf('Increase coefficient for');
    const check = html.indexOf('Check');
    const ledger = html.indexOf('data-testid="chem-mass-ledger"');
    const anyEquation = html.indexOf('Balance any equation');
    expect(picture).toBeGreaterThan(-1);
    expect(picture).toBeLessThan(stepper);
    expect(stepper).toBeLessThan(ledger);
    expect(ledger).toBeLessThan(anyEquation);
    expect(check).toBeGreaterThan(-1);
  });

  it('every atom in the picture carries its element letter (color is not the only cue)', () => {
    const el = balance({ equation: 'Lead Iodide Precipitate', coefficients: [1, 2, 1, 2] });
    const atoms = [...el.querySelectorAll('[data-testid="chem-particle-view"] [data-stage-atom]')];
    // Pb(NO3)2 + 2 KI -> PbI2 + 2 KNO3 : 9 + 4 = 13 atoms in, 3 + 10 = 13 atoms out.
    expect(atoms.length).toBe(26);
    for (const g of atoms) {
      expect(g.querySelector('text').textContent).toBe(g.getAttribute('data-stage-atom'));
      expect(parseFloat(g.querySelector('text').style.fontSize)).toBeGreaterThanOrEqual(12);
    }
    const text = el.querySelector('[data-testid="chem-particle-view"]').textContent;
    expect(text).toContain('A model: touching circles are one molecule');
    // The picture shows the student's coefficients, never the answer: at 1,1,1,1 there are 1 KI and 1 KNO3.
    const ones = balance({ equation: 'Lead Iodide Precipitate', coefficients: [1, 1, 1, 1] });
    expect(ones.querySelectorAll('[data-pv-slot="1"]').length).toBe(1);
    expect(ones.querySelectorAll('[data-pv-slot="3"]').length).toBe(1);
  });

  it('atom letters reach 4.5:1 on every fill the picture uses, in every theme', () => {
    // Contrast worked out here from the WCAG formula, on the colors actually rendered.
    const lum = (hex) => {
      const c = hex.replace('#', '');
      const [r, g, b] = [0, 2, 4].map((i) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
    let seen = 0;
    for (const p of P.BALANCE_PRESETS) {
      for (const overrides of [undefined, { isDark: true }, { isContrast: true }]) {
        const view = balance({ equation: p.name }, overrides).querySelector('[data-testid="chem-particle-view"]');
        for (const g of view.querySelectorAll('[data-stage-atom]')) {
          const fill = g.querySelector('circle').getAttribute('fill');
          const ink = g.querySelector('text').getAttribute('fill');
          expect(ratio(fill, ink), p.name + ' ' + g.getAttribute('data-stage-atom') + ' ' + fill + ' on ' + ink).toBeGreaterThanOrEqual(4.5);
          seen++;
        }
      }
    }
    expect(seen).toBeGreaterThan(600);
    expect(S.ink('not-a-color')).toBe('#000000');
  });

  it('the scale weighs mass: heavier side down, level only when balanced', () => {
    const scale = (coefficients) => balance({ equation: 'Water Formation', coefficients }).querySelector('[data-testid="chem-balance-scale"]');
    // 1 H2 + 2 O2 -> 2 H2O has 6 atoms on each side but is NOT balanced; the old scale drew it level.
    const trap = scale([1, 2, 2]);
    expect(trap.getAttribute('data-scale-dir')).toBe('-1');                     // 66.01 g of reactants against 36.03 g
    expect(trap.getAttribute('aria-label')).toContain('Not balanced.');
    expect(trap.getAttribute('aria-label')).toContain('The reactant side is heavier and hangs lower.');
    const ys = (svg) => [...svg.querySelectorAll('rect')].filter((r) => r.getAttribute('width') === '88').map((r) => Number(r.getAttribute('y')));
    const [leftY, rightY] = ys(trap);
    expect(leftY).toBeGreaterThan(rightY);                                       // larger y is lower on screen
    const light = scale([1, 1, 2]);                                             // 34.01 g against 36.03 g
    expect(light.getAttribute('data-scale-dir')).toBe('1');
    const [l2, r2] = ys(light);
    expect(r2).toBeGreaterThan(l2);
    const level = scale([2, 1, 2]);
    expect(level.getAttribute('data-scale-dir')).toBe('0');
    const [l3, r3] = ys(level);
    expect(l3).toBe(r3);
    expect(level.textContent).toContain('36.03 g');
  });

  it('for every preset, an unbalanced set of coefficients never weighs the same on both sides', () => {
    // The scale and the mass ledger would contradict the atom counts if this ever failed.
    const mass = (preset, coeffs, side) => Object.entries(sideCounts(preset, coeffs, side)).reduce((m, [el, n]) => m + n * P.ELEMENTS[el].m, 0);
    let checked = 0;
    for (const preset of P.BALANCE_PRESETS) {
      const n = preset.target.length;
      const grid = n === 3 ? 6 : 4;
      const coeffs = new Array(n).fill(1);
      const walk = (i) => {
        if (i === n) {
          const L = sideCounts(preset, coeffs, 'left'), R = sideCounts(preset, coeffs, 'right');
          const balanced = Object.keys(preset.atoms).every((el) => (L[el] || 0) === (R[el] || 0));
          const diff = Math.abs(mass(preset, coeffs, 'left') - mass(preset, coeffs, 'right'));
          if (balanced) expect(diff, preset.name + ' ' + coeffs).toBeLessThan(1e-6);
          else expect(diff, preset.name + ' ' + coeffs).toBeGreaterThan(0.005);
          checked++;
          return;
        }
        for (let c = 1; c <= grid; c++) { coeffs[i] = c; walk(i + 1); }
      };
      walk(0);
    }
    expect(checked).toBeGreaterThan(4000);
  });

  it('"Balance any equation" draws the calculator\'s own answer, and tolerates a broken saved result', () => {
    // C3H8 + 5 O2 -> 3 CO2 + 4 H2O : 11 + 10 = 21 atoms in, 9 + 12 = 21 atoms out.
    const res = P.balanceEquation('C3H8 + O2 -> CO2 + H2O');
    expect(res.coefficients).toEqual([1, 5, 3, 4]);
    const pic = balance({ _balanceInput: 'C3H8 + O2 -> CO2 + H2O', _balanceResult: res }).querySelector('[data-testid="chem-autobalance-picture"]');
    expect(pic.querySelectorAll('[data-pv-side="left"] [data-stage-atom]').length).toBe(21);
    expect(pic.querySelectorAll('[data-pv-side="right"] [data-stage-atom]').length).toBe(21);
    expect(pic.textContent).toContain('5 × O2');
    expect(balance({}).querySelector('[data-testid="chem-autobalance-picture"]')).toBeNull();
    for (const broken of [{ ok: true }, { ok: true, species: 'x', coefficients: 3 }, { ok: true, species: [null, { formula: 7, elems: 'no' }], coefficients: ['a', {}], reactantCount: 'many', balancedString: 'x' }]) {
      const el = balance({ _balanceResult: broken });
      expect(el.querySelector('[data-testid="chem-autobalance-picture"]')).toBeNull();
      expect(el.querySelector('[data-testid="chem-particle-view"]')).not.toBeNull();
    }
  });

  it('the per-element bars are as long as their counts and mark a mismatch without color', () => {
    const el = balance({ equation: 'Methane Combustion', coefficients: [1, 1, 1, 2] });
    // CH4 + O2 -> CO2 + 2 H2O : C 1|1, H 4|4, O 2|4.
    const rows = Object.fromEntries([...el.querySelectorAll('[data-testid="chem-element-bars"] [data-bar-el]')].map((g) => [g.getAttribute('data-bar-el'), g]));
    expect(Object.keys(rows).sort()).toEqual(['C', 'H', 'O']);
    const widths = (g) => [...g.querySelectorAll('rect')].filter((r) => r.getAttribute('height') === '14').map((r) => Number(r.getAttribute('width')));
    const [oL, oR] = widths(rows.O);
    expect(oR / oL).toBeCloseTo(4 / 2, 6);
    const [hL, hR] = widths(rows.H);
    expect(hL).toBe(hR);
    expect(hL / oL).toBeCloseTo(4 / 2, 6);
    expect(rows.O.textContent).toContain('≠');
    expect(rows.H.textContent).not.toContain('≠');
    for (const t of el.querySelectorAll('[data-testid="chem-element-bars"] text')) expect(parseFloat(t.style.fontSize)).toBeGreaterThanOrEqual(12);
  });
});

describe('rearrangement run in a mounted tool', () => {
  const stage = (m) => m.container.querySelector('[data-testid="chem-particle-view"] [data-cb-fig="stage"]');
  const status = (m) => m.container.querySelector('[data-testid="chem-particle-view"] [data-testid="chem-stage-status"]').textContent;
  const click = (m, testid) => React.act(() => { m.container.querySelector('[data-testid="chem-particle-view"] [data-testid="' + testid + '"]').click(); });
  const transforms = (m) => [...stage(m).querySelectorAll('[data-pv-side="left"] [data-stage-atom]')].map((g) => g.getAttribute('transform'));
  const state = (coefficients) => ({ subtool: 'balance', _everPicked: true, equation: 'Water Formation', coefficients });

  it('reduced motion: one press shows the finished picture and its sentence at once', () => {
    const H = rafHarness(true);
    const m = mount(state([1, 1, 1]));
    expect(stage(m).getAttribute('data-stage-phase')).toBe('idle');
    expect(status(m)).toBe('Press the button to see where each atom goes.');
    click(m, 'chem-stage-run');
    expect(stage(m).getAttribute('data-stage-phase')).toBe('done');
    expect(H.pending()).toBe(0);
    expect(status(m)).toBe('Left over with no place to go: 1 O. Atoms cannot be made or destroyed, so this is not balanced yet.');
    expect(stage(m).querySelectorAll('[data-stage-state="leftover"]').length).toBe(1);
    expect(stage(m).querySelectorAll('[data-stage-state="moved"]').length).toBe(3);
    expect(stage(m).querySelector('svg').getAttribute('aria-label')).toContain('After rearranging: Left over with no place to go: 1 O.');
    expect(stage(m).textContent).toContain('Left over: 1');
  });

  it('with motion: starts as written, moves, ends on the same outcome, and can be reset and rerun', () => {
    const H = rafHarness(false);
    const m = mount(state([2, 1, 2]));
    const home = transforms(m);
    expect(home.length).toBe(6);
    click(m, 'chem-stage-run');
    expect(stage(m).getAttribute('data-stage-phase')).toBe('running');
    expect(H.pending()).toBe(1);
    H.step(1000); H.step(2200);                            // 1.2 s into the run
    const mid = transforms(m);
    expect(mid).not.toEqual(home);
    expect(mid.length).toBe(6);
    H.step(1000 + 60000);
    expect(stage(m).getAttribute('data-stage-phase')).toBe('done');
    expect(H.pending()).toBe(0);
    expect(status(m)).toBe('All 6 atoms moved into the products. None left over. None missing.');
    // Every reactant atom now sits exactly on a product place of its own element.
    const places = [...stage(m).querySelectorAll('[data-pv-side="right"] [data-stage-atom]')].map((g) => g.getAttribute('data-stage-atom') + '@' + g.getAttribute('transform'));
    const landed = [...stage(m).querySelectorAll('[data-pv-side="left"] [data-stage-atom]')].map((g) => g.getAttribute('data-stage-atom') + '@' + g.getAttribute('transform'));
    expect(landed.slice().sort()).toEqual(places.slice().sort());
    click(m, 'chem-stage-reset');
    expect(stage(m).getAttribute('data-stage-phase')).toBe('idle');
    expect(transforms(m)).toEqual(home);
    click(m, 'chem-stage-run');
    expect(stage(m).getAttribute('data-stage-phase')).toBe('running');
  });

  it('changing a coefficient mid-run stops the run; leaving the tool cancels the frame and the listener', () => {
    const H = rafHarness(false);
    const m = mount(state([2, 1, 2]));
    click(m, 'chem-stage-run');
    H.step(10); H.step(600);
    const before = H.cancelled();
    React.act(() => { m.container.querySelector('button[aria-label="Increase coefficient for O₂"]').click(); });
    expect(stage(m).getAttribute('data-stage-phase')).toBe('idle');
    expect(H.cancelled()).toBeGreaterThan(before);
    expect(m.container.querySelectorAll('[data-testid="chem-particle-view"] [data-pv-slot="1"]').length).toBe(2);
    click(m, 'chem-stage-run');
    H.step(10); H.step(500);
    const again = H.cancelled();
    React.act(() => { m.root.unmount(); });
    expect(H.cancelled()).toBeGreaterThan(again);
    expect(H.listeners.length).toBe(0);
    expect(() => H.step(9000)).not.toThrow();
  });

  it('turning reduced motion on mid-run jumps to the finished picture', () => {
    const H = rafHarness(false);
    const m = mount(state([2, 1, 2]));
    click(m, 'chem-stage-run');
    H.step(10); H.step(300);
    expect(stage(m).getAttribute('data-stage-phase')).toBe('running');
    H.mq.matches = true;
    React.act(() => { H.listeners.forEach((fn) => fn({ matches: true })); });
    H.step(400);
    expect(stage(m).getAttribute('data-stage-phase')).toBe('done');
    expect(H.pending()).toBe(0);
  });

  it('a correct check plays the rearrangement once; opening the tab on saved feedback does not', () => {
    const H = rafHarness(false);
    const m = mount(state([2, 1, 2]));
    const checkBtn = [...m.container.querySelectorAll('button')].find((b) => /Check$/.test(b.textContent.trim()));
    React.act(() => { checkBtn.click(); });
    expect(stage(m).getAttribute('data-stage-phase')).toBe('running');
    H.step(0); H.step(60000);
    expect(stage(m).getAttribute('data-stage-phase')).toBe('done');
    const m2 = mount({ ...state([2, 1, 2]), feedback: { correct: true, msg: 'ok' } });
    expect(stage(m2).getAttribute('data-stage-phase')).toBe('idle');
  });

  it('gives no XP for running the animation', () => {
    rafHarness(true);
    const awards = [];
    const container = document.createElement('div');
    document.body.appendChild(container);
    function Host() {
      const [td, setTd] = React.useState({ chemBalance: state([2, 1, 2]) });
      return window.StemLab._registry.chemBalance.render(makeCtx({ toolData: td, awardXP: (...a) => awards.push(a), setToolData: (fn) => setTd((prev) => (typeof fn === 'function' ? fn(prev) : fn)) }));
    }
    const root = ReactDOMClient.createRoot(container);
    React.act(() => { root.render(React.createElement(Host)); });
    mounted.push({ container, root });
    React.act(() => { container.querySelector('[data-testid="chem-stage-run"]').click(); });
    expect(container.querySelector('[data-cb-fig="stage"]').getAttribute('data-stage-phase')).toBe('done');
    expect(awards).toEqual([]);
  });
});

describe('reaction types', () => {
  it('every example equation in the bank parses and is balanced (the picture can account for every atom)', () => {
    const all = P.REACTION_TYPES.flatMap((rt) => rt.examples.map((ex) => ex.eq));
    expect(all.length).toBe(15);
    for (const eq of all) {
      const parsed = S.parseEquation(eq);
      expect(parsed, eq).not.toBeNull();
      const out = S.outcome(S.scene(parsed.left, parsed.right));
      expect(out.balanced, eq).toBe(true);
    }
    // Hand count for one: BaCl2 + Na2SO4 -> BaSO4 + 2 NaCl has 3 + 7 = 10 atoms on each side.
    const out = S.outcome(S.scene(...Object.values(S.parseEquation('BaCl₂ + Na₂SO₄ → BaSO₄ + 2NaCl'))));
    expect([out.leftTotal, out.rightTotal]).toEqual([10, 10]);
  });

  it('draws each of the five patterns from its own pattern text, with lettered atoms', () => {
    const expected = { synthesis: ['A', 'B', 'A', 'B'], decomposition: ['A', 'B', 'A', 'B'], single: ['A', 'B', 'C', 'A', 'C', 'B'], double: ['A', 'B', 'C', 'D', 'A', 'D', 'C', 'B'] };
    for (const [id, letters] of Object.entries(expected)) {
      const card = sub('reactions', { _rxnOpen: id }).querySelector('[data-testid="chem-rxn-pattern-' + id + '"]');
      const left = [...card.querySelectorAll('[data-pv-side="left"] [data-stage-atom]')].map((g) => g.textContent);
      const right = [...card.querySelectorAll('[data-pv-side="right"] [data-stage-atom]')].map((g) => g.textContent);
      expect(left.concat(right), id).toEqual(letters);
      expect(card.querySelector('[data-testid="chem-stage-run"]')).not.toBeNull();
    }
    // Combustion is the real methane equation: CH4 + 2 O2 -> CO2 + 2 H2O, 9 atoms a side.
    const comb = sub('reactions', { _rxnOpen: 'combustion' }).querySelector('[data-testid="chem-rxn-pattern-combustion"]');
    expect(comb.querySelectorAll('[data-pv-side="left"] [data-stage-atom]').length).toBe(9);
    expect(comb.querySelectorAll('[data-pv-side="right"] [data-stage-atom]').length).toBe(9);
    expect(comb.querySelectorAll('[data-pv-side="left"][data-pv-atoms="2"]').length).toBe(2);   // two O2
  });

  it('the classify picture appears only after the student has answered', () => {
    const q = { eq: '2KClO₃ → 2KCl + 3O₂', type: 'decomposition', label: 'Decomposition' };
    const before = sub('reactions', { _classifyQ: q, _classifyFb: null });
    expect(before.querySelector('[data-testid="chem-classify-picture"]')).toBeNull();
    expect(before.querySelectorAll('[data-stage-atom]').length).toBe(0);
    const after = sub('reactions', { _classifyQ: q, _classifyFb: 'synthesis' });
    const pic = after.querySelector('[data-testid="chem-classify-picture"]');
    expect(pic).not.toBeNull();
    expect(pic.textContent).toContain('Kinds of substance going in: 1. Coming out: 2.');
    // 2 KClO3 = 10 atoms in; 2 KCl + 3 O2 = 4 + 6 = 10 atoms out.
    expect(pic.querySelectorAll('[data-pv-side="left"] [data-stage-atom]').length).toBe(10);
    expect(pic.querySelectorAll('[data-pv-side="right"] [data-stage-atom]').length).toBe(10);
  });

  it('a saved classify question with no text or an unknown type starts over instead of crashing', () => {
    for (const bad of [{ eq: { toString: null }, type: 'double' }, { eq: 'H₂ + O₂ → H₂O', type: 'nope' }, 'text', 7]) {
      const el = sub('reactions', { _classifyQ: bad, _classifyFb: 'double' });
      expect(el.textContent).toContain('Start');
      expect(el.querySelector('[data-testid="chem-classify-picture"]')).toBeNull();
    }
  });
});

describe('stoichiometry', () => {
  it('composition bars are drawn to scale from the formula (hand-worked H2SO4)', () => {
    // H2SO4: 2 H, 1 S, 4 O = 7 atoms; mass 2*1.008 + 32.065 + 4*15.999 = 98.077.
    const shares = S.compositionShares(P.parseFormula('H2SO4').elems, P.ELEMENTS);
    expect(shares.atoms).toBe(7);
    expect(shares.mass).toBeCloseTo(98.077, 3);
    const byEl = Object.fromEntries(shares.rows.map((r) => [r.el, r]));
    expect(byEl.H.atomShare).toBeCloseTo(2 / 7, 9);
    expect(byEl.H.massShare).toBeCloseTo(2.016 / 98.077, 9);
    expect(byEl.O.massShare).toBeCloseTo(63.996 / 98.077, 9);
    const fig = sub('stoich', { _stoichFormula: 'H2SO4' }).querySelector('[data-testid="chem-composition"]');
    const rects = [...fig.querySelectorAll('svg rect')].map((r) => ({ y: Number(r.getAttribute('y')), w: Number(r.getAttribute('width')) }));
    const row = (y) => rects.filter((r) => r.y === y).map((r) => r.w);
    const atomsRow = row(19), massRow = row(75);
    expect(atomsRow.map((w) => w / 300)).toEqual([2 / 7, 1 / 7, 4 / 7].map((v) => expect.closeTo(v, 6)));
    expect(massRow.map((w) => w / 300)).toEqual([2.016 / 98.077, 32.065 / 98.077, 63.996 / 98.077].map((v) => expect.closeTo(v, 6)));
    expect(atomsRow.reduce((a, b) => a + b, 0)).toBeCloseTo(300, 6);
    expect(massRow.reduce((a, b) => a + b, 0)).toBeCloseTo(300, 6);
    expect(fig.querySelector('svg').getAttribute('aria-label')).toContain('Share of the mass: H 2.1%, S 32.7%, O 65.3%.');
    expect(fig.textContent).toContain('H: 2 of the 7 atoms, 2.1% of the mass.');
    // The mass percentages agree with the chips the tool already printed.
    const chips = sub('stoich', { _stoichFormula: 'H2SO4' }).textContent;
    expect(chips).toContain('65.3%');
  });

  it('one-element formulas and bad formulas do not break the bars', () => {
    expect(sub('stoich', { _stoichFormula: 'O2' }).querySelector('[data-testid="chem-composition"]').textContent).toContain('Every atom here is O, so all of the mass is O.');
    expect(sub('stoich', { _stoichFormula: 'Xx9' }).querySelector('[data-testid="chem-composition"]')).toBeNull();
    expect(S.compositionShares(null, P.ELEMENTS)).toEqual({ rows: [], atoms: 0, mass: 0 });
    expect(S.compositionShares({ H: 'two', __proto__: 4, Zz: 3 }, P.ELEMENTS).rows).toEqual([]);
  });

  it('yield bars: each reactant\'s possible product to scale, with the limit line (hand-worked ammonia)', () => {
    // N2 + 3 H2 -> 2 NH3. 28.014 g N2 = 1 mol -> could make 2 mol NH3.
    // 3.024 g H2 = 1.5 mol -> 1.5 * 2/3 = 1 mol NH3. So H2 limits at 1 mol.
    const yr = P.balanceEquation('N2 + H2 -> NH3');
    expect(yr.coefficients).toEqual([1, 3, 2]);
    const fig = sub('stoich', { _yieldInput: 'N2 + H2 -> NH3', _yieldResult: yr, _yieldGrams: { 0: '28.014', 1: '3.024' } }).querySelector('[data-testid="chem-yield-bars"]');
    expect(fig).not.toBeNull();
    const rows = [...fig.querySelectorAll('[data-yield-formula]')];
    expect(rows.map((g) => g.getAttribute('data-yield-formula'))).toEqual(['N2', 'H2']);
    const widths = (g) => [...g.querySelectorAll('rect')].map((r) => Number(r.getAttribute('width')));
    const [n2Full, n2Used] = widths(rows[0]);
    const [h2Full, h2Used] = widths(rows[1]);
    expect(n2Full).toBeCloseTo(300, 6);            // the longest bar spans the frame
    expect(h2Full).toBeCloseTo(150, 6);            // 1 mol against 2 mol
    expect(n2Used).toBeCloseTo(150, 6);            // only half of the N2 bar is used
    expect(h2Used).toBeCloseTo(150, 6);
    const marks = [...fig.querySelectorAll('line[data-yield-limit]')];
    expect(marks.length).toBe(2);
    for (const mark of marks) expect(Number(mark.getAttribute('x1'))).toBeCloseTo(160, 6);   // 10 + 150
    expect(fig.textContent).toContain('N2 could make 2 mol NH3');
    expect(fig.textContent).toContain('H2 could make 1 mol NH3');
    expect(fig.textContent).toContain('Limit: 1 mol NH3');
    // Nothing is drawn until every reactant has an amount.
    expect(sub('stoich', { _yieldInput: 'N2 + H2 -> NH3', _yieldResult: yr, _yieldGrams: { 0: '28.014' } }).querySelector('[data-testid="chem-yield-bars"]')).toBeNull();
    expect(sub('stoich', { _yieldInput: 'N2 + H2 -> NH3', _yieldResult: yr, _yieldGrams: { 0: '0', 1: '0' } }).querySelector('[data-testid="chem-yield-bars"]')).toBeNull();
  });

  it('the bench shows the student\'s molecules before the forecast and the model\'s outcome only after', () => {
    const open = { _showLimitingBench: true, _benchPreset: 'methane', _benchCountA: 3, _benchCountB: 4 };
    const before = sub('stoich', open).querySelector('[data-testid="chem-bench-stage"]');
    // 3 CH4 (15 atoms) and 4 O2 (8 atoms); nothing on the "after" side yet.
    expect(before.querySelectorAll('[data-pv-side="left"] [data-stage-atom]').length).toBe(23);
    expect(before.querySelectorAll('[data-pv-side="right"] [data-stage-atom]').length).toBe(0);
    expect(before.textContent).not.toMatch(/CO₂|H₂O|left over/);
    expect(before.querySelector('[data-testid="chem-stage-run"]')).toBeNull();
    const after = sub('stoich', { ...open, _benchForecast: 'B', _benchRevealed: true }).querySelector('[data-testid="chem-bench-stage"]');
    // O2 limits: 4 / 2 = 2 reactions -> 2 CO2 + 4 H2O, and 3 - 2 = 1 CH4 left over. 6 + 12 + 5 = 23 atoms again.
    expect(after.querySelectorAll('[data-pv-side="right"] [data-stage-atom]').length).toBe(23);
    expect(after.textContent).toContain('2 × CO₂');
    expect(after.textContent).toContain('4 × H₂O');
    expect(after.textContent).toContain('1 × CH₄ left over');
    const sim = P.simulateLimitingBench('methane', 3, 4);
    expect([sim.wholeCycles, sim.excessA, sim.excessB]).toEqual([2, 1, 0]);
    // The left-over molecule travels whole: its five atoms keep their formation in every frame.
    const scene = S.scene(
      [{ label: 'CH₄', count: 3, atoms: [{ el: 'C', n: 1 }, { el: 'H', n: 4 }] }, { label: 'O₂', count: 4, atoms: [{ el: 'O', n: 2 }] }],
      [{ label: 'CO₂', count: 2, atoms: [{ el: 'C', n: 1 }, { el: 'O', n: 2 }] }, { label: 'H₂O', count: 4, atoms: [{ el: 'H', n: 2 }, { el: 'O', n: 1 }] }, { label: 'CH₄', count: 1, atoms: [{ el: 'C', n: 1 }, { el: 'H', n: 4 }], tag: 'leftover' }]);
    const lay = S.layout(scene, 760); const plan = S.plan(lay);
    expect(plan.leftover).toEqual([]); expect(plan.missing).toEqual([]);
    const third = lay.mols.filter((mol) => mol.side === 'left' && mol.k === 5)[2].atoms;
    expect(third.every((i) => plan.rigid[i])).toBe(true);
    const offsets = (frame) => third.map((i) => [frame[i].x - frame[third[0]].x, frame[i].y - frame[third[0]].y].map((v) => Math.round(v * 1000) / 1000));
    const rest = offsets(S.frame(lay, plan, 0));
    for (const t of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) expect(offsets(S.frame(lay, plan, t))).toEqual(rest);
  });
});
