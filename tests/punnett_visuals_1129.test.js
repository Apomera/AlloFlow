// @vitest-environment jsdom
import fs from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

// Punnett Square Lab pictures (2026-11-29): the cross stage, the chance garden, dihybrid
// pictures, the sorted population sample, the translation stepper and three pedigree fixes.
// Each picture is checked against a value derived here by hand, not copied from the tool.
// Fail-first: PUNNETT_VISUALS_SRC=<path to the pre-pass file> runs this file against the old tool.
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
const stageCells = (html) => [...dom(html).querySelectorAll('[data-pn-fig="cross-stage"] [data-pn-cell]')]
  .map((g) => ({ geno: g.getAttribute('data-pn-geno'), cls: g.getAttribute('data-pn-class'), who: g.getAttribute('data-pn-who') }));
// A stand-in for React.createElement that keeps the tree readable.
const fakeH = (tag, props, ...kids) => ({ tag, props: props || {}, kids: kids.flat(Infinity).filter(Boolean) });
const flat = (node) => [node, ...node.kids.filter((k) => k && k.tag).flatMap(flat)];

describe('offspring by chance: the draw', () => {
  it('is repeatable, stays inside the square and keeps earlier offspring when more are grown', () => {
    const a = P.punDrawCells(12345, 20, 4);
    expect(a).toHaveLength(20);
    expect(P.punDrawCells(12345, 20, 4)).toEqual(a);
    expect(P.punDrawCells(12345, 120, 4).slice(0, 20)).toEqual(a);
    expect(P.punDrawCells(54321, 20, 4)).not.toEqual(a);
    for (const cells of [4, 16]) for (const i of P.punDrawCells(7, 400, cells)) expect(Number.isInteger(i) && i >= 0 && i < cells).toBe(true);
  });

  it('caps the run and survives bad input', () => {
    expect(P.punDrawCells(1, 1e9, 4)).toHaveLength(P.PUN_SIM_MAX);
    expect(P.punDrawCells('x', -5, 4)).toEqual([]);
    expect(P.punDrawCells(NaN, 3, 0)).toEqual([0, 0, 0]);
  });

  it('tallies every offspring once and reports the chance the square gives', () => {
    const classes = ['Tall', 'Tall', 'Tall', 'Short'];            // Tt x Tt, worked by hand
    const draws = P.punDrawCells(99, 40, 4);
    const rows = P.punSimRows(classes, ['Tall', 'Short'], draws);
    expect(rows.map((r) => r.id)).toEqual(['Tall', 'Short']);
    expect(rows[0].seen + rows[1].seen).toBe(40);
    expect(rows[1].seen).toBe(draws.filter((i) => i === 3).length);
    expect(rows.map((r) => r.chance)).toEqual([0.75, 0.25]);
    expect(rows.map((r) => r.expected)).toEqual([30, 10]);
    expect(P.punSimTarget(rows).id).toBe('Short');
  });

  it('lands near 3:1 over a long run but not on it every time (a tendency, not a promise)', () => {
    const classes = ['D', 'D', 'D', 'R'];
    let exact = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const long = P.punSimRows(classes, ['D', 'R'], P.punDrawCells(seed, 400, 4));
      expect(Math.abs(long[0].seen / 400 - 0.75)).toBeLessThan(0.08);
      const short = P.punSimRows(classes, ['D', 'R'], P.punDrawCells(seed, 20, 4));
      if (short[0].seen === 15) exact++;
    }
    expect(exact).toBeGreaterThan(0);
    expect(exact).toBeLessThan(40);
  });

  it('normalizes saved state: wrong types, another cross, an unlocked run', () => {
    const key = 'complete|T,t|T,t';
    expect(P.punSimNormalize('abc', key, 20)).toEqual({ key, seed: 1, n: 0, prev: 0, guess: 10, locked: false });
    expect(P.punSimNormalize({ key, seed: 77, n: 1e9, prev: -4, guess: 99, locked: true }, key, 20)).toEqual({ key, seed: 77, n: 400, prev: 0, guess: 20, locked: true });
    expect(P.punSimNormalize({ key, seed: 'x', n: '40', prev: {}, guess: null, locked: true }, key, 20)).toEqual({ key, seed: 1, n: 0, prev: 0, guess: 10, locked: true });
    expect(P.punSimNormalize({ key: 'other', seed: 5, n: 60, prev: 40, guess: 3, locked: true }, key, 20).n).toBe(0);
    expect(P.punSimNormalize({ key, seed: 5, n: 60, prev: 40, guess: 3, locked: false }, key, 20)).toMatchObject({ n: 0, prev: 0, guess: 3, locked: false });
  });
});

describe('cross stage: the picture follows the model', () => {
  // Expected classes worked by hand for each cross, in square order (row 1 left, row 1 right, row 2 left, row 2 right).
  const cases = [
    ['complete Tt x Tt', { inheritMode: 'complete', parent1: ['T', 't'], parent2: ['T', 't'] }, ['TT', 'Tt', 'Tt', 'tt'], ['Dominant', 'Dominant', 'Dominant', 'Recessive']],
    ['test cross Bb x bb', { inheritMode: 'complete', parent1: ['B', 'b'], parent2: ['b', 'b'] }, ['Bb', 'Bb', 'bb', 'bb'], ['Dominant', 'Dominant', 'Recessive', 'Recessive']],
    ['incomplete Rr x Rr', { inheritMode: 'incomplete', parent1: ['R', 'r'], parent2: ['R', 'r'] }, ['RR', 'Rr', 'Rr', 'rr'], ['Dominant', 'Blended', 'Blended', 'Recessive']],
    ['ABO AB x Ai', { inheritMode: 'codominant', parent1: ['A', 'B'], parent2: ['A', 'i'] }, ['AA', 'Ai', 'AB', 'Bi'], ['Dominant', 'Dominant', 'Codominant', 'Recessive']],
    ['ABO ii x ii', { inheritMode: 'codominant', parent1: ['i', 'i'], parent2: ['i', 'i'] }, ['ii', 'ii', 'ii', 'ii'], ['Null', 'Null', 'Null', 'Null']],
    ['roan Rr x Rr', { inheritMode: 'codominant', parent1: ['R', 'r'], parent2: ['R', 'r'] }, ['RR', 'Rr', 'Rr', 'rr'], ['Dominant', 'Codominant', 'Codominant', 'Recessive']]
  ];
  it.each(cases)('%s', (_name, state, genos, classes) => {
    const cells = stageCells(render(state));
    expect(cells.map((c) => c.geno)).toEqual(genos);
    expect(cells.map((c) => c.cls)).toEqual(classes);
  });

  it('X-linked carrier mother x unaffected father: one affected son, one carrier daughter', () => {
    const html = render({ inheritMode: 'sexLinked', parent1: ['C', 'c'], parent2: ['C', 'Y'] });
    expect(stageCells(html)).toEqual([
      { geno: 'XCXC', cls: 'Dominant', who: 'F' },
      { geno: 'XCY', cls: 'Dominant', who: 'M' },
      { geno: 'XcXC', cls: 'Dominant', who: 'F-carrier' },
      { geno: 'XcY', cls: 'Recessive', who: 'M' }
    ]);
    expect(html).toContain('1/2 sons affected');     // the tool's own sentence agrees with the picture
  });

  it('says in words what the picture shows and matches the table of the same square', () => {
    const html = render({ inheritMode: 'complete', parent1: ['T', 't'], parent2: ['T', 't'], _activePreset: { label: 'Peas', p1: ['T', 't'], p2: ['T', 't'], trait: 'Tall vs Short', domLabel: 'Tall', recLabel: 'Short' } });
    const doc = dom(html);
    const label = doc.querySelector('[data-pn-fig="cross-stage"] svg[role="img"]').getAttribute('aria-label');
    expect(label).toContain('Parent 1 Tt, Tall, makes gametes T and t.');
    expect(label).toContain('T with T gives TT: Tall');
    expect(label).toContain('t with t gives tt: Short');
    const tableGenos = [...doc.querySelectorAll('td.punnett-cell')].slice(0, 4).map((td) => td.querySelector('span').textContent);
    expect(stageCells(html).map((c) => c.geno)).toEqual(tableGenos);
  });

  it('draws the first screen settled (no entry animation) and keeps picture text at 12.5 units or more', () => {
    const doc = dom(render({}));
    const stage = doc.querySelector('[data-pn-fig="cross-stage"]');
    expect(stage.querySelector('.pun-stage-anim')).toBeNull();
    const sizes = [...stage.querySelectorAll('svg text')].map((t) => Number(t.getAttribute('font-size')));
    expect(sizes.length).toBeGreaterThan(12);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12.5);   // 360-unit picture at 340 px wide
    expect(src).toContain('@media (prefers-reduced-motion: reduce) { [data-punnett-root] .pun-stage-anim,[data-punnett-root] .pun-pop-anim { animation:none !important; } }');
  });

  it('puts each gamete on its own row or column and keeps every square inside the frame', () => {
    const g = P.punStageGeometry();
    g.cells.forEach((cell) => {
      expect(cell.cx).toBe(g.p2Gametes[cell.c].x);
      expect(cell.cy).toBe(g.p1Gametes[cell.r].y);
      expect(cell.x).toBeGreaterThanOrEqual(0); expect(cell.x + cell.w).toBeLessThanOrEqual(360);
      expect(cell.y + cell.h).toBeLessThanOrEqual(316);
      expect(cell.cx).toBeCloseTo(cell.x + cell.w / 2, 5);
    });
    expect(g.cells[0].x + g.cells[0].w).toBeLessThanOrEqual(g.cells[1].x);
    expect(g.cells[0].y + g.cells[0].h).toBeLessThanOrEqual(g.cells[2].y);
  });
});

describe('offspring pictures', () => {
  it('picks the picture from the cross and never throws on a bad saved preset', () => {
    expect(P.punTraitKind('sexLinked', null, false)).toBe('sex');
    expect(P.punTraitKind('codominant', null, true)).toBe('blood');
    expect(P.punTraitKind('complete', { domLabel: 'Tall', recLabel: 'Short', trait: 'Tall vs Short' }, false)).toBe('plant');
    expect(P.punTraitKind('incomplete', { domLabel: 'Red', recLabel: 'White', trait: 'Flower color' }, false)).toBe('flower');
    for (const bad of ['abc', 42, null, undefined, [], { domLabel: 7 }]) expect(P.punTraitKind('complete', bad, false)).toBe('token');
    expect(P.punTraitLook('incomplete', { domLabel: 'Black', recLabel: 'White', blendLabel: 'Blue', trait: 'Feather color' }, false)).toMatchObject({ kind: 'token', named: true, c1: '#1f2937', c2: '#ffffff' });
    expect(P.punTraitLook('complete', { domLabel: 'Dominant', recLabel: 'Recessive' }, false).named).toBe(false);
  });

  it('pea plants: the dominant class is drawn taller than the recessive class', () => {
    const top = (cls) => flat(P.punGlyph(fakeH, 'k', { kind: 'plant', cls }, 50, 50, 10, false)).find((n) => n.props.key === 's').props.y2;
    expect(top('Dominant')).toBeLessThan(top('Recessive'));   // smaller y = higher on the page
  });

  it('blood cells: A markers and B markers follow the class (AB shows both, O shows none)', () => {
    const marks = (cls) => {
      const nodes = flat(P.punGlyph(fakeH, 'k', { kind: 'blood', cls }, 50, 50, 10, false));
      return [nodes.filter((n) => n.tag === 'polygon').length, nodes.filter((n) => n.tag === 'rect').length];
    };
    expect(marks('Dominant')).toEqual([3, 0]);
    expect(marks('Recessive')).toEqual([0, 3]);
    expect(marks('Codominant')).toEqual([3, 3]);
    expect(marks('Null')).toEqual([0, 0]);
  });

  it('X-linked symbols: square or circle by sex, filled when affected, half filled for a carrier', () => {
    const draw = (look) => flat(P.punGlyph(fakeH, 'k', Object.assign({ kind: 'sex' }, look), 50, 50, 10, false));
    const son = draw({ sex: 'M', cls: 'Recessive' });
    expect(son.some((n) => n.tag === 'circle')).toBe(false);
    expect(son.find((n) => n.props.key === 'b').props.fill).toBe('#6d28d9');
    const daughter = draw({ sex: 'F', cls: 'Dominant' });
    expect(daughter.some((n) => n.tag === 'rect')).toBe(false);
    expect(daughter.find((n) => n.props.key === 'b').props.fill).toBe('#ffffff');
    expect(daughter.some((n) => n.props.key === 'h')).toBe(false);
    expect(draw({ sex: 'F', cls: 'Dominant', carrier: true }).some((n) => n.props.key === 'h')).toBe(true);
  });

  it('two-trait pictures: shape carries gene 1 and fill carries gene 2', () => {
    const one = (t1dom, t2dom) => flat(P.punGlyph(fakeH, 'k', { kind: 'duo', t1dom, t2dom }, 9, 9, 7, false))[1];
    expect(one(true, true).tag).toBe('circle'); expect(one(false, true).tag).toBe('polygon');
    expect(one(true, true).props.fill).toBe('#6d28d9'); expect(one(true, false).props.fill).toBe('#ffffff');
    expect(one(false, false).props.fill).toBe('#ffffff');
  });
});

describe('chance garden on the page', () => {
  it('shows no offspring and no tally before the guess is locked', () => {
    const doc = dom(render({}));
    const panel = doc.querySelector('[data-pn-fig="sim-cross"]');
    expect(panel).not.toBeNull();
    expect(panel.querySelector('[data-pn-sim-row]')).toBeNull();
    expect(panel.textContent).toContain('Guess first: out of 20 offspring, how many will be Recessive?');
  });

  it('after the lock the rows, the bars and the words all report the same counts', () => {
    const key = 'complete|T,t|T,t';
    const state = { inheritMode: 'complete', parent1: ['T', 't'], parent2: ['T', 't'], _simCross: { key, seed: 4242, n: 60, prev: 40, guess: 4, locked: true } };
    const draws = P.punDrawCells(4242, 60, 4);
    const short = draws.filter((i) => i === 3).length;              // only the tt square is recessive
    const doc = dom(render(state));
    const rows = [...doc.querySelectorAll('[data-pn-fig="sim-cross"] [data-pn-sim-row]')];
    expect(rows.map((r) => r.getAttribute('data-pn-sim-row'))).toEqual(['Dominant', 'Recessive']);
    expect(rows[1].textContent).toContain('Grown: ' + short + ' of 60');
    expect(rows[0].textContent).toContain('Grown: ' + (60 - short) + ' of 60');
    expect(rows[1].textContent).toContain('Square says 25%, about 15.');
    expect(rows[1].querySelectorAll('svg > g')).toHaveLength(short);          // one picture per offspring
    expect(rows[0].querySelectorAll('svg > g')).toHaveLength(60 - short);
    expect(rows[1].querySelector('[data-pn-sim-bar]').getAttribute('style')).toContain('width:' + Math.round(short / 60 * 10000) / 100 + '%');
    expect(rows[1].querySelector('[data-pn-sim-mark]').getAttribute('style')).toContain('calc(25% - 2px)');
    const first20 = draws.slice(0, 20).filter((i) => i === 3).length;
    expect(doc.querySelector('[data-pn-fig="sim-cross"]').textContent).toContain('Your guess for Recessive: 4 of 20. The first 20 grew ' + first20 + '.');
  });

  it('drops a run that was saved for a different cross, and does not crash on hostile state', () => {
    const stale = { inheritMode: 'complete', parent1: ['T', 't'], parent2: ['t', 't'], _simCross: { key: 'complete|T,t|T,t', seed: 4242, n: 60, prev: 40, guess: 4, locked: true } };
    expect(dom(render(stale)).querySelector('[data-pn-sim-row]')).toBeNull();
    for (const bad of ['abc', 7, [], { key: null, n: 'many', locked: 'yes' }]) expect(() => render({ _simCross: bad, _simDi: bad, _isDihybrid: true })).not.toThrow();
  });
});

describe('dihybrid pictures', () => {
  it('groups 9, 3, 3 and 1 offspring pictures, the same counts as the /16 numbers', () => {
    const doc = dom(render({ _isDihybrid: true }));
    const groups = [...doc.querySelectorAll('[data-pn-di-group]')];
    expect(groups.map((g) => g.getAttribute('data-pn-di-group'))).toEqual(['DomDom', 'DomRec', 'RecDom', 'RecRec']);
    expect(groups.map((g) => g.querySelectorAll(':scope > g').length)).toEqual([9, 3, 3, 1]);
    groups.forEach((g) => expect(g.parentElement.textContent).toContain(g.querySelectorAll(':scope > g').length + '/16'));
    expect(groups[0].querySelector('circle')).not.toBeNull(); expect(groups[2].querySelector('polygon')).not.toBeNull();
  });

  it('shows four gametes per parent, one allele of each gene (AaBb -> AB, Ab, aB, ab)', () => {
    const doc = dom(render({ _isDihybrid: true }));
    const label = doc.querySelector('[data-pn-fig="di-gametes"] svg').getAttribute('aria-label');
    expect(label).toContain('Parent 1 AaBb makes four kinds of gametes: AB, Ab, aB, ab.');
    const test = dom(render({ _isDihybrid: true, _diP2G1: ['a', 'a'], _diP2G2: ['b', 'b'] }));
    expect(test.querySelector('[data-pn-fig="di-gametes"] svg').getAttribute('aria-label')).toContain('Parent 2 aabb makes four kinds of gametes: ab, ab, ab, ab.');
    expect([...test.querySelectorAll('[data-pn-di-group]')].map((g) => g.querySelectorAll(':scope > g').length)).toEqual([4, 4, 4, 4]);
  });
});

describe('population sample', () => {
  it('always draws exactly n whole individuals and stays within one individual of Hardy-Weinberg', () => {
    for (const n of [10, 37, 100]) for (let i = 0; i <= 100; i++) {
      const p = i / 100, k = P.punWaffleCounts(p, n);
      expect(k.AA + k.Aa + k.aa).toBe(n);
      expect(Math.abs(k.AA - p * p * n)).toBeLessThan(1);
      expect(Math.abs(k.Aa - 2 * p * (1 - p) * n)).toBeLessThan(1);
      expect(Math.abs(k.aa - (1 - p) * (1 - p) * n)).toBeLessThan(1);
      expect(k.alleleA).toBe(2 * k.AA + k.Aa);
    }
    expect(P.punWaffleCounts(0.8, 100)).toMatchObject({ AA: 64, Aa: 32, aa: 4, alleleA: 160, alleles: 200 });
    expect(P.punWaffleCounts('x', -3)).toMatchObject({ AA: 0, Aa: 0, aa: 0, n: 0 });
  });

  it('the picture, its caption and the percent cards agree at p = 0.80', () => {
    const html = render({ subtool: 'population', popFreqA: 0.8 });
    const doc = dom(html);
    expect(doc.querySelector('[data-pn-fig="pop-counts"]').textContent).toContain('Sorted sample: 64 AA, 32 Aa, 4 aa.');
    expect(doc.querySelector('[data-pn-fig="pop-counts"]').textContent).toContain('A alleles: 160 of 200 (80%).');
    const people = [...doc.querySelectorAll('[data-pn-fig="pop-waffle"] > g')];
    expect(people).toHaveLength(100);
    expect(people.filter((g) => g.querySelector('path')).length).toBe(32);        // split circle = Aa
    expect(html).toContain('64.0%'); expect(html).toContain('32.0%'); expect(html).toContain('4.0%');
  });
});

describe('translation stepper', () => {
  it('keeps the codon being read inside a six-codon window', () => {
    for (let count = 0; count <= 20; count++) for (let step = -2; step <= count + 2; step++) {
      const w = P.punTranslationWindow(count, step, 6);
      expect(w.start).toBeGreaterThanOrEqual(0); expect(w.end).toBeLessThanOrEqual(count);
      expect(w.end - w.start).toBe(Math.min(6, count));
      if (w.step > 0) { expect(w.step - 1).toBeGreaterThanOrEqual(w.start); expect(w.step - 1).toBeLessThan(w.end); }
    }
  });

  it('opens on the finished chain, the same amino acids the chain below lists', () => {
    const doc = dom(render({ subtool: 'dna2protein' }));          // default ATGCGTACCTGA
    const stage = doc.querySelector('[data-pn-fig="translation"]');
    expect(stage.querySelector('svg').getAttribute('aria-label')).toBe('DNA ATGCGTACCTGA. mRNA codons AUG CGU ACC UGA. Read so far: Met, Arg, Thr, Stop.');
    expect(stage.textContent).toContain('Codon 4 of 4: UGA → STOP. Stop: the chain is finished.');
    expect(dom(render({ subtool: 'dna2protein', _dnaSeq: 'AT' })).querySelector('[data-pn-fig="translation"]')).toBeNull();
  });
});

describe('pedigree fixes', () => {
  const start = indexOfOrThrow(src, 'var PEDIGREE_PRESETS =');
  const presets = new Function('return (' + src.slice(indexOfOrThrow(src, '=', { from: start }) + 1, src.lastIndexOf(';', indexOfOrThrow(src, '// ── Trait catalog', { from: start }))) + ')')();

  it('never draws a brother and sister as a couple', () => {
    for (const ped of presets) for (const couple of ped.couples) {
      const shared = ped.sibGroups.filter((g) => couple.every((id) => g.children.includes(id)));
      expect(shared, ped.label + ' couple ' + couple.join('+')).toEqual([]);
    }
  });

  it('keeps each inheritance story true after the fix', () => {
    const by = (ped, id) => ped.members.find((m) => m.id === id);
    const mt = presets.find((p) => p.id === 'mt'), yl = presets.find((p) => p.id === 'yl');
    for (const g of mt.sibGroups) {
      const mother = g.parents.map((id) => by(mt, id)).find((m) => m.sex === 'F');
      g.children.forEach((id) => expect(by(mt, id).affected, 'mt child ' + id).toBe(mother.affected));
    }
    for (const g of yl.sibGroups) {
      const father = g.parents.map((id) => by(yl, id)).find((m) => m.sex === 'M');
      g.children.forEach((id) => expect(by(yl, id).affected, 'yl child ' + id).toBe(by(yl, id).sex === 'M' && father.affected));
    }
  });

  it('Solve Mode does not name the pattern on the family tabs', () => {
    const html = render({ subtool: 'pedigree', _pedSolveMode: true, _pedPreset: 4, _pedShowGeno: false });
    expect(html).not.toContain('Mitochondrial Inheritance');
    expect(html).not.toContain('Codominant Protein Expression');
    expect(html).toContain('Family 5');
    expect(render({ subtool: 'pedigree', _pedPreset: 4 })).toContain('Mitochondrial Inheritance');   // study mode still names it
  });
});
