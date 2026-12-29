// Money Math: Every Way (all the sets of coins that make one amount).
// The lists are generated, so an independent search counts the ways again.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null, E = null, errors = [];
beforeEach(() => {
  resetStemLab();
  E = loadTool('stem_lab/stem_tool_money.js', 'moneyMath')._engine;
  errors = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); });
});
afterEach(async () => {
  if (root) await React.act(async () => { root.unmount(); });
  root = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});
async function mount(seed, extra) {
  const out = { m: null, awards: [], said: [] };
  function App() {
    const [state, setState] = React.useState({ _moneyMath: Object.assign({ tab: 'ways', currency: 'USD' }, seed) });
    out.m = state._moneyMath;
    return window.StemLab._registry.moneyMath.render(makeCtx(Object.assign({ toolData: state, setToolData: setState, awardXP: (...a) => out.awards.push(a), announceToSR: (t) => out.said.push(String(t)), addToast: () => {}, gradeLevel: '2nd Grade' }, extra)));
  }
  if (root) await React.act(async () => { root.unmount(); });
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return out;
}
const q = (sel) => document.querySelector(sel);
const qa = (sel) => [...document.querySelectorAll(sel)];
const click = (sel) => React.act(async () => { const b = q(sel); expect(b, sel).toBeTruthy(); expect(b.disabled).toBeFalsy(); b.click(); });
const note = () => q('[data-money-ways-note]')?.getAttribute('data-money-ways-note') || null;
const CODES = ['USD', 'EUR', 'GBP', 'CAD', 'JPY', 'MXN', 'AUD', 'INR'];
// Puts a way in the builder by pressing + and −, then adds it to the list.
const build = async (W, way) => {
  for (let i = 0; i < W.pool.length; i++) for (;;) {
    const now = Number(q(`[data-money-ways-n="${W.pool[i]}"]`).textContent);
    if (now === way[i]) break;
    await click(`[data-money-ways-step="${W.pool[i]}${now < way[i] ? '+' : '-'}"]`);
  }
};
const addWay = async (W, way) => { await build(W, way); await click('[data-money-ways-add]'); };
function everySet(pool, total, limit) {
  const out = [];
  (function go(i, sum, way) {
    if (sum > total) return;
    if (i === pool.length) { if (sum === total && (!limit || way.reduce((a, b) => a + b, 0) <= limit)) out.push(way.join()); return; }
    for (let k = 0; sum + k * pool[i] <= total; k++) go(i + 1, sum + k * pool[i], way.concat(k));
  })(0, 0, []);
  return out;
}

describe('every-way puzzles', () => {
  it('list all the ways once, in order, in every currency and level', () => {
    for (const code of CODES) for (const L of [1, 2, 3, 4]) for (let n = 1; n <= 40; n++) {
      const W = E.waysGen(code, L, n), mine = W.all.map(String), id = `${code} ${L} ${n}`;
      expect([...mine].sort(), id).toEqual(everySet(W.pool, W.total, W.limit).sort());
      const inOrder = [...W.all].sort((a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i]; return 0; });
      expect(W.all, id).toEqual(inOrder);
      expect(W.all.length, id).toBeGreaterThanOrEqual(3);
      expect(!!W.limit, id).toBe(L === 4);
      if (L === 4) expect(everySet(W.pool, W.total, 0).length - W.all.length, id).toBeGreaterThanOrEqual(3); // the limit matters
      expect(Math.max(...W.all.flat()), id).toBeLessThanOrEqual(24); // every way fits in the builder
      E.waysGen(code, L, n + 1);
      expect(E.waysGen(code, L, n), id).toEqual(W);
    }
  });
  it('do not give the guess away through the level', () => {
    const bucket = (n) => (n < 5 ? 'few' : n < 9 ? 'some' : 'many');
    for (const L of [1, 2, 3, 4]) {
      const seen = new Set(Array.from({ length: 150 }, (_, i) => bucket(E.waysGen('USD', L, i + 1).all.length)));
      expect(seen.size, `level ${L}`).toBeGreaterThan(1);
    }
  });
  it('offer only trades that keep the total and use whole coins', () => {
    for (const code of CODES) for (const L of [1, 2, 3, 4]) for (let n = 1; n <= 20; n++) {
      const W = E.waysGen(code, L, n);
      expect(E.waysTrades(W, W.all[0]).length).toBeGreaterThan(0);
      for (const way of W.all) for (const t of E.waysTrades(W, way)) {
        const next = way.slice(); next[t.from] -= t.m; next[t.to] += t.n;
        expect(next.every((k) => Number.isInteger(k) && k >= 0)).toBe(true);
        expect(next.reduce((s, k, i) => s + k * W.pool[i], 0)).toBe(W.total);
      }
    }
    expect(E.waysTrades({ pool: [25, 10] }, [4, 0])).toEqual([{ from: 0, to: 1, m: 2, n: 5 }]); // 2 quarters for 5 dimes
  });
  it('keeps only real, different ways from a save', () => {
    const W = E.waysGen('USD', 2, 1);
    expect(E.waysClean(W, [W.all[1], W.all[1].slice(), [99, 0, 0], 'x', null, [], W.all[0]])).toEqual([W.all[1], W.all[0]]);
    expect(E.waysClean(W, 'nonsense')).toEqual([]);
  });
});

describe('Every Way screen', () => {
  it('names each mistake and never prints how many ways there are', async () => {
    const W = E.waysGen('USD', 4, 2), seed = { ways: { level: 4, num: 2 } };
    const out = await mount(seed);
    expect(q('[data-money-ways-h]').textContent).toContain(`at most ${W.limit} coins`);
    await click('[data-money-ways-add]');
    expect(note()).toBe('empty');
    const one = W.pool.map((_, i) => (i === W.pool.length - 1 ? 1 : 0));
    await addWay(W, one);
    expect(note()).toBe('under');
    await addWay(W, W.pool.map((_, i) => (i === 0 ? 3 : 0)));
    expect(note()).toBe('over');
    const long = everySet(W.pool, W.total, 0).map((s) => s.split(',').map(Number)).find((w) => w.reduce((a, b) => a + b, 0) > W.limit && Math.max(...w) <= 24);
    await addWay(W, long);
    expect(note()).toBe('limit');
    await addWay(W, W.all[0]);
    expect(note()).toBe('new');
    await click('[data-money-ways-add]');
    expect(note()).toBe('again');
    expect(qa('[data-money-ways-row]')).toHaveLength(1);
    await click('[data-money-ways-claim]');
    expect(note()).toBe('more');
    expect(q('[data-money-ways-show]')).toBe(null);
    expect(document.querySelector('[data-money-ways]').closest('#money-tool-panel').textContent).not.toMatch(new RegExp(`\\b${W.all.length} ways`));
    expect(out.awards).toEqual([]);
  });
  it('is solved by finding them all, pays once and explains why none is missing', async () => {
    const W = E.waysGen('USD', 2, 3);
    const out = await mount({ ways: { level: 2, num: 3 } });
    await click('[data-money-ways-guess="some"]');
    for (const way of [...W.all].reverse()) await addWay(W, way);
    expect(q('[data-money-ways-guess="few"]').disabled).toBe(true); // no changing the guess later
    expect(q('[data-money-ways-done]')).toBe(null); // the student has to say so
    await click('[data-money-ways-sort]');
    expect(qa('[data-money-ways-row]').map((r) => r.getAttribute('data-money-ways-row'))).toEqual(W.all.map((w) => w.join('-')));
    await click('[data-money-ways-claim]');
    expect(q('[data-money-ways-done]').getAttribute('data-money-ways-done')).toBe('solved');
    expect(q('[data-money-ways-sum]').getAttribute('data-money-ways-sum').split('+').reduce((s, x) => s + Number(x), 0)).toBe(W.all.length);
    expect(out.awards).toEqual([['moneyMath', 12, 'every way to make an amount']]);
    const again = await mount({ ways: { level: 2, num: 3 }, moneyAwardSeen: out.m.moneyAwardSeen, moneyAwardKeys: out.m.moneyAwardKeys });
    for (const way of W.all) await addWay(W, way);
    await click('[data-money-ways-claim]');
    expect(again.awards).toEqual([]);
    expect(errors).toEqual([]);
  });
  it('trades one way for another and starts from a way on the list', async () => {
    const W = E.waysGen('USD', 2, 1);
    const out = await mount({ ways: { level: 2, num: 1 } });
    expect(q('[data-money-ways-trade]')).toBe(null);
    await addWay(W, W.all[0]);
    await click('[data-money-ways-trade]');
    expect(out.m.ways.draft).not.toEqual(W.all[0]);
    expect(out.m.ways.draft.reduce((s, k, i) => s + k * W.pool[i], 0)).toBe(W.total);
    await click('[data-money-ways-add]');
    expect(note()).toBe('new');
    await click('[data-money-ways-use="0"]');
    expect(out.m.ways.draft).toEqual(W.all[0]);
  });
  it('gives true hints, and shows a way only after two early claims, for no points', async () => {
    const W = E.waysGen('USD', 4, 5);
    const out = await mount({ ways: { level: 4, num: 5 } });
    await addWay(W, W.all[W.all.length - 1]);
    for (let i = 0; i < 3; i++) await click('[data-money-ways-hint]');
    expect(q('[data-money-ways-hint]').disabled).toBe(true);
    expect(qa('[data-money-ways-hints] p')).toHaveLength(4);
    expect(q('[data-money-ways-hints]').textContent).not.toMatch(/undefined|NaN|\{\w+\}|\d\.\d/);
    await click('[data-money-ways-claim]');
    await click('[data-money-ways-claim]');
    for (let i = 1; i < W.all.length; i++) await click('[data-money-ways-show]');
    expect(q('[data-money-ways-show]')).toBe(null);
    await click('[data-money-ways-claim]');
    expect(q('[data-money-ways-done]').getAttribute('data-money-ways-done')).toBe('shown');
    expect(out.awards).toEqual([]);
  });
  it('opens a different puzzle, and survives a broken save', async () => {
    const out = await mount({ ways: { level: 1, num: 1 } });
    const first = E.waysGen('USD', 1, 1).same;
    await click('[data-money-ways-new]');
    expect(E.waysGen('USD', out.m.ways.level, out.m.ways.num).same).not.toBe(first);
    await click('[data-money-ways-level="3"]');
    expect(out.m.ways.level).toBe(3);
    const W = E.waysGen('JPY', 2, 7);
    for (const ways of [null, [], 'x', { level: 9, num: 'x' }, { level: 2, num: 7, key: W.key, draft: ['a', -4, 1e9], found: [[1], null], guess: 7, note: { k: 'over', v: 'x' }, done: true, claims: -3, hints: 99 }]) {
      await mount({ currency: 'JPY', ways });
      expect(q('[data-money-ways]')).toBeTruthy();
      expect(q('[data-money-ways-done]')).toBe(null);
      expect(q('#money-tool-panel').textContent).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(errors).toEqual([]);
  });
});
