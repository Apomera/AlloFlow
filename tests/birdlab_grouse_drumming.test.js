// BirdLab free roam in spring: the ruffed grouse flies to one favourite fallen log and
// drums from it two or three times, then leaves and comes back later. Each drum is
// cued by the woodland itself (so it shows with sound off) and raised as
// `proclaiming`, so the sound layer plays the drum at once. Other seasons, the
// feeding study and a woodland without logs have no drumming-log trips.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const PERCHES = [{ x: -3.6, y: .26, z: -3.5 }, { x: -3.1, y: .24, z: -3.7 }, { x: -4.1, y: .27, z: -3.4 }, { x: -2.2, y: 3.0, z: -.7 }, { x: 2.6, y: .3, z: 2.2 }];
const TRIP = 'Flying to its drumming log', DRUM = 'Drumming on its favourite log';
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
      const bird = wildlife.snapshot().find((b) => b.id === 'grouse');
      rows.push({ t: frame / 30, label: bird.behavior, perched: !!bird.perched, position: bird.position, proclaiming: bird.proclaiming });
    }
  } finally { wildlife.dispose(); }
  return rows;
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}
function category(label) {
  const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
  const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
  const hit = entries.find(([, re]) => re.test(label));
  return hit ? hit[0] : null;
}

describe('Bird Lab grouse drums from a favourite log in spring', () => {
  it.each([17391, 57, 901])('flies to one log and drums from it, more than once (seed %i)', (seed) => {
    const rows = watch('spring', seed, 240), list = runs(rows);
    const trips = list.map((run, i) => [run, i]).filter(([run]) => run.label === TRIP);
    const drums = list.filter((run) => run.label === DRUM && run.rows.at(-1) !== rows.at(-1));
    expect(trips.length).toBeGreaterThanOrEqual(1);
    expect(drums.length).toBeGreaterThanOrEqual(2);
    // Every trip ends in drumming soon after landing.
    for (const [trip, i] of trips) {
      if (trip.rows.at(-1) === rows.at(-1)) continue;
      const next = list.slice(i + 1, i + 6).find((run) => run.label === DRUM);
      if (!next && rows.at(-1).t - trip.rows.at(-1).t < 4) continue;
      expect(next, 'drums after landing').toBeTruthy();
    }
    // Always the same log, standing on it; each drum is an accelerating roll of ~7 s.
    const spot = drums[0].rows[0].position;
    for (const run of drums) {
      expect(run.rows.every((row) => row.perched)).toBe(true);
      expect(Math.hypot(run.rows[0].position[0] - spot[0], run.rows[0].position[2] - spot[2])).toBeLessThan(.05);
      const span = run.rows.at(-1).t - run.rows[0].t;
      expect(span).toBeGreaterThan(6);
      expect(span).toBeLessThan(9);
    }
    // Each drum is raised once for the sound layer.
    const raised = new Set(rows.filter((row) => row.proclaiming != null).map((row) => row.proclaiming));
    expect(raised.size).toBeGreaterThanOrEqual(drums.length);
  }, 120000);

  it('has no drumming-log trips in other seasons, the feeding study, or without logs', () => {
    const quiet = (rows) => rows.every((row) => !/drumming log|favourite log/.test(row.label) && row.proclaiming == null);
    for (const season of ['summer', 'autumn', 'winter']) expect(quiet(watch(season, 57, 150)), season).toBe(true);
    expect(quiet(watch('spring', 57, 150, { perches: [{ x: -2.2, y: 3.0, z: -.7 }] })), 'only a high limb').toBe(true);
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
    expect(quiet(watch('spring', 57, 150, { setup: (w) => w.setFeedingStudy(SOURCES) })), 'feeding study').toBe(true);
  }, 120000);

  it('logs drumming as calling and the trip as moving', () => {
    expect(category(DRUM)).toBe('calling');
    expect(category('Drumming')).toBe('calling');
    expect(category(TRIP)).toBe('moving');
  });
});

// Walking up to the drumming log: a slow approach makes him stop and hold still, then
// hop off the far side and walk away quietly; a rush still flushes him; an observer
// who stops a few metres off sees him settle and drum again.
const FROZEN = 'Alert — frozen still on its drumming log', HOP = 'Hopping off the back of its log', SNEAK = 'Walking quietly away from the observer';
function approach(seed, speed, stopAt) {
  const wildlife = create(seed), rows = [];
  try {
    wildlife.setPerches(PERCHES); wildlife.setMode('free'); wildlife.setSeason('spring');
    const grouse = () => wildlife.snapshot().find((b) => b.id === 'grouse');
    let frame = 0;
    for (; frame < 200 * 30; frame++) { wildlife.update(frame / 30, 1 / 30, null); if (grouse().behavior === DRUM) break; }
    const log = grouse().position, from = { x: log[0] + 7, z: log[2] + 3 }, dir = Math.atan2(log[0] - from.x, log[2] - from.z);
    const position = new THREE.Vector3(from.x, 1.6, from.z);
    for (let k = 0; k < 45 * 30; k++, frame++) {
      let moving = 0;
      if (Math.hypot(position.x - log[0], position.z - log[2]) > stopAt) { position.x += Math.sin(dir) * speed / 30; position.z += Math.cos(dir) * speed / 30; moving = speed; }
      wildlife.update(frame / 30, 1 / 30, { position, speed: moving });
      const bird = grouse();
      rows.push({ t: k / 30, label: bird.behavior, perched: !!bird.perched, position: bird.position, observer: [position.x, position.z], log });
    }
  } finally { wildlife.dispose(); }
  return rows;
}
describe('Bird Lab drumming grouse and an approaching observer', () => {
  it.each([57, 901])('a slow approach: holds still, hops off the far side and walks away (seed %i)', (seed) => {
    const rows = approach(seed, .6, 0), list = runs(rows), labels = list.map((run) => run.label);
    const frozen = labels.indexOf(FROZEN), hop = labels.indexOf(HOP), sneak = labels.indexOf(SNEAK); // allow-raw-slice: array indexOf
    expect(frozen).toBeGreaterThanOrEqual(0);
    expect(hop).toBeGreaterThan(frozen);
    expect(sneak).toBeGreaterThan(hop);
    expect(labels.slice(0, hop).some((label) => /Taking flight|preparing to move away/.test(label))).toBe(false);
    expect(list[frozen].rows.every((row) => row.perched)).toBe(true);
    // Off the side away from the observer, onto the ground.
    const start = list[hop].rows[0], landed = list[hop + 1].rows[0];
    const awayBefore = Math.hypot(start.position[0] - start.observer[0], start.position[2] - start.observer[1]);
    const awayAfter = Math.hypot(landed.position[0] - start.observer[0], landed.position[2] - start.observer[1]);
    expect(awayAfter).toBeGreaterThan(awayBefore + .4);
    expect(landed.perched).toBe(false);
    const walk = list[sneak].rows;
    expect(Math.hypot(walk.at(-1).position[0] - start.log[0], walk.at(-1).position[2] - start.log[2])).toBeGreaterThan(
      Math.hypot(walk[0].position[0] - start.log[0], walk[0].position[2] - start.log[2]));
  }, 120000);

  it.each([57, 901])('a rush still flushes him, and he stops drumming as he goes (seed %i)', (seed) => {
    const rows = approach(seed, 2, 0), list = runs(rows), labels = list.map((run) => run.label);
    const flush = labels.indexOf('Taking flight'); // allow-raw-slice: array indexOf
    expect(flush).toBeGreaterThan(0);
    expect(labels.slice(0, flush)).not.toContain(HOP);
    // He may come back to drum later; not in the seconds after bolting.
    const at = list[flush].rows[0].t;
    expect(rows.some((row) => row.t > at && row.t < at + 8 && /^Drumming/.test(row.label))).toBe(false);
  }, 120000);

  it('an observer who stops a few metres off sees him drum again', () => {
    const rows = approach(901, .6, 2.8), list = runs(rows), labels = list.map((run) => run.label);
    const frozen = labels.indexOf(FROZEN); // allow-raw-slice: array indexOf
    expect(frozen).toBeGreaterThanOrEqual(0);
    expect(labels.slice(frozen)).toContain(DRUM);
    expect(labels).not.toContain(HOP);
  }, 120000);

  it('logs holding still as vigilance and leaving the log as moving', () => {
    expect(category(FROZEN)).toBe('vigilance');
    expect(category(HOP)).toBe('moving');
    expect(category(SNEAK)).toBe('moving');
  });
});
