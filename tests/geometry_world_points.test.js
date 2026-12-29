// Geometry World: the Points tool (O), "Find a point" and the Treasure Cove lesson.
//
// Positions are checked against the 3D world itself: where a mark is really drawn, and where the
// lesson's blocks really stand.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, coach, lessons;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(FILE, 'geometryWorld');
  coach = window.StemLab.geometryWorldAnswerCoaching;
  lessons = window.StemLab.geometryWorldWorksheets.presets();
}, 120000);

const P = (x, y, label) => (label ? { label, x, y } : { x, y });
const RANGE = { x1: -8, x2: 8, y1: -8, y2: 8 };

describe('reading and naming points', () => {
  it('runs x to the east and y to the north, and never writes a negative zero', () => {
    const grid = { origin: { x: 12, z: 12 }, range: RANGE };
    expect(coach.pointAt(grid, { x: 15, z: 7 })).toEqual(P(3, 5));
    expect(coach.pointAt(grid, { x: 7, z: 14 })).toEqual(P(-5, -2));
    const zero = coach.pointAt({ origin: { x: 0, z: 0 }, range: RANGE }, { x: 0, z: 0 });
    expect([Object.is(zero.x, 0), Object.is(zero.y, 0)]).toEqual([true, true]);
    expect([coach.pointAt(grid, { x: 21, z: 12 }), coach.pointAt(grid, { x: 12, z: 3 })]).toEqual([null, null]);
    for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) expect(coach.pointAt(grid, coach.pointCell(grid, P(x, y)))).toEqual(P(x, y));
  });
  it('stops at the edge of the ground', () => {
    expect(coach.pointsRange({ x: 2, z: 5 }, { xMin: 0, xMax: 20, zMin: 0, zMax: 9 })).toEqual({ x1: -2, x2: 8, y1: -4, y2: 5 });
    expect(coach.pointsRange({ x: 2, z: 5 }, null)).toEqual(RANGE);
    expect(coach.pointsRange({ x: 50, z: 5 }, { xMin: 0, xMax: 20, zMin: 0, zMax: 9 }), 'an origin off the ground').toEqual(RANGE);
  });
  it('writes a minus sign and says it in words', () => {
    expect(coach.pointName(P(-5, 3))).toBe('(−5, 3)');
    expect(coach.pointSpoken('A is at (−5, −3)')).toBe('A is at (negative 5, negative 3)');
  });
  it('tells the way across first', () => {
    expect([P(2, 6), P(-5, 3), P(4, 0), P(0, -3), P(0, 0)].map(coach.pointPath)).toEqual(['2 east, then 6 north', '5 west, then 3 north', '4 east, and no steps north or south', 'no steps east or west, then 3 south', 'the origin, where the two number lines cross']);
  });
});

describe('naming a mistake', () => {
  const kind = (t, g) => coach.pointSlip(P(...t), P(...g)).kind;
  it('knows the usual ones', () => {
    expect(kind([2, 6], [2, 6])).toBe('found');
    expect(kind([2, 6], [6, 2])).toBe('swapped');
    expect([kind([-5, 3], [5, 3]), kind([-5, 3], [-5, -3]), kind([-5, 3], [5, -3])]).toEqual(['sign', 'sign', 'sign']);
    expect([kind([2, 6], [3, 5]), kind([2, 6], [2, 7])]).toEqual(['near', 'near']);
    expect([kind([2, 6], [2, 1]), kind([2, 6], [7, 6]), kind([2, 6], [-4, 1])]).toEqual(['across', 'up', 'far']);
  });
  it('describes every wrong mark on the grid truthfully and never gives the place away', () => {
    [[2, 6], [-5, 3], [4, 0], [0, -7], [-3, -8]].forEach((t) => {
      for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) {
        const s = coach.pointSlip(P(...t), P(x, y)), at = t + ' marked ' + [x, y];
        if (x === t[0] && y === t[1]) { expect(s.kind, at).toBe('found'); continue; }
        expect(s.text, at).not.toBe(''); expect(s.text, at).not.toContain(coach.pointName(P(...t)));
        if (/first number is right/.test(s.text)) expect(x, at).toBe(t[0]);
        if (/second number is right/.test(s.text)) expect(y, at).toBe(t[1]);
        if (/distances are right/.test(s.text)) expect([Math.abs(x), Math.abs(y)], at).toEqual(t.map(Math.abs));
        if (/means west/.test(s.text)) expect([x, y], at).toEqual([-t[0], t[1]]);
        if (/means south/.test(s.text)) expect([x, y], at).toEqual([t[0], -t[1]]);
        if (/changed places/.test(s.text)) expect([x, y], at).toEqual([t[1], t[0]]);
      }
    });
  });
});

describe('lengths between points', () => {
  it('counts straight sides, also across a number line, and leaves slanted ones out', () => {
    expect(coach.pointsFinding([P(-6, -3, 'A'), P(3, -3, 'B')])).toBe('A to B: 9 units.');
    expect(coach.pointsFinding([P(0, 0, 'A'), P(3, 4, 'B')])).toBe('A to B: slanted. It does not follow a grid line, so counting squares does not give its length.');
    expect(coach.pointsFinding([P(0, 0, 'A'), P(3, 0, 'B'), P(3, 4, 'C')])).toMatch(/^A to B: 3 units\. B to C: 4 units\. C to A: slanted\. A slanted side/);
    expect(coach.pointsFinding([P(1, 1, 'A')])).toBe('');
  });
  it('knows a rectangle and a square, in either order round, and nothing else', () => {
    const rect = [P(-6, -3, 'A'), P(3, -3, 'B'), P(3, -7, 'C'), P(-6, -7, 'D')];
    expect(coach.pointsFinding(rect)).toBe('A to B: 9 units. B to C: 4 units. C to D: 9 units. D to A: 4 units. All the way round: 26 units. The four points make a rectangle.');
    expect(coach.pointsShape(rect.slice().reverse())).toBe('rectangle');
    expect(coach.pointsShape([P(0, 0), P(2, 0), P(2, 2), P(0, 2)])).toBe('square');
    expect([[P(0, 0), P(2, 0), P(4, 0), P(6, 0)], [P(0, 0), P(2, 0), P(3, 2), P(1, 2)], [P(0, 0), P(2, 2), P(2, 0), P(0, 2)], rect.slice(0, 3)].map(coach.pointsShape)).toEqual(['', '', '', '']);
  });
});

describe('choosing a point to find', () => {
  it('starts north-east, visits every quarter and the number lines, and can always show a swap', () => {
    for (let seed = 0; seed < 60; seed++) {
      let last = null;
      const run = Array.from({ length: 7 }, (_, i) => (last = coach.pointTarget(RANGE, i, seed, null, last)));
      run.forEach((p, i) => { expect(Math.abs(p.x), 'seed ' + seed).not.toBe(Math.abs(p.y)); if (i) expect(p).not.toEqual(run[i - 1]); });
      expect(run.map((p) => (!p.x || !p.y ? 'line' : (p.y > 0 ? 'n' : 's') + (p.x > 0 ? 'e' : 'w')))).toEqual(['ne', 'ne', 'nw', 'sw', 'se', 'line', 'ne']);
    }
  });
  it('always finds something to ask for on an open grid', () => {
    let nothing = 0; for (let seed = -3000; seed < 3000; seed++) for (let turn = 0; turn < 7; turn++) if (!coach.pointTarget(RANGE, turn, seed)) nothing++;
    expect(nothing).toBe(0);
  });
  it('gives different points for different seeds, and the same point for the same seed', () => {
    const first = (seed) => coach.pointName(coach.pointTarget(RANGE, 0, seed)), all = new Set(Array.from({ length: 60 }, (_, s) => first(s)));
    expect(all.size).toBeGreaterThan(20); expect(first(7)).toBe(first(7));
  });
  it('uses only squares that are open, and says so when there are none', () => {
    const only = P(-2, 5);
    expect(coach.pointTarget(RANGE, 0, 3, (p) => p.x === only.x && p.y === only.y)).toEqual(only);
    expect(coach.pointTarget(RANGE, 0, 3, () => false)).toBeNull();
  });
});

describe('Treasure Cove', () => {
  const L = () => lessons.treasureCove, stands = () => L().structures.filter((s) => s.y1 >= 1);
  const origin = () => ({ x: L().pointGrid.origin[0], z: L().pointGrid.origin[1] }), grid = () => ({ origin: origin(), range: coach.pointsRange(origin(), L().ground) });
  const at = (block) => stands().filter((s) => s.block === block && s.y1 === 1).map((s) => coach.pointAt(grid(), { x: s.x1, z: s.z1 })).filter(Boolean).map(coach.pointName);
  const step = (name, i) => { const q = L().npcs.find((n) => n.name === name).question; return i ? q.followUp[i - 1] : q; }, keyed = (name, i) => { const q = step(name, i); return q.choices[q.correct]; };
  it('has room for the whole grid', () => expect(grid().range).toEqual(RANGE));
  it('stands everything where the guides say', () => {
    expect([at('brick'), at('emerald'), at('marble'), at('obsidian')]).toEqual([['(5, 3)'], ['(3, 5)'], ['(4, 0)'], ['(−3, −5)']]);
    expect(at('copper').sort()).toEqual(['(3, −3)', '(3, −7)', '(−6, −3)'].sort());
    expect([keyed('Lookout', 0), keyed('Lookout', 2), keyed('Reef Diver', 1)]).toEqual(['(5, 3)', '(4, 0)', '(−3, −5)']);
  });
  it('buries every find on an open square, away from the guides, and finishes the rectangle', () => {
    const finds = L().pointGrid.finds, corners = at('copper');
    finds.forEach((f) => {
      const c = coach.pointCell(grid(), P(...f.at));
      expect(stands().some((s) => c.x >= s.x1 && c.x <= s.x2 && c.z >= s.z1 && c.z <= s.z2), f.id).toBe(false);
      expect(L().npcs.some((n) => Math.abs(n.position[0] - c.x) < 1.5 && Math.abs(n.position[2] - c.z) < 1.5), f.id).toBe(false);
    });
    const posts = [P(-6, -3, 'A'), P(3, -3, 'B'), P(3, -7, 'C')], last = P(...finds.find((f) => f.id === 'corner').at, 'D');
    expect(corners).not.toContain(coach.pointName(last));
    expect(coach.pointsShape([...posts, last])).toBe('rectangle');
    expect(coach.pointsFinding([...posts, last])).toContain('All the way round: ' + keyed('Fence Builder', 1));
  });
  it('keeps every guide off the grid, so that no crossing is blocked', () => {
    L().npcs.forEach((n) => expect(coach.pointAt(grid(), { x: n.position[0], z: n.position[2] }), n.name).toBeNull());
  });
  it('ticks each dig only for its own treasure', () => {
    const rules = L().objectiveEvidence;
    expect(rules).toHaveLength(L().objectives.length);
    const done = (finds) => rules.filter((r) => r.finds).map((r) => coach.objectiveStatus(r, { finds }).done);
    expect([done([]), done(['chest']), done(['corner', 'pearls']), done(['chest', 'pearls', 'corner'])]).toEqual([[false, false, false], [true, false, false], [false, true, true], [true, true, true]]);
    expect(coach.objectiveStatus(rules[1], {})).toEqual({ done: false, evidence: 'The first chest still to find with Points (O)' });
    const ids = L().pointGrid.finds.map((f) => f.id); rules.filter((r) => r.finds).forEach((r) => r.finds.forEach((f) => expect(ids).toContain(f[0])));
  });
  it('does not tell where the last corner is', () => {
    expect(JSON.stringify([L().npcs.map((n) => [n.dialogue, n.question]), L().objectives, L().description])).not.toMatch(/\(−6, −7\)/);
  });
});

describe('the grid in the world', () => {
  // The real engine code, run on a small world with real three.js objects.
  function world(opts) {
    const o = opts || {}, slab = SOURCE.slice(SOURCE.indexOf('        engine._points = null;\n'), SOURCE.indexOf('        // The order pinned to a board,'));
    const pureCode = SOURCE.slice(SOURCE.indexOf('  // ── Points ──'), SOURCE.indexOf('  // ── End of points ──'));
    const blocks = {}, said = [], state = {}, logged = [], chime = vi.fn(), put = (x, y, z, layer) => { blocks[[x, y, z].join()] = { userData: { gridPos: { x, y, z }, _measurementLayer: layer || 'lesson' } }; };
    for (let x = 0; x < 30; x++) for (let z = 0; z < 30; z++) put(x, 0, z, 'ground');
    const engine = { blocks, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), _currentLesson: { ground: { xMin: 0, xMax: 29, zMin: 0, zMax: 29 } }, clearViews: vi.fn(), clearSlice: vi.fn(), clearMirror: vi.fn(), clearLayerFocus: vi.fn(), clearDimensionAnnotations: vi.fn(), logEvent: (t, d) => logged.push([t, d]) };
    engine.camera.position.set(12, 2.6, 22); engine.camera.updateMatrixWorld(true);
    let aimed = null; engine.blockUnderCrosshair = () => (aimed && blocks[aimed] ? { object: blocks[aimed] } : null);
    engine.aim = (x, y, z) => { aimed = x == null ? null : [x, y, z].join(); };
    const ink = { getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }), setAttribute() {} };
    new Function('window', 'document', '__alloT', 'engine', 'upd', 'announceToSR', 'sayAboutViews', 'sfxMeasure', 'sfxComplete', 'measurementLayerFor', 'geometryGuideContrast', 'geometryWorldSrgbColor', pureCode + slab)(
      { THREE }, { createElement: () => Object.assign({}, ink) }, () => {}, engine, (k, v) => Object.assign(state, typeof k === 'string' ? { [k]: v } : k), (t) => said.push(t), (t) => said.push('! ' + t), () => {}, chime, (u) => u._measurementLayer, () => !!o.contrast, (T, c) => new T.Color(c));
    // Aim at the ground square under a point of the grid, as the student would.
    const mark = (x, y) => { const s = engine._points; engine.aim(s.origin.x + x, 0, s.origin.z - y); return engine.usePointsTool(); };
    return { engine, state, said, logged, chime, put, mark };
  }
  const lay = (w, x = 12, z = 12) => { w.engine.aim(x, 0, z); w.engine.usePointsTool(); return w.engine._points; };
  const cove = (w) => w.engine.createPointGrid(lessons.treasureCove.pointGrid);
  const chests = (s) => { const out = []; s.group.updateWorldMatrix(true, true); s.group.children.forEach((c) => { if (c.userData.lid) { const p = c.getWorldPosition(new THREE.Vector3()); out.push([p.x - 0.5, p.z - 0.5].join()); } }); return out; };

  it('lays the origin on the aimed square and marks from the second press', () => {
    const w = world(), s = lay(w);
    expect([s.origin, s.level, s.points, s.range]).toEqual([{ x: 12, z: 12 }, 1, [], RANGE]);
    expect(w.state.pointsView.id).toBe(s.id); expect(w.state.measureResult).toBeNull();
    [w.engine.clearViews, w.engine.clearSlice, w.engine.clearMirror].forEach((f) => expect(f).toHaveBeenCalled());
    w.mark(3, 5); w.mark(-5, -2);
    expect(s.points).toEqual([P(3, 5, 'A'), P(-5, -2, 'B')]);
    expect(w.said.at(-1)).toBe('B is at (negative 5, negative 2): 5 west, then 2 south.');
    w.mark(3, 5); expect([s.points.length, s.said]).toEqual([2, 'A already marks (3, 5).']);
  });
  it('draws each number and each mark over the square that it names', () => {
    const w = world(), s = lay(w), labels = () => s.labels.userData.spots;
    expect(s.group.position.toArray()).toEqual([12.5, 1, 12.5]);
    const across = labels().filter((l) => l.z === 0.42), north = labels().filter((l) => l.x === -0.42);
    expect([across.length, north.length]).toEqual([16, 16]);
    across.forEach((l) => expect(coach.pointName(P(l.x, 0))).toBe('(' + l.text + ', 0)'));
    north.forEach((l) => expect(coach.pointName(P(0, -l.z))).toBe('(0, ' + l.text + ')'));
    w.mark(4, -6);
    const a = labels().find((l) => l.text === 'A'); expect([a.x + s.group.position.x - 0.5, a.z + s.group.position.z - 0.5]).toEqual([16, 18]);
  });
  it('keeps numbers and letters upright toward the student wherever they stand', () => {
    const w = world(), s = lay(w);
    [[12, 3, 25, 0], [25, 3, 12, 1.2], [12, 14, 12, 0.4]].forEach(([x, y, z, tilt]) => {
      w.engine.camera.position.set(x, y, z); w.engine.camera.lookAt(12.5, 1, 12.5 + tilt); w.engine.camera.updateMatrixWorld(true); w.engine.stepPoints(0.016);
      const at = s.labels.geometry.attributes.position, v = (i) => new THREE.Vector3().fromBufferAttribute(at, i), i = 4 * s.labels.userData.spots.findIndex((p, k) => v(k * 4).distanceTo(v(k * 4 + 3)) > 0), across = v(i + 1).sub(v(i)), up = v(i + 3).sub(v(i)), look = w.engine.camera.getWorldDirection(new THREE.Vector3());
      expect(across.clone().cross(up).normalize().dot(look)).toBeCloseTo(-1); expect(up.y).toBeGreaterThanOrEqual(-1e-6);
    });
  });
  it('reads a block by the square it stands on, and lays the grid on the ground below it', () => {
    const w = world(); w.put(12, 1, 12); w.put(12, 2, 12); w.put(15, 3, 7);
    w.engine.aim(12, 2, 12); const s = w.engine.usePointsTool(); expect([s.origin, s.level]).toEqual([{ x: 12, z: 12 }, 1]);
    w.engine.aim(15, 3, 7); w.engine.usePointsTool(); expect(s.points).toEqual([P(3, 5, 'A')]);
  });
  it('keeps far numbers readable and never piles them up: odd numbers are left out first', () => {
    const w = world(), s = lay(w), cam = w.engine.camera, spots = s.labels.userData.spots;
    const sizes = (eye, look) => { cam.position.set(...eye); cam.lookAt(...look); cam.updateMatrixWorld(true); w.engine.stepPoints(0.01); const at = s.labels.geometry.attributes.position, v = (i) => new THREE.Vector3().fromBufferAttribute(at, i); return spots.map((p, i) => ({ text: p.text, x: p.x, z: p.z, rank: p.rank, size: v(i * 4 + 3).distanceTo(v(i * 4)) })); };
    const near = sizes([12.5, 9, 16], [12.5, 1, 12.4]).filter((l) => l.size), far = sizes([12.5, 2.6, 32], [12.5, 1.5, 12]), shown = far.filter((l) => l.size);
    expect(near.length).toBeGreaterThan(24); near.filter((l) => l.rank).forEach((l) => expect(l.size, l.text).toBeLessThan(0.62));
    const north = shown.filter((l) => l.x === -0.42 && l.rank);
    expect(north.length).toBeLessThan(9); expect(north.length).toBeGreaterThan(0); expect(shown.filter((l) => !l.rank).map((l) => l.text)).toEqual(['0', 'x', 'y']);
    expect(Math.max(...shown.filter((l) => l.z === 0.42).map((l) => l.size))).toBeGreaterThan(0.4);
    // Seen from the front, "−1" next to "0" would read as "−10", and "−8−7" as a subtraction.
    [[12.5, 2.6, 31, 12.5, 1.6, 12], [12.5, 17, 31, 12.5, 0, 9], [12.5, 6, 24, 12.5, 1, 12]].forEach(([a, b, c, d, e, f]) => {
      const row = sizes([a, b, c], [d, e, f]).filter((l) => l.size && (l.z === 0.42 || l.text === '0')).sort((p, q) => p.x - q.x);
      row.forEach((l, i) => { if (i) { const k = row[i - 1], wide = (n) => n.size * 0.42 * n.text.length / 2; expect(l.x - k.x - wide(l) - wide(k), k.text + ' then ' + l.text).toBeGreaterThan(0.25 * l.size); } });
    });
    const kinds = (r) => far.filter((l) => l.rank === r && l.x === -0.42 && l.size).length; expect(kinds(3)).toBeLessThanOrEqual(kinds(1) + kinds(2));
  });
  it('shows a ring where the student aims, without its numbers', () => {
    const w = world(), s = lay(w); w.said.length = 0;
    w.engine.aim(14, 0, 9); w.engine.stepPoints(0.2); expect([s.ring.visible, s.ring.position.x, s.ring.position.z]).toEqual([true, 2, -3]);
    w.engine.aim(null); w.engine.stepPoints(0.2); expect(s.ring.visible).toBe(false); expect(w.said).toEqual([]);
  });
  it('finds a point: says what went wrong, opens a chest there, then moves on', () => {
    const w = world(), s = lay(w); w.engine.setPoints({ hunt: 'start' });
    const t = { ...s.hunt.target }; expect(s.said).toBe('Find ' + coach.pointName(t) + '. Walk there, aim at the crossing and press O.');
    w.mark(t.y, t.x); expect([s.hunt.found, s.tone, s.points.length]).toEqual([false, 'wrong', 0]); expect(s.said).toContain('changed places');
    w.mark(t.x, t.y); expect([s.hunt.found, s.hunt.count, s.tone, w.chime.mock.calls.length]).toEqual([true, 1, 'right', 1]);
    expect(chests(s)).toEqual([[12 + t.x, 12 - t.y].join()]);
    expect(w.logged.map(([k, d]) => [k, d.right, d.slip])).toEqual([['points', false, 'swapped'], ['points', true, 'found']]);
    w.mark(t.x, t.y); expect(s.hunt.count, 'the same find counts once').toBe(1);
    w.engine.setPoints({ hunt: 'next' }); expect(s.hunt.target).not.toEqual(t); expect([s.hunt.found, s.hunt.count, chests(s)]).toEqual([false, 1, []]);
    w.engine.setPoints({ hunt: 'stop' }); expect(s.hunt).toBeNull();
  });
  it('never asks for a square with a block on it', () => {
    const w = world(), s = lay(w); for (let x = 12; x <= 20; x++) for (let z = 4; z <= 12; z++) if (x !== 14 || z !== 7) w.put(x, 1, z);
    w.engine.setPoints({ hunt: 'start' }); expect(s.hunt.target).toEqual(P(2, 5));
  });
  it('digs up a lesson find once, on its own point only, and logs it for the goal', () => {
    const w = world(), s = cove(w); expect([s.lesson, w.state.pointsView]).toEqual([true, undefined]);
    w.mark(6, 2); expect(s.said).toBe('A is at (6, 2): 6 east, then 2 north. Nothing is buried here. Were you looking for treasure? The two numbers changed places. The first number goes across, and the second goes north or south.');
    w.mark(2, 6); expect(s.said).toBe('(2, 6) is 2 east, then 6 north. You dug up a gold chest!'); expect(chests(s)).toEqual(['14,6']);
    w.mark(2, 6); expect([s.said, w.chime.mock.calls.length]).toEqual(['You already found the gold chest at (2, 6).', 1]);
    expect(w.logged.filter(([, d]) => d.find).map(([k, d]) => [k, d.find])).toEqual([['points', 'chest']]);
    w.mark(7, 7); expect(s.said).not.toMatch(/buried/);
  });
  it('opens the chest at once when motion is reduced, and in steps when it is not', () => {
    [true, false].forEach((still) => {
      const w = world(), s = cove(w); w.engine._rmHover = still; w.mark(2, 6); const chest = s.group.children.find((c) => c.userData.lid);
      w.engine.stepPoints(0.1); if (still) expect(chest.userData.lid.rotation.x).toBeCloseTo(-1.9); else expect(chest.position.y).toBeLessThan(0);
      for (let i = 0; i < 30; i++) w.engine.stepPoints(0.1);
      expect(chest.position.y).toBeCloseTo(0); expect(chest.userData.lid.rotation.x).toBeCloseTo(-1.9);
    });
  });
  it('joins, removes and clears points', () => {
    const w = world(), s = lay(w); [[-6, -3], [3, -3], [3, -7], [-6, -7]].forEach((p) => w.mark(...p));
    w.engine.setPoints({ join: true }); expect(w.said.at(-1)).toMatch(/All the way round: 26 units\. The four points make a rectangle\.$/);
    w.engine.setPoints({ undo: true }); w.mark(0, 4); expect(s.points.map((p) => p.label).join('')).toBe('ABCD');
    w.engine.setPoints({ clear: true }); expect([s.points, s.join]).toEqual([[], false]);
    w.engine.setPoints({ mark: P(-2, 1) }); expect(s.points).toEqual([P(-2, 1, 'A')]);
    for (let x = -8; x <= 8; x++) w.mark(x, 8);
    expect(s.points).toHaveLength(12); expect(s.said).toBe('The grid holds 12 marked points. Remove one first.');
  });
  it('steps aside for other tools, keeps a lesson grid when closed, and puts any other grid away', () => {
    const w = world(), s = lay(w); w.mark(1, 2); w.engine.hidePoints(); expect([w.state.pointsView, w.engine._points === s, w.engine.scene.children.length]).toEqual([null, true, 1]);
    w.mark(4, 2); expect([w.state.pointsView.id, s.points.length]).toEqual([s.id, 2]);
    w.engine.closePoints(); expect([w.engine._points, w.state.pointsView, w.engine.scene.children.length]).toEqual([null, null, 0]);
    const l = cove(w); w.mark(1, 2); w.engine.closePoints(); expect([w.engine._points === l, l.points.length, w.state.pointsView, w.engine.scene.children.length]).toEqual([true, 1, null, 1]);
    w.engine.clearPoints(); expect([w.engine._points, w.engine.scene.children.length]).toEqual([null, 0]);
  });
  it('moves to a new place only when the student has stepped off the old grid', () => {
    const w = world(), s = lay(w, 8, 20); w.engine.camera.position.set(8, 2, 20); w.engine.aim(25, 0, 5); expect(w.engine.usePointsTool()).toBeNull();
    expect([w.engine._points === s, w.said.at(-1)]).toEqual([true, '! That square is off the grid. Step off the grid to lay a new one there.']);
    w.engine.camera.position.set(25, 2, 8); w.engine.usePointsTool(); expect([w.engine._points.origin, w.engine.scene.children.length]).toEqual([{ x: 25, z: 5 }, 1]);
    const c = cove(w); w.engine.camera.position.set(25, 2, 28); w.engine.aim(28, 0, 28); expect(w.engine.usePointsTool()).toBeNull(); expect(w.engine._points === c).toBe(true);
  });
  it('says what to do when nothing is aimed at', () => {
    const w = world(); w.engine.aim(null); expect(w.engine.usePointsTool()).toBeNull(); expect(w.said.at(-1)).toBe('! Aim at the ground, then use Points (O) to lay a numbered grid there.');
  });
  it('is connected: its key, its step, its lesson grid, its clean-up and every other tool', () => {
    const body = (from, to) => SOURCE.slice(SOURCE.indexOf(from), SOURCE.indexOf(to, SOURCE.indexOf(from)));
    expect(SOURCE).toMatch(/case 'KeyO':[^\n]*\n\s*engine\.usePointsTool\(\);/); expect(SOURCE.match(/case 'KeyO'/g)).toHaveLength(1);
    expect(SOURCE).toMatch(/engine\.stepPoints\(dt\)/); expect(SOURCE).toMatch(/lesson\.pointGrid && engine\.createPointGrid/);
    expect(body('engine.clearWorld = function() {', 'engine.blocks = {};')).toContain('engine.clearPoints()');
    expect(SOURCE.slice(SOURCE.indexOf('_dispGeo(engine._netHelpers)'))).toContain('engine.clearPoints(true)');
    [['engine.performMeasurement = function(inputMode) {', 'sfxMeasure();'], ['function openViews(seed, facing, live) {', 'return sheet;'], ['function openSlice(seed, way, facing, keep) {', 'return s;'], ['function openMirror(seed, facing, keep) {', 'return s;']].forEach(([from, to]) => expect(body(from, to), from).toContain('engine.hidePoints()'));
  });
});

describe('what a guide says on a phone', () => {
  const cut = (from, to) => { const i = SOURCE.indexOf(from); expect(i, from).toBeGreaterThan(-1); return SOURCE.slice(i, SOURCE.indexOf(to, i) + to.length); };
  const say = new Function(cut('  var MEASURING_TOOLS = [', '\n  ];\n') + cut('  function geometryTouchWords(text) {', '\n  }\n') + 'return geometryTouchWords;')();
  it('names the button to tap instead of the key', () => {
    expect(say('Face it, press K and choose top to bottom.')).toBe('Face it, tap Slice (under More) and choose top to bottom.');
    expect(say('Face a prism and press N, or the Net button, to unfold its net.')).toBe('Face a prism and tap Net (under More) to unfold its net.');
    expect(say('Aim at any crossing and press O, or use the Points button, to mark it.')).toBe('Aim at any crossing and tap Points (under More) to mark it.');
    expect(say('Press K again to cut deeper. Use M to measure it.')).toBe('Tap Next slice to cut deeper. Tap Measure to measure it.');
    expect(say('Look down, then press B or tap Place.')).toBe('Look down, then tap Place.');
  });
  it('leaves geometry alone: shapes, letters and formulas are not keys', () => {
    ['Use L×W×H to check.', 'use X = 28 to 33', 'Count the pieces, or face B.', 'Use B to build the second half.', 'Press the green button.', 'Pieces A, B and C match.', ''].forEach((t) => expect(say(t)).toBe(t));
    expect([say(null), say(undefined)]).toEqual(['', '']);
  });
  it('leaves no built-in guide naming a key', () => {
    const lines = [...SOURCE.matchAll(/dialogue: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
    expect(lines.length).toBeGreaterThan(60); expect(lines.filter((t) => say(t) !== t).length).toBeGreaterThan(14);
    expect(lines.map(say).filter((t) => /\b[Pp]ress [A-Z]\b/.test(t))).toEqual([]);
  });
});

describe('the Points card', () => {
  let root;
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  function mount(points, lesson, extra, bucket) {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } });
    const eng = Object.assign({ clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') },
      camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} },
      blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [], clearPoints: vi.fn(), closePoints: vi.fn(), setPoints: vi.fn(), usePointsTool: vi.fn(),
      _points: Object.assign({ id: 'points-1', range: RANGE, points: [], finds: [], hunt: null, join: false, latest: null, said: '', tone: '' }, points) }, extra);
    window[ENGINE_KEY] = eng;
    const toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: lesson || 'volumeExplorer', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, pointsView: { id: 'points-1', turn: 1 }, objectivesOpen: !!extra, ...bucket } };
    const host = document.createElement('div'); document.body.appendChild(host);
    const App = () => cfg.render(makeCtx({ toolData }));
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(App)));
    return { host, eng, card: () => host.querySelector('.gw-points-card') };
  }
  const click = (el) => React.act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true }))), act = (m, id) => click(m.card().querySelector('[data-gw-points="' + id + '"]'));

  it('maps the marks and names them in words for a screen reader', () => {
    const m = mount({ points: [P(3, 5, 'A'), P(-5, -2, 'B')], latest: P(-5, -2), said: 'B is at (−5, −2): 5 west, then 2 south.' });
    expect(m.card().getAttribute('aria-label')).toBe('Points');
    expect(m.card().querySelector('svg').getAttribute('aria-label')).toBe('Map of the grid, from (negative 8, negative 8) to (8, 8). Marked: A (3, 5), B (negative 5, negative 2).');
    expect([...m.card().querySelectorAll('.gw-points-mark circle')].map((c) => [c.getAttribute('cx'), c.getAttribute('cy')])).toEqual([['3', '-5'], ['-5', '2']]);
    expect(m.card().querySelector('.gw-points-path').getAttribute('d')).toBe('M0 0H-5V2');
    expect(m.card().querySelector('.gw-points-list').textContent).toBe('A (3, 5)B (−5, −2)');
    act(m, 'join'); expect(m.eng.setPoints).toHaveBeenLastCalledWith({ join: true });
    act(m, 'undo'); expect(m.eng.setPoints).toHaveBeenLastCalledWith({ undo: true });
    click(m.card().querySelector('.gw-measure-close')); expect(m.eng.closePoints).toHaveBeenCalled();
  });
  it('keeps each letter off the numbers beside the axes', () => {
    const m = mount({ points: [P(5, -1, 'A'), P(-2, 4, 'B'), P(3, 5, 'C'), P(8, 2, 'D')] }), at = [...m.card().querySelectorAll('.gw-points-mark text')].map((t) => [t.textContent, t.getAttribute('text-anchor'), Number(t.getAttribute('y'))]);
    expect(at).toEqual([['A', 'start', 2.5], ['B', 'end', -4.4], ['C', 'start', -5.4], ['D', 'end', -2.4]]);
  });
  it('asks for a point without showing it on the map, and lets the student go on or stop', () => {
    const m = mount({ hunt: { target: P(4, -2), found: false, count: 0, tried: P(-2, 4) }, points: [P(1, 2, 'A')] }), target = m.card().querySelector('.gw-points-target');
    expect([target.textContent, target.getAttribute('role'), target.getAttribute('aria-label')]).toEqual(['(4, −2)', 'img', '(4, negative 2)']);
    expect(m.card().querySelector('.gw-points-find')).toBeNull(); expect(m.card().querySelector('svg').getAttribute('aria-label')).not.toContain('4, negative 2');
    expect(m.card().querySelector('.gw-points-try circle').getAttribute('cx')).toBe('-2');
    expect(m.card().querySelector('.gw-points-type'), 'typing the numbers would skip the walk').toBeNull();
    act(m, 'next'); expect(m.eng.setPoints).toHaveBeenLastCalledWith({ hunt: 'next' }); act(m, 'stop'); expect(m.eng.setPoints).toHaveBeenLastCalledWith({ hunt: 'stop' });
  });
  it('marks a point from two lists, for anyone who cannot aim', () => {
    const m = mount({}), set = (id, value) => React.act(() => { const s = m.card().querySelector(id); s.value = value; s.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(m.card().querySelector('label[for="gw-points-x"]').textContent).toContain('x, across'); expect(m.card().querySelectorAll('#gw-points-y option')).toHaveLength(17);
    set('#gw-points-x', '-5'); set('#gw-points-y', '3'); act(m, 'mark'); expect(m.eng.setPoints).toHaveBeenLastCalledWith({ mark: { x: -5, y: 3 } });
  });
  describe('on a phone', () => {
    const wide = window.innerWidth;
    beforeEach(() => { window.innerWidth = 390; window.ontouchstart = null; });
    afterEach(() => { window.innerWidth = wide; delete window.ontouchstart; });
    const button = (m, id) => m.host.querySelector('.gw-touch-actions [data-gw-touch-action="' + id + '"]');
    it('swaps Measure for a Mark button while the card is open, and the card says to tap it', () => {
      const m = mount({}, null, null, { touchMode: true });
      expect(m.eng._touchWords).toBe('mark'); expect(button(m, 'measure')).toBeNull(); expect(button(m, 'points').textContent).toBe('Mark');
      expect(button(m, 'points').getAttribute('aria-label')).toBe('Mark the aimed crossing');
      click(button(m, 'points')); expect(m.eng.usePointsTool).toHaveBeenCalledTimes(1);
      expect(m.card().querySelector('.gw-points-ask').textContent).toBe('Aim at a crossing, then tap Mark.');
    });
    it('gives Measure back when the card is closed, and keeps the key names when touch controls are off', () => {
      let m = mount({}, null, null, { touchMode: true, pointsView: null });
      expect(button(m, 'points')).toBeNull(); expect(button(m, 'measure').textContent).toBe('Measure');
      React.act(() => root.unmount()); root = null; document.body.innerHTML = '';
      m = mount({}); expect(m.eng._touchWords).toBe(''); expect(m.card().querySelector('.gw-points-ask').textContent).toContain('press O');
    });
  });
  it('ticks a digging goal of the lesson from the log', () => {
    const log = (finds) => [{ type: 'lesson_load', data: {} }].concat(finds.map((find) => ({ type: 'points', data: { find } })));
    const goal = (finds) => { const m = mount({}, 'treasureCove', { sessionLog: log(finds) }), row = [...m.host.querySelectorAll('#gw-objective-panel .gw-objective-item')].find((el) => el.textContent.includes('(−5, 3)')), html = row ? row.outerHTML : ''; React.act(() => root.unmount()); root = null; document.body.innerHTML = ''; return html; };
    const before = goal(['chest']), after = goal(['chest', 'pearls']);
    expect(before).toContain('still to find with Points (O)'); expect(after).not.toContain('still to find'); expect(after).toContain('Found');
  });
});
