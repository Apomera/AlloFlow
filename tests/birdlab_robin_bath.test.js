// BirdLab free roam in spring and summer: on dry days the robin now and then flies
// to the pond edge, stands in the shallows and bathes (breast dips, wing flutters
// that throw water), then preens. The habitat exports the pond's shoreline and the
// engine passes it on. No baths in rain, autumn, winter, the feeding study, guided
// mode, or without a pond.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const TRIP = 'Flying to the pond to bathe', BATH = 'Bathing at the pond edge';
const POND = { x: -4.35, z: 4.55, rx: 1.65, rz: 1.12, edge(t, frac) {
  const lobe = 1 + .18 * Math.sin(t * 2 + .7) + .11 * Math.cos(t * 3 - .5) + .05 * Math.sin(t * 5 + 1.4);
  return { x: this.x + Math.cos(t) * this.rx * lobe * frac, z: this.z + Math.sin(t) * this.rz * lobe * frac };
} };
function shoreFraction(x, z) {
  // The shoreline's own parameter on the oval, not the plain compass angle.
  const t = Math.atan2((z - POND.z) / POND.rz, (x - POND.x) / POND.rx), rim = POND.edge(t, 1);
  return Math.hypot(x - POND.x, z - POND.z) / Math.hypot(rim.x - POND.x, rim.z - POND.z);
}
function create(seed, isBlocked) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed, ...(isBlocked ? { isBlocked } : {}) });
}
function watch(season, seed, seconds, { pond = POND, setup = () => {}, mode = 'free', isBlocked } = {}) {
  const wildlife = create(seed, isBlocked), rows = [];
  try {
    if (pond) wildlife.setPond(pond);
    wildlife.setMode(mode); wildlife.setSeason(season); setup(wildlife);
    for (let frame = 0; frame < seconds * 30; frame++) {
      wildlife.update(frame / 30, 1 / 30, null);
      const bird = wildlife.snapshot().find((b) => b.id === 'robin'), splash = wildlife.root.getObjectByName('robin-bath-splash');
      rows.push({ t: frame / 30, label: bird.behavior, position: bird.position, splash: !!(splash && splash.visible) });
    }
  } finally { wildlife.dispose(); }
  return rows;
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}

describe('Bird Lab robin bathes at the pond', () => {
  it.each([['summer', 17391], ['summer', 57], ['spring', 901]])('flies to the shallows, bathes, then preens (%s, seed %i)', (season, seed) => {
    const rows = watch(season, seed, 200), list = runs(rows);
    const trips = list.map((run, i) => [run, i]).filter(([run]) => run.label === TRIP);
    expect(trips.length).toBeGreaterThanOrEqual(1);
    expect(list.some((run) => run.label === BATH)).toBe(true);
    for (const [trip, i] of trips) {
      // A trip can end without a bath (a rival chase on arrival); never bathe elsewhere.
      const nextTrip = list.findIndex((run, k) => k > i && run.label === TRIP);
      const at = list.findIndex((run, k) => k > i && (nextTrip < 0 || k < nextTrip) && run.label === BATH);
      const bath = list[at];
      if (!bath || bath.rows.at(-1) === rows.at(-1)) continue;
      expect(at - i, 'bathes soon after landing').toBeLessThanOrEqual(4);
      const span = bath.rows.at(-1).t - bath.rows[0].t;
      expect(span).toBeGreaterThan(5);
      expect(span).toBeLessThan(9);
      // Standing just inside the shoreline, a little down in the water, throwing spray.
      for (const row of bath.rows) {
        const frac = shoreFraction(row.position[0], row.position[2]);
        expect(frac).toBeGreaterThan(.8);
        expect(frac).toBeLessThan(.97);
      }
      expect(Math.min(...bath.rows.map((row) => row.position[1]))).toBeLessThan(-.005);
      expect(bath.rows.some((row) => row.splash)).toBe(true);
      bath.rows.slice(1).forEach((row, k) => expect(Math.abs(row.position[1] - bath.rows[k].position[1])).toBeLessThan(.006));
      // Then it preens its wet feathers.
      const next = list.slice(at + 1, at + 4).map((run) => run.label).join(' | ');
      if (list.length > at + 3) expect(next).toMatch(/Preening/);
    }
  }, 120000);

  // A worm hunt broken off for a bath once kept its label over the whole bath.
  it.each([[901], [8]])('is logged as bathing, not worm hunting, when it breaks off a hunt (seed %i)', (seed) => {
    const splashing = watch('summer', seed, 200).filter((row) => row.splash);
    expect(splashing.length).toBeGreaterThan(30);
    expect(splashing.filter((row) => /worm|then stopping/i.test(row.label))).toEqual([]);
  }, 120000);

  it.each([[901], [8]])('finds a way round when a big trunk stands before the pond (seed %i)', (seed) => {
    const trunk = (x, z, r) => Math.hypot(x + 1.9, z - 2) < 1.5 + (r || 0);
    expect(runs(watch('summer', seed, 240, { isBlocked: trunk })).some((run) => run.label === BATH)).toBe(true);
  }, 120000);

  it('does not bathe in rain, autumn, winter, the feeding study, guided mode, or without a pond', () => {
    const none = (rows) => rows.every((row) => row.label !== BATH && row.label !== TRIP && !row.splash);
    for (const season of ['autumn', 'winter']) expect(none(watch(season, 17391, 150)), season).toBe(true);
    expect(none(watch('summer', 17391, 150, { setup: (w) => w.setWeather('rain') })), 'rain').toBe(true);
    expect(none(watch('summer', 17391, 150, { pond: null })), 'no pond').toBe(true);
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
    expect(none(watch('summer', 17391, 150, { setup: (w) => w.setFeedingStudy(SOURCES) })), 'feeding study').toBe(true);
    expect(none(watch('summer', 17391, 60, { mode: 'guided' })), 'guided').toBe(true);
  }, 120000);

  it('gets its shoreline from the habitat, through the engine', () => {
    const scope = {};
    new Function('window', readFileSync('stem_lab/birdlab_3d_habitat.js', 'utf8'))(scope);
    const habitat = scope.BirdLab3DHabitat.create(THREE, new THREE.Scene(), { quality: 'low' });
    try {
      expect(habitat.pond).toBeTruthy();
      for (const t of [0, 1, 2.5, 4, 5.5]) for (const frac of [.5, .9, 1]) {
        const a = habitat.pond.edge(t, frac), b = POND.edge(t, frac);
        expect(a.x).toBeCloseTo(b.x, 6); expect(a.z).toBeCloseTo(b.z, 6);
      }
    } finally { if (habitat.dispose) habitat.dispose(); }
    expect(readFileSync('stem_lab/birdlab_3d_engine.js', 'utf8')).toContain('if(wildlife.setPond&&habitat.pond)wildlife.setPond(habitat.pond);');
  }, 60000);

  it('logs bathing with preening, as feather care, and the trip as moving', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
    const category = (label) => entries.find(([, re]) => re.test(label))[0];
    expect(category(BATH)).toBe('preening');
    expect(category(TRIP)).toBe('moving');
  });
});
