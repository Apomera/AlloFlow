// @vitest-environment jsdom
import fs from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

// Punnett Square Lab pictures, round 2 (2026-11-29): readable pedigree labels, the Allele Discovery
// bar, drawn population sliders, quiz pictures shown only after an answer, and trait-card models.
// Expected values are worked out here by hand, not copied from the tool.
// Fail-first: PUNNETT_VISUALS_SRC=<path to the round-2 start file> runs this file against the old tool.
const sourcePath = process.env.PUNNETT_VISUALS_SRC || 'stem_lab/stem_tool_punnett.js';
const src = fs.readFileSync(sourcePath, 'utf8');

let P;
beforeEach(() => {
  resetStemLab();
  loadTool(sourcePath, 'punnett');
  P = window.__punnettPure || {};
});
const render = (state = {}) => renderTool('punnett', { punnett: state });
const dom = (html) => new DOMParser().parseFromString(html, 'text/html');
const presets = () => {
  const start = indexOfOrThrow(src, 'var PEDIGREE_PRESETS =');
  return new Function('return (' + src.slice(indexOfOrThrow(src, '=', { from: start }) + 1, src.lastIndexOf(';', indexOfOrThrow(src, '// ── Trait catalog', { from: start }))) + ')')();
};
const fontOf = (el) => parseFloat(el.getAttribute('font-size') || (el.getAttribute('style') || '').replace(/.*font-size:\s*([\d.]+)px.*/, '$1'));
// The chart measured 364 px wide at a 390 px phone, 344 px on the padded dark surface; text must reach 12 px there.
const PHONE_SCALE = 344 / 380;

describe('shared square + phenotype rule (one source for the Cross screen and the pictures)', () => {
  it('gives the hand-worked squares for each mode', () => {
    const run = (mode, a, b) => { const g = P.punMonoGrid(mode, a, b).flat(); const r = P.punPhenotypeRule(mode, a, b); return g.map((x) => x + ':' + r.phenotype(x)); };
    expect(run('complete', ['T', 't'], ['T', 't'])).toEqual(['TT:Dominant', 'Tt:Dominant', 'Tt:Dominant', 'tt:Recessive']);
    expect(run('complete', ['t', 'T'], ['T', 't'])).toEqual(['Tt:Dominant', 'tt:Recessive', 'TT:Dominant', 'Tt:Dominant']);
    expect(run('complete', ['B', 'b'], ['b', 'b'])).toEqual(['Bb:Dominant', 'Bb:Dominant', 'bb:Recessive', 'bb:Recessive']);
    expect(run('incomplete', ['R', 'r'], ['R', 'r'])).toEqual(['RR:Dominant', 'Rr:Blended', 'Rr:Blended', 'rr:Recessive']);
    expect(run('codominant', ['A', 'B'], ['A', 'i'])).toEqual(['AA:Dominant', 'Ai:Dominant', 'AB:Codominant', 'Bi:Recessive']);
    expect(P.punPhenotypeRule('codominant', ['A', 'B'], ['A', 'i']).isABO).toBe(true);
    expect(run('sexLinked', ['C', 'c'], ['C', 'Y'])).toEqual(['XCXC:Dominant', 'XCY:Dominant', 'XcXC:Dominant', 'XcY:Recessive']);
  });

  it('the Cross screen draws exactly what the shared rule says', () => {
    for (const [mode, p1, p2] of [['complete', ['T', 't'], ['T', 't']], ['incomplete', ['R', 'r'], ['R', 'r']], ['sexLinked', ['C', 'c'], ['C', 'Y']]]) {
      const cells = [...dom(render({ inheritMode: mode, parent1: p1, parent2: p2 })).querySelectorAll('[data-pn-fig="cross-stage"] [data-pn-cell]')];
      const rule = P.punPhenotypeRule(mode, p1, p2);
      expect(cells.map((c) => c.getAttribute('data-pn-geno') + ':' + c.getAttribute('data-pn-class'))).toEqual(P.punMonoGrid(mode, p1, p2).flat().map((g) => g + ':' + rule.phenotype(g)));
    }
  });

  it('dihybrid: 9:3:3:1 for AaBb x AaBb and 1:1:1:1 for the test cross', () => {
    const count = (c) => c.flat.map(P.punDiPhenotype).reduce((m, k) => ({ ...m, [k]: (m[k] || 0) + 1 }), {});
    const dc = P.punDiCross(['A', 'a'], ['B', 'b'], ['A', 'a'], ['B', 'b']);
    expect(dc.gametes1).toEqual(['AB', 'Ab', 'aB', 'ab']);
    expect(count(dc)).toEqual({ DomDom: 9, DomRec: 3, RecDom: 3, RecRec: 1 });
    expect(count(P.punDiCross(['A', 'a'], ['B', 'b'], ['a', 'a'], ['b', 'b']))).toEqual({ DomDom: 4, DomRec: 4, RecDom: 4, RecRec: 4 });
  });
});

describe('pedigree: readable labels that fit, all six families', () => {
  it('genotype text is 12 px or more at phone width and sits outside the symbol (fails on the old chart)', () => {
    presets().forEach((ped, idx) => {
      const svg = dom(render({ subtool: 'pedigree', _pedPreset: idx, _pedShowGeno: true })).querySelector('#punnett-pedigree-chart');
      for (const m of ped.members) {
        // The member's ID label is unique; its genotype is the same-x genotype text nearest to it.
        const label = [...svg.querySelectorAll('text')].find((x) => x.textContent === m.label);
        const ly = parseFloat(label.getAttribute('y'));
        const plain = m.genotype.replace(/ᴴ/g, 'H').replace(/ʰ/g, 'h');
        const texts = [...svg.querySelectorAll('text')].filter((t) => (t.textContent === m.genotype || t.textContent === plain) && Math.abs(parseFloat(t.getAttribute('x')) - m.x) < 0.5)
          .sort((a, b) => Math.abs(parseFloat(a.getAttribute('y')) - ly) - Math.abs(parseFloat(b.getAttribute('y')) - ly));
        expect(texts.length, ped.id + ' ' + m.label).toBeGreaterThan(0);
        const t = texts[0];
        expect(fontOf(t) * PHONE_SCALE, ped.id + ' ' + m.label + ' font').toBeGreaterThanOrEqual(12);
        // the genotype sits below the symbol's bottom edge, not inside it
        expect(parseFloat(t.getAttribute('y')) - 11, ped.id + ' ' + m.label + ' clear of symbol').toBeGreaterThan(P.punPedLayout ? P.punPedLayout(ped, true).members.find((x) => x.id === m.id).y + 15 : Infinity);
      }
    });
  });

  it('no label collides with another label, a symbol or a line, and nothing leaves the chart', () => {
    const L = P.PUN_PED;
    presets().forEach((ped) => {
      for (const showGeno of [true, false]) {
        const lay = P.punPedLayout(ped, showGeno);
        const boxes = [];
        lay.members.forEach((m) => {
          if (showGeno) boxes.push({ who: m.label + ' geno', x1: m.x - m.genoW / 2, x2: m.x + m.genoW / 2, y1: m.genoY - 15, y2: m.genoY + 5 });
          const lw = P.punPedTextWidth(m.label, L.labelFont);
          boxes.push({ who: m.label + ' id', x1: m.x - lw / 2, x2: m.x + lw / 2, y1: m.labelY - 11, y2: m.labelY + 3 });
          expect(L.labelFont * PHONE_SCALE).toBeGreaterThanOrEqual(12);
          expect(L.supFont * PHONE_SCALE).toBeGreaterThanOrEqual(12);
        });
        const tag = ped.id + (showGeno ? ' geno' : ' bare');
        for (const b of boxes) {
          expect(b.x1, tag + ' ' + b.who).toBeGreaterThanOrEqual(0);
          expect(b.x2, tag + ' ' + b.who).toBeLessThanOrEqual(L.width);
          expect(b.y2, tag + ' ' + b.who).toBeLessThanOrEqual(lay.height);
          for (const m of lay.members) {   // never on top of any symbol (with its halo)
            const hit = b.x1 < m.x + 19 && b.x2 > m.x - 19 && b.y1 < m.y + 19 && b.y2 > m.y - 19;
            expect(hit, tag + ' ' + b.who + ' over symbol ' + m.label).toBe(false);
          }
          for (const g of lay.groups) {
            const onDrop = g.midX > b.x1 && g.midX < b.x2 && b.y2 > g.topY && b.y1 < g.sibY;
            expect(onDrop, tag + ' ' + b.who + ' crosses a descent line').toBe(false);
            const onBar = b.y1 < g.sibY && b.y2 > g.sibY && b.x2 > g.x1 && b.x1 < g.x2;
            expect(onBar, tag + ' ' + b.who + ' crosses a sibling bar').toBe(false);
          }
        }
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          const overlap = a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
          expect(overlap, tag + ' ' + a.who + ' / ' + b.who).toBe(false);
        }
      }
    });
  });

  it('keeps pedigree conventions: couple lines between partners, a sibling bar that reaches the drop line, generation numerals', () => {
    presets().forEach((ped, pedIndex) => {
      const lay = P.punPedLayout(ped, true);
      lay.couples.forEach((c) => expect(c.x2 - c.x1, ped.id + ' couple line runs between the partners').toBeGreaterThan(0));
      lay.groups.forEach((g) => {
        expect(g.x1 <= g.midX && g.midX <= g.x2, ped.id + ' bar reaches the drop line').toBe(true);
        g.kids.forEach((k) => expect(g.x1 <= k.x && k.x <= g.x2 && k.y > g.sibY, ped.id + ' child hangs from the bar').toBe(true));
      });
      const rows = new Set(ped.members.map((m) => m.y)).size;
      expect(lay.gens.map((x) => x.label)).toEqual(['I', 'II', 'III'].slice(0, rows));
      const html = render({ subtool: 'pedigree', _pedPreset: pedIndex });
      expect([...dom(html).querySelectorAll('[data-pn-ped-gen]')].map((t) => t.textContent)).toEqual(lay.gens.map((x) => x.label));
    });
  });

  it('draws X-linked alleles as real raised letters of 13 units, not tiny modifier letters', () => {
    expect(P.punPedGenoParts('XᴴXʰ')).toEqual([{ text: 'X', sup: false }, { text: 'H', sup: true }, { text: 'X', sup: false }, { text: 'h', sup: true }]);
    expect(P.punPedGenoParts('mt-mut')).toEqual([{ text: 'mt-mut', sup: false }]);
    const svg = dom(render({ subtool: 'pedigree', _pedPreset: 2 })).querySelector('#punnett-pedigree-chart');
    const t = svg.querySelector('[data-pn-ped-geno="I-2"]');
    expect(t.textContent).toBe('XHXh');
    for (const span of t.querySelectorAll('tspan')) expect((fontOf(span) || 14) * PHONE_SCALE).toBeGreaterThanOrEqual(12);
  });

  it('Solve Mode still hides every genotype', () => {
    const svg = dom(render({ subtool: 'pedigree', _pedPreset: 1, _pedSolveMode: true, _pedShowGeno: false })).querySelector('#punnett-pedigree-chart');
    expect(svg.querySelectorAll('[data-pn-ped-geno]').length).toBe(0);
    for (const m of presets()[1].members) expect([...svg.querySelectorAll('text')].some((t) => t.textContent === m.genotype)).toBe(false);
  });
});

describe('Allele Discovery bar', () => {
  it('all picture text is 13 units or more (12 px on a phone) and the bar is labeled with its values (fails on the old 8.5-unit text)', () => {
    const svg = dom(render({ subtool: 'freqDyn', freqDyn: { p: 50, selection: 20, mutation: 0, log: [] } })).querySelector('[data-punnett-activity="freqDyn"] svg');
    const sizes = [...svg.querySelectorAll('text')].map(fontOf);
    expect(sizes.length).toBeGreaterThan(4);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(13);
    // p = 0.5, s = 0.2: p' = 0.5*0.8 / (0.5*0.8 + 0.5) = 0.4444
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Hardy-Weinberg genotype proportions: AA 25 percent, Aa 50 percent, aa 25 percent. Allele A is 50 percent now and 44.4 percent in the next generation.');
  });

  it('segment widths follow p^2, 2pq, q^2 and the markers sit at p and next p', () => {
    for (const p of [0.01, 0.2, 0.5, 0.77, 0.99]) {
      const g = P.punHwGeometry(p, p);
      const W = P.PUN_HW.w;
      expect(g.segs.reduce((s, x) => s + x.w, 0), 'p=' + p).toBe(W);
      const want = [p * p, 2 * p * (1 - p), (1 - p) * (1 - p)];
      g.segs.forEach((s, i) => { expect(s.w).toBeGreaterThanOrEqual(2); expect(Math.abs(s.w - want[i] * W), 'p=' + p + ' ' + s.id).toBeLessThanOrEqual(3); });
      expect(g.segs[1].x).toBe(g.segs[0].x + g.segs[0].w);
    }
    const g = P.punHwGeometry(0.5, 0.4444);
    expect(g.nowX).toBe(16 + 154);
    expect(g.nextX).toBeCloseTo(16 + 0.4444 * 308, 1);
    expect(P.punHwGeometry('x', NaN).segs.map((s) => s.pct)).toEqual([0, 0, 100]);
  });

  it('shows Aa and aa by pattern as well as color, and the next generation by a different shape', () => {
    const svg = dom(render({ subtool: 'freqDyn' })).querySelector('[data-pn-fig="hw-bar"]');
    expect(svg.querySelector('[data-pn-hw-seg="AA"]').getAttribute('fill')).toMatch(/^#/);
    expect(svg.querySelector('[data-pn-hw-seg="Aa"]').getAttribute('fill')).toBe('url(#pun-hw-stripes)');
    expect(svg.querySelector('[data-pn-hw-seg="aa"]').getAttribute('fill')).toBe('url(#pun-hw-dots)');
    expect(svg.querySelector('[data-pn-hw-now]').tagName.toLowerCase()).toBe('circle');
    expect(svg.querySelector('[data-pn-hw-next]').tagName.toLowerCase()).toBe('polygon');
  });
});

describe('population sliders look like sliders', () => {
  it('uses the drawn track + thumb class, keeps 44 px, and fills the track to the value (fails on the old slab)', () => {
    const doc = dom(render({ subtool: 'population', popFreqA: 0.5, popSize: 505, popGens: 100 }));
    const freq = doc.querySelector('#punnett-pop-frequency');
    expect(freq.getAttribute('class')).toBe('pun-range');
    expect(freq.getAttribute('style')).toContain('--pun-fill:50%');
    expect(doc.querySelector('#punnett-pop-size').getAttribute('style')).toContain('--pun-fill:50%');
    expect(doc.querySelector('#punnett-pop-generations').getAttribute('style')).toContain('--pun-fill:100%');
    expect(src).toContain('input.pun-range::-webkit-slider-thumb');
    expect(src).toContain('input.pun-range::-moz-range-thumb');
    expect(src).toContain('[data-punnett-activity] input[type="range"] { min-height:44px; height:44px;');
    expect(src).not.toContain('appearance-none cursor-pointer');
  });
});

describe('quiz pictures: only after the answer, only when the question names a cross', () => {
  const banks = () => window.__punnettPure;
  const all = () => [...['easy', 'medium', 'hard'].flatMap((k) => banks().CHALLENGE_QS[k].map((q, i) => ({ q, bank: k, i }))), ...banks().BATTLE_QS.map((q, i) => ({ q, bank: 'battle', i }))];

  it('every cross the data names is the one in the question text, and the picture supports the keyed answer', () => {
    const withCross = all().filter((x) => x.q.cross);
    expect(withCross.length).toBe(5);
    for (const { q } of withCross) {
      const c = P.punQuizCross(q);
      expect(c, q.q).toBeTruthy();
      expect(q.q).toContain(c.p1.join('') + ' × ' + c.p2.join(''));
      const m = P.punQuizCrossModel(c), key = q.a[q.correct];
      const pheno = (id) => (m.phenoCounts.find((r) => r.id === id) || { n: 0 }).n;
      const geno = (id) => (m.genoCounts.find((r) => r.id === id) || { n: 0 }).n;
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      const ratio = (a, b) => (a / gcd(a, b)) + ':' + (b / gcd(a, b));
      if (q.q.includes('phenotype ratio of Bb')) expect(ratio(pheno('Dominant'), pheno('Recessive'))).toBe(key);       // 3:1
      else if (q.q.startsWith('Bb × bb')) expect(ratio(pheno('Dominant'), pheno('Recessive'))).toBe(key);        // 2:2 = 1:1
      else if (q.q.includes('have CF')) expect(pheno('Has CF') / 4 * 100 + '%').toBe(key);                               // 25%
      else if (q.q.includes('probability of Bb')) expect(geno('Bb') / 4 * 100 + '%').toBe(key);                          // 50%
      else if (q.q.includes('dihybrid')) expect([m.counts.DomDom, m.counts.DomRec, m.counts.RecDom, m.counts.RecRec].join(':')).toBe(key);
      else throw new Error('unchecked cross question: ' + q.q);
    }
  });

  it('rejects hostile or partial cross data', () => {
    for (const bad of [null, {}, { cross: 'Bb' }, { cross: { mode: 'complete', p1: ['B'], p2: ['B', 'b'] } }, { cross: { mode: 'weird', p1: ['B', 'b'], p2: ['B', 'b'] } }, { cross: { mode: 'complete', p1: ['B', 1], p2: ['B', 'b'] } }, { cross: { di: true, p1: ['A', 'a'], p2: ['A', 'a', 'B', 'b'] } }]) {
      expect(P.punQuizCross(bad)).toBeNull();
    }
  });

  it('Challenge: no picture before the answer; the Bb x Bb square after it; none for a question without a cross', () => {
    const easy = banks().CHALLENGE_QS.easy;
    const idx = easy.findIndex((q) => q.q.includes('phenotype ratio of Bb'));
    const base = { subtool: 'challenge', _chalDiff: 'easy', _chalIdx: idx, _chalScore: 0, _chalStreak: 0 };
    expect(dom(render({ ...base, _chalFeedback: null })).querySelector('[data-pn-fig="quiz-figure"]')).toBeNull();
    const after = dom(render({ ...base, _chalFeedback: '✅ Correct!', _selectedOption: easy[idx].correct }));
    const fig = after.querySelector('[data-pn-fig="quiz-figure"]');
    expect(fig).toBeTruthy();
    expect([...fig.querySelectorAll('[data-pn-cell]')].map((c) => c.getAttribute('data-pn-geno') + ':' + c.getAttribute('data-pn-class'))).toEqual(['BB:Dominant', 'Bb:Dominant', 'Bb:Dominant', 'bb:Recessive']);
    expect(fig.querySelector('[data-pn-quiz-summary]').textContent).toBe('Squares: BB 1, Bb 2, bb 1 (out of 4). Looks: Dominant 3 of 4, Recessive 1 of 4.');
    // Continue still follows the feedback, after the picture
    const cont = after.querySelector('[data-punnett-challenge-continue]');
    expect(fig.compareDocumentPosition(cont) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const plain = easy.findIndex((q) => !q.cross);
    expect(dom(render({ ...base, _chalIdx: plain, _chalFeedback: '✅ Correct!', _selectedOption: easy[plain].correct })).querySelector('[data-pn-fig="quiz-figure"]')).toBeNull();
  });

  it('Challenge hard: the dihybrid picture shows the four gametes and 16 squares after the answer', () => {
    const hard = banks().CHALLENGE_QS.hard;
    const idx = hard.findIndex((q) => q.q.includes('dihybrid'));
    const base = { subtool: 'challenge', _chalDiff: 'hard', _chalIdx: idx };
    expect(dom(render(base)).querySelector('[data-pn-fig="quiz-figure"]')).toBeNull();
    const fig = dom(render({ ...base, _chalFeedback: '❌ Incorrect. Answer: 9:3:3:1', _selectedOption: (hard[idx].correct + 1) % 4 })).querySelector('[data-pn-fig="quiz-figure"]');
    expect(fig.querySelectorAll('[data-pn-di-cell]').length).toBe(16);
    const classes = [...fig.querySelectorAll('[data-pn-di-cell]')].map((c) => c.getAttribute('data-pn-class'));
    expect(['DomDom', 'DomRec', 'RecDom', 'RecRec'].map((k) => classes.filter((c) => c === k).length)).toEqual([9, 3, 3, 1]);
    expect(fig.querySelector('[data-pn-fig="di-gametes"]')).toBeTruthy();
  });

  it('Gene Defense: the Bb x Bb picture appears only after the answer', () => {
    const qs = banks().BATTLE_QS;
    const idx = qs.findIndex((q) => q.cross);
    const base = { subtool: 'battle', _battleActive: true, _battleRound: idx, _battleHP: 100, _battleEnemyHP: 100, _battleScore: 0 };
    expect(dom(render({ ...base, _battleFeedback: null })).querySelector('[data-pn-fig="quiz-figure"]')).toBeNull();
    const fig = dom(render({ ...base, _battleFeedback: '✅ Hit!', _selectedOption: qs[idx].correct })).querySelector('[data-pn-fig="quiz-figure"]');
    expect(fig.querySelector('[data-pn-quiz-summary]').textContent).toContain('Bb 2');
    expect(dom(render({ ...base, _battleRound: 0, _battleFeedback: '✅ Hit!', _selectedOption: qs[0].correct })).querySelector('[data-pn-fig="quiz-figure"]')).toBeNull();
  });

  it('the Cross screen keeps its replay button and steps', () => {
    const stage = dom(render({})).querySelector('[data-pn-fig="cross-stage"]');
    expect(stage.querySelector('button')).toBeTruthy();
    expect(stage.querySelectorAll('ol li').length).toBe(3);
  });
});

describe('trait cards: the simplified one-gene model, only where the card supports one', () => {
  it('draws rows from the card labels and the shared rule, and nothing for polygenic or codominant cards', () => {
    const cat = P.TRAIT_CATALOG;
    for (const t of cat) {
      const rows = P.punTraitModel(t);
      if (t.mode === 'polygenic' || t.mode === 'codominant') { expect(rows, t.name).toBeNull(); continue; }
      expect(rows, t.name).toBeTruthy();
      for (const r of rows) {
        const base = r.label.replace(/ \(carrier\)$/, '');
        expect([t.dom, t.rec, 'Intermediate'], t.name + ' ' + r.geno).toContain(base);
      }
      if (t.mode === 'x_linked') {
        expect(rows.map((r) => r.geno + ':' + r.cls + (r.carrier ? '*' : ''))).toEqual(['XAXA:Dominant', 'XAXa:Dominant*', 'XaXa:Recessive', 'XAY:Dominant', 'XaY:Recessive']);
      } else if (t.mode === 'incomplete') {
        expect(rows.map((r) => r.label)).toEqual([t.dom, 'Intermediate', t.rec]);
      } else {
        expect(rows.map((r) => r.label)).toEqual([t.dom, t.dom, t.rec]);
      }
    }
  });

  it('adds no numbers of its own and appears only when the card is open', () => {
    const cat = P.TRAIT_CATALOG;
    const cf = cat.findIndex((t) => t.name === 'Cystic Fibrosis');
    expect(dom(render({ subtool: 'traits', _traitSelected: -1 })).querySelector('[data-pn-fig="trait-model"]')).toBeNull();
    for (let i = 0; i < cat.length; i++) {
      const fig = dom(render({ subtool: 'traits', _traitSelected: i })).querySelector('[data-pn-fig="trait-model"]');
      if (!P.punTraitModel(cat[i])) { expect(fig, cat[i].name).toBeNull(); continue; }
      // Remove the card's own labels; whatever is left must hold no number (no new frequencies or facts).
      const rest = fig.textContent.split(cat[i].dom).join(' ').split(cat[i].rec).join(' ');
      expect(rest, cat[i].name).not.toMatch(/\d/);
    }
    const fig = dom(render({ subtool: 'traits', _traitSelected: cf })).querySelector('[data-pn-fig="trait-model"]');
    expect(fig.querySelector('svg').getAttribute('aria-label')).toBe('AA: Normal/Carrier. Aa: Normal/Carrier. aa: Affected.');
  });
});
