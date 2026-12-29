// Game Design Studio: real-time mode plays the same game as the turn-based one (Events rules, enemies that
// chase, crates, targets), and the Game feel numbers match what the physics really does.
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
let E; let G; let RT;
beforeAll(() => { resetStemLab(); const cfg = loadTool(toolPath, 'gameStudio'); E = cfg._engine; G = cfg._game; RT = cfg._realtime; });

const grid = (rows, extra) => Object.assign(G.fromRows(rows, rows[0].length, rows.length), extra || {});
const start = (rows, opts, extra) => RT.createState(grid(rows, extra), rows[0].length, rows.length, opts || {});
function hold(st, input, seconds, stop) {
  for (let i = 0; i < Math.round(seconds * 60); i++) { RT.step(st, input); if (st.won || st.dead || (stop && stop(st))) break; }
  return st;
}
const cell = (st) => [Math.floor(st.x + st.w / 2), Math.floor(st.y + st.h / 2)];
const player = (...rules) => ({ events: { player: rules } });
const on = (tile, action, actionParam, cond) => ({ trigger: 'onCollide', param: tile, action, actionParam: actionParam || '', ...(cond ? { cond } : {}) });

const HALL = ['##########', '#ggggggggF', '#Pgggggggg', '#ggggggggg', '##########'];

describe('Events rules in real time', () => {
  it('a "touches" rule runs once per touch, not once per frame', () => {
    const st = hold(start(HALL, player(on('path', 'collect', '+key')), { '3,2': 'path' }), { right: true }, 1);
    expect(st.keys).toBe(1);
    expect(st.fired['player:0']).toBe(1);
  });

  it('bumping a wall counts once while you lean on it, and again after you let go', () => {
    const st = start(HALL, player(on('npc', 'loseLife')), { '3,2': 'npc' });
    hold(st, { right: true }, 1.5);
    expect(st.lives).toBe(2);
    hold(st, { left: true }, 0.3); hold(st, { right: true }, 0.6);
    expect(st.lives).toBe(1);
  });

  it('stop keeps the player out, and its "only if" is read live', () => {
    const rule = on('sand', 'stop', '', { k: 'keysBelow', n: 1 });
    const shut = hold(start(HALL, player(rule), { '4,2': 'sand' }), { right: true }, 1.5);
    expect(cell(shut)).toEqual([3, 2]);
    const open = hold(start(HALL, player(rule), { '2,2': 'key', '4,2': 'sand' }), { right: true }, 1.5);
    expect(cell(open)[0]).toBeGreaterThan(5);
  });

  it('win, lose a life, teleport, clear the tile and gravity all act', () => {
    expect(hold(start(HALL, player(on('gem', 'winGame')), { '3,2': 'gem' }), { right: true }, 1).won).toBe(true);
    const home = start(HALL, player(on('path', 'teleport', 'start')), { '5,2': 'path' });
    hold(home, { right: true }, 2, (s) => s.fired['player:0']);
    expect(cell(home)).toEqual([1, 2]);
    const gone = hold(start(HALL, player(on('npc', 'destroy')), { '3,2': 'npc' }), { right: true }, 0.8);
    expect(gone.tiles['3,2']).not.toBe('npc');
    const drop = hold(start(HALL, player(on('path', 'gravity', 'on')), { '3,1': 'path', '3,2': 'path' }), { right: true }, 0.6);
    expect(drop.gravity).toBe(true);
    expect(cell(drop)[1]).toBe(3);
  });

  it('a push rule slides any tile one square at a time and stops at a wall', () => {
    const st = hold(start(HALL, player(on('npc', 'push')), { '3,2': 'npc' }), { right: true }, 0.55);
    expect(Object.keys(st.tiles).filter((k) => st.tiles[k] === 'npc')).toHaveLength(1);
    hold(st, { right: true }, 5);
    expect(st.tiles['9,2']).toBe('npc');
    expect(cell(st)).toEqual([8, 2]);
  });

  it('a rule on a key replaces what the key does', () => {
    const swap = player({ trigger: 'onKey', param: 'ArrowRight', action: 'move', actionParam: 'down' });
    const st = hold(start(HALL, swap), { right: true }, 0.5);
    expect(cell(st)).toEqual([1, 3]);
    expect(st.fired['player:0']).toBe(1);
  });

  it('"every 2" fires every 2 seconds, and stops with its condition', () => {
    const every = (cond) => player({ trigger: 'onTimer', param: '2', action: 'collect', actionParam: '+score', ...(cond ? { cond } : {}) });
    expect(hold(start(HALL, every()), {}, 7).score).toBe(3);
    expect(hold(start(HALL, every({ k: 'scoreBelow', n: 2 })), {}, 9).score).toBe(2);
  });

  it('a jump rule reaches exactly as many squares as it says', () => {
    const tower = ['..........', '..........', '..........', '..........', '..........', '..........', 'P.........', '##########'];
    for (const n of [1, 2, 4]) {
      const st = start(tower, { gravity: true, ...player({ trigger: 'onKey', param: 'Space', action: 'jump', actionParam: String(n) }) });
      hold(st, {}, 0.2); const y0 = st.y; let top = 0;
      for (let i = 0; i < 90; i++) { RT.step(st, { jump: true }); top = Math.max(top, y0 - st.y); }
      expect(Math.floor(top)).toBe(n);
    }
  });
});

describe('enemies in real time', () => {
  const LONG = ['################', '#P.............#', '################'];
  it('chase the player inside the chase range and patrol outside it', () => {
    const near = start(LONG, { chase: 4 }, { '5,1': 'enemy' });
    hold(near, {}, 1.2);
    expect(near.enemies[0].x).toBeLessThan(4);
    const far = start(LONG, { chase: 2 }, { '8,1': 'enemy' });
    const xs = []; for (let i = 0; i < 12; i++) { hold(far, {}, 0.5); xs.push(far.enemies[0].cx); }
    expect(new Set(xs).size).toBeGreaterThan(3);
    expect(far.lives).toBe(3);
  });

  it('follow the Events rule: always toward the player, slower with "every 3", or not at all', () => {
    const go = (param, trigger, action) => ({ chase: 0, events: { enemy: [{ trigger: trigger || 'onStart', param: param || '', action: action || 'move', actionParam: 'toward-player' }] } });
    const quick = hold(start(LONG, go(), { '13,1': 'enemy' }), {}, 3);
    const slow = hold(start(LONG, go('3', 'onTimer'), { '13,1': 'enemy' }), {}, 3);
    const still = hold(start(LONG, go('', 'onStart', 'stop'), { '13,1': 'enemy' }), {}, 3);
    expect(13 - quick.enemies[0].cx).toBeGreaterThanOrEqual(5);
    expect(13 - slow.enemies[0].cx).toBeLessThanOrEqual(3);
    expect(13 - slow.enemies[0].cx).toBeGreaterThanOrEqual(1);
    expect(still.enemies[0].x).toBeCloseTo(13.16, 5);
  });

  it('cost one life and are knocked out, then the "touches enemy" rules run', () => {
    const st = hold(start(LONG, { chase: 9, ...player(on('enemy', 'collect', '+key')) }, { '4,1': 'enemy' }), {}, 3);
    expect([st.lives, st.enemies.length, st.keys]).toEqual([2, 0, 1]);
  });

  it('do not walk off ledges in side view, and never share a square', () => {
    const st = start(['..........', '..EE......', '..===.....', '..........', 'P.........', '=========='], { gravity: true, chase: 0 });
    for (let i = 0; i < 900; i++) {
      RT.step(st, {});
      st.enemies.forEach((e) => { expect(e.cy).toBe(1); expect(e.cx).toBeGreaterThanOrEqual(2); expect(e.cx).toBeLessThanOrEqual(4); });
      const [a, b] = st.enemies;
      expect(a.cx === b.cx || a.nx === b.nx).toBe(false);
    }
  });
});

describe('crates and targets in real time', () => {
  const PZ = { puzzle: true };
  it('a crate moves when you lean on it, covers its target and opens the flag', () => {
    const st = start(['########', '#PCx..F#', '########'], PZ);
    // The flag is behind the crate, so push it past the target first: the flag stays shut.
    hold(st, { right: true }, 0.7, (s) => s.tiles['3,1'] === 'crate');
    expect(RT.covered(st)).toBe(1);
    hold(st, { right: true }, 3);
    expect(st.tiles['3,1']).toBe('target');
    expect(st.won).toBe(false);
  });

  it('says how many targets are left when the flag is still locked', () => {
    const st = hold(start(['#######', '#P..F.#', '#Cx...#', '#######'], PZ), { right: true }, 1);
    expect(st.won).toBe(false);
    expect(st.msg).toEqual({ k: 'flagLocked', on: 0, of: 1 });
  });

  it('crates do not move in other game types, through other crates, or onto pickups', () => {
    const top = hold(start(['########', '#PC....#', '########'], {}), { right: true }, 1.5);
    expect(top.tiles['2,1']).toBe('crate');
    const two = hold(start(['########', '#PCC...#', '########'], PZ), { right: true }, 1.5);
    expect([two.tiles['2,1'], two.tiles['3,1']]).toEqual(['crate', 'crate']);
    expect(two.msg.k).toBe('crateStuck');
    const coin = hold(start(['########', '#PCc...#', '########'], PZ), { right: true }, 1.5);
    expect([coin.tiles['2,1'], coin.tiles['3,1']]).toEqual(['crate', 'coin']);
  });

  it('a crate pushed onto a switch flips the gates', () => {
    const st = hold(start(['########', '#PCS.GF#', '########'], PZ), { right: true }, 0.8, (s) => s.gateOpen);
    expect(st.gateOpen).toBe(true);
  });
});

describe('moving around', () => {
  it('fits into a one-square doorway even when it is a little off line', () => {
    const st = start(['#######', '#P....#', '###.###', '#....F#', '#######']);
    st.x = 2.75; // almost over the gap at column 3
    hold(st, { down: true }, 1);
    expect(cell(st)).toEqual([3, 3]);
  });

  it('a portal does not send you straight back', () => {
    const st = hold(start(['########', '#PO..O.#', '########']), { right: true }, 0.4, (s) => cell(s)[0] === 5);
    expect(cell(st)[0]).toBe(5);
    hold(st, {}, 3);
    expect(cell(st)[0]).toBe(5);
  });

  it('a level with no player says so and does not crash', () => {
    const st = start(['#####', '#...#', '#####']);
    expect(st.hasPlayer).toBe(false);
    expect(() => hold(st, { right: true }, 1)).not.toThrow();
  });
});

// The turn-based engine finds a winning route; a bot walks the same squares with real-time keys.
function botPlays(level) {
  const o = G.optsOf(level.gameType, level.events, level.rules);
  const r = E.solve(level.tiles, level.gridW, level.gridH, o);
  if (r.winnable !== true) return { ok: null, why: 'no route' };
  const st = RT.createState(level.tiles, level.gridW, level.gridH, o);
  const S = E.settings(o); let w = E.init(level.tiles, level.gridW, level.gridH, o);
  const KEY = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  for (const key of r.inputs) {
    const crates = JSON.stringify(Object.keys(w.chg).filter((k) => w.chg[k] === 'crate').sort());
    w = E.step(w, key, S);
    let n = 0; const want = [w.px, w.py];
    const there = () => { const c = cell(st); return c[0] === want[0] && c[1] === want[1] && Math.abs(st.x + st.w / 2 - c[0] - 0.5) < 0.2 && Math.abs(st.y + st.h / 2 - c[1] - 0.5) < 0.2; };
    while (!there() && !st.won && !st.dead && n++ < 240) RT.step(st, { [KEY[key]]: true });
    if (st.won || st.dead) break;
    if (!there()) return { ok: false, why: `stuck at ${cell(st)} wanted ${want} after ${key} ${crates}` };
  }
  return { ok: st.won, why: st.won ? '' : 'route ended without a win' };
}

describe('the same route wins in both modes', () => {
  const LEVELS = {
    maze: { gameType: 'topdown', rows: ['##########', '#P..#....#', '##.##.##.#', '#..#..#..#', '#.##.##.##', '#....#..F#', '##########'] },
    'key and door': { gameType: 'topdown', rows: ['##########', '#Pk#.....#', '#..D..c..#', '#..#....F#', '##########'] },
    'switch and gate': { gameType: 'topdown', rows: ['##########', '#P..#....#', '#.S.G..F.#', '#...#....#', '##########'] },
    'crate puzzle': { gameType: 'puzzle', rows: ['#########', '#P......#', '#..C.x..#', '#..C.x..#', '#......F#', '#########'] },
    'crate on a switch': { gameType: 'puzzle', rows: ['#########', '#P...#..#', '#..CSG.F#', '#....#..#', '#########'] },
    'rule: 2 keys to pass the sand': { gameType: 'topdown', rows: ['##########', '#Pk.#....#', '#...s...F#', '#k..#....#', '##########'], events: { player: [on('sand', 'stop', '', { k: 'keysBelow', n: 2 })] } },
  };
  for (const name of Object.keys(LEVELS)) {
    it(name, () => {
      const l = LEVELS[name], W = l.rows[0].length, H = l.rows.length;
      expect(botPlays({ tiles: G.fromRows(l.rows, W, H), gridW: W, gridH: H, gameType: l.gameType, events: l.events || {}, rules: {} })).toEqual({ ok: true, why: '' });
    });
  }
});

describe('Game feel', () => {
  it('turns "how high" and "how long" into gravity and take-off speed', () => {
    const m = RT.measureFeel({ jump: 3, rise: 0.5, run: 6, coyote: 0.1 });
    expect(m.g).toBeCloseTo(24, 6);
    expect(m.v).toBeCloseTo(12, 6);
    expect(m.peak).toBeCloseTo(3, 1);
    expect(m.air).toBeCloseTo(1, 1);
    expect(m.far).toBeCloseTo(6, 0);
  });

  it('keeps the old feel as the default', () => {
    expect(RT.GRAVITY).toBeCloseTo(28, 1);
    expect(RT.JUMP_VEL).toBeCloseTo(-12.6, 2);
    expect(RT.cleanFeel(null)).toEqual(RT.FEEL);
  });

  it('gap and step numbers are true on a real level, and one more is too many', () => {
    const feels = [RT.FEEL, { jump: 1.5, rise: 0.35, run: 5, coyote: 0 }, { jump: 4, rise: 0.6, run: 8, coyote: 0.1 }];
    feels.forEach((f) => {
      const m = RT.measureFeel(f);
      expect(m.up).toBe(Math.floor(f.jump));
      const tryGap = (gap) => {
        const W = 9 + gap + 9, tiles = { '1,8': 'player' };
        for (let x = 0; x < W; x++) if (x < 9 || x >= 9 + gap) tiles[`${x},9`] = 'wall';
        for (let take = 8.2; take <= 9.0 + f.run * f.coyote; take += 0.02) {
          const st = RT.createState(tiles, W, 13, { gravity: true, feel: f });
          for (let i = 0; i < 500; i++) { RT.step(st, { right: true, jump: st.x >= take }); if (st.onGround && st.x + st.w > 9 + gap) return true; if (st.y > 9) break; }
        }
        return false;
      };
      expect(tryGap(m.gap)).toBe(true);
      expect(tryGap(m.gap + 1)).toBe(false);
    });
  });

  it('cleans damaged numbers and stays inside its limits', () => {
    expect(RT.cleanFeel({ jump: 99, rise: 0, run: '7', coyote: NaN, cut: 'x' })).toEqual({ jump: 5, rise: 0.3, run: 6.6, coyote: 0.11, cut: true });
    [null, 5, 'x', [], { jump: {} }].forEach((v) => expect(RT.cleanFeel(v).jump).toBeCloseTo(2.835, 5));
  });

  it('the fastest and highest settings never pass through a wall or a ceiling', () => {
    const st = start(['##########', '#........#', '#........#', '#P.......#', '##########'], { gravity: true, feel: { jump: 5, rise: 0.3, run: 10, coyote: 0.2 } });
    for (let i = 0; i < 1500; i++) {
      RT.step(st, { right: i % 97 < 60, left: i % 97 >= 60, jump: i % 31 < 20 });
      expect(st.x).toBeGreaterThanOrEqual(1 - 1e-6); expect(st.x + st.w).toBeLessThanOrEqual(9 + 1e-6);
      expect(st.y).toBeGreaterThanOrEqual(1 - 1e-6); expect(st.y + st.h).toBeLessThanOrEqual(4 + 1e-6);
    }
  });
});
