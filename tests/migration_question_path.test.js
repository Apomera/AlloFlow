import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// The Migration Lab asks a question on every tab: predict, try it, explain.
// These tests walk that path the way a learner does, with real clicks.
const { act } = React;
const roots = new Set();
let tool, stations;
function mount(seed = {}, overrides = {}) {
  let state = { ...seed }, refresh;
  const announce = vi.fn(), award = vi.fn();
  const ctx = makeCtx({ announceToSR: announce, awardXP: award,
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
    click(selector) { const node = host.querySelector(selector); expect(node, selector).not.toBeNull(); act(() => node.click()); return node; },
    predict(index) { ui.click('[data-poe-option="' + index + '"]'); },
    saw(index) { ui.click('[data-poe-see="' + index + '"]'); },
    set(patch) { act(() => { state = { ...state, ...patch }; refresh(n => n + 1); }); },
    text: selector => { const node = host.querySelector(selector); return node ? node.textContent : null; },
    write(selector, value, needed = true) {
      const node = host.querySelector(selector); if (!node && !needed) return; expect(node, selector).not.toBeNull(); node.focus();
      const put = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      act(() => { put.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); });
    }
  };
  return ui;
}
const before = (first, second) => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal('matchMedia', query => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('requestAnimationFrame', () => 1); vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(620);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function() {
    if (!this._pathContext) this._pathContext = new Proxy({ canvas: this,
      measureText: text => ({ width: String(text).length * 6 }),
      createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} })
    }, { get: (target, key) => key in target ? target[key] : () => {}, set: (target, key, value) => { target[key] = value; return true; } });
    return this._pathContext;
  });
  resetStemLab(); tool = loadTool('stem_lab/stem_tool_migration.js', 'migration');
  stations = tool._testing.lab.stations((key, fallback) => fallback);
});
afterEach(async () => {
  await act(async () => { roots.forEach(root => root.unmount()); roots.clear(); });
  document.body.innerHTML = ''; vi.restoreAllMocks(); vi.unstubAllGlobals();
});

describe('Migration Lab question path', () => {
  it('opens on the first question and never locks the activity', () => {
    const ui = mount();
    expect(ui.one('.mg-station').getAttribute('data-migration-route')).toBe('why');
    expect(ui.all('[data-poe-option]')).toHaveLength(3);
    expect(ui.one('[data-station-see]')).toBeNull(); expect(ui.one('[data-poe-reveal]')).toBeNull();
    expect(ui.one('[data-world-plan],[data-why-plan],.mg-why button, .mg-why input')).not.toBeNull();
    expect(ui.all('.mg-station ~ * button:disabled')).toHaveLength(0);
  });

  it('puts the words to know between the question and the activity on all ten tabs', () => {
    const ui = mount();
    for (const station of stations) {
      ui.set({ tab: station.id });
      const words = ui.one('[data-station-words]');
      expect(words.getAttribute('data-station-words')).toBe(station.id);
      expect(words.open).toBe(false);
      expect(words.closest('.mg-station'), station.id).not.toBeNull();
      expect(before(ui.one('[data-station-poe]'), words), station.id).toBe(true);
      expect(before(words, ui.one('.mg-after')), station.id).toBe(true);
      expect(words.querySelectorAll('dt')).toHaveLength(station.words.length);
      expect(ui.one('.mg-after [data-station-words]')).toBeNull();
    }
  });

  it('answers a wrong observation with help, and opens the explanation only on request', () => {
    const ui = mount(), why = stations.find(row => row.id === 'why'), wrong = [0, 1, 2].filter(i => i !== why.see.best);
    ui.predict(0);
    expect(ui.one('[data-station-see]')).not.toBeNull(); expect(ui.one('[data-poe-reveal]')).toBeNull();
    ui.saw(wrong[0]);
    const reply = ui.one('.mg-poe-reply');
    expect(reply.getAttribute('data-match')).toBe('false'); expect(reply.textContent).toBe(why.see.options[wrong[0]].reply);
    expect(ui.one('.mg-poe-idea').textContent).toBe('');
    const early = ui.one('[data-poe-reveal="early"]');
    expect(early.textContent).toBe('Show me the explanation'); expect(early.getAttribute('aria-expanded')).toBe('false');
    ui.click('[data-poe-reveal="early"]');
    expect(ui.one('.mg-poe-idea').textContent).toContain(why.idea);
    // Reading it early is allowed. It does not count as worked out.
    expect(ui.state.poe.why.seen).toBe(false); expect(ui.one('[data-station-known]')).toBeNull();
    expect(ui.one('[data-step="try"]').getAttribute('data-now')).toBe('true');
    ui.click('[data-poe-reveal="early"]'); expect(ui.one('.mg-poe-idea').textContent).toBe('');
  });

  it('counts a question as worked out when the answer fits the test, and keeps the first prediction', () => {
    const ui = mount(), why = stations.find(row => row.id === 'why'), other = why.best === 0 ? 1 : 0;
    ui.predict(other); ui.saw(why.see.best);
    expect(ui.one('.mg-poe-reply').textContent).toBe('Yes, that is what the test shows.');
    expect(ui.one('[data-poe-reveal=""]').getAttribute('aria-expanded')).toBe('true');
    expect(ui.one('.mg-poe-idea').textContent).toContain(why.idea); expect(ui.one('.mg-poe-idea').textContent).toContain(why.options[other].note);
    expect(ui.one('[data-station-known]').getAttribute('data-station-known')).toBe('1');
    // Short on purpose: the explanation itself is on the page, right below.
    expect(ui.announce.mock.calls.at(-1)[0]).toBe('Yes, that is what the test shows. The explanation is open below.');
    ui.predict(why.best);
    expect(ui.one('.mg-poe-idea').textContent).toContain('Your first prediction was: ' + why.options[other].label);
    expect(ui.one('.mg-poe-idea').textContent).toContain(why.options[why.best].note);
  });

  it('walks through all ten questions in order and back again', () => {
    const ui = mount(), seen = [ui.one('.mg-station').getAttribute('data-migration-route')];
    while (ui.one('[data-station-next]')) { ui.click('[data-station-next]'); seen.push(ui.one('.mg-station').getAttribute('data-migration-route')); }
    expect(seen).toEqual(stations.map(row => row.id));
    expect(document.activeElement).toBe(ui.one('.mg-station-q'));
    ui.click('[data-station-prev]'); expect(ui.one('.mg-station').getAttribute('data-migration-route')).toBe(seen.at(-2));
  });

  it('ignores damaged saved answers', () => {
    for (const poe of [null, 'x', [], { why: null }, { why: { pick: 9, saw: 'two', seen: 'yes', peek: 1, words: { a: 1 } } }, { why: { pick: 9, saw: 0, peek: true } }]) {
      const ui = mount({ poe });
      expect(ui.all('[data-poe-option][aria-pressed="true"]')).toHaveLength(0);
      expect(ui.one('[data-station-see]')).toBeNull(); expect(ui.one('[data-station-known]')).toBeNull();
    }
    // The right answer without the mark that it was explained: still open, no crash, no empty hint.
    const half = mount({ poe: { why: { pick: 1, saw: stations[0].see.best } } });
    expect(half.text('[data-station-task]')).toContain('Try it'); expect(half.text('[data-station-task]')).not.toContain('undefined');
    const story = mount({ poe: solved(), migrationStory: { bad: true } });
    expect(story.one('[data-story-text]').value).toBe('');
  });

  it('uses every word to know where the learner reads the answer or does the test', () => {
    const ui = mount();
    for (const station of stations) {
      ui.set({ tab: station.id });
      const shown = (station.idea + ' ' + ui.text('[data-station-lab]')).toLowerCase();
      for (const word of station.words) {
        const forms = word.term.split(/[()]/).map(part => part.trim().toLowerCase().replace(/s$/, '')).filter(Boolean);
        expect(forms.some(form => shown.includes(form)), station.id + ': ' + word.term).toBe(true);
      }
    }
  });
});

const solved = (skip = []) => Object.fromEntries(stations.filter(row => !skip.includes(row.id)).map(row => [row.id, { pick: row.best, first: row.best, saw: row.see.best, seen: true, open: true }]));

describe('Migration Lab in the learner’s own words', () => {
  it('keeps the sentence from Explain and shows it again beside the answer', () => {
    const ui = mount(), why = stations[0];
    ui.predict(why.best); expect(ui.one('[data-poe-words]')).toBeNull();
    ui.saw(why.see.best);
    const box = ui.one('[data-poe-words]');
    expect(document.getElementById(box.getAttribute('aria-labelledby')).textContent).toContain(why.say);
    ui.write('[data-poe-words]', 'They go where the food is.');
    expect(ui.state.poe.why.words).toBe('They go where the food is.');
    expect(ui.text('[data-known-words="why"]')).toBe('You wrote: They go where the food is.');
    ui.set({ tab: 'world' }); expect(ui.text('[data-known-words="why"]')).toContain('where the food is');
    ui.write('[data-poe-words]', '   ', false); ui.set({ tab: 'why' }); ui.write('[data-poe-words]', '   ');
    expect(ui.one('[data-known-words]')).toBeNull();
  });

  it('asks for the whole story once all ten questions are explained', () => {
    const last = stations.at(-1).id, open = mount({ tab: last, poe: solved(['aero']) });
    expect(open.one('[data-station-story]')).toBeNull(); expect(open.one('[data-station-finish]')).toBeNull();
    // From the last question the way leads back to the one that is still open.
    expect(open.one('[data-station-onward]').getAttribute('data-station-onward')).toBe('aero');
    expect(open.text('[data-station-onward]')).toContain('Still to answer');

    const ui = mount({ tab: last, poe: solved() }), story = ui.one('[data-station-story]');
    expect(story.open).toBe(true); expect(before(ui.one('[data-station-poe]'), story)).toBe(true); expect(before(story, ui.one('[data-station-lab]'))).toBe(true);
    expect(ui.one('[data-station-onward]')).toBeNull();
    expect(ui.text('[data-station-story]')).toContain('Animals migrate because …');
    ui.write('[data-story-text]', 'Animals migrate because they need food.');
    expect(ui.state.migrationStory).toBe('Animals migrate because they need food.');
    // It stays open while the learner writes, and closes only when they close it.
    expect(ui.one('[data-station-story]').open).toBe(true); expect(document.activeElement).toBe(ui.one('[data-story-text]'));
    act(() => { const fold = ui.one('[data-station-story]'); fold.open = false; fold.dispatchEvent(new Event('toggle')); });
    expect(ui.one('[data-station-story]').open).toBe(false);
    ui.click('[data-station-finish]');
    expect(ui.one('[data-station-story]').open).toBe(true); expect(document.activeElement).toBe(ui.one('[data-station-story] summary'));
    // A finished story waits closed on the next visit.
    expect(mount({ tab: 'why', poe: solved(), migrationStory: 'Done.' }).one('[data-station-story]').open).toBe(false);
  });
});

describe('Migration Lab predictions without typing', () => {
  const card = ui => ui.all('.migration-experiment-setup [data-tap-prediction]');

  it('takes a tapped prediction for the flight pattern test, and keeps typed words', () => {
    const ui = mount({ tab: 'flight3d' });
    expect(card(ui), 'the wind test uses the prediction on the card').toHaveLength(0);
    ui.click('[data-experiment-variable="formation"]');
    expect(card(ui)).toHaveLength(3); expect(ui.one('[data-experiment-action="baseline"]').disabled).toBe(true);
    ui.click('.migration-experiment-setup [data-tap-prediction="0"]');
    expect(ui.state.flightInvestigation.prediction).toBe('It will save more energy.');
    expect(card(ui).map(node => node.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
    expect(ui.one('[data-experiment-progress="predict"]').getAttribute('data-complete')).toBe('true');
    expect(ui.one('[data-experiment-action="baseline"]').disabled).toBe(false);
    // A second tap takes it back.
    ui.click('.migration-experiment-setup [data-tap-prediction="0"]');
    expect(ui.state.flightInvestigation.prediction).toBe(''); expect(ui.one('[data-experiment-action="baseline"]').disabled).toBe(true);
    // A tapped answer belongs to one test. Typed words stay.
    ui.click('.migration-experiment-setup [data-tap-prediction="1"]'); ui.click('[data-experiment-variable="wind"]');
    expect(ui.state.flightInvestigation.prediction).toBe('');
    ui.set({ flightInvestigation: { ...ui.state.flightInvestigation, variable: 'formation', prediction: 'My own idea.' } });
    expect(card(ui)).toHaveLength(0);
    ui.click('[data-experiment-variable="wind"]'); expect(ui.state.flightInvestigation.prediction).toBe('My own idea.');
  });

  it('offers a tap for each of the three challenges', () => {
    const ui = mount({ tab: 'flight3d' }), sets = [];
    for (const goal of ['wind', 'formation', 'season']) {
      ui.click('[data-flight-challenge="' + goal + '"]');
      const taps = ui.all('.migration-mission-writing [data-tap-prediction]');
      expect(taps.length, goal).toBeGreaterThanOrEqual(2); sets.push(taps.map(node => node.textContent).join('|'));
      expect(ui.one('[data-flight-challenge-action="load"]').disabled, goal).toBe(true);
      ui.click('.migration-mission-writing [data-tap-prediction="0"]');
      expect(ui.one('[data-flight-challenge-action="load"]').disabled, goal).toBe(false);
    }
    expect(new Set(sets).size).toBe(3);
  });
});

describe('Fly the Flock replay', () => {
  // A small random source, so two trips cannot match by accident.
  function chance(seed) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
  function fly(ui, choose) {
    let guard = 0;
    while (!ui.state.challengeComplete && guard++ < 120) ui.click('[data-journey-choice="' + choose(ui.state, guard) + '"]');
    expect(ui.state.challengeComplete).toBe(true);
    return ui.state.challengeLog.map(row => row.weather);
  }

  it('repeats the same weather for a new plan, and draws new weather when asked', () => {
    vi.spyOn(Math, 'random').mockImplementation(chance(7));
    const ui = mount({ tab: 'journey' }, { callGemini: null });
    ui.click('[data-journey-start]');
    const first = fly(ui, () => 0);
    expect(ui.one('[data-journey-restart]').textContent).toContain('Same weather, new plan');
    ui.click('[data-journey-restart]');
    expect(ui.state).toMatchObject({ challengeEnergy: 100, challengeFlockSize: 50, challengeDistRemaining: 3000, challengeLog: [] });
    // The second trip rests when energy is low, so it lasts longer.
    const second = fly(ui, state => state.challengeEnergy <= 35 ? 2 : 0), shared = Math.min(first.length, second.length);
    expect(second.slice(0, shared)).toEqual(first.slice(0, shared)); expect(second.length).toBeGreaterThan(first.length);
    ui.click('[data-journey-restart-new]');
    const third = fly(ui, state => state.challengeEnergy <= 35 ? 2 : 0);
    expect(third.slice(0, shared)).not.toEqual(first.slice(0, shared));
    expect(ui.state.challengeTrips.map(trip => trip.set)).toEqual([1, 1, 2]);
    expect(ui.all('[data-trip-sky]').map(node => node.textContent)).toEqual(['A', 'A', 'B']);
  });

  it('says why a trip failed and what to try, in words', () => {
    vi.spyOn(Math, 'random').mockImplementation(chance(7));
    const ui = mount({ tab: 'journey' }, { callGemini: null });
    ui.click('[data-journey-start]'); fly(ui, () => 0);
    expect(ui.one('[data-journey-heading]').textContent).toBe('The flock did not make it this time');
    const why = ui.one('[data-journey-context]').textContent;
    expect(why).toContain('The flock used more energy than it ate.');
    expect(why).toMatch(/It flew [\d,]+ of 3,000 miles\./);
    expect(why).toContain('It never stopped to rest and eat.'); expect(why).toContain('Where could it have stopped to eat?');
    expect(ui.award).not.toHaveBeenCalled();
  });

  it('meets wind from behind by day 4 on every trip, and it is always the longest bar', () => {
    // The card asks about that wind, so even a short trip has to show it.
    const met = new Set();
    for (let seed = 1; seed <= 8; seed++) {
      vi.spyOn(Math, 'random').mockImplementation(chance(seed * 977));
      const ui = mount({ tab: 'journey' }, { callGemini: null });
      ui.click('[data-journey-start]');
      for (let day = 1; day <= 4 && !ui.state.challengeComplete; day++) ui.click('[data-journey-choice="1"]');
      const skies = ui.state.challengeLog.map(row => row.weather); met.add(skies.indexOf('Tailwind') + 1);
      expect(skies, 'trip ' + seed).toContain('Tailwind');
      expect(ui.all('[data-journey-rate]')[0].getAttribute('data-journey-rate'), 'trip ' + seed).toBe('Tailwind');
    }
    expect(met.size, 'it does not always come on the same day').toBeGreaterThan(1);
  }, 30000);

  it('offers a plain new trip when a saved game has no weather list', () => {
    const ui = mount({ tab: 'journey', challengeActive: true, challengeComplete: true, challengeEnergy: 0, challengeDistance: 3000, challengeDistRemaining: 1200, challengeFlockSize: 40,
      challengeLog: [{ step: 1, scenario: 'Old', choice: 'Fly', result: 'Done', weather: 'Clear', miles: 300, spent: 20, energy: 0, remaining: 1200, flock: 40 }] }, { callGemini: null });
    expect(ui.one('[data-journey-restart]').textContent).toContain('Try a new plan'); expect(ui.one('[data-journey-restart-new]')).toBeNull();
    ui.click('[data-journey-restart]'); expect(ui.state.challengeSkySet).toBe(1); expect(ui.state.challengeSkies.length).toBeGreaterThan(0);
  });
});
