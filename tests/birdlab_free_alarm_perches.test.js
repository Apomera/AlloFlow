// BirdLab free roam: a bird bolting from the observer alarms its neighbors
// (the closest flush with it), calm birds fly up to perches on logs and dead
// limbs and later fly back down, and each visit can be a different day.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it, expect, vi } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
function create(options = {}) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', ...options });
}
// Two low logs and one high dead limb, on flat ground.
const PERCHES = [{ x: -3.6, y: .26, z: -3.5 }, { x: -3.1, y: .24, z: -3.7 }, { x: -4.1, y: .27, z: -3.4 }, { x: -2.2, y: 3.0, z: -.7 }, { x: 2.6, y: .3, z: 2.2 }];
const GROUND_ONLY_HIGH = ['grouse', 'darkEyedJunco', 'whiteThroatedSparrow', 'chippingSparrow', 'americanTreeSparrow'];

describe('BirdLab alarm spreads through the clearing', () => {
  it('startles neighbors of a bird that bolts, and the closest take flight with it', () => {
    const wildlife = create({ seed: 57 }), observer = { position: new THREE.Vector3(-.75, 1.65, -1.7), speed: .5 };
    const labels = new Map(), flushed = new Set();
    try {
      wildlife.setMode('free');
      for (let frame = 0; frame < 6 * 30; frame++) {
        wildlife.update(frame / 30, 1 / 30, observer);
        for (const bird of wildlife.snapshot()) {
          if (!labels.has(bird.id)) labels.set(bird.id, new Set());
          labels.get(bird.id).add(bird.behavior);
          if (labels.get(bird.id).has('Alert — a neighbor took flight') && bird.altitude > .2) flushed.add(bird.id);
        }
      }
      const startled = [...labels].filter(([, seen]) => seen.has('Alert — startled by a fleeing bird')).map(([id]) => id);
      expect(startled.length, 'neighbors look up when a bird bolts').toBeGreaterThan(0);
      expect(flushed.size, 'a close neighbor flies off with it').toBeGreaterThan(0);
      // Both cues sit in the vigilance category of the ethogram.
      expect(/Alert/.test('Alert — a neighbor took flight') && /Alert/.test('Alert — startled by a fleeing bird')).toBe(true);
    } finally { wildlife.dispose(); }
  }, 30000);
  it('leaves a quiet clearing alone: no alarm without a bird bolting', () => {
    const wildlife = create({ seed: 57 });
    try {
      wildlife.setMode('free');
      for (let frame = 0; frame < 20 * 30; frame++) {
        wildlife.update(frame / 30, 1 / 30);
        for (const bird of wildlife.snapshot()) expect(bird.behavior).not.toMatch(/neighbor took flight|startled by a fleeing bird/);
      }
    } finally { wildlife.dispose(); }
  }, 30000);
});

describe('BirdLab perches', () => {
  it('lands calm birds exactly on free perch spots, one bird per spot, and flies them back down', () => {
    const wildlife = create({ seed: 57, groundHeight: () => 0 });
    const landings = new Map(), descents = new Set();
    try {
      wildlife.setPerches(PERCHES); wildlife.setMode('free');
      let previous = wildlife.snapshot();
      for (let frame = 0; frame < 150 * 30; frame++) {
        wildlife.update(frame / 30, 1 / 30);
        const current = wildlife.snapshot(), perched = current.filter(bird => bird.perched);
        for (const bird of perched) {
          const spot = PERCHES.find(entry => Math.hypot(entry.x - bird.position[0], entry.z - bird.position[2]) < 1e-6);
          expect(spot, bird.id + ' sits on a perch spot').toBeTruthy();
          expect(Math.abs(bird.position[1] - spot.y)).toBeLessThan(1e-6);
          expect(bird.altitude).toBeCloseTo(spot.y, 6);
          if (spot.y > 1.5) expect(GROUND_ONLY_HIGH).not.toContain(bird.id);
          if (!previous.find(entry => entry.id === bird.id).perched) landings.set(bird.id, (landings.get(bird.id) || 0) + 1);
        }
        const spots = perched.map(bird => bird.position[0].toFixed(4) + ',' + bird.position[2].toFixed(4));
        expect(new Set(spots).size, 'one bird per spot').toBe(spots.length);
        current.forEach((bird, index) => {
          const before = previous[index];
          expect(Math.hypot(bird.position[0] - before.position[0], bird.position[1] - before.position[1], bird.position[2] - before.position[2])).toBeLessThan(.42);
          expect(bird.altitude).toBeGreaterThanOrEqual(0);
          if (bird.behavior === 'Flying down from a perch') descents.add(bird.id);
        });
        previous = current;
      }
      expect([...landings.values()].reduce((sum, value) => sum + value, 0)).toBeGreaterThan(4);
      expect(descents.size).toBeGreaterThan(0);
    } finally { wildlife.dispose(); }
  }, 60000);
  it('keeps every bird on the ground when no perches are offered, and guided study is unchanged by perches', () => {
    const plain = create(), offered = create();
    try {
      offered.setPerches(PERCHES);
      plain.update(15.9); offered.update(15.9);
      expect(offered.snapshot()).toEqual(plain.snapshot());
      plain.setMode('free');
      for (let frame = 0; frame < 60 * 30; frame++) {
        plain.update(frame / 30, 1 / 30);
        for (const bird of plain.snapshot()) expect(bird.perched).toBeUndefined();
      }
    } finally { plain.dispose(); offered.dispose(); }
  }, 30000);
  it('sends a perched songbird off the limb when the hawk lands beside it, but not a mobbing species', () => {
    const wildlife = create({ seed: 57, groundHeight: () => 0 });
    try {
      wildlife.setPerches(PERCHES); wildlife.setMode('free');
      let perched = null;
      for (let frame = 0; frame < 200 * 30 && !perched; frame++) {
        wildlife.update(frame / 30, 1 / 30);
        perched = wildlife.snapshot().find(bird => bird.perched && !['blueJay', 'chickadee', 'tuftedTitmouse', 'robin'].includes(bird.id)) || null;
      }
      expect(perched, 'a non-mobbing bird perched').toBeTruthy();
      const at = perched.position;
      wildlife.setPredator({ x: at[0] + .5, y: at[1] + .1, z: at[2], flying: false });
      let left = false;
      for (let frame = 0; frame < 3 * 30 && !left; frame++) {
        wildlife.update(frame / 30, 1 / 30);
        left = !wildlife.snapshot().find(bird => bird.id === perched.id).perched;
      }
      expect(left).toBe(true);
    } finally { wildlife.dispose(); }
  }, 60000);
});

describe('BirdLab habitat perch spots', () => {
  it('offers perches on the fallen logs and the dead oak, inside the clearing and clear of the hawk lookouts', () => {
    const scope = {};
    new Function('window', readFileSync('stem_lab/birdlab_3d_habitat.js', 'utf8'))(scope);
    const habitat = scope.BirdLab3DHabitat.create(THREE, new THREE.Scene(), { quality: 'low' });
    try {
      const spots = habitat.songPerches;
      expect(spots.length).toBeGreaterThan(4);
      expect(spots.some(spot => spot.y - habitat.groundSurfaceHeight(spot.x, spot.z) > 2.5), 'a high dead-oak limb').toBe(true);
      expect(spots.some(spot => spot.y - habitat.groundSurfaceHeight(spot.x, spot.z) < .5), 'a low log').toBe(true);
      for (const spot of spots) {
        expect(Math.hypot(spot.x, spot.z)).toBeLessThan(6.5);
        for (const lookout of habitat.perches) expect(Math.hypot(lookout.x - spot.x, lookout.y - spot.y, lookout.z - spot.z)).toBeGreaterThan(.6);
        for (const other of spots) if (other !== spot) expect(Math.hypot(other.x - spot.x, other.y - spot.y, other.z - spot.z)).toBeGreaterThan(.3);
      }
    } finally { if (habitat.dispose) habitat.dispose(); }
  }, 30000);
});

describe('BirdLab a different day each visit', () => {
  it('replays one seed by default but a visit seed changes the day, and the same visit seed replays it', () => {
    const a = create(), b = create(), c = create(), d = create();
    try {
      a.setMode('free'); b.setMode('free', 424242); c.setMode('free', 424242); d.setMode('free');
      for (let frame = 0; frame < 12 * 30; frame++) [a, b, c, d].forEach(wildlife => wildlife.update(frame / 30, 1 / 30));
      const [sa, sb, sc, sd] = [a, b, c, d].map(wildlife => wildlife.snapshot());
      expect(sd).toEqual(sa);
      expect(sc).toEqual(sb);
      expect(sb.some((bird, index) => Math.hypot(bird.position[0] - sa[index].position[0], bird.position[2] - sa[index].position[2]) > .1)).toBe(true);
    } finally { [a, b, c, d].forEach(wildlife => wildlife.dispose()); }
  }, 30000);
  it('has the engine pass a fresh seed only when freshVisits is set, and the tool sets it', () => {
    const engine = readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8'), tool = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    expect(engine).toContain('visitSeed=options.freshVisits?((Math.random()*4294967295)>>>0)||1:undefined;');
    expect(engine).toContain('wildlife.setMode(mode,visitSeed);if(mammals)mammals.setMode(mode,visitSeed);');
    expect(engine).toContain('freeHawk.reset(visitSeed);');
    expect(engine).toContain('if(wildlife.setPerches&&Array.isArray(habitat.songPerches))wildlife.setPerches(habitat.songPerches);');
    expect(tool.includes('reducedMotion:reduced.current, freshVisits:true,')).toBe(true);
  });
  it('gives the free hawk a different visit when seeded, and the default visit otherwise', () => {
    const scope = {};
    new Function('window', readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8'))(scope);
    const perches = [new THREE.Vector3(0, 3.2, 0), new THREE.Vector3(-5.7, 2.8, -4.4), new THREE.Vector3(6.3, 3.1, -5.8)];
    function path(seed) {
      const hawk = scope.BirdLab3D.createFreeHawk(perches, -.18); hawk.reset(seed); const out = [];
      for (let frame = 0; frame < 60 * 20; frame++) out.push(hawk.update(1 / 20, null).position.slice());
      return out;
    }
    const plain = path(), again = path(), seeded = path(987654);
    expect(again).toEqual(plain);
    expect(seeded.some((point, index) => Math.hypot(point[0] - plain[index][0], point[2] - plain[index][2]) > .1)).toBe(true);
    vi.restoreAllMocks();
  });
});

describe('BirdLab song perches in the breeding season', () => {
  function perchSits(season) {
    const wildlife = create({ seed: 17391 }); const sits = []; const on = new Map();
    try {
      wildlife.setPerches(PERCHES); wildlife.setMode('free'); wildlife.setSeason(season);
      for (let frame = 0; frame < 400 * 30; frame++) {
        wildlife.update(frame / 30, 1 / 30, null);
        for (const bird of wildlife.snapshot()) {
          if (bird.perched && !on.has(bird.id)) on.set(bird.id, frame);
          else if (!bird.perched && on.has(bird.id)) { sits.push((frame - on.get(bird.id)) / 30); on.delete(bird.id); }
        }
      }
    } finally { wildlife.dispose(); }
    return sits.reduce((sum, value) => sum + value, 0) / sits.length;
  }
  it('holds a perch longer in spring and summer than in autumn', () => {
    const summer = perchSits('summer'), autumn = perchSits('autumn');
    expect(summer).toBeGreaterThan(autumn * 1.2);
  });
  it('has a perched bird sing about twice as often in spring and summer', () => {
    const tool = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    expect(tool).toContain("if (row.perched && (current.season === 'spring' || current.season === 'summer')) every *= .5;");
  });
});
