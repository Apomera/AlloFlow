// @vitest-environment jsdom
// Chemistry Lab visuals pass, round 2 (2026-11-29): orbital boxes and a "color by" heat map
// on the periodic atlas, dilution dots, the Gibbs line, the galvanic-cell picture, and two
// fixes (decay curve dot off its own curve past 6 half-lives; picture text under 12 px).
// Expected values come from the tool's own data and functions, from the text the tool prints
// elsewhere (Data Tables, readouts), or from hand rules (Hund) - never from the picture itself.
// Fail-first: CHEMBALANCE_R2_SRC=<path to start_r2.js> runs this file against the pre-pass file.
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SRC = process.env.CHEMBALANCE_R2_SRC || 'stem_lab/stem_tool_chembalance.js';
let P, V;
beforeEach(() => {
  window.localStorage.clear();
  resetStemLab();
  loadTool(SRC, 'chemBalance');
  P = window.__alloChemPure || {};
  V = P.visuals2 || {};
});

const dom = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el; };
const sub = (subtool, data = {}, overrides) => dom(renderTool('chemBalance', { chemBalance: { subtool, _everPicked: true, ...data } }, overrides));
const num = (s) => Number(String(s).replace(/−/g, '-').replace(/[^0-9eE.+-]/g, ''));
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
const CAP = { s: 2, p: 6, d: 10, f: 14 };
const ORB = { s: 1, p: 3, d: 5, f: 7 };
// Rendered px of an SVG text at a 330 px-wide phone column: the svg is min(maxWidth, 330) wide.
function minRenderedPx(svg, avail = 330) {
  const vbW = Number(svg.getAttribute('viewBox').split(/\s+/)[2]);
  const maxW = parseFloat((svg.getAttribute('style') || '').match(/max-width:\s*([\d.]+)px/)?.[1] || '99999');
  const scale = Math.min(avail, maxW) / vbW;
  const sizes = [...svg.querySelectorAll('text')].map((t) => parseFloat((t.getAttribute('style') || '').match(/font-size:\s*([\d.]+)px/)?.[1] || '0') * scale);
  return Math.min(...sizes);
}

describe('orbital boxes come from each element\'s own configuration', () => {
  it('every configuration the data holds expands to exactly Z electrons, within subshell capacity', () => {
    const all = V.allElements();
    const withCfg = all.filter((e) => e.config);
    expect(withCfg.length).toBeGreaterThanOrEqual(30);
    for (const e of withCfg) {
      const subs = V.expandConfig(e.config, V.configLookup);
      expect(subs, e.sym).toBeTruthy();
      expect(subs.reduce((s, x) => s + x.e, 0), e.sym).toBe(e.z);
      for (const s of subs) {
        expect(s.e).toBeLessThanOrEqual(CAP[s.l]);
        const boxes = V.orbitalBoxes(s);
        expect(boxes.length, s.label).toBe(ORB[s.l]);
        expect(boxes.reduce((a, b) => a + b, 0)).toBe(s.e);
        // Hund: no paired box while a box in the same subshell is empty.
        if (boxes.includes(2)) expect(boxes.includes(0), e.sym + ' ' + s.label).toBe(false);
        expect(Math.max(...boxes)).toBeLessThanOrEqual(2);
      }
    }
  });

  it('a noble-gas core expands to that gas\'s own configuration from the same table', () => {
    const all = V.allElements();
    const na = all.find((e) => e.sym === 'Na');
    const ne = all.find((e) => e.sym === 'Ne');
    // Expected: parse the two strings by hand here.
    const parse = (cfg) => [...cfg.replace(/^\[\w+\]/, '').matchAll(/(\d[spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g)].map((m) => [m[1], Number([...m[2]].map((c) => SUP[c]).join(''))]);
    const he = all.find((e) => e.sym === 'He');
    const expected = parse(he.config).concat(parse(ne.config)).concat(parse(na.config));
    expect(V.expandConfig(na.config, V.configLookup).map((s) => [s.label, s.e])).toEqual(expected);
  });

  it('fills boxes by Hund\'s rule: N 2p3, O 2p4, Fe 3d6, Cr 3d5 4s1 (as the data writes it)', () => {
    const boxesOf = (sym, label) => {
      const e = V.allElements().find((x) => x.sym === sym);
      return V.orbitalBoxes(V.expandConfig(e.config, V.configLookup).find((s) => s.label === label));
    };
    expect(boxesOf('N', '2p')).toEqual([1, 1, 1]);
    expect(boxesOf('O', '2p')).toEqual([2, 1, 1]);
    expect(boxesOf('Fe', '3d')).toEqual([2, 1, 1, 1, 1]);
    expect(boxesOf('Cr', '3d')).toEqual([1, 1, 1, 1, 1]);
    expect(boxesOf('Cr', '4s')).toEqual([1]);
  });

  it('rejects unreadable or impossible configurations instead of drawing them', () => {
    for (const bad of ['', '   ', 42, null, '[Xx]1s²', '1s³', '2p⁷', '1s²junk', '[He', '3d¹¹', '[Na]3s¹']) {
      expect(V.expandConfig(bad, V.configLookup), String(bad)).toBeNull();
    }
    expect(V.orbitalBoxes({ l: 'p', e: 99 })).toEqual([2, 2, 2]);
    expect(V.orbitalBoxes({ l: 'zz', e: 3 })).toEqual([]);
    expect(V.orbitalBoxes(null)).toEqual([]);
  });

  it('the atlas and the encyclopedia draw the boxes for the chosen element; 31+ say why there are none', () => {
    const fe = sub('periodic', { _periodicZ: 26 });
    const fig = fe.querySelector('[data-testid="chem-orbitals"]');
    expect(fig.getAttribute('data-total')).toBe('26');
    const d3 = fig.querySelector('[data-orbital="3d"]');
    expect([...d3.querySelectorAll('[data-fill]')].map((b) => b.getAttribute('data-fill'))).toEqual(['2', '1', '1', '1', '1']);
    expect(d3.textContent).toContain('↑↓');
    expect(fig.querySelector('[role="img"]').getAttribute('aria-label')).toContain('3d 6');
    expect(fig.textContent).toContain('the same as the atomic number (26)');
    const ga = sub('periodic', { _periodicZ: 31 });
    expect(ga.querySelector('[data-testid="chem-orbitals"]')).toBeNull();
    expect(ga.querySelector('[data-testid="chem-orbitals-none"]')).toBeTruthy();
    const db = sub('elementdb', { _elementIdx: 7 });   // oxygen
    expect(db.querySelector('[data-testid="chem-orbitals"]').getAttribute('data-total')).toBe('8');
  });

  it('hostile saved selections still render one valid element', () => {
    for (const z of ['abc', -5, 999, null, { a: 1 }]) {
      const el = sub('periodic', { _periodicZ: z });
      expect(el.querySelectorAll('[data-chem-periodic-z]').length).toBe(118);
    }
  });
});

describe('periodic "color by": the heat map shows the lab\'s own numbers', () => {
  it('electronegativity cells carry exactly the Data Tables values, and nothing else has one', () => {
    // Read the values the Data Tables screen prints (independent of the heat-map code).
    const tables = sub('datatables');
    const enCard = [...tables.querySelectorAll('div')].find((d) => d.firstChild && d.firstChild.textContent === 'Electronegativity Values');
    const pairs = [...enCard.querySelectorAll('.grid > div')].map((row) => [row.children[0].textContent, row.children[1].textContent]);
    expect(pairs.length).toBe(19);
    const map = sub('periodic', { _periodicColorBy: 'en' });
    const bySym = {};
    for (const cell of map.querySelectorAll('[data-chem-periodic-z]')) {
      const sym = cell.querySelectorAll('span')[1].textContent;
      bySym[sym] = cell.getAttribute('data-heat');
    }
    for (const [sym, val] of pairs) expect(bySym[sym], sym).toBe(Number(val).toFixed(1));
    const withValue = Object.values(bySym).filter((v) => v !== 'none');
    expect(withValue.length).toBe(pairs.length);
    // Legend ends are the table's min and max.
    const vals = pairs.map((p) => Number(p[1]));
    const legend = map.querySelector('[data-testid="chem-heat-legend"]');
    expect(num(legend.querySelector('[data-legend="min"]').textContent)).toBe(Math.min(...vals));
    expect(num(legend.querySelector('[data-legend="max"]').textContent)).toBe(Math.max(...vals));
    expect(legend.textContent).toContain('19 of 118');
  });

  it('melting point, density and mass cells equal the element data; missing values are dashed', () => {
    const all = V.allElements();
    for (const prop of ['mp', 'density', 'mass']) {
      const map = sub('periodic', { _periodicColorBy: prop });
      let have = 0;
      for (const cell of map.querySelectorAll('[data-chem-periodic-z]')) {
        const e = all[Number(cell.getAttribute('data-chem-periodic-z')) - 1];
        const shown = cell.getAttribute('data-heat');
        if (typeof e[prop] === 'number') {
          have++;
          expect(shown, prop + ' ' + e.sym).toBe(V.fmtProp(prop, e[prop]));
          // The shown text, read back, is the data value to the shown precision.
          const back = num(shown);
          expect(Math.abs(back - e[prop]) / Math.max(1, Math.abs(e[prop])), prop + ' ' + e.sym).toBeLessThan(0.06);
        } else {
          expect(shown).toBe('none');
          expect(cell.getAttribute('style')).toContain('dashed');
          expect(cell.textContent).toContain('–');
        }
      }
      expect(have, prop).toBe(all.filter((e) => typeof e[prop] === 'number').length);
    }
    // The selected element and the legend give 3 figures even where a cell can only say "<0.01".
    const o = all.find((e) => e.sym === 'O');
    const dens = sub('periodic', { _periodicColorBy: 'density', _periodicZ: o.z });
    expect(dens.querySelector('[data-chem-periodic-z="8"]').getAttribute('data-heat')).toBe('<0.01');
    expect(num(dens.querySelector('[data-testid="chem-heat-selected"]').textContent.split(':')[1])).toBe(+o.density.toPrecision(3));
    const dVals = all.filter((e) => typeof e.density === 'number').map((e) => e.density);
    expect(num(dens.querySelector('[data-legend="min"]').textContent)).toBe(+Math.min(...dVals).toPrecision(3));
  });

  it('a larger value is always a darker cell, and every cell\'s text keeps 4.5:1', () => {
    const lum = (hex) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    let prev = Infinity;
    for (let i = 0; i <= 20; i++) {
      const col = V.heatColor(i / 20);
      const L = lum(col);
      expect(L).toBeLessThan(prev);
      prev = L;
      const ink = P.stage.ink(col);
      const Li = lum(ink);
      const ratio = (Math.max(L, Li) + 0.05) / (Math.min(L, Li) + 0.05);
      expect(ratio, col).toBeGreaterThanOrEqual(4.5);
    }
    expect(V.heatT(5, 0, 10)).toBe(0.5);
    expect(V.heatT(null, 0, 10)).toBeNull();
  });

  it('hostile color-by values fall back to blocks', () => {
    for (const bad of ['constructor', '__proto__', 7, { x: 1 }, 'EN']) {
      const el = sub('periodic', { _periodicColorBy: bad });
      expect(el.querySelector('[data-testid="chem-heat-legend"]')).toBeNull();
      expect(el.querySelector('[data-color-by="block"]').getAttribute('aria-pressed')).toBe('true');
    }
  });
});

describe('dilution dots: the same solute, more liquid', () => {
  const cases = [[12, 25, 3], [12, 25, 6], [12, 25, 1], [6, 10, 0.5], [1, 100, 0.99], [2, 50, 2], [18, 5, 0.01], [0.5, 200, 0.1]];
  it('both beakers hold the same dots; their total equals M1·V1 and M2·V2; heights follow the volumes', () => {
    for (const [m1, v1, m2] of cases) {
      const pic = V.dilutionPicture(m1, v1, m2);
      const v2 = P.dilutionSolve('v2', { m1, v1, m2 });
      expect(pic.v2).toBeCloseTo(v2, 9);
      expect(pic.stock.pts.length).toBe(pic.after.pts.length);
      expect(pic.perDot * pic.dots).toBeCloseTo(m1 * v1 / 1000, 12);
      expect(pic.perDot * pic.dots).toBeCloseTo(m2 * v2 / 1000, 9);
      expect(pic.stock.h / pic.after.h).toBeCloseTo(v1 / v2, 9);
      // Dots per unit of liquid height (the picture's concentration) falls by M1/M2.
      expect(pic.densityRatio).toBeCloseTo(m1 / m2, 6);
      for (const side of [pic.stock, pic.after]) {
        for (const d of side.pts) {
          expect(d.x).toBeGreaterThanOrEqual(side.rect.x0 - 0.01);
          expect(d.x).toBeLessThanOrEqual(side.rect.x1 + 0.01);
          expect(d.y).toBeGreaterThanOrEqual(side.rect.y0 - 0.01);
          expect(d.y).toBeLessThanOrEqual(side.rect.y1 + 0.01);
        }
      }
    }
  });

  it('the rendered beakers draw the same count on each side and say what a dot stands for', () => {
    const el = sub('solutions', { solutions: { m1: 12, v1: 25, m2: 3 } });
    const svg = el.querySelector('[data-testid="chem-dilution-beaker"]');
    const s = svg.querySelectorAll('[data-dil-dot="s"]').length;
    const a = svg.querySelectorAll('[data-dil-dot="a"]').length;
    expect(s).toBe(24);
    expect(a).toBe(s);
    expect(svg.getAttribute('aria-label')).toContain('same 24 dots');
    expect(svg.getAttribute('aria-label')).toContain(String(+(12 * 25 / 1000 / 24).toPrecision(3)));
    expect(svg.textContent).toContain('100 mL @ 3.0 M');
  });

  it('a stronger target draws no beakers (the warning explains), and hostile inputs never leak NaN', () => {
    expect(V.dilutionPicture(1, 10, 2)).toBeNull();
    expect(V.dilutionPicture(NaN, 10, 2)).toBeNull();
    expect(V.dilutionPicture(1, -10, 0.5)).toBeNull();
    const up = sub('solutions', { solutions: { m1: 1, v1: 10, m2: 2 } });
    expect(up.querySelector('[data-testid="chem-dilution-beaker"]')).toBeNull();
    expect(up.querySelector('[data-testid="chem-dilution-impossible"]')).toBeTruthy();
    for (const bad of [{ m1: 'x', v1: null, m2: {} }, { m1: 1e12, v1: 1e12, m2: 1e-9 }, 'nope']) {
      const t = sub('solutions', { solutions: bad }).textContent;
      expect(t).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

describe('Gibbs line: the picture and the readout are the same function', () => {
  const presets = ['caco3', 'haber', 'comb', 'boil', 'freeze'];
  const onLine = (svg) => {
    const pts = svg.querySelector('polyline').getAttribute('points').split(' ').map((p) => p.split(',').map(Number));
    const m = svg.querySelector('[data-gibbs-marker]');
    const x = Number(m.getAttribute('cx')), y = Number(m.getAttribute('cy'));
    let k = 0;
    while (k < pts.length - 2 && pts[k + 1][0] < x) k++;
    const [a, b] = [pts[k], pts[k + 1]];
    const yi = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    return { x, y, yi, pts };
  };
  it('the dot sits on the line, its label equals the ΔG readout, and its side of zero matches the verdict', () => {
    for (const preset of presets) {
      for (const T of [100, 298, 375, 850, 1113, 1500]) {
        const el = sub('thermo', { gibbs: { preset, tempK: T } });
        const svg = el.querySelector('[data-testid="chem-gibbs-graph"]');
        const { y, yi } = onLine(svg);
        expect(Math.abs(y - yi), preset + '@' + T).toBeLessThan(0.15);
        const readout = el.querySelector('[data-testid="chem-gibbs-dg"]').textContent.replace(/[^0-9.+-]/g, '').replace(/^ΔG/, '');
        const label = [...svg.querySelectorAll('text')].map((t) => t.textContent).find((s) => / kJ$/.test(s) && /^[+-]/.test(s));
        expect(num(label), preset + '@' + T).toBe(num(readout.replace(/^[^+-]*/, '')));
        const zeroY = Number(svg.querySelector('line[stroke-dasharray="5 4"]').getAttribute('y1'));
        const runs = /runs on its own/.test(el.querySelector('[data-testid="chem-gibbs-verdict"]').textContent);
        if (runs) expect(y).toBeGreaterThan(zeroY); else expect(y).toBeLessThanOrEqual(zeroY + 0.01);
      }
    }
  });

  it('the line crosses zero at the temperature the crossover card prints', () => {
    const el = sub('thermo', { gibbs: { preset: 'caco3', tempK: 298 } });
    const card = el.querySelector('[data-testid="chem-gibbs-crossover"]').textContent;
    const kPrinted = Number(card.match(/(\d+) K/)[1]);
    const svg = el.querySelector('[data-testid="chem-gibbs-graph"]');
    const pts = svg.querySelector('polyline').getAttribute('points').split(' ').map((p) => p.split(',').map(Number));
    const zeroY = Number(svg.querySelector('line[stroke-dasharray="5 4"]').getAttribute('y1'));
    const g = V.gibbsGraph(178, 160, 298);
    let xCross = null;
    for (let i = 0; i < pts.length - 1; i++) {
      if ((pts[i][1] - zeroY) * (pts[i + 1][1] - zeroY) <= 0) { xCross = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * (zeroY - pts[i][1]) / (pts[i + 1][1] - pts[i][1]); break; }
    }
    const tCross = g.T0 + (xCross - g.pad.l) / (g.W - g.pad.l - g.pad.r) * (g.T1 - g.T0);
    expect(Math.abs(tCross - kPrinted)).toBeLessThan(1.5);
    expect(svg.textContent).toContain(kPrinted + ' K');
  });

  it('hostile saved temperatures are clamped onto the slider; nothing prints NaN', () => {
    for (const bad of ['abc', 1e9, -5, null, { t: 1 }]) {
      const el = sub('thermo', { gibbs: { preset: 'caco3', tempK: bad } });
      expect(el.textContent).not.toMatch(/NaN|Infinity/);
      const m = Number(el.querySelector('[data-gibbs-marker]').getAttribute('data-gibbs-marker'));
      expect(m).toBeGreaterThanOrEqual(100);
      expect(m).toBeLessThanOrEqual(1500);
    }
    expect(sub('thermo', { gibbs: 'junk' }).querySelector('[data-testid="chem-gibbs-graph"]')).toBeTruthy();
  });
});

describe('galvanic cell picture: the model picks the anode; the meter reads its E°cell', () => {
  it('for every pair of couples, the lower potential is drawn as the anode and the meter equals cellPotential', () => {
    const keys = Object.keys(P.STANDARD_REDUCTION);
    for (const a of keys) for (const b of keys) {
      const pic = V.cellPicture(a, b);
      const ea = P.STANDARD_REDUCTION[a].e, eb = P.STANDARD_REDUCTION[b].e;
      if (ea === eb) { expect(pic.same).toBe(true); expect(pic.electronsFlow).toBe(false); expect(pic.volts).toBe(0); continue; }
      expect(pic.left.e).toBe(Math.min(ea, eb));
      expect(pic.right.e).toBe(Math.max(ea, eb));
      expect(pic.volts).toBeCloseTo(Math.max(ea, eb) - Math.min(ea, eb), 12);
      expect(pic.volts).toBeCloseTo(P.cellPotential(pic.right.key, pic.left.key), 12);
      expect(pic.electronsFlow).toBe(true);
      expect(pic.left.slot).toBe(pic.left.key === a ? 'A' : 'B');
    }
  });

  it('the rendered meter matches the printed E°cell, and the anode card names the left electrode', () => {
    for (const [a, b] of [['Zn2+/Zn', 'Cu2+/Cu'], ['Cu2+/Cu', 'Zn2+/Zn'], ['Li+/Li', 'F2/F-'], ['H+/H2', 'Ag+/Ag']]) {
      const el = sub('redox', { redoxCell: { a, b, n: 2 } });
      const svg = el.querySelector('[data-testid="chem-cell-picture"]');
      const printed = el.querySelector('[data-testid="chem-cell-voltage"]').textContent.split('=').pop();
      expect(num(svg.querySelector('[data-testid="chem-cell-picture-volts"]').textContent)).toBe(num(printed));
      const leftKey = svg.querySelector('[data-cell-side="left"]').getAttribute('data-cell-key');
      expect(el.querySelector('[data-testid="chem-cell-anode"]').textContent).toContain(P.STANDARD_REDUCTION[leftKey].label);
      expect(svg.textContent).toContain('e⁻');
    }
    const same = sub('redox', { redoxCell: { a: 'Zn2+/Zn', b: 'Zn2+/Zn', n: 2 } });
    const svg = same.querySelector('[data-testid="chem-cell-picture"]');
    expect(svg.getAttribute('data-volts')).toBe('0');
    expect(svg.textContent).not.toContain('e⁻');
  });

  it('writes couple names with real super- and subscripts, and survives hostile keys', () => {
    expect(V.coupleShort('Zn2+/Zn')).toBe('Zn²⁺/Zn');
    expect(V.coupleShort('Cl2/Cl-')).toBe('Cl₂/Cl⁻');
    expect(V.coupleShort('H+/H2')).toBe('H⁺/H₂');
    expect(V.coupleShort('Al3+/Al')).toBe('Al³⁺/Al');
    expect(V.cellPicture('__proto__', 'Zn2+/Zn')).toBeNull();
    for (const bad of [{ a: '__proto__', b: 'constructor', n: 2 }, { a: 7, b: null, n: 'x' }]) {
      expect(() => sub('redox', { redoxCell: bad })).not.toThrow();
    }
  });
});

describe('fixes: the decay dot stays on its curve; picture text is 12 px or more on a phone', () => {
  it('the decay marker lies on the drawn curve for every slider stop 0..10', () => {
    for (const halves of [0, 1, 3, 6, 7, 8, 10]) {
      const svg = sub('nuclear', { nuclear: { isotope: 'C-14', halves } }).querySelector('[data-testid="chem-decay-curve"]');
      const line = [...svg.querySelectorAll('polyline')].pop();
      const pts = line.getAttribute('points').split(' ').map((p) => p.split(',').map(Number));
      const dot = [...svg.querySelectorAll('circle')].find((c) => c.getAttribute('stroke') === '#ffffff');
      const x = Number(dot.getAttribute('cx')), y = Number(dot.getAttribute('cy'));
      const near = pts.reduce((best, p) => (Math.abs(p[0] - x) < Math.abs(best[0] - x) ? p : best), pts[0]);
      expect(Math.abs(near[0] - x), 'x @' + halves).toBeLessThan(0.2);
      expect(Math.abs(near[1] - y), 'y @' + halves).toBeLessThan(0.2);
    }
  });

  it('picture text renders at 12 px or more in a 330 px phone column', () => {
    const svgs = [
      sub('acids_bases').querySelector('[data-testid="chem-buffer-scale"]'),
      sub('nuclear').querySelector('[data-testid="chem-decay-curve"]'),
      sub('solutions').querySelector('[data-testid="chem-dilution-beaker"]'),
      sub('thermo').querySelector('[data-testid="chem-gibbs-graph"]'),
      sub('redox').querySelector('[data-testid="chem-cell-picture"]'),
    ];
    for (const svg of svgs) expect(minRenderedPx(svg), svg.getAttribute('data-testid')).toBeGreaterThanOrEqual(12);
  });

  it('the new pictures are still: no SVG animation and no animate- classes, so reduced motion has nothing to stop', () => {
    const html = [sub('periodic', { _periodicZ: 26, _periodicColorBy: 'en' }), sub('solutions'), sub('thermo'), sub('redox')]
      .map((el) => [...el.querySelectorAll('[data-testid="chem-orbitals"],[data-testid="chem-heat-legend"],[data-testid="chem-dilution-beaker"],[data-testid="chem-gibbs-graph"],[data-testid="chem-cell-picture"]')].map((n) => n.outerHTML).join('')).join('');
    expect(html.length).toBeGreaterThan(1000);
    expect(html).not.toMatch(/<animate|animate-|animation/);
  });
});

describe('quiz integrity is unchanged in Challenge and Element Battle', () => {
  it('no option is marked correct before the student answers', () => {
    const optionButtons = (el, texts) => [...el.querySelectorAll('button')].filter((b) => texts.includes(b.textContent));
    const chal = sub('challenge', { _chalDiff: 'easy', _chalIdx: 0 });
    const opts = optionButtons(chal, P.CHALLENGE_QS.easy[0].a);
    expect(opts.length).toBe(P.CHALLENGE_QS.easy[0].a.length);
    for (const b of opts) {
      expect(b.getAttribute('aria-pressed')).toBe('false');
      expect(b.className).not.toContain('bg-emerald-100');
    }
    const battle = sub('battle', { _battleActive: true, _battleRound: 0, _battleHP: 100, _battleEnemyHP: 100 });
    const bopts = optionButtons(battle, P.BATTLE_QS[0].a);
    expect(bopts.length).toBe(P.BATTLE_QS[0].a.length);
    for (const b of bopts) {
      expect(b.getAttribute('aria-pressed')).toBe('false');
      expect(b.className).not.toContain('bg-emerald-100');
    }
  });
});
