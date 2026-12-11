// BirdLab free roam in winter: a mixed flock. The chickadee leads it slowly
// round the clearing; the titmouse, junco, tree sparrow and goldfinch follow
// its flights. Summer, guided study and the feeding study are unchanged.
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { createBirdLabBehaviorFixture } from './helpers/birdlab_behavior_fixture.js';

const FOLLOWERS = ['tuftedTitmouse', 'darkEyedJunco', 'americanTreeSparrow', 'americanGoldfinch'];
function watch(season, seed, seconds = 180) {
  const wildlife = createBirdLabBehaviorFixture({ seed });
  const result = { spread: [], labels: new Map(), steps: 0, leader: [] };
  try {
    wildlife.setMode('free'); wildlife.setSeason(season);
    let previous = null;
    for (let frame = 0; frame < seconds * 30; frame++) {
      wildlife.update(frame / 30, 1 / 30, null);
      const birds = Object.fromEntries(wildlife.snapshot().map((bird) => [bird.id, bird]));
      const leader = birds.chickadee;
      if (frame % 30 === 0) {
        result.leader.push(leader.position);
        for (const id of ['tuftedTitmouse', 'darkEyedJunco', 'americanGoldfinch'])
          result.spread.push(Math.hypot(birds[id].position[0] - leader.position[0], birds[id].position[2] - leader.position[2]));
      }
      for (const bird of Object.values(birds)) {
        if (bird.behavior === 'Flying with the winter flock') result.labels.set(bird.id, (result.labels.get(bird.id) || 0) + 1);
        if (previous && previous[bird.id]) result.steps = Math.max(result.steps, Math.hypot(...bird.position.map((value, axis) => value - previous[bird.id][axis])));
      }
      previous = Object.fromEntries(Object.values(birds).map((bird) => [bird.id, bird.position]));
    }
  } finally { wildlife.dispose(); }
  result.mean = result.spread.reduce((sum, value) => sum + value, 0) / result.spread.length;
  return result;
}

describe('BirdLab winter mixed flock', () => {
  it.each([17391, 57])('keeps followers closer to the chickadee in winter than in summer (seed %i)', (seed) => {
    const winter = watch('winter', seed), summer = watch('summer', seed);
    expect(winter.mean).toBeLessThan(2.6);
    expect(summer.mean).toBeGreaterThan(winter.mean * 1.6);
  }, 10_000);
  it('has every follower fly after the leader, labelled as flocking, without jumps', () => {
    const winter = watch('winter', 901);
    for (const id of FOLLOWERS) expect(winter.labels.get(id) || 0).toBeGreaterThan(0);
    expect(winter.labels.has('chickadee')).toBe(false);
    expect(winter.steps).toBeLessThan(.42);
  });
  it('moves the whole group round the clearing rather than holding one spot', () => {
    const winter = watch('winter', 17391, 240), path = winter.leader;
    let travel = 0; for (let index = 1; index < path.length; index++) travel += Math.hypot(path[index][0] - path[index - 1][0], path[index][2] - path[index - 1][2]);
    expect(travel).toBeGreaterThan(8);
    path.forEach((point) => expect(Math.hypot(point[0], point[2])).toBeLessThan(7));
  });
  it('never flocks outside winter', () => {
    for (const season of ['spring', 'summer', 'autumn']) expect(watch(season, 57, 120).labels.size).toBe(0);
  });
  it('files the flock label under Moving in the ethogram', () => {
    const tool = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const match = tool.match(/id: 'moving'[^\n]*match: (\/[^\n]*?\/) \}/);
    expect(new Function('return ' + match[1])().test('Flying with the winter flock')).toBe(true);
  });
});
