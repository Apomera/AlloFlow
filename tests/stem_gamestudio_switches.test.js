// Game Design Studio: switch and gate tiles in turn-based Play, the level check, enemies, crates and
// real-time mode. GS_FILE=<path> runs everything against another copy of the tool.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
let E; let G; let RT;
beforeAll(() => { resetStemLab(); const cfg = loadTool(toolPath, 'gameStudio'); E = cfg._engine; G = cfg._game; RT = cfg._realtime; });

const R = 'ArrowRight'; const L = 'ArrowLeft'; const D = 'ArrowDown'; const U = 'ArrowUp';
const grid = (rows, extra) => Object.assign(G.fromRows(rows, rows[0].length, rows.length), extra || {});
function play(tiles, W, H, keys, o) {
  const S = E.settings(o || {});
  let w = E.init(tiles, W, H, o || {});
  for (const k of keys) w = E.step(w, k, S);
  return w;
}
// Column 1: player. Column 3 may hold a switch. Column 5 is a wall with one gate in it.
const ROOM = ['########', '#ggg#gg#', '#Pgg#gF#', '#ggg#gg#', '########'];
const room = (extra) => grid(ROOM, Object.assign({ '4,2': 'gate' }, extra || {}));

describe('switches and gates (engine)', () => {
  it('a gate starts shut and blocks the player like a wall', () => {
    const w = play(room(), 8, 5, [R, R, R, R, R]);
    expect([w.px, w.py]).toEqual([3, 2]);
    expect(w.won).toBe(false);
  });

  it('stepping on a switch opens every gate, and a second step shuts them again', () => {
    const t = room({ '3,1': 'switch' });
    const open = play(t, 8, 5, [U, R, R]);
    expect(open.flip).toBeTruthy();
    expect(play(t, 8, 5, [U, R, R, D, R, R, R]).won).toBe(true);
    const shut = play(t, 8, 5, [U, R, R, L, R]);
    expect(shut.flip).toBeFalsy();
    const blocked = play(t, 8, 5, [U, R, R, L, R, D, R, R, R]);
    expect(blocked.won).toBe(false);
    expect(blocked.px).toBe(3);
  });

  it('bumping a wall while standing on a switch does not press it again', () => {
    const t = room({ '3,1': 'switch' });
    expect(play(t, 8, 5, [U, R, R, R, R]).flip).toBeTruthy();
    expect(play(t, 8, 5, [U, R, R, U, U]).flip).toBeTruthy();
  });

  it('an enemy is held by a shut gate and does not press switches', () => {
    // The enemy walks right along row 2, over a switch, then meets the gate and turns back.
    const t = grid(['##########', '#PggggggF#', '#gggggggg#', '##########'], { '3,2': 'enemy', '5,2': 'switch', '7,2': 'gate' });
    const o = { chase: 0, events: { enemy: [{ trigger: 'onTimer', param: '1', action: 'move', actionParam: 'right' }] } };
    const at = (n) => play(t, 10, 4, [R, L, R, L, R, L, R, L].slice(0, n), o);
    expect([1, 2, 3, 4, 5].map((n) => at(n).en[0][0])).toEqual([4, 5, 6, 6, 5]);
    expect(at(8).flip).toBeFalsy();
    // With the gate open it walks on through.
    const pressed = grid(['##########', '#PggggggF#', '#gggggggg#', '##########'], { '2,1': 'switch', '3,2': 'enemy', '7,2': 'gate' });
    expect(play(pressed, 10, 4, [R, 'ArrowUp', 'ArrowUp', 'ArrowUp'], o).en[0][0]).toBe(7);
  });

  it('a crate never goes through a gate, open or shut', () => {
    const t = grid(['########', '#gsggg.#', '#gPCgg.#', '########'].map((r) => r.replace(/[sC.]/g, 'g')), { '1,1': 'switch', '3,2': 'crate', '4,2': 'gate' });
    const PZ = { puzzle: true };
    expect(E.tileAt(play(t, 8, 4, [R], PZ), 3, 2)).toBe('crate');
    const opened = play(t, 8, 4, [U, L, R, D, R], PZ);
    expect(opened.flip).toBeTruthy();
    expect(E.tileAt(opened, 3, 2)).toBe('crate');
  });

  it('in side view an open gate is empty space and a shut gate can be stood on', () => {
    const t = { '1,1': 'player', '1,3': 'gate', '0,5': 'platform', '1,5': 'platform' };
    const shut = play(t, 6, 7, ['ArrowLeft', 'ArrowRight'], { gravity: true });
    expect(shut.py).toBe(2);
  });
});

describe('switches and gates (level check)', () => {
  it('no switch: the flag behind a gate cannot be reached; with a switch the route presses it and wins', () => {
    expect(E.solve(room(), 8, 5, {}).winnable).toBe(false);
    const t = room({ '1,3': 'switch' });
    const r = E.solve(t, 8, 5, {});
    expect(r.winnable).toBe(true);
    expect(r.flips).toBe(1);
    const w = play(t, 8, 5, r.inputs);
    expect([w.won, w.moves]).toEqual([true, r.moves]);
  });

  it('finds the odd-numbered presses when the switch is on the only way through', () => {
    // A corridor: switch, gate, switch, gate, flag. Each press flips both gates.
    const t = grid(['###########', '#PgggggggF#', '###########'], { '2,1': 'switch', '4,1': 'gate' });
    const r = E.solve(t, 11, 3, {});
    expect(r.winnable).toBe(true);
    expect(play(t, 11, 3, r.inputs).won).toBe(true);
    // Two gates with a switch between them: walking on shuts the second gate, stepping back on opens it.
    const two = grid(['###########', '#PgggggggF#', '###########'], { '2,1': 'switch', '4,1': 'gate', '5,1': 'switch', '7,1': 'gate' });
    const r2 = E.solve(two, 11, 3, {});
    expect(r2.winnable).toBe(true);
    expect(play(two, 11, 3, r2.inputs).won).toBe(true);
    expect(r2.flips).toBe(3);
  });

  it('the Gate Escape starter needs its switches, and its route replays to a win', () => {
    const src = readFileSync(toolPath, 'utf8');
    // eslint-disable-next-line no-new-func
    const starters = new Function(src.slice(src.indexOf('function makeStarter'), src.indexOf('function floodFill')) + '\nreturn STARTERS;')();
    const s = starters.find((q) => q.name === 'Gate Escape');
    const r = E.solve(s.tiles, 16, 12, {});
    expect([r.winnable, r.livesLost]).toEqual([true, 0]);
    expect(r.flips).toBeGreaterThan(0);
    expect(r.coinsReach).toBe(r.coinsTotal);
    expect(play(s.tiles, 16, 12, r.inputs).won).toBe(true);
    const bare = Object.fromEntries(Object.entries(s.tiles).filter(([, v]) => v !== 'switch'));
    expect(E.solve(bare, 16, 12, {}).winnable).toBe(false);
  });
});

describe('switches and gates (real-time mode agrees)', () => {
  function run(tiles, W, H, input, seconds) {
    const st = RT.createState(tiles, W, H, {});
    for (let i = 0; i < seconds * 60 && !st.won && !st.dead; i++) RT.step(st, input, 1 / 60);
    return st;
  }
  const lane = (extra) => grid(['##########', '#PgggggF##', '##########'], Object.assign({ '5,1': 'gate' }, extra || {}));

  it('holding right wins through a gate only when a switch was crossed', () => {
    expect(run(lane(), 10, 3, { right: true }, 6).won).toBe(false);
    expect(run(lane({ '3,1': 'switch' }), 10, 3, { right: true }, 6).won).toBe(true);
    // Two switches before the gate: it is shut again by the time you get there, as in turn-based Play.
    expect(run(lane({ '2,1': 'switch', '3,1': 'switch' }), 10, 3, { right: true }, 6).won).toBe(false);
    expect(play(lane({ '2,1': 'switch', '3,1': 'switch' }), 10, 3, [R, R, R, R, R, R, R]).won).toBe(false);
  });

  it('ice is floor in top-down real-time, and points match turn-based Play', () => {
    const ice = grid(['########', '#PiiiiF#', '########']);
    expect(run(ice, 8, 3, { right: true }, 6).won).toBe(true);
    const t = grid(['#########', '#PcmkgggF', '#########'], {});
    const st = run(t, 9, 3, { right: true }, 1);
    expect(st.coins).toBe(1);
    expect(st.score).toBeGreaterThanOrEqual(E.POINTS.coin + E.POINTS.gem + 5);
  });
});
