import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// "The race for space": six kinds of coral on one patch, with storms. The averages on the page come from the model, so the
// model is run again here; then the page is walked the way a student would use it.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act, TOOL = process.env.CORALREEF_SOURCE || 'stem_lab/stem_tool_coralreef.js', mounted = []; let engine, X, here;
beforeEach(() => {
  resetStemLab(); window.__RR_TEST_EXPORTS__ = {}; window.THREE = { stub: true }; window.Reef3DSpecies = { version: '1.0.0', create: () => ({}) }; engine = null; here = () => true;
  window.Reef3DExplore = { version: '1.0.0', shifts: { day: ['parrotfish'], night: ['lionfish'] }, mount: vi.fn((canvas, options) => {
    let follow = null, state = { ready: true, paused: false, view: 'third', light: false, diver: { depthM: 8, headingDeg: 90 }, focused: null, nearby: [], moments: [] };
    const c = { canvas, options, dispose: vi.fn(), setInput: vi.fn(), resize: vi.fn(), getState: () => state, emit(patch) { state = { ...state, ...patch }; options.onState(state); }, focus: vi.fn(), swimTo: vi.fn(), focusNext: vi.fn(), focusPrevious: vi.fn(), clearFocus: vi.fn(), setTimeOfDay: vi.fn(), setView: vi.fn(), setPaused: vi.fn((paused) => c.emit({ paused })), setLight: vi.fn(),
      setPhotoMode: vi.fn(), checkFrame: vi.fn(() => null), captureImage: vi.fn(() => null), findSpecies: (id) => (here(id) ? { uid: id + ':1', speciesId: id, distanceM: 4 } : null), followPicks: () => [], setWeb: vi.fn(), getWeb: () => null, colonies: () => ({ table: 120, boulder: 90 }), visitColony: vi.fn((k) => { follow = { uid: null, speciesId: null, seconds: 0, track: [], colony: k }; return true; }), setFollow: vi.fn((uid) => { follow = uid ? { uid, speciesId: uid.split(':')[0], seconds: 0, act: 'swim', track: [[0, 'swim']] } : null; return !!uid; }), getFollow: () => follow };
    engine = c; options.onState(state); return c;
  }) };
  loadTool(TOOL, 'coralReef'); X = window.__RR_TEST_EXPORTS__.coralReef;
});
afterEach(async () => { while (mounted.length) { const m = mounted.pop(); await act(async () => m.root.unmount()); m.host.remove(); } delete window.Reef3DExplore; delete window.Reef3DSpecies; delete window.THREE; vi.restoreAllMocks(); });
async function mountTool(seed = {}) {
  let data = { coralReef: { section: 'explore', ...seed } }; const said = [], host = document.createElement('div'); document.body.appendChild(host); const root = ReactDOMClient.createRoot(host), cfg = window.StemLab._registry.coralReef;
  function Shell() { const [toolData, setToolData] = React.useState(data); data = toolData; return cfg.render({ React, toolData, setToolData, t: (k, f) => f || k, announceToSR: (m) => said.push(m) }); }
  const item = { host, root, said, get data() { return data.coralReef; }, q: (s) => host.querySelector(s), all: (s) => [...host.querySelectorAll(s)] }; mounted.push(item); await act(async () => root.render(React.createElement(Shell))); return item;
}
const click = (el) => act(async () => { expect(el).toBeTruthy(); el.click(); await Promise.resolve(); });
async function open(seed) { const t = await mountTool(seed); await click(t.all('button').find((b) => b.textContent.trim() === 'Start the dive')); await click(t.q('[data-dive-act="race"]')); return t; }

const type = (el, v) => act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); await Promise.resolve(); });
async function race(t, storm) { await click(t.q('[data-race-storm="' + storm + '"]')); await type(t.q('[data-race-slider]'), 60); }
const kindsOf = (r) => X.dive.race.kinds(r.years[60].cover);
const average = (every, top, n) => { let s = 0; for (let i = 1; i <= n; i++) s += kindsOf(X.dive.race.run(every, top, i)); return s / n; };

describe('the model', () => {
  it('gives the averages that the page draws', () => {
    const R = X.dive.race.K; [['slope', false], ['top', true]].forEach(([k, top]) => R.storms.forEach((e) => expect(Math.abs(average(e, top, 60) - R.mean[k][e]), k + ' ' + e).toBeLessThan(0.45)));
  }, 60000);
  it('peaks at a storm now and then on the slope, and keeps most kinds without storms at the top', () => {
    const m = X.dive.race.K.mean; [0, 30, 1].forEach((e) => expect(m.slope[12]).toBeGreaterThan(m.slope[e] + 1)); expect(m.slope[4]).toBeGreaterThan(m.slope[1] + 1); expect(m.top[0]).toBeGreaterThan(m.slope[0] + 2); expect(m.top[1]).toBeLessThan(3);
  });
  it('lets table corals win a quiet slope and tough corals outlast yearly storms, as the page says', () => {
    const K = X.dive.race.K.kinds.map((k) => k.id), sum = (e, ids) => { let s = 0; for (let i = 1; i <= 20; i++) { const c = X.dive.race.run(e, false, i).years[60].cover; ids.forEach((id) => { s += c[K.indexOf(id)] / 20; }); } return s; };
    expect(sum(0, ['table'])).toBeGreaterThan(0.6); expect(sum(1, ['boulder', 'brain'])).toBeGreaterThan(sum(1, ['table', 'staghorn', 'cauliflower', 'galaxy']) * 2); expect(sum(1, K), 'mostly bare rock').toBeLessThan(0.35);
  });
  it('repeats exactly for the same number, has storms about as often as it says, and never covers more than the patch', () => {
    const run = X.dive.race.run, a = run(12, false, 7), b = run(12, false, 7); expect(a.years.map((y) => y.cover)).toEqual(b.years.map((y) => y.cover)); expect(run(12, false, 8).years[60].cover).not.toEqual(a.years[60].cover); expect(a.years).toHaveLength(61);
    [30, 12, 4, 1].forEach((e) => { let n = 0; for (let i = 1; i <= 40; i++) n += run(e, false, i).years.findIndex((y) => y.storm) / 40; expect(n, 'the wait for the first storm, every ' + e).toBeGreaterThan(e * 0.85); expect(n).toBeLessThan(e * 1.15); }); expect(run(0, false, 3).years.some((y) => y.storm)).toBe(false);
    a.years.forEach((y) => { const n = Array.from(y.cells).filter(Boolean).length / y.cells.length; expect(y.cover.reduce((p, q) => p + q, 0)).toBeCloseTo(n, 9); Array.from(y.cells).forEach((c) => { if (c && !(a.kinds[c] >= 0 && a.kinds[c] < 6)) throw new Error('colony without a kind'); }); });
  });
  it('reads only good saved results back', () => {
    const S = X.dive.race.saved; expect(S(undefined)).toEqual({ guess: null, runs: [] }); expect(S({ guess: 'x', runs: ['slope:12:5:4', 'slope:13:5:4', 'top:0:9:7', 'moon:0:1:1', 7, null, 'top:0:9:6'] })).toEqual({ guess: null, runs: [{ top: false, every: 12, seed: 5, kinds: 4 }, { top: true, every: 0, seed: 9, kinds: 6 }] });
    const many = { guess: 'some', runs: Array.from({ length: 90 }, (_, i) => 'slope:4:' + (i + 1) + ':3') }; expect(S(many).runs).toHaveLength(X.dive.race.K.keep); expect(S(X.dive.race.text(S(many)))).toEqual(S(many));
  });
  it('draws one picture per year, with bare rock, colonies and the chosen kind set apart', () => {
    const px = []; const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (img) => px.push(img.data) }, canvas = { getContext: () => ctx }, r = X.dive.race.run(4, false, 3), D = X.dive.race.draw;
    expect(D(canvas, r.years[60], r.kinds, null)).toBe(true); expect(D(canvas, r.years[10], r.kinds, null)).toBe(true); expect(D(canvas, r.years[60], r.kinds, 5)).toBe(true); expect(D({ getContext: () => null }, r.years[0], r.kinds, null)).toBe(false); expect(D(null, r.years[0], r.kinds, null)).toBe(false);
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++; return n / (a.length / 4); }; expect(diff(px[0], px[1])).toBeGreaterThan(0.2); expect(diff(px[0], px[2])).toBeGreaterThan(0.2); for (let i = 3; i < px[0].length; i += 4001 * 4) expect(px[0][i]).toBe(255);
  });
});

describe('the page', () => {
  it('asks for a prediction first, runs the years, and counts a patch once, when its 60 years are over', async () => {
    const t = await open(); expect(t.q('[data-race-storm]')).toBeNull(); await click(t.q('[data-race-guess="never"]')); expect(t.data.diveRace).toEqual({ guess: 'never', runs: [] }); await click(t.q('[data-race-storm="12"]')); expect(t.q('[data-race-year]').dataset.raceYear).toBe('0'); expect(t.q('[data-race-play]').dataset.racePlay).toBe('on');
    await act(async () => new Promise((r) => setTimeout(r, 420))); expect(+t.q('[data-race-year]').dataset.raceYear, 'the years run by themselves').toBeGreaterThan(0); expect(t.data.diveRace.runs).toEqual([]); await click(t.q('[data-race-play]')); const y = t.q('[data-race-year]').dataset.raceYear; await act(async () => new Promise((r) => setTimeout(r, 300))); expect(t.q('[data-race-year]').dataset.raceYear, 'paused').toBe(y);
    await type(t.q('[data-race-slider]'), 60); expect(t.data.diveRace.runs).toHaveLength(1); await type(t.q('[data-race-slider]'), 20); await type(t.q('[data-race-slider]'), 60); expect(t.data.diveRace.runs, 'looking back does not count twice').toHaveLength(1);
    const [, , seed, kinds] = t.data.diveRace.runs[0].split(':').map(Number); expect(kindsOf(X.dive.race.run(12, false, seed))).toBe(kinds); expect(t.q('[data-race-result]').textContent).toContain(kinds + ' of 6'); expect(t.said.filter((m) => m.includes(kinds + ' of 6')), 'read aloud once').toHaveLength(1); expect(t.q('[data-race-result]').closest('[role="status"],[aria-live]')).toBeNull(); expect(t.all('[data-race-dot]')).toHaveLength(1);
  });
  it('holds the finding, the average and the studies back until three choices were tested', async () => {
    const t = await open(); await click(t.q('[data-race-guess="some"]')); for (const e of [0, 0, 12]) await race(t, e); expect(t.q('[data-race-found]')).toBeNull(); expect(t.q('[data-race-mean]')).toBeNull(); expect(t.q('[data-race-real]')).toBeNull(); expect(t.q('[data-race-top]')).toBeNull(); expect(t.data.diveRace.runs.map((r) => r.split(':')[2])).toHaveLength(3); expect(new Set(t.data.diveRace.runs).size, 'each run is a new patch').toBe(3);
    await race(t, 1); expect(t.q('[data-race-found]').dataset.raceFound).toBe('match'); expect(t.q('[data-race-mean]')).toBeTruthy(); expect(t.q('[data-race-real]').textContent).toContain('Heron Island'); expect(t.q('[data-race-guess="never"]').disabled, 'the prediction stands').toBe(true);
    await click(t.q('[data-race-move]')); expect(t.q('[data-race-place]').dataset.racePlace).toBe('top'); expect(t.q('[data-race-year]')).toBeNull(); await act(async () => new Promise((r) => setTimeout(r, 90))); expect(document.activeElement.textContent).toContain('How often'); await race(t, 0); expect(t.q('[data-race-found-top]')).toBeNull(); await race(t, 12); expect(t.q('[data-race-found-top]')).toBeTruthy(); expect(t.q('[data-race-found]')).toBeNull(); expect(t.data.diveRace.runs.filter((r) => r.startsWith('top:'))).toHaveLength(2);
    await click(t.q('[data-race-top="false"]')); expect(t.all('[data-race-dot]')).toHaveLength(4);
  });
  it('visits a colony by day, works out its age, and gives the dive back', async () => {
    const t = await open({ diveTime: 'dusk' }); expect(t.all('[data-race-meet]').map((b) => b.dataset.raceMeet), 'only kinds that live here').toEqual(['table', 'boulder']); await click(t.q('[data-race-meet="boulder"]')); expect(engine.visitColony).toHaveBeenCalledWith('boulder'); expect(t.data.diveTime).toBe('day'); const bar = () => t.q('[data-meet-bar]'); expect(bar().textContent).toContain('90 cm'); expect(bar().textContent).not.toContain('years old'); expect(t.q('[data-peek-bar]')).toBeNull();
    await click(t.q('[data-meet-work]')); expect(bar().textContent).toContain('45 cm'); expect(bar().textContent).toContain('23 to 150 years'); await click(t.q('[data-meet-to="table"]')); expect(bar().dataset.meetBar).toBe('table'); expect(bar().textContent, 'each colony asks again').not.toContain('at least'); await click(t.q('[data-meet-work]')); expect(bar().textContent).toContain('at least 6 years');
    await click(t.q('[data-meet-end]')); expect(bar()).toBeNull(); expect(engine.getFollow()).toBeNull(); expect(t.data.diveTime).toBe('dusk');
  });
  it('changes places cleanly with the look at a swimmer and the guided dive', async () => {
    const t = await open(); await click(t.q('[data-race-meet="table"]')); await click(t.q('[data-dive-act="hide"]')); expect(t.q('[data-dive-act="hide"]').textContent).not.toContain('On now'); await click(t.q('[data-hide-peek="side"]')); expect(t.q('[data-meet-bar]')).toBeNull(); expect(t.q('[data-peek-bar]')).toBeTruthy(); expect(engine.getFollow().uid).toBe('reef_manta:1');
    await click(t.q('[data-dive-act="race"]')); await click(t.q('[data-race-meet="table"]')); expect(t.q('[data-peek-bar]')).toBeNull(); expect(t.q('[data-meet-bar]')).toBeTruthy(); await click(t.q('[data-dive-act="tour"]')); await click(t.q('[data-tour-start]')); expect(t.q('[data-meet-bar]')).toBeNull(); expect(t.q('[data-dive-tour]')).toBeTruthy(); expect(engine.getFollow()).toBeTruthy();
  });
  it('goes into the lab report, one line for each choice', async () => {
    const t = await mountTool({ section: 'report', diveRace: { guess: 'some', runs: ['slope:12:5:4', 'slope:12:6:5', 'top:0:9:5'] } }); expect([...t.all('[data-rep-race] li')].map((l) => l.textContent)).toEqual(['Slope. Large storms: About every 12 years. Kinds left after 60 years: 4, 5', 'Top of the reef. Large storms: Never. Kinds left after 60 years: 5']);
  });
  it('has no accessibility faults, shares no id, and names its sources', async () => {
    const t = await open(); await click(t.q('[data-race-guess="often"]')); for (const e of [0, 4, 1]) await race(t, e); await click(t.q('[data-race-kind="boulder"]')); expect(t.q('[data-race-kind="boulder"]').getAttribute('aria-pressed')).toBe('true'); await click(t.q('[data-race-meet="table"]')); await click(t.q('[data-meet-work]'));
    const ids = t.all('[id]').map((n) => n.id).filter(Boolean); expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]); const res = await runIsolatedAxe('<main>' + t.q('[data-meet-bar]').outerHTML + t.q('[data-dive-race]').outerHTML + '</main>'); expect(res.violations.map((v) => v.id + ' ' + v.nodes[0].html.slice(0, 160))).toEqual([]);
    X.dive.race.SOURCES.forEach((s) => { expect(s.url).toMatch(/^https:\/\//); expect(t.q('[data-dive-race] details').textContent).toContain(s.text.slice(0, 40)); });
  });
});
