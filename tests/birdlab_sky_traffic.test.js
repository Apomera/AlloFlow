// BirdLab free roam: now and then birds cross the sky over the clearing.
// Crows all year, soaring turkey vultures outside winter, goose V's mostly on
// spring and autumn migration. Nothing flies in guided study or under reduced motion.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it, expect } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const scope = {};
new Function('window', readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8'))(scope);
const observer = { x: 0, z: 0 };
function run(ctx, seconds, seed = 4242) {
  const sky = scope.BirdLab3D.createSkyTraffic(THREE); sky.reset(seed);
  const crossings = [], frames = [];
  let current = null;
  for (let frame = 0; frame < seconds * 20; frame++) {
    sky.update(1 / 20, { active: true, season: 'summer', lighting: 'daylight', raining: false, observer, ground: 0, ...ctx });
    const state = sky.snapshot();
    if (state && (!current || state.t < current.t)) crossings.push(state);
    current = state; frames.push(state);
  }
  return { sky, crossings, frames };
}
const kinds = (crossings) => new Set(crossings.map((crossing) => crossing.kind));

describe('BirdLab birds crossing the sky', () => {
  it('sends a first crossing soon after arrival and more every minute or so', () => {
    const { crossings } = run({}, 600);
    expect(crossings.length).toBeGreaterThanOrEqual(6);
    expect(crossings.length).toBeLessThanOrEqual(16);
  });
  it('matches the season, light and weather', () => {
    const summer = kinds(run({ season: 'summer' }, 1800).crossings);
    expect(summer.has('crow')).toBe(true); expect(summer.has('vulture')).toBe(true); expect(summer.has('goose')).toBe(false);
    const autumn = kinds(run({ season: 'autumn' }, 1800).crossings);
    expect(autumn.has('goose')).toBe(true);
    expect(kinds(run({ season: 'winter' }, 1800).crossings).has('vulture')).toBe(false);
    expect(kinds(run({ lighting: 'dawn' }, 1800).crossings).has('vulture')).toBe(false);
    const rain = run({ raining: true }, 1800).crossings;
    expect([...kinds(rain)]).toEqual(['crow']);
  });
  it('flies smoothly overhead, out of reach of the clearing, and fades in at the ends', () => {
    const { frames } = run({ season: 'autumn' }, 900);
    for (let index = 1; index < frames.length; index++) {
      const before = frames[index - 1], now = frames[index];
      if (!before || !now || now.t < before.t) continue;
      now.positions.forEach((point, bird) => {
        expect(point[1]).toBeGreaterThan(20);
        expect(Math.hypot(point[0] - before.positions[bird][0], point[2] - before.positions[bird][2])).toBeLessThan(1.2);
      });
    }
    const geese = frames.filter((frame) => frame && frame.kind === 'goose');
    expect(geese.length).toBeGreaterThan(0);
    expect(geese[0].count).toBeGreaterThanOrEqual(5);
    // Mid-crossing the flock is close enough to see.
    const middle = geese.reduce((best, frame) => Math.abs(frame.t - frame.duration / 2) < Math.abs(best.t - best.duration / 2) ? frame : best);
    expect(Math.hypot(middle.positions[0][0], middle.positions[0][2])).toBeLessThan(60);
  });
  it('fades each crossing in at the start and is fully drawn in the middle', () => {
    const sky = scope.BirdLab3D.createSkyTraffic(THREE); sky.reset(31);
    const ctx = { active: true, season: 'summer', lighting: 'daylight', observer, ground: 0 };
    const opacity = () => { let value = null; sky.root.traverse((object) => { if (object.isMesh && object.parent.visible && object.parent.parent && object.parent.parent.visible) value = object.material.opacity; }); return value; };
    for (let frame = 0; frame < 2000 && !sky.snapshot(); frame++) sky.update(1 / 20, ctx);
    expect(opacity()).toBeLessThan(.05);
    while (sky.snapshot().t < sky.snapshot().duration / 2) sky.update(1 / 20, ctx);
    expect(opacity()).toBe(1);
  });
  it('a goose V keeps its leader in front and its followers behind on both sides', () => {
    const goose = run({ season: 'spring' }, 1800).frames.find((frame) => frame && frame.kind === 'goose' && frame.t > 5);
    const [lead, ...rest] = goose.positions.map((point) => new THREE.Vector3(...point));
    const ahead = new THREE.Vector3(goose.positions[0][0], 0, goose.positions[0][2]);
    const tail = rest.reduce((sum, point) => sum.add(point), new THREE.Vector3()).multiplyScalar(1 / rest.length);
    const forward = ahead.clone().sub(new THREE.Vector3(tail.x, 0, tail.z)).normalize();
    const sides = rest.map((point) => Math.sign((point.x - lead.x) * forward.z - (point.z - lead.z) * forward.x));
    expect(sides).toContain(1); expect(sides).toContain(-1);
    rest.forEach((point) => expect((point.x - lead.x) * forward.x + (point.z - lead.z) * forward.z).toBeLessThan(0));
  });
  it('is the same for the same visit seed and different for another', () => {
    const one = run({}, 400, 77).crossings.map((c) => c.kind + c.count), two = run({}, 400, 77).crossings.map((c) => c.kind + c.count);
    expect(two).toEqual(one);
    const others = [11, 23, 5150].map((seed) => run({}, 400, seed).crossings.map((c) => c.kind + c.count).join());
    expect(others.some((other) => other !== one.join())).toBe(true);
  });
  it('stays empty in guided study and under reduced motion, and holds still while paused', () => {
    expect(run({ active: false }, 300).crossings).toEqual([]);
    expect(run({ reduced: true }, 300).crossings).toEqual([]);
    const sky = scope.BirdLab3D.createSkyTraffic(THREE); sky.reset(9);
    for (let frame = 0; frame < 2000 && !sky.snapshot(); frame++) sky.update(1 / 20, { active: true, season: 'summer', lighting: 'daylight', observer, ground: 0 });
    const before = sky.snapshot();
    for (let frame = 0; frame < 50; frame++) sky.update(0, { active: true, season: 'summer', lighting: 'daylight', observer, ground: 0 });
    expect(sky.snapshot()).toEqual(before);
    sky.update(1 / 20, { active: false }); expect(sky.snapshot()).toBe(null); expect(sky.root.visible).toBe(false);
  });
  it('is mounted in free roam with the visit seed and the live season, light and weather', () => {
    const engine = readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8');
    expect(engine).toContain('skyTraffic=createSkyTraffic(THREE);scene.add(skyTraffic.root);');
    expect(engine).toContain('freeHawk.reset(visitSeed);skyTraffic.reset(visitSeed);');
    expect(engine).toContain("skyTraffic.update(dt,{active:mode==='free',reduced:!!options.reducedMotion,season:season,raining:raining,lighting:lighting,observer:observer.position,ground:ground});");
  });
});
