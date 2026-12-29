// Geometry World: the Ruler (T), "Around a shape", "Make a length" and the Kite Hill lesson.
//
// Lengths, areas and crossings are worked out a second time here, and the tape is checked where it is really drawn.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, ruler, lesson, objectiveStatus;
beforeAll(() => {
  resetStemLab();
  cfg = loadTool(FILE, 'geometryWorld');
  ruler = window.StemLab.geometryWorldAnswerCoaching.ruler;
  lesson = window.StemLab.geometryWorldWorksheets.presets().kiteHill;
}, 120000);

const V = (x, y, z) => ({ x, y, z }), at = (p) => V(...p), path = (list, closed) => ruler.path(list.map(at), closed), line = (a, b) => path([a, b], false);

describe('choosing the end of a length', () => {
  const up = V(0, 1, 0), south = V(0, 0, 1);
  it('takes the nearest corner of the face, so a wall of five blocks measures five', () => {
    expect(ruler.snap(V(10.1, 1.2, 5), south, true, null, null)).toEqual(V(10, 1, 5)); expect(ruler.snap(V(14.8, 0.9, 5), south, true, null, null)).toEqual(V(15, 1, 5));
    expect(line([10, 1, 5], [15, 1, 5]).sides[0].length).toBe(5); expect(Object.is(ruler.snap(V(-0.2, 1, 0.1), up, true, null, null).x, 0)).toBe(true);
  });
  it('allows half steps on half blocks', () => expect(ruler.snap(V(2.4, 1.52, 3.1), up, false, null, null)).toEqual(V(2.5, 1.5, 3)));
  it('goes to a ring that is near, and stays in step with it afterwards', () => {
    const ring = [5, 4, 22.5]; expect(ruler.snap(V(5.1, 3.6, 22.7), V(1, 0, 0), true, null, [[9, 1, 9], ring])).toEqual(V(5, 4, 22.5)); expect(ruler.snap(V(5.1, 2.9, 22.2), V(1, 0, 0), true, null, [ring])).toEqual(V(5, 3, 22));
    expect(ruler.snap(V(8.9, 1, 22.1), up, true, V(5, 4, 22.5), [ring])).toEqual(V(9, 1, 22.5)); expect(ruler.snap(V(8.9, 1, 23.2), up, true, V(5, 4, 22.5), [ring])).toEqual(V(9, 1, 23.5));
  });
});

describe('measuring a length', () => {
  const steps = []; for (let a = 0; a <= 16; a++) for (let b = 0; b <= 16; b++) for (let c = 0; c <= 5; c++) if (a || b || c) steps.push([a / 2, b / 2, c / 2]);
  it('agrees with the plain distance, and says "about" only when the length is not a whole or half number', () => {
    steps.forEach((s) => { const side = ruler.side(V(1.5, 1, 0.5), V(1.5 + s[0], 1 + s[2], 0.5 + s[1])), d = Math.hypot(...s); expect(Math.abs(side.length - d)).toBeLessThan(1e-9); expect(side.exact, s.join()).toBe(Math.abs(d * 2 - Math.round(d * 2)) < 1e-9); expect(ruler.text(side.length, side.exact).startsWith('about ')).toBe(!side.exact); });
    expect([[1, true], [2.5, true], [Math.sqrt(29), false]].map((a) => ruler.text(...a))).toEqual(['1 unit', '2.5 units', 'about 5.4 units']);
  });
  it('asks for a guess with one right answer, in changing places', () => {
    const place = [0, 0, 0]; steps.forEach((s) => { const side = ruler.side(V(0, 0, 0), V(...s)), c = ruler.choices(side); if (side.kind === 'straight') return expect(c).toBeNull(); if (!c) return expect(Math.abs(side.length % 1 - 0.5)).toBeLessThan(0.051); expect(c[0]).toBeGreaterThan(0); place[c.indexOf(Math.round(side.length))]++; });
    expect(Math.min(...place) / Math.max(...place)).toBeGreaterThan(0.7);
  });
  it('answers a guess truthfully, and explains the length by its steps', () => {
    const side = line([0, 1, 0], [5, 1, 2]).sides[0]; expect(ruler.finding(side, '5')).toBe('Good eye! The slanted line is about 5.4 units long. That is longer than the side of 5, and shorter than going round the corner: 5 + 2 = 7.'); expect(ruler.finding(side, '7').startsWith('Not quite.')).toBe(true);
    expect(ruler.squares(side)).toBe('5 × 5 + 2 × 2 = 29. 5.4 × 5.4 is close to 29, so the line is about 5.4 units long.'); expect(ruler.squares(line([0, 1, 0], [3, 5, 0]).sides[0])).toBe('3 × 3 + 4 × 4 = 25. 5 × 5 = 25 too, so the line is exactly 5 units long.');
    expect(ruler.finding(line([0, 0, 0], [1, 2, 2]).sides[0], '')).toBe('This line runs through space. It is 3 units long. Its steps along, across and up are 1, 2 and 2.');
  });
});

describe('going around a shape', () => {
  // A second, slower way to tell whether the sides cross or touch, and the area by adding up trapezoids.
  function touches(q) {
    const n = q.length, S = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), on = (a, b, c) => S(a, b, c) === 0 && Math.min(a[0], b[0]) <= c[0] && c[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= c[1] && c[1] <= Math.max(a[1], b[1]);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = q[i], b = q[(i + 1) % n], c = q[j], d = q[(j + 1) % n], next = j === i + 1;
      if (next || (i === 0 && j === n - 1)) { const m = next ? b : a, x = next ? a : b, y = next ? d : c; if (on(m, x, y) || on(m, y, x)) return true; continue; }
      if ((S(a, b, c) * S(a, b, d) < 0 && S(c, d, a) * S(c, d, b) < 0) || on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b)) return true;
    }
    return false;
  }
  it('finds the area on floors, walls and slopes, and never for sides that cross', () => {
    let seed = 7, seen = 0, crossed = 0; const r = (n) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
    for (let k = 0; k < 4000; k++) {
      const q = Array.from({ length: 3 + r(5) }, () => [r(7), r(7)]); if (q.some((p, i) => p.join() === q[(i + 1) % q.length].join())) continue;
      const area = Math.abs(q.reduce((s, p, i) => s + p[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * p[1], 0)) / 2; if (!area) continue;
      const kind = k % 3, got = ruler.path(q.map((p) => (kind === 0 ? V(p[0], 1, p[1]) : kind === 1 ? V(4, p[1], p[0]) : V(p[0], p[1], p[0] + 3))), true), bad = touches(q); seen++; if (bad) crossed++;
      expect([got.flat, got.crossing], JSON.stringify(q)).toEqual([true, bad]); if (!bad) expect(Math.abs(got.area - area * (kind === 2 ? Math.SQRT2 : 1)), JSON.stringify(q)).toBeLessThan(1e-9);
    }
    expect(seen).toBeGreaterThan(2500); expect(seen - crossed).toBeGreaterThan(700);
  });
  it('names what was closed, whatever corners lie along a side', () => {
    const say = (list) => ruler.pathFinding(path(list, true));
    expect(say([[0, 1, 0], [6, 1, 0], [6, 1, 2], [0, 1, 2]])).toBe('You closed a rectangle. The distance around is 16 units, and it covers 12 square units.'); expect(say([[0, 1, 0], [2, 1, 0], [4, 1, 0], [4, 1, 3]])).toContain('You closed a triangle. The distance around is 12 units, and it covers 6 square units.');
    expect(say([[0, 1, 0], [2, 3, 0], [4, 1, 0], [2, -1, 0]])).toContain('You closed a square.'); expect(say([[0, 1, 0], [4, 1, 0], [5, 1, 3], [1, 1, 3]])).toContain('shape with 4 sides');
    expect(say([[0, 1, 0], [3, 1, 0], [3, 4, 0], [0, 1, 5]])).toContain('does not lie flat'); expect(say([[0, 1, 0], [4, 1, 4], [4, 1, 0], [0, 1, 4]])).toMatch(/cross|touch|no single area/);
  });
  it('is drawn the way the student sees a wall, with north up on a floor', () => {
    expect(ruler.flat([V(0, 1, 0), V(2, 1, 0), V(2, 1, -3)], [0, 6, 0])).toEqual([[0, -0], [2, -0], [2, 3]].map((p) => p.map((v) => expect.closeTo(v, 9))));
    expect([ruler.mirrored(V(4, 1, 0), [2, 0, 0], V(9, 2, 1)), ruler.mirrored(V(4, 1, 0), [2, 0, 0], V(-9, 2, 1)), ruler.mirrored(V(4, 1, 0), [0, 0, 2], V(4, 2, 9)), ruler.mirrored(V(4, 1, 0), [0, 0, 2], V(4, 2, -9)), ruler.mirrored(V(4, 1, 0), [0, 3, 0], V(4, 2, -9))]).toEqual([true, false, false, true, false]);
  });
});

describe('making a length', () => {
  const near = []; for (let x = 0; x <= 8; x++) for (let z = 0; z <= 8; z++) if (x || z) near.push([x, 1, z]);
  it('can always be done on a floor of eight by eight', () => {
    for (let t = 0; t < ruler.tasks; t++) {
      const task = ruler.task(t), tries = task.round ? near.flatMap((a) => near.map((b) => path([[0, 1, 0], a, b], true))).concat(near.map((p) => path([[0, 1, 0], [p[0], 1, 0], p, [0, 1, p[2]]], true))) : near.map((p) => line([0, 1, 0], p));
      expect(tries.some((p) => ruler.attempt(task, p).met), task.text).toBe(true);
    }
    expect(ruler.task(ruler.tasks).id).toBe(ruler.task(0).id);
  });
  it('accepts exactly what it asks for, and says which way to change a miss', () => {
    near.forEach((p) => {
      const d = Math.hypot(p[0], p[2]), slanted = !!(p[0] && p[2]), got = [0, 1, 5].map((t) => ruler.attempt(ruler.task(t), line([0, 1, 0], p)));
      expect(got.map((r) => r.met), p.join()).toEqual([!slanted && d === 6, slanted && Math.abs(d - 5) < 1e-9, slanted && d > 7 && d < 8]);
      if (!got[1].met) expect(got[1].way).toBe(!slanted ? 'slant' : d < 5 ? 'longer' : 'shorter');
    });
    const box = (w, h) => path([[0, 1, 0], [w, 1, 0], [w, 1, h], [0, 1, h]], true), try_ = (t, p) => { const r = ruler.attempt(ruler.task(t), p); return r && [r.met, r.way]; };
    expect([try_(2, box(4, 2)), try_(2, box(3, 2)), try_(2, box(5, 2)), try_(3, box(4, 3)), try_(3, box(5, 3)), try_(4, box(3, 2)), try_(4, path([[0, 1, 0], [4, 1, 0], [4, 1, 3]], true)), try_(3, path([[0, 1, 0], [4, 1, 0], [4, 1, 3]], false))]).toEqual([[true, ''], [false, 'bigger'], [false, 'smaller'], [true, ''], [false, 'smaller'], [false, 'corners'], [true, ''], null]);
  });
});

describe('Kite Hill', () => {
  const world = () => { const w = {}, twice = []; lesson.structures.forEach((s) => { for (let x = s.x1; x <= s.x2; x++) for (let y = s.y1; y <= s.y2; y++) for (let z = s.z1; z <= s.z2; z++) { const k = [x, y, z].join(); if (y && w[k]) twice.push(k); w[k] = s.block; } }); return { w, twice }; };
  const long = (r) => ruler.side(at(r.from), at(r.to));
  it('ties every rope to the top edge of a pole, and pegs it to the ground', () => {
    const { w, twice } = world(), [blue, red] = lesson.ropes.ropes; expect(twice).toEqual([]);
    [[blue, 'diamond', [4, 3], 5], [red, 'brick', [12, 5], 13]].forEach(([r, block, legs, want]) => { const s = long(r); expect([s.legs, s.length, s.exact]).toEqual([legs, want, true]); const top = r.from[1] - 1, z = Math.floor(r.from[2]), beside = [r.from[0] - 1, r.from[0]].filter((x) => w[[x, top, z]] === block); expect(beside, 'the pole stands on one side of the ring').toHaveLength(1); expect(w[[beside[0], top + 1, z]]).toBeUndefined(); expect(r.to[1]).toBe(1); });
    lesson.ropes.kites.concat(lesson.rulerSpots[1].kite).forEach((k) => { expect(w[[Math.floor(k.tie[0]), k.tie[1] - 1, Math.floor(k.tie[2])]], 'a kite is tied to a pole').toBeTruthy(); expect(k.at[1]).toBeGreaterThan(k.tie[1] + 4); });
  });
  it('has rings where the Ruler looks for them', () => { const marks = lesson.rulerMarks.map(String); expect(lesson.ropes.rings.map((r) => String(r.at))).toEqual(marks); lesson.rulerSpots.forEach((s) => expect(marks).toContain(String(s.from))); expect(marks).toContain(String(lesson.rulerSpots[0].to)); });
  it('has the beds, the lawn and the triangle that its questions talk about', () => {
    const { w } = world(), cells = (block, y = 0) => Object.keys(w).filter((k) => w[k] === block && +k.split(',')[1] === y).map((k) => k.split(',').map(Number)), size = (list) => { const x = list.map((p) => p[0]), z = list.map((p) => p[2]), a = Math.max(...x) - Math.min(...x) + 1, b = Math.max(...z) - Math.min(...z) + 1; expect(a * b).toBe(list.length); return [a, b]; };
    const long_ = size(cells('amethyst')), square = size(cells('gold')), lawn = size(cells('leaves')), bed = size(cells('copper')); expect([2 * (long_[0] + long_[1]), 2 * (square[0] + square[1])]).toEqual([16, 16]); expect(square[0] * square[1]).toBeGreaterThan(long_[0] * long_[1]);
    const orange = lesson.ropes.rings.slice(-2).map((r) => r.at), across = ruler.side(at(orange[0]), at(orange[1])); expect([across.length, lawn[0] + lawn[1] - across.length]).toEqual([10, 4]);
    const half = lesson.ropes.ropes.slice(2).map((r) => r.from), tri = path(half, true); expect([tri.name, tri.area, bed[0] * bed[1]]).toEqual(['triangle', 12, 24]);
    const answer = (npc, i = -1) => { const q = lesson.npcs.find((n) => n.name === npc).question, a = i < 0 ? q : q.followUp[i]; return a.choices[a.correct]; };
    expect([answer('Path Walker'), answer('Path Walker', 0), answer('Garden Cutter'), answer('Rope Cutter'), answer('Bed Planner', 0), answer('Kite Flyer')]).toEqual(['4 units', '10 units', '12', '13 units', '16 units', '8 units']);
  });
  it('has more than one good place for the last peg, all of them ten units from the ring', () => {
    const spot = lesson.rulerSpots[1], g = lesson.ground, good = []; for (let x = g.xMin; x <= g.xMax + 1; x++) for (let z = g.zMin; z <= g.zMax; z++) { const p = V(x, 1, z + 0.5), f = ruler.spot(lesson.rulerSpots, at(spot.from), p); expect(f.met).toBe(Math.abs(Math.hypot(x - spot.from[0], 6, z + 0.5 - spot.from[2]) - 10) < 1e-9); if (f.met) good.push(p); else expect(f.way).toBe(Math.hypot(x - spot.from[0], 6, z + 0.5 - spot.from[2]) < 10 ? 'short' : 'long'); }
    expect(good.length).toBeGreaterThan(1); expect(good).toContainEqual(V(16, 1, 0.5)); expect(ruler.spot(lesson.rulerSpots, V(16, 1, 0.5), at(spot.from)).end).toEqual(V(16, 1, 0.5)); expect(ruler.spot(lesson.rulerSpots, at(spot.from), V(8, 3, 8.5)), 'not on the ground').toBeNull();
  });
});

describe('the tape in the world', () => {
  // The real engine code, run on a small world with real three.js objects.
  function world(opts) {
    const o = opts || {}, cut = (a, b) => SOURCE.slice(SOURCE.indexOf(a), SOURCE.indexOf(b)), pure = cut('  // ── Points ──', '  // ── End of angles ──');
    const code = cut('        engine._ruler = null;\n', '        engine.useNetTool = function() {') + cut('        engine._points = null;\n', '        // The order pinned to a board,');
    const said = [], state = {}, logged = [], chime = vi.fn();
    const engine = { blocks: {}, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), _currentLesson: o.lesson || {}, clearViews: vi.fn(), clearSlice: vi.fn(), clearMirror: vi.fn(), clearLayerFocus: vi.fn(), clearDimensionAnnotations: vi.fn(), logEvent: (t, d) => logged.push([t, d]) };
    engine.camera.position.set(6, 3, 12); engine.camera.updateMatrixWorld(true);
    let aimed = null; engine.blockUnderCrosshair = () => aimed;
    engine.aim = (p, n) => { aimed = p && { point: new THREE.Vector3(...p), face: { normal: new THREE.Vector3(...(n || [0, 1, 0])) }, object: { userData: { gridPos: V(...p.map(Math.floor)) } } }; };
    const ink = { getContext: () => new Proxy({}, { get: (_t, k) => () => (k === 'createRadialGradient' ? { addColorStop() {} } : undefined), set: () => true }), setAttribute() {} };
    new Function('window', 'document', '__alloT', 'engine', 'upd', 'announceToSR', 'sayAboutViews', 'sfxMeasure', 'sfxComplete', 'measurementLayerFor', 'geometryGuideContrast', 'geometryWorldSrgbColor', 'geometryTouchWords', pure + code)(
      { THREE }, { createElement: () => Object.assign({}, ink) }, () => {}, engine, (k, v) => Object.assign(state, typeof k === 'string' ? { [k]: v } : k), (t) => said.push(t), (t) => said.push('! ' + t), () => {}, chime, () => 'lesson', () => !!o.contrast, (T, c) => new T.Color(c), (t) => t);
    const tap = (p, n) => { engine.aim(p, n); return engine.useRuler(); };
    const tapes = () => { const out = []; engine._ruler.group.updateWorldMatrix(true, true); engine._ruler.group.traverse((m) => { if (m.userData.bands) out.push(m); }); return out; };
    const texts = () => engine._ruler.labels.userData.spots.map((s) => s.text);
    return { engine, state, said, logged, chime, tap, tapes, texts, ruler: () => engine._ruler };
  }
  const go = (w, list) => list.forEach((p) => w.tap(p));

  it('measures a straight length at once, and begins the next one with the key alone', () => {
    const w = world(); go(w, [[10.1, 1, 5.2], [14.9, 1, 4.9]]); expect([w.ruler().phase, w.ruler().said, w.logged[0][1].length, w.logged[0][1].kind, w.state.rulerView.id]).toEqual(['shown', 'It is 5 units long.', 5, 'straight', w.ruler().id]);
    w.tap([0, 1, 0]); expect([w.ruler().phase, w.ruler().points]).toEqual(['aim', [V(0, 1, 0)]]);
  });
  it('keeps a slanted length back until a guess, in the world and in words', () => {
    const w = world(); go(w, [[0, 1, 0], [5, 1, 2]]); expect([w.ruler().phase, w.logged.length, w.texts().sort(), w.tapes()[0].userData.bands]).toEqual(['guess', 0, ['2', '5', '?'], 1]); expect(w.said.join(' ')).not.toMatch(/5\.4/);
    w.engine.setRuler({ guess: '5' }); expect([w.ruler().phase, w.ruler().tone, w.logged[0][1].guess, w.logged[0][1].length, w.texts().includes('5.4')]).toEqual(['shown', 'right', '5', 5.39, true]);
    const x = world(); go(x, [[0, 1, 0], [5, 1, 2]]); x.engine.aim(null); x.engine.useRuler(); expect([x.ruler().phase, x.ruler().tone]).toEqual(['shown', '']);
  });
  it('has one band for every unit, from the first end to the last', () => {
    [[[0, 1, 0], [5, 1, 0], 5], [[0, 1, 0], [3, 1, 4], 5], [[0, 1, 0], [5, 1, 2], 6], [[2, 4, 1], [2, 1, 1], 3]].forEach(([a, b, bands]) => {
      const w = world(); go(w, [a, b]); w.engine.setRuler({ guess: 'show' }); const tape = w.tapes()[0], p = tape.geometry.attributes.position, c = tape.geometry.attributes.color, ends = [0, 1].map((k) => new THREE.Vector3(0, k ? new THREE.Vector3(...b).distanceTo(new THREE.Vector3(...a)) : 0, 0).applyMatrix4(tape.matrixWorld).toArray().map((v) => +v.toFixed(6)));
      expect([tape.userData.bands, p.count]).toEqual([bands, bands * 48]); expect(ends).toEqual([a, b]); for (let k = 1; k < bands; k++) expect(c.getX(k * 48)).not.toBe(c.getX((k - 1) * 48));
      let top = 0; for (let i = 0; i < 48; i++) top = Math.max(top, p.getY(i)); expect(top).toBeCloseTo(1, 6);
    });
  });
  it('counts the bands out one by one, and shows them at once when motion is reduced', () => {
    const w = world(); go(w, [[0, 1, 0], [5, 1, 0]]); const g = w.tapes()[0].geometry; expect(g.drawRange.count).toBe(0); w.engine.stepRuler(0.2); expect(g.drawRange.count).toBeGreaterThan(0); expect(g.drawRange.count).toBeLessThan(240); w.engine.stepRuler(2); expect([g.drawRange.count, w.ruler().sweep]).toEqual([240, null]);
    const r = world(); r.engine._ambientMotionEnabled = false; go(r, [[0, 1, 0], [5, 1, 0]]); r.engine.stepRuler(0.001); expect(r.ruler().sweep).toBeNull();
  });
  it('shows the steps of a slanted line from its lower end, with the square corner under its upper end', () => {
    const w = world(); go(w, [[5, 4, 0], [9, 1, 0]]); const g = w.ruler().group, dashes = []; g.updateWorldMatrix(true, true); g.traverse((m) => { if (m.geometry && m.geometry.type === 'CylinderGeometry') dashes.push(m.getWorldPosition(new THREE.Vector3())); });
    expect(dashes.length).toBeGreaterThan(10); dashes.forEach((p) => expect(Math.abs(p.y - 1) < 0.4 || Math.abs(p.x - 5) < 0.4, p.toArray().join()).toBe(true));
  });
  it('goes around a shape: the first corner closes it, and the area is filled', () => {
    const w = world(); w.tap([0, 1, 0]); w.engine.setRuler({ mode: 'round' }); expect(w.ruler().points, 'the first corner stays').toHaveLength(1); go(w, [[6, 1, 0], [6, 1, 2], [0, 1, 2]]); expect([w.ruler().phase, w.ruler().said, w.ruler().choices]).toEqual(['shown', 'Side 3 is 6 units long. The path is 14 units long so far.', null]);
    w.tap([0, 1, 0]); expect([w.ruler().closed, w.ruler().path.total, w.ruler().path.area, w.logged.at(-1)[1].kind, w.logged.at(-1)[1].area]).toEqual([true, 16, 12, 'closed', 12]); expect(w.tapes()).toHaveLength(4);
    const sheet = w.ruler().group.children.find((m) => m.geometry && !m.userData.bands && m.geometry.attributes.position && m.renderOrder === 5), p = sheet.geometry.attributes.position; let area = 0; for (let i = 0; i < p.count; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, i + k)); area += b.sub(a).cross(c.sub(a)).length() / 2; } expect(area).toBeCloseTo(12, 6);
    w.engine.setRuler({ back: true }); expect([w.ruler().closed, w.ruler().points.length]).toEqual([false, 4]); w.engine.setRuler({ back: true }); expect(w.ruler().points).toHaveLength(3); w.engine.setRuler({ mode: 'one' }); expect([w.ruler().mode, w.ruler().points.length]).toEqual(['one', 0]);
  });
  it('makes a measured length the first side, and starts afresh after a closed shape', () => {
    const w = world(); go(w, [[0, 1, 0], [4, 1, 0]]); w.engine.setRuler({ mode: 'round' }); expect([w.ruler().points.length, w.ruler().said]).toEqual([2, 'The first side is 4 units long.']); go(w, [[4, 1, 3], [0, 1, 0], [9, 1, 9]]); expect([w.ruler().closed, w.ruler().points]).toEqual([false, [V(9, 1, 9)]]);
  });
  it('does not take the same corner twice, or close a shape with two corners', () => {
    const w = world(); go(w, [[0, 1, 0], [0.2, 1, 0.1]]); expect([w.ruler().points.length, w.ruler().tone]).toEqual([1, 'wrong']); w.engine.setRuler({ mode: 'round' }); go(w, [[4, 1, 0], [0, 1, 0]]); expect([w.ruler().points.length, w.ruler().said, w.ruler().closed]).toEqual([2, 'A shape needs at least three corners. Choose another corner first.', false]);
  });
  it('asks for a length: the first end stays after a miss, and a done task waits', () => {
    const w = world(); go(w, [[0, 1, 0]]); w.engine.setRuler({ task: 'start' }); expect([w.ruler().task.id, w.ruler().points.length]).toEqual(['six', 0]); go(w, [[0, 1, 0], [4, 1, 0]]); expect([w.ruler().said, w.ruler().tone]).toEqual(['That is 4 units. Make it longer.', 'wrong']);
    w.tap([6, 1, 0]); expect([w.ruler().task.met, w.ruler().task.count, w.ruler().points[0]]).toEqual([true, 1, V(0, 1, 0)]); expect(w.chime).toHaveBeenCalledTimes(1); w.tap([9, 1, 9]); expect(w.ruler().points[1]).toEqual(V(6, 1, 0));
    w.engine.setRuler({ task: 'next' }); go(w, [[0, 1, 0], [3, 1, 4]]); expect(w.ruler().phase, 'nothing to guess in a task').toBe('shown'); expect(w.ruler().task.met).toBe(true); w.engine.setRuler({ task: 'next' }); expect(w.ruler().mode).toBe('round'); go(w, [[0, 1, 0], [4, 1, 0], [4, 1, 2], [0, 1, 2], [0, 1, 0]]); expect(w.ruler().task.count).toBe(3);
    w.engine.setRuler({ task: 'stop' }); expect([w.ruler().task, w.ruler().points.length]).toEqual([null, 0]);
  });
  it('shows a dot at the corner it would choose, and a line to it from the last one', () => {
    const w = world(); w.tap([0, 1, 0]); w.engine.aim([3.9, 1, 0.2]); w.engine.stepRuler(0.1); const l = w.ruler().line; expect([l.visible, l.children[0].visible, l.children[1].position.toArray()]).toEqual([true, true, [4, 0, 0]]); w.engine.aim(null); w.engine.stepRuler(0.1); expect(l.visible).toBe(false);
    w.tap([5, 1, 2]); w.engine.stepRuler(0.1); expect(l.visible, 'hidden while a guess is open').toBe(false); w.engine.setRuler({ guess: 'show' }); w.engine.aim([8, 1, 8]); w.engine.stepRuler(0.1); expect([l.visible, l.children[0].visible, l.position.toArray()]).toEqual([true, false, [8, 1, 8]]);
  });
  it('ticks the blue rope, and flies the green kite only when the last rope fits', () => {
    const w = world({ lesson }), [rope, peg] = lesson.rulerSpots; w.engine.createRopes(lesson.ropes); expect(w.engine._ropes.kites).toHaveLength(4);
    w.tap(rope.to); w.tap([5.2, 3.8, 22.4], [1, 0, 0]); w.engine.setRuler({ guess: '5' }); expect(w.logged.at(-1)[1].spot).toBe('rope');
    w.tap([8.1, 6.8, 0.4], [1, 0, 0]); w.tap([14.1, 1, 0.3]); w.engine.setRuler({ guess: 'show' }); expect([w.logged.at(-1)[1].spot, w.engine._ropes.kites.length]).toEqual([undefined, 4]); expect(w.ruler().said).toContain('farther away');
    w.tap([8.1, 6.8, 0.4], [1, 0, 0]); w.tap([16.3, 1, 0.8]); w.engine.setRuler({ guess: 'show' }); expect([w.logged.at(-1)[1].spot, w.engine._ropes.kites.length, w.engine._ropes.done, w.engine._ropes.plan.ropes.at(-1).to]).toEqual(['peg', 5, true, [16, 1, 0.5]]); expect(w.engine.finishRopes(peg, V(8, 1, 8.5))).toBe(false);
  });
  it('draws the ropes from ring to ring, and holds the kites still when motion is reduced', () => {
    const w = world(); w.engine._ambientMotionEnabled = false; w.engine.createRopes(lesson.ropes); const g = w.engine._ropes.group, p = g.children[0].geometry.attributes.position, box = new THREE.Box3().setFromBufferAttribute(p); expect(box.min.y).toBeGreaterThan(0.75); expect(box.max.y).toBeLessThan(7.4); const kite = w.engine._ropes.kites[0].kite, still = kite.position.toArray(); w.engine.stepRopes(1); expect(kite.position.toArray()).toEqual(still);
    w.engine._ambientMotionEnabled = true; w.engine.stepRopes(1); expect(kite.position.toArray()).not.toEqual(still); w.engine._ropes.kites.forEach((k, i) => { const l = k.line.geometry.attributes.position; expect([l.getX(0), l.getY(0), l.getZ(0)].map((v) => +v.toFixed(4))).toEqual(lesson.ropes.kites[i].tie); expect(l.getX(9)).toBeCloseTo(k.kite.position.x, 4); });
    w.engine._showcase = false; expect(w.engine.disposeRopes()).toBe(true); expect(w.engine.scene.children).toHaveLength(0); const c = world({ contrast: true }); c.engine.createRopes(lesson.ropes); const ink = c.engine._ropes.group.children[0].geometry.attributes.color; expect([ink.getX(0), ink.getY(0), ink.getZ(0)]).toEqual([1, 1, 1]);
  });
  it('leaves nothing behind, and is connected everywhere', () => {
    const w = world(); w.tap([0, 1, 0]); w.engine.aim([1, 1, 0]); w.engine.stepRuler(0.1); expect(w.engine.scene.children).toHaveLength(2); w.engine.clearRuler(); expect([w.engine.scene.children.length, w.engine._ruler, w.state.rulerView]).toEqual([0, null, null]);
    w.engine.aim(null); expect(w.engine.useRuler()).toBeNull(); expect(w.said.at(-1)).toBe('! Aim at the corner of a block, then use Ruler (T). Then do the same at the other end.');
    const body = (from, to) => SOURCE.slice(SOURCE.indexOf(from), SOURCE.indexOf(to, SOURCE.indexOf(from)));
    [['engine.performMeasurement = function(inputMode) {', 'sfxMeasure();'], ['function openViews(seed, facing, live) {', 'return sheet;'], ['function openSlice(seed, way, facing, keep) {', 'return s;'], ['function openMirror(seed, facing, keep) {', 'return s;'], ['function openAngleCard(s) {', 's.turn++']].forEach(([from, to]) => expect(body(from, to), from).toContain('engine.clearRuler()'));
    const world_ = body('engine.clearWorld = function() {', 'engine.blocks = {};'); expect(world_).toContain('engine.clearRuler()'); expect(world_).toContain('engine.disposeRopes()'); const end = SOURCE.slice(SOURCE.indexOf('_dispGeo(engine._netHelpers)')); expect(end).toContain('engine.clearRuler(true)'); expect(end).toContain('engine.disposeRopes()');
    expect(SOURCE).toMatch(/engine\.stepRuler\(dt\)/); expect(SOURCE).toMatch(/engine\.stepRopes\(dt\)/); expect(SOURCE).toMatch(/lesson\.ropes && engine\.createRopes/);
  });
});

describe('the Ruler card', () => {
  let root;
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  const state = (list, extra) => { const e = extra || {}, p = path(list, e.closed); return Object.assign({ points: list.map(at), path: p, phase: 'shown', mode: list.length > 2 ? 'round' : 'one', said: 'Said.', past: [] }, extra); };
  function mount(s, key, extra, bucket) {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } });
    const eng = Object.assign({ clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') },
      camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} },
      blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [], clearRuler: vi.fn(), setRuler: vi.fn(), useRuler: vi.fn(),
      _ruler: Object.assign({ id: 'ruler-1', mode: 'one', points: [], closed: false, phase: 'aim', path: null, choices: null, squares: false, task: null, past: [], said: '', tone: '' }, s) }, extra);
    window[ENGINE_KEY] = eng;
    const toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: key || 'volumeExplorer', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, rulerView: { id: 'ruler-1', turn: 1 }, objectivesOpen: !!extra, ...bucket } };
    const host = document.createElement('div'); document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(() => cfg.render(makeCtx({ toolData })))));
    return { host, eng, card: () => host.querySelector('.gw-ruler-card') };
  }
  const click = (el) => React.act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true }))), press = (m, id) => click(m.card().querySelector('[data-gw-ruler="' + id + '"]')), close = () => { React.act(() => root.unmount()); root = null; document.body.innerHTML = ''; };

  it('says what to aim at next, for a length and for a shape', () => {
    const next = (s) => { const t = mount(s).card().textContent; close(); return t; };
    expect(next({})).toContain('Aim at one end. Then press T.'); expect(next({ points: [V(0, 1, 0)] })).toContain('Aim at the other end. Then press T.'); expect(next({ mode: 'round' })).toContain('Aim at a corner of the shape.');
    expect(next(state([[0, 1, 0], [4, 1, 0]], { mode: 'round' }))).toContain('Aim at the next corner. Then press T.'); expect(next(state([[0, 1, 0], [4, 1, 0], [4, 1, 3]]))).toContain('or at the first one to close the shape'); expect(next(state([[0, 1, 0], [4, 1, 0], [4, 1, 3]], { closed: true }))).not.toContain('Then press T'); expect(next(state([[0, 1, 0], [4, 1, 0]]))).not.toContain('Then press T');
  });
  it('gives nothing away before the guess, on screen or to a screen reader', () => {
    const m = mount(state([[0, 1, 0], [5, 1, 2]], { phase: 'guess', choices: [4, 5, 6], said: 'How long is the slanted line?' })); expect(m.card().outerHTML.replace(/(?:d|viewBox|x|y|style|font-size)="[^"]*"/g, '')).not.toMatch(/5\.4/); expect(m.card().querySelector('.gw-ruler-size')).toBeNull();
    ['guess-4', 'guess-5', 'guess-6', 'show'].forEach((g) => press(m, g)); expect(m.eng.setRuler.mock.calls.map((c) => c[0].guess)).toEqual([4, 5, 6, 'show']);
  });
  it('shows the length and a drawing that keeps its proportions', () => {
    [[[0, 1, 0], [5, 1, 2]], [[5, 4, 0], [9, 1, 0]], [[0, 1, 0], [2, 1, 7]]].forEach((list) => {
      const m = mount(state(list)), side = ruler.side(at(list[0]), at(list[1])), svg = m.card().querySelector('svg.gw-ruler-map'), n = svg.querySelector('.gw-ruler-line').getAttribute('d').match(/-?[\d.]+/g).map(Number); expect(Math.hypot(n[2] - n[0], n[3] - n[1])).toBeCloseTo(side.length, 2);
      expect(m.card().querySelector('.gw-ruler-size').textContent).toContain(ruler.text(side.length, side.exact)); expect(svg.getAttribute('aria-label')).toContain(ruler.text(side.length, side.exact)); const box = svg.getAttribute('viewBox').split(' ').map(Number); [[n[0], n[1]], [n[2], n[3]]].forEach((e) => { expect(e[0]).toBeGreaterThanOrEqual(box[0]); expect(e[0]).toBeLessThanOrEqual(box[0] + box[2]); expect(e[1]).toBeGreaterThanOrEqual(box[1]); expect(e[1]).toBeLessThanOrEqual(box[1] + box[3]); }); close();
    });
  });
  it('stands a square on each side of the triangle, and the two small ones fill the big one', () => {
    const m = mount(state([[0, 1, 0], [5, 1, 2]], { squares: true })), area = (k) => { const n = m.card().querySelector('.gw-ruler-square-' + k).getAttribute('d').match(/-?[\d.]+/g).map(Number); let s = 0; for (let i = 0; i < 8; i += 2) s += n[i] * n[(i + 3) % 8] - n[(i + 2) % 8] * n[i + 1]; return Math.abs(s) / 2; };
    expect([area('a'), area('b'), area('c')].map((v) => +v.toFixed(2))).toEqual([25, 4, 29]); expect(m.card().textContent).toContain('5 × 5 + 2 × 2 = 29.'); press(m, 'squares'); expect(m.eng.setRuler.mock.calls[0][0]).toEqual({ squares: false });
  });
  it('shows the distance around and the area of a closed shape, and draws an open path too', () => {
    const m = mount(state([[0, 1, 0], [6, 1, 0], [6, 1, 2], [0, 1, 2]], { closed: true })); expect(m.card().querySelector('.gw-ruler-size').textContent).toBe('16 units around12 square units inside'); expect(m.card().querySelector('.gw-ruler-fill')).toBeTruthy(); expect(m.card().querySelector('svg').getAttribute('aria-label')).toContain('6 units, 2 units, 6 units, 2 units'); close();
    [[[0, 1, 0], [4, 1, 0], [4, 1, 3]], [[0, 1, 0], [2, 1, 0], [6, 1, 0]], [[0, 1, 0], [0, 4, 0], [0, 6, 0]]].forEach((list) => { const o = mount(state(list)); expect(o.card().querySelector('.gw-ruler-line'), JSON.stringify(list)).toBeTruthy(); expect(o.card().querySelector('.gw-ruler-fill')).toBeNull(); close(); });
    const bent = mount(state([[0, 1, 0], [4, 1, 0], [4, 5, 0], [4, 5, 3]])); expect(bent.card().querySelector('svg')).toBeNull();
  });
  it('switches between a length and a shape, takes a corner back, starts afresh, and closes', () => {
    const m = mount(state([[0, 1, 0], [4, 1, 0], [4, 1, 3]])); expect([...m.card().querySelectorAll('.gw-ruler-modes button')].map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']); ['one', 'back', 'fresh', 'start'].forEach((b) => press(m, b)); expect(m.eng.setRuler.mock.calls.map((c) => c[0])).toEqual([{ mode: 'one' }, { back: true }, { fresh: true }, { task: 'start' }]); click(m.card().querySelector('.gw-measure-close')); expect(m.eng.clearRuler).toHaveBeenCalledTimes(1);
  });
  it('asks for a length in words, and still says what to aim at after a miss', () => {
    const task = Object.assign({}, ruler.task(1), { turn: 1, count: 1, met: false }), m = mount(state([[0, 1, 0], [4, 1, 0]], { task })); expect(m.card().querySelector('.gw-points-ask').textContent).toBe('Make this: a slanted line of exactly 5 units 1 made so far'); expect(m.card().textContent).toContain('Aim at the other end. Then press T.'); expect(m.card().querySelector('.gw-ruler-modes')).toBeNull(); press(m, 'next'); press(m, 'stop'); expect(m.eng.setRuler.mock.calls.map((c) => c[0].task)).toEqual(['next', 'stop']);
  });
  it('brings a finding into view on a short card, with its size and clear of the heading', () => {
    const show = new Function(SOURCE.slice(SOURCE.indexOf('  function geometryShowFinding('), SOURCE.indexOf('  // The height that fills a scrolling window')) + 'return geometryShowFinding;')();
    const lay = (sizeAt, saidAt, withSize) => { const card = { scrollTop: 0, querySelector: () => ({ offsetHeight: 50 }), getBoundingClientRect: () => ({ top: 100, bottom: 400 }) }, place = (y, h) => () => ({ top: 100 + y - card.scrollTop, bottom: 100 + y + h - card.scrollTop }); show({ previousElementSibling: { className: withSize ? 'gw-angle-size gw-ruler-size' : 'gw-ruler-map', getBoundingClientRect: place(sizeAt, 30) }, getBoundingClientRect: place(saidAt, 80) }, card); return card.scrollTop; };
    expect([lay(100, 140, true), lay(220, 260, true), lay(220, 260, false)]).toEqual([0, 162, 202]); expect(() => show(null, null)).not.toThrow(); expect(SOURCE.match(/if \(s\.said\) geometryShowFinding\(said, /g)).toHaveLength(3);
  });
  it('ticks the goals of the lesson from the log', () => {
    const log = (spots) => [{ type: 'lesson_load', data: {} }].concat(spots.map((spot) => ({ type: 'ruler_measure', data: { spot } }))), goal = (spots) => { const m = mount({}, 'kiteHill', { sessionLog: log(spots) }), row = [...m.host.querySelectorAll('#gw-objective-panel .gw-objective-item')].find((el) => el.textContent.includes('last peg')), html = row ? row.outerHTML : ''; close(); return html; };
    expect(goal(['rope'])).toContain('still to do with Ruler (T)'); const after = goal(['rope', 'peg']); expect(after).not.toContain('still to do'); expect(after).toContain('Done');
  });
  describe('on a phone', () => {
    const wide = window.innerWidth;
    beforeEach(() => { window.innerWidth = 390; window.ontouchstart = null; });
    afterEach(() => { window.innerWidth = wide; delete window.ontouchstart; });
    it('has a Mark button that chooses the aimed corner, and says to tap it', () => {
      const m = mount({}, null, null, { touchMode: true }), mark = m.host.querySelector('.gw-touch-actions [data-gw-touch-action="ruler"]'); expect([mark.textContent, mark.getAttribute('aria-label')]).toEqual(['Mark', 'Choose the aimed corner for the ruler']); expect(m.card().textContent).toContain('Then tap Mark.'); expect(m.card().textContent).not.toContain('press T'); click(mark); expect(m.eng.useRuler).toHaveBeenCalled();
    });
  });
});
