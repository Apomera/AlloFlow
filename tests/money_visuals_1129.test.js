// Money Math pictures (2026-11-29): every drawn amount comes from the tool's own model,
// nothing is revealed before the student answers, and hostile saved state cannot break a picture.
// Fail-first: MONEY_VIS_SRC=C:/tmp/steam_visuals_1129/money/start.js runs the same checks on the old file.
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.MONEY_VIS_SRC || 'stem_lab/stem_tool_money.js';
let root;
beforeEach(() => { vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true); resetStemLab(); document.body.innerHTML = '<div id="root"></div>'; loadTool(FILE, 'moneyMath'); });
afterEach(async () => { if (root) await React.act(() => root.unmount()); root = null; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const core = () => window.MoneyMathLearning;
const viz = () => core().visuals;
async function mount(patch = {}, extra = {}) {
  let latest; const awardXP = vi.fn();
  function App() {
    const [state, setState] = React.useState({ _moneyMath: { tab: 'change', currency: 'USD', ...patch } });
    latest = state;
    return window.StemLab._registry.moneyMath.render(makeCtx({ toolData: state, setToolData: setState, awardXP, ...extra }));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  return { state: () => latest._moneyMath, awardXP };
}
const panel = () => document.getElementById('money-tool-panel');
const fig = (name) => document.querySelector('[data-money-fig="' + name + '"]');
async function click(name) {
  const el = [...document.querySelectorAll('button')].find((b) => b.textContent.trim().includes(name) || b.getAttribute('aria-label') === name);
  expect(el, name).toBeTruthy();
  await React.act(() => el.click());
}
async function enter(label, value) {
  const el = document.querySelector('input[aria-label="' + label + '"]');
  expect(el, label).toBeTruthy();
  await React.act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
const fmtUSD = (units) => '$' + (units / 100).toFixed(2);

describe('picture geometry is the model', () => {
  it('change line: jumps are the journey steps and end at the amount paid', () => {
    for (const [price, paid] of [[2.78, 5], [0.01, 1], [3, 5], [7.35, 10], [0, 0], [19.99, 20]]) {
      const j = core().changeJourney(price, paid, 100);
      const line = viz().changeLine(j, 0, j.steps.length, 320);
      expect(line.jumps.reduce((s, x) => s + x.add, 0)).toBe(j.due);
      expect(line.reached).toBe(j.steps.length ? j.end : j.start);
      expect(line.xStart).toBe(30);
      if (j.due) expect(line.xEnd).toBeCloseTo(290, 6);
      line.jumps.forEach((x) => expect(x.xb).toBeGreaterThan(x.xa));
    }
    expect(viz().changeLine({ ok: false, steps: [] }, 0, 0)).toBeNull();
    const j = core().changeJourney(2.78, 5, 100);
    expect(viz().changeLine(j, 0, 99).jumps.length).toBe(j.steps.length);
    expect(viz().changeLine(j, 'x', 'abc').jumps.length).toBe(0);
    expect(viz().changeLine(j, -50, -2).tray).toBe(0);
  });
  it('change line: the tray bar is the student\u2019s tray and marks an exact match', () => {
    const j = core().changeJourney(2.78, 5, 100);
    expect(viz().changeLine(j, 222, 0).trayMatches).toBe(true);
    const over = viz().changeLine(j, 300, 0);
    expect(over.trayMatches).toBe(false);
    expect(over.xTray).toBeCloseTo(290, 6);
    expect(over.xEnd).toBeLessThan(over.xTray);
  });
  it('count-up pieces add exactly to the change due, smallest first', () => {
    const pieces = [{ units: 100, count: 2, isBill: true }, { units: 10, count: 2 }, { units: 1, count: 2 }];
    const s = viz().countUpPieces(278, pieces);
    expect(s.added).toBe(222); expect(s.end).toBe(500);
    expect(s.pieces.map((p) => p.units)).toEqual([1, 1, 10, 10, 100, 100]);
    s.pieces.forEach((p, i) => { if (i) expect(p.from).toBe(s.pieces[i - 1].to); });
    const big = viz().countUpPieces(0, [{ units: 10000, count: 90 }, { units: 1, count: 3 }]);
    expect(big.grouped).toBe(true); expect(big.end).toBe(900003); expect(big.pieces.length).toBe(2);
  });
  it('tip shares add to the bill plus tip; discount parts add to the original', () => {
    for (let bill = 5; bill < 60; bill += 3.37) for (const pct of [10, 15, 18, 20, 25]) for (const diners of [2, 3, 4, 5, 6]) {
      const m = core().percentModel('tip', Math.round(bill * 100) / 100, pct, diners, 100);
      const p = viz().percentPicture(m);
      expect(p.sharesSum).toBe(m.total);
      expect(p.shares.length).toBe(diners);
      expect(p.billFrac + p.tipFrac).toBeCloseTo(1, 12);
      expect(p.cells.reduce((s, c) => s + c, 0)).toBe(pct);
    }
    for (let orig = 5; orig < 200; orig += 7.31) for (const pct of [10, 25, 30, 75]) for (const coupon of [0, 0.5, 2, 5]) {
      const m = core().percentModel('discount', Math.round(orig * 100) / 100, pct, coupon, 100);
      const p = viz().percentPicture(m);
      expect(p.off + p.coupon + p.final).toBe(p.original);
      expect(p.offFrac + p.couponFrac + p.finalFrac).toBeCloseTo(1, 12);
    }
    expect(viz().percentPicture({ ok: false })).toBeNull();
  });
  it('line chart maps every value and refuses values it cannot draw honestly', () => {
    const c = viz().lineChart([[{ x: 0, y: 1000 }, { x: 10, y: 1967.15 }]], { width: 320, height: 196 });
    expect(c.yMax).toBeGreaterThanOrEqual(1967.15);
    expect(c.pts[0][1].sx).toBeCloseTo(320 - 12, 6);
    expect(c.sy(0)).toBeCloseTo(c.baseY, 9);
    expect(c.sy(c.yMax)).toBeCloseTo(12, 9);
    expect(c.xTicks[0].v).toBe(0); expect(c.xTicks[c.xTicks.length - 1].v).toBe(10);
    expect(viz().lineChart([[{ x: 0, y: NaN }]])).toBeNull();
    expect(viz().lineChart([[{ x: 0, y: -5 }]])).toBeNull();
    expect(viz().lineChart([[{ x: 0, y: Infinity }]])).toBeNull();
    expect(viz().lineChart([])).toBeNull();
  });
  it('growth parts add up to the rounded compound column', () => {
    for (let yr = 0; yr <= 30; yr++) for (const r of [0, 3, 7, 12.5]) {
      const row = { year: yr, compound: 1234 * Math.pow(1 + r / 100 / 12, 12 * yr), simple: 1234 * (1 + r / 100 * yr) };
      const g = viz().growthParts(row, 1234);
      expect(g.principal + g.simpleInterest + g.extra).toBe(Math.round(row.compound));
      expect(g.principal + g.simpleInterest).toBe(Math.round(row.simple));
    }
  });
  it('loan columns keep the totals and never exceed the bar cap', () => {
    const years = Array.from({ length: 100 }, (_, i) => ({ year: i + 1, interest: 10, principal: 20, months: 12 }));
    const c = viz().loanColumns(years, 30);
    expect(c.cols.length).toBeLessThanOrEqual(30);
    expect(c.totalInterest).toBe(1000); expect(c.cols.reduce((s, x) => s + x.principal, 0)).toBe(2000);
    expect(viz().loanColumns([], 30)).toBeNull();
  });
  it('stack segments tile the whole bar', () => {
    const s = viz().stackSegments([300, 200, 698, 100, 104, 'x', -5]);
    expect(s.total).toBe(1402);
    expect(s.segs[s.segs.length - 1].b).toBe(1);
    s.segs.forEach((g, i) => { if (i) expect(g.a).toBeCloseTo(s.segs[i - 1].b, 12); });
  });
});

describe('Making Change picture', () => {
  it('shows the gap as "?" before an answer, then the due amount after a correct answer', async () => {
    await mount({ changePrice: 2.78, changePaid: 5 });
    const line = fig('change-line');
    expect(line).not.toBeNull();
    expect(line.textContent).toContain('Change due: ?');
    expect(line.getAttribute('aria-label')).not.toContain('2.22');
    expect(panel().textContent).not.toContain('$2.22');
    expect(document.querySelector('[data-money-countup]')).toBeNull();
    await enter('Enter the amount of change due', '2.22');
    await click('Check');
    expect(fig('change-line').textContent).toContain('Change due: $2.22');
  });
  it('the count-up pieces drawn after a reveal sum to the change due in every currency', async () => {
    for (const [currency, price, paid] of [['USD', 2.78, 5], ['EUR', 3.37, 5], ['GBP', 0.99, 1], ['JPY', 382, 500], ['INR', 37, 50], ['CAD', 7.35, 10]]) {
      if (root) await React.act(() => root.unmount());
      root = null; document.body.innerHTML = '<div id="root"></div>';
      await mount({ currency, changePrice: price, changePaid: paid });
      await click('Show worked solution');
      const scale = currency === 'JPY' ? 1 : 100;
      const due = core().changeJourney(price, paid, scale).due;
      const drawn = [...document.querySelectorAll('[data-money-countup-piece]')].reduce((s, el) => s + Number(el.getAttribute('data-money-countup-piece')), 0);
      expect(drawn, currency).toBe(due);
      expect(Number(document.querySelector('[data-money-countup-sum]').getAttribute('data-money-countup-sum'))).toBe(due);
    }
  });
  it('the guide draws one arc per jump shown, matching the guide text', async () => {
    await mount({ changePrice: 2.78, changePaid: 5 });
    await click('Start count-up guide');
    expect(document.querySelectorAll('[data-money-change-jump]').length).toBe(0);
    await click('Next jump');
    expect(document.querySelectorAll('[data-money-change-jump]').length).toBe(1);
    expect(fig('change-line').textContent).toContain('+$0.22');
    await click('Next jump');
    expect(document.querySelectorAll('[data-money-change-jump]').length).toBe(2);
    expect(fig('change-line').textContent).toContain('+$2.00');
  });
  it('the tray bar is drawn from the student\u2019s own tray', async () => {
    await mount({ changePrice: 2.78, changePaid: 5, changeLearning: { key: 'USD|0|2.78|5', pieces: [100, 25, 'junk', 1e9], step: null } });
    expect(document.querySelector('[data-money-change-tray-bar]').getAttribute('data-money-change-tray-bar')).toBe('125');
    expect(document.querySelector('[data-money-change-tray-note]').textContent).toContain('$2.78 + $1.25 = $4.03');
  });
});

describe('Tips and discounts pictures', () => {
  it('tip: percent and split are drawn, money answers stay hidden until checked', async () => {
    const st = { tab: 'tips', tipMode: 'tip', tipBill: 6.61, tipPct: 15, tipDiners: 4 };
    await mount(st);
    const f = fig('tip');
    expect(f).not.toBeNull();
    expect(document.querySelectorAll('[data-money-percent-cell]').length).toBe(15);
    expect(document.querySelectorAll('[data-money-viz-share]').length).toBe(4);
    expect(f.textContent).toContain('Tip ?'); expect(f.textContent).not.toContain('$1.90'); expect(f.textContent).not.toContain('$0.99');
    expect(f.getAttribute('aria-label')).not.toContain('$1.90');
    await enter('Tip per person answer', '1.90');
    await click('Check');
    const m = core().percentModel('tip', 6.61, 15, 4, 100);
    expect(fig('tip').textContent).toContain('Tip ' + fmtUSD(m.part));
    expect(fig('tip').textContent).toContain(fmtUSD(m.roundedShare));
    const shares = [...document.querySelectorAll('[data-money-viz-share]')].reduce((s, el) => s + Number(el.getAttribute('data-money-viz-share')), 0);
    expect(shares).toBe(m.total);
  });
  it('discount: original, percent and coupon shown; amount off and sale price hidden until checked', async () => {
    await mount({ tab: 'tips', tipMode: 'discount', discOriginal: 24.99, discPercent: 30, discCoupon: 2 });
    const f = fig('discount');
    expect(f.textContent).toContain('$24.99'); expect(f.textContent).toContain('$2.00');
    expect(f.textContent).not.toContain('$15.49'); expect(f.textContent).not.toContain('$7.50');
    await enter('Sale price answer', '15.49');
    await click('Check');
    const m = core().percentModel('discount', 24.99, 30, 2, 100);
    expect(fig('discount').textContent).toContain('You pay: ' + fmtUSD(m.total));
    expect(fig('discount').textContent).toContain('\u2212' + fmtUSD(m.part));
  });
  it('a supported reveal shows the amounts and earns no XP', async () => {
    const app = await mount({ tab: 'tips', tipMode: 'tip', tipBill: 6.61, tipPct: 15, tipDiners: 4 });
    await click('Show percentage model (supported practice)');
    expect(fig('tip').textContent).toContain('$0.99');
    expect(app.awardXP).not.toHaveBeenCalled();
  });
  it('an invalid saved problem draws no picture and does not crash', async () => {
    await mount({ tab: 'tips', tipMode: 'tip', tipBill: 6.61, tipPct: 150, tipDiners: 4 });
    expect(fig('tip')).toBeNull();
    await React.act(() => root.unmount()); root = null; document.body.innerHTML = '<div id="root"></div>';
    await mount({ tab: 'tips', tipMode: 'discount', discOriginal: -3, discPercent: 'x', discCoupon: 2 });
    expect(fig('discount')).toBeNull();
  });
});

describe('Personal finance charts', () => {
  it('compound chart: readout equals the table row and the model at every year', async () => {
    await mount({ tab: 'finance', finSub: 'compound', ciPrincipal: 1000, ciRate: 7, ciYears: 10, ciFreq: 'yearly', ciScrubYear: 5 });
    const read = JSON.parse(document.querySelector('[data-money-compound-readout]').getAttribute('data-money-compound-readout'));
    const c5 = 1000 * Math.pow(1.07, 5), s5 = 1000 * (1 + 0.07 * 5);
    expect(read).toEqual([1000, Math.round(s5) - 1000, Math.round(c5) - Math.round(s5), Math.round(c5)]);
    const row = [...panel().querySelectorAll('tbody tr')].find((tr) => tr.firstChild.textContent === '5');
    expect(row.children[1].textContent).toBe('$' + Math.round(c5).toLocaleString());
    expect(document.querySelector('[data-money-compound-readout]').textContent).toContain('$' + Math.round(c5).toLocaleString());
    const pts = document.querySelector('[data-money-line="compound"]').getAttribute('points').split(' ').map((p) => p.split(',').map(Number));
    expect(pts.length).toBe(11);
    const ys = pts.map((p) => p[1]);
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeLessThan(ys[i - 1]);
  });
  it('compound chart: hostile saved values give a message, never NaN geometry', async () => {
    for (const bad of [{ ciPrincipal: -5 }, { ciRate: NaN }, { ciPrincipal: Infinity }, { ciRate: -300 }]) {
      if (root) await React.act(() => root.unmount());
      document.body.innerHTML = '<div id="root"></div>';
      await mount({ tab: 'finance', finSub: 'compound', ...bad });
      expect(document.querySelector('[data-money-fig-missing="compound"]'), JSON.stringify(bad)).not.toBeNull();
      [...document.querySelectorAll('[data-money-fig] *')].forEach((el) => ['points', 'd', 'x', 'y', 'width', 'height', 'cx', 'cy'].forEach((a) => expect(String(el.getAttribute(a))).not.toMatch(/NaN|Infinity/)));
    }
    if (root) await React.act(() => root.unmount());
    document.body.innerHTML = '<div id="root"></div>';
    await mount({ tab: 'finance', finSub: 'compound', ciScrubYear: 999 });
    expect(document.querySelector('[data-money-compound-readout]').textContent).toContain('Year 10:');
  });
  it('retirement bars show the same contributed and growth amounts as the cards', async () => {
    await mount({ tab: 'finance', finSub: 'retire' });
    const contrib = [...document.querySelectorAll('[data-money-retire-contrib]')].map((el) => Number(el.getAttribute('data-money-retire-contrib')));
    const growth = [...document.querySelectorAll('[data-money-retire-growth]')].map((el) => Number(el.getAttribute('data-money-retire-growth')));
    const text = panel().textContent;
    contrib.forEach((v) => expect(text).toContain('Contributed: $' + v.toLocaleString()));
    growth.forEach((v) => expect(text).toContain('Growth: $' + v.toLocaleString()));
    expect(document.querySelector('[data-money-line="early"]')).not.toBeNull();
  });
  it('loan columns add up to the loan and its total interest', async () => {
    await mount({ tab: 'finance', finSub: 'loans', loanAmt: 25000, loanRate: 5, loanTerm: 60 });
    const cols = [...document.querySelectorAll('[data-money-loan-col]')].map((el) => JSON.parse(el.getAttribute('data-money-loan-col')));
    expect(cols.length).toBe(5);
    const r = 0.05 / 12, pay = 25000 * r * Math.pow(1 + r, 60) / (Math.pow(1 + r, 60) - 1);
    expect(Math.abs(cols.reduce((s, c) => s + c[1], 0) - 25000)).toBeLessThanOrEqual(3);
    expect(Math.abs(cols.reduce((s, c) => s + c[0], 0) - (pay * 60 - 25000))).toBeLessThanOrEqual(3);
    for (let i = 1; i < cols.length; i++) expect(cols[i][0]).toBeLessThan(cols[i - 1][0]);
    if (root) await React.act(() => root.unmount());
    document.body.innerHTML = '<div id="root"></div>';
    await mount({ tab: 'finance', finSub: 'loans', loanAmt: 250000, loanRate: 6.5, loanTerm: 1e9 });
    expect(document.querySelectorAll('[data-money-loan-col]').length).toBeLessThanOrEqual(30);
  });
});

describe('Grocery cart bar and answer integrity', () => {
  const cart = [{ name: 'Apples', price: 1.5, pricePer: 'lb', weight: 2 }, { name: 'Lettuce', price: 2, pricePer: 'each', qty: 1 }, { name: 'Milk', price: 3.49, pricePer: 'each', qty: 2 }];
  it('the stacked bar equals the receipt total', async () => {
    await mount({ tab: 'store', grade: 'high', cart });
    const bar = document.querySelector('[data-money-cart-bar]');
    expect(Number(bar.getAttribute('data-money-cart-bar'))).toBe(1198 + Math.round(1198 * 0.08));
    const segs = [...document.querySelectorAll('[data-money-cart-seg]')].map((el) => Number(el.getAttribute('data-money-cart-seg')));
    expect(segs).toEqual([300, 200, 698, 96]);
    expect(panel().textContent).toContain('$12.94');
  });
  it('Challenge Mode never draws the cart total', async () => {
    await mount({ tab: 'store', grade: 'high', cart, challengeMode: true });
    expect(document.querySelector('[data-money-cart-bar]')).toBeNull();
    expect(fig('cart')).toBeNull();
  });
  it('looking at pictures earns no XP and changes no progress keys', async () => {
    const app = await mount({ tab: 'finance', finSub: 'compound' });
    const range = [...document.querySelectorAll('input[type="range"]')].find((el) => el.getAttribute('aria-valuetext') && el.getAttribute('aria-valuetext').startsWith('Year '));
    await React.act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(range, '3'); range.dispatchEvent(new Event('input', { bubbles: true })); });
    expect(app.state().ciScrubYear).toBe(3);
    expect(app.awardXP).not.toHaveBeenCalled();
    expect(app.state().moneyAwardKeys).toBeUndefined();
    expect(app.state().moneyAnswerShown).toBeUndefined();
  });
});
