// @vitest-environment jsdom
// Scale Explorer: five quick questions whose misses come back, lesson plans for
// teachers, and reading a whole activity aloud. The logic first, then the panels.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let X, byId;
beforeAll(() => {
  resetStemLab(); loadTool('stem_lab/stem_tool_scaleexplorer.js', 'scaleExplorer'); X = window.__ScaleExplorerPure;
  byId = Object.fromEntries(X.sizes.map((i) => [i.id, i]));
});
const dice = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const none = { round: 0, level: 0, missed: [] };

describe('Quick five', () => {
  it('asks five different kinds, each with one right answer that the ladder agrees with', () => {
    const rng = dice(11), stand = (id) => X.walkStandIns.find((s) => s.id === id).size;
    for (let round = 0; round < 120; round++) {
      const g = X.buildFive(X.sizes, { round, level: round % 3, missed: [] }, rng); expect(g.round).toBe(round + 1);
      expect(g.questions.map((q) => q.kind).sort()).toEqual([...X.fiveKinds].sort());
      for (const q of g.questions) {
        const c = X.fiveChoices(q, X.sizes, rng), right = c.filter((x) => x.right), a = byId[q.a].size, tag = JSON.stringify(q); expect(right, tag).toHaveLength(1);
        expect(new Set(c.map((x) => JSON.stringify([x.id, x.value, x.tenths, x.e]))).size, tag).toBe(q.kind === 'bigger' ? 2 : 3);
        if (q.kind === 'bigger') expect(byId[right[0].id].size, tag).toBe(Math.max(a, byId[q.b].size));
        if (q.kind === 'times') expect(Math.abs(Math.log10(right[0].value / (a / byId[q.b].size))), tag).toBeLessThan(0.2);
        if (q.kind === 'read' || q.kind === 'unit') expect((right[0].tenths / 10) * 10 ** right[0].e / a, tag).toBeCloseTo(1, 1);
        if (q.kind === 'model') { const true_ = (byId[q.c].size * stand(q.b)) / a, off = (s) => Math.abs(Math.log10(true_ / stand(s))); for (const w of c) if (!w.right) expect(off(w.id), tag).toBeGreaterThan(off(right[0].id) + 0.3); }
      }
    }
  });
  it('brings a missed question back in the next round, then after two more and four more, then lets it go', () => {
    const rng = dice(5); let saved = none, g = X.buildFive(X.sizes, saved, rng); const missed = g.questions[2], back = []; saved = X.fiveAnswer(saved, g.round, missed, false);
    for (let i = 0; i < 12; i++) {
      g = X.buildFive(X.sizes, saved, rng); expect(g.questions).toHaveLength(5); saved = { ...saved, round: g.round };
      for (const q of g.questions.filter((x) => x.again)) { expect([q.kind, q.a, q.b, q.c]).toEqual([missed.kind, missed.a, missed.b, missed.c]); back.push(g.round); saved = X.fiveAnswer(saved, g.round, q, true); }
    }
    expect(back).toEqual([2, 4, 8]); expect(saved.missed).toEqual([]);
  });
  it('a second miss starts the count over, and at most three come back at once', () => {
    let saved = none; const rng = dice(9), qs = X.buildFive(X.sizes, saved, rng).questions; for (const q of qs) saved = X.fiveAnswer(saved, 1, q, false);
    expect(saved.missed).toHaveLength(5); const next = X.buildFive(X.sizes, saved, rng); expect(next.questions.filter((q) => q.again)).toHaveLength(3); expect(next.questions).toHaveLength(5);
    const waiting = saved.missed.map((m) => [m.kind, m.a, m.b, m.c].join()); for (const q of next.questions) if (!q.again) expect(waiting).not.toContain([q.kind, q.a, q.b, q.c].join());
    saved = X.fiveAnswer(X.fiveAnswer(saved, 2, qs[0], true), 4, qs[0], false); const m = saved.missed.find((x) => x.a === qs[0].a && x.kind === qs[0].kind); expect([m.box, m.due]).toEqual([1, 5]);
  });
  it('never keeps more than twenty, and lets go of the best known first', () => {
    let saved = none; const rng = dice(3), qs = []; while (qs.length < 26) qs.push(...X.buildFive(X.sizes, { round: qs.length, level: 2, missed: [] }, rng).questions);
    saved = X.fiveAnswer(saved, 1, qs[0], false); saved = X.fiveAnswer(saved, 2, qs[0], true); for (const q of qs.slice(1)) saved = X.fiveAnswer(saved, 3, q, false);
    expect(saved.missed).toHaveLength(20); expect(saved.missed.every((m) => m.box === 1)).toBe(true);
  });
  it('gets harder after a clean round and easier after a hard one', () => {
    expect([X.fiveLevel(0, 5, 5), X.fiveLevel(2, 5, 5), X.fiveLevel(1, 4, 5), X.fiveLevel(1, 2, 5), X.fiveLevel(0, 0, 5)]).toEqual([1, 2, 1, 0, 0]);
  });
  it('a damaged record is cleaned, never trusted', () => {
    for (const bad of [null, undefined, 7, 'x', [], { round: NaN, level: 'x', missed: 'y' }, { missed: [null, 4, { kind: 'read' }, { kind: 'x', a: 'sun' }, { kind: 'read', a: '__proto__' }, { kind: 'bigger', a: 'sun', b: 'sun' }, { kind: 'model', a: 'sun', b: 'nope', c: 'earth' }] }])
      expect(X.fiveSaved(bad, X.sizes)).toEqual(none);
    const trap = {}; Object.defineProperty(trap, 'missed', { get() { throw new Error('no'); }, enumerable: true }); expect(X.fiveSaved(trap, X.sizes)).toEqual(none);
    const kept = X.fiveSaved({ round: 3.9, level: 9, missed: [{ kind: 'read', a: 'earth', box: 99, due: 1e9, extra: '<b>' }, { kind: 'read', a: 'earth' }] }, X.sizes);
    expect(kept).toEqual({ round: 3, level: 2, missed: [{ kind: 'read', a: 'earth', b: '', c: '', box: 3, due: 7 }] });
  });
});

describe('Lesson plans', () => {
  const open = (query) => { window.history.replaceState(null, '', '/app/' + query); try { return X.readStartFromLink(X.sizes); } finally { window.history.replaceState(null, '', '/'); } };
  it('every step opens a real activity with choices the tool accepts', () => {
    const has = (list, id) => list.some((x) => x.id === id);
    for (const L of X.lessons) {
      expect(X.lessonMinutes(L), L.id).toBeGreaterThanOrEqual(40); expect(X.lessonMinutes(L), L.id).toBeLessThanOrEqual(45); expect(L.steps.filter((s) => s.link).length, L.id).toBeGreaterThan(1);
      for (const { link } of L.steps) {
        if (!link) continue; const query = '?tool=scaleExplorer&' + Object.entries(link).map(([k, v]) => (k === 'id' ? 'do' : k) + '=' + v).join('&'), got = open(query);
        expect(got && got.activity && got.activity.id, L.id + ' ' + query).toBe(link.id); for (const k in link) expect(got.activity[k], query).toBe(link[k]);
        if (link.id === 'fix') expect(has(X.pictures, link.pic)).toBe(true); if (link.id === 'see') expect(has(X.seeThings(X.sizes), link.item)).toBe(true); if (link.id === 'squeeze') expect(has(X.squeezeSpans, link.set)).toBe(true);
        if (link.id === 'notation') expect(has(X.notationLevels, link.level)).toBe(true); if (link.id === 'sort') { expect(has(X.sortLevels, link.level)).toBe(true); expect(has(X.sortSets, link.set)).toBe(true); } if (link.id === 'sheet') expect(has(X.sheetLevels, link.level)).toBe(true);
        if (link.id === 'walk') { const w = X.walks.find((x) => x.id === link.set); expect(has(w.stops, link.end)).toBe(true); }
      }
    }
  });
  it('the numbers in the plans are the numbers on the ladder', () => {
    const size = (id) => byId[id].size, plan = (id) => JSON.stringify(X.lessons.find((l) => l.id === id));
    expect(size('moon-dist') / size('earth')).toBeCloseTo(30.2, 1); expect((size('moon-dist') / size('earth')) * 0.24).toBeCloseTo(7.2, 1); expect(plan('empty')).toMatch(/About 7 m/);
    const mars = 2.279e11; expect((30 * size('sun')) / mars).toBeCloseTo(0.18, 2); expect((30 * size('earth')) / mars).toBeLessThan(0.002); expect(plan('empty')).toMatch(/18 cm wide and the Earth is under 2 mm/);
    expect(Math.round(size('rbc') / size('virus'))).toBe(75); expect(size('virus') / size('hydrogen')).toBeGreaterThan(900); expect(plan('tiny')).toMatch(/75 of these flu viruses/);
    const day = 13.8e9 / 365; expect(day / 1e6).toBeCloseTo(37.8, 1); expect(Math.floor(365 - 6.6e7 / day)).toBe(363); expect((3e5 / day) * 24 * 60).toBeLessThan(12); expect((3e5 / day) * 24 * 60).toBeGreaterThan(11); expect(plan('time')).toMatch(/30 December/);
  });
  it('prints safely and shows the links in full', () => {
    const view = { name: '<img src=x>', goal: 'g', need: 'n', wrong: 'w', reply: 'r', easier: 'e', harder: 'h', exit: 'x', answer: 'a', steps: [{ time: '5 min', text: 'one & two', url: 'https://example.org/?a=1&b=2' }, { time: '5 min', text: 'bad', url: 'javascript:alert(1)' }] };
    const html = X.lessonHtml(view, { meta: 'm', goal: 'Goal', need: 'Need', steps: 'Steps', wrong: 'Wrong', reply: 'Reply', easier: 'E', harder: 'H', exit: 'Exit', answer: 'Answer' });
    expect(html).not.toContain('<img'); expect(html).not.toContain('javascript:'); expect(html).toContain('>https://example.org/?a=1&amp;b=2</a>'); expect(html).toMatch(/Content-Security-Policy" content="default-src/);
    const doc = new DOMParser().parseFromString(html, 'text/html'); expect(doc.querySelectorAll('ol > li')).toHaveLength(2); expect(doc.querySelectorAll('a')).toHaveLength(1);
  });
});

describe('Reading aloud', () => {
  const say = (html) => { const d = document.createElement('div'); d.innerHTML = html; return X.readableText(d, (list) => 'The choices: ' + list + '.'); };
  it('reads what is there in order, then the choices, and leaves the controls out', () => {
    expect(say('<p>How big?</p><svg><text>no</text></svg><select><option>no</option></select><label>Level<input></label><ul><li>One <strong>bold</strong> thing</li></ul><button>Copy link</button><button data-choice>10 m</button><button data-choice>20 m</button><p aria-hidden="true">no</p>'))
      .toBe('How big? One bold thing. The choices: 10 m, 20 m.');
    expect(say('<ul><li><span>🚀 Light crosses a proton</span><span>5.6 s</span></li><li><span>The Sun</span><button>Move up</button></li></ul>')).toBe('Light crosses a proton 5.6 s. The Sun.');
    const long = say(Array.from({ length: 80 }, (_, i) => '<p>Sentence number ' + i + ' of a long page.</p>').join('')); expect(long.length).toBeLessThanOrEqual(1500); expect(long).toMatch(/page\.$/);
  });
  it('puts powers of ten into words', () => {
    const words = (t) => X.sayPowers(t, (n) => '10 to the power of ' + n, (n) => 'minus ' + n);
    expect(words('7.5 × 10⁻⁶ m')).toBe('7.5 × 10 to the power of minus 6 m'); expect(words('10²⁶ and 10³')).toBe('10 to the power of 26 and 10 to the power of 3'); expect(words('10 m, m²')).toBe('10 m, m²');
  });
});

// Mounting the whole tool takes seconds, and far longer on a busy computer.
describe('In the mounted tool', { timeout: 120000 }, () => {
  const roots = []; let xp;
  beforeEach(() => { xp = []; });
  afterEach(async () => {
    vi.restoreAllMocks(); window._alloGlobalMute = false; window.history.replaceState(null, '', '/');
    while (roots.length) { const { root, host } = roots.pop(); await React.act(async () => root.unmount()); host.remove(); }
  });
  async function mount(query = '', slice = {}, extra = {}) {
    window.history.replaceState(null, '', '/' + query);
    const host = document.createElement('div'); document.body.appendChild(host); let latest;
    function Host() {
      const [toolData, setToolData] = React.useState({ _scaleExplorer: slice }); latest = toolData;
      const set = React.useCallback((arg) => setToolData((prev) => (typeof arg === 'function' ? arg(prev) : arg)), []);
      return window.StemLab._registry.scaleExplorer.render(makeCtx({ toolData, setToolData: set, awardXP: (n, id) => xp.push([n, id]), ...extra }));
    }
    const root = ReactDOMClient.createRoot(host); roots.push({ root, host });
    const settle = () => React.act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    await React.act(async () => { root.render(React.createElement(Host)); }); await settle();
    const panel = (id) => host.querySelector('[data-sx-activity="' + id + '"]');
    const button = (within, name) => [...within.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim().replace(/^(🔗|🔊) /, '') === name);
    const click = (el) => React.act(async () => { el.click(); });
    return { host, panel, settle, button, click, slice: () => latest._scaleExplorer };
  }
  it('a round can be played to the end; misses are kept for this student, and named', async () => {
    const t = await mount('?tool=scaleExplorer&do=five', {}, { activeProfileId: 'ana' }), box = t.panel('five');
    for (let i = 1; i <= 5; i++) {
      expect(box.textContent).toContain('Question ' + i + ' of 5'); expect(box.querySelectorAll('[data-choice]').length).toBeGreaterThan(1);
      await t.click(t.button(box, 'I am not sure')); expect(document.activeElement).toBe(box.querySelector('.sx-act-result')); expect(box.querySelector('.sx-act-result').textContent).toMatch(/^The answer: .+This one will come back in your next round\./); expect(t.button(box, 'Practise this kind')).toBeTruthy();
      await t.click(t.button(box, i < 5 ? 'Next question' : 'See how it went'));
    }
    expect(box.textContent).toMatch(/0 of 5 right\. ?5 questions are waiting to come back/); expect(xp).toHaveLength(0); expect(t.slice().fiveCount).toBe(1);
    expect(Object.keys(t.slice().five)).toEqual(['ana']); expect(t.slice().five.ana.missed).toHaveLength(5);
    await t.click(t.button(box, 'Five more')); expect(box.textContent).toMatch(/Question 1 of 5 · one you missed before/);
  });
  it('a clean round scores once, is marked done, and the next one is harder', async () => {
    // The same dice for the page and for this test, so the answers can be worked out here.
    const t = await mount(), box = t.panel('five'), plays = (seed, round, level) => { const rng = dice(seed); return X.buildFive(X.sizes, { round, level, missed: [] }, rng).questions.map((q) => [q, X.fiveChoices(q, X.sizes, rng)]); };
    await t.click([...t.host.querySelectorAll('[role="tab"]')].find((x) => x.textContent === 'Investigate')); await t.settle();
    for (const level of [0, 1]) {
      const roll = vi.spyOn(Math, 'random').mockImplementation(dice(40 + level)), rounds = plays(40 + level, level, level); expect(rounds).toHaveLength(5);
      if (level) await t.click(t.button(box, 'Five more')); else { await React.act(async () => { box.open = true; }); await t.settle(); } roll.mockRestore();
      for (const [q, choices] of rounds) {
        await t.click(box.querySelectorAll('[data-choice]')[choices.findIndex((c) => c.right)]); expect(box.querySelector('.sx-act-result').textContent, JSON.stringify(q)).toMatch(/^Yes\./);
        await t.click(t.button(box, 'Next question') || t.button(box, 'See how it went'));
      }
      expect(box.textContent).toMatch(/5 of 5 right/); expect(box.textContent).toMatch(/Nothing is waiting to come back/); expect(box.textContent).toMatch(/a little harder/); expect(xp).toHaveLength(1);
    }
    expect(t.slice().fiveCount).toBe(2); expect(t.host.querySelector('[data-launch="five"]').textContent).toMatch(/done/); expect(t.host.querySelector('.sx-launch h3').textContent).toMatch(/1 of 12 done/);
  });
  it('a lesson step opens its activity with the choices of that step', async () => {
    const t = await mount('?tool=scaleExplorer&do=plan&set=empty'), box = t.panel('plan'); expect(box.querySelector('select').value).toBe('empty'); expect(box.querySelectorAll('.sx-plan-steps > li')).toHaveLength(4);
    await t.click(t.button(box, 'Open step 2 here')); await t.settle(); const fix = t.panel('fix'); expect(fix.open).toBe(true); expect(fix.querySelector('select').value).toBe('gap'); expect(document.activeElement).toBe(fix.querySelector('summary'));
  });
  it('a lesson plan is saved as one page, with its own name', async () => {
    let blob = null, name = ''; const t = await mount('?tool=scaleExplorer&do=plan&set=time'), box = t.panel('plan');
    URL.createObjectURL = (b) => { blob = b; return 'blob:x'; }; URL.revokeObjectURL = () => {}; vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { name = this.download; });
    await t.click(t.button(box, 'Save the lesson plan')); expect(name).toBe('scale-lesson-time.html'); expect(box.textContent).toMatch(/Saved\. Open the file/);
    const html = await new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsText(blob); }); expect(html).toContain('All of time in one year'); expect(html).toMatch(/do=squeeze&amp;set=year/); expect(html).toMatch(/NGSS MS-ESS1-4/);
  });
  it('an activity is read aloud with its choices, and can be stopped', async () => {
    const callTTS = vi.fn(() => Promise.resolve('blob:a')), stopTTS = vi.fn(), t = await mount('?tool=scaleExplorer&do=five', {}, { callTTS, stopTTS }), box = t.panel('five');
    expect(t.button(box, 'Stop reading')).toBeFalsy(); await t.click(t.button(box, 'Read this aloud')); expect(callTTS).toHaveBeenCalledTimes(1); const text = callTTS.mock.calls[0][0];
    expect(text).toMatch(/Question 1 of 5/); expect(text).toMatch(/The choices: /); expect(text).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]|Copy link|I am not sure/);
    await t.click(t.button(box, 'Stop reading')); expect(stopTTS).toHaveBeenCalled(); expect(t.button(box, 'Stop reading')).toBeFalsy();
  });
  it('a voice that never answers frees the button again, and long text only gets a little longer', async () => {
    const t = await mount('?tool=scaleExplorer&do=plan', {}, { callTTS: () => new Promise(() => {}) }), box = t.panel('plan'), button = () => box.querySelector('.sx-act-say button');
    const spy = vi.spyOn(globalThis, 'setTimeout'); await t.click(button()); const last = spy.mock.calls.filter((c) => c[1] >= 30000).pop(); spy.mockRestore();
    expect(button().textContent).toMatch(/Speaking/); expect(last[1]).toBeGreaterThan(30000); expect(last[1]).toBeLessThan(90000);
    await React.act(async () => { last[0](); }); expect(button().textContent).toMatch(/Read this aloud/); expect(button().getAttribute('aria-disabled')).toBe('false');
  });
  it('with sound off it says so; without a voice there is no button', async () => {
    const callTTS = vi.fn(() => Promise.resolve('blob:a')), t = await mount('?tool=scaleExplorer&do=plan', {}, { callTTS }), box = t.panel('plan');
    window._alloGlobalMute = true; await t.click(t.button(box, 'Read this aloud')); expect(callTTS).not.toHaveBeenCalled(); expect(box.querySelector('.sx-act-say [role="status"]').textContent).toMatch(/Sound is turned off/);
  });
  it('survives broken saved data', async () => {
    const t = await mount('?tool=scaleExplorer&do=five&level=%3Cb%3E', { five: { default: { round: 'x', missed: [{ kind: 'model' }] } }, fiveCount: {} }), box = t.panel('five');
    expect(box.textContent).toContain('Question 1 of 5'); expect(t.button(box, 'Read this aloud')).toBeFalsy(); await t.click(t.button(box, 'I am not sure')); expect(t.slice().five.default.missed).toHaveLength(1);
  });
  it.each(['five', 'plan'])('%s has no accessibility faults', async (id) => {
    const t = await mount('?tool=scaleExplorer&do=' + id, {}, { callTTS: () => Promise.resolve('blob:a') }), skip = t.button(t.panel(id), 'I am not sure'); if (skip) await t.click(skip);
    const found = await axe.run(t.panel(id), { rules: { 'color-contrast': { enabled: false } } }); expect(found.violations.map((v) => v.id + ' ' + v.nodes[0].html)).toEqual([]);
  });
});

describe('The strings', () => {
  it('every lesson is registered word for word', () => {
    const section = JSON.parse(readFileSync('i18n_src/en/stem/scaleexplorer.json', 'utf8')).scaleExplorer;
    for (const L of X.lessons) {
      for (const f of ['name', 'ages', 'goal', 'need', 'wrong', 'reply', 'easier', 'harder', 'exit', 'answer']) expect(section['plan_' + L.id + '_' + f], L.id + ' ' + f).toBe(L[f]);
      L.steps.forEach((s, i) => expect(section['plan_' + L.id + '_step' + (i + 1)]).toBe(s.text));
    }
  });
});
