// Epidemic Lab visuals pass (2026-11-29): the "town" picture, its linked chart and the
// who-infected-whom tree. The town is a SECOND, chance-driven model; these tests pin that it is
// driven by the tool's own beta / gamma, that every picture is a pure replay of a finished run,
// and that the stage behaves (play, reduced motion, cleanup) when mounted.
//
// Fail-first: EPIDEMIC_VISUALS_SOURCE=<path to the pre-pass copy> runs the same file against the
// old source, where every test below fails (no town model, no stage, invisible slider tracks).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, resetStemLab, makeCtx, renderTool } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const SOURCE_PATH = process.env.EPIDEMIC_VISUALS_SOURCE || 'stem_lab/stem_tool_epidemic.js';
const source = readFileSync(SOURCE_PATH, 'utf8');
const BASE = { r0: 2.5, infectPeriod: 10, vaccRate: 0, initialInfectedPct: 0.1, simDays: 300 };
const S = 0, E = 1, I = 2, R = 3, VAX = 4;
let V, Core;

function load() {
  resetStemLab();
  new Function(source)();
  V = window.__EpidemicVisuals;
  Core = window.__EpidemicCore;
}
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

describe('town model: the tool’s own beta and gamma, one contact at a time', () => {
  beforeEach(load);

  it('gives each sick person R0 infectious contacts on average (beta x infectious period)', () => {
    for (const [r0, period] of [[0.8, 8], [1.5, 10], [2.5, 10], [5, 12], [2.5, 4], [2.5, 20], [12, 10]]) {
      const contacts = [];
      for (let seed = 1; seed <= 1500; seed++) {
        const run = V.townRun({ r0, infectPeriod: period, vaccRate: 0, initialInfectedPct: 0.01, simDays: 400, seed, light: true });
        contacts.push(run.contactsBy[run.seeds[0]]);
        expect(run.beta).toBeCloseTo(r0 / period, 10);
        expect(run.recoverP).toBeCloseTo(1 / period, 10);
      }
      expect(Math.abs(mean(contacts) - r0) / r0, 'R0 ' + r0 + ' period ' + period + ' gave ' + mean(contacts)).toBeLessThan(0.08);
    }
  });

  it('the first case infects about R0 x (share who can catch it): vaccination blocks the rest', () => {
    for (const vacc of [0, 40, 60, 80]) {
      const passed = [], blocked = [];
      for (let seed = 1; seed <= 1500; seed++) {
        const run = V.townRun({ ...BASE, vaccRate: vacc, initialInfectedPct: 0.01, seed, n: 400, light: true });
        passed.push(run.passed[run.seeds[0]]);
        blocked.push(run.totals.blockedVax);
      }
      const expected = 2.5 * (1 - vacc / 100);
      expect(mean(passed), 'vaccination ' + vacc + '%').toBeGreaterThan(expected * 0.85);
      expect(mean(passed), 'vaccination ' + vacc + '%').toBeLessThan(expected * 1.08);
      if (vacc === 0) expect(Math.max(...blocked)).toBe(0); else expect(mean(blocked)).toBeGreaterThan(0);
    }
  });

  it('keeps every person accounted for, never infects an immune person, and matches its own event list', () => {
    for (const params of [{ ...BASE, seed: 3 }, { ...BASE, vaccRate: 40, seed: 4 }, { ...BASE, r0: 12, seed: 5 }, { ...BASE, latentPeriod: 5, seed: 8 }, { ...BASE, initialInfectedPct: 5, seed: 2 }]) {
      const run = V.townRun(params);
      expect(run.frames.length).toBe(run.endDay + 1);
      run.frames.forEach((f, day) => {
        expect(f.S + f.E + f.I + f.R + f.V).toBe(run.n);
        const counted = [0, 0, 0, 0, 0];
        f.states.forEach((s) => { counted[s]++; });
        expect(counted).toEqual([f.S, f.E, f.I, f.R, f.V]);
        expect(f.V).toBe(run.vaccCount);
        if (day === 0) return;
        const before = run.frames[day - 1];
        expect(f.S).toBeLessThanOrEqual(before.S);
        expect(f.R).toBeGreaterThanOrEqual(before.R);
        expect(before.S - f.S).toBe(f.newCases);
        const infections = f.events.filter((ev) => ev[2] === 0);
        expect(infections.length).toBe(f.newCases);
        for (const [from, to, kind] of f.events) {
          expect(before.states[from]).toBe(I);                    // only someone sick at the start of the day passes it on
          if (kind === 0) {
            expect(before.states[to]).toBe(S);
            expect(f.states[to]).toBe(params.latentPeriod ? E : I);
            expect(run.infector[to]).toBe(from);
            expect(run.caughtDay[to]).toBe(day);
          } else {
            expect(before.states[to]).toBe(kind === 1 ? VAX : R);  // blocked by a vaccine (1) or by earlier recovery (2)
          }
        }
        for (let p = 0; p < run.n; p++) {
          if (before.states[p] === VAX) expect(f.states[p]).toBe(VAX);
          if (before.states[p] === R) expect(f.states[p]).toBe(R);
        }
      });
      expect(run.everInfected).toBe(run.n - run.vaccCount - run.frames[run.endDay].S);
      expect(run.series[run.peakDay]).toBeCloseTo(run.peakI / run.n * 100, 10);
    }
  });

  it('is seeded: the same town replays exactly, a new town differs, and more vaccine only adds shields', () => {
    const a = V.townRun({ ...BASE, seed: 7 }), b = V.townRun({ ...BASE, seed: 7 }), c = V.townRun({ ...BASE, seed: 8 });
    expect(a.series).toEqual(b.series);
    expect(Array.from(a.infector)).toEqual(Array.from(b.infector));
    expect(Array.from(a.order)).not.toEqual(Array.from(c.order));
    const low = V.townRun({ ...BASE, vaccRate: 20, seed: 7 }), high = V.townRun({ ...BASE, vaccRate: 50, seed: 7 });
    expect(low.vaccCount).toBe(24);
    expect(high.vaccCount).toBe(60);
    low.frames[0].states.forEach((s, p) => { if (s === VAX) expect(high.frames[0].states[p]).toBe(VAX); });
    expect(low.seeds).toEqual(high.seeds);
  });

  it('SEIR: a new case waits in "exposed" before it can spread', () => {
    const run = V.townRun({ ...BASE, latentPeriod: 5, initialInfectedPct: 5, seed: 6 });
    expect(run.seedCount).toBe(6);
    expect(run.frames[0].I).toBe(3);
    expect(run.frames[0].E).toBe(3);
    expect(run.progressP).toBeCloseTo(0.2, 10);
    let sawExposed = false;
    run.frames.forEach((f, day) => {
      if (!day) return;
      f.events.filter((ev) => ev[2] === 0).forEach((ev) => { sawExposed = true; expect(f.states[ev[1]]).toBe(E); });
    });
    expect(sawExposed).toBe(true);
    expect(V.townRun({ ...BASE, seed: 6 }).frames.every((f) => f.E === 0)).toBe(true);
  });

  it('survives extreme and hostile settings', () => {
    const none = V.townRun({ ...BASE, r0: 0, seed: 1 });
    expect(none.everInfected).toBe(none.seedCount);
    expect(none.totals.contacts).toBe(0);
    const most = V.townRun({ ...BASE, vaccRate: 95, seed: 1 });
    expect(most.vaccCount).toBe(114);
    expect(most.seedCount).toBe(1);
    const all = V.townRun({ ...BASE, vaccRate: 100, initialInfectedPct: 5, seed: 1 });
    expect(all.vaccCount).toBe(119);
    expect(all.seedCount).toBe(1);
    expect(V.townRun({ ...BASE, initialInfectedPct: 5, seed: 1 }).seedCount).toBe(6);
    const malaria = V.townRun({ ...BASE, r0: 100, seed: 1 });
    expect(malaria.everInfected).toBe(120);
    const cut = V.townRun({ ...BASE, r0: 1.2, infectPeriod: 30, simDays: 30, initialInfectedPct: 5, seed: 2 });
    expect(cut.endDay).toBeLessThanOrEqual(30);
    if (cut.frames[cut.endDay].I > 0) expect(cut.cutOff).toBe(true);
    for (const bad of [{}, null, { r0: 'x', infectPeriod: -4, vaccRate: 1e9, initialInfectedPct: NaN, simDays: 'soon', seed: {}, betaScale: 'half', latentPeriod: -1 }]) {
      const run = V.townRun(bad);
      expect(run.n).toBe(V.TOWN_N);
      expect(run.frames[0].S + run.frames[0].I + run.frames[0].V + run.frames[0].E).toBe(run.n);
      expect(Number.isFinite(V.townModel(run).peakPct)).toBe(true);
    }
  });

  it('interventions scale beta: fewer contacts a day, same recovery', () => {
    const contacts = [];
    for (let seed = 1; seed <= 1500; seed++) {
      const run = V.townRun({ ...BASE, betaScale: 0.4, initialInfectedPct: 0.01, seed, light: true });
      expect(run.recoverP).toBeCloseTo(0.1, 10);
      contacts.push(run.contactsBy[run.seeds[0]]);
    }
    expect(Math.abs(mean(contacts) - 1.0)).toBeLessThan(0.08);
    // The stage's reference curve for an NPI mix is the tool's own NPI solver, same start.
    const run = V.townRun({ ...BASE, betaScale: 0.58, seed: 3 });
    const model = V.townModel(run);
    const direct = Core.solveSIR({ r0: 2.5 * 0.58, vaccRate: 0, infectPeriod: 10, popSize: 120, simDays: 300, initialInfectedPct: 100 / 120 });
    expect(model.data).toEqual(direct);
  });
});

describe('the smooth curve the town is compared with', () => {
  beforeEach(load);

  it('comes from the tool’s own solver with the SAME start as the town', () => {
    const run = V.townRun({ ...BASE, vaccRate: 40, initialInfectedPct: 5, seed: 3 });
    const model = V.townModel(run);
    expect(model.data[0].I).toBeCloseTo(run.seedCount / run.n * 100, 6);
    expect(model.data[0].R).toBeCloseTo(run.vaccCount / run.n * 100, 6);
    expect(model.data).toEqual(Core.solveSIR(model.params));
    const summary = Core.summarizeEpidemicRun(model.data, model.params.vaccRate, model.params.r0);
    expect(model.peakPct).toBe(summary.peakInfected);
    expect(model.attackPct).toBe(summary.attackRate);
    const seir = V.townRun({ ...BASE, latentPeriod: 5, seed: 3 });
    expect(V.townModel(seir).data).toEqual(Core.solveSEIR(V.townModel(seir).params));
  });

  it('towns whose outbreak takes off end close to the model’s final size; one case fizzles about as often as theory says', () => {
    const attacks = []; let model = null, total = 600;
    for (let seed = 1; seed <= total; seed++) {
      const run = V.townRun({ ...BASE, seed, light: true });
      if (!model) model = V.townModel(run);
      if (run.attackPct > 20) attacks.push(run.attackPct);
    }
    expect(Math.abs(mean(attacks) - model.attackPct)).toBeLessThan(4);
    // Branching-process extinction for this contact rule is about 1/R0 = 40%; a finite town trims it a little.
    const tookOff = attacks.length / total;
    expect(tookOff).toBeGreaterThan(0.52);
    expect(tookOff).toBeLessThan(0.72);
  });

  it('the first town a student sees shows a full outbreak at the default settings', () => {
    resetStemLab();
    new Function(source)();
    const html = renderTool('epidemicSim', { epidemicSim: {} });
    const seed = Number((/Town #(\d+)\./.exec(html) || [])[1]);
    expect(seed).toBeGreaterThan(0);
    const run = window.__EpidemicVisuals.townRun({ ...BASE, seed });
    expect(run.attackPct).toBeGreaterThan(60);
    expect(run.peakDay).toBeGreaterThan(15);
  });
});

describe('pictures are pure replays of a finished run', () => {
  beforeEach(load);

  it('townFrame: the last day is the settled picture and out-of-range days clamp', () => {
    const run = V.townRun({ ...BASE, seed: 3 });
    const last = V.townFrame(run, run.endDay);
    expect(last.ended).toBe(true);
    expect(last.I + last.E).toBe(0);
    expect(last.S + last.R + last.V).toBe(run.n);
    expect(run.n - last.S - last.V).toBe(run.everInfected);
    expect(V.townFrame(run, 9999)).toEqual(last);
    expect(V.townFrame(run, -5).day).toBe(0);
    expect(V.townFrame(run, 'x').day).toBe(0);
    const mid = V.townFrame(run, 20);
    expect(mid.rNow).toBeCloseTo(2.5 * mid.S / run.n, 10);
    expect(mid.states).toBe(run.frames[20].states);
  });

  it('stageChart: the marker sits on the town line at the shown day, and the line grows with the day', () => {
    const run = V.townRun({ ...BASE, seed: 3 });
    const model = V.townModel(run);
    const at = (day) => V.stageChart({ width: 360, height: 190, model: model.data, series: run.series, day });
    const g0 = at(0), g20 = at(20), gEnd = at(run.endDay), gOver = at(run.endDay + 50);
    expect(g0.townPoints).toBe(1);
    expect(g20.townPoints).toBe(21);
    expect(gEnd.townPoints).toBe(run.endDay + 1);
    expect(gOver.townPath).toBe(gEnd.townPath);
    expect(g20.townPath.split('L').length).toBe(21);
    expect(gEnd.townPath.startsWith(g20.townPath)).toBe(true);
    expect(g20.marker.pct).toBe(run.series[20]);
    expect(g20.marker.x).toBeCloseTo(g20.padL + 20 / g20.xMax * g20.plotW, 0);
    expect(g20.marker.y).toBeCloseTo(g20.padT + (1 - run.series[20] / g20.yMax) * g20.plotH, 0);
    expect(g20.townPath.endsWith(g20.marker.x + ' ' + g20.marker.y)).toBe(true);
    expect(g20.yMax).toBeGreaterThanOrEqual(Math.max(model.peakPct, Math.max(...run.series)));
    expect(g20.xMax).toBeGreaterThanOrEqual(run.endDay);
    expect(g20.modelPeak.pct).toBe(model.peakPct);
    expect(g20.modelPeak.day).toBe(model.peakDay);
    // Same axes whatever day is shown, so the picture does not rescale while it plays.
    expect([g0.xMax, g0.yMax, g0.modelPath]).toEqual([gEnd.xMax, gEnd.yMax, gEnd.modelPath]);
    for (const width of [240, 326, 560, 900]) {
      const g = V.stageChart({ width, height: 190, model: model.data, series: run.series, day: run.endDay });
      const xs = (g.townPath + ' ' + g.modelPath).match(/[ML] [\d.]+/g).map((s) => Number(s.slice(2)));
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(g.padL);
      expect(Math.max(...xs)).toBeLessThanOrEqual(width - g.padR + 0.01);
    }
  });

  it('townSpread: 24 seeded towns, counted the way the caption says', () => {
    const a = V.townSpread({ ...BASE, seed: 3 }, 24), b = V.townSpread({ ...BASE, seed: 99 }, 24);
    expect(a.total).toBe(24);
    expect(a.runs.length).toBe(24);
    expect(a.runs.map((r) => r.series)).toEqual(b.runs.map((r) => r.series));   // does not depend on the student's own town
    expect(a.smallCut).toBe(12);
    expect(a.smallCount).toBe(a.runs.filter((r) => r.everInfected < a.smallCut).length);
    expect(a.peakLo).toBe(Math.min(...a.runs.map((r) => r.peakI)));
    expect(a.peakHi).toBe(Math.max(...a.runs.map((r) => r.peakI)));
    expect(a.smallCount).toBeGreaterThan(0);
    expect(a.smallCount).toBeLessThan(24);
    const g = V.stageChart({ width: 360, model: [], series: [0], day: 0, spread: a.runs.map((r) => r.series) });
    expect(g.spreadPaths.length).toBe(24);
    expect(g.yMax).toBeGreaterThanOrEqual(a.peakHi / a.n * 100);
  });

  it('townTree: rounds follow who infected whom, only up to the shown day', () => {
    const run = V.townRun({ ...BASE, seed: 3 });
    const start = V.townTree(run, 0, 3);
    expect(start.sizes).toEqual([run.seedCount]);
    expect(start.rows[0][0].passed).toBe(0);
    const full = V.townTree(run, run.endDay, 6);
    expect(full.sizes[0]).toBe(run.seedCount);
    expect(full.rows[0][0].passed).toBe(run.passed[run.seeds[0]]);
    full.rows.forEach((row, g) => {
      row.forEach((nd) => {
        expect(nd.passed).toBe(run.passed[nd.id]);
        if (g > 0) expect(full.rows[g - 1].some((par) => par.id === nd.parent)).toBe(true);
      });
      if (g > 0) expect(row.length).toBe(full.rows[g - 1].reduce((sum, par) => sum + par.passed, 0));
      expect(full.expected[g]).toBeCloseTo(run.seedCount * Math.pow(run.rStart, g), 8);
    });
    expect(full.rStart).toBeCloseTo(2.5 * run.frames[0].S / run.n, 10);
    const day20 = V.townTree(run, 20, 6);
    day20.rows.forEach((row) => row.forEach((nd) => {
      expect(run.caughtDay[nd.id]).toBeLessThanOrEqual(20);
      let kids = 0;
      for (let q = 0; q < run.n; q++) if (run.infector[q] === nd.id && run.caughtDay[q] <= 20) kids++;
      expect(nd.passed).toBe(kids);
      expect(nd.state).toBe(run.frames[20].states[nd.id]);
    }));
    expect(day20.sizes.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(run.n - run.frames[20].S - run.vaccCount);
  });

  it('treeLayout: every line joins a drawn parent to a drawn child, inside the frame at any width', () => {
    const run = V.townRun({ ...BASE, r0: 6, seed: 4 });
    const tree = V.townTree(run, run.endDay, 3);
    for (const width of [260, 326, 700, 1200]) {
      const lay = V.treeLayout(tree, width);
      const byId = new Map(lay.nodes.map((nd) => [nd.id, nd]));
      expect(lay.nodes.length).toBeGreaterThan(1);
      lay.nodes.forEach((nd) => {
        expect(nd.x - lay.rad).toBeGreaterThanOrEqual(lay.gutter - 1);
        expect(nd.x + lay.rad).toBeLessThanOrEqual(width);
        expect(nd.y + lay.rad).toBeLessThanOrEqual(lay.ht);
      });
      lay.edges.forEach((ed) => {
        const from = byId.get(ed.from), to = byId.get(ed.to);
        expect(from && to).toBeTruthy();
        expect(run.infector[ed.to]).toBe(ed.from);
        expect([ed.x1, ed.x2]).toEqual([from.x, to.x]);
        expect(to.round).toBe(from.round + 1);
      });
      lay.labels.forEach((lb) => {
        const drawn = lay.nodes.filter((nd) => nd.round === lb.round).length;
        expect(drawn + lb.hidden).toBe(lb.total);
        expect(lb.total).toBe(tree.sizes[lb.round]);
        if (lb.hidden > 0) expect(lb.moreX + 20).toBeLessThanOrEqual(width);
      });
      const xsByRound = {};
      lay.nodes.forEach((nd) => { (xsByRound[nd.round] = xsByRound[nd.round] || []).push(nd.x); });
      Object.values(xsByRound).forEach((xs) => { for (let k = 1; k < xs.length; k++) expect(xs[k] - xs[k - 1]).toBeGreaterThanOrEqual(lay.rad * 2); });
    }
  });
});

describe('the stage, mounted', () => {
  let root, container, state, said, xp;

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
  const stage = () => container.querySelector('[data-epi-fig="town-stage"]');
  const townDay = () => Number(stage().querySelector('[data-epi-town]').getAttribute('data-epi-town-day'));
  const button = (text) => [...stage().querySelectorAll('button')].find((el) => el.textContent.includes(text));
  const click = (text) => { const el = button(text); expect(el, text).toBeTruthy(); act(() => el.click()); };
  const tick = (ms) => act(() => { vi.advanceTimersByTime(ms); });
  // One act per day: the next day's timer is only scheduled after React commits the previous one.
  const days = (k) => { for (let i = 0; i < k; i++) tick(420); };
  const dayInput = () => stage().querySelector('input[type="range"][aria-label="Day shown in the town"]');
  function setRange(el, value) {
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  beforeEach(() => { vi.useFakeTimers(); delete window.matchMedia; load(); });
  afterEach(() => { if (root) act(() => root.unmount()); container?.remove(); root = null; vi.clearAllTimers(); vi.useRealTimers(); delete window.matchMedia; });

  it('sits above the curves on the SIR screen, with the three main sliders beside it', () => {
    mount({});
    const html = container.innerHTML;
    expect(stage()).toBeTruthy();
    expect(html.indexOf('data-epi-fig="town-stage"')).toBeLessThan(html.indexOf('data-epidemic-flow-stage'));
    expect(html.indexOf('data-epi-fig="town-stage"')).toBeLessThan(html.indexOf('SIR epidemic projection chart'));
    const labels = [...stage().querySelectorAll('input[type="range"]')].map((el) => el.getAttribute('aria-label'));
    expect(labels).toEqual(['Day shown in the town', 'R₀ (Basic Reproduction Number)', 'Vaccination Rate (%)', 'Infectious Period (days)', 'Simulation horizon (days)', 'Population', 'Initial infected (%)']);
    const more = stage().querySelector('details[data-epi-more-settings]');
    expect(more.open).toBe(false);
    expect([...more.querySelectorAll('input[type="range"]')].map((el) => el.getAttribute('aria-label'))).toEqual(['Simulation horizon (days)', 'Population', 'Initial infected (%)']);
    expect(button('Record current setup')).toBeTruthy();
    // The older moving-dots canvas is still there, behind one disclosure.
    const old = container.querySelector('details[data-epi-particle-view]');
    expect(old.open).toBe(false);
    expect(old.querySelector('canvas')).toBeTruthy();
    expect(old.textContent).toContain('not matched to the sliders');
  });

  it('draws one shape per person and says the same counts in words', () => {
    mount({ vaccRate: 25 });
    const town = stage().querySelector('[data-epi-town]');
    const run = V.townRun({ ...BASE, vaccRate: 25, seed: 3 });
    expect(town.querySelectorAll('g')[0].children.length).toBe(120);
    expect(town.getAttribute('role')).toBe('img');
    expect(town.getAttribute('aria-label')).toBe('Town of 120 people, day 0: ' + run.frames[0].S + ' can catch it, 1 sick, 0 recovered, 30 vaccinated.');
    expect(stage().textContent).toContain('Vaccinated30');
    expect(town.querySelectorAll('path').length).toBe(30);                     // shields
  });

  it('Play reveals the finished run one day at a time, then stops, sums up and leaves no timer', () => {
    mount({});
    const run = V.townRun({ ...BASE, seed: 3 });
    expect(townDay()).toBe(0);
    click('Play');
    expect(state.epidemicSim.townPlays).toBe(1);
    tick(420); expect(townDay()).toBe(1);
    days(9); expect(townDay()).toBe(10);
    expect(stage().querySelector('[data-epi-town-status]').getAttribute('aria-live')).toBe('off');
    expect(stage().querySelector('[data-epi-town]').getAttribute('aria-label')).toContain(run.frames[10].I + ' sick');
    const marker = stage().querySelector('[data-epi-town-marker]');
    const geo = V.stageChart({ width: 360, height: 190, model: V.townModel(run).data, series: run.series, day: 10 });
    expect(Number(marker.getAttribute('cx'))).toBe(geo.marker.x);
    expect(Number(marker.getAttribute('cy'))).toBe(geo.marker.y);
    click('Pause');
    tick(5000); expect(townDay()).toBe(10);
    expect(vi.getTimerCount()).toBe(0);
    click('Keep playing');
    days(run.endDay + 5);
    expect(townDay()).toBe(run.endDay);
    const summary = stage().querySelector('[data-epi-town-summary]').textContent;
    expect(summary).toContain('ended on day ' + run.endDay);
    expect(summary).toContain(run.everInfected + ' of 120 people caught it');
    expect(summary).toContain('SIR model, same start: ' + V.townModel(run).attackPct.toFixed(0) + '% catch it.');
    expect(said.some((m) => m.includes('ended on day ' + run.endDay))).toBe(true);
    expect(button('Play')).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
    expect(xp).toEqual([]);                                                    // watching earns nothing
  });

  it('leaving mid-run cancels the clock', () => {
    mount({});
    click('Play'); days(3);
    expect(townDay()).toBe(3);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    act(() => root.unmount()); root = null;
    expect(vi.getTimerCount()).toBe(0);
  });

  it('reduced motion: no autoplay; the final state appears at once and is complete', () => {
    window.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {} });
    mount({});
    const run = V.townRun({ ...BASE, seed: 3 });
    expect(button('Play')).toBeFalsy();
    click('Show the end');
    expect(townDay()).toBe(run.endDay);
    tick(60);                                                                  // the tool's own live-region write (30 ms)
    expect(vi.getTimerCount()).toBe(0);
    expect(stage().querySelector('[data-epi-town-summary]').textContent).toContain(run.everInfected + ' of 120 people caught it');
    expect(stage().querySelector('[data-epi-town-line]').getAttribute('d').split('L').length).toBe(run.endDay + 1);
    expect(said.some((m) => m.includes('ended on day'))).toBe(true);
    click('Start over'); expect(townDay()).toBe(0);
    click('Next day'); expect(townDay()).toBe(1);
  });

  it('reduced motion turned on while playing stops at the end state instead of animating', () => {
    let reduce = false;
    window.matchMedia = (q) => ({ get matches() { return reduce; }, media: q, addEventListener() {}, removeEventListener() {} });
    mount({});
    const run = V.townRun({ ...BASE, seed: 3 });
    click('Play'); days(2); expect(townDay()).toBe(2);
    reduce = true;
    tick(420);
    expect(townDay()).toBe(run.endDay);
    tick(5000);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('the day slider scrubs both ways; a changed setting pauses and keeps the day in range', () => {
    mount({});
    const run = V.townRun({ ...BASE, seed: 3 });
    setRange(dayInput(), 40); expect(townDay()).toBe(40);
    expect(dayInput().getAttribute('aria-valuetext')).toBe('Day 40 of ' + run.endDay);
    setRange(dayInput(), 12); expect(townDay()).toBe(12);
    click('Keep playing'); tick(420); expect(townDay()).toBe(13);
    setRange(dayInput(), run.endDay);
    const r0Slider = stage().querySelector('input[type="range"][aria-label="R₀ (Basic Reproduction Number)"]');
    setRange(r0Slider, 0.5);
    const small = V.townRun({ ...BASE, r0: 0.5, seed: 3 });
    expect(state.epidemicSim.r0).toBe(0.5);
    expect(townDay()).toBe(Math.min(run.endDay, small.endDay));
    tick(5000);
    expect(townDay()).toBe(Math.min(run.endDay, small.endDay));
    expect(vi.getTimerCount()).toBe(0);
  });

  it('New town rolls the next seeded town; a second run after a first starts from day 0', () => {
    mount({});
    const first = V.townRun({ ...BASE, seed: 3 });
    setRange(dayInput(), first.endDay);
    click('New town');
    expect(state.epidemicSim.townSeed).toBe(4);
    expect(townDay()).toBe(0);
    expect(stage().textContent).toContain('Town #4.');
    const second = V.townRun({ ...BASE, seed: 4 });
    setRange(dayInput(), second.endDay);
    expect(stage().querySelector('[data-epi-town-summary]').textContent).toContain(second.everInfected + ' of 120 people caught it');
    click('Play'); tick(420);
    expect(townDay()).toBe(1);
  });

  it('Run 24 more towns draws 24 faint lines and a caption with the counted facts', () => {
    mount({});
    expect(stage().querySelector('[data-epi-town-spread-note]')).toBeFalsy();
    click('Run 24 more towns');
    const sp = V.townSpread({ ...BASE, seed: 3 }, 24);
    const chart = stage().querySelector('[data-epi-town-chart]');
    expect(chart.querySelectorAll('path').length).toBe(24 + 1);                // 24 towns + the model curve (day 0: no town line yet)
    const note = stage().querySelector('[data-epi-town-spread-note]').textContent;
    expect(note).toContain('ranged from ' + sp.peakLo + ' to ' + sp.peakHi);
    expect(note).toContain('In ' + sp.smallCount + ' of the 24 towns, fewer than 12 people ever caught it.');
    click('Hide the 24 other towns');
    expect(chart.querySelectorAll('path').length).toBe(1);
  });

  it('each modeling tab gets the stage with its own model', () => {
    for (const [tab, focus, legend] of [['r0explorer', 'r0', 'SIR model'], ['vaccination', 'vacc', 'SIR model'], ['seir', 'seir', 'SEIR model'], ['interventions', 'npi', 'SIR model']]) {
      mount({ tab, activeNPIs: tab === 'interventions' ? ['masks'] : [] });
      expect(stage().getAttribute('data-epi-town-focus'), tab).toBe(focus);
      expect(stage().textContent).toContain(legend);
      expect(stage().textContent.includes('Caught it, not spreading yet')).toBe(tab === 'seir');
      expect(stage().querySelector('details[data-epi-town-tree]').open).toBe(tab === 'r0explorer');
      expect(stage().querySelectorAll('input[type="range"]').length).toBeGreaterThanOrEqual(5);
      act(() => root.unmount()); container.remove(); root = null;
    }
  });

  it('interventions: the town uses the same cut in beta as the NPI curve', () => {
    const npi = Core.solveSIR_NPI({ ...BASE, popSize: 1000000 }, ['masks', 'distancing']);
    mount({ tab: 'interventions', activeNPIs: ['masks', 'distancing'] });
    const scale = Math.max(0, Math.min(1, npi.betaEff / (2.5 * (1 / 10))));    // as the tool computes it
    expect(scale).toBeCloseTo(0.6 * 0.7, 10);
    const run = V.townRun({ ...BASE, betaScale: scale, seed: 3 });
    setRange(dayInput(), 9999);
    expect(townDay()).toBe(run.endDay);
    expect(stage().querySelector('[data-epi-town]').getAttribute('aria-label')).toContain(run.frames[run.endDay].R + ' recovered');
  });

  it('old or hostile saved state falls back to the first town', () => {
    for (const townSeed of ['7', -2, 0, 1.5, 1e9, null, {}]) {
      mount({ townSeed, townPlays: 'lots', showParticleView: 'yes' });
      expect(stage().textContent).toContain('Town #3.');
      act(() => root.unmount()); container.remove(); root = null;
    }
    mount({ townSeed: 999999 });
    click('New town');
    expect(state.epidemicSim.townSeed).toBe(1);
  });

  it('server render (no effects, no timers) still shows the day-0 picture', () => {
    const html = renderTool('epidemicSim', { epidemicSim: { tab: 'vaccination', vaccRate: 50 } });
    expect(html).toContain('Watch it spread');
    expect(html).toContain('data-epi-town-day="0"');
    expect(html).toContain('60 vaccinated');
  });

  it('counts a started town run toward the "run a simulation" quest, like the old Start button', () => {
    const hook = window.StemLab._registry.epidemicSim.questHooks.find((q) => q.id === 'run_sim');
    expect(hook.check({})).toBe(false);
    expect(hook.check(null)).toBe(false);
    expect(hook.check({ particleRunning: true })).toBe(true);
    expect(hook.check({ townPlays: 1 })).toBe(true);
    expect(hook.progress({ townPlays: 0 })).toBe('Start sim');
  });
});

describe('"Run 24 stochastic runs" on the main chart', () => {
  beforeEach(load);

  it('the thin lines are the very runs the stored band summarises', () => {
    const params = { r0: 2.5, vaccRate: 10, infectPeriod: 10, popSize: 1000, simDays: 120, initialInfectedPct: 0.5, runs: 24, seed: 4242 };
    const summary = Core.solveSIRStochastic(params);
    expect(Object.keys(summary).sort()).toEqual(['data', 'runs', 'seed']);          // nothing extra is saved in student state
    const runs = V.ensembleRuns(params);
    expect(runs.length).toBe(24);
    expect(V.ensembleRuns(params)).toBe(runs);                                       // cached, not recomputed per render
    summary.data.forEach((row, day) => {
      const values = runs.map((series) => series[day]).sort((a, b) => a - b);
      expect(row.lower).toBe(values[Math.floor(23 * 0.10)]);
      expect(row.upper).toBe(values[Math.floor(23 * 0.90)]);
      expect(row.mean).toBeCloseTo(values.reduce((a, b) => a + b, 0) / 24, 10);
    });
    expect(new Set(runs.map((series) => Math.max(...series).toFixed(3))).size).toBeGreaterThan(12);   // they really differ
  });
});

describe('main SIR chart on a phone', () => {
  let root, container;
  const realWidth = window.innerWidth;
  function mountAt(width, data) {
    Object.defineProperty(window, 'innerWidth', { value: width, configurable: true, writable: true });
    load();
    container = document.createElement('div'); document.body.append(container);
    root = ReactDOMClient.createRoot(container);
    const state = { epidemicSim: data || {} };
    act(() => root.render(React.createElement(function Host() { return window.StemLab._registry.epidemicSim.render(makeCtx({ toolData: state, setToolData() {} })); })));
    return container.querySelector('svg[aria-label^="SIR epidemic projection chart"]');
  }
  afterEach(() => { if (root) act(() => root.unmount()); container?.remove(); root = null; Object.defineProperty(window, 'innerWidth', { value: realWidth, configurable: true, writable: true }); });

  it('draws a narrower chart with 13 px labels instead of scaling 10 px labels down to about 5 px', () => {
    const wide = mountAt(1280);
    expect(wide.getAttribute('viewBox')).toBe('0 0 700 302');
    expect([...wide.querySelectorAll('text')].every((t) => Number(t.getAttribute('font-size')) === 10)).toBe(true);
    expect(wide.textContent).toContain('Peak window');
    act(() => root.unmount()); container.remove(); root = null;
    const narrow = mountAt(390);
    expect(narrow.getAttribute('viewBox')).toBe('0 0 370 302');
    const sizes = [...narrow.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')));
    expect(sizes.length).toBeGreaterThan(8);
    expect(Math.min(...sizes) * (326 / 370)).toBeGreaterThanOrEqual(11.4);       // drawn about 326 px wide inside the card
    expect(narrow.textContent).not.toContain('Peak window');                    // phase labels collide at this width; the shading stays
    expect(narrow.querySelectorAll('rect[opacity="0.045"]').length).toBe(2);
    expect([...narrow.querySelectorAll('text')].filter((t) => /^d\d+$/.test(t.textContent)).length).toBeLessThanOrEqual(7);
  });

  it('wraps a five-item legend onto two rows on a phone', () => {
    const narrow = mountAt(390, { tab: 'seir', lastRunParams: { tab: 'seir', r0: 4, vaccRate: 0, infectPeriod: 10, latentPeriod: 5, popSize: 1000000, simDays: 300, initialInfectedPct: 0.1 } });
    expect(narrow.getAttribute('viewBox')).toBe('0 0 370 320');
    const legend = [...narrow.querySelectorAll('g[transform^="translate("]')].map((g) => g.getAttribute('transform'));
    expect(legend).toEqual(['translate(8,292)', 'translate(126,292)', 'translate(244,292)', 'translate(8,310)', 'translate(126,310)']);
  });
});

describe('fixes found on the way', () => {
  it('high contrast: the translucent white cards are forced black (they sat at #b3b3b3 under white text)', () => {
    expect(source).toContain('.theme-contrast [data-epidemic-tool] [class*="bg-white/"]{background-color:#000000!important');
  });

  it('slider "exact value" boxes are a 44 px touch target', () => {
    expect(source).toMatch(/rounded-lg',\n\s+style: \{ minHeight: 44 \},\n\s+'aria-label': label \+ ' exact value'/);
  });

  it('range sliders keep a visible track (appearance-none hid it, leaving only the thumb)', () => {
    expect(source).not.toContain("rounded-full appearance-none cursor-pointer'");
    expect(source.match(/type: 'range'/g).length).toBeGreaterThan(3);
  });
});
