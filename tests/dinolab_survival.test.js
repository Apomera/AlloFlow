import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { internals, renderTab } from './helpers/dino_lab_harness.js';

const { byId } = internals();
const source = readFileSync('stem_lab/stem_tool_dinolab.js', 'utf8');
const engine = source.slice(source.indexOf('  // ══ LIVING ANIMALS ═'), source.indexOf('  // ══ END LIVING ANIMALS ═'));
const { places, castFor, valley, control, point, rounds } = new Function('byId', engine + `
  return { places: DINO_VALLEY_PLACES, castFor: dinoLivingValleyCast, valley: dinoLivingValley,
    control: dinoLivingPilot, point: dinoLivingPilotMapPoint, rounds: dinoLivingRounds };
`)(byId);

function play(place, species, options = {}) {
  const cast = castFor(byId, place);
  const sim = valley({ cast, seed: 11, ...options });
  const animal = sim.animals.find(a => a.s === species);
  const pilot = control(sim, animal.n);
  return { sim, pilot, animal, cast };
}

describe('Living Valley guided survival', () => {
  for (const place of places) {
    place.cast.forEach((id, slot) => {
      it(id + ' can eat, drink and reach a safe rest through the live simulation', () => {
        const { sim, pilot, animal } = play(place.id, slot);
        expect(pilot.kind.dn.id).toBe(id);
        expect(pilot.kind.hunter).toBe(slot === 2);
        expect(control(sim, animal.n)).toBeNull();
        for (const action of ['food', 'water', 'safe']) {
          pilot.command(action);
          expect(pilot.goals[action]).toBe(false);
          for (let i = 0; i < 545 && !pilot.goals[action] && !pilot.end; i++) {
            pilot.step();
            if (action === 'food' && pilot.message === 'retry') pilot.command('food');
            if (action === 'safe' && animal.state === 'rest' && pilot.risk.near && i % 40 === 39) pilot.command('safe');
          }
          expect(pilot.goals[action], id + ' ' + action).toBe(true);
          expect(pilot.end).toBe('');
        }
        expect(pilot.finished).toBe(true);
        expect(pilot.still).toBe(4);
        expect(pilot.metAt.food).toBeGreaterThan(0);
        expect(pilot.metAt.water).toBeGreaterThan(pilot.metAt.food);
        expect(pilot.metAt.safe).toBeGreaterThan(pilot.metAt.water);
        const firstTimes = { ...pilot.metAt };
        for (let i = 0; i < 8; i++) pilot.step();
        expect(pilot.metAt).toEqual(firstTimes);
        expect(pilot.distance).toBeGreaterThan(0);
        expect(pilot.elapsed).toBe(sim.time);
        expect(sim.find(animal.n)).toBe(animal);
        pilot.release();
        const at = sim.time;
        pilot.step();
        expect(sim.time).toBe(at);
        expect(sim.pilot).toBeNull();
        sim.step();
        expect(animal.think).toBeGreaterThan(0);
      });
    });
  }

  it('maps compass directions to bounded movement and stops steering on release', () => {
    const { sim, pilot, animal } = play('hell', 0, { start: [1, 0, 0], rule: { newcomers: false } });
    const initial = animal.x;
    pilot.command('move', 1, 0);
    for (let i = 0; i < 48; i++) pilot.step();
    expect(animal.x).toBeGreaterThan(initial);
    expect(animal.state).toBe('travel');
    const [x, z] = point(sim, 1, 0);
    pilot.command('point', x, z);
    expect(animal.tx).toBe(sim.arena.x);
    expect(animal.tz).toBeGreaterThanOrEqual(sim.arena.z0);
    pilot.command('stop');
    for (let i = 0; i < 24; i++) pilot.step();
    expect(animal.v).toBe(0);
    pilot.command('move', NaN, 3);
    expect(pilot.heading).toBeNull();
  });

  it('lets the learner rest first and resets an interrupted four-second count', () => {
    const { pilot } = play('hell', 0, { start: [1, 0, 0], rule: { newcomers: false } });
    const ticks = n => { for (let i = 0; i < n; i++) pilot.step(); };
    pilot.command('safe');
    ticks(24);
    expect(pilot.still).toBe(3);
    pilot.command('move', 1, 0);
    ticks(4);
    expect(pilot.still).toBe(0);
    pilot.command('safe');
    ticks(31);
    expect(pilot.goals.safe).toBe(false);
    ticks(1);
    expect(pilot.goals).toEqual({ safe: true, water: false, food: false });
    for (const action of ['water', 'food']) {
      pilot.command(action);
      for (let n = 0; n < 280 && !pilot.goals[action]; n++) pilot.step();
    }
    expect(pilot.finished).toBe(true);
    expect(pilot.metAt.safe).toBeLessThan(pilot.metAt.water);
    expect(pilot.metAt.water).toBeLessThan(pilot.metAt.food);
  });

  it('does not award safety near a hunter and does not continue after loss', () => {
    const { sim, pilot, animal } = play('hell', 0);
    const hunter = sim.animals.find(a => a.s === 2);
    hunter.x = animal.x + 5;
    hunter.z = animal.z;
    pilot.command('rest');
    pilot.step();
    expect(pilot.risk.near).toBe(true);
    expect(pilot.still).toBe(0);
    animal.water = .00001;
    pilot.step();
    expect(pilot.end).toBe('thirst');
    expect(pilot.paused).toBe(true);
    const final = sim.time;
    pilot.step();
    expect(sim.time).toBe(final);
    expect(pilot.goals).toEqual({ food: false, water: false, safe: false });
    expect(sim.find(animal.n)).toBeNull();
  });

  it('does not share food, animal state or random draws with a paired experiment', () => {
    const { pilot, cast } = play('gobi', 2);
    const a = valley({ cast, seed: 183 }), b = valley({ cast, seed: 183 });
    pilot.command('food');
    for (let i = 0; i < 100; i++) { a.step(); pilot.step(); b.step(); }
    expect(a.pilot).toBeUndefined();
    expect(a.animals).toEqual(b.animals);
    expect(a.cells).toEqual(b.cells);
    expect(a.history).toEqual(b.history);
  });

  it('only loads coherent round data and keeps the learner explanation in its entry', () => {
    const data = { species: 'allosaurus', place: 'morrison', startFood: 82, startWater: 61, food: 89, water: 94,
      ate: true, drank: true, rested: false, meters: 21, seconds: 35, metAt: { water: 7.5, food: 32.4, safe: -8, bonus: 9 },
      reflection: 'I rested outside the herd.' };
    const candidates = [null, { ...data, species: 'missing' }, { ...data, place: 'gobi' }, { ...data, meters: Infinity }, { ...data, food: 127 }, data];
    expect(rounds(candidates)).toHaveLength(1);
    expect(rounds(candidates)[0].metAt).toEqual({ water: 7.5, food: 32.4 });
    const html = renderTab({ tab: 'notes', survivalRounds: candidates });
    expect(html).toContain('Allosaurus · Morrison · Round 1');
    expect(html).toContain('Optional goals met · 2/3');
    expect(html).toContain('Water (7.5 s), Food (32.4 s)');
    expect(html).toContain('I rested outside the herd.');
    expect(html).not.toMatch(/undefined|NaN|127%|Infinity/);
  });
});
