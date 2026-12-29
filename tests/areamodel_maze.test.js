// Area Model: the Area Maze tab. Rectangles that touch share a whole side; a few
// lengths and areas are printed and the "?" follows from them. The puzzles are
// generated, so an independent solver (it knows only "area = side × side" and
// "whole = part + part") proves each one has an answer that the clues force.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_areamodel.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null, C = null, errors = [];
beforeEach(() => {
  resetStemLab();
  C = loadTool(FILE, 'areamodel')._core;
  errors = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy({ measureText: () => ({ width: 20 }) }, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } }));
});
afterEach(async () => {
  if (root) await React.act(async () => { root.unmount(); });
  root = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

async function mount(seed, extra) {
  const out = { latest: null, award: vi.fn(), announce: vi.fn() };
  function App() {
    const [state, setState] = React.useState({ _areamodel: Object.assign({ viewMode: 'maze' }, seed) });
    out.latest = state._areamodel;
    return window.StemLab._registry.areamodel.render(makeCtx(Object.assign({ toolData: state, setToolData: setState, awardXP: out.award, announceToSR: out.announce, gradeLevel: '4th Grade' }, extra || {})));
  }
  if (root) await React.act(async () => { root.unmount(); });
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return out;
}
const q = (sel) => document.querySelector(sel);
const qa = (sel) => [...document.querySelectorAll(sel)];
async function click(el) { await React.act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); }
async function type(value) {
  const el = q('#am-maze-input'), set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  await React.act(async () => { set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
async function answer(value, blank) {
  if (blank) await click(q(`[data-maze-blank="${blank}"]`));
  await type(value);
  await click(q('[data-maze-check]'));
}
const val = (m, id) => { const v = C.mazeVal(m, id); return C.mixedStr(v.n, v.d); };

function solve(m) {
  const L = m.lines.map((l) => (l.given ? l.n / l.d : null)), A = m.rects.map((r) => (r.given ? r.area : null));
  for (let go = true; go;) {
    go = false;
    m.rects.forEach((r, i) => {
      if (A[i] != null && L[r.w] != null && L[r.h] == null) { L[r.h] = A[i] / L[r.w]; go = true; }
      if (A[i] != null && L[r.h] != null && L[r.w] == null) { L[r.w] = A[i] / L[r.h]; go = true; }
      if (A[i] == null && L[r.h] != null && L[r.w] != null) { A[i] = L[r.w] * L[r.h]; go = true; }
    });
    m.totals.forEach((t) => {
      if (L[t.a] != null && L[t.b] == null) { L[t.b] = t.v - L[t.a]; go = true; }
      if (L[t.b] != null && L[t.a] == null) { L[t.a] = t.v - L[t.b]; go = true; }
    });
  }
  return { L, A };
}

describe('area maze puzzles', () => {
  it.each([1, 2, 3, 4])('level %i: the clues force the answer, along a chain of whole numbers', (level) => {
    const kinds = new Set();
    for (let n = 1; n <= 1500; n++) {
      const m = C.mazeGen(level, n), s = solve(m), goal = C.mazeVal(m, m.goal), gi = Number(m.goal.slice(1));
      expect(C.mazeKnows(m, {}, m.goal), m.key).toBe(false);
      m.lines.forEach((l, i) => expect(s.L[i], m.key + ' line ' + i).toBeCloseTo(l.n / l.d, 9));
      expect(m.goal[0] === 'A' ? s.A[gi] : s.L[gi], m.key).toBeCloseTo(goal.n / goal.d, 9);
      const notes = {};
      for (let st = C.mazeNext(m, notes); st; st = C.mazeNext(m, notes)) {
        expect(C.mazeVal(m, st.q).d, m.key).toBe(1);
        notes[st.q] = true;
        kinds.add(st.kind);
      }
      expect(notes[m.goal], m.key).toBe(true);
      expect(Object.keys(notes)).toHaveLength(m.steps.length);
      expect(m.lines.some((l) => l.d > 1), m.key).toBe(level === 4);
    }
    expect(kinds.has('sub')).toBe(level === 3);
    expect(kinds.has('scale')).toBe(level === 4);
  });

  it('a level and a number always open the same maze; damaged values open a real one', () => {
    expect(C.mazeGen(3, 77)).toEqual(C.mazeGen(3, 77));
    expect(C.mazeGen(3, 77)).not.toEqual(C.mazeGen(3, 78));
    expect(C.mazeGen('x', null).key).toBe('maze:1:1');
    expect(C.mazeGen(9, 1e9).key).toBe('maze:4:' + C.MAZE_MAX);
  });

  it('rectangles never overlap, and only neighbours in the chain touch along an edge', () => {
    for (const level of C.MAZE_LEVELS) for (let n = 1; n <= 300; n++) {
      const box = C.mazeLayout(C.mazeGen(level, n), (v) => 10 + v, (v) => 10 + v);
      box.forEach((a, i) => box.slice(i + 1).forEach((b, j) => {
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        expect(ox > 1e-9 && oy > 1e-9, `${level}-${n} overlap`).toBe(false);
        if (j > 0) expect((ox > 1e-9 && oy > -1e-9) || (oy > 1e-9 && ox > -1e-9), `${level}-${n} touch`).toBe(false);
      }));
    }
  });
});

describe('area maze: named mistakes', () => {
  const code = (m, notes, id, x) => C.mazeCheck(m, notes, id, String(x)).code;
  it('division link: area as a side, subtracting, multiplying, the known side, and a multiply-back check', () => {
    const m = C.mazeGen(1, 1); // 63 and 9 give 7; 56 and 7 give 8
    expect(['63', '54', '567', '9', '8', '6', 'x', ''].map((x) => code(m, {}, 'L1', x))).toEqual(['maze_area_as_side', 'maze_subtracted', 'maze_multiplied', 'maze_known_side', 'maze_too_long', 'maze_too_short', 'not_number', 'not_number']);
    expect(code(m, {}, 'L1', 7)).toBe('ok');
    expect(code(m, {}, 'L1', '7 cm')).toBe('ok');
    expect(code(m, {}, 'L2', '7.99')).toBe('maze_not_ready');
    expect(C.mazeCheck(m, {}, 'L2', '5').v.need).toBe('L1');
    expect(code(m, {}, 'L2', 8)).toBe('ok');
  });
  const find = (level, test) => { for (let n = 1; n < 500; n++) { const m = C.mazeGen(level, n), st = m.steps.find(test); if (st) return [m, st, Object.fromEntries(m.steps.slice(0, m.steps.indexOf(st)).map((x) => [x.q, true]))]; } throw new Error('no maze'); };
  it('whole-length link: whole for part, adding, too big and too small', () => {
    const [m, st, notes] = find(3, (x) => x.kind === 'sub'), T = m.totals[st.t].v, s = m.lines[st.s].n, want = C.mazeVal(m, st.q).n;
    expect([T, T + s, s].map((x) => code(m, notes, st.q, x))).toEqual(['maze_total', 'maze_added_total', 'maze_known_side']);
    expect(code(m, notes, st.q, want + 0.5)).toBe('maze_total_big');
    expect(code(m, notes, st.q, want - 0.5)).toBe('maze_total_small');
  });
  it('comparing link: additive thinking and the wrong direction are named', () => {
    const [m, st, notes] = find(4, (x) => x.kind === 'scale' && x.grow && x.k === 2);
    const s = m.lines[st.s].n, A1 = m.rects[st.from].area, A2 = m.rects[st.r].area;
    expect(code(m, notes, st.q, s)).toBe('maze_same_side');
    expect(code(m, notes, st.q, s + A2 - A1)).toBe('maze_added_diff');
    expect(code(m, notes, st.q, C.mixedStr(...(s % 2 ? [s, 2] : [s / 2, 1])))).toBe('maze_wrong_way');
    // The shared side may still be worked out, as a fraction.
    const sh = 'L' + st.share;
    expect(C.mazeVal(m, sh).d).toBeGreaterThan(1);
    expect(code(m, notes, sh, val(m, sh))).toBe('ok');
  });
  it('area link: adding the sides, the perimeter and one side', () => {
    const [m, st, notes] = find(2, (x) => x.kind === 'mul'), a = m.lines[m.rects[st.r].w].n, b = m.lines[m.rects[st.r].h].n;
    expect([a + b, 2 * (a + b), a, a * b + 1, a * b].map((x) => code(m, notes, st.q, x))).toEqual(['maze_added_sides', 'maze_perimeter', 'maze_one_side', 'maze_area_check', 'ok']);
  });
  it('every named mistake has its own text, a teacher label and an entry in the shared catalogue', async () => {
    const src = (await import('node:fs')).readFileSync(FILE, 'utf8');
    const codes = [...new Set([...src.matchAll(/out\('(maze_\w+)'|\? '(maze_\w+)' : '(maze_\w+)'/g)].flatMap((x) => x.slice(1).filter(Boolean)))];
    expect(codes.length).toBeGreaterThanOrEqual(18);
    for (const c of codes) {
      expect(src, c).toContain(`'stem.areamodel.m_${c}'`);
      expect(src.split(`case '${c}'`).length - 1, c).toBe(2);
      expect(window.AreaModelPure.diagnoseMisconception({}, { code: c }).title, c).not.toBe('Recheck the area model regions');
    }
  });
});

describe('area maze tab', () => {
  it('opens at the level for the grade, and hides everything still unknown', async () => {
    for (const [grade, level] of [['3rd Grade', 1], ['4th Grade', 2], ['5th Grade', 3], ['7th Grade', 4]]) {
      await mount({}, { gradeLevel: grade });
      const m = C.mazeGen(level, 1);
      expect(q('[data-maze]').dataset.maze).toBe(m.key);
      expect(qa('[data-maze-blank]').map((b) => b.dataset.mazeBlank)).toEqual(C.mazeBlanks(m));
      expect(qa('[data-maze-pill][data-maze-state="blank"]').every((g) => /^\??$/.test(g.textContent))).toBe(true);
      expect(q('#am-maze-desc').textContent).not.toContain('Found:');
    }
    expect(errors).toEqual([]);
  });

  it('solving link by link writes each length on the picture and earns points once per maze', async () => {
    const m = C.mazeGen(2, 2), out = await mount({ maze: { level: 2, num: 2, key: 'maze:2:2' } });
    for (const st of m.steps.slice(0, -1)) {
      await answer(val(m, st.q), st.q);
      expect(q(`[data-maze-pill="${st.q}"]`).dataset.mazeState).toBe('found');
      expect(q(`[data-maze-pill="${st.q}"]`).textContent).toBe(val(m, st.q) + ' cm');
      expect(out.latest.mazeSolved || 0).toBe(0);
    }
    expect(q('[data-maze-trail]').dataset.mazeTrail).toBe(String(m.steps.length - 1));
    await answer(val(m, m.goal));
    expect(q('[data-maze-done]').dataset.mazeDone).toBe('solved');
    expect(out.latest.mazeSolved).toBe(1);
    expect(out.award.mock.calls.filter((c) => c[0] === 'areamodel')).toHaveLength(1);
    expect(out.latest.creditKeys).toEqual(['maze:2:2']);
    // The same maze again: solved, but no second credit.
    const again = await mount({ maze: { level: 2, num: 2, key: 'maze:2:2' }, creditKeys: ['maze:2:2'], mazeSolved: 1 });
    await answer(val(m, m.goal));
    expect(q('[data-maze-done]').textContent).toContain('already earned points');
    expect(again.latest.mazeSolved).toBe(1);
    expect(again.award).not.toHaveBeenCalled();
    expect(errors).toEqual([]);
  });

  it('sends only a parsed answer for the selected blank, and only when a learner requests an enabled hint', async () => {
    const m = C.mazeGen(2, 2), sel = m.steps[0].q;
    const getHint = vi.fn((tool, question, wrong, correct, attempts, cb) => cb('Try the next step.'));
    const seed = { maze: { level: 2, num: 2, key: m.key, sel, tries: 2 } };
    await mount(seed, { getHint, aiHintsEnabled: false });
    expect(q('[data-ai-hint-button]')).toBeNull();
    expect(q('[data-maze-hint]')).not.toBeNull();
    await mount(seed, { getHint, aiHintsEnabled: true, aiAvailable: false });
    expect(q('[data-ai-hint-button]')).toBeNull();
    await mount(seed, { getHint, aiHintsEnabled: true });
    await type('PRIVATE_NOTE 12');
    expect(getHint).not.toHaveBeenCalled();
    await click(q('[data-ai-hint-button]'));
    expect(getHint).toHaveBeenCalledOnce();
    expect(JSON.stringify(getHint.mock.calls[0])).not.toContain('PRIVATE_NOTE');
    expect(getHint.mock.calls[0][2]).toBe('');
    expect(getHint.mock.calls[0][3]).toBe(val(m, sel) + (sel.startsWith('A') ? ' cm²' : ' cm'));
    expect(q('[data-ai-hint="ai"]').textContent).toBe('Try the next step.');
    await mount(seed, { getHint, aiHintsEnabled: true });
    await type('15/2 cm');
    await click(q('[data-ai-hint-button]'));
    expect(getHint.mock.calls[1][2]).toBe('7 1/2');
    expect(C.mazeParse('1'.repeat(400) + '/' + '1'.repeat(400))).toBeNull();
    expect(C.mazeParse('1/0')).toBeNull();
    expect(C.mazeParse('5/2 cm²')).toEqual({ num: 5, den: 2 });
  });

  it('a wrong try names what to find first, is logged once, and hints point at the next link', async () => {
    const m = C.mazeGen(2, 2), out = await mount({ maze: { level: 2, num: 2, key: 'maze:2:2' } });
    await answer('99');
    expect(q('[data-maze-code]').dataset.mazeCode).toBe('maze_not_ready');
    expect(q('[data-maze-code]').textContent).toContain('first find the');
    expect(q('#am-maze-input').getAttribute('aria-describedby')).toBe('am-maze-note');
    expect(out.latest.missedLog).toHaveLength(1);
    expect(q('[data-maze-show]')).toBeNull();
    for (let i = 0; i < 3; i++) await click(q('[data-maze-hint]'));
    expect(q('[data-maze-hints]').dataset.mazeHints).toBe('3');
    expect(q('[data-maze-hint]').disabled).toBe(true);
    expect(new RegExp('\\b' + val(m, m.steps[0].q) + '\\b').test(q('[data-maze-hints]').textContent)).toBe(false);
    await answer(val(m, m.steps[0].q), m.steps[0].q);
    expect(q('[data-maze-hints]')).toBeNull(); // the next link starts a fresh ladder
    expect(out.latest.missedLog).toHaveLength(1);
  });

  it('shown steps earn nothing, and a teacher can turn them off', async () => {
    const seed = { maze: { level: 1, num: 1, key: 'maze:1:1', tries: 2 } };
    const out = await mount(seed);
    await click(q('[data-maze-show]'));
    expect(out.latest.maze.shown).toEqual({ L1: true });
    await answer('8');
    expect(q('[data-maze-done]').dataset.mazeDone).toBe('shown');
    expect(q('[data-maze-done]').textContent).toContain('earns no points');
    expect(out.latest.mazeSolved || 0).toBe(0);
    expect(out.award).not.toHaveBeenCalled();
    await mount({ ...seed, teacher: { noReveal: true } });
    expect(q('[data-maze-show]')).toBeNull();
    expect(document.body.textContent).toContain('Your teacher turned off answer reveals');
  });

  it('a maze number opens the same maze, and a new maze drops the old work', async () => {
    const out = await mount({ maze: { level: 1, num: 1, key: 'maze:1:1', notes: { L1: true } } });
    const el = q('#am-maze-num'), set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await React.act(async () => { set.call(el, '48a1'); el.dispatchEvent(new Event('input', { bubbles: true })); });
    await click(q('[data-maze-open]'));
    expect(q('[data-maze]').dataset.maze).toBe('maze:1:481');
    expect(qa('[data-maze-found]')).toHaveLength(0);
    await click(q('[data-maze-level="3"]'));
    expect(out.latest.maze.level).toBe(3);
    // Work saved under another maze's key is ignored.
    await mount({ maze: { level: 2, num: 5, key: 'maze:1:1', notes: { L1: true, L2: true, L3: true } } });
    expect(qa('[data-maze-found]')).toHaveLength(0);
  });

  it('damaged saves still draw a maze, in every theme', async () => {
    for (const maze of [null, 7, 'x', [], { level: 'a', num: {}, notes: 5, sel: 9, draft: {}, hints: 'q' }, { level: 4, num: -3 }]) {
      for (const theme of [{}, { isDark: true, theme: 'dark' }, { isContrast: true, theme: 'contrast' }]) {
        await mount({ maze }, theme);
        expect(q('[data-maze-svg]'), JSON.stringify(maze)).toBeTruthy();
      }
    }
    expect(errors).toEqual([]);
  });
});
