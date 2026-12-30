// Geometry World: the guided tour. It used to circle one shape for twelve seconds. Now it shows the
// whole place from above, visits the guides by name, and ends where the student starts.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, tour, coach, lessons;
beforeAll(() => {
  resetStemLab(); cfg = loadTool(FILE, 'geometryWorld');
  coach = window.StemLab.geometryWorldAnswerCoaching; tour = coach.tour;
  lessons = Object.entries(window.StemLab.geometryWorldWorksheets.presets()).filter(([, l]) => l.spawnPoint && !l.sandbox);
}, 120000);

function solidOf(lesson) {
  const set = new Set(), g = lesson.ground;
  (lesson.structures || []).forEach((s) => { const one = s.type !== 'fill', b = one ? [s.x, s.y, s.z, s.x, s.y, s.z] : [s.x1, s.y1, s.z1, s.x2, s.y2, s.z2]; for (let x = Math.min(b[0], b[3]); x <= Math.max(b[0], b[3]); x++) for (let y = Math.min(b[1], b[4]); y <= Math.max(b[1], b[4]); y++) for (let z = Math.min(b[2], b[5]); z <= Math.max(b[2], b[5]); z++) set.add([x, y, z].join()); });
  return (x, y, z) => set.has([x, y, z].join()) || (y === g.y && x >= g.xMin && x <= g.xMax && z >= g.zMin && z <= g.zMax);
}
const at = (solid, p) => solid(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)), mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });

describe('where the tour stops', () => {
  it('shows the whole place, up to six guides in their own order, and the start', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(19);
    for (const [name, lesson] of lessons) {
      const stops = tour.stops(lesson, solidOf(lesson)), names = lesson.npcs.map((n) => n.name), met = stops.slice(1, -1).map((s) => s.name);
      expect([stops[0].kind, stops.at(-1).kind, met.length], name).toEqual(['whole', 'start', Math.min(6, names.length)]);
      expect(met, name).toEqual(names.filter((n) => met.includes(n))); expect([met[0], met.at(-1)], name).toEqual([names[0], names.at(-1)]);
      const start = coach.arrivalView(lesson, solidOf(lesson)); expect(stops.at(-1).eye, name).toEqual(start.eye);
    }
  });
  it('stands in the open over the floor, near the guide, with nothing in between', () => {
    for (const [name, lesson] of lessons) {
      const solid = solidOf(lesson), g = lesson.ground;
      tour.stops(lesson, solid).forEach((s) => {
        expect(at(solid, s.eye), name + ': ' + s.name).toBe(false);
        if (s.kind === 'whole') expect(s.eye.y, name).toBeGreaterThan(g.y + 7);
        if (s.kind !== 'guide') return;
        const n = lesson.npcs.find((p) => p.name === s.name), head = { x: n.position[0] + 0.5, y: n.position[1] + 1.3, z: n.position[2] + 0.5 }, d = Math.hypot(head.x - s.eye.x, head.z - s.eye.z);
        expect(d, name + ': ' + s.name).toBeGreaterThan(3); expect(d).toBeLessThan(7.5); expect(s.eye.x >= g.xMin && s.eye.x <= g.xMax + 1 && s.eye.z >= g.zMin && s.eye.z <= g.zMax + 1, name + ': ' + s.name + ' leaves the floor').toBe(true);
        for (let t = 0; t < 0.9; t += 0.02) expect(at(solid, mix(s.eye, head, t)), name + ': something hides ' + s.name).toBe(false);
        const look = new THREE.Vector3(s.look.x - s.eye.x, s.look.y - s.eye.y, s.look.z - s.eye.z); expect(look.angleTo(new THREE.Vector3(head.x - s.eye.x, head.y - s.eye.y, head.z - s.eye.z)) * 180 / Math.PI, name + ': ' + s.name + ' is off to the side').toBeLessThan(20);
      });
    }
  });
  it('never flies through a block', () => {
    for (const [name, lesson] of lessons) {
      const solid = solidOf(lesson), stops = tour.stops(lesson, solid);
      for (let i = 1; i < stops.length; i++) { const way = tour.flight(stops[i - 1].eye, stops[i].eye, solid); expect(way, name + ' to ' + stops[i].name).toBeTruthy(); expect(way.seconds).toBeLessThanOrEqual(4); for (let t = 0; t <= 1; t += 0.005) expect(at(solid, tour.point(stops[i - 1].eye, stops[i].eye, way.lift, t)), name + ' to ' + stops[i].name).toBe(false); }
    }
  });
  it('says there is no way when a roof is over the student', () => expect(tour.flight({ x: 0.5, y: 2.6, z: 0.5 }, { x: 9.5, y: 2.6, z: 0.5 }, (x, y) => y === 4 || (x === 5 && y < 4))).toBeNull());
  it('copes with a lesson that has no guides, no floor or no shapes', () => {
    [{}, { spawnPoint: [1, 2, 1] }, { npcs: [null, { name: 'A' }, { name: 'B', position: ['x', 1, 1] }] }, { ground: { xMin: 0, xMax: 4, zMin: 0, zMax: 4, y: 3 }, structures: [null, { x: 1, y: 4, z: 1 }] }].forEach((l) => { const s = tour.stops(l); expect(s.map((p) => p.kind)).toEqual(['whole', 'start']); s.forEach((p) => Object.values(p.eye).concat(Object.values(p.look)).forEach((v) => expect(Number.isFinite(v)).toBe(true))); });
  });
  it('lets a guide say one or two whole sentences, and never more than fit on the card', () => {
    expect(tour.words('Welcome! Count the cubes in one layer first. Then count the layers. Good luck!')).toBe('Welcome! Count the cubes in one layer first.'); expect(tour.words('')).toBe(''); expect(tour.words('A height of 2.5 units'.repeat(20)).length).toBeLessThanOrEqual(130);
    for (const [name, lesson] of lessons) tour.stops(lesson, solidOf(lesson)).forEach((s) => { expect(s.say.length, name).toBeLessThanOrEqual(130); if (s.kind === 'guide') expect(s.say.length, name + ': ' + s.name).toBeGreaterThan(8); });
  });
});

describe('the tour in the world', () => {
  const lesson = { title: 'Small', description: 'A small place.', spawnPoint: [10, 2, 18], ground: { xMin: 0, xMax: 20, zMin: 0, zMax: 20, y: 0 }, structures: [{ type: 'fill', x1: 9, y1: 1, z1: 9, x2: 11, y2: 5, z2: 11, block: 'gold' }], npcs: [{ name: 'Ada', position: [6, 1, 14], dialogue: 'Look at my tower.' }, { name: 'Ben', position: [14, 1, 5], dialogue: 'I stand behind it.' }] };
  function world(extra) {
    const calls = { step: vi.fn(), active: vi.fn(), paused: vi.fn(), said: vi.fn() }, solid = solidOf(lesson), engine = Object.assign({ camera: new THREE.PerspectiveCamera(75, 1.5, 0.1, 200), euler: new THREE.Euler(0, 0, 0, 'YXZ'), velocity: new THREE.Vector3(), moveState: {}, releaseInput: vi.fn(), _currentLesson: lesson, blocks: new Proxy({}, { get: (_t, k) => typeof k === 'string' && solid(...k.split(',').map(Number)) }) }, extra);
    window.THREE = THREE;
    const code = sliceBetween(SOURCE, '        engine.startGuidedTour = function() {', '        // ── Camera view presets:', { file: FILE, label: 'tour' }), home = sliceBetween(SOURCE, '        engine.beginArrival = function(lesson) {', '        // ── Clear My Blocks:', { file: FILE, label: 'arrival' });
    new Function('engine', 'geometryArrivalView', 'geometryTourStops', 'geometryTourFlight', 'geometryTourPoint', 'setViewPreset', 'setGuidedTourStep', 'setGuidedTourActive', 'setGuidedTourPaused', 'guidedTourSteps', 'announceToSR', '__alloT', '__alloFill', home + code)(engine, coach.arrivalView, tour.stops, tour.flight, tour.point, () => {}, calls.step, calls.active, calls.paused, ['The whole place', 'Here you start'], calls.said, (_k, t) => t, (t) => t);
    engine.returnToSpawn(); return { engine, calls };
  }
  const run = (engine, until, step = 0.05) => { let s = 0; while (engine._guidedTour && !until(engine._guidedTour) && s < 120) { engine.stepGuidedTour(step); s += step; } return s; }, V = (p) => new THREE.Vector3(p.x, p.y, p.z);

  it('starts from where the student stands, and visits every stop in turn until it lets go at the start', () => {
    const { engine, calls } = world(), from = engine.camera.position.clone(); expect(engine.startGuidedTour()).toBe(true); expect(engine.camera.position.distanceTo(from)).toBeLessThan(1e-9); expect(engine.releaseInput).toHaveBeenCalled(); expect(engine.startGuidedTour()).toBe(false);
    const stops = engine._guidedTour.stops, seen = []; stops.forEach((s, i) => { run(engine, (t) => t.index === i && !t.flight); seen.push(engine.camera.position.distanceTo(V(s.eye))); const look = engine.camera.getWorldDirection(new THREE.Vector3()); expect(look.angleTo(V(s.look).sub(V(s.eye)))).toBeLessThan(1e-3); });
    expect(Math.max(...seen)).toBeLessThan(1e-6); run(engine, () => false); expect(engine._guidedTour).toBeNull(); expect(calls.active.mock.calls.at(-1)).toEqual([false]); expect(calls.step.mock.calls.map((c) => c[0])).toEqual([0, 1, 2, 3, 0]); const v = coach.arrivalView(lesson, solidOf(lesson)); expect(engine.camera.position.distanceTo(V(v.eye))).toBeLessThan(1e-9);
  });
  it('moves smoothly and never through the tower', () => {
    const { engine } = world(), solid = solidOf(lesson); engine.startGuidedTour(); let last = engine.camera.position.clone(); run(engine, () => { const now = engine.camera.position; expect(now.distanceTo(last)).toBeLessThan(2.2); expect(at(solid, now)).toBe(false); last = now.clone(); return false; });
  });
  it('gives more time to longer texts, waits while it is paused, and goes on with Next', () => {
    const { engine } = world(); engine.startGuidedTour(); run(engine, (t) => t.index === 1 && !t.flight); const short = run(engine, (t) => t.index === 2); engine.stopGuidedTour(false); engine.startGuidedTour(); engine._guidedTour.stops[1].say = 'word '.repeat(15).trim(); run(engine, (t) => t.index === 1 && !t.flight); expect(run(engine, (t) => t.index === 2)).toBeGreaterThan(short + 2);
    engine.pauseGuidedTour(true); const here = engine.camera.position.clone(); for (let i = 0; i < 400; i++) engine.stepGuidedTour(0.1); expect([engine._guidedTour.index, engine.camera.position.distanceTo(here)]).toEqual([2, 0]); engine.pauseGuidedTour(false); engine.goToTourStop(3); expect(engine._guidedTour.index).toBe(3); engine.goToTourStop(4); expect(engine._guidedTour).toBeNull();
  });
  it('goes straight from stop to stop when motion is reduced', () => {
    const { engine } = world({ _ambientMotionEnabled: false }); engine.startGuidedTour(); const stops = engine._guidedTour.stops, places = new Set(); run(engine, () => { places.add(engine.camera.position.toArray().map((v) => v.toFixed(4)).join()); return false; }); expect(places.size).toBeLessThanOrEqual(stops.length); expect(places.size).toBeGreaterThan(2);
  });
  it('leaves the student next to the guide, but never in the air', () => {
    const { engine } = world(), home = engine.camera.position.clone(); engine.startGuidedTour(); run(engine, (t) => t.index === 1 && !t.flight); const there = engine.camera.position.clone(); engine.stopGuidedTour(false); expect(engine.camera.position.distanceTo(there)).toBe(0); expect(new THREE.Quaternion().setFromEuler(engine.euler).angleTo(engine.camera.quaternion)).toBeLessThan(1e-6);
    engine.startGuidedTour(); run(engine, (t) => t.index === 0 && !t.flight); expect(engine.camera.position.y).toBeGreaterThan(7); engine.stopGuidedTour(false); expect(engine.camera.position.distanceTo(home)).toBeLessThan(1e-9);
    engine.startGuidedTour(); run(engine, (t) => t.index === 1 && t.flight && t.flight.elapsed > 0.5); engine.stopGuidedTour(false); expect(engine.camera.position.distanceTo(home)).toBeLessThan(1e-9);
  });
  it('does not move the student when another lesson has been loaded in the meantime', () => { const { engine } = world(); engine.startGuidedTour(); engine._currentLesson = { spawnPoint: [99, 2, 99] }; engine.stopGuidedTour(false); expect(engine.camera.position.x).toBeLessThan(50); });
  it('is stepped by the world, and stops as soon as the student takes over', () => expect(SOURCE).toMatch(/if \(engine\.isInputActive\(\)\) \{\s*engine\.stopGuidedTour\(false\);\s*\} else \{\s*engine\.stepGuidedTour\(dt\);/));
});

describe('the tour card', () => {
  it('has a place of its own: the goal and position cards step aside on small screens only', () => { expect(SOURCE).toContain('@media(max-width:899px){#geoworld-fs-workspace#geoworld-fs-workspace:has(.gw-tour-overlay) :is(.gw-learning-compass,.gw-coordinate-hud){visibility:hidden!important}}'); expect(SOURCE).toMatch(/@media\(max-height:500px\) and \(orientation:landscape\)\{\.gw-tour-overlay\{top:auto;bottom:6px/); });
  let root;
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); });
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  it('is not there without a tour, and its button is in the settings', () => {
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } }), startGuidedTour = vi.fn();
    window[ENGINE_KEY] = { clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') }, camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} }, blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [], startGuidedTour, stopGuidedTour: vi.fn() };
    const host = document.body.appendChild(document.createElement('div')), toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: 'volumeExplorer', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, showGameSettings: true, gameSettingsCategory: 'view' } };
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(() => cfg.render(makeCtx({ toolData }))))); expect(host.querySelector('.gw-tour-overlay')).toBeNull();
    const button = [...host.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Start guided explore tour'); expect(button).toBeTruthy(); React.act(() => button.dispatchEvent(new MouseEvent('click', { bubbles: true }))); expect(startGuidedTour).toHaveBeenCalledTimes(1);
  });
  it('names the stop, and has Next, Pause and Exit', () => {
    const card = sliceBetween(SOURCE, "        guidedTourActive && worldActive && engine && tourStop && el('div', {", '        // ── Tutorial overlay (first-time users) ──', { file: FILE, label: 'tour card' }).replace(/,\s*$/, ''), stops = [{ kind: 'whole', say: 'A small place.' }, { kind: 'guide', name: 'Ada', say: 'Look at my tower.' }, { kind: 'start', say: '' }];
    const show = (step, paused) => { const engine = { _guidedTour: { index: step }, goToTourStop: vi.fn(), pauseGuidedTour: vi.fn(), stopGuidedTour: vi.fn() }, node = new Function('el', 'guidedTourActive', 'worldActive', 'engine', 'tourStop', 'tourStops', 'guidedTourStep', 'guidedTourPaused', 'guidedTourSteps', 'tourButton', '__alloT', 'return ' + card)(React.createElement, true, true, engine, stops[step], stops, step, paused, ['The whole place', 'Here you start'], {}, (_k, t) => t), host = document.body.appendChild(document.createElement('div')); root = ReactDOMClient.createRoot(host); React.act(() => root.render(node)); const out = { engine, text: host.querySelector('[role="status"]').textContent, count: host.textContent.includes((step + 1) + ' / 3'), press: (id) => React.act(() => host.querySelector('[data-gw-tour="' + id + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))), label: (id) => host.querySelector('[data-gw-tour="' + id + '"]').textContent }; return out; };
    const a = show(1, false); expect([a.text, a.count, a.label('next'), a.label('pause'), a.label('exit')]).toEqual(['AdaLook at my tower.', true, 'Next', 'Pause', 'Exit tour']); a.press('next'); expect([a.engine.pauseGuidedTour.mock.calls[0][0], a.engine.goToTourStop.mock.calls[0][0]]).toEqual([false, 2]); a.press('pause'); expect(a.engine.pauseGuidedTour).toHaveBeenLastCalledWith(true); a.press('exit'); expect(a.engine.stopGuidedTour).toHaveBeenCalledWith(false); React.act(() => root.unmount());
    const b = show(0, true); expect([b.text, b.label('pause')]).toEqual(['The whole placeA small place.', 'Go on']); React.act(() => root.unmount()); const c = show(2, false); expect([c.text.startsWith('Here you start'), c.label('next')]).toEqual([true, 'Start exploring']);
  });
});
