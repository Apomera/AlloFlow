import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';

const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const source = readFileSync('stem_lab/stem_tool_raptorhunt.js', 'utf8');
const makeHistory = source.slice(source.indexOf('function makeStudyPoseHistory('), source.indexOf('var studyPoses = makeStudyPoseHistory('));

function setup() {
  const node = () => Object.assign(new THREE.Group(), { morphTargetInfluences: [0, 0, 0, 0] });
  const scene = {
    raptorGroup: node(), body: node(), headGroup: node(), tail: node(), talonGroup: node(),
    leftWingGroup: node(), rightWingGroup: node(), leftPrimaryFeathers: [node()], rightPrimaryFeathers: [node()],
    wingMorphMeshes: [node(), node()], raptorFeet: [node(), node()],
    raptor: { x: 0, z: 0, y: 70, speed: 12, diving: false, landed: false, crashed: false },
    blinkPhase: { value: 0 }, carriedPrey: null, motionNow: 0, missionElapsed: 0,
    terrainHeightAt: () => -8, flightSurfaceAt: x => x > 0 ? -1.5 : -8
  };
  scene.headMesh = scene.headGroup;
  scene.raptorGroup.rotation.order = scene.headMesh.rotation.order = 'YXZ';
  const history = runInNewContext(makeHistory + '; makeStudyPoseHistory()', scene);
  function step(t, paused = false) {
    scene.motionNow = t; scene.missionElapsed = t / 1000;
    history.sample(paused);
  }
  return { scene, history, step };
}

describe('Raptor studio pose history', () => {
  it('restores eyelids when a past pose is drawn, even after an interrupted render', () => {
    const { history, step, scene } = setup();
    scene.blinkPhase.value = .43; step(50);
    scene.blinkPhase.value = .16; step(100);
    scene.blinkPhase.value = 0; step(150, true);
    expect(history.at(1).blink).toBe(.16);
    expect(() => history.present(history.at(0), () => {
      expect(scene.blinkPhase.value).toBe(.43);
      throw new Error('cancel');
    })).toThrow('cancel');
    expect(scene.blinkPhase.value).toBe(0);
    expect(history.present(history.at(1), () => scene.blinkPhase.value)).toBe(.16);
    expect(scene.blinkPhase.value).toBe(0);
  });

  it.each([16, 25, 40, 50])('finds a recorded sweep and keeps it out of reduced-motion flight at %d ms', dt => {
    const advance = runInNewContext('(' + source.slice(source.indexOf('function advanceRaptorBlink('), source.indexOf('var blinkCycle=')) + ')');
    const recent = runInNewContext('(' + source.slice(source.indexOf('function latestRaptorBlink('), source.indexOf('function updateBlinkReadings(')) + ')');
    for (const owl of [false, true]) {
      const { history, step, scene } = setup();
      const cycle = { start: -1, next: 1320, rest: 3120, index: 0 };
      const at = (t, turning, reduced) => {
        scene.blinkPhase.value = advance(cycle, t, turning, owl, reduced);
        step(t);
      };
      for (let ms = 0; ms < 1200; ms += dt) at(ms, false, false);
      expect(recent(history)).toBe(-1);
      for (let ms = 1200; ms <= 1800; ms += dt) at(ms, true, false);
      expect(cycle.index).toBe(1);
      expect(history.at(recent(history)).blink).toBeGreaterThan(0);
      expect(scene.blinkPhase.value).toBe(0);
      // A quiet gaze can blink too. The latest sweep takes precedence.
      for (let ms = 1900; ms <= 7000; ms += dt) at(ms, false, false);
      const mark = history.at(recent(history));
      expect(mark.time).toBeGreaterThan(4500);
      expect(mark.blink).toBeGreaterThan(.06);
      expect(mark.blink).toBeLessThan(.95);
      const before = cycle.index;
      for (let ms = 7100; ms <= 13700; ms += dt) at(ms, true, true);
      expect(cycle.index).toBe(before);
      expect(scene.blinkPhase.value).toBe(0);
      expect(recent(history)).toBe(-1);
    }
  });

  it.each([5, 16, 25, 40, 50])('bounds history and reuses the same arrays at a %d ms cadence', dt => {
    const { history, step } = setup();
    const buffers = new Set();
    for (let t = 0; t < 60000; t += dt) {
      step(t);
      const last = history.at(history.last());
      buffers.add(last.pose);
      if (last.time % 500 === 0) {
        expect(history.last()).toBeLessThanOrEqual(120);
        expect(last.time - history.at(0).time).toBeLessThanOrEqual(6000);
      }
    }
    expect(buffers.size).toBeLessThanOrEqual(121);
    expect(history.last()).toBeGreaterThanOrEqual(118);
    step(60001, true); step(60001, true);
    expect(history.at(history.last()).time).toBe(60001);
    expect(history.at(-1)).toBeNull();
    expect(history.at(history.last() + 1)).toBeNull();
    for (let i = 1; i <= history.last(); i++) {
      expect(history.at(i).elapsedS).toBeGreaterThan(history.at(i - 1).elapsedS);
    }
    step(77000); expect(history.last()).toBe(0);
    step(0); expect(history.last()).toBe(0);
    expect(history.at(0).time).toBe(0);
  });

  it('includes the exact pause and matches the recorded height datum, speed and state', () => {
    const { history, step, scene } = setup();
    step(50);
    Object.assign(scene.raptor, { speed: 16.3, y: 5.2, x: 1, diving: true });
    step(100); step(123.45, true);
    expect(history.last()).toBe(1);
    expect(history.at(0)).toMatchObject({ aboveWater: false, heightM: 78, speed: 12, grounded: false, diving: false });
    expect(history.at(1)).toMatchObject({ time: 123.45, aboveWater: true, heightM: 6.7, speed: 16.3, diving: true });
    scene.raptor.landed = true; scene.raptor.y = -1.9;
    step(190);
    expect(history.at(2)).toMatchObject({ grounded: true, heightM: 0 });
  });

  it('uses the current origin and heading, restores all joints and weights on failure and retains no prey objects', () => {
    const { scene: s, step, history } = setup();
    s.raptorGroup.rotation.set(-0.51, -1, 0.3);
    s.leftWingGroup.rotation.z = 0.54;
    s.wingMorphMeshes[0].morphTargetInfluences[3] = 0.7;
    s.headMesh.rotation.set(0.1, 0.5, 0);
    s.rightPrimaryFeathers[0].rotation.z = 0.08;
    step(0);
    const fish = new THREE.Group();
    fish.position.set(2, 3, 4); fish.rotation.x = 0.13;
    s.carriedPrey = { prey: { mesh: fish } };
    s.raptorFeet[0].morphTargetInfluences[1] = 0.35;
    step(100);
    s.raptorGroup.position.set(40, 70, 5); s.raptorGroup.rotation.set(-0.12, 2.75, -0.141592);
    s.leftWingGroup.rotation.z = 0.043;
    s.wingMorphMeshes[0].morphTargetInfluences[3] = 0;
    s.rightPrimaryFeathers[0].rotation.z = -0.1;
    s.raptorFeet[0].morphTargetInfluences[1] = 1;
    s.headMesh.rotation.set(-0.1, 0.21, 0);
    fish.position.set(3, 4, 5); fish.rotation.x = 0.23;
    step(180, true);
    const current = () => [s.raptorGroup, s.leftWingGroup, s.headMesh, s.rightPrimaryFeathers[0], s.wingMorphMeshes[0], s.raptorFeet[0], fish]
      .map(p => [p.visible, ...p.position.toArray(), ...p.rotation.toArray(), ...p.quaternion.toArray(), ...(p.morphTargetInfluences || [])]);
    const original = current();
    expect(() => history.present(history.at(0), () => {
      expect(fish.visible).toBe(false);
      expect(s.raptorGroup.rotation.toArray()).toEqual([-0.51, 2.75, 0.3, 'YXZ']);
      expect(s.raptorGroup.position.toArray()).toEqual([40, 70, 5]);
      expect(s.wingMorphMeshes[0].morphTargetInfluences[3]).toBe(0.7);
      expect(s.rightPrimaryFeathers[0].rotation.z).toBe(0.08);
      expect(s.headMesh.rotation.toArray()).toEqual([0.1, 0.5, 0, 'YXZ']);
      throw new Error('interrupted draw');
    })).toThrow('interrupted draw');
    expect(current()).toEqual(original);
    expect(history.present(history.at(1), arg => {
      expect(fish.visible).toBe(true);
      expect(fish.position.toArray()).toEqual([2, 3, 4]);
      expect(s.raptorFeet[0].morphTargetInfluences[1]).toBe(0.35);
      return arg;
    }, 17)).toBe(17);
    expect(current()).toEqual(original);
    expect(Object.values(history.at(1)).filter(v => v && typeof v === 'object')).toEqual([history.at(1).pose]);
    s.carriedPrey.prey.mesh = new THREE.Group();
    expect(history.present(history.at(1), () => s.carriedPrey.prey.mesh.visible)).toBe(false);
    expect(s.carriedPrey.prey.mesh.visible).toBe(true);
  });
});
