// BirdLab free roam: when the rain stops, every bird soon gives one quick body shake
// (feathers fluffed, a fast side-to-side roll) to throw off the water, then preens.
// Starts are staggered. Nothing happens without rain, when it starts raining, or in
// guided mode, and the woodland is unchanged until the rain stops.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const SHAKE = 'Shaking off the rain';
function create(seed) {
  const scope = {};
  for (const file of ['avian_woodland_birds.js', 'birdlab_3d_wildlife.js'])
    new Function('window', readFileSync('stem_lab/' + file, 'utf8'))(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', seed });
}
// Rain from the start, cleared at `clearAt` seconds.
function shower(seed, clearAt, seconds, { mode = 'free', season = 'summer', rain = true } = {}) {
  const wildlife = create(seed), frames = [];
  try {
    wildlife.setMode(mode); wildlife.setSeason(season); if (rain) wildlife.setWeather('rain');
    for (let frame = 0; frame < seconds * 30; frame++) {
      if (frame === clearAt * 30) wildlife.setWeather('clear');
      wildlife.update(frame / 30, 1 / 30, null);
      frames.push(wildlife.snapshot().map((b) => ({ id: b.id, label: b.behavior, position: b.position })));
    }
  } finally { wildlife.dispose(); }
  return frames;
}

describe('Bird Lab birds shake off the rain', () => {
  it.each([57, 901])('every bird shakes once soon after the rain stops, then preens (seed %i)', (seed) => {
    const frames = shower(seed, 30, 45), ids = frames[0].map((b) => b.id), starts = [];
    for (const id of ids) {
      const labels = frames.map((frame) => frame.find((b) => b.id === id).label);
      const first = labels.indexOf(SHAKE); // allow-raw-slice: array indexOf
      expect(first, id).toBeGreaterThanOrEqual(30 * 30);
      expect(first - 30 * 30, id + ' shakes within seconds').toBeLessThan(8 * 30);
      starts.push(first);
      // One shake, about 0.7 s, holding still; then a preen comes next.
      let end = first; while (labels[end] === SHAKE) end++;
      expect(end - first).toBeGreaterThan(.5 * 30);
      expect(end - first).toBeLessThan(.8 * 30);
      expect(labels.slice(end).includes(SHAKE), id + ' shakes once').toBe(false);
      const during = frames.slice(first, end).map((frame) => frame.find((b) => b.id === id).position);
      during.forEach((p) => { expect(p[0]).toBeCloseTo(during[0][0], 6); expect(p[2]).toBeCloseTo(during[0][2], 6); });
      const next = labels.slice(end).find((label) => !/^(Scanning|Sitting tight)/.test(label));
      expect(next, id).toMatch(/Preening/);
    }
    // Staggered, not all at once.
    expect(new Set(starts).size).toBeGreaterThan(ids.length / 2);
  }, 120000);

  it('is identical to before until the rain stops; no shake without rain, as rain starts, or in guided mode', () => {
    const rainy = shower(57, 999, 25), dry = shower(57, 999, 25, { rain: false });
    expect(rainy.flat().some((b) => b.label === SHAKE)).toBe(false);
    expect(dry.flat().some((b) => b.label === SHAKE)).toBe(false);
    // Clearing at 20 s leaves the first 20 s exactly as a woodland that kept raining.
    const cleared = shower(57, 20, 25);
    expect(JSON.stringify(cleared.slice(0, 20 * 30))).toBe(JSON.stringify(rainy.slice(0, 20 * 30)));
    const guided = shower(57, 5, 15, { mode: 'guided' });
    expect(guided.flat().some((b) => b.label === SHAKE)).toBe(false);
  }, 120000);

  it('logs the shake with preening, as feather care', () => {
    const source = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const entries = [...source.matchAll(/\{ id: '([a-z]+)',[^\n]*?match: \/(.+?)\/ \}/g)].map((m) => [m[1], new RegExp(m[2])]);
    expect(entries.find(([, re]) => re.test(SHAKE))[0]).toBe('preening');
  });
});
