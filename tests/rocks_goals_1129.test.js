// Rocks & Minerals round 2 (2026-11-29): decisions with consequences.
// 2. Carved stone in the weather (Weathering), 3. texture match, 4. spot the fake.
// 1. Journey goals inside "Rock's journey": every verdict ("possible",
//    "impossible", "fewest changes") comes from searching rkJourneyRun.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const ROCKS_FILE = 'stem_lab/stem_tool_rocks.js';
const SRC = readFileSync(ROCKS_FILE, 'utf8');
const act = React.act;
let J;
const mounts = [];

beforeEach(() => {
  resetStemLab();
  delete window.matchMedia;
  loadTool(ROCKS_FILE, 'rocks');
  J = window.RocksJourney;
  global.IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  vi.useRealTimers();
  global.IS_REACT_ACT_ENVIRONMENT = false;
  delete window.matchMedia;
});

function mount(rocks, mode) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = { rocks: Object.assign({ mode: mode || 'journey' }, rocks) };
  const xp = [], said = [];
  let redraw;
  function Harness() {
    const [, setTick] = React.useState(0);
    redraw = () => setTick((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx({ toolData: store,
      awardXP: (...a) => xp.push(a), announceToSR: (s) => said.push(s),
      setToolData(update) { Object.assign(store, typeof update === 'function' ? update(store) : update); redraw(); } }));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store, xp, said };
  mounts.push(m);
  return m;
}
const q = (m, sel) => m.host.querySelector(sel);
const click = (m, sel) => { const el = q(m, sel); expect(el, sel).toBeTruthy(); act(() => el.click()); };
const slide = (m, sel, v) => {
  const el = q(m, sel);
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  act(() => { setter.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); });
};
const runChange = (m, a, setting, pred) => {
  click(m, '[data-rk-journey-act="' + a + '"]');
  if (setting) setting();
  click(m, '[data-rk-journey-pred="' + pred + '"]');
  click(m, '[data-rk-journey-run]');
};

describe('journey goals: the verdicts are the models\' answers', () => {
  it('searches every setting the controls can make', () => {
    // 101 grades x 2 modes + 3 speeds + 101 distances.
    expect(J.settings.length).toBe(101 * 2 + 3 + 101);
    expect(J.goals.map((g) => g.id)).toEqual(['granite_quartzite', 'sandstone_marble', 'shale_migmatite', 'basalt_gneiss']);
  });

  it('granite -> quartzite needs 2 changes, and a 2-change path exists in the models', () => {
    const g = J.goals[0];
    expect(J.goalPar(g)).toBe(2);
    // No single run reaches it.
    J.settings.forEach(([a, s]) => expect(J.run('granite', a, s, true).to).not.toBe('quartzite'));
    const sand = J.run('granite', 'weather', { dist: 0.5 });
    expect(sand.to).toBe('sandstone');
    expect(J.run(sand.to, 'bury', { mode: 'squeeze', grade: 0.6 }).to).toBe('quartzite');
  });

  it('sandstone -> marble is impossible: no carbonate is reachable from sandstone', () => {
    const g = J.goals[1];
    expect(J.goalPar(g)).toBeNull();
    const reach = Object.keys(J.reach('sandstone'));
    ['marble', 'limestone', 'chalk', 'travertine'].forEach((id) => expect(reach).not.toContain(id));
    expect(J.goalClaim(g, 'comp')).toBe('right');
    expect(J.goalClaim(g, 'family')).toBe('reason');
    expect(J.goalClaim(g, 'hard')).toBe('reason');
    // The counter-evidence is a real run into the target's family.
    const ev = J.goalEvidence(g);
    expect(ev).toEqual({ act: 'bury', to: 'quartzite' });
    expect(J.run('sandstone', ev.act, { mode: 'squeeze', grade: 0.6 }).to).toBe('quartzite');
  });

  it('shale -> migmatite is one squeeze, read from rkMetaOutcome\'s "other"', () => {
    const g = J.goals[2];
    expect(J.goalPar(g)).toBe(1);
    expect(J.models.meta('shale', 'squeeze', 0.95).other).toBe('migmatite');
    expect(J.goalHit(J.run('shale', 'bury', { mode: 'squeeze', grade: 0.95 }), g)).toBe(true);
    expect(J.goalHit(J.run('shale', 'bury', { mode: 'squeeze', grade: 0.5 }), g)).toBe(false);
  });

  it('basalt -> gneiss needs weathering to clay first', () => {
    const g = J.goals[3];
    expect(J.goalPar(g)).toBe(2);
    expect(J.run('basalt', 'bury', { mode: 'squeeze', grade: 0.86 }).to).toBeNull();
    expect(J.run('basalt', 'weather', { dist: 0.5 }).to).toBe('shale');
  });

  it('"it can\'t be done" on a possible goal is always "possible", whatever the reason', () => {
    [0, 2, 3].forEach((i) => ['comp', 'family', 'hard'].forEach((r) => expect(J.goalClaim(J.goals[i], r)).toBe('possible')));
    expect(J.goalClaim(J.goals[1], 'nonsense')).toBeNull();
  });

  it('cleans hostile saved goal state, and re-checks saved verdicts against the models', () => {
    const c = J.goalsClean({ active: 'nope', claim: { id: 'sandstone_marble', reason: '<b>' }, won: 'granite_quartzite',
      done: { granite_quartzite: { how: 'impossible' }, sandstone_marble: { how: 'reach', runs: 3 }, basalt_gneiss: { how: 'reach', runs: -9 }, __proto__: { how: 'reach' } } });
    expect(c.active).toBeNull();
    expect(c.claim).toBeNull();
    // A saved "impossible" for a possible goal, and a "reach" for an impossible one, are dropped.
    expect(c.done).toEqual({ basalt_gneiss: { how: 'reach', runs: 1 } });
    expect(c.won).toBeNull();
    ['x', 5, null, [1], { done: 'x' }].forEach((v) => expect(J.goalsClean(v).done).toEqual({}));
  });
});

describe('journey goals in the panel', () => {
  it('starting a goal puts its first rock in your hand and shows the goal over the picture', () => {
    const m = mount({ journey: { sample: 'basalt', steps: [{ from: 'basalt', act: 'weather', to: 'shale' }] } });
    expect(q(m, '[data-rk-goals]').getAttribute('data-rk-goals')).toBe('0/4');
    click(m, '[data-rk-goal-start="granite_quartzite"]');
    expect(m.store.rocks.journey.sample).toBe('granite');
    expect(m.store.rocks.journey.steps).toEqual([]);
    expect(q(m, '[data-rk-goal-active]').getAttribute('data-rk-goal-active')).toBe('granite_quartzite:0');
    // The banner sits above the picture.
    const all = [...m.host.querySelectorAll('[data-rk-goal-active],[data-rk-journey-hero]')];
    expect(all[0].hasAttribute('data-rk-goal-active')).toBe(true);
  });

  it('reaching the target through the real controls wins once, with the path and the model\'s fewest changes', () => {
    const m = mount({});
    click(m, '[data-rk-goal-start="granite_quartzite"]');
    runChange(m, 'weather', () => slide(m, '[data-rk-journey-dist]', 50), 'sedimentary');
    expect(m.store.rocks.journey.sample).toBe('sandstone');
    expect(q(m, '[data-rk-goal-active]').getAttribute('data-rk-goal-active')).toBe('granite_quartzite:1');
    runChange(m, 'bury', () => slide(m, '[data-rk-journey-grade]', 60), 'metamorphic');
    expect(m.store.rocks.journey.sample).toBe('quartzite');
    expect(q(m, '[data-rk-goal-active]')).toBeNull();
    expect(q(m, '[data-rk-goal-won]').getAttribute('data-rk-goal-won')).toBe('granite_quartzite:2');
    expect(q(m, '[data-rk-goal-won]').textContent).toContain('Granite → Sandstone → Quartzite');
    expect(q(m, '[data-rk-goal-par]').getAttribute('data-rk-goal-par')).toBe('2');
    expect(q(m, '[data-rk-goal="granite_quartzite:reach"]')).toBeTruthy();
    const goalXp = m.xp.filter((x) => x[2] === 'Rock journey goal');
    expect(goalXp).toEqual([['rocks', 5, 'Rock journey goal']]);
    expect(m.said.some((s) => s.includes('Goal done: Turn granite into quartzite.'))).toBe(true);
    // Again: no second goal XP, and the best count is kept.
    click(m, '[data-rk-goal-start="granite_quartzite"]');
    runChange(m, 'weather', () => slide(m, '[data-rk-journey-dist]', 50), 'sedimentary');
    runChange(m, 'bury', () => slide(m, '[data-rk-journey-grade]', 60), 'metamorphic');
    expect(m.xp.filter((x) => x[2] === 'Rock journey goal').length).toBe(1);
    expect(m.store.rocks.journeyGoals.done.granite_quartzite).toEqual({ how: 'reach', runs: 2 });
  });

  it('migmatite (no catalogue card) counts as reaching the shale goal', () => {
    const m = mount({});
    click(m, '[data-rk-goal-start="shale_migmatite"]');
    runChange(m, 'bury', () => slide(m, '[data-rk-journey-grade]', 96), 'metamorphic');
    expect(q(m, '[data-rk-goal-won]').getAttribute('data-rk-goal-won')).toBe('shale_migmatite:1');
    expect(q(m, '[data-rk-goal-won]').textContent).toContain('Shale → Migmatite');
  });

  it('declaring the sandstone goal impossible: a wrong reason is answered with a real run, the right one wins once', () => {
    const m = mount({});
    click(m, '[data-rk-goal-claim="sandstone_marble"]');
    click(m, '[data-rk-goal-reasons="sandstone_marble"] [data-rk-goal-reason="family"]');
    expect(q(m, '[data-rk-goal-verdict]').getAttribute('data-rk-goal-verdict')).toBe('reason');
    expect(q(m, '[data-rk-goal-verdict]').textContent).toContain('Bury & squeeze turns Sandstone into Quartzite');
    expect(m.xp).toEqual([]);
    click(m, '[data-rk-goal-reasons="sandstone_marble"] [data-rk-goal-reason="comp"]');
    expect(q(m, '[data-rk-goal-verdict]').getAttribute('data-rk-goal-verdict')).toBe('right');
    expect(q(m, '[data-rk-goal="sandstone_marble:impossible"]')).toBeTruthy();
    expect(m.xp).toEqual([['rocks', 5, 'Rock journey goal']]);
    // The claim button is gone once it is shown impossible: no repeat XP.
    expect(q(m, '[data-rk-goal-claim="sandstone_marble"]')).toBeNull();
  });

  it('declaring a possible goal impossible says the models can do it, and gives no XP', () => {
    const m = mount({});
    click(m, '[data-rk-goal-claim="basalt_gneiss"]');
    click(m, '[data-rk-goal-reasons="basalt_gneiss"] [data-rk-goal-reason="comp"]');
    expect(q(m, '[data-rk-goal-verdict]').getAttribute('data-rk-goal-verdict')).toBe('possible');
    expect(q(m, '[data-rk-goal-verdict]').textContent).toContain('The fewest changes it needs: 2.');
    expect(m.xp).toEqual([]);
  });

  it('picking another rock leaves the goal; starting over goes back to its first rock', () => {
    const m = mount({});
    click(m, '[data-rk-goal-start="basalt_gneiss"]');
    runChange(m, 'weather', () => slide(m, '[data-rk-journey-dist]', 50), 'sedimentary');
    expect(m.store.rocks.journey.sample).toBe('shale');
    click(m, '[data-rc-journey-reset]');
    expect(m.store.rocks.journey.sample).toBe('basalt');
    expect(q(m, '[data-rk-goal-active]').getAttribute('data-rk-goal-active')).toBe('basalt_gneiss:0');
    click(m, '[data-rk-journey-pick="granite"]');
    expect(q(m, '[data-rk-goal-active]')).toBeNull();
    expect(m.store.rocks.journeyGoals.active).toBeNull();
  });

  it('with motion allowed, the goal-done card waits for the reveal', () => {
    vi.useFakeTimers();
    window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
    const m = mount({ journeyGoals: { active: 'shale_migmatite' }, journey: { sample: 'shale', act: 'bury', grade: 0.96, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(q(m, '[data-rk-journey]').getAttribute('data-rk-journey')).toBe('running');
    expect(q(m, '[data-rk-goal-won]')).toBeNull();
    act(() => { vi.advanceTimersByTime(2600); });
    expect(q(m, '[data-rk-goal-won]')).toBeTruthy();
  });

  it('every new goal string carries its English fallback', () => {
    // A call closed right after its key has no English to fall back on.
    const calls = SRC.match(/T\('stem\.rocks\.(jg|jb|cm|sf)_[a-z_]+'\s*\)/g) || [];
    expect(calls).toEqual([]);
  });
});

// 2. Carved stone in the weather, inside Weathering: every verdict is one
//    the lab's model makes (chemical score, or its own classifier).
describe('carved stone in the weather: the Weathering lab\'s model', () => {
  let S;
  beforeEach(() => { S = window.RocksStoneJob; });

  it('scores are the classifier\'s own two parts, and the kind is its own verdict', () => {
    S.prompts.forEach((p) => S.stones.forEach((s) => {
      const x = S.scores(p, s);
      const pl = S.places[p.place], ph = S.ph[p.rain], rk = s === 'marble' ? 'limestone' : s;
      const parts = S.parts(pl.sw, pl.mm, ph, rk);
      expect(x.chemical).toBe(parts.chemical);
      expect(x.physical).toBe(parts.physical);
      expect(x.state).toBe(S.classify(pl.sw, pl.mm, ph, rk));
    }));
  });

  it('the places are the lab\'s own "Try a place" climates', () => {
    const m = mount({}, 'weathHunt');
    ['desert', 'temperate', 'mountains', 'rainforest'].forEach((id) => {
      click(m, '[data-wx-place="' + id + '"]');
      expect(m.store.rocks.weathHunt.tempSwing).toBe(S.places[id].sw);
      expect(m.store.rocks.weathHunt.rainMm).toBe(S.places[id].mm);
    });
  });

  it('each prompt has one clear answer from the model, matching the textbook pattern', () => {
    // Acid rain: the calcite stones (one model row) lead, granite at half, no near-tie.
    const city = S.prompts.find((p) => p.id === 'city');
    expect(S.answer(city)).toEqual(['limestone', 'marble']);
    const chem = S.stones.map((s) => S.scores(city, s).chemical).sort((a, b) => b - a);
    expect(chem[2]).toBeLessThan(chem[0] / 1.1);
    expect(S.scores(city, 'granite').chemical * 2).toBeCloseTo(S.scores(city, 'limestone').chemical, 12);
    // Deserts and high mountains: physical. Rainforest: chemical.
    expect(S.answer(S.prompts.find((p) => p.id === 'desert'))).toEqual(['physDom']);
    expect(S.answer(S.prompts.find((p) => p.id === 'peak'))).toEqual(['physDom']);
    expect(S.answer(S.prompts.find((p) => p.id === 'jungle'))).toEqual(['chemDom']);
    // No durability ranking is exposed any more.
    expect(S.wear).toBeUndefined();
  });

  it('the lettering fades with the chemical score only; cracks follow the physical score', () => {
    S.prompts.forEach((p) => S.run(p.id, null).all.forEach((x) => {
      expect(x.fade).toBe(x.chemical / S.scale().chemical);
      expect(x.cracks).toBe(Math.round(6 * x.physical / S.scale().physical));
    }));
    expect(S.run('nope', 'granite')).toBeNull();
  });

  it('the panel locks the run until you predict, shows the result after, and gives XP once per prompt', () => {
    const m = mount({}, 'weathHunt');
    expect(q(m, '[data-rk-stone-job]').getAttribute('data-rk-stone-job')).toBe('pick');
    click(m, '[data-rk-job="city"]');
    expect(q(m, '[data-rk-job-run]').disabled).toBe(true);
    expect(q(m, '[data-rk-job-hero]').getAttribute('data-rk-job-hero')).toBe('before');
    click(m, '[data-rk-job-guess="granite"]');
    click(m, '[data-rk-job-run]');
    expect(q(m, '[data-rk-job-verdict]').getAttribute('data-rk-job-verdict')).toBe('wrong');
    expect(q(m, '[data-rk-job-verdict]').textContent).toContain('Limestone and Marble');
    const r = S.run('city', 'granite');
    r.all.forEach((x) => expect(q(m, '[data-rk-job-row^="' + x.stone + ':' + x.fade.toFixed(2) + '"]'), x.stone).toBeTruthy());
    expect(q(m, '[data-rk-job-guess="limestone"]').disabled).toBe(true);
    expect(m.xp).toEqual([]);
    click(m, '[data-rk-job-again]');
    click(m, '[data-rk-job-guess="marble"]');
    click(m, '[data-rk-job-run]');
    expect(q(m, '[data-rk-job-verdict]').getAttribute('data-rk-job-verdict')).toBe('right');
    click(m, '[data-rk-job-again]');
    click(m, '[data-rk-job-guess="limestone"]');
    click(m, '[data-rk-job-run]');
    expect(m.xp).toEqual([['rocks', 3, 'Weathering prediction']]);
    // A kind prompt: one stone, the two scores as bars.
    click(m, '[data-rk-job="desert"]');
    click(m, '[data-rk-job-guess="physDom"]');
    click(m, '[data-rk-job-run]');
    const d = S.run('desert', 'physDom').all[0];
    expect(q(m, '[data-rk-job-bars]').getAttribute('data-rk-job-bars')).toBe(d.physical.toFixed(2) + ':' + d.chemical.toFixed(2));
    expect(q(m, '[data-rk-job-stone^="granite:' + d.fade.toFixed(2) + ':' + d.cracks + '"]')).toBeTruthy();
    expect(m.xp.length).toBe(2);
  });

  it('cleans hostile saved state', () => {
    expect(S.clean({ p: '<x>', guess: 'granite', ran: true, done: { city: 1, desert: 'yes', zz: 1 } })).toEqual({ p: null, guess: null, ran: false, done: { city: 1 } });
    // A stone is not an answer to a "which kind" prompt.
    expect(S.clean({ p: 'desert', guess: 'granite', ran: true }).ran).toBe(false);
    const m = mount({ stoneJob: { p: 'jungle', guess: 'chemDom', ran: true } }, 'weathHunt');
    expect(q(m, '[data-rk-job-verdict]').getAttribute('data-rk-job-verdict')).toBe('right');
  });

  it('never claims years or a lifetime', () => {
    const block = sliceBetween(SRC, '// ══ Carved stone in the weather', '// ══ Texture match', { file: ROCKS_FILE });
    expect(block).not.toMatch(/100 years|lasts longest here|wears the least/);
  });
});

// 3. Texture match, in the cooling simulator of an igneous rock card.
describe('texture match: rkCoolingModel run backwards', () => {
  const rock = { id: 'granite', grainColors: ['#d4d4d8', '#fca5a5', '#1e1e1e', '#fafafa'] };
  it('matches only the cooling history that made the target, with hints read off the model', () => {
    const C = window.RocksCoolMatch;
    C.targets.forEach((t) => C.targets.forEach((s) => {
      const j = C.judge(rock, s, t);
      expect(j.match, s + ' vs ' + t).toBe(s === t);
      if (!j.match && j.hint === 'slower') expect(j.mine.grains).toBeGreaterThan(j.goal.grains);
      if (!j.match && j.hint === 'faster') expect(j.mine.grains).toBeLessThan(j.goal.grains);
    }));
    expect(C.judge(rock, 'slow', 'rapid').hint).toBe('glass');
    expect(C.judge(rock, 'fast', 'porphyritic').hint).toBe('twosizes');
    expect(C.facts('slow', rock).grains).toBe(window.RocksJourney.models.cool('slow', rock).grains);
  });

  it('in the card: pick a history, check, and the match earns XP once', () => {
    const m = mount({ selectedRock: 'granite', coolingSpeed: 'fast' }, 'rocks');
    expect(q(m, '[data-rk-cool-match]').getAttribute('data-rk-cool-match')).toBe('slow:open');
    click(m, '[data-rk-cool-match-check]');
    // Fast cooling made many more crystals than the target: "cool it more slowly".
    expect(q(m, '[data-rk-cool-match-verdict]').getAttribute('data-rk-cool-match-verdict')).toBe('slower');
    expect(m.xp).toEqual([]);
    // Choose the history with the simulator's own speed buttons.
    const slowBtn = [...m.host.querySelectorAll('button[aria-pressed]')].find((b) => b.textContent === 'Slow (Intrusive)');
    expect(slowBtn).toBeTruthy();
    act(() => slowBtn.click());
    expect(q(m, '[data-rk-cool-match-verdict]')).toBeNull();
    click(m, '[data-rk-cool-match-check]');
    expect(q(m, '[data-rk-cool-match-verdict]').getAttribute('data-rk-cool-match-verdict')).toBe('match');
    click(m, '[data-rk-cool-match-check]');
    expect(m.xp).toEqual([['rocks', 3, 'Cooling texture match']]);
  });
});

// 4. Spot the fake, at the top of the Workbench.
describe('spot the fake: results from the mineral data', () => {
  let F;
  beforeEach(() => { F = window.RocksSpotFake; });
  const MIN = [
    { id: 'pyrite', hardness: 6.5, density: 5.01, streak: 'Greenish-black' },
    { id: 'garnet', hardness: 7, density: 4.32, streak: 'White' },
    { id: 'quartz', hardness: 7, density: 2.65, streak: 'White' },
    { id: 'corundum', hardness: 9, density: 4.0, streak: 'White' },
    { id: 'diamond', hardness: 10, density: 3.52, streak: 'None (too hard)' }
  ];
  it('uses the catalogue\'s own numbers for these minerals', () => {
    MIN.forEach((m) => {
      const re = new RegExp("\\{ id: '" + m.id + "', label: t\\([^)]*\\), hardness: " + m.hardness + ", density: " + m.density + "(?:\\.0)?, streak: '" + m.streak.replace(/[()]/g, '\\$&') + "'");
      expect(re.test(SRC), m.id).toBe(true);
    });
  });

  it('pyrite gives itself away as gold by streak, glass and density; garnet as ruby only by the hard point', () => {
    const diff = (c) => F.tests.filter((t) => !F.compare(c, t.id, MIN).same).map((t) => t.id);
    expect(diff(F.cases[0])).toEqual(['streak', 'glass', 'density']);
    expect(diff(F.cases[1])).toEqual(['point']);
    expect(diff(F.cases[2])).toEqual([]);
    expect(diff(F.cases[3])).toEqual(['point', 'density']);
    expect(F.isReal(F.cases[2])).toBe(true);
    expect(F.isReal(F.cases[0])).toBe(false);
  });

  it('the budget caps the tests, and a right call earns XP once per seller', () => {
    const m = mount({ spotFake: { open: true } }, 'workbench');
    expect(q(m, '[data-rk-fake-claim]').getAttribute('data-rk-fake-claim')).toBe('gold');
    click(m, '[data-rk-fake-test="density"]');
    click(m, '[data-rk-fake-test="glass"]');
    expect(q(m, '[data-rk-fake-left]').getAttribute('data-rk-fake-left')).toBe('1');
    expect(q(m, '[data-rk-fake-test="streak"]').disabled).toBe(true);
    expect(q(m, '[data-rk-fake-result="density:differs"]')).toBeTruthy();
    click(m, '[data-rk-fake-decide="walk"]');
    expect(q(m, '[data-rk-fake-verdict]').getAttribute('data-rk-fake-verdict')).toBe('right');
    expect(m.xp).toEqual([['rocks', 3, 'Spot the fake']]);
    expect(q(m, '[data-rk-fake-decide="buy"]').disabled).toBe(true);
  });

  it('cleans hostile saved state and drops tests over the budget', () => {
    const c = F.clean({ ran: ['density', 'glass', 'point', 'nope'], decision: 'steal', i: 99, done: { gold_pyrite: 1, x: 1 } });
    expect(c.ran).toEqual(['density', 'glass']);
    expect(c.spent).toBe(7);
    expect(c.decision).toBeNull();
    expect(c.i).toBe(99 % F.cases.length);
    expect(c.done).toEqual({ gold_pyrite: 1 });
  });
});
