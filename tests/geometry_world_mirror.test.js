// Geometry World: the Mirror tool (J), the Mirror Meadow lesson and its half moth.
//
// Every "it matches" is checked here against a separate reflection or turn of the same cubes,
// and the lesson's claims against its own world.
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

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const key = (c) => [c.x, c.y, c.z].join();
const box = (w, h, d) => { const out = []; for (let x = 0; x < w; x++) for (let y = 1; y <= h; y++) for (let z = 0; z < d; z++) out.push({ x, y, z }); return out; };
const flat = (rows, x0 = 0, z = 0) => rows.flatMap((row, r) => [...row].flatMap((ch, c) => (ch === 'X' ? [{ x: x0 + c, y: rows.length - r, z }] : [])));
const floor = (rows) => rows.flatMap((row, z) => [...row].flatMap((ch, x) => (ch === 'X' ? [{ x, y: 1, z }] : [])));
function randomSolid(seed) {
  let s = seed; const next = (n) => { s = (s * 48271) % 2147483647; return s % n; };
  const cells = [{ x: 0, y: 1, z: 0 }], set = new Set([key(cells[0])]);
  while (cells.length < 14) { const from = cells[next(cells.length)], d = DIRS[next(6)], c = { x: from.x + d[0], y: from.y + d[1], z: from.z + d[2] }; if (!set.has(key(c))) { set.add(key(c)); cells.push(c); } }
  return cells;
}
function flood(lesson, seed) {
  const cells = new Map();
  lesson.structures.forEach((s) => { if (s.y1 === 0 && s.y2 === 0) return; for (let x = s.x1; x <= s.x2; x++) for (let y = s.y1; y <= s.y2; y++) for (let z = s.z1; z <= s.z2; z++) cells.set([x, y, z].join(), { x, y, z, type: s.block }); });
  const seen = new Set([seed.join()]), todo = [cells.get(seed.join())], out = [];
  while (todo.length) { const c = todo.pop(); out.push(c); DIRS.forEach((d) => { const k = [c.x + d[0], c.y + d[1], c.z + d[2]].join(); if (cells.has(k) && !seen.has(k)) { seen.add(k); todo.push(cells.get(k)); } }); }
  return out;
}
// A second opinion, in world directions: move a set, slide it back to its corner, compare.
const corner = (cells) => { const lo = ['x', 'y', 'z'].map((a) => Math.min(...cells.map((c) => c[a]))); return cells.map((c) => [c.x - lo[0], c.y - lo[1], c.z - lo[2]].join()).sort().join(' '); };
const lands = (cells, move) => corner(cells.map(move)) === corner(cells);
const FLIPS = { x: (c) => ({ x: -c.x, y: c.y, z: c.z }), y: (c) => ({ x: c.x, y: -c.y, z: c.z }), z: (c) => ({ x: c.x, y: c.y, z: -c.z }) };
const HALF = { x: (c) => ({ x: c.x, y: -c.y, z: -c.z }), y: (c) => ({ x: -c.x, y: c.y, z: -c.z }), z: (c) => ({ x: -c.x, y: -c.y, z: c.z }) };
const QUARTER = { x: (c) => ({ x: c.x, y: c.z, z: -c.y }), y: (c) => ({ x: c.z, y: c.y, z: -c.x }), z: (c) => ({ x: c.y, y: -c.x, z: c.z }) };
// Symmetric solids turn up rarely by chance, so make some: a random solid joined to its own image.
const joined = (cells, move) => { const all = new Map(); cells.concat(cells.map(move)).forEach((c) => all.set(key(c), c)); return [...all.values()]; };
const SOLIDS = () => { const out = []; for (let seed = 1; seed <= 12; seed++) { const s = randomSolid(seed); out.push(s, joined(s, FLIPS.x), joined(s, FLIPS.y), joined(s, FLIPS.z), joined(s, HALF.y), joined(s, HALF.z), joined(joined(s, HALF.y), QUARTER.y), joined(joined(s, HALF.z), QUARTER.z), joined(joined(s, HALF.x), QUARTER.x)); } return out; };

describe('flipping and turning a solid onto itself', () => {
  it('agrees with a separate check for every flip and turn, whichever side is the front', () => {
    const tally = {};
    SOLIDS().forEach((cells, n) => [0, 1, 2, 3].forEach((facing) => {
      const across = facing % 2 ? 'z' : 'x', deep = facing % 2 ? 'x' : 'z';
      [['left', false, FLIPS[across]], ['up', false, FLIPS.y], ['near', false, FLIPS[deep]], ['wheel', false, HALF[deep]], ['spin', false, HALF.y], ['wheel', true, QUARTER[deep]], ['spin', true, QUARTER.y]].forEach(([move, quarter, other]) => {
        const s = coach.mirrorSheet(cells, facing, move, { quarter }), want = lands(cells, other), name = [n, facing, move, quarter].join(' ');
        expect(s.match, name).toBe(want);
        expect(s.pairs.filter((p) => p.alone).length, name).toBe(s.missing);
        const t = (tally[move + quarter] = tally[move + quarter] || [0, 0]); t[want ? 1 : 0]++;
      });
    }));
    // Both answers came up for every move, so the comparison above was a real one.
    Object.entries(tally).forEach(([move, [no, yes]]) => { expect(no, move).toBeGreaterThan(0); expect(yes, move).toBeGreaterThan(0); });
  });
  it('sends each cube the same distance to the other side of the mirror', () => {
    const s = coach.mirrorSheet(flat(['XX', 'X.']), 0, 'left', { at: 5 });
    // The mirror stands 5 half cubes from the first column: at 2.5, between columns 2 and 3.
    s.pairs.forEach((p) => { expect(p.to.x - 2.5).toBe(2.5 - p.from.x); expect(p.to.y).toBe(p.from.y); });
    expect([s.overlap, s.match, s.away]).toEqual([0, false, true]);
    expect(coach.mirrorFinding(s)).toBe('The reflection stands as far from the mirror as the shape does. It does not land on the shape, but the two together make a shape of 6 cubes that this mirror does match.');
    expect(coach.mirrorSheet(s.pairs.flatMap((p) => [p.from, p.to]), 0, 'left').match).toBe(true);
  });
  it('turns clockwise, as the arrow on the drawing does', () => {
    // An L seen from the front: the short arm at the bottom right ends at the bottom left.
    const s = coach.mirrorSheet(flat(['X..', 'X..', 'XXX']), 0, 'wheel', { quarter: true });
    expect(s.pairs.map((p) => p.to).map(key).sort()).toEqual(flat(['XXX', 'X..', 'X..']).map(key).sort());
    const above = coach.mirrorSheet(floor(['X..', 'X..', 'XXX']), 0, 'spin', { quarter: true });
    expect(above.pairs.map((p) => p.to).map(key).sort()).toEqual(floor(['XXX', 'X..', 'X..']).map(key).sort());
  });
  it('keeps the mirror within reach and says where it stands', () => {
    const at = (move, n) => coach.mirrorPlace(coach.mirrorSheet(box(3, 2, 2), 0, move, { at: n }));
    expect([at('left', 2), at('left', 3), at('left', 0), at('left', 7), at('left', 99)]).toEqual(['in the middle', '½ cube right of the middle', '1 cube left of the middle', '2½ cubes right of the middle', '6½ cubes right of the middle']);
    expect([at('up', 2), at('up', 0), at('near', 2), at('near', 0)]).toEqual(['½ cube above the middle', '½ cube below the middle', '½ cube in front of the middle', '½ cube behind the middle']);
  });
  it('explains each result in words that fit it', () => {
    const say = (cells, move, opts) => coach.mirrorFinding(coach.mirrorSheet(cells, 0, move, opts));
    expect(say(box(3, 1, 1), 'left')).toBe('It matches. Each cube has a partner the same distance away on the other side of the mirror, and the 1 cube on the mirror stays in place.');
    expect(say(box(4, 1, 1), 'left')).toBe('It matches. Each cube has a partner the same distance away on the other side of the mirror.');
    expect(say(box(4, 1, 1), 'up')).toBe('It matches. The mirror cuts every cube in half, so each cube is its own partner.');
    expect(say(flat(['X.', 'XX']), 'left')).toBe('It does not match. 1 cube has no partner. A cross marks it, and an empty outline shows where its partner is missing.');
    expect(say(flat(['X..', 'XXX']), 'left')).toMatch(/^It does not match\. 1 cube /);
    expect(say(flat(['X...', 'XX..', 'XXXX']), 'left')).toMatch(/^It does not match\. 3 cubes have no partner\. Crosses mark them/);
    expect(say(box(3, 1, 1), 'left', { at: 3 })).toBe('It does not match. The mirror is not in the middle, so the reflection sticks out on one side.');
    expect(say(box(3, 3, 1), 'wheel', { quarter: true })).toBe('It lands exactly on itself after a quarter turn, so it matches 4 times in one full turn.');
    expect(say(box(3, 2, 1), 'wheel')).toBe('It lands exactly on itself after a half turn, so it matches at least 2 times in one full turn.');
    expect(say(box(3, 2, 1), 'wheel', { quarter: true })).toBe('It does not match. It started 3 wide and 2 tall. A quarter turn makes it 2 wide and 3 tall.');
    expect(say(box(3, 1, 2), 'spin', { quarter: true })).toBe('It does not match. It started 3 wide and 2 deep. A quarter turn makes it 2 wide and 3 deep.');
    expect(say(flat(['X.', 'XX']), 'wheel')).toBe('It does not match. 1 cube lands in empty space, where the empty outline is. A cross marks each cube that nothing lands on.');
  });
  it('marks the lonely cubes and the empty places on the drawing, and only once the result is shown', () => {
    const s = coach.mirrorSheet(flat(['X..', 'XXX']), 0, 'left'), shown = coach.mirrorDrawing(s, true), before = coach.mirrorDrawing(s, false);
    expect(shown.squares.filter((q) => q.alone).map((q) => [q.c, q.r])).toEqual([[0, 0]]);
    expect(shown.gaps).toEqual([{ c: 2, r: 0 }]);
    expect([before.gaps, before.line]).toEqual([[], [1.5, 0, 1.5, 1]]);
    expect(coach.mirrorMarks(s)).toBe('Cubes without a partner, columns counted from the left: column 1, level 2.');
    // A reflection beside the shape is not a mistake: it gets no crosses.
    expect(coach.mirrorDrawing(coach.mirrorSheet(flat(['X..', 'XXX']), 0, 'left', { at: 5 }), true).squares.some((q) => q.alone)).toBe(false);
  });
  it('declines part blocks and empty input', () => {
    expect(coach.mirrorSheet([{ x: 0, y: 1, z: 0, shape: 'halfB' }], 0, 'left')).toBeNull();
    expect([coach.mirrorSheet([], 0, 'left'), coach.symmetryFacts([])]).toEqual([null, null]);
  });
  it('finds the upright mirrors of a build however it was put down, corner to corner included', () => {
    const facts = (rows) => { const f = coach.symmetryFacts(floor(rows)); return [f.x, f.z, f.corner, f.halfTop, f.quarterTop, f.upright]; };
    expect(facts(['XX.', '.XX'])).toEqual([false, false, false, true, false, false]);
    expect(facts(['X.', 'XX'])).toEqual([false, false, true, false, false, true]);
    expect(facts(['.X', 'XX'])).toEqual([false, false, true, false, false, true]);
    expect(facts(['XXX', '.X.'])).toEqual([true, false, false, false, false, true]);
    expect(facts(['.X.', 'XXX', '.X.'])).toEqual([true, true, true, true, true, true]);
    expect(coach.symmetryFacts(box(2, 3, 4)).flips).toBe(3);
  });
});

describe('Mirror Meadow', () => {
  const seeds = { butterfly: [3, 5, 24], A: [20, 5, 24], F: [24, 5, 24], H: [28, 5, 24], S: [32, 5, 24], duck: [-3, 3, 12], gem: [21, 1, 11], chipped: [28, 1, 11], half: [13, 4, 2] };
  const L = () => lessons.mirrorMeadow, shape = (name) => flood(L(), seeds[name]), test = (name, move, opts) => coach.mirrorSheet(shape(name), 0, move, opts).match;
  const step = (name, i) => { const q = L().npcs.find((n) => n.name === name).question; return i ? q.followUp[i - 1] : q; }, keyed = (name, i) => { const q = step(name, i); return q.choices[q.correct]; };
  it('shows what each guide says it shows', () => {
    expect([test('butterfly', 'left'), test('butterfly', 'up')]).toEqual([true, false]);
    const wide = (y) => shape('butterfly').filter((c) => c.y === y).map((c) => c.x), top = wide(5), bottom = wide(1);
    expect(Math.max(...top) - Math.min(...top)).toBeGreaterThan(Math.max(...bottom) - Math.min(...bottom));
    const letters = Object.fromEntries(['A', 'F', 'H', 'S'].map((n) => [n, [test(n, 'left'), test(n, 'up'), test(n, 'wheel')]]));
    expect(letters).toEqual({ A: [true, false, false], F: [false, false, false], H: [true, true, true], S: [false, false, true] });
    expect(['left', 'up', 'near'].map((m) => test('gem', m))).toEqual([true, true, true]);
    expect(['left', 'up', 'near'].map((m) => test('chipped', m))).toEqual([false, false, false]);
  });
  it('keeps every shape in one piece and apart from its neighbours', () => {
    expect(Object.keys(seeds).map((n) => [n, shape(n).length, [...new Set(shape(n).map((c) => c.type))].join()])).toEqual([
      ['butterfly', 25, 'copper'], ['A', 12, 'brick'], ['F', 8, 'obsidian'], ['H', 11, 'emerald'], ['S', 11, 'diamond'], ['duck', 13, 'gold'], ['gem', 24, 'amethyst'], ['chipped', 23, 'amethyst'], ['half', 9, 'wool']]);
  });
  it('puts the duck’s reflection where the guide’s answers say', () => {
    const duck = shape('duck'), beak = Math.max(...duck.map((c) => c.x)), line = L().structures.find((s) => s.block === 'snow').x1, left = Math.min(...duck.map((c) => c.x));
    const s = coach.mirrorSheet(duck, 0, 'left', { at: 2 * (line - left) }), near = Math.min(...s.pairs.map((p) => p.to.x)) ;
    expect(s.at, 'the slider reaches the white line').toBe(2 * (line - left));
    expect([line - beak - 1, near - line - 1, near - beak - 1]).toEqual([3, 3, 7]);
    expect([keyed('Duck Watcher', 0), keyed('Duck Watcher', 1)]).toEqual(['3 squares', '7 squares']);
  });
  it('needs exactly as many more cuts as the gem cutter says', () => {
    // Every corner that a flip can reach from the missing one, less the one already gone.
    const reach = new Set(['23,4,12']), gem = shape('gem'), lo = { x: 21, y: 1, z: 11 }, hi = { x: 23, y: 4, z: 12 };
    for (let grew = true; grew;) { grew = false; [...reach].forEach((k) => { const [x, y, z] = k.split(',').map(Number); [[lo.x + hi.x - x, y, z], [x, lo.y + hi.y - y, z], [x, y, lo.z + hi.z - z]].forEach((p) => { if (!reach.has(p.join())) { reach.add(p.join()); grew = true; } }); }); }
    expect(keyed('Gem Cutter', 2)).toBe(reach.size - 1 + ' cubes');
    const cut = gem.filter((c) => !reach.has(key(c)));
    expect(['left', 'up', 'near'].map((m) => coach.mirrorSheet(cut, 0, m).match)).toEqual([true, true, true]);
  });
  it('asks for the moth’s other half on a clear floor that touches the line', () => {
    const plan = L().mirrorPlan, want = plan.half.map(([x, y, z]) => ({ x: 2 * plan.line - 1 - x, y, z })), pad = L().structures.find((s) => s.id === 'build-pad'), built = new Set(shape('half').map(key));
    expect(plan.half.map((c) => c.join()).sort()).toEqual([...built].sort());
    expect(want.every((c) => c.x >= pad.x1 && c.x <= pad.x2 && c.z >= pad.z1 && c.z <= pad.z2)).toBe(true);
    expect(pad.x1).toBe(plan.line);
    expect(L().structures.filter((s) => s.y2 > 0 && s.x2 >= pad.x1 && s.x1 <= pad.x2 && s.z2 >= pad.z1 && s.z1 <= pad.z2)).toEqual([]);
    expect(coach.mirrorSheet([...shape('half'), ...want], 0, 'left').match).toBe(true);
    // Each new cube can be placed against a cube or the floor that is already there.
    const placed = new Set(built); let left = want.slice();
    for (let grew = true; grew && left.length;) { const next = left.filter((c) => c.y === 1 || DIRS.some((d) => placed.has([c.x + d[0], c.y + d[1], c.z + d[2]].join()))); grew = next.length > 0; next.forEach((c) => placed.add(key(c))); left = left.filter((c) => !placed.has(key(c))); }
    expect(left).toEqual([]);
  });
  it('counts the half build toward its goal, and gives both mirror goals their evidence', () => {
    const plan = L().mirrorPlan, [tested, , , , , mend] = L().objectiveEvidence, want = plan.half.map(([x, y, z]) => ({ x: 2 * plan.line - 1 - x, y, z }));
    const status = (blocks) => coach.objectiveStatus(mend, { mirrorPlan: plan, builds: coach.studentBuilds(blocks, true) });
    expect(coach.objectiveStatus(tested, { mirrors: ['copper'] })).toEqual({ done: false, evidence: 'Letter S still to test with Mirror (J)' });
    expect(coach.objectiveStatus(tested, { mirrors: ['diamond', 'copper'] }).done).toBe(true);
    expect(status([])).toEqual({ done: false, evidence: 'Build the other half from unit cubes, then use Mirror (J) on it' });
    expect(status(want.slice(0, 4))).toEqual({ done: false, evidence: '4 of 9 cubes in place' });
    expect(status([...want, { x: 19, y: 1, z: 2 }])).toEqual({ done: false, evidence: '9 of 9 cubes in place, and 1 in the wrong place' });
    expect(status(want.map((c, i) => (i ? c : { ...c, shape: 'halfB' })))).toEqual({ done: false, evidence: 'Use whole unit cubes, not part blocks' });
    // A tower built somewhere else in the meadow does not spoil the moth.
    expect(status([...want, { x: 30, y: 1, z: 34 }, { x: 30, y: 2, z: 34 }])).toEqual({ done: true, evidence: 'Both halves match' });
  });
  it('does not give an answer away before it is asked for', () => {
    const early = L().npcs.map((n) => n.dialogue).concat(L().objectives, L().description).join(' | ');
    expect(early).not.toMatch(/\b(7|18|24|23)\b|three flips|H matches|S matches|seven|eighteen/);
  });
});

describe('the mirror engine', () => {
  // The real engine code, run on a small world with real three.js objects.
  function world(cells, lesson, student) {
    const slab = SOURCE.slice(SOURCE.indexOf('        engine._mirror = null;\n        engine.clearMirror'), SOURCE.indexOf('        // The order pinned to a board,'));
    const pureCode = SOURCE.slice(SOURCE.indexOf('  // ── Front, right and top views ──'), SOURCE.indexOf('  // ── End of mirror ──'));
    const blocks = {}, said = [], state = {}, logged = [], geometry = new THREE.BoxGeometry(1, 1, 1), material = new THREE.MeshBasicMaterial();
    const add = (c, layer) => { const m = new THREE.Mesh(geometry, material); m.position.set(c.x + 0.5, c.y + 0.5, c.z + 0.5); m.userData = { gridPos: { x: c.x, y: c.y, z: c.z }, blockType: c.type || 'stone', _measurementLayer: layer || 'lesson', shape: 'cube' }; blocks[key(c)] = m; return m; };
    cells.forEach((c) => add(c, 'lesson')); (student || []).forEach((c) => add(c, 'student'));
    let list = Object.values(blocks);
    const chime = vi.fn(), engine = { blocks, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), _currentLesson: lesson || {}, getBlocksArr: () => list, clearViews: vi.fn(), clearSlice: vi.fn(), clearLayerFocus: vi.fn(), clearDimensionAnnotations: vi.fn(), logEvent: (t, d) => logged.push([t, d]),
      measureStructure: (x, y, z) => { const start = blocks[[x, y, z].join()]; if (!start) return null; const seen = new Set([[x, y, z].join()]), todo = [{ x, y, z }], out = []; while (todo.length) { const c = todo.pop(); out.push({ x: c.x, y: c.y, z: c.z }); DIRS.forEach((d) => { const n = { x: c.x + d[0], y: c.y + d[1], z: c.z + d[2] }, m = blocks[key(n)]; if (m && m.userData._measurementLayer === start.userData._measurementLayer && !seen.has(key(n))) { seen.add(key(n)); todo.push(n); } }); } return { blocks: out, isComplete: true, hasFractions: out.some((c) => blocks[key(c)].userData.shape !== 'cube') }; } };
    engine.look = (x, z) => { engine.camera.lookAt(x, 0, z); engine.camera.updateMatrixWorld(true); };
    engine.look(0, -1);
    engine.aim = (c) => { engine.blockUnderCrosshair = () => (c && blocks[key(c)] ? { object: blocks[key(c)] } : null); };
    const ink = { getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }), setAttribute() {} };
    new Function('window', 'document', '__alloT', 'engine', 'upd', 'announceToSR', 'sayAboutViews', 'sfxMeasure', 'sfxComplete', 'measurementLayerFor', 'geometryMeasurementTargetKey', 'geometryGuideContrast', pureCode + slab)(
      { THREE }, { createElement: () => Object.assign({}, ink) }, () => {}, engine, (k, v) => Object.assign(state, typeof k === 'string' ? { [k]: v } : k), (t) => said.push(t), (t) => said.push(t), () => {}, chime, (u) => u._measurementLayer, (m) => m.blocks.map(key).sort().join('|'), () => false);
    return { engine, blocks, state, said, logged, chime, change: (fn) => { fn(add, blocks); list = Object.values(blocks); } };
  }
  const settle = (engine) => { for (let i = 0; i < 40; i++) engine.stepMirror(0.1); };
  // Where a set of drawn cubes really stands in the world, to a whole cell.
  const spots = (holder) => { const out = []; holder.updateWorldMatrix(true, true); holder.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { const m = new THREE.Matrix4(); o.getMatrixAt(i, m); const p = new THREE.Vector3().setFromMatrixPosition(m.premultiply(o.matrixWorld)); out.push([p.x - 0.5, p.y - 0.5, p.z - 0.5].map((n) => Math.round(n * 1000) / 1000 + 0).join()); } }); return out.sort(); };

  it('starts the copy on the shape, and lands it where the sums say, from every side', () => {
    const cells = randomSolid(5).map((c) => ({ ...c, x: c.x + 4, z: c.z + 9 })), all = new Set(cells.map(key));
    [[0, -1], [0, 1], [1, 0], [-1, 0]].forEach(([dx, dz]) => ['left', 'up', 'near', 'wheel', 'spin'].forEach((move) => {
      const w = world(cells); w.engine.look(dx, dz); w.engine.aim(cells[0]); w.engine.useMirrorTool(); if (move !== 'left') w.engine.setMirror({ move });
      let s = w.engine._mirror; const name = [dx, dz, move].join(' ');
      expect(spots(s.mover), name).toEqual(cells.map(key).sort());
      w.engine.setMirror({ guess: true }); expect(s.state).toBe('moving'); settle(w.engine); s = w.engine._mirror;
      expect([s.state, w.state.mirrorView.state], name).toEqual(['shown', 'shown']);
      // The moved copy ends exactly where the glowing cubes and the empty outlines are drawn.
      const landed = [...spots(s.paired), ...spots(s.gaps)].sort();
      expect(spots(s.mover), name).toEqual(landed);
      expect(spots(s.paired).every((k) => all.has(k)), name).toBe(true);
      expect(spots(s.gaps).some((k) => all.has(k)), name).toBe(false);
      expect(spots(s.crosses).length, name).toBe(spots(s.gaps).length);
      w.engine.clearMirror(); expect(w.engine.scene.children).toHaveLength(0); expect(w.state.mirrorView).toBeNull();
    }));
  });
  it('stands the mirror in the plane that the copy goes through', () => {
    [['left', 'x'], ['up', 'y'], ['near', 'z']].forEach(([move, axis]) => [undefined, -1, 4].forEach((at) => {
      const w = world(box(3, 2, 4)); w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useMirrorTool(); w.engine.setMirror({ move }); if (at != null) w.engine.setMirror({ at });
      const s = w.engine._mirror, p = s.sheet.pairs[0], lo = { x: 0, y: 1, z: 0 };
      expect(s.guide.position[axis], move + at).toBeCloseTo((p.from[axis] + p.to[axis]) / 2 - s.sheet.min[axis] + lo[axis] + 0.5);
      expect(s.pivot[axis]).toBeCloseTo(s.guide.position[axis]);
    }));
  });
  it('keeps the result back until the student predicts or asks', () => {
    const w = world(flat(['X.', 'XX'])); w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useMirrorTool();
    let s = w.engine._mirror;
    expect([s.state, s.mover.visible, s.paired.visible, s.gaps.visible, s.crosses.visible]).toEqual(['ask', false, false, false, false]);
    expect(w.logged).toEqual([]); expect(w.said.join(' ')).not.toMatch(/partner|matches\./);
    w.engine.setMirror({ guess: true }); settle(w.engine); s = w.engine._mirror;
    expect([s.paired.visible, s.gaps.visible, s.crosses.visible, s.mover.visible]).toEqual([true, true, true, false]);
    expect(w.said.pop()).toMatch(/^A surprise! It does not match\. 1 cube has no partner/);
    expect(w.logged).toEqual([['mirror', { material: 'stone', move: 'left', quarter: false, match: false, predicted: true, student: false }]]);
    expect([s.tested, w.chime.mock.calls.length]).toEqual([{ left: false }, 0]);
  });
  it('goes on with J alone: open, see, next', () => {
    const w = world(box(2, 2, 1)); w.engine.aim({ x: 0, y: 1, z: 0 }); const seen = [];
    for (let i = 0; i < 11; i++) { w.engine.useMirrorTool(); settle(w.engine); seen.push(w.engine._mirror.sheet.move + ' ' + w.engine._mirror.state); if (i === 5) w.engine.aim(null); }
    expect(seen).toEqual(['left ask', 'left shown', 'up ask', 'up shown', 'near ask', 'near shown', 'wheel ask', 'wheel shown', 'spin ask', 'spin shown', 'left ask']);
    expect(w.engine._mirror.tested).toEqual({ left: true, up: true, near: true, wheel: true, spin: true });
  });
  it('remembers only tests made in the middle, and forgets them when the shape changes', () => {
    const w = world([], {}, box(2, 1, 1)); w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useMirrorTool();
    w.engine.setMirror({ at: 3 }); w.engine.setMirror({ show: true }); settle(w.engine); expect(w.engine._mirror.tested).toEqual({});
    w.engine.setMirror({ at: 1 }); w.engine.setMirror({ show: true }); settle(w.engine); expect(w.engine._mirror.tested).toEqual({ left: true });
    w.change((add) => add({ x: 1, y: 2, z: 0 }, 'student')); w.engine.stepMirror(0.016);
    expect([w.engine._mirror.sheet.cubes, w.engine._mirror.state, w.engine._mirror.tested]).toEqual([3, 'shown', { left: false }]);
    w.change((_add, blocks) => Object.keys(blocks).forEach((k) => delete blocks[k])); w.engine.stepMirror(0.016);
    expect([w.engine._mirror, w.state.mirrorView]).toEqual([null, null]);
  });
  it('lands at once when motion is reduced', () => {
    const w = world(box(2, 2, 1)); w.engine._rmHover = true; w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useMirrorTool(); w.engine.setMirror({ guess: true });
    expect([w.engine._mirror.state, w.engine._mirror.mover.visible]).toEqual(['shown', false]);
    expect(w.said.pop()).toMatch(/^You predicted it\. It matches\./);
  });
  it('joins the lesson’s half to the student’s, from the front or the back, and chimes once when they match', () => {
    const plan = lessons.mirrorMeadow.mirrorPlan, half = plan.half.map(([x, y, z]) => ({ x, y, z })), want = half.map((c) => ({ x: 2 * plan.line - 1 - c.x, y: c.y, z: c.z }));
    [[0, -1], [0, 1], [1, 0]].forEach(([dx, dz]) => {
      const w = world(half, { mirrorPlan: plan }, want.slice(0, 3)); w.engine.look(dx, dz); w.engine.aim(want[0]); w.engine.useMirrorTool();
      const name = dx + ' ' + dz; let s = w.engine._mirror;
      expect([s.plan.placed, s.plan.total, s.plan.met], name).toEqual([3, 9, false]);
      w.engine.setMirror({ show: true }); settle(w.engine); s = w.engine._mirror;
      expect([s.gaps.visible, s.crosses.visible], name + ': no marks until they are asked for').toEqual([false, false]);
      w.engine.setMirror({ hint: true });
      expect(s.gaps.visible).toBe(true);
      expect(spots(s.gaps), name).toEqual(want.slice(3).map(key).sort());
      w.change((add) => want.slice(3).forEach((c) => add(c, 'student'))); w.engine.stepMirror(0.016);
      expect([w.engine._mirror.plan.met, w.engine._mirror.sheet.match, w.chime.mock.calls.length], name).toEqual([true, true, 1]);
      expect(w.said).toContain('The two halves match. Every cube has its partner.');
    });
  });
  it('lets go of a shape the student has walked away from', () => {
    const w = world(box(2, 2, 1)); w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useMirrorTool(); w.engine.aim(null);
    w.engine.camera.position.set(0, 2, 12); w.engine.useMirrorTool(); expect(w.engine._mirror.state, 'near by, J goes on').toBe('moving');
    w.engine.camera.position.set(0, 2, 20); expect(w.engine.useMirrorTool()).toBeNull(); expect(w.engine._mirror).toBeNull(); expect(w.said.pop()).toMatch(/^Aim at a structure/);
  });
  it('explains itself when there is nothing it can test', () => {
    const w = world(box(1, 1, 1)); w.engine.aim(null); w.engine.useMirrorTool(); expect(w.said.pop()).toBe('Aim at a structure, then use Mirror (J) to flip it or turn it.');
    w.blocks['0,1,0'].userData.shape = 'halfB'; w.engine.aim({ x: 0, y: 1, z: 0 }); expect(w.engine.useMirrorTool()).toBeNull(); expect(w.said.pop()).toMatch(/half or wedge blocks/);
  });
  it('is put away by a new world, a measurement, Views, Slice and closing the tool', () => {
    const body = (from, to) => SOURCE.slice(SOURCE.indexOf(from), SOURCE.indexOf(to, SOURCE.indexOf(from)));
    expect(body('engine.clearWorld = function() {', 'engine.blocks = {};')).toContain('engine.clearMirror()');
    expect(body('engine.performMeasurement = function(inputMode) {', 'sfxMeasure();')).toContain('engine.clearMirror()');
    expect(body('function openViews(seed, facing, live) {', 'return sheet;')).toContain('engine.clearMirror()');
    expect(body('function openSlice(seed, way, facing, keep) {', 'return s;')).toContain('engine.clearMirror()');
    expect(body('function openMirror(seed, facing, keep) {', 'return s;')).toMatch(/engine\.clearViews\(\)[\s\S]*engine\.clearSlice\(\)/);
    expect(SOURCE.slice(SOURCE.indexOf('_dispGeo(engine._netHelpers)'))).toContain('engine.clearMirror(true)');
    expect(SOURCE).toMatch(/case 'KeyJ':[^\n]*\n\s*engine\.useMirrorTool\(\);/);
    expect(SOURCE).toMatch(/engine\.stepMirror\(dt\)/);
    // Every measuring tool on the bar is in the keyboard help too.
    const tools = SOURCE.slice(SOURCE.indexOf('MEASURING_TOOLS = ['), SOURCE.indexOf('];', SOURCE.indexOf('MEASURING_TOOLS = ['))), keys = [...tools.matchAll(/key: '([A-Z])'/g)].map((m) => m[1]);
    expect(keys).toContain('J'); keys.forEach((k) => expect(SOURCE, k + ' in the help').toMatch(new RegExp("fontWeight: \\d00 } }, '" + k + "'\\), '")));
  });
});

describe('the Mirror card', () => {
  let root;
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  function mount(lessonKey, extraEngine, state) {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } });
    const eng = Object.assign({ clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') },
      camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} },
      blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [], clearMirror: vi.fn(), setMirror: vi.fn() }, extraEngine);
    window[ENGINE_KEY] = eng;
    const toolData = { _threeLoaded: true, geometryWorld: Object.assign({ worldActive: true, activeLesson: lessonKey, _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false }, state) };
    const host = document.createElement('div'); document.body.appendChild(host);
    const view = () => cfg.render(makeCtx({ toolData })), App = () => view();
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(App)));
    return { host, eng, card: () => host.querySelector('.gw-mirror-card'), draw: (change) => { Object.assign(toolData.geometryWorld, change); React.act(() => root.render(React.createElement(App))); } };
  }
  const mirror = (cells, move, opts, extra) => Object.assign({ id: 'mirror-1', sheet: coach.mirrorSheet(cells, 0, move, opts), tested: {}, plan: null }, extra);
  const view = (state, more) => ({ mirrorView: Object.assign({ id: 'mirror-1', state, guess: null, hint: false, quarter: false }, more) });
  const click = (el) => React.act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));

  it('asks first, then says what happened and marks the button', () => {
    const cells = flat(['X..', 'XXX']), m = mount('volumeExplorer', { _mirror: mirror(cells, 'left') }, view('ask'));
    expect(m.card().getAttribute('aria-label')).toBe('Mirror');
    expect(m.card().querySelector('.gw-mirror-found').textContent).toBe('');
    expect(m.card().querySelector('.gw-mirror-gap')).toBeNull();
    expect(m.card().querySelector('svg').getAttribute('aria-label')).toBe('Flip left to right. Seen from the front: 4 cubes, mirror in the middle.');
    const yes = m.card().querySelector('[data-gw-mirror="yes"]'); yes.focus(); click(yes); expect(m.eng.setMirror).toHaveBeenLastCalledWith({ guess: true });
    m.eng._mirror.tested = { left: false }; m.draw(view('shown', { guess: true }));
    expect(m.card().querySelector('.gw-mirror-found').textContent).toMatch(/^A surprise! It does not match\. 1 cube/);
    expect(m.card().querySelector('[data-move="left"]').getAttribute('aria-label')).toBe('Flip left to right, does not match');
    expect(m.card().querySelector('[data-move="left"]').textContent).toBe('Left to right ✕');
    expect(document.activeElement, 'focus moves to the button that replaced the answers').toBe(m.card().querySelector('[data-gw-mirror="again"]'));
    expect(m.card().querySelector('.gw-mirror-gap').getAttribute('d')).toMatch(/^M2\.08 0\.08/);
    expect(m.card().querySelector('details p').textContent).toBe('Cubes without a partner, columns counted from the left: column 1, level 2.');
  });
  it('moves the mirror with a labelled slider, and swaps it for half and quarter turns', () => {
    const m = mount('volumeExplorer', { _mirror: mirror(box(3, 2, 1), 'left', { at: 3 }) }, view('ask')), slider = m.card().querySelector('#gw-mirror-at');
    expect([slider.min, slider.max, slider.value, slider.getAttribute('aria-valuetext')]).toEqual(['-11', '15', '3', '½ cube right of the middle']);
    expect(m.card().querySelector('label[for="gw-mirror-at"]').textContent).toBe('Mirror: ½ cube right of the middle');
    click(m.card().querySelector('[data-gw-mirror="middle"]')); expect(m.eng.setMirror).toHaveBeenLastCalledWith({ at: 2 });
    m.eng._mirror = mirror(box(3, 2, 1), 'wheel', { quarter: true }); m.draw(view('ask', { quarter: true }));
    expect(m.card().querySelector('#gw-mirror-at')).toBeNull();
    expect(m.card().querySelector('[data-gw-mirror="quarter"]').getAttribute('aria-pressed')).toBe('true');
    click(m.card().querySelector('[data-gw-mirror="half"]')); expect(m.eng.setMirror).toHaveBeenLastCalledWith({ quarter: false });
  });
  it('shows only the count for a half build until the student asks where', () => {
    const plan = lessons.mirrorMeadow.mirrorPlan, half = plan.half.map(([x, y, z]) => ({ x, y, z })), mine = [{ x: 16, y: 2, z: 2 }];
    const s = mirror([...half, ...mine], 'left', { at: 5 }, { plan: coach.mirrorPlanMatch(plan, mine) }); s.sheet.away = false;
    const m = mount('mirrorMeadow', { _mirror: s }, view('shown'));
    expect(m.card().querySelector('h3').textContent).toBe('Mend the moth');
    expect(m.card().querySelector('.gw-slice-order').textContent).toContain('1 of 9 cubes in place.');
    expect([m.card().querySelector('.gw-mirror-moves'), m.card().querySelector('.gw-mirror-gap'), m.card().querySelector('.gw-mirror-place')]).toEqual([null, null, null]);
    click(m.card().querySelector('[data-gw-mirror="hint"]')); expect(m.eng.setMirror).toHaveBeenLastCalledWith({ hint: true });
    m.draw(view('shown', { hint: true })); expect(m.card().querySelector('.gw-mirror-gap')).toBeTruthy();
  });
  it('closes from its own button', () => {
    const m = mount('volumeExplorer', { _mirror: mirror(box(2, 1, 1), 'left') }, view('ask'));
    click(m.card().querySelector('.gw-measure-close')); expect(m.eng.clearMirror).toHaveBeenCalled();
  });
  // These two goals read the student's blocks through the screen itself. The cake order never
  // ticked before, because the screen passed its builds on without their cubes.
  it.each([
    ['sliceBakery', 'Bake a cake whose slices match the order', () => [6, 4, 2].flatMap((n, y) => Array.from({ length: n }, (_, i) => ({ x: 15 + (i % 3), y: y + 1, z: 25 + Math.floor(i / 3) })))],
    ['mirrorMeadow', 'Build the missing half of the moth', () => { const p = lessons.mirrorMeadow.mirrorPlan; return p.half.map(([x, y, z]) => ({ x: 2 * p.line - 1 - x, y, z })); }]
  ])('ticks the building goal of %s on the Objectives panel once it is built', (lesson, goal, cells) => {
    const blocks = (list) => Object.fromEntries(list.map((c) => [key(c), { userData: { gridPos: c, shape: 'cube', _measurementLayer: 'student', blockType: 'stone' }, position: { x: c.x, y: c.y, z: c.z } }]));
    const done = (list) => { const m = mount(lesson, { blocks: blocks(list), sessionLog: [{ type: 'lesson_load', data: {} }] }, { objectivesOpen: true }); const row = [...m.host.querySelectorAll('#gw-objective-panel .gw-objective-item')].find((el) => el.textContent.includes(goal)); const html = row ? row.outerHTML : ''; React.act(() => root.unmount()); root = null; document.body.innerHTML = ''; return html; };
    const before = done(cells().slice(0, 2)), after = done(cells());
    expect(before, 'the goal is listed').not.toBe('');
    expect(after).not.toBe(before);
    expect(after).toMatch(/matches the order|Both halves match/);
  });
});
