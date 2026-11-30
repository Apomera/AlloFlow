// Nuclear Lab visuals pass, 2026-11-29 (round 10): chance-decay run, fission
// branching tree, decay-move card, binding-curve arrows, chart text floor.
// Every picture must equal the numbers beside it, and both must come from the
// lab's own model. Run against the pre-pass file with
//   NUCLEAR_VIS_CANDIDATE=C:/tmp/steam_visuals_1129/nuclearlab/start.js
// to see the fail-first state.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.NUCLEAR_VIS_CANDIDATE || 'stem_lab/stem_tool_nuclearlab.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');

function block(startMark, endMark) {
  const a = SRC.indexOf(startMark);
  const b = a >= 0 ? SRC.indexOf(endMark, a) : -1;
  if (a < 0 || b < 0) throw new Error('block not found: ' + startMark);
  return SRC.slice(a, b + endMark.length);
}
function loadPure() {
  const data = [
    block('  var REACTIONS = [', '\n  ];'),
    block('  var BINDING = [', '\n  ];'),
    block('  var U238_CHAIN = [', '\n  ];'),
    block('  var NK_Z = ', '\n  });'),
    block('  // ── nkVisuals1129 helpers start ──', '// ── nkVisuals1129 helpers end ──'),
  ].join('\n');
  return new Function(data + '\nreturn { REACTIONS, BINDING, U238_CHAIN, NK_CHAIN_XY, nkSeededRandom, nkHalfLifeCurve, nkDecayTimes, nkChanceCount, nkChanceSteps, NK_FISSION_NEUTRONS, nkFissionTree, NK_DECAY_RULES, nkDecayMove, nkBindingAt, nkReactionNuclei };')();
}

describe('pure model helpers', () => {
  const P = loadPure();

  it('replays a chance run exactly from its seed, and different seeds differ', () => {
    expect(P.nkDecayTimes(7, 100)).toEqual(P.nkDecayTimes(7, 100));
    expect(P.nkDecayTimes(7, 100)).not.toEqual(P.nkDecayTimes(8, 100));
    const times = P.nkDecayTimes(1, 400);
    expect(times).toHaveLength(400);
    times.forEach((x) => { expect(Number.isFinite(x)).toBe(true); expect(x).toBeGreaterThan(0); });
  });

  it('survives hostile sizes and seeds', () => {
    for (const n of ['x', -5, NaN, Infinity, 1e9, null, undefined]) {
      const out = P.nkDecayTimes(1, n);
      expect(Array.isArray(out)).toBe(true);
      expect(out.length).toBeLessThanOrEqual(400);
    }
    for (const s of ['x', -1, NaN, 0, 1e20, null]) {
      const out = P.nkDecayTimes(s, 16);
      expect(out).toHaveLength(16);
      out.forEach((x) => expect(Number.isFinite(x)).toBe(true));
    }
  });

  it('counts exactly the nuclei whose decay time has not come, and the chart line equals that count', () => {
    const times = P.nkDecayTimes(3, 100);
    for (const t of [0, 0.25, 1, 2.5, 4, 7, 10]) {
      const left = times.filter((x) => x > t).length;
      expect(P.nkChanceCount(times, t)).toBe(left);
      const steps = P.nkChanceSteps(times, t);
      expect(steps[0]).toEqual([0, 100]);
      expect(steps[steps.length - 1]).toEqual([t, left]);
      // One drop of exactly one nucleus per decay, never a rise.
      for (let i = 1; i < steps.length; i++) {
        expect(steps[i][1]).toBeLessThanOrEqual(steps[i - 1][1]);
        expect(steps[i - 1][1] - steps[i][1]).toBeLessThanOrEqual(1);
        expect(steps[i][0]).toBeGreaterThanOrEqual(steps[i - 1][0]);
      }
      expect(steps.length).toBe(2 + 2 * (100 - left));
    }
  });

  it('uses the lab\'s own half-life curve, and a chance run wanders around it', () => {
    for (const t of [0, 0.5, 1, 2, 3.25, 10]) expect(P.nkHalfLifeCurve(64, t)).toBe(64 * Math.pow(0.5, t));
    expect(P.nkHalfLifeCurve(64, 2)).toBe(16);
    // Averaged over many seeds, the chance count sits on the curve.
    let sum = 0;
    for (let s = 1; s <= 300; s++) sum += P.nkChanceCount(P.nkDecayTimes(s, 100), 1);
    expect(sum / 300).toBeGreaterThan(48);
    expect(sum / 300).toBeLessThan(52);
  });

  it('reads 3 neutrons per fission from the lab\'s own U-235 equation', () => {
    const rx = P.REACTIONS.find((r) => r.id === 'u235');
    expect(rx.eq).toMatch(/\+ 3n$/);
    expect(P.NK_FISSION_NEUTRONS).toBe(3);
  });

  it('branches the fission tree by k: start × k^g, every neutron either starts a fission or is lost', () => {
    for (const rods of [0, 30, 49, 50, 51, 65, 100]) {
      const k = 1.30 - 0.006 * rods;   // the lab's own rod → k formula
      const rows = P.nkFissionTree(k, 6, 4, 24);
      expect(rows).toHaveLength(6);
      rows.forEach((row, g) => {
        expect(row.expected).toBeCloseTo(4 * Math.pow(k, g), 10);
        expect(row.drawn).toBe(Math.min(24, Math.round(row.expected)));
        expect(row.nodes).toHaveLength(row.drawn);
        const next = rows[g + 1];
        row.nodes.forEach((node) => {
          expect(node.caused.length + node.lost).toBe(next ? 3 : 0);
          expect(node.lost).toBeGreaterThanOrEqual(0);
        });
        if (next) {
          const caused = row.nodes.reduce((a, n) => a + n.caused.length, 0);
          expect(caused).toBe(next.drawn);
        }
      });
    }
    const drawn = (k) => P.nkFissionTree(k).map((r) => r.drawn);
    expect(drawn(0.70)).toEqual([4, 3, 2, 1, 1, 1]);
    expect(drawn(1.0)).toEqual([4, 4, 4, 4, 4, 4]);
    expect(drawn(1.3)).toEqual([4, 5, 7, 9, 11, 15]);
  });

  it('keeps the tree finite for hostile k', () => {
    for (const k of [NaN, -5, Infinity, 1e9, 'x']) {
      const rows = P.nkFissionTree(k);
      rows.forEach((r) => {
        expect(Number.isFinite(r.expected)).toBe(true);
        expect(r.drawn).toBeLessThanOrEqual(24);
        r.nodes.forEach((n) => expect(n.lost).toBeGreaterThanOrEqual(0));
      });
    }
  });

  it('changes Z and N exactly as the decay rule for every step of the uranium chain', () => {
    expect(P.NK_DECAY_RULES.alpha).toEqual({ dz: -2, dn: -2 });
    expect(P.NK_DECAY_RULES.beta).toEqual({ dz: 1, dn: -1 });
    expect(P.NK_DECAY_RULES.gamma).toEqual({ dz: 0, dn: 0 });
    let alphas = 0, betas = 0;
    for (let i = 0; i < P.U238_CHAIN.length - 1; i++) {
      const mv = P.nkDecayMove(i);
      expect(mv, 'step ' + i).toBeTruthy();
      expect({ dz: mv.dz, dn: mv.dn }, P.U238_CHAIN[i].sym).toEqual(P.NK_DECAY_RULES[mv.kind]);
      if (mv.kind === 'alpha') alphas++; else betas++;
    }
    expect([alphas, betas]).toEqual([8, 6]);
    expect(P.nkDecayMove(P.U238_CHAIN.length - 1)).toBeNull();
    for (const bad of [-1, 99, NaN, 'x', null, undefined, Infinity]) expect(P.nkDecayMove(bad)).toBeNull();
  });

  it('reads the nuclei of each reaction from its equation and places them on the plotted points', () => {
    const byId = Object.fromEntries(P.REACTIONS.map((r) => [r.id, r]));
    const syms = (x) => x && { from: x.from.map((n) => n.sym), to: x.to.map((n) => n.sym) };
    expect(syms(P.nkReactionNuclei(byId.dt))).toEqual({ from: ['H-2', 'H-3'], to: ['He-4'] });
    expect(syms(P.nkReactionNuclei(byId.pp))).toEqual({ from: ['H-1', 'H-1', 'H-1', 'H-1'], to: ['He-4'] });
    expect(syms(P.nkReactionNuclei(byId.u235))).toEqual({ from: ['U-235'], to: ['Ba-141', 'Kr-92'] });
    expect(P.nkReactionNuclei(byId.coal)).toBeNull();
    for (const p of P.BINDING) {
      if (P.BINDING.filter((q) => q.a === p.a).length > 1) continue;   // A = 3 has two nuclides
      expect(P.nkBindingAt(p.a)).toBeCloseTo(p.be, 10);
    }
  });
});

let host, root, cfg, latest, xp;
function mount(state, overrides = {}) {
  function Panel() {
    const [toolData, setToolData] = React.useState({ _nuclearLab: state });
    latest = toolData;
    return cfg.render(makeCtx({ toolData, setToolData, awardXP: (...a) => xp.push(a), ...overrides }));
  }
  React.act(() => { root = ReactDOMClient.createRoot(host); root.render(React.createElement(Panel)); });
}
function stubReducedMotion(on) {
  window.matchMedia = (q) => ({ matches: on && /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
}
function btn(text, within = host) {
  const b = [...within.querySelectorAll('button')].find((x) => x.textContent.trim() === text);
  expect(b, 'missing button ' + text).toBeTruthy();
  return b;
}
function click(b) { React.act(() => b.dispatchEvent(new MouseEvent('click', { bubbles: true }))); }

describe('rendered pictures', () => {
  const P = loadPure();
  let savedMM;
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    resetStemLab();
    cfg = loadTool(FILE, 'nuclearLab');
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    savedMM = window.matchMedia;
    stubReducedMotion(true);
    xp = [];
    host = document.createElement('div');
    document.body.appendChild(host);
  });
  afterEach(() => {
    if (root) React.act(() => root.unmount());
    root = null;
    host.remove();
    window.matchMedia = savedMM;
    vi.restoreAllMocks();
  });

  it('draws the half-life chance grid and chart from the same seeded nuclei', () => {
    mount({ nkView: 'reference', halves: 2 });
    const fig = host.querySelector('[data-nk-fig="chance-decay"]');
    expect(fig).toBeTruthy();
    const times = P.nkDecayTimes(1, 100);
    const left = P.nkChanceCount(times, 2);
    expect(Number(fig.dataset.nkChanceLeft)).toBe(left);
    expect(fig.querySelectorAll('[data-nk-nucleus="parent"]')).toHaveLength(left);
    expect(fig.querySelectorAll('[data-nk-nucleus="daughter"]')).toHaveLength(100 - left);
    // The chart's count line has one vertex per point of nkChanceSteps.
    const d = fig.querySelector('[data-nk-chance-line]').getAttribute('d');
    expect(d.split(/[ML]/).filter((s) => s.trim()).length).toBe(P.nkChanceSteps(times, 2).length);
    expect(fig.querySelector('[data-nk-chance-readout]').textContent).toContain(left + ' of 100 left after 2 half-lives');
    expect(fig.querySelector('[data-nk-chance-readout]').textContent).toContain('Curve: 25');
    // Same seed, same nucleus pattern: decayed cells are exactly those whose time has come.
    const cells = [...fig.querySelectorAll('[data-nk-nucleus]')].map((c) => c.getAttribute('data-nk-nucleus'));
    expect(cells).toEqual(times.map((x) => (x > 2 ? 'parent' : 'daughter')));
  });

  it('changes sample size and reruns without touching progress or XP', () => {
    mount({ nkView: 'reference', halves: 1, isoTried: ['c14'] });
    const before = JSON.stringify(latest._nuclearLab);
    const fig = () => host.querySelector('[data-nk-fig="chance-decay"]');
    click(btn('16 nuclei'));
    expect(fig().querySelectorAll('[data-nk-nucleus]')).toHaveLength(16);
    click(btn('400 nuclei'));
    expect(fig().querySelectorAll('[data-nk-nucleus]')).toHaveLength(400);
    const first = fig().dataset.nkChanceLeft;
    click(btn('New chance run'));
    expect(Number(fig().dataset.nkChanceLeft)).toBe(P.nkChanceCount(P.nkDecayTimes(2, 400), 1));
    expect(first).toBe(String(P.nkChanceCount(P.nkDecayTimes(1, 400), 1)));
    expect(JSON.stringify(latest._nuclearLab)).toBe(before);
    expect(xp).toEqual([]);
  });

  it('with reduced motion, Play shows the final state at once and syncs the slider', () => {
    mount({ nkView: 'reference', halves: 3 });
    click(btn('Play 0 to 10 half-lives'));
    const fig = host.querySelector('[data-nk-fig="chance-decay"]');
    expect(fig.dataset.nkChanceT).toBe('10');
    expect(Number(fig.dataset.nkChanceLeft)).toBe(P.nkChanceCount(P.nkDecayTimes(1, 100), 10));
    expect(latest._nuclearLab.halves).toBe(10);
    expect(xp).toEqual([]);
  });

  it('animates through outcomes the seed already fixed, and cancels its frame on unmount', () => {
    stubReducedMotion(false);
    const frames = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((fn) => { frames.push(fn); return frames.length; });
    const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    mount({ nkView: 'reference', halves: 0 });
    click(btn('Play 0 to 10 half-lives'));
    expect(frames.length).toBeGreaterThan(0);
    // Midway: whatever is drawn equals the seeded count at the drawn time.
    React.act(() => frames[frames.length - 1](1000));
    React.act(() => frames[frames.length - 1](4000));
    const fig = host.querySelector('[data-nk-fig="chance-decay"]');
    const tMid = Number(fig.dataset.nkChanceT);
    expect(tMid).toBeGreaterThan(0);
    expect(tMid).toBeLessThan(10);
    expect(fig.querySelectorAll('[data-nk-nucleus="parent"]')).toHaveLength(P.nkChanceCount(P.nkDecayTimes(1, 100), tMid));
    // Reduced motion switched on mid-run finishes it in the very next frame.
    stubReducedMotion(true);
    React.act(() => frames[frames.length - 1](4100));
    expect(host.querySelector('[data-nk-fig="chance-decay"]').dataset.nkChanceT).toBe('10');
    // A second run, then leave mid-way: the pending frame is cancelled.
    stubReducedMotion(false);
    click(btn('Play 0 to 10 half-lives'));
    React.act(() => root.unmount());
    root = null;
    expect(cancel).toHaveBeenCalled();
  });

  it('studio decay: no chance run before a prediction, and it never draws past the observed half-lives', () => {
    mount({ nkStudio: { mission: 'decay', firstDiscovery: 'explore' } });
    expect(host.querySelector('[data-ns-chance]')).toBeNull();
    click(btn('32'));
    const fig = () => host.querySelector('[data-ns-chance] [data-nk-fig="chance-decay"]');
    expect(fig()).toBeTruthy();
    expect(fig().querySelectorAll('[data-nk-nucleus="parent"]')).toHaveLength(64);
    const times = P.nkDecayTimes(4, 64);
    // The studio's default run is not a copy of the expected count.
    expect([1, 2, 3, 4].map((t) => P.nkChanceCount(times, t))).not.toEqual([32, 16, 8, 4]);
    click(btn('Advance one half-life →'));
    expect(fig().querySelectorAll('[data-nk-nucleus="parent"]')).toHaveLength(P.nkChanceCount(times, 1));
    // The curve stops at 1 half-life of the 4 on the axis: x = 40 + 1/4 × 268.
    const curve = fig().querySelector('[data-nk-curve]').getAttribute('d');
    const xs = [...curve.matchAll(/[ML]([\d.]+) /g)].map((m) => Number(m[1]));
    expect(Math.max(...xs)).toBeCloseTo(40 + 268 / 4, 1);
    click(btn('Advance one half-life →'));
    expect(fig().querySelectorAll('[data-nk-nucleus="parent"]')).toHaveLength(P.nkChanceCount(times, 2));
    // The expected grid is unchanged: 16 of 64 after two half-lives.
    expect(host.querySelectorAll('.ns-atom[data-decayed="true"]')).toHaveLength(48);
    expect(xp).toEqual([]);
  });

  it('draws the fission tree from the lab\'s own k at every rod setting', () => {
    for (const rods of [0, 50, 65, 100]) {
      mount({ nkView: 'reference', rods });
      const fig = host.querySelector('[data-nk-fig="fission-tree"]');
      expect(fig, 'rods ' + rods).toBeTruthy();
      const k = 1.30 - 0.006 * rods;
      const rows = P.nkFissionTree(k);
      expect(fig.dataset.nkTreeDrawn).toBe(rows.map((r) => r.drawn).join(','));
      expect(fig.querySelectorAll('[data-nk-fission]')).toHaveLength(rows.reduce((a, r) => a + r.drawn, 0));
      expect(fig.querySelectorAll('[data-nk-neutron="fission"]')).toHaveLength(rows.slice(1).reduce((a, r) => a + r.drawn, 0));
      expect(fig.querySelector('[role="img"]').getAttribute('aria-label')).toContain(k.toFixed(3));
      React.act(() => root.unmount());
      root = null;
    }
  });

  it('shows what the picked chain step changes, from the chain data', () => {
    mount({ nkView: 'reference', chainPick: 1 });
    let fig = host.querySelector('[data-nk-fig="decay-move"]');
    expect(fig.dataset.nkMove).toBe('beta');
    expect([fig.dataset.nkMoveDz, fig.dataset.nkMoveDn]).toEqual(['1', '-1']);
    expect(fig.querySelector('[role="img"]').getAttribute('aria-label')).toContain('Th-234 to Pa-234m');
    React.act(() => root.unmount());
    mount({ nkView: 'reference', chainPick: 6 });
    fig = host.querySelector('[data-nk-fig="decay-move"]');
    expect(fig.dataset.nkMove).toBe('alpha');
    expect([fig.dataset.nkMoveDz, fig.dataset.nkMoveDn]).toEqual(['-2', '-2']);
    expect(fig.querySelector('[role="img"]').getAttribute('aria-label')).toContain('Rn-222 to Po-218');
  });

  it('renders every new picture from hostile saved state without throwing', () => {
    const hostile = [
      { nkView: 'reference', halves: 'abc', chainPick: 'x', rods: 'z' },
      { nkView: 'reference', halves: NaN, chainPick: 999, rods: 1e9 },
      { nkView: 'reference', halves: -5, chainPick: -1, rods: -50 },
      { nkView: 'reference', halves: 1e9, chainPick: 2.5, rods: NaN, bePick: 'nope' },
      { nkView: 'reference', halves: 2, chainPick: 14 },
      { nkStudio: { mission: 'decay', decay: { step: 99, prediction: 32 } } },
      { nkStudio: { mission: 'decay', decay: { step: 'x', prediction: 16 } } },
    ];
    for (const state of hostile) {
      mount(state);
      const fig = host.querySelector('[data-nk-fig="chance-decay"]');
      if (fig) {
        const left = Number(fig.dataset.nkChanceLeft);
        expect(Number.isFinite(left)).toBe(true);
        expect(fig.querySelectorAll('[data-nk-nucleus="parent"]')).toHaveLength(left);
      }
      React.act(() => root.unmount());
      root = null;
    }
    expect(xp).toEqual([]);
  });
});

describe('chart text floor at phone width', () => {
  it('sizes canvas chart text from the drawn width: 12 px on a narrow chart', () => {
    const chart = block('      function nkChart(el, cfg) {', '\n      }\n');
    const map = block('      function nkChainMap(el, pick) {', '\n      }\n');
    for (const fn of [chart, map]) {
      expect(fn).toMatch(/var fsz = ow < 640 \? 12 : 9;/);
      expect(fn).not.toMatch(/\(9 \* dpr\) \+ 'px/);
      expect(fn).not.toMatch(/\(8\.5 \* dpr\) \+ 'px/);
    }
  });
});
