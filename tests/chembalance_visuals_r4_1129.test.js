// @vitest-environment jsdom
// Chemistry Lab visuals pass, round 4 (2026-11-29): picture text at 12 px or more on a phone.
// In the dark host frame at 390 px the picture column is about 306 px (296 px for the stoichiometry
// bars, 266 px for the yield bars and the hub's reaction-flow card), so text sized for a wider
// picture drew at 7-11.6 px. Only font sizes (and the label offsets that follow them) changed:
// every number, shape and position rule must match start_r4.js.
// Fail-first: CHEMBALANCE_R4_SRC=<path to start_r4.js> runs this file against the pre-pass file.
import { existsSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SRC = process.env.CHEMBALANCE_R4_SRC || 'stem_lab/stem_tool_chembalance.js';
const START = process.env.CHEMBALANCE_R4_START || 'C:/tmp/steam_visuals_1129/chembalance/start_r4.js';
const load = (file) => { window.localStorage.clear(); resetStemLab(); loadTool(file, 'chemBalance'); };
beforeEach(() => load(SRC));

const dom = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const sub = (subtool, data = {}, overrides) => dom(renderTool('chemBalance', { chemBalance: { subtool, _everPicked: true, ...data } }, overrides));
const hub = (overrides) => dom(renderTool('chemBalance', { chemBalance: {} }, overrides));
const fsOf = (t) => parseFloat((t.getAttribute('style') || '').match(/font-size:\s*([\d.]+)px/)?.[1] || '0');

// Smallest rendered text (px) of an svg drawn in a column `avail` px wide (capped by its own max-width).
function minRenderedPx(svg, avail) {
  const vbW = Number(svg.getAttribute('viewBox').split(/\s+/)[2]);
  const maxW = parseFloat((svg.getAttribute('style') || '').match(/max-width:\s*([\d.]+)px/)?.[1] || '99999');
  const scale = Math.min(avail, maxW) / vbW;
  const texts = [...svg.querySelectorAll('text')];
  expect(texts.length).toBeGreaterThan(0);
  return Math.min(...texts.map((t) => fsOf(t) * scale));
}

// Each touched picture, with the column it gets in the dark host frame on a 390 px phone (measured).
const THEMES = [{}, { isDark: true }, { isContrast: true }];
function pictures(ov) {
  return [
    ['hub reaction flow', hub(ov).querySelector('[aria-label^="Reaction bench"] svg'), 266],
    ['composition bars', sub('stoich', {}, ov).querySelector('[data-testid="chem-composition"] svg'), 296],
    ['molecule viewer', sub('molecular', {}, ov).querySelector('svg[viewBox="0 0 300 200"]'), 306],
    ['buffer scale', sub('acids_bases', { buffer: { idx: 3, ratio: 1 } }, ov).querySelector('[data-testid="chem-buffer-scale"]'), 306],
    ['galvanic cell', sub('redox', { redoxCell: { a: 'Mg2+/Mg', b: 'F2/F-', n: 2 } }, ov).querySelector('[data-testid="chem-cell-picture"]'), 306],
    ['galvanic cell, same couple', sub('redox', { redoxCell: { a: 'Zn2+/Zn', b: 'Zn2+/Zn', n: 2 } }, ov).querySelector('[data-testid="chem-cell-picture"]'), 306],
    ['Gibbs graph', sub('thermo', { gibbs: { preset: 'caco3', tempK: 298 } }, ov).querySelector('[data-testid="chem-gibbs-graph"]'), 306],
    ['decay curve', sub('nuclear', { nuclear: { isotope: 'C-14', halves: 3 } }, ov).querySelector('[data-testid="chem-decay-curve"]'), 306],
  ];
}

describe('round-4 picture text is 12 px or more in its phone column', () => {
  it('every touched picture, in light, dark and high contrast', () => {
    for (const ov of THEMES) {
      for (const [name, svg, col] of pictures(ov)) {
        expect(svg, name).toBeTruthy();
        expect(minRenderedPx(svg, col), name + ' ' + JSON.stringify(ov)).toBeGreaterThanOrEqual(12);
      }
    }
  });

  it('the buffer scale labels (pKa, 0 acid, 7, 14 base) are 12 px or more at 306 px', () => {
    const svg = sub('acids_bases').querySelector('[data-testid="chem-buffer-scale"]');
    const vbW = Number(svg.getAttribute('viewBox').split(/\s+/)[2]);
    const labels = [...svg.querySelectorAll('text')];
    expect(labels.map((t) => t.textContent)).toEqual(['pKa', '0 acid', '7', '14 base']);
    for (const t of labels) expect(fsOf(t) * 306 / vbW, t.textContent).toBeGreaterThanOrEqual(12);
  });

  it('the yield bars are 12 px or more in their 266 px panel', () => {
    // The yield result comes from the tool's own balancer, set up the way the Set up button does it.
    const P = window.__alloChemPure;
    const yr = P.balanceEquation('CH4 + O2 -> CO2 + H2O');
    expect(yr && yr.ok).toBe(true);
    const el = sub('stoich', { _yieldResult: yr, _yieldGrams: { 0: '16', 1: '40' } });
    const svg = el.querySelector('[data-testid="chem-yield-bars"] svg');
    expect(svg).toBeTruthy();
    expect(minRenderedPx(svg, 266)).toBeGreaterThanOrEqual(12);
  });

  it('decay: the % labels end left of the plot and stay inside the picture', () => {
    const svg = sub('nuclear', { nuclear: { isotope: 'C-14', halves: 0 } }).querySelector('[data-testid="chem-decay-curve"]');
    const [x0, , w] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    const pts = [...svg.querySelectorAll('polyline')].pop().getAttribute('points').split(' ').map((p) => p.split(',').map(Number));
    const plotLeft = Math.min(...pts.map((p) => p[0]));
    for (const label of ['100%', '0%']) {
      const t = [...svg.querySelectorAll('text')].find((n) => n.textContent === label);
      expect(t.getAttribute('text-anchor')).toBe('end');
      const right = Number(t.getAttribute('x'));
      expect(right).toBeLessThan(plotLeft);
      // A generous width estimate (0.62 em per character) still fits inside the viewBox.
      expect(right - label.length * 0.62 * fsOf(t)).toBeGreaterThanOrEqual(x0);
    }
    expect(x0 + w).toBeGreaterThanOrEqual(Math.max(...pts.map((p) => p[0])));
  });

  it('Gibbs: no axis number sits on top of the "0" label; "0" is always drawn', () => {
    for (const preset of ['caco3', 'haber', 'comb', 'boil', 'freeze']) {
      for (const T of [100, 298, 1500]) {
        const svg = sub('thermo', { gibbs: { preset, tempK: T } }).querySelector('[data-testid="chem-gibbs-graph"]');
        const axis = [...svg.querySelectorAll('text')].filter((t) => t.getAttribute('text-anchor') === 'end' && /^-?\d+$/.test(t.textContent));
        const zero = axis.find((t) => t.textContent === '0');
        expect(zero, preset).toBeTruthy();
        const fs = fsOf(zero);
        for (const t of axis) if (t !== zero) expect(Math.abs(Number(t.getAttribute('y')) - Number(zero.getAttribute('y'))), preset + ' ' + t.textContent).toBeGreaterThanOrEqual(fs * 1.1);
      }
    }
  });
});

describe('round-4 HTML readouts in the touched sub-tools are 12 px', () => {
  it('no 10 px (text-[0.625rem]) text is left in the buffer, cell, Gibbs, kinetics and decay readouts', () => {
    const els = [
      sub('acids_bases'),
      sub('redox', { redoxCell: { a: 'Zn2+/Zn', b: 'Cu2+/Cu', n: 2 } }),
      sub('thermo'),
      sub('kinetics', { kinetics: { eaKJ: 80, tempC: 25, catalyst: true } }),
      sub('nuclear'),
    ];
    for (const el of els) {
      // The tool header's subject badge is the one 10 px label left on purpose (not a readout).
      const small = [...el.querySelectorAll('[class*="text-[0.625rem]"]')].filter((n) => !/Science · Chemistry/.test(n.textContent));
      expect(small.map((n) => n.textContent.slice(0, 30))).toEqual([]);
    }
  });
});

// ── Same numbers, same shapes as before the pass ─────────────────────────────
const HAVE_START = existsSync(START);
const CASES = [
  ['hub', null],
  ['stoich', {}],
  ['molecular', {}],
  ['acids_bases', { buffer: { idx: 0, ratio: -2 } }],
  ['acids_bases', { buffer: { idx: 11, ratio: 2 } }],
  ['redox', { redoxCell: { a: 'Li+/Li', b: 'Cl2/Cl-', n: 3 } }],
  ['redox', { redoxCell: { a: 'Al3+/Al', b: 'Al3+/Al', n: 2 } }],
  ['thermo', { gibbs: { preset: 'caco3', tempK: 1500 } }],
  ['thermo', { gibbs: { preset: 'haber', tempK: 100 } }],
  ['thermo', { gibbs: { preset: 'comb', tempK: 298 } }],
  ['thermo', { gibbs: { preset: 'freeze', tempK: 375 } }],
  ['kinetics', { kinetics: { eaKJ: 80, tempC: 25, catalyst: true } }],
  ['nuclear', { nuclear: { isotope: 'U-238', halves: 7 } }],
];
const render = ([st, data], ov) => (st === 'hub' ? hub(ov) : sub(st, data, ov));
// Everything a picture draws except text sizes and label offsets: element, then its geometry attributes.
const GEOM = ['x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'points', 'd', 'fill', 'stroke'];
function shapes(el) {
  return [...el.querySelectorAll('svg')].map((svg) => [...svg.querySelectorAll('line,rect,circle,ellipse,polyline,polygon,path')]
    .map((n) => n.tagName + ' ' + GEOM.map((a) => n.getAttribute(a) || '').join('|')).join('\n'));
}
const svgTexts = (el) => [...el.querySelectorAll('svg text')].map((t) => t.textContent);
function htmlText(el) {
  const c = el.cloneNode(true);
  c.querySelectorAll('svg').forEach((s) => s.remove());
  return c.textContent;
}

describe.skipIf(!HAVE_START)('numbers, words and shapes are unchanged against start_r4.js', () => {
  it('same readouts, same picture words, same shapes (light, dark, high contrast)', () => {
    for (const ov of THEMES) {
      load(START);
      const before = CASES.map((c) => { const el = render(c, ov); return { html: htmlText(el), texts: svgTexts(el), shapes: shapes(el) }; });
      load(SRC);
      CASES.forEach((c, i) => {
        const el = render(c, ov);
        const tag = c[0] + ' ' + JSON.stringify(c[1]) + ' ' + JSON.stringify(ov);
        expect(htmlText(el), tag).toBe(before[i].html);
        expect(shapes(el), tag).toEqual(before[i].shapes);
        const now = svgTexts(el);
        if (c[0] === 'thermo' && c[1].gibbs.preset === 'comb') {
          // Combustion: the top axis number "40" sat on the "0" label; it is the one word left out.
          expect(before[i].texts).toContain('40');
          expect(now, tag).toEqual(before[i].texts.filter((t) => t !== '40'));
        } else {
          expect(now, tag).toEqual(before[i].texts);
        }
      });
    }
  });

  it('the decay curve keeps its plot: only the left edge of the view moved out by 6 units', () => {
    load(START);
    const a = sub('nuclear', { nuclear: { isotope: 'C-14', halves: 4 } }).querySelector('[data-testid="chem-decay-curve"]').getAttribute('viewBox').split(/\s+/).map(Number);
    load(SRC);
    const b = sub('nuclear', { nuclear: { isotope: 'C-14', halves: 4 } }).querySelector('[data-testid="chem-decay-curve"]').getAttribute('viewBox').split(/\s+/).map(Number);
    expect([b[0], b[1], b[0] + b[2], b[3]]).toEqual([a[0] - 6, a[1], a[0] + a[2], a[3]]);
  });
});
