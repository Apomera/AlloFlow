// Arithmetic Strategy Studio visuals pass 2 (2026-11-29):
// 1. Decimals: a number-line zoom (whole numbers, then tenths, then hundredths), every line to scale;
//    only the starting numbers before the answer is checked or shown;
// 2. Error Detective, after the diagnosis: where the mistake happened (area model with the left-out parts
//    dashed, columns shifted by one place, the trade that was skipped);
// 3. Halve and double as cut and move, one scale for the whole chain (the old row of clamped rectangles is gone);
// 4. Bar models: a clamped bar gets a break mark and a "not drawn to scale" line; the clamps are unchanged.
// ARITH_VISUALS_FILE points the suite at an older copy to show that it fails there.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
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
async function remount() { await React.act(async () => root.unmount()); root = null; document.body.innerHTML = '<div id="root"></div>'; resetStemLab(); }
async function click(el) { expect(el, 'element to click').toBeTruthy(); await React.act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); }
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
function exposed(el) {
  el = el || document.getElementById('root');
  const parts = [el.textContent];
  el.querySelectorAll('[aria-label]').forEach((n) => parts.push(n.getAttribute('aria-label')));
  return parts.join(' | ');
}
const showsNumber = (s, n) => new RegExp('(^|[^0-9.,])' + String(n).replace('.', '\\.') + '(?![0-9]|[.,][0-9])').test(s);
const decimalsOf = (x) => { const s = String(x); return s.includes('.') ? s.split('.')[1].length : 0; };
const G3 = { gradeBand: 'g3', gradeLevel: '3rd Grade' };

describe('decimals: number-line zoom', () => {
  it('every level is to scale, and each zoom magnifies exactly the piece that holds the number', () => {
    const P = pure();
    const values = new Set();
    for (const band of P.bands) for (const mode of ['addsub', 'mulwhole']) for (let i = 0; i < 60; i++) {
      const it = P.genDecimalItem(mode, band, i);
      [it.a, it.b, it.answer].forEach((v) => values.add(v));
    }
    expect(values.size).toBeGreaterThan(300);
    for (const v of values) {
      const z = P.decimalZoomFor(v);
      expect(z, String(v)).toBeTruthy();
      const scaled = Math.round(v * 100);
      expect(z.scaled).toBe(scaled);
      expect(z.depth).toBe(Math.min(2, decimalsOf(v)));
      expect(z.levels).toHaveLength(z.depth + 1);
      z.levels.forEach((L, i) => {
        expect(L.hi - L.lo).toBe([300, 100, 10][i]);
        expect(L.ticks).toHaveLength([4, 11, 11][i]);
        expect(L.at).toBeCloseTo((scaled - L.lo) / (L.hi - L.lo), 12);
        expect(L.at).toBeGreaterThanOrEqual(0); expect(L.at).toBeLessThanOrEqual(1);
        expect(L.below).toBeLessThanOrEqual(scaled); expect(L.above).toBeGreaterThanOrEqual(scaled);
        if (i < z.depth) {
          const next = z.levels[i + 1];
          // The magnified piece is the interval between the two marks around the number.
          expect([next.lo, next.hi]).toEqual([L.below, L.above]);
          expect(L.zoomLo).toBeCloseTo((next.lo - L.lo) / (L.hi - L.lo), 12);
          expect(L.zoomHi).toBeCloseTo((next.hi - L.lo) / (L.hi - L.lo), 12);
        }
      });
      // On the last level the number sits exactly on a mark.
      expect(z.levels[z.depth].onTick).toBe(true);
    }
    expect(P.decimalZoomFor(1.005)).toBeNull();
    for (const bad of [-1, '', null, 'x', true, Infinity]) expect(P.decimalZoomFor(bad)).toBeNull();
  });

  it('the start screen zooms the starting numbers only, and the sum never appears', async () => {
    const P = pure();
    for (let index = 0; index < 8; index++) {
      const item = P.genDecimalItem('addsub', 'g5', index);
      const view = await mount({ _arithmeticStudio: { tab: 'decimals', decMode: 'addsub', decIndex: index } });
      const zoom = $('[data-dec-zoom]');
      expect(zoom, item.id).toBeTruthy();
      expect($$('[data-dz-pick]').map((b) => b.getAttribute('data-dz-pick'))).toEqual(['a', 'b']);
      for (const pick of ['a', 'b']) {
        await click($(`[data-dz-pick="${pick}"]`));
        const z = P.decimalZoomFor(item[pick]);
        for (let lv = 0; lv < z.depth; lv++) await click($('[data-dz-in]'));
        expect(Number($('[data-dec-zoom]').getAttribute('data-dec-zoom-level'))).toBe(z.depth);
        expect($$('[data-dz-level]').map((g) => Number(g.getAttribute('data-dz-at')))).toEqual(z.levels.map((L) => Math.round(L.at * 10000) / 10000));
        expect(showsNumber(exposed($('[data-dec-start]')), P.fmtNum(item.answer)), item.id + ' ' + pick).toBe(false);
      }
      expect(view.awards).toEqual([]);
      expect(Object.keys(view.d()).filter((k) => k.startsWith('decZoom')).sort()).toEqual(['decZoomFor', 'decZoomLevel', 'decZoomPick']);
      await remount();
    }
  });

  it('12.46-style walk: whole numbers, then tenths, then hundredths, announced; zoom out goes back one step', async () => {
    const P = pure();
    let index = 0, item;
    for (; index < 200; index++) { item = P.genDecimalItem('addsub', 'g5', index); if (decimalsOf(item.a) === 2) break; }
    const view = await mount({ _arithmeticStudio: { tab: 'decimals', decMode: 'addsub', decIndex: index } });
    const x = P.fmtNum(item.a);
    const w = Math.floor(item.a);
    expect($('[data-dz-text]').textContent).toContain(`${x} is between ${w} and ${w + 1}.`);
    expect($('[data-dz-in]').textContent).toBe('Zoom in to tenths');
    await click($('[data-dz-in]'));
    expect($$('[data-dz-level]')).toHaveLength(2);
    expect($('[data-dz-level="1"]').getAttribute('class')).toBe('arith-zoom-grow');
    expect($('[data-dz-focus="0"]')).toBeTruthy();
    expect(view.announcements.at(-1)).toContain(`Zoom in: ${w} to ${w + 1}, cut into 10 tenths.`);
    await click($('[data-dz-in]'));
    const h = Math.round(item.a * 100) % 10;
    expect(view.announcements.at(-1)).toContain(`${x} is ${h} hundredth${h === 1 ? '' : 's'} past`);
    expect($('[data-dz-in]').getAttribute('aria-disabled')).toBe('true');
    expect($('[data-dz-in]').textContent).toBe('Zoomed all the way in');
    await click($('[data-dz-out]'));
    expect($$('[data-dz-level]')).toHaveLength(2);
  });

  it('after the answer is checked the answer joins the choices; a zoom saved for another problem is not reused', async () => {
    const P = pure();
    const item = P.genDecimalItem('addsub', 'g5', 0);
    await mount({ _arithmeticStudio: { tab: 'decimals', decMode: 'addsub', decIndex: 0, decFor: item.id, decFeedback: 'correct', decSolved: { [item.id]: true } } });
    expect($('[data-dec-start]')).toBeNull();
    expect($$('[data-dz-pick]').map((b) => b.getAttribute('data-dz-pick'))).toEqual(['a', 'b', 'answer']);
    await click($('[data-dz-pick="answer"]'));
    expect($('[data-dz-point]').getAttribute('data-dz-point')).toBe(P.fmtNum(item.answer));
    await remount();
    await mount({ _arithmeticStudio: { tab: 'decimals', decMode: 'addsub', decIndex: 1, decZoomFor: item.id, decZoomPick: 'b', decZoomLevel: 2 } });
    expect($('[data-dec-zoom]').getAttribute('data-dec-zoom')).toBe('a');
    expect($('[data-dec-zoom]').getAttribute('data-dec-zoom-level')).toBe('0');
    // A saved "answer" pick from before the check cannot open the answer early.
    await remount();
    const item2 = P.genDecimalItem('addsub', 'g5', 2);
    await mount({ _arithmeticStudio: { tab: 'decimals', decMode: 'addsub', decIndex: 2, decZoomFor: item2.id, decZoomPick: 'answer', decZoomLevel: 9 } });
    expect($('[data-dec-zoom]').getAttribute('data-dec-zoom')).toBe('a');
    expect(showsNumber(exposed($('[data-dec-start]')), P.fmtNum(item2.answer))).toBe(false);
  });
});

describe('Error Detective: where the mistake happened', () => {
  const sumRow = (r) => (r ? r.digits.reduce((s, c) => s + c.d * Math.pow(10, c.e), 0) : null);
  it('every generated case gets a picture built from its own numbers (remainder cases keep the bars only)', () => {
    const P = pure();
    const seen = new Set();
    for (const band of P.bands) for (let i = 4; i < 160; i++) {
      const c = P.genErrorCase(band, i);
      const pic = P.errorKindPictureFor(c);
      if (c.kind === 'remainder_big') { expect(pic).toBeNull(); continue; }
      expect(pic, c.id + ' ' + c.kind).toBeTruthy();
      seen.add(c.kind + ':' + pic.type);
      if (pic.type === 'area') {
        expect(pic.kept).toBe(c.wrong);
        expect(pic.kept + pic.lost).toBe(c.correct);
        expect(pic.cells.filter((x) => x.dropped).map((x) => [x.x, x.y])).toEqual([[c.omitted.x, c.omitted.y]]);
        expect(pic.cells.map((x) => x.value)).toEqual(c.parts.map((x) => x.value));
      } else if (pic.type === 'shift') {
        const L = pic.learner, R = pic.right;
        if (L.sum) { expect(sumRow(L.rows[0]) + sumRow(L.rows[1])).toBeCloseTo(sumRow(L.sum), 9); expect(sumRow(L.sum)).toBeCloseTo(c.wrong, 9); }
        if (R.sum) { expect(sumRow(R.rows[0]) + sumRow(R.rows[1])).toBeCloseTo(c.correct, 9); expect(sumRow(R.sum)).toBeCloseTo(c.correct, 9); }
        // The moved digits are the learner's own digits, put back in their places (plus the 0 that holds a place).
        const lm = L.rows.find((r) => r.moved), rm = R.rows.find((r) => r.moved);
        expect(rm.digits.filter((x) => !rm.zeros.includes(x.e)).map((x) => x.d)).toEqual(lm.digits.map((x) => x.d));
        if (c.kind === 'missing_zero') { expect(sumRow(rm)).toBe(c.q); expect(c.q * c.b).toBe(c.a); expect(sumRow(lm)).toBe(c.wrong); }
      } else {
        expect(pic.learner).toBe(c.wrong);
        expect(pic.right).toBe(c.correct);
        if (pic.op === 'add') {
          const ca = P.columnAddition(c.a, c.b);
          expect(pic.trades.map((x) => x.to)).toEqual(ca.carries.map((v, p) => (v && p > 0 ? p : -1)).filter((p) => p > 0));
          expect(pic.blocks).toBe(c.a + c.b < 1000);
        } else {
          expect(pic.trades.map((x) => [x.from, x.to])).toEqual(P.columnSubtraction(c.a, c.b).events.map((e) => [e.from, e.to]));
          expect(pic.trades.every((x) => x.made === (c.kind === 'no_decrement'))).toBe(true);
        }
      }
    }
    expect([...seen].sort()).toEqual(['decimal_align:shift', 'misaligned:shift', 'missing_partial:area', 'missing_zero:shift', 'no_decrement:columns', 'no_regroup:columns', 'smaller_from_larger:columns']);
  });

  it('the classic cases use only the numbers in their prompts', () => {
    const P = pure();
    const [e1, e2, e3, e4] = [0, 1, 2, 3].map((i) => P.classicErrorCase(i));
    const p1 = P.errorKindPictureFor(e1), p2 = P.errorKindPictureFor(e2), p3 = P.errorKindPictureFor(e3);
    expect([p1.type, p1.a, p1.b, p1.learner, p1.right, p1.blocks]).toEqual(['columns', 58, 27, 715, 85, true]);
    expect(p1.trades).toEqual([{ from: 0, to: 1, made: false, sum: 15 }]);
    expect([p2.a, p2.b, p2.learner, p2.right]).toEqual([402, 186, 384, 216]);
    expect(p2.trades.map((x) => x.from + '>' + x.to)).toEqual(['2>1', '1>0']);
    expect(p3.cells.filter((x) => x.dropped).map((x) => x.x + 'x' + x.y)).toEqual(['20x10', '4x10']);
    expect([p3.kept, p3.right]).toEqual([72, 312]);
    for (const [c, pic] of [[e1, p1], [e2, p2], [e3, p3]]) for (const n of [pic.a, pic.b, pic.learner ?? pic.kept]) expect(c.prompt).toContain(String(n));
    expect(P.errorKindPictureFor(e4)).toBeNull();
    // A case whose numbers do not add up gets no picture.
    expect(P.errorKindPictureFor(Object.assign({}, P.genErrorCase('g4', 7), { wrong: 1 }))).toBeNull();
    expect(P.errorKindPictureFor(null)).toBeNull();
  });

  it('24 × 13 = 72: nothing before the right diagnosis; then the area model with 20 × 10 and 4 × 10 dashed', async () => {
    const view = await mount({ _arithmeticStudio: { tab: 'errors', errorIndex: 2 } });
    expect($('[data-error-kind-picture]')).toBeNull();
    await click($('[data-error-choice="add"]'));
    expect($('[data-error-kind-picture]')).toBeNull();
    await click($('[data-error-choice="partial"]'));
    const pic = $('[data-error-kind-picture]');
    expect(pic.getAttribute('data-error-kind-picture')).toBe('area');
    expect($$('[data-ek-dropped="true"]').map((g) => Number(g.getAttribute('data-ek-part')))).toEqual([200, 40]);
    expect($$('[data-ek-dropped="false"]').map((g) => Number(g.getAttribute('data-ek-part')))).toEqual([60, 12]);
    expect(pic.textContent).toContain('Left out: 20 × 10 = 200; 4 × 10 = 40. The learner added only the other parts and got 72. All the parts together make 312.');
    // The first pass's comparison bars are still there, after this picture.
    expect($('[data-error-picture]').getAttribute('data-error-picture')).toBe('size');
    expect(pic.compareDocumentPosition($('[data-error-picture]')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(view.awards.length).toBeLessThanOrEqual(1);
  });

  it('58 + 27 = 715 shows the blocks with the skipped trade; 402 − 186 = 384 shows the columns with both skipped trades', async () => {
    await mount({ _arithmeticStudio: { tab: 'errors', errorIndex: 0, errorSolvedCases: { e1: true } } });
    const pic = $('[data-error-kind-picture]');
    expect(pic.querySelector('[data-block-mat="errpic"]')).toBeTruthy();
    expect(pic.querySelectorAll('[data-block-marked="true"]')).toHaveLength(10);
    expect(pic.textContent).toContain('15 ones make 1 ten and 5 ones. The learner did not make this trade.');
    await remount();
    await mount({ _arithmeticStudio: { tab: 'errors', errorIndex: 1, errorSolvedCases: { e2: true } } });
    const p2 = $('[data-error-kind-picture]');
    expect(p2.querySelector('[data-error-kind-columns="subtract"]')).toBeTruthy();
    expect($$('[data-ek-trade]').map((g) => g.getAttribute('data-ek-trade') + ':' + g.getAttribute('data-ek-trade-made'))).toEqual(['2>1:false', '1>0:false']);
    expect($$('[data-ek-learner]').map((g) => g.getAttribute('data-ek-learner'))).toEqual(['0:4', '1:8', '2:3']);
    expect($$('[data-ek-right]').map((g) => g.getAttribute('data-ek-right'))).toEqual(['0:6', '1:1', '2:2']);
    expect(p2.textContent).toContain('In the ones, 2 is less than 6. The learner did 6 − 2 instead of trading first.');
    expect(p2.textContent).toContain('The trade that was skipped: 1 hundred for 10 tens.');
  });

  it('generated cases: misaligned and decimal-point cases show the shifted columns; no-decrement shows the place that should go down', async () => {
    const P = pure();
    const find = (band, kind) => { for (let i = 4; i < 400; i++) if (P.genErrorCase(band, i).kind === kind) return i; return -1; };
    for (const kind of ['misaligned', 'decimal_align', 'missing_zero', 'no_decrement', 'missing_partial']) {
      const i = find('g5', kind);
      const c = P.genErrorCase('g5', i);
      await mount({ _arithmeticStudio: { tab: 'errors', errorIndex: i, errorSolvedCases: { [c.id]: true } } });
      const pic = $('[data-error-kind-picture]');
      expect(pic, kind).toBeTruthy();
      expect(pic.getAttribute('data-error-kind')).toBe(kind);
      if (kind === 'misaligned') {
        expect($$('[data-ek-grid]').map((g) => g.getAttribute('data-ek-grid'))).toEqual(['learner', 'right']);
        expect(pic.textContent).toContain(`So ${c.a} × ${c.tensDigit * 10} = ${c.a * c.tensDigit * 10}`);
      }
      if (kind === 'decimal_align') expect(pic.textContent).toContain(`is the same as ${P.fmtNum(c.b, 2)}`);
      if (kind === 'missing_zero') expect(pic.textContent).toContain(`${c.wrong} instead of ${c.q}`);
      if (kind === 'no_decrement') {
        expect($$('[data-ek-trade-made="true"]').length).toBeGreaterThan(0);
        expect(pic.textContent).toMatch(/But the learner still used \d+ \w+\. After the trade there are only \d+ \w+\./);
      }
      expect(exposed(pic)).not.toMatch(/NaN|undefined/);
      await remount();
    }
  });
});

describe('halve and double: cut and move', () => {
  it('every shape of every chain has the product as its area, at one scale, and the moved half really came from the shape before', () => {
    const P = pure();
    let chains = 0;
    for (let a = 2; a <= 96; a += 2) for (let b = 5; b <= 495; b += 5) {
      const fit = P.mentalFit('halveDouble', 'multiply', a, b);
      if (!fit.applies) continue;
      chains++;
      const first = P.halveDoubleMoveFor(fit.rects, 0);
      for (let s = 0; s < fit.rects.length; s++) {
        const mv = P.halveDoubleMoveFor(fit.rects, s);
        expect(mv.shape.x * mv.shape.y).toBe(a * b);
        expect(mv.scale).toBe(first.scale);
        expect(mv.shape.w).toBeLessThanOrEqual(320.0001);
        expect(mv.boxH).toBeLessThanOrEqual(150.0001);
        if (mv.toScale) {
          expect(mv.shape.w * mv.shape.h).toBeCloseTo(first.shape.w * first.shape.h, 6);
          expect(mv.shape.w / mv.shape.h).toBeCloseTo(mv.shape.y / mv.shape.x, 9);
        }
        if (s > 0) {
          // The moved piece starts as the bottom half of the shape before and ends as the right half of this one.
          expect(mv.prev.w).toBeCloseTo(mv.moved.w, 9);
          expect(mv.prev.h / 2).toBeCloseTo(mv.moved.h, 9);
          expect([mv.moved.fromX, mv.moved.fromY]).toEqual([0, mv.shape.h]);
          expect(mv.moved.x + mv.moved.w).toBeCloseTo(mv.shape.w, 9);
        } else expect(mv.moved).toBeNull();
      }
    }
    expect(chains).toBeGreaterThan(200);
    // Old or hostile saved steps are clamped; a chain that does not halve and double gets no picture.
    expect(P.halveDoubleMoveFor([{ x: 4, y: 25 }, { x: 2, y: 50 }], 99).step).toBe(1);
    expect(P.halveDoubleMoveFor([{ x: 4, y: 25 }, { x: 2, y: 50 }], 'x').step).toBe(0);
    expect(P.halveDoubleMoveFor([{ x: 4, y: 25 }, { x: 3, y: 50 }], 0)).toBeNull();
    expect(P.halveDoubleMoveFor('oops', 0)).toBeNull();
  });

  it('4 × 25 becomes 2 × 50 and then 1 × 100, to scale (widths 1 : 2 : 4), with no clamp note', () => {
    const P = pure();
    const fit = P.mentalFit('halveDouble', 'multiply', 4, 25);
    const w = [0, 1, 2].map((s) => P.halveDoubleMoveFor(fit.rects, s).shape.w);
    expect(w[1] / w[0]).toBeCloseTo(2, 9); expect(w[2] / w[0]).toBeCloseTo(4, 9);
    expect(P.halveDoubleMoveFor(fit.rects, 2).toScale).toBe(true);
  });

  it('16 × 25 in the explorer: the student cuts, the shape follows the chain, and the product stays hidden', async () => {
    const view = await mount({ _arithmeticStudio: { tab: 'mental', mmMode: 'explore', mmStrategy: 'halveDouble' } });
    expect($('[data-hd-shape]').getAttribute('data-hd-shape')).toBe('16x25');
    expect($('[data-hd-piece="whole"]')).toBeTruthy();
    expect($('[data-hd-cut-line]')).toBeTruthy();
    await click($('[data-hd-cut]'));
    expect(view.d().hdStep).toBe(1);
    expect($('[data-hd-shape]').getAttribute('data-hd-shape')).toBe('8x50');
    expect($('[data-hd-piece="moved"]').getAttribute('class')).toBe('arith-hd-move');
    expect($('[data-hd-from]')).toBeTruthy();
    expect(view.announcements.at(-1)).toBe('Cut 16 × 25 in half. The bottom half moved to the right end. Now it is 8 × 50, with the same area.');
    await click($('[data-hd-cut]'));
    expect($('[data-hd-shape]').getAttribute('data-hd-shape')).toBe('4x100');
    expect($('[data-hd-cut]').getAttribute('aria-disabled')).toBe('true');
    expect($('[data-hd-cut-line]')).toBeNull();
    await click($('[data-hd-cut]'));
    expect(view.d().hdStep).toBe(2);
    expect($('[data-hd-scale]').getAttribute('data-hd-scale')).toBe('true');
    expect(document.getElementById('root').textContent).not.toContain('Very long or thin rectangles are not drawn to scale.');
    expect(showsNumber(exposed($('[data-mental-model]')), 400)).toBe(false);
    await click($('[data-hd-reset]'));
    expect($('[data-hd-shape]').getAttribute('data-hd-shape')).toBe('16x25');
    expect(view.awards).toEqual([]);
  });

  it('a chain too thin to draw (2 × 4995) says it is not to scale, and still halves the height', async () => {
    const P = pure();
    const fit = P.mentalFit('halveDouble', 'multiply', 2, 4995);
    const [m0, m1] = [0, 1].map((s) => P.halveDoubleMoveFor(fit.rects, s));
    expect(m0.toScale).toBe(false);
    expect(m1.shape.h).toBeCloseTo(m0.shape.h / 2, 9);
    expect(m1.shape.h).toBeGreaterThanOrEqual(4);
    await mount({ _arithmeticStudio: { tab: 'mental', mmMode: 'explore', mmStrategy: 'halveDouble', mmOp: 'multiply', mmA: 2, mmB: 4995 } });
    expect($('[data-hd-scale]').getAttribute('data-hd-scale')).toBe('false');
    expect(document.getElementById('root').textContent).toContain('Very long or thin rectangles are not drawn to scale.');
  });
});

describe('bar models: the clamps are marked, not changed', () => {
  it('barScaleFor draws with the old clamps and flags exactly the clamped cases', () => {
    const P = pure();
    for (let a = 1; a <= 400; a += 7) for (let b = 1; b <= 400; b += 11) {
      const pw = P.barScaleFor('partWhole', { partA: a, partB: b, whole: '?' });
      const raw = 320 * (a / (a + b));
      expect(pw.wa).toBeCloseTo(Math.max(50, Math.min(270, raw)), 9);
      expect(pw.clamped).toBe(raw < 50 || raw > 270);
      const L = Math.max(a, b), S = Math.min(a, b);
      const cmp = P.barScaleFor('compare', { larger: L, smaller: S, difference: '?' });
      expect(cmp.ws).toBeCloseTo(320 * Math.max(0.15, Math.min(0.85, S / L)), 9);
      expect(cmp.clamped).toBe(S / L < 0.15 || S / L > 0.85);
    }
    // The unknown is filled in from the other two, exactly as the drawing did before.
    expect(P.barScaleFor('partWhole', { partA: '?', partB: 7, whole: 77 }).wa).toBe(270);
    expect(P.barScaleFor('partWhole', {}).clamped).toBe(false);
    expect(P.barScaleFor('equalGroups', { groups: 40 }).clamped).toBe(false);
  });

  it('a 70 + 7 part-whole model gets the break mark and the line; a 30 + 50 model does not; the ? stays a ?', async () => {
    const P = pure();
    let index = 0;
    for (; index < 400; index++) if (!P.genBarProblem('g3', index).twoStep) break;
    const id = P.genBarProblem('g3', index).id;
    const base = { tab: 'bars', barIndex: index, barFor: id, barStep: 0 };
    await mount({ _arithmeticStudio: Object.assign({ barModel: { model: 'partWhole', values: { partA: '70', partB: '7', whole: '?' } } }, base) }, G3);
    const svg = $('[data-bar-svg="partWhole"]');
    expect(svg.getAttribute('data-bar-scale')).toBe('clamped');
    expect($('[data-bar-break]').getAttribute('data-bar-break')).toBe('partA');
    expect($('[data-bar-not-to-scale]').textContent).toBe('Not drawn to scale. The bar with the two slanted lines is really longer than it looks.');
    expect([...svg.querySelectorAll('rect')].some((r) => r.getAttribute('width') === '270')).toBe(true);
    expect([...svg.querySelectorAll('text')].map((n) => n.textContent)).toContain('?');
    await remount();
    await mount({ _arithmeticStudio: Object.assign({ barModel: { model: 'partWhole', values: { partA: '30', partB: '50', whole: '?' } } }, base) }, G3);
    expect($('[data-bar-svg="partWhole"]').getAttribute('data-bar-scale')).toBe('true');
    expect($('[data-bar-break]')).toBeNull();
    expect($('[data-bar-not-to-scale]')).toBeNull();
  });

  it('compare 100 vs 5: the difference bar is the one marked', async () => {
    const P = pure();
    let index = 0;
    for (; index < 400; index++) if (!P.genBarProblem('g3', index).twoStep) break;
    await mount({ _arithmeticStudio: { tab: 'bars', barIndex: index, barFor: P.genBarProblem('g3', index).id, barStep: 0, barModel: { model: 'compare', values: { larger: '100', smaller: '5', difference: '?' } } } }, G3);
    expect($('[data-bar-break]').getAttribute('data-bar-break')).toBe('difference');
    expect($('[data-bar-model-view] [role="img"]').getAttribute('aria-label')).toContain('Not drawn to scale.');
  });
});

describe('motion and themes', () => {
  it('both new motions stop for reduced motion and in high contrast', () => {
    pure();
    const css = document.getElementById('allo-arithmetic-motion-css').textContent;
    const rm = css.slice(indexOfOrThrow(css, '@media(prefers-reduced-motion:reduce)'));
    for (const cls of ['arith-zoom-grow', 'arith-hd-move']) {
      expect(rm).toMatch(new RegExp('\\.' + cls + '[^{]*\\{animation:none!important\\}|\\.' + cls + ',[^{]*\\{animation:none!important'));
      expect(css).toContain('.theme-contrast [data-arithmetic-studio] .' + cls);
    }
  });

  it('the new pictures mount in light, dark and contrast with nothing logged', async () => {
    const P = pure();
    const find = (kind) => { for (let i = 4; i < 400; i++) if (P.genErrorCase('g5', i).kind === kind) return i; return -1; };
    const states = [
      { tab: 'decimals', decZoomFor: P.genDecimalItem('addsub', 'g5', 0).id, decZoomPick: 'b', decZoomLevel: 2 },
      { tab: 'decimals', decMode: 'mulwhole', decZoomFor: P.genDecimalItem('mulwhole', 'g5', 0).id, decZoomLevel: 2 },
      { tab: 'errors', errorIndex: 1, errorSolvedCases: { e2: true } },
      { tab: 'errors', errorIndex: 2, errorSolvedCases: { e3: true } },
      ...['misaligned', 'decimal_align', 'missing_zero', 'no_decrement', 'missing_partial', 'smaller_from_larger', 'no_regroup'].map((k) => { const i = find(k); return { tab: 'errors', errorIndex: i, errorSolvedCases: { ['ge-g5-' + i]: true } }; }),
      { tab: 'mental', mmMode: 'explore', mmStrategy: 'halveDouble', hdFor: '16x25', hdStep: 2 },
      { tab: 'mental', mmMode: 'explore', mmStrategy: 'halveDouble', hdFor: '16x25', hdStep: -5 },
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
