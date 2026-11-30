// Epidemic Lab visuals, second pass (2026-11-29): the Outbreak Response campaign picture, the
// herd threshold in whole people, and the re-lettered R0 scale, herd bar, inquiry curves and lab charts.
// Every picture is pinned to the number the tool already shows, and the campaign picture is pinned
// to showing nothing the student has not played yet.
//
// Fail-first: EPIDEMIC_VISUALS_SOURCE=<path to the copy saved before this pass> runs the same file
// against the old source, where these tests fail (no campaign picture, 5 px chart text, "Peak 0.0%").
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import axe from 'axe-core';
import { React, ReactDOMClient, resetStemLab, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const SOURCE_PATH = process.env.EPIDEMIC_VISUALS_SOURCE || 'stem_lab/stem_tool_epidemic.js';
const source = readFileSync(SOURCE_PATH, 'utf8');
const GROUPS = ['schoolAge', 'workingAge', 'elderly', 'healthcare'];
let V, Core;

function load() {
  resetStemLab();
  new Function(source)();
  V = window.__EpidemicVisuals;
  Core = window.__EpidemicCore;
}

let root, container, state, said, xp, errSpy;
function mount(initial, ctxExtra) {
  state = { epidemicSim: initial || {} };
  said = []; xp = [];
  function Host() {
    const [data, setData] = React.useState(state);
    state = data;
    return window.StemLab._registry.epidemicSim.render(makeCtx({ toolData: data, setToolData: setData, announceToSR: (m) => said.push(String(m)), awardXP: (...a) => xp.push(a), ...(ctxExtra || {}) }));
  }
  container = document.createElement('div'); document.body.append(container);
  root = ReactDOMClient.createRoot(container);
  act(() => root.render(React.createElement(Host)));
}
function unmount() { if (root) act(() => root.unmount()); container?.remove(); root = null; }
const q = (sel) => container.querySelector(sel);
const qa = (sel) => [...container.querySelectorAll(sel)];
const button = (text) => qa('button').find((el) => ((el.getAttribute('aria-label') || '') + ' ' + el.textContent).includes(text));
const click = (text) => { const el = button(text); expect(el, 'button: ' + text).toBeTruthy(); act(() => el.click()); };
const ob = () => state.epidemicSim.outbreak;
function setRange(el, value) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
function mountedSetup() {
  beforeEach(() => { vi.useFakeTimers(); load(); errSpy = vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { unmount(); vi.clearAllTimers(); vi.useRealTimers(); errSpy.mockRestore(); document.documentElement.classList.remove('theme-contrast'); });
}
// React warnings (missing keys, bad attributes) and render errors arrive on console.error.
// (The two notices about act() come from the test environment, not from the tool.)
function noErrors() {
  expect(errSpy.mock.calls.map((c) => c.map((x) => String(x).slice(0, 160)).join(" | ").slice(0, 400)).filter((m) => !/ReactDOMTestUtils.act|not configured to support act/.test(m))).toEqual([]);
}
// Font size as drawn on a phone: these pictures are drawn at the width of their box (340 in jsdom), so 1 unit = 1 px.
function pictureText(svg) {
  return [...svg.querySelectorAll('text')].map((t) => ({ px: Number(t.getAttribute('font-size')), text: t.textContent }));
}

describe('campaign picture: the model it draws', () => {
  beforeEach(load);

  it('one group is always exactly 100 shapes; sick and vaccinated match the rounded card numbers', () => {
    for (const g of [{ infected: 2, recovered: 0, vaccinated: 0 }, { infected: 3.4, recovered: 10.6, vaccinated: 9 }, { infected: 12.5, recovered: 40.2, vaccinated: 30.1 }, { infected: 0.4, recovered: 0.4, vaccinated: 0.4 }]) {
      const s = V.campaignShares(g);
      expect(s.sick + s.recovered + s.vaccinated + s.open).toBe(100);
      expect(s.sick).toBe(Math.round(g.infected));
      expect(s.vaccinated).toBe(Math.round(g.vaccinated));
      expect(s.recovered).toBe(Math.round(g.recovered));
      expect(s.over).toBe(false);
      // "can still catch it" is the campaign's own susceptible share: 100 - infected - recovered - vaccinated
      expect(Math.abs(s.open - (100 - g.infected - g.recovered - g.vaccinated))).toBeLessThanOrEqual(1.5);
      expect(s.modelOpen).toBeCloseTo(100 - g.infected - g.recovered - g.vaccinated, 10);
      const cells = V.campaignCells(s);
      expect(cells.length).toBe(100);
      expect(cells.filter((k) => k === 2).length).toBe(s.sick);        // 2 = sick, 3 = recovered, 4 = vaccinated, 0 = can catch it
      expect(cells.filter((k) => k === 4).length).toBe(s.vaccinated);
    }
    // The campaign can count a person twice (vaccinated AND recovered). The picture stops at 100 and says so.
    const over = V.campaignShares({ infected: 10, recovered: 60, vaccinated: 80 });
    expect(over).toMatchObject({ sick: 10, vaccinated: 80, recovered: 10, open: 0, over: true, modelOpen: 0 });
    for (const bad of [null, {}, { infected: 'x', recovered: -5, vaccinated: 1e9 }]) {
      const s = V.campaignShares(bad);
      expect(s.sick + s.recovered + s.vaccinated + s.open).toBe(100);
      expect(Math.min(s.sick, s.recovered, s.vaccinated, s.open)).toBeGreaterThanOrEqual(0);
    }
  });

  it('reads only finished weeks: nothing is drawn past the last week the student ended', () => {
    const mk = (inf) => GROUPS.map((id) => ({ id, infected: inf, recovered: 1, vaccinated: 0, trust: 70 }));
    const outbreak = { phase: 'week', week: 3, maxWeeks: 26, groups: mk(6), weekActions: [{ intervention: 'Mask mandate', target: 'All', hours: 5 }],
      weekLog: [
        { week: 1, pre: mk(2), post: mk(4), actions: [{ intervention: 'Public communication', target: 'All', hours: 3 }, { intervention: 'Targeted vaccination', target: 'Elderly (65+)', hours: 4 }], event: 'A Quiet Week', hospitalLoad: 40 },
        { week: 2, pre: mk(4), post: mk(6), actions: [], event: 'New variant emerges', hospitalLoad: 130 }
      ] };
    const m = V.campaignModel(outbreak);
    expect(m.played).toBe(2);
    expect(m.series.schoolAge).toEqual([2, 4, 6]);
    expect(m.views.map((v) => v.kind + v.week)).toEqual(['end1', 'end2', 'now3']);
    expect(m.pending.map((a) => a.name)).toEqual(['Mask mandate']);
    expect([m.maxLoad, m.maxLoadWeek, m.actionWeeks]).toEqual([130, 2, 1]);
    const g = V.campaignChart(m, { width: 340 });
    expect(g.lines.every((ln) => ln.points.length === 3 && ln.points.every((p) => p.week <= 2))).toBe(true);
    expect(g.bars.map((b) => b.week)).toEqual([1, 2]);
    expect(g.bars.map((b) => b.over)).toEqual([false, true]);
    g.bars.forEach((b, i) => {
      expect(b.h).toBeCloseTo(outbreak.weekLog[i].hospitalLoad / g.hMax * g.hospH, 1);   // bar height IS the logged load
      expect(b.y + b.h).toBeCloseTo(g.hospBase, 1);
    });
    expect(g.capY).toBeCloseTo(g.hospBase - 100 / g.hMax * g.hospH, 1);
    expect(g.bars[1].y).toBeLessThan(g.capY);
    expect(g.bars[0].y).toBeGreaterThan(g.capY);
    const school = g.lines.find((ln) => ln.id === 'schoolAge');
    school.points.forEach((p, k) => {
      expect(p.x).toBeCloseTo(g.padL + k * g.slot, 1);
      expect(p.y).toBeCloseTo(g.linesBase - m.series.schoolAge[k] / g.yMax * g.linesH, 1);
    });
    // Action marks sit on the weeks they were taken; this week's are marked as not ended yet.
    expect(g.actions).toEqual([{ week: 1, x: school.points[1].x, count: 2, blocks: 2, pending: false }, { week: 3, x: g.padL + Math.round(3 * g.slot * 10) / 10, count: 1, blocks: 1, pending: true }].map((a) => ({ ...a, x: expect.closeTo(a.x, 1) })));
    // The "not played yet" band starts right after the last finished week and runs to the end.
    expect(g.band.x).toBeCloseTo(g.padL + 2.5 * g.slot, 1);
    expect(g.band.x + g.band.w).toBeGreaterThan(g.padL + g.plotW);
    for (const width of [280, 326, 340, 620]) {
      const gw = V.campaignChart(m, { width });
      const xs = gw.lines.flatMap((ln) => ln.points.map((p) => p.x)).concat(gw.bars.map((b) => b.x + b.w / 2), gw.actions.map((a) => a.x + gw.blockW / 2));
      expect(Math.max(...xs)).toBeLessThanOrEqual(width);
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(gw.padL);
    }
  });

  it('a finished campaign has no hidden band, and a campaign not started shows only the start', () => {
    const mk = (inf) => GROUPS.map((id) => ({ id, infected: inf, recovered: 0, vaccinated: 0, trust: 50 }));
    const log = []; for (let w = 1; w <= 26; w++) log.push({ week: w, pre: mk(w), post: mk(w + 1), actions: [], event: 'x', hospitalLoad: w * 10 });
    const done = V.campaignModel({ phase: 'debrief', week: 26, maxWeeks: 26, groups: mk(27), weekLog: log, weekActions: [{ intervention: 'late' }] });
    expect(done.played).toBe(26);
    expect(done.pending).toEqual([]);                       // nothing is "in progress" once the campaign is over
    expect(done.views.length).toBe(26);
    expect(V.campaignChart(done, { width: 340 }).band).toBe(null);
    const fresh = V.campaignModel({ phase: 'setup', groups: mk(3), weekLog: [] });
    expect(fresh.views).toEqual([expect.objectContaining({ kind: 'start', pos: 0 })]);
    expect(V.campaignChart(fresh, { width: 340 }).bars).toEqual([]);
  });

  it('survives old or hostile saved state', () => {
    for (const bad of [null, undefined, 'x', {}, { phase: 'nope', week: 'x', maxWeeks: -3, groups: 'no', weekLog: 'no', weekActions: 5 },
      { phase: 'week', groups: [null, { id: '__proto__', infected: 5 }, { id: 'schoolAge', infected: 'NaN', recovered: -9, vaccinated: 1e9, trust: {} }],
        weekLog: [null, 'x', { post: 'bad', pre: 7, actions: [null, { intervention: {}, target: null, hours: 'lots' }], hospitalLoad: 'NaN', event: 12 }], weekActions: [null, 3] }]) {
      const m = V.campaignModel(bad);
      expect(m.ids.length).toBeGreaterThan(0);
      expect(m.ids.every((id) => GROUPS.includes(id))).toBe(true);
      const g = V.campaignChart(m, { width: 340 });
      expect(g.lines.every((ln) => ln.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)))).toBe(true);
      expect(g.bars.every((b) => Number.isFinite(b.h))).toBe(true);
      m.views.forEach((v) => m.ids.forEach((id) => { const s = V.campaignShares(v.groups[id]); expect(s.sick + s.recovered + s.vaccinated + s.open).toBe(100); }));
    }
  });
});

describe('campaign picture, mounted', () => {
  mountedSetup();
  const fig = () => q('[data-epi-fig="campaign"]');
  const waffle = (id) => fig().querySelector('[data-epi-camp-waffle="' + id + '"]').getAttribute('aria-label');
  const status = () => fig().querySelector('[data-epi-camp-status]').textContent;

  it('setup: shows where the four groups start and an empty 26-week timeline', () => {
    mount({ tab: 'outbreak' });
    expect(fig().getAttribute('data-epi-camp-phase')).toBe('setup');
    expect(fig().querySelector('[data-epi-camp-chart]').getAttribute('data-epi-camp-played')).toBe('0');
    expect(waffle('schoolAge')).toBe('School-age (5-17), Start of the campaign. Out of 100 people: 2 sick now, 0 recovered, 0 vaccinated, 98 can still catch it. Trust 70 out of 100.');
    expect(waffle('healthcare')).toContain('4 sick now');
    expect(fig().querySelectorAll('[data-epi-camp-load]').length).toBe(0);
    expect(fig().querySelector('[data-epi-camp-later]')).toBeTruthy();
    expect(fig().querySelector('[data-epi-camp-week]')).toBeFalsy();     // nothing to scrub yet
    expect(status()).toContain('No weeks played yet.');
    expect(xp).toEqual([]);                                              // looking earns nothing
    noErrors();
  });

  it('week: an action shows what it changes at once (doses, trust) and never the week’s outcome', () => {
    mount({ tab: 'outbreak' });
    click('Begin 26-week');
    expect(fig().getAttribute('data-epi-camp-phase')).toBe('week');
    const sickBefore = GROUPS.map((id) => /(\d+) sick now/.exec(waffle(id))[1]);
    click('Targeted vaccinate');                                         // the first card: school-age
    expect(ob().groups[0].vaccinated).toBe(9);
    expect(waffle('schoolAge')).toContain('9 vaccinated');
    expect(waffle('schoolAge')).toContain('Week 1, in progress');
    expect(GROUPS.map((id) => /(\d+) sick now/.exec(waffle(id))[1])).toEqual(sickBefore);
    expect(fig().querySelector('[data-epi-camp-waffle="schoolAge"]').querySelectorAll('path').length).toBe(9);   // 9 shields
    const chart = fig().querySelector('[data-epi-camp-chart]');
    expect(chart.getAttribute('data-epi-camp-played')).toBe('0');
    expect(chart.querySelectorAll('[data-epi-camp-load]').length).toBe(0);
    expect(chart.querySelectorAll('[data-epi-camp-line]').length).toBe(0);            // no line until a week has ended
    expect(chart.querySelector('[data-epi-camp-actions="1"]').getAttribute('data-epi-camp-pending')).toBe('true');
    expect(status()).toBe('Week 1, in progress. Your actions so far: Targeted vaccination (School-age (5-17)). Vaccine doses and trust change right away. New cases show after you end the week.');
    // Picture and group cards agree, group by group.
    ob().groups.forEach((g) => {
      const s = V.campaignShares(g);
      expect(waffle(g.id)).toContain(s.sick + ' sick now, ' + s.recovered + ' recovered, ' + s.vaccinated + ' vaccinated, ' + s.open + ' can still catch it. Trust ' + Math.round(g.trust) + ' out of 100.');
      expect(s.sick).toBe(Math.round(g.infected));
    });
    noErrors();
  });

  it('review: the ended week appears with its logged numbers, and looking back replays an earlier week', () => {
    mount({ tab: 'outbreak' });
    click('Begin 26-week');
    click('Public communication');
    click('End this week');
    expect(ob().phase).toBe('review');
    const snap = ob().weekLog[0];
    const chart = () => fig().querySelector('[data-epi-camp-chart]');
    expect(chart().getAttribute('data-epi-camp-played')).toBe('1');
    const geo = V.campaignChart(V.campaignModel(ob()), { width: 340 });
    const bar = chart().querySelector('[data-epi-camp-load="1"] rect');
    expect(Number(bar.getAttribute('height'))).toBeCloseTo(Math.max(1, snap.hospitalLoad / geo.hMax * geo.hospH), 1);
    expect(status()).toContain('Week 1: you took 1 action: Public communication.');
    expect(status()).toContain('Event: ' + snap.event + '.');
    expect(status()).toContain('Hospital load: ' + snap.hospitalLoad + '%');
    expect(chart().getAttribute('aria-label')).toContain('1 of 26 weeks played.');
    expect(chart().getAttribute('aria-label')).toContain('Highest hospital load so far: ' + snap.hospitalLoad + '% in week 1.');
    snap.post.forEach((g) => expect(waffle(g.id)).toContain(Math.round(g.infected) + ' sick now'));
    expect(chart().querySelector('[data-epi-camp-actions="1"]').getAttribute('data-epi-camp-pending')).toBe(null);
    click('Begin Week 2');
    click('Mask mandate');
    click('End this week');
    click('Begin Week 3');
    const slider = fig().querySelector('[data-epi-camp-week]');
    expect([slider.min, slider.max, slider.value]).toEqual(['0', '2', '2']);
    expect(slider.getAttribute('aria-valuetext')).toBe('Week 3, in progress');
    const xpBefore = xp.length;
    setRange(slider, 0);
    expect(fig().querySelector('[data-epi-camp-view]').getAttribute('data-epi-camp-view')).toBe('end:1');
    ob().weekLog[0].post.forEach((g) => expect(waffle(g.id)).toContain('End of week 1'));
    ob().weekLog[0].post.forEach((g) => expect(waffle(g.id)).toContain(Math.round(g.infected) + ' sick now'));
    expect(status()).toContain('Week 1: you took 1 action: Public communication.');
    expect(Number(chart().querySelector('[data-epi-camp-marker]').getAttribute('data-epi-camp-marker'))).toBe(1);
    expect(xp.length).toBe(xpBefore);
    // Moving the campaign on returns the picture to the newest week.
    click('End this week');
    expect(fig().querySelector('[data-epi-camp-view]').getAttribute('data-epi-camp-view')).toBe('end:3');
    noErrors();
  });

  it('a whole campaign: 26 weeks drawn from the log, nothing left hidden, and the old 5 px trend chart is gone', () => {
    mount({ tab: 'outbreak' });
    click('Begin 26-week');
    for (let w = 1; w <= 26; w++) {
      if (w % 3 === 0) click('Public communication');
      // Before the week ends, the picture holds exactly the weeks already in the log.
      expect(q('[data-epi-camp-chart]').querySelectorAll('[data-epi-camp-load]').length).toBe(w - 1);
      click('End this week');
      expect(ob().weekLog.length).toBe(w);
      click(w < 26 ? 'Begin Week ' + (w + 1) : 'See final outcome');
    }
    expect(ob().phase).toBe('debrief');
    const chart = q('[data-epi-camp-chart]');
    expect(chart.getAttribute('data-epi-camp-played')).toBe('26');
    expect(chart.querySelector('[data-epi-camp-later]')).toBeFalsy();
    expect(chart.querySelectorAll('[data-epi-camp-load]').length).toBe(26);
    const model = V.campaignModel(ob());
    GROUPS.forEach((id) => {
      expect(model.series[id].slice(1)).toEqual(ob().weekLog.map((s) => s.post.find((g) => g.id === id).infected));
      expect(chart.querySelector('[data-epi-camp-line="' + id + '"]').getAttribute('d').split('L').length).toBe(27);
    });
    expect(model.weeks.map((wk) => wk.load)).toEqual(ob().weekLog.map((s) => s.hospitalLoad));
    expect(chart.querySelectorAll('[data-epi-camp-actions]').length).toBe(ob().weekLog.filter((s) => s.actions.length).length);
    expect(container.textContent).not.toContain('Infection % by demographic across all weeks');
    expect(q('[data-epi-fig="campaign"]').textContent).toContain('All 26 weeks played.');
    expect(q('[data-epi-fig="campaign"]').textContent).not.toContain('stay hidden');
    expect(source).not.toContain('renderOutbreakTrendChart');
    noErrors();
  });

  it('text in the picture is at least 12.5 px on a phone, and the week screen’s own numbers are readable', () => {
    mount({ tab: 'outbreak' });
    click('Begin 26-week');
    const chart = q('[data-epi-camp-chart]');
    expect(chart.getAttribute('viewBox').startsWith('0 0 340 ')).toBe(true);
    const texts = pictureText(chart);
    expect(texts.length).toBeGreaterThan(8);
    expect(Math.min(...texts.map((t) => t.px))).toBeGreaterThanOrEqual(12.5);
    const weekNumber = qa('div').find((el) => el.children.length === 0 && el.textContent === '1 / 26');
    expect(weekNumber.style.color).toBe('rgb(21, 128, 61)');             // was #86efac on a white surface (1.4:1)
    const tip = q('[role="note"]');
    expect(tip.style.color).toBe('rgb(88, 28, 135)');                    // was #e9d5ff on a pale card
    unmount();
    mount({ tab: 'outbreak' }, { isContrast: true });
    click('Begin 26-week');
    expect(qa('div').find((el) => el.children.length === 0 && el.textContent === '1 / 26').style.color).toBe('rgb(134, 239, 172)');   // black page keeps the pale ink
  });

  it('renders a hostile saved campaign without throwing', () => {
    mount({ tab: 'outbreak', outbreak: { phase: 'week', week: 2, groups: [{ id: 'schoolAge', infected: 5, recovered: 200, vaccinated: 90, trust: 50, cumulative: {} }, { id: 'elderly', infected: 1, recovered: 0, vaccinated: 0, trust: 75, cumulative: {} }],
      weekLog: [null, 'x', { post: 'bad', actions: [null, { intervention: {}, hours: 'x' }], hospitalLoad: 'NaN' }], weekActions: 'none', activeMods: 'none' } });
    expect(q('[data-epi-fig="campaign"]')).toBeTruthy();
    expect(qa('[data-epi-camp-waffle]').map((el) => el.getAttribute('data-epi-camp-waffle'))).toEqual(['schoolAge', 'elderly']);
    expect(q('[data-epi-camp-over-note]')).toBeTruthy();                 // 5 + 200 + 90 is over 100: the picture says so
  });
});

describe('R0 scale: the marker sits in the band the label names', () => {
  beforeEach(load);

  it('uses the tool’s own cut points and keeps the marker inside its band', () => {
    let lastX = -1;
    for (const [r0, band] of [[0, 0], [0.5, 0], [0.99, 0], [1, 1], [1.5, 1], [2, 2], [2.5, 2], [3.99, 2], [4, 3], [7.9, 3], [8, 4], [15, 4], [18, 4], [100, 4]]) {
      const sc = V.r0Scale(r0, 340);
      expect(sc.index, 'R0 ' + r0).toBe(band);
      expect(sc.x).toBeGreaterThanOrEqual(sc.bands[band].x - 0.05);
      expect(sc.x).toBeLessThanOrEqual(sc.bands[band].x + sc.bands[band].w + 0.05);
      expect(sc.x).toBeGreaterThanOrEqual(lastX);
      lastX = sc.x;
    }
    const sc = V.r0Scale(3, 340);
    expect(sc.x).toBeCloseTo(sc.bands[2].x + sc.bands[2].w / 2, 1);     // 3 is halfway through "2 to 4"
    expect(sc.ticks.map((t) => t.value)).toEqual([0, 1, 2, 4, 8, 18]);
    expect(sc.ticks[5].x).toBeCloseTo(340 - 14, 1);
    expect(new Set(sc.bands.map((b) => b.w)).size).toBe(1);             // five equal bands, so five evenly spaced names line up
  });
});

describe('herd threshold in whole people', () => {
  beforeEach(load);

  it('new cases from 10 sick people = 10 x the R effective the tab prints, for every slider setting', () => {
    for (const r0 of [0.5, 1, 1.3, 2.5, 4, 6.7, 12, 15]) {
      for (const vacc of [0, 10, 40, 60, 80, 95]) {
        for (const start of [0.1, 5]) {
          const data = Core.solveSIR({ r0, vaccRate: vacc, infectPeriod: 10, popSize: 1000000, simDays: 300, initialInfectedPct: start });
          const eff = Core.summarizeEpidemicRun(data, vacc, r0).initialEffectiveR;   // the header's "R_eff"
          const p = V.herdPeople(r0, eff);
          expect(p.contacts).toBe(Math.round(10 * r0));
          // Counted from the printed two-decimal value, so 10 x the shown R_eff rounds to the drawn count.
          expect(p.newCases).toBe(Math.min(p.contacts, Math.round(Math.round(Number(eff.toFixed(2)) * 100) / 10)));
          expect(p.blocked).toBe(p.contacts - p.newCases);
          expect(p.blocked).toBeGreaterThanOrEqual(0);
          expect(p.effShown).toBe(eff.toFixed(2));
          expect(p.verdict).toBe(eff.toFixed(2) === '1.00' ? 'steady' : eff > 1 ? 'grows' : 'shrinks');
          expect(p.perCase).toBe(Number(eff.toFixed(2)));
          expect(p.tenTimes).toBe((Math.round(Number(eff.toFixed(2)) * 100) / 10).toFixed(1));
          const lay = V.herdPeopleLayout(p, 340);
          expect(lay.sick.length).toBe(10);
          expect(lay.contacts.length).toBe(p.contacts);
          expect(lay.contacts.filter((c) => c.caught).length).toBe(p.newCases);
          lay.contacts.forEach((c) => { expect(c.x + 9).toBeLessThanOrEqual(340); expect(c.y + 9).toBeLessThanOrEqual(lay.ht); });
        }
      }
    }
    // At the threshold itself: R0 2.5 needs 60% protected, and 10 sick people then make 10 new cases.
    const at = V.herdPeople(2.5, 2.5 * 0.4);
    expect([at.contacts, at.blocked, at.newCases, at.verdict]).toEqual([25, 15, 10, 'steady']);
  });

  it('herd bar: fill and threshold are placed by their percentages; no threshold where the formula does not apply', () => {
    const b = V.herdBar(40, 60, true, 340);
    expect(b.fillW).toBeCloseTo(0.4 * b.trackW, 1);
    expect(b.threshX).toBeCloseTo(b.padL + 0.6 * b.trackW, 1);
    expect([b.showThresh, b.reached]).toEqual([true, false]);
    expect(V.herdBar(60, 60, true, 340).reached).toBe(true);
    expect(V.herdBar(99, 99, false, 340)).toMatchObject({ showThresh: false, reached: false });
    expect(V.herdBar(50, 0, true, 340).showThresh).toBe(false);          // R0 at or below 1: no threshold
    for (const v of [0, 3, 50, 97, 100]) {
      const bb = V.herdBar(v, v, true, 300);
      expect(bb.vaccLabelX - 62).toBeGreaterThanOrEqual(bb.padL);
      expect(bb.threshLabelX + 78).toBeLessThanOrEqual(300 - 14);
    }
  });
});

describe('vaccination tab, mounted', () => {
  mountedSetup();

  it('the people picture, the sentence and the header agree', () => {
    mount({ tab: 'vaccination', vaccRate: 40 });
    const pills = qa('.epi-telemetry-pill').map((el) => el.textContent);
    expect(pills).toContain('R_eff 1.50 ↑');
    const people = q('[data-epi-fig="herd-people"]');
    expect([people.getAttribute('data-epi-herd-new'), people.getAttribute('data-epi-herd-blocked')]).toEqual(['15', '10']);
    const svg = people.querySelector('svg[role="img"]');
    expect(svg.getAttribute('aria-label')).toBe('10 sick people reach 25 people. 10 of them are protected and do not catch it. 15 catch it.');
    expect(svg.querySelectorAll('path').length).toBe(10);                // shields
    expect(svg.querySelectorAll('g > g').length).toBe(10 + 15);          // sick glyphs: the 10 at the top + 15 new cases
    expect(q('[data-epi-herd-sum]').textContent).toBe('15 people catch it. R effective on this tab is 1.50, and 10 × 1.50 = 15.0, rounded to whole people. It is above 1, so the outbreak grows.');
    expect(people.textContent).toContain('about 60 out of every 100 people are protected');
    expect(pills).toContain('HIT 60%');
    const bar = q('[data-epi-herd-bar]');
    expect(bar.getAttribute('aria-label')).toBe('Herd immunity bar. 40% vaccinated. Herd threshold 60%. Need 20% more');
    expect(q('[data-epi-herd-status]').textContent).toBe('Need 20% more');
    expect(Math.min(...pictureText(bar).concat(pictureText(svg)).map((t) => t.px))).toBeGreaterThanOrEqual(12.5);
    noErrors();
  });

  it('at the threshold the picture shows 10 new cases from 10; a mosquito-borne preset gets no threshold picture', () => {
    mount({ tab: 'vaccination', vaccRate: 60 });
    expect(q('[data-epi-fig="herd-people"]').getAttribute('data-epi-herd-new')).toBe('10');
    expect(q('[data-epi-herd-status]').textContent).toContain('Herd Immunity Achieved!');
    click('Malaria');
    expect(q('[data-epi-fig="herd-people"]')).toBeFalsy();
    expect(q('[data-epi-herd-bar]').getAttribute('aria-label')).toMatch(/^Vaccination bar\. \d+% vaccinated\. Vector-borne/);
    expect(q('[data-epi-herd-bar]').textContent).not.toContain('Herd threshold');
  });

  it('lab charts are drawn for a phone: 13 px text, a shape as well as a color, and the model’s own numbers', () => {
    mount({ tab: 'vaccination' });
    const model = Core.computeImperfectVaccineModel(3.0, 89, 90);
    const curve = q('[data-epi-vax-curve]'), bars = q('[data-epi-vax-bars]');
    expect(curve.getAttribute('viewBox')).toBe('0 0 340 238');
    expect(curve.getAttribute('role')).toBe('img');
    expect(curve.getAttribute('aria-label')).toContain('Your settings: efficacy 89%, coverage 90%. Coverage needed at this efficacy: ' + model.pcPct.toFixed(1) + '%.');
    expect(Math.min(...pictureText(curve).concat(pictureText(bars)).map((t) => t.px))).toBeGreaterThanOrEqual(13);
    const geo = V.vaxCurveChart(model, 340);
    expect(curve.querySelector('circle').getAttribute('cx')).toBe(String(geo.point.x));     // herd reached: a circle (a diamond when not)
    expect(geo.point.x).toBeCloseTo(geo.padL + (89 - 20) / 80 * (geo.right - geo.padL), 1);
    expect(geo.point.y).toBeCloseTo(geo.base - 90 / 140 * geo.plotH, 1);
    expect(curve.querySelector('pattern')).toBeTruthy();
    const bg = V.vaxBars(model, 340);
    expect(bg.rows[0].fill).toBeCloseTo(bg.barW * 0.9, 1);
    expect(bg.rows[1].fill).toBeCloseTo(bg.barW * model.pVGivenIPct / 100, 1);
    expect(bars.getAttribute('aria-label')).toBe('Vaccinated share: 90% of the population and ' + model.pVGivenIPct.toFixed(1) + '% of the cases.');
    expect(bars.textContent).toContain('Cases: ' + model.pVGivenIPct.toFixed(1) + '% vaccinated');
    unmount();
    mount({ tab: 'vaccination', vaxLab: { r0: 5, vePct: 60, covPct: 50 } });
    expect(q('[data-epi-vax-curve]').querySelector('circle')).toBeFalsy();
    expect(q('[data-epi-vax-curve]').querySelectorAll('polygon').length).toBe(1);           // not reached: a diamond
    unmount();
    mount({ tab: 'interventions' });
    const fs = q('[data-epi-fs-chart]');
    const fm = Core.computeFinalSizeAndDoubling(2.5, 100, 10, 0);
    expect(fs.getAttribute('viewBox')).toBe('0 0 340 240');
    expect(Math.min(...pictureText(fs).map((t) => t.px))).toBeGreaterThanOrEqual(13);
    const fg = V.finalSizeChart(fm, 100, 340);
    expect(fg.you.finY).toBeCloseTo(fg.base - fm.finalImmunePct / 100 * fg.plotH, 1);
    expect(fg.you.hitY).toBeCloseTo(fg.base - fm.hitPct / 100 * fg.plotH, 1);
    expect(fs.querySelector('circle').getAttribute('cy')).toBe(String(fg.you.finY));
    expect(fs.getAttribute('aria-label')).toContain(fm.finalImmunePct.toFixed(1) + '%');
    noErrors();
  });
});

describe('R0 explorer and inquiry, mounted', () => {
  mountedSetup();

  it('R0 scale states the value and the band, in 13 px text', () => {
    mount({ tab: 'r0explorer' });
    const fig = q('[data-epi-fig="r0-scale"]');
    const svg = fig.querySelector('svg[role="img"]');
    expect(svg.getAttribute('aria-label')).toBe('R₀ scale from 0 to 18. R₀ is 2.5. Band: Moderate (2-4).');
    expect(fig.getAttribute('data-epi-r0-band')).toBe('2');
    expect(Math.min(...pictureText(svg).map((t) => t.px))).toBeGreaterThanOrEqual(13);
    expect(svg.querySelectorAll('pattern').length).toBe(4);              // bands differ by stripe density, not only color
    expect([...fig.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Dies out (<1)', 'Low (1-2)', 'Moderate (2-4)', 'High (4-8)', 'Extreme (>8)']);
    unmount();
    mount({ tab: 'r0explorer', r0: 0.6 });
    expect(q('[data-epi-fig="r0-scale"]').getAttribute('data-epi-r0-band')).toBe('0');
  });

  it('inquiry curves are the same small SIR run as before, re-lettered, still with no numbers on them', () => {
    const rEff = 2.5 * 0.5 * (1 - 0.3 * 0.7);
    const c = V.inquiryCurves(rEff);
    let S = 0.99, I = 0.01, R = 0; const beta = rEff / 10, gamma = 0.1;
    for (let step = 0; step <= 100; step++) {
      expect([c.S[step], c.I[step], c.R[step]]).toEqual([S, I, R]);
      const dS = -beta * S * I, dI = beta * S * I - gamma * I, dR = gamma * I;
      S = Math.max(0, S + dS); I = Math.max(0, I + dI); R = Math.min(1, R + dR);
    }
    for (const r of [0, 0.5, 1, 3, 8]) {
      const g = V.inquiryChart(V.inquiryCurves(r), 340);
      const ys = Object.values(g.endY).sort((a, b) => a - b);
      expect(ys[1] - ys[0]).toBeGreaterThanOrEqual(14.9);                // end letters never overlap
      expect(ys[2] - ys[1]).toBeGreaterThanOrEqual(14.9);
      expect(ys[2]).toBeLessThanOrEqual(g.base + 7);
    }
    mount({ tab: 'inquiry' });
    const svg = q('svg[aria-label^="Live SIR trajectories at R effective "]');
    expect(svg.getAttribute('aria-label')).toContain('R effective 0.99');
    expect(svg.getAttribute('viewBox')).toBe('0 0 340 178');
    const texts = pictureText(svg);
    expect(texts.map((t) => t.text)).toEqual(['S', 'I', 'R', 'time →']);
    expect(Math.min(...texts.map((t) => t.px))).toBeGreaterThanOrEqual(13);
    expect(svg.querySelectorAll('[data-epi-inquiry-line]').length).toBe(3);
    expect(new Set([...svg.querySelectorAll('[data-epi-inquiry-line]')].map((p) => p.getAttribute('stroke-dasharray') || 'solid')).size).toBe(3);
    noErrors();
  });
});

describe('header numbers and high contrast', () => {
  mountedSetup();

  it('tabs with no curve show no made-up "Peak 0.0%" and no "Peak day 0"', () => {
    for (const tab of ['outbreak', 'inquiry', 'challenge', 'history', 'learn']) {
      mount({ tab, showEpiLibrary: true });
      expect(qa('.epi-telemetry-pill').map((el) => el.textContent).filter((s) => /^Peak/.test(s)), tab).toEqual([]);
      expect(q('[data-epidemic-triage]').textContent, tab).toContain('Peak day—');
      unmount();
    }
    for (const tab of ['sir', 'seir', 'vaccination', 'interventions', 'r0explorer']) {
      mount({ tab });
      expect(q('[data-epi-peak-pill]').textContent, tab).toMatch(/^Peak \d+\.\d%$/);
      expect(q('[data-epidemic-triage]').textContent, tab).toMatch(/Peak day\d+/);
      unmount();
    }
  });

  it('main chart: labels and guide lines use light inks on the black high-contrast page', () => {
    mount({ vaccRate: 10 }, { isContrast: true });
    const svg = q('svg[aria-label^="SIR epidemic projection chart"]');
    const fillOf = (text) => [...svg.querySelectorAll('text')].find((t) => t.textContent.startsWith(text)).getAttribute('fill');
    expect(fillOf('50%')).toBe('#ffffff');
    expect(fillOf('d50')).toBe('#ffffff');
    expect(fillOf('Growth')).toBe('#67e8f9');
    expect(fillOf('Peak window')).toBe('#ff9a9a');
    expect(fillOf('Recovery')).toBe('#00ff00');
    expect(fillOf('Herd immunity')).toBe('#ffff00');
    expect(fillOf('Susceptible')).toBe('#ffffff');
    unmount();
    mount({ vaccRate: 10 });
    const plain = q('svg[aria-label^="SIR epidemic projection chart"]');
    expect([...plain.querySelectorAll('text')].find((t) => t.textContent === '50%').getAttribute('fill')).toBe('#64748b');   // default look unchanged
    expect([...plain.querySelectorAll('text')].find((t) => t.textContent.startsWith('Herd immunity')).getAttribute('fill')).toBe('#b45309');
  });
});

describe('contact tracing network on a phone', () => {
  mountedSetup();

  it('re-spreads the saved 700 x 400 positions over a tall box, keeping every person inside it', () => {
    const tall = V.traceLayout(340);
    expect([tall.tall, tall.w, tall.r]).toEqual([true, 340, 22]);
    expect(tall.x(350)).toBeCloseTo(170, 1);
    expect(tall.y(200)).toBeCloseTo(tall.ht / 2, 1);
    for (let i = 0; i < 12; i++) {
      for (const radius of [100, 150, 200]) {
        const x = 350 + Math.cos(i / 12 * Math.PI * 2) * radius, y = 200 + Math.sin(i / 12 * Math.PI * 2) * radius;
        expect(tall.x(x) - 26.5).toBeGreaterThanOrEqual(0);              // 22 px person + the ring around a confirmed case
        expect(tall.x(x) + 26.5).toBeLessThanOrEqual(340);
        expect(tall.y(y) - 26.5).toBeGreaterThanOrEqual(0);
        expect(tall.y(y) + 26.5).toBeLessThanOrEqual(tall.ht);
      }
    }
    expect(tall.x(400)).toBeGreaterThan(tall.x(300));                    // order is kept, so the picture is the same network
    expect(tall.y(300)).toBeGreaterThan(tall.y(100));
    const wide = V.traceLayout(900);
    expect([wide.tall, wide.w, wide.ht, wide.x(412.5), wide.y(88)]).toEqual([false, 700, 400, 412.5, 88]);
    for (const bad of [NaN, 'x', -1e9, 1e9, null]) { expect(Number.isFinite(tall.x(bad))).toBe(true); expect(Number.isFinite(wide.y(bad))).toBe(true); }
  });

  it('people are 44 px targets with 13 px letters, and tracing still works', () => {
    mount({ tab: 'contacttrace', showEpiLibrary: true });
    click('Start Tracing');
    const svg = q('svg[data-epi-trace-layout]');
    expect(svg.getAttribute('data-epi-trace-layout')).toBe('tall');
    expect(svg.getAttribute('viewBox').startsWith('0 0 340 ')).toBe(true);
    const people = [...svg.querySelectorAll('g[aria-label]')];
    expect(people.length).toBeGreaterThanOrEqual(8);
    people.forEach((g) => {
      const body = [...g.querySelectorAll('circle')].pop();
      expect(Number(body.getAttribute('r')) * 2).toBeGreaterThanOrEqual(44);
      expect(Number(g.querySelector('text').getAttribute('font-size'))).toBe(13);
    });
    const next = svg.querySelector('g[role="button"]');
    expect(next).toBeTruthy();
    const before = state.epidemicSim.ctGuesses || 0;
    act(() => next.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(state.epidemicSim.ctGuesses).toBe(before + 1);
    noErrors();
  });
});

describe('accessibility of the screens this pass changed (axe)', () => {
  beforeEach(() => { load(); errSpy = vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { unmount(); errSpy.mockRestore(); });

  it('no violations with the new pictures on screen', async () => {
    const steps = [
      ['outbreak', () => { click('Begin 26-week'); click('Targeted vaccinate'); click('End this week'); click('Begin Week 2'); }],
      ['sir', () => {}], ['vaccination', () => {}], ['r0explorer', () => {}], ['interventions', () => {}], ['inquiry', () => {}],
      ['contacttrace', () => { click('Start Tracing'); }]
    ];
    for (const [tab, prepare] of steps) {
      mount({ tab, showEpiLibrary: true, vaccRate: 40 });
      prepare();
      const result = await axe.run(container, { iframes: false, rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(result.violations.map((v) => v.id + ': ' + v.nodes.slice(0, 3).map((n) => n.html.slice(0, 140)).join(' || ')), tab).toEqual([]);
      unmount();
    }
    noErrors();
  }, 120000);
});

describe('SIR flow diagram on a phone', () => {
  mountedSetup();

  it('uses a compact drawing with 13 px text that carries the same numbers as the wide one', () => {
    for (const width of [260, 326, 340, 519]) {
      const lay = V.flowNarrowLayout(width);
      expect(lay.boxes[2].x + lay.boxW).toBeLessThanOrEqual(width);
      expect(lay.arrows.every((ar) => ar.x2 > ar.x1 + 12)).toBe(true);
    }
    expect(V.flowNarrowLayout(326).boxW).toBeGreaterThanOrEqual(88);     // "Susceptible" in 13 px bold needs about 76 px
    mount({ vaccRate: 10 });
    const svg = q('[data-epidemic-flow-stage] svg[data-epi-flow-narrow]');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    const texts = pictureText(svg);
    expect(texts.every((t) => t.px === 13)).toBe(true);
    const data = Core.solveSIR({ r0: 2.5, vaccRate: 10, infectPeriod: 10, popSize: 1000000, simDays: 300, initialInfectedPct: 0.1 });
    const m = Core.summarizeEpidemicRun(data, 10, 2.5);
    expect(texts.map((t) => t.text)).toEqual(['Susceptible', '(S)', '89.9% start', 'Infected (I)', 'Peak ' + m.peakInfected.toFixed(1) + '%', 'day ' + m.peakDay,
      'Recovered', '(R) 10% vax', '→ ' + data[data.length - 1].R.toFixed(0) + '%', 'β=0.25', 'γ=0.10']);
    noErrors();
  });
});
