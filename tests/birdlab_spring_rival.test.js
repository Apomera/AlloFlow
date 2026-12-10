// BirdLab free roam in spring: now and then a rival male robin or cardinal flies
// in from the woods and lands on the resident's patch. The resident flies straight
// at him and he leaves the way he came; the resident then watches its patch and
// sings. The rival is scenery, never a selectable subject. Other seasons, guided study and
// the feeding study have no rival.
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
const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
// Steps free roam; records the rival and the resident robin frame by frame.
function watch(season, seed, seconds, { observerAt = () => null, setup = () => {}, each = () => {} } = {}) {
  const wildlife = create(seed), frames = [];
  try {
    wildlife.setMode('free'); wildlife.setSeason(season); setup(wildlife);
    const rivals = { robin: wildlife.root.getObjectByName('woodland-rivalRobin'), northernCardinal: wildlife.root.getObjectByName('woodland-rivalCardinal') };
    let lastKin = 'robin';
    for (let frame = 0; frame < seconds * 30; frame++) {
      const t = frame / 30, kin = Object.keys(rivals).find((id) => rivals[id].visible) || lastKin, rival = rivals[kin], observer = observerAt(t, rival);
      wildlife.update(t, 1 / 30, observer);
      const seen = lastKin = Object.keys(rivals).find((id) => rivals[id].visible) || kin, snap = wildlife.snapshot(), owner = snap.find((b) => b.id === seen);
      frames.push({ t, kin: seen, shown: rivals.robin.visible || rivals.northernCardinal.visible, both: rivals.robin.visible && rivals.northernCardinal.visible, rival: rivals[seen].position.toArray(), robin: owner.position, label: owner.behavior, proclaiming: owner.proclaiming, inSnapshot: snap.some((b) => /^rival/.test(b.id)) });
      each(wildlife, t);
    }
  } finally { wildlife.dispose(); }
  return frames;
}
const anyRival = (w) => ['woodland-rivalRobin', 'woodland-rivalCardinal'].map((n) => w.root.getObjectByName(n)).find((r) => r.visible) || null;
function visits(frames) {
  const list = [];
  frames.forEach((f, i) => {
    if (f.shown && !(i && frames[i - 1].shown)) list.push({ from: f.t, frames: [] });
    if (f.shown) list.at(-1).frames.push(f);
  });
  return list;
}

describe('Bird Lab spring rival robin', () => {
  it.each([17391, 57, 901])('flies in, is chased off by the resident and leaves (seed %i)', (seed) => {
    const frames = watch('spring', seed, 400), list = visits(frames);
    expect(list.length, 'rival visits in four hundred seconds').toBeGreaterThanOrEqual(3);
    expect(frames.some((f) => f.inSnapshot)).toBe(false);
    expect(frames.some((f) => f.both), 'one rival at a time').toBe(false);
    expect(new Set(list.map((v) => v.frames[0].kin))).toEqual(new Set(['robin', 'northernCardinal']));
    for (const visit of list) {
      const fs = visit.frames, last = fs.at(-1);
      // Enters from the woods, lands in the clearing, leaves to the woods again.
      expect(Math.hypot(fs[0].rival[0], fs[0].rival[2])).toBeGreaterThan(8.5);
      expect(Math.min(...fs.map((f) => Math.hypot(f.rival[0], f.rival[2])))).toBeLessThan(5.3);
      expect(Math.hypot(last.rival[0], last.rival[2])).toBeGreaterThan(8.5);
      expect(fs.length / 30, 'seconds on view').toBeLessThan(20);
      let step = 0;
      fs.forEach((f, i) => { if (i) step = Math.max(step, Math.hypot(f.rival[0] - fs[i - 1].rival[0], f.rival[2] - fs[i - 1].rival[2])); });
      expect(step, 'no jumps').toBeLessThan(.25);
      const window = frames.filter((f) => f.t >= visit.from && f.t <= last.t + 4);
      const word = fs[0].kin === 'robin' ? 'robin' : 'cardinal';
      const chaseAt = window.find((f) => f.label === 'Flying at a rival ' + word);
      expect(chaseAt, 'the resident chased').toBeTruthy();
      expect(window.some((f) => f.label === 'Scanning its patch after the chase')).toBe(true);
      // The rival is already away by the time the resident lands.
      const landed = window.find((f) => f.t > chaseAt.t && f.label === 'Scanning its patch after the chase');
      expect(Math.hypot(landed.robin[0] - landed.rival[0], landed.robin[2] - landed.rival[2])).toBeGreaterThan(1.5);
      // While it guards, the snapshot asks the sound loop for one song.
      expect(landed.proclaiming).toEqual(expect.any(Number));
    }
  }, 120000);

  it('keeps every other season frame for frame as before, with no rival', () => {
    for (const season of ['summer', 'autumn', 'winter']) {
      const frames = watch(season, 17391, 150);
      expect(frames.some((f) => f.shown), season).toBe(false);
      expect(frames.some((f) => /rival|chase/.test(f.label)), season).toBe(false);
    }
  }, 120000);

  it('has no rival in the feeding study or in guided study', () => {
    const study = watch('spring', 57, 120, { setup: (w) => w.setFeedingStudy(SOURCES) });
    expect(study.some((f) => f.shown)).toBe(false);
    const wildlife = create(57);
    try {
      wildlife.setSeason('spring');
      for (let frame = 0; frame < 90 * 30; frame++) wildlife.update(frame / 30, 1 / 30, null);
      expect(anyRival(wildlife)).toBeNull();
    } finally { wildlife.dispose(); }
  }, 120000);

  it('ends a visit at once when the season changes or the visit ends', () => {
    let hidden = null, label = null;
    watch('spring', 17391, 60, { each: (w, t) => {
      const rival = anyRival(w);
      if (hidden === null && rival) { w.setSeason('summer'); hidden = !anyRival(w); }
      if (hidden !== null && label === null) label = w.snapshot().filter((b) => b.id === 'robin' || b.id === 'northernCardinal').map((b) => b.behavior).join(' / ');
    } });
    expect(hidden).toBe(true);
    expect(label).not.toMatch(/rival|chase/);
    const wildlife = create(17391);
    try {
      wildlife.setMode('free'); wildlife.setSeason('spring');
      let frame = 0;
      for (; frame < 60 * 30 && !anyRival(wildlife); frame++) wildlife.update(frame / 30, 1 / 30, null);
      expect(anyRival(wildlife)).not.toBeNull();
      wildlife.setMode('guided');
      expect(wildlife.root.getObjectByName('woodland-rivalRobin').visible).toBe(false);
      expect(wildlife.root.getObjectByName('woodland-rivalCardinal').visible).toBe(false);
    } finally { wildlife.dispose(); }
  }, 120000);

  it('leaves early when the observer walks up to him', () => {
    let landedAt = null;
    const frames = watch('spring', 57, 90, { observerAt: (t, rival) => {
      const r = Math.hypot(rival.position.x, rival.position.z);
      if (rival.visible && r < 5.4 && rival.position.y < .05 && landedAt === null) landedAt = t;
      if (landedAt === null || t < landedAt + .5) return null;
      // Walk straight at him from the middle of the clearing.
      const k = Math.min(1, (t - landedAt - .5) / 3), x = rival.position.x * (.3 + .55 * k), z = rival.position.z * (.3 + .55 * k);
      return { position: new THREE.Vector3(x, 1.6, z), speed: 1.2 };
    } });
    expect(landedAt).not.toBeNull();
    const after = frames.filter((f) => f.t > landedAt);
    const gone = after.find((f) => !f.shown);
    expect(gone, 'he left').toBeTruthy();
    expect(gone.t - landedAt).toBeLessThan(8);
  }, 120000);

  it('labels the chase as moving and the watch afterwards as vigilance', () => {
    const tool = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const regex = (id) => new Function('return ' + tool.match(new RegExp("\\{ id: '" + id + "'[^\\n]*match: (\\/[^\\n]*?\\/) \\}"))[1])();
    expect(regex('moving').test('Flying at a rival robin')).toBe(true);
    expect(regex('moving').test('Flying at a rival cardinal')).toBe(true);
    expect(regex('vigilance').test('Scanning its patch after the chase')).toBe(true);
  });
  it('has the sound loop sing once, at once, for each chase', () => {
    const tool = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    expect(tool).toContain("if (row.proclaiming != null && proclaimed[row.id] !== row.proclaiming) { proclaimed[row.id] = row.proclaiming; next[row.id] = now; }");
    expect(tool.indexOf('proclaimed[row.id] = row.proclaiming')).toBeLessThan(tool.indexOf('if (next[row.id] == null) next[row.id] = now + 1'));
  });
});
