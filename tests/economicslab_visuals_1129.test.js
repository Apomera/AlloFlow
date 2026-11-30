// Economics Lab visuals pass (2026-11-30): pictures drawn from the same numbers as
// the readouts beside them.
// - Business Sim: a break-even chart (revenue line vs total-cost line). It appears only
//   after the break-even prediction (same gate as the number) and its crossing is the
//   engine's bizBreakEven.
// - Credit card race: "where your payments go" bars (balance + interest = total paid)
//   and chart text of at least 12 viewBox units.
// - Compound interest calculator: each year split into start / interest on the start /
//   interest on interest; the three rounded parts add up to the rounded readout.
// - Policy Inquiry: one shared scale, no bar off the chart, every bar labelled.
// - Budget pie: a key that names every slice (small slices had color only).
// Fail-first: ECON_VIS_SRC=C:/tmp/steam_visuals_1129/economicslab/start.js runs this file
// against the copy saved before the pass.
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, ReactDOMClient, loadTool, resetStemLab, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.ECON_VIS_SRC || 'stem_lab/stem_tool_economicslab.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
const TOOL = 'economicsLab';
const { act } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let cfg, E, V;
beforeEach(() => { resetStemLab(); cfg = loadTool(FILE, TOOL); E = cfg._engine; V = cfg._vis || {}; });

function mount(initial) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  function App() {
    const [d, setD] = React.useState(initial);
    return cfg.render(makeCtx({ toolData: d, setToolData: setD, callGemini: null, awardXP: () => {} }));
  }
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(App)); });
  return { host, done: () => { act(() => root.unmount()); host.remove(); } };
}

describe('break-even chart geometry = the engine', () => {
  it('the lines cross at fixed / margin, and that rounds up to ECON_ENGINE.bizBreakEven', () => {
    expect(typeof V.breakEvenGeom).toBe('function');
    let checked = 0;
    for (const tpl of E.BIZ_TEMPLATES) {
      const b = E.bizNormalize(tpl);
      for (const pm of [0.6, 1, 1.5, 2.5]) {
        for (const staff of [0, 1, 3]) {
          for (const mkt of [0, 25]) {
            const lv = { price: b.suggestedPrice * pm, staff, marketing: mkt };
            const fixed = b.dailyFixedCosts + staff * b.staffWage + mkt;
            const cap = b.maxDailyCustomers + staff * b.staffCapacity;
            const g = V.breakEvenGeom({ price: lv.price, unitCost: b.unitCost, fixed, capacity: cap });
            const be = E.bizBreakEven(b, lv, {});
            expect(g.beCeil).toBe(be);
            if (g.be) {
              // Revenue and cost meet at the drawn point.
              expect(Math.abs(g.be.y - g.be.yCost)).toBeLessThan(1e-6);
              expect(g.beExact * lv.price).toBeCloseTo(fixed + b.unitCost * g.beExact, 6);
            }
            expect(g.profitAtCap).toBeCloseTo(cap * (lv.price - b.unitCost) - fixed, 9);
            // Every drawn coordinate stays inside the 340 x 236 frame.
            for (const v of g.revLine.concat(g.costLine)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(340); }
            checked++;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(50);
  });

  it('a whole-number break-even is not pushed up by float noise ($75 / $0.15 is 500, not 501)', () => {
    const b = { businessName: 'Test stand', suggestedPrice: 0.7, unitCost: 0.55, dailyFixedCosts: 75, baseDemand: 60, maxDailyCustomers: 140 };
    expect(0.7 - 0.55).not.toBe(0.15); // the float trap this guards against
    expect(E.bizBreakEven(b, { price: 0.7 }, {})).toBe(500);
    const ch = E.bizBreakEvenChoices(b, { price: 0.7 }, {});
    expect(ch.correct).toBe(500);
    expect(ch.options.some((o) => o.kind === 'key' && o.n === 500)).toBe(true);
  });

  it('price at or below unit cost: no crossing, the whole chart is loss', () => {
    const g = V.breakEvenGeom({ price: 1, unitCost: 1.5, fixed: 75, capacity: 140 });
    expect(g.beCeil).toBe(Infinity);
    expect(g.be).toBe(null);
    expect(g.profit).toBe(null);
    expect(g.profitAtCap).toBeLessThan(0);
  });
});

describe('Business Sim: the chart waits for the prediction, then matches the readout', () => {
  const lemon = () => {
    const b = E.bizNormalize(E.BIZ_TEMPLATES[0]);
    return { econTab: 'entrepreneur', enBusiness: b, enBizRun: 1, enBizCash: 9600, enBizDay: 1, enBizRep: 50, enBizPrice: b.suggestedPrice, enBizHistory: [] };
  };

  it('is absent while the break-even prediction is open', () => {
    const ui = mount(lemon());
    expect(ui.host.querySelector('[data-economicslab-be-predict]')).toBeTruthy();
    expect(ui.host.querySelector('[data-eco-vis="breakeven"]')).toBe(null);
    ui.done();
  });

  it('after the prediction, the chart label equals the Break-Even card', () => {
    const s = lemon();
    s.enBePred = { biz: s.enBusiness.businessName, run: 1, pick: 52, kind: 'key', correct: 52, fixed: 75, margin: 1.45, ok: true };
    const ui = mount(s);
    const svg = ui.host.querySelector('[data-eco-vis="breakeven"]');
    expect(svg).toBeTruthy();
    const card = ui.host.querySelector('[data-economicslab-breakeven]');
    expect(card.getAttribute('data-economicslab-breakeven')).toBe('shown');
    expect(svg.getAttribute('data-be-label')).toBe(card.textContent.trim());
    expect(svg.getAttribute('aria-label')).toMatch(new RegExp('cross at ' + card.textContent.trim() + ' '));
    // Text in the picture is at least 12 viewBox units (the frame renders at about 1:1 at 390 px).
    for (const tx of svg.querySelectorAll('text')) expect(Number(tx.getAttribute('font-size'))).toBeGreaterThanOrEqual(12);
    ui.done();
  });

  it('plots the last day on the lines only when it ran at the current settings', () => {
    const s = lemon();
    const b = s.enBusiness;
    const day = E.bizDay(b, { price: b.suggestedPrice }, { rep: 50, day: 1 }, () => 0.5);
    s.enBizHistory = [Object.assign({ day: 1 }, day)];
    s.enBizDay = 2;
    let ui = mount(s);
    const mark = ui.host.querySelector('[data-be-day]');
    expect(mark).toBeTruthy();
    expect(ui.host.querySelector('[data-eco-vis="breakeven"]').getAttribute('aria-label')).toMatch(new RegExp(day.customers + ' sold'));
    ui.done();
    // A different price now: that day is not on these lines, so no dot.
    s.enBizPrice = b.suggestedPrice * 1.5;
    ui = mount(s);
    expect(ui.host.querySelector('[data-eco-vis="breakeven"]')).toBeTruthy();
    expect(ui.host.querySelector('[data-be-day]')).toBe(null);
    ui.done();
  });
});

describe('credit card race: where the payments go', () => {
  it('balance + rounded interest = total, the same interest the lanes print', () => {
    expect(typeof V.cardSplit).toBe('function');
    for (const bal of [500, 3000, 10000]) {
      for (const apr of [10, 22, 30]) {
        const minP = E.cardPayoff({ balance: bal, apr, rule: 'minimum' });
        const fixP = E.cardPayoff({ balance: bal, apr, rule: 'fixed', payment: 400 });
        const sp = V.cardSplit(bal, minP, fixP);
        const [m, f] = sp.rows;
        expect(m.interest).toBe(Math.round(minP.interest));
        expect(m.total).toBe(bal + m.interest);
        expect(Math.abs(m.total - minP.paid)).toBeLessThanOrEqual(1);
        if (!fixP.never) expect(f.total).toBe(bal + Math.round(fixP.interest));
        // The longer bar fills the frame exactly; nothing overflows.
        const fr = sp.rows.map((r) => r.principalFrac + r.interestFrac);
        expect(Math.max(...fr)).toBeCloseTo(1, 9);
      }
    }
  });

  it('shows the bars only after the reveal, with totals matching the lanes', () => {
    const pre = mount({ econTab: 'personalFinance' });
    expect(pre.host.querySelector('[data-cc-predict]')).toBeTruthy();
    expect(pre.host.querySelector('[data-eco-vis="cc-split"]')).toBe(null);
    pre.done();
    const ui = mount({ econTab: 'personalFinance', ccBal: 3000, ccApr: 22, ccPay: 150, ccPick: 'c', ccGuess: 'c', ccGuessFor: '3000@22' });
    const split = ui.host.querySelector('[data-eco-vis="cc-split"]');
    expect(split).toBeTruthy();
    const minP = E.cardPayoff({ balance: 3000, apr: 22, rule: 'minimum' });
    const row = split.querySelector('[data-cc-split="minimum"]');
    expect(row.getAttribute('data-cc-interest')).toBe(String(Math.round(minP.interest)));
    expect(ui.host.querySelector('[data-cc-lane="minimum"]').textContent).toContain('$' + Math.round(minP.interest).toLocaleString());
    for (const svg of ui.host.querySelectorAll('[data-cc-chart], [data-eco-vis="cc-split"]')) {
      for (const tx of svg.querySelectorAll('text')) expect(Number(tx.getAttribute('font-size'))).toBeGreaterThanOrEqual(12);
    }
    ui.done();
  });
});

describe('compound interest: the picture adds up to the readout', () => {
  it('every year splits exactly; the rounded parts sum to the rounded total', () => {
    expect(typeof V.compoundSplit).toBe('function');
    for (const [p, r, y] of [[1000, 7, 30], [100, 1, 1], [50000, 15, 50], [2500, 3.5, 12]]) {
      const cs = V.compoundSplit(p, r, y);
      expect(cs.rows.length).toBe(y + 1);
      for (const row of cs.rows) expect(row.principal + row.simple + row.onInterest).toBeCloseTo(row.total, 6);
      const fv = p * Math.pow(1 + r / 100, y);
      expect(cs.totals.total).toBe(Math.round(fv));
      expect(cs.totals.principal + cs.totals.simple + cs.totals.onInterest).toBe(Math.round(fv));
      expect(cs.totals.simple + cs.totals.onInterest).toBe(Math.round(fv - p));
      for (const dbl of cs.doubles) expect(p * Math.pow(1 + r / 100, dbl.year)).toBeCloseTo(dbl.times * p, 6);
    }
  });

  it('a hostile saved year count cannot hang the loop', () => {
    expect(V.compoundSplit(1000, 7, 1e9).rows.length).toBe(101);
    expect(V.compoundSplit(1000, 7, NaN).rows.length).toBe(1);
  });

  it('renders under the calculator readout with legend numbers that sum to it', () => {
    const ui = mount({ econTab: 'personalFinance', showCompoundCalc: true, pfPrincipal: 1000, pfRate: 7, pfYears: 30 });
    const pic = ui.host.querySelector('[data-economicslab-compound-pic]');
    expect(pic).toBeTruthy();
    expect(pic.querySelectorAll('[data-ci-year]').length).toBe(31);
    const nums = [...pic.querySelectorAll('li')].map((li) => Number(li.textContent.replace(/[^0-9]/g, '')));
    expect(nums.reduce((a, b) => a + b, 0)).toBe(Math.round(1000 * Math.pow(1.07, 30)));
    ui.done();
  });
});

describe('Policy Inquiry bars', () => {
  it('one shared scale; no bar taller than the half-height at any lever extreme', () => {
    expect(typeof V.policyBars).toBe('function');
    const cases = [[0, 0, 0], [0.4, 0.12, -0.14], [-6.25, 4.7, 2.19], [-1.25, 3.5, 0.44], [7.9, 2.4, -2.77]];
    for (const vals of cases) {
      const pb = V.policyBars(vals, 54);
      for (const b of pb.bars) expect(b.h).toBeLessThanOrEqual(54 + 1e-9);
      const big = Math.max(...vals.map(Math.abs));
      expect(pb.scale).toBeGreaterThanOrEqual(big);
      // Same scale for all three: height ratios equal value ratios.
      if (vals[0] && vals[1]) expect(pb.bars[0].h / pb.bars[1].h).toBeCloseTo(Math.abs(vals[0] / vals[1]), 9);
    }
  });

  it('the widget chart labels every bar with its value and has no text under 12', () => {
    const ui = mount({ econTab: 'inquiry', policyIQ: { taxCut: 0, govSpend: 0, rateChange: 0, tariff: 25 } });
    const svg = ui.host.querySelector('[data-eco-vis="policy-bars"]');
    expect(svg).toBeTruthy();
    expect(svg.textContent).toContain('+3.50pp');
    for (const tx of svg.querySelectorAll('text')) expect(Number(tx.getAttribute('font-size'))).toBeGreaterThanOrEqual(12);
    for (const g of svg.querySelectorAll('[data-iq-h]')) expect(Number(g.getAttribute('data-iq-h'))).toBeLessThanOrEqual(54);
    ui.done();
  });
});

describe('budget pie key', () => {
  it('names every slice the pie draws, including the small ones', () => {
    expect(typeof V.pfSlices).toBe('function');
    const bud = E.pfBudget({});
    const pie = V.pfSlices(bud, {});
    const keys = pie.slices.map((s) => s.key);
    expect(keys).toContain('fun');
    expect(pie.slices.find((s) => s.key === 'fun').share).toBeLessThan(0.06);
    const ui = mount({ econTab: 'personalFinance' });
    const key = ui.host.querySelector('[data-eco-vis="pf-legend"]');
    expect(key).toBeTruthy();
    expect([...key.querySelectorAll('[data-pf-slice]')].map((li) => li.getAttribute('data-pf-slice'))).toEqual(keys);
    expect(key.textContent).toContain('Fun $' + Math.round(bud.fun));
    ui.done();
  });
});

describe('hostile saved state', () => {
  it('odd saved values render without throwing and without a runaway picture', () => {
    const b = E.bizNormalize(E.BIZ_TEMPLATES[1]);
    const ui = mount({ econTab: 'personalFinance', showCompoundCalc: true, pfPrincipal: 1000, pfRate: 7, pfYears: 1e9, ccGuess: 'zz', ccGuessFor: 'x' });
    expect(ui.host.querySelector('[data-economicslab-compound-pic]')).toBe(null);
    ui.done();
    const ui2 = mount({ econTab: 'entrepreneur', enBusiness: b, enBizRun: 2, enBizPrice: 'cheap', enBizHistory: [{ price: 'x', costs: null, customers: 1e12, revenue: 'lots', profit: NaN }, null, 7], enBizEmployees: 999, enBizMarketing: -5 });
    const svg = ui2.host.querySelector('[data-eco-vis="breakeven"]');
    expect(svg).toBeTruthy();
    expect(ui2.host.querySelector('[data-be-day]')).toBe(null);
    ui2.done();
  });
});

describe('motion', () => {
  it('the race wipe and bar growth are CSS-only and switched off for reduced motion', () => {
    expect(SRC).toMatch(/@media \(prefers-reduced-motion: reduce\)\{\.eco-vis-grow,\.eco-vis-wipe\{animation:none!important;\}\.eco-vis-wipe\{display:none;\}\}/);
  });
});
