// BirdLab rain soaks the woodland: soil darkens with sky-sheened puddles, bark,
// stone and leaf litter darken, then it all dries over a few minutes. Not in
// winter (snow instead) or high contrast; the dry summer scene keeps its programs.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
function create(options = {}) {
  const scope = {};
  new Function('window', readFileSync('stem_lab/birdlab_3d_habitat.js', 'utf8'))(scope);
  return scope.BirdLab3DHabitat.create(THREE, new THREE.Scene(), { quality: 'high', ...options });
}
function run(habitat, from, seconds) {
  for (let t = from; t <= from + seconds + 1e-9; t += .25) habitat.update(t, 0);
  return from + seconds;
}
// What the renderer would compile, from a stub with the anchors three.js uses.
function compiled(material) {
  const shader = { uniforms: {}, vertexShader: '#include <begin_vertex>\n#include <fog_vertex>\n', fragmentShader: 'void main(){\n#include <lights_physical_fragment>\n}' };
  material.onBeforeCompile(shader, {});
  return shader;
}

describe('Bird Lab rain soaks and dries the woodland', () => {
  it('soaks in over about 20 s of rain and dries over about 2.5 minutes after', () => {
    const habitat = create();
    try {
      let t = run(habitat, 0, 2);
      expect(habitat.getWetness()).toBe(0);
      habitat.setRain(true); t = run(habitat, t, 10);
      const soaking = habitat.getWetness();
      expect(soaking).toBeGreaterThan(.2); expect(soaking).toBeLessThan(.9);
      t = run(habitat, t, 15);
      expect(habitat.getWetness()).toBe(1);
      habitat.setRain(false); t = run(habitat, t, 60);
      const drying = habitat.getWetness();
      expect(drying).toBeGreaterThan(.4); expect(drying).toBeLessThan(.85);
      t = run(habitat, t, 60);
      expect(habitat.getWetness()).toBeLessThan(drying);
      t = run(habitat, t, 35);
      expect(habitat.getWetness()).toBe(0);
    } finally { habitat.dispose(); }
  });

  it('stays dry in winter (snow) and in high contrast', () => {
    const winter = create();
    try {
      winter.setSeason('winter'); winter.setRain(true); run(winter, 0, 30);
      expect(winter.getWetness()).toBe(0);
    } finally { winter.dispose(); }
    const contrast = create();
    try {
      contrast.setRain(true); let t = run(contrast, 0, 30);
      expect(contrast.getWetness()).toBe(1);
      contrast.setLightState({ highContrast: true }); run(contrast, t, .5);
      expect(contrast.getWetness()).toBe(0);
    } finally { contrast.dispose(); }
  });

  it('keeps the dry summer programs until the first rain, then wets ground, wood, litter and foliage', () => {
    const habitat = create();
    try {
      const part = (name) => habitat.root.getObjectByName(name).material;
      expect(part('continuous-woodland-ground').userData.blSeason).toBeUndefined();
      habitat.setRain(true);
      expect(part('continuous-woodland-ground').userData.blSeason).toBe('ground');
      const ground = compiled(part('continuous-woodland-ground'));
      expect(ground.uniforms.blWet).toBeDefined();
      expect(ground.fragmentShader).toContain('uniform float blWet;');
      expect(ground.fragmentShader).toMatch(/roughnessFactor=mix/);
      // The sky sheen sits behind a preprocessor guard, which must start its own line.
      expect(ground.fragmentShader).toMatch(/\n#ifdef USE_FOG\n[^\n]*totalEmissiveRadiance\+=fogColor[^\n]*\n#endif/);
      for (const name of ['branching-woodland-trunks', 'weathered-clearing-stones', 'curled-fallen-leaf-drifts', 'falling-woodland-leaves', 'fine-meadow-grasses'])
        expect(compiled(part(name)).fragmentShader, name).toContain('float blW=blWet*(1.-blSnow);');
      // Lying leaves soak like the litter, not like the canopy.
      expect(compiled(part('falling-woodland-leaves')).fragmentShader).toContain('diffuseColor.rgb*=1.-blW*.5;');
      expect(compiled(part('individual-leaf-sprays')).fragmentShader).toContain('diffuseColor.rgb*=1.-blW*.12;');
      // Far scenery is left to the haze.
      expect(compiled(part('distant-connected-woodland-ridge')).fragmentShader).not.toContain('blW=');
    } finally { habitat.dispose(); }
  });
});
