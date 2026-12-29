// @vitest-environment jsdom
// Scale Explorer, the second set of activities: the mystery hunt, powers-of-ten
// practice, the walkable model, all of time squeezed, the ladder of time, and
// mass against size. First the logic, checked against the ladder and against
// outside facts; then the panels in the mounted tool.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let X, byId;
beforeAll(() => {
  resetStemLab(); loadTool('stem_lab/stem_tool_scaleexplorer.js', 'scaleExplorer'); X = window.__ScaleExplorerPure;
  byId = Object.fromEntries(X.sizes.map((i) => [i.id, i]));
});
const seeded = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const find = (list, id) => list.find((x) => x.id === id);

describe('Find the mystery thing', () => {
  it('halving what is left always finds it within the number of guesses the panel promises', () => {
    for (const set of X.sortSets) {
      const pool = X.mysteryPool(X.sizes, set.id), most = X.halvingGuesses(pool.length);
      for (const target of pool) {
        let game = { level: 'far', set: set.id, pool: pool.map((i) => i.id), target: target.id, guesses: [], clue: false, done: '' }, n = 0;
        for (; n < 50; n++) {
          const { ids } = X.mysteryRange(game), guess = ids[Math.floor((ids.length - 1) / 2)];
          expect(ids, target.id).toContain(target.id);
          game = { ...game, guesses: game.guesses.concat(guess) };
          if (guess === target.id) { n++; break; }
        }
        expect(n, set.id + ' ' + target.id).toBeLessThanOrEqual(most);
      }
    }
    expect([1, 2, 3, 4, 7, 8, 63, 64].map(X.halvingGuesses)).toEqual([1, 2, 2, 3, 3, 4, 6, 7]);
  });
  it('tells the truth about which way and how far, and never holds two things of one size', () => {
    const game = { pool: ['flea', 'human', 'earth'], target: 'human', guesses: [] };
    expect(X.mysteryStep(game, 'flea', byId)).toEqual({ id: 'flea', dir: 1, powers: 3 });
    expect(X.mysteryStep(game, 'earth', byId)).toEqual({ id: 'earth', dir: -1, powers: 7 });
    expect(X.mysteryStep(game, 'human', byId).dir).toBe(0);
    const twin = X.sizes.map((i) => (i.id === 'human' ? { ...i, size: byId.door.size } : i));
    const sizes = X.mysteryPool(twin, 'all').map((i) => i.size);
    expect(new Set(sizes).size).toBe(sizes.length);
    expect(X.startMystery(X.sizes, 'nonsense', 'nonsense', seeded(3))).toMatchObject({ level: 'far', set: 'all', done: '' });
    expect(X.startMystery([byId.human], 'far', 'all')).toBeNull();
  });
});

describe('Write it in powers of ten', () => {
  it('every question is true to the ladder, and its own answer is marked right', () => {
    for (const level of X.notationLevels) for (let seed = 1; seed <= 150; seed++) {
      const q = X.buildNotation(X.sizes, level.id, seeded(seed)), where = level.id + ' seed ' + seed, value = q.tenths / 10 * 10 ** q.e;
      const truth = level.id === 'ratio' ? byId[q.id].size / byId[q.other].size : byId[q.id].size;
      expect(Math.abs(value / truth - 1), where).toBeLessThan(0.1);
      expect(q.tenths, where).toBeGreaterThanOrEqual(10); expect(q.tenths, where).toBeLessThan(100);
      expect(X.judgeNotation(q, String(q.tenths / 10), String(q.e)), where).toEqual({ ok: true, fault: '' });
      if (q.shown) expect(Number(q.shown.replace(/,/g, '')) * 10 ** (q.unitE || 0) / value, where).toBeCloseTo(1, 9);
      if (q.choices) { expect(new Set(q.choices.map((c) => c.text)).size, where).toBe(3); expect(q.choices.filter((c) => c.e === q.e), where).toHaveLength(1); }
    }
  });
  it('the ratio questions come out exactly from the two rounded lengths on screen', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const q = X.buildNotation(X.sizes, 'ratio', seeded(seed)), two = (n) => Number(n.toExponential(1));
      expect(two(byId[q.id].size) / two(byId[q.other].size) / (q.tenths / 10 * 10 ** q.e)).toBeCloseTo(1, 9);
    }
  });
  it('writes numbers out in full without float noise', () => {
    expect([[75, -6], [10, -9], [25, 0], [10, 3], [13, 7], [11, 2], [28, -10], [99, 1]].map((a) => X.plainNumber(...a))).toEqual(['0.0000075', '0.000000001', '2.5', '1,000', '13,000,000', '110', '0.00000000028', '99']);
  });
  it('names the slip that was made', () => {
    const q = { tenths: 75, e: -6 }, fault = (a, n) => X.judgeNotation(q, a, n).fault;
    expect(X.judgeNotation(q, '7.5', '−6').ok).toBe(true); expect(X.judgeNotation(q, ' 7,5 ', '-6').ok).toBe(true); expect(X.judgeNotation(q, '7.50', '-6').ok).toBe(true);
    expect(fault('7.5', '6')).toBe('sign'); expect(X.judgeNotation(q, '7.5', '-4')).toEqual({ ok: false, fault: 'places', off: 2 });
    expect(fault('75', '-7')).toBe('coefficient'); expect(fault('0.75', '-5')).toBe('coefficient'); expect(X.judgeNotation(q, '75', '-6')).toEqual({ ok: false, fault: 'places', off: 1 });
    expect(fault('5.7', '-6')).toBe('digits'); expect(fault('5.7', '3')).toBe('both'); expect(fault('-7.5', '-6')).toBe('digits');
    for (const [a, n] of [['', '-6'], ['7.5', ''], ['seven', '-6'], ['7.5', '1.5'], ['1e3', '2'], [null, undefined]]) expect(fault(a, n)).toBe('blank');
  });
});

describe('Walk the model', () => {
  it('keeps gaps and sizes on one scale, in order, ending exactly at the end', () => {
    for (const walk of X.walks) for (const end of walk.ends) for (const place of X.walkPlaces) {
      const plan = X.walkPlan(walk.id, end, place.len), where = walk.id + '/' + end + '/' + place.id;
      expect(plan.stops[plan.stops.length - 1], where).toMatchObject({ id: end, share: 1 });
      expect(plan.stops[plan.stops.length - 1].at, where).toBeCloseTo(place.len, 6);
      plan.stops.forEach((s, i) => { expect(s.at, where).toBeGreaterThan(i ? plan.stops[i - 1].at : 0); expect(s.at / find(walk.stops, s.id).at / plan.factor, where).toBeCloseTo(1, 9); });
      expect(plan.start / walk.start.size / plan.factor, where).toBeCloseTo(1, 9);
      const choices = X.walkChoices(plan);
      expect(choices, where).toHaveLength(3); expect(choices.filter((c) => c.right), where).toHaveLength(1);
      expect(choices.every((c, i) => !i || c.len / choices[i - 1].len > 1.1), where).toBe(true);
    }
  });
  it('agrees with the ladder wherever the two name the same thing', () => {
    const solar = find(X.walks, 'solar'), moon = find(X.walks, 'moon'), stars = find(X.walks, 'stars'), atom = find(X.walks, 'atom');
    expect(solar.start.size).toBe(byId.sun.size); expect(find(solar.stops, 'earth').at).toBe(byId.au.size); expect(find(solar.stops, 'earth').size / byId.earth.size).toBeCloseTo(1, 3);
    expect(find(solar.stops, 'jupiter').size).toBe(byId.jupiter.size); expect(find(solar.stops, 'neptune').at * 2 / byId['solar-system'].size).toBeCloseTo(1, 1);
    expect(find(moon.stops, 'moon')).toMatchObject({ at: byId['moon-dist'].size, size: byId.moon.size });
    expect(find(stars.stops, 'centauri').at).toBe(byId['alpha-cen-dist'].size); expect(find(stars.stops, 'heliopause').at * 2).toBe(byId.heliosphere.size); expect(find(stars.stops, 'oortedge').at * 2).toBe(byId.oort.size);
    expect(atom.start.size).toBe(byId.nucleus.size);
  });
  it('gives the well-known classroom numbers', () => {
    const plan = X.walkPlan('solar', 'neptune', 105), at = Object.fromEntries(plan.stops.map((s) => [s.id, s.at]));
    expect(at.earth).toBeCloseTo(3.48, 2); expect(at.jupiter).toBeCloseTo(18.1, 1);
    // Light needs 499 s to reach the Earth at any scale.
    expect(at.earth / plan.light).toBeCloseTo(499, 0);
  });
  it('only suggests a stand-in of about the right size, and refuses silly lengths', () => {
    for (let e = -5; e < 1; e += 0.02) { const size = 10 ** e, s = X.standInFor(size); if (s) expect(Math.max(size / s.size, s.size / size)).toBeLessThanOrEqual(1.4501); }
    for (let e = Math.log10(2.1e-4); e < Math.log10(1.3); e += 0.01) expect(X.standInFor(10 ** e), 'something to hold up at ' + 10 ** e).toBeTruthy();
    expect(X.standInFor(1e-6)).toBeNull(); expect(X.standInFor(5)).toBeNull(); expect(X.standInFor(0.22).id).toBe('football');
    expect(['9', '7.5', '7,5', '20000'].map(X.validWalkLength)).toEqual([9, 7.5, 7.5, 20000]);
    for (const bad of ['', '1', '20001', '-9', 'ten', null, undefined, {}, '1e4']) expect(X.validWalkLength(bad)).toBeNull();
  });
  it('the printed signs carry every stop as plain text, with nothing that runs or loads', () => {
    const html = X.walkSignsHtml([{ name: '<img src=x onerror=alert(1)>', where: 'Start & go', size: '' }, { name: 'Mars', where: '30 m', size: '1 mm' }], { title: 'Walk "A"', rule: 'r', back: 'b' });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.querySelectorAll('section')).toHaveLength(2); expect(doc.querySelector('h2').textContent).toBe('<img src=x onerror=alert(1)>');
    expect(doc.querySelectorAll('script,img,link,iframe,[onerror]')).toHaveLength(0); expect(doc.querySelector('meta[http-equiv]').content).toContain("default-src 'none'");
  });
});

describe('Time', () => {
  it('squeezes 13.8 billion years evenly: the asteroid lands on 30 December and people in the last quarter hour', () => {
    const year = find(X.squeezeSpans, 'year'), ago = (id) => find(X.timeEvents, id).ago, day = (id) => X.squeezeAt(year, ago(id)).fromStart / 86400;
    expect(Math.floor(day('asteroid'))).toBe(363); expect(X.squeezeAt(year, ago('humans')).fromEnd / 60).toBeCloseTo(11.4, 1); expect(day('bang')).toBeCloseTo(0, 9);
    for (const span of X.squeezeSpans) for (const e of X.timeEvents) { const at = X.squeezeAt(span, e.ago); expect(at.fromStart + at.fromEnd).toBeCloseTo(span.size, 6); }
    X.timeEvents.forEach((e, i) => { if (i) expect(e.ago).toBeLessThan(X.timeEvents[i - 1].ago); });
    // The right answer to the panel's question, and the wrong ones, really are.
    const people = X.squeezeAt(year, ago('humans')).share; expect(people).toBeGreaterThan(0.9999);
  });
  it('the ladder of time runs upwards and agrees with the lengths and dates elsewhere', () => {
    X.timeLadder.forEach((t, i) => { if (i) expect(t.s, t.id).toBeGreaterThan(X.timeLadder[i - 1].s); });
    const s = (id) => find(X.timeLadder, id).s, c = X.SPEED_OF_LIGHT_MPS, year = 31557600;
    expect(s('proton') * c / byId.proton.size).toBeCloseTo(1, 1); expect(s('wave') * c / byId.light.size).toBeCloseTo(1, 1); expect(s('sunlight') * c / byId.au.size).toBeCloseTo(1, 2); expect(s('year') * c / byId.lightyear.size).toBeCloseTo(1, 2);
    for (const [step, event] of [['pyramid', 'pyramid'], ['people', 'humans'], ['asteroid', 'asteroid'], ['earth', 'earth'], ['universe', 'bang']]) expect(s(step) / year / find(X.timeEvents, event).ago, step).toBeCloseTo(1, 1);
    expect(X.plainDuration(0.9)).toEqual({ key: 'seconds', n: 0.9 });
  });
});

describe('Mass against size', () => {
  it('uses real rungs, puts solid things near the water line and nothing above the black hole edge', () => {
    const things = X.massThings(X.sizes), t = Object.fromEntries(things.map((x) => [x.id, x])), edge = (x) => x.kg / (299792458 ** 2 / (4 * 6.674e-11) * x.size);
    expect(things.length).toBeGreaterThan(30); things.forEach((x, i) => { if (i) expect(x.kg).toBeGreaterThanOrEqual(things[i - 1].kg); expect(edge(x), x.id).toBeLessThan(1.02); });
    expect(edge(t.blackhole)).toBeCloseTo(1, 1); expect(t.earth.water).toBeCloseTo(5.51, 1); expect(t.jupiter.water).toBeGreaterThan(1); expect(t.jupiter.water).toBeLessThan(1.4); expect(t.sun.water).toBeCloseTo(1.41, 1);
    for (const x of things) if (x.item && !x.long && X.log10(x.size) > -8 && X.log10(x.size) < 8.2) { expect(x.water, x.id).toBeGreaterThan(0.08); expect(x.water, x.id).toBeLessThan(7); }
    expect(X.log10(t.neutronstar.water / t.nucleus.water)).toBeLessThan(0.4);
    for (const id in X.massNotes) expect(t[id], id).toBeTruthy();
  });
  it('writes a mass the way people say it', () => {
    expect([6000, 1000, 62, 0.02, 1.7e-7, 1e5].map(X.massText)).toEqual(['6 tonnes', '1 tonne', '62 kg', '20 g', '0.17 mg', '100 tonnes']);
    expect(X.massText(5.97e24)).toBe('6 × 10²⁴ kg');
  });
  it('the coach answers questions about weight, and leaves strength and light-years alone', () => {
    const ask = (q) => X.answerMassQuestion(q, X.sizes, (i) => i.name);
    expect(ask('How heavy is an elephant?')).toMatchObject({ kind: 'one', thing: { id: 'elephant' } });
    expect(ask('is the moon heavier than the earth')).toMatchObject({ kind: 'two', heavy: { id: 'earth' }, light: { id: 'moon' } });
    for (const q of ['Why do giants need stronger bones for their weight?', 'how heavy is happiness', 'how far is a light year', 'how big is the earth', 'mass of the oort cloud', '', null]) expect(ask(q), String(q)).toBeNull();
  });
});

describe('The panels in the mounted tool', () => {
  const roots = []; let copied, xp;
  beforeEach(() => { copied = []; xp = []; window.alloCopyText = (text) => { copied.push(text); return true; }; });
  afterEach(async () => {
    vi.restoreAllMocks(); delete window.alloCopyText; window.history.replaceState(null, '', '/');
    while (roots.length) { const { root, host } = roots.pop(); await React.act(async () => root.unmount()); host.remove(); }
  });
  async function mount(query = '', slice = {}) {
    window.history.replaceState(null, '', '/' + query);
    const host = document.createElement('div'); document.body.appendChild(host); let latest;
    function Host() {
      const [toolData, setToolData] = React.useState({ _scaleExplorer: slice }); latest = toolData;
      const set = React.useCallback((arg) => setToolData((prev) => (typeof arg === 'function' ? arg(prev) : arg)), []);
      return window.StemLab._registry.scaleExplorer.render(makeCtx({ toolData, setToolData: set, awardXP: (n, id) => xp.push([n, id]) }));
    }
    const root = ReactDOMClient.createRoot(host); roots.push({ root, host });
    const settle = () => React.act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    await React.act(async () => { root.render(React.createElement(Host)); }); await settle();
    const panel = (id) => host.querySelector('[data-sx-activity="' + id + '"]');
    const button = (within, name) => [...within.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim().replace(/^🔗 /, '') === name);
    const click = (el) => React.act(async () => { el.click(); });
    const type = (el, value) => React.act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
    return { host, panel, settle, button, click, type, slice: () => latest._scaleExplorer };
  }

  it('each launch button opens its own panel, in the right tab', async () => {
    const t = await mount(), where = { mystery: 'Investigate', notation: 'Investigate', walk: 'Scale models', squeeze: 'Scale models', time: 'Explore', mass: 'Compare' };
    const ids = [...t.host.querySelectorAll('[data-launch]')].map((b) => b.dataset.launch); expect(ids).toHaveLength(14);
    const tabs = {};
    for (const id of ids) {
      await t.click(t.host.querySelector('[data-launch="' + id + '"]')); await t.settle();
      expect(t.panel(id)?.open, id).toBe(true); expect(document.activeElement, id).toBe(t.panel(id).querySelector('summary'));
      tabs[id] = t.host.querySelector('[role="tab"][aria-selected="true"]').textContent;
      await t.click([...t.host.querySelectorAll('[role="tab"]')].find((x) => x.textContent === 'Explore')); await t.settle();
    }
    expect(tabs.mystery).toBe(tabs.notation); expect(tabs.walk).toBe(tabs.squeeze); expect(tabs.time).toBe(where.time); expect(tabs.mass).toBe(where.mass); expect(tabs.mystery).toBe(where.mystery);
  });
  it('the mystery can be hunted down, scores once, and hides its name until then', async () => {
    const t = await mount('?tool=scaleExplorer&do=mystery&set=small'), box = t.panel('mystery');
    await t.click(t.button(box, 'Guess')); expect(document.activeElement).toBe(box.querySelector('.sx-guess select')); expect(box.querySelector('.sx-guess-log')).toBeNull();
    for (let i = 0; i < 6 && box.querySelector('.sx-guess'); i++) {
      const options = [...box.querySelectorAll('.sx-guess option')].map((o) => o.value).filter(Boolean);
      await t.type(box.querySelector('.sx-guess select'), options[Math.floor((options.length - 1) / 2)]); await t.click(t.button(box, 'Guess'));
      if (box.querySelector('.sx-guess')) expect(box.querySelector('[role="status"]').textContent).toMatch(/(bigger|smaller) than .* (left|power)/);
    }
    expect(box.querySelector('.sx-act-result').textContent).toMatch(/Found in/); expect(document.activeElement).toBe(box.querySelector('.sx-act-result'));
    expect(t.slice().mysteryCount).toBe(1); expect(xp).toHaveLength(1);
    await t.click(t.button(box, 'New mystery')); expect(box.querySelector('.sx-guess-log')).toBeNull();
  });
  it('the harder mystery lists names A to Z, so the order gives nothing away', async () => {
    const t = await mount('?tool=scaleExplorer&do=mystery&level=plain'), names = [...t.panel('mystery').querySelectorAll('.sx-guess option')].slice(1).map((o) => o.textContent);
    expect(names).toEqual(names.slice().sort((a, b) => a.localeCompare(b)));
  });
  it('powers of ten: a slip is explained, Enter checks, and the working is shown', async () => {
    const t = await mount('?tool=scaleExplorer&do=notation&level=write'), box = t.panel('notation'), [num, pow] = box.querySelectorAll('input');
    const shown = Number(box.querySelector('.sx-fact strong').textContent.replace(/[, m]/g, '')), [a, e] = shown.toExponential(1).split('e').map(Number);
    await t.click(t.button(box, 'Check')); expect(box.querySelector('[role="status"]').textContent).toMatch(/both boxes/);
    await t.type(num, String(a)); await t.type(pow, String(-e)); await t.click(t.button(box, 'Check')); expect(box.querySelector('[role="status"]').textContent).toMatch(/sign of the power/);
    await t.type(pow, String(e)); await React.act(async () => { pow.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
    expect(box.querySelector('.sx-act-result').textContent).toMatch(/Yes\..*the point moves/); expect(t.slice().notationCount).toBe(1); expect(xp).toHaveLength(1);
  });
  it('the walk asks, lists every stop, saves printable signs, and its link reopens it', async () => {
    const t = await mount('?tool=scaleExplorer&do=walk&set=solar&end=mars&len=42.5'), box = t.panel('walk'); let saved = null;
    expect(box.querySelector('input').value).toBe('42.5'); expect(box.querySelector('.sx-walk-list')).toBeNull();
    await t.click(t.button(box, 'Just show me')); expect([...box.querySelectorAll('.sx-walk-list strong')].map((x) => x.textContent)).toEqual(['The Sun', 'Mercury', 'Venus', 'The Earth', 'Mars']);
    expect(t.slice().walkCount).toBe(1); expect(xp).toHaveLength(0);
    URL.createObjectURL = (blob) => { saved = blob; return 'blob:test'; }; URL.revokeObjectURL = () => {}; vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await t.click(t.button(box, 'Save signs to print')); expect(saved.type).toContain('text/html'); expect(box.textContent).toContain('Signs saved.');
    URL.createObjectURL = () => { throw new Error('blocked'); }; await t.click(t.button(box, 'Save signs to print')); expect(box.textContent).toContain('would not save');
    delete URL.createObjectURL; delete URL.revokeObjectURL;
    await t.click(t.button(box, 'Copy link to this activity')); expect(copied[0]).toMatch(/do=walk&set=solar&end=mars&len=42\.5$/);
    await t.type(box.querySelector('input'), '1'); expect(box.querySelector('[role="status"]').textContent).toMatch(/from 2 m to 20000 m/); expect(t.button(box, 'Copy link to this activity')).toBeUndefined();
  });
  it('time and mass ask first, then answer; a set height never turns into a guess at a weight', async () => {
    const t = await mount('?tool=scaleExplorer&do=mass&real=human&model=elephant', { yourHeightCm: 150 }), box = t.panel('mass');
    expect([...box.querySelectorAll('option')].map((o) => o.textContent)).not.toContain('You'); expect(box.textContent).not.toMatch(/6 tonnes/);
    await t.click(t.button(box, 'Just show me')); expect(box.textContent).toMatch(/A person: 62 kg/); expect(box.textContent).toMatch(/6 tonnes/);
    const u = await mount('?tool=scaleExplorer&do=time&real=blink&model=day'), clock = u.panel('time');
    await u.click(clock.querySelector('.sx-act-ask button')); expect(clock.querySelector('[role="status"]').textContent).toMatch(/about 432 thousand times as long/);
    const v = await mount('?tool=scaleExplorer&do=squeeze&set=year'), year = v.panel('squeeze');
    await v.click(v.button(year, 'About halfway through')); expect(year.querySelector('[role="status"]').textContent).toBe('Much later: 31 December, 23:48.'); expect(v.slice().squeezeCount).toBe(1);
  });
  it('opens and works whatever a damaged save or a mangled link holds', async () => {
    for (const [a, b, c, d] of [['x', null, {}, -1], [[], 'x', NaN, {}]]) {
      const t = await mount('?tool=scaleExplorer&do=walk&set=%3Cb%3E&end=pluto&len=NaN', { mysteryCount: b, notationCount: c, walkCount: a, squeezeCount: d });
      await t.click(t.button(t.panel('walk'), 'Just show me')); expect(t.slice().walkCount).toBe(1); expect(t.panel('walk').querySelectorAll('.sx-walk-list li')).toHaveLength(9);
    }
  });
  // One panel to a test: axe reads the whole page each time, so a page with one tab open is far quicker.
  it.each(['mystery', 'notation', 'walk', 'squeeze', 'time', 'mass'])('%s has no accessibility violations once answered', async (id) => {
    const t = await mount('?tool=scaleExplorer&do=' + id), box = t.panel(id), show = t.button(box, 'Just show me'); expect(box.open).toBe(true); if (show) await t.click(show);
    const found = await axe.run(box, { rules: { 'color-contrast': { enabled: false } } });
    expect(found.passes.length).toBeGreaterThan(5); expect(found.violations.map((v) => v.id + ' ' + v.nodes[0].html.slice(0, 120))).toEqual([]);
  }, 120000);
});
