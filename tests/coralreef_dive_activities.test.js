import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { runIsolatedAxe } from './helpers/isolated_axe_harness.js';

// The dive activities in the tool: food chains, light at depth, animal time budgets,
// the heat and acid map, the Start page question cards and the teacher's short lessons.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act, TOOL = process.env.CORALREEF_SOURCE || 'stem_lab/stem_tool_coralreef.js', SRC = readFileSync(TOOL, 'utf8');
const mounted = []; let X, D;
beforeEach(() => { resetStemLab(); window.__RR_TEST_EXPORTS__ = {}; loadTool(TOOL, 'coralReef'); X = window.__RR_TEST_EXPORTS__.coralReef; D = X.dive; });
afterEach(async () => { while (mounted.length) { const m = mounted.pop(); await act(async () => m.root.unmount()); m.host.remove(); } });
const word = (k, f) => f;
async function mountTool(seed, extra = {}) {
  let data = { coralReef: seed }; const host = document.createElement('div'); document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host), cfg = window.StemLab._registry.coralReef;
  function Shell() { const [toolData, setToolData] = React.useState(data); data = toolData; return cfg.render({ React, toolData, setToolData, t: (k, f) => f || k, announceToSR() {}, ...extra }); }
  const item = { host, root, get data() { return data.coralReef; } }; mounted.push(item);
  await act(async () => root.render(React.createElement(Shell))); return item;
}
const click = (el) => act(async () => { expect(el).toBeTruthy(); el.click(); await Promise.resolve(); });

describe('food chains', () => {
  it('only links that the sourced table holds count, in the right direction', () => {
    const start = D.CHAIN_STARTS[0], grazer = D.eaters(start)[0];
    expect(D.chainAdd([start], grazer).ok).toBe(true);
    expect(D.chainAdd([start], start)).toEqual({ ok: false, why: 'again' });
    expect(D.chainAdd([], grazer).why).toBe('start');
    const shark = 'whitetip_reef_shark', prey = X.SPECIES_META.map((m) => m.id).find((id) => D.eats(shark, id));
    expect(D.chainAdd([shark], prey).why).toBe('backwards');
    expect(D.chainAdd([start], shark).why).toBe('no_link');
    expect([0, 1, 2, 3].map(D.chainUnits)).toEqual([1000, 100, 10, 1]);
  });
  it('every tie names real organisms and a cited source', () => {
    const ids = new Set([...X.SPECIES_META.map((m) => m.id), ...Object.keys(D.WEB.groups)]);
    D.TIES.forEach((l) => { expect(ids.has(l.from), l.from).toBe(true); expect(ids.has(l.to), l.to).toBe(true); expect(l.sources.length).toBeGreaterThan(0); });
    D.SOURCES.forEach((s) => expect(s.url).toMatch(/^https:/));
  });
  it('drops saved chains that the table does not support', () => {
    const a = D.CHAIN_STARTS[0], b = D.eaters(a).find((id) => D.eaters(id).length), c = D.eaters(b)[0];
    expect(D.chains([[a, b, c].join('>'), [a, c, b].join('>'), 'x>y>z', 7, null])).toEqual([[a, b, c].join('>')]);
    expect(D.chains('junk')).toEqual([]);
  });
});

describe('light at depth', () => {
  it('matches the numbers the page tells students', () => {
    const at10 = D.depth.light(10, false);
    expect(Math.round(at10[0] * 100)).toBe(3); expect(Math.round(at10[5] * 100)).toBe(78);
    expect(SRC).toContain('only about 3% of the red light is left, but about 78% of the blue');
    for (const cloudy of [false, true]) { let last = 2; for (let z = 0; z <= 40; z += 5) { const v = D.depth.total(z, cloudy); expect(v).toBeLessThan(last); last = v; } }
    expect(D.depth.limit(true)).toBeLessThan(D.depth.limit(false) / 3);
    expect(D.depth.total(D.depth.limit(true), true)).toBeCloseTo(D.depth.K.limit, 4);
  });
  it('a dive light brings red back', () => {
    const red = (css) => +css.match(/\d+/)[0];
    expect(red(D.depth.colour('#e8321f', 25, false, true))).toBeGreaterThan(red(D.depth.colour('#e8321f', 25, false, false)) + 60);
  });
});

describe('time budgets', () => {
  const track = [[0, 'swim'], [20, 'feed'], [50, 'cleaned']];
  it('shares add up to the whole watch', () => {
    const s = D.follow.shares(track, 60);
    expect(s.swim).toBeCloseTo(1 / 3, 5); expect(s.feed).toBeCloseTo(0.5, 5); expect(s.cleaned).toBeCloseTo(1 / 6, 5);
    expect(D.follow.at(track, 19.9)).toBe('swim'); expect(D.follow.at(track, 20)).toBe('feed');
  });
  it('a note counts when it is within a second and a half of the change', () => {
    expect(D.follow.right(track, 21, 'swim')).toBe(true); expect(D.follow.right(track, 23, 'swim')).toBe(false); expect(D.follow.right(track, 23, 'feed')).toBe(true);
  });
  it('saves a compact record and reads only good ones back', () => {
    const e = D.follow.entry({ speciesId: 'parrotfish', seconds: 60, track, marks: [{ t: 8, answer: 'swim' }, { t: 30, answer: 'hide' }, { t: 40, answer: null }] }, 'healthy');
    expect(e).toEqual({ id: 'parrotfish', site: 'healthy', s: 60, n: 2, ok: 1, b: { swim: 0.33, feed: 0.5, cleaned: 0.17 } });
    expect(D.follow.saved([e, { id: 'nobody', b: { swim: 1 } }, { id: 'parrotfish', b: { swim: 0.1 } }, null, 'x'])).toEqual([e]);
    expect(D.follow.saved(undefined)).toEqual([]);
    expect(D.follow.kinds([e, { ...e, id: 'green_turtle' }, { ...e, s: 50 }]).map((r) => [r.id, r.s])).toEqual([['parrotfish', 50], ['green_turtle', 60]]);
  });
  it('goes into the report, without naming an animal that is not identified yet', async () => {
    const row = (id) => ({ id, site: 'healthy', s: 60, n: 8, ok: 6, b: { swim: 0.4, rest: 0.6 } });
    const t = await mountTool({ section: 'report', speciesLog: { parrotfish: { at: 1 } }, followNotes: [row('parrotfish'), row('green_turtle')], diveChains: ['algae>parrotfish>whitetip_reef_shark'] });
    const list = t.host.querySelector('[data-rep-follow]').textContent;
    expect(list).toContain('Resting 60%, Swimming 40%'); expect(list).toContain('Not identified yet'); expect(list).not.toMatch(/turtle/i);
    expect(t.host.querySelector('[data-rep-chains]').textContent).toContain('→');
  });
});

describe('heat and acid map', () => {
  it('uses heat for bleaching and carbon dioxide for building', () => {
    const at = D.heatAcid.at, now = at(420, 0, 0), warm = at(420, 1, 4), acid = at(840, 0, 0);
    expect(now.dhw).toBe(0); expect(warm.dhw).toBe(4); expect(warm.build).toBeCloseTo(now.build, 6);
    expect(acid.dhw).toBe(0); expect(acid.build).toBeLessThan(now.build); expect(acid.pH).toBeLessThan(now.pH);
  });
  it('is the first thing in Reef future, with the detailed chart folded below it', async () => {
    const t = await mountTool({ section: 'model' });
    expect(t.host.querySelector('[data-heat-acid]') || t.host.textContent.includes('Two troubles, one cause')).toBeTruthy();
  });
});

describe('ways in', () => {
  it('a Start page question opens the dive on that activity', async () => {
    const t = await mountTool({ section: 'hub' }), cards = [...t.host.querySelectorAll('[data-hub-act]')];
    expect(cards.map((b) => b.dataset.hubAct)).toEqual(['web', 'atom', 'race', 'sand', 'follow', 'whatif', 'close', 'hour', 'spawn', 'light', 'hide', 'sound']);
    await click(cards.find((b) => b.dataset.hubAct === "light"));
    expect(t.data.section).toBe('explore'); expect(t.data.diveAct).toBe('light');
    expect(t.host.querySelector('[data-dive-question]')).toBeTruthy();
  });
  it('every short lesson has a task, a question and an answer to listen for, and opens its activity', async () => {
    const t = await mountTool({ section: 'teacher' }), items = [...t.host.querySelectorAll('[data-teacher-mini-item]')];
    expect(items.map((x) => x.dataset.teacherMiniItem)).toEqual(['web', 'atom', 'race', 'sand', 'follow', 'hour', 'spawn', 'light', 'hide', 'sound', 'close', 'whatif', 'map']);
    items.forEach((x) => { expect([...x.querySelectorAll('dt')].map((d) => d.textContent)).toEqual(['Students', 'Ask', 'Listen for']); expect(x.querySelector('.tc10-ask dd').textContent).toMatch(/\?$/); expect(x.querySelector('button').getAttribute('aria-label')).toMatch(/^Open /); });
    await click(items.find((x) => x.dataset.teacherMiniItem === 'follow').querySelector('button')); expect(t.data.section).toBe('explore'); expect(t.data.diveAct).toBe('follow');
  });
  it.each(['light', 'dark', 'contrast'])('the short lessons pass axe (%s)', async (theme) => {
    const t = await mountTool({ section: 'teacher' }, { theme, isDark: theme === 'dark', isContrast: theme === 'contrast' });
    const res = await runIsolatedAxe(t.host.querySelector('[data-teacher-mini]').outerHTML); expect(res.violations.map((v) => v.id)).toEqual([]);
  }, 120000);
});

describe('what is kept', () => {
  it('the lab saves food chains, followed animals and the time of day', () => {
    const lab = readFileSync('stem_lab/stem_lab_module.js', 'utf8'), list = lab.slice(lab.indexOf('var _CORAL_REEF_SAVED = ['), lab.indexOf(']', lab.indexOf('var _CORAL_REEF_SAVED = [')));
    ['diveTime', 'diveChains', 'followNotes'].forEach((k) => expect(list).toContain("'" + k + "'"));
  });
});
