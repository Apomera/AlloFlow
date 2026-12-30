// Multiplication Table: the product game. Two markers sit on factors, a turn moves one of
// them, and their product is the box you take; four in a row wins. The rules are checked
// with a win-checker and a move list written separately from the tool's own.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_multtable.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null, E = null, errors = [];
beforeEach(() => {
  resetStemLab();
  loadTool(FILE, 'multtable');
  E = window.StemLab._multtableEngine || window.__multtableEngine || Object.values(window).find((x) => x && typeof x === 'object' && x.pgReplay) || window.StemLab._registry.multtable._engine;
  errors = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
});
afterEach(async () => {
  if (root) await React.act(async () => { root.unmount(); });
  root = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});
async function mount(game, more, extra) {
  const out = { latest: null, award: vi.fn(), said: [] };
  function App() {
    const [state, setState] = React.useState({ _multExt: Object.assign({ mtTab: 'game', game }, more) });
    out.latest = state._multExt;
    return window.StemLab._registry.multtable.render(makeCtx(Object.assign({ toolData: state, labToolData: state, setToolData: setState, setLabToolData: setState, awardXP: out.award, announceToSR: (m) => out.said.push(String(m)), gradeLevel: '4th Grade' }, extra || {})));
  }
  if (root) await React.act(async () => { root.unmount(); });
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return out;
}
const q = (sel) => document.querySelector(sel);
const click = (el) => React.act(async () => { expect(el).toBeTruthy(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const box = (p) => q(`[data-mt-pg-box="${p}"]`);
const put = (slot, f) => click(q(`[data-mt-pg-factor="${slot}:${f}"]`));
// Four in a row, looked for box by box on a grid.
function wonBy(side, owner) {
  for (let r = 0; r < side; r++) for (let c = 0; c < side; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const who = [0, 1, 2, 3].map((k) => { const y = r + dr * k, x = c + dc * k; return y < side && x >= 0 && x < side ? owner[y * side + x] : undefined; });
    if (who[0] !== undefined && who.every((w) => w === who[0])) return who[0];
  }
  return null;
}
async function playOut(out, limit = 40) {
  for (let i = 0; i < limit && !q('[data-mt-pg-end]'); i++) {
    const s = out.latest.game, g = E.pgReplay(s.board, s.num, s.moves), m = E.pgReply(g, 'sharp', s.num);
    if (g.at.length === 1) await put(1, m[0] === g.at[0] ? m[1] : m[0]);
    else if (E.pgFree(g.B, g.at, g.own)) { await put(0, m[0]); await put(1, m[1]); }
    else if (m[0] === g.at[0]) await put(1, m[1]); else await put(0, m[0]);
    await click(box(m[0] * m[1]));
  }
}

describe('the rules', () => {
  it('every board holds exactly the products of its factors, once each', () => {
    for (const id of [1, 2, 3]) {
      const B = E.pgBoard(id), want = new Set();
      for (const a of B.factors) for (const b of B.factors) want.add(a * b);
      expect(B.boxes).toEqual([...want].sort((x, y) => x - y));
      expect(B.boxes.length).toBe(B.side * B.side);
      for (const p of B.boxes) expect(B.ways[p].length).toBe(B.factors.filter((a) => B.factors.some((b) => b >= a && a * b === p)).length);
    }
  });
  it('whole games: only legal moves, one marker at a time, and the winner is the one a separate check finds', () => {
    let wins = 0, stuck = 0;
    for (const id of [1, 2, 3]) for (let num = 1; num <= 25; num++) {
      const B = E.pgBoard(id), owner = Array(B.boxes.length).fill(undefined);
      let g = E.pgReplay(id, num, []), at = [E.pgStart(id, num)], turn = 0;
      while (!g.over) {
        const m = E.pgReply(g, num % 2 ? 'easy' : 'fair', num), p = m[0] * m[1];
        const reach = at.length === 1 ? B.factors.map((f) => f * at[0]) : B.factors.flatMap((f) => [f * at[0], f * at[1]]);
        const anyOpen = reach.some((x) => owner[B.boxes.indexOf(x)] === undefined);
        if (anyOpen) expect(m.some((f) => at.includes(f)), `${id}/${num}`).toBe(true); else stuck++;
        expect(owner[B.boxes.indexOf(p)]).toBe(undefined);
        owner[B.boxes.indexOf(p)] = turn; at = m;
        g = E.pgReplay(id, num, g.moves.concat([m]));
        expect(g.winner).toBe(wonBy(B.side, owner));
        turn = 1 - turn;
      }
      if (g.winner !== null) wins++; else expect(owner.includes(undefined)).toBe(false);
    }
    expect(wins).toBeGreaterThan(50);
  });
  it('the planning player takes a win and blocks one; an illegal saved move ends the replay there', () => {
    let took = 0, blocked = 0;
    for (let num = 1; num <= 60; num++) {
      let g = E.pgReplay(2, num, []);
      while (!g.over) {
        const canWin = E.pgMoves(g.B, g.at, g.own).some((m) => E.pgReplay(2, num, g.moves.concat([m])).win);
        const m = E.pgReply(g, g.turn ? 'sharp' : 'easy', num), was = g.turn;
        g = E.pgReplay(2, num, g.moves.concat([m]));
        if (was && canWin) { took++; expect(g.winner).toBe(1); }
        if (was && !g.over) {
          const lets = (mv) => E.pgMoves(g.B, mv.at, mv.own).some((x) => E.pgReplay(2, num, mv.moves.concat([x])).win);
          if (lets(g)) { // only when nothing safer existed
            const before = E.pgReplay(2, num, g.moves.slice(0, -1));
            expect(E.pgMoves(g.B, before.at, before.own).every((x) => lets(E.pgReplay(2, num, before.moves.concat([x]))))).toBe(true);
          } else blocked++;
        }
      }
    }
    expect(took).toBeGreaterThan(40);
    expect(blocked).toBeGreaterThan(40);
    const s = E.pgStart(2, 9), ok = E.pgReplay(2, 9, [[s, 4], [s + 1 > 9 ? 1 : s + 1, 8], [s, 5]]);
    expect(ok.moves).toEqual([[s, 4]]);
  });
});

describe('playing', () => {
  it('a turn: move one marker, find the product, and the computer answers', async () => {
    const out = await mount({ board: 2, foe: 'easy', num: 9, moves: [] }), s = E.pgStart(2, 9);
    await click(box(20));
    expect(q('[data-mt-pg-note]').getAttribute('data-mt-pg-note')).toBe('marker');
    expect(q(`[data-mt-pg-factor="0:${s === 5 ? 6 : 5}"]`).disabled).toBe(true); // marker 1 stays for the first turn
    await put(1, 7);
    expect(q('[data-mt-pg-ask]').textContent).toBe(`${s} × 7 = ? Find that box on the board.`);
    await click(box(s * 7));
    expect(out.latest.game.moves.length).toBe(2);
    expect(box(s * 7).getAttribute('data-mt-pg-owner')).toBe('0');
    expect(document.querySelectorAll('[data-mt-pg-owner="1"]').length).toBe(1);
    expect(q('[data-mt-pg-log]').textContent).toMatch(new RegExp(`You: ${s} × 7 = ${s * 7}\\..*Computer: \\d+ × \\d+ = \\d+\\.`));
    expect(out.latest.factScores[`${Math.min(s, 7)}x${Math.max(s, 7)}`]).toEqual({ attempts: 1, correct: 1 });
    expect(errors).toEqual([]);
  });
  it('a wrong box names the mistake, never says the product, and counts as one miss', async () => {
    const num = Array.from({ length: 200 }, (_, i) => i + 1).find((n) => E.pgStart(2, n) === 6);
    const out = await mount({ board: 2, foe: 'easy', num, moves: [] });
    await put(1, 8);
    await click(box(14));
    expect(q('[data-mt-pg-miss]').getAttribute('data-mt-pg-miss')).toBe('added');
    await click(box(54));
    expect(q('[data-mt-pg-miss]').getAttribute('data-mt-pg-miss')).toBe('neighbour');
    expect(q('[data-mt-pg-strategy]').textContent.length).toBeGreaterThan(10);
    expect(q('[data-mt-pg-miss]').textContent).not.toMatch(/\b48\b/);
    expect(q('[data-mt-pg-show]')).toBe(null);
    await click(box(42));
    await click(q('[data-mt-pg-show]'));
    expect(box(48).getAttribute('data-mt-pg-owner')).toBe('0');
    expect(out.latest.factScores['6x8']).toEqual({ attempts: 1, correct: 0 });
    expect(out.latest.game.facts).toEqual([0]);
    expect(out.latest.visit.tally).toMatchObject({ added: 1, neighbour: 2 });
  });
  it('a taken box is refused kindly and the turn is kept', async () => {
    const s = E.pgStart(2, 9), out = await mount({ board: 2, foe: 'friend', num: 9, moves: [[s, 4]] });
    await put(0, 4); await put(0, s);
    const other = E.pgBoard(2).ways[s * 4].find((w) => !(w.includes(s) && w.includes(4)));
    if (other) expect(E.pgLegal(E.pgBoard(2), [s, 4], { [s * 4]: 0 }, other[0], other[1])).toBe(false);
    await put(1, 4 === s ? 5 : s); // s × s or a new box
    const p = out.latest.game.pend;
    await click(box(p[0] * p[1]));
    expect(out.latest.game.moves.length).toBe(2);
    // Move back onto the first pair: its box is taken.
    const g = out.latest.game, at = g.moves[1];
    expect(at[0]).toBe(s);
    await put(1, 4);
    await click(box(s * 4));
    expect(q('[data-mt-pg-note]').getAttribute('data-mt-pg-note')).toBe('taken');
    expect(out.latest.game.moves.length).toBe(2);
  });
  it('a finished game: result, first-try count, credit once, then which box is easier to get', async () => {
    const out = await mount({ board: 2, foe: 'easy', num: 9, moves: [] }, { gameWins: 2 });
    await playOut(out);
    expect(q('[data-mt-pg-end]').getAttribute('data-mt-pg-end')).toBe('0');
    expect(q('[data-mt-pg-end]').textContent).toMatch(/Four in a row\. You win!.*You found (\d+) of your \1 products/);
    expect(document.querySelectorAll('[data-mt-pg-won]').length).toBeGreaterThanOrEqual(4);
    expect(out.latest.gameWins).toBe(3);
    expect(out.latest.badges.fourInARow).toBe(true);
    expect(out.award.mock.calls.filter((c) => c[2] === 'product game')).toEqual([['multtable', 5, 'product game']]);
    await click(box(1)); // the board is closed
    expect(out.latest.gameWins).toBe(3);
    const W = E.pgWaysPair(2, 9);
    expect(q('[data-mt-pg-ways]')).toBe(null);
    await click(q(`[data-mt-pg-easier="${W.pair.find((p) => p !== W.right)}"]`));
    expect(q('[data-mt-pg-after]').getAttribute('data-mt-pg-after')).toBe('wrong');
    expect(q('[data-mt-pg-ways-why]').textContent).toContain(`${W.right} can be made as`);
    expect(box(W.right).querySelector('[data-mt-pg-ways]').getAttribute('data-mt-pg-ways')).toBe(String(E.pgBoard(2).ways[W.right].length));
    expect(errors).toEqual([]);
  });
  it('two players share the screen: no scores for either, and no computer moves', async () => {
    const out = await mount({ board: 1, foe: 'friend', num: 3, moves: [] });
    await playOut(out);
    expect(q('[data-mt-pg-end]').textContent).toMatch(/Player [12] has four in a row!|draw/);
    expect(out.latest.factScores).toBeFalsy();
    expect(out.latest.gameWins).toBeFalsy();
    expect(out.award).not.toHaveBeenCalled();
    expect(q('[data-mt-pg-hint]')).toBe(null);
  });
  it('hints fit the turn (win, block, build), fill every number in, and stop at three', async () => {
    const seen = {};
    for (let num = 1; num <= 40; num++) {
      let g = E.pgReplay(2, num, []);
      while (!g.over) {
        if (g.turn === 0) {
          const th = E.pgThink(g);
          if (!seen[th.why]) {
            seen[th.why] = true;
            await mount({ board: 2, foe: 'fair', num, moves: g.moves, hints: 3, hintAt: g.moves.length });
            const text = q('[data-mt-pg-hints]').textContent;
            expect(q('[data-mt-pg-why]').getAttribute('data-mt-pg-why')).toBe(th.why);
            expect(text).not.toMatch(/\{\w+\}|undefined|NaN/);
            expect(q('[data-mt-pg-hint]').disabled).toBe(true);
          }
        }
        g = E.pgReplay(2, num, g.moves.concat([E.pgReply(g, 'fair', num)]));
      }
    }
    expect(Object.keys(seen).sort()).toEqual(['block', 'build', 'win']);
  });
  it('one tab stop on the board, arrow keys move, and every box says whose it is', async () => {
    const s = E.pgStart(2, 9);
    await mount({ board: 2, foe: 'friend', num: 9, moves: [[s, 7]] });
    const stops = [...document.querySelectorAll('[data-mt-pg-box]')].filter((b) => b.tabIndex === 0);
    expect(stops.length).toBe(1);
    stops[0].focus();
    await React.act(async () => { stops[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); });
    expect(document.activeElement.getAttribute('data-mt-pg-at')).toBe('6');
    expect(box(s * 7).getAttribute('aria-label')).toBe(`${s * 7}. Player 1’s box. Taken last`);
    expect(box(81).getAttribute('aria-label')).toBe('81. Free');
  });
  it('survives damaged saves in every theme', async () => {
    const bad = [null, 5, 'x', [], { board: 9, foe: 'zz', num: 'q', moves: 'no' }, { board: 2, num: 9, moves: [[3], null, [99, 1]], pend: [1, 'b'], miss: 4, facts: 'x', hints: 'many', ways: {} }, { board: 1, foe: 'easy', num: 2, moves: [], pend: { a: 1 }, note: 'taken', noteAt: 7, miss: { of: 'x', n: {}, m: null } }];
    for (const game of bad) for (const theme of [{}, { isDark: true, theme: 'dark' }, { isContrast: true, theme: 'contrast' }]) {
      await mount(game, {}, theme);
      expect(q('[data-mt-pg]'), JSON.stringify(game)).toBeTruthy();
      expect(q('[data-mt-pg]').textContent).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(errors).toEqual([]);
  });
});
