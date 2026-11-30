// Rocks & Minerals, Rock's journey: "Pick a place on Earth" (2026-11-29, round 3).
// A plate-boundary cross-section is a second way to pick what happens next.
// Each place stands for ONE journey change with a setting taken from the
// tool's own scales, and runs the SAME rkJourneyRun. Predict-first still holds.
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
const IDS = RK.map((r) => r.id);
const PRESET = lit('var RK_META_PRESET = {', '{', '}');
const STOPS = lit('var RK_SED_STOPS = [', '[', ']');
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
  global.IS_REACT_ACT_ENVIRONMENT = false;
  delete window.matchMedia;
});

function mount(rocks, ctxExtra) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = { rocks: Object.assign({ mode: 'journey' }, rocks) };
  const xp = [], said = [], tools = [];
  let redraw;
  function Harness() {
    const [, setTick] = React.useState(0);
    redraw = () => setTick((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx(Object.assign({ toolData: store,
      awardXP: (...a) => xp.push(a), announceToSR: (s) => said.push(s), setStemLabTool: (id) => tools.push(id),
      setToolData(update) { Object.assign(store, typeof update === 'function' ? update(store) : update); redraw(); } }, ctxExtra || {})));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store, xp, said, tools };
  mounts.push(m);
  return m;
}
const q = (m, sel) => m.host.querySelector(sel);
const click = (m, sel) => { const el = q(m, sel); expect(el, sel).toBeTruthy(); act(() => el.click()); };
const html = (rocks) => ReactDOMServer.renderToStaticMarkup(React.createElement(() => window.StemLab._registry.rocks.render(makeCtx({ toolData: { rocks: Object.assign({ mode: 'journey' }, rocks) } }))));

describe('the places stand for journey changes on the tool\'s own scales', () => {
  it('has the six settings the brief names, numbered in map order', () => {
    expect(J.places.map((p) => p.id)).toEqual(['delta', 'reef', 'ridge', 'subduction', 'intrusion', 'collision']);
    expect(J.places.map((p) => p.n)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('takes grades from RK_META_PRESET and distances from RK_SED_STOPS, no new numbers', () => {
    expect(J.levels).toEqual({ mid: PRESET.marble[2], high: PRESET.gneiss[2] });
    const stopAt = (id) => STOPS.find((s) => s.id === id).at;
    expect(J.placeSet('delta')).toEqual({ act: 'weather', dist: stopAt('delta') });
    expect(J.placeSet('reef')).toEqual({ act: 'weather', dist: stopAt('sea') });
    expect(J.placeSet('ridge')).toEqual({ act: 'melt', speed: 'fast' });
    expect(J.placeSet('subduction')).toEqual({ act: 'bury', mode: 'squeeze', grade: PRESET.marble[2] });
    expect(J.placeSet('intrusion')).toEqual({ act: 'bury', mode: 'heat', grade: PRESET.gneiss[2] });
    expect(J.placeSet('collision')).toEqual({ act: 'bury', mode: 'squeeze', grade: PRESET.gneiss[2] });
    expect(J.placeSet('volcano')).toBeNull();
  });

  it('runs the SAME journey model: placeRun equals run with the place setting (the ridge: the mantle melt)', () => {
    IDS.forEach((id) => J.places.forEach((p) => {
      const s = J.placeSet(p.id);
      const a = J.placeRun(id, p.id), b = p.mantle ? J.mantleRun(id) : J.run(id, s.act, s);
      expect(a, id + '@' + p.id).toEqual(b);
      if (a.to !== null) expect(IDS).toContain(a.to);
    }));
  });

  it('gives the textbook outcomes the model already makes', () => {
    expect(J.placeRun('shale', 'collision').to).toBe('gneiss');
    expect(J.placeRun('shale', 'subduction').to).toBe('schist');
    expect(J.placeRun('limestone', 'intrusion').to).toBe('marble');
    // Heat with no squeeze on shale: hornfels, which has no card.
    const hf = J.placeRun('shale', 'intrusion');
    expect(hf.to).toBeNull();
    expect(hf.data.other).toBe('hornfels');
    expect(J.placeRun('basalt', 'ridge').to).toBe('basalt');
    expect(J.placeRun('granite', 'delta').to).toBe(J.models.sed(STOPS.find((s) => s.id === 'delta').at).rock);
    // Only a calcite rock comes back as limestone at the reef.
    expect(J.placeRun('limestone', 'reef').to).toBe('limestone');
    expect(J.placeRun('granite', 'reef').to).not.toBe('limestone');
    // At a ridge the rock you hold does not melt: new basalt comes from the
    // mantle, whatever you hold, from the cooling model's fast mafic row.
    IDS.forEach((id) => { const r = J.placeRun(id, 'ridge'); expect([r.from, r.to, r.note, r.data.chem], id).toEqual([id, 'basalt', 'mantle', 'mafic']); });
    expect(J.placeRun('granite', 'ridge').data.grains).toBe(J.models.cool('fast', RK.find((r) => r.id === 'basalt')).grains);
    // New mantle rock never counts as reaching a goal.
    expect(J.goalHit(J.mantleRun('granite'), { target: 'basalt' })).toBe(false);
  });
});

describe('one squeeze model, one gneiss band', () => {
  it('granite becomes gneiss in the same grade band as shale', () => {
    for (let i = 0; i <= 100; i++) {
      const g = i / 100;
      const a = J.models.meta('granite', 'squeeze', g).rock === 'gneiss', b = J.models.meta('shale', 'squeeze', g).rock === 'gneiss';
      expect(a, 'grade ' + g).toBe(b);
    }
  });

  it('the starting grade turns granite into gneiss at the field notes\' 600-700 °C and 20-30 km', () => {
    const o = J.models.meta('granite', 'squeeze', J.grade0);
    expect(o.rock).toBe('gneiss');
    expect(o.tempC).toBeGreaterThanOrEqual(600);
    expect(o.tempC).toBeLessThanOrEqual(700);
    expect(o.depthKm).toBeGreaterThanOrEqual(20);
    expect(o.depthKm).toBeLessThanOrEqual(30);
    expect(J.clean({}).grade).toBe(J.grade0);
    const m = html({ journey: { sample: 'granite', result: { from: 'granite', act: 'bury', n: 1, pred: 'metamorphic', set: { mode: 'squeeze', grade: J.grade0 } } } });
    expect(m).toContain('data-rk-journey-chip="cond"');
    expect(m).toContain('About ' + o.tempC + ' °C');
  });

  it('heat alone on a rock the model does not cover names nothing, instead of the squeeze notes', () => {
    ['slate', 'phyllite', 'schist', 'gneiss', 'basalt'].forEach((id) => {
      const r = J.run(id, 'bury', { mode: 'heat', grade: 0.86 });
      expect([r.to, r.how, r.note, r.tx], id).toEqual([null, 'none', 'heatonly', null]);
    });
    expect(J.run('slate', 'bury', { mode: 'squeeze', grade: 0.7 }).to).toBe('schist');
  });
});

describe('saved state', () => {
  it('a saved place decides the change and setting, whatever else was saved', () => {
    const c = J.clean({ place: 'collision', act: 'melt', mode: 'heat', grade: 0.1, by: 'place' });
    expect([c.place, c.by, c.act, c.mode, c.grade]).toEqual(['collision', 'place', 'bury', 'squeeze', J.levels.high]);
  });

  it('drops hostile places and views', () => {
    const c = J.clean({ place: '<img src=x>', by: 'admin' });
    expect(c.place).toBeNull();
    expect(c.by).toBe('change');
    expect(J.clean({ place: { id: 'ridge' } }).place).toBeNull();
    expect(J.clean({ place: 'constructor' }).place).toBeNull();
  });

  it('re-runs a saved place result from the place, and drops a place that does not fit the change', () => {
    const r = J.clean({ result: { from: 'shale', act: 'bury', n: 1, set: { place: 'collision', mode: 'heat', grade: 0.05 } } }).result;
    expect(r.to).toBe('gneiss');
    expect(r.set.place).toBe('collision');
    const r2 = J.clean({ result: { from: 'granite', act: 'melt', n: 1, set: { place: 'collision', speed: 'slow' } } }).result;
    expect(r2.set.place).toBeNull();
    expect(r2.to).toBe('granite');
  });
});

describe('the panel', () => {
  it('opens on "Pick a change" so the old path is unchanged, and can switch to the map', () => {
    const m = mount({});
    expect(q(m, '[data-rk-journey-by="change"]').getAttribute('aria-pressed')).toBe('true');
    expect(q(m, '[data-rk-journey-act="bury"]')).toBeTruthy();
    expect(q(m, '[data-rk-place-map]')).toBeNull();
    click(m, '[data-rk-journey-by="place"]');
    expect(m.store.rocks.journey.by).toBe('place');
    expect(q(m, '[data-rk-place-map]')).toBeTruthy();
    expect(q(m, '[data-rk-journey-act="bury"]')).toBeNull();
    expect(m.host.querySelectorAll('[data-rk-place-pick]').length).toBe(6);
    expect(m.host.querySelectorAll('[data-rk-place-dot]').length).toBe(6);
  });

  it('picking a place says what acts there and what the tool runs, from the model', () => {
    const m = mount({ journey: { by: 'place', sample: 'shale' } });
    click(m, '[data-rk-place-pick="collision"]');
    const j = m.store.rocks.journey;
    expect([j.place, j.act, j.mode, j.grade]).toEqual(['collision', 'bury', 'squeeze', J.levels.high]);
    const card = q(m, '[data-rk-place-card="collision"]').textContent;
    const mo = J.models.meta('shale', 'squeeze', J.levels.high);
    expect(card).toContain('About ' + mo.tempC + ' °C');
    expect(card).toContain(mo.depthKm + ' km deep');
    expect(card).toContain('near the top of the scale');
    expect(q(m, '[data-rk-place-map]').getAttribute('aria-label')).toContain('Picked: Continental collision');
    expect(m.said.join(' ')).toContain('Continental collision');
  });

  it('a pointer click on a map dot picks the same place', () => {
    const m = mount({ journey: { by: 'place' } });
    const dot = q(m, '[data-rk-place-dot="delta"]');
    act(() => { dot.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(m.store.rocks.journey.place).toBe('delta');
    expect(m.store.rocks.journey.act).toBe('weather');
  });

  it('shows the model-limit note for the places the model only roughly fits', () => {
    expect(html({ journey: { by: 'place', place: 'subduction' } })).toContain('data-rk-place-limit');
    // The ridge no longer needs a limit: it runs the mantle melt and says so.
    expect(html({ journey: { by: 'place', place: 'ridge' } })).not.toContain('data-rk-place-limit');
    expect(html({ journey: { by: 'place', place: 'ridge' } })).toContain('The rock you hold does not melt here');
    expect(html({ journey: { by: 'place', place: 'collision' } })).not.toContain('data-rk-place-limit');
  });

  it('still makes you predict first: no Run and no result before a prediction', () => {
    const m = mount({ journey: { by: 'place' } });
    click(m, '[data-rk-place-pick="intrusion"]');
    expect(q(m, '[data-rk-journey-run]').disabled).toBe(true);
    expect(q(m, '[data-rk-journey-result]')).toBeNull();
    expect(q(m, '[data-rk-journey-out]').getAttribute('data-rk-journey-out')).toBe('');
    click(m, '[data-rk-journey-pred="metamorphic"]');
    click(m, '[data-rk-journey-run]');
    const res = m.store.rocks.journey.result;
    expect(res.set.place).toBe('intrusion');
    expect(res.to).toBe(J.placeRun('granite', 'intrusion').to);
    expect(q(m, '[data-rk-journey-chip="setting"]').textContent).toContain('Next to a magma intrusion');
    expect(m.store.rocks.cycleInteractions).toBe(1);
  });

  it('changing the change by hand leaves the place; picking another rock keeps it', () => {
    const m = mount({ journey: { by: 'place', place: 'collision' } });
    click(m, '[data-rk-journey-pick="shale"]');
    expect(m.store.rocks.journey.place).toBe('collision');
    click(m, '[data-rk-journey-by="change"]');
    expect(m.store.rocks.journey.place).toBe('collision');
    click(m, '[data-rk-journey-act="melt"]');
    expect(m.store.rocks.journey.place).toBeNull();
    expect(m.store.rocks.journey.act).toBe('melt');
  });

  it('a ridge makes new basalt and leaves your rock and its journey alone, until you choose to hold the new rock', () => {
    const steps = [{ from: 'shale', act: 'bury', to: 'slate' }, { from: 'slate', act: 'bury', to: 'gneiss' }];
    const m = mount({ journey: { by: 'place', place: 'ridge', sample: 'gneiss', steps } });
    expect(q(m, '[data-rk-place-card="ridge"]').textContent).toContain('The rock you hold does not melt here');
    click(m, '[data-rk-journey-pred="igneous"]');
    click(m, '[data-rk-journey-run]');
    const j = m.store.rocks.journey;
    expect([j.result.to, j.result.note, j.sample]).toEqual(['basalt', 'mantle', 'gneiss']);
    expect(j.steps).toEqual(steps);
    const card = q(m, '[data-rk-journey-result]').textContent;
    expect(card).toContain('Your Gneiss did not melt here');
    expect(card).toContain('from the mantle under the ridge');
    expect(card).not.toContain('You now hold');
    expect(q(m, '[data-rk-journey-hero]').textContent).toContain('New rock from the mantle');
    expect(m.xp).toEqual([['rocks', 2, 'Rock journey prediction']]);
    click(m, '[data-rk-journey-hold="basalt"]');
    expect([m.store.rocks.journey.sample, m.store.rocks.journey.steps.length]).toEqual(['basalt', 0]);
    expect(m.said.join(' ')).toContain('A new journey starts here');
  });

  it('a subduction result says plainly that it is not a real subduction-zone rock', () => {
    const m = mount({ journey: { by: 'place', place: 'subduction', sample: 'shale', pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    const lim = q(m, '[data-rk-journey-place-limit="subduction"]');
    expect(lim).toBeTruthy();
    expect(lim.textContent).toContain('blueschist');
    expect(lim.textContent).toContain('not what really forms here');
  });

  it('switching the view keeps a result on screen', () => {
    const m = mount({ journey: { by: 'place', place: 'collision', sample: 'shale', pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(q(m, '[data-rk-journey-result]')).toBeTruthy();
    click(m, '[data-rk-journey-by="change"]');
    expect(q(m, '[data-rk-journey-result]')).toBeTruthy();
  });

  it('the lab overview is one disclosure, closed by default, and remembers being opened', () => {
    const m = mount({ mode: 'rocks' });
    const det = q(m, '[data-rk-deck]');
    expect(det.tagName).toBe('DETAILS');
    expect(det.open).toBe(false);
    expect(det.getAttribute('data-rk-progress-panel')).not.toBeNull();
    // Everything that was in the banner is still there, inside it.
    expect(det.querySelector('.rk-studio-deck')).toBeTruthy();
    expect(det.querySelectorAll('.rk-starter-chip').length).toBe(4);
    expect(det.querySelector('[data-rk-fam-strip]').getAttribute('aria-label')).toContain('Three major rock families');
    act(() => { det.open = true; det.dispatchEvent(new Event('toggle')); });
    expect(m.store.rocks.deckOpen).toBe(true);
    expect(q(m, '[data-rk-deck]').getAttribute('data-rk-deck')).toBe('open');
    // A quick station still switches the mode.
    click(m, '.rk-starter-chip[aria-pressed="false"]');
    expect(m.store.rocks.mode).not.toBe('rocks');
  });

  it('links to Plate Tectonics through the host tool switcher', () => {
    const m = mount({ journey: { by: 'place' } });
    click(m, '[data-rk-pt-link]');
    expect(m.tools).toEqual(['plateTectonics']);
  });
});
