// Unit Converter visuals pass, round 2 (2026-11-29): the metric-prefix canvas
// (readable on a phone, Pause / step, reduced motion read live, the ladder rung
// and Compare scales powers marked instead of cycling), the stacker following
// the category (area as a square grid; a note where there is no stacking
// picture), unit-size bars on All units, and the pictures that appear once a
// Time and money or Chemistry mole answer is in.
// Every picture is checked against the tool's own tables and functions.
// UNITCONVERT_VISUALS_R2_SRC points the suite at another copy (start_r2.js) to
// confirm the gates fail on the old behaviour.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.UNITCONVERT_VISUALS_R2_SRC || 'stem_lab/stem_tool_unitconvert.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let C;
let ctxCalls;

// A 2D context that records what is drawn: fillRect with its fill colour, and text.
function recordingContext() {
  const calls = { rects: [], text: [] };
  const c = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, font: '', textAlign: 'left', globalAlpha: 1, shadowBlur: 0, shadowColor: '',
    setTransform() {}, scale() {}, save() {}, restore() {}, translate() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
    arc() {}, quadraticCurveTo() {}, setLineDash() {}, strokeRect() {},
    fillRect(x, y, w, h) { calls.rects.push({ x, y, w, h, fill: String(this.fillStyle) }); },
    fillText(s, x, y) { calls.text.push({ s: String(s), x, y, font: this.font }); },
    measureText(s) { const px = parseFloat(String(this.font).replace(/^\D*/, '')) || 10; return { width: String(s).length * px * 0.55 }; },
  };
  c._calls = calls;
  return c;
}

beforeEach(() => {
  resetStemLab();
  ctxCalls = null;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function () {
    if (!this._rec) this._rec = recordingContext();
    ctxCalls = this._rec._calls;
    return this._rec;
  });
  loadTool(FILE, 'unitConvert');
  C = window.__UnitConvertCore;
  document.body.innerHTML = '<div id="root"></div>';
});
afterEach(async () => {
  if (root) await React.act(() => root.unmount());
  root = null;
  if (C && C.setNumberLocale) C.setNumberLocale('en');
  vi.restoreAllMocks();
  delete window.matchMedia;
});

async function mount(seed, overrides = {}) {
  const out = { latest: null, xp: [], said: [] };
  const extra = Object.assign({ awardXP: (id, pts, reason) => out.xp.push({ id, pts, reason }), announceToSR: (m) => out.said.push(m), addToast: () => {} }, overrides);
  function App() {
    const [state, setState] = React.useState(seed);
    out.latest = state.unitConvert || {};
    return window.StemLab._registry.unitConvert.render(makeCtx(Object.assign({ toolData: state, setToolData: setState }, extra)));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  return out;
}
async function unmount() {
  if (root) await React.act(() => root.unmount());
  root = null;
  document.body.innerHTML = '<div id="root"></div>';
}
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
async function click(el) { expect(el, 'element to click').toBeTruthy(); await React.act(() => el.click()); }
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const G68 = { gradeBand: 'g68' };
// The tile drawn with the light "highlighted" fill.
const litTiles = () => ctxCalls.rects.filter((r) => r.fill === '#f8fafc');
function tileIndexAt(x) {
  const L = C.metricPrefixLayout(600, 1);
  return Math.round((x - L.pad) / L.cellW);
}
function lastFrameLit() {
  // Each frame starts with the full-canvas background rect.
  const rs = ctxCalls.rects;
  let startAt = 0;
  rs.forEach((r, i) => { if (r.x === 0 && r.y === 0 && r.w >= 600) startAt = i; });
  return rs.slice(startAt).filter((r) => r.fill === '#f8fafc').map((r) => tileIndexAt(r.x));
}

describe('unit stacker follows the category', () => {
  it('offers a pair of the current category, and none where there is no stacking picture', () => {
    for (const cat of Object.keys(C.factors)) {
      const p = C.stackerPairFor(cat, '', '', undefined);
      if (['length', 'weight', 'volume', 'time', 'area'].includes(cat)) {
        expect(p, cat).toBeTruthy();
        expect(p.cat, cat).toBe(cat);
      } else expect(p, cat).toBeNull();
    }
  });
  it('area pairs fill a square: the count is the area factor and the side is the length factor', () => {
    expect(C.areaStackPairs.length).toBeGreaterThan(0);
    for (const p of C.areaStackPairs) {
      const m = C.areaStackModel(p);
      expect(m, p.id).toBeTruthy();
      expect(Math.abs(m.n - C.factors.area[p.big] / C.factors.area[p.small]) < 1e-9 * m.n, p.id).toBe(true);
      expect(Math.abs(m.side - C.factors.length[p.side[1]] / C.factors.length[p.side[0]]) < 1e-9 * m.side, p.id).toBe(true);
      expect(m.side * m.side).toBe(m.n);
    }
  });
  it('temperature, speed, pressure and energy show a short note instead of a cm-into-m bar', async () => {
    for (const [cat, from, to] of [['temperature', '°C', '°F'], ['speed', 'm/s', 'km/h'], ['pressure', 'Pa', 'kPa'], ['energy', 'J', 'kJ']]) {
      await mount({ unitConvert: { tab: 'convert', guessFirst: false, guessCount: 0, category: cat, value: 1, fromUnit: from, toUnit: to } });
      const s = $('[data-unit-stacker]');
      expect(s, cat).toBeTruthy();
      expect(s.getAttribute('data-unit-stacker'), cat).toBe('none');
      expect(s.textContent, cat).not.toContain('fill 1 m with cm blocks');
      expect(s.textContent).toContain('Length, Mass, Volume, Time, Area');
      expect($('[data-stack-bar]'), cat).toBeNull();
      await unmount();
    }
  });
  it('area builds a 10 by 10 square of mm² blocks that fills at 100', async () => {
    const app = await mount({ unitConvert: { tab: 'convert', guessFirst: false, guessCount: 0, category: 'area', value: 1, fromUnit: 'cm²', toUnit: 'm²' } });
    expect($('[data-unit-stacker]').getAttribute('data-unit-stacker')).toBe('mm²|cm²');
    expect($('[data-stack-bar]').getAttribute('data-stack-grid')).toBe('10');
    for (let i = 0; i < 10; i++) await click($('[data-stack-add="10"]'));
    expect($$('[data-stack-block]')).toHaveLength(100);
    expect($('[data-stack-count]').textContent).toBe('Full! 100 mm² make 1 cm².');
    expect($('[data-stack-bar]').getAttribute('aria-label')).toContain('10 blocks wide and 10 blocks tall');
    expect(app.xp).toEqual([]);
  });
  it('changing the measurement starts that measurement\'s own stacker', async () => {
    const app = await mount({ unitConvert: { tab: 'convert', guessFirst: false, guessCount: 0, category: 'length', value: 1, fromUnit: 'm', toUnit: 'cm', stack: { pair: 'cm|m', n: 5 } } });
    expect($('[data-unit-stacker]').getAttribute('data-unit-stacker')).toBe('cm|m');
    const timeBtn = $$('[data-unit-category-picker] button').find((b) => /Time/.test(b.textContent));
    await click(timeBtn);
    expect(app.latest.category).toBe('time');
    expect(app.latest.stack).toBeNull();
    expect($('[data-unit-stacker]').getAttribute('data-unit-stacker')).toBe('sec|min');
  });
});

describe('All units: a bar for the size of one of each unit', () => {
  it('each bar is the unit size convertUnitValue gives, on the scale the key names', () => {
    for (const cat of Object.keys(C.factors)) {
      const m = C.unitSizeBarsModel(cat);
      expect(m, cat).toBeTruthy();
      const units = Object.keys(C.factors[cat]);
      const a = cat === 'temperature' ? 300 : 0;
      for (const r of m.rows) {
        const size = C.convertUnitValue(a + 1, r.unit, units[0], cat) - C.convertUnitValue(a, r.unit, units[0], cat);
        expect(near(r.size, size), cat + ' ' + r.unit).toBe(true);
        expect(r.frac > 0 && r.frac <= 1 + 1e-12, cat + ' ' + r.unit + ' ' + r.frac).toBe(true);
        expect(near(r.frac, m.log ? (Math.log10(r.size) - m.lo) / (m.hi - m.lo) : r.size / Math.max(...m.rows.map((x) => x.size))), cat + ' ' + r.unit).toBe(true);
      }
      // A bigger unit always has a longer bar.
      const sorted = m.rows.slice().sort((x, y) => x.size - y.size);
      for (let i = 1; i < sorted.length; i++) expect(sorted[i].frac >= sorted[i - 1].frac - 1e-12, cat).toBe(true);
      const sizes = m.rows.map((r) => r.size);
      expect(m.log, cat).toBe(Math.max(...sizes) / Math.min(...sizes) > 10);
    }
    expect(C.unitSizeBarsModel('temperature').log).toBe(false);
    expect(C.unitSizeBarsModel('length').log).toBe(true);
  });
  it('the table draws one bar per row, matching the model, with the key above it', async () => {
    for (const cat of ['length', 'temperature', 'area']) {
      const pair = C.defaultPairs[cat];
      await mount({ unitConvert: { tab: 'table', guessFirst: false, guessCount: 0, category: cat, value: 1, fromUnit: pair[0], toUnit: pair[1] } });
      const m = C.unitSizeBarsModel(cat);
      const bars = $$('[data-unit-bar]');
      expect(bars.length, cat).toBe(Object.keys(C.factors[cat]).length);
      for (const b of bars) {
        const row = m.rows.find((r) => r.unit === b.getAttribute('data-unit-bar'));
        expect(Number(b.getAttribute('data-unit-bar-frac'))).toBeCloseTo(row.frac, 4);
        expect(b.getAttribute('aria-hidden')).toBe('true');
      }
      const key = $('[data-uc-fig="unitbars"]');
      expect(key.getAttribute('data-bars-scale')).toBe(m.log ? 'log' : 'linear');
      expect(key.textContent).toContain(m.log ? '10 times' : 'drawn to scale');
      await unmount();
    }
  });
});

describe('Time and money: pictures once an answer is in', () => {
  const dayState = (item) => ({ unitConvert: { tab: 'everyday', guessFirst: false, guessCount: 0, dayItem: item } });
  const inCard = (sel) => document.querySelector('[data-practice-kind] ' + sel);
  it('hours as rows of 60 minutes agree with every generated problem', () => {
    expect(C.timeBarModel(60).per).toBe(C.factors.time.hr / C.factors.time.min);
    for (let seed = 1; seed <= 200; seed++) {
      for (const kind of ['hoursToMin', 'minToHours']) {
        const item = C.makeExtraItem('everyday', 'b35', seed, 'time', kind);
        if (item.kind !== kind) continue;
        const m = C.timeBarModel(item.a);
        expect(m.hours * m.per + m.rem).toBe(item.a);
        if (kind === 'minToHours') { expect(m.hours).toBe(item.ah); expect(m.rem).toBe(item.am); }
        else expect(m.hours * 60 + m.rem).toBe(item.params.h * 60 + item.params.m);
      }
    }
  });
  it('the cents in the hundred grids are the problem\'s own cents', () => {
    let n = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const item = C.makeExtraItem('everyday', 'b35', seed, 'money');
      const cents = C.moneyItemCents(item);
      const g = C.hundredGridModel(cents);
      expect(g.grids.reduce((s, x) => s + x, 0), item.kind).toBe(cents);
      expect(g.full * C.centsPerDollar + g.rem).toBe(cents);
      if (item.kind === 'centsToDollars') expect(near(cents / C.centsPerDollar, item.a)).toBe(true);
      else expect(cents).toBe(item.a);
      n++;
    }
    expect(n).toBe(200);
  });
  it('a clock hand points where the time says', () => {
    expect(C.clockHandsModel(9 * 60 + 15)).toMatchObject({ minute: 90, hour: 9 * 30 + 7.5 });
    expect(C.clockHandsModel(13 * 60)).toMatchObject({ minute: 0, hour: 30 });
    expect(C.clockHandsModel(12 * 60 + 30).hour).toBe(15);
  });
  it('no picture of the answer before it is checked; the right one after', async () => {
    const cases = [['time', 'hoursToMin', 'timebar'], ['time', 'minToHours', 'timebar'], ['elapsed', 'elapsed', 'clocks'], ['elapsed', 'elapsedEnd', 'clocks'], ['money', 'centsToDollars', 'hundreds'], ['money', 'dollarsToCents', 'hundreds'], ['money', 'moneyMixed', 'hundreds']];
    for (const [mode, kind, fig] of cases) {
      let item = null;
      for (let seed = 1; seed < 80 && !item; seed++) { const it2 = C.makeExtraItem('everyday', 'b35', seed, mode, kind); if (it2.kind === kind) item = it2; }
      expect(item, kind).toBeTruthy();
      await mount(dayState(item));
      expect($('[data-practice-kind="' + kind + '"]'), kind).toBeTruthy();
      expect(inCard('[data-uc-fig="' + fig + '"]'), kind + ' before').toBeNull();
      await unmount();
      await mount(dayState(Object.assign({}, item, { answered: true, correct: true })));
      const el = inCard('[data-uc-fig="' + fig + '"]');
      expect(el, kind + ' after').toBeTruthy();
      if (fig === 'timebar') expect(el.getAttribute('data-time-total')).toBe(String(item.a));
      if (fig === 'hundreds') expect(el.getAttribute('data-money-cents')).toBe(String(C.moneyItemCents(item)));
      if (fig === 'clocks') {
        // Minutes to minutes is not a conversion: no two-scale instrument.
        expect(inCard('[data-uc-fig="twin"]'), kind + ' twin').toBeNull();
        const endMin = kind === 'elapsed' ? item.params.end : item.a;
        expect(el.querySelector('[data-clock="end"]').getAttribute('data-minute-deg')).toBe(C.clockHandsModel(endMin).minute.toFixed(2));
        expect(el.querySelector('[data-clock="start"]').getAttribute('data-hour-deg')).toBe(C.clockHandsModel(item.params.start).hour.toFixed(2));
      }
      await unmount();
    }
  });
  it('the Remember box draws its two facts: 1 hour of 60 minutes, $1 of 100 cents', async () => {
    await mount({ unitConvert: { tab: 'everyday', guessFirst: false, guessCount: 0 } });
    const box = $('[data-day-remember-figs]');
    expect(box.querySelector('[data-uc-fig="timebar"]').getAttribute('data-time-total')).toBe('60');
    expect(box.querySelector('[data-uc-fig="hundreds"]').getAttribute('data-money-cents')).toBe('100');
    expect(box.querySelectorAll('[data-grid-filled="100"]')).toHaveLength(1);
  });
});

describe('Chemistry: the mole chain once an answer is in', () => {
  const chemState = (item) => ({ unitConvert: { tab: 'chem', guessFirst: false, guessCount: 0, chemItem: item } });
  it('every station value comes from the problem\'s own molar mass and Avogadro number', () => {
    const seen = new Set();
    for (let seed = 1; seed <= 300; seed++) {
      const item = C.makeExtraItem('chem', 'chem', seed, 'mole');
      const m = C.moleChainModel(item);
      expect(m, item.params.mode).toBeTruthy();
      seen.add(item.params.mode);
      expect(near(m.values[item.toUnit], item.a), item.params.mode).toBe(true);
      expect(m.values[item.fromUnit]).toBe(item.inputValue);
      const M = C.molarMass(C.compounds.find((c) => c.id === item.params.cmp));
      expect(near(m.values.g, m.values.mol * M)).toBe(true);
      expect(near(m.values.particles, m.values.mol * C.avogadro)).toBe(true);
    }
    expect(seen.size).toBe(5);
    const bad = Object.assign({}, C.makeExtraItem('chem', 'chem', 5, 'mole'));
    bad.a = bad.a * 2;
    expect(C.moleChainModel(bad)).toBeNull();
  });
  it('the chain is not drawn before the answer is checked, and shows the route after', async () => {
    let item = null;
    for (let seed = 1; seed < 200 && !item; seed++) { const x = C.makeExtraItem('chem', 'chem', seed, 'mole'); if (x.params.mode === 'massToParticles') item = x; }
    await mount(chemState(item));
    expect($('[data-practice-kind="mole"]')).toBeTruthy();
    expect($('[data-uc-fig="molechain"]')).toBeNull();
    await unmount();
    await mount(chemState(Object.assign({}, item, { answered: true, correct: true })));
    const fig = $('[data-uc-fig="molechain"]');
    expect(fig.getAttribute('data-mole-route')).toBe('g>particles');
    expect($$('[data-mole-station][data-mole-on="true"]')).toHaveLength(3);
    // The given mass is written as the problem wrote it.
    expect(fig.querySelector('[data-mole-station="g"]').textContent).toContain(item.params.mass + ' g');
    expect(fig.querySelector('svg').getAttribute('aria-label')).toContain('÷');
  });
});

describe('metric-prefix canvas', () => {
  it('text is 12 px or more at phone width and wider, and every power of ten has a place', () => {
    for (const W of [320, 362, 600, 1000]) {
      const L = C.metricPrefixLayout(W, 1);
      for (const [k, v] of Object.entries(L.fonts)) expect(v, W + ' ' + k).toBeGreaterThanOrEqual(12);
      expect(L.showName).toBe(L.cellW >= 60);
      // The longest power label fits its tile at 12 px (a 390 px phone gives a
      // 362 px canvas; narrower canvases squeeze the label with fillText's maxWidth).
      if (W >= 362) for (const p of C.prefixes) expect(p.powLabel.length * L.fonts.pow * 0.55, W + ' ' + p.powLabel).toBeLessThanOrEqual(L.tileW + 2);
    }
    const L = C.metricPrefixLayout(600, 1);
    const xBase = C.metricPrefixX(L, 0), xKilo = C.metricPrefixX(L, 3);
    expect(C.metricPrefixX(L, 2)).toBeCloseTo(xBase + (xKilo - xBase) * 2 / 3, 9);
    expect(C.metricPrefixX(L, 99)).toBe(C.metricPrefixX(L, 12));
  });
  it('cycles one step every 2 seconds from where it was left', () => {
    expect(C.metricPrefixCycleIndex(4, 0)).toBe(4);
    expect(C.metricPrefixCycleIndex(4, 2)).toBe(5);
    expect(C.metricPrefixCycleIndex(8, 2)).toBe(0);
    expect(C.metricPrefixCycleIndex(0, 1.99)).toBe(0);
  });
  it('on the Prefix ladder it marks the current rung instead of cycling', async () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    await mount({ unitConvert: { tab: 'ladder', guessFirst: false, guessCount: 0, ladder: { base: 'm', start: 'base', at: 'kilo', draft: '2.5' } } }, G68);
    expect($('[data-mp-panel]').getAttribute('data-mp-panel')).toBe('focus');
    expect(lastFrameLit()).toEqual([5]);
    expect(ctxCalls.text.map((x) => x.s)).toContain('○ Start: m (10⁰)   ▼ Now: km (10³)');
    expect($('canvas').getAttribute('aria-label')).toContain('Now: km (10³)');
    expect(raf).not.toHaveBeenCalled();
    expect($('[data-mp-play]')).toBeNull();
    // A rung between tiles (hecto) lights no tile; the pointer sits between them.
    await click($('[data-rung="hecto"]'));
    expect(lastFrameLit()).toEqual([]);
    expect(ctxCalls.text.map((x) => x.s)).toContain('○ Start: m (10⁰)   ▼ Now: hm (10²)');
  });
  it('on Compare scales it marks the two slider powers', async () => {
    await mount({ unitConvert: { tab: 'magHunt', guessFirst: false, guessCount: 0, magHunt: { sourceExp: -9, targetExp: 6, log: [] } } }, G68);
    expect(lastFrameLit()).toEqual([6]);
    expect(ctxCalls.text.map((x) => x.s)).toContain('○ Source: 10⁻⁹   ▼ Target: 10⁶');
  });
  it('Pause stops the loop at the current prefix; Smaller and Bigger step it; Play resumes', async () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    const app = await mount({ unitConvert: { tab: 'table', guessFirst: false, guessCount: 0 } }, G68);
    expect($('[data-mp-panel]').getAttribute('data-mp-panel')).toBe('playing');
    expect(raf).toHaveBeenCalled();
    const play = $('[data-mp-play]');
    expect(play.style.minHeight).toBe('44px');
    await click(play);
    expect($('[data-mp-panel]').getAttribute('data-mp-panel')).toBe('still');
    expect(app.said[app.said.length - 1]).toMatch(/^Paused at /);
    await click($('[data-mp-step="1"]'));
    const lit = lastFrameLit();
    expect(lit).toHaveLength(1);
    expect($('canvas').getAttribute('aria-label')).toContain('Highlighted: ' + ['pico', 'nano', 'micro', 'milli', 'base', 'kilo', 'mega', 'giga', 'tera'][lit[0]]);
    raf.mockClear();
    await click($('[data-mp-step="-1"]'));
    expect(raf, 'paused: no animation frames').not.toHaveBeenCalled();
    await click($('[data-mp-play]'));
    expect($('[data-mp-panel]').getAttribute('data-mp-panel')).toBe('playing');
    expect(raf).toHaveBeenCalled();
  });
  it('reduced motion is read live: turning it on mid-play stops the loop and hides Play', async () => {
    const listeners = [];
    const mq = { matches: false, addEventListener: (e, f) => listeners.push(f), removeEventListener: (e, f) => { const i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); } };
    window.matchMedia = () => mq;
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    await mount({ unitConvert: { tab: 'table', guessFirst: false, guessCount: 0 } }, G68);
    expect($('[data-mp-play]')).toBeTruthy();
    expect(raf).toHaveBeenCalled();
    raf.mockClear();
    mq.matches = true;
    await React.act(async () => { listeners.slice().forEach((f) => f()); });
    expect($('[data-mp-play]')).toBeNull();
    expect($('[data-mp-step="1"]')).toBeTruthy();
    expect(raf).not.toHaveBeenCalled();
    expect(lastFrameLit()).toEqual([4]);
    await unmount();
    expect(listeners).toHaveLength(0);
    expect(window.__alloMetricPrefixCleanup || null).toBeNull();
  });
});
