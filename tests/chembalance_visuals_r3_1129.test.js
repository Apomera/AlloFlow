// @vitest-environment jsdom
// Chemistry Lab visuals pass, round 3 (2026-11-29): the kinetics energy spread (linear and
// powers-of-ten views of arrheniusFraction), famous reactions drawn with the reaction stage,
// the to-scale history timeline, and the AP exam-weight bars.
// Expected values come from the text the sub-tool PRINTS (readouts, status line), from the
// data tables read straight out of the source, or from hand rules - never from the picture.
// Fail-first: CHEMBALANCE_R3_SRC=<path to start_r3.js> runs this file against the pre-pass file.
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SRC = process.env.CHEMBALANCE_R3_SRC || 'stem_lab/stem_tool_chembalance.js';
let P, V;
beforeEach(() => {
  window.localStorage.clear();
  resetStemLab();
  loadTool(SRC, 'chemBalance');
  P = window.__alloChemPure || {};
  V = P.visuals3 || {};
});

const dom = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const sub = (subtool, data = {}, overrides) => dom(renderTool('chemBalance', { chemBalance: { subtool, _everPicked: true, ...data } }, overrides));
const nums = (s) => String(s).trim().split(/\s+/).map((p) => p.split(',').map(Number));

// The data tables, read out of the source text (they are not on __alloChemPure).
const SOURCE = readFileSync(SRC, 'utf8');
function grab(name, open) {
  const i = SOURCE.indexOf('var ' + name + ' = ' + open); // allow-raw-slice: returns null when missing
  if (i < 0) return null;
  const close = open === '[' ? ']' : '}';
  let depth = 0;
  const j = SOURCE.indexOf(open, i); // allow-raw-slice: follows guarded var match containing open
  for (let k = j; k < SOURCE.length; k++) {
    if (SOURCE[k] === open) depth++;
    else if (SOURCE[k] === close && --depth === 0) return new Function('return ' + SOURCE.slice(j, k + 1))();
  }
  return null;
}
const FAMOUS = grab('FAMOUS_REACTIONS', '[');
const HISTORY = grab('CHEM_HISTORY', '[');
const AP = grab('AP_CHEMISTRY', '{');

// Rendered px of an SVG's smallest text in a column `avail` px wide.
function minRenderedPx(svg, avail) {
  const vbW = Number(svg.getAttribute('viewBox').split(/\s+/)[2]);
  const maxW = parseFloat((svg.getAttribute('style') || '').match(/max-width:\s*([\d.]+)px/)?.[1] || '99999');
  const scale = Math.min(avail, maxW) / vbW;
  const sizes = [...svg.querySelectorAll('text')].map((t) => parseFloat((t.getAttribute('style') || '').match(/font-size:\s*([\d.]+)px/)?.[1] || '0') * scale);
  return Math.min(...sizes);
}

// ── Kinetics ────────────────────────────────────────────────────────────────
const kin = (state, overrides) => sub('kinetics', { kinetics: state }, overrides);
// The printed share, read from the "Collisions with enough energy" readout.
function printedShare(el) {
  const label = [...el.querySelectorAll('div')].find((d) => d.textContent === 'Collisions with enough energy');
  const txt = label.nextSibling.textContent;
  let m = /^([\d.]+)% of collisions$/.exec(txt);
  if (m) return { kind: 'pct', value: Number(m[1]) / 100, txt };
  m = /^about 1 in ([\d,]+) collisions$/.exec(txt);
  if (m) return { kind: 'oneIn', value: 1 / Number(m[1].replace(/,/g, '')), txt };
  if (/^fewer than 1 in a quadrillion/.test(txt)) return { kind: 'below', value: 1e-15, txt };
  throw new Error('unreadable readout: ' + txt);
}
// Ea the status line announces (the lowered one when a catalyst is on).
const announcedEa = (el) => Number(/Activation energy (\d+(?:\.\d+)?) kilojoules/.exec(el.querySelector('[role="status"]').textContent)[1]);
// x of an energy value, read from the picture's own tick labels.
function xOfEnergy(svg) {
  const ticks = [...svg.querySelectorAll('text')].filter((t) => /^\d+$/.test(t.textContent) && t.getAttribute('text-anchor') === 'middle');
  const a = ticks[0], b = ticks[ticks.length - 1];
  const e0 = Number(a.textContent), e1 = Number(b.textContent), x0 = Number(a.getAttribute('x')), x1 = Number(b.getAttribute('x'));
  return (E) => x0 + (E - e0) / (e1 - e0) * (x1 - x0);
}
// Area between a polyline and the baseline y = base (trapezoids on the drawn points).
function areaUnder(pts, base) {
  let s = 0;
  for (let k = 1; k < pts.length; k++) s += (pts[k][0] - pts[k - 1][0]) * ((base - pts[k][1]) + (base - pts[k - 1][1])) / 2;
  return s;
}

describe('kinetics: the energy spread is drawn from the same formula as the readouts', () => {
  const visible = [[10, -20, false], [10, 25, false], [10, 120, false], [10, 200, false], [15, 200, false], [30, 25, true], [30, 200, true], [20, 200, false]];
  it('the shaded share of the drawn curve equals the printed "Collisions with enough energy"', () => {
    for (const [ea, t, cat] of visible) {
      const el = kin({ eaKJ: ea, tempC: t, catalyst: cat });
      const svg = el.querySelector('[data-testid="chem-kin-spread-linear"]');
      const shade = nums(svg.querySelector('[data-kin-shade]').getAttribute('points'));
      const curve = nums(svg.querySelector('[data-kin-curve="linear"]').getAttribute('points'));
      const base = shade[0][1];
      const past = shade.slice(1, -1);
      const drawn = areaUnder(past, base) / areaUnder(curve, base);
      const printed = printedShare(el);
      expect(printed.kind, ea + '@' + t).not.toBe('below');
      // A percentage is printed to 0.1 %; "1 in N" to the nearest N.
      const tol = printed.kind === 'pct' ? 0.0006 : printed.value * 0.01;
      expect(Math.abs(drawn - printed.value), ea + '@' + t + ' drawn ' + drawn + ' printed ' + printed.txt).toBeLessThan(tol);
      // The heading names the same share.
      expect(el.querySelector('[data-kin-past]').textContent).toContain(printed.txt.replace(/ (of )?collisions$/, ''));
      expect(el.querySelector('[data-kin-past]').getAttribute('data-kin-past')).toBe('visible');
    }
  });

  it('the powers-of-ten view meets Ea at the printed share, at every slider corner', () => {
    const cases = visible.concat([[50, 25, false], [80, 25, true], [150, -20, false], [150, 200, false], [120, -20, true], [45, 60, false]]);
    for (const [ea, t, cat] of cases) {
      const el = kin({ eaKJ: ea, tempC: t, catalyst: cat });
      const svg = el.querySelector('[data-testid="chem-kin-spread-log"]');
      const grid = [...svg.querySelectorAll('[data-kin-grid]')].map((g) => ({ dec: Number(g.getAttribute('data-kin-grid')), y: Number(g.getAttribute('y')) - 4 }));
      const g0 = grid[0], gK = grid[grid.length - 1];
      // Grid labels far enough apart that 13.6-unit text never touches.
      for (let i = 1; i < grid.length; i++) expect(grid[i].y - grid[i - 1].y, ea + '@' + t).toBeGreaterThanOrEqual(20);
      const mk = svg.querySelector('[data-kin-marker]');
      const dec = g0.dec + (Number(mk.getAttribute('cy')) - g0.y) / (gK.y - g0.y) * (gK.dec - g0.dec);
      const printed = printedShare(el);
      const share = Math.pow(10, -dec);
      // Within the readout's own precision: 0.1 % for a percentage, the nearest N for "1 in N".
      if (printed.kind === 'below') expect(share, ea + '@' + t).toBeLessThan(1e-15);
      else if (printed.kind === 'pct') expect(Math.abs(share - printed.value), ea + '@' + t).toBeLessThan(0.0005 + share * 0.002);
      else expect(Math.abs(Math.log10(share / printed.value)), ea + '@' + t).toBeLessThan(0.003);
      // The dot sits on the Ea line, and that line is at the announced Ea on the energy axis.
      const eaLine = svg.querySelector('[data-kin-ea-x]');
      expect(Number(mk.getAttribute('cx'))).toBeCloseTo(Number(eaLine.getAttribute('x1')), 6);
      expect(Number(eaLine.getAttribute('x1'))).toBeCloseTo(xOfEnergy(svg)(announcedEa(el)), 1);
      // The line starts at "all" at zero energy and passes through the dot.
      const line = nums(svg.querySelector('[data-kin-curve="log"]').getAttribute('points'));
      expect(line[0][1]).toBeCloseTo(g0.y, 1);
      const [a, b] = line;
      const yAt = a[1] + (b[1] - a[1]) * (Number(mk.getAttribute('cx')) - a[0]) / (b[0] - a[0]);
      expect(Math.abs(yAt - Number(mk.getAttribute('cy')))).toBeLessThan(0.1);
      // The heading states the same odds as the readout.
      expect(el.querySelector('[data-kin-meets]').getAttribute('data-kin-meets')).toBe(printed.txt.replace(/ (of )?collisions$/, ''));
    }
  });

  it('warmer means a lower, wider curve with more of it past Ea (same Ea)', () => {
    let prevShare = 0, prevPeak = -Infinity, prevMarker = Infinity;
    for (const t of [-20, 0, 25, 60, 120, 200]) {
      const el = kin({ eaKJ: 10, tempC: t, catalyst: false });
      const curve = nums(el.querySelector('[data-kin-curve="linear"]').getAttribute('points'));
      const shareNow = printedShare(el).value;
      expect(shareNow).toBeGreaterThan(prevShare);
      expect(curve[0][1]).toBeGreaterThan(prevPeak);   // y grows downward: the peak is lower
      const mkY = Number(el.querySelector('[data-kin-marker]').getAttribute('cy'));
      expect(mkY).toBeLessThan(prevMarker);              // the dot rises
      prevShare = shareNow; prevPeak = curve[0][1]; prevMarker = mkY;
    }
  });

  it('a share too thin to draw says so instead of drawing it', () => {
    const el = kin({ eaKJ: 50, tempC: 25, catalyst: false });
    expect(el.querySelector('[data-kin-past]').getAttribute('data-kin-past')).toBe('thin');
    expect(el.querySelector('[data-kin-past]').textContent).toContain('too thin to see');
    const sp = V.energySpread(50, 50, 298.15);
    expect(sp.spread.visible).toBe(false);
    expect(sp.spread.areaPast).toBeLessThan(2);
  });

  it('the readouts are unchanged by the move to shared helpers', () => {
    // Values the explorer printed before this pass (catalyst at 80 kJ/mol, 25 °C).
    const on = kin({ eaKJ: 80, tempC: 25, catalyst: true });
    expect(on.querySelector('[role="status"]').textContent).toContain('55 kilojoules');
    expect(printedShare(on).txt).toBe(P.visuals3.kinOdds(P.arrheniusFraction(55, 298.15)));
    expect(V.kinOdds(0.0177)).toBe('1.8% of collisions');
    expect(V.kinOdds(1 / 574938003)).toBe('about 1 in 574,938,003 collisions');
    expect(V.kinOdds(1e-20)).toBe('fewer than 1 in a quadrillion collisions');
  });

  it('hostile saved state is clamped onto the sliders; nothing prints NaN', () => {
    for (const bad of [{ eaKJ: 'abc', tempC: -999 }, { eaKJ: 1e9, tempC: 1e9, catalyst: 'yes' }, 'junk', null, { eaKJ: {}, tempC: [] }]) {
      const el = kin(bad);
      expect(el.textContent).not.toMatch(/NaN|Infinity|undefined/);
      expect(el.querySelector('[data-testid="chem-kin-spread-linear"]')).toBeTruthy();
      const ea = Number(el.querySelector('#kin-ea').getAttribute('value'));
      const t = Number(el.querySelector('#kin-temp').getAttribute('value'));
      expect(ea).toBeGreaterThanOrEqual(10); expect(ea).toBeLessThanOrEqual(150);
      expect(t).toBeGreaterThanOrEqual(-20); expect(t).toBeLessThanOrEqual(200);
    }
    expect(V.kinState({ eaKJ: 70, tempC: 40, catalyst: true })).toEqual({ eaKJ: 70, tempC: 40, catalyst: true });
  });

  it('the explorer and its picture come before the reference cards, which all remain', () => {
    const el = kin({});
    const order = (node) => [...el.querySelectorAll('*')].indexOf(node);
    const slider = el.querySelector('#kin-ea');
    const pic = el.querySelector('[data-testid="chem-kin-spread"]');
    const factors = [...el.querySelectorAll('div')].find((d) => d.textContent === 'Factors Affecting Rate');
    const laws = [...el.querySelectorAll('div')].find((d) => d.textContent === 'Rate Laws');
    expect(order(slider)).toBeLessThan(order(pic));
    expect(order(pic)).toBeLessThan(order(factors));
    expect(order(factors)).toBeLessThan(order(laws));
    expect(el.textContent).toContain('Reaction Mechanisms');
    expect(el.textContent).toContain('Arrhenius Equation');
  });

  it('a label spot is only used when it is clear of the line and of other labels', () => {
    const seg = [[0, 0], [100, 100]];
    const bounds = { x0: 0, x1: 200, y0: 0, y1: 200 };
    // First candidate straddles the line; the second is clear.
    const spot = V.freeSpot([{ x: 40, y: 50, anchor: 'start' }, { x: 120, y: 30, anchor: 'start' }], 40, [], seg, bounds);
    expect(spot).toEqual({ x: 120, y: 30, anchor: 'start' });
    expect(V.freeSpot([{ x: 120, y: 30, anchor: 'start' }], 40, [{ x0: 100, x1: 200, y0: 0, y1: 40 }], seg, bounds)).toBeNull();
    expect(V.freeSpot([{ x: 190, y: 30, anchor: 'start' }], 40, [], seg, bounds)).toBeNull();
  });
});

// ── Famous reactions ────────────────────────────────────────────────────────
describe('famous reactions: drawn with the reaction stage only when the equation is real formulas', () => {
  const elementSyms = () => new Set(P.visuals2.allElements().map((e) => e.sym));
  // Expected, decided here: the stage parser reads it, every symbol is an element, it balances, and it is small enough to draw whole.
  const expectDrawn = (eq) => {
    const p = P.stage.parseEquation(eq);
    if (!p) return false;
    const syms = elementSyms();
    if (!p.left.concat(p.right).every((sp) => sp.atoms.every((a) => syms.has(a.el)))) return false;
    const tally = (side) => { const m = {}; side.forEach((sp) => sp.atoms.forEach((a) => { m[a.el] = (m[a.el] || 0) + a.n * sp.count; })); return m; };
    const L = tally(p.left), R = tally(p.right);
    const keys = new Set(Object.keys(L).concat(Object.keys(R)));
    if (![...keys].every((k) => L[k] === R[k])) return false;
    return p.left.concat(p.right).every((sp) => sp.count <= 12);
  };

  it('pictures exactly the reactions that pass, and their atoms are the equation\'s atoms', () => {
    expect(FAMOUS.length).toBe(40);
    const drawn = [];
    FAMOUS.forEach((r, i) => {
      const el = sub('famous_reactions', { _rxnIdx: i });
      const stage = el.querySelector('[data-testid="chem-famous-stage"]');
      expect(!!stage, '#' + (i + 1) + ' ' + r.equation).toBe(expectDrawn(r.equation));
      if (!stage) return;
      drawn.push(i + 1);
      const p = P.stage.parseEquation(r.equation);
      const want = {};
      p.left.forEach((sp) => sp.atoms.forEach((a) => { want[a.el] = (want[a.el] || 0) + a.n * sp.count; }));
      const got = {};
      stage.querySelectorAll('[data-pv-side="left"] [data-stage-atom]').forEach((a) => { const e = a.getAttribute('data-stage-atom'); got[e] = (got[e] || 0) + 1; });
      expect(got, r.name).toEqual(want);
      expect(stage.querySelector('svg[role="img"]').getAttribute('aria-label')).toContain(r.equation);
    });
    // 13 of the 40 as the data stands today (octane is too big to draw whole; UV and ADP are not formulas).
    expect(drawn).toEqual([1, 3, 5, 6, 7, 8, 9, 10, 12, 13, 18, 19, 40]);
  });

  it('abbreviations that happen to be element symbols are not drawn', () => {
    expect(V.famousStage('3O₂ + UV → 2O₃')).toBeNull();      // U + V
    expect(V.famousStage('ADP + Pi → ATP')).toBeNull();        // A, D, Pi, T
    expect(V.famousStage('N₂ + 3H₂ ⇌ 2NH₃')).toBeNull();      // the stage reads only →
    expect(V.famousStage('2C₈H₁₈ + 25O₂ → 16CO₂ + 18H₂O')).toBeNull();   // more than 12 of one molecule
    expect(V.famousStage('2H₂ + O₂ → 2H₂O')).toBeTruthy();
  });

  it('a hostile saved index shows reaction #1 instead of crashing', () => {
    for (const bad of [999, -3, 'abc', null, { x: 1 }, 2.6]) {
      const el = sub('famous_reactions', { _rxnIdx: bad });
      expect(el.textContent).toContain(bad === 2.6 ? FAMOUS[3].name : FAMOUS[0].name);
    }
  });
});

// ── History timeline ────────────────────────────────────────────────────────
describe('history: a to-scale timeline from each event\'s own year', () => {
  it('places every event once, by its own year, linearly within its panel', () => {
    const el = sub('history');
    const fig = el.querySelector('[data-testid="chem-timeline"]');
    const dots = [...fig.querySelectorAll('[data-tl-year]')];
    expect(dots.map((d) => Number(d.getAttribute('data-tl-year'))).sort((a, b) => a - b)).toEqual(HISTORY.map((e) => e.year).sort((a, b) => a - b));
    for (const panel of fig.querySelectorAll('svg[data-testid^="chem-timeline-panel"]')) {
      const ticks = [...panel.querySelectorAll('[data-tl-tick]')].map((t) => ({ year: Number(t.getAttribute('data-tl-tick')), y: Number(t.getAttribute('y')) - 4 }));
      expect(ticks.length).toBeGreaterThanOrEqual(2);
      const a = ticks[0], b = ticks[ticks.length - 1];
      const yOf = (yr) => a.y + (yr - a.year) / (b.year - a.year) * (b.y - a.y);
      for (const t of ticks) expect(t.y).toBeCloseTo(yOf(t.year), 6);   // even tick spacing
      for (const d of panel.querySelectorAll('[data-tl-year]')) {
        expect(Number(d.getAttribute('cy')), d.getAttribute('data-tl-year')).toBeCloseTo(yOf(Number(d.getAttribute('data-tl-year'))), 2);
      }
    }
    // The overview: one scale for the whole span.
    const ov = fig.querySelector('[data-testid="chem-timeline-overview"]');
    const marks = [...ov.querySelectorAll('[data-tl-mark]')].map((m) => [Number(m.getAttribute('data-tl-mark')), Number(m.getAttribute('x1'))]);
    expect(marks.length).toBe(HISTORY.length);
    const [m0, m1] = [marks[0], marks[marks.length - 1]];
    for (const [yr, x] of marks) expect(x).toBeCloseTo(m0[1] + (yr - m0[0]) / (m1[0] - m0[0]) * (m1[1] - m0[1]), 6);
  });

  it('labels never touch, keep the years\' order, and start with the event\'s own text', () => {
    const el = sub('history');
    for (const panel of el.querySelectorAll('svg[data-testid^="chem-timeline-panel"]')) {
      const labels = [...panel.querySelectorAll('[data-tl-label]')];
      const ys = labels.map((l) => Number(l.getAttribute('data-tl-ly')));
      for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(16.5 - 0.01);
      const years = labels.map((l) => Number(l.getAttribute('data-tl-label')));
      expect(years).toEqual([...years].sort((x, y) => x - y));
      const vb = panel.getAttribute('viewBox').split(/\s+/).map(Number);
      for (const y of ys) { expect(y).toBeGreaterThanOrEqual(0); expect(y + 5).toBeLessThanOrEqual(vb[3]); }
      for (const l of labels) {
        const year = Number(l.getAttribute('data-tl-label'));
        const yearText = year < 0 ? Math.abs(year) + ' BCE' : String(year);
        expect(l.firstChild.textContent).toBe(yearText);
        const shown = l.textContent.slice(yearText.length + 1).replace(/…$/, '');
        expect(HISTORY.some((e) => e.year === year && e.event.startsWith(shown)), yearText + ' ' + shown).toBe(true);
      }
    }
  });

  it('draws no date the data does not hold, and keeps the full list', () => {
    const el = sub('history');
    const fig = el.querySelector('[data-testid="chem-timeline"]');
    const years = new Set(HISTORY.map((e) => e.year));
    for (const l of fig.querySelectorAll('[data-tl-label]')) expect(years.has(Number(l.getAttribute('data-tl-label')))).toBe(true);
    // The list below still prints every event in full.
    for (const e of HISTORY) expect(el.textContent).toContain(e.event);
    // The last panel ends at the last event's year.
    const tl = V.timeline(HISTORY);
    expect(tl.hi).toBe(Math.max(...HISTORY.map((e) => e.year)));
    expect(tl.panels.reduce((s, p) => s + p.items.length, 0)).toBe(HISTORY.length);
  });

  it('the dodge keeps the pitch and the bounds, and a bad list draws nothing', () => {
    const out = V.timelineDodge([10, 11, 12, 50, 100, 101], 0, 104, 8);
    for (let i = 1; i < out.length; i++) expect(out[i] - out[i - 1]).toBeGreaterThanOrEqual(8 - 1e-9);
    expect(Math.max(...out)).toBeLessThanOrEqual(104);
    expect(V.timeline(null)).toBeNull();
    expect(V.timeline([{ year: 'x', event: 'y' }])).toBeNull();
    expect(V.truncate('Short', 20)).toBe('Short');
    expect(V.truncate('Dmitri Mendeleev publishes periodic table.', 24).endsWith('…')).toBe(true);
  });
});

// ── AP Chemistry ────────────────────────────────────────────────────────────
describe('AP Chemistry: exam-weight bars from each unit\'s own weight', () => {
  const parse = (w) => { const m = /^(\d+)-(\d+)%$/.exec(w); return m ? [Number(m[1]), Number(m[2])] : null; };
  it('each bar spans the unit\'s own range on one scale, and the sums are the data\'s sums', () => {
    const el = sub('apchem');
    const fig = el.querySelector('[data-testid="chem-ap-weights"]');
    const scale = Number(fig.getAttribute('data-ap-scale'));
    const ranges = AP.units.map((u) => parse(u.weight));
    expect(ranges.every(Boolean)).toBe(true);
    expect(scale).toBe(Math.ceil(Math.max(...ranges.map((r) => r[1])) / 5) * 5);
    AP.units.forEach((u, i) => {
      const row = fig.querySelector('[data-ap-unit="' + u.unit + '"]');
      expect(row.textContent).toContain(u.title);
      expect(row.textContent).toContain(u.weight);
      const lo = parseFloat(row.querySelector('[data-ap-bar="lo"]').style.width);
      const rng = row.querySelector('[data-ap-bar="range"]');
      expect(lo).toBeCloseTo(ranges[i][0] / scale * 100, 6);
      expect(parseFloat(rng.style.left)).toBeCloseTo(ranges[i][0] / scale * 100, 6);
      expect(parseFloat(rng.style.width)).toBeCloseTo((ranges[i][1] - ranges[i][0]) / scale * 100, 6);
    });
    const sumLo = ranges.reduce((s, r) => s + r[0], 0), sumHi = ranges.reduce((s, r) => s + r[1], 0);
    expect([sumLo, sumHi]).toEqual([78, 100]);   // as the data stands today
    const sumText = el.querySelector('[data-testid="chem-ap-weights-sum"]').textContent;
    expect(sumText).toContain('add up to ' + sumLo + '%');
    expect(sumText).toContain('add up to ' + sumHi + '%');
    expect(fig.querySelector('[role="img"]').getAttribute('aria-label')).toContain(AP.units[2].title + ': ' + AP.units[2].weight);
  });

  it('reads only well-formed weights and survives a hostile saved unit', () => {
    const w = V.apWeights([{ unit: 1, title: 'a', weight: '7–9%' }, { unit: 2, title: 'b', weight: '8%' }, { unit: 3, title: 'c', weight: '9-7%' }, { unit: 4, title: 'd', weight: 'lots' }]);
    expect(w.rows.map((r) => [r.lo, r.hi])).toEqual([[7, 9], [8, 8], [null, null], [null, null]]);
    expect([w.sumLo, w.sumHi, w.missing]).toEqual([15, 17, 2]);
    for (const bad of [99, -1, 'x', null]) {
      const el = sub('apchem', { _apUnit: bad });
      expect(el.textContent).toContain('Unit 1: ' + AP.units[0].title);
    }
  });
});

// ── Shared: readable on a phone, still pictures, described ─────────────────
describe('round-3 pictures are readable on a phone and described', () => {
  it('every picture\'s text is 12 px or more in a 302 px column (dark host frame at 390)', () => {
    const svgs = [
      ...kin({ eaKJ: 80, tempC: 25, catalyst: true }).querySelectorAll('[data-testid^="chem-kin-spread-"]'),
      ...sub('history').querySelectorAll('svg[data-testid^="chem-timeline-"]'),
    ];
    expect(svgs.length).toBe(6);
    for (const svg of svgs) expect(minRenderedPx(svg, 302), svg.getAttribute('data-testid')).toBeGreaterThanOrEqual(12);
  });

  it('each new svg has role img and a label that states the current values', () => {
    const el = kin({ eaKJ: 10, tempC: 25, catalyst: false });
    const lin = el.querySelector('[data-testid="chem-kin-spread-linear"]');
    expect(lin.getAttribute('role')).toBe('img');
    expect(lin.getAttribute('aria-label')).toContain('25 degrees Celsius');
    expect(lin.getAttribute('aria-label')).toContain(printedShare(el).txt.replace(/ (of )?collisions$/, ''));
    const hist = sub('history');
    for (const svg of hist.querySelectorAll('svg[data-testid^="chem-timeline-"]')) {
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('aria-label').length).toBeGreaterThan(30);
    }
    expect(hist.querySelector('[data-testid="chem-timeline-panelC"]').getAttribute('aria-label')).toContain('2024, AlphaFold');
  });

  it('nothing here animates on its own: no SVG animation or animate- classes', () => {
    const html = [kin({}), sub('history'), sub('apchem')].map((el) => [...el.querySelectorAll('[data-testid="chem-kin-spread"],[data-testid="chem-timeline"],[data-testid="chem-ap-weights"]')].map((n) => n.outerHTML).join('')).join('');
    expect(html.length).toBeGreaterThan(2000);
    expect(html).not.toMatch(/<animate|animate-|animation/);
  });
});
