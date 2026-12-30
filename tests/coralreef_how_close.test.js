import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// "How close can you get?": predict, swim at garden eels slowly and fast, compare averages. Driven against a stub
// engine, so what is checked is what is asked, saved, drawn and reported, and that the dive is given back.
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
      let follow = null, what = null, trial = null, count = 0, state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
      const c = {
        canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state,
        emit(patch) { state = { ...state, ...patch }; options.onState(state); },
        focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(), setTimeOfDay: vi.fn(),
        setView: vi.fn((view) => c.emit({ view })), setPaused: vi.fn((paused) => c.emit({ paused })), setLight: vi.fn((on) => { if (!!on !== state.light) c.emit({ light: !!on }); }),
        setWaterLight: vi.fn(() => true), setPhotoMode: vi.fn(), checkFrame: vi.fn(() => null), captureImage: vi.fn(() => null),
        findSpecies: (id) => (here(id) ? { uid: id + ':1', speciesId: id, distanceM: 4 } : null), followPicks: () => [],
        startTrial: vi.fn((id, mps) => { trial = { id, uid: 'e' + (++count), mps, phase: 'swim', distanceM: 7.9, at: null }; c.emit({ trial }); return true; }), endTrial: vi.fn(() => { const was = !!trial; trial = null; c.emit({ trial }); return was; }), getTrial: () => trial, trialKinds: () => (here('eel') ? { spotted_garden_eel: 6 } : {}),
        hide(m) { trial = { ...trial, phase: 'hid', at: m, distanceM: m }; c.emit({ trial }); },
        setWhatIf: vi.fn((spec) => { what = spec ? { id: spec.id, u: 0, playing: false, coral: 0.55, weed: 0.05, fish: 1, taken: 0, fewer: 0 } : null; c.emit({ whatIf: what }); return true; }), getWhatIf: () => what,
        setWhatIfTime: vi.fn((u) => { what = { ...what, u, playing: false, coral: 0.04, weed: 0.92, fish: 0.63 }; c.emit({ whatIf: what }); return true; }), playWhatIf: vi.fn((on) => { what = { ...what, playing: !!on }; c.emit({ whatIf: what }); return !!on; }),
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
async function open(seed, extra) { const t = await mountTool(seed, extra); await dive(t); await click(t.q('[data-dive-act="close"]')); return t; }
const hide = (m) => act(async () => { engine.hide(m); });

describe('the numbers', () => {
  it('keeps only real distances from a saved file, and needs three runs of each kind before it says anything', () => {
    const C = X.dive.close; expect(C.saved({ guess: 'boom', slow: [3.14, -1, 'x', 99, null], fast: 'no' })).toEqual({ guess: null, slow: [3.1], fast: [] }); expect(C.saved([1])).toEqual({ guess: null, slow: [], fast: [] }); expect(C.saved({ slow: Array(30).fill(3) }).slow).toHaveLength(10);
    const r = { guess: 'far', slow: [3, 3.2, 2.8], fast: [5, 4.6, 5.4] }; expect(C.mean(r.slow)).toBe(3); expect(C.ready(r)).toBe(true); expect(C.ready({ ...r, fast: [5, 5] })).toBe(false);
    expect(C.finding(r)).toBe('far'); expect(C.finding({ slow: [3], fast: [3.2] })).toBe('same'); expect(C.finding({ slow: [4], fast: [3] })).toBe('near'); C.SOURCES.forEach((s) => expect(s.url).toMatch(/^https:\/\/doi\.org\//));
  });
});

describe('a fair test', () => {
  it('waits for a prediction, runs at two speeds by day, saves each distance once and gives the dive back', async () => {
    const t = await open({ diveTime: 'dusk' }); expect(t.q('[data-close-start="slow"]').disabled).toBe(true); await click(t.q('[data-close-guess="same"]')); expect(t.data.diveApproach.guess).toBe('same');
    await click(t.q('[data-close-start="slow"]')); expect(engine.startTrial.mock.calls.at(-1)).toEqual(['spotted_garden_eel', 0.4]); expect(t.data.diveTime).toBe('day'); expect(document.activeElement.textContent).toBe('Slow run 1'); expect(t.q('[data-close-paused]')).toBeTruthy();
    await hide(3.14); await act(async () => { engine.emit({ light: true }); }); expect(t.data.diveApproach.slow).toEqual([3.1]); expect(t.said.filter((m) => m.includes('3.1 m'))).toHaveLength(1); expect(t.q('[data-close-note]').textContent).toContain('3.1 m');
    await click(t.q('[data-close-go="fast"]')); expect(engine.startTrial.mock.calls.at(-1)[1]).toBe(1.2); await hide(5.2); expect(t.data.diveApproach).toMatchObject({ slow: [3.1], fast: [5.2] }); expect(t.q('[data-close-read]')).toBeNull();
    await act(async () => { engine.setPaused(true); }); await click(t.q('[data-close-go="slow"]')); expect(engine.getState().paused).toBe(false);
    await click(t.q('[data-close-end]')); expect(engine.endTrial).toHaveBeenCalled(); expect(t.q('[data-close-bar]')).toBeNull(); expect(t.data.diveTime).toBe('dusk'); expect(t.q('[data-close-found]')).toBeNull(); expect(t.q('[data-close-guess="far"]').disabled).toBe(true);
  });
  it('shows averages, compares them with the prediction, and names the measure and its sources', async () => {
    const t = await open({ diveApproach: { guess: 'near', slow: [3, 3.2, 2.8], fast: [5, 4.6] } }); await click(t.q('[data-close-start="fast"]')); await hide(5.4); await click(t.q('[data-close-read]'));
    const f = t.q('[data-close-found]'); expect(f.dataset.closeFound).toBe('far'); expect(f.textContent).toContain('about 2 m farther away'); expect(f.textContent).toContain('not what you predicted'); expect(f.textContent).toContain('flight initiation distance'); expect(f.querySelectorAll('li').length).toBe(4);
    expect([...t.host.querySelectorAll('.cr-cl-track')].map((e) => e.getAttribute('aria-label'))).toEqual(['Slow: 3 m, 3.2 m, 2.8 m. average 3 m', 'Fast: 5 m, 4.6 m, 5.4 m. average 5 m']);
    await click(t.q('[data-close-clear]')); expect(t.data.diveApproach).toBeNull(); expect(t.q('[data-close-chart]')).toBeNull();
  });
  it('ends when the student swims away or starts something else, without saving a half run', async () => {
    const seed = { diveApproach: { guess: 'far', slow: [], fast: [] } }, t = await open(seed); await click(t.q('[data-close-start="fast"]')); await act(async () => { engine.endTrial(); }); expect(t.q('[data-close-bar]')).toBeNull(); expect(t.q('[data-close-paused]')).toBeNull(); expect(t.data.diveApproach.fast).toEqual([]);
    await click(t.q('[data-close-start="fast"]')); await click(t.q('[data-dive-act="tour"]')); await click(t.q('[data-tour-start]')); expect(t.q('[data-close-bar]')).toBeNull(); expect(engine.getTrial()).toBeNull();
  });
});

describe('the keyboard', () => {
  it('goes back to the dive when the bar closes, and to the results when they are asked for', async () => {
    const t = await open({ diveApproach: { guess: 'far', slow: [3, 3.2], fast: [5, 4.6, 5.4] } }); await click(t.q('[data-close-start="fast"]'));
    t.q('[data-close-end]').focus(); await click(t.q('[data-close-end]')); await act(async () => new Promise((r) => setTimeout(r, 160))); expect(document.activeElement).toBe(t.q('canvas[role="application"]'));
    await click(t.q('[data-close-start="slow"]')); await hide(2.8); t.q('[data-close-read]').focus(); await click(t.q('[data-close-read]')); await act(async () => new Promise((r) => setTimeout(r, 160))); expect(document.activeElement.id).toBe('cr-close-results');
  });
});

describe('around it', () => {
  it('is offered only where garden eels live', async () => { here = (id) => id !== 'eel'; const t = await mountTool(); await dive(t); expect(t.q('[data-dive-act="close"]')).toBeNull(); expect(t.q('[data-dive-act="whatif"]')).toBeTruthy(); });
  it('is answered in the field guide too: the eels on the dive do hide, and no other animal gets that line', async () => {
    const line = 'On your dive, they do hide when you come too close.', read = async (id, seed) => { const t = await mountTool({ section: 'guide', ...seed }); await click(t.q('[data-open-profile="' + id + '"]')); return t.q('[data-marine-profile="' + id + '"]').textContent; };
    expect(await read('spotted_garden_eel', { simpleWords: false })).toContain('a full retreat into sand is not animated. ' + line);
    expect(await read('spotted_garden_eel', { simpleWords: true })).toContain(line); expect(await read('clownfish')).not.toContain(line);
  });
  it('is in the report and the teacher page', async () => {
    const r = await mountTool({ section: 'report', diveApproach: { guess: 'far', slow: [3, 3, 3], fast: [5, 5, 5] } }); expect(r.q('[data-rep-close]').textContent).toContain('3 m away on slow runs (3 runs) and 5 m away on fast runs');
    const m = await mountTool({ section: 'teacher' }); await click(m.q('[data-teacher-mini-open="close"]')); expect([m.data.section, m.data.diveAct]).toEqual(['explore', 'close']);
  });
  it('is among the keys the lab saves, in every copy', async () => { const { readFileSync } = await import('node:fs'); ['stem_lab/stem_lab_module.js', 'desktop/web-app/public/stem_lab/stem_lab_module.js'].forEach((f) => { const s = readFileSync(f, 'utf8'); ['diveWhatIf', 'diveApproach'].forEach((k) => expect(s, f).toContain("'" + k + "'")); }); });
  it('has no accessibility faults while running or after', async () => {
    const t = await open({ diveApproach: { guess: 'far', slow: [3, 3.2, 2.8], fast: [5, 4.6] } }); await click(t.q('[data-close-start="fast"]')); await hide(5.4);
    const res = await runIsolatedAxe('<main>' + t.q('[data-close-bar]').outerHTML + t.q('[data-dive-close]').outerHTML + '</main>'); expect(res.violations.map((v) => v.id)).toEqual([]);
  });
});

describe('light on the sand', () => {
  it('explains the dancing lines, and says so while a cloud is passing', async () => {
    const t = await mountTool(); await dive(t); await click(t.q('[data-dive-act="light"]')); const pane = t.q('[data-dive-pane="light"]'); expect(pane.hidden).toBe(false); expect(pane.textContent).toContain('works like a lens'); expect(t.q('[data-light-cloud]')).toBeNull();
    await act(async () => { engine.emit({ cloud: true }); }); expect(t.q('[data-light-cloud]').textContent).toContain('cloud is crossing the sun'); await act(async () => { engine.emit({ cloud: false }); }); expect(t.q('[data-light-cloud]')).toBeNull();
  });
});
