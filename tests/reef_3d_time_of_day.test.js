import { afterEach, describe, expect, it, vi } from 'vitest';
import { census, runtime, THREE, toolSite } from './helpers/reef_life_harness.js';

// The dive's time of day: day, dusk and night light, and the animals' change of shift
// (day animals settle beside the coral, night animals come out, corals feed).
vi.setConfig({ testTimeout: 120000 });
const live = [];
afterEach(() => { while (live.length) live.pop().dispose(); });
const FEW = ['parrotfish', 'blue_tang', 'cleaner_wrasse', 'peacock_grouper', 'pajama_cardinalfish', 'whitetip_reef_shark', 'green_turtle', 'long_spined_urchin',
  'white_spotted_hermit_crab', 'anthias', 'brain_coral', 'staghorn_coral', 'table_coral', 'boulder_coral'];
function reef(options = {}, ids = FEW) {
  const site = toolSite('healthy');
  site.population = site.population.filter((p) => ids.includes(p.id));
  const t = runtime({ site, ...options }, { species: 'real' });
  live.push(t); t.step(50); return t;
}
const state = (t) => t.controller.getState();
const places = (t) => new Map(census(t).map((o) => [o.uid, { id: o.speciesId, p: o.pos.clone(), still: o.instanced }]));
const lights = (t) => {
  const out = { fog: t.scene.fog.color.getHex() };
  t.scene.traverse((o) => { if (o.isHemisphereLight) { out.sky = o.intensity; out.skyColour = o.color.toArray(); } else if (o.isDirectionalLight) { out.sun = o.intensity; out.sunColour = o.color.toArray(); } });
  return out;
};
const sum = (c) => c[0] + c[1] + c[2];
// Metres each kind swims in the given seconds.
function travel(t, seconds) {
  const len = {}; let last = places(t);
  for (let i = 0; i < seconds * 2; i++) { t.run(0.5); const now = places(t); now.forEach((v, uid) => { len[uid] = (len[uid] || 0) + v.p.distanceTo(last.get(uid).p); }); last = now; }
  const by = {}; last.forEach((v, uid) => { (by[v.id] = by[v.id] || []).push(len[uid]); });
  return by;
}

describe('time of day: the light', () => {
  it('starts by day, and dusk and night are dimmer and bluer in turn', () => {
    const t = reef({}, ['brain_coral', 'staghorn_coral']);
    expect(state(t).timeOfDay).toBe('day');
    const day = lights(t);
    t.controller.setTimeOfDay('dusk', true); t.step();
    const dusk = lights(t); expect(state(t).timeOfDay).toBe('dusk');
    t.controller.setTimeOfDay('night', true); t.step();
    const night = lights(t); expect(state(t).timeOfDay).toBe('night');
    expect(dusk.sky * sum(dusk.skyColour)).toBeLessThan(day.sky * sum(day.skyColour));
    expect(night.sky * sum(night.skyColour)).toBeLessThan(dusk.sky * sum(dusk.skyColour));
    expect(night.sun * sum(night.sunColour)).toBeLessThan(day.sun * sum(day.sunColour) * 0.5);
    const blue = (hex) => { const c = new THREE.Color(hex); return c.b / (c.r + c.g + c.b); };
    expect(blue(dusk.fog)).toBeGreaterThan(blue(day.fog));
  });

  it('changes gradually while the reef runs, at once when asked, and comes back to the same day', () => {
    const t = reef({}, ['brain_coral', 'staghorn_coral']);
    const day = lights(t); let last = day.sky, biggest = 0;
    t.controller.setTimeOfDay('night');
    for (let i = 0; i < 300; i++) { t.step(50); const now = lights(t).sky; biggest = Math.max(biggest, Math.abs(now - last)); last = now; }
    expect(last).toBeLessThan(day.sky);
    expect(biggest, 'no visible jump between frames').toBeLessThan(day.sky * 0.05);
    t.controller.setTimeOfDay('day', true); t.step();
    const back = lights(t);
    ['sky', 'sun'].forEach((k) => expect(back[k]).toBeCloseTo(day[k], 2));
    [...back.skyColour, ...back.sunColour].forEach((v, i) => expect(v).toBeCloseTo([...day.skyColour, ...day.sunColour][i], 2));
  });

  it('ignores an unknown time and can start at night', () => {
    const t = reef({ timeOfDay: 'night' }, ['brain_coral']);
    expect(state(t).timeOfDay).toBe('night');
    t.controller.setTimeOfDay('noon', true);
    expect(['day', 'night']).toContain(state(t).timeOfDay);
  });

  it('a photo of a near subject in the dark shows its colors only in the dive light', () => {
    const t = reef({ timeOfDay: 'night', view: 'first' }, ['brain_coral', 'staghorn_coral', 'table_coral', 'boulder_coral']);
    const near = state(t).nearby[0];
    t.controller.focus(near.uid); t.controller.swimTo(near.uid); t.run(14); t.controller.lookAtFocused(); t.run(0.5);
    t.controller.setLight(false); t.step();
    const dark = t.controller.checkFrame(near.uid);
    expect(dark.subject).toBeTruthy(); expect(dark.dark).toBe(true); expect(dark.checks.colour).toBe(false);
    t.controller.setLight(true); t.step();
    const lit = t.controller.checkFrame(near.uid);
    expect(lit.lit).toBe(true); expect(lit.checks.colour).toBe(true);
    t.controller.setLight(false); t.controller.setTimeOfDay('day', true); t.step();
    expect(t.controller.checkFrame(near.uid).dark).toBeUndefined();
  });
});

describe('time of day: the change of shift', () => {
  it('day animals rest at night, night animals come out, and the day fish wake again', () => {
    const t = reef(); t.run(2);
    const day = travel(t, 8);
    t.controller.setTimeOfDay('night', true); t.run(10);
    const night = travel(t, 8);
    for (const id of ['parrotfish', 'blue_tang', 'cleaner_wrasse']) night[id].forEach((m) => expect(m, id + ' rests').toBeLessThan(0.8));
    expect(Math.max(...day.parrotfish)).toBeGreaterThan(1);
    const all = (a) => a.reduce((x, y) => x + y, 0);
    expect(all(night.pajama_cardinalfish), 'cardinalfish range out').toBeGreaterThan(all(day.pajama_cardinalfish) * 1.2);
    expect(all(day.white_spotted_hermit_crab) + all(day.long_spined_urchin), 'by day they sit still').toBe(0);
    expect(all(night.white_spotted_hermit_crab) + all(night.long_spined_urchin), 'by night they crawl').toBeGreaterThan(0.05);
    // Crawling, not swimming: never faster than 5 cm/s.
    [...night.white_spotted_hermit_crab, ...night.long_spined_urchin].forEach((m) => expect(m).toBeLessThan(0.4));
    t.controller.setTimeOfDay('day', true); t.run(10);
    expect(Math.max(...travel(t, 8).parrotfish)).toBeGreaterThan(1);
  });

  it('sleepers keep apart, stay above the sand and are reported as asleep; parrotfish wrap up in a cocoon', () => {
    const t = reef({ timeOfDay: 'night' }); t.run(3);
    const here = [...places(t)].filter(([, v]) => ['parrotfish', 'blue_tang', 'cleaner_wrasse'].includes(v.id));
    here.forEach(([a, v], i) => here.slice(i + 1).forEach(([b, w]) => expect(v.p.distanceTo(w.p), a + ' and ' + b).toBeGreaterThan(0.12)));
    const cocoon = t.scene.getObjectByName('reef-explore-cocoon');
    expect(cocoon.visible).toBe(true);
    expect(cocoon.count).toBe(here.filter(([, v]) => v.id === 'parrotfish').length);
    const fish = here.find(([, v]) => v.id === 'parrotfish')[0];
    t.controller.swimTo(fish); t.run(16);
    const asleep = state(t).moments.filter((m) => m.kind === 'fish_asleep');
    expect(asleep.length).toBeGreaterThan(0);
    expect(asleep.every((m) => (m.phase === 'cocoon') === (m.speciesId === 'parrotfish'))).toBe(true);
    // The diver's visit does not send a sleeping fish across the reef.
    expect(places(t).get(fish).p.distanceTo(here.find(([u]) => u === fish)[1].p)).toBeLessThan(1);
    // Nothing is cleaned while the cleaners sleep, and nothing grazes.
    expect(state(t).moments.filter((m) => ['cleaning', 'manta_cleaning', 'grazing'].includes(m.kind))).toEqual([]);
    t.controller.setTimeOfDay('day', true); t.run(1);
    expect(cocoon.visible).toBe(false);
  });

  it('gives the same reef for any split of the frames, and never moves an animal in a jump', () => {
    const runs = [50, 20].map((ms) => {
      const t = reef(); t.run(1, ms); t.controller.setTimeOfDay('night');
      let last = places(t), leap = 0;
      for (let i = 0; i < 40; i++) { t.run(0.5, ms); const now = places(t); now.forEach((v, uid) => { leap = Math.max(leap, v.p.distanceTo(last.get(uid).p)); }); last = now; }
      return { last, leap };
    });
    runs[0].last.forEach((v, uid) => expect(v.p.distanceTo(runs[1].last.get(uid).p), v.id).toBeLessThan(0.35));
    runs.forEach((r) => expect(r.leap, 'metres in half a second').toBeLessThan(2.5));
  });

  it('stands still while the reef is paused, and works with reduced motion', () => {
    const t = reef({ reducedMotion: true }); t.run(1);
    t.controller.setPaused(true); const before = places(t);
    t.controller.setTimeOfDay('night'); t.run(3);
    places(t).forEach((v, uid) => expect(v.p.distanceTo(before.get(uid).p)).toBeLessThan(1e-6));
    expect(state(t).timeOfDay).toBe('night');
    t.controller.setPaused(false); t.run(60);
    travel(t, 4).parrotfish.forEach((m) => expect(m).toBeLessThan(0.5));
  });

  it('names the two shifts for the tool, with no species in both', () => {
    const t = reef({}, ['brain_coral']), s = t.local.Reef3DExplore.shifts;
    expect(s.day.length).toBeGreaterThan(20); expect(s.night.length).toBeGreaterThan(8);
    expect(s.day.filter((id) => s.night.includes(id))).toEqual([]);
  });
});
