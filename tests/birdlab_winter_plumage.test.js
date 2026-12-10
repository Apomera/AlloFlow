// BirdLab free roam: in winter cold a resting bird fluffs its feathers (a rounder
// body, folded wings riding out on it); a bird alarmed by the observer sleeks
// them flat in any season. Only the look changes; guided study is untouched.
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
const body = (wildlife, id) => wildlife.root.getObjectByName('woodland-' + id).getObjectByName('woodland-body');
const wings = (wildlife, id) => ['woodland-left-wing', 'woodland-right-wing'].map((name) => wildlife.root.getObjectByName('woodland-' + id).getObjectByName(name));

describe('Bird Lab winter plumage', () => {
  it('fluffs resting birds in winter, with a vigilance label and wings on the body', () => {
    const wildlife = create(17391);
    try {
      wildlife.setMode('free'); wildlife.setSeason('winter');
      const most = {}, labelled = new Set();
      let checkedShape = false;
      for (let frame = 0; frame < 120 * 30; frame++) {
        wildlife.update(frame / 30, 1 / 30, null);
        for (const bird of wildlife.snapshot()) {
          most[bird.id] = Math.max(most[bird.id] || 0, bird.plumage || 0);
          if (/fluffed/.test(bird.behavior)) {
            labelled.add(bird.id);
            expect(bird.behavior).toBe('Scanning, feathers fluffed against the cold');
            expect(bird.plumage).toBeGreaterThanOrEqual(.6); // the snapshot rounds to 0.01
          }
          if (!checkedShape && bird.plumage > .97 && bird.id === 'robin') {
            const scale = body(wildlife, 'robin').scale;
            expect(scale.x).toBeGreaterThan(1.08); expect(scale.y).toBeGreaterThan(1.1);
            for (const wing of wings(wildlife, 'robin')) expect(Math.abs(wing.scale.x)).toBeCloseTo(scale.x, 2);
            checkedShape = true;
          }
        }
      }
      expect(checkedShape).toBe(true);
      const fluffed = Object.keys(most).filter((id) => most[id] > .9);
      expect(fluffed.length, 'residents that fluffed up').toBeGreaterThanOrEqual(10);
      expect(labelled.size).toBeGreaterThanOrEqual(8);
    } finally { wildlife.dispose(); }
  }, 120000);

  it('never fluffs outside winter, but an approached bird sleeks its feathers, then relaxes', () => {
    for (const season of ['spring', 'summer', 'autumn']) {
      const wildlife = create(57);
      try {
        wildlife.setMode('free'); wildlife.setSeason(season);
        let frame = 0, most = 0, least = 0, narrowest = 1;
        for (; frame < 40 * 30; frame++) { wildlife.update(frame / 30, 1 / 30, null); for (const b of wildlife.snapshot()) most = Math.max(most, b.plumage || 0); }
        for (let k = 0; k < 8 * 30; k++, frame++) {
          const robin = wildlife.snapshot().find((b) => b.id === 'robin');
          wildlife.update(frame / 30, 1 / 30, { position: new THREE.Vector3(robin.position[0] + 1.2 - k * .004, 1.6, robin.position[2]) });
          const after = wildlife.snapshot().find((b) => b.id === 'robin');
          least = Math.min(least, after.plumage || 0); narrowest = Math.min(narrowest, body(wildlife, 'robin').scale.x);
          for (const b of wildlife.snapshot()) most = Math.max(most, b.plumage || 0);
        }
        for (let k = 0; k < 40 * 30; k++, frame++) wildlife.update(frame / 30, 1 / 30, null);
        expect(most, season).toBe(0);
        expect(least, season).toBeLessThan(-.9);
        expect(narrowest, season).toBeLessThan(.95);
        expect(wildlife.snapshot().find((b) => b.id === 'robin').plumage, season).toBeUndefined();
        expect(body(wildlife, 'robin').scale.toArray(), season).toEqual([1, 1, 1]);
      } finally { wildlife.dispose(); }
    }
  }, 120000);

  it('drops the plumage at once in guided study and when birds leave for the season', () => {
    const wildlife = create(17391);
    try {
      wildlife.setMode('free'); wildlife.setSeason('winter');
      let frame = 0;
      for (; frame < 90 * 30; frame++) wildlife.update(frame / 30, 1 / 30, null);
      expect(wildlife.snapshot().some((b) => b.plumage > .5)).toBe(true);
      wildlife.setMode('guided'); wildlife.update(frame / 30, 1 / 30, null);
      expect(wildlife.snapshot().filter((b) => b.plumage)).toEqual([]);
      for (const id of ['robin', 'blueJay', 'northernCardinal']) {
        expect(body(wildlife, id).scale.x).toBeLessThanOrEqual(1);
        for (const wing of wings(wildlife, id)) expect(Math.abs(wing.scale.x)).toBe(1);
      }
      // Winter visitors that are away are never left fluffed for their return.
      wildlife.setMode('free'); wildlife.setSeason('winter');
      for (let k = 0; k < 90 * 30; k++, frame++) wildlife.update(frame / 30, 1 / 30, null);
      wildlife.setSeason('spring'); wildlife.update(frame / 30, 1 / 30, null);
      const towhee = wildlife.snapshot().find((b) => b.id === 'easternTowhee');
      expect(towhee && towhee.plumage).toBeFalsy();
    } finally { wildlife.dispose(); }
  }, 120000);

  it('keeps the fluffed label inside the vigilance ethogram entry', () => {
    const tool = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
    const vigilance = tool.match(/\{ id: 'vigilance'[^\n]*match: (\/[^\n]*?\/) \}/);
    expect(vigilance).not.toBeNull();
    const regex = new Function('return ' + vigilance[1])();
    expect(regex.test('Scanning, feathers fluffed against the cold')).toBe(true);
  });
});
