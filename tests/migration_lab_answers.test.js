import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Every activity in the Migration Lab asks for a prediction and then asks what
// the test showed. Its "right" button is only right while the model behind the
// picture still behaves that way. These tests run the models and hold the
// answer key to them, so a change to a number cannot leave a wrong answer key.
let lab, core, stations;
const english = (key, fallback) => fallback;
const right = (id) => { const s = stations.find((row) => row.id === id); return { predict: s.options[s.best].label, see: s.see.options[s.see.best].label }; };

beforeAll(() => {
  resetStemLab();
  core = loadTool('stem_lab/stem_tool_migration.js', 'migration')._testing;
  lab = core.lab;
  stations = lab.stations(english);
});

describe('Migration Lab activities', () => {
  it('gives every activity a question, three predictions, a test, and a reply for each wrong observation', () => {
    const stages = lab.stages(english);
    expect(stages.flatMap((stage) => stage.tabs)).toEqual(stations.map((s) => s.id));
    for (const s of stations) {
      expect(stages[s.stage].tabs, s.id).toContain(s.id);
      expect(s.question, s.id).toMatch(/\?$/);
      expect(s.options, s.id).toHaveLength(3);
      expect(s.see.options, s.id).toHaveLength(3);
      for (const option of s.options) expect(option.note.length, s.id + ': ' + option.label).toBeGreaterThan(40);
      s.see.options.forEach((option, i) => {
        if (i === s.see.best) expect(option.reply, s.id).toBeUndefined();
        else expect(option.reply.length, s.id + ': ' + option.label).toBeGreaterThan(20);
      });
      expect(s.words.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.teach.code, s.id).toMatch(/(?:\d|MS|HS)-[A-Z]{2,3}\d-\d/);
    }
  });

  it('Seasons & Food: moving wins because of the young, not the adults', () => {
    const end = (plan) => lab.yearPlan(plan, 0).at(-1);
    const north = end('north'), south = end('south'), move = end('move');
    expect(move.total).toBeGreaterThan(south.total);
    expect(south.total).toBeGreaterThan(north.total);
    expect(move.young).toBeGreaterThan(south.young);
    expect(move.adults).toBeLessThan(south.adults);
    expect(right('why')).toEqual({ predict: 'Move between the two', see: 'Young' });
    // An earlier spring costs the flock birds, and four weeks costs more than two.
    expect(lab.yearPlan('move', 2).at(-1).total).toBeLessThan(move.total);
    expect(lab.yearPlan('move', 4).at(-1).total).toBeLessThan(lab.yearPlan('move', 2).at(-1).total);
  });

  it('World in Motion: eight of ten animals are in the north in June, two in January', () => {
    expect(lab.worldOrder).toHaveLength(10);
    expect(lab.yearTally(5).north).toBe(8);
    expect(lab.yearTally(0).north).toBe(2);
    expect(right('world')).toEqual({ predict: 'In the north', see: '8 in June, 2 in January' });
  });

  it('Routes & Stops: losing any one stop ends the crane trip early', () => {
    const crane = lab.trips.sandhill_crane;
    expect(lab.flyTrip(crane, []).landed).toBe(true);
    for (const stop of [1, 2]) {
      const trip = lab.flyTrip(crane, [stop]);
      expect(trip.landed, 'stop ' + stop).toBe(false);
      expect(trip.short, 'stop ' + stop).toBeGreaterThan(0);
    }
    expect(right('routes')).toEqual({ predict: 'They run out of fuel before the next stop.', see: 'It ran out of fuel before the next stop' });
  });

  it('Wings & Lift: goose lift grows to 14 degrees and has dropped by 16', () => {
    const goose = core.wingTypes.find((w) => w.id === 'flapping');
    const share = (tilt) => lab.liftShare(goose, tilt);
    for (let tilt = 1; tilt <= 14; tilt++) expect(share(tilt), tilt + ' degrees').toBeGreaterThan(share(tilt - 1));
    expect(share(15)).toBeLessThan(share(14));
    expect(share(16)).toBeLessThan(share(14));
    expect(lab.stallFound(goose, [14])).toBe(false);
    expect(lab.stallFound(goose, [14, 15])).toBe(true);
    expect(right('aero')).toEqual({ predict: 'It grows, then drops', see: 'It dropped' });
  });

  it('Wind & Thermals: a hawk rises on the windward slope, sinks past the top, and lands early over flat ground', () => {
    // The picture is 620 x 380 with a 30 px ground strip, and 15 mph of wind is
    // 0.9 px a step: the same numbers the Send the hawk button uses.
    const H = 380, W = 620, ceiling = H - 46, wind = 15 * 0.06;
    const mountain = lab.airObjects([{ type: 'mountain', x: W / 2, y: H / 2 }], W, H - 30);
    const flight = lab.glide(mountain, wind, 130, ceiling);
    const top = lab.field / 2, before = flight.path.filter(([x]) => x < top), after = flight.path.filter(([x]) => x > top);
    expect(flight.rides).toEqual(['mountain']);
    expect(Math.max(...before.map(([, z]) => z))).toBeGreaterThan(flight.start);
    expect(after.at(-1)[1]).toBeLessThan(after[0][1]);
    expect(flight.landed).toBe(false);
    const flat = lab.glide([], wind, 130, ceiling);
    expect(flat.peak).toBe(flat.start);
    expect(flat.landed).toBe(true);
    expect(flat.far).toBeLessThan(100);
    // The same slope works the other way round when the wind turns.
    const other = lab.glide(mountain, -wind, 130, ceiling);
    expect(other.rides).toEqual(['mountain']);
    expect(right('wind')).toEqual({ predict: 'On the side the wind hits first', see: 'It climbed on the side the wind hits, then sank on the far side' });
    // The card says "near the middle". A low hill or a high peak there must both
    // show the answer, so the hawk may not fly into the slope it is climbing.
    for (const across of [0.35, 0.5, 0.65]) for (const top of [100, 150, 200, 250]) {
      const [hill] = lab.airObjects([{ type: 'mountain', x: across * W, y: H - 30 - top }], W, H - 30);
      const run = lab.glide([hill], wind, 130, ceiling), at = across + ' across, ' + top + ' high';
      const near = run.path.filter(([x]) => x < hill.x), far = run.path.filter(([x]) => x > hill.x + 6);
      expect(near.some(([, , climb]) => climb > 0), at).toBe(true);
      expect(far.length, at).toBeGreaterThan(5);
      expect(run.sank, at).toBe(true);
    }
  });

  it('Flying in a V: the rising air is behind the leader and off to each side', () => {
    const place = (dx, dy) => lab.inWake(dx, dy, 1);
    expect(place(-54, 31)).toBe(true);
    expect(place(-54, -31)).toBe(true);
    expect(place(-54, 0), 'straight behind').toBe(false);
    expect(place(0, 60), 'right beside').toBe(false);
    expect(place(54, 31), 'ahead').toBe(false);
    // Straight behind is worse than flying alone, not merely no help.
    expect(lab.wakeAt(-54, 0, 1)).toBe('down');
    expect(lab.wakeAt(0, 60, 1)).toBe('');
    expect(lab.wakeAt(-110, 0, 1), 'the sinking air fades out').toBe('');
    expect(right('vformation')).toEqual({ predict: 'Behind it and to one side', see: 'Behind it and out to each side' });
  });

  it('Flying in a V: a V goes farther than a line, and farthest when it shares the front', () => {
    const fly = (lifts, turns, sinks) => { const trip = lab.flockTrip(lifts, turns, sinks); while (trip.out < 0 && trip.leg < 1000) lab.flockLeg(trip); return trip; };
    const none = Array(9).fill(false), rest = none.map((_, i) => i > 0);
    const line = fly(none, true, rest), stuck = fly(rest, false), shared = fly(rest, true);
    expect(line.out, 'a follower tires first in a line').toBeGreaterThan(0);
    expect(stuck.leg).toBeGreaterThan(line.leg);
    expect(stuck.out, 'the leader tires first in a V').toBe(0);
    expect(shared.leg).toBeGreaterThan(stuck.leg);
    expect([line.leg, stuck.leg, shared.leg]).toEqual([91, 100, 123]);
    expect(shared.swaps).toBeGreaterThan(0);
  });

  it('Compass Lab: Bird 1 keeps its heading without stars, and three different birds need three different rules', () => {
    const night = (bird, stars, field) => lab.cageHeading(lab.cageRuleOf(bird), { bird, stars, field, season: 'fall' });
    const birds = ['one', 'two', 'three'];
    expect(night('one', 'normal', 'normal')).toBe(180);
    expect(night('one', 'hidden', 'normal')).toBe(180);
    expect(night('one', 'hidden', 'off')).toBeNull();
    expect(new Set(birds.map(lab.cageRuleOf)).size).toBe(3);
    // Every rule can be pinned down by the tests a learner is able to run.
    const all = [];
    for (const stars of ['normal', 'turned', 'hidden']) for (const field of ['normal', 'turned', 'off']) all.push({ stars, field, season: 'fall' });
    for (const bird of birds) expect(lab.cageOpenRules(all.map((test) => ({ bird, ...test })))).toEqual([lab.cageRuleOf(bird)]);
    expect(right('navigate')).toEqual({ predict: 'Yes, it has another compass', see: 'They still pointed one way' });
  });

  it('Compass Lab: only the North Star holds still while the night goes by', () => {
    const moved = {};
    for (const id of ['a', 'b', 'c', 'd']) {
      const from = lab.skySpot(lab.sky[id], 0), to = lab.skySpot(lab.sky[id], lab.nightEnd);
      moved[id] = Math.hypot(to.x - from.x, to.y - from.y);
    }
    expect(moved.c).toBeLessThan(2);
    for (const id of ['a', 'b', 'd']) expect(moved[id], id).toBeGreaterThan(moved.c * 8);
  });

  it('Energy Budget: 22 mph in its face takes more fat than the bird has', () => {
    const fly = (headwindMs) => { const e = core.flightEnergy({ massKg: 0.8, wingspanM: 1.2, formation: 'V', distanceKm: 4023, headwindMs, fatFraction: 0.3 }); return lab.fatNeeded({ ratio: e.ratio, distance: 4023 }); };
    expect(fly(0)).toBeGreaterThan(30);
    expect(fly(0)).toBeLessThan(40);
    expect(fly(10)).toBeGreaterThan(100);
    expect(fly(-6)).toBeLessThan(fly(0));
    expect(right('inquiry')).toEqual({ predict: 'It needs more', see: 'More than all of it' });
    // Rounding never says 100% for a bird that fell short, or 101% for one that arrived.
    expect(lab.fatNeeded({ ratio: 0.9999, distance: 4023 })).toBe(101);
    expect(lab.fatNeeded({ ratio: 1.0001, distance: 4023 })).toBe(100);
  });

  it('Fly the Flock: a tailwind day buys the most miles, and every day has a real trade-off', () => {
    const rate = ([energy, miles]) => miles / -energy;
    const steady = Object.fromEntries(Object.entries(lab.skyDays).map(([sky, day]) => [sky, rate(day.steady)]));
    expect(Object.keys(steady)).toHaveLength(8);
    for (const sky of Object.keys(steady)) if (sky !== 'Tailwind') expect(steady.Tailwind, sky).toBeGreaterThan(steady[sky]);
    expect(steady.Headwind).toBeLessThan(steady.Clear);
    for (const [sky, day] of Object.entries(lab.skyDays)) {
      const [steadyEnergy, steadyMiles, steadyBirds] = day.steady, [riskyEnergy, riskyMiles, riskyBirds] = day.risky;
      const riskyBetter = [riskyEnergy > steadyEnergy, riskyMiles > steadyMiles, riskyBirds > steadyBirds];
      const riskyWorse = [riskyEnergy < steadyEnergy, riskyMiles < steadyMiles, riskyBirds < steadyBirds];
      expect(riskyBetter.some(Boolean), sky + ': the risk buys something').toBe(true);
      expect(riskyWorse.some(Boolean), sky + ': the risk costs something').toBe(true);
    }
    for (const sky of ['Headwind', 'Thunderstorm', 'Fog', 'Snow Squall']) expect(lab.skyDays[sky].steady[2], sky + ' costs geese even with care').toBeLessThan(0);
    for (const sky of ['Clear', 'Overcast', 'Tailwind', 'Crosswind']) expect(lab.skyDays[sky].steady[2], sky).toBe(0);
    expect(right('journey')).toEqual({ predict: 'Fly on good days, rest on bad days', see: 'Days with wind from behind' });
  });

  it('Fly the Flock: flying every day fails, and choosing the days beats a plan that ignores the weather', () => {
    let seed = 7;
    const real = Math.random;
    Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const helps = ['Tailwind', 'Clear', 'Overcast', 'Crosswind'];
    const play = (choose) => {
      let energy = 100, miles = 3000, birds = 50, day = 1, sky = lab.nextSky('Fog');
      while (miles > 0 && energy > 0 && birds > 0 && day < 90) {
        const [cost, gain, change] = choose(sky, energy) ? lab.skyDays[sky].steady : lab.restDay(day);
        energy = Math.min(100, energy + cost); miles -= gain; birds += change; day++; sky = lab.nextSky(sky);
      }
      return miles <= 0 && birds > 0 ? birds : 0;
    };
    try {
      const every = Array.from({ length: 400 }, () => play(() => true));
      const windy = Array.from({ length: 400 }, () => play((sky, energy) => helps.includes(sky) && energy > 25));
      const blind = Array.from({ length: 400 }, () => play((sky, energy) => energy > 35));
      expect(every.filter(Boolean).length / 400).toBeLessThan(0.05);
      expect(windy.filter(Boolean).length / 400).toBeGreaterThan(0.95);
      const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
      expect(mean(windy)).toBeGreaterThan(48);
      expect(mean(blind)).toBeLessThan(mean(windy) - 5);
    } finally { Math.random = real; }
  });
});

describe('Migration Lab yearly map', () => {
  const inside = (lon, lat) => {
    let hit = false;
    for (const ring of lab.land) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i], [bx, by] = ring[j];
      if ((ay > lat) !== (by > lat) && lon < (bx - ax) * (lat - ay) / (by - ay) + ax) hit = !hit;
    }
    return hit;
  };

  it('keeps whales in the sea and walkers on land all year', () => {
    const lost = (id, dry) => {
      const spots = [];
      for (let step = 0; step < 240; step++) { const [lon, lat] = lab.yearAt(id, step / 20); if (inside(lon, lat) !== dry) spots.push([lon, lat]); }
      return spots;
    };
    for (const id of ['humpback', 'gray_whale']) expect(lost(id, false), id).toEqual([]);
    for (const id of ['caribou', 'wildebeest']) expect(lost(id, true), id).toEqual([]);
    // Storks ride thermals, which only rise over land, so they cross at narrow
    // straits. The one step off the map's coastline has to be the Bosporus.
    const straits = lost('white_stork', true);
    expect(straits.length).toBeLessThanOrEqual(1);
    for (const [lon, lat] of straits) { expect(Math.abs(lon - 29)).toBeLessThan(1); expect(Math.abs(lat - 41.2)).toBeLessThan(1); }
  });

  it('gives each animal twelve months, and never lets two month labels cover each other', () => {
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (const id of lab.worldOrder) {
      const row = lab.worldYear[id];
      expect(row.doing, id).toMatch(/^[yftr]{12}$/);
      expect(row.loop, id).toHaveLength(12);
      for (let month = 0; month < 12; month++) {
        const labels = lab.stayLabels(id, month, names);
        expect(labels.filter((label) => label.here), id + ' ' + names[month]).toHaveLength(1);
      }
    }
  });
});
