// The energy wall shows students numbers, and the path and the trees must never get in the
// way of the ride. These tests run the tool's own source on every ready-made layout.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const source = readFileSync('stem_lab/stem_tool_coasterlab.js', 'utf8');
const cut = (from, to) => {
  const start = source.indexOf(from), end = source.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error('coaster source moved: ' + from);
  return source.slice(start, end);
};
const line = pattern => source.match(pattern)[0];
const lab = new Function('THREE', [
  'let TRAIN_CARS = 5, design, track, analysis, friction = true;',
  'const LIM = { gvMax: 6.0, gvMin: -1.5, glat: 1.3 }; const fmt = (x, d = 1) => x == null ? "" : x.toFixed(d);',
  line(/const M = \d+;/), line(/const G0\s*=[^;]+;/), line(/const LIFT_V = [^;]+;/), line(/const MU_ROLL = [^;]+;/),
  line(/const K_DRAG = [^;]+;/), line(/const BRAKE_LEN = [^;]+;/), line(/const BRAKE_DECEL = [^;]+;/), line(/const EMPTY_DRAG = [^;]+;/),
  cut('const WORLDS = {', 'const VISUAL_THEMES'), 'let world = WORLDS.earth;'.replace(/^let world.*$/, source.includes('\nlet world = ') ? '' : 'let world = WORLDS.earth;'),
  cut('function defaultDesign(){', '/* @clab-design-normalize-start */'),
  cut('/* @clab-design-normalize-start */', '/* @clab-design-normalize-end */'),
  cut('function computeTrackData(pts){', 'function frameAt('),
  cut('function idealV2(i){', 'function idealGV(i){'), cut('function idealGV(i){', 'const HEAT_RAMP'), cut('function idealGLat(i){', 'function rampColor'),
  cut('/* @clab-geometry-preflight-start', '/* @clab-geometry-preflight-end */'),
  cut('function analyze(){', '/* ---------------- certification UI'),
  cut('/* @clab-elements-start', '/* @clab-piece-plan-end */'),
  cut('/* @clab-wall-start */', '/* @clab-wall-end */'),
  'const station = { position: new THREE.Vector3(), rotation: { y: 0 } }, ferrisWheel = { position: new THREE.Vector3(), rotation: { y: -0.34 } }, FERRIS_KEEPOUT = 26, FERRIS_HOME = new THREE.Vector3(110, 0, -94);',
  cut('function placeFerrisWheel(ctr, rad){', '/* @clab-infield-start */'),
  cut('function insideForecourt(x,z){', '/* @clab-station-foundation-start */'),
  'const WALK_CLEAR = 6;', cut('function walkRoute(ctr, rad){', 'let walkLookout = null;'),
  'const MAT = { leaf: {} };', cut('function paintCrown(geo, shade){', 'const treeGroup = new THREE.Group();'),
  'function load(d){ design = normalizeDesign(JSON.parse(JSON.stringify(d))); track = computeTrackData(design.points); analysis = analyze(); }',
  'return { load, forecastTrack, wallColumns, walkRoute, placeFerrisWheel, insideForecourt, station, ferrisWheel, TEMPLATES, randomDesign, pineGeometry, crownGeometry, M, G0, LIFT_V, WALL_STEP, get track(){ return track; }, get design(){ return design; } };'
].join('\n'))(THREE);

const ready = Object.entries(lab.TEMPLATES);
const wall = () => lab.wallColumns(lab.track, lab.forecastTrack(lab.track, true), lab.forecastTrack(lab.track, false), lab.M, lab.WALL_STEP);

describe('Energy wall', () => {
  it.each(ready)('%s: height, motion and heat always stack up to the energy given', (_, make) => {
    lab.load(make());
    const cols = wall();
    expect(cols.length).toBeGreaterThan(200);
    cols.forEach((c, k) => {
      expect(c.left).toBeGreaterThanOrEqual(c.rail - 1e-6);
      expect(c.given).toBeGreaterThanOrEqual(c.left - 1e-6);
      if (k) expect(c.given).toBeGreaterThanOrEqual(cols[k - 1].given - 1e-9);   // energy is never un-given
    });
  });

  it('without friction, only the brakes make heat', () => {
    lab.load(ready[0][1]());
    const ideal = lab.forecastTrack(lab.track, false), cols = lab.wallColumns(lab.track, ideal, ideal, lab.M, lab.WALL_STEP);
    const brakes = lab.track.L - 60, before = cols.filter(c => lab.track.s[c.i] < brakes);
    expect(Math.max(...before.map(c => c.given - c.left))).toBeLessThan(0.05);
    expect(cols[cols.length - 1].given - cols[cols.length - 1].left).toBeGreaterThan(3);
  });

  it('a lifted train is given the height of the lift plus its creeping speed', () => {
    lab.load(lab.TEMPLATES.looper ? lab.TEMPLATES.looper() : ready[0][1]());
    const cols = wall(), crest = Math.max(...lab.track.y);
    expect(cols[cols.length - 1].given).toBeCloseTo(crest + lab.LIFT_V ** 2 / (2 * lab.G0), 0);
  });

  it('the blue part is v²/2g', () => {
    lab.load(ready[0][1]());
    const run = lab.forecastTrack(lab.track, true);
    for (const c of wall()) expect(c.left - c.rail).toBeCloseTo(run.v2[c.i] / (2 * lab.G0), 4);
  });

  it('stops where the train stops', () => {
    // raise a late hill until the train can only just not clear it
    let run = null;
    for (const share of [0.99, 0.97, 0.95, 0.92, 0.88, 0.84]) {
      const d = ready[0][1](), top = Math.max(...d.points.map(p => p.y));
      d.points[Math.floor(d.points.length * 0.7)].y = top * share;
      lab.load(d); run = lab.forecastTrack(lab.track, true);
      if (run.stallIdx > 0) break;
    }
    expect(run.stallIdx).toBeGreaterThan(0);
    const cols = wall();
    expect(cols[cols.length - 1].i).toBe(run.stallIdx);
    expect(cols[cols.length - 1].left - cols[cols.length - 1].rail).toBeLessThan(0.5);
  });
});

describe('The path to the fair', () => {
  const plan = () => {
    const box = new THREE.Box3(); for (let i = 0; i < lab.M; i += 20) box.expandByPoint(lab.track.pos[i]);
    const ctr = box.getCenter(new THREE.Vector3()), rad = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
    const T = lab.track.T[0], turn = Math.atan2(-T.z, T.x);
    lab.station.position.copy(lab.track.pos[0]).add(new THREE.Vector3(-Math.sin(turn) * 2.6, 0, -Math.cos(turn) * 2.6)); lab.station.rotation.y = turn;
    lab.placeFerrisWheel(ctr, rad);
    return lab.walkRoute(ctr, rad);
  };
  const clear = (route, room) => { for (const p of route) for (const q of lab.track.pos) if (Math.hypot(p.x - q.x, p.z - q.z) < room) return false; return true; };
  it('reaches the station of every ready-made layout without coming near the track', () => {
    for (const [name, make] of ready) {
      lab.load(make());
      const route = plan();
      expect(route, name).toBeTruthy();
      expect(route.lookout, name).toBeNull();
      expect(route.spots.every(p => Number.isFinite(p.x) && Number.isFinite(p.z)), name).toBe(true);
      expect(clear(route.spots, 5.5), name).toBe(true);
    }
  });
  it('finds a way on nearly every random layout, starting from a lookout when the station faces inward', () => {
    let built = 0, lookouts = 0, missing = 0;
    for (let seed = 1; seed <= 40; seed++) {
      let raw = null;
      try { raw = lab.randomDesign(seed); lab.load(raw.design || raw); } catch { continue; }
      const route = plan();
      if (!route) { missing++; continue; }
      built++;
      expect(clear(route.spots, 5.5), 'seed ' + seed).toBe(true);
      if (route.lookout) { lookouts++; expect(clear([route.lookout], 11), 'lookout, seed ' + seed).toBe(true); }
    }
    expect(built, `${built} built, ${lookouts} from a lookout, ${missing} without`).toBeGreaterThan(30);
    expect(missing).toBeLessThan(4);
  });
});

describe('Tree crowns', () => {
  it('are shaded, finite, and dark underneath', () => {
    for (const [name, geo] of [['pine', lab.pineGeometry()], ['crown', lab.crownGeometry()]]) {
      const p = geo.attributes.position, c = geo.attributes.color, n = geo.attributes.normal;
      expect(c.count, name).toBe(p.count);
      expect([...p.array, ...c.array, ...n.array].every(Number.isFinite), name).toBe(true);
      const mean = test => { let sum = 0, count = 0; for (let i = 0; i < p.count; i++) if (test(p.getY(i))) { sum += c.getY(i); count++; } return sum / count; };
      geo.computeBoundingBox(); const { min, max } = geo.boundingBox, mid = (min.y + max.y) / 2;
      expect(mean(y => y > mid), name).toBeGreaterThan(mean(y => y < mid) * 1.1);
      expect(Math.max(max.x, -min.x), name).toBeLessThan(1.15);
    }
  });
});
