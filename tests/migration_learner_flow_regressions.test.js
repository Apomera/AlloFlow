import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Faults that reviewers found by using the lab the way a learner does: changing
// their mind, putting a setting back, stopping half way, using only a keyboard.
const { act } = React;
const roots = new Set();
let tool, frames, clock, motion, painted, spots;
function mount(seed = {}, overrides = {}) {
  let state = { ...seed }, refresh, mark = '';
  const announce = vi.fn(), award = vi.fn();
  const ctx = makeCtx({ announceToSR: announce, awardXP: award, t: (key, fallback) => mark + (fallback ?? key),
    update: (_, key, value) => { state = { ...state, [key]: value }; refresh(n => n + 1); },
    updateMulti: (_, patch) => { state = { ...state, ...patch }; refresh(n => n + 1); }, ...overrides });
  const host = document.createElement('div'); document.body.append(host);
  const root = ReactDOMClient.createRoot(host); roots.add(root);
  function Lab() { refresh = React.useState(0)[1]; ctx.toolData = { migration: state }; return tool.render(ctx); }
  act(() => root.render(React.createElement(Lab)));
  const ui = {
    host, announce, award,
    get state() { return state; },
    one: selector => host.querySelector(selector),
    all: selector => [...host.querySelectorAll(selector)],
    text: selector => { const node = host.querySelector(selector); return node ? node.textContent : null; },
    // Real focus first, as a keyboard or a mouse press would give it.
    click(selector) { const node = host.querySelector(selector); expect(node, selector).not.toBeNull(); node.focus(); act(() => node.click()); return node; },
    slide(selector, value) {
      const node = host.querySelector(selector); expect(node, selector).not.toBeNull();
      const put = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), 'value').set;
      act(() => { put.call(node, String(value)); node.dispatchEvent(new Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); });
    },
    set(patch) { act(() => { state = { ...state, ...patch }; refresh(n => n + 1); }); },
    language(next) { act(() => { mark = next; refresh(n => n + 1); }); }
  };
  return ui;
}
function tick(count = 1, ms = 50) {
  for (let i = 0; i < count; i++) {
    const due = [...frames.values()]; frames.clear(); clock += ms;
    act(() => due.forEach(fn => fn(clock)));
  }
}
function stopMotion() { act(() => { motion.matches = true; motion.listeners.forEach(fn => fn({ matches: true })); }); }
const flight = (n, testVar, patch = {}) => ({ n, testVar, wingspan: 1.2, mass: 0.8, headwind: 0, vMode: 'V', distance: 4023, fat: 30, ratio: 2, state: '', ...patch });

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  frames = new Map(); clock = 1000; painted = []; spots = []; motion = { matches: false, listeners: new Set() };
  let frameId = 0;
  vi.stubGlobal('matchMedia', query => query.includes('prefers-reduced-motion')
    ? { get matches() { return motion.matches; }, media: query, addEventListener: (_, fn) => motion.listeners.add(fn), removeEventListener: (_, fn) => motion.listeners.delete(fn) }
    : { matches: false, media: query, addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal('requestAnimationFrame', fn => { frames.set(++frameId, fn); return frameId; });
  vi.stubGlobal('cancelAnimationFrame', id => { frames.delete(id); });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(620);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(380);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function() {
    if (!this._flowContext) this._flowContext = new Proxy({ canvas: this,
      fillText: (text, x, y) => { painted.push(String(text)); spots.push({ text: String(text), x, y }); }, measureText: text => ({ width: String(text).length * 6 }),
      createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} })
    }, { get: (target, key) => key in target ? target[key] : () => {}, set: (target, key, value) => { target[key] = value; return true; } });
    return this._flowContext;
  });
  resetStemLab(); tool = loadTool('stem_lab/stem_tool_migration.js', 'migration');
});
afterEach(async () => {
  await act(async () => { roots.forEach(root => root.unmount()); roots.clear(); });
  document.body.innerHTML = ''; delete window.ALLOFLOW_MANAGED_AI_POLICY; delete window.__alloSoundMuted;
  vi.restoreAllMocks(); vi.unstubAllGlobals();
});

describe('Energy Budget fair tests', () => {
  const wind = '[data-energy-control="headwind"] input', fat = '[data-energy-control="fat"] input', fly = '[data-energy-fly]';

  it('offers to put a second change back, and then counts the next flight as fair', () => {
    const ui = mount({ tab: 'inquiry' });
    ui.click(fly);
    ui.slide(wind, -5); ui.slide(fat, 50); ui.click(fly);
    expect(ui.one('[data-energy-compare]')).toBeNull();
    expect(ui.text('[data-energy-mixed]')).toContain('flight 2');
    expect(ui.text('[data-energy-mixed]')).toContain('Stored fat, 30% of its body');
    ui.click('[data-energy-back]');
    expect(ui.state.inquiry).toMatchObject({ fat: 30, headwind: 5 });
    expect(ui.one('[data-energy-back]')).toBeNull(); expect(document.activeElement).toBe(ui.one(fly));
    ui.click(fly);
    expect(ui.one('[data-energy-compare]').getAttribute('data-energy-compare')).toBe('1-3');
    expect(ui.one('[data-energy-mixed]')).toBeNull(); expect(ui.one('[data-energy-skipped]').getAttribute('data-energy-skipped')).toBe('1');
    expect(ui.all('.mg-fuel-trend [data-mixed]')).toHaveLength(1);
    expect(ui.text('[data-energy-runs] tbody tr:last-child')).toContain('compared with flight 1');
  });

  it('starts a new test with a first flight of its own', () => {
    const ui = mount({ tab: 'inquiry' });
    ui.click(fly); expect(ui.text(fly)).toBe('Watch it again');
    ui.click('[data-energy-var="distance"]');
    expect(ui.text(fly)).toBe('Fly the trip');
    ui.click(fly);
    expect(ui.state.inquiry.trials.map(row => [row.n, row.testVar])).toEqual([[1, 'headwind'], [2, 'distance']]);
  });

  it('works out "times as much" from the flights, not from rounded numbers', () => {
    const ui = mount({ tab: 'inquiry', inquiry: { testVar: 'distance', trials: [flight(1, 'distance', { distance: 161, ratio: 66.7 }), flight(2, 'distance', { distance: 805, ratio: 14.3 })] } });
    expect(ui.text('[data-energy-compare]')).toContain('4.7 times as much');
    ui.set({ inquiry: { testVar: 'distance', trials: [flight(1, 'distance', { distance: 161, ratio: 5 }), flight(2, 'distance', { distance: 805, ratio: 0 })] } });
    expect(ui.host.textContent).not.toMatch(/Infinity|NaN/);
  });

  it('removes only flights of the test in view and keeps the keyboard focus', () => {
    const ui = mount({ tab: 'inquiry', inquiry: { testVar: 'headwind', trials: [flight(1, 'headwind'), flight(2, 'headwind', { headwind: 5 }), flight(3, 'fat', { fat: 40 })] } });
    ui.click('[data-energy-undo]');
    expect(ui.state.inquiry.trials.map(row => row.n)).toEqual([1, 3]);
    ui.click('[data-energy-clear]');
    expect(ui.state.inquiry.trials.map(row => row.n)).toEqual([3]);
    expect(document.activeElement).toBe(ui.one(fly));
  });
});

describe('Energy Budget words and files', () => {
  it('does not call a real difference almost the same', () => {
    const rows = [flight(1, 'fat', { fat: 35, ratio: 1.389 }), flight(2, 'fat', { fat: 40, ratio: 1.587 })];
    const ui = mount({ tab: 'inquiry', inquiry: { testVar: 'fat', trials: rows } });
    expect(ui.text('[data-energy-compare]')).toContain('% less'); expect(ui.text('[data-energy-compare]')).not.toContain('almost the same');
  });

  it('downloads the names and miles a learner saw on screen', async () => {
    const files = [], make = URL.createObjectURL, drop = URL.revokeObjectURL;
    URL.createObjectURL = blob => { files.push(blob); return 'blob:x'; }; URL.revokeObjectURL = () => {};
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      const ui = mount({ tab: 'inquiry', inquiry: { testVar: 'headwind', trials: [flight(1, 'headwind', { vMode: 'echelon', distance: 4023 })] } });
      act(() => ui.all('button').find(node => node.textContent === 'Download trials (CSV)').click());
      const text = await new Promise(done => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.readAsText(files[0]); });
      const [head, row] = text.split('\r\n').map(line => line.split(','));
      const cell = name => row[head.findIndex(one => one.includes(name))];
      expect(cell('Variable tested')).toBe('Wind'); expect(cell('Formation')).toBe('Slanted line');
      expect(cell('Distance in miles')).toBe('2500'); expect(cell('(km)')).toBe('4023');
    } finally { URL.createObjectURL = make; URL.revokeObjectURL = drop; }
  });
});

describe('Less motion', () => {
  it('follows the switch in the app as well as the one on the device', () => {
    const calm = mount({ tab: 'wind', windObjects: [{ type: 'mountain', x: 300, y: 300 }], windWidth: 620 }, { reduceMotion: true });
    calm.click('[data-wind-send]'); expect(calm.state.windRuns).toHaveLength(1);
    const lively = mount({ tab: 'wind', windObjects: [{ type: 'mountain', x: 300, y: 300 }], windWidth: 620 }, { reduceMotion: false });
    lively.click('[data-wind-send]'); expect(lively.state.windRuns ?? []).toHaveLength(0);
  });
});

describe('Pictures that are stopped half way', () => {
  const hill = { tab: 'wind', windObjects: [{ type: 'mountain', x: 300, y: 300 }], windWidth: 620 };

  it('ends a hawk flight when everything is cleared under it', () => {
    const ui = mount(hill); tick(2); ui.click('[data-wind-send]'); tick(4);
    expect(ui.text('[data-wind-story]')).toContain('Watch its path');
    ui.click('[data-wind-clear]'); tick(2);
    expect(ui.text('[data-wind-story]')).not.toContain('Watch its path');
    expect(ui.state.windRuns ?? []).toHaveLength(0);
    ui.click('[data-wind-send]'); tick(400);
    expect(ui.state.windRuns).toHaveLength(1);
  });

  it('says so when a change to the wind stops a flight', () => {
    const ui = mount(hill); tick(2); ui.click('[data-wind-send]'); tick(4);
    ui.click('[data-wind-from="right"]'); tick(2);
    expect(ui.text('[data-wind-story]')).toBe('Something changed, so this flight stopped. Send the hawk again.');
    expect(ui.announce.mock.calls.at(-1)[0]).toContain('Send the hawk again.'); expect(ui.state.windRuns ?? []).toHaveLength(0);
    ui.click('[data-wind-send]'); expect(ui.text('[data-wind-story]')).toContain('Watch its path');
  });

  it('keeps placed land where it was when the page changes width on another tab', () => {
    const ui = mount({ tab: 'wind' }), wide = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get');
    wide.mockReturnValue(800); tick(2);
    ui.click('[data-wind-kind="mountain"]');
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 800, height: 380, right: 800, bottom: 380 });
    act(() => ui.one('[data-wind-placement-canvas]').dispatchEvent(new MouseEvent('click', { clientX: 640, clientY: 200, bubbles: true })));
    expect(ui.state.windObjects[0].x).toBe(640);
    ui.set({ tab: 'why' }); wide.mockReturnValue(400); ui.set({ tab: 'wind' }); tick(2);
    ui.click('[data-wind-kind="lake"]');
    act(() => ui.one('[data-wind-placement-canvas]').dispatchEvent(new MouseEvent('click', { clientX: 80, clientY: 200, bubbles: true })));
    expect(ui.state.windObjects.map(row => Math.round(row.x / 4))).toEqual([80, 10]);
  });

  it('gives the result at once when motion is switched off in mid-flight', () => {
    const ui = mount(hill); tick(2); ui.click('[data-wind-send]'); tick(4);
    stopMotion(); tick(2);
    expect(ui.state.windRuns).toHaveLength(1); expect(ui.text('[data-wind-story]')).not.toContain('Watch its path');
  });

  it('keeps focus on the button a learner picks after the reminder to pick one', () => {
    const ui = mount({ tab: 'wind' }); tick(2);
    act(() => ui.one('[data-wind-placement-canvas]').dispatchEvent(new MouseEvent('click', { clientX: 200, clientY: 200, bubbles: true })));
    expect(ui.one('.mg-wind-kinds').getAttribute('data-nudge')).toBe('a');
    const button = ui.click('[data-wind-kind="mountain"]');
    expect(button.isConnected).toBe(true); expect(document.activeElement).toBe(button);
    expect(ui.one('.mg-wind-kinds').hasAttribute('data-nudge')).toBe(false);
  });

  it('finishes a flock trip when motion is switched off, and when the trip is paused', () => {
    const ui = mount({ tab: 'vformation' }); tick(2);
    ui.click('[data-formation-trip]'); tick(4); expect(ui.state.vTrips ?? []).toHaveLength(0);
    ui.click('[data-formation-pause]');
    expect(ui.text('[data-formation-story]')).toContain('paused'); expect(ui.one('[data-formation-trip]').getAttribute('aria-disabled')).toBe('false');
    ui.click('[data-formation-trip]'); expect(ui.state.vTrips).toHaveLength(1);
    ui.click('[data-formation-pause]'); ui.click('[data-formation-trip]'); tick(4); expect(ui.state.vTrips).toHaveLength(1);
    stopMotion(); tick(2); expect(ui.state.vTrips).toHaveLength(2);
    expect(ui.state.vTrips[1].miles).toBe(ui.state.vTrips[0].miles);
  });
});

describe('Flying in a V', () => {
  it('calls the bird in front the leader, whichever bird that is', () => {
    const ui = mount({ tab: 'vformation' }); tick(2);
    ui.slide('[data-formation-bird-select]', 4); ui.slide('[data-formation-axis="x"]', 100);
    expect(ui.text('[data-formation-status]')).toContain('Leader'); expect(ui.text('[data-formation-status]')).toContain('Bird 5');
    ui.slide('[data-formation-bird-select]', 0);
    expect(ui.text('[data-formation-status]')).not.toContain('Leader');
  });

  it('says a bird was in front the whole way only when that bird alone wore out first', () => {
    motion.matches = true;
    const ui = mount({ tab: 'vformation' }); tick(2);
    ui.click('[data-formation-place="side"]'); ui.click('[data-formation-trip]');
    const trip = ui.state.vTrips.at(-1);
    expect(trip.lift).toBeLessThan(trip.all); expect(trip.led).toBe(false);
    expect(ui.text('[data-formation-story]')).not.toContain('in front the whole way');
    ui.click('[aria-label="Auto-form V formation"]'); ui.click('[data-formation-trip]');
    expect(ui.state.vTrips.at(-1)).toMatchObject({ first: 1, led: true, worn: 1 });
    expect(ui.text('[data-formation-story]')).toContain('Bird 1 wore out first');
  });

  it('keeps the extra facts open when one fact is closed again', () => {
    const ui = mount({ tab: 'vformation' }), fold = ui.one('[data-formation-more]'), trigger = '[data-formation-more] .migration-disclosure-trigger';
    act(() => { fold.open = true; });
    ui.click(trigger); expect(ui.state.expandedFact).toBe(0);
    const button = ui.click(trigger);
    expect(ui.state.expandedFact).toBeNull(); expect(ui.one('[data-formation-more]').open).toBe(true); expect(document.activeElement).toBe(button);
  });
});

describe('Plans and tests that stay what the learner chose', () => {
  it('keeps the plan that was played when the prediction changes afterwards', () => {
    const ui = mount({ tab: 'why' });
    ui.click('[data-poe-option="0"]'); const plan = ui.one('[data-why-lab]').getAttribute('data-why-lab');
    const skip = ui.click('[data-why-skip]');
    expect(skip.disabled).toBe(false); expect(skip.getAttribute('aria-disabled')).toBe('true'); expect(document.activeElement).toBe(skip);
    ui.click('[data-poe-option="2"]');
    expect(ui.one('[data-why-lab]').getAttribute('data-why-lab')).toBe(plan); expect(ui.state.whyRuns).toEqual({ [plan]: true });
  });

  it('ignores damaged results of the year', () => {
    const ui = mount({ tab: 'why', whyRuns: { north: 'x', south: 5, move: true, other: true } });
    expect(ui.host.textContent).not.toMatch(/NaN|undefined/);
    expect(ui.all('[data-why-result] [data-empty]')).toHaveLength(2);
  });

  it('sets a compass test beside any earlier test of the same bird', () => {
    const row = (n, patch) => ({ n, bird: 'one', season: 'fall', stars: 'real', field: 'normal', ...patch });
    const ui = mount({ tab: 'navigate', cage: { bird: 'one', season: 'fall', stars: 'real', field: 'turned', trials: [row(1), row(2, { stars: 'hidden' })] } });
    ui.click('[data-cage-run]');
    expect(ui.one('[data-cage-lab]').textContent).toContain('Fair test: compared with test 1, only one thing is different: the magnetic field.');
    ui.click('[data-cage-set="season:spring"]'); ui.click('[data-cage-set="stars:hidden"]'); ui.click('[data-cage-run]');
    expect(ui.one('[data-cage-lab]').textContent).toContain('You changed 2 things at once.');
  });
});

describe('Routes and wings', () => {
  it('blames both dried-up stops when both were passed on one tank', () => {
    motion.matches = true;
    const ui = mount({ tab: 'routes', selectedSpecies: 'snow_goose', routeDry: { snow_goose: [1, 2] } }); tick(2);
    ui.click('[data-route-fly]');
    const names = ui.all('.mg-ladder li').map(node => node.textContent), story = ui.text('[data-route-story]');
    expect(names).toHaveLength(4); expect(story).toMatch(/There was no food at these two stops: .+ and .+\. So the/);
    expect(story).toContain('727 + 923 + 1,082 = 2,732 miles');
    ui.set({ routeDry: { snow_goose: [2] } }); ui.click('[data-route-fly]');
    expect(ui.text('[data-route-story]')).toContain('There was no food at this stop:');
  });

  it('keeps the first dot on the lift graph, and gives a hummingbird no hidden tilt', () => {
    const ui = mount({ tab: 'aero' }); tick(2);
    ui.slide('[data-wing-tilt]', 1); ui.slide('[data-wing-tilt]', 2);
    expect(ui.state.aeroTried[ui.state.selectedWing]).toEqual([0, 1, 2]);
    ui.set({ selectedWing: 'hovering' }); tick(2); const tilt = ui.state.aoa;
    act(() => ui.one('[data-wing-canvas]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })));
    expect(ui.state.aoa).toBe(tilt);
  });

  it('moves along the path in the reading direction of the page', () => {
    const ui = mount({ tab: 'world' }), key = name => act(() => ui.one('[role="tab"][aria-selected="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })));
    key('ArrowRight'); expect(ui.state.tab).toBe('routes'); key('ArrowLeft'); expect(ui.state.tab).toBe('world');
    const real = window.getComputedStyle.bind(window);
    vi.stubGlobal('getComputedStyle', node => new Proxy(real(node), { get: (style, name) => name === 'direction' ? 'rtl' : typeof style[name] === 'function' ? style[name].bind(style) : style[name] }));
    key('ArrowLeft'); expect(ui.state.tab).toBe('routes'); key('ArrowRight'); expect(ui.state.tab).toBe('world');
  });
});

describe('Lead the flock', () => {
  it('says two geese were lost when a late rest gives no energy', () => {
    const ui = mount({ tab: 'journey', challengeActive: true, challengeStep: 20, challengeEnergy: 100, challengeDistRemaining: 900, challengeFlockSize: 40, challengeWeather: 'Clear', challengeNextWeather: 'Clear', challengeLoading: true });
    ui.click('[data-journey-offline]'); ui.click('[data-journey-choice="2"]');
    expect(ui.state.challengeFlockSize).toBe(38); expect(ui.text('[data-journey-result]')).toContain('Two geese did not survive.');
  });
  it('describes the scene in clean sentences and survives a damaged choice', () => {
    const ui = mount({ tab: 'journey', challengeActive: true, challengeWeather: 'Overcast', challengeChoices: { scenario: 'A grey day.', choices: [{ energy_cost: -5, distance_gain: 100 }] } });
    expect(ui.one('.mg-fly-sky').getAttribute('aria-label')).not.toMatch(/\.\s*\./);
    const choice = ui.one('[data-journey-choice="0"]');
    expect(choice.getAttribute('aria-label')).toBe('Choice 1'); expect(choice.textContent).not.toContain('undefined');
  });

  it('keeps the table of earlier trips in view while the next plan is made', () => {
    const trips = [{ n: 1, won: true, birds: 42, days: 14, energy: 20, rests: 5, miles: 3000, set: 1 }];
    const ui = mount({ tab: 'journey', challengeActive: true, challengeLog: [], challengeTrips: trips, challengeChoices: { scenario: 'Go?', choices: [{ label: 'Fly', energy_cost: -5, distance_gain: 100 }] } });
    expect(ui.one('[data-journey-trips]').getAttribute('data-journey-trips')).toBe('1');
    expect(ui.text('.mg-fly-report')).not.toContain('Trip log');
  });
});

describe('Flying with too little energy', () => {
  const game = (patch = {}) => ({ tab: 'journey', challengeActive: true, challengeStep: 3, challengeEnergy: 10, challengeDistRemaining: 1000, challengeFlockSize: 40, challengeWeather: 'Clear', challengeNextWeather: 'Clear',
    challengeChoices: { scenario: 'Go?', choices: [{ label: 'Fly on', result: 'A good day.', energy_cost: -40, distance_gain: 400 }, { label: 'Fly a little', result: 'A short day.', energy_cost: -5, distance_gain: 50 }] }, ...patch });

  it('says before the choice that the energy is not enough, and then flies only the miles it pays for', () => {
    const ui = mount(game());
    expect(ui.one('[data-journey-short]').getAttribute('data-journey-short')).toBe('100');
    expect(ui.all('[data-journey-short]')).toHaveLength(1);
    const choice = ui.one('[data-journey-choice="0"]'), told = choice.getAttribute('aria-describedby').split(' ').map(id => document.getElementById(id));
    expect(told.every(Boolean)).toBe(true); expect(told).toContain(ui.one('[data-journey-short]'));
    ui.click('[data-journey-choice="0"]');
    expect(ui.state).toMatchObject({ challengeEnergy: 0, challengeDistRemaining: 900 });
    expect(ui.state.challengeLog.at(-1)).toMatchObject({ miles: 100, spent: 10 });
    expect(ui.text('[data-journey-result]')).toContain('had to come down early');
    expect(ui.one('.mg-fly-sky').getAttribute('aria-label')).toContain('Geese on the ground: 40.');
    expect(ui.one('.mg-flock-down')).not.toBeNull();
  });

  it('counts a flock that gets home on its very last energy as home', () => {
    const ui = mount(game({ challengeDistRemaining: 90 })); ui.click('[data-journey-choice="0"]');
    expect(ui.state.challengeDistRemaining).toBe(0); expect(ui.text('[data-journey-result]')).not.toContain('come down early');
  });

  it('takes a double click as one choice', () => {
    const ui = mount(game({ challengeEnergy: 90 })), press = detail => act(() => ui.one('[data-journey-choice="1"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })));
    press(2); expect(ui.state.challengeStep).toBe(3);
    press(1); expect(ui.state.challengeStep).toBe(4);
  });

  it('lets a keyboard user scroll the tables of the trip', () => {
    const ui = mount(game({ challengeLog: [{ step: 1, scenario: 'Go?', choice: 'Fly', result: 'Good.', weather: 'Clear', miles: 50, spent: 5 }] }));
    const boxes = ui.all('.mg-fly-logbox'); expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) { expect(box.tabIndex).toBe(0); expect(box.getAttribute('role')).toBe('group'); expect(box.getAttribute('aria-label')).toBeTruthy(); }
  });
});

describe('What the hawk met', () => {
  const send = (objects, patch = {}) => { const ui = mount({ tab: 'wind', windObjects: objects, windWidth: 620, windSpeed: 15, ...patch }); tick(2); ui.click('[data-wind-send]'); tick(600); return ui; };
  const thing = (type, share) => ({ type, x: 620 * share, y: type === 'lake' || type === 'forest' ? 345 : type === 'building' ? 260 : 120 });

  it('gives advice that fits what stopped the flight', () => {
    expect(send([thing('mountain', 0.02)]).text('[data-wind-story]')).toContain('It reached the mountain before it was high enough.');
    expect(send([thing('mountain', 0.5)], { windSpeed: 5 }).text('[data-wind-story]')).toContain('The wind was too weak to push the hawk up the slope.');
    expect(send([thing('thermal', 0.95)], { windSpeed: 10 }).text('[data-wind-story]')).toContain('It landed before it reached the thermal.');
    expect(send([thing('forest', 0.5)]).text('[data-wind-story]')).toContain('Trees slow the wind');
    expect(send([thing('lake', 0.5)]).text('[data-wind-story]')).toContain('cool air sinks');
    expect(send([thing('building', 0.5)]).text('[data-wind-story]')).toContain('only in a small spot');
  });

  it('puts a lake on the ground, and asks for a height for a mountain', () => {
    for (const [kind, y] of [['lake', 345], ['forest', 345], ['building', 260]]) {
      const ui = mount({ tab: 'wind', windObjects: [], windWidth: 620 }); tick(2); ui.click('[data-wind-kind="' + kind + '"]');
      act(() => ui.one('canvas').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 300, clientY: 365 })));
      expect(ui.state.windObjects).toHaveLength(1); expect(ui.state.windObjects[0]).toMatchObject({ type: kind, y });
    }
    const ui = mount({ tab: 'wind', windObjects: [], windWidth: 620 }); tick(2); ui.click('[data-wind-kind="mountain"]');
    act(() => ui.one('canvas').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 300, clientY: 365 })));
    expect(ui.state.windObjects ?? []).toHaveLength(0); expect(ui.host.textContent).toContain('Tap the sky, where its top should be.');
  });
});

describe('Pictures that agree with their words', () => {
  it('writes "Out of fuel" where it hides no name on the map', () => {
    motion.matches = true; let signs = 0;
    for (const [species, dry] of [['snow_goose', [1, 2]], ['snow_goose', [2]], ['sandhill_crane', [1]], ['sandhill_crane', [1, 2]], ['ruby_hummingbird', [1]], ['ruby_hummingbird', [2]], ['ruby_hummingbird', [1, 2]]]) {
      const ui = mount({ tab: 'routes', selectedSpecies: species, routeDry: { [species]: dry } }); tick(2); spots = [];
      ui.click('[data-route-fly]'); tick(3);
      const sign = spots.filter(one => one.text === 'Out of fuel').at(-1);
      if (!sign) continue;
      signs++;
      const names = spots.slice(spots.findLastIndex(one => one.text === 'Out of fuel') - 12).filter(one => one.text !== 'Out of fuel' && !/miles$/.test(one.text));
      const ladder = ui.all('.mg-ladder li').map(node => node.textContent);
      for (const name of names.filter(one => ladder.some(row => row.includes(one.text)))) {
        const apart = Math.abs(name.y - sign.y) > 14 || Math.abs(name.x - sign.x) > 40;
        expect(apart, species + ': ' + name.text).toBe(true);
      }
    }
    expect(signs).toBeGreaterThan(2);
  });

  it('names the colors of the speed arrows in the style sheet', () => {
    mount({ tab: 'flight3d', flightShowSpeedVectors: true });
    const css = document.getElementById('migration-workspace-css').textContent;
    for (const kind of ['air', 'wind', 'ground']) expect(css).toMatch(new RegExp('\\.migration-key-speed-' + kind + '\\{[^}]*background'));
  });

  it('names an earlier flight only where its line can be told apart', () => {
    const rows = (second) => ({ tab: 'inquiry', inquiry: { testVar: 'fat', wingspan: 1.2, mass: 0.8, headwind: 0, vMode: 'V', distance: 4023, fat: second.fat, trials: [flight(1, 'fat', { ratio: 2.8 }), flight(2, 'fat', second)] } });
    motion.matches = true;
    expect(mount(rows({ fat: 40, ratio: 2.8 })).one('.mg-fuel-tag')).toBeNull();
    const ui = mount(rows({ fat: 40, ratio: 3.9 }));
    expect(ui.text('.mg-fuel-tag')).toBe('Flight 1'); expect(ui.one('.mg-fuel-tag').getAttribute('data-side')).toBe('under');
    expect(mount(rows({ fat: 20, ratio: 1.8 })).one('.mg-fuel-tag').getAttribute('data-side')).toBe('over');
  });

  it('names the two halves of the world map as the counts below do', () => {
    const ui = mount({ tab: 'world' }), zones = ui.all('[data-map-zone]');
    expect(zones.map(node => node.textContent)).toEqual(['In the north', 'In the south']);
    for (const zone of zones) expect(ui.host.textContent.split(zone.textContent).length).toBeGreaterThan(2);
    expect(parseFloat(zones[0].style.top)).toBeLessThan(parseFloat(zones[1].style.top));
  });

  it('shows the map again after a pick by mouse or finger, and leaves a keyboard user in place', () => {
    const ui = mount({ tab: 'world' }), map = ui.one('.mg-map'), shown = map.scrollIntoView = vi.fn();
    map.getBoundingClientRect = () => ({ top: -700, bottom: -200, left: 0, right: 600, width: 600, height: 500 });
    const press = (id, detail) => act(() => ui.one('[data-world-animal="' + id + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })));
    const [first, second] = ui.all('[data-world-animal]').map(node => node.getAttribute('data-world-animal'));
    press(first, 0); expect(ui.state.worldMigrant).toBe(first); expect(shown).not.toHaveBeenCalled();
    press(second, 1); expect(ui.state.worldMigrant).toBe(second); expect(shown).toHaveBeenCalledTimes(1);
    press(second, 1); expect(ui.state.worldMigrant).toBeNull(); expect(shown).toHaveBeenCalledTimes(1);
  });
});

describe('The way from the question to the test and back', () => {
  const card = { tab: 'vformation', poe: { vformation: { pick: 0, first: 0 } } };

  it('shows the steps beside the test only between the prediction and the explanation', () => {
    const ui = mount({ tab: 'vformation' });
    expect(ui.one('[data-station-task]')).toBeNull(); expect(ui.one('[data-station-test]')).toBeNull(); expect(ui.one('[data-station-onward]')).toBeNull();
    ui.click('[data-poe-option="0"]');
    expect(ui.text('[data-station-task] p')).toBe('Try it ' + ui.text('[data-step="try"] > .mg-poe-text'));
    // A bar inside the test area cannot cover the question card.
    expect(ui.one('[data-station-task]').closest('[data-station-lab]')).not.toBeNull();
    expect(ui.one('[data-station-lab]').contains(ui.one('[data-station-see]'))).toBe(false);
    ui.click('[data-poe-see="2"]');
    expect(ui.one('[data-station-task]')).toBeNull(); expect(ui.one('[data-station-test]')).toBeNull();
    expect(ui.text('[data-station-onward]')).toContain('How do animals find the way?');
    ui.click('[data-station-onward]'); expect(ui.state.tab).toBe('navigate');
  });

  it('puts the hint for a wrong answer beside the test', () => {
    const ui = mount({ tab: 'vformation', poe: { vformation: { pick: 0, first: 0, saw: 0 } } });
    expect(ui.text('[data-station-task] p')).toBe('Try again ' + ui.text('.mg-poe-reply'));
  });

  it('takes the keyboard along on the way down and on the way back', () => {
    const ui = mount(card);
    ui.click('[data-station-test]'); expect(document.activeElement).toBe(ui.one('[data-station-lab]'));
    ui.click('[data-station-answer]'); expect(document.activeElement).toBe(ui.one('[data-poe-see="0"]'));
    ui.click('[data-station-steps]'); expect(ui.one('[data-station-steps]').getAttribute('aria-expanded')).toBe('true');
    expect(ui.one('[data-station-task]').getAttribute('data-steps')).toBe('shown');
  });

  it('keeps the pictures alive when the bar comes and goes', () => {
    const ui = mount({ tab: 'vformation' }), canvas = ui.one('canvas');
    ui.click('[data-poe-option="1"]'); expect(ui.one('canvas')).toBe(canvas);
    ui.click('[data-poe-see="2"]'); expect(ui.one('canvas')).toBe(canvas);
  });

  it('leads from the last question to the first one that is still open', () => {
    const ui = mount({ tab: 'journey', poe: { journey: { pick: 1, first: 1, saw: 0, seen: true, open: true } } });
    expect(ui.one('[data-poe-reveal]')).not.toBeNull(); expect(ui.one('[data-station-onward]').getAttribute('data-station-onward')).toBe('why');
  });
});

describe('On a small screen', () => {
  const away = node => { node.getBoundingClientRect = () => ({ top: -900, bottom: -500, left: 0, right: 340, width: 340, height: 400 }); return node.scrollIntoView = vi.fn(); };
  const press = (node, detail) => act(() => node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })));

  it.each([
    ['routes', '[data-route-fly]', '[data-routes-canvas]', { selectedSpecies: 'sandhill_crane' }],
    ['vformation', '[data-formation-place="side"]', '[data-formation-canvas]'],
    ['vformation', '[data-formation-trip]', '[data-formation-canvas]'],
    ['navigate', '[data-cage-run]', '.mg-cage-stage'],
    ['navigate', '[data-sky-play]', '[data-sky-canvas]'],
    ['why', '[data-why-play]', '.mg-why-scene'],
    ['why', '[data-why-early="2"]', '.mg-why-scene'],
    ['aero', '[data-wing-card="speed"]', '[data-wing-canvas]'],
    ['wind', '[data-wind-send]', '[data-wind-placement-canvas]'],
    ['inquiry', '[data-energy-fly]', '[data-energy-picture]']
  ])('%s: %s brings its picture into view after a press by hand', (tab, button, picture, seed = {}) => {
    const touch = mount({ tab, ...seed }), shown = away(touch.one(picture)); press(touch.one(button), 1);
    expect(shown).toHaveBeenCalledTimes(1);
    const keys = mount({ tab, ...seed }), still = away(keys.one(picture)); press(keys.one(button), 0);
    expect(still).not.toHaveBeenCalled();
  });

  it('leaves the page alone when the picture is already in view', () => {
    const ui = mount({ tab: 'inquiry' }), picture = ui.one('[data-energy-picture]'), shown = picture.scrollIntoView = vi.fn();
    picture.getBoundingClientRect = () => ({ top: 60, bottom: 460, left: 0, right: 340, width: 340, height: 400 });
    press(ui.one('[data-energy-fly]'), 1); expect(shown).not.toHaveBeenCalled();
  });

  it('numbers the famous rest stops when the map has no room for their names', () => {
    let wide = 340; HTMLElement.prototype.__lookupGetter__('clientWidth').mockImplementation(() => wide);
    const small = mount({ tab: 'routes' }); tick(3);
    expect(small.one('.mg-routes').getAttribute('data-tight')).toBe('true');
    for (const n of ['1', '2', '3', '4', '5', '6']) expect(painted).toContain(n);
    expect(painted.join('|')).not.toContain('Great Salt Lake');
    const names = small.all('[data-route-famous] strong').map(node => node.textContent);
    expect(names.map(name => name[0])).toEqual(['1', '2', '3', '4', '5', '6']);
    // The names of the four flyways never lie on each other or on a number.
    const box = name => { const at = spots.filter(spot => spot.text === name).pop(), half = name.length * 3 + 9; return [at.x - half, at.y - 13, at.x + half, at.y + 13]; };
    const boxes = ['Atlantic', 'Mississippi', 'Central', 'Pacific'].map(box);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => expect(a[2] > b[0] && a[0] < b[2] && a[3] > b[1] && a[1] < b[3]).toBe(false)));
    // A tablet's map is still too small for the names: they start at 740 px.
    wide = 739; expect(mount({ tab: 'routes' }).one('.mg-routes').getAttribute('data-tight')).toBe('true');
    painted.length = 0; wide = 740; const large = mount({ tab: 'routes' }); tick(3);
    expect(large.one('.mg-routes').getAttribute('data-tight')).toBe('false'); expect(painted.join('|')).toContain('Great Salt Lake');
  });
});

describe('Words that fit what is on screen', () => {
  it('keeps the goose of the wind question when a crane was picked on the route map', () => {
    // Question 3 tells learners to pick the crane. Question 4 asks about a goose at 40 mph.
    const ui = mount({ tab: 'flight3d', selectedSpecies: 'sandhill_crane', flightWind: 8 });
    const speed = () => ui.host.querySelector('[data-flight-speed]').getAttribute('data-flight-speed');
    expect(speed()).toBe('58'); expect(ui.host.textContent).toContain('With the Canada Goose, slide the wind');
    // An animal picked on this page itself does fly here.
    ui.set({ flightSpecies: 'sandhill_crane' }); expect(speed()).not.toBe('58');
  });

  it('asks for a new prediction when the hawk test was changed after the flight', () => {
    const ui = mount({ tab: 'wind', windObjects: [], windWidth: 620, windSpeed: 15 }), story = () => ui.text('[data-wind-story]');
    tick(2); ui.click('[data-wind-send]'); tick(600);
    expect(story()).toContain('sank a little all the way');
    ui.slide('[data-wind-speed]', 25); expect(story()).toBe('You changed the test. What will the hawk do now? Send it and see.');
    ui.slide('[data-wind-speed]', 15); expect(story()).toContain('sank a little all the way');
    ui.click('[data-wind-from="right"]'); expect(story()).toContain('You changed the test.');
  });

  it('asks a learner to choose something first when a key is pressed on the empty picture', () => {
    const ui = mount({ tab: 'wind', windObjects: [], windWidth: 620 }), canvas = ui.one('canvas'); tick(2);
    const key = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }); act(() => canvas.dispatchEvent(key));
    expect(ui.text('[data-wind-placement-status]')).toBe('Choose something to add first, such as Mountain. Then tap the picture.');
    expect(key.defaultPrevented).toBe(false); expect(ui.state.windObjects ?? []).toHaveLength(0);
  });

  it('says that a flight was removed', () => {
    const ui = mount({ tab: 'inquiry', inquiry: { testVar: 'headwind', trials: [flight(1, 'headwind'), flight(2, 'headwind', { headwind: 5 })] } });
    ui.click('[data-energy-undo]'); expect(ui.announce).toHaveBeenLastCalledWith('Flight 2 removed.');
    ui.click('[data-energy-clear]'); expect(ui.announce).toHaveBeenLastCalledWith('These flights are cleared.');
    expect(ui.state.inquiry.trials).toEqual([]);
  });

  it('gives weights in pounds or ounces, with metric beside them', () => {
    const ui = mount({ tab: 'routes', selectedSpecies: 'arctic_tern' });
    expect(ui.host.textContent).toContain('3.5 oz (100 g)');
    ui.set({ selectedSpecies: 'canada_goose' }); expect(ui.host.textContent).toContain('8-13 lb (3.5-6 kg)');
  });
});

describe('Guided exploration panel', () => {
  it('leads up to the instruction and the question of the step that was picked', () => {
    const led = []; HTMLElement.prototype.scrollIntoView = function() { led.push(this); };
    try {
      const ui = mount({ tab: 'why' }), panel = '[data-migration-guides] ', heading = () => ui.one('.mg-station h3');
      ui.click('[data-guide-id="journey"]');
      expect(ui.state).toMatchObject({ tab: 'world', guidedExploration: { id: 'journey', step: 0 } });
      expect(led.at(-1)).toBe(ui.one('[data-guide-strip]')); expect(document.activeElement).toBe(heading());
      ui.click(panel + '.migration-guide-next');
      expect(ui.state.tab).toBe('routes'); expect(led.at(-1)).toBe(ui.one('[data-guide-strip]')); expect(document.activeElement).toBe(heading());
      // The first step of this guide is on the page that is already open.
      led.length = 0; ui.set({ tab: 'why', guidedExploration: null }); ui.set({ tab: 'world' }); ui.click('[data-guide-id="journey"]');
      expect(led.at(-1)).toBe(ui.one('[data-guide-strip]')); expect(document.activeElement).toBe(heading());
    } finally { delete HTMLElement.prototype.scrollIntoView; }
  });
});

describe('Guided route strip', () => {
  it('never drops keyboard focus on Go to, Next step or Close', () => {
    const ui = mount({ tab: 'why', guidedExploration: { id: 'journey', step: 0, notes: {} } }), next = '[data-guide-strip] button:not([data-guide-leave])';
    ui.click(next); expect(ui.state.tab).toBe('world'); expect(document.activeElement).toBe(ui.one(next));
    ui.click(next); expect(ui.state).toMatchObject({ tab: 'routes', guidedExploration: { step: 1 } }); expect(document.activeElement).toBe(ui.one(next));
    ui.click(next); expect(ui.state.tab).toBe('journey');
    expect(ui.one(next)).toBeNull(); expect(document.activeElement).toBe(ui.one('[data-guide-leave]'));
    ui.click('[data-guide-leave]'); expect(ui.one('[data-guide-strip]')).toBeNull();
    expect(document.activeElement).toBe(ui.one('[role="tab"][aria-selected="true"]'));
  });
});

describe('Read aloud', () => {
  function voice() { const callTTS = vi.fn(() => Promise.resolve('x')), stopTTS = vi.fn(); return { callTTS, stopTTS }; }

  it('speaks with one voice at a time and can be stopped', () => {
    const say = voice(), ui = mount({ tab: 'world' }, say);
    expect(ui.one('[data-station-hush]')).toBeNull();
    ui.click('[data-station-read]'); ui.click('[data-station-read]');
    expect(say.callTTS).toHaveBeenCalledTimes(2); expect(say.stopTTS).toHaveBeenCalledTimes(2);
    expect(say.stopTTS.mock.invocationCallOrder[1]).toBeLessThan(say.callTTS.mock.invocationCallOrder[1]);
    ui.click('[data-station-hush]');
    expect(say.stopTTS).toHaveBeenCalledTimes(3); expect(ui.one('[data-station-hush]')).toBeNull();
    expect(document.activeElement).toBe(ui.one('[data-station-read]'));
  });

  it('stops when the learner moves to another question', () => {
    const say = voice(), ui = mount({ tab: 'world' }, say);
    ui.click('[data-station-read]'); say.stopTTS.mockClear(); ui.click('[data-station-next]');
    expect(say.stopTTS).toHaveBeenCalledTimes(1); expect(ui.one('[data-station-hush]')).toBeNull();
  });

  it('shows no button where speech is not allowed, and says why nothing is heard when the sound is off', () => {
    const say = voice(), ui = mount({ tab: 'world' }, say);
    window.__alloSoundMuted = true; ui.click('[data-station-read]');
    expect(say.callTTS).not.toHaveBeenCalled(); expect(ui.announce.mock.calls.at(-1)[0]).toContain('sound is off');
    window.ALLOFLOW_MANAGED_AI_POLICY = { enabled: false }; ui.set({});
    expect(ui.one('[data-station-read]')).toBeNull();
  });
});

describe('Words drawn in pictures', () => {
  it('keep the line that screen readers speak out of every closed fold', () => {
    // What is in a closed fold is not spoken, and the buttons that fill this line are outside it.
    for (const flightCamera of ['chase', 'study']) {
      const ui = mount({ tab: 'flight3d', flightCamera, flightSpecies: 'canada_goose' });
      expect(ui.one('[data-scene-guide] [data-scene-feedback][role="status"]').closest('details'), flightCamera).toBeNull();
    }
  });

  it('follow a change of language while the picture is open', () => {
    HTMLElement.prototype.__lookupGetter__('clientWidth').mockImplementation(() => 900);
    for (const [tab, word] of [['aero', 'Sinking'], ['routes', 'Great Salt Lake'], ['navigate', '9 PM']]) {
      const ui = mount({ tab }); tick(3); expect(painted.join('|'), tab).toContain(word);
      ui.language('«'); tick(2); painted.length = 0; ui.set({}); tick(3);
      const same = painted.filter(text => text.includes(word));
      if (same.length) same.forEach(text => expect(text.startsWith('«'), tab + ': ' + text).toBe(true));
      ui.set({ tab: 'why' });
    }
  });
});
