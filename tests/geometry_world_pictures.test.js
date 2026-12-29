import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Home showed each lesson as a line of text beside a flat gray map. The chooser now draws a
// small picture of the lesson's own blocks. These tests rebuild each world on their own and
// check that the picture shows that world: its blocks, its guides, and the student's side.
let pure, lessons;
beforeAll(() => {
  const lab = resetStemLab();
  new Function(readFileSync('stem_lab/stem_tool_geometryworld.js', 'utf8'))();
  new Function(readFileSync('stem_lab/stem_tool_geometryworld_builder.js', 'utf8'))();
  pure = lab.geometryWorldBuilderPure; lessons = lab.geometryWorldWorksheets.presets();
}, 120000);

const key = (x, y, z) => x + ',' + y + ',' + z;
// The loader's own rules: the first block in a cell stays, and nothing floats off the ground plan.
function world(lesson) {
  const cells = new Map(), g = lesson.ground;
  (lesson.structures || []).forEach((s) => {
    for (let x = Math.min(s.x1, s.x2); x <= Math.max(s.x1, s.x2); x++) for (let y = Math.min(s.y1, s.y2); y <= Math.max(s.y1, s.y2); y++) for (let z = Math.min(s.z1, s.z2); z <= Math.max(s.z1, s.z2); z++)
      if (y > g.y && x >= g.xMin && x <= g.xMax && z >= g.zMin && z <= g.zMax && !cells.has(key(x, y, z))) cells.set(key(x, y, z), s.block);
  });
  return cells;
}
function pen() {
  const calls = { fill: 0, arc: 0, points: [], colors: new Set() };
  return { calls, set fillStyle(v) { this._f = v; if (typeof v === 'string') calls.colors.add(v); }, get fillStyle() { return this._f; }, createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, beginPath() {}, closePath() {}, stroke() {}, ellipse() {},
    moveTo(x, y) { calls.points.push([x, y]); }, lineTo(x, y) { calls.points.push([x, y]); }, arc(x, y) { calls.arc++; calls.points.push([x, y]); }, fill() { calls.fill++; } };
}
const names = () => Object.entries(lessons).filter(([, l]) => l.ground && (l.structures || []).length);

describe('world pictures', () => {
  it('shows every block of every lesson, in its own material', () => {
    expect(names().length).toBeGreaterThanOrEqual(15);
    names().forEach(([id, lesson]) => {
      const m = pure.worldPictureModel(lesson), want = world(lesson), count = (list) => { const n = {}; list.forEach((b) => { n[b] = (n[b] || 0) + 1; }); return n; };
      expect(m.list.length, id).toBe(want.size);
      expect(count(m.list.map((c) => c[3])), id).toEqual(count([...want.values()]));
      expect(m.guides.length, id).toBe((lesson.npcs || []).length);
      // Nothing is cut off by the crop.
      m.list.concat(m.guides.map((g) => [g.u, g.y, g.v])).forEach(([u, y, v]) => { expect(u >= -0.5 && u < m.U + 0.5 && v >= -0.5 && v < m.V + 0.5 && y >= -1, id + ' ' + [u, y, v]).toBe(true); });
    });
  });
  it('turns each world so that the start point is at the front, never mirrored', () => {
    const base = { ground: { xMin: 0, xMax: 9, zMin: 0, zMax: 9, y: 0, type: 'grass' }, npcs: [], structures: [{ type: 'fill', block: 'gold', x1: 2, x2: 2, y1: 1, y2: 1, z1: 2, z2: 2 }, { type: 'fill', block: 'brick', x1: 6, x2: 6, y1: 1, y2: 1, z1: 2, z2: 2 }, { type: 'fill', block: 'snow', x1: 2, x2: 2, y1: 1, y2: 1, z1: 5, z2: 5 }] };
    const turns = [[9, 9], [0, 9], [0, 0], [9, 0]].map(([x, z]) => {
      const m = pure.worldPictureModel({ ...base, spawnPoint: [x, 2, z] }), at = (b) => m.list.find((c) => c[3] === b), depth = (c) => c[0] + c[2];
      const [g, b, s] = ['gold', 'brick', 'snow'].map(at);
      // From gold, brick is 4 east and snow is 3 south. A turn keeps the sign of this product; a mirror flips it.
      expect((b[0] - g[0]) * (s[2] - g[2]) - (b[2] - g[2]) * (s[0] - g[0])).toBe(12);
      const near = [['gold', 2, 2], ['brick', 6, 2], ['snow', 2, 5]].map(([n, bx, bz]) => [n, Math.abs(bx - x) + Math.abs(bz - z)]).sort((p, q) => p[1] - q[1]);
      expect(depth(at(near[0][0])), 'the block nearest the start is nearest the viewer').toBe(Math.max(...m.list.map(depth)));
      return m.turn;
    });
    expect(new Set(turns).size).toBe(4);
  });
  it('keeps the whole drawing inside its frame at both sizes', () => {
    names().forEach(([id, lesson]) => [[84, 64], [400, 270]].forEach(([w, h]) => {
      const cx = pen(), r = pure.drawWorldPicture(cx, w, h, pure.worldPictureModel(lesson)), name = id + ' ' + w;
      expect(r.cubes, name).toBeGreaterThan(0); expect(cx.calls.arc, name).toBe((lesson.npcs || []).length);
      const xs = cx.calls.points.map((p) => p[0]), ys = cx.calls.points.map((p) => p[1]), range = (a) => a.reduce(([lo, hi], v) => [Math.min(lo, v), Math.max(hi, v)], [Infinity, -Infinity]);
      const [x0, x1] = range(xs), [y0, y1] = range(ys);
      expect(x0, name + ' left').toBeGreaterThanOrEqual(-1); expect(x1, name + ' right').toBeLessThanOrEqual(w + 1);
      expect(y0, name + ' top').toBeGreaterThanOrEqual(-1); expect(y1, name + ' bottom').toBeLessThanOrEqual(h + 1);
      // It fills the frame one way or the other instead of floating in it.
      expect(Math.max((x1 - x0) / w, (y1 - y0) / h), name + ' size').toBeGreaterThan(0.8);
    }));
  });
  it('draws only the faces that can be seen, and shades a face under a tower', () => {
    const g = { xMin: 0, xMax: 5, zMin: 0, zMax: 5, y: 0, type: 'grass' }, draw = (structures) => { const cx = pen(); return [pure.drawWorldPicture(cx, 300, 200, pure.worldPictureModel({ ground: g, structures, npcs: [], spawnPoint: [5, 2, 5] })), cx.calls]; };
    const fill = (block, x1, x2, y1, y2, z1, z2) => ({ type: 'fill', block, x1, x2, y1, y2, z1, z2 });
    // Drawn on the same ground: a solid 3 x 3 x 3 shows nine faces on each of three sides, and no more
    // than its hidden corner cubes are left out. A hollow one with the same outside looks the same.
    const solid = draw([fill('gold', 1, 3, 1, 3, 1, 3)])[0], hollow = draw([fill('gold', 1, 3, 1, 1, 1, 3), fill('gold', 1, 3, 3, 3, 1, 3), fill('gold', 3, 3, 2, 2, 1, 3), fill('gold', 1, 2, 2, 2, 3, 3), fill('gold', 1, 1, 2, 2, 1, 2), fill('gold', 2, 2, 2, 2, 1, 1)])[0], slab = draw([fill('gold', 1, 3, 1, 1, 1, 3)])[0];
    expect([solid.cubes, hollow.cubes]).toEqual([27, 26]); expect(hollow.faces).toBeGreaterThanOrEqual(solid.faces); expect(hollow.faces - solid.faces).toBeLessThanOrEqual(3); expect(solid.faces).toBeGreaterThan(slab.faces);
    expect(draw([fill('snow', 1, 3, 1, 1, 1, 3), fill('gold', 1, 1, 2, 5, 1, 1)])[1].colors.size, 'light and shadow give more tones').toBeGreaterThan(draw([fill('snow', 1, 3, 1, 1, 1, 3)])[1].colors.size + 2);
  });
  it('draws the pictures the student is looking at first', () => {
    const code = readFileSync('stem_lab/stem_tool_geometryworld_builder.js', 'utf8'), next = new Function('window', code.slice(code.indexOf('  function worldPictureShows('), code.indexOf('  function runWorldPictures(')) + 'return nextWorldPicture;')({ innerHeight: 700 });
    const list = { getBoundingClientRect: () => ({ top: 200, bottom: 600 }) }, job = (name, top, box = list, width = 84) => ({ name, canvas: { closest: () => box, getBoundingClientRect: () => ({ width, top, bottom: top + 64 }) } });
    // Above the list, in view, below the list but still on the page, below the page, hidden, and gone.
    const jobs = [job('above', 100), job('below the list', 620), job('hidden', 300, list, 0), { name: 'gone' }, job('in view', 560), job('large', 90, null), job('below the page', 720, null)];
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(() => (next(jobs) || { name: 'none' }).name)).toEqual(['in view', 'large', 'above', 'below the list', 'hidden', 'gone', 'below the page', 'none']);
  });
  it('declines a world it cannot measure, and never loops over a huge one', () => {
    expect(pure.worldPictureModel(null)).toBeNull(); expect(pure.worldPictureModel({ ground: { xMin: 0, xMax: 1e15, zMin: 0, zMax: 5, y: 0 } })).toBeNull();
    const big = pure.worldPictureModel({ ground: { xMin: 0, xMax: 2000, zMin: 0, zMax: 2000, y: 0 }, structures: Array.from({ length: 300 }, () => ({ type: 'fill', block: 'stone', x1: 0, x2: 40, y1: 1, y2: 40, z1: 0, z2: 40 })), npcs: [] });
    expect(big.list.length).toBe(41 * 41 * 40); expect(pure.drawWorldPicture(null, 10, 10, big)).toBeNull();
  });
});
