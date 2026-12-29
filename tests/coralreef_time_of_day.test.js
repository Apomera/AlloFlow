import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// The dive's Time of day control: Day, Dusk and Night, who is out now, the dive light's
// night default, and the words for the new reef moments. Driven against a stub engine.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
const TOOL = process.env.CORALREEF_SOURCE || 'stem_lab/stem_tool_coralreef.js';
const SRC = readFileSync(TOOL, 'utf8');
const mounted = [];
let engines, X, withHour;

beforeEach(() => {
  resetStemLab();
  window.__RR_TEST_EXPORTS__ = {};
  window.THREE = { stub: true };
  window.Reef3DSpecies = { version: '1.0.0', create: () => ({}) };
  engines = []; withHour = true;
  window.Reef3DExplore = {
    version: '1.0.0', shifts: { day: ['parrotfish', 'blue_tang', 'clownfish', 'day_octopus'], night: ['whitetip_reef_shark', 'lionfish', 'not_a_species'] },
    mount: vi.fn((canvas, options) => {
      let state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
      const controller = {
        canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state,
        emit(patch) { state = { ...state, ...patch }; options.onState(state); },
        focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(),
        setView: vi.fn((view) => controller.emit({ view })), setPaused: vi.fn((paused) => controller.emit({ paused })),
        setLight: vi.fn((on) => { if (!!on !== state.light) controller.emit({ light: !!on }); })
      };
      if (withHour) controller.setTimeOfDay = vi.fn();
      engines.push(controller); options.onState(state); return controller;
    })
  };
  loadTool(TOOL, 'coralReef');
  X = window.__RR_TEST_EXPORTS__.coralReef;
});
afterEach(async () => {
  while (mounted.length) { const item = mounted.pop(); await act(async () => item.root.unmount()); item.host.remove(); }
  delete window.Reef3DExplore; delete window.Reef3DSpecies; delete window.THREE;
  vi.restoreAllMocks();
});

async function mountTool(seed = {}, extra = {}) {
  let data = { coralReef: { section: 'explore', ...seed } };
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host), cfg = window.StemLab._registry.coralReef, said = [];
  function Shell() {
    const [toolData, setToolData] = React.useState(data); data = toolData;
    return cfg.render({ React, toolData, setToolData, t: (key, fallback) => fallback || key, announceToSR: (m) => said.push(m), ...extra });
  }
  const item = { host, root, said, get data() { return data; } }; mounted.push(item);
  await act(async () => root.render(React.createElement(Shell)));
  return item;
}
async function click(node) { await act(async () => { node.click(); await Promise.resolve(); }); }
async function startDive(t) { await click([...t.host.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Start the dive')); return engines[0]; }
const panel = (t) => t.host.querySelector('[data-dive-hour-panel]');
const hour = (t, k) => t.host.querySelector('.cr-dive-controls [data-dive-hour="' + k + '"]');

describe('time of day control', () => {
  it('starts by day; choosing Night tells the dive, is saved, and is described in a live region', async () => {
    const t = await mountTool(), engine = await startDive(t);
    expect(engine.options.timeOfDay).toBe('day');
    expect(['day', 'dusk', 'night'].map((k) => hour(t, k).textContent.trim())).toEqual(['Day', 'Dusk', 'Night']);
    expect(hour(t, 'day').getAttribute('aria-pressed')).toBe('true');
    await click(hour(t, 'night'));
    expect(engine.setTimeOfDay).toHaveBeenLastCalledWith('night');
    expect(t.data.coralReef.diveTime).toBe('night');
    expect(hour(t, 'night').getAttribute('aria-pressed')).toBe('true'); expect(hour(t, 'day').getAttribute('aria-pressed')).toBe('false');
    expect(panel(t).querySelector('[role=status]').textContent).toMatch(/^Night\. Moonlight is dim/);
    expect(window.Reef3DExplore.mount, 'the dive is not started again').toHaveBeenCalledTimes(1);
  });

  it('turns the dive light on at night for a diver who has never chosen, and respects a saved choice', async () => {
    const t = await mountTool(), engine = await startDive(t);
    expect(engine.getState().light).toBe(false);
    await click(hour(t, 'night')); expect(engine.getState().light).toBe(true);
    await click(hour(t, 'day')); expect(engine.getState().light, 'and off again by day').toBe(false);
    expect(t.data.coralReef.diveLight, 'without saving a choice nobody made').toBeUndefined();
    await click(hour(t, 'night')); await click(t.host.querySelector('[data-dive-light]'));
    expect(engine.getState().light).toBe(false); expect(t.data.coralReef.diveLight).toBe(false);
    await click(hour(t, 'dusk')); await click(hour(t, 'night')); expect(engine.getState().light, 'switched off stays off').toBe(false);
  });

  it('starts a dive at the saved time, ignores a bad value, and is absent with an older engine', async () => {
    const t = await mountTool({ diveTime: 'dusk' }); expect((await startDive(t)).options.timeOfDay).toBe('dusk');
    engines = []; const bad = await mountTool({ diveTime: 'noon' }); expect((await startDive(bad)).options.timeOfDay).toBe('day');
    engines = []; withHour = false; const old = await mountTool({ diveTime: 'night' }); await startDive(old);
    expect(panel(old)).toBeNull();
  });

  it('lists who is out: names only for identified species, a count for the rest', async () => {
    const t = await mountTool({ speciesLog: { parrotfish: { at: 1 } } }); await startDive(t);
    const day = () => panel(t).querySelector('[data-dive-shift=day]').textContent, night = () => panel(t).querySelector('[data-dive-shift=night]').textContent;
    expect(day()).toContain('Day animals: out now'); expect(day()).toContain("Bleeker's parrotfish");
    expect(day()).toMatch(/not identified yet: \d/);
    expect(night()).toContain('less active now'); expect(night()).toContain('Kinds at this site: 2.');
    expect(panel(t).textContent).not.toMatch(/whitetip|lionfish/i);
    await click(hour(t, 'night'));
    expect(day()).toContain('resting now'); expect(night()).toContain('Night animals: out now');
  });

  it('the button on the view steps through the times', async () => {
    const t = await mountTool(); await startDive(t);
    const b = () => t.host.querySelector('[data-dive-ov=hour]');
    expect(b().getAttribute('aria-label')).toBe('Time of day: Day. Change to Dusk.');
    await click(b()); await click(b());
    expect(t.data.coralReef.diveTime).toBe('night'); expect(b().getAttribute('aria-label')).toBe('Time of day: Night. Change to Day.');
  });

  it.each(['light', 'dark', 'contrast'])('is axe-clean at night in the %s theme', async (theme) => {
    const t = await mountTool({ diveTime: 'night' }, { theme }); await startDive(t);
    const result = await runIsolatedAxe(t.host.innerHTML);
    expect(result.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).join(' | '))).toEqual([]);
  });

  it('the choice is kept with the saved reef work', () => {
    const lab = readFileSync('stem_lab/stem_lab_module.js', 'utf8'), list = lab.match(/_CORAL_REEF_SAVED = \[([^\]]*)\]/)[1];
    expect(list).toContain("'diveTime'");
  });
});

describe('the new reef moments', () => {
  const at = { distanceM: 4, bearingDeg: 10, riseM: 0.2, inView: true };
  const cases = [
    ['predator_strike', ['bluefin_trevally'], undefined, /a fast fish is speeding toward a cloud/],
    ['partner_hunt', ['leopard_coral_grouper', 'giant_moray'], 'call', /a fish is shaking its body in front of a large eel/],
    ['partner_hunt', ['leopard_coral_grouper', 'giant_moray'], 'point', /standing on its head over a crack/],
    ['farm_defence', ['dusky_farmerfish', 'parrotfish'], undefined, /a small fish is chasing a bigger fish away/],
    ['fish_asleep', ['parrotfish'], 'cocoon', /asleep inside a thin, clear cocoon/],
    ['fish_asleep', ['blue_tang'], undefined, /resting beside the coral until morning/],
    ['night_hunter', ['whitetip_reef_shark'], undefined, /searching the reef for food in the dark/],
    ['polyps_out', ['brain_coral'], undefined, /polyps are out/]
  ];
  it.each(cases)('%s says what is happening without naming an unidentified species', async (kind, ids, phase, words) => {
    const t = await mountTool(), engine = await startDive(t);
    await act(async () => engine.emit({ moments: [{ kind, speciesId: ids[0], uids: ids.map((_, i) => 'o' + i), speciesIds: ids, phase, ...at }] }));
    const card = t.host.querySelector('[data-reef-moment="' + kind + '"]');
    expect(card.textContent).toMatch(words);
    const TX = X.speciesText((k, f) => f);
    for (const id of ids) expect(card.textContent.toLowerCase()).not.toContain(TX[id].name.replace(/\s*\(.*/, '').toLowerCase());
    expect(card.textContent).not.toMatch(/\{[a-z]+\}|undefined|parrotfish/);
  });

  it('names the partners once both are in the log', async () => {
    const t = await mountTool({ speciesLog: { leopard_coral_grouper: { at: 1 }, giant_moray: { at: 1 } } }), engine = await startDive(t);
    await act(async () => engine.emit({ moments: [{ kind: 'partner_hunt', phase: 'call', speciesId: 'leopard_coral_grouper', uids: ['o1', 'o2'], speciesIds: ['leopard_coral_grouper', 'giant_moray'], ...at }] }));
    expect(t.host.querySelector('[data-reef-moment]').textContent).toMatch(/Leopard coral grouper.*Giant moray/i);
  });
});

it('every new string is registered in the English source with the same words, and has no long dashes', () => {
  const en = JSON.parse(readFileSync('i18n_src/en/stem/coralreef.json', 'utf8')).coralreef;
  let n = 0;
  for (const m of SRC.matchAll(/__alloT\('stem\.coralreef\.((?:ex_hour|ex_shift|ov_hour|rm_|ph_dark|ph_now_dark|ex_vision_natural_dark)[a-z_]*)', '((?:[^'\\]|\\.)*)'\)/g)) {
    n++; expect(en[m[1]], m[1]).toBe(m[2].replace(/\\'/g, "'")); expect(/[\u2013\u2014]/.test(m[2]), m[1]).toBe(false);
  }
  expect(n).toBeGreaterThan(80);
});
