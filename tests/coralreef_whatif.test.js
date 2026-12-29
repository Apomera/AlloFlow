import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// "What if they vanished?": predict, take one group away, run the years, read the evidence. Driven against a stub
// engine, so what is checked is the words, the order of steps, what is saved, and that the dive is given back.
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
      let follow = null, what = null, state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
      const c = {
        canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state,
        emit(patch) { state = { ...state, ...patch }; options.onState(state); },
        focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(), setTimeOfDay: vi.fn(),
        setView: vi.fn((view) => c.emit({ view })), setPaused: vi.fn((paused) => c.emit({ paused })), setLight: vi.fn((on) => { if (!!on !== state.light) c.emit({ light: !!on }); }),
        setPhotoMode: vi.fn(), checkFrame: vi.fn(() => null), captureImage: vi.fn(() => null),
        findSpecies: (id) => (here(id) ? { uid: id + ':1', speciesId: id, distanceM: 4 } : null), followPicks: () => [],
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
async function open(seed, extra) { const t = await mountTool(seed, extra); await dive(t); await click(t.q('[data-dive-act="whatif"]')); return t; }
async function run(t, id, guess) { await click(t.q(`[data-what-pick="${id}"]`)); await click(t.q(`[data-what-guess="${guess}"]`)); await click(t.q('[data-what-start]')); }
async function finish() { await act(async () => { engine.setWhatIfTime(1); }); }
const E = (k, f) => f;

describe('the four experiments', () => {
  it('name animals this lab has, cite sources it can show, and claim a change only where a study stands behind it', () => {
    const W = X.dive.whatIf, words = W.words(E), ids = new Set(X.SPECIES_META.map((m) => m.id)); expect(W.LIST.map((w) => w.id)).toEqual(['grazers', 'cleaner', 'coral', 'sharks']);
    W.LIST.forEach((w) => { w.gone.forEach((id) => expect(ids.has(id), id).toBe(true)); expect(words[w.id].ask).toMatch(/\?$/); expect(words[w.id].real).toHaveLength(2); expect(w.sources.length).toBeGreaterThan(0); expect(w.answer === 'open' || w.meters.length > 0).toBe(true); });
    const sharks = W.LIST[3]; expect([sharks.answer, sharks.coral, sharks.weed, sharks.fish, sharks.meters.length]).toEqual(['open', undefined, undefined, undefined, 0]);
    expect(JSON.stringify(words)).not.toMatch(/[\u2013\u2014]/); W.SOURCES.forEach((s) => expect(s.url).toMatch(/^https:/));
  });
  it('thins about three in four kinds of fish when most corals die, and half of them by more than half (Jones 2004)', () => {
    const each = X.dive.whatIf.spec('coral').fish.each, n = Object.values(each), some = n.filter((s) => s > 0).length / n.length, half = n.filter((s) => s > 0.5).length / n.length;
    expect(n.length).toBeGreaterThan(25); expect(Math.abs(some - X.dive.whatIf.KINDS)).toBeLessThan(0.03); expect(Math.abs(half - 0.5)).toBeLessThan(0.03); expect(each.blue_green_chromis, 'lives in branching coral').toBeGreaterThan(0.5); expect(each.reef_manta).toBe(0);
  });
  it('keeps only real predictions from a saved file', () => {
    expect(X.dive.whatIf.saved([{ id: 'grazers', guess: 'less' }, { id: 'grazers', guess: 'more' }, { id: 'whales', guess: 'less' }, { id: 'coral', guess: 'boom' }, null])).toEqual([{ id: 'grazers', guess: 'less' }]); expect(X.dive.whatIf.saved('x')).toEqual([]);
  });
});

describe('running one', () => {
  it('asks for a prediction first, then saves it, runs by day and shows only what was measured', async () => {
    const t = await open({ diveTime: 'dusk' }); await click(t.q('[data-what-pick="grazers"]')); expect(t.q('[data-what-start]').disabled).toBe(true);
    await run(t, 'grazers', 'same'); expect(engine.setWhatIf.mock.calls.at(-1)[0]).toMatchObject({ id: 'grazers', gone: expect.arrayContaining(['parrotfish', 'long_spined_urchin']) });
    expect(t.data.diveWhatIf).toEqual([{ id: 'grazers', guess: 'same' }]); expect(t.data.diveTime).toBe('day'); expect(t.q('[data-what-bar]').dataset.whatBar).toBe('grazers'); expect(document.activeElement.textContent).toBe('Without the grazers');
    expect([...t.host.querySelectorAll('[data-what-meter]')].map((m) => m.dataset.whatMeter)).toEqual(['weed:5', 'coral:55']); expect(t.q('[data-what-found]')).toBeNull(); expect(t.q('[data-what-paused]')).toBeTruthy();
    await finish(); expect(t.q('[data-what-found]').textContent).toContain('You predicted: About the same.'); expect(t.q('[data-what-found]').textContent).toContain('Jamaica');
    t.q('[data-what-end]').focus(); await click(t.q('[data-what-end]')); await act(async () => new Promise((r) => setTimeout(r, 160))); expect(document.activeElement, 'the keyboard goes back to the dive').toBe(t.q('canvas[role="application"]'));
    expect(engine.setWhatIf.mock.calls.at(-1)[0]).toBeNull(); expect(t.q('[data-what-bar]')).toBeNull(); expect(t.data.diveTime, 'the hour comes back').toBe('dusk'); expect(t.q('[data-what-paused]')).toBeNull();
  });
  it('puts the story in order one cause at a time', async () => {
    const t = await open(); await run(t, 'cleaner', 'less'); await finish(); const step = (i) => click(t.q('[data-what-step="' + i + '"]'));
    await step(2); expect(t.q('[data-what-order]').textContent).toContain('Not yet.'); for (const i of [0, 1, 2, 3]) await step(i);
    expect(t.q('[data-what-order]').dataset.whatOrder).toBe('4'); expect([...t.host.querySelectorAll('[data-what-step]')].map((b) => b.dataset.whatStep)).toEqual(['0', '1', '2', '3']);
  });
  it('does not pretend to know about sharks, and compares predictions once there are two', async () => {
    const t = await open(); await run(t, 'cleaner', 'less'); await finish(); expect(t.q('[data-what-table]')).toBeNull(); await run(t, 'sharks', 'more').catch(() => {});
    if (!t.data.diveWhatIf.some((r) => r.id === 'sharks')) { await click(t.q('[data-what-end]')); await run(t, 'sharks', 'more'); }
    await finish(); const text = t.q('[data-what-found]').textContent; expect(text).toContain('Nobody knows for sure'); expect(text).toContain('That could turn out to be right.'); expect(t.q('[data-what-order]')).toBeNull(); expect(t.host.querySelectorAll('[data-what-meter]')).toHaveLength(0);
    expect(t.q('[data-what-table]').textContent).toContain('Scientists do not agree');
  });
  it('gives way when another activity starts', async () => {
    const t = await open(); await run(t, 'coral', 'less'); await click(t.q('[data-dive-act="tour"]')); await click(t.q('[data-tour-start]'));
    expect(t.q('[data-what-bar]')).toBeNull(); expect(t.q('[data-dive-tour]')).toBeTruthy(); expect(engine.getWhatIf()).toBeNull();
  });
});

describe('around it', () => {
  it('starts only on the healthy reef and offers the way there', async () => {
    const t = await open({ diveSiteId: 'damaged' }); expect(t.q('[data-dive-whatif]').dataset.diveWhatif).toBe('elsewhere'); await click(t.q('[data-what-healthy]')); expect(t.data.diveSiteId).toBe('healthy'); expect(t.q('[data-what-pick="grazers"]') || t.q('[data-dive-activities]')).toBeTruthy();
  });
  it('is in the report, the teacher page and the food web case', async () => {
    const saved = [{ id: 'grazers', guess: 'more' }, { id: 'sharks', guess: 'less' }], r = await mountTool({ section: 'report', diveWhatIf: saved });
    expect(r.q('[data-rep-whatif]').textContent).toContain('Without the grazers. I predicted: More coral. Real studies: Less coral.');
    const m = await mountTool({ section: 'teacher' }); await click(m.q('[data-teacher-mini-open="whatif"]')); expect([m.data.section, m.data.diveAct]).toEqual(['explore', 'whatif']);
    const t = await open(); await run(t, 'grazers', 'less'); await finish(); await click(t.q('[data-what-case]')); expect([t.data.section, t.data.sciTopic, t.data.sciWeb.caseId]).toEqual(['science', 'web', 'grazers']);
  });
  it('has no accessibility faults while running or after', async () => {
    const t = await open(); await run(t, 'coral', 'same'); await finish(); const res = await runIsolatedAxe('<main>' + t.q('[data-what-bar]').outerHTML + t.q('[data-dive-whatif]').outerHTML + '</main>'); expect(res.violations.map((v) => v.id)).toEqual([]);
  });
});
