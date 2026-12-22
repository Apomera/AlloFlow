// Probability Lab visuals pass, round 2 (2026-11-29).
//
// What these pin:
//   - one color per outcome in a mode, from one function, in the stage pile, both
//     result strips and every chart below the stage;
//   - the run buttons, the reset button and the Monty Hall card follow the theme;
//   - marble count buttons are 44 px touch targets;
//   - picture lettering reads at 12 px or more on a 390 px phone (stage, Galton board,
//     Bayes tree, birthday curve) and the older charts no longer use 10-11 px text;
//   - the birthday curve and the big number come from one function.
// PROB_VISUALS_SRC points the same file at an older copy (fail-first check).
import fs from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SOURCE_PATH = process.env.PROB_VISUALS_SRC || 'stem_lab/stem_tool_probability.js';
const SRC = fs.readFileSync(SOURCE_PATH, 'utf8');
const core = () => window.__ProbabilityCore.stage;
const render = (probability, overrides) => renderTool('probability', { probability }, overrides);
const between = (html, from, to, fallback = 6000) => {
  const a = html.indexOf(from);
  if (a < 0) return '';
  const b = to ? html.indexOf(to, a + from.length) : -1;
  return html.slice(a, b > a ? b : a + fallback);
};
const svgOf = (html, attr) => {
  const at = html.indexOf(attr);
  if (at < 0) return '';
  const start = html.lastIndexOf('<svg', at);
  let depth = 0;
  const re = /<svg\b|<\/svg>/g;
  re.lastIndex = start;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0] === '</svg>' ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index + 6);
  }
  return '';
};
const fontSizes = (svg) => [...svg.matchAll(/font-size(?:="|:)(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]));
const seq = (keys, n) => Array.from({ length: n }, (_, i) => keys[i % keys.length]);

beforeEach(() => {
  resetStemLab();
  loadTool(SOURCE_PATH, 'probability');
});

describe('one color per outcome, from one place', () => {
  it('paints the coin frequency bars gold and silver like the coin, not blue and red', () => {
    const results = seq(['H', 'T', 'T'], 12);
    const html = render({ mode: 'coin', results, trials: results.length, lastResult: 'T' });
    const freq = between(html, 'Observed vs Expected Frequencies', 'Sampling Uncertainty');
    expect(freq).toContain('background-color:#fbbf24');
    expect(freq).toContain('background-color:#94a3b8');
    expect(freq).not.toMatch(/#3b82f6|#ef4444/);
    expect(core().outcomeColor('coin', 'H')).toBe('#fbbf24');
    expect(core().outcomeColor('coin', 'T')).toBe('#94a3b8');
  });

  const cases = [
    { name: 'd8 faces 7 and 8', state: { mode: 'dice', diceSides: 8 }, keys: [7, 8, 1, 3], model: { sides: 8 } },
    { name: 'two-dice sums', state: { mode: 'dice2', diceSides: 6 }, keys: [7, 2, 12, 6], model: { sides: 6 } },
    { name: 'free throws', state: { mode: 'sports', sportType: 'freethrow' }, keys: ['Make', 'Miss'], model: { outcomes: [{ label: 'Make', color: '#22c55e' }, { label: 'Miss', color: '#ef4444' }] } },
    { name: 'spinner', state: { mode: 'spinner' }, keys: ['Red', 'Blue', 'Green', 'Yellow'], model: {} },
  ];
  for (const c of cases) {
    it('uses the same color for each outcome in the pile, both strips and the bars: ' + c.name, () => {
      const results = seq(c.keys, 12);
      const html = render(Object.assign({ results, trials: results.length, lastResult: results[results.length - 1] }, c.state));
      const stageCard = between(html, 'data-probability-stage-card', 'Convergence to Expected');
      const freq = between(html, 'Observed vs Expected Frequencies', 'Sampling Uncertainty');
      const compare = between(html, 'Theoretical vs Observed Comparison', 'Last 30 Results');
      const last30 = between(html, 'Last 30 Results', null, 4000);
      for (const k of c.keys) {
        const color = core().outcomeColor(c.state.mode, k, c.model);
        expect(color, k).toMatch(/^(#[0-9a-f]{6}|hsl\(\d+, 70%, 55%\))$/);
        expect(stageCard, 'pile ' + k).toContain('fill="' + color + '"');
        expect(stageCard, 'strip ' + k).toContain('background:' + color);
        expect(freq, 'bars ' + k).toContain('background-color:' + color);
        expect(compare, 'comparison ' + k).toContain('background:' + color);
        expect(last30, 'last 30 ' + k).toContain('background:' + color);
      }
    });
  }

  it('keeps the two-dice colors on the sample-space grid ramp', () => {
    // Same formula as renderTwoDiceGrid / the strip: hue 220 at the middle sum, 0 at the ends.
    expect(core().outcomeColor('dice2', 7, { sides: 6 })).toBe('hsl(220, 70%, 55%)');
    expect(core().outcomeColor('dice2', 2, { sides: 6 })).toBe('hsl(0, 70%, 55%)');
    expect(core().outcomeColor('dice2', 12, { sides: 6 })).toBe('hsl(0, 70%, 55%)');
    // Out-of-range saved sums cannot push the hue negative.
    expect(core().outcomeColor('dice2', 40, { sides: 6 })).toBe('hsl(0, 70%, 55%)');
  });

  it('letters every strip square in black or white, whichever reaches 4.5:1 on its color', () => {
    const colors = ['#fbbf24', '#94a3b8', '#ef4444', '#3b82f6', '#22c55e', '#eab308'];
    for (let f = 1; f <= 20; f++) colors.push(core().outcomeColor('dice', f));
    for (const sides of [4, 6, 8, 10, 12, 20]) for (let s = 2; s <= 2 * sides; s++) colors.push(core().outcomeColor('dice2', s, { sides }));
    for (const c of colors) {
      const ink = core().inkOn(c);
      expect(core().contrast(c, ink), c + ' with ' + ink).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('draws the strips as black squares with colored edges in high contrast (the host forces all lettering yellow)', () => {
    const results = seq(['H', 'T'], 6);
    const html = render({ mode: 'coin', results, trials: 6, lastResult: 'T' }, { isContrast: true, theme: 'contrast' });
    const stageCard = between(html, 'data-probability-stage-card', 'Convergence to Expected');
    expect(stageCard).toMatch(/title="H" style="[^"]*background:#000000;color:#ffff00[^"]*border:3px solid #fbbf24/);
    expect(stageCard).not.toMatch(/title="H" style="[^"]*background:#fbbf24/);
  });
});

describe('controls follow the theme', () => {
  const runButton = (html) => { const m = /<button[^>]*data-probability-run="10"[^>]*>/.exec(html); return m ? m[0] : ''; };
  it('keeps the lavender run buttons on the light theme only', () => {
    expect(runButton(render({ mode: 'coin' }))).toContain('bg-violet-100');
    const dark = runButton(render({ mode: 'coin' }, { isDark: true, theme: 'dark' }));
    expect(dark).not.toContain('bg-violet-100');
    expect(dark).toContain('background:rgba(139,92,246,0.22);color:#ede9fe');
    const hc = runButton(render({ mode: 'coin' }, { isContrast: true, theme: 'contrast' }));
    expect(hc).not.toContain('bg-violet-100');
    expect(hc).toContain('background:#000000;color:#ffff00;border:2px solid #00ff00');
  });

  it('themes the reset button with the run buttons', () => {
    const btn = (html) => { const m = /<button[^>]*aria-label="Reset current run"[^>]*>/.exec(html); return m ? m[0] : ''; };
    expect(btn(render({ mode: 'coin' }))).toContain('bg-red-50');
    expect(btn(render({ mode: 'coin' }, { isDark: true, theme: 'dark' }))).not.toContain('bg-red-50');
    expect(btn(render({ mode: 'coin' }, { isContrast: true, theme: 'contrast' }))).toContain('background:#000000;color:#ffff00');
  });

  it('gives the Monty Hall card the theme\'s own surface in dark and high contrast', () => {
    const card = (html) => { const m = /<div data-probability-monty="true"[^>]*>/.exec(html); return m ? m[0] : ''; };
    const state = { mode: 'monty', monty: { stage: 'pick', prizeDoor: 1, picked: null, revealed: null, finalChoice: null, won: false } };
    expect(card(render(state))).toContain('linear-gradient(135deg, #312e81 0%, #4338ca 100%)');
    const dark = card(render(state, { isDark: true, theme: 'dark' }));
    expect(dark).toContain('background:#1e293b');
    expect(dark).not.toContain('#6366f1');
    const hc = card(render(state, { isContrast: true, theme: 'contrast' }));
    expect(hc).toContain('background:#000000');
    expect(hc).toContain('border:2px solid #00ff00');
  });

  it('draws the Monty win-rate bars with inline inks the high-contrast host cannot blank', () => {
    const html = render({ mode: 'monty', monty: { stage: 'pick', prizeDoor: 1, picked: null, revealed: null, finalChoice: null, won: false }, montyStats: { stayWins: 3, stayN: 10, switchWins: 7, switchN: 10 } }, { isContrast: true, theme: 'contrast' });
    expect(html).toContain('width:30%;background:#ffffff');
    expect(html).toContain('width:70%;background:#ffff00');
    expect(html).not.toContain('h-full bg-slate-300');
  });

  it('makes the marble count buttons 44 px touch targets', () => {
    const html = render({ mode: 'marbleBag' });
    const minus = /<button[^>]*aria-label="Decrease marble count for Red"[^>]*>/.exec(html);
    const plus = /<button[^>]*aria-label="Increase marble count for Red"[^>]*>/.exec(html);
    expect(minus && minus[0]).toContain('width:44px;height:44px');
    expect(plus && plus[0]).toContain('width:44px;height:44px');
    expect(minus[0]).not.toContain('w-7 h-7');
  });
});

describe('lettering at 12 px or more on a 390 px phone', () => {
  it('sizes the stage and chart lettering for the narrowest host card (about 280 px in the dark theme)', () => {
    const results = seq(['H', 'T'], 8);
    const html = render({ mode: 'coin', results, trials: 8, lastResult: 'T' });
    const stage = svgOf(html, 'data-probability-stage="');
    const chart = svgOf(html, 'data-probability-chart="true"');
    for (const svg of [stage, chart]) {
      const sizes = fontSizes(svg);
      expect(sizes.length).toBeGreaterThan(3);
      for (const s of sizes) expect(s * 280 / 340).toBeGreaterThanOrEqual(12);
    }
  });

  it('fits the Galton board to the card and letters it at 14 units', () => {
    const bins = [0, 1, 3, 9, 20, 30, 34, 30, 20, 9, 3, 1, 0];
    const html = render({ mode: 'galton', galtonBins: bins });
    const svg = svgOf(html, 'Galton board with');
    const openTag = svg.slice(0, indexOfOrThrow(svg, '>') + 1);
    expect(openTag).toMatch(/^<svg viewBox="0 0 360 280" width="100%"/);
    // It used to be width="360" height="280": 360 px in a card about 300 px wide on a phone.
    expect(openTag).not.toMatch(/ (width="360"|height=)/);
    expect(openTag).toContain('max-width:360px');
    expect(svg).toContain('role="img"');
    expect(svg).toContain('Balls in each bin, left to right: ' + bins.join(', ') + '.');
    const sizes = fontSizes(svg);
    expect(sizes.length).toBeGreaterThan(12);
    // 360 units drawn about 300 px wide: 14 units = 11.7-12.2 px; nothing smaller than 14.
    for (const s of sizes) expect(s).toBeGreaterThanOrEqual(14);
    expect(html).toContain('Bar colors: green = within 15% of the expected count');
  });

  it('adds a stacked Bayes tree with 15-unit lettering beside the wide one', () => {
    const html = render({ mode: 'tree', bayesLab: { presetId: 'rare_screen', prevalence: 0.01, sensitivity: 0.99, fpr: 0.05, forecastChoice: 'under_25', revealed: true } });
    const wide = svgOf(html, 'class="prob-bayes-wide"');
    const tall = svgOf(html, 'class="prob-bayes-tall"');
    expect(wide).toContain('viewBox="0 0 460 190"');
    expect(wide).not.toContain('max-height');
    expect(tall).toContain('viewBox="0 0 300 350"');
    // Same counts as the wide tree.
    for (const s of ['True +: 99', 'False +: 495', '9,900 clear', '100 have it', 'All who test positive: 594', 'P(D | +) = 16.7%', '2nd positive: 79.8%']) expect(tall, s).toContain(s);
    for (const s of fontSizes(tall)) expect(s).toBeGreaterThanOrEqual(15);
    expect(tall.match(/aria-label="([^"]*)"/)[1]).toBe(wide.match(/aria-label="([^"]*)"/)[1]);
    expect(SRC).toContain('@container (max-width:600px){.prob-bayes-wide{display:none!important}.prob-bayes-tall{display:block!important}}');
  });

  it('raises the older charts below the stage to 12 px text, keeping their numbers', () => {
    const results = seq(['H', 'T', 'T', 'H', 'H'], 60);
    const html = render({ mode: 'coin', results, trials: 60, lastResult: 'H' });
    const charts = between(html, 'Observed vs Expected Frequencies', 'showing last 30 of', 40000);
    expect(charts).toContain('Statistical Analysis');
    expect(charts).toContain('Theoretical vs Observed Comparison');
    expect(charts).toContain('Last 30 Results');
    expect(charts).not.toMatch(/text-\[0\.6(?:25|875)rem\]/);
    // Numbers unchanged: 36 heads of 60.
    expect(charts).toContain('36 (60.0%)');
    expect(charts).toContain('60.0%');
  });

  it('raises the text in the Galton, Monty, 3D, birthday, tree and shape-discovery panels', () => {
    const slice = (a, b) => { const i = SRC.indexOf(a), j = SRC.indexOf(b, i + 1); expect(i, a).toBeGreaterThan(-1); expect(j, b).toBeGreaterThan(i); return SRC.slice(i, j); };
    const ranges = [
      slice("d.mode === 'galton' && (function() {", '3D Monte Carlo volume estimator'),
      slice('function door(idx) {', 'Galton Board / Quincunx'),
      slice("d.mode === 'volume3d' && (function() {", "d.mode === 'birthday' && (function() {"),
      slice("d.mode === 'birthday' && (function() {", 'Two-Event Tree Diagram'),
      slice('Two-Event Tree Diagram', "d.mode === 'tree' && renderBayesLab(),"),
      slice("t('stem.probability.distribution_shape_discovery'", "t('stem.probability.design_note_discrete_4_shape_classific'"),
    ];
    for (const r of ranges) expect(r).not.toMatch(/text-\[0\.6(?:25|875)rem\]/);
    // The design note keeps its words.
    expect(SRC).toContain('Design note: discrete 4-shape classification; no goodness-of-fit score; no reveal');
  });
});

describe('birthday curve', () => {
  it('comes from the same function as the big number and passes 50% at 23 people', () => {
    const P = core().birthdayP;
    expect(P(23)).toBeCloseTo(0.507297, 6);
    expect(P(1)).toBe(0);
    expect(P(57)).toBeCloseTo(0.990122, 6);
    const curve = core().birthdayCurve();
    const G = core().birthdayGeometry;
    expect(curve.first50).toBe(23);
    expect(curve.pts).toHaveLength(G.N_MAX - G.N_MIN + 1);
    for (let i = 0; i < curve.pts.length; i++) {
      const q = curve.pts[i];
      expect(q.p).toBe(P(q.n));
      expect(q.y).toBeCloseTo(G.Y1 - q.p * (G.Y1 - G.Y0), 9);
      if (i) { expect(q.x).toBeGreaterThan(curve.pts[i - 1].x); expect(q.y).toBeLessThan(curve.pts[i - 1].y); }
    }
  });

  it('marks the student\'s room on the curve with the number shown above it', () => {
    const html = render({ mode: 'birthday', birthdayN: 57, birthdaySample: Array.from({ length: 57 }, (_, i) => i) });
    expect(html).toContain('99.0%');
    const svg = svgOf(html, 'data-probability-bday-curve');
    expect(svg).toContain('It passes 50 percent at 23 people. With 57 people the chance is 99.0 percent.');
    expect(svg).toContain('57 people: 99.0%');
    for (const s of fontSizes(svg)) expect(s * 260 / 340).toBeGreaterThanOrEqual(12);
  });
});

it('keeps the new helpers at file scope, outside render', () => {
  const renderAt = SRC.indexOf("window.StemLab.registerTool('probability'");
  for (const name of ['function probOutcomeColor(', 'function probInkOn(', 'function probBayesTallTree(', 'function probBirthdayChart(', 'function probBirthdayP(']) {
    const at = SRC.indexOf(name);
    expect(at, name).toBeGreaterThan(-1);
    expect(at, name).toBeLessThan(renderAt);
  }
});
