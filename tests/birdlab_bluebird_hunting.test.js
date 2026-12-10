// BirdLab free roam outside winter: the eastern bluebird hunts by perch-and-pounce.
// It watches the ground from a low perch, drops onto an insect a short way off,
// grabs it, and flies back up to watch again, a few times per bout. No hunting in
// winter, rain, the feeding study, or without perches.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const PERCHES = [{ x: -3.6, y: .26, z: -3.5 }, { x: -3.1, y: .24, z: -3.7 }, { x: -4.1, y: .27, z: -3.4 }, { x: -2.2, y: 3.0, z: -.7 }, { x: 2.6, y: .3, z: 2.2 }];
const WATCH = 'Perched, searching the ground for insects', POUNCE = 'Pouncing on an insect', CATCH = 'Catching an insect';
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
    for (let frame = 0; frame < seconds * 30; frame++) {
      wildlife.update(frame / 30, 1 / 30, null);
      const bird = wildlife.snapshot().find((b) => b.id === 'easternBluebird');
      rows.push({ t: frame / 30, label: bird.behavior, perched: !!bird.perched, position: bird.position });
    }
  } finally { wildlife.dispose(); }
  return rows;
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}

describe('Bird Lab bluebird hunts by perch-and-pounce', () => {
  it.each([['summer', 17391], ['summer', 57], ['autumn', 901]])('watches from a perch, drops onto prey and goes back up (%s, seed %i)', (season, seed) => {
    const rows = watch(season, seed, 240), list = runs(rows);
    const watches = list.map((run, i) => [run, i]).filter(([run]) => run.label === WATCH);
    expect(watches.length).toBeGreaterThanOrEqual(2);
    let cycles = 0;
    for (const [run, i] of watches) {
      expect(run.rows.every((row) => row.perched)).toBe(true);
      const perch = run.rows[0].position;
      const p = list.findIndex((other, k) => k > i && other.label === POUNCE), c = list.findIndex((other, k) => k > p && other.label === CATCH);
      if (p < 0 || c < 0 || list[c].rows.at(-1) === rows.at(-1)) continue;
      expect(p - i, 'pounces soon after watching').toBeLessThanOrEqual(5);
      expect(c - p).toBeLessThanOrEqual(4);
      // A straight drop off the perch: it never climbs first, and keeps coming down.
      const drop = list[p].rows.map((row) => row.position[1]);
      expect(Math.max(...drop)).toBeLessThanOrEqual(perch[1] + .01);
      drop.forEach((y, k) => { if (k) expect(y, 'height falls').toBeLessThanOrEqual(drop[k - 1] + .005); });
      // Down on the ground a short way from the perch, a brief grab.
      const grab = list[c].rows;
      expect(grab.every((row) => !row.perched)).toBe(true);
      const reach = Math.hypot(grab[0].position[0] - perch[0], grab[0].position[2] - perch[2]);
      expect(reach).toBeGreaterThan(.8);
      expect(reach).toBeLessThan(3);
      expect(grab.at(-1).t - grab[0].t, 'landing plus grab is brief').toBeLessThan(2.2);
      cycles++;
    }
    expect(cycles).toBeGreaterThanOrEqual(2);
    // Back up to a perch after a catch, at least once.
    const labels = list.map((run) => run.label), afterCatch = labels.indexOf(CATCH);
    expect(labels.slice(afterCatch, afterCatch + 8)).toContain('Flying up to a perch');
  }, 120000);

  it('does not hunt this way in winter, rain, the feeding study, or without perches', () => {
    const none = (rows) => rows.every((row) => ![WATCH, POUNCE, CATCH].includes(row.label));
    expect(none(watch('winter', 57, 150)), 'winter').toBe(true);
    expect(none(watch('summer', 57, 150, { perches: [] })), 'no perches').toBe(true);
    expect(none(watch('summer', 57, 150, { setup: (w) => w.setWeather('rain') })), 'rain').toBe(true);
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
    expect(none(watch('summer', 57, 150, { setup: (w) => w.setFeedingStudy(SOURCES) })), 'feeding study').toBe(true);
  }, 120000);

  it('logs watching, pouncing and catching as foraging', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
    for (const label of [WATCH, POUNCE, CATCH]) expect(entries.find(([, re]) => re.test(label))[0], label).toBe('foraging');
  });
});
