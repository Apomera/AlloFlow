// Rocks & Minerals: "Rock's journey" (2026-11-29). The Rock Cycle tool folded
// into Rocks & Minerals as one mode. The student holds one real catalogue rock,
// picks a change, PREDICTS the family, then runs it. Every change drives a
// model the file already has; every product is a real RK_ROCKS id or null.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, ReactDOMServer, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const ROCKS_FILE = 'stem_lab/stem_tool_rocks.js';
const SRC = readFileSync(ROCKS_FILE, 'utf8');
function lit(marker, open, close) {
  const at = SRC.indexOf(marker), st = SRC.indexOf(open, at);
  let dd = 0, q = null;
  for (let i = st; i < SRC.length; i++) {
    const c = SRC[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === open) dd++;
    else if (c === close && --dd === 0) return new Function('return (' + SRC.slice(st, i + 1) + ')')();
  }
  throw new Error('unbalanced ' + marker);
}
const RK = lit('var RK_ROCKS = [', '[', ']');
const TYPE = Object.fromEntries(RK.map((r) => [r.id, r.type]));
const IDS = RK.map((r) => r.id);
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

function mount(rocks, extra) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = Object.assign({ rocks: Object.assign({ mode: 'journey' }, rocks) }, extra || {});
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
const html = (rocks) => ReactDOMServer.renderToStaticMarkup(React.createElement(() => window.StemLab._registry.rocks.render(makeCtx({ toolData: { rocks: Object.assign({ mode: 'journey' }, rocks) } }))));

describe('the model behind each choice', () => {
  it('Bury & squeeze IS rkMetaOutcome, product a real rock', () => {
    for (let g = 0; g <= 1.0001; g += 0.05) {
      const o = J.models.meta('shale', 'squeeze', g);
      const r = J.run('shale', 'bury', { mode: 'squeeze', grade: g });
      expect(r.how).toBe('model');
      expect(r.to).toBe(o.rock);
      expect(r.data.tempC).toBe(o.tempC);
      expect(r.data.depthKm).toBe(o.depthKm);
    }
    expect(J.run('shale', 'bury', { mode: 'squeeze', grade: 0.3 }).to).toBe('slate');
    expect(J.run('limestone', 'bury', { mode: 'heat', grade: 0.5 }).to).toBe('marble');
    expect(J.run('sandstone', 'bury', { mode: 'squeeze', grade: 0.5 }).to).toBe('quartzite');
    // Heat alone on shale: hornfels, not in the catalogue, said so.
    const hf = J.run('shale', 'bury', { mode: 'heat', grade: 0.5 });
    expect(hf.to).toBeNull();
    expect(hf.data.other).toBe('hornfels');
    // A rock never goes back down the series: slate at a low setting stays slate.
    expect(J.run('slate', 'bury', { mode: 'squeeze', grade: 0.05 }).to).toBe('slate');
    expect(J.run('slate', 'bury', { mode: 'squeeze', grade: 0.7 }).to).toBe('schist');
  });

  it('Melt, then cool IS rkCoolingModel on the parent chemistry', () => {
    const felsic = J.run('granite', 'melt', { speed: 'fast' });
    expect(felsic.to).toBe('rhyolite');
    expect(felsic.data.chem).toBe('felsic');
    expect(felsic.data.grains).toBe(J.models.cool('fast', RK.find((r) => r.id === 'rhyolite')).grains);
    expect(J.run('basalt', 'melt', { speed: 'slow' }).to).toBe('gabbro');
    expect(J.run('basalt', 'melt', { speed: 'fast' }).to).toBe('basalt');
    expect(J.run('shale', 'melt', { speed: 'slow' }).to).toBe('granite');
    expect(J.run('granite', 'melt', { speed: 'rapid' }).to).toBe('obsidian');
    // No glass of mafic magma in the catalogue: null, with a reason.
    const mg = J.run('basalt', 'melt', { speed: 'rapid' });
    expect(mg.to).toBeNull();
    expect(mg.note).toBe('noglass');
  });

  it('Weather & carry IS rkSedAt, sorted by distance', () => {
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const r = J.run('granite', 'weather', { dist: t });
      expect(r.to).toBe(J.models.sed(t).rock);
    }
    // Basalt has no quartz to make sand: past the gravel stops it is clay.
    expect(J.run('basalt', 'weather', { dist: 0.5 }).to).toBe('shale');
    expect(J.run('basalt', 'weather', { dist: 0.02 }).to).toBe(J.models.sed(0.02).rock);
    // Coal is not mineral grains: no grain model, no product, its card's words.
    const coal = J.run('coal', 'weather', { dist: 0.5 });
    expect(coal.to).toBeNull();
    expect(coal.how).toBe('notes');
  });

  it('every shelf rock, every change, every setting gives a real catalogue rock or null', () => {
    const settings = [{ mode: 'squeeze', grade: 0 }, { mode: 'squeeze', grade: 1 }, { mode: 'heat', grade: 0.5 }, { speed: 'slow' }, { speed: 'fast' }, { speed: 'rapid' }, { dist: 0 }, { dist: 1 }];
    IDS.forEach((id) => ['bury', 'melt', 'weather'].forEach((a) => settings.forEach((s) => {
      const r = J.run(id, a, s);
      expect(r.from).toBe(id);
      if (r.to !== null) expect(IDS, id + ' ' + a + ' ' + JSON.stringify(s)).toContain(r.to);
      expect(['model', 'notes', 'none']).toContain(r.how);
    })));
    expect(J.shelf.every((id) => IDS.includes(id))).toBe(true);
  });

  it('falls back to the field notes, and says so, when no model covers the rock', () => {
    const b = J.run('basalt', 'bury', { mode: 'squeeze', grade: 0.5 });
    expect(b.how).toBe('notes');
    expect(b.to).toBeNull();
    expect(b.tx).toEqual(['basalt', 'heat_pressure']);
    const m = html({ journey: { sample: 'basalt', act: 'bury', pred: 'metamorphic', result: { from: 'basalt', act: 'bury', n: 1, pred: 'metamorphic', set: { mode: 'squeeze', grade: 0.5 } } } });
    expect(m).toContain('data-rk-journey-notes="notes"');
    expect(m).toContain('No model in this tool covers this rock for this change');
  });
});

describe('carbonates', () => {
  it('give off CO2 instead of melting: no product, the caveat shows', () => {
    ['limestone', 'chalk', 'travertine', 'marble'].forEach((id) => {
      const r = J.run(id, 'melt', { speed: 'slow' });
      expect(r.to, id).toBeNull();
      expect(r.note).toBe('co2');
    });
    const m = html({ journey: { sample: 'limestone', result: { from: 'limestone', act: 'melt', n: 1, pred: 'igneous', set: { speed: 'slow' } } } });
    expect(m).toContain('data-rk-journey-caveat');
    expect(m).toContain('decarbonation');
    expect(m).toContain('data-rk-journey-verdict="none"');
    // The tidy-cycle "model outcome" notes the caveat corrects are not shown.
    expect(m).not.toContain('Igneous rock (model outcome)');
    expect(m).not.toContain('data-rk-journey-notes');
  });

  it('dissolve and come back as travertine near the source or limestone at sea', () => {
    ['limestone', 'chalk', 'travertine', 'marble'].forEach((id) => {
      expect(J.run(id, 'weather', { dist: 0.2 }).to).toBe('travertine');
      expect(J.run(id, 'weather', { dist: 0.9 }).to).toBe('limestone');
      expect(J.run(id, 'weather', { dist: 0.9 }).note).toBe('dissolve');
    });
  });
});

describe('predict first', () => {
  it('keeps Run locked until a change AND a prediction are chosen, and shows no result before', () => {
    const m = mount({});
    expect(q(m, '[data-rk-journey-run]').getAttribute('data-rk-journey-run')).toBe('locked');
    expect(q(m, '[data-rk-journey-run]').disabled).toBe(true);
    expect(q(m, '[data-rk-journey-pred="igneous"]').disabled).toBe(true);
    click(m, '[data-rk-journey-act="bury"]');
    expect(q(m, '[data-rk-journey-run]').disabled).toBe(true);
    expect(q(m, '[data-rk-journey-result]')).toBeNull();
    expect(q(m, '[data-rk-journey-out]').getAttribute('data-rk-journey-out')).toBe('');
    click(m, '[data-rk-journey-pred="metamorphic"]');
    expect(q(m, '[data-rk-journey-run]').disabled).toBe(false);
    expect(q(m, '[data-rk-journey-result]')).toBeNull();
  });

  it('runs, locks the prediction into the result, and moves the product into your hand', () => {
    const m = mount({});
    click(m, '[data-rk-journey-act="bury"]');
    click(m, '[data-rk-journey-pred="metamorphic"]');
    click(m, '[data-rk-journey-run]');
    const j = m.store.rocks.journey;
    expect(j.result.pred).toBe('metamorphic');
    expect(j.pred).toBeNull();
    // The default setting is one where granite visibly changes. Round 3 moved
    // granite's gneiss to shale's gneiss band (0.78+, about 600-700 °C, as its
    // field notes say), so the default moved from 0.6 to the gneiss preset.
    expect(j.result.to).toBe(J.models.meta('granite', 'squeeze', J.grade0).rock);
    expect(j.result.to).toBe('gneiss');
    expect(q(m, '[data-rk-journey-verdict]')).toBeTruthy();
    // Changing the prediction after the fact clears the old verdict.
    click(m, '[data-rk-journey-act="melt"]');
    expect(q(m, '[data-rk-journey-result]')).toBeNull();
  });

  it('a matched prediction earns a little XP; a miss earns none', () => {
    const m = mount({ journey: { sample: 'shale', act: 'bury', grade: 0.3, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(m.store.rocks.journey.result.to).toBe('slate');
    expect(m.xp).toEqual([['rocks', 2, 'Rock journey prediction']]);
    expect(q(m, '[data-rk-journey-verdict]').getAttribute('data-rk-journey-verdict')).toBe('match');
    expect(m.store.rocks.journey.sample).toBe('slate');
    const m2 = mount({ journey: { sample: 'shale', act: 'bury', grade: 0.3, pred: 'igneous' } });
    click(m2, '[data-rk-journey-run]');
    expect(m2.xp).toEqual([]);
    expect(q(m2, '[data-rk-journey-verdict]').getAttribute('data-rk-journey-verdict')).toBe('miss');
  });

  it('with motion allowed, the result stays hidden until the reveal ends', () => {
    vi.useFakeTimers();
    window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
    const m = mount({ journey: { sample: 'shale', act: 'bury', grade: 0.3, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(q(m, '[data-rk-journey]').getAttribute('data-rk-journey')).toBe('running');
    expect(q(m, '[data-rk-journey-result]')).toBeNull();
    expect(q(m, '[data-rk-journey-pick="slate"]').getAttribute('aria-pressed')).toBe('false');
    act(() => { vi.advanceTimersByTime(2600); });
    expect(q(m, '[data-rk-journey-result]')).toBeTruthy();
    expect(m.said.some((s) => /Shale became Slate/.test(s))).toBe(true);
  });

  it('with reduced motion the final state shows at once', () => {
    window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {} });
    const m = mount({ journey: { sample: 'granite', act: 'melt', speed: 'slow', pred: 'igneous' } });
    click(m, '[data-rk-journey-run]');
    expect(q(m, '[data-rk-journey-result]').getAttribute('data-rk-journey-result')).toBe('granite:model');
    expect(m.said.length).toBe(1);
  });
});

describe('the journey strip', () => {
  it('counts a full trip and the shortcuts', () => {
    const m = html({ journey: { sample: 'granite', steps: [
      { from: 'granite', act: 'weather', to: 'sandstone' }, { from: 'sandstone', act: 'bury', to: 'quartzite' }, { from: 'quartzite', act: 'melt', to: 'granite' }, { from: 'granite', act: 'bury', to: 'gneiss' }] } });
    expect(m).toContain('data-rc-journey="4:full"');
    expect(m).toContain('data-rc-journey-full');
    expect(m).toContain('data-rc-journey-shortcuts="1"');
    expect(m).toContain('data-rc-journey-step="granite&gt;bury&gt;gneiss:branch"');
  });
});

describe('cycle_interact', () => {
  it('is earned by three runs here, kept on toolData.rocks.cycleInteractions', () => {
    vi.useFakeTimers();
    const m = mount({ cycleInteractions: 1, journey: { sample: 'granite', act: 'weather', dist: 0.5, pred: 'sedimentary' } });
    click(m, '[data-rk-journey-run]');
    act(() => { vi.advanceTimersByTime(10); });
    expect(m.store.rocks.cycleInteractions).toBe(2);
    click(m, '[data-rk-journey-act="weather"]');
    click(m, '[data-rk-journey-pred="sedimentary"]');
    click(m, '[data-rk-journey-run]');
    act(() => { vi.advanceTimersByTime(10); });
    expect(m.store.rocks.cycleInteractions).toBe(3);
    expect(m.store.rocks.completedChallenges).toContain('cycle_interact');
    expect(m.store.rocks.journeyRuns).toBe(2);
    const ch = SRC.slice(SRC.indexOf("{ id: 'cycle_interact'"), SRC.indexOf('\n', SRC.indexOf("{ id: 'cycle_interact'")));
    expect(ch).toContain("go: 'journey'");
    expect(ch).toContain("rekey: ['desc', 'where']");
    expect(SRC).not.toContain("setStemLabTool('rockCycle')");
  });
});

describe('migration from the old Rock Cycle saves', () => {
  it('moves rcPath, rcJourney and transformsRun once, and marks them', () => {
    const rc = { rcPath: { on: true, i: 2, picks: [2], log: { 0: 1, 1: 0, 2: 1 } }, transformsRun: 4,
      rcJourney: [{ from: 'shale', agent: 'heat_pressure', to: 'slate' }, { from: 'slate', agent: 'weathering_erosion', to: 'shale' }] };
    const p = J.migrate({}, rc);
    expect(p.journeyMigrated).toBe(1);
    expect(p.journeyPath).toMatchObject({ on: true, i: 2, picks: [2], log: { 0: 1, 1: 0, 2: 1 } });
    expect(p.journey.steps).toEqual([{ from: 'shale', act: 'bury', to: 'slate' }, { from: 'slate', act: 'weather', to: 'shale' }]);
    expect(p.journey.sample).toBe('shale');
    expect(p.journeyRuns).toBe(4);
    expect(J.migrate(Object.assign({}, p), rc)).toBeNull();
    expect(J.migrate({}, undefined)).toBeNull();
  });

  it('normalizes hostile saves and never throws', () => {
    const bad = [null, 'x', 7, [], { rcPath: 'x', rcJourney: 'y', transformsRun: 'lots' }, { rcPath: { on: true, i: 99, picks: ['a', 9, -1] }, rcJourney: [{ from: 'granite', agent: 'heat_pressure', to: 'marble' }, null], transformsRun: Infinity },
      { transformsRun: -5, rcJourney: [{ from: '__proto__', agent: 'x', to: 'y' }] }, { transformsRun: 1e9 }];
    bad.forEach((rc) => {
      const p = J.migrate({ journeyRuns: 'nope' }, rc);
      if (p === null) return;
      expect(p.journeyMigrated).toBe(1);
      if (p.journeyPath) expect(p.journeyPath.i).toBeLessThan(8);
      if (p.journey) expect(p.journey.steps.length).toBe(0);
      if (p.journeyRuns != null) { expect(Number.isFinite(p.journeyRuns)).toBe(true); expect(p.journeyRuns).toBeLessThanOrEqual(1000); }
    });
    expect(J.migrate({}, { rcJourney: [{ from: 'granite', agent: 'heat_pressure', to: 'marble' }] }).journey).toBeUndefined();
  });

  it('runs when Rocks & Minerals opens with old data, and keeps the old object', () => {
    vi.useFakeTimers();
    const m = mount({ mode: 'landscape' }, { rockCycle: { transformsRun: 2, rcPath: { on: true, i: 0, picks: [], log: {} } } });
    act(() => { vi.advanceTimersByTime(10); });
    expect(m.store.rocks.journeyMigrated).toBe(1);
    expect(m.store.rocks.journeyRuns).toBe(2);
    expect(m.store.rockCycle.transformsRun).toBe(2);
  });

  it('a saved journey is input: junk is dropped and a saved result is re-run, not trusted', () => {
    const c = J.clean({ sample: 'kryptonite', act: 'fly', grade: 'hot', dist: NaN, pred: 'alien', steps: 'x',
      result: { from: 'shale', act: 'bury', to: 'diamond', pred: 'metamorphic', set: { mode: 'squeeze', grade: 0.3 } } });
    expect(c.sample).toBe('granite');
    expect(c.act).toBeNull();
    expect(c.grade).toBe(J.grade0);
    expect(c.pred).toBeNull();
    expect(c.steps).toEqual([]);
    expect(c.result.to).toBe('slate');
    expect(() => html({ journey: { result: { from: 'shale', act: 'bury', data: 'x', set: 5 } }, journeyPath: 7 })).not.toThrow();
  });
});

describe('the rockCycle id', () => {
  it('redirects to Rocks & Minerals with Rock\'s journey selected, once, and migrates', () => {
    const calls = [];
    const store = { rockCycle: { transformsRun: 3 }, rocks: { mode: 'quiz' } };
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    const ctx = makeCtx({ toolData: store, setStemLabTool: (id) => calls.push(id), setToolData: (u) => Object.assign(store, typeof u === 'function' ? u(store) : u) });
    act(() => root.render(React.createElement(() => window.StemLab._registry.rockCycle.render(ctx))));
    expect(calls).toEqual(['rocks']);
    expect(store.rocks.mode).toBe('journey');
    expect(store.rocks.journeyRuns).toBe(3);
    expect(store.rockCycle.transformsRun).toBe(3);
    expect(host.textContent).toContain('Rock Cycle now lives in Rocks & Minerals');
    act(() => host.querySelector('[data-rc-redirect-go]').click());
    expect(calls).toEqual(['rocks', 'rocks']);
    expect(store.rocks.journeyRuns).toBe(3);
    act(() => root.unmount()); host.remove();
  });

  it('keeps its quest hooks, reading the migrated Rocks data', () => {
    const cfg = window.StemLab._registry.rockCycle;
    expect(cfg.questDataKey).toBe('rocks');
    const hook = (id) => cfg.questHooks.find((x) => x.id === id);
    expect(hook('run_3_transforms').check({ journeyRuns: 3 })).toBe(true);
    expect(hook('run_3_transforms').check({ journeyRuns: 2 })).toBe(false);
    expect(hook('try_process').check({})).toBe(false);
    expect(hook('path_detective_4').check({ journeyPath: { on: true, i: 0, picks: [], log: { 0: 1, 1: 0, 2: 1, 3: 0 } } })).toBe(true);
    expect(hook('view_3_rocks').check({ journey: { sample: 'granite', steps: [{ from: 'granite', act: 'weather', to: 'sandstone' }, { from: 'sandstone', act: 'bury', to: 'quartzite' }] } })).toBe(true);
    [null, 'x', { journeyRuns: 'many', journeyPath: 'x', journey: 5 }].forEach((d) => cfg.questHooks.forEach((h) => { expect(() => h.check(d)).not.toThrow(); expect(() => h.progress(d)).not.toThrow(); }));
  });

  it('is a mode of Rocks & Minerals, next to Landscape', () => {
    const m = html({ mode: 'journey' });
    const modes = [...m.matchAll(/data-rocks-mode="(\w+)"/g)].map((x) => x[1]);
    expect(modes.slice(0, 2)).toEqual(['landscape', 'journey']);
    expect(m).toContain('id="rk-journey-title"');
  });
});

describe('the merged quiz', () => {
  it('adds the Rock Cycle questions to the bank, answer first as authored', () => {
    const bank = SRC.slice(SRC.indexOf('const QUIZ_BANK = ['), SRC.indexOf('// The authored bank put every correct answer FIRST'));
    ['rc_which_rock_type_often_contains_fossils', 'rc_which_rock_type_forms_under_heat_and_pressure', 'rc_granite_is_an_example_of_which_rock_type',
      'rc_what_breaks_rocks_into_sediment', 'rc_what_must_happen_for_metamorphic_rock_to_become', 'rc_the_white_cliffs_of_dover_are_made_of'].forEach((k) => expect(bank).toContain("'stem.rocks." + k + "'"));
    // Already covered by Rocks & Minerals, so not copied in.
    expect(bank).not.toContain('rc_what_is_the_mohs_scale_used_to_measure');
    expect(bank).not.toContain('rc_which_rock_is_used_for_countertops');
  });
});
