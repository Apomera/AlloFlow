// Make-your-own geology, the challenges and the printouts of stem_tool_geologyexplorer.js. Every
// generated puzzle must be solvable from what the picture shows.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; P.setScene('formations'); P.setGrid('standard'); });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

const ev = (list) => P.normalizeEvents(list);
const layer = (r, a) => ({ e: 'layer', r, a });
const rockAt = (p, X, D, q = 1) => P.eventRock ? P.withFormation({ id: 'custom', p: ev(p) }, () => P.sceneColumnAt(X, 7, { q })(D)) : null;
const areas = (f) => P.withFormation(f, () => P.sectionModel(P.sectionLine(90, 0), { cols: 112, top: 0 }).areas);

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations' }, saved) };
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb) => fb, addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = typeof sel === 'string' ? $(sel) : sel; expect(el, String(sel)).toBeTruthy(); act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
const slide = (id, v) => act(() => { const el = $(`[data-geology-slider="${id}"]`); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); el.dispatchEvent(new window.Event('change', { bubbles: true })); });

describe('a history of events', () => {
  it('keeps saved data safe: unknown events go, values stay in range, at most twelve events', () => {
    expect(ev([{ e: 'nonsense' }, null, 7, layer('mudstone', 1)]).map((v) => v.e)).toEqual(['layer']);
    const wild = ev([{ e: 'tilt', a: 9999, d: 'x' }])[0], tilt = P.EVENT_TYPES.tilt.params[0];
    expect(wild.a).toBe(tilt.max); expect(P.EVENT_TYPES.tilt.dirs).toContain(wild.d);
    expect(ev(Array.from({ length: 40 }, () => layer('mudstone', 1)))).toHaveLength(12);
    expect(P.EVENT_PLACES[ev([layer('__proto__', 1)])[0].r]).toBeTruthy();
  });

  it('stacks layers with the first one lowest', () => {
    const p = [layer('riverSandstone', 2), layer('darkShale', 2), layer('reefLimestone', 2)];
    const order = P.sectionColumn((D) => rockAt(p, 7, D), 0, 12).map((r) => r[0]).filter((k) => k !== 'void');
    expect(order).toEqual(['reefLimestone', 'darkShale', 'riverSandstone', 'crystalline']);
  });

  it('gives another block when two events trade places', () => {
    const base = [layer('riverSandstone', 2), layer('darkShale', 2)], bend = { e: 'fold', a: 1.5, b: 8, d: 90 }, wear = { e: 'erode', a: 1 };
    expect(P.eventMatch(ev([...base, bend, wear, layer('mudstone', 1.5)]), ev([...base, bend, wear, layer('mudstone', 1.5)]))).toBe(100);
    expect(P.eventMatch(ev([...base, bend, wear, layer('mudstone', 1.5)]), ev([...base, wear, layer('mudstone', 1.5), bend]))).toBeLessThan(92);
    expect(P.eventMatch(ev([...base, { e: 'dike', a: 1, b: 7 }, layer('mudstone', 2)]), ev([...base, layer('mudstone', 2), { e: 'dike', a: 1, b: 7 }]))).toBeLessThan(100);
  });

  it('shows one more event at every step of its time line, starting from bare ground', () => {
    const f = { id: 'custom', p: ev([layer('riverSandstone', 2), layer('darkShale', 2), { e: 'erode', a: 1 }]) };
    expect(P.formationStages(f).map((s) => s.label)).toHaveLength(3);
    expect(P.formationStageAt(f, 0.01)).toBe(0); expect(P.formationStageAt(f, 1)).toBe(2);
    expect(P.formationStages({ id: 'custom', p: [] })[0].body).toMatch(/granite/i);
    expect(rockAt(f.p, 7, 11.9, 0)).toBe('crystalline');
  });

  it('draws bedding marks only for rocks that have beds', () => {
    const marks = P.withFormation({ id: 'folds' }, () => P.sectionModelMarks(P.sectionModel(P.sectionLine(90, 0), { cols: 60, top: 0 }), 24, 24));
    expect(Object.keys(marks)).toEqual(expect.arrayContaining(['darkShale', 'reefLimestone', 'duneSandstone'])); expect(marks.crystalline).toBeUndefined();
    Object.values(marks).forEach((d) => expect(d).not.toMatch(/NaN|undefined/));
  });
});

describe('puzzles can be solved from the picture', () => {
  it('has recipes whose own solution matches, and which an empty block does not solve', () => {
    P.RECIPES.forEach((r) => { const goal = ev(r.p); expect(P.eventMatch(goal, goal), r.id).toBe(100); expect(P.eventSolved(goal, goal), r.id).toBe(true); expect(P.eventSolved([], goal), r.id).toBe(false); expect(P.eventSolved(ev(goal.slice(0, -1)), goal), r.id).toBe(false); });
  });

  it('shows every event of an unravel case, and has a reason for each neighboring pair', () => {
    for (let n = 1; n <= 36; n++) {
      const c = P.unravelCase(n), a = areas({ id: 'custom', p: c.p });
      expect([...c.shown].sort((x, y) => x - y), `case ${n}`).toEqual(c.p.map((_, i) => i));
      c.p.forEach((v) => { const k = v.e === 'layer' ? v.r : { dike: 'dolerite', sill: 'dolerite', pluton: 'graniteBody', normal: 'faultRock', reverse: 'faultRock' }[v.e]; if (k) expect(a[k], `case ${n}: ${k}`).toBeGreaterThan(1); });
      c.p.slice(1).forEach((v, i) => expect(P.EVENT_WHY[P.unravelWhy(c.p[i], v)], `case ${n}`).toBeTruthy());
    }
    expect([P.unravelStars(0), P.unravelStars(2), P.unravelStars(9)]).toEqual([3, 2, 1]);
  });

  it('offers four clearly different sections for every map, with the answer in changing places', () => {
    const places = new Set();
    for (let n = 1; n <= 24; n++) {
      const c = P.mapMatchCase(n), walks = c.options.map(P.surfaceWalk); places.add(c.answer);
      expect(c.options, `map ${n}`).toHaveLength(4);
      walks.forEach((w, i) => walks.slice(0, i).forEach((o) => expect(P.walkDifference(w, o), `map ${n}`).toBeGreaterThanOrEqual(0.25)));
    }
    expect(places.size).toBe(4);
  });

  it('gives every job a best answer that has to be found: most choices are not worth three stars', () => {
    P.GEOLOGY_JOBS.forEach((j) => {
      const xs = j.pick === 'level' ? [j.at || 7] : Array.from({ length: 27 }, (_, i) => 0.5 + i * 0.5), ds = j.pick === 'x' ? [4] : Array.from({ length: Math.round(((j.max || 11) - 1) * 4) + 1 }, (_, i) => 1 + i * 0.25);
      const stars = xs.flatMap((x) => ds.map((d) => P.jobResult(j, x, d).stars)), share = (n) => stars.filter((s) => s === n).length / stars.length;
      expect(share(3), j.id).toBeGreaterThan(0.04); expect(share(3), j.id).toBeLessThan(0.62); expect(share(1), j.id).toBeGreaterThan(0.1);
    });
  });
});

describe('real places', () => {
  it('gives every event an age, oldest first, and a text about the place', () => {
    expect(P.REAL_PLACES.length).toBeGreaterThanOrEqual(8); expect(new Set(P.REAL_PLACES.map((r) => r.id)).size).toBe(P.REAL_PLACES.length);
    P.REAL_PLACES.forEach((r) => {
      expect(r.at, r.id).toHaveLength(r.p.length); expect(ev(r.p), r.id).toHaveLength(r.p.length); expect(r.body.length, r.id).toBeGreaterThan(60); expect(r.cue, r.id).toBeTruthy();
      r.at.forEach((a, i) => { expect(a, r.id).toBeLessThan(4540); if (i) expect(a, r.id).toBeLessThanOrEqual(r.at[i - 1]); });
    });
  });

  it('puts Earth history on one day: start, noon, dinosaurs late in the evening, people in the last seconds', () => {
    expect(P.earthClock(4540)).toBe('00:00'); expect(P.earthClock(2270)).toBe('12:00'); expect(P.earthClock(66)).toBe('23:39');
    expect(P.earthClock(0.3)).toBe('23:59:54'); expect(P.earthClock(9999)).toBe('00:00');
  });

  it('shows at least three different rocks in the picture of each place', () => {
    P.REAL_PLACES.forEach((r) => expect(Object.keys(areas({ id: 'custom', p: ev(r.p) })).filter((k) => k !== 'void').length, r.id).toBeGreaterThanOrEqual(3));
  });
});

describe('the lab on screen', () => {
  it('adds, changes, moves, removes and takes back events, and saves the block', () => {
    mount({ formation: { id: 'custom', p: [] } });
    expect($('[data-geology-event-lab]')).toBeTruthy(); expect($('[data-geology-timeline]')).toBeNull();
    click('[data-geology-add-event="riverSandstone"]'); click('[data-geology-add-event="darkShale"]'); click('[data-geology-add-event="tilt"]');
    expect($$('[data-geology-event]').map((b) => b.dataset.geologyEvent)).toEqual(['layer', 'layer', 'tilt']);
    slide('event-a', 40); expect(data.geologyExplorer.customEvents[2].a).toBe(40);
    click('[data-geology-event-earlier]'); expect(data.geologyExplorer.customEvents.map((v) => v.e)).toEqual(['layer', 'tilt', 'layer']);
    click('[data-geology-event-remove]'); expect(data.geologyExplorer.customEvents).toHaveLength(2);
    click('[data-geology-lab-undo]'); expect(data.geologyExplorer.customEvents).toHaveLength(3);
    click('[data-geology-lab-clear]'); expect(data.geologyExplorer.customEvents).toHaveLength(0);
  });

  it('comes back to the block you made after a look at another formation', () => {
    mount({ formation: { id: 'custom', p: ev([layer('coalSeam', 2)]) }, customEvents: ev([layer('coalSeam', 2)]) });
    click('[data-geology-formation="folds"]'); expect($('[data-geology-event-lab]')).toBeNull();
    click('[data-geology-formation="custom"]'); expect($$('[data-geology-event]')).toHaveLength(1); expect($('[data-geology-event-lab]').textContent).toContain('Coal seam');
  });

  it('solves a rebuild puzzle step by step and remembers that help was used', () => {
    mount({ formation: { id: 'custom' } });
    click('[data-geology-lab-puzzles]'); expect(Number($('[data-geology-recipe-match]').dataset.geologyRecipeMatch)).toBeLessThan(92);
    for (let i = 0; i < 12 && !$('[data-geology-recipe-won]'); i++) click('[data-geology-recipe-step]');
    expect($('[data-geology-recipe-won]')).toBeTruthy(); expect(data.geologyExplorer.recipes[P.RECIPES[0].id]).toBe(1);
  });

  it('opens a real place, shows the age of each event, and finds the way back after a change', () => {
    mount({ formation: { id: 'custom' } }); click('[data-geology-lab-places]');
    click('[data-geology-place-pick="siccar"]'); const place = P.REAL_PLACES.find((r) => r.id === 'siccar');
    expect($('[data-geology-place]').dataset.geologyPlace).toBe('siccar'); expect($$('[data-geology-event]')).toHaveLength(place.p.length);
    expect($('[data-geology-place-ages]').textContent).toContain(P.earthClock(place.at[0])); expect($('[data-geology-place-reset]')).toBeNull();
    click('[data-geology-event-remove]'); click('[data-geology-place-reset]');
    expect(P.eventMatch(data.geologyExplorer.customEvents, ev(place.p))).toBe(100);
  });

  it('unravels a case: a wrong choice explains the rule, the right order opens the film', () => {
    mount({ challengeTab: 'unravel' }); const c = P.unravelCase(1);
    click(`[data-geology-unravel-event="${c.p.length - 1}"]`); expect($('[data-geology-unravel-why]').textContent).toContain(P.eventTitle(c.p[0]));
    c.p.forEach((_, i) => click(`[data-geology-unravel-event="${i}"]`));
    expect($('[data-geology-unravel-done]').textContent).toContain('2 of 3'); expect(data.geologyExplorer.unravel).toMatchObject({ n: 2, solved: 1, stars: 2 });
    click('[data-geology-unravel-next]'); expect($('[data-geology-unravel]').dataset.geologyUnravel).toBe('2');
  });

  it('matches a map and finishes a job, each saved in its own place', () => {
    mount({}); click('[data-geology-challenge-tab="match"]'); const m = P.mapMatchCase(1), wrong = (m.answer + 1) % 4;
    click(`[data-geology-match-option="${wrong}"]`); expect($('[data-geology-match-result]').dataset.geologyMatchResult).toBe('wrong'); expect($(`[data-geology-match-option="${wrong}"]`).disabled).toBe(true);
    click(`[data-geology-match-option="${m.answer}"]`); expect($('[data-geology-match-result]').textContent).toContain('2 of 3'); expect(data.geologyExplorer.mapMatch).toMatchObject({ n: 2, solved: 1 });
    click('[data-geology-challenge-tab="jobs"]'); const job = P.GEOLOGY_JOBS[0];
    const best = Array.from({ length: 53 }, (_, i) => 0.5 + i * 0.25).find((x) => P.jobResult(job, x, 4).stars === 3);
    slide('job-x', best); click('[data-geology-job-decide]');
    expect($('[data-geology-job-result]').dataset.geologyJobResult).toBe('3'); expect(data.geologyExplorer.geologyJobs[job.id]).toBe(3); expect(data.geologyExplorer.challengeTab).toBe('jobs');
  });

  it('moves between the challenge tabs with the arrow keys', () => {
    mount({}); const tab = (id) => $(`[data-geology-challenge-tab="${id}"]`), key = (el, k) => act(() => el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true })));
    key(tab('detective'), 'ArrowRight'); expect(tab('unravel').getAttribute('aria-selected')).toBe('true'); expect(tab('detective').tabIndex).toBe(-1);
    key(tab('unravel'), 'End'); expect(tab('jobs').getAttribute('aria-selected')).toBe('true');
  });
});

describe('on paper', () => {
  const parse = (html) => new window.DOMParser().parseFromString(html, 'text/html');
  const t = (k, fb, v) => String(fb).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : m));
  it('makes the same sheets for the same number, four of them plus an answer key that can be left out', () => {
    P.FORMATION_IDS.forEach((id) => {
      const w = P.geologyWorksheet(P.normalizeFormation({ id }), 2, t), doc = parse(w.body);
      expect(doc.querySelectorAll('.sheet'), id).toHaveLength(5); expect(doc.querySelectorAll('.answers'), id).toHaveLength(1); expect(doc.querySelectorAll('script'), id).toHaveLength(0);
      expect(w.body, id).not.toMatch(/NaN|undefined|\{\w+\}/); expect(P.geologyWorksheet(P.normalizeFormation({ id }), 2, t).body, id).toBe(w.body);
    });
  });
  it('prints the block you made yourself, with a map and four sides that name no missing pattern', () => {
    const doc = parse(P.geologyPaperBlock({ id: 'custom', p: ev([layer('darkShale', 3), { e: 'tilt', a: 20, d: 90 }]) }, t).body);
    expect(doc.querySelectorAll('svg g[transform*="scale"]')).toHaveLength(4);
    const ids = new Set([...doc.querySelectorAll('[id]')].map((e) => e.id)); [...doc.body.innerHTML.matchAll(/url\(#([^)]+)\)/g)].forEach((m) => expect(ids.has(m[1]), m[1]).toBe(true));
  });
  it('hands the pages to the print window of the STEM Lab, and says so when there is none', () => {
    mount({}); const lab = window.StemLab, keep = [lab.buildPrintableHtml, lab.openSafePopup]; let got = null;
    try {
      lab.buildPrintableHtml = lab.openSafePopup = undefined; click('[data-geology-paper-sheets]'); expect($('[data-geology-paper-note]').textContent).toMatch(/not available/);
      lab.buildPrintableHtml = (o) => `<title>${o.title}</title>${o.bodyHtml}`; lab.openSafePopup = (html, name) => { got = { html, name }; return { opened: true }; };
      click('[data-geology-paper-more]'); click('[data-geology-paper-sheets]'); expect(got.name).toBe('geology-worksheets.html'); expect(got.html).toContain('set 2'); expect($('[data-geology-paper-note]').textContent).toMatch(/new window/);
    } finally { [lab.buildPrintableHtml, lab.openSafePopup] = keep; }
  });
});
