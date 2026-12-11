import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

export const THREE = createRequire(import.meta.url)('../../vendor/three-r128/three.min.js');

const loadBirdModels = new Function('window', readFileSync('stem_lab/avian_woodland_birds.js', 'utf8'));
const loadWildlife = new Function('window', readFileSync('stem_lab/birdlab_3d_wildlife.js', 'utf8'));

export function createBirdLabBehaviorFixture({ animateBirdModels = false, ...options } = {}) {
  const scope = {};
  loadBirdModels(scope);
  if (!animateBirdModels) {
    const createBird = scope.AvianWoodlandBirds.create;
    scope.AvianWoodlandBirds.create = (...args) => {
      const model = createBird(...args);
      // Keep the native model and its movement profile. The behavior snapshots
      // do not need per-frame deformation of the head, wings, and feet.
      model.update = () => {};
      return model;
    };
  }
  loadWildlife(scope);
  return scope.BirdLab3DWildlife.create(THREE, new THREE.Scene(), { quality: 'low', ...options });
}
