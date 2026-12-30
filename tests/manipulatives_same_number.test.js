// Math Manipulatives, Same Number, New Blocks: trading base-ten blocks keeps the value and
// changes the count of blocks by 9, which is what regrouping in subtraction relies on.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_manipulatives.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
beforeEach(() => { resetStemLab(); loadTool(FILE, 'base10'); document.body.innerHTML = '<div id="root"></div>'; });
afterEach(async () => { vi.restoreAllMocks(); if (root) await React.act(() => root.unmount()); root = null; });

const rules = () => window.ManipulativesSame;
const tool = () => window.StemLab._registry.base10;
async function mount(saved) {
  const view = { state: null, xp: vi.fn(), said: [] };
  function App() {
    const [state, setState] = React.useState({ _manipulatives: { mode: 'sameNumber', soundEnabled: false, ...saved } });
    view.state = state;
    return tool().render(makeCtx({ toolData: state, setToolData: setState, addToast: vi.fn(), awardXP: view.xp, announceToSR: (m) => view.said.push(m) }));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  view.m = () => view.state._manipulatives;
  view.levelXp = () => view.xp.mock.calls.filter((c) => /Same Number/.test(c[2]));
  return view;
}
const panel = () => document.querySelector('[data-same-number]');
const now = () => Number(panel().querySelector('[data-sn-now]').getAttribute('data-sn-now'));
const move = (m) => React.act(() => panel().querySelector(`[data-sn-move="${m}"]`).click());
async function press(text) {
  const b = [...panel().querySelectorAll('button')].find((x) => (typeof text === 'string' ? x.textContent === text : text.test(x.textContent)));
  expect(b, String(text)).toBeTruthy();
  await React.act(() => b.click());
}
const firstAsk = (possible) => { for (let i = 0; i < 30; i++) if (rules().possible(rules().puzzle(4, i)) === possible) return i; throw new Error('no such puzzle'); };

describe('Same Number rules', () => {
  it('a trade keeps the value and changes the count by exactly 9', () => {
    const G = rules();
    let b = [3, 0, 2];
    for (const m of ['ht', 'to', 'to', 'ot', 'ht', 'th', 'to']) {
      const c = G.trade(b, m);
      expect(G.value(c)).toBe(302);
      expect(Math.abs(G.count(c) - G.count(b))).toBe(9);
      b = c;
    }
  });
  it('refuses a trade without enough blocks, or onto a full mat', () => {
    const G = rules();
    expect(G.why([1, 0, 4], 'to')).toBe('few');
    expect(G.why([0, 3, 9], 'ot')).toBe('few');
    expect(G.why([0, 3, 65], 'to')).toBe('full');
    expect(G.trade([1, 0, 4], 'to')).toEqual([1, 0, 4]);
  });
  it('calls a count possible exactly when trading can reach it', () => {
    const G = rules();
    for (let i = 0; i < 60; i++) { const p = G.puzzle(4, i); expect(G.possible(p), JSON.stringify(p)).toBe(G.fewest(p) !== null); }
    expect(G.counts(34)).toEqual([7, 16, 25, 34]);
  });
  it('level 3 includes subtracting across a zero, which takes two trades', () => {
    const p = rules().puzzle(3, 1);
    expect(rules().normal(p.n)[1]).toBe(0);
    expect(rules().fewest(p)).toBe(2);
  });
});

describe('Same Number, New Blocks on screen', () => {
  it('solving level 1 shows the pattern, gives XP once and marks the level', async () => {
    const view = await mount({});
    const p = rules().puzzle(1, 0), start = now();
    expect(panel().textContent).toContain(`Show ${p.n} with exactly ${p.target} blocks.`);
    await move('to');
    expect(now()).toBe(start + 9);
    expect(panel().querySelector('[data-sn-done]').textContent).toMatch(/Nobody can do it in fewer.*Block counts that work for/);
    expect(view.m().sameSolved).toEqual({ L1: true });
    expect(view.levelXp()).toHaveLength(1);
    expect(view.said.at(-1)).toContain('You did it!');
    await press('New puzzle');
    expect(panel().querySelector('[data-sn-done]')).toBeNull();
    const q = rules().puzzle(1, 1);
    for (let k = rules().fewest(q); k > 0; k--) await move('to');
    expect(panel().querySelector('[data-sn-done]')).toBeTruthy();
    expect(view.levelXp()).toHaveLength(1);
  });
  it('explains a trade that cannot be made and leaves the blocks alone', async () => {
    const view = await mount({});
    const start = now();
    expect(panel().querySelector('[data-sn-move="ot"]').getAttribute('aria-disabled')).toBe('true');
    expect(panel().querySelector('[data-sn-move="ot"]').textContent).toContain('(not enough)');
    await move('ot');
    expect(now()).toBe(start);
    expect(panel().querySelector('[data-sn-note]').textContent).toMatch(/not have enough/);
    expect(view.said.at(-1)).toMatch(/not have enough/);
  });
  it('says how many trades were needed when more were used', async () => {
    await mount({ same: { lv: 2, i: 0 } });
    const p = rules().puzzle(2, 0);
    expect(rules().fewest(p)).toBe(2);
    await move('ht'); await move('th');
    await move('ht'); await move('to');
    const text = panel().querySelector('[data-sn-done]')?.textContent || '';
    expect(text).toMatch(/You used 4 trades\. It can be done in 2 trades\./);
  });
  it('level 3 finishes when every place has enough, and shows what is left', async () => {
    await mount({ same: { lv: 3, i: 1 } });
    const p = rules().puzzle(3, 1);
    await press(/Hint/);
    expect(panel().querySelector('[data-sn-hint]').textContent).toMatch(/no tens to break/);
    await move('ht');
    expect(panel().querySelector('[data-sn-done]')).toBeNull();
    await move('to');
    expect(panel().querySelector('[data-sn-done]').textContent).toContain(`Take away ${p.take} (the dashed blocks) and ${p.n - p.take} is left`);
    expect(panel().querySelector('[data-sn-move]')).toBeNull();
    const gone = panel().querySelectorAll('[data-sn-piece="gone"]').length;
    expect(gone).toBe(rules().count(rules().normal(p.take)));
  });
  it('level 4 counts only after an impossible puzzle is explained', async () => {
    const view = await mount({ same: { lv: 4, i: firstAsk(false) } });
    await press('It cannot be done');
    await press(/changes the count by 10/);
    expect(panel().querySelector('[data-sn-note]').textContent).toMatch(/1 block goes out/);
    expect(view.m().sameSolved).toBeUndefined();
    await press(/changes the count by 9/);
    expect(panel().querySelector('[data-sn-done]').textContent).toMatch(/can never show/);
    expect(view.m().sameSolved).toEqual({ L4: true });
  });
  it('does not accept "It cannot be done" for a puzzle that can', async () => {
    const view = await mount({ same: { lv: 4, i: firstAsk(true) } });
    await press('It cannot be done');
    expect(panel().querySelector('[data-sn-note]').textContent).toMatch(/It can be done/);
    expect(panel().querySelector('[data-sn-why]')).toBeNull();
    const p = rules().puzzle(4, firstAsk(true));
    for (let k = rules().fewest(p); k > 0; k--) await move('to');
    expect(panel().querySelector('[data-sn-done]').textContent).toMatch(/one that cannot be done/);
    expect(view.m().sameSolved || {}).toEqual({});
  });
  it('the last level finished gives the badge', async () => {
    const view = await mount({ sameSolved: { L2: true, L3: true, L4: true } });
    await move('to');
    expect(view.m().earnedBadges.same_all).toBeTruthy();
  });
  it('opens from the blocks screen and from the tool menu', async () => {
    const view = await mount({ mode: 'blocks' });
    await React.act(() => document.querySelector('[data-open-same-number]').click());
    expect(view.m().mode).toBe('sameNumber');
    expect(panel()).toBeTruthy();
    expect([...document.querySelectorAll('option')].filter((o) => o.value === 'sameNumber')).toHaveLength(1);
  });
  it('starts afresh when a saved game does not add up', async () => {
    for (const same of [null, 5, [], { lv: 9 }, { lv: 1, i: 0, b: [9, 9, 9] }, { lv: 4, cant: true, done: true, i: -1 }, { last: 'constructor', trail: ['x'] }]) {
      const view = await mount({ same, sameSolved: 'yes' });
      expect(panel(), JSON.stringify(same)).toBeTruthy();
      expect(view.state).toBeTruthy();
      await React.act(() => root.unmount()); root = null; document.body.innerHTML = '<div id="root"></div>';
    }
  });
});

describe('Goals', () => {
  it('read this tool\'s own saved progress and survive an empty save', () => {
    const cfg = tool(), quest = (id) => cfg.questHooks.find((q) => q.id === id);
    expect(cfg.questDataKey).toBe('_manipulatives');
    for (const q of cfg.questHooks) for (const d of [undefined, {}, { sameSolved: 5, modesVisited: 'x', quizSolved: 'y' }]) { expect(q.check(d)).toBe(false); expect(typeof q.progress(d)).toBe('string'); }
    expect(quest('same_2').check({ sameSolved: { L1: true, L3: true } })).toBe(true);
    expect(quest('quiz_5').check({ quizSolved: 5 })).toBe(true);
    expect(quest('models_5').check({ modesVisited: { blocks: 1, abacus: 1, quiz: 1, counters: 1, help: 1 } })).toBe(false);
    expect(quest('models_5').check({ modesVisited: { blocks: 1, abacus: 1, quiz: 1, counters: 1, cRods: 1 } })).toBe(true);
  });
});
