// BirdLab free roam outside winter: the robin hunts earthworms by run-stop-look.
// It runs a few steps, stops with its head cocked to look at the ground, and now
// and then jabs, tugs a worm up and swallows it. Worms come up on wet ground, so
// it pulls more worms in rain and just after. Not in winter or the feeding study.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const PERCHES = [{ x: -3.6, y: .26, z: -3.5 }, { x: -3.1, y: .24, z: -3.7 }, { x: -4.1, y: .27, z: -3.4 }, { x: -2.2, y: 3.0, z: -.7 }, { x: 2.6, y: .3, z: 2.2 }];
const RUN = 'Running a few steps, then stopping', LOOK = 'Head cocked, searching the ground for worms', PULL = 'Pulling up an earthworm', EAT = 'Eating an earthworm';
function create(seed) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed });
}
function watch(season, seed, seconds, { setup = () => {}, each = () => {} } = {}) {
  const wildlife = create(seed), rows = [];
  try {
    wildlife.setPerches(PERCHES); wildlife.setMode('free'); wildlife.setSeason(season); setup(wildlife);
    const head = wildlife.root.getObjectByName('woodland-robin').getObjectByName('woodland-head');
    for (let frame = 0; frame < seconds * 30; frame++) {
      each(wildlife, frame);
      wildlife.update(frame / 30, 1 / 30, null);
      const bird = wildlife.snapshot().find((b) => b.id === 'robin'), worm = wildlife.root.getObjectByName('robin-earthworm');
      rows.push({ t: frame / 30, label: bird.behavior, perched: !!bird.perched, roll: head.rotation.z, worm: !!(worm && worm.visible), length: worm ? worm.scale.y : 0 });
    }
  } finally { wildlife.dispose(); }
  return rows;
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}
const count = (rows, label, from = 0, to = Infinity) => runs(rows).filter((run) => run.label === label && run.rows[0].t >= from && run.rows[0].t < to).length;

describe('Bird Lab robin hunts earthworms', () => {
  it.each([['summer', 17391], ['summer', 57], ['spring', 57], ['autumn', 17391]])('runs, stops with its head cocked, and tugs up worms (%s, seed %i)', (season, seed) => {
    const rows = watch(season, seed, 300), list = runs(rows);
    expect(count(rows, RUN)).toBeGreaterThanOrEqual(5);
    expect(count(rows, LOOK)).toBeGreaterThanOrEqual(5);
    expect(count(rows, PULL)).toBeGreaterThanOrEqual(1);
    list.forEach((run, i) => {
      if (run.rows.at(-1) === rows.at(-1)) return;
      if (run.label === LOOK) {
        // A still look on the ground, head cocked to one side.
        expect(run.rows.every((row) => !row.perched)).toBe(true);
        expect(run.rows.at(-1).t - run.rows[0].t).toBeLessThan(3);
        expect(Math.max(...run.rows.map((row) => Math.abs(row.roll)))).toBeGreaterThan(.55);
      }
      if (run.label === PULL) {
        // Follows a look, the worm stretched from bill to ground, then swallowed.
        expect(list[i - 1].label).toBe(LOOK);
        expect(list[i + 1].label).toBe(EAT);
        expect(run.rows.filter((row) => row.worm).length).toBeGreaterThan(run.rows.length * .7);
        expect(Math.max(...run.rows.map((row) => row.length))).toBeGreaterThan(.04);
        const eat = list[i + 1].rows;
        expect(eat[0].worm).toBe(true);
        expect(eat.at(-1).t - eat[0].t).toBeLessThan(1.2);
      }
    });
    // Worm and head cock only while hunting; the rig's own small roll (preening,
    // flight bank) stays, but no cocked head is left over afterwards.
    rows.forEach((row) => {
      if (![PULL, EAT].includes(row.label)) expect(row.worm, row.t + ' ' + row.label).toBe(false);
      if (row.label !== LOOK && !/^Turning|^Running|^Scanning|Preening/.test(row.label)) expect(Math.abs(row.roll), row.t + ' ' + row.label).toBeLessThan(.2);
    });
  }, 120000);

  it('pulls more worms on wet ground, in rain and just after it stops', () => {
    const dry = watch('summer', 57, 220), rain = watch('summer', 57, 220, { each: (w, f) => { if (f === 30 * 30) w.setWeather('rain'); if (f === 90 * 30) w.setWeather('clear'); } });
    // The two minutes after the rain stopped, against the same window on a dry day.
    expect(count(rain, PULL, 92, 212)).toBeGreaterThanOrEqual(count(dry, PULL, 92, 212) + 3);
    // And it carries on hunting through the rain.
    expect(count(rain, PULL, 30, 90)).toBeGreaterThanOrEqual(2);
  }, 120000);

  it('does not hunt this way in winter or in the feeding study', () => {
    const none = (rows) => rows.every((row) => ![RUN, LOOK, PULL, EAT].includes(row.label) && !row.worm);
    expect(none(watch('winter', 57, 150)), 'winter').toBe(true);
    const SOURCES = [{ id: 'lawn', kind: 'worm', label: 'Lawn', place: 'the lawn', eat: 'Pulling worms from the lawn', x: -1.5, z: 1.2, radius: .8, regrow: .03 }];
    expect(none(watch('summer', 57, 150, { setup: (w) => w.setFeedingStudy(SOURCES) })), 'feeding study').toBe(true);
  }, 120000);

  it('logs the run as moving and the look, tug and swallow as foraging', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
    const category = (label) => entries.find(([, re]) => re.test(label))[0];
    expect(category(RUN)).toBe('moving');
    for (const label of [LOOK, PULL, EAT]) expect(category(label), label).toBe('foraging');
  });
});
