// Money Math: Mystery Coins (riddles with one answer) and the "Start here" path.
// The riddles are generated, so an independent solver reads the clues as plain
// sentences, tries every tray of coins and proves that exactly one fits.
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
    const [state, setState] = React.useState({ _moneyMath: Object.assign({ tab: 'mystery', currency: 'USD' }, seed) });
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
const click = (sel) => React.act(async () => { const b = typeof sel === 'string' ? q(sel) : sel; expect(b, String(sel)).toBeTruthy(); expect(b.disabled).toBeFalsy(); b.click(); });
const type = (el, value) => React.act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); });
const unitsOf = (R) => Object.keys(R.set).map(Number).flatMap((u) => Array(R.set[u]).fill(u));
const add = async (units) => { for (const u of units) await click(`[data-money-myst-add="${u}"]`); };
const CODES = ['USD', 'EUR', 'GBP', 'CAD', 'JPY', 'MXN', 'AUD', 'INR'];

function solutions(R) {
  const n = R.clues.find((c) => c.k === 'count').n, goal = R.clues.find((c) => c.k === 'total').v, tray = [], hits = [];
  const fits = () => {
    const num = (u) => tray.filter((x) => x === u).length, kinds = [...new Set(tray)];
    return R.clues.every((c) => ({
      count: () => tray.length === c.n, total: () => tray.reduce((a, b) => a + b, 0) === c.v, same: () => kinds.length === 1, kinds: () => kinds.length === c.n,
      only: () => kinds.length === c.list.length && c.list.every((u) => kinds.includes(u)), none: () => !kinds.includes(c.u), times: () => num(c.a) === c.m * num(c.b),
    })[c.k]());
  };
  (function go(i, sum) {
    if (sum > goal) return;
    if (tray.length === n) { if (fits()) hits.push(tray.join()); return; }
    for (let j = i; j < R.pool.length; j++) { tray.push(R.pool[j]); go(j, sum + R.pool[j]); tray.pop(); }
  })(0, 0);
  return hits;
}

describe('mystery coin riddles', () => {
  it('have exactly one answer in every currency and level, and are the same every time', () => {
    for (const code of CODES) for (const L of E.MYSTERY_LEVELS) for (let n = 1; n <= 40; n++) {
      const R = E.mysteryGen(code, L, n);
      expect(solutions(R), `${code} ${L} ${n}`).toEqual([unitsOf(R).join()]);
      E.mysteryGen(code, L, n + 1);
      expect(E.mysteryGen(code, L, n)).toEqual(R);
    }
  });
  it('need every extra clue at level 4', () => {
    for (let n = 1; n <= 60; n++) {
      const R = E.mysteryGen('USD', 4, n);
      expect(solutions({ ...R, clues: R.clues.filter((c) => c.k === 'count' || c.k === 'total' || c.k === 'kinds') }).length).toBeGreaterThan(1);
      expect(E.mysteryRivals(R, 41).every((s) => !E.mysteryCheck(R, unitsOf({ set: s })).ok)).toBe(true);
    }
  });
  it('use only coins the currency has', async () => {
    for (const code of CODES) {
      await mount({ currency: code, mystery: { level: 4, num: 3 } });
      const names = qa('[data-money-myst-add]').map((b) => b.textContent);
      expect(names.length).toBe(E.MYSTERY_POOLS[code].length + (E.MYSTERY_MORE[code] || []).length);
      expect(new Set(names).size).toBe(names.length);
      expect(q('#money-tool-panel').textContent).not.toMatch(/\{\w+\}|undefined|NaN/);
    }
    expect(errors).toEqual([]);
  });
  it('suggest a move that keeps what is right and never lands on the answer', () => {
    let seen = 0;
    for (const L of [2, 3, 4]) for (let n = 1; n <= 60; n++) {
      const R = E.mysteryGen('USD', L, n), tray = Array.from({ length: R.n }, (_, i) => R.pool[(n + i) % R.pool.length]), m = E.mysteryMove(R, tray);
      if (!m) continue;
      seen++;
      expect(m.how).toBe('swap');
      const after = tray.slice(); after[after.indexOf(m.from)] = m.to;
      expect(m.done).toBe(E.mysteryCheck(R, after).ok);
      expect(Math.abs(E.mysteryCheck(R, after).total - R.total)).toBeLessThan(Math.abs(E.mysteryCheck(R, tray).total - R.total));
    }
    expect(seen).toBeGreaterThan(60);
  });
});

describe('the Mystery Coins tab', () => {
  it('opens at a level for the grade', async () => {
    for (const [gradeLevel, level] of [['Kindergarten', 1], ['1st Grade', 1], ['3rd Grade', 2], ['7th Grade', 3], ['10th Grade', 4]]) {
      await mount({}, { gradeLevel });
      expect(q('[data-money-myst]').getAttribute('data-money-myst'), gradeLevel).toBe(`USD:${level}:1`);
    }
  });

  it('checks clue by clue, keeps the tries, and pays once', async () => {
    const R = E.mysteryGen('USD', 2, 1), out = await mount({ mystery: { level: 2, num: 1 } }); // 7 coins, nickels and dimes, 50¢
    expect(qa('[data-money-myst-clues] li').map((l) => l.textContent)).toEqual(['I have 7 coins.', 'I have only nickels and dimes, at least one of each.', 'Together they make 50¢.']);
    await click('[data-money-myst-check]');
    expect(q('[data-money-myst-tray]').textContent).toContain('Put some coins');
    await add([5, 5, 10, 25]);
    expect(q('[data-money-myst-clues]').getAttribute('data-money-myst-clues')).toBe('open'); // nothing is marked before a check
    await click('[data-money-myst-check]');
    expect(q('[data-money-myst-clues]').getAttribute('data-money-myst-clues')).toBe('000');
    const text = q('[data-money-myst-clues]').textContent;
    expect(text).toContain('You have 4 coins.');
    expect(text).toContain('You have 1 quarter.');
    expect(text).toContain('Yours make 45¢. That is 5¢ too little.');
    await click('[data-money-myst-clear]');
    expect(q('[data-money-myst-clues]').getAttribute('data-money-myst-clues')).toBe('open'); // changed: the marks go
    await add([5, 5, 5, 10, 10, 10, 10]);
    await click('[data-money-myst-check]');
    expect(q('[data-money-myst-clues]').getAttribute('data-money-myst-clues')).toBe('110');
    expect(q('[data-money-myst-move]').textContent).toContain('Swap one coin for another kind'); // one swap from done: no coin is named
    expect(q('[data-money-myst-move]').textContent).not.toMatch(/dime|nickel/);
    expect(q('[data-money-myst-tries]').getAttribute('data-money-myst-tries')).toBe('2');
    await click('[data-money-myst-piece="6"]');
    await add([5]);
    await click('[data-money-myst-check]');
    expect(q('[data-money-myst-done]').getAttribute('data-money-myst-done')).toBe('solved');
    expect(q('[data-money-myst-proof]').textContent).toBe('4 × 5¢ + 3 × 10¢ = 20¢ + 30¢ = 50¢');
    expect(qa('[data-money-myst-list] tbody tr')).toHaveLength(6);
    expect(qa('[data-money-myst-hit]')).toHaveLength(1);
    expect(out.awards).toEqual([['moneyMath', 6, 'mystery coins riddle']]);
    // The same riddle again, by its number: no second payment.
    await type(q('#money-myst-num'), '1');
    await click('[data-money-myst-open]');
    expect(q('[data-money-myst-tray]').getAttribute('data-money-myst-tray')).toBe('');
    await add(unitsOf(R));
    await click('[data-money-myst-check]');
    expect(q('[data-money-myst-done]').textContent).toContain('earns no more points');
    expect(out.awards).toHaveLength(1);
    expect(errors).toEqual([]);
  });

  it('explains a right total with the wrong number of coins as a trade', async () => {
    await mount({ mystery: { level: 2, num: 1 } });
    await add([5, 5, 5, 5, 5, 5, 5, 5, 10]); // 50¢ from 9 coins
    await click('[data-money-myst-check]');
    expect(q('[data-money-myst-move]').textContent).toContain('2 nickels make the same as 1 dime');
  });

  it('shows the coins only after two different misses, for no points now or later', async () => {
    const R = E.mysteryGen('USD', 3, 2), out = await mount({ mystery: { level: 3, num: 2 } });
    await add([1]); await click('[data-money-myst-check]'); await click('[data-money-myst-check]'); // the same set twice is one miss
    expect(out.m.mystery.misses).toBe(1);
    expect(q('[data-money-myst-show]')).toBeNull();
    await add([1]); await click('[data-money-myst-check]');
    await click('[data-money-myst-show]');
    expect(q('[data-money-myst-done]').getAttribute('data-money-myst-done')).toBe('shown');
    expect(q('[data-money-myst-tray]').getAttribute('data-money-myst-tray')).toBe(unitsOf(R).join());
    await type(q('#money-myst-num'), '2');
    await click('[data-money-myst-open]');
    await add(unitsOf(R));
    await click('[data-money-myst-check]');
    expect(out.awards).toEqual([]);
    expect(errors).toEqual([]);
  });

  it('gives three hints with every number filled in, and no hint is the whole answer', async () => {
    for (const [i, code] of CODES.entries()) for (const L of E.MYSTERY_LEVELS) for (const num of [i + 1]) {
      await mount({ currency: code, mystery: { level: L, num, key: `${code}:${L}:${num}`, hints: 3 } });
      expect(q('[data-money-myst-hints]').textContent, `${code} ${L} ${num}`).not.toMatch(/\{\w+\}|undefined|NaN/);
      expect(q('[data-money-myst-hint]').disabled).toBe(true);
      expect(q('[data-money-myst-done]')).toBeNull();
    }
  });

  it('gives a different riddle for "New riddle"', async () => {
    const out = await mount({ mystery: { level: 1, num: 1 } });
    for (let i = 0; i < 15; i++) {
      const before = q('[data-money-myst-clues]').textContent;
      await click('[data-money-myst-new]');
      expect(q('[data-money-myst-clues]').textContent).not.toBe(before);
    }
    expect(out.m.mystery.level).toBe(1);
  });

  it('renders damaged saves and every theme', async () => {
    const saves = [null, 4, 'x', [], { level: 'z', num: {} }, { level: 2, num: 1, key: 'USD:2:1', tray: 'abc', tries: [1, null, [9]], checked: 7, misses: 'q', hints: -3, done: true },
      { level: 2, num: 1, key: 'USD:2:1', tray: Array(99).fill(5), checked: [], done: true }];
    for (const theme of [{}, { isDark: true, theme: 'dark' }, { isContrast: true, theme: 'contrast' }]) for (const mystery of saves) {
      await mount({ mystery }, theme);
      expect(q('[data-money-myst-riddle]')).toBeTruthy();
      expect(q('[data-money-myst-done]')).toBeNull(); // "done" needs coins that fit
    }
    expect(errors).toEqual([]);
  });
});

describe('Start here', () => {
  const credit = (activity, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${activity}|${i}`, true]));
  it('has its steps for each grade level and ticks them from saved credit', () => {
    for (const g of ['elementary', 'middle', 'high', 'college', 'nonsense']) {
      const P = E.moneyLearningPath(g, null);
      expect(P.steps).toHaveLength(g === 'elementary' || g === 'nonsense' ? 5 : 4);
      expect(P).toMatchObject({ next: 0, done: 0 });
    }
    const seen = { ...credit('coin-counting', 5), ...credit('mystery-coins', 2), 'mystery-coins-x|1': true };
    const P = E.moneyLearningPath('elementary', seen);
    expect(P.steps.map((s) => s.have)).toEqual([3, 2, 0, 0, 0]);
    expect(P.next).toBe(1);
    expect(E.moneyLearningPath('high', { ...credit('discount-calculation', 3), ...credit('coupon-stack', 3), ...credit('currency-conversion', 3), ...credit('finance-quiz', 3) }).next).toBe(-1);
  });
  it('starts at the student’s grade, and the menu still wins', async () => {
    for (const [gradeLevel, id] of [['2nd Grade', 'elementary'], ['6th Grade', 'middle'], ['11th Grade', 'high'], ['College', 'college'], [undefined, 'elementary']]) {
      await mount({ tab: 'coins' }, { gradeLevel });
      expect(q('[data-money-path]').getAttribute('data-money-path')).toBe(id);
    }
    await mount({ tab: 'coins', grade: 'high' }, { gradeLevel: '2nd Grade' });
    expect(q('[data-money-path]').getAttribute('data-money-path')).toBe('high');
  });
  it('opens every step with something to do', async () => {
    const opened = {
      elementary: { count: 'coins', riddles: 'mystery', ways: 'ways', change: 'change', cart: 'store' },
      middle: { riddles: 'mystery', tip: 'tips', sale: 'tips', unit: 'cents' },
      high: { sale: 'tips', coupons: 'cents', exchange: 'exchange', quiz: 'finance' },
    };
    for (const grade of Object.keys(opened)) for (const [step, tab] of Object.entries(opened[grade])) {
      const out = await mount({ tab: 'coins', grade, pathOpen: true });
      await click(`[data-money-path-step="${step}"]`);
      expect(out.m.tab, step).toBe(tab);
      const ready = { count: () => out.m.challengeMode && out.m.placed.length >= 4 && !q('[data-money-studio-panel]') || out.m.placed.length >= 4, riddles: () => q('[data-money-myst-add]'), ways: () => q('[data-money-ways-add]'), change: () => out.m.changePaid > out.m.changePrice,
        cart: () => out.m.challengeMode, tip: () => out.m.tipMode === 'tip' && out.m.tipBill > 0, sale: () => out.m.tipMode === 'discount' && out.m.discOriginal > 0,
        unit: () => q('[data-money-step="unit"] .grid button'), coupons: () => q('[data-money-step="coupons"] input'), exchange: () => out.m.exchFrom, quiz: () => q('#money-finance-panel .grid button') }[step];
      expect(ready(), step).toBeTruthy();
    }
    expect(errors).toEqual([]);
  });
  it('counts a riddle, then moves on to the next step', async () => {
    const R = E.mysteryGen('USD', 3, 1);
    const out = await mount({ grade: 'middle', mystery: { level: 3, num: 1 }, moneyAwardSeen: credit('mystery-coins', 2) });
    expect(q('[data-money-path-next]').getAttribute('data-money-path-next')).toBe('riddles');
    await add(unitsOf(R));
    await click('[data-money-myst-check]');
    expect(out.awards).toEqual([['moneyMath', 10, 'mystery coins riddle']]);
    expect(q('[data-money-path-next]').getAttribute('data-money-path-next')).toBe('tip');
    expect(q('[data-money-path-done]').textContent).toBe('1 of 4 steps done');
  });
  it('does not pay for a total that Practice mode already printed', async () => {
    const out = await mount({ tab: 'coins', placed: [{ name: 'Dime', value: 0.1, id: 'a' }], challengeMode: false });
    await click('[data-money-path-next="count"]');
    expect(Object.keys(out.m.moneyAnswerShown || {}).some((k) => k.startsWith('coin-counting|'))).toBe(true);
    expect(out.m.placed.length).toBeGreaterThanOrEqual(4); // and a fresh set is on the board
  });
});
