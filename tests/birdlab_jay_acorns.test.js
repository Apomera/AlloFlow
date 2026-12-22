// BirdLab free roam in autumn: after foraging, the blue jay sometimes picks up an
// acorn, flies off with it in its bill, lands and pushes it into the leaf litter.
// Other seasons, guided study and the feeding study have no acorn trips. Hiding an
// acorn is logged with foraging in the ethogram; the flight with moving.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
function create(seed) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed });
}
// Steps free roam; one row per frame for the jay.
function watch(season, seed, seconds, { setup = () => {}, each = () => {} } = {}) {
  const wildlife = create(seed), rows = [];
  try {
    wildlife.setMode('free'); wildlife.setSeason(season); setup(wildlife);
    const acorn = wildlife.root.getObjectByName('woodland-jay-acorn'), head = wildlife.root.getObjectByName('woodland-blueJay').getObjectByName('woodland-head');
    for (let frame = 0; frame < seconds * 30; frame++) {
      wildlife.update(frame / 30, 1 / 30, null);
      const jay = wildlife.snapshot().find((bird) => bird.id === 'blueJay');
      wildlife.root.updateMatrixWorld(true);
      rows.push({ t: frame / 30, label: jay.behavior, position: jay.position, acorn: acorn.visible,
        gap: acorn.visible ? acorn.getWorldPosition(new THREE.Vector3()).distanceTo(head.getWorldPosition(new THREE.Vector3())) : 0 });
      each(wildlife, frame / 30);
    }
  } finally { wildlife.dispose(); }
  return rows;
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}
const FLY = 'Flying off with an acorn to hide it', HIDE = 'Hiding an acorn under the leaves';

describe('Bird Lab blue jay caches acorns in autumn', () => {
  it.each([17391, 57, 901])('finds an acorn, flies off with it and hides it (seed %i)', (seed) => {
    const rows = watch('autumn', seed, 300), list = runs(rows);
    const flights = list.map((run, i) => [run, i]).filter(([run]) => run.label === FLY);
    expect(flights.length).toBeGreaterThanOrEqual(4);
    for (const [flight, i] of flights) {
      // The acorn is in the bill for the whole flight, beside the head.
      expect(flight.rows.every((row) => row.acorn)).toBe(true);
      flight.rows.forEach((row) => expect(row.gap).toBeLessThan(.07));
      // Picked up after foraging.
      const start = rows.indexOf(flight.rows[0]); // allow-raw-slice: array indexOf
      let k = start; while (k > 0 && rows[k - 1].acorn) k--;
      expect(rows.slice(Math.max(0, k - 30 * 6), k).some((row) => /Foraging|Searching for food|Walking and searching/.test(row.label))).toBe(true);
      // Then hidden where it landed: the acorn is gone by the end.
      const hide = list.slice(i + 1, i + 6).find((run) => run.label === HIDE);
      // A trip still under way when the recording stops is not judged.
      if (!hide && rows.at(-1).acorn) continue;
      expect(hide, 'hides the acorn after landing').toBeTruthy();
      if (hide.rows.at(-1) === rows.at(-1)) continue;
      expect(hide.rows[0].acorn).toBe(true);
      expect(hide.rows.at(-1).acorn).toBe(false);
      const from = rows[k].position, to = hide.rows[0].position, trip = Math.hypot(to[0] - from[0], to[2] - from[2]);
      expect(trip).toBeGreaterThan(1.3); expect(trip).toBeLessThan(3.8);
      // A hidden acorn ends the trip: the next acorn needs another foraging bout.
      const after = rows.indexOf(hide.rows.at(-1)) + 1; // allow-raw-slice: array indexOf
      expect(rows.slice(after, after + 15).some((row) => row.acorn)).toBe(false);
    }
  }, 120000);

  it('has no acorn trips in other seasons, guided study or the feeding study', () => {
    for (const season of ['spring', 'summer', 'winter']) {
      const rows = watch(season, 57, 150);
      expect(rows.some((row) => row.acorn || /acorn/i.test(row.label)), season).toBe(false);
    }
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
    const study = watch('autumn', 57, 150, { setup: (w) => w.setFeedingStudy(SOURCES) });
    expect(study.some((row) => row.acorn || /hide it|Hiding an acorn/.test(row.label))).toBe(false);
    const wildlife = create(57);
    try {
      wildlife.setSeason('autumn');
      for (let frame = 0; frame < 90 * 30; frame++) wildlife.update(frame / 30, 1 / 30, null);
      expect(wildlife.root.getObjectByName('woodland-jay-acorn').visible).toBe(false);
    } finally { wildlife.dispose(); }
  }, 120000);

  it('drops the trip when the season changes mid-flight', () => {
    let switched = null;
    const rows = watch('autumn', 57, 60, { each: (w, t) => {
      const jay = w.snapshot().find((bird) => bird.id === 'blueJay');
      if (!switched && jay.behavior === FLY) { switched = t; w.setSeason('winter'); }
    } });
    expect(switched).not.toBeNull();
    expect(rows.filter((row) => row.t > switched + .1).some((row) => row.acorn || /acorn/i.test(row.label))).toBe(false);
  }, 120000);

  it('logs hiding with foraging and the flight with moving', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const match = (id) => new RegExp(source.match(new RegExp("\\{ id: '" + id + "',[^\\n]*?match: /(.+?)/ \\}"))[1]);
    expect(match('foraging').test(HIDE)).toBe(true);
    expect(match('foraging').test(FLY)).toBe(false);
    expect(match('moving').test(FLY)).toBe(true);
  });
});
