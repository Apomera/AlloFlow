import { afterEach, describe, expect, it, vi } from 'vitest';
import { census, runtime, toolExports, toolSite } from './helpers/reef_life_harness.js';

// The engine side of the dive activities: who is tied to whom, coral spawning,
// light at depth, following one animal, and the barracuda column.
vi.setConfig({ testTimeout: 240000 });
const live = [];
afterEach(() => { while (live.length) live.pop().dispose(); });
const FEW = ['parrotfish', 'cleaner_wrasse', 'peacock_grouper', 'green_turtle', 'clownfish', 'magnificent_anemone', 'blackfin_barracuda',
  'brain_coral', 'staghorn_coral', 'table_coral', 'boulder_coral'];
function reef(id = 'healthy', options = {}, ids = FEW) {
  const site = toolSite(id);
  site.population = site.population.filter((p) => ids.includes(p.id));
  const t = runtime({ site, ...options }, { species: 'real' });
  live.push(t); t.step(50); return t;
}
const WEB = () => { const X = toolExports(); return { ...X.dive.WEB, label: () => '' }; };

describe('connections', () => {
  it('lists the ties of the chosen animal from the sourced links, with the distance to partners that are here', () => {
    const web = WEB(), t = reef('healthy', { web }), c = t.controller;
    expect(c.setWeb(true)).toBe(true);
    const fish = census(t).find((o) => o.speciesId === 'clownfish'); expect(fish).toBeTruthy();
    c.focus(fish.uid); t.step(50);
    const w = c.getWeb(); expect(w.speciesId).toBe('clownfish'); expect(w.ties.length).toBeGreaterThan(0);
    const known = web.links.filter((l) => l.from === 'clownfish' || l.to === 'clownfish').map((l) => l.kind);
    w.ties.forEach((tie) => { if (tie.kind !== 'sunlight') expect(known, tie.key).toContain(tie.kind); if (tie.uid) expect(tie.distanceM).toBeGreaterThanOrEqual(0); });
    const home = w.ties.find((tie) => tie.other === 'magnificent_anemone');
    expect(home.kind).toBe('shelters'); expect(home.uid).toBeTruthy();
    expect(c.setWeb(false)).toBe(false);
  });
});

describe('coral spawning', () => {
  it('runs from set to release to slick, and counts only healthy colonies of kinds that spawn together', () => {
    const count = {};
    for (const id of ['healthy', 'heatwave']) {
      const t = reef(id), c = t.controller;
      c.setTimeOfDay('night', true); expect(c.setSpawning(true)).toBe(true);
      const seen = [];
      for (let i = 0; i < 90 && !seen.includes('slick'); i++) { t.run(1); const s = c.getSpawning().stage; if (seen[seen.length - 1] !== s) seen.push(s); }
      if (id === 'healthy') expect(seen.slice(0, 3)).toEqual(['setting', 'release', 'slick']);
      const s = c.getSpawning(); count[id] = s.colonies / s.able; expect(s.able).toBeGreaterThan(0); expect(s.colonies).toBeLessThanOrEqual(s.able);
      c.setSpawning(false);
    }
    expect(count.heatwave, 'a bleached reef spawns less').toBeLessThan(count.healthy * 0.8);
  });
});

describe('light at depth', () => {
  it('takes red away first, keeps blue longest in clear water, and brings the usual water back', () => {
    const t = reef('healthy', { reducedMotion: true }, ['brain_coral']), c = t.controller, before = t.scene.fog.color.getHex();
    expect(c.getWaterLight()).toBeNull();
    c.setWaterLight({ depthM: 25, cloudy: false }); t.step(50);
    const deep = c.getWaterLight(); expect(deep.depthM).toBe(25);
    expect(deep.light[0]).toBeLessThan(deep.light[1]); expect(deep.light[1]).toBeLessThan(deep.light[2]);
    expect(t.scene.fog.color.getHex()).not.toBe(before);
    c.setWaterLight({ depthM: 25, cloudy: true }); t.step(50);
    const mud = c.getWaterLight().light; expect(mud[1], 'cloudy coastal water is greenest').toBeGreaterThan(mud[2]);
    c.setWaterLight(null); t.step(50);
    expect(c.getWaterLight()).toBeNull(); expect(t.scene.fog.color.getHex()).toBe(before);
  });
});

describe('following one animal', () => {
  it('offers animals that do more than one thing, records each change, and stops cleanly', () => {
    const t = reef(), c = t.controller, picks = c.followPicks();
    expect(picks.length).toBeGreaterThan(1);
    picks.forEach((p) => expect(p.acts.length, p.speciesId).toBeGreaterThan(1));
    expect(new Set(picks.map((p) => p.speciesId)).size, 'one of each kind').toBe(picks.length);
    const fish = picks.find((p) => p.speciesId === 'parrotfish') || picks[0];
    expect(c.setFollow('nobody')).toBe(false); expect(c.getFollow()).toBeNull();
    expect(c.setFollow(fish.uid)).toBe(true);
    const start = c.getState().diver, cam = t.camera; c.setInput({ forward: 1, turn: 0, rise: 0 });
    let far = 0;
    for (let i = 0; i < 60; i++) { t.run(1); far = Math.max(far, cam.position.distanceTo(census(t).find((o) => o.uid === fish.uid).pos)); }
    const f = c.getFollow(); expect(f.uid).toBe(fish.uid); expect(f.seconds).toBeGreaterThan(55);
    expect(f.track[0][0]).toBe(0); expect(f.track.length, 'it did more than one thing in a minute').toBeGreaterThan(1);
    f.track.forEach((s, i) => { if (i) { expect(s[0]).toBeGreaterThan(f.track[i - 1][0]); expect(s[1]).not.toBe(f.track[i - 1][1]); } });
    expect(far, 'the camera stays beside the animal').toBeLessThan(8);
    const now = c.getState().diver; expect(Math.hypot(now.x - start.x, now.z - start.z), 'the diver waits').toBeLessThan(0.6);
    c.setInput({ forward: 0, turn: 0, rise: 0 }); c.setFollow(null); expect(c.getFollow()).toBeNull();
    c.setFollow(fish.uid); c.setView('first'); expect(c.getFollow(), 'changing the view ends it').toBeNull();
  });
  it('the guided dive may also stop at a coral, swims there instead of jumping, and circles it', () => {
    const t = reef(), c = t.controller, coral = c.findSpecies('brain_coral'), uid = coral.uid || coral, at = () => census(t).find((o) => o.uid === uid).pos, cam = t.camera;
    expect(c.setFollow(uid), 'a coral does nothing to take notes on').toBe(false);
    const from = cam.position.clone(), gap = from.distanceTo(at());
    expect(c.setFollow(uid, { still: true, glide: true })).toBe(true);
    let last = from, jump = 0; const step = () => { t.run(0.1); jump = Math.max(jump, cam.position.distanceTo(last)); last = cam.position.clone(); };
    step(); expect(cam.position.distanceTo(from), 'it leaves gently').toBeLessThan(gap * 0.25 + 0.2);
    for (let i = 0; i < 90; i++) step();
    expect(jump, 'no jump on the way').toBeLessThan(Math.max(1.2, gap * 0.3)); expect(cam.position.distanceTo(at())).toBeLessThan(5);
    const a = cam.position.clone(); t.run(8); expect(cam.position.distanceTo(a), 'the camera moves around it').toBeGreaterThan(0.2);
    c.setFollow(null); expect(c.getFollow()).toBeNull();
  });
  it('with reduced motion the camera is simply there, and stays still at a coral', () => {
    const t = reef('healthy', { reducedMotion: true }), c = t.controller, coral = c.findSpecies('brain_coral'), uid = coral.uid || coral;
    c.setFollow(uid, { still: true, glide: true }); const a = t.camera.position.clone();
    expect(a.distanceTo(census(t).find((o) => o.uid === uid).pos)).toBeLessThan(5);
    t.run(6); expect(t.camera.position.distanceTo(a)).toBeLessThan(0.15);
    const b = t.camera.position.clone(); t.run(0.05); expect(t.camera.position.distanceTo(b), 'no tremble').toBeLessThan(0.01);
  });
});

describe('barracuda column', () => {
  it('is reported as a moment and keeps the school together off the bottom', () => {
    const t = reef(), c = t.controller; let seen = null;
    for (let i = 0; i < 90 && !seen; i++) { t.run(1); seen = (c.getState().moments || []).find((m) => m.kind === 'barracuda_column'); }
    expect(seen).toBeTruthy();
    const school = census(t).find((o) => o.speciesId === 'blackfin_barracuda');
    expect(school).toBeTruthy(); expect(school.pos.y).toBeLessThan(-1);
  });
});
