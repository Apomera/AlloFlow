// BirdLab free roam in autumn: after foraging, the black-capped chickadee sometimes
// carries a single seed to a log or dead limb and tucks it into the bark. It needs a
// free perch to do so. Other seasons and the feeding study have no seed trips. Tucking
// a seed is logged with foraging in the ethogram; the flight with moving.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const PERCHES = [{ x: -3.6, y: .26, z: -3.5 }, { x: -3.1, y: .24, z: -3.7 }, { x: -4.1, y: .27, z: -3.4 }, { x: -2.2, y: 3.0, z: -.7 }, { x: 2.6, y: .3, z: 2.2 }];
function create(seed) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed });
}
function watch(season, seed, seconds, { perches = PERCHES, setup = () => {} } = {}) {
  const wildlife = create(seed), rows = [];
  try {
    wildlife.setPerches(perches); wildlife.setMode('free'); wildlife.setSeason(season); setup(wildlife);
    const item = wildlife.root.getObjectByName('woodland-chickadee-seed'), head = wildlife.root.getObjectByName('woodland-chickadee').getObjectByName('woodland-head');
    for (let frame = 0; frame < seconds * 30; frame++) {
      wildlife.update(frame / 30, 1 / 30, null);
      const bird = wildlife.snapshot().find((b) => b.id === 'chickadee');
      wildlife.root.updateMatrixWorld(true);
      rows.push({ t: frame / 30, label: bird.behavior, perched: !!bird.perched, position: bird.position, seed: item.visible,
        gap: item.visible ? item.getWorldPosition(new THREE.Vector3()).distanceTo(head.getWorldPosition(new THREE.Vector3())) : 0 });
    }
  } finally { wildlife.dispose(); }
  return rows;
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}
const FLY = 'Flying off with a seed to store it', TUCK = 'Tucking a seed into the bark';

describe('Bird Lab chickadee stores seeds in bark in autumn', () => {
  it.each([17391, 57, 901])('carries a seed to a perch and tucks it in (seed %i)', (seed) => {
    const rows = watch('autumn', seed, 300), list = runs(rows);
    const flights = list.map((run, i) => [run, i]).filter(([run]) => run.label === FLY);
    expect(flights.length).toBeGreaterThanOrEqual(3);
    for (const [flight, i] of flights) {
      expect(flight.rows.every((row) => row.seed)).toBe(true);
      flight.rows.forEach((row) => expect(row.gap).toBeLessThan(.05));
      const tuck = list.slice(i + 1, i + 6).find((run) => run.label === TUCK);
      if (!tuck && rows.at(-1).seed) continue;
      expect(tuck, 'tucks the seed in after landing').toBeTruthy();
      if (tuck.rows.at(-1) === rows.at(-1)) continue;
      // On the log or limb, seed in the bill at first and gone by the end.
      expect(tuck.rows.every((row) => row.perched)).toBe(true);
      expect(tuck.rows[0].position[1]).toBeGreaterThan(.15);
      expect(tuck.rows[0].seed).toBe(true);
      expect(tuck.rows.at(-1).seed).toBe(false);
    }
  }, 120000);

  it('needs a free perch, and has no seed trips in other seasons or the feeding study', () => {
    expect(watch('autumn', 57, 150, { perches: [] }).some((row) => row.seed || /seed/.test(row.label))).toBe(false);
    for (const season of ['spring', 'summer', 'winter']) {
      expect(watch(season, 57, 150).some((row) => (season !== 'winter' && row.seed) || /store it|Tucking a seed/.test(row.label)), season).toBe(false);
    }
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
    expect(watch('autumn', 57, 150, { setup: (w) => w.setFeedingStudy(SOURCES) }).some((row) => row.seed || /store it|Tucking a seed/.test(row.label))).toBe(false);
  }, 120000);

  it('logs tucking with foraging and the flight with moving', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const match = (id) => new RegExp(source.match(new RegExp("\\{ id: '" + id + "',[^\\n]*?match: /(.+?)/ \\}"))[1]);
    expect(match('foraging').test(TUCK)).toBe(true);
    expect(match('foraging').test('Tucking a seed under the leaves')).toBe(true);
    expect(match('foraging').test(FLY)).toBe(false);
    expect(match('moving').test(FLY)).toBe(true);
  });
});

// Winter: after foraging the chickadee flies to a stored seed, pulls it out of the
// bark and eats it there (Sherry 1984). The winter flock follows its flights.
const TO = 'Flying to a seed it stored in autumn', PULL = 'Pulling a stored seed from the bark', EAT = 'Eating a seed it stored in autumn';
function category(label) {
  const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
  const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
  const hit = entries.find(([, re]) => re.test(label));
  return hit ? hit[0] : null;
}
describe('Bird Lab chickadee takes stored seeds back in winter', () => {
  it.each([57, 901])('flies to a perch, pulls a seed out and eats it (seed %i)', (seed) => {
    const rows = watch('winter', seed, 300), list = runs(rows);
    const trips = list.map((run, i) => [run, i]).filter(([run]) => run.label === TO);
    expect(trips.length).toBeGreaterThanOrEqual(3);
    for (const [trip, i] of trips) {
      expect(trip.rows.some((row) => row.seed)).toBe(false);
      const at = list.findIndex((run, k) => k > i && run.label === PULL), pull = list[at], eat = list[at + 1];
      if (!eat || eat.rows.at(-1) === rows.at(-1)) continue;
      expect(at - i, 'pulls the seed soon after landing').toBeLessThanOrEqual(3);
      expect(eat.label).toBe(EAT);
      const visit = [...pull.rows, ...eat.rows];
      expect(visit.every((row) => row.perched)).toBe(true);
      expect(pull.rows[0].seed).toBe(false);
      expect(visit.some((row) => row.seed)).toBe(true);
      visit.filter((row) => row.seed).forEach((row) => expect(row.gap).toBeLessThan(.05));
      expect(eat.rows.at(-1).seed).toBe(false);
    }
  }, 120000);

  it('needs a free perch, and only happens in winter free roam', () => {
    expect(watch('winter', 57, 150, { perches: [] }).some((row) => row.seed || /stored/.test(row.label))).toBe(false);
    for (const season of ['spring', 'summer', 'autumn'])
      expect(watch(season, 57, 150).some((row) => /stored/.test(row.label)), season).toBe(false);
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
    expect(watch('winter', 57, 150, { setup: (w) => w.setFeedingStudy(SOURCES) }).some((row) => row.seed || /stored/.test(row.label))).toBe(false);
  }, 120000);

  it('goes back to perches where it stored seeds earlier in the visit', () => {
    const wildlife = create(57), stored = new Set(), pulled = [];
    const near = () => { const p = wildlife.snapshot().find((b) => b.id === 'chickadee').position; return PERCHES.map((q, i) => [i, Math.hypot(q.x - p[0], q.z - p[2])]).sort((a, b) => a[1] - b[1])[0][0]; };
    try {
      wildlife.setPerches(PERCHES); wildlife.setMode('free'); wildlife.setSeason('autumn');
      let last = '';
      for (let frame = 0; frame < 600 * 30; frame++) {
        if (frame === 300 * 30) wildlife.setSeason('winter');
        wildlife.update(frame / 30, 1 / 30, null);
        const label = wildlife.snapshot().find((b) => b.id === 'chickadee').behavior;
        if (label !== last) { if (label === TUCK) stored.add(near()); if (label === PULL) pulled.push(near()); last = label; }
      }
    } finally { wildlife.dispose(); }
    expect(stored.size).toBeGreaterThan(0);
    expect(pulled.length).toBeGreaterThanOrEqual(3);
    expect(pulled.filter((i) => stored.has(i)).length / pulled.length).toBeGreaterThanOrEqual(.6);
  }, 120000);

  it('logs the pull and the meal as foraging and the flight as moving', () => {
    expect(category(PULL)).toBe('foraging');
    expect(category(EAT)).toBe('foraging');
    expect(category(TO)).toBe('moving');
  });
});
