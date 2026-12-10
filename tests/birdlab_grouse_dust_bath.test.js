// BirdLab free roam in summer: on dry days the ruffed grouse now and then settles
// belly-down in bare soil, fluffs up and shuffles dust through its feathers, leaving
// a shallow dust bowl. No dust baths in rain, other seasons, the feeding study or
// guided mode. A bird that bolts rises out of the bowl rather than jumping.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const BATH = 'Dust bathing to clean its feathers';
function create(seed) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed });
}
function watch(season, seed, seconds, { setup = () => {}, mode = 'free', observer = () => null, during = () => {} } = {}) {
  const wildlife = create(seed), rows = [];
  try {
    wildlife.setMode(mode); wildlife.setSeason(season); setup(wildlife);
    for (let frame = 0; frame < seconds * 30; frame++) {
      const row0 = rows.at(-1);
      during(wildlife, row0, frame);
      wildlife.update(frame / 30, 1 / 30, observer(row0, frame));
      const bird = wildlife.snapshot().find((b) => b.id === 'grouse');
      const bowl = wildlife.root.getObjectByName('grouse-dust-bowl'), puffs = wildlife.root.getObjectByName('grouse-dust-puffs');
      rows.push({ t: frame / 30, label: bird.behavior, y: bird.position[1], position: bird.position, plumage: bird.plumage || 0,
        bowl: !!(bowl && bowl.visible), puffs: !!(puffs && puffs.visible) });
    }
  } finally { wildlife.dispose(); }
  return rows;
}
function runs(rows) {
  const list = [];
  rows.forEach((row, i) => { if (!i || rows[i - 1].label !== row.label) list.push({ label: row.label, rows: [] }); list.at(-1).rows.push(row); });
  return list;
}

describe('Bird Lab grouse dust bath in summer', () => {
  it.each([17391, 57, 901])('settles into the dust, fluffs up, kicks up dust and leaves a bowl (seed %i)', (seed) => {
    const rows = watch('summer', seed, 150), baths = runs(rows).filter((run) => run.label === BATH && run.rows.at(-1) !== rows.at(-1));
    expect(baths.length).toBeGreaterThanOrEqual(1);
    for (const bath of baths) {
      const span = bath.rows.at(-1).t - bath.rows[0].t;
      expect(span).toBeGreaterThan(7);
      expect(span).toBeLessThan(14);
      // Belly-down in the soil (the test ground is flat at 0), fluffed, the bowl beneath it.
      expect(Math.min(...bath.rows.map((row) => row.y))).toBeLessThan(-.035);
      expect(Math.max(...bath.rows.map((row) => row.plumage))).toBeGreaterThan(.6);
      expect(bath.rows.every((row) => row.bowl)).toBe(true);
      expect(bath.rows.some((row) => row.puffs)).toBe(true);
      // Never a jump in height; the bowl outlasts the bath.
      bath.rows.slice(1).forEach((row, i) => expect(Math.abs(row.y - bath.rows[i].y)).toBeLessThan(.012));
      const after = rows.find((row) => row.t > bath.rows.at(-1).t + 5);
      if (after) expect(after.bowl).toBe(true);
    }
  }, 120000);

  it('has no dust baths in rain, other seasons, the feeding study or guided mode', () => {
    // (In winter the grouse may dive into a snow roost, so height is not checked there.)
    const none = (rows, roosts) => rows.every((row) => row.label !== BATH && !row.bowl && !row.puffs && (roosts || row.y > -.01));
    for (const season of ['spring', 'autumn', 'winter']) expect(none(watch(season, 57, 120), season === 'winter'), season).toBe(true);
    expect(none(watch('summer', 57, 120, { setup: (w) => w.setWeather('rain') })), 'rain').toBe(true);
    const SOURCES = [{ id: 'feeder', kind: 'seed', label: 'Sunflower and millet seed', place: 'the feeder', eat: 'Eating seed spilled under the feeder', x: 2.9, z: -1.9, radius: .55, regrow: .03 }];
    expect(none(watch('summer', 57, 120, { setup: (w) => w.setFeedingStudy(SOURCES) })), 'feeding study').toBe(true);
    expect(none(watch('summer', 57, 60, { mode: 'guided' })), 'guided').toBe(true);
  }, 120000);

  it('rises smoothly out of the bowl when someone walks up, and when the season changes', () => {
    let start = -1, from = null;
    const walked = watch('summer', 57, 110, {
      observer: (row, frame) => {
        if (!row) return null;
        if (start < 0 && row.label === BATH && row.plumage > .6) { start = frame; from = { x: row.position[0] + 5, z: row.position[2] + 1 }; }
        if (start < 0) return null;
        const k = frame - start, dir = Math.atan2(-5, -1);
        return { position: new THREE.Vector3(from.x + Math.sin(dir) * 1.4 * k / 30, 1.6, from.z + Math.cos(dir) * 1.4 * k / 30), speed: 1.4 };
      } });
    const labels = runs(walked).map((run) => run.label), bath = labels.indexOf(BATH);
    expect(bath).toBeGreaterThanOrEqual(0);
    expect(labels.slice(bath)).toContain('Taking flight');
    const takeoff = walked.findIndex((row, i) => i > start && row.label === 'Taking flight');
    walked.slice(start + 1, takeoff).forEach((row, i) => expect(Math.abs(row.y - walked[start + i].y)).toBeLessThan(.012));

    let switched = -1;
    const turned = watch('summer', 57, 110, { during: (w, row, frame) => { if (switched < 0 && row && row.label === BATH && row.plumage > .6) { switched = frame; w.setSeason('autumn'); } } });
    expect(switched).toBeGreaterThan(0);
    turned.slice(switched + 1, switched + 30).forEach((row, i) => expect(Math.abs(row.y - turned[switched + i].y)).toBeLessThan(.012));
    expect(turned[switched + 30].y).toBeGreaterThan(-.005);
    expect(turned[switched + 30].bowl).toBe(false);
    expect(turned.slice(switched + 1).some((row) => row.label === BATH)).toBe(false);
  }, 120000);

  it('logs a dust bath with preening, as feather care', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
    expect(entries.find(([, re]) => re.test(BATH))[0]).toBe('preening');
  });
});
