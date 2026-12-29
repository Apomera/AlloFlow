// Geometry World: arriving in a lesson. The flight in used to stop short of the start, looking
// down at the ground, or drop the student outside the lesson if they moved during it. Now every
// lesson starts standing at its start point, facing the guide who opens it.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_geometryworld.js', SOURCE = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg, coach, lessons;
beforeAll(() => {
  resetStemLab(); cfg = loadTool(FILE, 'geometryWorld');
  coach = window.StemLab.geometryWorldAnswerCoaching;
  lessons = Object.entries(window.StemLab.geometryWorldWorksheets.presets()).filter(([, l]) => l.spawnPoint && !l.sandbox);
}, 120000);

function solidOf(lesson) {
  const set = new Set(), g = lesson.ground;
  (lesson.structures || []).forEach((s) => { const one = s.type !== 'fill', b = one ? [s.x, s.y, s.z, s.x, s.y, s.z] : [s.x1, s.y1, s.z1, s.x2, s.y2, s.z2]; for (let x = Math.min(b[0], b[3]); x <= Math.max(b[0], b[3]); x++) for (let y = Math.min(b[1], b[4]); y <= Math.max(b[1], b[4]); y++) for (let z = Math.min(b[2], b[5]); z <= Math.max(b[2], b[5]); z++) set.add([x, y, z].join()); });
  return (x, y, z) => set.has([x, y, z].join()) || (y === g.y && x >= g.xMin && x <= g.xMax && z >= g.zMin && z <= g.zMax);
}
const at = (solid, p) => solid(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z));

describe('where a lesson starts', () => {
  it('stands on the floor in the open, in every authored lesson', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(16);
    for (const [name, lesson] of lessons) {
      const solid = solidOf(lesson), { eye } = coach.arrivalView(lesson, solid);
      expect(at(solid, eye), name + ' eye').toBe(false); expect(at(solid, { ...eye, y: eye.y - 1 }), name + ' body').toBe(false);
      expect(at(solid, { ...eye, y: eye.y - 1.7 }), name + ' floor').toBe(true);
    }
  });
  it('faces the opening guide, a comfortable distance away', () => {
    for (const [name, lesson] of lessons) {
      const v = coach.arrivalView(lesson, solidOf(lesson)), p = lesson.npcs[0].position, dx = p[0] + 0.5 - v.eye.x, dz = p[2] + 0.5 - v.eye.z;
      let off = Math.abs(Math.atan2(dx, dz) - v.yaw) % (Math.PI * 2); if (off > Math.PI) off = Math.PI * 2 - off;
      expect(off * 180 / Math.PI, name + ' opening guide is off to the side').toBeLessThan(42);
      lesson.npcs.forEach((n) => expect(Math.hypot(n.position[0] + 0.5 - v.eye.x, n.position[2] + 0.5 - v.eye.z), name + ' ' + n.name).toBeGreaterThan(1.6));
      expect(Math.abs(v.pitch), name).toBeLessThan(0.27);
    }
  });
  it('flies in through open air', () => {
    for (const [name, lesson] of lessons) {
      const solid = solidOf(lesson), v = coach.arrivalView(lesson, solid);
      for (let s = 0; s <= 1; s += 0.01) expect(at(solid, { x: v.from.x + (v.eye.x - v.from.x) * s, y: v.from.y + (v.eye.y - v.from.y) * s, z: v.from.z + (v.eye.z - v.from.z) * s }), name + ' at ' + s.toFixed(2)).toBe(false);
    }
  });
  it('stands every guide on something', () => {
    for (const [name, lesson] of lessons) { const solid = solidOf(lesson); lesson.npcs.forEach((n) => { const [x, y, z] = n.position.map(Math.floor); expect(solid(x, y - 1, z), name + ': ' + n.name + ' floats').toBe(true); expect(solid(x, y, z), name + ': ' + n.name + ' is inside a block').toBe(false); }); }
  });
  it('copes with lessons a teacher made: no guides, no shapes, a raised floor, a wall ahead', () => {
    const north = coach.arrivalView({ spawnPoint: [3, 4, 5] });
    expect([north.eye, Math.round(north.look.x), north.look.z < 5]).toEqual([{ x: 3, y: 2.6, z: 5 }, 3, true]);
    expect(coach.arrivalView({}).eye).toEqual({ x: 2, y: 2.6, z: 2 });
    expect(coach.arrivalView({ spawnPoint: [0.5, 9, 0.5], ground: { y: 0 } }, (x, y, z) => y <= 3 && x === 0 && z === 0).eye.y).toBeCloseTo(5.6);
    // Two equal shapes, one of them behind a wall two steps away: look at the other.
    const wall = (x, y, z) => x === 2 && y <= 4 && Math.abs(z) < 4;
    const v = coach.arrivalView({ spawnPoint: [0.5, 2, 0.5], structures: [{ type: 'fill', x1: 8, y1: 1, z1: 0, x2: 9, y2: 2, z2: 1, block: 'gold' }, { type: 'fill', x1: -9, y1: 1, z1: 0, x2: -8, y2: 2, z2: 1, block: 'gold' }] }, wall);
    expect(Math.sin(v.yaw)).toBeLessThan(-0.7);
  });
});

describe('the flight in', () => {
  const lesson = { spawnPoint: [4, 3, 9], ground: { y: 0 }, npcs: [{ position: [4, 1, 14] }] };
  function flight(extra) {
    const engine = Object.assign({ camera: new THREE.PerspectiveCamera(75, 1.5, 0.1, 200), euler: new THREE.Euler(0, 0, 0, 'YXZ'), velocity: new THREE.Vector3(3, -4, 2), blocks: {}, moveState: {}, _currentLesson: lesson }, extra);
    new Function('engine', 'geometryArrivalView', sliceBetween(SOURCE, '        engine.beginArrival = function(lesson) {', '        // ── Clear My Blocks:', { file: FILE, label: 'arrival' }))(engine, coach.arrivalView);
    return engine;
  }
  const landed = (engine) => { const v = coach.arrivalView(lesson), look = new THREE.Vector3(); engine.camera.getWorldDirection(look); return engine._entryAnim === null && engine.camera.position.distanceTo(new THREE.Vector3(v.eye.x, v.eye.y, v.eye.z)) < 1e-9 && look.angleTo(new THREE.Vector3(v.look.x - v.eye.x, v.look.y - v.eye.y, v.look.z - v.eye.z)) < 1e-5 && engine.velocity.length() === 0 && new THREE.Quaternion().setFromEuler(engine.euler).angleTo(engine.camera.quaternion) < 1e-6; };
  it('lands exactly on the start, facing the lesson, in the same time on a fast or a slow computer', () => {
    for (const step of [1 / 60, 0.3]) {
      const engine = flight(); engine.beginArrival(lesson); let seconds = 0, last = Infinity;
      while (engine._entryAnim && seconds < 10) { engine.stepArrival(step); seconds += step; expect(engine.camera.position.y).toBeLessThanOrEqual(last + 1e-9); last = engine.camera.position.y; }
      expect(landed(engine)).toBe(true); expect(seconds).toBeGreaterThan(2.2); expect(seconds).toBeLessThan(2.8);
    }
  });
  it('goes straight to the start when the student begins to move, or clicks or taps in', () => {
    [{ moveState: { forward: true } }, { isLocked: true }, { _touchActive: true }].forEach((extra) => { const engine = flight(); engine.beginArrival(lesson); engine.stepArrival(0.3); Object.assign(engine, extra); engine.stepArrival(0.016); expect(landed(engine)).toBe(true); });
  });
  it('skips the flight when motion is reduced or animation is off', () => {
    [{ _rmHover: true }, { _ambientMotionEnabled: false }].forEach((extra) => { const engine = flight(extra); engine.beginArrival(lesson); engine.stepArrival(0.016); expect(landed(engine)).toBe(true); });
  });
  it('brings Home (H) back to that same place and view', () => {
    const engine = flight(); engine.camera.position.set(40, 30, 20); engine.camera.rotation.set(1, 1, 0); engine.returnToSpawn(); expect(landed(engine)).toBe(true);
  });
  it('holds still behind Home, and holds walking until it has landed', () => {
    expect(SOURCE).toMatch(/if \(engine\._entryAnim && !\(engine\._modalState && engine\._modalState\.showGeometryHome\)\) engine\.stepArrival\(arrivalSeconds\);/);
    expect(SOURCE).toContain('if (!engine._entryAnim && engine.isInputActive() &&');
  });
});

describe('the Position panel', () => {
  it('reads the same facing as the camera, with north toward −z', () => {
    const camera = new THREE.PerspectiveCamera(), look = new THREE.Vector3();
    for (let i = 0; i < 60; i++) {
      camera.rotation.set(Math.sin(i) * 1.4, i * 0.37 - 6, 0, 'YXZ'); camera.position.set(i - 30.5, 2.6, -i); camera.updateMatrixWorld(true); camera.getWorldDirection(look);
      const want = (Math.round(Math.atan2(look.x, -look.z) * 180 / Math.PI) + 360) % 360, got = coach.positionText({ camera }).split(',');
      expect(Math.min(Math.abs(got[3] - want), 360 - Math.abs(got[3] - want)), 'turn ' + i).toBeLessThanOrEqual(1);
      expect(got.slice(0, 3).map(Number)).toEqual([i - 31, 2, -i === 0 ? 0 : -i]);
    }
    expect(coach.positionText(null)).toBe('');
  });
  let root;
  beforeEach(() => { window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear(); vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] }); });
  afterEach(() => { if (root) React.act(() => root.unmount()); root = null; vi.useRealTimers(); delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  it('follows the student as they walk and turn, without waiting for anything else to happen', () => {
    const camera = new THREE.PerspectiveCamera(); camera.position.set(4, 2.6, 9);
    const eng = { clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') }, camera, blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: new THREE.Euler(), isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [], clock: { getElapsedTime: () => 0, getDelta: () => 0.016 }, logEvent() {}, sessionLog: [], geometryHomeLessons: [] };
    window[ENGINE_KEY] = eng;
    const host = document.body.appendChild(document.createElement('div')), toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: 'volumeExplorer', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, showCoordinates: true } };
    const ctx = makeCtx({ toolData, update: (b, k, val) => { toolData[b] = { ...toolData[b], [k]: val }; }, updateMulti: (b, patch) => { toolData[b] = { ...toolData[b], ...patch }; } });
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(() => cfg.render(ctx))));
    const panel = host.querySelector('.gw-coordinate-hud'), read = () => [...panel.querySelectorAll('[data-coordinate-kind="camera"] dd')].map((n) => n.textContent).join() + ' ' + panel.querySelector('.gw-coordinate-facing').textContent;
    expect(read()).toBe('4,2,9 FacingN0°');
    camera.position.set(11.2, 2.6, -3.5); camera.rotation.set(0, -Math.PI / 2, 0, 'YXZ'); React.act(() => { vi.advanceTimersByTime(200); });
    expect(read()).toBe('11,2,-4 FacingE90°');
    expect(panel.querySelector('[data-coordinate-kind="target"]')).toBeNull();
    eng._targetGrid = { x: 12, y: 1, z: -4 }; React.act(() => { vi.advanceTimersByTime(200); });
    expect([...panel.querySelectorAll('[data-coordinate-kind="target"] dd')].map((n) => n.textContent)).toEqual(['12', '1', '-4']);
  });
});

describe('name cards up close', () => {
  function cards() {
    const from = SOURCE.indexOf('  // A sprite\'s projected box in page pixels'), to = SOURCE.indexOf('  function geometryPaintGuideCompass(');
    return new Function(SOURCE.slice(from, to) + ';return {place: geometryPlaceGuideCard, hide: geometryHideCrossingCards};')();
  }
  const sprite = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })); s.scale.set(2.5, 0.625, 1); return s; };
  const guide = (x, z) => { const n = { data: { position: [x, 1, z] }, body: new THREE.Object3D(), label: sprite(), prompt: sprite(), qMark: sprite() }; n.body.position.set(x + 0.5, 1.75, z + 0.5); n.label.position.set(x + 0.5, 3.45, z + 0.5); return n; };
  const canvas = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 724 }) };
  const camera = () => { const c = new THREE.PerspectiveCamera(75, 1280 / 724, 0.1, 200); c.position.set(0.5, 2.6, 0.5); c.lookAt(0.5, 2.6, 20); c.updateMatrixWorld(true); return c; };
  it('shrink as the student comes near, so they stop covering the view', () => {
    const c = camera(), near = guide(0, 2), far = guide(0, 9), api = cards();
    api.place(near, c, 0); api.place(far, c, 0);
    expect(near.label.scale.x).toBeLessThan(1.5); expect(far.label.scale.x).toBe(2.5);
    expect(near.label.position.y).toBeLessThan(far.label.position.y); expect(near.label.position.y).toBeGreaterThan(3);
    expect(near.label.scale.x / near.label.scale.y).toBeCloseTo(4);
  });
  it('leave out a farther card that would print across a nearer guide, and bring it back when it clears', () => {
    const c = camera(), near = guide(0, 3), far = guide(0, 12), api = cards(), all = [near, far];
    all.forEach((n) => api.place(n, c, 0)); api.hide(all, c, canvas);
    expect([near.label.material.opacity, far.label.material.opacity]).toEqual([1, 0]);
    far.body.position.x += 9; far.label.position.x += 9; api.hide(all, c, canvas);
    expect(far.label.material.opacity).toBe(1);
  });
});
