// Game Design Studio: "Only if" conditions on rules. Play (GS_E.step) and the level check (GS_E.solve)
// must read a condition the same way, and a rule without one must behave as it always did.
// GS_FILE=<path> runs everything against another copy of the tool.
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
let E; let G;
beforeAll(() => { resetStemLab(); const cfg = loadTool(toolPath, 'gameStudio'); E = cfg._engine; G = cfg._game; });

const R = 'ArrowRight'; const L = 'ArrowLeft'; const D = 'ArrowDown';
const map = (rows) => G.fromRows(rows, rows[0].length, rows.length);
function play(rows, keys, o) {
  const S = E.settings(o || {});
  let w = E.init(map(rows), rows[0].length, rows.length, o || {});
  for (const k of keys) w = E.step(w, k, S);
  return w;
}
const solve = (rows, o) => E.solve(map(rows), rows[0].length, rows.length, o || {});
const onFlag = (cond) => ({ events: { player: [{ trigger: 'onCollide', param: 'flag', action: 'stop', actionParam: '', cond }] } });

describe('a condition decides if a rule runs', () => {
  // P . c . F : the coin is on the way, or can be walked around on the lower row.
  const ROWS = ['######', '#PgcF#', '#gggg#', '######'];

  it('the flag waits while coins are left, and lets you win once they are collected', () => {
    const o = onFlag({ k: 'coinsLeft' });
    const early = play(ROWS, [D, R, R, R, 'ArrowUp'], o);
    expect(early.coins).toBe(0);
    expect(early.won).toBe(false);
    expect([early.px, early.py]).toEqual([4, 2]);
    const done = play(ROWS, [R, R, R], o);
    expect(done.coins).toBe(1);
    expect(done.won).toBe(true);
  });

  it('the level check obeys it: its route picks up the coin first, and really wins', () => {
    const r = solve(ROWS, onFlag({ k: 'coinsLeft' }));
    expect(r.winnable).toBe(true);
    const w = play(ROWS, r.inputs, onFlag({ k: 'coinsLeft' }));
    expect(w.won).toBe(true);
    expect(w.coins).toBe(1);
  });

  it('a level can be winnable ONLY when the condition can come true', () => {
    const open = ['######', '#PkgF#', '######'];
    const noKey = ['######', '#PggF#', '######'];
    const o = onFlag({ k: 'keysBelow', n: 1 });
    expect(solve(open, o).winnable).toBe(true);
    expect(play(open, solve(open, o).inputs, o).won).toBe(true);
    expect(solve(noKey, o).winnable).toBe(false);
    expect(play(noKey, [R, R, R, R], o).won).toBe(false);
    // The same rule with no condition always stops the player: neither level can be won.
    expect(solve(open, onFlag(undefined)).winnable).toBe(false);
  });

  it('a winGame rule with "score at least" makes a flagless level winnable only with enough coins', () => {
    const o = (n) => ({ events: { player: [{ trigger: 'onCollide', param: 'npc', action: 'winGame', actionParam: '', cond: { k: 'scoreMin', n } }] } });
    const rows = ['#######', '#PccgN#', '#######'];
    expect(map(rows)['5,1']).toBe('npc');
    expect(solve(rows, o(20)).winnable).toBe(true);
    expect(play(rows, solve(rows, o(20)).inputs, o(20)).won).toBe(true);
    expect(solve(rows, o(30)).winnable).toBe(false);
  });

  it('every condition reads the world the way its words say', () => {
    const w = { score: 50, keys: 1, lives: 2, coins: 1, tc: 2 };
    const ok = (k, n) => E.condOk(w, { k, n });
    expect([ok('scoreMin', 50), ok('scoreMin', 51)]).toEqual([true, false]);
    expect([ok('scoreBelow', 51), ok('scoreBelow', 50)]).toEqual([true, false]);
    expect([ok('keysMin', 1), ok('keysMin', 2)]).toEqual([true, false]);
    expect([ok('keysBelow', 2), ok('keysBelow', 1)]).toEqual([true, false]);
    expect([ok('livesMax', 2), ok('livesMax', 1)]).toEqual([true, false]);
    expect([ok('livesMin', 2), ok('livesMin', 3)]).toEqual([true, false]);
    expect([ok('coinsAll'), ok('coinsLeft')]).toEqual([false, true]);
    expect(E.condOk(Object.assign({}, w, { coins: 2 }), { k: 'coinsAll' })).toBe(true);
  });

  it('when a key rule is not allowed yet, the older rule for that key still gets its turn', () => {
    const o = { events: { player: [
      { trigger: 'onKey', param: R, action: 'move', actionParam: 'down' },
      { trigger: 'onKey', param: R, action: 'move', actionParam: 'left', cond: { k: 'keysMin', n: 1 } }
    ] } };
    const rows = ['#####', '#ggg#', '#gPg#', '#gkg#', '#ggg#', '#####'];
    const one = play(rows, [R], o);
    expect([one.px, one.py, one.keys]).toEqual([2, 3, 1]);
    const two = play(rows, [R, R], o);
    expect([two.px, two.py]).toEqual([1, 3]);
  });

  it('timers and enemy rules check their condition each time', () => {
    const drain = { events: { player: [{ trigger: 'onTimer', param: '1', action: 'loseLife', actionParam: '', cond: { k: 'livesMin', n: 2 } }] } };
    const w = play(['#######', '#Pggggg', '#######'], [R, L, R, L, R], drain);
    expect(w.lives).toBe(1);
    expect(w.dead).toBeFalsy();
    // Enemies walk until the player has a key, then stand still.
    const freeze = { chase: 0, events: { enemy: [{ trigger: 'onStart', param: '', action: 'stop', actionParam: '', cond: { k: 'keysMin', n: 1 } }] } };
    const rows = ['##########', '#PgkggggE#', '#gggggggg#', '##########'];
    const x = (n) => play(rows, [D, R, R, 'ArrowUp', L, L].slice(0, n), freeze).en[0][0];
    expect(x(3)).not.toBe(x(2));
    expect(play(rows, [D, R, R, 'ArrowUp'], freeze).keys).toBe(1);
    expect([x(5), x(6)]).toEqual([x(4), x(4)]);
    // With the condition gone they never move at all.
    const always = { chase: 0, events: { enemy: [{ trigger: 'onStart', param: '', action: 'stop', actionParam: '' }] } };
    expect(play(rows, [D, R, R], always).en[0][0]).toBe(8);
  });
});

describe('saved conditions', () => {
  it('cleanEvents keeps a real condition, and drops a fake one but not its rule', () => {
    const rule = (cond) => ({ trigger: 'onCollide', param: 'flag', action: 'stop', actionParam: '', cond });
    const back = G.cleanEvents({ player: [rule({ k: 'scoreMin', n: 40 }), rule({ k: 'coinsAll', n: 7, x: 1 }), rule({ k: 'toString', n: 1 }), rule('coinsAll'), rule({ k: 'keysMin', n: 'many' }), rule({ k: 'scoreMin', n: 1e12 })] }).player;
    expect(back.map((r) => r.cond)).toEqual([{ k: 'scoreMin', n: 40 }, { k: 'coinsAll' }, undefined, undefined, { k: 'keysMin', n: 1 }, { k: 'scoreMin', n: 9999 }]);
    expect(back.every((r) => r.trigger === 'onCollide' && r.param === 'flag' && r.action === 'stop')).toBe(true);
    // A second pass changes nothing.
    expect(G.cleanEvents({ player: back }).player).toEqual(back);
  });

  it('"when the game starts" for the player takes no condition: nothing has happened yet', () => {
    const r = G.cleanEvents({ player: [{ trigger: 'onStart', param: '', action: 'collect', actionParam: '+key', cond: { k: 'keysMin', n: 1 } }] }).player[0];
    expect(r.cond).toBeUndefined();
  });

  it('rules without a condition give the same game and the same level check as before the feature', () => {
    const plain = { events: { player: [{ trigger: 'onCollide', param: 'coin', action: 'loseLife', actionParam: '' }] } };
    const rows = ['########', '#PcgcgF#', '########'];
    const w = play(rows, [R, R, R, R, R], plain);
    expect([w.won, w.lives, w.coins]).toEqual([true, 1, 2]);
    const r = solve(rows, plain);
    expect([r.winnable, r.moves, r.livesLost]).toEqual([true, 5, 2]);
  });
});
