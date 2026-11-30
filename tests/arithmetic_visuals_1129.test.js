// Arithmetic Strategy Studio visuals pass (2026-11-29):
// 1. base-ten blocks, to scale, for the place-value walk (numbers below 1000), with a Blocks / Disks switch;
// 2. the area model writes each side length on its edge; the dot array leaves a gap after every 5;
// 3. division: "Take groups away in chunks" on a to-scale bar (partial quotients);
// 4. decimals: the decimal parts on hundredths grids;
// 5. Error Detective: after the diagnosis, the learner's answer and the right answer as lengths.
// Every picture is held to the model function that produces the numbers on screen.
// ARITH_VISUALS_FILE points the suite at an older copy to show that it fails there.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const FILE = process.env.ARITH_VISUALS_FILE || 'stem_lab/stem_tool_arithmetic.js';
const ID = 'arithmeticStudio';
let root = null;

beforeEach(() => { resetStemLab(); document.body.innerHTML = '<div id="root"></div>'; });
afterEach(async () => { if (root) await React.act(async () => root.unmount()); root = null; });

function pure() { loadTool(FILE, ID); return window.ArithmeticStrategyPure; }
async function mount(initial, overrides) {
  const tool = loadTool(FILE, ID);
  const view = { awards: [], announcements: [] };
  function App() {
    const [state, setState] = React.useState(initial);
    view.state = state;
    return tool.render(makeCtx(Object.assign({
      toolData: state, setToolData: setState,
      awardXP: (...args) => view.awards.push(args),
      announceToSR: (m) => view.announcements.push(m),
    }, overrides || {})));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => root.render(React.createElement(App)));
  view.d = () => view.state._arithmeticStudio || {};
  return view;
}
async function click(el) { expect(el, 'element to click').toBeTruthy(); await React.act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); }
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const findButton = (label) => $$('button').find((b) => b.textContent.trim() === label);
function exposed(el) {
  el = el || document.getElementById('root');
  const parts = [el.textContent];
  el.querySelectorAll('[aria-label]').forEach((n) => parts.push(n.getAttribute('aria-label')));
  return parts.join(' | ');
}
const showsNumber = (s, n) => new RegExp('(^|[^0-9.,])' + n + '(?![0-9]|[.,][0-9])').test(s);
const K2 = { gradeBand: 'k2', gradeLevel: '2nd Grade' };
const valueOf = (counts) => counts.reduce((sum, n, i) => sum + n * Math.pow(10, i), 0);

describe('base-ten block mat: geometry follows the step engine', () => {
  it('draws exactly the pieces placeValueStages counts, at every step of a wide sweep', () => {
    const P = pure();
    let stagesChecked = 0;
    for (let a = 0; a <= 999; a += 23) {
      for (let b = 0; b <= 999; b += 31) {
        for (const op of ['add', 'subtract']) {
          if (op === 'add' ? a + b > 999 : b > a) continue;
          const walk = P.placeValueStages(op, a, b);
          walk.stages.forEach((stage, step) => {
            const mat = P.blockMatFor(op, a, b, step);
            expect(mat, `${op} ${a} ${b} step ${step}`).toBeTruthy();
            for (let p = 0; p < walk.places; p++) expect(mat.pieces.filter((x) => x.place === p).length, `${op} ${a} ${b} step ${step} place ${p}`).toBe(stage.counts[p]);
            expect(mat.pieces.reduce((sum, x) => sum + Math.pow(10, x.place), 0)).toBe(valueOf(stage.counts));
            expect(mat.cols.map((c) => c.count)).toEqual(stage.counts.slice().reverse());
            stagesChecked++;
          });
        }
      }
    }
    expect(stagesChecked).toBeGreaterThan(2000);
  }, 60000);

  it('is to scale: a rod is ten units long and a flat is ten rods wide', () => {
    const P = pure();
    const mat = P.blockMatFor('add', 368, 457, 0);
    const unit = mat.pieces.find((x) => x.place === 0), rod = mat.pieces.find((x) => x.place === 1), flat = mat.pieces.find((x) => x.place === 2);
    expect([unit.w, unit.h]).toEqual([mat.unit, mat.unit]);
    expect([rod.w, rod.h]).toEqual([mat.unit, 10 * mat.unit]);
    expect([flat.w, flat.h]).toEqual([10 * mat.unit, 10 * mat.unit]);
  });

  it('keeps every piece inside the picture, and units and rods never overlap', () => {
    const P = pure();
    for (const [op, a, b] of [['add', 58, 27], ['add', 99, 99], ['add', 368, 457], ['subtract', 402, 186], ['subtract', 900, 899], ['add', 0, 0], ['subtract', 73, 28]]) {
      const walk = P.placeValueStages(op, a, b);
      walk.stages.forEach((_, step) => {
        const mat = P.blockMatFor(op, a, b, step);
        for (const x of mat.pieces.concat(mat.ghosts)) {
          expect(x.x).toBeGreaterThanOrEqual(0); expect(x.y).toBeGreaterThanOrEqual(0);
          expect(x.x + x.w).toBeLessThanOrEqual(mat.W + 0.01); expect(x.y + x.h).toBeLessThanOrEqual(mat.H + 0.01);
        }
        for (const place of [0, 1]) {
          const list = mat.pieces.filter((x) => x.place === place);
          for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
            const A = list[i], B = list[j];
            expect(A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h, `${op} ${a} ${b} overlap`).toBe(false);
          }
        }
      });
    }
  });

  it('marks exactly the pieces the next move uses, and the trade animation lands on the piece it makes', () => {
    const P = pure();
    for (const [op, a, b] of [['add', 58, 27], ['add', 368, 457], ['subtract', 402, 186], ['subtract', 102, 38]]) {
      const walk = P.placeValueStages(op, a, b);
      walk.stages.forEach((stage, step) => {
        const mat = P.blockMatFor(op, a, b, step);
        const next = walk.stages[step + 1];
        const want = !next ? 0 : next.kind === 'exchange' ? (op === 'add' ? 10 : 1) : next.kind === 'remove' ? next.removed : 0;
        expect(mat.pieces.filter((x) => x.marked).length, `${op} ${a} ${b} step ${step}`).toBe(want);
        if (stage.kind === 'exchange') {
          const arrived = mat.pieces.filter((x) => x.arrived);
          expect(arrived.length).toBe(op === 'add' ? 1 : 10);
          expect(mat.ghosts).toHaveLength(10); // ten smaller pieces are one larger piece
          for (const g of mat.ghosts) {
            const tx = g.x + g.dx, ty = g.y + g.dy;
            expect(arrived.some((r) => tx >= r.x - 0.01 && ty >= r.y - 0.01 && tx + g.w <= r.x + r.w + 0.01 && ty + g.h <= r.y + r.h + 0.01), 'ghost lands in its piece').toBe(true);
          }
        } else if (stage.kind === 'remove') expect(mat.ghosts).toHaveLength(stage.removed);
        else expect(mat.ghosts).toHaveLength(0);
      });
    }
  });

  it('has no block picture for four-place walks or bad input (the disks stay)', () => {
    const P = pure();
    expect(P.blockMatFor('add', 1249, 875, 0)).toBeNull();
    expect(P.blockMatFor('add', 999, 1, 0)).toBeNull();
    expect(P.blockMatFor('subtract', 5, 38, 0)).toBeNull();
    expect(P.blockMatFor('add', NaN, 2, 0)).toBeNull();
    expect(P.blockMatFor('add', -4, 2, 0)).toBeNull();
    // A step from an old save that is out of range is clamped, not trusted.
    expect(P.blockMatFor('add', 58, 27, 99).step).toBe(1);
    expect(P.blockMatFor('add', 58, 27, 'x').step).toBe(0);
  });
});

describe('Blocks / Disks switch in the place-value walk', () => {
  it('grade 5 starts on disks; Blocks swaps the picture and Disks brings every disk back', async () => {
    const view = await mount({ _arithmeticStudio: { tab: 'learn', operation: 'add', a: 58, b: 27 } });
    expect($('[data-model-view]').getAttribute('data-model-view')).toBe('disks');
    expect($('[data-block-mat]')).toBeNull();
    expect($$('[data-place]')).toHaveLength(2);
    await click($('[data-model-view-btn="blocks"]'));
    expect(view.d().modelView).toBe('blocks');
    expect($('[data-block-mat]')).toBeTruthy();
    expect($$('[data-place]')).toHaveLength(0);
    expect($('[data-regroup-arc]')).toBeNull();
    await click($('[data-model-view-btn="disks"]'));
    expect($('[data-block-mat]')).toBeNull();
    expect($$('[data-place="1"] [data-disk-marked]')).toHaveLength(10);
  });

  it('K-2 starts on blocks, and the drawn pieces match the walk before and after the trade', async () => {
    const P = pure();
    const walk = P.placeValueStages('add', 58, 27);
    const view = await mount({ _arithmeticStudio: { tab: 'learn', operation: 'add', a: 58, b: 27 } }, K2);
    expect($('[data-model-view]').getAttribute('data-model-view')).toBe('blocks');
    const counts = () => [10, 1].map((place) => $$(`[data-block="${Math.log10(place)}"]:not([data-block-ghost])`).length);
    expect(counts()).toEqual([walk.stages[0].counts[1], walk.stages[0].counts[0]]);
    expect($$('[data-block-marked="true"]')).toHaveLength(10);
    expect($$('[data-block-src="a"]:not([data-block-ghost])')).toHaveLength(5 + 8);
    expect($$('[data-block-src="b"]')).toHaveLength(2 + 7);
    expect($$('[data-block-ghost]')).toHaveLength(0);
    await click($('[data-walk-next]'));
    expect(view.d().exchangeStep).toBe(1);
    expect(counts()).toEqual([walk.stages[1].counts[1], walk.stages[1].counts[0]]);
    // The ten units that became the new rod are drawn once, as the moving pieces; the rod itself is marked "made by a trade".
    expect($$('[data-block-ghost]')).toHaveLength(10);
    expect($$('[data-block-src="new"]:not([data-block-ghost])')).toHaveLength(1);
    expect($('[data-block-legend]').textContent).toContain('made by a trade');
    // Watching the trade earns nothing and writes no progress: only the walk position is stored.
    expect(view.awards).toEqual([]);
    expect(Object.keys(view.d()).sort()).toEqual(['a', 'b', 'exchangeSignature', 'exchangeStep', 'operation', 'tab']);
  });

  it('a tap on a marked block makes the same move as the button', async () => {
    const view = await mount({ _arithmeticStudio: { tab: 'learn', operation: 'subtract', a: 73, b: 28, modelView: 'blocks' } });
    expect($('[data-walk-next]').textContent).toBe('Trade 1 ten for 10 ones');
    expect($$('[data-block-marked="true"]')).toHaveLength(1);
    await click($('[data-block-marked="true"]'));
    expect(view.d().exchangeStep).toBe(1);
    expect($$('[data-block="0"]:not([data-block-ghost])')).toHaveLength(13);
    // A block that is not marked does nothing.
    await click($('[data-block="1"]:not([data-block-marked])'));
    expect(view.d().exchangeStep).toBe(1);
  });

  it('the block picture never states the hidden total, in text or in its label', async () => {
    await mount({ _arithmeticStudio: { tab: 'learn', operation: 'add', a: 58, b: 27, modelView: 'blocks' } });
    await click($('[data-walk-next]'));
    const model = $('[data-place-value-model]');
    expect($('[data-model-total]').textContent).toBe('8 tens + 5 ones = ?');
    expect(showsNumber(exposed(model), 85)).toBe(false);
    expect(model.querySelector('[data-block-mat] svg').getAttribute('aria-label')).toBe('Base-ten blocks: 8 tens, 5 ones.');
    expect(model.textContent).not.toContain('disk');
  });

  it('numbers of 1000 or more keep the disks and offer no switch', async () => {
    await mount({ _arithmeticStudio: { tab: 'learn', operation: 'add', a: 1249, b: 875, modelView: 'blocks' } });
    expect($('[data-model-view]')).toBeNull();
    expect($('[data-block-mat]')).toBeNull();
    expect($$('[data-place]').length).toBe(4);
  });

  it('the Practice "See it with disks" hint gets the same switch and keeps its total hidden', async () => {
    await mount({ _arithmeticStudio: { tab: 'practice', operation: 'add', level: 1, practiceSource: 'set', practiceProblemId: 'a1', practiceIndex: 0, estimateLocked: true, estimateStatus: 'ok', estimateInput: '60', answerInput: '52', feedback: 'try', practiceTry: 2, practiceErrorKind: 'no_regroup', practiceDisksFor: 'a1', practiceDiskSig: 'add:27:35', practiceDiskStep: 1, modelView: 'blocks' } });
    const model = $('[data-place-value-model="practice"]');
    expect(model, 'practice walk').toBeTruthy();
    expect(model.querySelector('[data-block-mat="practice"]')).toBeTruthy();
    expect(model.querySelector('[data-model-total]').getAttribute('data-model-total')).toBe('?');
    expect(showsNumber(exposed(model), 62)).toBe(false);
  });
});

describe('area model: side lengths on the edges', () => {
  it('24 x 13 shows 20 and 4 down the side, 10 and 3 across the top, and stays in proportion', async () => {
    const P = pure();
    await mount({ _arithmeticStudio: { tab: 'learn', operation: 'multiply', a: 24, b: 13 } });
    const rows = $$('[data-area-side="row"]').map((n) => Number(n.textContent));
    const cols = $$('[data-area-side="col"]').map((n) => Number(n.textContent));
    expect(rows).toEqual(P.splitPlaceValue(24).filter((n) => n > 0));
    expect(cols).toEqual(P.splitPlaceValue(13).filter((n) => n > 0));
    const parts = $$('[data-partial-product]');
    expect(parts.map((p) => Number(p.getAttribute('data-partial-product')))).toEqual([200, 60, 40, 12]);
    expect(Number(parts[0].getAttribute('width')) / Number(parts[1].getAttribute('width'))).toBeCloseTo(10 / 3);
    expect(Number(parts[0].getAttribute('height')) / Number(parts[2].getAttribute('height'))).toBeCloseTo(20 / 4);
    // Every side label sits inside the 360 x 220 picture, and the product stays hidden.
    for (const n of $$('[data-area-side]')) { expect(Number(n.getAttribute('x'))).toBeGreaterThan(0); expect(Number(n.getAttribute('x'))).toBeLessThan(360); expect(Number(n.getAttribute('y'))).toBeGreaterThan(8); expect(Number(n.getAttribute('y'))).toBeLessThan(214); }
    expect(showsNumber(exposed(), 312)).toBe(false);
  });

  it('the not-to-scale schematic (308 x 24) still labels every side', async () => {
    await mount({ _arithmeticStudio: { tab: 'learn', operation: 'multiply', a: 308, b: 24 } });
    expect($('[data-area-to-scale]').getAttribute('data-area-to-scale')).toBe('false');
    expect($$('[data-area-side="row"]').map((n) => n.textContent)).toEqual(['300', '8']);
    expect($$('[data-area-side="col"]').map((n) => n.textContent)).toEqual(['20', '4']);
  });

  it('the dot array leaves a wider gap after every fifth row and column', async () => {
    await mount({ _arithmeticStudio: { tab: 'learn', operation: 'multiply', a: 6, b: 8 } });
    const dots = $$('[data-array-dot]');
    expect(dots).toHaveLength(48);
    // Column 5 of 8 gets a wider track; row 5 of 6 gets a margin below each of its 8 dots.
    const tracks = $('[data-array-model]').style.gridTemplateColumns.split(') ').map((s) => s.replace(/\)$/, '') + ')');
    expect(tracks).toHaveLength(8);
    expect(tracks.map((s, i) => (s === tracks[0] ? '' : i)).filter((x) => x !== '')).toEqual([4]);
    expect(dots.filter((d) => d.style.marginBottom === '8px')).toHaveLength(8);
    expect(document.getElementById('root').textContent).toContain('The wider gaps mark every 5.');
  });
});

describe('division: take groups away in chunks', () => {
  it('any run of chunks that fits ends at the quotient and remainder of calculate()', () => {
    const P = pure();
    let runs = 0;
    for (let a = 0; a <= 1500; a += 29) {
      for (let b = 1; b <= 34; b += 3) {
        const chunks = [];
        for (let guard = 0; guard < 400; guard++) {
          const tape = P.chunkTapeFor(a, b, chunks);
          const sum = tape.segments.reduce((s, x) => s + x.w, 0) + tape.leftW;
          if (a) expect(sum).toBeCloseTo(1, 9);
          expect(tape.groups * b + tape.left).toBe(a);
          if (tape.done) { const r = P.calculate('divide', a, b); expect([tape.groups, tape.left], `${a} / ${b}`).toEqual([r.answer, r.remainder]); break; }
          const fits = tape.options.filter((o) => o.fits);
          expect(fits.length, `${a} / ${b} not done, so a chunk fits`).toBeGreaterThan(0);
          chunks.push(fits[(a + b + guard) % fits.length].groups);
        }
        runs++;
      }
    }
    expect(runs).toBeGreaterThan(500);
  }, 60000);

  it('ignores chunks that do not fit or were never offered (old or hostile saves)', () => {
    const P = pure();
    const tape = P.chunkTapeFor(65, 6, [10, 99, 5, -1, 'x', 1, 1]);
    expect(tape.taken.map((c) => c.groups)).toEqual([10]);
    expect([tape.groups, tape.left, tape.done]).toEqual([10, 5, true]);
    expect(P.chunkTapeFor(65, 6, 'oops').taken).toEqual([]);
    expect(P.chunkTapeFor(65, 6, null).left).toBe(65);
  });

  it('65 / 6: the student takes the groups; the bar is to scale; the quotient and remainder stay hidden until the prediction', async () => {
    const view = await mount({ _arithmeticStudio: { tab: 'learn', operation: 'divide', a: 65, b: 6 } });
    await click($('[data-division-meaning="chunks"]'));
    expect(view.d().divisionMeaning).toBe('chunks');
    expect($('[data-chunk-tape]').getAttribute('data-chunk-done')).toBe('false');
    expect($$('[data-chunk-take]').map((b) => b.textContent)).toEqual(['Take 1 group (6)', 'Take 2 groups (12)', 'Take 5 groups (30)', 'Take 10 groups (60)']);
    await click($('[data-chunk-take="5"]'));
    expect(view.d().chunks).toEqual([5]);
    expect($('[data-chunk-status]').textContent).toBe('Left: 35. Take more groups of 6.');
    // 10 groups no longer fit in 35: the button stays, but does nothing.
    expect($('[data-chunk-take="10"]').getAttribute('aria-disabled')).toBe('true');
    await click($('[data-chunk-take="10"]'));
    expect(view.d().chunks).toEqual([5]);
    await click($('[data-chunk-take="5"]'));
    const shares = $$('[data-tape="arith-chunk"] [data-tape-seg]').map((n) => Number(n.getAttribute('data-tape-share')));
    expect(shares[0]).toBeCloseTo(30 / 65, 3); expect(shares[1]).toBeCloseTo(30 / 65, 3); expect(shares[2]).toBeCloseTo(5 / 65, 3);
    expect($('[data-chunk-tape]').getAttribute('data-chunk-done')).toBe('true');
    expect($('[data-chunk-status]').textContent).toBe('No more groups of 6 fit. Add up your groups, and work out what is left over.');
    expect($('[data-chunk-equation]').textContent).toBe('65 = ? × 6 + ?');
    expect($('[data-chunk-list]').textContent).toContain('Left: ?');
    expect(exposed($('[data-division-chunks]'))).not.toMatch(/Left: 5\b|left over: 5|with 5 left/);
    await click($('[data-chunk-undo]'));
    expect(view.d().chunks).toEqual([5]);
    expect(view.awards).toEqual([]);
    expect(Object.keys(view.d()).sort()).toEqual(['a', 'b', 'chunkSig', 'chunks', 'divisionMeaning', 'operation', 'tab']);
    expect(view.announcements.join(' ')).toContain('Took 5 groups of 6. 35 left.');
  });

  it('opens the numbers with the tool own gate ("Show the exact result")', async () => {
    await mount({ _arithmeticStudio: { tab: 'learn', operation: 'divide', a: 65, b: 6, divisionMeaning: 'chunks', chunkSig: '65:6', chunks: [10], learnRevealSig: 'divide:65:6' } });
    expect($('[data-chunk-equation]').textContent).toBe('65 = 10 × 6 + 5');
    expect($('[data-chunk-status]').textContent).toBe('No more groups of 6 fit: 10 groups, with 5 left over.');
  });

  it('chunks saved for other numbers are not replayed', async () => {
    await mount({ _arithmeticStudio: { tab: 'learn', operation: 'divide', a: 42, b: 6, divisionMeaning: 'chunks', chunkSig: '65:6', chunks: [10] } });
    expect($('[data-chunk-tape]').getAttribute('data-chunk-tape')).toBe('');
  });

  it('the two existing meanings are untouched; their dots sit in rows of five only once the result is open', async () => {
    const view = await mount({ _arithmeticStudio: { tab: 'learn', operation: 'divide', a: 17, b: 5 } });
    expect($('[data-division-groups]').getAttribute('data-division-groups')).toBe('3');
    expect($('[data-division-chunks]')).toBeNull();
    // Before the prediction the drawing is exactly as it was (a free wrap): this pass must not make it easier to read off.
    expect($$('[data-group-dots="wrap"]')).toHaveLength(3);
    expect($('[data-group-dots]').style.display).toBe('flex');
    await click(findButton('Show the exact result'));
    expect(view.d().learnRevealSig).toBe('divide:17:5');
    expect($$('[data-group-dots="fives"]')).toHaveLength(3);
    expect($('[data-group-dots]').style.gridTemplateColumns).toBe('repeat(5, 10px)');
    expect($('[data-group-dots]').children).toHaveLength(5);
    await click($('[data-division-meaning="sharing"]'));
    expect($('[data-division-groups]').getAttribute('data-division-groups')).toBe('5');
  });
});

describe('decimals: hundredths grids', () => {
  it('shades one cell per hundredth of the decimal part: full columns for tenths, single cells for hundredths', () => {
    const P = pure();
    for (const [x, whole, tenths, hundredths] of [[0.1, 0, 1, 0], [0.46, 0, 4, 6], [12.46, 12, 4, 6], [19.1, 19, 1, 0], [3, 3, 0, 0], [0.07, 0, 0, 7], [2.9, 2, 9, 0], [0.29, 0, 2, 9]]) {
      const g = P.hundredthsGridFor(x);
      expect([g.whole, g.tenths, g.hundredths], String(x)).toEqual([whole, tenths, hundredths]);
      expect(g.cells).toHaveLength(100);
      expect(g.cells.filter((c) => c.kind === 'tenth').length).toBe(tenths * 10);
      expect(g.cells.filter((c) => c.kind === 'hundredth').length).toBe(hundredths);
      expect(g.shaded).toBe(tenths * 10 + hundredths);
    }
    expect(P.hundredthsGridFor(-1)).toBeNull();
    expect(P.hundredthsGridFor('x')).toBeNull();
  });

  it('the Decimals start screen draws both numbers of the generated item, and no sum', async () => {
    const P = pure();
    for (let index = 0; index < 12; index++) {
      const item = P.genDecimalItem('addsub', 'g5', index);
      await mount({ _arithmeticStudio: { tab: 'decimals', decMode: 'addsub', decIndex: index } });
      expect($('[data-dec-item]').getAttribute('data-dec-item')).toBe(item.id);
      const grids = $$('[data-dec-grid]').map((n) => Number(n.getAttribute('data-dec-grid')));
      expect(grids, item.id).toEqual([Math.round(item.a * 100) % 100, Math.round(item.b * 100) % 100]);
      expect(showsNumber(exposed($('[data-dec-grids]')), P.fmtNum(item.answer))).toBe(false);
      await React.act(async () => root.unmount()); root = null; document.body.innerHTML = '<div id="root"></div>'; resetStemLab();
    }
  });
});

describe('Error Detective: the picture comes after the diagnosis', () => {
  it('uses the numbers each classic prompt states, and the right answer from the calculator', () => {
    const P = pure();
    for (let i = 0; i < 4; i++) {
      const c = P.classicErrorCase(i);
      const pic = P.errorPictureFor(c);
      expect(pic, c.id).toBeTruthy();
      expect(c.prompt).toContain(String(pic.a)); expect(c.prompt).toContain(String(pic.b));
      if (pic.kind === 'size') {
        expect(c.prompt).toContain(String(pic.learner));
        expect(pic.right).toBe(P.calcExact(pic.op, pic.a, pic.b).answer);
        expect(Math.max(pic.learnerShare, pic.rightShare)).toBe(1);
        expect(pic.learnerShare / pic.rightShare).toBeCloseTo(pic.learner / pic.right, 9);
      } else {
        const r = P.calculate('divide', pic.a, pic.b);
        expect([pic.right.q, pic.right.r]).toEqual([r.answer, r.remainder]);
        expect(pic.learner.used + pic.learner.r + pic.learner.missing).toBe(pic.a);
        expect(pic.right.used + pic.right.r).toBe(pic.a);
      }
    }
  });

  it('every generated case in every band gets a picture that adds up', () => {
    const P = pure();
    const kinds = new Set();
    for (const band of P.bands) {
      for (let i = 4; i < 80; i++) {
        const c = P.genErrorCase(band, i);
        const pic = P.errorPictureFor(c);
        expect(pic, c.id).toBeTruthy();
        kinds.add(c.kind);
        if (pic.kind === 'size') { expect(pic.learner).toBe(c.wrong); expect(pic.right).toBe(c.correct); expect(pic.learner).not.toBe(pic.right); }
        else { expect(pic.learner.used + pic.learner.r + pic.learner.missing).toBe(c.a); expect(pic.right.q * c.b + pic.right.r).toBe(c.a); expect(pic.learner.extraGroup || pic.learner.missing > 0).toBe(true); }
      }
    }
    expect([...kinds].sort()).toEqual(['decimal_align', 'misaligned', 'missing_partial', 'missing_zero', 'no_decrement', 'no_regroup', 'remainder_big', 'smaller_from_larger']);
  });

  it('58 + 27 = 715: no picture before the choice or after a wrong one; two bars to scale after the right one', async () => {
    const view = await mount({ _arithmeticStudio: { tab: 'errors', errorIndex: 0 } });
    expect($('[data-error-picture]')).toBeNull();
    expect(showsNumber(exposed(), 85)).toBe(false);
    await click($('[data-error-choice="place"]'));
    expect($('[data-error-picture]')).toBeNull();
    await click($('[data-error-choice="regroup"]'));
    const pic = $('[data-error-picture]');
    expect(pic.getAttribute('data-error-picture')).toBe('size');
    expect(pic.textContent).toContain('The learner’s answer: 715');
    expect(pic.textContent).toContain('The right answer: 85');
    expect(pic.textContent).toContain('The learner’s answer is 630 too large.');
    const shares = [...pic.querySelectorAll('[data-tape-share]')].map((n) => Number(n.getAttribute('data-tape-share')));
    expect(shares[0]).toBe(1); expect(shares[1]).toBeCloseTo(85 / 715, 3);
    expect(view.awards.length).toBeLessThanOrEqual(1); // the diagnosis itself may earn points; the picture adds none
  });

  it('65 / 6 = 10 exactly: the bar shows the 5 that the learner did not use', async () => {
    await mount({ _arithmeticStudio: { tab: 'errors', errorIndex: 3 } });
    await click($('[data-error-choice="remainder"]'));
    const pic = $('[data-error-picture]');
    expect(pic.getAttribute('data-error-picture')).toBe('back');
    expect(pic.textContent).toContain('10 groups of 6 make 60. That leaves 5 of the 65 not used.');
    expect(pic.textContent).toContain('The right answer: 10 groups of 6 make 60, with 5 left over.');
    expect([...pic.querySelectorAll('[data-tape-seg]')].map((n) => n.getAttribute('data-tape-seg'))).toEqual(['a', 'open', 'a', 'b']);
  });
});

describe('open number line: to scale when the labels fit, and it says which', () => {
  it('make a ten (38 + 5): the +2 arc and the +3 arc are 2 : 3', async () => {
    const P = pure();
    const fit = P.mentalFit('makeTen', 'add', 38, 5);
    const lay = P.numberLineLayout(fit.line);
    expect(lay.toScale).toBe(true);
    expect(lay.vals).toEqual([38, 40, 43]);
    expect((lay.xs[1] - lay.xs[0]) / (lay.xs[2] - lay.xs[1])).toBeCloseTo(2 / 3, 9);
    expect(lay.xs[0]).toBe(24); expect(lay.xs[2]).toBeCloseTo(336, 9);
    await mount({ _arithmeticStudio: { tab: 'mental', mmMode: 'explore', mmStrategy: 'makeTen' } });
    expect($('[data-number-line]').getAttribute('data-number-line-scale')).toBe('true');
    expect($('[data-number-line-note]').textContent).toBe('The jumps are drawn to scale: a bigger jump is a longer arc.');
    // The last landing point stays "?" until the prediction.
    expect(showsNumber(exposed($('[data-mental-model]')), 43)).toBe(false);
  });

  it('break apart (46 + 32): +2 would be too short for its label, so the line is squeezed and says so', async () => {
    const P = pure();
    const lay = P.numberLineLayout(P.mentalFit('breakApart', 'add', 46, 32).line);
    expect(lay.toScale).toBe(false);
    for (let i = 1; i < lay.xs.length; i++) expect(lay.xs[i] - lay.xs[i - 1]).toBeGreaterThanOrEqual(44);
    await mount({ _arithmeticStudio: { tab: 'mental', mmMode: 'explore', mmStrategy: 'breakApart' } });
    expect($('[data-number-line]').getAttribute('data-number-line-scale')).toBe('false');
    expect($('[data-number-line-note]').textContent).toContain('Not drawn to scale');
  });

  it('never puts two points on top of each other or outside the picture', () => {
    const P = pure();
    for (const id of P.mentalIds) {
      for (let a = 2; a <= 400; a += 7) for (let b = 2; b <= 120; b += 5) {
        for (const op of P.mentalOps[id]) {
          const fit = P.mentalFit(id, op, a, b);
          if (!fit.applies || !fit.line) continue;
          const lay = P.numberLineLayout(fit.line);
          for (let i = 0; i < lay.xs.length; i++) { expect(lay.xs[i]).toBeGreaterThanOrEqual(24); expect(lay.xs[i]).toBeLessThanOrEqual(336.001); if (i) expect(lay.xs[i] - lay.xs[i - 1]).toBeGreaterThanOrEqual(39.99); }
        }
      }
    }
  });
});

describe('the new pictures mount cleanly in every theme', () => {
  it('blocks, chunks, grids and the error picture render in light, dark and contrast with nothing logged', async () => {
    const states = [
      { tab: 'learn', operation: 'add', a: 368, b: 457, modelView: 'blocks', exchangeSignature: 'add:368:457', exchangeStep: 1 },
      { tab: 'learn', operation: 'subtract', a: 402, b: 186, modelView: 'blocks', exchangeSignature: 'subtract:402:186', exchangeStep: 3 },
      { tab: 'learn', operation: 'add', a: 0, b: 0, modelView: 'blocks' },
      { tab: 'learn', operation: 'divide', a: 347, b: 8, divisionMeaning: 'chunks', chunkSig: '347:8', chunks: [10, 10, 10, 10, 2, 1] },
      { tab: 'learn', operation: 'divide', a: 3, b: 5, divisionMeaning: 'chunks' },
      { tab: 'learn', operation: 'multiply', a: 47, b: 26 },
      { tab: 'decimals' }, { tab: 'decimals', decMode: 'mulwhole' },
      { tab: 'errors', errorIndex: 2, errorSolvedCases: { e3: true } }, { tab: 'errors', errorIndex: 9, errorFeedback: 'revealed', errorFor: 'ge-g5-9' },
    ];
    const errors = [], warns = [];
    const origError = console.error, origWarn = console.warn;
    console.error = (...a) => errors.push(String(a[0]).slice(0, 160)); console.warn = (...a) => warns.push(String(a[0]).slice(0, 160));
    try {
      for (const overrides of [{}, { isDark: true }, { isContrast: true }]) {
        for (const s of states) {
          await mount({ _arithmeticStudio: s }, overrides);
          expect(document.getElementById('root').textContent, JSON.stringify(s)).not.toMatch(/render error|NaN|undefined/);
          await React.act(async () => root.unmount()); root = null; document.body.innerHTML = '<div id="root"></div>';
        }
      }
    } finally { console.error = origError; console.warn = origWarn; }
    expect(errors).toEqual([]);
    expect(warns).toEqual([]);
  }, 120000);
});
