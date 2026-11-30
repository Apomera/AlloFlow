import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Math Manipulatives visuals pass (2026-11-29): base-ten blocks drawn to scale on one mat, trades
// that slide ten pieces into one (or break one into ten), real ten frames, a zero-pair line-up for
// counters, place-value disks in ten-frames, a Cuisenaire train on a ruler, and a CRA number line
// that no longer names the answer before the student gives it. Pictures come from pure geometry
// (window.ManipulativesPure) tested here against the tool's own counts.
// MANIP_VIS_SRC points the suite at another copy (the start copy has none of this: the blocks fail there).

const FILE = process.env.MANIP_VIS_SRC || 'stem_lab/stem_tool_manipulatives.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let P = null;

beforeEach(() => {
  resetStemLab();
  loadTool(FILE, 'base10');
  P = window.ManipulativesPure;
  document.body.innerHTML = '<div id="root"></div>';
});
afterEach(async () => {
  if (root) await React.act(async () => { root.unmount(); });
  root = null;
  document.body.innerHTML = '';
});

async function mount(m) {
  const tool = window.StemLab._registry.base10;
  const view = { xp: [], said: [] };
  function App() {
    const [state, setState] = React.useState({ _manipulatives: Object.assign({ soundEnabled: false }, m) });
    view.state = state;
    return tool.render(makeCtx({ toolData: state, setToolData: setState, labToolData: state, setLabToolData: setState,
      awardXP: (...a) => view.xp.push(a), announceToSR: (s) => view.said.push(String(s)), addToast: () => {} }));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return view;
}
const btn = (label) => [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === label || b.textContent.trim() === label);
async function click(label) { const b = btn(label); expect(b, label).toBeTruthy(); await React.act(async () => { b.click(); }); }
const PLACE_VALUE = [1, 10, 100, 1000];

describe('base-ten mat geometry (to scale)', () => {
  it('draws a rod ten units long, a flat ten rods wide and a cube with a flat for its face', () => {
    expect(P).toBeTruthy();
    const unit = P.mbSlot(0, 0), rod = P.mbSlot(1, 0), flat = P.mbSlot(2, 0), cube = P.mbSlot(3, 0);
    expect(rod.h).toBe(10 * unit.h);
    expect(rod.w).toBe(unit.w);
    expect(flat.w).toBe(10 * rod.w);
    expect(flat.h).toBe(rod.h);
    expect([cube.w, cube.h]).toEqual([flat.w, flat.h]);
    // A rod is exactly ten unit slices, a flat exactly ten rods.
    const rodSlices = P.mbSlices(1, rod);
    expect(rodSlices.reduce((s, r) => s + r.h, 0)).toBe(rod.h);
    expect(P.mbSlices(2, flat).reduce((s, r) => s + r.w, 0)).toBe(flat.w);
  });
  it('puts units in ten-frames of 5 + 5', () => {
    const rowsOf = (from, to) => new Set(Array.from({ length: to - from }, (_, i) => P.mbSlot(0, from + i).y));
    expect(rowsOf(0, 5).size).toBe(1);
    expect(rowsOf(0, 10).size).toBe(2);
    expect(P.mbSlot(0, 10).y).toBeGreaterThan(P.mbSlot(0, 9).y + 10); // the next frame starts below
  });
  it('draws exactly the counted pieces, and their value is the number shown', () => {
    for (const counts of [{ ones: 5, tens: 4, hundreds: 2, thousands: 1 }, { ones: 15, tens: 4, hundreds: 12, thousands: 1 }, { ones: 0, tens: 0, hundreds: 0, thousands: 0 }, { ones: 29, tens: 19, hundreds: 20, thousands: 20 }]) {
      const mat = P.mbLayout(counts, null, Date.now());
      const per = [0, 0, 0, 0];
      mat.pieces.forEach((pc) => { per[pc.place] += 1; });
      expect(per).toEqual([counts.ones, counts.tens, counts.hundreds, counts.thousands]);
      expect(per.reduce((s, c, p) => s + c * PLACE_VALUE[p], 0)).toBe(mat.total);
      expect(mat.total).toBe(counts.ones + counts.tens * 10 + counts.hundreds * 100 + counts.thousands * 1000);
      expect(mat.ghosts).toEqual([]);
    }
  });
  it('marks the first full group of ten only where a trade up is possible', () => {
    const mat = P.mbLayout({ ones: 14, tens: 9, hundreds: 10, thousands: 12 }, null, Date.now());
    expect(mat.groups.map((g) => g.place).sort()).toEqual([0, 2]);
    expect(mat.frames.length).toBe(2);
    expect(mat.empty.length).toBe(6); // 14 units: the second frame has 6 empty slots
  });
});

describe('trades keep the value and the motion ends on the settled picture', () => {
  const now = 1_000_000;
  it('ten units slide into the new rod; the leftovers slide up from their old slots', () => {
    const before = { ones: 14, tens: 2, hundreds: 0, thousands: 0 }, after = { ones: 4, tens: 3, hundreds: 0, thousands: 0 };
    const mat = P.mbLayout(after, { before, after, from: 'ones', to: 'tens', at: now - 100 }, now);
    expect(mat.total).toBe(34);
    expect(mat.ghosts.length).toBe(10);
    const rod = mat.pieces.find((pc) => pc.place === 1 && pc.index === 2);
    expect(rod.arrived).toBe(true);
    const slices = P.mbSlices(1, rod);
    mat.ghosts.forEach((g, i) => { expect(g.x + g.dx).toBeCloseTo(slices[i].x); expect(g.y + g.dy).toBeCloseTo(slices[i].y); });
    // Each ghost starts where one of the first ten units sat before the trade.
    const old = P.mbLayout(before, null, now).pieces.filter((pc) => pc.place === 0 && pc.index < 10);
    mat.ghosts.forEach((g, i) => { expect([g.x, g.y]).toEqual([old[i].x, old[i].y]); });
    const units = mat.pieces.filter((pc) => pc.place === 0);
    const oldUnits = P.mbLayout(before, null, now).pieces.filter((pc) => pc.place === 0);
    units.forEach((u) => { expect([u.x + u.sx, u.y + u.sy]).toEqual([oldUnits[u.index + 10].x, oldUnits[u.index + 10].y]); });
  });
  it('one flat breaks into ten rods that land in the new rod slots', () => {
    const before = { ones: 0, tens: 3, hundreds: 1, thousands: 0 }, after = { ones: 0, tens: 13, hundreds: 0, thousands: 0 };
    const mat = P.mbLayout(after, { before, after, from: 'hundreds', to: 'tens', at: now }, now);
    expect(mat.total).toBe(130);
    expect(mat.ghosts.length).toBe(10);
    const arrived = mat.pieces.filter((pc) => pc.arrived);
    expect(arrived.map((pc) => pc.index)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    mat.ghosts.forEach((g, i) => { expect([g.x + g.dx, g.y + g.dy]).toEqual([arrived[i].x, arrived[i].y]); });
    const oldFlat = P.mbLayout(before, null, now).pieces.find((pc) => pc.place === 2);
    expect(mat.ghosts[0].x).toBe(oldFlat.x);
  });
  it('a stale or mismatched trade draws no motion', () => {
    const before = { ones: 14, tens: 0, hundreds: 0, thousands: 0 }, after = { ones: 4, tens: 1, hundreds: 0, thousands: 0 };
    expect(P.mbLayout(after, { before, after, from: 'ones', to: 'tens', at: now - P.MB_TRADE_MS - 1 }, now).ghosts).toEqual([]);
    expect(P.mbLayout({ ones: 5, tens: 1 }, { before, after, from: 'ones', to: 'tens', at: now }, now).ghosts).toEqual([]);
    expect(P.mbLayout(after, { before, after, from: 'ones', to: 'tens' }, now).ghosts).toEqual([]); // saved trades without a time
  });
  it('clicking a trade in the tool keeps the total and shows the motion once', async () => {
    const view = await mount({ mode: 'blocks', b10: { ones: 14, tens: 0, hundreds: 0, thousands: 0 } });
    const fig = () => document.querySelector('[data-mp-fig="b10-mat"]');
    expect(fig().getAttribute('data-mb-total')).toBe('14');
    await click('10 ones → 1 ten');
    expect(view.state._manipulatives.b10).toEqual({ ones: 4, tens: 1, hundreds: 0, thousands: 0 });
    expect(fig().getAttribute('data-mb-total')).toBe('14');
    expect(fig().querySelectorAll('[data-mb-ghost]').length).toBe(10);
    expect(fig().querySelectorAll('.mp-b10-land').length).toBe(1);
    expect(fig().querySelector('[data-mb-equation]').textContent).toContain('1 × 10 + 4 × 1 = 14');
    expect(fig().querySelector('svg').getAttribute('aria-label')).toContain('1 rod, 4 units. Total: 14.');
    expect(view.xp.filter((x) => !String(x[0]).startsWith('base10_badge_'))).toEqual([]); // a trade is not a scored answer
  });
  it('ships reduced-motion rules that hide the moving copies and settle the rest', () => {
    const css = document.getElementById('allo-manip-workbench-css').textContent;
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\{\.mp-b10-fly,\.mp-fade-out\{animation:none!important;display:none\}/);
    expect(css).toContain('.mp-b10-land,.mp-b10-shift{animation:none!important}');
  });
});

describe('hostile saved state', () => {
  it('huge block counts draw a capped mat that still states the real total', async () => {
    const t0 = Date.now();
    await mount({ mode: 'blocks', b10: { ones: 1e7, tens: 'x', hundreds: -4, thousands: 3 } });
    const fig = document.querySelector('[data-mp-fig="b10-mat"]');
    expect(Date.now() - t0).toBeLessThan(5000);
    expect(fig.querySelectorAll('[data-mb-piece="0"]').length).toBe(P.MB_CAP[0]);
    expect(fig.getAttribute('data-mb-total')).toBe(String(1e7 + 3000));
    expect(fig.querySelector('[data-mb-not-drawn]').textContent).toContain('Showing 100 of 10,000,000 units');
  });
  it('huge counter and disk counts are capped in the pictures', async () => {
    await mount({ mode: 'counters', counters: { red: 5e6, yellow: 'abc' } });
    expect(document.querySelectorAll('[data-ct-disc]').length).toBeLessThanOrEqual(P.CT_CAP * 2);
    expect(document.querySelector('[data-mp-fig="counters"]').getAttribute('data-ct-net')).toBe(String(-5e6));
    await React.act(async () => { root.unmount(); }); root = null;
    document.body.innerHTML = '<div id="root"></div>';
    await mount({ mode: 'pvDisks', pvDisks: { ones: 1e9, tens: null, hundreds: 2, thousands: -1 } });
    expect(document.querySelector('[data-mp-fig="pvd-ones"] svg').getAttribute('data-pvd-drawn')).toBe(String(P.PVD_CAP));
  });
  it('bad ten-frame counts and bad rods are read safely', async () => {
    await mount({ mode: 'tenFrame', tenFrameFilled: 1e9 });
    expect(document.querySelector('[data-tf-count]').textContent).toBe('10');
    expect(document.querySelectorAll('[data-tf-filled="true"]').length).toBe(10);
    await React.act(async () => { root.unmount(); }); root = null;
    document.body.innerHTML = '<div id="root"></div>';
    await mount({ mode: 'cRods', cRods: [{ length: 3 }, { length: 99 }, null, 'x', { length: 2.5 }, { length: 7 }] });
    expect(document.querySelector('[data-mp-fig="crod-train"] svg').getAttribute('data-cr-total')).toBe('10');
  });
});

describe('nothing is given away before the student commits', () => {
  it('CRA number line hides the landing point until the answer is entered', async () => {
    const view = await mount({ mode: 'cra', craTarget: { op: '+', a: 7, b: 5, ans: 12 }, craStep: 2 });
    const line = () => document.querySelector('[data-mp-fig="cra-line"]');
    expect(line().getAttribute('data-cra-revealed')).toBe('false');
    expect(line().textContent).not.toContain('end');
    expect(document.body.textContent).not.toContain('lands on 12');
    await click('Next stage →');
    const input = document.querySelector('input[aria-label="Answer to the equation"]');
    await React.act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '11');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await React.act(async () => { input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
    expect(view.state._manipulatives.craTarget.answered).toBe(true);
    await click('← Previous stage');
    expect(line().getAttribute('data-cra-revealed')).toBe('true');
    expect(line().textContent).toContain('end 12');
  });
  it('make-ten challenge does not print how many more make ten until it is checked', async () => {
    await mount({ mode: 'tenFrame', tenFrameFilled: 7, tfChallenge: { type: 'makeTen', target: 3, prefill: 7, q: 'There are already 7 dots. Add the right number more to make 10.' } });
    expect(document.body.textContent).not.toMatch(/3 more to (fill|make 10)/);
    await click('Check (current: 7)');
    expect(document.body.textContent).toMatch(/3 more to (fill|make 10)/);
  });
  it('base-ten build challenge shows only the student blocks', async () => {
    await mount({ mode: 'blocks', b10: { ones: 2, tens: 0, hundreds: 0, thousands: 0 }, b10Challenge: { target: 347, type: 'build' } });
    const fig = document.querySelector('[data-mp-fig="b10-mat"]');
    expect(fig.getAttribute('data-mb-total')).toBe('2');
    expect(fig.textContent).not.toContain('347');
  });
});

describe('ten frames, counters, disks and rods match their numbers', () => {
  it('a double frame is two real frames and the caption splits the teen number', async () => {
    await mount({ mode: 'tenFrame', tenFrameDouble: true, tenFrameFilled: 13 });
    const frames = document.querySelectorAll('[data-tf-frame]');
    expect(frames.length).toBe(2);
    expect(frames[0].querySelectorAll('[data-tf-filled="true"]').length).toBe(10);
    expect(frames[1].querySelectorAll('[data-tf-filled="true"]').length).toBe(3);
    expect(document.querySelector('[data-tf-caption]').textContent).toContain('13 = 10 + 3');
    expect(btn('Cell 14, empty. Click to fill.')).toBeTruthy();
  });
  it('the counter line-up pairs each yellow with a red and the leftovers are the net', () => {
    for (const [y, r] of [[4, 7], [6, 3], [5, 5], [0, 9], [23, 1]]) {
      const L = P.ctLayout(y, r);
      const tops = L.cols.filter((c) => c.top).length, bottoms = L.cols.filter((c) => c.bottom).length;
      expect([tops, bottoms]).toEqual([y, r]);
      expect(L.cols.filter((c) => c.pair).length).toBe(Math.min(y, r));
      expect(L.net).toBe(y - r);
    }
  });
  it('removing one zero pair keeps the net and is not scored', async () => {
    const view = await mount({ mode: 'counters', counters: { red: 7, yellow: 4 } });
    await React.act(async () => { document.querySelector('[data-ct-remove-one]').click(); });
    expect(view.state._manipulatives.counters).toEqual({ red: 6, yellow: 3 });
    const fig = document.querySelector('[data-mp-fig="counters"]');
    expect(fig.getAttribute('data-ct-net')).toBe('-3');
    expect(fig.getAttribute('data-ct-pairs')).toBe('3');
    expect(fig.querySelectorAll('[data-ct-ghost]').length).toBe(1);
    expect(view.xp).toEqual([]);
  });
  it('disks sit in ten-frames and every disk up to the cap is drawn', () => {
    const L = P.pvdLayout(14);
    expect(L.drawn).toBe(14);
    expect(L.full).toBe(1);
    expect(L.disks.filter((d) => d.frame === 0).length).toBe(10);
    expect(new Set(L.disks.slice(0, 5).map((d) => d.cx)).size).toBe(1); // first five in one column
  });
  it('the Cuisenaire palette uses the colors the tool names (3 light green, 10 orange)', async () => {
    await mount({ mode: 'cRods', cRods: [] });
    const bg = (n) => btn('Add a rod of length ' + n).style.background;
    expect(bg(1)).toBe('rgb(248, 250, 252)');
    expect(bg(3)).toBe('rgb(134, 239, 172)');
    expect(bg(7)).toBe('rgb(31, 41, 55)');
    expect(bg(10)).toBe('rgb(249, 115, 22)');
  });
});
