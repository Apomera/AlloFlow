import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Multiplication Table visuals, second pass (2026-11-29): a "Share it" view that deals a built fact's dots
// into rows one round at a time; a strategy array that fits a phone; a 12-jump number line that keeps 12 px
// text at 320 px; a factor rainbow once every factor pair is found.
// MULTTABLE_DEEP_SRC points the suite at another copy (start_r2.js has none of this: these blocks fail there).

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
async function clickText(text) {
  const el = qa('button').find((b) => (b.textContent || '').includes(text));
  expect(el, 'button ' + text).toBeTruthy();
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
const ch = (over) => Object.assign({ a: 7, b: 8, mode: 'mult', divisor: null, source: 'tool', id: 'q1' }, over || {});
const built = (a, b) => ({ _multExt: { mtTab: 'visual', visualA: a, visualB: b, visualPred: { key: a + 'x' + b, built: true, committed: null } } });
const ALL = []; for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) ALL.push([a, b]);

describe('Share it: dealing dots into rows (pure)', () => {
  it('each round puts one dot in every row; the last round is the array of the fact', () => {
    for (const [a, b] of ALL) {
      const p = P.factAnswer({ a, b, mode: 'mult' });
      let prevPlaced = -1;
      for (let k = 0; k <= b; k++) {
        const s = P.picShare(p, a, k);
        expect(s.each).toBe(b);
        expect(s.rounds).toBe(b);
        expect(s.placed.length).toBe(k * a);
        expect(s.left).toBe(p - k * a);
        expect(s.pile.length).toBe(s.left);
        expect(s.placed.length + s.pile.length).toBe(p);
        // Every row holds the same number after each round: that is what "share equally" means.
        for (let r = 0; r < a; r++) expect(s.placed.filter((d) => d.r === r).length).toBe(k);
        expect(s.placed.length - prevPlaced).toBe(k === 0 ? 1 : a);
        prevPlaced = s.placed.length;
        expect(s.done).toBe(k === b);
      }
      const last = P.picShare(p, a, b), arr = P.picArray(a, b);
      expect(last.placed.map((d) => d.x + ',' + d.y).sort()).toEqual(arr.beads.map((d) => d.x + ',' + d.y).sort());
    }
  });

  it('round k is the k-th column, and the pile keeps its size on the page', () => {
    const s = P.picShare(56, 7, 3);
    expect([...new Set(s.placed.map((d) => d.round))].sort()).toEqual([1, 2, 3]);
    for (const d of s.placed) expect(d.round).toBe(d.c + 1);
    expect(P.picShare(56, 7, 0).pileH).toBe(P.picShare(56, 7, 8).pileH);
  });

  it('hostile values are clamped, and a total that does not share equally draws nothing', () => {
    expect(P.picShare(56, 7, -3).dealt).toBe(0);
    expect(P.picShare(56, 7, 99).dealt).toBe(8);
    expect(P.picShare(56, 7, 'x').dealt).toBe(0);
    expect(P.picShare(57, 7, 1)).toBeNull();
    expect(P.picShare(200, 7, 1)).toBeNull();
    expect(P.picShare(0, 7, 1)).toBeNull();
  });
});

describe('Share it: the sixth view of a built fact', () => {
  it('starts with every dot in the pile, deals one round at a time, and ends at total ÷ rows', async () => {
    const view = await mount({ lab: built(7, 8) });
    await clickSel('[data-mt-view="share"]');
    const fig = () => q('[data-mt-fig="share"]');
    expect(fig().getAttribute('data-mt-share')).toBe('0/8');
    expect(qa('[data-mt-fig="share"] [data-pic-pile]').length).toBe(56);
    expect(qa('[data-mt-fig="share"] [data-pic-dealt]').length).toBe(0);
    expect(q('[data-mt-share-deal]').disabled).toBe(false);
    expect(q('[data-mt-share-reset]').disabled).toBe(true);

    await clickSel('[data-mt-share-deal]');
    expect(fig().getAttribute('data-mt-share')).toBe('1/8');
    expect(qa('[data-mt-fig="share"] [data-pic-dealt]').length).toBe(7);
    expect(qa('[data-mt-fig="share"] [data-pic-pile]').length).toBe(49);
    // The round just dealt is drawn as rings, so it differs by shape as well as by color.
    expect(qa('[data-mt-fig="share"] [data-pic-dealt][data-pic-part="b"]').length).toBe(7);
    expect(view.ann.at(-1)).toContain('Each row has 1');
    expect(view.ann.at(-1)).toContain('49 left');

    await clickSel('[data-mt-share-deal]');
    expect(qa('[data-mt-fig="share"] [data-pic-dealt][data-pic-part="b"]').length).toBe(7);
    expect(qa('[data-mt-fig="share"] [data-pic-dealt][data-pic-part="a"]').length).toBe(7);
    expect(q('[data-mt-view-said="share"]').textContent).toContain('42 left');

    await clickSel('[data-mt-share-all]');
    expect(fig().getAttribute('data-mt-share')).toBe('8/8');
    expect(qa('[data-mt-fig="share"] [data-pic-pile]').length).toBe(0);
    expect(qa('[data-mt-fig="share"] [data-pic-dealt]').length).toBe(56);
    expect(q('[data-mt-share-deal]').disabled).toBe(true);
    expect(q('[data-mt-view-said="share"]').textContent).toContain('56 ÷ 7 = 8');
    expect(fig().querySelector('[role="img"]').getAttribute('aria-label')).toContain('Each of the 7 rows has 8');

    await clickSel('[data-mt-share-reset]');
    expect(fig().getAttribute('data-mt-share')).toBe('0/8');
    // Looking and dealing earn nothing.
    expect(view.awards).toEqual([]);
  });

  it('a new fact starts the deal again', async () => {
    const view = await mount({ lab: built(3, 4) });
    await clickSel('[data-mt-view="share"]');
    await clickSel('[data-mt-share-all]');
    expect(q('[data-mt-fig="share"]').getAttribute('data-mt-share')).toBe('4/4');
    await act(() => view.setLab(built(6, 4)));
    expect(q('[data-mt-fig="share"]').getAttribute('data-mt-share')).toBe('0/4');
    expect(qa('[data-mt-fig="share"] [data-pic-pile]').length).toBe(24);
  });

  it('one row: the words say "the row", and 12 ÷ 1 = 12', async () => {
    await mount({ lab: built(1, 12) });
    await clickSel('[data-mt-view="share"]');
    await clickSel('[data-mt-share-all]');
    expect(q('[data-mt-view-said="share"]').textContent).toContain('12 ÷ 1 = 12');
    expect(q('[data-mt-view-said="share"]').textContent).not.toMatch(/1 rows/);
  });

  it('only a built fact has a Share view; the empty frame shows no total', async () => {
    await mount({ lab: { _multExt: { mtTab: 'visual', visualA: 7, visualB: 8 } } });
    expect(q('[data-mt-view="share"]')).toBeNull();
    expect(q('[data-mt-fig="share"]')).toBeNull();
  });
});

describe('the strategy array fits a phone (it used to have a min-width of cols × 26 + 90)', () => {
  it('geometry: every size fits a 310-unit-wide picture, beads in fives, labels inside the picture', () => {
    for (const [r, c] of ALL) {
      for (const split of [...new Set([Math.min(5, r), Math.max(1, Math.floor(r / 2)), 1])]) {
        const g = P.picStrategyArray(r, c, split, { labelChars: (c + ' in each row').length });
        expect(g.beads.length).toBe(r * c);
        expect(g.beads.filter((d) => d.part === 'first').length).toBe(split * c);
        // 310 units drawn 174 px wide (a 320 px phone in the dark shell, measured) keeps 22-unit text at 12 px or more.
        expect(g.w).toBeLessThanOrEqual(310);
        expect(g.font * 174 / g.w).toBeGreaterThanOrEqual(12);
        expect(Math.min(...g.beads.map((d) => d.x)) - g.r).toBeGreaterThan(0);
        expect(Math.max(...g.beads.map((d) => d.x)) + g.r).toBeLessThan(g.sideX);
        expect(g.sideX + g.font * 1.3).toBeLessThanOrEqual(g.w);
        expect(g.labelW).toBeLessThanOrEqual(g.w);
        expect(g.labelY).toBeLessThan(g.h);
      }
    }
    const g = P.picStrategyArray(7, 12, 5);
    const xs = [...new Set(g.beads.map((d) => d.x))].sort((x, y) => x - y);
    expect(xs.slice(1).map((x, i) => (x - xs[i] > g.cell ? 'wide' : 'near')).join(' ')).toBe('near near near near wide near near near near wide near');
    expect(g.cutY).toBeGreaterThan(Math.max(...g.beads.filter((d) => d.part === 'first').map((d) => d.y)));
    expect(g.cutY).toBeLessThan(Math.min(...g.beads.filter((d) => d.part === 'second').map((d) => d.y)));
  });

  it('the rendered array has no min-width and draws what the split buttons say', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' } }, challenge: ch({ a: 7, b: 12 }) });
    await answer(50); await answer(51); await answer(52);
    const svg = q('[data-fact-strategy-array]');
    expect(svg).toBeTruthy();
    expect(svg.style.minWidth).toBe('');
    expect(svg.style.width).toBe('100%');
    expect(qa('[data-fact-strategy-array] circle[data-strategy-part="first"]').length).toBe(5 * 12);
    expect(qa('[data-fact-strategy-array] circle[data-strategy-part="second"]').length).toBe(2 * 12);
    for (const tx of qa('[data-fact-strategy-array] text')) expect(Number(tx.getAttribute('font-size'))).toBeGreaterThanOrEqual(22);
    // The array no longer scrolls, so its wrapper is no longer a focusable scroll region.
    expect(svg.closest('[role="region"]')).toBeNull();
  });
});

describe('the 12-jump number line keeps its words at 12 px or more on a 320 px phone', () => {
  it('with more than 9 jumps, every stop is ticked and every other jump is numbered, the last always', () => {
    for (let j = 1; j <= 12; j++) {
      const m = P.picLine(j, 7);
      expect(m.stops.length).toBe(j + 1);
      const numbered = m.stops.filter((s) => s.k > 0 && s.jumpLabel).map((s) => s.k);
      if (j <= 9) expect(numbered).toEqual(Array.from({ length: j }, (_, i) => i + 1));
      else {
        expect(numbered.at(-1)).toBe(j);
        // No two numbered jumps side by side.
        expect(numbered.slice(1).every((k, i) => k - numbered[i] === 2)).toBe(true);
        expect(numbered.length).toBe(Math.ceil(j / 2));
      }
    }
  });

  it('every text in a 12-jump line is drawn at 15 or more in a 240-unit picture, so 200 px wide keeps 12 px', async () => {
    await mount({ lab: built(12, 9) });
    await clickSel('[data-mt-view="line"]');
    const texts = qa('[data-mt-fig="line"] text');
    expect(texts.length).toBeGreaterThan(0);
    for (const tx of texts) expect(Number(tx.getAttribute('font-size'))).toBeGreaterThanOrEqual(15);
    expect(Number(q('[data-mt-fig="line"] svg').getAttribute('viewBox').split(' ')[2])).toBeLessThanOrEqual(240);
    expect(qa('[data-mt-fig="line"] [data-pic-jump-n]').map((n) => n.textContent)).toEqual(['2', '4', '6', '8', '10', '12']);
    // All 13 stops keep their value and their tick.
    expect(qa('[data-mt-fig="line"] [data-pic-stop]').map((n) => n.textContent)).toEqual(Array.from({ length: 13 }, (_, k) => String(k * 9)));
    expect(qa('[data-mt-fig="line"] [data-pic-jump]').length).toBe(12);
  });

  it('the Patterns line (always 12 jumps) also keeps 15', async () => {
    await mount({ lab: { _multExt: { mtTab: 'patterns', patternId: 'nines' } } });
    const texts = qa('[data-mt-fig="pattern-line"] text');
    expect(texts.length).toBeGreaterThan(0);
    for (const tx of texts) expect(Number(tx.getAttribute('font-size'))).toBeGreaterThanOrEqual(15);
  });
});

describe('factor rainbow: arcs join the two factors of each pair, once every pair is found', () => {
  it('pure: the arcs are exactly the factor pairs, nested, with a square root joined to itself', () => {
    for (let n = 1; n <= 100; n++) {
      const r = P.factorRainbow(n);
      expect(r.factors).toEqual(P.factorsOf(n));
      expect(r.arcs.map((a) => [a.a, a.b])).toEqual(P.factorPairs(n));
      for (const a of r.arcs) {
        expect(a.a * a.b).toBe(n);
        expect(r.factors[a.from]).toBe(a.a);
        expect(r.factors[a.to]).toBe(a.b);
        expect(a.from + a.to).toBe(r.factors.length - 1);
        expect(a.self).toBe(a.a === a.b);
      }
    }
    expect(P.factorRainbow(97).arcs.length).toBe(1);
    expect(P.factorRainbow(36).arcs.filter((a) => a.self).map((a) => a.a)).toEqual([6]);
  });

  const fx = (over) => ({ _multExt: { mtTab: 'factors', fx: Object.assign({ n: 12, pred: 'composite', found: [[1, 12], [2, 6]], tests: [], checks: 0, complete: false, revealed: false }, over || {}) } });
  it('is hidden while pairs are still being found, so it cannot list the missing factors', async () => {
    await mount({ lab: fx() });
    expect(q('[data-mt-rainbow]')).toBeNull();
  });
  it('appears when the number is complete, with one arc per pair and every factor labeled', async () => {
    await mount({ lab: fx({ found: [[1, 12], [2, 6], [3, 4]], complete: true }) });
    const rb = q('[data-mt-rainbow]');
    expect(rb).toBeTruthy();
    expect(qa('[data-mt-rainbow] [data-pic-arc]').map((n) => n.getAttribute('data-pic-arc'))).toEqual(['1x12', '2x6', '3x4']);
    expect(qa('[data-mt-rainbow] text').map((n) => n.textContent)).toEqual(['1', '2', '3', '4', '6', '12']);
    for (const tx of qa('[data-mt-rainbow] text')) expect(Number(tx.getAttribute('font-size'))).toBeGreaterThanOrEqual(15);
    expect(rb.querySelector('[role="img"]').getAttribute('aria-label')).toContain('1 and 12');
  });
});

describe('the fluency game and Speed Run stay free of pictures', () => {
  it('a Speed Run shows no Share view and no strategy array', async () => {
    await mount({ lab: { _multExt: { mtTab: 'practice' }, _multTimer: { active: true, paused: false, endTime: Date.now() + 100000, timeLeft: 100, score: 0, total: 0 } }, challenge: ch() });
    await answer(56);
    expect(q('[data-mt-fig="share"]')).toBeNull();
    expect(q('[data-fact-strategy-array]')).toBeNull();
  });
});
