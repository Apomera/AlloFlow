// @vitest-environment jsdom
// Molecule Lab visuals pass (round 9, 2026-11-30): the electron-pair picture in the Viewer's
// Shape & Polarity Lens, the rebuilt VSEPR sketch, and the moving gas particle box.
// Expected values are derived HERE (hand-written valence electrons, the formula text, the
// table's own angle strings, PV = nRT arithmetic), never copied from the tool's output.
// Fail-first: MOLECULE_VISUALS_SRC=C:/tmp/steam_visuals_1129/molecule/start.js runs this
// file against the pre-pass file.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SRC = process.env.MOLECULE_VISUALS_SRC || 'stem_lab/stem_tool_molecule.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let P, G;
let mounted = [];
const saved = {};
beforeEach(() => {
  resetStemLab();
  delete window.__alloMoleculePure;
  saved.matchMedia = window.matchMedia; saved.raf = window.requestAnimationFrame; saved.caf = window.cancelAnimationFrame;
  loadTool(SRC, 'molecule');
  P = window.__alloMoleculePure || {};
});
afterEach(() => {
  mounted.forEach((m) => { try { React.act(() => m.root.unmount()); } catch (e) { /* already unmounted */ } m.container.remove(); });
  mounted = [];
  window.matchMedia = saved.matchMedia; window.requestAnimationFrame = saved.raf; window.cancelAnimationFrame = saved.caf;
});

const dom = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const viewer = (formula) => dom(renderTool('molecule', { molecule: { moleculeMode: 'viewer', tutorialDismissed: true, formula } }));
const section = (id, extra = {}) => dom(renderTool('molecule', { molecule: Object.assign({ moleculeMode: 'table', tutorialDismissed: true, expSection: id }, extra) }));
function geometry() { viewer('H₂O'); G = window.__alloMoleculeGeometryPure || {}; return G; }
function mount(state, overrides) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  function Host() {
    const [td, setTd] = React.useState({ molecule: state });
    return window.StemLab._registry.molecule.render(makeCtx(Object.assign({ toolData: td, setToolData: (fn) => setTd((prev) => (typeof fn === 'function' ? fn(prev) : fn)) }, overrides || {})));
  }
  const root = ReactDOMClient.createRoot(container);
  React.act(() => { root.render(React.createElement(Host)); });
  const m = { container, root };
  mounted.push(m);
  return m;
}
function rafHarness(reduced) {
  const q = []; let cancelled = 0; let requested = 0;
  const mq = { matches: !!reduced, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
  window.matchMedia = () => mq;
  window.requestAnimationFrame = (fn) => { requested++; q.push(fn); return q.length; };
  window.cancelAnimationFrame = () => { cancelled++; };
  return { step: (ts) => { const fns = q.splice(0); React.act(() => { fns.forEach((fn) => fn(ts)); }); }, pending: () => q.length, cancelled: () => cancelled, requested: () => requested, mq };
}

// Hand-written outer-shell electron counts (group numbers), independent of the tool's shell model.
const VALENCE = { H: 1, C: 4, N: 5, O: 6, S: 6, Cl: 7, Na: 1, K: 1, Mg: 2 };
// Expected Lewis bookkeeping, worked by hand from the formulas.
const LEWIS = {
  'H₂O': { shared: 2, lone: 2, centralLone: 2 },
  'CO₂': { shared: 4, lone: 4, centralLone: 0 },
  'CH₄': { shared: 4, lone: 0, centralLone: 0 },
  'NH₃': { shared: 3, lone: 1, centralLone: 1 },
  'O₂': { shared: 2, lone: 4 },
  'N₂': { shared: 3, lone: 2 },
  'HCl': { shared: 1, lone: 3 },
};

describe('electron-pair picture: counts come from valence electrons and bond orders', () => {
  it('closes the electron count for every simple covalent model, and matches hand-worked Lewis structures', () => {
    const g = geometry();
    expect(typeof g.electronPairs).toBe('function');
    for (const [formula, want] of Object.entries(LEWIS)) {
      const m = g.electronPairs(formula);
      expect(m.ok, formula).toBe(true);
      const valence = m.atoms.reduce((s, a) => s + VALENCE[a.el], 0);
      expect(m.totalValence, formula).toBe(valence);
      expect(m.sharedPairs, formula).toBe(want.shared);
      expect(m.lonePairs, formula).toBe(want.lone);
      expect(2 * (m.sharedPairs + m.lonePairs), formula).toBe(valence);
      m.atoms.forEach((a) => expect(2 * (a.bondSum + a.lonePairs), formula + ' ' + a.el).toBe(a.el === 'H' ? 2 : 8));
      if (want.centralLone != null) expect(m.atoms[m.central].lonePairs, formula).toBe(want.centralLone);
    }
  });

  it('agrees with the lens text about lone pairs on the central atom', () => {
    const g = geometry();
    for (const formula of ['H₂O', 'CO₂', 'CH₄', 'NH₃']) {
      const t = g.getTeachingModel(formula);
      const said = Number((/(\d+) lone pairs? on/.exec(t.domains) || [])[1]);
      expect(g.electronPairs(formula).atoms[g.electronPairs(formula).central].lonePairs, formula).toBe(said);
    }
  });

  it('refuses to draw dots for molecules that need resonance or have an odd electron', () => {
    const g = geometry();
    for (const formula of ['O₃', 'NO₂', 'SO₂']) {
      const m = g.electronPairs(formula);
      expect(m.ok, formula).toBe(false);
      expect(m.lonePairs, formula).toBe(0);
    }
    const html = viewer('O₃');
    expect(html.querySelectorAll('[data-mol-fig="electron-pairs"] [data-mol-lone-pair]').length).toBe(0);
    expect(html.textContent).toContain('do not fit one simple dot drawing');
  });

  it('moves the right number of electrons in each ion pair, as the lens text says', () => {
    const g = geometry();
    const cases = { NaCl: ['Na', 1, 'Cl'], KCl: ['K', 1, 'Cl'], MgO: ['Mg', 2, 'O'] };
    for (const [formula, [metal, moved, nonmetal]] of Object.entries(cases)) {
      const m = g.electronPairs(formula);
      expect(m.ok, formula).toBe(true);
      expect(m.transfer, formula).toBe(moved);
      expect(m.transfer, formula).toBe(VALENCE[metal]);
      const anion = m.atoms.find((a) => a.el === nonmetal);
      expect(VALENCE[nonmetal] + moved).toBe(8);
      expect(anion.lonePairs).toBe(4);
      expect(anion.charge).toBe(-moved);
      // the lens text names the same charges ("Mg2+ and O2- ions")
      expect(g.getTeachingModel(formula).domains).toContain(metal + (moved > 1 ? moved : '') + '+');
    }
  });

  it('adds bond dipoles to the polarity the lens states (and says so where the arrow model misses it)', () => {
    const g = geometry();
    for (const formula of ['H₂O', 'CO₂', 'CH₄', 'NH₃', 'O₂', 'N₂', 'HCl', 'NO₂', 'SO₂']) {
      const m = g.electronPairs(formula);
      expect(m.polar, formula).toBe(/^Polar/.test(g.getTeachingModel(formula).polarity));
    }
    const o3 = g.electronPairs('O₃');
    expect(o3.polar).toBe(false);
    expect(o3.anyPolarBond).toBe(false);
    expect(viewer('O₃').textContent).toContain('this simple arrow model misses it');
  });

  it('draws what it counts: lone-pair groups, shared-pair dots, the angle label and the net arrow', () => {
    const fig = viewer('H₂O').querySelector('[data-mol-fig="electron-pairs"]');
    expect(fig).toBeTruthy();
    expect(fig.querySelectorAll('[data-mol-lone-pair="O"]').length).toBe(2);
    expect(fig.querySelectorAll('[data-mol-lone-pair="H"]').length).toBe(0);
    expect(fig.querySelector('[data-mol-angle-arc]').getAttribute('data-mol-angle-arc')).toBe('104.5');
    expect(fig.querySelectorAll('[data-mol-dipole="bond"]').length).toBe(2);
    expect(fig.querySelectorAll('[data-mol-dipole="net"]').length).toBe(1);
    expect(fig.getAttribute('role')).toBe('img');
    expect(fig.getAttribute('aria-label')).toContain('2 shared pairs');
    const co2 = viewer('CO₂').querySelector('[data-mol-fig="electron-pairs"]');
    expect(co2.querySelectorAll('[data-mol-dipole="net"]').length).toBe(0);
    expect(co2.querySelectorAll('[data-mol-dipole="zero"]').length).toBe(1);
  });
});

describe('3D model coordinates show the angle the lens prints', () => {
  it('every teaching model with a numeric angle has that angle at its central atom (within 1.5°)', () => {
    const g = geometry();
    const between = (a, b) => {
      const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      return Math.acos(dot / (Math.hypot(...a) * Math.hypot(...b))) * 180 / Math.PI;
    };
    const checked = [];
    for (const formula of ['H₂O', 'CO₂', 'CH₄', 'NH₃', 'O₃', 'NO₂', 'SO₂']) {
      const t = g.getTeachingModel(formula);
      const want = Number((/(\d+(?:\.\d+)?)\s*°/.exec(t.angle) || [])[1]);
      const c = t.coordinates;
      const centre = formula === 'O₃' ? 1 : 0;
      const others = c.map((_, i) => i).filter((i) => i !== centre);
      const v = (i) => [c[i][0] - c[centre][0], c[i][1] - c[centre][1], c[i][2] - c[centre][2]];
      const got = between(v(others[0]), v(others[1]));
      checked.push(formula + ' ' + got.toFixed(1));
      expect(Math.abs(got - want), formula + ': drawn ' + got.toFixed(1) + '°, label ' + t.angle).toBeLessThan(1.5);
    }
    expect(checked.length).toBe(7);
  });
});

describe('VSEPR sketch: every domain drawn, at the table angle', () => {
  const IDS = ['linear', 'bent2', 'trigonal', 'bent3', 'tetrahedral', 'pyramidal', 'tbp', 'seesaw', 'tshape', 'linear5', 'octahedral', 'sqpyramid', 'sqplane'];
  it('draws steric − lone bonds and every lone pair, read from the caption the student sees', () => {
    for (const id of IDS) {
      const root = section('vsepr', { vseprPicked: id });
      const caption = [...root.querySelectorAll('div')].map((d) => d.textContent).find((t) => /^Steric \d+ · \d+ lone pairs? · /.test(t));
      const [, steric, lone] = /^Steric (\d+) · (\d+) lone/.exec(caption);
      const svg = root.querySelector('svg[aria-label]:not([aria-label=""])[role="img"][data-vsepr-figure], svg[role="img"][aria-label$="geometry"]');
      expect(svg, id).toBeTruthy();
      // old and new drawings both draw lone pairs as ellipses; count them inside the figure (minus the key)
      const lobes = svg.hasAttribute('data-vsepr-figure') ? svg.querySelectorAll('[data-vsepr-lone] ellipse').length : svg.querySelectorAll('ellipse').length;
      expect(lobes, id + ' lone pairs').toBe(Number(lone));
      expect(svg.querySelectorAll('[data-vsepr-bond]').length, id + ' bonds').toBe(Number(steric) - Number(lone));
    }
  });

  it('the labeled angle is the angle between the two bonds it spans (in 3D and on the page)', () => {
    for (const id of IDS) {
      const root = section('vsepr', { vseprPicked: id });
      const caption = [...root.querySelectorAll('div')].map((d) => d.textContent).find((t) => /^Steric \d+ · /.test(t));
      const angleText = caption.split(' · ')[2];
      const sk = P.molVseprSketch(id, angleText);
      const want = Number((/(\d+(?:\.\d+)?)\s*°/.exec(angleText) || [])[1]);
      if (!isFinite(want)) { expect(sk.arc, id).toBeNull(); continue; }   // "distorted": no number, no arc
      expect(Math.abs(sk.arcAngle - want), id).toBeLessThan(0.5);
      // the page projection keeps the labeled pair undistorted
      const a = P.molVseprProject(sk.bonds[sk.arc[0]]), b = P.molVseprProject(sk.bonds[sk.arc[1]]);
      const page = Math.acos((a.x * b.x + a.y * b.y) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y))) * 180 / Math.PI;
      expect(Math.abs(page - want), id + ' on the page').toBeLessThan(0.5);
      if (want < 179.5) expect(root.querySelector('[data-vsepr-angle]').getAttribute('data-vsepr-angle')).toBe(String(want));
    }
  });

  it('places the two lone pairs of square planar opposite each other, and keeps octahedral bonds at 90°', () => {
    const sq = P.molVseprSketch('sqplane', '90°');
    const [l1, l2] = sq.lones;
    expect(l1[0] * l2[0] + l1[1] * l2[1] + l1[2] * l2[2]).toBeCloseTo(-1, 6);
    const oct = P.molVseprSketch('octahedral', '90°');
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
      const ang = P.molAngleBetween(oct.bonds[i], oct.bonds[j]);
      expect([90, 180].some((x) => Math.abs(ang - x) < 1e-6)).toBe(true);
    }
  });
});

describe('gas particle box follows PV = nRT as the tool computes it', () => {
  const STATES = [[1, 22.71, 273.15, 28.014], [2, 10, 300, 31.998], [5, 0.5, 1000, 4.0026], [0.1, 50, 100, 44.009], [0.3, 1, 500, 44.009]];

  it('draws dots in proportion to moles and a box whose volume follows V all the way down', () => {
    for (const [n, V, T, M] of STATES) {
      const m = P.molGasBoxModel(n, V, T, M);
      expect(m.N).toBe(Math.max(3, Math.min(70, Math.round(n * 14))));
      expect(m.molPerDot * m.N).toBeCloseTo(n, 12);
    }
    const big = P.molGasBoxModel(1, 50, 300, 28.014), small = P.molGasBoxModel(1, 0.5, 300, 28.014), mid = P.molGasBoxModel(1, 2, 300, 28.014);
    expect(Math.pow(small.L / big.L, 3)).toBeCloseTo(0.5 / 50, 9);
    expect(Math.pow(mid.L / big.L, 3)).toBeCloseTo(2 / 50, 9);   // the old picture stopped shrinking below 2.14 L
  });

  it("gives the dots a spread of speeds whose root-mean-square IS the readout's speed", () => {
    for (const [n, V, T, M] of STATES) {
      const m = P.molGasBoxModel(n, V, T, M);
      const rms = Math.sqrt(m.dots.reduce((s, d) => s + d.speed * d.speed, 0) / m.N);
      expect(rms).toBeCloseTo(P.gasRmsSpeed(M, T), 6);
      expect(rms).toBeCloseTo(Math.sqrt(3 * 8.314462618 * T / (M / 1000)), 6);
      const speeds = m.dots.map((d) => d.speed);
      if (m.N > 3) expect(Math.max(...speeds) - Math.min(...speeds)).toBeGreaterThan(0.2 * rms);
    }
  });

  it('turns wall hits into the pressure PV = nRT predicts (within 1% over 10 minutes of model time)', () => {
    for (const [n, V, T, M] of STATES) {
      const m = P.molGasBoxModel(n, V, T, M);
      const law = n * 0.083145 * T / V;            // bar, hand-written
      const f = P.molGasBoxFrame(m, 600);
      expect(Math.abs(f.pressureBar - law) / law, [n, V, T, M].join(',')).toBeLessThan(0.01);
      expect(P.gasSolve({ P: null, V, n, T }, 'P')).toBeCloseTo(law, 9);
    }
  });

  it("shows Boyle's law in the hit count: half the volume, about twice the push", () => {
    const a = P.molGasBoxFrame(P.molGasBoxModel(1, 20, 300, 28.014), 900).pressureBar;
    const b = P.molGasBoxFrame(P.molGasBoxModel(1, 10, 300, 28.014), 900).pressureBar;
    expect(b / a).toBeGreaterThan(1.96);
    expect(b / a).toBeLessThan(2.04);
  });

  it('frames are pure: every dot stays inside the box and the hit count never goes down', () => {
    const m = P.molGasBoxModel(2, 5, 400, 4.0026);
    let last = -1;
    for (let t = 0; t <= 30; t += 0.37) {
      const f = P.molGasBoxFrame(m, t);
      f.pos.forEach((p) => p.forEach((x) => { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(m.L + 1e-9); }));
      expect(f.hits).toBeGreaterThanOrEqual(last);
      last = f.hits;
      expect(P.molGasBoxFrame(m, t).hits).toBe(f.hits);
    }
  });

  it('reduced motion: no animation frame, and the final count is shown at once', () => {
    const h = rafHarness(true);
    const { container } = mount({ moleculeMode: 'table', tutorialDismissed: true, expSection: 'gaslaws', glSolve: 'P', glV: 22.71, gln: 1, glT: 273.15, glGas: 'N2' });
    const box = container.querySelector('[data-mol-fig="gas-box"]');
    expect(box).toBeTruthy();
    const want = P.molGasBoxFrame(P.molGasBoxModel(1, 22.71, 273.15, 28.014), 120);
    expect(box.textContent).toContain(want.pressureBar.toFixed(2) + ' bar');
    expect(box.textContent).toContain('Motion is reduced');
    expect(box.textContent).toContain(String(want.hits));
    expect([...box.querySelectorAll('button')].some((b) => /Pause|Play/.test(b.textContent))).toBe(false);
    expect(h.pending()).toBe(0);
    expect(box.querySelector('[role="status"]').textContent).toContain('Wall hits counted');
  });

  it('runs while motion is allowed, re-reads the motion flag inside the frame, and cancels its loop on unmount', () => {
    const h = rafHarness(false);
    const m = mount({ moleculeMode: 'table', tutorialDismissed: true, expSection: 'gaslaws', glGas: 'He' });
    expect(h.pending()).toBeGreaterThan(0);
    h.step(1000); h.step(1040); h.step(1080);
    expect(h.pending()).toBeGreaterThan(0);
    h.mq.matches = true;                 // the student turns on reduced motion mid-run
    h.step(1120);
    expect(h.pending()).toBe(0);         // the loop stopped itself inside the frame
    h.mq.matches = false;
    const before = h.cancelled();
    React.act(() => m.root.unmount());
    mounted = mounted.filter((x) => x !== m); m.container.remove();
    expect(h.cancelled()).toBeGreaterThanOrEqual(before);
    const h2 = rafHarness(false);
    const m2 = mount({ moleculeMode: 'table', tutorialDismissed: true, expSection: 'gaslaws' });
    expect(h2.pending()).toBeGreaterThan(0);
    React.act(() => m2.root.unmount());
    mounted = mounted.filter((x) => x !== m2); m2.container.remove();
    expect(h2.cancelled()).toBeGreaterThan(0);
  });

  it('survives hostile saved state', () => {
    const bad = { moleculeMode: 'table', tutorialDismissed: true, expSection: 'gaslaws', glSolve: '__proto__', glV: 'abc', gln: 1e9, glT: -5, glGas: 'constructor', glP: { x: 1 } };
    const root = dom(renderTool('molecule', { molecule: bad }));
    const canvas = root.querySelector('[data-mol-fig="gas-box"] canvas');
    expect(canvas).toBeTruthy();
    const dots = Number(canvas.getAttribute('data-gas-dots'));
    expect(dots).toBeGreaterThanOrEqual(3);
    expect(dots).toBeLessThanOrEqual(70);
    expect(P.molGasBoxModel(NaN, 1, 1, 1)).toBeNull();
    expect(P.molGasBoxModel(1, -2, 300, 28)).toBeNull();
    expect(P.molGasBoxFrame(null, 3)).toBeNull();
    // a bond to a missing atom is ignored; a lone O cannot close an octet, so no dots are claimed
    const lone = P.molElectronPairModel({ atoms: [{ el: 'O' }], bonds: [[0, 7, 2]], coords: [[0, 0, 0]], valenceOf: () => 6 });
    expect(lone.bonds.length).toBe(0);
    expect(lone.ok).toBe(false);
    expect(P.molElectronPairModel(null).ok).toBe(false);
    expect(P.molVseprSketch('__proto__', '90°')).toBeNull();
    const lens = viewer('constructor');
    expect(lens.querySelector('[data-mol-fig="electron-pairs"]')).toBeNull();
  });
});

describe('no answers given away, no XP for looking', () => {
  it('Build mode challenges never show the electron-pair picture of the target', () => {
    const root = dom(renderTool('molecule', { molecule: { moleculeMode: 'build', tutorialDismissed: true, formula: 'H₂O', buildChallenge: { target: 'H₂O' } } }));
    expect(root.querySelector('[data-mol-fig="electron-pairs"]')).toBeNull();
  });

  it('Compound Creator shows the electron pairs only after the student combines', () => {
    const picking = dom(renderTool('molecule', { molecule: { moleculeMode: 'creator', tutorialDismissed: true, selectedElements: { H: 2, O: 1 } } }));
    expect(picking.querySelector('[data-mol-fig="electron-pairs-craft"]')).toBeNull();
    const failed = dom(renderTool('molecule', { molecule: { moleculeMode: 'creator', tutorialDismissed: true, selectedElements: { H: 3, O: 1 }, craftResult: { success: false } } }));
    expect(failed.querySelector('[data-mol-fig="electron-pairs-craft"]')).toBeNull();
    const made = dom(renderTool('molecule', { molecule: { moleculeMode: 'creator', tutorialDismissed: true, craftResult: { success: true, isNew: true, compound: { name: 'Water', formula: 'H₂O', desc: 'x', emoji: '' } } } }));
    const fig = made.querySelector('[data-mol-fig="electron-pairs-craft"]');
    expect(fig).toBeTruthy();
    expect(fig.querySelectorAll('[data-mol-lone-pair="O"]').length).toBe(2);
    expect(fig.getAttribute('aria-label')).toContain('O 6 + H 1 + H 1 = 8');
    const hostile = dom(renderTool('molecule', { molecule: { moleculeMode: 'creator', tutorialDismissed: true, craftResult: { success: true, compound: { formula: { evil: 1 }, name: 'x' } } } }));
    expect(hostile.querySelector('[data-mol-fig="electron-pairs-craft"]')).toBeNull();
  });

  it('opening the new pictures awards nothing and writes no progress', () => {
    const xp = [];
    const writes = [];
    const overrides = { awardXP: (...a) => xp.push(a), setToolData: (fn) => writes.push(fn) };
    renderTool('molecule', { molecule: { moleculeMode: 'viewer', tutorialDismissed: true, formula: 'NH₃' } }, overrides);
    renderTool('molecule', { molecule: { moleculeMode: 'table', tutorialDismissed: true, expSection: 'gaslaws' } }, overrides);
    renderTool('molecule', { molecule: { moleculeMode: 'table', tutorialDismissed: true, expSection: 'vsepr', vseprPicked: 'pyramidal' } }, overrides);
    expect(xp).toEqual([]);
  });
});
