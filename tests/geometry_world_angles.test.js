// Geometry World: the Angle tool (V), "Make an angle" and the Stargazer Hill lesson.
//
// Sizes are worked out a second time here, and marks are checked where they are really drawn.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, angles, lesson, coach;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(FILE, 'geometryWorld');
  coach = window.StemLab.geometryWorldAnswerCoaching; angles = coach.angles;
  lesson = window.StemLab.geometryWorldWorksheets.presets().stargazerHill;
}, 120000);

const V = (x, y, z) => ({ x, y, z }), O = V(0, 0, 0), at = (p) => V(...p);
const byAtan = (p, q) => { const c = [p.y * q.z - p.z * q.y, p.z * q.x - p.x * q.z, p.x * q.y - p.y * q.x]; return Math.atan2(Math.hypot(...c), p.x * q.x + p.y * q.y + p.z * q.z) * 180 / Math.PI; };
const near = []; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -1; z <= 1; z++) if (x || y || z) near.push(V(x, y, z));

describe('measuring an angle', () => {
  it('agrees with a second way of working it out, and is never off on a right or straight angle', () => {
    [V(1, 0, 0), V(2, 1, 0), V(0, -3, 1), V(-1, 2, 1)].forEach((p) => near.forEach((q) => {
      const m = angles.measure(p, O, q), d = byAtan(p, q), dot = p.x * q.x + p.y * q.y + p.z * q.z;
      expect(Math.abs(m.degrees - d), JSON.stringify([p, q])).toBeLessThan(1e-5);
      expect(m.kind).toBe(d < 1e-5 ? 'none' : d > 180 - 1e-5 ? 'straight' : dot === 0 ? 'right' : dot > 0 ? 'acute' : 'obtuse');
    }));
  });
  it('depends on neither the length of the arms nor where the corner is', () => {
    expect(angles.measure(V(7, 5, 2), V(5, 5, 2), V(7, 7, 2)).degrees).toBeCloseTo(angles.measure(V(6, 0, 0), O, V(1, 1, 0)).degrees, 9);
  });
  it('has no measure when an end is the corner itself', () => expect([angles.measure(O, O, V(1, 0, 0)), angles.measure(V(1, 0, 0), O, O)]).toEqual([null, null]));
  it('says "about" only for sizes that are not whole, and never calls a near miss 90°', () => {
    const text = (p, q) => angles.text(angles.measure(p, O, q));
    expect(text(V(1, 0, 0), V(1, 1, 0))).toBe('45°'); expect(text(V(1, 1, 0), V(0, 1, 1))).toBe('60°'); expect(text(V(1, 0, 0), V(2, 1, 0))).toBe('about 27°');
    expect(text(V(1, 0, 0), V(-1, 200, 0))).toBe('a little more than 90°'); expect(text(V(1, 0, 0), V(1, 200, 0))).toBe('a little less than 90°'); expect(text(V(1, 0, 0), V(-300, 1, 0))).toBe('a little less than 180°');
  });
  it('answers a guess truthfully', () => {
    near.forEach((q) => { const m = angles.measure(V(1, 0, 0), O, q); if (m.kind === 'none') return; const right = m.kind === 'acute' ? 'less' : m.kind === 'right' ? 'equal' : 'more'; ['less', 'equal', 'more'].forEach((g) => expect(angles.finding(m, g).startsWith(g === right ? 'Good eye!' : 'Not quite.')).toBe(true)); });
    expect(angles.finding(angles.measure(V(1, 0, 0), O, V(0, 1, 0)))).toBe('The angle is 90°. It is a right angle, like the corner of a square.');
  });
});

describe('making an angle', () => {
  it('can always be done from a first arm along a floor or a wall, even a slanted one', () => {
    [V(1, 0, 0), V(0, 2, 0), V(2, 1, 0), V(3, 0, 1)].forEach((p) => { for (let t = 0; t < angles.tasks; t++) { const task = angles.task(t); expect(near.some((q) => { const m = angles.measure(p, O, q); return m.kind !== 'none' && angles.attempt(task, m).met; }), task.text + ' from ' + JSON.stringify(p)).toBe(true); } });
  });
  it('accepts exactly what it asks for, and points the right way after a miss', () => {
    const want = [(d) => d === 90, (d) => d === 45, (d) => d === 135, (d) => d < 45, (d) => d > 90 && d < 180 && d !== 135, (d) => d === 180], middle = [90, 45, 135, 20, 120, 180];
    for (let t = 0; t < angles.tasks; t++) near.forEach((q) => {
      const m = angles.measure(V(1, 0, 0), O, q), d = m.exact ? m.whole : m.degrees, r = angles.attempt(angles.task(t), m); if (m.kind === 'none') return;
      expect(r.met, angles.task(t).text + ' with ' + d).toBe(want[t](d));
      if (!r.met) expect(r.way, angles.task(t).text + ' with ' + d).toBe(t === 4 && d === 135 ? 'same' : d < middle[t] ? 'wider' : 'closer');
    });
    expect(angles.task(angles.tasks).id).toBe(angles.task(0).id);
  });
});

describe('the drawing on the card', () => {
  const eyes = [V(0, 1, 8), V(6, 2, 5), V(-7, 3, -4), V(2, 9, 6)];
  it('keeps the size of the angle from every place the student stands', () => {
    eyes.forEach((eye) => near.forEach((q) => { const p = V(2, 1, 0), m = angles.measure(p, O, q); if (m.kind === 'none') return; const [a, c] = angles.view(p, q, eye); expect(Math.abs(byAtan(V(...a, 0), V(...c, 0)) - m.degrees), JSON.stringify([eye, q])).toBeLessThan(1e-4); }));
  });
  it('is turned the way the student sees it: up stays up, and right stays right', () => {
    const [a, c] = angles.view(V(3, 0, 0), V(0, 2, 0), V(0, 1, 8)); expect([a[0] > 0, Math.abs(a[1]) < 1e-9, c[1] > 0]).toEqual([true, true, true]);
    const back = angles.view(V(3, 0, 0), V(0, 2, 0), V(0, 1, -8)); expect([back[0][0] < 0, back[1][1] > 0]).toEqual([true, true]);
    const floor = angles.view(V(3, 0, 0), V(0, 0, -2), V(0, 6, 8)); expect([floor[0][0] > 0, floor[1][1] > 0]).toEqual([true, true]);
  });
});

describe('Stargazer Hill', () => {
  // Above the ground, the world keeps the first block in a square (engine.fillBlocks), and so does this copy.
  const twice = [], wall = () => { const w = {}; lesson.structures.forEach((s) => { for (let x = s.x1; x <= s.x2; x++) for (let y = s.y1; y <= s.y2; y++) for (let z = s.z1; z <= s.z2; z++) { const k = [x, y, z].join(); if (y && w[k]) { twice.push(k); continue; } w[k] = s.block; } }); return w; };
  it('has a star block behind every light and at both ends of every line, all in the face of a dark wall', () => {
    const w = wall(), stars = lesson.starMap.stars.map((s) => s.slice(0, 3).join()); expect(twice, 'two blocks in one square').toEqual([]);
    lesson.starMap.stars.forEach((s) => { expect(['gold', 'emerald', 'diamond', 'amethyst']).toContain(w[s.slice(0, 3)]); expect(w[[s[0] + s[3], s[1], s[2] + s[4]]], 'something stands in front of a star').toBeUndefined(); });
    lesson.starMap.lines.forEach((l) => { expect(stars).toContain(l.slice(0, 3).join()); expect(stars).toContain(l.slice(3, 6).join()); });
  });
  it('waits for a green corner that really is tilted, and for a last star with more than one good place', () => {
    const [tilted, star] = lesson.angleSpots, w = wall(), c = tilted.corner, e = tilted.ends;
    expect(w[c]).toBe('emerald'); expect(angles.measure(at(e[0]), at(c), at(e[1])).kind).toBe('right'); e.forEach((p) => expect([p[1] - c[1], p[2] - c[2]].every(Boolean)).toBe(true));
    expect([w[star.corner], w[star.ends[0]]]).toEqual(['amethyst', 'gold']);
    const places = Object.keys(w).filter((k) => w[k] === 'obsidian' && k.endsWith(',0')).map((k) => at(k.split(',').map(Number))), good = places.filter((p) => { const m = angles.measure(at(star.ends[0]), at(star.corner), p), f = m && angles.spot(lesson.angleSpots, [at(star.ends[0]), at(star.corner), p], m); return f && f.met; });
    expect(good.length).toBeGreaterThan(1); good.forEach((p) => expect(byAtan(V(p.x - star.corner[0], p.y - star.corner[1], 0), V(star.ends[0][0] - star.corner[0], star.ends[0][1] - star.corner[1], 0))).toBeCloseTo(90, 9));
  });
  it('knows a special angle from either end, and says which point was new', () => {
    const s = lesson.angleSpots[1], end = at(s.ends[0]), corner = at(s.corner), free = V(13, 4, 0), m = angles.measure(end, corner, free);
    expect(angles.spot(lesson.angleSpots, [end, corner, free], m).free).toEqual(free); expect(angles.spot(lesson.angleSpots, [free, corner, end], m).free).toEqual(free);
    expect(angles.spot(lesson.angleSpots, [end, corner, V(13, 5, 0)], angles.measure(end, corner, V(13, 5, 0))).met).toBe(false); expect(angles.spot(lesson.angleSpots, [corner, end, free], m)).toBeNull();
  });
  it('starts at night, unless the student has chosen a time of day', () => {
    expect(lesson.sky).toBe('night');
    expect(SOURCE).toContain("applyEnvPreset(engine, d.envPreset || (ENV_PRESETS[lesson.sky] ? lesson.sky : 'day'));");
    expect(SOURCE).toContain("value: d.envPreset || (currentLesson && ENV_PRESETS[currentLesson.sky] ? currentLesson.sky : 'day'), onChange:");
  });
});

describe('the angle in the world', () => {
  // The real engine code, run on a small world with real three.js objects.
  function world(opts) {
    const o = opts || {}, cut = (a, b) => SOURCE.slice(SOURCE.indexOf(a), SOURCE.indexOf(b)), pure = cut('  // ── Points ──', '  // ── End of angles ──');
    const code = cut('        engine._angle = null;\n', '        engine.useNetTool = function() {') + cut('        engine._points = null;\n', '        // The order pinned to a board,');
    const said = [], state = {}, logged = [], chime = vi.fn(), blocks = {};
    const engine = { blocks, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), _currentLesson: o.lesson || {}, clearViews: vi.fn(), clearSlice: vi.fn(), clearMirror: vi.fn(), clearLayerFocus: vi.fn(), clearDimensionAnnotations: vi.fn(), logEvent: (t, d) => logged.push([t, d]) };
    engine.camera.position.set(6, 3, 12); engine.camera.updateMatrixWorld(true);
    let aimed = null; engine.blockUnderCrosshair = () => aimed;
    engine.aim = (p, n) => { aimed = p && { face: { normal: new THREE.Vector3(...(n || [0, 0, 1])) }, object: { userData: { gridPos: at(p) } } }; };
    const ink = { getContext: () => new Proxy({}, { get: (_t, k) => () => (k === 'createRadialGradient' ? { addColorStop() {} } : undefined), set: () => true }), setAttribute() {} };
    new Function('window', 'document', '__alloT', 'engine', 'upd', 'announceToSR', 'sayAboutViews', 'sfxMeasure', 'sfxComplete', 'measurementLayerFor', 'geometryGuideContrast', 'geometryWorldSrgbColor', 'geometryTouchWords', pure + code)(
      { THREE }, { createElement: () => Object.assign({}, ink) }, () => {}, engine, (k, v) => Object.assign(state, typeof k === 'string' ? { [k]: v } : k), (t) => said.push(t), (t) => said.push('! ' + t), () => {}, chime, () => 'lesson', () => !!o.contrast, (T, c) => new T.Color(c), (t) => t);
    const tap = (p, n) => { engine.aim(p, n); return engine.useAngleTool(); };
    return { engine, state, said, logged, chime, tap, angle: () => engine._angle, balls: () => { const g = engine._angle.group; g.updateWorldMatrix(true, true); return g.children.filter((m) => m.geometry && m.geometry.type === 'SphereGeometry').map((m) => m.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(3))); } };
  }
  const three = (w, a = [4, 0, 0], b = [0, 0, 0], c = [0, 3, 0], n) => { w.tap(a, n); w.tap(b, n); return w.tap(c, n); };

  it('takes an end, the corner and the other end, and keeps the size back until a guess', () => {
    const w = world(); w.tap([4, 0, 0]); expect([w.angle().phase, w.angle().points.length, w.state.angleView.id]).toEqual(['aim', 1, w.angle().id]);
    w.tap([0, 0, 0]); w.tap([0, 3, 0]); expect([w.angle().phase, w.angle().measure.kind, w.logged.length]).toEqual(['guess', 'right', 0]);
    expect(w.angle().labels.userData.spots.map((s) => s.text)).toEqual(['A', 'B', 'C', '?']); expect(w.said.join(' ')).not.toContain('90');
    w.engine.setAngle({ guess: 'less' }); expect([w.angle().phase, w.angle().tone, w.logged[0][1].guess, w.logged[0][1].degrees]).toEqual(['shown', 'wrong', 'less', 90]);
    expect(w.angle().labels.userData.spots.map((s) => s.text)).toContain('90°'); expect(w.said.at(-1)).toContain('90 degrees');
  });
  it('can be used with the key alone: V measures an angle that waits for a guess, then V starts the next', () => {
    const w = world(); three(w); w.engine.aim(null); w.engine.useAngleTool(); expect([w.angle().phase, w.logged.length]).toEqual(['shown', 1]);
    w.tap([5, 5, 0]); expect([w.angle().phase, w.angle().points.length]).toEqual(['aim', 1]);
  });
  it('draws its marks on the face that was aimed at, or through the blocks when the faces differ', () => {
    const w = world(); three(w); expect(w.balls()).toEqual([[4.5, 0.5, 1.08], [0.5, 0.5, 1.08], [0.5, 3.5, 1.08]]); w.angle().group.traverse((m) => { if (m.material && m !== w.angle().labels) expect(m.material.depthTest).toBe(true); });
    const x = world(); x.tap([4, 0, 0]); x.tap([0, 0, 0], [0, 1, 0]); x.tap([0, 3, 0]); expect(x.balls()).toEqual([[4.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 3.5, 0.5]]); x.angle().group.traverse((m) => { if (m.material) expect(m.material.depthTest).toBe(false); });
  });
  it('fills exactly the opening between the arms, and marks a right angle with a square', () => {
    [[[4, 0, 0], [3, 3, 0]], [[4, 2, 0], [-3, 1, 0]], [[0, 0, 4], [2, 0, -2]], [[3, 0, 0], [-3, 0, 0]]].forEach(([a, c]) => {
      const w = world(); w.engine._rmHover = true; three(w, a, [0, 0, 0], c); w.engine.setAngle({ guess: 'show' }); w.engine.stepAngle(0.01); w.angle().group.updateWorldMatrix(true, true);
      const mesh = []; w.angle().group.traverse((m) => { if (m.geometry && m.geometry.type === 'CircleGeometry') mesh.push(m); }); expect(mesh).toHaveLength(1);
      const p = mesh[0].geometry.attributes.position, m = angles.measure(at(a), O, at(c)); let most = 0;
      for (let i = 1; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(mesh[0].matrixWorld).sub(w.angle().group.position); const da = byAtan(at(a), v), dc = byAtan(at(c), v); expect(da + dc, JSON.stringify([a, c])).toBeCloseTo(m.degrees, 2); most = Math.max(most, da); }
      expect(most).toBeCloseTo(m.degrees, 2);
    });
    const w = world(); three(w); w.engine.setAngle({ guess: 'equal' }); const kinds = []; w.angle().group.traverse((m) => m.geometry && kinds.push(m.geometry.type)); expect(kinds).toContain('PlaneGeometry'); expect(kinds).not.toContain('CircleGeometry');
  });
  it('opens the fan in steps, and at once when motion is reduced', () => {
    const w = world(); three(w, [4, 0, 0], [0, 0, 0], [3, 3, 0]); const fan = w.angle().sweep.fan; expect(fan.drawRange.count).toBe(0); w.engine.stepAngle(0.2); expect(fan.drawRange.count).toBeGreaterThan(0); expect(w.angle().sweep).not.toBeNull(); w.engine.stepAngle(1); expect([w.angle().sweep, fan.drawRange.count >= fan.index.count]).toEqual([null, true]);
    const r = world(); r.engine._ambientMotionEnabled = false; three(r, [4, 0, 0], [0, 0, 0], [3, 3, 0]); r.engine.stepAngle(0.001); expect(r.angle().sweep).toBeNull();
  });
  it('does not take the same block twice, or two arms on top of each other', () => {
    const w = world(); w.tap([4, 0, 0]); w.tap([4, 0, 0]); expect([w.angle().points.length, w.angle().tone]).toEqual([1, 'wrong']); w.tap([0, 0, 0]); w.tap([2, 0, 0]); expect([w.angle().points.length, w.angle().said]).toEqual([2, 'Both arms point the same way, so nothing opens between them. Choose a block in another direction.']); w.tap([0, 0, 0]); expect(w.angle().points.length).toBe(2); w.tap([1, 1, 0]); expect(w.angle().measure.whole).toBe(45);
  });
  it('shows a line to the aimed block while a point is being chosen', () => {
    const w = world(); w.tap([4, 0, 0]); w.engine.aim([0, 0, 0]); w.engine.stepAngle(0.1); expect(w.angle().line.visible).toBe(true); expect(w.angle().line.position.toArray()).toEqual([4.5, 0.5, 1.08]); expect(w.angle().line.children[1].position.toArray().map((v) => +v.toFixed(3))).toEqual([-4, 0, 0]);
    w.engine.aim(null); w.engine.stepAngle(0.1); expect(w.angle().line.visible).toBe(false);
  });
  it('moves one arm, starts afresh, and keeps the last sizes', () => {
    const w = world(); three(w); w.engine.setAngle({ guess: 'show' }); w.engine.setAngle({ move: true }); expect([w.angle().phase, w.angle().points.length]).toEqual(['aim', 2]); w.tap([3, 3, 0]); w.engine.setAngle({ guess: 'show' }); expect(w.angle().past).toEqual(['90°', '45°']); w.engine.setAngle({ fresh: true }); expect([w.angle().points.length, w.angle().past.length]).toEqual([0, 2]);
  });
  it('asks for an angle on the arm that is there, and only the open arm moves after a miss', () => {
    const w = world(); three(w, [4, 0, 0], [0, 0, 0], [3, 3, 0]); w.engine.setAngle({ guess: 'show' }); w.engine.setAngle({ task: 'start' }); expect([w.angle().task.id, w.angle().points.length]).toEqual(['right', 2]);
    w.tap([2, 1, 0]); expect([w.angle().phase, w.angle().said, w.angle().task.met]).toEqual(['shown', 'That is about 27°. Open the arms wider.', false]); w.tap([0, 2, 0]); expect([w.angle().task.met, w.angle().task.count, w.angle().tone]).toEqual([true, 1, 'right']); expect(w.chime).toHaveBeenCalledTimes(1);
    w.tap([1, 1, 0]); expect([w.angle().points[2].y, w.angle().task.count]).toEqual([2, 1]); w.engine.setAngle({ task: 'next' }); expect([w.angle().task.id, w.angle().points.length]).toEqual(['half', 2]); w.engine.setAngle({ task: 'stop' }); expect([w.angle().task, w.angle().points.length]).toEqual([null, 0]);
    const s = world(); three(s, [1, 2, 3], [0, 0, 0], [3, 3, 0]); s.engine.setAngle({ guess: 'show' }); s.engine.setAngle({ task: 'start' }); expect(s.angle().points.length, 'a first arm off every flat face').toBe(0);
  });
  it('ticks the green corner, and lights the missing star only on a right angle', () => {
    const w = world({ lesson }), [tilted, star] = lesson.angleSpots, lights = () => w.engine._starMap.plan.stars.length; w.engine.createStarMap(lesson.starMap); const before = lights();
    three(w, tilted.ends[1], tilted.corner, tilted.ends[0], [1, 0, 0]); w.engine.setAngle({ guess: 'more' }); expect(w.logged.at(-1)[1].spot).toBe('tilted');
    three(w, star.ends[0], star.corner, [13, 5, 0]); w.engine.setAngle({ guess: 'show' }); expect([w.logged.at(-1)[1].spot, lights()]).toEqual([undefined, before]); expect(w.angle().said).toContain('has to be a right angle');
    three(w, [13, 4, 0], star.corner, star.ends[0]); w.engine.setAngle({ guess: 'show' }); expect([w.logged.at(-1)[1].spot, lights(), w.engine._starMap.done]).toEqual(['star', before + 1, true]); expect(w.engine._starMap.plan.stars.at(-1).slice(0, 5)).toEqual([13, 4, 0, 0, 1]);
    three(w, [12, 6, 0], star.corner, star.ends[0]); w.engine.setAngle({ guess: 'show' }); expect(lights()).toBe(before + 1);
  });
  it('draws the star pictures as two objects just in front of the walls, without color light in high contrast', () => {
    const w = world(); w.engine.createStarMap(lesson.starMap); const g = w.engine._starMap.group; expect(g.children).toHaveLength(2); const p = g.children[0].geometry.attributes.position;
    expect(p.count).toBe(lesson.starMap.lines.length * 4); lesson.starMap.lines.forEach((l, i) => { const mid = (k) => (p['get' + k](i * 4) + p['get' + k](i * 4 + 1)) / 2; expect([mid('X'), mid('Y'), mid('Z')].map((v) => +v.toFixed(3))).toEqual([l[0] + 0.5 + l[6] * 0.515, l[1] + 0.5, l[2] + 0.5 + l[7] * 0.515].map((v) => +v.toFixed(3))); });
    const c = world({ contrast: true }); c.engine.createStarMap(lesson.starMap); expect(c.engine._starMap.group.children).toHaveLength(1); c.engine.stepStarMap(0.1);
    w.engine._rmHover = true; w.engine.stepStarMap(3); expect(w.engine._starMap.glow.material.opacity).toBe(0.8); expect(w.engine.disposeStarMap()).toBe(true); expect(w.engine.scene.children).toHaveLength(0);
  });
  it('leaves nothing behind, and is connected everywhere', () => {
    const w = world(); three(w); w.engine.setAngle({ move: true }); w.engine.aim([1, 1, 0]); w.engine.stepAngle(0.1); expect(w.engine.scene.children).toHaveLength(2); w.engine.clearAngle(); expect([w.engine.scene.children.length, w.engine._angle, w.state.angleView]).toEqual([0, null, null]);
    w.engine.aim(null); expect(w.engine.useAngleTool()).toBeNull(); expect(w.said.at(-1)).toBe('! Aim at a block, then use Angle (V). You choose an end, the corner and the other end.');
    const body = (from, to) => SOURCE.slice(SOURCE.indexOf(from), SOURCE.indexOf(to, SOURCE.indexOf(from)));
    [['engine.performMeasurement = function(inputMode) {', 'sfxMeasure();'], ['function openViews(seed, facing, live) {', 'return sheet;'], ['function openSlice(seed, way, facing, keep) {', 'return s;'], ['function openMirror(seed, facing, keep) {', 'return s;']].forEach(([from, to]) => expect(body(from, to), from).toContain('engine.clearAngle()'));
    const world_ = body('engine.clearWorld = function() {', 'engine.blocks = {};'); expect(world_).toContain('engine.clearAngle()'); expect(world_).toContain('engine.disposeStarMap()');
    const end = SOURCE.slice(SOURCE.indexOf('_dispGeo(engine._netHelpers)')); expect(end).toContain('engine.clearAngle(true)'); expect(SOURCE).toMatch(/engine\.stepAngle\(dt\)/); expect(SOURCE).toMatch(/engine\.stepStarMap\(dt\)/); expect(SOURCE).toMatch(/lesson\.starMap && engine\.createStarMap/);
  });
});

describe('the Angle card', () => {
  let root;
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  const shown = (q, extra) => { const p = V(3, 0, 0), m = angles.measure(p, O, q); return Object.assign({ points: [p, O, q], phase: 'shown', measure: m, view: angles.view(p, q, V(0, 1, 8)), past: [angles.text(m)], said: angles.finding(m) }, extra); };
  function mount(state, key, extra, bucket) {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } });
    const eng = Object.assign({ clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') },
      camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} },
      blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [], clearAngle: vi.fn(), setAngle: vi.fn(), useAngleTool: vi.fn(),
      _angle: Object.assign({ id: 'angle-1', points: [], phase: 'aim', measure: null, view: null, task: null, past: [], said: '', tone: '' }, state) }, extra);
    window[ENGINE_KEY] = eng;
    const toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: key || 'volumeExplorer', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, angleView: { id: 'angle-1', turn: 1 }, objectivesOpen: !!extra, ...bucket } };
    const host = document.createElement('div'); document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(() => cfg.render(makeCtx({ toolData })))));
    return { host, eng, card: () => host.querySelector('.gw-angle-card') };
  }
  const click = (el) => React.act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true }))), press = (m, id) => click(m.card().querySelector('[data-gw-angle="' + id + '"]'));

  it('names the next step, and which steps are done', () => {
    const m = mount({ points: [V(3, 0, 0)] }), li = [...m.card().querySelectorAll('.gw-angle-steps li')]; expect(li.map((x) => [x.textContent, x.getAttribute('data-done'), x.getAttribute('aria-current')])).toEqual([['End A', 'true', null], ['Corner B', null, 'step'], ['End C', null, null]]); expect(m.card().textContent).toContain('Aim at the corner where the two arms meet. Then press V.');
  });
  it('gives nothing away before the guess, on screen or to a screen reader', () => {
    const m = mount(shown(V(-2, 2, 0), { phase: 'guess', said: 'How wide does it open?' })); expect(m.card().outerHTML).not.toMatch(/135|obtuse angle/); expect(m.card().querySelector('.gw-angle-ticks')).toBeNull();
    ['less', 'equal', 'more', 'show'].forEach((g) => press(m, g)); expect(m.eng.setAngle.mock.calls.map((c) => c[0].guess)).toEqual(['less', 'equal', 'more', 'show']);
  });
  it('shows the size, its name and a protractor that reads the same size', () => {
    [V(2, 2, 0), V(0, 3, 0), V(-2, 2, 0), V(-3, 0, 0), V(2, 1, 0)].forEach((q) => {
      const m = mount(shown(q)), size = angles.measure(V(3, 0, 0), O, q), svg = m.card().querySelector('svg.gw-angle-map'); expect(m.card().querySelector('.gw-angle-size').textContent).toContain(angles.text(size)); expect(svg.getAttribute('aria-label')).toContain(angles.text(size).replace('°', ' degrees'));
      const arm = (k) => svg.querySelector('.gw-angle-arm-' + k).getAttribute('d').match(/L(-?[\d.]+) (-?[\d.]+)/).slice(1).map(Number), a = arm('a'), c = arm('c'); expect(byAtan(V(a[0], a[1], 0), V(c[0], c[1], 0))).toBeCloseTo(size.degrees, 0);
      const zero = svg.querySelector('.gw-angle-ticks').getAttribute('d').match(/M(-?[\d.]+) (-?[\d.]+)/).slice(1).map(Number); expect(byAtan(V(zero[0], zero[1], 0), V(a[0], a[1], 0)), 'the scale starts on arm A').toBeLessThan(0.5);
      const box = svg.getAttribute('viewBox').split(' ').map(Number); [a, c].forEach((e) => { expect(e[0]).toBeGreaterThan(box[0]); expect(e[0]).toBeLessThan(box[0] + box[2]); expect(e[1]).toBeGreaterThan(box[1]); expect(e[1]).toBeLessThan(box[1] + box[3]); });
      React.act(() => root.unmount()); root = null; document.body.innerHTML = '';
    });
  });
  it('offers to move an arm, start afresh or make an angle, and closes', () => {
    const m = mount(shown(V(2, 2, 0), { past: ['90°', '45°'] })); expect(m.card().textContent).toContain('Measured so far: 90°, 45°'); ['move', 'fresh', 'start'].forEach((b) => press(m, b)); expect(m.eng.setAngle.mock.calls.map((c) => c[0])).toEqual([{ move: true }, { fresh: true }, { task: 'start' }]); click(m.card().querySelector('.gw-measure-close')); expect(m.eng.clearAngle).toHaveBeenCalledTimes(1);
  });
  it('asks for an angle in words', () => {
    const task = Object.assign({}, angles.task(1), { turn: 1, count: 1, met: false }), m = mount({ points: [V(3, 0, 0), O], task }); expect(m.card().querySelector('.gw-points-ask').textContent).toBe('Make this: a 45° angle 1 made so far'); press(m, 'next'); press(m, 'stop'); expect(m.eng.setAngle.mock.calls.map((c) => c[0].task)).toEqual(['next', 'stop']);
  });
  it('ticks the goals of the lesson from the log', () => {
    const log = (spots) => [{ type: 'lesson_load', data: {} }].concat(spots.map((spot) => ({ type: 'angle_measure', data: { spot } }))), goal = (spots) => { const m = mount({}, 'stargazerHill', { sessionLog: log(spots) }), row = [...m.host.querySelectorAll('#gw-objective-panel .gw-objective-item')].find((el) => el.textContent.includes('missing star')), html = row ? row.outerHTML : ''; React.act(() => root.unmount()); root = null; document.body.innerHTML = ''; return html; };
    expect(goal(['tilted'])).toContain('still to do with Angle (V)'); const after = goal(['tilted', 'star']); expect(after).not.toContain('still to do'); expect(after).toContain('Done');
  });
  describe('on a phone', () => {
    const wide = window.innerWidth;
    beforeEach(() => { window.innerWidth = 390; window.ontouchstart = null; });
    afterEach(() => { window.innerWidth = wide; delete window.ontouchstart; });
    it('has a Mark button that chooses the aimed block, and says to tap it', () => {
      const m = mount({}, null, null, { touchMode: true }), mark = m.host.querySelector('.gw-touch-actions [data-gw-touch-action="angle"]'); expect([mark.textContent, mark.getAttribute('aria-label')]).toEqual(['Mark', 'Choose the aimed block for the angle']); expect(m.card().textContent).toContain('Then tap Mark.'); expect(m.card().textContent).not.toContain('press V');
      click(mark); expect(m.eng.useAngleTool).toHaveBeenCalled();
    });
  });
});
