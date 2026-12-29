import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// The guided dive: seven stops that introduce the reef. Driven against a stub engine, so what is
// checked is the order, the words, the way out and what the reef is left like afterwards.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act, TOOL = process.env.CORALREEF_SOURCE || 'stem_lab/stem_tool_coralreef.js';
const mounted = []; let engine, here, X;
beforeEach(() => {
  resetStemLab(); window.__RR_TEST_EXPORTS__ = {}; window.THREE = { stub: true };
  window.Reef3DSpecies = { version: '1.0.0', create: () => ({}) };
  here = () => true; engine = null;
  window.Reef3DExplore = {
    version: '1.0.0', shifts: { day: ['parrotfish'], night: ['lionfish'] },
    mount: vi.fn((canvas, options) => {
      let follow = null, state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
      const c = {
        canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state,
        emit(patch) { state = { ...state, ...patch }; options.onState(state); },
        focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(), setTimeOfDay: vi.fn(),
        setView: vi.fn((view) => c.emit({ view })), setPaused: vi.fn((paused) => c.emit({ paused })), setLight: vi.fn((on) => { if (!!on !== state.light) c.emit({ light: !!on }); }),
        setPhotoMode: vi.fn(), checkFrame: vi.fn(() => null), captureImage: vi.fn(() => null),
        findSpecies: (id) => (here(id) ? { uid: id + ':1', speciesId: id, distanceM: 4 } : null), followPicks: () => [],
        setFollow: vi.fn((uid) => { follow = uid ? { uid, speciesId: uid.split(':')[0], seconds: 0, act: 'swim', track: [[0, 'swim']] } : null; return !!uid; }), getFollow: () => follow
      };
      engine = c; options.onState(state); return c;
    })
  };
  loadTool(TOOL, 'coralReef'); X = window.__RR_TEST_EXPORTS__.coralReef;
});
afterEach(async () => {
  while (mounted.length) { const m = mounted.pop(); await act(async () => m.root.unmount()); m.host.remove(); }
  delete window.Reef3DExplore; delete window.Reef3DSpecies; delete window.THREE; vi.restoreAllMocks();
});
async function mountTool(seed = {}, extra = {}) {
  let data = { coralReef: { section: 'explore', ...seed } }; const said = [], host = document.createElement('div'); document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host), cfg = window.StemLab._registry.coralReef;
  function Shell() { const [toolData, setToolData] = React.useState(data); data = toolData; return cfg.render({ React, toolData, setToolData, t: (k, f) => f || k, announceToSR: (m) => said.push(m), ...extra }); }
  const item = { host, root, said, get data() { return data.coralReef; }, q: (s) => host.querySelector(s) }; mounted.push(item);
  await act(async () => root.render(React.createElement(Shell))); return item;
}
const click = (el) => act(async () => { expect(el).toBeTruthy(); el.click(); await Promise.resolve(); });
async function dive(t) { await click([...t.host.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Start the dive')); }
async function begin(seed, extra) { const t = await mountTool(seed, extra); await dive(t); await click(t.q('[data-dive-act="tour"]')); await click(t.q('[data-tour-start]')); return t; }
const stop = (t) => (t.q('[data-dive-tour]') || { dataset: {} }).dataset.diveTour;
const ORDER = ['coral', 'sun', 'graze', 'clean', 'home', 'hunt', 'night'];

describe('the stops', () => {
  it('each has a title, something true to see, and one question, about animals this lab has', () => {
    const T = X.dive.tour, W = T.words((k, f) => f), ids = new Set(X.SPECIES_META.map((m) => m.id));
    expect(T.STOPS.map((s) => s.id)).toEqual(ORDER);
    T.STOPS.forEach((s) => { expect(W[s.id]).toHaveLength(3); expect(W[s.id][2]).toMatch(/\?/); expect(W[s.id][1].length, s.id).toBeLessThan(240); s.find.forEach((id) => expect(ids.has(id), id).toBe(true)); });
    T.SOURCES.forEach((s) => expect(s.url).toMatch(/^https:\/\//));
  });
  it('takes the first kind that is on this reef and leaves a stop out when none is', () => {
    here = (id) => ['boulder_coral', 'peacock_grouper'].includes(id);
    expect(X.dive.tour.stops({ findSpecies: (id) => (here(id) ? { uid: id + ':1' } : null) }).map((s) => [s.id, s.uid])).toEqual([['coral', 'boulder_coral:1'], ['sun', 'boulder_coral:1'], ['hunt', 'peacock_grouper:1']]);
  });
});

describe('taking the tour', () => {
  it('goes through the stops in order, ends with a choice, and gives the day back', async () => {
    const t = await begin(), seen = [];
    expect(document.activeElement.textContent).toBe('A coral is an animal');
    for (let i = 0; i < 7; i++) { seen.push(stop(t)); if (i === 6) expect(t.data.diveTime).toBe('night'); await click(t.q('[data-tour-next]')); }
    expect(seen).toEqual(ORDER); expect(t.q('[data-dive-tour]')).toBeNull();
    expect(engine.setFollow.mock.calls.filter((c) => c[0]).every((c) => c[1].still && c[1].glide)).toBe(true);
    expect(engine.setFollow.mock.calls.at(-1)[0]).toBeNull(); expect(t.data.diveTime).toBe('day');
    expect(t.q('[data-tour-done]')).toBeTruthy(); expect(t.q('[data-tour-missing]')).toBeNull();
    await click(t.q('[data-tour-then="hour"]')); expect(t.q('[data-dive-pane="hour"]').hidden).toBe(false);
  });
  it('can go back and can be left at any stop', async () => {
    const t = await begin(); expect(t.q('[data-tour-back]')).toBeNull();
    await click(t.q('[data-tour-next]')); await click(t.q('[data-tour-back]')); expect(stop(t)).toBe('coral');
    await click(t.q('[data-tour-end]')); expect(stop(t)).toBeUndefined(); expect(t.q('[data-tour-done]')).toBeNull(); expect(engine.getFollow()).toBeNull();
  });
  it('reads every stop aloud', async () => {
    const t = await begin(); await click(t.q('[data-tour-next]'));
    expect(t.said.some((m) => /A coral is an animal/.test(m) && /town/.test(m))).toBe(true); expect(t.said.some((m) => /It runs on sunlight/.test(m))).toBe(true);
  });
  it('offers the stop again when the camera has left it', async () => {
    const t = await begin(); expect(t.q('[data-tour-again]')).toBeNull();
    await act(async () => { engine.setFollow(null); engine.emit({ view: 'first' }); });
    await click(t.q('[data-tour-again]')); expect(engine.getFollow().uid).toBe('brain_coral:1');
  });
  it('tells the truth on a bleached and on a damaged reef', async () => {
    for (const [id, stopId, title, says] of [['heatwave', 'sun', 'They have lost their partners', /turned white.*still alive/], ['damaged', 'graze', 'The gardeners', /Seaweed is spreading here/]]) {
      const t = await begin({ diveSiteId: id }); while (stop(t) !== stopId) await click(t.q('[data-tour-next]'));
      expect(t.q('[data-dive-tour] strong').textContent).toBe(title); expect(t.q('[data-dive-tour] .cr-tr-t').textContent).toMatch(says);
    }
  });
  it('gives way to the camera', async () => {
    const t = await begin(); expect(stop(t)).toBe('coral');
    const b = [...t.host.querySelectorAll('button')].find((x) => /^Start the camera$/.test(x.textContent.trim())); expect(b).toBeTruthy();
    await click(b); expect(stop(t)).toBeUndefined();
  });
  it('says which stops this reef could not show', async () => {
    here = (id) => id !== 'cleaner_wrasse'; const t = await begin();
    for (let i = 0; i < 6; i++) await click(t.q('[data-tour-next]'));
    expect(t.q('[data-tour-missing]').dataset.tourMissing).toBe('clean'); expect(t.q('[data-tour-missing]').textContent).toContain('The cleaning station');
  });
  it('starts by itself when it was chosen on the Start page, once', async () => {
    const t = await mountTool({ section: 'hub' }); await click(t.q('[data-hub-tour]'));
    expect(t.data.section).toBe('explore'); expect(t.q('[data-dive-question="tour"]')).toBeTruthy();
    await dive(t); expect(stop(t)).toBe('coral'); expect(t.data.diveAct).toBeNull();
  });
  it.each(['light', 'dark', 'contrast'])('passes axe (%s)', async (theme) => {
    const extra = { theme, isDark: theme === 'dark', isContrast: theme === 'contrast' }, t = await begin({}, extra), bar = t.q('[data-dive-tour]').outerHTML;
    for (let i = 0; i < 7; i++) await click(t.q('[data-tour-next]'));
    const res = await runIsolatedAxe('<main>' + bar + t.q('[data-dive-tour-panel]').outerHTML + '</main>'); expect(res.violations.map((v) => v.id)).toEqual([]);
  }, 120000);
});
