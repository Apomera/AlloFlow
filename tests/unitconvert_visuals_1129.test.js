// Unit Converter visuals pass (2026-11-29): the two-scale instrument on
// Convert (ruler, jug, thermometer, dial), area units as squares, the
// place-value strip on the prefix ladder, the factor chain as fractions that
// cancel, and the powers-of-ten line on Compare scales.
// Every picture is checked against the tool's own conversion functions: a
// picture that disagrees with its number fails here.
// UNITCONVERT_VISUALS_SRC points the suite at another copy (the start copy)
// to confirm the gates fail on the old behaviour.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.UNITCONVERT_VISUALS_SRC || 'stem_lab/stem_tool_unitconvert.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let C;

beforeEach(() => {
  resetStemLab();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
  loadTool(FILE, 'unitConvert');
  C = window.__UnitConvertCore;
  document.body.innerHTML = '<div id="root"></div>';
});
afterEach(async () => {
  if (root) await React.act(() => root.unmount());
  root = null;
  if (C && C.setNumberLocale) C.setNumberLocale('en');
  vi.restoreAllMocks();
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
const open = (category, value, fromUnit, toUnit) => ({ unitConvert: { tab: 'convert', guessFirst: true, guessCount: 0, category, value, fromUnit, toUnit } });
const shown = (category, value, fromUnit, toUnit) => ({ unitConvert: { tab: 'convert', guessFirst: false, guessCount: 0, category, value, fromUnit, toUnit } });
const numbersIn = (el) => Array.from(el.querySelectorAll('svg text')).map((n) => n.textContent);

// WCAG relative luminance and contrast ratio.
function lum(hex) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

describe('two-scale instrument: the model', () => {
  it('for every unit pair, the pointer reads the converted result and every tick sits at its own value', () => {
    let checked = 0;
    for (const cat of Object.keys(C.factors)) {
      const units = Object.keys(C.factors[cat]);
      const values = cat === 'temperature' ? [-40, 0, 20, 37, 100, 300] : [0.5, 1, 3, 250, 12345];
      for (const v of values) for (const from of units) for (const to of units) {
        const truth = C.convertUnitValue(v, from, to, cat);
        const m = C.dualScaleModel(cat, v, from, to);
        if (!Number.isFinite(truth)) { expect(m, [cat, v, from, to].join(' ')).toBeNull(); continue; }
        const where = [cat, v, from, to].join(' ');
        expect(m, where).toBeTruthy();
        expect(m.result).toBe(truth);
        expect(m.pointer >= 0 && m.pointer <= 1, where + ' pointer on the scale').toBe(true);
        const at = (f) => m.lo + f * (m.hi - m.lo);
        // The pointer, read against scale B, is the converted result.
        expect(near(C.convertUnitValue(at(m.pointer), from, to, cat), truth), where + ' pointer').toBe(true);
        for (const tk of m.a) expect(near(at(tk.f), tk.v), where + ' A tick ' + tk.v).toBe(true);
        for (const tk of m.b) {
          const back = C.convertUnitValue(at(tk.f), from, to, cat);
          expect(Math.abs(back - tk.v) <= 1e-7 * Math.max(1, Math.abs(tk.v), Math.abs(m.bHi)), where + ' B tick ' + tk.v + ' reads ' + back).toBe(true);
          expect(tk.f >= -1e-9 && tk.f <= 1 + 1e-9).toBe(true);
        }
        const majorsA = m.a.filter((x) => x.major).length, majorsB = m.b.filter((x) => x.major).length;
        expect(majorsA >= 3 && majorsA <= 9, where + ' A numbered ticks ' + majorsA).toBe(true);
        expect(majorsB >= 3 && majorsB <= 11, where + ' B numbered ticks ' + majorsB).toBe(true);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(1500);
  });
  it('the From scale, the axis and the pointer do not depend on the To unit', () => {
    for (const cat of Object.keys(C.factors)) {
      if (cat === 'temperature') continue;
      const units = Object.keys(C.factors[cat]);
      for (const v of [0.5, 3, 250]) for (const from of units) {
        const seen = new Set(units.map((to) => { const m = C.dualScaleModel(cat, v, from, to); return JSON.stringify([m.lo, m.hi, m.pointer, m.a]); }));
        expect(seen.size, cat + ' ' + v + ' ' + from).toBe(1);
      }
    }
  });
  it('edge amounts: zero draws an empty scale; negatives, below absolute zero and overflow draw nothing', () => {
    const zero = C.dualScaleModel('length', 0, 'm', 'cm');
    expect(zero.pointer).toBe(0);
    expect(zero.hi).toBe(1);
    expect(C.dualScaleModel('length', -1, 'm', 'cm')).toBeNull();
    expect(C.dualScaleModel('temperature', -300, '°C', 'K')).toBeNull();
    expect(C.dualScaleModel('length', 1e308, 'km', 'mm')).toBeNull();
    expect(C.dualScaleModel('length', NaN, 'm', 'cm')).toBeNull();
    expect(C.dualScaleModel('length', 1, 'm', 'nope')).toBeNull();
    const kelvin = C.dualScaleModel('temperature', 0, 'K', '°C');
    expect(kelvin.lo).toBe(0);
    const tiny = C.dualScaleModel('length', 1e-300, 'mm', 'km');
    expect(tiny && tiny.pointer > 0 && tiny.pointer <= 1).toBe(true);
  });
});

describe('two-scale instrument: on the Convert screen', () => {
  it('before the lock only the From scale is in the page, and it is the same for every To unit', async () => {
    const seen = [];
    for (const to of ['mm', 'cm', 'km', 'mi']) {
      await mount(open('length', 3, 'm', to));
      const fig = $('[data-uc-fig="twin"]');
      expect(fig, 'figure for ' + to).toBeTruthy();
      expect(fig.getAttribute('data-twin-hidden')).toBe('true');
      expect(fig.querySelector('[data-twin-b]'), 'no To scale before the lock').toBeNull();
      expect($('canvas')).toBeNull();
      const texts = numbersIn(fig).map((s) => s.split(to).join('TO'));
      seen.push(JSON.stringify(texts));
      expect(fig.querySelector('svg').getAttribute('aria-label')).not.toMatch(/lines up/);
      // The result itself is nowhere in the figure.
      const truth = C.formatUnitNumber(C.convertUnitValue(3, 'm', to, 'length'), 'auto');
      expect(fig.textContent.includes(truth + ' ' + to), 'result leaked for ' + to).toBe(false);
      await unmount();
    }
    expect(new Set(seen).size).toBe(1);
  });
  it('after the lock the To scale appears at once and the picture agrees with the result', async () => {
    const app = await mount(open('length', 1, 'm', 'cm'));
    await click($('[data-guess-lock]'));
    const fig = $('[data-uc-fig="twin"]');
    expect(fig.getAttribute('data-twin-hidden')).toBe('false');
    expect(fig.getAttribute('data-twin-skin')).toBe('ruler');
    const b = fig.querySelector('[data-twin-b]');
    expect(b, 'To scale').toBeTruthy();
    // 100 cm is the result; its tick label sits exactly under the pointer.
    const label100 = Array.from(b.querySelectorAll('text')).find((n) => n.textContent === '100');
    expect(label100, 'a 100 cm tick label').toBeTruthy();
    const ptr = fig.querySelector('[data-twin-ptr]');
    expect(Number(label100.getAttribute('x'))).toBeCloseTo(Number(ptr.getAttribute('x1')), 6);
    expect($('[data-unit-result]').getAttribute('aria-label')).toBe('Converted result: 100 cm');
    expect(fig.querySelector('svg').getAttribute('aria-label')).toBe('A ruler with two scales. 1 m lines up with 100 cm.');
    expect(fig.querySelector('[data-twin-caption]').textContent).toBe('The same amount, read two ways: 1 m = 100 cm.');
    expect(app.xp, 'a picture pays nothing').toEqual([]);
  });
  it('each kind of measurement gets its own instrument', async () => {
    const cases = [['length', 'ruler'], ['volume', 'jug'], ['temperature', 'thermo'], ['weight', 'dial'], ['speed', 'dial'], ['pressure', 'dial'], ['time', 'bar'], ['area', 'bar'], ['energy', 'bar']];
    for (const [cat, skin] of cases) {
      const pair = C.defaultPairs[cat];
      await mount(shown(cat, 20, pair[0], pair[1]));
      const fig = $('[data-uc-fig="twin"]');
      expect(fig, cat).toBeTruthy();
      expect(fig.getAttribute('data-twin-skin'), cat).toBe(skin);
      expect(fig.querySelector('svg[role="img"]').getAttribute('aria-label').length, cat).toBeGreaterThan(20);
      const model = C.dualScaleModel(cat, 20, pair[0], pair[1]);
      expect(Number(fig.getAttribute('data-twin-pointer'))).toBeCloseTo(model.pointer, 4);
      // Text in the picture is never smaller than 13 units of a 320-wide viewBox (12 px at 300 px wide).
      for (const n of fig.querySelectorAll('svg text')) expect(Number(n.getAttribute('font-size')), cat + ' ' + n.textContent).toBeGreaterThanOrEqual(13);
      expect(fig.querySelector('svg').getAttribute('viewBox').split(' ')[2]).toBe('320');
      await unmount();
    }
  });
  it('temperature shows one thermometer with both scales: 20 °C lines up with 68 °F', async () => {
    await mount(shown('temperature', 20, '°C', '°F'));
    const fig = $('[data-uc-fig="twin"]');
    expect(fig.querySelector('svg').getAttribute('aria-label')).toBe('A thermometer with two scales. 20 °C lines up with 68 °F.');
    const m = C.dualScaleModel('temperature', 20, '°C', '°F');
    const tick50 = m.b.find((x) => x.v === 50);
    const tick10 = m.a.find((x) => x.v === 10);
    // 50 °F is 10 °C: the two ticks are at the same height.
    expect(tick50.f).toBeCloseTo(tick10.f, 9);
  });
  it('an invalid amount draws no instrument', async () => {
    await mount({ unitConvert: { tab: 'convert', guessFirst: false, guessCount: 0, category: 'length', value: 1, valueDraft: '-4', fromUnit: 'm', toUnit: 'cm' } });
    expect($('[data-uc-fig="twin"]')).toBeNull();
  });
  it('the pictures hold still for reduced motion, and no timer or frame loop drives them', () => {
    const css = document.getElementById('allo-unitconvert-figs-css').textContent;
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toMatch(/\.uc-fig-reveal,\[data-uc-fig\] \.uc-strike\{animation:none!important\}/);
    expect(css).toMatch(/\.uc-fig-move\{transition:none!important\}/);
  });
});

describe('colours are readable on the card each theme draws them on', () => {
  it('text is at least 4.5:1 and lines at least 3:1 in light, dark and high contrast', () => {
    const themes = [C.figPalette(false, false), C.figPalette(true, false), C.figPalette(false, true)];
    for (const P of themes) {
      for (const k of ['ink', 'soft', 'a', 'b', 'accent']) expect(ratio(P[k], P.surface), k + ' on ' + P.surface).toBeGreaterThanOrEqual(4.5);
      expect(ratio(P.rail, P.surface)).toBeGreaterThanOrEqual(3);
      // Digits and unit names also sit on the highlighted cell.
      for (const k of ['ink', 'soft', 'a']) expect(ratio(P[k], P.tint), k + ' on tint ' + P.tint).toBeGreaterThanOrEqual(4.5);
    }
    expect(themes[0].surface).toBe('#ffffff');
    expect(themes[2].surface).toBe('#000000');
  });
  it('the dark card really is the colour the palette was checked against', async () => {
    await mount(shown('length', 1, 'm', 'cm'), { isDark: true, theme: 'dark' });
    const css = Array.from(document.querySelectorAll('[data-unitconvert-root] style')).map((s) => s.textContent).join('');
    expect(css).toContain('.bg-white{background-color:' + C.figPalette(true, false).surface + '!important}');
    expect($('[data-uc-fig="twin"]').className).toContain('bg-white');
  });
});

describe('area units are squares drawn to scale', () => {
  it('the side ratio is the square root of the area ratio, and matches the length units', () => {
    const L = C.factors.length;
    const cases = [['mm²', 'cm²', L.cm / L.mm], ['cm²', 'm²', L.m / L.cm], ['in²', 'ft²', L.ft / L.in], ['ft²', 'yd²', L.yd / L.ft], ['m²', 'km²', L.km / L.m]];
    for (const [small, big, lengthRatio] of cases) {
      const sq = C.areaSquaresModel(small, big);
      expect(sq.big).toBe(big);
      expect(sq.whole, small + ' in ' + big).toBe(true);
      expect(sq.n).toBeCloseTo(lengthRatio, 9);
      expect(sq.n * sq.n).toBeCloseTo(C.factors.area[big] / C.factors.area[small], 6);
    }
    expect(C.areaSquaresModel('in²', 'ft²').grid).toBe(12);
    expect(C.areaSquaresModel('cm²', 'm²').grid).toBe(0);
    const odd = C.areaSquaresModel('m²', 'ft²');
    expect(odd.whole).toBe(false);
    expect(odd.side * odd.side).toBeCloseTo(odd.ratio, 9);
    expect(C.areaSquaresModel('m²', 'm²')).toBeNull();
  });
  it('1 ft² shows a 12 by 12 grid and says 12 × 12 = 144', async () => {
    await mount(shown('area', 1, 'ft²', 'in²'));
    const fig = $('[data-unit-size-model]');
    const svg = fig.querySelector('[data-area-squares]');
    expect(svg.getAttribute('data-area-squares')).toBe('12');
    expect(svg.querySelectorAll('line').length).toBe(22);
    expect(fig.textContent).toContain('12 × 12 = 144');
    expect(fig.textContent).toContain('1 ft² = 144 in²');
    // The two squares are to scale: areas in the ratio 144.
    const rects = Array.from(svg.querySelectorAll('rect')).map((r) => Number(r.getAttribute('width')) * Number(r.getAttribute('height')));
    expect(rects[0] / rects[rects.length - 1]).toBeCloseTo(144, 6);
    expect(fig.textContent).not.toContain('too many small units');
  });
  it('"too many small units" is said only when there really are too many (not for 1 mi = 1.609 km)', async () => {
    await mount(shown('length', 1, 'mi', 'km'));
    expect($('[data-unit-size-model]').textContent).not.toContain('too many small units');
    await unmount();
    await mount(shown('length', 1, 'km', 'm'));
    expect($('[data-unit-size-model]').textContent).toContain('too many small units');
  });
  it('a square too small to draw says so', async () => {
    await mount(shown('area', 1, 'm²', 'cm²'));
    expect($('[data-area-tiny]')).toBeTruthy();
  });
  it('the length picture keeps its label clear of the dashed guide (it used to run through the 1)', async () => {
    await mount(shown('length', 1, 'm', 'cm'));
    const fig = $('[data-unit-size-model]');
    const label = fig.querySelector('[data-size-big-label]');
    expect(label, 'the big-unit label').toBeTruthy();
    const guide = Array.from(fig.querySelectorAll('path')).find((p) => /^M [\d.]+ 55 L [\d.]+ 32$/.test(p.getAttribute('d')));
    expect(guide, 'the dashed guide').toBeTruthy();
    const guideX = Number(guide.getAttribute('d').split(' ')[1]);
    expect(Number(label.getAttribute('x'))).toBeGreaterThan(guideX + 2);
  });
});

describe('prefix ladder: the place-value strip', () => {
  it('for every start and end rung the strip spells the converted amount', () => {
    let checked = 0;
    for (const band of ['b67', 'b8']) {
      const rungs = C.ladderRungs(band);
      for (const v of [2.5, 0.07, 1234.5, 40, 0.001, 99999, 7, 0]) for (const a of rungs) for (const b of rungs) {
        const sm = C.ladderStripModel(v, a.exp, b.exp, rungs);
        if (sm.tooWide) { expect(sm.count).toBeGreaterThan(16); continue; }
        const truth = C.shiftDecimal(v, a.exp - b.exp);
        expect(Number(sm.reading), [band, v, a.id, b.id, sm.reading].join(' ')).toBe(truth);
        expect(sm.places).toBe(a.exp - b.exp);
        // The digits are the amount's own digits, in order, in neighbouring columns.
        const digits = sm.cells.filter((c) => c.kind === 'digit');
        if (v > 0) expect(digits.map((c) => c.ch).join('')).toBe(String(v).replace('.', '').replace(/^0+/, '').replace(/0+$/, ''));
        for (let i = 1; i < digits.length; i++) expect(digits[i - 1].exp - digits[i].exp).toBe(1);
        // Every rung has a column.
        for (const r of rungs) expect(sm.cells.some((c) => c.rung === r.id)).toBe(true);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(500);
  });
  it('a number with too many places is not drawn half', () => {
    const sm = C.ladderStripModel(123456789.123, 6, -6, C.ladderRungs('b8'));
    expect(sm.tooWide).toBe(true);
  });
  it('on the ladder the strip moves with the rung and reads what the readout says', async () => {
    await mount({ unitConvert: { tab: 'ladder', guessFirst: false, guessCount: 0 } });
    let fig = $('[data-uc-fig="strip"]');
    expect(fig, 'strip').toBeTruthy();
    expect(fig.getAttribute('data-strip-reading')).toBe('2.5');
    for (const rung of ['centi', 'milli', 'kilo', 'base']) {
      await click($('[data-rung="' + rung + '"]'));
      fig = $('[data-uc-fig="strip"]');
      const readout = $('[data-ladder-readout] p:nth-child(2)').textContent;
      const shownNumber = Number(readout.split(' ')[0].replace(/,/g, ''));
      expect(Number(fig.getAttribute('data-strip-reading')), rung).toBe(shownNumber);
      expect(fig.querySelector('svg').getAttribute('aria-label')).toContain('reads ' + readout.split(' ')[0]);
    }
    // 2.5 m read in mm needs two zeros that only hold a place.
    await click($('[data-rung="milli"]'));
    expect($$('[data-uc-fig="strip"] [data-strip-cell="zero"]').length).toBe(2);
    expect($$('[data-uc-fig="strip"] [data-strip-cell="digit"]').map((n) => n.textContent).join('')).toBe('25');
  });
  it('an unfinished amount draws no strip', async () => {
    await mount({ unitConvert: { tab: 'ladder', guessFirst: false, guessCount: 0, ladder: { base: 'm', start: 'base', at: 'base', draft: 'abc' } } });
    expect($('[data-uc-fig="strip"]')).toBeNull();
  });
});

describe('factor chain: fractions that cancel', () => {
  const PRESETS = [['km/h', 'm/s'], ['ft', 'cm'], ['m²', 'cm²'], ['g/cm³', 'kg/m³'], ['gal', 'L'], ['mph', 'm/s'], ['hr', 'sec'], ['ft³', 'in³']];
  const mapsEqual = (a, b) => Object.keys(Object.assign({}, a, b)).every((k) => (a[k] || 0) === (b[k] || 0));
  function running(from, steps) {
    const out = Object.assign({}, C.parseChainUnit(from));
    for (const s of steps) {
      const top = C.parseChainUnit(s.topU), bot = C.parseChainUnit(s.botU), pow = s.pow || 1;
      for (const k of Object.keys(top)) { out[k] = (out[k] || 0) + pow * top[k]; if (!out[k]) delete out[k]; }
      for (const k of Object.keys(bot)) { out[k] = (out[k] || 0) - pow * bot[k]; if (!out[k]) delete out[k]; }
    }
    return out;
  }
  it('for every preset, a correct chain leaves exactly the target unit', () => {
    for (const [from, to] of PRESETS) {
      const steps = C.suggestFactorChain(from, to);
      expect(C.checkFactorChain(from, to, steps).ok, from + ' to ' + to).toBe(true);
      const cm = C.chainCancelModel(from, steps);
      expect(mapsEqual(cm.leftover, C.parseChainUnit(to)), from + ' to ' + to + ' left ' + cm.leftoverText).toBe(true);
      expect(cm.pairs).toBeGreaterThan(0);
      // Each pair is one unit on a top and the same unit on a bottom.
      const tops = [], bots = [];
      cm.groups.forEach((g) => { g.top.forEach((i) => i.pair && tops.push(i.pair + i.tok)); g.bot.forEach((i) => i.pair && bots.push(i.pair + i.tok)); });
      expect(tops.sort()).toEqual(bots.sort());
      expect(new Set(tops).size).toBe(cm.pairs);
    }
  });
  it('for wrong chains, what is left is the unit the checker ends with', () => {
    for (const [from, to] of PRESETS) {
      const good = C.suggestFactorChain(from, to);
      const flipped = good.map((s, i) => (i === 0 ? { topN: s.botN, topU: s.botU, botN: s.topN, botU: s.topU, pow: s.pow } : s));
      const short = good.slice(0, Math.max(0, good.length - 1));
      const linear = good.map((s) => Object.assign({}, s, { pow: 1 }));
      for (const steps of [flipped, short, linear]) {
        const cm = C.chainCancelModel(from, steps);
        expect(mapsEqual(cm.leftover, running(from, steps)), from + ' ' + JSON.stringify(steps)).toBe(true);
      }
    }
  });
  it('nothing is crossed out until the chain is checked; then the picture and the checker agree', async () => {
    const steps = [{ topN: '1000', topU: 'm', botN: '1', botU: 'km', pow: 1 }, { topN: '1', topU: 'hr', botN: '3600', botU: 'sec', pow: 1 }];
    await mount({ unitConvert: { tab: 'chain', guessFirst: false, guessCount: 0, chain: { from: 'km/h', to: 'm/s', valueDraft: '90', steps } } });
    let fig = $('[data-uc-fig="chain"]');
    expect(fig, 'chain figure').toBeTruthy();
    expect(fig.getAttribute('data-chain-shown')).toBe('false');
    expect(fig.querySelectorAll('[data-chain-token="cancelled"]').length).toBe(0);
    expect(fig.textContent).toContain('Check my chain to see which units cancel.');
    expect(fig.querySelector('[data-chain-fig-result]').textContent, 'no answer before the check').toBe('?');
    await click($$('button').find((b) => b.textContent === 'Check my chain'));
    fig = $('[data-uc-fig="chain"]');
    expect($('[data-chain-ok]')).toBeTruthy();
    expect(fig.getAttribute('data-chain-shown')).toBe('true');
    expect(fig.querySelectorAll('[data-chain-token="cancelled"]').length).toBe(4);
    expect(fig.querySelectorAll('[data-chain-token="left"]').length).toBe(2);
    expect(mapsEqual(C.chainCancelModel('km/h', steps).leftover, C.parseChainUnit('m/s'))).toBe(true);
    expect(fig.querySelector('[data-chain-fig-status]').textContent).toBe('Units left: m/s. That is the unit you want.');
    expect(fig.querySelector('[role="img"]').getAttribute('aria-label')).toContain('90 km over 1 hr');
    // The line ends in the same answer the result box gives.
    expect(fig.querySelector('[data-chain-fig-result]').textContent).toBe('25 m/s');
    expect($('[data-chain-ok]').textContent).toContain('= 25 m/s');
  });
  it('an upside-down factor shows the unit that did not cancel', async () => {
    const steps = [{ topN: '1', topU: 'km', botN: '1000', botU: 'm', pow: 1 }];
    await mount({ unitConvert: { tab: 'chain', guessFirst: false, guessCount: 0, chain: { from: 'km/h', to: 'm/s', valueDraft: '90', steps } } });
    await click($$('button').find((b) => b.textContent === 'Check my chain'));
    const fig = $('[data-uc-fig="chain"]');
    expect($('[data-chain-error="upsideDown"]')).toBeTruthy();
    expect(fig.querySelectorAll('[data-chain-token="cancelled"]').length).toBe(0);
    expect(fig.querySelectorAll('[data-chain-token="left"]').length).toBe(4);
    expect(fig.querySelector('[data-chain-fig-status]').textContent).toContain('You want m/s.');
  });
  it('a false equality gets no cancel marks (the units were never judged)', async () => {
    const steps = [{ topN: '10', topU: 'm', botN: '1', botU: 'km', pow: 1 }];
    await mount({ unitConvert: { tab: 'chain', guessFirst: false, guessCount: 0, chain: { from: 'km/h', to: 'm/s', valueDraft: '90', steps } } });
    await click($$('button').find((b) => b.textContent === 'Check my chain'));
    expect($('[data-chain-error="falseEquality"]')).toBeTruthy();
    expect($('[data-uc-fig="chain"]').getAttribute('data-chain-shown')).toBe('false');
  });
  it('an empty or damaged chain still draws', async () => {
    await mount({ unitConvert: { tab: 'chain', guessFirst: false, guessCount: 0, chain: { from: 'm²', to: 'cm²', valueDraft: 'x', steps: [null, { topU: 'cm', pow: 2 }] } } });
    const fig = $('[data-uc-fig="chain"]');
    expect(fig).toBeTruthy();
    expect(fig.textContent).toContain('?');
  });
});

describe('Compare scales: powers of ten on a line', () => {
  const at = (sourceExp, targetExp) => ({ unitConvert: { tab: 'magHunt', guessFirst: false, guessCount: 0, magHunt: { sourceExp, targetExp, hypothesis: '', log: [] } } });
  it('the picture counts the jumps the sliders set, in both directions', async () => {
    for (const [s, e, text] of [[0, 3, '3 jumps of × 10'], [3, 0, '3 jumps of ÷ 10'], [2, 2, 'Same power of ten: no jump'], [-18, 24, '42 jumps of × 10'], [5, 6, '1 jump of × 10']]) {
      await mount(at(s, e));
      const fig = $('[data-uc-fig="mag"]');
      expect(fig, 'figure').toBeTruthy();
      expect(fig.getAttribute('data-mag-jumps')).toBe(String(Math.abs(e - s)));
      expect(fig.textContent).toContain(text);
      // Zoomed in: one hop per jump, up to 12 jumps. The stretch is marked on the whole line.
      const n = Math.abs(e - s);
      const hops = fig.querySelector('[data-mag-hops]');
      expect(hops ? hops.getAttribute('d').split('Q').length - 1 : 0).toBe(n >= 1 && n <= 12 ? n : 0);
      expect(!!fig.querySelector('[data-mag-span]')).toBe(n > 0);
      for (const node of fig.querySelectorAll('svg text')) expect(Number(node.getAttribute('font-size'))).toBeGreaterThanOrEqual(13);
      await unmount();
    }
  });
  it('it shows the two powers the student set and nothing else: no band, no score; a band edge adds one hop and no more', async () => {
    const hopCounts = [];
    for (const [s, e] of [[0, 1], [0, 2], [0, 4], [0, 5], [0, 8], [0, 9], [0, 12]]) {
      await mount(at(s, e));
      const fig = $('[data-uc-fig="mag"]');
      expect(fig.textContent).not.toMatch(/scale change|\bOOM\b|\bband/i);
      expect(fig.querySelectorAll('svg circle').length).toBe(3);
      hopCounts.push(fig.querySelector('[data-mag-hops]').getAttribute('d').split('Q').length - 1);
      await unmount();
    }
    expect(hopCounts).toEqual([1, 2, 4, 5, 8, 9, 12]);
    // The design note still stands.
    await mount(at(0, 3));
    expect(document.body.textContent).toContain('no reveal');
  });
  it('1,000 is written out for three jumps', async () => {
    await mount(at(0, 3));
    expect($('[data-uc-fig="mag"]').textContent).toContain('10⁰ × 10 × 10 × 10 = 10³');
    expect($('[data-uc-fig="mag"]').textContent).toContain('The end is 1,000 times as big as the start.');
  });
  it('damaged slider values do not break the picture', async () => {
    await mount(at('x', 1e9));
    expect($('[data-uc-fig="mag"]').getAttribute('data-mag-jumps')).toBe('24');
  });
});

describe('after an answer is in, the same conversion on an instrument', () => {
  const quizState = (item) => ({ unitConvert: { tab: 'quiz', guessFirst: false, guessCount: 0, quiz: item } });
  function plainItem() {
    for (let seed = 1; seed < 400; seed++) {
      const item = C.makePracticeItem('b45', seed, 'metricDecimal');
      const cat = Object.keys(C.factors).find((k) => item.fromUnit in C.factors[k] && item.toUnit in C.factors[k]);
      if (cat && near(C.convertUnitValue(item.inputValue, item.fromUnit, item.toUnit, cat), item.a)) return item;
    }
    return null;
  }
  it('a practice problem shows no instrument until it is answered, then one that states the answer', async () => {
    const item = plainItem();
    expect(item, 'a plain conversion item').toBeTruthy();
    await mount(quizState(item));
    expect($('[data-practice-kind]'), 'the practice card').toBeTruthy();
    expect($('[data-uc-fig="twin"]'), 'no picture before the answer').toBeNull();
    await unmount();
    await mount(quizState(Object.assign({}, item, { answered: true, correct: true })));
    const fig = $('[data-uc-fig="twin"]');
    expect(fig, 'picture after the answer').toBeTruthy();
    expect(fig.getAttribute('data-twin-hidden')).toBe('false');
    expect(fig.querySelector('[data-twin-caption]').textContent).toContain('= ' + C.formatUnitNumber(item.a, 'auto') + ' ' + item.toUnit);
    expect(fig.querySelector('[data-twin-caption]').textContent).toContain(C.formatUnitNumber(item.inputValue, 'auto') + ' ' + item.fromUnit + ' =');
  });
  it('a problem that is more than one plain conversion gets no instrument (5 ft 3 in is not one reading)', async () => {
    const item = C.makePracticeItem('b45', 7, 'mixedToSmall');
    await mount(quizState(Object.assign({}, item, { answered: true, correct: true })));
    expect($('[data-practice-kind="mixedToSmall"]')).toBeTruthy();
    expect($('[data-uc-fig="twin"]')).toBeNull();
  });
  it('a word problem shows it with the worked answer, not before', async () => {
    const wp = C.makeOfflineWordProblem('length', 'm', 'cm', 0);
    await mount({ unitConvert: { tab: 'wordproblem', guessFirst: false, guessCount: 0, category: 'length', fromUnit: 'm', toUnit: 'cm', wordProblem: wp } });
    expect(document.body.textContent).toContain(wp.context);
    expect($('[data-uc-fig="twin"]')).toBeNull();
    await unmount();
    await mount({ unitConvert: { tab: 'wordproblem', guessFirst: false, guessCount: 0, category: 'length', fromUnit: 'm', toUnit: 'cm', wordProblem: wp, wordProblemSolved: true, wordProblemFeedback: 'Correct!' } });
    const fig = $('[data-uc-fig="twin"]');
    expect(fig).toBeTruthy();
    expect(fig.querySelector('[data-twin-caption]').textContent).toContain('= ' + C.formatUnitNumber(wp.answer, 'auto') + ' cm');
  });
  it('a saved word problem whose answer does not match its own conversion draws nothing', async () => {
    const wp = Object.assign({}, C.makeOfflineWordProblem('length', 'm', 'cm', 0), { answer: 12345 });
    await mount({ unitConvert: { tab: 'wordproblem', guessFirst: false, guessCount: 0, category: 'length', fromUnit: 'm', toUnit: 'cm', wordProblem: wp, wordProblemSolved: true, wordProblemFeedback: 'Correct!' } });
    expect($('[data-uc-fig="twin"]')).toBeNull();
  });
});

describe('the pico-to-tera canvas shows only where prefixes are the topic', () => {
  it('it is on Convert, All units, Prefix ladder, Compare scales and Chemistry, and off the rest', async () => {
    expect(C.prefixPanelTabs()).toEqual(['convert', 'table', 'ladder', 'magHunt', 'chem']);
    for (const tab of C.tabShortcutOrder()) {
      await mount({ unitConvert: { tab, guessFirst: false, guessCount: 0 } }, { gradeBand: 'g68' });
      expect(!!$('canvas'), tab).toBe(C.prefixPanelTabs().indexOf(tab) !== -1);
      await unmount();
    }
  });
});
