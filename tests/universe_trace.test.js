// "Follow the matter" in the Universe time-lapse (2026-12-26): learners pick a place in the gravity
// simulation and see where its matter came from, how wide it was, and when gravity won.
//
// UNIVERSE_TOOL_UNDER_TEST points the suite at another copy, for mutation checks.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const TOOL = process.env.UNIVERSE_TOOL_UNDER_TEST || 'stem_lab/stem_tool_universe.js';
let pure;
function load() { resetStemLab(); const config = loadTool(TOOL, 'universe'); pure = window.__universePure; return config; }
const wrap = (v) => v - Math.round(v);
function run(mix) {
  const store = pure.universeGravityStore(mix);
  for (const step of pure.universeGravitySim(32, 42, mix && mix.sim)) if (step) pure.universeGravityReceive(store, step);
  return store;
}

beforeEach(() => { vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('Following matter through the simulation', () => {
  let ours; const picks = {}, facts = {};
  beforeAll(() => { load(); ours = run(); ['home', 'knot', 'empty'].forEach((place) => { picks[place] = pure.universeTracePick(ours, place); facts[place] = pure.universeTraceFacts(ours, picks[place]); }); });
  const at = (id, key) => [id % 32, Math.floor(id / 32) % 32, Math.floor(id / 1024)].map((v, c) => v / 32 + (key ? key.data[id * 4 + c] : 0));
  const spread = (ids, key) => { const from = at(ids[0], key), mid = [0, 1, 2].map((c) => from[c] + ids.reduce((s, id) => s + wrap(at(id, key)[c] - from[c]), 0) / ids.length); return Math.max(...ids.map((id) => Math.hypot(...at(id, key).map((v, c) => wrap(v - mid[c]))))); };

  it('marks exactly the pieces it follows', () => {
    Object.values(picks).forEach((pick) => {
      expect(pick.ids.length).toBeGreaterThanOrEqual(12);
      expect(pick.mask.reduce((n, v) => n + (v ? 1 : 0), 0)).toBe(pick.ids.length);
      pick.ids.forEach((id) => expect(pick.mask[id]).toBe(255));
      expect(pick.suns).toBeCloseTo(pick.ids.length * 0.84 * 8, 6);
    });
  });

  it('gathers a knot from a much wider patch, and empties an empty place', () => {
    expect(spread(picks.knot.ids, ours.keys[8])).toBeLessThan(0.05);
    expect(spread(picks.knot.ids, null) / spread(picks.knot.ids, ours.keys[8])).toBeGreaterThan(2);
    expect(spread(picks.empty.ids, ours.keys[8])).toBeGreaterThan(spread(picks.empty.ids, null));
    expect(picks.knot.ids.length, 'the biggest knot holds more than our surroundings').toBeGreaterThan(picks.home.ids.length);
  });

  it('picks what ended in the biggest knot, and what began in the emptiest place', () => {
    const last = ours.keys[8], crowd = (id) => last.data[id * 4 + 3], all = Array.from({ length: 32768 }, (_, id) => id);
    const near = (target, key, reach) => { const mid = at(target, key); return all.filter((id) => Math.hypot(...at(id, key).map((v, c) => wrap(v - mid[c]))) < reach - 1e-9); };
    const knot = ours.seeds.peaks.reduce((best, id) => (crowd(id) > crowd(best) ? id : best)), empty = all.reduce((best, id) => (crowd(id) < crowd(best) ? id : best));
    expect(picks.knot.ids).toEqual(near(knot, last, 0.02));
    expect(picks.empty.ids).toEqual(near(empty, null, 0.045));
  });

  it('shows a knot growing with space, then shrinking once gravity wins', () => {
    const { curve, peak, now, turned, stretch } = facts.knot;
    expect(turned).toBe(true);
    expect(peak.age).toBeGreaterThan(2); expect(peak.age).toBeLessThan(11);
    expect(curve[0].v).toBeLessThan(peak.v / 2); expect(now).toBeLessThan(peak.v * 0.95);
    expect(stretch, 'without gravity the patch would be far wider').toBeGreaterThan(now * 3);
  });

  it('never says matter is still spreading once it has begun to fall together', () => {
    let checked = 0;
    for (let g = 0; g < ours.seeds.peaks.length; g += 3) {
      const pick = pure.universeTracePick(ours, 'g' + g), found = pick && pure.universeTraceFacts(ours, pick); if (!found) continue;
      checked++;
      expect(found.now / found.peak.v < 0.99, 'galaxy ' + g).toBe(found.turned);
    }
    expect(checked).toBeGreaterThan(20);
  });

  it('shows an empty place spreading faster than space alone', () => {
    const { curve, turned, now, stretch } = facts.empty;
    expect(turned).toBe(false); expect(now).toBeGreaterThan(stretch);
    curve.forEach((p, i) => { if (i) expect(p.v, 'at ' + p.age).toBeGreaterThan(curve[i - 1].v); });
  });

  it('stretches unmoved matter exactly as space stretches, and starts from there', () => {
    const wide = (age) => pure.universeTraceWidth(ours, picks.knot, age, true), size = pure.universeScaleFactor;
    expect(wide(13.8) / wide(2)).toBeCloseTo(size(13.8) / size(2), 6);
    expect(pure.universeTraceWidth(ours, picks.knot, 0.01) / wide(0.01)).toBeCloseTo(1, 1);
  });

  it('follows the same matter into another universe', () => {
    const none = run(pure.universeRecipe(pure.universeMixFromKey('none-ours-ours'))), there = pure.universeTraceFacts(none, picks.knot);
    expect(there.pick).toBe(picks.knot); expect(there.turned, 'with no dark matter it never falls together').toBe(false);
    expect(Math.abs(there.now / there.stretch - 1), 'space alone moves it, give or take faint ripples').toBeLessThan(0.1);
    const other = pure.universeGravityStore(); other.keys = ours.keys; other.N = 64;
    expect(pure.universeTraceFacts(other, picks.knot), 'runs of different detail are never mixed').toBe(null);
  });

  it('accepts only real places from saved work', () => {
    ['home', 'knot', 'empty', 'g0', 'g899'].forEach((place) => expect(pure.universeTracePlace(place)).toBe(place));
    ['', 'g', 'g1234', 'g-1', 'G5', 'Home', null, 5, {}, ['knot'], '__proto__'].forEach((place) => expect(pure.universeTracePlace(place)).toBe(''));
    expect(pure.universeTracePick(ours, 'g999'), 'a galaxy that is not in this run').toBe(null);
    expect(pure.universeTracePick(pure.universeGravityStore(), 'knot'), 'nothing to follow before the run ends').toBe(null);
  });
});

describe('The scale bar', () => {
  it('uses a round length that fits, from the cosmic web down to Earth', () => {
    load();
    [[320e6, '50 million light-years'], [30e6, '5 million light-years'], [120000, '20,000 light-years']].forEach(([across, label]) => {
      const bar = pure.universeRuler(across, 650); expect(bar.label).toBe(label); expect(bar.px).toBeGreaterThan(45); expect(bar.px).toBeLessThanOrEqual(130);
    });
    expect(pure.universeRuler(20000 / 9.4607e12, 650).label).toMatch(/^[125],?0+ km$/);
    [0, -1, NaN, undefined].forEach((across) => expect(pure.universeRuler(across, 650).px).toBe(0));
  });
});

describe('The panel', () => {
  async function withPanel(data, check) {
    const { act } = React, said = []; let latest;
    vi.stubGlobal('Worker', class { constructor() { throw new Error('blocked'); } });
    const config = load(), host = document.createElement('div'); document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host); globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    function Harness() { const [toolData, setToolData] = React.useState({ universe: { tutorialDismissed: true, cosmicTime: 5, traceOpen: true, ...data } }); latest = toolData.universe; return config.render(makeCtx({ toolData, setToolData, announceToSR: (text) => said.push(text) })); }
    const press = (el) => act(async () => { el.click(); }), button = (name) => [...host.querySelectorAll('button')].find((b) => b.textContent === name);
    const until = async (test) => { const end = Date.now() + 40000; while (!test()) { if (Date.now() > end) throw new Error('waited too long for: ' + test); await act(async () => { await new Promise((r) => setTimeout(r, 40)); }); } };
    try { await act(async () => root.render(React.createElement(Harness))); await check({ host, said, press, button, until, data: () => latest }); }
    finally { await act(async () => root.unmount()); host.remove(); }
  }
  const pick = (host, name, value) => host.querySelector('input[name="universe-trace-' + name + '"][value="' + value + '"]');

  it('goes from place, to prediction, to where the matter came from', async () => {
    await withPanel({}, async ({ host, said, press, button, until, data }) => {
      await press(pick(host, 'guess', 'shrank')); await press(button('Follow this matter'));
      expect(data().cosmicTime).toBe(13.8); expect(pick(host, 'guess', 'both').disabled).toBe(true);
      expect(said).toContain('Following matter: The biggest knot.');
      await until(() => host.querySelector('.uni-lab-result'));
      const text = host.querySelector('.uni-lab-result').textContent;
      expect(text).toContain('gravity won and it began to fall together');
      expect(text).toContain('You predicted “It only shrank”. The run shows: it grew, then shrank.');
      expect(host.querySelectorAll('.uni-lab-maps canvas[aria-label]').length).toBe(3);
      expect(host.querySelector('.uni-trace-line').textContent).toMatch(/^Followed matter: \d+ million light-years wide$/);
      // A new choice asks for a new prediction before it shows anything.
      await press(pick(host, 'place', 'empty'));
      expect(data().traceGuess).toBe(''); expect(host.querySelector('.uni-lab-result')).toBe(null);
      await press(pick(host, 'guess', 'grew')); await press(button('Follow this matter'));
      expect(host.querySelector('.uni-lab-result').textContent).toContain('You predicted “It only grew”, and that is what happened.');
      await press(button('Stop following'));
      expect(host.querySelector('.uni-lab-result, .uni-trace-line')).toBe(null);
    });
  }, 240000);

  it('starts fresh after a reload, and survives damaged saved work', () => {
    load();
    const show = (data) => { const host = document.createElement('div'); host.innerHTML = renderTool('universe', { universe: { tutorialDismissed: true, cosmicTime: 13.8, traceOpen: true, ...data } }); return host; };
    const host = show({ tracePlace: 'empty', traceShown: 'empty', traceGuess: 'grew' });
    expect(host.querySelector('.uni-lab-result, .uni-trace-line')).toBe(null);
    expect(host.querySelector('.uni-lab-grow').disabled).toBe(false);
    [null, 7, 'x', [], {}, 'g99999'].forEach((value) => expect(show({ tracePlace: value, traceShown: value, traceGuess: value }).querySelectorAll('input[name="universe-trace-place"]').length, String(value)).toBe(3));
    expect(show({ traceOpen: false }).querySelector('#universe-trace-body')).toBe(null);
  }, 240000);
});
