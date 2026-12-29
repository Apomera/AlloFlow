import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// The app around the lab has habits of its own. It builds a tool again when its
// page changes (unless the tool asks to stay), redraws every second while a timer
// runs, closes the tool on Escape, and forgets the answers when it is closed.
// These tests hold the lab to them.
const { act } = React;
const roots = new Set();
let tool, stations, frames, clock, motion;

function mount(seed = {}, overrides = {}) {
  let state = { ...seed }, refresh;
  const announce = vi.fn();
  const ctx = makeCtx({ announceToSR: announce,
    update: (_, key, value) => { state = { ...state, [key]: value }; refresh(n => n + 1); },
    updateMulti: (_, patch) => { state = { ...state, ...patch }; refresh(n => n + 1); }, ...overrides });
  const host = document.createElement('div'); document.body.append(host);
  const root = ReactDOMClient.createRoot(host); roots.add(root);
  function Page() { ctx.toolData = { migration: state }; return tool.render(ctx); }
  // The rule of stem_lab_module.js: the open page is part of the key, except for a stable tool.
  function App() { refresh = React.useState(0)[1]; return React.createElement(Page, { key: tool.stableFiber === true ? 'migration' : 'migration:' + (state.tab || '') }); }
  act(() => root.render(React.createElement(App)));
  return {
    host, announce,
    get state() { return state; },
    one: selector => host.querySelector(selector),
    all: selector => [...host.querySelectorAll(selector)],
    text: selector => { const node = host.querySelector(selector); return node ? node.textContent : null; },
    click(selector) { const node = host.querySelector(selector); expect(node, selector).not.toBeNull(); node.focus(); act(() => node.click()); return node; },
    press(node, key) { const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }); act(() => node.dispatchEvent(event)); return event; },
    set(patch) { act(() => { state = { ...state, ...patch }; refresh(n => n + 1); }); }
  };
}
function tick(count = 1, ms = 50) {
  for (let i = 0; i < count; i++) { const due = [...frames.values()]; frames.clear(); clock += ms; act(() => due.forEach(fn => fn(clock))); }
}
const answered = (id, patch = {}) => ({ pick: 0, first: 0, saw: stations.find(one => one.id === id).see.best, seen: true, open: true, words: '', ...patch });

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  frames = new Map(); clock = 1000; motion = { matches: false };
  let frameId = 0;
  vi.stubGlobal('matchMedia', query => ({ get matches() { return query.includes('prefers-reduced-motion') && motion.matches; }, media: query, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('requestAnimationFrame', fn => { frames.set(++frameId, fn); return frameId; });
  vi.stubGlobal('cancelAnimationFrame', id => { frames.delete(id); });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(620);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(380);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function() {
    if (!this._appContext) this._appContext = new Proxy({ canvas: this, measureText: text => ({ width: String(text).length * 6 }),
      createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} })
    }, { get: (target, key) => key in target ? target[key] : () => {}, set: (target, key, value) => { target[key] = value; return true; } });
    return this._appContext;
  });
  resetStemLab(); tool = loadTool('stem_lab/stem_tool_migration.js', 'migration');
  stations = tool._testing.lab.stations((key, fallback) => fallback);
});
afterEach(async () => {
  vi.useRealTimers();
  await act(async () => { roots.forEach(root => root.unmount()); roots.clear(); });
  document.body.innerHTML = ''; vi.restoreAllMocks(); vi.unstubAllGlobals();
});

describe('Moving between the pages of the lab', () => {
  const voice = () => ({ callTTS: vi.fn(() => Promise.resolve('x')), stopTTS: vi.fn() });

  it('takes the learner to the next question and ends the voice of the last one', () => {
    const say = voice(), ui = mount({ tab: 'why', poe: { why: answered('why') } }, say);
    ui.click('[data-station-read]'); expect(ui.one('[data-station-hush]')).not.toBeNull(); say.stopTTS.mockClear();
    ui.click('[data-station-onward]');
    expect(ui.state.tab).toBe('world'); expect(ui.text('.mg-station-q')).toBe(stations[1].question);
    expect(document.activeElement).toBe(ui.one('.mg-station-q'));
    expect(say.stopTTS).toHaveBeenCalledTimes(1); expect(ui.one('[data-station-hush]')).toBeNull();
  });

  it('leaves the keyboard on the tabs', () => {
    const ui = mount({ tab: 'why' }), first = ui.one('[data-migration-tab="why"]');
    first.focus(); ui.press(first, 'ArrowRight');
    expect(ui.state.tab).toBe('world'); expect(document.activeElement).toBe(ui.one('[data-migration-tab="world"]'));
  });

  it('keeps the last hawk flight and its story for the way back', () => {
    motion.matches = true;
    const ui = mount({ tab: 'wind', windObjects: [{ type: 'mountain', x: 300, y: 150 }], windWidth: 620, windSpeed: 15 });
    tick(2); ui.click('[data-wind-send]'); tick(3);
    const story = ui.text('[data-wind-story]'); expect(story).toContain('It climbed in the rising air');
    ui.set({ tab: 'vformation' }); tick(2); ui.set({ tab: 'wind' }); tick(2);
    expect(ui.text('[data-wind-story]')).toBe(story);
  });
});

describe('An app that redraws every second', () => {
  it('does not hold up the year', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const ui = mount({ tab: 'why', whyPlan: 'move' }), month = () => Number(ui.one('[data-why-lab] input[type="range"]').value);
    ui.click('[data-why-play]'); expect(month()).toBe(0);
    for (let second = 0; second < 9; second++) { act(() => vi.advanceTimersByTime(1000)); ui.set({}); }
    expect(month()).toBeGreaterThanOrEqual(3);
  });

  it('takes "Stop reading" away when the text must be over, and hands the keyboard on', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const ui = mount({ tab: 'world' }, { callTTS: vi.fn(() => Promise.resolve('x')), stopTTS: vi.fn() });
    ui.click('[data-station-read]'); ui.one('[data-station-hush]').focus();
    // While the voice may still be reading, the only way to stop it stays.
    for (let second = 0; second < 10; second++) { act(() => vi.advanceTimersByTime(1000)); ui.set({}); }
    expect(ui.one('[data-station-hush]')).not.toBeNull();
    act(() => vi.advanceTimersByTime(400000));
    expect(ui.one('[data-station-hush]')).toBeNull(); expect(document.activeElement).toBe(ui.one('[data-station-read]'));
  });
});

describe('Escape', () => {
  it('ends the placing in the wind picture without closing the lab', () => {
    const ui = mount({ tab: 'wind', windObjects: [], windWidth: 620 }), heard = vi.fn(); document.addEventListener('keydown', heard);
    try {
      ui.click('[data-wind-kind="mountain"]'); const picture = ui.one('[data-wind-placement-canvas]');
      expect(ui.press(picture, 'Escape').defaultPrevented).toBe(true); expect(heard).not.toHaveBeenCalled();
      expect(ui.text('[data-wind-placement-status]')).toBe('Object placement cancelled.');
      ui.press(picture, 'Escape'); expect(heard).toHaveBeenCalledTimes(1);
    } finally { document.removeEventListener('keydown', heard); }
  });
});

describe('Answers a learner can take along', () => {
  const open = '[data-copy-answers="known"]';
  async function copy(ui, place = open) { await act(async () => { ui.one(place + ' button').click(); }); }

  it('copies the prediction, the test, the idea and the own words as plain text', async () => {
    const put = window.StemLab.writeClipboard = vi.fn(() => Promise.resolve());
    const ui = mount({ tab: 'world', poe: { why: answered('why', { pick: 2, first: 0, words: ' Food runs out. ' }), world: { pick: 1, first: 1 } } });
    expect(ui.text(open)).toContain('only while the app is open');
    await copy(ui);
    const [why, world] = stations, lines = put.mock.calls[0][0].split('\n');
    expect(lines).toEqual(['Animal Migration Lab: my answers', '',
      '1. ' + why.question, 'Before the test: ' + why.predict, 'I predicted: ' + why.options[0].label, 'Then I changed it to: ' + why.options[2].label,
      'After the test: ' + why.see.ask, 'I saw: ' + why.see.options[why.see.best].label, 'Big idea: ' + why.idea, 'In my own words: Food runs out.', '',
      '2. ' + world.question, 'Before the test: ' + world.predict, 'I predicted: ' + world.options[1].label]);
    expect(ui.text(open)).toContain('Copied.'); expect(ui.announce.mock.calls.at(-1)[0]).toContain('Copied.');
    // After a new answer the copy is no longer up to date.
    ui.click('[data-poe-option="0"]'); expect(ui.text(open)).not.toContain('Copied.');
  });

  it('adds the whole story, and shows the text where copying is not allowed', async () => {
    window.StemLab.writeClipboard = () => Promise.reject(new Error('blocked'));
    const poe = Object.fromEntries(stations.map(one => [one.id, answered(one.id)]));
    const ui = mount({ tab: 'journey', poe, migrationStory: 'They follow the food.' }), place = '[data-copy-answers="story"]';
    await copy(ui, place);
    const box = ui.one(place + ' [data-copy-text]');
    expect(box.readOnly).toBe(true); expect(box.value).toContain('My story\nThey follow the food.');
    stations.forEach(one => expect(box.value).toContain(one.question));
    expect(ui.text(place)).toContain('Copying did not work here.'); expect(ui.one(open + ' [data-copy-text]')).toBeNull();
  });
});

describe('Damaged saves', () => {
  it('never lock a learner out of a question', () => {
    for (const why of [{ saw: 0, peek: true }, { pick: 9, saw: 0, peek: true }, { pick: '1', saw: 2, peek: true }, { saw: 0 }]) {
      const ui = mount({ tab: 'why', poe: { why } });
      expect(ui.all('[data-poe-option]'), JSON.stringify(why)).toHaveLength(3); expect(ui.one('[data-poe-reveal]')).toBeNull();
    }
  });

  it('give a flock day without choices a way on', () => {
    for (const challengeChoices of [undefined, null, 'x', { choices: [] }, { scenario: 'Go?', choices: [null, 3] }]) {
      const ui = mount({ tab: 'journey', challengeActive: true, challengeWeather: 'Clear', challengeChoices });
      expect(ui.all('[data-journey-choice]')).toHaveLength(0);
      ui.click('[data-journey-offline]'); expect(ui.all('[data-journey-choice]').length).toBeGreaterThan(1);
    }
  });
});

describe('3D Flight', () => {
  it('says when the picture cannot start, and the slider still gives the answer', async () => {
    window.StemLab.ensureThree = () => Promise.reject(new Error('blocked'));
    const ui = mount({ tab: 'flight3d', flightSpecies: 'canada_goose' }); await act(async () => {});
    expect(ui.text('.migration-flight-stage-status')).toContain('The 3D picture could not start here.');
    const slider = ui.one('input[aria-label^="Wind along the route"]');
    act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, '8'); slider.dispatchEvent(new Event('input', { bubbles: true })); });
    expect(ui.text('[data-flight-sum]')).toBe('40 + 18 = 58 mph');
    const flight = stations.find(one => one.id === 'flight3d'); expect(flight.see.options[flight.see.best].label).toBe('58 mph');
  });

  it('points to the numbered parts only in the view that draws them', () => {
    const ui = mount({ tab: 'flight3d', flightSpecies: 'canada_goose', flightCamera: 'chase', flightShowAnatomy: true });
    expect(ui.host.textContent).toContain('The numbered parts show up only in the Study view.'); expect(ui.host.textContent).not.toContain('Select a numbered marker');
    ui.set({ flightCamera: 'study' });
    expect(ui.host.textContent).toContain('Select a numbered marker'); expect(ui.host.textContent).not.toContain('The numbered parts show up only');
  });
});

describe('Languages that run from right to left', () => {
  it('leave the position sliders and the speed badge the way the pictures run', () => {
    // A browser mirrors a slider on such a page. The picture it steers is not mirrored.
    for (const [tab, name] of [['vformation', 'data-formation-axis'], ['wind', 'data-wind-placement-axis']]) {
      const sliders = mount({ tab, windWidth: 620 }).all('[' + name + ']');
      expect(sliders.map(one => one.getAttribute(name)), tab).toEqual(['x', 'y']); expect(sliders.map(one => one.getAttribute('dir')), tab).toEqual(['ltr', 'ltr']);
    }
    // The name of the shape is a word of the page's language, the speed beside it is not.
    expect(mount({ tab: 'flight3d', flightSpecies: 'canada_goose' }).text('.migration-flight-badge bdi')).toMatch(/\w/);
  });
});

describe('Results that belong to the picture on screen', () => {
  it('blames the missing wind, not the trees or the building, when there was no wind', () => {
    motion.matches = true;
    for (const type of ['forest', 'building']) {
      const ui = mount({ tab: 'wind', windObjects: things([type, 0.5, 300]), windWidth: 620, windSpeed: 0 });
      tick(2); ui.click('[data-wind-send]'); tick(3); expect(ui.text('[data-wind-story]'), type).toContain('There was no wind');
      ui.set({ windSpeed: 15 }); tick(1); ui.click('[data-wind-send]'); tick(3);
      expect(ui.text('[data-wind-story]'), type).not.toContain('There was no wind'); expect(ui.text('[data-wind-story]'), type).toMatch(type === 'forest' ? /Trees slow the wind/ : /A building pushes/);
    }
  });

  const things = (...rows) => rows.map(([type, share, y]) => ({ type, x: 620 * share, y }));

  it('asks again when the mountain was moved or replaced, and remembers the old place', () => {
    motion.matches = true;
    const here = things(['mountain', 0.5, 120]), ui = mount({ tab: 'wind', windObjects: here, windWidth: 620, windSpeed: 15 }), story = () => ui.text('[data-wind-story]');
    tick(2); ui.click('[data-wind-send]'); tick(3); const told = story(); expect(told).toContain('It climbed');
    for (const other of [things(['mountain', 0.3, 120]), things(['mountain', 0.5, 220]), things(['mountain', 0.5, 120], ['mountain', 0.8, 120])]) {
      ui.set({ windObjects: other }); expect(story()).toBe('You changed the test. What will the hawk do now? Send it and see.');
    }
    ui.set({ windObjects: here }); expect(story()).toBe(told);
  });

  it('counts only the land that is drawn when a learner adds more than twelve things', () => {
    motion.matches = true;
    const ui = mount({ tab: 'wind', windObjects: things(['lake', 0.1, 345], ...Array.from({ length: 12 }, () => ['mountain', 0.5, 120])), windWidth: 620, windSpeed: 15 });
    tick(2); ui.click('[data-wind-send]'); tick(3);
    expect(ui.text('[data-wind-story]')).not.toContain('You changed the test.');
    expect(ui.one('[data-wind-placement-canvas]').getAttribute('aria-label')).not.toContain('Lake');
  });

  it('calls it a ride only when the hawk really climbed', () => {
    const { glide, airObjects, field } = tool._testing.lab;
    for (const type of ['mountain', 'thermal']) for (let share = 2; share < 100; share += 12) for (const top of [60, 180, 300]) for (const mph of [5, 15, 35]) {
      const start = 130, flown = glide(airObjects([{ type, x: 620 * share / 100, y: top }], 620, 350), mph * 0.06, start, 334), at = [type, share, top, mph].join(' ');
      if (flown.peak - start > 6) expect(flown.rides.length, at).toBeGreaterThan(0);
      if (flown.landed && flown.path.at(-1)[0] < field * 0.05) expect(flown.rides, at).toEqual([]);
    }
  });

  it('shows the early-spring result only beside its own test', () => {
    const ui = mount({ tab: 'why', whyPlan: 'move', whyEarly: 2, whyRuns: { move: true, move2: true } }), said = () => ui.host.textContent.includes('Fewer young birds lived this time');
    expect(said()).toBe(true);
    ui.set({ whyEarly: 4 }); expect(said()).toBe(false);
    ui.set({ whyEarly: 0 }); expect(said()).toBe(false);
  });

  it('names the place where the Snow Goose had almost no fuel', () => {
    motion.matches = true;
    const ui = mount({ tab: 'routes', selectedSpecies: 'snow_goose', routeDry: { snow_goose: [1] } }); tick(2); ui.click('[data-route-fly]');
    const story = ui.text('[data-route-story]'), next = /only (\d+)% of a tank left at the next place: (.+)\.$/.exec(story);
    expect(next, story).not.toBeNull();
    expect(ui.all('.mg-ladder li')[2].textContent).toContain(next[2]); expect(ui.host.textContent).toContain(next[1] + '% left');
  });
});
