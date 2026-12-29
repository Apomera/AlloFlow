// Geometry World: the Slice tool (K), the Slice Bakery lesson and its cake order.
//
// Slicing says volume is a stack of slices. Every number it shows is checked here against a
// separate count of the same cubes, and the lesson's claims against its own world.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, coach, lessons, pure;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(FILE, 'geometryWorld');
  coach = window.StemLab.geometryWorldAnswerCoaching;
  lessons = window.StemLab.geometryWorldWorksheets.presets();
}, 120000);

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], WAYS = ['front', 'right', 'top'];
const key = (c) => [c.x, c.y, c.z].join();
const box = (w, h, d) => { const out = []; for (let x = 0; x < w; x++) for (let y = 1; y <= h; y++) for (let z = 0; z < d; z++) out.push({ x, y, z }); return out; };
function randomSolid(seed) {
  let s = seed; const next = (n) => { s = (s * 48271) % 2147483647; return s % n; };
  const cells = [{ x: 0, y: 1, z: 0 }], set = new Set([key(cells[0])]);
  while (cells.length < 16) { const from = cells[next(cells.length)], d = DIRS[next(6)], c = { x: from.x + d[0], y: from.y + d[1], z: from.z + d[2] }; if (!set.has(key(c))) { set.add(key(c)); cells.push(c); } }
  return cells;
}
function flood(lesson, seed) {
  const cells = new Map();
  lesson.structures.forEach((s) => { if (s.y1 === 0 && s.y2 === 0) return; for (let x = s.x1; x <= s.x2; x++) for (let y = s.y1; y <= s.y2; y++) for (let z = s.z1; z <= s.z2; z++) cells.set([x, y, z].join(), { x, y, z, type: s.block }); });
  const seen = new Set([seed.join()]), todo = [cells.get(seed.join())], out = [];
  while (todo.length) { const c = todo.pop(); out.push(c); DIRS.forEach((d) => { const k = [c.x + d[0], c.y + d[1], c.z + d[2]].join(); if (cells.has(k) && !seen.has(k)) { seen.add(k); todo.push(cells.get(k)); } }); }
  return out;
}

describe('cutting a solid into slices', () => {
  it('puts every cube in exactly one slice, whichever way it is cut and whichever side is the front', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const cells = randomSolid(seed);
      [0, 1, 2, 3].forEach((facing) => WAYS.forEach((way) => {
        const s = coach.sliceSheet(cells, facing, way), axis = way === 'top' ? 'y' : (way === 'front') === (facing % 2 === 0) ? 'z' : 'x';
        const byPlane = {}; cells.forEach((c) => { byPlane[c[axis]] = (byPlane[c[axis]] || 0) + 1; });
        const planes = Object.keys(byPlane).map(Number).sort((a, b) => a - b).map((k) => byPlane[k]);
        expect([planes.join(), planes.slice().reverse().join()], seed + ' ' + facing + ' ' + way).toContain(s.areas.join());
        expect(s.volume).toBe(16); expect(s.count).toBe(s.slices.length);
        s.slices.forEach((slice, i) => expect(slice.depth.flat().filter((d) => d >= 0)).toHaveLength(s.areas[i]));
      }));
    }
  });
  it('starts with the slice nearest the student, the right-hand one, or the top one', () => {
    // Seen from the north (facing 2), near is low z and right is low x.
    const cells = [{ x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }, { x: 2, y: 1, z: 0 }, { x: 2, y: 1, z: 1 }, { x: 2, y: 2, z: 1 }];
    expect(coach.sliceSheet(cells, 2, 'front').areas).toEqual([3, 2]);
    expect(coach.sliceSheet(cells, 0, 'front').areas).toEqual([2, 3]);
    expect(coach.sliceSheet(cells, 2, 'right').areas).toEqual([1, 1, 3]);
    expect(coach.sliceSheet(cells, 2, 'top').areas).toEqual([1, 4]);
  });
  it('draws a slice the way Views draws that side of a solid one cube thick', () => {
    const flat = randomSolid(7).filter((c, i, all) => all.findIndex((o) => o.x === c.x && o.y === c.y) === i).map((c) => ({ ...c, z: 0 }));
    [0, 2].forEach((facing) => expect(coach.sliceSheet(flat, facing, 'front').slices[0].depth.map((r) => r.map((d) => d >= 0))).toEqual(coach.viewSheet(flat, facing).front.depth.map((r) => r.map((d) => d >= 0))));
  });
  it('tells matching slices from slices that only cover the same area, and from slices that change', () => {
    const lean = [0, 1, 2].flatMap((i) => box(2, 1, 2).map((c) => ({ x: c.x + i, y: i + 1, z: c.z })));
    const facts = (cells, way) => { const s = coach.sliceSheet(cells, 0, way); return [s.same, s.equal, coach.sliceFinding(s)]; };
    expect(facts(box(3, 2, 4), 'front')).toEqual([true, true, 'Every slice is the same, so one slice × the number of slices gives the volume: 6 × 4 = 24 cubic units.']);
    expect(facts(lean, 'top')).toEqual([false, true, 'The slices do not line up, yet each covers 4 squares. So the volume is still 4 × 3 = 12 cubic units.']);
    expect(facts([...box(3, 1, 3), { x: 1, y: 2, z: 1 }], 'top')).toEqual([false, false, 'The slices change, so no single slice gives the volume. Adding them all does: 1 + 9 = 10 cubic units.']);
    expect(facts(box(1, 1, 1), 'top')[2]).toBe('There is only one slice this way, so its 1 square and the volume match: 1 cubic unit.');
  });
  it('answers a wrong total with help that fits it, and never says the total', () => {
    const cake = coach.sliceSheet([...box(5, 1, 5), ...box(3, 1, 3).map((c) => ({ x: c.x + 1, y: 2, z: c.z + 1 })), { x: 2, y: 3, z: 2 }], 0, 'top');
    expect(cake.areas).toEqual([1, 9, 25]);
    const tries = { 3: /matched slice 1|how many slices/, 75: /full box/, 1: /one slice/, 30: /Too few/, 40: /Too many/, '': /Type the total/, abc: /Type the total/ };
    Object.entries(tries).forEach(([n, says]) => { const hint = coach.sliceHint(cake, n); expect(hint, n).toMatch(says); expect(hint).not.toContain('35'); });
  });
  it('declines part blocks and empty input', () => {
    expect(coach.sliceSheet([{ x: 0, y: 1, z: 0, shape: 'halfB' }], 0, 'top')).toBeNull();
    expect(coach.sliceSheet([], 0, 'front')).toBeNull();
  });
});

describe('a cake order', () => {
  const plan = { areas: [2, 4, 6] };
  const layer = (n, y, wide) => Array.from({ length: n }, (_, i) => ({ x: i % wide, y, z: Math.floor(i / wide) }));
  it('accepts any arrangement whose slices cover the areas asked for', () => {
    const blocky = [...layer(6, 1, 3), ...layer(4, 2, 2), ...layer(2, 3, 2)], long = [...layer(6, 1, 6), ...layer(4, 2, 4), ...layer(2, 3, 1)];
    expect([blocky, long].map((c) => coach.slicePlanMatch(plan, c).met)).toEqual([true, true]);
    expect(coach.slicePlanMatch(plan, [...layer(2, 1, 2), ...layer(4, 2, 2), ...layer(6, 3, 3)]).met, 'upside down').toBe(false);
  });
  it('lines a part-built cake up from the ground and says what each slice needs', () => {
    const m = coach.slicePlanMatch(plan, [...layer(6, 1, 3), ...layer(3, 2, 3)]);
    expect(m.met).toBe(false);
    expect(m.rows.map(coach.slicePlanRow)).toEqual(['Bottom slice: 6 squares, matches', 'Slice 2 up: 3 of 4 squares', 'Slice 3 up: 0 of 2 squares']);
    expect(coach.slicePlanRow(coach.slicePlanMatch({ areas: [1] }, box(1, 2, 1)).rows[1])).toBe('Slice 2 up: not in the order');
  });
  it('gives both slicing objectives their evidence', () => {
    const [cutRule, , , , , orderRule] = lessons.sliceBakery.objectiveEvidence, order = (blocks) => coach.objectiveStatus(orderRule, { slicePlan: plan, builds: coach.studentBuilds(blocks, true) });
    expect(coach.objectiveStatus(cutRule, { slices: ['sand'] })).toEqual({ done: false, evidence: 'Cheese still to cut with Slice (K)' });
    expect(coach.objectiveStatus(cutRule, { slices: ['gold', 'sand'] }).done).toBe(true);
    expect(order([])).toEqual({ done: false, evidence: 'Build it from unit cubes, then use Slice (K) on it' });
    expect(order(layer(6, 1, 3)).evidence).toBe('Closest build. Bottom slice: 6 squares, matches. Slice 2 up: 0 of 4 squares. Slice 3 up: 0 of 2 squares.');
    expect(order([...layer(6, 1, 3), ...layer(4, 2, 2), ...layer(2, 3, 2)])).toEqual({ done: true, evidence: 'Every slice of your build matches the order' });
  });
});

describe('Slice Bakery', () => {
  const shapes = { loaf: [4, 1, 5], cake: [14, 1, 5], straight: [6, 1, 16], leaning: [4, 1, 16], cheese: [14, 1, 15] };
  const cut = (name, way) => coach.sliceSheet(flood(lessons.sliceBakery, shapes[name]), 2, way);
  it('shows what each guide says it shows', () => {
    expect([cut('loaf', 'front').same, cut('loaf', 'front').areas]).toEqual([true, [10, 10, 10, 10, 10]]);
    expect([cut('cake', 'top').areas, cut('cake', 'front').areas]).toEqual([[1, 9, 25], [5, 8, 9, 8, 5]]);
    expect(cut('cake', 'top').volume).toBe(cut('cake', 'front').volume);
    expect(cut('leaning', 'top').areas).toEqual(cut('straight', 'top').areas);
    expect([cut('leaning', 'top').same, cut('leaning', 'top').equal]).toEqual([false, true]);
    expect(cut('cheese', 'front').areas).toEqual([16, 12, 12, 12, 16]);
  });
  it('hides the room in the cheese from every outside view', () => {
    const v = coach.viewSheet(flood(lessons.sliceBakery, shapes.cheese), 2);
    expect([v.front.squares, v.right.squares, v.top.squares]).toEqual([v.L * v.H, v.W * v.H, v.L * v.W]);
  });
  it('keeps every shape apart from its neighbours and leaves room to build in front of the board', () => {
    const L = lessons.sliceBakery, types = Object.values(shapes).map((s) => [...new Set(flood(L, s).map((c) => c.type))].join());
    expect(types).toEqual(['sand', 'marble', 'emerald', 'amethyst', 'gold']);
    const pad = L.structures.find((s) => s.id === 'build-pad'), b = L.slicePlan.board;
    expect((pad.x2 - pad.x1 + 1) * (pad.z2 - pad.z1 + 1)).toBeGreaterThan(Math.max(...L.slicePlan.areas) * 2);
    expect(L.structures.filter((s) => s.y2 > 0 && s.x1 <= Math.max(pad.x2, b.x + 2.6) && s.x2 + 1 >= Math.min(pad.x1, b.x - 2.6) && s.z1 <= b.z + 0.5 && s.z2 >= pad.z1)).toEqual([]);
    expect(b.z).toBeGreaterThan(pad.z2 + 1);
  });
  it('does not give an answer away before it is asked for', () => {
    const L = lessons.sliceBakery, early = L.npcs.map((n) => n.dialogue).concat(L.objectives, L.description).join(' | ');
    expect(early).not.toMatch(/\b(10 squares|50|35|68|80|20 cubes|12 cubes)\b|hold the same|empty room/);
  });
});

describe('the slicing engine', () => {
  // The real engine code, run on a small world with real three.js objects.
  function world(cells, lesson) {
    const slab = SOURCE.slice(SOURCE.indexOf('        engine._slice = null;\n        engine.clearSlice'), SOURCE.indexOf('        // The order pinned to a board,'));
    const pureCode = SOURCE.slice(SOURCE.indexOf('  // ── Front, right and top views ──'), SOURCE.indexOf('  // ── End of slices ──'));
    const blocks = {}, said = [], state = {}, logged = [], geometry = new THREE.BoxGeometry(1, 1, 1), material = new THREE.MeshBasicMaterial();
    const add = (c, layer) => { const m = new THREE.Mesh(geometry, material); m.position.set(c.x + 0.5, c.y + 0.5, c.z + 0.5); m.userData = { gridPos: { x: c.x, y: c.y, z: c.z }, blockType: c.type || 'stone', _measurementLayer: layer || 'lesson', shape: 'cube' }; blocks[key(c)] = m; return m; };
    cells.forEach((c) => add(c, lesson && lesson.slicePlan ? 'student' : 'lesson'));
    let list = Object.values(blocks);
    const engine = { blocks, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), _currentLesson: lesson || {}, getBlocksArr: () => list, clearViews: vi.fn(), clearLayerFocus: vi.fn(), clearDimensionAnnotations: vi.fn(), logEvent: (t, d) => logged.push([t, d]),
      measureStructure: (x, y, z) => { if (!blocks[[x, y, z].join()]) return null; const seen = new Set([[x, y, z].join()]), todo = [{ x, y, z }], out = []; while (todo.length) { const c = todo.pop(); out.push({ ...c, shape: blocks[key(c)].userData.shape }); DIRS.forEach((d) => { const n = { x: c.x + d[0], y: c.y + d[1], z: c.z + d[2] }; if (blocks[key(n)] && !seen.has(key(n))) { seen.add(key(n)); todo.push(n); } }); } return { blocks: out, isComplete: true, hasFractions: out.some((c) => c.shape !== 'cube') }; } };
    engine.camera.lookAt(0, 0, 1);
    engine.aim = (c) => { engine.blockUnderCrosshair = () => (c && blocks[key(c)] ? { object: blocks[key(c)] } : null); };
    const pane = (view, spec, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial()), name = new THREE.Mesh(new THREE.PlaneGeometry(w, 1), new THREE.MeshBasicMaterial()); m.add(name); m.userData.gwViewName = name; m.userData.label = spec.label + ' ' + view.squares; return m; };
    const noop = () => {};
    new Function('window', '__alloT', 'engine', 'upd', 'announceToSR', 'sayAboutViews', 'sfxMeasure', 'sfxComplete', 'viewPaneMesh', 'measurementLayerFor', 'geometryMeasurementTargetKey', 'geometryGuideContrast', pureCode + slab)(
      { THREE }, noop, engine, (k, v) => Object.assign(state, typeof k === 'string' ? { [k]: v } : k), (t) => said.push(t), (t) => said.push(t), noop, noop, pane, (u) => u._measurementLayer, (m) => m.blocks.map(key).sort().join('|'), () => false);
    return { engine, blocks, state, said, logged, change: (fn) => { fn(add, blocks); list = Object.values(blocks); } };
  }
  const settle = (engine) => { for (let i = 0; i < 40; i++) engine.stepSlice(0.1); };
  const shownAt = (s) => { const out = []; s.group.updateMatrixWorld(true); s.slabs.forEach((g, i) => { if (g.visible) g.children.forEach((m) => { const p = m.getWorldPosition(new THREE.Vector3()); out.push({ slab: i, x: Math.round(p.x - 0.5), y: Math.round(p.y - 0.5), z: Math.round(p.z - 0.5) }); }); }); return out; };

  it('draws the shape exactly where it stands, then takes away the slices in front of the cut', () => {
    const cells = randomSolid(3).map((c) => ({ ...c, x: c.x + 4, z: c.z + 9 }));
    [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]].forEach((look) => WAYS.forEach((way) => {
      const w = world(cells); w.engine.camera.lookAt(...look); w.engine.camera.updateMatrixWorld(true); w.engine.aim(cells[0]);
      w.engine.useSliceTool(); if (way !== 'front') w.engine.setSlice({ way });
      settle(w.engine);
      let s = w.engine._slice; const facing = s.sheet.facing;
      expect(shownAt(s).map(key).sort(), look + way).toEqual(cells.map(key).sort());
      expect(Object.values(w.blocks).every((m) => !m.visible)).toBe(true);
      const areas = coach.sliceSheet(cells, facing, way).areas;
      for (let at = 2; at <= areas.length; at++) { w.engine.setSlice({ at }); settle(w.engine); expect(shownAt(s).length).toBe(areas.slice(at - 1).reduce((a, b) => a + b, 0)); expect(s.pane.userData.label).toBe('Slice ' + at + ' of ' + areas.length + ': ' + areas[at - 1]); }
      // The slices taken away were the near ones: what is left never stands nearer than the cut.
      const near = way === 'top' ? (c) => c.y : (c) => { const d = new THREE.Vector3(...look), right = new THREE.Vector3(-look[2], 0, look[0]); return way === 'front' ? -(c.x * d.x + c.z * d.z) : c.x * right.x + c.z * right.z; };
      expect(Math.max(...shownAt(s).map(near))).toBe(Math.min(...cells.map(near)));
      w.engine.clearSlice();
      expect(Object.values(w.blocks).every((m) => m.visible)).toBe(true);
      expect(w.engine.scene.children).toHaveLength(0);
    }));
  });
  it('goes one slice deeper each time K is pressed, then starts again', () => {
    const w = world(box(2, 2, 3)); w.engine.aim({ x: 0, y: 1, z: 0 });
    const at = []; for (let i = 0; i < 4; i++) { w.engine.useSliceTool(); at.push(w.engine._slice.at); }
    w.engine.aim(null); w.engine.useSliceTool(); at.push(w.engine._slice.at);
    expect(at).toEqual([1, 2, 3, 1, 2]);
    expect(w.logged.filter((e) => e[0] === 'slice')).toHaveLength(1);
    expect(w.said[0]).toBe('Slice 1 of 3, front to back: 4 squares. Press K for the next slice.');
  });
  it('slices all the way through on its own, and stops at the end', () => {
    const w = world(box(1, 1, 4)); w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useSliceTool();
    w.engine.setSlice({ playing: true }); for (let i = 0; i < 80; i++) w.engine.stepSlice(0.1);
    expect([w.engine._slice.at, w.engine._slice.playing, w.state.sliceView.seen]).toEqual([4, false, 4]);
  });
  it('spreads the slices apart without changing their order, and brings them back', () => {
    const w = world(box(2, 3, 2)); w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useSliceTool(); w.engine.setSlice({ way: 'top' }); w.engine.setSlice({ at: 3 }); w.engine.setSlice({ spread: true }); settle(w.engine);
    const heights = w.engine._slice.slabs.map((g) => +g.position.y.toFixed(3));
    expect(heights[0]).toBeGreaterThan(heights[1]); expect(heights[2]).toBe(0);
    expect(w.engine._slice.slabs.every((g) => g.visible)).toBe(true);
    w.engine.setSlice({ spread: false }); settle(w.engine);
    expect(w.engine._slice.slabs.map((g) => g.visible)).toEqual([false, false, true]);
  });
  it('jumps straight to the cut when motion is reduced', () => {
    const w = world(box(2, 2, 3)); w.engine._rmHover = true; w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useSliceTool(); w.engine.setSlice({ at: 3 }); w.engine.stepSlice(0.016);
    expect([w.engine._slice.gone, w.engine._slice.fade]).toEqual([[1, 1, 0], 1]);
  });
  it('cuts a changed build again, reports the order, and closes when the build is gone', () => {
    const plan = { title: 'Cake order', areas: [1, 2] }, w = world([{ x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }], { slicePlan: plan });
    w.engine.aim({ x: 0, y: 1, z: 0 }); w.engine.useSliceTool();
    expect([w.engine._slice.sheet.way, w.engine._slice.plan.met]).toEqual(['top', false]);
    w.change((add) => add({ x: 0, y: 2, z: 0 }, 'student')); w.engine.stepSlice(0.016);
    expect([w.engine._slice.sheet.areas, w.engine._slice.plan.met]).toEqual([[1, 2], true]);
    expect(w.said).toContain('Your build matches the order, slice by slice.');
    w.change((_add, blocks) => Object.keys(blocks).forEach((k) => delete blocks[k])); w.engine.stepSlice(0.016);
    expect([w.engine._slice, w.state.sliceView]).toEqual([null, null]);
  });
  it('explains itself when there is nothing it can cut', () => {
    const w = world(box(1, 1, 1)); w.engine.aim(null); w.engine.useSliceTool(); expect(w.said.pop()).toBe('Aim at a structure, then use Slice (K) to cut it open.');
    w.blocks['0,1,0'].userData.shape = 'halfB'; w.engine.aim({ x: 0, y: 1, z: 0 }); expect(w.engine.useSliceTool()).toBeNull(); expect(w.said.pop()).toMatch(/half or wedge blocks/);
    expect(w.blocks['0,1,0'].visible).toBe(true);
  });
  it('is put away by a new world, a measurement, Views and closing the tool', () => {
    const body = (from, to) => SOURCE.slice(SOURCE.indexOf(from), SOURCE.indexOf(to, SOURCE.indexOf(from)));
    expect(body('engine.clearWorld = function() {', 'engine.blocks = {};')).toContain('engine.clearSlice()');
    expect(body('engine.performMeasurement = function(inputMode) {', 'sfxMeasure();')).toContain('engine.clearSlice()');
    expect(body('function openViews(seed, facing, live) {', 'return sheet;')).toContain('engine.clearSlice()');
    expect(SOURCE.slice(SOURCE.indexOf('_dispGeo(engine._netHelpers)'))).toContain('engine.clearSlice(true)');
    expect(SOURCE).toMatch(/case 'KeyK':[^\n]*\n\s*engine\.useSliceTool\(\);/);
  });
});

describe('the Slices card', () => {
  let root;
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  function mount(sheet, view, extra) {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } });
    const eng = { clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') },
      camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} },
      blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [],
      clock: { getElapsedTime: () => 0, getDelta: () => 0.016 }, logEvent() {}, sessionLog: [], geometryHomeLessons: [], setSlice: vi.fn(), clearSlice: vi.fn(), sliceSolved: vi.fn() };
    const seen = {}; for (let i = 1; i <= (extra && extra.seen || 1); i++) seen[i] = true;
    eng._slice = Object.assign({ id: 'slice-1', sheet, seen, plan: null }, extra && extra.slice); window[ENGINE_KEY] = eng;
    const host = document.body.appendChild(document.createElement('div'));
    const toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: 'sliceBakery', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, sliceView: Object.assign({ id: 'slice-1', at: 1, spread: false, playing: false }, view) } };
    const ctx = makeCtx({ toolData, update: (b, k, val) => { toolData[b] = { ...toolData[b], [k]: val }; }, updateMulti: (b, patch) => { toolData[b] = { ...toolData[b], ...patch }; } });
    root = ReactDOMClient.createRoot(host);
    React.act(() => root.render(React.createElement(() => cfg.render(ctx))));
    return { eng, card: () => host.querySelector('.gw-slice-card') };
  }
  const cake = () => coach.sliceSheet([...box(3, 1, 3), { x: 1, y: 2, z: 1 }], 2, 'top');
  const button = (card, text) => [...card().querySelectorAll('button')].find((b) => b.textContent === text);
  it('keeps the slices still to come hidden until they are cut', () => {
    const { card, eng } = mount(cake());
    expect([...card().querySelectorAll('.gw-slice-strip button')].map((b) => b.getAttribute('aria-label'))).toEqual(['Slice 1: 1 square', 'Slice 2: not cut yet'.replace(': ', ', ')]);
    expect(card().querySelector('.gw-slice-sum')).toBeNull(); expect(card().textContent).toContain('Cut 1 more slice, then add them all up.');
    expect(card().querySelector('.gw-slice-now').textContent).toBe('Slice 1 of 2: 1 square. It is 1 cube thick, so it holds 1 cube.');
    expect(card().querySelector('[data-way="top"]').getAttribute('aria-pressed')).toBe('true');
    expect(button(card, 'Back').disabled).toBe(true);
    React.act(() => button(card, 'Next slice').click()); React.act(() => button(card, 'Right to left').click()); React.act(() => button(card, 'Spread apart').click()); React.act(() => button(card, 'Slice it all').click());
    expect(eng.setSlice.mock.calls.map((c) => c[0])).toEqual([{ at: 2 }, { way: 'right' }, { spread: true }, { playing: true }]);
    React.act(() => card().querySelector('.gw-measure-close').click()); expect(eng.clearSlice).toHaveBeenCalled();
  });
  it('asks for the total, helps with a wrong one, and explains a right one', () => {
    const { card, eng } = mount(cake(), { at: 2 }, { seen: 2 }), type = (value) => React.act(() => { const i = card().querySelector('#gw-slice-total'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, value); i.dispatchEvent(new Event('input', { bubbles: true })); });
    const submit = () => React.act(() => card().querySelector('.gw-slice-sum').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(card().querySelector('.gw-slice-sum label').textContent).toBe('Add the slices: 1 + 9 ='); expect(card().textContent).not.toMatch(/= 10/);
    type('9'); submit(); expect(card().querySelector('.gw-slice-sum p').dataset.right).toBe('false'); expect(eng.sliceSolved).not.toHaveBeenCalled();
    type('10'); expect(card().querySelector('.gw-slice-sum p').textContent).toBe(''); submit();
    expect(card().querySelector('.gw-slice-sum p').textContent).toContain('1 + 9 = 10 cubic units'); expect(eng.sliceSolved).toHaveBeenCalledTimes(1);
  });
  it('scrolls the sum into view inside the card, leaving the page where it was', () => {
    const real = HTMLElement.prototype.getBoundingClientRect, page = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    HTMLElement.prototype.getBoundingClientRect = function () { return { ...real.call(this).toJSON?.(), top: 0, left: 0, right: 0, width: 0, height: 0, bottom: this.matches('.gw-slice-sum') ? 500 : this.matches('.gw-slice-card') ? 400 : 0 }; };
    try { expect(mount(cake(), { at: 2 }, { seen: 2 }).card().scrollTop).toBe(112); expect(page).not.toHaveBeenCalled(); }
    finally { HTMLElement.prototype.getBoundingClientRect = real; page.mockRestore(); }
  });
  it('compares a build with the order from the top slice down', () => {
    const plan = coach.slicePlanMatch({ areas: [2, 9] }, [...box(3, 1, 3), { x: 1, y: 2, z: 1 }]), { card } = mount(cake(), {}, { slice: { plan } });
    expect([...card().querySelectorAll('.gw-slice-order li')].map((n) => n.textContent)).toEqual(['• Slice 2 up: 1 of 2 squares', '✓ Bottom slice: 9 squares, matches']);
  });
  it('does not show slices left over from another world', () => {
    expect(mount(cake(), {}, { slice: { id: 'slice-9' } }).card()).toBeNull();
  });
});
