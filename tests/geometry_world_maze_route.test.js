// Geometry World: the Volume Fluency Maze can be walked, and only right answers get through.
//
// THE BUG: each junction's block sealed the corridor, so nobody could reach the second
// guide without flying or breaking blocks, and "take the RIGHT path (east)" pointed at the
// student's left. Each hall now has three gates. The one that matches the volume leads on;
// each wrong gate is a dead end holding a model of the wrong answer's number.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('stem_lab/stem_tool_geometryworld.js', 'utf8'), originalLab = window.StemLab;
let maze, solid;
beforeAll(() => {
  window.StemLab = { registerTool: vi.fn() };
  new Function(source)();
  maze = window.StemLab.geometryWorldWorksheets.presets().fluencyMaze;
  solid = new Map();
  maze.structures.forEach((s) => { if (s.y2 === 0) return; for (let x = s.x1; x <= s.x2; x++) for (let y = s.y1; y <= s.y2; y++) for (let z = s.z1; z <= s.z2; z++) if (!solid.has([x, y, z].join())) solid.set([x, y, z].join(), s.block); });
}, 120000);
afterAll(() => { window.StemLab = originalLab; });

// Halls: the gate wall's z, and the lane each gate opens into (blue is east, on the left).
const GATES = { BLUE: { x: 15, side: 'left, east' }, GOLD: { x: 9, side: 'middle' }, PURPLE: { x: 3, side: 'right, west' } };
const HALLS = [{ npc: 'Junction 1', wall: 8 }, { npc: 'Junction 2', wall: 22 }, { npc: 'Junction 3', wall: 36 }];
const gateOf = (choice) => Object.keys(GATES).find((g) => choice.includes(g));
// A 1 by 2 body, one-block climbs, no building. Walls are 2 high, so climbing a model must not help.
function walk(shut = []) {
  const at = (x, y, z) => solid.has([x, y, z].join()) || shut.some((g) => g[0] === x && g[1] === z);
  const start = [Math.floor(maze.spawnPoint[0]), 1, Math.floor(maze.spawnPoint[2])], seen = new Set([start.join()]), todo = [start], g = maze.ground;
  while (todo.length) {
    const [x, y, z] = todo.pop();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz; let ny = null;
      if (nx < g.xMin || nx > g.xMax || nz < g.zMin || nz > g.zMax) continue;
      if (!at(nx, y, nz) && !at(nx, y + 1, nz)) { ny = y; while (ny > 1 && !at(nx, ny - 1, nz)) ny--; }
      else if (!at(nx, y + 1, nz) && !at(nx, y + 2, nz) && !at(x, y + 2, z)) ny = y + 1;
      if (ny !== null && !seen.has([nx, ny, nz].join())) { seen.add([nx, ny, nz].join()); todo.push([nx, ny, nz]); }
    }
  }
  return seen;
}
const reaches = (seen, x, z) => [...seen].some((k) => { const p = k.split(',').map(Number); return p[0] === x && p[2] === z; });

describe('walking the Volume Fluency Maze', () => {
  it('starts in open floor and reaches every guide without building', () => {
    const seen = walk();
    expect(solid.has([4, 1, 2].join())).toBe(false);
    maze.npcs.forEach((n) => expect(reaches(seen, n.position[0], n.position[2]), n.name).toBe(true));
  });
  it('lets a student through only at the gate whose answer is right', () => {
    HALLS.forEach((hall) => {
      const q = maze.npcs.find((n) => n.name === hall.npc).question, right = GATES[gateOf(q.choices[q.correct])];
      expect(reaches(walk([[right.x, hall.wall]]), 9, 44), hall.npc + ': shutting the right gate').toBe(false);
      const others = Object.values(GATES).filter((g) => g !== right).map((g) => [g.x, hall.wall]);
      expect(reaches(walk(others), 9, 44), hall.npc + ': shutting both wrong gates').toBe(true);
    });
  });
  it('names each gate by the color of its arch and the side it is on', () => {
    const blocks = { BLUE: 'diamond', GOLD: 'gold', PURPLE: 'amethyst' };
    HALLS.forEach((hall) => {
      const q = maze.npcs.find((n) => n.name === hall.npc).question;
      expect(q.choices.map(gateOf).sort(), hall.npc).toEqual(['BLUE', 'GOLD', 'PURPLE']);
      q.choices.forEach((c) => {
        const gate = GATES[gateOf(c)];
        expect(c).toContain('(' + gate.side + ')');
        [-1, 0, 1].forEach((dx) => expect(solid.get([gate.x + dx, 3, hall.wall].join())).toBe(blocks[gateOf(c)]));
        [1, 2].forEach((y) => expect(solid.has([gate.x, y, hall.wall].join())).toBe(false));
      });
    });
  });
  it('ends each wrong lane at a model with as many cubes as the wrong answer', () => {
    HALLS.forEach((hall) => {
      const q = maze.npcs.find((n) => n.name === hall.npc).question;
      q.choices.forEach((c, i) => {
        const x = GATES[gateOf(c)].x; let cubes = 0;
        for (let dx = -2; dx <= 2; dx++) for (let z = hall.wall + 1; z <= hall.wall + 5; z++) for (let y = 1; y <= 6; y++) if (solid.has([x + dx, y, z].join())) cubes++;
        expect(cubes, hall.npc + ' ' + c).toBe(i === q.correct ? 0 : Number(c.match(/\d+/)[0]));
      });
    });
  });
});
