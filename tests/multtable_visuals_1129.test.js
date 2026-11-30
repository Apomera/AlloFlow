import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Multiplication Table visuals pass (2026-11-29): one fact as an array, equal groups, an area, a number line,
// a turned array and a split array; the fact's picture after an answer; pictures for the patterns.
// The pictures are drawn from pure geometry functions, tested here against the tool's own answers.
// MULTTABLE_DEEP_SRC points the suite at another copy (the start copy has none of this: every block fails there).

const FILE = process.env.MULTTABLE_DEEP_SRC || 'stem_lab/stem_tool_multtable.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let host = null;
let P = null;

beforeEach(() => {
  resetStemLab(); loadTool(FILE, 'multtable');
  P = window.MultTablePure;
  Element.prototype.scrollIntoView = function () {};
});
afterEach(async () => {
  if (root) { await React.act(async () => { root.unmount(); }); root = null; }
  if (host) { host.remove(); host = null; }
  document.body.innerHTML = '';
  delete Element.prototype.scrollIntoView;
  window._multTableMuted = false;
  vi.restoreAllMocks();
});

async function mount(opts = {}) {
  const tool = window.StemLab._registry.multtable;
  const view = { awards: [], ann: [] };
  function App() {
    const [lab, setLab] = React.useState(opts.lab || {});
    const [answer, setAnswer] = React.useState('');
    const [challenge, setChallenge] = React.useState(opts.challenge || null);
    const [feedback, setFeedback] = React.useState(null);
    const [hidden, setHidden] = React.useState(false);
    const [revealed, setRevealed] = React.useState(new Set());
    const [score, setScore] = React.useState({ correct: 0, total: 0 });
    Object.assign(view, { lab, challenge, feedback, setLab, setChallenge });
    return tool.render(makeCtx(Object.assign({
      labToolData: lab, setLabToolData: setLab,
      multTableAnswer: answer, setMultTableAnswer: setAnswer,
      multTableChallenge: challenge, setMultTableChallenge: setChallenge,
      multTableFeedback: feedback, setMultTableFeedback: setFeedback,
      multTableHidden: hidden, setMultTableHidden: setHidden,
      multTableHover: null, setMultTableHover: () => {},
      multTableRevealed: revealed, setMultTableRevealed: setRevealed,
      exploreScore: score, setExploreScore: setScore,
      awardXP: (...args) => view.awards.push(args),
      announceToSR: (m) => view.ann.push(String(m)),
      addToast: () => {},
    }, opts.ctx || {})));
  }
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await React.act(async () => { root.render(React.createElement(App)); });
  return view;
}
const act = (fn) => React.act(async () => { await fn(); });
const q = (sel) => host.querySelector(sel);
const qa = (sel) => [...host.querySelectorAll(sel)];
async function clickSel(sel) {
  const el = q(sel);
  expect(el, 'element ' + sel).toBeTruthy();
  await act(() => el.click());
}
async function typeInto(selector, value) {
  const input = q(selector);
  expect(input, 'input ' + selector).toBeTruthy();
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  await act(() => { setter.call(input, String(value)); input.dispatchEvent(new Event('input', { bubbles: true })); });
}
async function answer(value) {
  await typeInto('#multtable-input', value);
  await act(() => [...host.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Check').click());
}
async function choose(index, value) {
  const sel = qa('select')[index];
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  await act(() => { setter.call(sel, String(value)); sel.dispatchEvent(new Event('change', { bubbles: true })); });
}
const ch = (over) => Object.assign({ a: 7, b: 8, mode: 'mult', divisor: null, source: 'tool', id: 'q1' }, over || {});
const built = (a, b) => ({ _multExt: { mtTab: 'visual', visualA: a, visualB: b, visualPred: { key: a + 'x' + b, built: true, committed: null } } });
const ALL = []; for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) ALL.push([a, b]);

describe('picture geometry (pure)', () => {
  it('an array has one bead for each unit, in fives, and no two beads share a place', () => {
    for (const [a, b] of ALL) {
      const m = P.picArray(a, b);
      expect(m.beads.length).toBe(a * b);
      expect(m.total).toBe(a * b);
      expect(new Set(m.beads.map((d) => d.x + ',' + d.y)).size).toBe(a * b);
      expect(Math.max(...m.beads.map((d) => d.x)) + m.cell / 2).toBe(m.w);
      expect(Math.max(...m.beads.map((d) => d.y)) + m.cell / 2).toBe(m.h);
    }
    const m = P.picArray(12, 12);
    const xs = [...new Set(m.beads.map((d) => d.x))].sort((x, y) => x - y);
    const steps = xs.slice(1).map((x, i) => x - xs[i]);
    // A wider gap after the 5th and the 10th column, and nowhere else.
    expect(steps.map((s) => (s > m.cell ? 'wide' : 'near')).join(' ')).toBe('near near near near wide near near near near wide near');
    expect(P.picEdge(5, m.cell, m.gap5)).toBe(5 * m.cell + m.gap5 / 2);
    expect(P.picEdge(3, m.cell, m.gap5)).toBe(3 * m.cell);
  });

  it('hostile sizes are clamped to 1..12', () => {
    expect(P.picArray(0, 99).beads.length).toBe(12);
    expect(P.picArray('x', -3).beads.length).toBe(1);
    expect(P.picGroups(40, 0).total).toBe(12);
    expect(P.picLine(NaN, 500).total).toBe(12);
  });

  it('equal groups: a boxes of b dots each, inside the width, never overlapping', () => {
    for (const [a, b] of ALL) {
      const g = P.picGroups(a, b, { maxW: 304 });
      expect(g.list.length).toBe(a);
      for (const box of g.list) {
        expect(box.dots.length).toBe(b);
        for (const d of box.dots) { expect(d.x).toBeGreaterThan(box.x); expect(d.x).toBeLessThan(box.x + box.w); expect(d.y).toBeGreaterThan(box.y); expect(d.y).toBeLessThan(box.y + box.h); }
      }
      expect(g.w).toBeLessThanOrEqual(304);
      expect(new Set(g.list.map((box) => box.x + ',' + box.y)).size).toBe(a);
      expect(g.total).toBe(a * b);
    }
  });

  it('number line: stop k is k times the step, evenly spaced, and the last stop is the product', () => {
    for (const [a, b] of ALL) {
      const m = P.picLine(a, b, { w: 280, padX: 22 });
      expect(m.stops.map((s) => s.value)).toEqual(Array.from({ length: a + 1 }, (_, k) => k * b));
      expect(m.stops[a].value).toBe(a * b);
      expect(m.stops[0].x).toBe(22);
      expect(m.stops[a].x).toBeCloseTo(280 - 22, 6);
      for (let k = 1; k <= a; k++) expect(m.stops[k].x - m.stops[k - 1].x).toBeCloseTo(m.span, 6);
    }
  });

  it('the line and the array of a question agree with the tool\'s own answer, in every direction', () => {
    for (const [a, b] of ALL) {
      const list = [
        { a, b, mode: 'mult' }, { a, b, mode: 'derive', anchor: 2 },
        { a, b, mode: 'div', divisor: a }, { a, b, mode: 'div', divisor: b },
        { a, b, mode: 'missing', known: a }, { a, b, mode: 'missing', known: b },
        { a, b, mode: 'divmiss', divisor: a, form: 'divisor' }, { a, b, mode: 'divmiss', divisor: b, form: 'divisor' },
        { a, b, mode: 'divmiss', divisor: a, form: 'dividend' }, { a, b, mode: 'divmiss', divisor: b, form: 'dividend' },
      ];
      for (const c of list) {
        const want = P.factAnswer(c);
        const line = P.picLineForChallenge(c);
        expect(line.total).toBe(a * b);
        expect(line.asJumps ? line.jumps : line.total, JSON.stringify(c)).toBe(want);
        const arr = P.picArrayForChallenge(c);
        expect(arr.rows * arr.cols).toBe(a * b);
        expect(arr.total).toBe(a * b);
        expect(arr[arr.asked], JSON.stringify(c)).toBe(want);
        // The right answer is the only one the line calls exact.
        expect(P.picAnswerOnLine(line.step, line.jumps, want, line.asJumps).kind).toBe('exact');
        expect(P.picAnswerOnLine(line.step, line.jumps, want + 1, line.asJumps).kind).not.toBe('exact');
      }
    }
    expect(P.picLineForChallenge({ a: 20, b: 3, mode: 'mult' })).toBeNull();
    expect(P.picArrayForChallenge({ a: 7, b: 8, mode: 'div', divisor: 5 })).toBeNull();
  });

  it('a wrong answer is named by where it sits on the line', () => {
    expect(P.picAnswerOnLine(8, 7, 48, false)).toMatchObject({ kind: 'landing', k: 6, at: 48, total: 56 });
    expect(P.picAnswerOnLine(8, 7, 54, false)).toMatchObject({ kind: 'between', lo: 48, hi: 56 });
    expect(P.picAnswerOnLine(8, 7, 63, false)).toMatchObject({ kind: 'past', frac: 1 });
    expect(P.picAnswerOnLine(8, 7, 0, false).kind).toBe('start');
    expect(P.picAnswerOnLine(7, 8, 6, true)).toMatchObject({ kind: 'landing', at: 42, k: 6 });
    expect(P.picAnswerOnLine(7, 8, 9, true)).toMatchObject({ kind: 'past', at: 63 });
    expect(P.picAnswerOnLine(8, 7, -4, false)).toBeNull();
    expect(P.picAnswerOnLine(8, 7, 5.5, false)).toBeNull();
    expect(P.picAnswerOnLine(8, 7, 'abc', false)).toBeNull();
    for (let g = 1; g < 56; g++) { const r = P.picAnswerOnLine(8, 7, g, false); expect(r.frac).toBeCloseTo(g / 56, 9); if (r.kind === 'between') { expect(r.lo).toBeLessThan(g); expect(r.hi).toBeGreaterThan(g); } else expect(r.k * 8).toBe(g); }
  });

  it('the split picture is the Strategy coach\'s own strategy, and its parts add up to the fact', () => {
    const KIND = { x1: 'whole', x10: 'whole', x11: 'whole', x2: 'double', x4: 'double', x8: 'double', x3: 'add', x6: 'add', x7: 'add', x12: 'add', x11split: 'add', x9: 'takeaway', x5: 'half' };
    for (const [a, b] of ALL) {
      const s = P.strategyFor(a, b), sp = P.strategyParts(a, b);
      expect(sp.id).toBe(s.id);
      expect(sp.kind, a + 'x' + b).toBe(KIND[s.id]);
      expect([sp.rows, sp.cols]).toEqual([s.f, s.n]);
      expect(sp.rows * sp.cols).toBe(a * b);
      expect(sp.total).toBe(a * b);
      expect(sp.products).toEqual(sp.parts.map((p) => p * sp.cols));
      if (sp.kind === 'add' || sp.kind === 'double') { expect(sp.parts.length).toBe(2); expect(sp.parts[0] + sp.parts[1]).toBe(sp.rows); expect(sp.products[0] + sp.products[1]).toBe(a * b); expect(sp.ghost).toBe(0); }
      if (sp.kind === 'double') expect(sp.parts[0]).toBe(sp.parts[1]);
      if (sp.kind === 'takeaway') { expect(sp.whole).toBe(10 * sp.cols); expect(sp.whole - sp.cols).toBe(a * b); expect(sp.ghost).toBe(1); }
      if (sp.kind === 'half') { expect(sp.whole).toBe(10 * sp.cols); expect(sp.whole / 2).toBe(a * b); expect(sp.ghost).toBe(5); }
      if (sp.kind === 'whole') { expect(sp.parts).toEqual([sp.rows]); expect(sp.ghost).toBe(0); }
    }
    expect(P.strategyParts(7, 8)).toMatchObject({ kind: 'add', rows: 7, cols: 8, parts: [5, 2], products: [40, 16] });
    expect(P.strategyParts(12, 12)).toMatchObject({ parts: [10, 2], products: [120, 24] });
    expect(P.strategyParts(9, 6)).toMatchObject({ kind: 'takeaway', rows: 9, cols: 6, whole: 60, total: 54 });
  });
});

describe('Practice: "Explore one fact" shows a picture at once, and never an answer', () => {
  it('grade 5: the frame with one row of dots, no total, and it follows the two factors', async () => {
    await mount({ ctx: { gradeLevel: '5th Grade' }, lab: { _multExt: { mtTab: 'practice' } } });
    const pic = q('[data-mt-explore-pic]');
    expect(pic.getAttribute('data-mt-explore-pic')).toBe('frame');
    expect(q('[data-mt-frame-preview]').getAttribute('data-mt-frame-preview')).toBe('7x8');
    expect(pic.querySelectorAll('circle').length).toBe(8);
    expect(pic.querySelectorAll('[data-mt-tick="row"]').length).toBe(7);
    expect(pic.textContent).toContain('8 in each row');
    expect(pic.textContent).toContain('7 rows');
    expect(pic.textContent).toContain('? in all');
    expect(pic.textContent + ' ' + q('[data-mt-frame-preview]').getAttribute('aria-label')).not.toMatch(/\b56\b/);
    await choose(0, 3); await choose(1, 12);
    expect(q('[data-mt-frame-preview]').getAttribute('data-mt-frame-preview')).toBe('3x12');
    expect(q('[data-mt-explore-pic]').querySelectorAll('circle').length).toBe(12);
    expect(q('[data-mt-explore-pic]').textContent).not.toMatch(/\b36\b/);
    // The Arrays tab frame keeps its own marker; this preview does not count as one.
    expect(q('[data-mt-frame]')).toBeNull();
  });

  it('grade 2 keeps the dots (the tool\'s K-2 rule), still with no total', async () => {
    await mount({ ctx: { gradeLevel: '2nd Grade' }, lab: { _multExt: { mtTab: 'practice', visualA: 4, visualB: 5 } } });
    const pic = q('[data-mt-explore-pic]');
    expect(pic.getAttribute('data-mt-explore-pic')).toBe('dots');
    expect(pic.querySelectorAll('circle[data-pic-part="a"]').length).toBe(20);
    expect(pic.textContent).toContain('? in all');
    expect(pic.textContent + ' ' + pic.querySelector('[role="img"]').getAttribute('aria-label')).not.toMatch(/\b20\b/);
  });

  it('the fact that is open as a question gets no picture, in any grade', async () => {
    for (const gradeLevel of ['5th Grade', '2nd Grade']) {
      await mount({ ctx: { gradeLevel }, lab: { _multExt: { mtTab: 'practice', visualA: 8, visualB: 7, visualPred: { key: '8x7', built: true, committed: null } } }, challenge: ch({ mode: 'div', divisor: 7 }) });
      const pic = q('[data-mt-explore-pic]');
      expect(pic.getAttribute('data-mt-explore-pic')).toBe('open');
      expect(pic.querySelectorAll('svg').length).toBe(0);
      await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null;
    }
  });

  it('a built fact goes back to the frame while another question is open (totals stay off the tab, like the table\'s answers)', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice', visualA: 6, visualB: 4, visualPred: { key: '6x4', built: true, committed: null } } }, challenge: ch() });
    const pic = q('[data-mt-explore-pic]');
    expect(pic.getAttribute('data-mt-explore-pic')).toBe('frame');
    expect(pic.textContent).not.toMatch(/\b24\b/);
  });

  it('a fact the learner has built shows the whole array with its total', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice', visualA: 6, visualB: 4, visualPred: { key: '6x4', built: true, committed: null } } } });
    const pic = q('[data-mt-explore-pic]');
    expect(pic.getAttribute('data-mt-explore-pic')).toBe('built');
    expect(pic.querySelectorAll('circle').length).toBe(24);
    expect(pic.textContent).toContain('24 in all');
    expect(pic.querySelector('[role="img"]').getAttribute('aria-label')).toBe('An array of 6 rows with 4 dots in each row, 24 dots in all.');
  });
});

describe('Arrays tab: one built fact, five pictures', () => {
  it('nothing new shows before the build', async () => {
    await mount({ lab: { _multExt: { mtTab: 'visual', visualA: 7, visualB: 8 } } });
    expect(q('[data-mt-fact-views]')).toBeNull();
    expect(q('[data-mt-frame]')).toBeTruthy();
  });

  it('equal groups, area, number line and split all draw 7 x 8 = 56', async () => {
    const view = await mount({ lab: built(7, 8) });
    expect(q('[data-mt-fact-views]').getAttribute('data-mt-fact-views')).toBe('groups');
    expect(qa('[data-pic-group]').length).toBe(7);
    expect(q('[data-mt-fig="groups"]').querySelectorAll('circle').length).toBe(56);
    expect(q('[data-mt-view-said]').textContent).toBe('7 groups of 8 make 56.');
    expect(q('[data-mt-view-sum]').textContent).toBe('8 + 8 + 8 + 8 + 8 + 8 + 8 = 56');
    // The skip-count rows above are still the tool's own dots, and only those.
    expect(qa('.allo-mt-dot').length).toBe(56);

    await clickSel('[data-mt-view="area"]');
    expect(qa('[data-pic-tile]').length).toBe(56);
    expect(q('[data-mt-fig="area"]').textContent).toContain('8 wide');
    expect(q('[data-mt-fig="area"]').textContent).toContain('7 tall');
    expect(q('[data-mt-fig="area"]').textContent).toContain('56 squares in all');

    await clickSel('[data-mt-view="line"]');
    expect(qa('[data-pic-jump]').length).toBe(7);
    expect(qa('[data-pic-stop]').map((n) => n.textContent)).toEqual(['0', '8', '16', '24', '32', '40', '48', '56']);
    expect(q('[data-mt-view-said]').textContent).toBe('Start at 0 and make 7 jumps of 8. You land on 56.');

    await clickSel('[data-mt-view="split"]');
    const fig = q('[data-mt-fig="split"]');
    expect(fig.querySelectorAll('circle[data-pic-part="a"]').length).toBe(40);
    expect(fig.querySelectorAll('circle[data-pic-part="b"]').length).toBe(16);
    expect(fig.querySelectorAll('[data-pic-cut="5"]').length).toBe(1);
    expect(qa('[data-pic-part-label]').map((n) => n.textContent)).toEqual(['5', '2']);
    expect(q('[data-mt-view-said="split"]').textContent).toContain('7 × 8 = 5 × 8 + 2 × 8');
    expect(q('[data-mt-view-said="split"]').textContent).toContain('40 + 16 = 56');
    // Looking at pictures earns nothing.
    expect(view.awards).toEqual([]);
    expect(view.ann.some((s) => s.startsWith('Split it: 7 × 8 = 5 × 8 + 2 × 8'))).toBe(true);
  });

  it('the split follows the coach: 9s take one row from ten, 5s are half of ten, 4s double', async () => {
    await mount({ lab: built(9, 6) });
    await clickSel('[data-mt-view="split"]');
    let fig = q('[data-mt-fig="split"]');
    expect(fig.getAttribute('data-mt-fig-size')).toBe('10x6');
    expect(fig.querySelectorAll('circle[data-pic-part="a"]').length).toBe(54);
    expect(fig.querySelectorAll('circle[data-pic-part="ghost"]').length).toBe(6);
    expect(q('[data-mt-view-said="split"]').textContent).toContain('9 × 6 = 10 × 6 − 1 × 6');
    expect(q('[data-mt-view-said="split"]').textContent).toContain('60 − 6 = 54');
    await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null;

    await mount({ lab: built(5, 7) });
    await clickSel('[data-mt-view="split"]');
    fig = q('[data-mt-fig="split"]');
    expect(fig.querySelectorAll('circle[data-pic-part="a"]').length).toBe(35);
    expect(fig.querySelectorAll('circle[data-pic-part="ghost"]').length).toBe(35);
    expect(q('[data-mt-view-said="split"]').textContent).toContain('Half of 70 is 35');
    await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null;

    await mount({ lab: built(4, 6) });
    await clickSel('[data-mt-view="split"]');
    fig = q('[data-mt-fig="split"]');
    expect(fig.querySelectorAll('circle[data-pic-part="a"]').length).toBe(12);
    expect(fig.querySelectorAll('circle[data-pic-part="b"]').length).toBe(12);
    expect(q('[data-mt-view-said="split"]').textContent).toContain('12 + 12 = 24');
  });

  it('turning the array keeps every dot and swaps rows with columns; the last frame is the turned array', async () => {
    const view = await mount({ lab: built(3, 8) });
    await clickSel('[data-mt-view="turn"]');
    let fig = q('[data-mt-fig="turn"]');
    expect(fig.getAttribute('data-mt-fig-size')).toBe('3x8');
    expect(fig.querySelectorAll('circle').length).toBe(24);
    expect(fig.querySelector('.allo-mt-turn-svg')).toBeNull();
    await clickSel('[data-mt-turn]');
    fig = q('[data-mt-fig="turn"]');
    expect(fig.getAttribute('data-mt-fig-size')).toBe('8x3');
    expect(fig.querySelectorAll('circle').length).toBe(24);
    expect(fig.textContent).toContain('3 in each row');
    expect(fig.textContent).toContain('8 rows');
    expect(fig.textContent).toContain('24 in all');
    // The moving group holds the beads at their settled places: with motion off, this is what shows at once.
    const g = fig.querySelector('.allo-mt-turn-svg');
    expect(g.querySelectorAll('circle').length).toBe(24);
    const m = P.picArray(8, 3);
    const got = [...g.querySelectorAll('circle')].map((c) => [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]);
    const side = Math.max(m.w, m.h);
    expect(got).toEqual(m.beads.map((d) => [7 + (side - m.w) / 2 + d.x, 7 + (side - m.h) / 2 + d.y]));
    expect(view.lab._multExt.visualA).toBe(8);
    expect(view.lab._multExt.visualB).toBe(3);
    expect(q('[data-mt-built]')).toBeTruthy();
    // A second turn runs the motion again (a new key), and comes back to 3 x 8.
    const first = g.getAttribute('data-pic-turn');
    await clickSel('[data-mt-turn]');
    expect(q('[data-mt-fig="turn"]').getAttribute('data-mt-fig-size')).toBe('3x8');
    expect(q('.allo-mt-turn-svg').getAttribute('data-pic-turn')).not.toBe(first);
    expect(view.awards).toEqual([]);
  });

  it('reduced motion switches the turn off in CSS, and it runs once, never in a loop', () => {
    const css = document.getElementById('allo-multtable-v4-css').textContent;
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{ \.allo-mt-turn-svg \{ animation: none !important; \} \}/);
    expect(css).toMatch(/\.allo-mt-turn-svg \{[^}]*animation: allo-mt-turn 0\.9s linear 1 both;/);
    expect(css).toMatch(/@keyframes allo-mt-turn \{[^@]*100% \{ transform: rotate\(0deg\) scale\(1\); \}/);
  });

  it('one row and one column still read right', async () => {
    await mount({ lab: built(1, 12) });
    expect(q('[data-mt-view-said]').textContent).toBe('1 group of 12 makes 12.');
    expect(q('[data-mt-view-sum]')).toBeNull();
    await clickSel('[data-mt-view="line"]');
    expect(q('[data-mt-view-said]').textContent).toBe('Start at 0 and make 1 jump of 12. You land on 12.');
    expect(qa('[data-pic-stop]').map((n) => n.textContent)).toEqual(['0', '12']);
    await clickSel('[data-mt-view="area"]');
    expect(q('[data-mt-view-said]').textContent).toBe('A rectangle 1 square tall and 12 squares wide holds 12 squares.');
  });
});

describe('Practice: the fact\'s picture after an answer', () => {
  it('no picture while the question is open or on a retry', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch() });
    expect(q('[data-mt-answer-picture]')).toBeNull();
    await answer(54);
    expect(q('[data-mt-retry]')).toBeTruthy();
    expect(q('[data-mt-answer-picture]')).toBeNull();
  });

  it('first hint: the question as a picture with nothing to count; the second hint is the tool\'s dot picture', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch() });
    await answer(54);
    const pic = q('[data-mt-retry] [data-mt-question-pic]');
    expect(pic.getAttribute('data-mt-question-pic')).toBe('total');
    expect(pic.querySelectorAll('circle').length).toBe(8);
    expect(q('[data-mt-frame-hint]').getAttribute('data-mt-frame-hint')).toBe('7x8');
    expect(pic.textContent).toContain('? in all');
    expect(pic.textContent + ' ' + q('[data-mt-frame-hint]').getAttribute('aria-label')).not.toMatch(/\b56\b/);
    await answer(50);
    expect(q('[data-mt-question-pic]')).toBeNull();
    expect(q('[data-mt-retry] [data-mt-hint-picture]')).toBeTruthy();
  });

  it('first hint for a division: the trays are the rows the question gives; the row size is a "?" and is not drawn', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch({ mode: 'div', divisor: 7 }) });
    await answer(6);
    const pic = q('[data-mt-question-pic]');
    expect(pic.getAttribute('data-mt-question-pic')).toBe('cols');
    expect(pic.querySelectorAll('[data-pic-tray]').length).toBe(7);
    expect(pic.querySelectorAll('circle').length).toBe(0);
    expect(pic.textContent).toContain('56 dots to share');
    expect(pic.textContent).toContain('7 rows');
    expect(pic.textContent).toContain('? in each row');
    expect(pic.textContent + ' ' + pic.querySelector('[role="img"]').getAttribute('aria-label')).not.toMatch(/\b8\b/);
  });

  it('first hint for a missing divisor: one row is given, and the number of rows is a "?" (three open trays, whatever the answer)', async () => {
    for (const [a, b, d] of [[6, 4, 6], [12, 4, 12], [2, 4, 2]]) {
      await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch({ a, b, mode: 'divmiss', divisor: d, form: 'divisor' }) });
      await answer(d === 5 ? 4 : 5);
      const pic = q('[data-mt-question-pic]');
      expect(pic.getAttribute('data-mt-question-pic')).toBe('rows');
      expect(pic.querySelectorAll('[data-pic-tray]').length).toBe(3);
      expect(pic.querySelectorAll('circle').length).toBe(4);
      expect(pic.textContent).toContain('? rows');
      expect(pic.textContent).toContain(a * b + ' in all');
      expect(pic.textContent + ' ' + pic.querySelector('[role="img"]').getAttribute('aria-label')).not.toMatch(new RegExp('\\b' + d + '\\b'));
      await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null;
    }
  });

  it('right first time: the array with its counts, the asked part boxed, and no number line', async () => {
    const view = await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch() });
    await answer(56);
    const pic = q('[data-mt-answer-picture]');
    expect(pic.querySelectorAll('[data-mt-fig="answer"] circle').length).toBe(56);
    expect(pic.querySelector('[data-mt-fig="answer"]').getAttribute('data-mt-fig-size')).toBe('7x8');
    expect(q('[data-mt-answer-said]').textContent).toBe('7 rows of 8 make 56 dots.');
    expect(pic.querySelector('[data-mt-fig-label="total"]').className).toContain('border-2');
    expect(pic.querySelector('[data-mt-fig-label="cols"]').className).not.toContain('border-2');
    expect(q('[data-mt-answer-line]')).toBeNull();
    // XP is what it was before the pictures: the fact, and the First Star badge for a first right answer.
    expect(view.awards).toEqual([['multtable', 5, 'multiplication fact'], ['multtable', 15, 'badge']]);
  });

  it('wrong to the end: the last answer is placed on the fact\'s line, in plain words', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch() });
    await answer(54); await answer(50); await answer(48);
    expect(q('[data-mt-answer-line]').getAttribute('data-mt-answer-line')).toBe('landing');
    expect(q('[data-pic-you]').getAttribute('data-pic-you')).toBe('48');
    expect(q('[data-mt-answer-line-said]').textContent).toBe('48 is 6 jumps of 8. This fact has 7 jumps.');
    expect(q('[data-mt-fig="answer-line"]').textContent).toContain('You said 48');
    expect(qa('[data-mt-fig="answer-line"] [data-pic-stop]').map((n) => n.textContent)).toEqual(['0', '8', '16', '24', '32', '40', '48', '56']);
    // The marker stands at 48 of 56 along the line.
    const stops = qa('[data-mt-fig="answer-line"] [data-pic-stop]').map((n) => Number(n.getAttribute('x')));
    const you = Number(q('[data-pic-you]').getAttribute('points').split(' ')[0].split(',')[0]);
    expect(you).toBeCloseTo(stops[6], 4);
  });

  it('division is the same array read the other way, and a wrong quotient is a number of jumps', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch({ mode: 'div', divisor: 7 }) });
    await answer(6); await answer(6); await answer(9);
    const pic = q('[data-mt-answer-picture]');
    expect(pic.getAttribute('data-mt-answer-picture')).toBe('div');
    expect(pic.querySelector('[data-mt-fig="answer"]').getAttribute('data-mt-fig-size')).toBe('7x8');
    expect(q('[data-mt-answer-said]').textContent).toBe('Share 56 dots into 7 equal rows. Each row gets 8.');
    expect(pic.querySelector('[data-mt-fig-label="cols"]').className).toContain('border-2');
    expect(q('[data-mt-answer-line]').getAttribute('data-mt-answer-line')).toBe('past');
    expect(q('[data-mt-answer-line-said]').textContent).toBe('Counting 9 jumps of 7 gets to 63. Reaching 56 takes 8 jumps.');
    expect(qa('[data-mt-fig="answer-line"] [data-pic-jump]').length).toBe(8);
  });

  it('a missing divisor boxes the rows; a between answer is named as between', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch({ a: 6, b: 4, mode: 'divmiss', divisor: 6, form: 'divisor' }) });
    await answer(6);
    let pic = q('[data-mt-answer-picture]');
    expect(pic.querySelector('[data-mt-fig="answer"]').getAttribute('data-mt-fig-size')).toBe('6x4');
    expect(pic.querySelector('[data-mt-fig-label="rows"]').className).toContain('border-2');
    expect(q('[data-mt-answer-said]').textContent).toBe('Put 24 dots in rows of 4. You get 6 rows.');
    await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null;

    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch({ a: 6, b: 4 }) });
    await answer(22); await answer(22); await answer(22);
    expect(q('[data-mt-answer-line]').getAttribute('data-mt-answer-line')).toBe('between');
    expect(q('[data-mt-answer-line-said]').textContent).toBe('22 is between 20 and 24. Counting by 4s does not stop there.');
  });

  it('a Speed Run shows no picture: nothing answers for the learner and nothing eats the clock', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' }, _multTimer: { active: true, paused: false, endTime: Date.now() + 100000, timeLeft: 100, score: 0, total: 0 } }, challenge: ch() });
    expect(q('[data-mt-explore-pic]').getAttribute('data-mt-explore-pic')).toBe('open');
    await answer(56);
    expect(q('[data-mt-answer-picture]')).toBeNull();
  });
});

describe('bug fixed: dark theme, labels of the strategy array were dark ink on its dark mat', () => {
  const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  it('every label and the split line can be read against the mat the picture draws, in light and in dark', async () => {
    for (const dark of [false, true]) {
      await mount({ ctx: dark ? { theme: 'dark', isDark: true } : {}, lab: { _multExt: { mtTab: 'practice' } }, challenge: ch() });
      await answer(54); await answer(50);
      const hintLine = q('[data-mt-hint-picture] line[stroke-dasharray]');
      const hintMat = q('[data-mt-hint-picture] linearGradient[id^="mt-mat-"] stop').getAttribute('stop-color');
      expect(ratio(hintLine.getAttribute('stroke'), hintMat), 'hint split line, dark=' + dark).toBeGreaterThanOrEqual(3);
      await answer(50);
      const svg = q('[data-fact-strategy-array]');
      const mat = svg.querySelector('linearGradient[id^="mt-mat-"] stop').getAttribute('stop-color');
      const texts = [...svg.querySelectorAll('text')];
      expect(texts.length).toBe(3);
      for (const tx of texts) expect(ratio(tx.getAttribute('fill'), mat), tx.textContent + ', dark=' + dark).toBeGreaterThanOrEqual(4.5);
      expect(ratio(svg.querySelector('line[stroke-dasharray]').getAttribute('stroke'), mat), 'split line, dark=' + dark).toBeGreaterThanOrEqual(3);
      await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null;
    }
  });
});

describe('Patterns: the rule as a picture, and an open question stays hidden', () => {
  const pat = (id) => ({ _multExt: { mtTab: 'patterns', patternId: id } });

  it('square numbers are drawn as squares of tiles', async () => {
    await mount({ lab: pat('squares') });
    expect(q('[data-mt-pattern-pic]').getAttribute('data-mt-pattern-pic')).toBe('squares');
    expect(qa('[data-pic-square]').length).toBe(6);
    expect(qa('[data-mt-fig="pattern-squares"] [data-pic-value]').map((n) => n.textContent)).toEqual(['1', '4', '9', '16', '25', '36']);
    // 1 + 4 + 9 + 16 + 25 + 36 tiles, plus six outlines and the mat.
    expect(qa('[data-mt-fig="pattern-squares"] rect').length).toBe(91 + 6 + 1);
    // The card sits above the table now, next to the chips that drive it.
    const card = q('[data-mt-pattern-card]'), table = host.querySelector('[role="tabpanel"] table');
    expect(card.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('an open square is a dashed outline with "?", with no tiles to count', async () => {
    await mount({ lab: pat('squares'), challenge: ch({ a: 4, b: 4 }) });
    expect(qa('[data-mt-fig="pattern-squares"] [data-pic-value]').map((n) => n.textContent)).toEqual(['1', '4', '9', '?', '25', '36']);
    expect(qa('[data-mt-fig="pattern-squares"] rect').length).toBe(91 - 16 + 6 + 1);
    expect(q('[data-mt-fig="pattern-squares"] [role="img"]').getAttribute('aria-label')).toContain('4 × 4 = ?');
    expect(q('[data-mt-fig="pattern-squares"] [role="img"]').getAttribute('aria-label')).not.toMatch(/\b16\b/);
  });

  it('a factor pattern is a skip-count line of that row, with the open fact as "?"', async () => {
    await mount({ lab: pat('nines'), challenge: ch({ a: 9, b: 7 }) });
    expect(q('[data-mt-pattern-pic]').getAttribute('data-mt-pattern-pic')).toBe('line');
    const vals = qa('[data-mt-fig="pattern-line"] [data-pic-stop]').map((n) => n.textContent);
    expect(vals).toEqual(['0', '9', '18', '27', '36', '45', '54', '?', '72', '81', '90', '99', '108']);
    expect(q('[data-mt-fig="pattern-line"] [role="img"]').getAttribute('aria-label')).not.toMatch(/\b63\b/);
  });

  it('5s + 2s is the split array, and it moves off an open 7 x 8', async () => {
    await mount({ lab: pat('distributive') });
    expect(q('[data-mt-fig="pattern-split"]').getAttribute('data-mt-fig-size')).toBe('7x8');
    expect(qa('[data-mt-fig="pattern-split"] circle[data-pic-part="a"]').length).toBe(40);
    expect(qa('[data-mt-fig="pattern-split"] circle[data-pic-part="b"]').length).toBe(16);
    await React.act(async () => { root.unmount(); }); root = null; host.remove(); host = null;
    await mount({ lab: pat('distributive'), challenge: ch() });
    expect(q('[data-mt-fig="pattern-split"]').getAttribute('data-mt-fig-size')).toBe('7x6');
    expect(q('[data-mt-pattern-card]').textContent).not.toMatch(/\b56\b/);
  });
});
