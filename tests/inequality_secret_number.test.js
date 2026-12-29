// Inequality Grapher, Secret Number: a hidden whole number is found by asking inequality
// questions. The answer "No" to x > 3 has to be read as x ≤ 3, and a good question halves
// the numbers that are left.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_inequality.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
beforeEach(() => { resetStemLab(); loadTool(FILE, 'inequality'); document.body.innerHTML = '<div id="root"></div>'; });
afterEach(async () => { vi.restoreAllMocks(); if (root) await React.act(() => root.unmount()); root = null; });

const rules = () => window.StemLab._registry.inequality._secret;
async function mount(inequality) {
  const view = { state: null, xp: vi.fn(), said: [] };
  function App() {
    const [state, setState] = React.useState({ inequality: { oneDMode: 'secret', ...inequality } });
    view.state = state;
    return window.StemLab._registry.inequality.render(makeCtx({ toolData: state, setToolData: setState, addToast: vi.fn(), awardXP: view.xp, announceToSR: (m) => view.said.push(m) }));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  view.game = () => view.state.inequality.secret;
  return view;
}
const panel = () => document.querySelector('[data-inequality-secret]');
const find = (sel) => panel().querySelector(sel);
async function press(text) {
  const b = [...panel().querySelectorAll('button')].find((x) => (typeof text === 'string' ? x.textContent === text : text.test(x.textContent)));
  expect(b, String(text)).toBeTruthy();
  await React.act(() => b.click());
}
async function type(el, text) {
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  await React.act(() => { set.call(el, text); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
async function ask(op, v) {
  await press(op);
  await type(find('input[type="number"]'), String(v));
  await press(/^Ask: is x/);
}
const game = (lv, x, more) => ({ secret: { lv, x, qs: [], op: '>', v: '2', ...more } });

describe('Secret Number rules', () => {
  it('halving finds every number on every level in the promised number of questions', () => {
    const G = rules();
    G.LEVELS.forEach((L, i) => {
      for (let x = L.lo; x <= L.hi; x++) {
        const qs = [];
        for (let r = G.left(i + 1, qs); r.n > 1; r = G.left(i + 1, qs)) {
          const q = { op: '>', v: r.lo + r.n / 2 - 1 };
          qs.push({ ...q, yes: G.holds(x, q) });
          expect(qs.length).toBeLessThanOrEqual(G.par(i + 1));
        }
        expect(G.left(i + 1, qs).lo).toBe(x);
        expect(qs.length).toBe(G.par(i + 1));
        expect(G.mostUneven(i + 1, qs)).toBe(null);
      }
    });
  });

  it('"No" always means the exact opposite, boundary included', () => {
    const G = rules();
    for (const op of G.OPS) for (const v of [3, 4, 5]) expect(G.holds(4, { op, v })).toBe(!G.holds(4, { op: G.NEG[op], v }));
  });

  it('works answers out again from the hidden number instead of trusting a save', () => {
    const c = rules().clean({ lv: 1, x: 6, qs: [{ op: '>', v: 4, yes: false }, { op: '>', v: 99 }, { op: 'constructor', v: 1 }, null], done: true });
    expect(c.qs).toEqual([{ op: '>', v: 4, yes: true }]);
    expect(c.done).toBe(false);
  });
});

describe('Secret Number in the tool', () => {
  it('is an activity, and starting it hides a number from the level', async () => {
    const view = await mount({ oneDMode: 'explore' });
    const tab = [...document.querySelectorAll('[data-inequality-activities] button')].find((b) => /Secret number/.test(b.textContent));
    await React.act(() => tab.click());
    await press('Start');
    expect(view.game().x).toBeGreaterThanOrEqual(1);
    expect(view.game().x).toBeLessThanOrEqual(8);
    expect(panel().textContent).toContain('1 ≤ x ≤ 8');
    expect(panel().textContent).toContain('8 numbers left');
  });

  it('plays a level to the end, saves it, and gives XP once', async () => {
    const view = await mount(game(1, 6));
    await ask('>', 4);
    expect(panel().textContent).toContain('4 < x ≤ 8');
    await ask('≤', 6);
    await ask('≥', 6);
    expect(panel().textContent).toContain('6 ≤ x ≤ 6');
    await type(find('#iq-secret-guess'), '5');
    await press('Check');
    expect(panel().textContent).toContain('5 does not fit x ≥ 6');
    expect(view.game().done).toBeFalsy();
    await type(find('#iq-secret-guess'), '6');
    await press('Check');
    expect(find('[data-iq-secret-done]').textContent).toContain('You found it: x = 6.');
    expect(view.state.inequality.secretSolved).toEqual({ L1: true, L1par: true });
    expect(view.xp.mock.calls.filter((c) => c[2] === 'Secret Number')).toHaveLength(1);
  });

  it('gives no XP for a level that was already found', async () => {
    const view = await mount({ ...game(1, 8, { qs: [{ op: '>', v: 7 }], guess: '8' }), secretSolved: { L1: true } });
    await press('Check');
    expect(find('[data-iq-secret-done]')).toBeTruthy();
    expect(view.xp).not.toHaveBeenCalled();
  });

  it('asks what "No" means before the picture changes, and explains the boundary mistake', async () => {
    const view = await mount(game(2, -3));
    await ask('≥', 4);
    expect(find('[data-iq-secret-say]').textContent).toContain('No, x ≥ 4 is not true.');
    expect(find('[data-iq-secret-known]').getAttribute('data-iq-secret-known')).toBe('16');
    await press('x ≤ 4');
    expect(panel().textContent).toContain('x ≤ 4 still allows 4. But 4 ≥ 4 is true');
    await press('x > 4');
    expect(panel().textContent).toContain('x > 4 goes in the same direction as your question.');
    await press('x < 4');
    expect(find('[data-iq-secret-say]')).toBe(null);
    expect(find('[data-iq-secret-known]').getAttribute('data-iq-secret-known')).toBe('12');
    expect(view.game().qs).toHaveLength(1);
  });

  it('explains the other boundary mistake too', async () => {
    await mount(game(2, 4));
    await ask('>', 4);
    await press('x < 4');
    expect(panel().textContent).toContain('x < 4 leaves out 4. But 4 > 4 is false');
  });

  it('does not count a question whose answer is already known', async () => {
    const view = await mount(game(1, 6, { qs: [{ op: '>', v: 4 }] }));
    await ask('>', 2);
    expect(find('[data-iq-secret-note]').textContent).toContain('It was not counted.');
    expect(view.game().qs).toHaveLength(1);
    await type(find('input[type="number"]'), '');
    await press('Ask');
    expect(find('[data-iq-secret-note]').textContent).toBe('Type a whole number from 1 to 8.');
  });

  it('names the most uneven cut after too many questions', async () => {
    const qs = [1, 2, 3, 4].map((v) => ({ op: '>', v }));
    await mount(game(1, 5, { qs: [...qs, { op: '<', v: 6 }], guess: '5' }));
    await press('Check');
    expect(find('[data-iq-secret-done]').textContent).toContain('always works in 3.');
    expect(find('[data-iq-secret-done]').textContent).toMatch(/Question 1 \(x > 1\) was the most uneven cut: one answer would have left 7 of 8 numbers/);
  });

  it('gives the badge once all four levels are found', async () => {
    const view = await mount({ ...game(1, 8, { qs: [{ op: '>', v: 7 }], guess: '8' }), secretSolved: { L2: true, L3: true, L4: true } });
    await press('Check');
    expect(view.state.inequality.badges.detective).toBe(true);
  });

  it('opens with a damaged save', async () => {
    for (const secret of [5, 'x', [], { lv: 9, x: 'a', qs: 'b' }, { lv: 2, x: 1e300 }, { lv: 1, x: 3, say: true, done: true, v: {} }]) {
      await mount({ secret, secretSolved: [] });
      expect(panel()).toBeTruthy();
      await React.act(() => root.unmount());
      document.body.innerHTML = '<div id="root"></div>';
    }
    root = null;
  });
});
