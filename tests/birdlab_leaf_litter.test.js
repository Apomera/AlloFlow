// BirdLab fallen leaves show leaf litter in every stage of decay (dark rotted,
// oak brown, russet, weathered grey-tan, a little ochre) instead of one pale tan,
// so they sit in the soil rather than glowing on it. Deterministic per build.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
function litter(quality) {
  const scope = {};
  new Function('window', readFileSync('stem_lab/birdlab_3d_habitat.js', 'utf8'))(scope);
  const habitat = scope.BirdLab3DHabitat.create(THREE, new THREE.Scene(), { quality });
  const mesh = habitat.root.getObjectByName('curled-fallen-leaf-drifts'), base = mesh.material.color, colors = [];
  for (let i = 0; i < mesh.count; i++) {
    const c = new THREE.Color(); mesh.getColorAt(i, c);
    // What the leaf shows: its tint times the base colour and the pale texture.
    colors.push([c.r * base.r * .85, c.g * base.g * .85, c.b * base.b * .85]);
  }
  habitat.dispose();
  return colors;
}
const luma = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b;

describe('Bird Lab leaf litter', () => {
  it.each(['high', 'low'])('mixes decay stages and stays within the soil tones (%s)', (quality) => {
    const colors = litter(quality);
    expect(colors.length).toBeGreaterThan(50);
    // Nothing glows: even the palest weathered leaf stays a mid tone.
    expect(Math.max(...colors.map(luma))).toBeLessThan(.2);
    expect(colors.some((c) => luma(c) < .03), 'dark rotted leaves').toBe(true);
    expect(colors.some((c) => c[0] / c[1] > 1.9), 'russet leaves').toBe(true);
    expect(colors.some((c) => c[2] / c[0] > .5), 'weathered grey-tan leaves').toBe(true);
    expect(colors.some((c) => c[0] / c[2] > 6 && luma(c) > .1), 'a little ochre').toBe(true);
    // Same habitat, same leaves.
    expect(litter(quality)).toEqual(colors);
  });
});
