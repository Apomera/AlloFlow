// Game Design Studio: a cheap property check. For many small random levels, pressing the level check's own
// keys in Play must really win, with the numbers it promised. Nothing here is hand-picked, so it catches
// places where the level check and Play read a rule differently.
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
let E; let G;
beforeAll(() => { resetStemLab(); const cfg = loadTool(toolPath, 'gameStudio'); E = cfg._engine; G = cfg._game; });

// A small seeded generator, so a failure can be run again.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const CONDS = [null, null, { k: 'coinsLeft' }, { k: 'coinsAll' }, { k: 'keysMin', n: 1 }, { k: 'scoreMin', n: 10 }, { k: 'livesMin', n: 2 }];
const RULES = [
  { trigger: 'onCollide', param: 'flag', action: 'stop', actionParam: '' },
  { trigger: 'onCollide', param: 'coin', action: 'loseLife', actionParam: '' },
  { trigger: 'onCollide', param: 'switch', action: 'collect', actionParam: '+key' },
  { trigger: 'onTimer', param: '4', action: 'loseLife', actionParam: '' },
  { trigger: 'onKey', param: 'Space', action: 'jump', actionParam: '3' }
];
function level(seed) {
  const r = rng(seed); const pick = (a) => a[Math.floor(r() * a.length)];
  const W = 6 + Math.floor(r() * 3); const H = 5 + Math.floor(r() * 2);
  const type = pick(['topdown', 'topdown', 'platformer', 'puzzle']);
  const tiles = {}; const free = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = r();
    const id = n < 0.14 ? 'wall' : n < 0.18 ? 'spikes' : n < 0.21 ? 'lava' : n < 0.26 ? 'ice' : n < 0.31 ? 'coin' : n < 0.34 ? 'key' : n < 0.37 ? 'door' : n < 0.41 ? 'switch' : n < 0.46 ? 'gate' : n < 0.48 ? 'portal' : n < 0.5 ? 'enemy' : type === 'platformer' && n < 0.62 ? 'platform' : null;
    if (id) tiles[x + ',' + y] = id; else free.push(x + ',' + y);
  }
  const take = () => free.splice(Math.floor(r() * free.length), 1)[0];
  const p = take(); const f = take();
  if (p) tiles[p] = 'player';
  if (f) tiles[f] = 'flag';
  if (type === 'puzzle') ['crate', 'crate', 'target'].forEach((id) => { if (free.length) tiles[take()] = id; });
  const events = r() < 0.5 ? {} : { player: [Object.assign({}, pick(RULES), (() => { const c = pick(CONDS); return c ? { cond: c } : {}; })())] };
  return { W, H, type, tiles, o: G.optsOf(type, G.cleanEvents(events), { lives: 1 + Math.floor(r() * 3), chase: Math.floor(r() * 4) }) };
}
function press(l, keys) {
  const S = E.settings(l.o); let w = E.init(l.tiles, l.W, l.H, l.o);
  for (const k of keys) { const n = E.step(w, k, S); if (n === w) break; w = n; }
  return w;
}

describe('the level check never promises a win that Play does not give', () => {
  it('replaying its keys wins, in the moves and lives it said, on 60 random levels', () => {
    let won = 0; const seen = {};
    for (let seed = 1; seed <= 60; seed++) {
      const l = level(seed); const res = E.solve(l.tiles, l.W, l.H, l.o);
      if (res.winnable !== true) continue;
      won++; seen[l.type] = (seen[l.type] || 0) + 1;
      const w = press(l, res.inputs); const where = 'seed ' + seed + ' ' + JSON.stringify(l);
      expect(w.won, where).toBe(true);
      expect(w.dead, where).toBeFalsy();
      expect(w.moves, where).toBe(res.moves);
      expect(w.hurts, where).toBe(res.livesLost);
      expect([w.px, w.py].join(), where).toBe(res.path[res.path.length - 1].join());
    }
    // The generator must keep making levels that test something.
    expect(won).toBeGreaterThan(20);
    expect(Object.keys(seen).sort()).toEqual(['platformer', 'puzzle', 'topdown']);
  }, 60000);

  it('when it says nobody can win, 3000 random key presses do not win either', () => {
    let checked = 0;
    for (let seed = 101; seed <= 130; seed++) {
      const l = level(seed); const res = E.solve(l.tiles, l.W, l.H, l.o);
      if (res.winnable !== false) continue;
      checked++;
      const r = rng(seed * 7919); const S = E.settings(l.o); const K = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
      let w = E.init(l.tiles, l.W, l.H, l.o);
      for (let i = 0; i < 3000; i++) {
        w = E.step(w, K[Math.floor(r() * 5)], S);
        expect(w.won, 'seed ' + seed + ' ' + JSON.stringify(l)).toBeFalsy();
        if (w.dead || w.moves > 120) w = E.init(l.tiles, l.W, l.H, l.o);
      }
    }
    expect(checked).toBeGreaterThan(5);
  }, 60000);
});
