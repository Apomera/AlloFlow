// Geometry World: the places round the built-in lessons (park, village, depot, market, farm, castle, school, quarry, fair, city, garden).
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, makeCtx, resetStemLab, loadTool } from './helpers/stem_widgets_smoke_harness.js';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_geometryworld.js', source = readFileSync(FILE, 'utf8'), ENGINE_KEY = '__geoWorldEngine';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const PLACES = ['park', 'village', 'depot', 'market', 'farm', 'castle', 'school', 'quarry', 'fair', 'city', 'garden'], engines = [];
let cfg, init, lessons;
beforeAll(() => {
  resetStemLab(); cfg = loadTool(FILE, 'geometryWorld'); lessons = window.StemLab.geometryWorldWorksheets.presets();
  const a = source.indexOf('        (function initLandscape() {'), b = source.indexOf('        // Soft cool sky rim light', a);
  if (a < 0 || b < a) throw Error('Missing landscape owner');
  init = new Function('engine', 'THREE', 'geometryWorldSrgbColor', source.slice(a, b));
}, 120000);
afterEach(() => engines.splice(0).forEach((e) => e.disposeLandscape()));
const ground = { xMin: -10, xMax: 14, zMin: -8, zMax: 20, y: 0, type: 'grass' };
function fixture(lesson, tier = 'saver', extra) {
  const e = Object.assign({ scene: new THREE.Scene(), blocks: {}, camera: { position: new THREE.Vector3(2, 2.6, 18) }, _currentLesson: Object.assign({ spawnPoint: [2, 2.6, 18] }, lesson), _renderProfile: { tier } }, extra);
  init(e, THREE, (T, hex) => new T.Color(hex).convertSRGBToLinear()); engines.push(e); e.refreshLandscape(lesson.ground || ground); return e;
}
const place = (e) => e._landscape.children.filter((m) => m.userData.gwLessonSetting), vertices = (e) => place(e).reduce((n, m) => n + m.geometry.attributes.position.count, 0);
function stray(e, g) {
  const out = { broken: 0, onFloor: 0, far: 0, buried: 0 }, v = new THREE.Vector3();
  e._landscape.updateMatrixWorld(true);
  place(e).forEach((m) => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
    const dx = Math.max(g.xMin - v.x, v.x - g.xMax - 1), dz = Math.max(g.zMin - v.z, v.z - g.zMax - 1), away = Math.max(dx, dz);
    if (![v.x, v.y, v.z].every(Number.isFinite)) out.broken++; if (away < -1e-3) out.onFloor++; if (away > 31.5) out.far++; if (v.y < -0.2) out.buried++;
  } });
  return out;
}
const NONE = { broken: 0, onFloor: 0, far: 0, buried: 0 };

describe('a place round the lesson', () => {
  it('is known by name for every built-in lesson that has one', () => {
    const named = Object.keys(lessons).filter((k) => lessons[k].setting); expect(named.length).toBeGreaterThanOrEqual(18); named.forEach((k) => expect(PLACES, k).toContain(lessons[k].setting)); expect([...new Set(named.map((k) => lessons[k].setting))].sort()).toEqual(PLACES.slice().sort());
  });
  it.each(PLACES)('%s stays off the lesson floor, inside the hills and within its drawing budget', (setting) => {
    ['saver', 'detail'].forEach((tier) => { const e = fixture({ setting }, tier); expect(stray(e, ground), tier).toEqual(NONE); expect(place(e).length).toBeGreaterThanOrEqual(5); expect(place(e).length).toBeLessThanOrEqual(14); expect(vertices(e)).toBeLessThan(tier === 'saver' ? 20000 : 60000); });
  });
  it('fits the real floor of every built-in lesson', () => Object.keys(lessons).filter((k) => lessons[k].setting).forEach((k) => { const e = fixture(lessons[k]); expect(stray(e, lessons[k].ground), k).toEqual(NONE); e.disposeLandscape(); }), 60000);
  it('is lighter in battery saver', () => PLACES.forEach((setting) => expect(vertices(fixture({ setting }, 'saver')), setting).toBeLessThan(vertices(fixture({ setting }, 'detail')))));
  it('never catches the crosshair', () => { const e = fixture({ setting: 'village' }); e.scene.updateMatrixWorld(true); const v = new THREE.Vector3(); place(e).forEach((m) => { m.geometry.computeBoundingBox(); m.geometry.boundingBox.getCenter(v).applyMatrix4(m.matrixWorld); expect(new THREE.Raycaster(new THREE.Vector3(v.x, 60, v.z), new THREE.Vector3(0, -1, 0)).intersectObject(m)).toEqual([]); }); });
  it('is left out for Free Build, for an unknown name, for a lesson without one, and when scenery is off', () => {
    [fixture({ setting: 'village', sandbox: true, builderGarden: false }), fixture({ setting: 'moonbase' }), fixture({}), fixture({ setting: 'village' }, 'saver', { _plainScenery: true })].forEach((e, i) => expect(place(e), 'case ' + i).toHaveLength(0));
  });
  it('is kept while nothing changes, and is cleared away in full when it does', () => {
    const e = fixture({ setting: 'farm' }), old = e._landscape; let gone = 0; const parts = place(e); parts.forEach((m) => m.geometry.addEventListener('dispose', () => gone++));
    e.refreshLandscape(ground); expect([e._landscape === old, gone]).toEqual([true, 0]); e._plainScenery = true; e.refreshLandscape(ground); expect([place(e).length, gone, e.scene.children.length, e._lessonSetting || null]).toEqual([0, parts.length, 1, null]);
    e._plainScenery = false; e.refreshLandscape(ground); expect(place(e)).toHaveLength(parts.length);
  });
});

describe('walking up to a building', () => {
  it('stops a student at the wall, and always lets someone out who is already inside', () => {
    PLACES.forEach((setting) => {
      const e = fixture({ setting }), walls = e._lessonSetting.walls; expect(walls.length, setting).toBeGreaterThan(0);
      walls.forEach((w) => { const x = (w[0] + w[1]) / 2, z = (w[2] + w[3]) / 2; expect(e.lessonSettingWallAt(x, 0.5, z), setting).toBe(true); expect(e.lessonSettingWallAt(x, w[4] + 0.1, z) && !walls.some((o) => o !== w && x > o[0] && x < o[1] && z > o[2] && z < o[3])).toBe(false); });
      const w = walls[0]; e.camera.position.set((w[0] + w[1]) / 2, 1, (w[2] + w[3]) / 2); const others = walls.slice(1).some((o) => w[0] + 0.1 > o[0] && w[0] + 0.1 < o[1] && (w[2] + w[3]) / 2 > o[2] && (w[2] + w[3]) / 2 < o[3]); if (!others) expect(e.lessonSettingWallAt(w[0] + 0.1, 0.5, (w[2] + w[3]) / 2)).toBe(false);
    });
  });
  it('never puts a wall over the lesson floor or its edge', () => Object.keys(lessons).filter((k) => lessons[k].setting).forEach((k) => { const g = lessons[k].ground, e = fixture(lessons[k]); e._lessonSetting.walls.forEach((w) => expect(w[1] <= g.xMin || w[0] >= g.xMax + 1 || w[3] <= g.zMin || w[2] >= g.zMax + 1, k).toBe(true)); e.disposeLandscape(); }));
  it('counts in both checks that move a student', () => expect(source.match(/engine\.lessonSettingWallAt && engine\.lessonSettingWallAt\(bx, by, bz\)/g)).toHaveLength(2));
});

describe('light, wind and the camera', () => {
  it('lights the windows at dusk and at night, not by day', () => {
    const e = fixture({ setting: 'village' }), lit = (sun) => { e.updateLessonSetting(0.1, sun); return e._lessonSetting.glow.map((m) => m.material.emissiveIntensity); };
    expect(e._lessonSetting.glow.length).toBeGreaterThan(0); expect(lit(1.12).every((v) => v === 0)).toBe(true); expect(lit(0.22).every((v) => v === 1)).toBe(true); lit(0.8).forEach((v) => { expect(v).toBeGreaterThan(0.1); expect(v).toBeLessThan(0.6); });
  });
  it('turns the windmill, and the big wheel slowly, unless motion is reduced', () => {
    const turned = ['farm', 'fair'].map((setting) => { const e = fixture({ setting }), spin = e._lessonSetting.spin, from = spin.rotation.z; e.updateLessonSetting(0.5, 1); const now = spin.rotation.z; e._ambientMotionEnabled = false; e.updateLessonSetting(0.5, 1); expect(spin.rotation.z, setting).toBe(now); return Math.abs(now - from); });
    expect(turned[0]).toBeGreaterThan(turned[1]); expect(turned[1]).toBeGreaterThan(0); expect(turned[1] * 2, 'less than a sixth of a turn in a second').toBeLessThan(Math.PI / 12);
  });
  it('keeps the big wheel round its hub, off the ground at every turn', () => {
    ['saver', 'detail'].forEach((tier) => { const e = fixture({ setting: 'fair' }, tier), spin = e._lessonSetting.spin, v = new THREE.Vector3(); let low = Infinity, far = 0; for (let k = 0; k < 8; k++) { spin.rotation.z = k * Math.PI / 4; e._landscape.updateMatrixWorld(true); const hub = spin.getWorldPosition(new THREE.Vector3()), p = spin.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(spin.matrixWorld); low = Math.min(low, v.y); far = Math.max(far, v.distanceTo(hub)); } } expect(low, tier).toBeGreaterThan(0.4); expect(far).toBeLessThan(8.6); });
  });
  it('steps aside only on the side a placed camera looks through, and comes back', () => {
    const e = fixture({ setting: 'castle' }), set = e._lessonSetting, seen = () => { e.updateLessonSetting(0.1, 1); return set.sides.map((s) => s.meshes.every((m) => m.visible)); };
    set.sides.forEach((side, i) => {
      e.camera.position.set(set.cx + side.n[0] * (side.half + 8), 6, set.cz + side.n[1] * (side.half + 8));
      e._viewPreset = 'free'; expect(seen()).toEqual([true, true, true, true]); e._viewPreset = 'front'; expect(seen()).toEqual([0, 1, 2, 3].map((n) => n !== i)); e._viewPreset = 'free'; expect(seen()).toEqual([true, true, true, true]);
    });
  });
});

describe('the Settings switch', () => {
  let root; afterEach(() => { if (root) React.act(() => root.unmount()); root = null; delete window[ENGINE_KEY]; document.body.innerHTML = ''; });
  it('redraws the world without the scenery, and remembers the choice', () => {
    window.THREE = new Proxy({}, { get: (_t, p) => (typeof p === 'symbol' ? undefined : function () { return {}; }) }); localStorage.clear();
    const v = () => ({ x: 0, y: 0, z: 0, distanceTo: () => 99, set() {}, clone() { return v(); }, toArray: () => [0, 0, 0], copy() { return this; }, sub() { return this; }, normalize() { return this; }, multiplyScalar() { return this; }, applyQuaternion() { return this; } }), floor = { xMin: 0 };
    const eng = window[ENGINE_KEY] = { clearWorld() {}, scene: { remove() {}, add() {}, children: [], background: { setRGB() {} }, fog: { color: { setRGB() {} } } }, renderer: { dispose() {}, domElement: document.createElement('canvas') }, camera: { position: v(), quaternion: { x: 0, y: 0, z: 0, w: 1, toArray: () => [0, 0, 0, 1] }, rotation: { x: 0, y: 0, z: 0 }, getWorldDirection: (o) => o || v(), updateProjectionMatrix() {}, lookAt() {} }, blocks: {}, npcs: [], _particles: [], _dimLines: [], _selectionGlows: [], _layerGhosts: [], moveState: {}, lookState: {}, euler: { x: 0, y: 0, z: 0, setFromQuaternion() {} }, isLocked: false, isInputActive: () => false, blockUnderCrosshair: () => null, loadLesson() {}, placeBlock() {}, removeBlock() {}, releaseInput() {}, getBlocksArr: () => [], refreshLandscape: vi.fn(), _currentLesson: { ground: floor } };
    const toolData = { _threeLoaded: true, geometryWorld: { worldActive: true, activeLesson: 'volumeExplorer', _introShownOnce: true, tutorialDismissed: true, showLessonIntro: false, touchMode: false, showGameSettings: true } }, host = document.createElement('div'); document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host); React.act(() => root.render(React.createElement(() => cfg.render(makeCtx({ toolData })))));
    const box = host.querySelector('[data-gw-scenery]'); expect([box.type, box.checked, box.closest('label').textContent]).toEqual(['checkbox', true, 'Scenery around the lesson']);
    eng.refreshLandscape.mockClear(); React.act(() => box.click()); expect(eng._plainScenery).toBe(true); expect(eng.refreshLandscape).toHaveBeenCalledWith(floor);
  });
});
