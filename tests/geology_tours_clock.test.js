// Guided tours through every world and the rock clock of stem_tool_geologyexplorer.js.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; P.setScene('formations'); P.setGrid('standard'); });

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations' }, saved) };
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel);
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
const slide = (id, v) => { const el = $(`[data-geology-slider="${id}"]`); expect(el, id).toBeTruthy(); act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new window.Event('input', { bubbles: true })); el.dispatchEvent(new window.Event('change', { bubbles: true })); }); };
const pointAt = (s) => { const l = P.sectionLine(s.az, s.off || 0), d = s.at * l.len; return P.sceneColumnAt(l.x0 + l.ux * d - l.nx * 1e-6, l.z0 + l.uz * d - l.nz * 1e-6, { q: s.q || 1 })(s.D); };

describe('guided tours', () => {
  it('every formation and every other world has one, and it ends with a question', () => {
    P.setScene('formations'); P.setGrid('standard');
    const tours = [...P.FORMATION_IDS.map((id) => [id, P.FORMATION_TOURS[id]]), ...['crust', 'deepEarth', 'subduction', 'hotspot', 'ridge', 'collision', 'geode'].map((id) => [id, P.WORLD_TOURS[id]])];
    tours.forEach(([id, stops]) => {
      expect(stops, id).toHaveLength(4);
      stops.forEach((s, i) => { expect(s.title, `${id} ${i}`).toMatch(/\S{3}/); expect(!!s.body, `${id} ${i}`).toBe(i < 3); expect(!!(s.prompt && s.outcome), `${id} ${i}`).toBe(i === 3); });
    });
  });

  it('the ring always sits on the rock the text talks about', () => {
    P.setScene('formations'); P.setGrid('standard');
    P.FORMATION_IDS.forEach((id) => P.withFormation({ id }, () => P.FORMATION_TOURS[id].forEach((s, i) => expect(pointAt(s), `${id} stop ${i + 1}`).toBe(s.rock))));
    Object.keys(P.WORLD_TOURS).forEach((id) => { P.setScene(id); P.setGrid('standard'); P.WORLD_TOURS[id].forEach((s, i) => expect(pointAt(s), `${id} stop ${i + 1}`).toBe(s.rock)); });
  });

  it('the numbers in the texts fit the model', () => {
    P.setScene('formations'); P.setGrid('standard');
    P.withFormation({ id: 'rift' }, () => {                                       // "from 430 m down to 730 m"
      const top = (at) => P.sectionColumn(P.sceneColumnAt(at * 14, 7), 0, 12).find((r) => r[0] === 'reefLimestone')[1];
      expect(Math.round(top(0.47) * 10) * 10).toBe(430); expect(Math.round(top(0.005) * 10) * 10).toBe(730);
    });
    P.withFormation({ id: 'thrust' }, () => {                                     // limestone, crushed rock, shale, limestone again
      const down = P.sectionColumn(P.sceneColumnAt(0.7 * 14, 7), 0, 12).map((r) => r[0]);
      expect(down.join(' ')).toContain('reefLimestone faultRock darkShale reefLimestone');
    });
  });

  it('starts at the standard settings, moves line, marker and time, and tells the answer only when asked', () => {
    mount({ formation: { id: 'folds', p: [2.6, 10] } });
    click('[data-geology-tour-start]');
    expect(data.geologyExplorer.formation).toEqual({ id: 'folds', p: P.normalizeFormation({ id: 'folds' }).p });
    expect($('[data-geology-tour]').dataset.geologyTour).toBe('0'); expect($('[data-geology-tour-ring]').dataset.geologyTourRing).toBe('reefLimestone');
    click('[data-geology-tour-next]'); expect(Number($('[data-geology-slider="section-marker"]').value)).toBeCloseTo(0.65);
    click('[data-geology-tour-next]'); expect(Number($('[data-geology-slider="history-time"]').value)).toBeCloseTo(0.5);
    click('[data-geology-tour-next]'); expect($('[data-geology-section-preset="0"]').getAttribute('aria-pressed')).toBe('true'); expect(Number($('[data-geology-slider="history-time"]').value)).toBe(1);
    const last = P.FORMATION_TOURS.folds[3]; expect($('[data-geology-tour]').textContent).toContain(last.prompt); expect($('[data-geology-tour]').textContent).not.toContain(last.outcome);
    click('[data-geology-tour-tell]'); expect($('[data-geology-tour-answer]').textContent).toBe(last.outcome);
    click('[data-geology-tour-end]'); expect($('[data-geology-tour]')).toBeNull(); expect($('[data-geology-tour-ring]')).toBeNull();
  });

  it('ends when another formation is chosen or a slider changes the block', () => {
    mount({ formation: { id: 'folds' } }); click('[data-geology-tour-start]'); expect($('[data-geology-tour]')).toBeTruthy();
    click('[data-geology-formation="rift"]'); expect($('[data-geology-tour]')).toBeNull();
    click('[data-geology-formation="folds"]'); expect($('[data-geology-tour]')).toBeNull();
    click('[data-geology-tour-start]'); slide('formation-a', 3); expect($('[data-geology-tour]')).toBeNull();
    slide('formation-a', P.normalizeFormation({ id: 'folds' }).p[0]); expect($('[data-geology-tour]')).toBeNull();
  });

  it('is there in the other worlds too, but not for a block somebody built', () => {
    mount({ scene: 'subduction' }); click('[data-geology-tour-start]'); expect($('[data-geology-tour]').textContent).toContain(P.WORLD_TOURS.subduction[0].body);
    act(() => root.unmount()); box.remove(); mount({ formation: { id: 'custom' } }); expect($('[data-geology-section-studio]')).toBeTruthy(); expect($('[data-geology-tour-start]')).toBeNull();
  });
});

describe('borehole notes', () => {
  const read = (id, at) => { mount({ formation: { id }, section: { az: 90, off: 0, at } }); return $('[data-geology-borehole]').textContent; };
  it('never calls the order normal where salt or magma pushed in', () => {
    expect(read('saltDome', 0.35)).toMatch(/left its old place/); act(() => root.unmount()); box.remove();
    expect(read('intrusions', 0.35)).toMatch(/Dolerite is the newcomer/); act(() => root.unmount()); box.remove();
    const calm = read('saltDome', 0.05); expect(calm).toMatch(/normal order/); expect(calm).not.toMatch(/left its old place/);
  });
});

describe('borehole core and page layout', () => {
  it('draws the core with one piece for every layer in the list', () => {
    mount({ formation: { id: 'thrust' }, section: { az: 90, off: 0, at: 0.7 } });
    const rows = [...$('[data-geology-borehole] ol').children].length; expect(rows).toBeGreaterThan(6); expect(Number($('[data-geology-core]').dataset.geologyCore)).toBe(rows);
    expect($('[data-geology-core]').getAttribute('aria-hidden')).toBe('true');
  });

  it('says that the rock below is tilted when only the upper rock lies flat', () => {
    mount({ formation: { id: 'unconformity' }, section: { az: 90, off: 0, at: 0.35 } });
    expect($('[data-geology-borehole]').textContent).toMatch(/upper rock lies flat at the marker, but the layers below tilt 3\d°/); act(() => root.unmount()); box.remove();
    mount({ formation: { id: 'thrust' }, section: { az: 90, off: 0, at: 0.1 } }); expect($('[data-geology-borehole]').textContent).toMatch(/layers are flat/); expect($('[data-geology-borehole]').textContent).not.toMatch(/tilted first/);
  });

  it('keeps the 3D view in place when the studio changes sides, and shows every panel once', () => {
    mount({ formation: { id: 'folds' } }); const seat = () => $('#stem-geology-panel-formations').children[1].firstElementChild, view = seat(); expect(view).toBeTruthy();
    const once = () => { ['[data-geology-section-studio]', '[data-geology-formation-picker]', '[data-geology-challenges]'].forEach((sel) => expect(box.querySelectorAll(sel), sel).toHaveLength(1)); };
    once(); expect(view.compareDocumentPosition($('[data-geology-section-studio]')) & 4).toBe(4);            // the studio follows the 3D view, so it does on a phone too
    click('[data-geology-formation="custom"]'); once(); expect(seat()).toBe(view);
    click('[data-geology-formation="rift"]'); once(); expect(seat()).toBe(view);
  });

  it('counts the solved cases on the tabs', () => {
    mount({ detective: { n: 4, solved: 3 }, rockLab: { n: 3, known: { coalSeam: 3, rockSalt: 1 } }, geologyJobs: { well: 2 } });
    const count = (id) => { const el = $(`[data-geology-challenge-tab="${id}"] [data-geology-tab-solved]`); return el ? Number(el.dataset.geologyTabSolved) : 0; };
    expect([count('detective'), count('rocks'), count('jobs'), count('clock')]).toEqual([3, 2, 1, 0]); expect($('[data-geology-challenge-tab="detective"] .sr-only').textContent).toContain('Solved: 3');
  });
});

describe('rock clock', () => {
  it('halves every 50 million years, and every age in the game gives its own number of atoms', () => {
    expect([0, 50, 100, 150, 200].map(P.clockLeft)).toEqual([64, 32, 16, 8, 4]);
    for (let n = 1; n <= 60; n++) P.clockCase(n).dikes.forEach((d) => { const same = Array.from({ length: 26 }, (_, i) => i * 10).filter((a) => P.clockLeft(a) === P.clockLeft(d.age)); expect(same, `case ${n} dike ${d.id}`).toEqual([d.age]); });
    const order = P.clockOrder(3); expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: 64 }, (_, i) => i)); expect(P.clockOrder(3)).toEqual(order);
  });

  it('every case is true to its picture: which dike cuts the layer decides the answer', () => {
    P.setScene('formations'); P.setGrid('standard'); const kinds = {};
    for (let n = 1; n <= 30; n++) {
      const c = P.clockCase(n), [A, B] = c.dikes; kinds[c.kind] = 1; expect(A.age, `case ${n}`).toBeGreaterThan(B.age);
      P.withFormation({ id: 'custom', p: c.p }, () => {
        const free = P.sectionColumn(P.sceneColumnAt(7, 7), 0, 12).find((r) => r[0] === c.rock), mid = (free[1] + free[2]) / 2;   // the layer halfway between the dikes
        const cut = (d) => { for (let x = d.x - 1.5; x <= d.x + 1.5; x += 0.1) if (P.sceneColumnAt(x, 7)(mid) === 'dolerite') return true; return false; };
        expect([cut(A), cut(B)], `case ${n} ${c.kind}`).toEqual({ older: [true, true], between: [false, true], younger: [false, false] }[c.kind]);
        c.dikes.forEach((d) => { const tag = P.clockTag(c, d); let hit = false; for (let x = d.x - 0.6; x <= d.x + 0.6; x += 0.1) hit = hit || P.sceneColumnAt(x, 7)(tag) === 'dolerite'; expect(hit, `case ${n} label ${d.id}`).toBe(true); });
      });
    }
    expect(Object.keys(kinds).sort()).toEqual(['between', 'older', 'younger']);
  });

  it('asks about the layer only after both crystals are read, explains mistakes and saves', () => {
    mount({ challengeTab: 'clock' }); const c = P.clockCase(1); expect($('[data-geology-clock-option]')).toBeNull();
    slide('clock-age', 10); expect($('[data-geology-clock-hint]').dataset.geologyClockHint).toBe('more');
    slide('clock-age', 250); expect($('[data-geology-clock-hint]').dataset.geologyClockHint).toBe('less');
    slide('clock-age', c.dikes[0].age); expect($('[data-geology-clock-hint]').dataset.geologyClockHint).toBe('fits'); expect($('[data-geology-clock-option]')).toBeNull();
    click('[data-geology-clock-dike="B"]'); expect(Number($('[data-geology-slider="clock-age"]').value)).toBe(0); slide('clock-age', c.dikes[1].age);
    const wrong = ['older', 'between', 'younger'].find((k) => k !== c.kind);
    click(`[data-geology-clock-option="${wrong}"]`); expect($('[data-geology-clock-result]').dataset.geologyClockResult).toBe('wrong');
    click(`[data-geology-clock-option="${c.kind}"]`); expect($('[data-geology-clock-result]').dataset.geologyClockResult).toBe('right');
    expect(data.geologyExplorer.rockClock).toEqual({ n: 2, solved: 1 });
    click('[data-geology-clock-next]'); expect($('[data-geology-clock]').dataset.geologyClock).toBe('2'); expect($('[data-geology-clock-option]')).toBeNull();
  });
});
