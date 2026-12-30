// Rocks & Minerals round 5 (2026-11-30): "Tell them apart" leads Compare mode.
// The student picks the ONE test they think separates two look-alikes, then
// runs it. Every verdict comes from the specimen data through the tool's own
// test rules (window.RocksTellApart), and the property table is tucked into
// one "Comparison desk" disclosure.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const ROCKS_FILE = 'stem_lab/stem_tool_rocks.js';
const SRC = readFileSync(ROCKS_FILE, 'utf8');
const act = React.act;
let TA;
const mounts = [];

// The catalogue literals, read from the source with a fallback-only t().
function literal(marker) {
  const i = indexOfOrThrow(SRC, marker);
  let j = indexOfOrThrow(SRC, '[', { from: i }), d = 0;
  for (let k = j; k < SRC.length; k++) {
    const c = SRC[k];
    if (c === "'" || c === '"') { const q = c; k++; while (SRC[k] !== q) { if (SRC[k] === '\\') k++; k++; } continue; }
    if (c === '[') d++; else if (c === ']') { d--; if (!d) return SRC.slice(j, k + 1); }
  }
  throw new Error('literal not found: ' + marker);
}
const t = (k, fb) => fb || k; // eslint-disable-line no-unused-vars
const MIN = eval(literal('const MINERALS = ['));
const ROCKS = eval(literal('var RK_ROCKS = ['));
const byId = (pool, id) => pool.find((r) => r.id === id);

beforeEach(() => {
  resetStemLab();
  delete window.matchMedia;
  loadTool(ROCKS_FILE, 'rocks');
  TA = window.RocksTellApart;
  global.IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  vi.useRealTimers();
  global.IS_REACT_ACT_ENVIRONMENT = false;
});

function mount(rocks) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = { rocks: Object.assign({ mode: 'compare' }, rocks) };
  const xp = [], said = [];
  let redraw;
  function Harness() {
    const [, setTick] = React.useState(0);
    redraw = () => setTick((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx({ toolData: store,
      awardXP: (...a) => xp.push(a), announceToSR: (s) => said.push(s),
      setToolData(update) { Object.assign(store, typeof update === 'function' ? update(store) : update); redraw(); } }));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store, xp, said };
  mounts.push(m);
  return m;
}
const q = (m, sel) => m.host.querySelector(sel);
const click = (m, sel) => { const el = q(m, sel); expect(el, sel).toBeTruthy(); act(() => el.click()); };

describe('tell them apart: verdicts from the specimen data', () => {
  it('offers only look-alike pairs that some test splits and some test does not', () => {
    for (const kind of ['rocks', 'minerals']) {
      const pool = kind === 'rocks' ? ROCKS : MIN;
      const pairs = TA.pairs(kind, pool);
      expect(pairs.length, kind).toBeGreaterThan(5);
      pairs.forEach((p) => {
        const vs = TA.tests[kind].map((x) => TA.verdict(kind, x, byId(pool, p.a), byId(pool, p.b)).verdict);
        expect(vs, p.key).toContain('splits');
        expect(vs.some((v) => v !== 'splits'), p.key).toBe(true);
        expect(p.splits).toEqual(TA.tests[kind].filter((x, i) => vs[i] === 'splits'));
      });
    }
  });

  it('reads the rules the tool already uses', () => {
    const r = (a, b, test) => TA.verdict('rocks', test, byId(ROCKS, a), byId(ROCKS, b)).verdict;
    const m = (a, b, test) => TA.verdict('minerals', test, byId(MIN, a), byId(MIN, b)).verdict;
    // Both carbonates fizz, so acid cannot split limestone from marble; the hand lens can.
    expect(r('limestone', 'marble', 'acid')).toBe('same');
    expect(r('limestone', 'marble', 'lens')).toBe('splits');
    // Pumice and tuff share a texture; only pumice floats.
    expect(r('pumice', 'tuff', 'lens')).toBe('same');
    expect(r('pumice', 'tuff', 'water')).toBe('splits');
    // Chalk's hand-lens view is its own (the card's texture override).
    expect(r('chalk', 'limestone', 'lens')).toBe('splits');
    // "Barely marks" is never trusted as a split.
    expect(r('basalt', 'obsidian', 'nail')).toBe('close');
    expect(m('magnetite', 'hematite', 'magnet')).toBe('splits');
    expect(m('magnetite', 'hematite', 'density')).toBe('same');
    expect(m('calcite', 'gypsum', 'fingernail')).toBe('splits');
    // Harder than the plate gives no reliable streak, so it is not a split.
    expect(m('quartz', 'calcite', 'streak')).toBe('close');
    // Equal hardness to the reference is too close to call.
    expect(m('calcite', 'halite', 'fingernail')).toBe('close');
    // Quartz and feldspar: cleavage separates them, and no test here can, so the pair is not offered.
    expect(TA.pairs('minerals', MIN).some((p) => p.key === 'minerals:feldspar:quartz')).toBe(false);
  });

  it('cleans hostile saved state', () => {
    const c = TA.clean({ kind: 'lava', ri: -7.5, mi: Infinity, pick: 'magnet', ran: ['lens', 'lens', 'nope', 7], done: { 'rocks:a:b': 1, 'rocks:c:d': 5, 'x y': 1, 'minerals:e:f': 9 }, ranFor: 'z'.repeat(500) });
    expect(c.kind).toBe('rocks');
    expect(c.ri).toBe(8);
    expect(c.mi).toBe(0);
    expect(c.pick).toBeNull();
    expect(c.ran).toEqual(['lens']);
    expect(c.done).toEqual({ 'rocks:a:b': 1, 'minerals:e:f': 9 });
    expect(c.ranFor.length).toBe(80);
    expect(TA.clean(null).kind).toBe('rocks');
    expect(TA.clean([1, 2]).ran).toEqual([]);
  });
});

describe('tell them apart: predict, then run', () => {
  it('shows no result until the chosen test is run, then locks that test', () => {
    const m = mount({});
    const first = TA.pairs('rocks', ROCKS)[0];
    expect(q(m, '[data-rk-ta-pair]').getAttribute('data-rk-ta-pair')).toBe(first.key);
    expect(q(m, '[data-rk-ta-run]').disabled).toBe(true);
    click(m, '[data-rk-ta-test="lens"]');
    expect(q(m, '[data-rk-ta-test="lens"]').getAttribute('aria-pressed')).toBe('true');
    expect(q(m, '[data-rk-ta-verdict]')).toBeNull();
    expect(q(m, '[data-rk-ta-result]')).toBeNull();
    click(m, '[data-rk-ta-run]');
    const v = TA.verdict('rocks', 'lens', byId(ROCKS, first.a), byId(ROCKS, first.b));
    expect(q(m, '[data-rk-ta-verdict]').getAttribute('data-rk-ta-verdict')).toBe(v.verdict);
    expect(q(m, '[data-rk-ta-result="a:' + v.a + '"]')).toBeTruthy();
    expect(q(m, '[data-rk-ta-result="b:' + v.b + '"]')).toBeTruthy();
    expect(q(m, '[data-rk-ta-test="lens"]').disabled).toBe(true);
    expect(m.said.length).toBe(1);
  });

  it('pays XP once, only when the first test ever run on a pair splits it', () => {
    const m = mount({});
    const pairs = TA.pairs('rocks', ROCKS);
    const p0 = pairs[0];
    const miss = TA.tests.rocks.find((x) => !p0.splits.includes(x));
    click(m, '[data-rk-ta-test="' + miss + '"]');
    click(m, '[data-rk-ta-run]');
    click(m, '[data-rk-ta-test="' + p0.splits[0] + '"]');
    click(m, '[data-rk-ta-run]');
    expect(q(m, '[data-rk-tellapart]').getAttribute('data-rk-tellapart')).toContain(':solved');
    expect(q(m, '[data-rk-ta-run]')).toBeNull();
    expect(m.xp).toEqual([]);
    expect(m.store.rocks.tellApart.done[p0.key]).toBe(2);
    click(m, '[data-rk-ta-next]');
    const p1 = pairs[1];
    expect(q(m, '[data-rk-ta-pair]').getAttribute('data-rk-ta-pair')).toBe(p1.key);
    expect(q(m, '[data-rk-ta-verdict]')).toBeNull();
    click(m, '[data-rk-ta-test="' + p1.splits[0] + '"]');
    click(m, '[data-rk-ta-run]');
    expect(m.xp).toEqual([['rocks', 3, 'Tell them apart']]);
    expect(q(m, '[data-rk-ta-count]').getAttribute('data-rk-ta-count')).toBe('2');
    expect(q(m, '[data-rk-ta-all]')).toBeTruthy();
    // Coming back to a solved pair pays nothing more.
    click(m, '[data-rk-ta-kind="minerals"]');
    click(m, '[data-rk-ta-kind="rocks"]');
    expect(q(m, '[data-rk-ta-pair]').getAttribute('data-rk-ta-pair')).toBe(p1.key);
    expect(q(m, '[data-rk-ta-verdict]')).toBeNull();
    click(m, '[data-rk-ta-test="' + p1.splits[0] + '"]');
    click(m, '[data-rk-ta-run]');
    expect(m.xp.length).toBe(1);
  });

  it('works for minerals and states each result in words beside the picture', () => {
    const m = mount({ tellApart: { kind: 'minerals' } });
    const p = TA.pairs('minerals', MIN)[0];
    click(m, '[data-rk-ta-test="' + p.splits[0] + '"]');
    click(m, '[data-rk-ta-run]');
    const pics = m.host.querySelectorAll('[data-rk-ta-pic]');
    pics.forEach((svg) => expect(svg.getAttribute('aria-hidden')).toBe('true'));
    expect(m.host.querySelectorAll('[data-rk-ta-result]').length).toBe(2);
    m.host.querySelectorAll('[data-rk-ta-result]').forEach((el) => expect(el.textContent.trim().length).toBeGreaterThan(2));
    expect(q(m, '[data-rk-ta-verdict]').textContent).not.toMatch(/undefined|NaN/);
  });
});

describe('phones: the specimen list folds once a card is open (CSS hides data-rk-browse-collapsed=true under 600px)', () => {
  for (const [kind, sel, tile, other] of [['rocks', 'selectedRock', 'data-rk-grid-tile', 'basalt'], ['minerals', 'selectedMineral', 'data-rk-mineral-tile', 'calcite']]) {
    it(kind + ': folds, unfolds, refolds on a new pick, and Back unfolds', () => {
      const none = mount({ mode: kind });
      expect(q(none, '[data-rk-browse-toggle]')).toBeNull();
      expect(q(none, '[data-rk-browse]').getAttribute('data-rk-browse-collapsed')).toBe('false');
      const m = mount({ mode: kind, [sel]: kind === 'rocks' ? 'granite' : 'quartz' });
      const box = () => q(m, '[data-rk-browse="' + kind + '"]');
      const toggle = () => q(m, '[data-rk-browse-toggle="' + kind + '"]');
      expect(box().getAttribute('data-rk-browse-collapsed')).toBe('true');
      expect(box().querySelector('[' + tile + ']')).toBeTruthy();
      expect(toggle().getAttribute('aria-expanded')).toBe('false');
      expect(toggle().getAttribute('aria-controls')).toBe(box().id);
      expect(toggle().textContent).toMatch(/\(\d+\)/);
      click(m, '[data-rk-browse-toggle]');
      expect(box().getAttribute('data-rk-browse-collapsed')).toBe('false');
      expect(toggle().getAttribute('aria-expanded')).toBe('true');
      click(m, '[' + tile + '="' + other + '"]');
      expect(m.store.rocks[sel]).toBe(other);
      expect(box().getAttribute('data-rk-browse-collapsed')).toBe('true');
      expect('browseOpen' in m.store.rocks).toBe(false);
      click(m, '[data-rk-back-to-catalogue]');
      expect(box().getAttribute('data-rk-browse-collapsed')).toBe('false');
    });
  }
});

describe('the comparison desk is one disclosure', () => {
  it('keeps the whole table, closed by default, and opens when a pair is sent to it', () => {
    const m = mount({});
    const desk = q(m, '[data-rk-compare-desk]');
    expect(desk.tagName).toBe('DETAILS');
    expect(desk.open).toBe(false);
    expect(desk.querySelectorAll('[data-rk-compare-row]').length).toBeGreaterThan(3);
    expect(desk.querySelector('[data-rk-compare-select="left"]')).toBeTruthy();
    expect(desk.querySelector('#rk-compare-note')).toBeTruthy();
    const p = TA.pairs('rocks', ROCKS)[0];
    click(m, '[data-rk-ta-test="' + p.splits[0] + '"]');
    click(m, '[data-rk-ta-run]');
    click(m, '[data-rk-ta-desk]');
    expect(m.store.rocks.compare).toMatchObject({ kind: 'rocks', left: p.a, right: p.b, deskOpen: true });
    expect(q(m, '[data-rk-compare-desk]').open).toBe(true);
  });
});
