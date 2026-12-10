// BirdLab free roam in winter: the ruffed grouse flies into soft snow and
// roosts under it, leaving a hole. Buried, it cannot be seen, heard or
// selected; it bursts out later, or at once when someone walks right up.
// Other seasons, guided study and the feeding study are unchanged.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it, expect } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
function create(seed) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed });
}
// Steps free roam and records the grouse frame by frame. observerAt(t, grouse) may return an observer.
function watch(season, seed, seconds, observerAt = () => null, setup = () => {}) {
  const wildlife = create(seed), frames = [];
  try {
    wildlife.setMode('free'); wildlife.setSeason(season); setup(wildlife);
    const body = wildlife.root.getObjectByName('woodland-grouse'), hole = () => wildlife.root.getObjectByName('grouse-snow-roost');
    let grouse = wildlife.snapshot().find((bird) => bird.id === 'grouse');
    for (let frame = 0; frame < seconds * 30; frame++) {
      const t = frame / 30, observer = observerAt(t, grouse);
      wildlife.update(t, 1 / 30, observer);
      grouse = wildlife.snapshot().find((bird) => bird.id === 'grouse');
      frames.push({ t, behavior: grouse.behavior, roosting: !!grouse.roosting, position: grouse.position, shown: body.visible,
        hole: !!(hole() && hole().visible), focus: !!wildlife.getFocus('grouse'),
        observer: observer ? Math.hypot(grouse.position[0] - observer.position.x, grouse.position[2] - observer.position.z) : null });
    }
  } finally { wildlife.dispose(); }
  return frames;
}
const first = (frames, test) => frames.find(test) || null;
const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];

describe('BirdLab grouse snow roost', () => {
  it('dives into the snow, stays buried out of sight, then bursts out and leaves the hole behind', () => {
    for (const seed of [17391, 57, 4242]) {
      const frames = watch('winter', seed, 240);
      const dive = first(frames, (f) => f.behavior === 'Flying into the snow to roost');
      expect(dive, 'seed ' + seed + ' roosts within four minutes').not.toBeNull();
      const under = first(frames, (f) => f.t > dive.t && f.roosting);
      const out = first(frames, (f) => f.t > under.t && f.behavior === 'Flying out of its snow roost');
      expect(under.t - dive.t).toBeLessThan(3);
      expect(out.t - under.t).toBeGreaterThan(39);
      expect(out.t - under.t).toBeLessThan(92);
      for (const f of frames.filter((value) => value.t > under.t && value.t < out.t)) {
        expect(f).toMatchObject({ behavior: 'Roosting under the snow', roosting: true, shown: false, hole: true, focus: false });
        expect(f.position[0]).toBe(under.position[0]);
      }
      const after = frames.filter((f) => f.t > out.t + 3 && f.t < out.t + 40);
      expect(after.every((f) => f.shown && f.focus && !f.roosting)).toBe(true);
      expect(after.every((f) => f.hole), 'the empty hole stays a while').toBe(true);
      const later = frames.filter((f) => f.t > out.t + 46 && !f.roosting && f.behavior !== 'Flying into the snow to roost');
      if (later.length) expect(later[0].hole).toBe(false);
      let step = 0; for (let i = 1; i < frames.length; i++) step = Math.max(step, Math.hypot(frames[i].position[0] - frames[i - 1].position[0], frames[i].position[2] - frames[i - 1].position[2]));
      expect(step, 'no jumps across the snow').toBeLessThan(.42);
    }
  }, 120000);
  it('holds tight as someone walks up, then bursts out at close range', () => {
    let observer = null;
    const frames = watch('winter', 4242, 100, (t, grouse) => {
      if (t >= 70 && !observer && grouse && grouse.roosting) observer = { position: { x: grouse.position[0] + 6, y: 0, z: grouse.position[2] }, speed: 1.2, crouching: false };
      if (observer && t < 100) observer.position.x -= 1.2 / 30;
      return observer;
    });
    const start = first(frames, (f) => f.observer !== null);
    expect(start && start.roosting).toBe(true);
    const out = first(frames, (f) => f.t > start.t && f.behavior === 'Flying out of its snow roost');
    expect(out).not.toBeNull();
    expect(out.t - start.t, 'well before its own time to leave').toBeLessThan(10);
    expect(out.observer).toBeLessThan(2);
  }, 60000);
  it('never roosts outside winter or in the feeding study', () => {
    for (const season of ['spring', 'summer', 'autumn']) {
      const frames = watch(season, 57, 150);
      expect(frames.some((f) => /snow roost|into the snow|under the snow/.test(f.behavior) || !f.shown || f.hole)).toBe(false);
    }
    const study = watch('winter', 57, 150, () => null, (wildlife) => wildlife.setFeedingStudy(SOURCES));
    expect(study.some((f) => f.roosting || !f.shown)).toBe(false);
  }, 120000);
  it('comes back up at once when the season changes or the student returns to guided study', () => {
    for (const leave of [(w) => w.setSeason('summer'), (w) => w.setMode('guided')]) {
      const wildlife = create(4242);
      try {
        wildlife.setMode('free'); wildlife.setSeason('winter');
        let frame = 0, grouse;
        do { wildlife.update(frame / 30, 1 / 30, null); grouse = wildlife.snapshot().find((bird) => bird.id === 'grouse'); frame++; } while (!grouse.roosting && frame < 200 * 30);
        expect(grouse.roosting).toBe(true);
        leave(wildlife); wildlife.update(frame / 30, 1 / 30, null);
        grouse = wildlife.snapshot().find((bird) => bird.id === 'grouse');
        expect(grouse.roosting).toBeFalsy();
        expect(wildlife.root.getObjectByName('woodland-grouse').visible).toBe(true);
        expect(wildlife.getFocus('grouse')).not.toBeNull();
        const hole = wildlife.root.getObjectByName('grouse-snow-roost');
        expect(hole && hole.visible).toBe(false);
      } finally { wildlife.dispose(); }
    }
  }, 60000);
  it('is silent while buried, and files the dive and burst under Moving', () => {
    const tool = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    expect(tool).toContain('if (row.alarm || row.roosting) return;');
    const match = tool.match(/id: 'moving'[^\n]*match: (\/[^\n]*?\/) \}/);
    const moving = new Function('return ' + match[1])();
    expect(moving.test('Flying into the snow to roost')).toBe(true);
    expect(moving.test('Flying out of its snow roost')).toBe(true);
  });
});
