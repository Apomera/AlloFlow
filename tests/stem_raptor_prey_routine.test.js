// Raptor Lab prey and scenery behavior: calm prey keep a feed / look / move
// routine (and stop instead of skating on after a chase), escape jinks are
// irregular, one bolting prey alarms its neighbors, flocking birds spawn in
// small groups, and kettle hawks peel off the thermal and are replaced.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it, expect } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
const THREE = createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const FILE = 'stem_lab/stem_tool_raptorhunt.js';
const source = readFileSync(FILE, 'utf8');
function grab(start) {
  const begin = indexOfOrThrow(source, start, { file: FILE, label: start });
  let depth = 0, end = indexOfOrThrow(source, '{', { from: begin, file: FILE, label: start + ' {' });
  for (; end < source.length; end++) { if (source[end] === '{') depth++; else if (source[end] === '}' && --depth === 0) break; }
  return source.slice(begin, end + 1) + (start.startsWith('var') ? ';' : '');
}
const api = Function([grab('var CALM_PREY_ROUTINES='), grab('function advanceCalmPrey('), grab('function advancePreyJink(')].join('\n') +
  ';return {routines:CALM_PREY_ROUTINES,calm:advanceCalmPrey,jink:advancePreyJink};')();
function seeded(seed) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }

describe('Raptor Lab calm prey routine', () => {
  it('lets a foraging mouse wait longer than a squirrel before dashing for cover', () => {
    const reacts = Function(grab('function preyReactsToApproach(') + ';return preyReactsToApproach;')();
    const mouse = { behavior: 'wander' }, squirrel = { behavior: 'flee-on-sight' };
    expect(reacts(mouse, 'rodent', 20, 32)).toBe(false);
    expect(reacts(squirrel, 'rodent', 20, 32)).toBe(true);
    expect(reacts(mouse, 'rodent', 18, 32)).toBe(true);
    expect(reacts(mouse, 'rodent', 18, 19.2)).toBe(false);
    expect(reacts({ behavior: 'still' }, 'rodent', 1, 32)).toBe(false);
  });
  it.each([['bird', 8], ['rabbit', 7], ['rodent', 3], ['snake', 1.8], ['fish', 1.5], ['mammal', 11]])(
    'brings a %s that stopped fleeing to a halt, then alternates rest and short moves', (kind, speed) => {
      const random = seeded(11), prey = { vx: speed * 1.2, vz: 0, data: { speedMps: speed } }, dt = 1 / 60;
      let stoppedAt = null, still = 0, moving = 0, fastest = 0, turns = new Set();
      for (let frame = 0; frame < 90 * 60; frame++) {
        api.calm(prey, kind, dt, random);
        const pace = Math.hypot(prey.vx, prey.vz), t = (frame + 1) * dt;
        if (stoppedAt === null && pace < speed * .1) stoppedAt = t;
        if (t > 3) { fastest = Math.max(fastest, pace); if (pace < .05) still++; else moving++; }
        if (pace > .2) turns.add(Math.round(Math.atan2(prey.vz, prey.vx) * 4));
      }
      expect(stoppedAt).toBeLessThan(2.5);
      expect(still / 60, 'seconds spent feeding or looking up').toBeGreaterThan(10);
      expect(moving / 60, 'seconds spent moving').toBeGreaterThan(8);
      const routine = api.routines[kind];
      expect(fastest).toBeLessThanOrEqual(speed * Math.max(routine.pace[1], routine.flit ? .45 : 0) + 1e-9);
      expect(turns.size, 'moves wander in new directions').toBeGreaterThan(3);
    });
  it('lets calm birds flit a short hop above the ground now and then', () => {
    const random = seeded(3), prey = { vx: 0, vz: 0, data: { speedMps: 8 } };
    let flits = 0, previous = '';
    for (let frame = 0; frame < 600 * 60; frame++) {
      const calm = api.calm(prey, 'bird', 1 / 60, random);
      if (calm.mode === 'flit' && previous !== 'flit') { flits++; expect(calm.lift).toBe(1.2); }
      previous = calm.mode;
    }
    expect(flits).toBeGreaterThan(2);
  });
  it('freezes a prey told to freeze, then lets it resume', () => {
    const random = seeded(5), prey = { vx: 1, vz: 0, data: { speedMps: 3 }, calm: { mode: 'freeze', left: 2, heading: 0, pace: 0, lift: 0 } };
    for (let frame = 0; frame < 90; frame++) api.calm(prey, 'rodent', 1 / 60, random);
    expect(Math.hypot(prey.vx, prey.vz)).toBeLessThan(.05);
    expect(prey.calm.mode).toBe('freeze');
    for (let frame = 0; frame < 120; frame++) api.calm(prey, 'rodent', 1 / 60, random);
    expect(prey.calm.mode).not.toBe('freeze');
  });
});

describe('Raptor Lab escape jinks', () => {
  it('changes direction at irregular moments and sizes within the zigzag, and stays straight in reduced motion', () => {
    const random = seeded(9), prey = {}, values = [];
    for (let frame = 0; frame < 900; frame++) values.push(api.jink(prey, .48, 'bird', frame * 1000 / 60, 1 / 60, random, false));
    const turns = [];
    for (let i = 2; i < values.length; i++) if (Math.sign(values[i] - values[i - 1]) !== Math.sign(values[i - 1] - values[i - 2]) && values[i] !== values[i - 1]) turns.push(i);
    const gaps = turns.slice(1).map((value, index) => value - turns[index]);
    expect(turns.length).toBeGreaterThan(5);
    expect(Math.max(...gaps) - Math.min(...gaps), 'unequal gaps between jinks').toBeGreaterThan(15);
    expect(Math.max(...values.map(Math.abs))).toBeLessThanOrEqual(.48);
    expect(api.jink({}, .48, 'bird', 0, 1 / 60, random, true)).toBe(0);
    expect(source).not.toContain('Math.sin(motionNow * 0.006 + pm2.escapePhase) * pm2.escapeProfile.zigzag');
  });
});

describe('Raptor Lab prey loop wiring', () => {
  const loop = sliceBetween(source, '// ── Prey AI ──', 'updateWaterWakes(now,dt);', { file: FILE, label: 'Prey AI loop' });
  it('alarms the neighbors of a prey that first notices the raptor, and settles calmed prey', () => {
    expect(loop).toContain('if (!pm2.alerted) raisePreyAlarm(pm2);');
    expect(loop).toContain("if (!pm2.alerted && (pm2.data.behavior === 'flee-on-sight' || pm2.animation.kind === 'insect')) {");
    expect(loop).toContain("pm2.calm = { mode: 'freeze', left: 1.5 + Math.random() * 2");
    expect(loop).toContain('if (!pm2.alerted) pm2.calm = null;');
    expect(loop).toContain("} else if (!pm2.stoopFlight && pm2.data.behavior !== 'still') {\n              holdPreyInCover(pm2, pd3, motionNow);\n              advanceCalmPrey(pm2, pm2.animation.kind, dt, Math.random, pm2.waryUntil > motionNow);");
    expect(loop).not.toContain('pm2.vx = (Math.random() - 0.5) * pm2.data.speedMps;');
  });
  it('alarms only nearby prey, never in the hover or plunge missions, and sooner the closer they are', () => {
    const raise = Function('mission', 'preyMeshes', 'motionNow', grab('function raisePreyAlarm(') + ';return raisePreyAlarm;');
    const at = (x, z, kind = 'bird') => ({ mesh: { position: { x, z } }, animation: { kind } });
    const source1 = at(0, 0), near = at(10, 0), far = at(40, 0), mouse = at(15, 0, 'rodent'), calmed = at(5, 0);
    calmed.alerted = true;
    raise({ id: 'freeFlight' }, [source1, near, far, mouse, calmed], 1000)(source1);
    expect(near.alarmAt).toBe(1000 + 180 + 140);
    expect(mouse.alarmAt).toBe(1000 + 180 + 15 * 14);
    expect(far.alarmAt).toBeUndefined();
    expect(calmed.alarmAt).toBeUndefined();
    const hover = at(5, 0);
    raise({ id: 'windHover' }, [source1, hover], 1000)(source1);
    expect(hover.alarmAt).toBeUndefined();
    // A rodent's alarm carries less far than a bird's.
    const mouseSource = at(0, 0, 'rodent'), neighbor = at(25, 0);
    raise({ id: 'freeFlight' }, [mouseSource, neighbor], 0)(mouseSource);
    expect(neighbor.alarmAt).toBeUndefined();
  });
  it('spawns flocking birds in small groups at the start and on respawn', () => {
    expect(source).toContain('var FLOCKING_PREY = { songbird: true, pigeon: true, mourningDove: true, ptarmigan: true, shorebird: true };');
    expect(source.match(/spawnPreyGroup\(\)\.forEach/g).length).toBe(2);
    expect(source).toContain('var preyId = speciesOverride || (flockOf ? flockOf.data.id : preyList[Math.floor(Math.random() * preyList.length)]);');
  });
});

describe('Raptor Lab kettle hawks', () => {
  const update = Function('kettleBirds', 'thermalGroup', 'thermalOrigin', 'state',
    'var _rmFX=false;' + sliceBetween(source, 'var KETTLE_TRAVEL', 'var hunterGroup = null', { file: FILE, label: 'kettle birds' }) +
    ';return function(dt,reduced){_rmFX=reduced;updateKettleBirds(dt);};');
  function hawk(index) {
    return { root: new THREE.Object3D(), phase: index * .9, radius: 16 + (index % 3) * 6, height: 62 + index * 34, direction: index % 2 ? 1 : -1,
      state: 'circle', turn: index * .9, rise: (index * .9 * 30) % 240, riseRate: 2.6 + (index * .37 % 1) * 1.8, x: 0, y: 0, z: 0, heading: 0, age: 0 };
  }
  it('circles up the thermal, peels off along the line of travel, and a newcomer joins at the bottom', () => {
    const birds = [hawk(3)], origin = { x: 0, z: 150 }, step = update(birds, { position: { y: 0 } }, origin);
    const states = [], positions = [], headings = [];
    for (let frame = 0; frame < 220 * 20; frame++) {
      step(1 / 20, false);
      states.push(birds[0].state); positions.push(birds[0].root.position.clone()); headings.push(birds[0].heading);
      // A departed hawk is re-used as a newcomer 260 m upwind; only that frame may jump.
      if (frame && !(states[frame - 1] === 'depart' && states[frame] === 'arrive')) {
        expect(positions[frame].distanceTo(positions[frame - 1])).toBeLessThan(1.2);
        const turned = headings[frame] - headings[frame - 1];
        expect(Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned))), 'no heading snap at frame ' + frame).toBeLessThan(.2);
      }
    }
    const departs = states.indexOf('depart'), arrives = states.indexOf('arrive'), rejoins = states.indexOf('circle', arrives);
    expect(departs).toBeGreaterThan(0); expect(arrives).toBeGreaterThan(departs); expect(rejoins).toBeGreaterThan(arrives);
    const away = positions[arrives - 1];
    expect(Math.hypot(away.x - origin.x, away.z - origin.z), 'glided well away from the thermal').toBeGreaterThan(250);
    const along = (away.x - origin.x) * Math.sin(.7) + (away.z - origin.z) * Math.cos(.7);
    expect(along / Math.hypot(away.x - origin.x, away.z - origin.z), 'left along the shared line of travel').toBeGreaterThan(.9);
    expect(positions[rejoins].y).toBeLessThan(positions[departs].y);
  });
  it('holds every hawk still in reduced motion', () => {
    const birds = [hawk(0), hawk(4)], step = update(birds, { position: { y: 0 } }, { x: 0, z: 150 });
    step(1 / 20, true); const before = birds.map(bird => bird.root.position.clone());
    for (let frame = 0; frame < 200; frame++) step(1 / 20, true);
    birds.forEach((bird, index) => expect(bird.root.position.distanceTo(before[index])).toBe(0));
  });
  it('builds each kettle hawk with the matching state and drives it with the frame time', () => {
    expect(source).toContain("state: 'circle', turn: kettleIndex * 0.9, rise: (kettleIndex * 0.9 * 30) % 240, riseRate: 2.6 + (kettleIndex * 0.37 % 1) * 1.8");
    expect(source).toContain('if (kettleBirds.length) updateKettleBirds(dt);');
  });
});

describe('Raptor Lab prey notice a hunter later when feeding or approached from behind', () => {
  const notice = Function('var PREY_BLIND_SPOT,PREY_FEEDS_HEAD_DOWN;' +
    sliceBetween(source, 'var PREY_BLIND_SPOT=', 'var CALM_PREY_ROUTINES=', { file: FILE, label: 'prey awareness' }) +
    ';return {awareness:preyAwareness,feeding:preyFeedingHeadDown};')();
  const heads = Function([grab('function advanceGroundPreyHead('), grab('function advanceBirdPreyHead(')].join('\n') +
    ';return {ground:advanceGroundPreyHead,bird:advanceBirdPreyHead};')();
  // Facing +z (heading 0); the hunter's direction is given from the prey.
  const prey = (mode, alerted = false) => ({ calm: mode ? { mode } : null, alerted, animation: { pose: { heading: 0 } } });
  it('only ever shrinks the noticing distance', () => {
    for (const kind of ['bird', 'rabbit', 'rodent', 'mammal', 'insect', 'snake', 'fish'])
      for (const mode of [null, 'feed', 'look', 'move', 'freeze'])
        for (let angle = 0; angle < Math.PI * 2; angle += .1) {
          const scale = notice.awareness(prey(mode), kind, Math.sin(angle), Math.cos(angle));
          expect(scale).toBeGreaterThanOrEqual(.45); expect(scale).toBeLessThanOrEqual(1);
        }
  });
  it('a feeding bird notices later than a watchful one; insects, fish and snakes do not change', () => {
    expect(notice.awareness(prey('feed'), 'bird', 1, 0)).toBeCloseTo(.65);
    expect(notice.awareness(prey('look'), 'bird', 1, 0)).toBe(1);
    expect(notice.awareness(prey('feed', true), 'bird', 1, 0)).toBe(1);
    for (const kind of ['insect', 'fish', 'snake']) expect(notice.awareness(prey('feed'), kind, 0, -1)).toBe(1);
  });
  it('only the narrow arc straight behind the head is blind, narrowest for a rabbit', () => {
    expect(notice.awareness(prey('look'), 'bird', 0, -1)).toBeCloseTo(.6);
    expect(notice.awareness(prey('look'), 'bird', Math.sin(Math.PI - .4), Math.cos(Math.PI - .4))).toBe(1);
    expect(notice.awareness(prey('look'), 'bird', 1, 0)).toBe(1);
    expect(notice.awareness(prey('look'), 'rabbit', Math.sin(Math.PI - .2), Math.cos(Math.PI - .2))).toBe(1);
    expect(notice.awareness(prey('look'), 'rabbit', 0, -1)).toBeCloseTo(.6);
    expect(notice.awareness(prey('feed'), 'bird', 0, -1)).toBe(.45);
  });
  it('applies to unalerted prey in the hunt loop', () => {
    expect(source).toContain('if (!pm2.alerted) preyDetectionRadius *= preyAwareness(pm2, pm2.animation.kind, -pdx, -pdz);');
  });
  it('a feeding head stays low and nearly still; without the flag the head is unchanged', () => {
    const look = () => ({ phase: null, rate: 0, activity: 0, yaw: 0, pitch: 0, roll: 0, lookSide: 0, rateScale: 1, yawLimit: .3, pitchLimit: .12 });
    const plain = look(), again = look(), fed = look(), bird = look(), birdFed = look();
    let fedYaw = 0, plainYaw = 0, lowest = Infinity;
    for (let frame = 0; frame < 600; frame++) {
      heads.ground(plain, 0, 0, 0, false, 1 / 60, false, 1.3);
      heads.ground(again, 0, 0, 0, false, 1 / 60, false, 1.3, false);
      heads.ground(fed, 0, 0, 0, false, 1 / 60, false, 1.3, true);
      heads.bird(bird, 0, 0, 0, false, 0, 1 / 60, false, 1.3);
      heads.bird(birdFed, 0, 0, 0, false, 0, 1 / 60, false, 1.3, true);
      if (frame > 120) { fedYaw = Math.max(fedYaw, Math.abs(fed.yaw)); plainYaw = Math.max(plainYaw, Math.abs(plain.yaw)); lowest = Math.min(lowest, fed.pitch, birdFed.pitch); }
    }
    expect(again).toEqual(plain);
    expect(fedYaw).toBeLessThan(plainYaw * .4);
    expect(lowest).toBeGreaterThan(.06);
    expect(Math.max(fed.pitch, birdFed.pitch)).toBeLessThanOrEqual(.12 + 1e-9);
    expect(birdFed.pitch).toBeGreaterThan(bird.pitch);
    const still = look(); heads.ground(still, 0, 0, 0, false, 1 / 60, true, 1.3, true); expect(still.pitch).toBe(0);
  });
});

describe('Raptor Lab crows mob a hawk that sits too long', () => {
  const slice = sliceBetween(source, '        // Crows mob a hawk that sits too long', '        function updateHunterCue() {', { file: FILE, label: 'mobbing crows' });
  const make = (missionId, night = false) => {
    const scene = new THREE.Scene(), raptor = { x: 0, y: 10, z: 0, landed: true, crashed: false }, log = [], said = [];
    const api = Function('THREE', 'scene', 'mission', 'isNight', 'raptor', 'energyEventLog', 'rhAnnounce',
      'var _rmFX=false,motionNow=0;' + grab('function buildFlyingRaptor(') + slice +
      ';return {crows:mobCrows,state:mobState,group:mobGroup,step:function(dt,ms,reduced){motionNow=ms;_rmFX=!!reduced;updateMobbingCrows(dt);}};')(
      THREE, scene, { id: missionId }, night, raptor, log, (text) => said.push(text));
    return { api, raptor, log, said };
  };
  it('arrives after the hawk sits for a while, circles close, swoops, chases a takeoff, then leaves and rests', () => {
    const { api, raptor, log, said } = make('open');
    let ms = 0, closest = Infinity, phases = [];
    const run = (seconds, each) => { for (let f = 0; f < seconds * 20; f++) { ms += 50; api.step(1 / 20, ms); if (each) each(); if (phases.at(-1) !== api.state.phase) phases.push(api.state.phase); } };
    run(17); expect(api.state.phase).toBe('idle'); expect(api.group.visible).toBe(false);
    run(2); expect(api.state.phase).toBe('mob'); expect(api.group.visible).toBe(true);
    expect(log.at(-1).msg).toMatch(/mobbing/); expect(said).toEqual(['Crows are mobbing the hawk.']);
    let last = api.crows.map((c) => [c.x, c.y, c.z]);
    run(20, () => {
      api.crows.forEach((c, i) => {
        closest = Math.min(closest, Math.hypot(c.x - raptor.x, c.y - raptor.y, c.z - raptor.z));
        expect(Math.hypot(c.x - last[i][0], c.y - last[i][1], c.z - last[i][2])).toBeLessThan(1.1);
      });
      last = api.crows.map((c) => [c.x, c.y, c.z]);
    });
    expect(closest).toBeLessThan(3);
    api.crows.forEach((c) => expect(Math.hypot(c.x - raptor.x, c.z - raptor.z)).toBeLessThan(12));
    raptor.landed = false; run(1); expect(api.state.phase).toBe('chase');
    run(20); expect(api.state.phase).toBe('idle'); expect(api.group.visible).toBe(false);
    expect(phases).toEqual(['idle', 'mob', 'chase', 'leave', 'idle']);
    raptor.landed = true; run(30); expect(api.state.phase).toBe('idle'); // still resting from the last mob
    run(20); expect(api.state.phase).toBe('mob');
  });
  it('gives up after a long sit, and never appears at night, in other missions or under reduced motion', () => {
    const { api } = make('perchHunt'); let ms = 0;
    for (let f = 0; f < 70 * 20; f++) { ms += 50; api.step(1 / 20, ms); }
    expect(api.state.phase).toBe('idle'); expect(api.state.cooldownUntil).toBeGreaterThan(ms);
    expect(make('open', true).api.group).toBe(null);
    expect(make('thermalKettle').api.group).toBe(null);
    const calm = make('open'); ms = 0;
    for (let f = 0; f < 60 * 20; f++) { ms += 50; calm.api.step(1 / 20, ms, true); }
    expect(calm.api.state.phase).toBe('idle'); expect(calm.api.group.visible).toBe(false); expect(calm.log).toEqual([]);
  });
  it('runs every frame of the hunt and leaves prey alone', () => {
    expect(source).toContain('          if (kettleBirds.length) updateKettleBirds(dt);\n          updateMobbingCrows(dt);\n');
    expect(slice).not.toMatch(/preyMeshes|pm2\.|\.alerted\b|alarmAt/);
  });
});

describe('Raptor Lab prey hide in cover, then come back out', () => {
  const cover = Function('var PREY_COVER_REACHED_M,PREY_HIDDEN_DETECTION,PREY_HIDE_WATCH_M,PREY_HIDE_MAX_MS;' +
    sliceBetween(source, 'var PREY_COVER_REACHED_M=', '// Calm prey keep a routine', { file: FILE, label: 'prey cover' }) + grab('var CALM_PREY_ROUTINES=') + grab('function advanceCalmPrey(') +
    ';return {take:preyTakesCover,hold:holdPreyInCover,calm:advanceCalmPrey,hidden:PREY_HIDDEN_DETECTION,watch:PREY_HIDE_WATCH_M,max:PREY_HIDE_MAX_MS};')();
  const loop = sliceBetween(source, '// ── Prey AI ──', 'updateWaterWakes(now,dt);', { file: FILE, label: 'Prey AI loop' });
  // Runs a hidden rabbit; hawkAt(t) gives the hunter's distance. Reports when it came out.
  function hide(hawkAt, seed = 5) {
    const random = seeded(seed), dt = 1 / 60, prey = { vx: 6, vz: 0, alerted: true, fleeBoost: 1.6, coverTarget: { x: 0, z: 0 }, alarmAt: 9, data: { speedMps: 7 } };
    cover.take(prey, 0, random);
    let fastestHidden = 0, cameOut = null;
    for (let frame = 1; frame < 80 * 60; frame++) {
      const t = frame * dt;
      cover.hold(prey, hawkAt(t), t * 1000);
      cover.calm(prey, 'rabbit', dt, random);
      if (prey.hiding && prey.calm.mode === 'freeze' && t > 2) fastestHidden = Math.max(fastestHidden, Math.hypot(prey.vx, prey.vz));
      if (!prey.hiding && cameOut === null) cameOut = t;
    }
    return { prey, fastestHidden, cameOut };
  }
  it('stops at cover, drops its flight state and holds still', () => {
    const prey = { vx: 6, vz: 2, alerted: true, fleeBoost: 1.6, coverTarget: { x: 0, z: 0 }, alarmAt: 9, data: { speedMps: 7 } };
    cover.take(prey, 1234, seeded(1));
    expect(prey).toMatchObject({ alerted: false, fleeBoost: 1, coverTarget: null, alarmAt: 0, hiding: { since: 1234 } });
    expect(Math.hypot(prey.vx, prey.vz)).toBeCloseTo(Math.hypot(6, 2) * .3, 6);
    expect(prey.calm.mode).toBe('freeze');
    expect(prey.calm.left).toBeGreaterThanOrEqual(8);
    expect(prey.calm.left).toBeLessThan(16);
  });
  it('stays hidden while the hawk is near, then comes out after it leaves', () => {
    const run = hide(t => t < 25 ? 30 : 300);
    expect(run.fastestHidden, 'holds still in cover').toBeLessThan(.05);
    expect(run.cameOut, 'still hidden while the hawk watched').toBeGreaterThan(25);
    expect(run.cameOut, 'comes out a little after the hawk leaves').toBeLessThan(25 + 2.1);
    expect(run.prey.hiding).toBeNull();
    expect(run.prey.calm.mode).not.toBe('freeze');
  });
  it('comes out on its own when nothing is near, and gives up waiting after a long watch', () => {
    const alone = hide(() => 500);
    expect(alone.cameOut).toBeGreaterThanOrEqual(8);
    expect(alone.cameOut).toBeLessThan(16.1);
    const watched = hide(() => 20);
    expect(watched.cameOut).toBeGreaterThan(cover.max / 1000);
    expect(watched.cameOut).toBeLessThan(cover.max / 1000 + 2.1);
  });
  it('only ever lowers the noticing distance of a hidden animal', () => {
    expect(cover.hidden).toBeGreaterThan(0);
    expect(cover.hidden).toBeLessThan(1);
    expect(cover.watch).toBeGreaterThan(0);
  });
  it("is wired into the hunt loop: hide on reaching cover, flush into the open, hold through a neighbour's alarm", () => {
    expect(loop).toContain('if (pm2.hiding) preyDetectionRadius *= PREY_HIDDEN_DETECTION;');
    expect(loop).toContain('if (pm2.alerted && pm2.coverTarget && Math.hypot(pm2.coverTarget.x - pm2.mesh.position.x, pm2.coverTarget.z - pm2.mesh.position.z) <= PREY_COVER_REACHED_M) {\n              preyTakesCover(pm2, motionNow, Math.random);');
    expect(loop).toContain('pm2.coverTarget = pm2.hiding ? null : nearestPreyCoverTarget(pm2.mesh.position.x, pm2.mesh.position.z);\n              }\n              pm2.hiding = null;');
    expect(loop).toMatch(/if \(!pm2\.stoopFlight && pm2\.alarmAt && motionNow >= pm2\.alarmAt\) \{[\s\S]{0,260}if \(pm2\.hiding\) \{/);
    // Taking cover comes before the flee block, so the same frame runs the calm routine.
    expect(loop.indexOf('preyTakesCover(pm2')).toBeLessThan(loop.indexOf('var fleeAngle = Math.atan2(pdz, pdx);'));
    expect(source).toContain('if((prey.alerted||prey.hiding)&&!reduced){');
    expect(source).toContain('hiding: null,');
  });
});

describe('Raptor Lab squirrels, rabbits and hares sit up to look around', () => {
  const sit = Function([grab('var PREY_SIT_UP='), grab('function advancePreySitUp('), grab('function applyPreySitUp(')].join('\n') +
    ';return {angles:PREY_SIT_UP,advance:advancePreySitUp,apply:applyPreySitUp};')();
  function settle(id, looking, frames, reduced) {
    const gait = { sitUp: 0 };
    for (let i = 0; i < frames; i++) sit.advance(gait, id, looking, 1 / 60, !!reduced);
    return gait.sitUp;
  }
  it('rises only for the upright lookers, and only while looking', () => {
    expect(settle('groundSquirrel', true, 120)).toBeCloseTo(1.05, 2);
    expect(settle('rabbit', true, 120)).toBeCloseTo(0.5, 2);
    expect(settle('hare', true, 120)).toBeGreaterThan(0.5);
    for (const id of ['rodent', 'lemming', 'skunk', 'fox']) expect(settle(id, true, 120)).toBe(0);
    expect(settle('groundSquirrel', false, 120)).toBe(0);
    // Rising takes a moment rather than snapping.
    expect(settle('groundSquirrel', true, 3)).toBeLessThan(0.5);
  });
  it('stays down under reduced motion and drops back when the look ends', () => {
    expect(settle('groundSquirrel', true, 60, true)).toBe(0);
    const gait = { sitUp: 0 };
    for (let i = 0; i < 120; i++) sit.advance(gait, 'rabbit', true, 1 / 60, false);
    for (let i = 0; i < 120; i++) sit.advance(gait, 'rabbit', false, 1 / 60, false);
    expect(gait.sitUp).toBe(0);
  });
  it('tips the body nose-up about planted hind feet, level whatever the slope', () => {
    const size = 0.4, clearance = 0.1, foot = new THREE.Vector3(0, -clearance, -size * 0.3);
    for (const [slope, heading] of [[0, 0], [0.3, 1.2], [-0.4, -2.5]]) {
      const before = new THREE.Object3D(); before.rotation.set(slope, heading, 0, 'YXZ'); before.position.y = 0.02;
      before.updateMatrixWorld(true);
      const planted = foot.clone().applyMatrix4(before.matrixWorld);
      const after = new THREE.Object3D(); after.rotation.set(slope, heading, 0, 'YXZ'); after.position.y = 0.02;
      sit.apply(after, 1.05, heading, size, clearance); after.updateMatrixWorld(true);
      expect(after.rotation.x).toBeCloseTo(-1.05, 6);
      expect(foot.clone().applyMatrix4(after.matrixWorld).distanceTo(planted)).toBeLessThan(1e-9);
    }
    const flat = new THREE.Object3D(); flat.position.set(5, 0.02, 5);
    sit.apply(flat, 0, 0, size, clearance);
    expect([flat.position.x, flat.position.y, flat.position.z, flat.rotation.x]).toEqual([0, 0.02, 0, 0]);
  });
  it('is wired into the prey loop and levels the head while sitting up', () => {
    expect(source).toContain("applyPreySitUp(pm2.visual,advancePreySitUp(pm2.animation.gait,pm2.data.id,!!(pm2.calm&&pm2.calm.mode==='look'&&!pm2.alerted&&!pm2.hiding),dt,_rmFX)");
    expect(source).toContain('animation.head.rotation.set(look.pitch+sitUp*0.75');
    expect(source).toContain('prey.animation.gait.sitUp=0;');
  });
});

describe('Raptor Lab prey that escaped a missed strike stay jumpy for a while', () => {
  const wary = Function(sliceBetween(source, 'var PREY_WARY_MS=', 'function advanceCalmPrey(', { file: FILE, label: 'prey wary' }) + grab('var CALM_PREY_ROUTINES=') + grab('function advanceCalmPrey(') +
    ';return {mark:markPreyWary,calm:advanceCalmPrey,ms:PREY_WARY_MS,range:PREY_WARY_RANGE_M};')();
  // Seconds feeding and looking up in two minutes of calm routine.
  function budget(kind, isWary, seed) {
    const random = seeded(seed), prey = { vx: 0, vz: 0, data: { speedMps: 3 } }, time = { feed: 0, look: 0 }, after = new Set();
    let last = null;
    for (let frame = 0; frame < 120 * 60; frame++) {
      const calm = wary.calm(prey, kind, 1 / 60, random, isWary);
      if (calm.mode in time) time[calm.mode] += 1 / 60;
      if (last === 'feed' && calm.mode !== 'feed') after.add(calm.mode);
      last = calm.mode;
    }
    return { ...time, after };
  }
  it('marks only nearby prey, for twenty-five seconds', () => {
    const at = (x, y, z, extra = {}) => ({ mesh: { position: { x, y, z } }, ...extra });
    const near = at(20, -10, 15), far = at(40, 0, 0), high = at(0, 36, 0), scripted = at(1, 0, 0, { scripted: true });
    expect(wary.mark([near, far, high, scripted], 0, 0, 0, 5000)).toBe(1);
    expect(near.waryUntil).toBe(5000 + 25000);
    expect([far, high, scripted].map((prey) => prey.waryUntil)).toEqual([undefined, undefined, undefined]);
    expect(wary.ms).toBe(25000);
    expect(wary.range).toBe(35);
  });
  it.each([['bird', 3], ['rabbit', 5], ['rodent', 8], ['mammal', 13]])('a jumpy %s feeds less and looks up more, mildly', (kind, seed) => {
    // Four seeds together: about half the time feeding when calm, about a third when jumpy.
    const sum = (isWary) => [0, 1, 2, 3].map((n) => budget(kind, isWary, seed + n)).reduce((t, b) => ({ feed: t.feed + b.feed, look: t.look + b.look, after: new Set([...t.after, ...b.after]) }));
    const calm = sum(false), jumpy = sum(true);
    expect(jumpy.feed).toBeLessThan(calm.feed * .75);
    expect(jumpy.look).toBeGreaterThan(calm.look * 1.5);
    // Still feeds a good share of the time: wary, not starving.
    expect(jumpy.feed).toBeGreaterThan(calm.feed * .3);
    // Every feeding bout ends with a look up.
    expect([...jumpy.after]).toEqual(['look']);
  });
  it('keeps the calm routine unchanged when not jumpy, and copes with prey that never look up', () => {
    for (const kind of ['bird', 'rabbit', 'snake', 'fish']) {
      const plain = { vx: 1, vz: 0, data: { speedMps: 3 } }, off = { vx: 1, vz: 0, data: { speedMps: 3 } }, r1 = seeded(4), r2 = seeded(4);
      for (let frame = 0; frame < 60 * 60; frame++) { wary.calm(plain, kind, 1 / 60, r1); wary.calm(off, kind, 1 / 60, r2, false); }
      expect(off).toEqual(plain);
    }
    for (const kind of ['snake', 'fish']) {
      const jumpy = budget(kind, true, 6);
      expect(jumpy.look).toBe(0);
      expect(jumpy.feed).toBeLessThan(budget(kind, false, 6).feed);
    }
  });
  it('is wired to the missed strike and the calm prey loop, and never raises detection', () => {
    const miss = grab('function missStrike(');
    expect(miss).toContain("beginStrikeFeedback('miss', missMessage, now, strikeTip);\n          markPreyWary(preyMeshes, raptor.x, raptor.y, raptor.z, now);");
    expect(source).toContain('advanceCalmPrey(pm2, pm2.animation.kind, dt, Math.random, pm2.waryUntil > motionNow);');
    expect(grab('function preyAwareness(')).not.toContain('wary');
    expect(source.match(/waryUntil/g).length).toBe(2);
  });
});
