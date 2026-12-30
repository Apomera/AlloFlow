// The room builder: a code from a partner is input, and a built room can never be used to farm progress.
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

let M, B, P;
beforeAll(() => {
  window.StemLab = { _registry: {}, isRegistered: () => false, registerTool() {} };
  (0, eval)(fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8'));
  M = window.__alloEchoNavModel; B = M.room; P = window.__alloEchoTrainerPure;
});
const rng = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
function randomRoom(r, n) {
  let room = B.empty();
  room = B.paint(room, Math.floor(r() * 144), 'start').room; room = B.paint(room, Math.floor(r() * 144), 'beacon').room;
  for (let i = 0; i < n; i++) room = B.paint(room, Math.floor(r() * 144), r() < 0.6 ? 'wall' : 'pillar', B.MATS[Math.floor(r() * 5)]).room;
  return room;
}

describe('sharing codes', () => {
  it('bring back exactly the same room, however it was typed', () => {
    for (let s = 1; s <= 200; s++) {
      const room = randomRoom(rng(s * 911), s % 70), code = B.encode(room);
      expect(B.decode(code)).toEqual({ room });
      expect(code).toMatch(/^ECHO1(-[0-9A-HJKMNP-TV-Z]{1,4})+$/); expect(code.length).toBeLessThan(200);
      expect(B.decode('  ' + code.toLowerCase().replace(/-/g, ' ') + '\n')).toEqual({ room });
      expect(B.decode(code.replace(/0/g, 'O').replace(/1/g, 'l'))).toEqual({ room });
    }
  });

  it('notice one wrong letter, two swapped letters or a missing letter', () => {
    const code = B.encode(B.example()).replace(/-/g, ''), abc = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    let wrong = 0, caught = 0;
    for (let i = 5; i < code.length; i++) {
      for (const c of abc) { if (c === code[i]) continue; wrong++; if (B.decode(code.slice(0, i) + c + code.slice(i + 1)).error) caught++; }
      if (i + 1 < code.length && code[i] !== code[i + 1]) { wrong++; if (B.decode(code.slice(0, i) + code[i + 1] + code[i] + code.slice(i + 2)).error) caught++; }
      expect(B.decode(code.slice(0, i) + code.slice(i + 1)).error).toBeTruthy();
    }
    expect(caught / wrong).toBeGreaterThan(0.995);
  });

  it('refuse anything hostile, and never throw', () => {
    const bad = ['', '   ', 'hello', 'ECHO', 'ECHO2-0000-0000', 'ECHO1', 'ECHO1-', 'ECHO1-ZZZZ-ZZZZ-ZZ', '<img src=x onerror=alert(1)>', 'ECHO1-<b>', 'ECHO1-' + '0'.repeat(380), 'x'.repeat(1e6), '__proto__', 'ECHO1-\u0000\u0001', null, undefined, 42, {}, [], ['ECHO1'], { toString() { throw new Error('no'); } }];
    bad.forEach((v) => { const got = B.decode(v); expect(got.room).toBeUndefined(); expect(typeof got.error).toBe('string'); });
    const r = rng(5); const abc = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    for (let i = 0; i < 3000; i++) { let s = 'ECHO1'; const n = Math.floor(r() * 80); for (let k = 0; k < n; k++) s += abc[Math.floor(r() * 32)]; const got = B.decode(s); if (got.room) { expect(got.room.start).toBeLessThan(144); expect(B.count(got.room)).toBeLessThanOrEqual(B.MAX_ITEMS); expect(() => B.toMap(got.room, 1)).not.toThrow(); } }
  });

  it('hold only the room', () => {
    const got = B.decode(B.encode(B.example())).room;
    expect(Object.keys(got).sort()).toEqual(['cells', 'goal', 'start']);
    expect(got.cells.every((c) => Number.isInteger(c) && c >= 0 && c <= 10)).toBe(true);
  });
});

describe('building', () => {
  it('never lets a room lose its start or beacon, share a square, or pass the cap', () => {
    const r = rng(99); let room = B.example();
    const tools = ['wall', 'pillar', 'start', 'beacon', 'erase', 'nonsense'];
    for (let i = 0; i < 4000; i++) {
      const was = JSON.stringify(room), out = B.paint(room, Math.floor(r() * 160) - 8, tools[Math.floor(r() * 6)], [...B.MATS, 'cheese'][Math.floor(r() * 6)]);
      expect(JSON.stringify(room)).toBe(was);              // an edit never changes the room it was given
      room = out.room;
      expect(room.start).not.toBe(room.goal); expect(room.cells[room.start]).toBe(0); expect(room.cells[room.goal]).toBe(0);
      expect(B.count(room)).toBeLessThanOrEqual(B.MAX_ITEMS);
      expect(B.decode(B.encode(room))).toEqual({ room });
    }
    expect(B.count(room)).toBeGreaterThan(5);
  });
  it('explains why an edit was refused', () => {
    const e = B.empty();
    expect(B.paint(e, e.start, 'wall', 'wood').why).toBe('taken'); expect(B.paint(e, e.goal, 'erase').why).toBe('keep');
    expect(B.paint(e, e.goal, 'start').why).toBe('taken'); expect(B.paint(e, 999, 'wall', 'wood').why).toBe('outside');
    let full = e; for (let i = 0; i < 144; i++) full = B.paint(full, i, 'wall', 'wood').room;
    expect(B.count(full)).toBe(B.MAX_ITEMS); expect(B.paint(full, 143, 'wall', 'wood').why).toBe('full');
  });
});

describe('is it fair to explore?', () => {
  const wallRow = (room, row, gap) => { for (let c = 0; c < 12; c++) if (c !== gap) room = B.paint(room, row * 12 + c, 'wall', 'wood').room; return room; };
  it('accepts the example and an empty room, with the start and beacon standing free', () => {
    [B.example(), B.empty()].forEach((room) => {
      const v = B.validate(room), map = B.toMap(room, 7);
      expect(v.ok).toBe(true); expect(v.shortestM).toBeGreaterThan(10);
      expect(M.world.spawnPoint(map)).toMatchObject(B.center(room.start));
      expect(M.world.canMoveTo(map.start.x, map.start.y, map)).toBe(true);
    });
  });
  it('refuses a walled-off beacon, a corner-only gap, and a beacon beside the start', () => {
    expect(B.validate(wallRow(B.empty(), 5, -1))).toEqual({ ok: false, problem: 'noWay' });
    expect(B.validate(wallRow(B.empty(), 5, 3)).ok).toBe(true);
    // Rows 5 and 6 leave squares open that touch only at a corner.
    let corner = B.empty();
    for (let c = 0; c < 12; c++) { if (c !== 4) corner = B.paint(corner, 60 + c, 'wall', 'wood').room; if (c !== 5) corner = B.paint(corner, 72 + c, 'wall', 'wood').room; }
    expect(B.validate(corner).problem).toBe('noWay');
    expect(B.validate(B.paint(B.empty(), B.empty().start - 13, 'beacon').room).problem).toBe('tooClose');
  });
  it('says yes only when a person really can walk there', () => {
    let yes = 0, no = 0;
    for (let s = 1; s <= 80; s++) {
      const room = randomRoom(rng(s * 577), 60), map = B.toMap(room, 1), goal = map.objects.find((o) => o.isGoal), v = B.validate(room);
      if (v.problem === 'tooClose') continue;
      // Flood fill from the start on a finer grid than the validator's.
      const seen = new Set(), q = [[map.start.x, map.start.y]]; let hit = false;
      while (q.length && !hit) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k)) continue; seen.add(k); if (Math.hypot(x - goal.x, y - goal.y) < goal.r + 12) hit = true; [[6, 0], [-6, 0], [0, 6], [0, -6]].forEach(([a, b]) => { if (M.world.canMoveTo(x + a, y + b, map)) q.push([x + a, y + b]); }); }
      if (v.ok) { yes++; expect(hit, B.encode(room)).toBe(true); } else no++;
    }
    expect(yes).toBeGreaterThan(20); expect(yes + no).toBeGreaterThan(50);
  });
  it('turns squares into surfaces the echoes can find', () => {
    const room = B.paint(B.empty(), 7 * 12 + 5, 'wall', 'curtain').room, map = B.toMap(room, 1);
    const hit = M.castRay(map, null, map.start.x, map.start.y, -Math.PI / 2, true);
    expect(hit.mat).toBe('curtain'); expect(hit.px).toBeCloseTo(map.start.y - (40 + 8 * 60), 5);
  });
});

describe('a built room is not a way to earn things', () => {
  it('is not a place in the list, so it opens nothing and counts for nothing', () => {
    expect(M.goalEnvList({ goalEnvs: ['custom', 'cave', 'custom'] })).toEqual(['cave']);
    expect(M.addGoalEnv({ goalEnvs: ['cave'] }, 'custom')).toEqual(['cave']);
  });
  it('does not come back on the next visit, but the draft does', () => {
    const code = B.encode(B.example()), keep = (k, v) => P.cleanSavedField(k, v, { goalsFound: 9 });
    expect(keep('envType', 'custom')).toBeUndefined(); expect(keep('roomDraft', code)).toBe(code); expect(keep('roomDraft', 'ECHO1-JUNK')).toBeUndefined();
  });
  it('a broken room code in a save falls back to the first room', () => {
    expect(P.cleanEchoState({ envType: 'custom', roomCode: 'junk' }).envType).toBe('simple_room');
    expect(P.cleanEchoState({ envType: 'custom', roomCode: B.encode(B.example()) }).envType).toBe('custom');
  });
});
