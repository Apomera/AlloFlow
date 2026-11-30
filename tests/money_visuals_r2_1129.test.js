// Money Math pictures, round 2 (2026-11-29): currency scales, savings goal columns, quiz model check,
// readable studio overview and share bar. Every drawn amount comes from the tool's own model; nothing is
// shown before the student commits. Fail-first: MONEY_VIS_R2_SRC=C:/tmp/steam_visuals_1129/money/start_r2.js
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.MONEY_VIS_R2_SRC || 'stem_lab/stem_tool_money.js';
const RATES = { USD: 1, EUR: 0.92, GBP: 0.79, CAD: 1.36, JPY: 149.5, MXN: 17.1, AUD: 1.54, INR: 83.1 };
let root;
beforeEach(() => { vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true); resetStemLab(); document.body.innerHTML = '<div id="root"></div>'; loadTool(FILE, 'moneyMath'); });
afterEach(async () => { if (root) await React.act(() => root.unmount()); root = null; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const core = () => window.MoneyMathLearning;
const viz = () => core().visuals;
async function mount(patch = {}, extra = {}) {
  let latest, set; const awardXP = vi.fn();
  function App() {
    const [state, setState] = React.useState({ _moneyMath: { currency: 'USD', ...patch } });
    latest = state; set = setState;
    return window.StemLab._registry.moneyMath.render(makeCtx({ toolData: state, setToolData: setState, awardXP, ...extra }));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  return { state: () => latest._moneyMath, awardXP, patch: async (p) => React.act(() => set((s) => ({ ...s, _moneyMath: { ...s._moneyMath, ...p } }))) };
}
async function remount(patch, extra) {
  if (root) await React.act(() => root.unmount());
  root = null; document.body.innerHTML = '<div id="root"></div>';
  return mount(patch, extra);
}
const fig = (name) => document.querySelector('[data-money-fig="' + name + '"]');
const buttons = () => [...document.querySelectorAll('button')];
async function click(name) {
  const el = buttons().find((b) => b.textContent.trim().includes(name) || b.getAttribute('aria-label') === name);
  expect(el, name).toBeTruthy();
  await React.act(() => el.click());
}
async function enter(label, value) {
  const el = document.querySelector('input[aria-label="' + label + '"]');
  expect(el, label).toBeTruthy();
  await React.act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
const noBadGeometry = () => [...document.querySelectorAll('[data-money-fig] *')].forEach((el) => ['points', 'd', 'x', 'y', 'width', 'height', 'x1', 'y1', 'x2', 'y2'].forEach((a) => expect(String(el.getAttribute(a))).not.toMatch(/NaN|Infinity/)));
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('currency scales geometry', () => {
  it('every tick is converted by the exchange model and the last tick is the answer, for all 64 pairs', () => {
    const codes = Object.keys(RATES);
    for (const from of codes) for (const to of codes) for (const amount of from === 'JPY' ? [0, 1, 137, 5000, 1000000] : [0, 0.01, 1, 92, 137.25, 1000000]) {
      const m = core().exchangeModel(amount, from, to, RATES);
      const sc = viz().exchangeScales(m, RATES, { width: 280, x0: 12, charW: 9, fromLabel: (u) => String(u), toLabel: (u, r) => (r ? '~' : '') + u });
      expect(sc, from + to + amount).not.toBeNull();
      expect(sc.end.fromUnits).toBe(m.sourceUnits);
      expect(sc.end.toUnits).toBe(m.targetUnits);
      sc.ticks.forEach((t, i) => {
        expect(t.toUnits).toBe(core().exchangeModel(t.fromUnits / m.fromScale, from, to, RATES).targetUnits);
        if (i) { expect(t.fromUnits).toBeGreaterThan(sc.ticks[i - 1].fromUnits); expect(t.x).toBeGreaterThan(sc.ticks[i - 1].x); }
      });
      if (m.sourceUnits > 0) expect(sc.end.x).toBeCloseTo(268, 9); else expect(sc.ticks.length).toBe(1);
    }
  });
  it('keeps the most ticks whose labels do not overlap', () => {
    const m = core().exchangeModel(100, 'USD', 'EUR', RATES);
    expect(viz().exchangeScales(m, RATES, { width: 280, charW: 1 }).gaps).toBe(4);
    expect(viz().exchangeScales(m, RATES, { width: 280, charW: 60 }).gaps).toBe(1);
    expect(viz().exchangeScales({ ok: false }, RATES)).toBeNull();
  });
});

describe('Currency Exchange picture', () => {
  const base = { tab: 'exchange', grade: 'elementary', exchFrom: 'EUR', exchTo: 'GBP', exchAmount: 92 };
  it('is hidden before the conversion step and after a wrong answer', async () => {
    await mount(base);
    expect(fig('exchange')).toBeNull();
    await enter('Currency exchange answer', '70');
    await click('Check');
    expect(fig('exchange')).toBeNull();
    await click('Work through the conversion');
    expect(fig('exchange')).toBeNull();
    await click('Next conversion step');
    expect(fig('exchange')).toBeNull();
    expect(document.body.textContent).not.toContain('£79.00');
  });
  it('appears at the step that shows the result, with the fixed classroom rate statement beside it', async () => {
    await mount(base);
    await click('Show complete conversion');
    const f = fig('exchange');
    expect(f).not.toBeNull();
    expect(JSON.parse(document.querySelector('[data-money-exchange-scales]').getAttribute('data-money-exchange-scales'))).toEqual([9200, 7900]);
    expect(f.textContent).toContain('€92.00'); expect(f.textContent).toContain('£79.00');
    expect(f.getAttribute('aria-label')).toContain('£79.00');
    expect(document.querySelector('[data-money-exchange-scales] [data-money-exchange-model-note]').textContent).toContain('not live market quotes');
  });
  it('appears after an independent correct answer and marks rounded ticks', async () => {
    const app = await mount({ ...base, exchFrom: 'USD', exchTo: 'JPY', exchAmount: 12.34 });
    await enter('Currency exchange answer', '1845');
    await click('Check');
    expect(app.state().exchFeedback.ok).toBe(true);
    const ticks = [...document.querySelectorAll('[data-money-exch-tick]')].map((el) => JSON.parse(el.getAttribute('data-money-exch-tick')));
    expect(ticks[ticks.length - 1]).toEqual([1234, 1845]);
    expect(fig('exchange').textContent).toContain('≈¥1,845');
    expect(app.awardXP).toHaveBeenCalledTimes(1);
  });
});

describe('Savings goal picture', () => {
  it('fills to the goal with the planner\u2019s own monthly deposit', () => {
    for (const [target, have, months, rate] of [[15000, 0, 24, 2], [50000, 8000, 60, 4], [3000, 500, 7, 0], [10000, 0, 1, 5], [5000, 0, 1200, 3]]) {
      const r = rate / 100 / 12, fut = r > 0 ? have * Math.pow(1 + r, months) : have, gap = Math.max(0, target - fut);
      const dep = r > 0 ? gap / ((Math.pow(1 + r, months) - 1) / r) : gap / months;
      const p = viz().savingsPath(target, have, months, rate, dep, 100, 24);
      expect(p.points.length).toBeLessThanOrEqual(26);
      expect(p.last.month).toBe(months);
      expect(Math.abs(p.last.balance - target * 100)).toBeLessThanOrEqual(1);
      p.points.forEach((pt, i) => { expect(pt.saved + pt.deposits + pt.interest).toBe(pt.balance); expect(pt.interest).toBeGreaterThanOrEqual(0); if (i) expect(pt.balance).toBeGreaterThanOrEqual(p.points[i - 1].balance); });
    }
    for (const bad of [[15000, 0, 0, 2, 1], [15000, 0, 2.5, 2, 1], [NaN, 0, 24, 2, 1], [-5, 0, 24, 2, 1], [15000, 0, 24, NaN, 1], [15000, 0, 24, 2, Infinity], [15000, 0, 5000, 2, 1], [15000, -1, 24, 2, 1]]) expect(viz().savingsPath(...bad, 100, 24), JSON.stringify(bad)).toBeNull();
  });
  it('agrees with the cards and the slider reads any month, with no XP', async () => {
    const app = await mount({ tab: 'finance', finSub: 'goals' });
    expect(fig('savings')).not.toBeNull();
    const read = () => JSON.parse(document.querySelector('[data-money-sg-readout]').getAttribute('data-money-sg-readout'));
    expect(read()[0]).toBe(24);
    expect(read()[4]).toBe(1500000);
    expect(document.querySelector('[data-money-sg-goal]').getAttribute('data-money-sg-goal')).toBe('1500000');
    const range = fig('savings').closest('[data-money-savings-chart]').querySelector('input[type="range"]');
    await React.act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(range, '12'); range.dispatchEvent(new Event('input', { bubbles: true })); });
    expect(app.state().sgScrubMonth).toBe(12);
    expect(read()[0]).toBe(12);
    expect(read()[1] + read()[2] + read()[3]).toBe(read()[4]);
    expect(document.querySelector('[data-money-sg-selected]').getAttribute('data-money-sg-selected')).toBe('12');
    expect(app.awardXP).not.toHaveBeenCalled();
    expect(app.state().moneyAwardKeys).toBeUndefined();
  });
  it('the deposit shown in the picture rounds to the Per Month card', async () => {
    await mount({ tab: 'finance', finSub: 'goals', sgTarget: 50000, sgHave: 8000, sgMonths: 60, sgRate: 4 });
    const card = [...document.querySelectorAll('p')].find((el) => el.textContent === 'Per Month').nextSibling.textContent;
    const shown = /Deposit each month: \$(\d+\.\d\d)/.exec(document.querySelector('[data-money-savings-chart]').textContent)[1];
    expect('$' + Math.round(Number(shown)).toLocaleString()).toBe(card);
  });
  it('hostile saved values give a message, never broken geometry', async () => {
    for (const bad of [{ sgMonths: 0 }, { sgMonths: NaN }, { sgMonths: 1e9 }, { sgTarget: -5 }, { sgRate: NaN }, { sgHave: Infinity }, { sgScrubMonth: 'x' }]) {
      await remount({ tab: 'finance', finSub: 'goals', ...bad });
      if (bad.sgScrubMonth) expect(fig('savings')).not.toBeNull();
      else expect(document.querySelector('[data-money-fig-missing="savings"]'), JSON.stringify(bad)).not.toBeNull();
      noBadGeometry();
    }
  });
  it('goal buttons are named by their goal and show which is chosen', async () => {
    await mount({ tab: 'finance', finSub: 'goals', sgGoal: 'vacation' });
    expect(buttons().filter((b) => b.getAttribute('aria-label') === 'Target Amount').length).toBe(0);
    const vac = buttons().find((b) => b.textContent.includes('Vacation'));
    expect(vac.getAttribute('aria-pressed')).toBe('true');
    expect(buttons().find((b) => b.textContent.includes('Car')).getAttribute('aria-pressed')).toBe('false');
  });
});

describe('Finance quiz model check', () => {
  const quiz = (fqIdx) => ({ tab: 'finance', finSub: 'quiz', fqIdx });
  it('formulas match the Compound Interest and Loans tabs', async () => {
    const rows = viz().compoundRows(1000, 7, 10);
    await mount({ tab: 'finance', finSub: 'compound', ciPrincipal: 1000, ciRate: 7, ciYears: 10, ciFreq: 'yearly' });
    expect(document.getElementById('money-tool-panel').textContent).toContain('$' + Math.round(rows[10].balance).toLocaleString());
    for (const [rate, months] of [[5, 60], [3, 120]]) {
      const l = viz().loanTotals(20000, rate, months);
      await remount({ tab: 'finance', finSub: 'loans', loanAmt: 20000, loanRate: rate, loanTerm: months });
      expect(document.getElementById('money-tool-panel').textContent).toContain('$' + Math.round(l.totalInterest).toLocaleString());
    }
    expect(viz().compoundRows(0, 7, 10)).toBeNull(); expect(viz().loanTotals(20000, NaN, 60)).toBeNull();
  });
  it('shows nothing before the answer is submitted, then the model picture', async () => {
    const app = await mount(quiz(0));
    expect(document.querySelector('[data-money-quiz-picture]')).toBeNull();
    await click('A. $1,700');
    expect(document.querySelector('[data-money-quiz-picture]')).toBeNull();
    await click('Submit Answer');
    const years = [...document.querySelectorAll('[data-money-quiz-year]')].map((el) => JSON.parse(el.getAttribute('data-money-quiz-year')));
    expect(years.length).toBe(11);
    expect(years[10]).toEqual([10, Math.round(1000 * Math.pow(1.07, 10) * 100)]);
    expect(fig('quiz-growth').textContent).toContain('$1,967.15');
    expect(app.awardXP).not.toHaveBeenCalled();
  });
  it('loan and doubling questions draw their model; others draw nothing', async () => {
    await mount(quiz(1));
    await click('B. 3% for 10 years'); await click('Submit Answer');
    const loans = [...document.querySelectorAll('[data-money-quiz-loan]')].map((el) => Number(el.getAttribute('data-money-quiz-loan')));
    expect(loans).toEqual([Math.round(viz().loanTotals(20000, 5, 60).totalInterest * 100), Math.round(viz().loanTotals(20000, 3, 120).totalInterest * 100)]);
    await remount(quiz(4));
    await click('D. 12 years'); await click('Submit Answer');
    expect(fig('quiz-double').textContent).toContain('Year 12: ×2.01');
    for (const idx of [2, 3, 5]) {
      await remount(quiz(idx));
      await click('A. '); await click('Submit Answer');
      expect(document.querySelector('[data-money-quiz-picture]'), String(idx)).toBeNull();
    }
  });
  it('a saved question index that no longer exists does not crash', async () => {
    await mount(quiz(99));
    expect(document.querySelector('[data-money-root]')).not.toBeNull();
    expect(buttons().some((b) => b.textContent.includes('Next Question'))).toBe(true);
  });
});

describe('Readable overview and share bar', () => {
  it('the studio overview is three panels with 12-unit coin labels and still hides totals in Challenge Mode', async () => {
    await mount({ tab: 'coins', challengeMode: true, placed: [{ name: 'Quarter', value: 0.25, id: 'q' }] });
    const panels = [...document.querySelectorAll('[data-money-studio-panel]')];
    expect(panels.map((p) => p.getAttribute('data-money-studio-panel'))).toEqual(['cash', 'receipt', 'goal']);
    expect(panels.map((p) => p.getAttribute('viewBox').split(' ')[3])).toEqual(['128', '128', '128']);
    const coinLabels = [...panels[0].querySelectorAll('text')].filter((t) => /¢/.test(t.textContent));
    expect(coinLabels.length).toBe(4);
    coinLabels.forEach((t) => expect(Number(t.getAttribute('font-size'))).toBeGreaterThanOrEqual(12));
    expect(document.querySelector('[data-money-studio-overview]').getAttribute('role')).toBe('img');
    expect(document.querySelector('[data-moneymath-focus]').textContent).not.toContain('$0.25');
  });
  it('share bar labels are large and white labels keep 4.5:1 on every fill', async () => {
    await mount({ tab: 'coins', placed: [{ name: 'Penny', value: 0.01, id: 'a' }, { name: 'Quarter', value: 0.25, id: 'b' }, { name: 'Dime', value: 0.1, id: 'c' }] });
    const bar = document.querySelector('[data-money-share-bar]');
    expect(bar).not.toBeNull();
    [...bar.querySelectorAll('text')].forEach((t) => expect(parseFloat(t.style.fontSize)).toBeGreaterThanOrEqual(18));
    expect(document.querySelector('[data-money-share-caption]').textContent).toContain('$0.36');
    const fills = [...bar.querySelectorAll('rect')].map((r) => r.getAttribute('fill')).filter((f) => /^#[0-9a-f]{6}$/i.test(f) && f.toLowerCase() !== '#e2e8f0');
    expect(fills.length).toBeGreaterThan(0);
    fills.forEach((f) => expect(contrast(f, '#ffffff'), f).toBeGreaterThanOrEqual(4.5));
  });
});
