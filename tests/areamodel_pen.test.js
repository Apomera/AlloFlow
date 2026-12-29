// Area Model: the Pen Builder tab. A fence goes around a rectangle of grass, so the
// same fence can hold different areas and the same area can need different fences.
// Every puzzle is checked against a plain count of rails and squares.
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
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
});
afterEach(async () => {
  if (root) await React.act(async () => { root.unmount(); });
  root = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

async function mount(seed, extra) {
  const out = { latest: null, award: vi.fn(), said: [] };
  function App() {
    const [state, setState] = React.useState({ _areamodel: Object.assign({ viewMode: 'pen' }, seed) });
    out.latest = state._areamodel;
    return window.StemLab._registry.areamodel.render(makeCtx(Object.assign({ toolData: state, setToolData: setState, awardXP: out.award, announceToSR: (m) => out.said.push(String(m)), gradeLevel: '4th Grade' }, extra || {})));
  }
  if (root) await React.act(async () => { root.unmount(); });
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return out;
}
const q = (sel) => document.querySelector(sel);
const click = (el) => React.act(async () => { expect(el).toBeTruthy(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const code = () => (q('[data-pen-code]') ? q('[data-pen-code]').getAttribute('data-pen-code') : null);
async function build(w, d) {
  for (const [axis, goal] of [['w', w], ['d', d]]) for (let i = 0; i < 25; i++) {
    const now = parseInt(q(`[data-pen-size="${axis}"]`).textContent, 10);
    if (now === goal) break;
    await click(q(`[data-pen-step="${axis}${now < goal ? '+' : '-'}"]`));
  }
}
// Counts fence and grass one meter at a time: no formula shared with the tool.
function count(kind, w, d) {
  let fence = 0, grass = 0;
  for (let x = 0; x < w; x++) for (let y = 0; y < d; y++) {
    grass++;
    if (y === 0 && kind !== 'wall') fence++;
    if (y === d - 1) fence++;
    if (x === 0) fence++;
    if (x === w - 1) fence++;
  }
  return { fence, grass };
}
const seedOf = (level, test) => { for (let n = 1; n < 3000; n++) { const p = C.penGen(level, n); if (test(p)) return p; } throw new Error('no such pen'); };

describe('generated pens', () => {
  it('have an answer that counting rails and squares confirms, at every level', () => {
    const keys = new Set();
    for (let level = 1; level <= 4; level++) for (let n = 1; n <= 400; n++) {
      const p = C.penGen(level, n), best = C.penBest(p);
      if (keys.has(p.key)) continue;
      keys.add(p.key);
      const fits = [];
      for (let w = 1; w <= p.field; w++) for (let d = 1; d <= p.deep; d++) {
        const c = count(p.kind, w, d);
        if (p.kind === 'least' ? c.grass === p.area : c.fence === p.fence) fits.push({ w, d, ...c });
      }
      expect(fits.length, p.key).toBeGreaterThanOrEqual(p.kind === 'match' ? 2 : 3);
      const right = p.kind === 'match' ? fits.filter((x) => x.grass === p.area) : p.kind === 'least' ? fits.filter((x) => x.fence === Math.min(...fits.map((f) => f.fence))) : fits.filter((x) => x.grass === Math.max(...fits.map((f) => f.grass)));
      expect(right.some((x) => x.w === best.w && x.d === best.d), p.key).toBe(true);
      // One best rectangle (it may be turned), and the tool accepts exactly those pens.
      expect(new Set(right.map((x) => [x.w, x.d].sort((a, b) => a - b).join('x'))).size, p.key).toBe(1);
      for (const x of fits) expect(C.penJudge(p, x.w, x.d, true).ok, `${p.key} ${x.w}x${x.d}`).toBe(right.includes(x));
      expect(best.w <= p.field && best.d <= p.deep).toBe(true);
      if (p.kind === 'match') expect(p.fence).not.toBe(p.area);
      if (p.kind === 'wall') expect(best.w).toBe(2 * best.d);
      // A wrong conclusion is always answered by a pen that is truly worse.
      for (const idea of C.penIdeas(p)) if (idea !== C.penIdeaRight(p)) {
        const x = C.penCounter(p, idea);
        expect(p.kind === 'least' ? x.fence > best.fence : x.area < best.area || p.kind === 'match', `${p.key} ${idea}`).toBe(true);
      }
    }
    expect(keys.size).toBeGreaterThan(80);
  });
  it('name the mistake that was made', () => {
    const m = seedOf(1, (p) => p.fence === 20 && p.area === 24), far = (w, d) => C.penJudge(m, w, d).code; // 6 by 4
    expect([far(5, 5), far(8, 3), far(14, 6), far(2, 2)]).toEqual(['pen_area_off', 'pen_fence_off', 'pen_half', 'pen_both_off']);
    const s = seedOf(1, (p) => { for (let w = 1; w <= p.field; w++) for (let d = 1; d <= p.field; d++) if (w * d === p.fence && 2 * (w + d) === p.area) return true; return false; });
    let hit = null; for (let w = 1; w <= s.field; w++) for (let d = 1; d <= s.field; d++) if (w * d === s.fence && 2 * (w + d) === s.area) hit = C.penJudge(s, w, d).code;
    expect(hit).toBe('pen_swapped');
    const most = seedOf(2, (p) => p.fence === 24);
    expect(C.penJudge(most, 10, 2, true).code).toBe('pen_not_most');
    expect(C.penJudge(most, 10, 2, false)).toMatchObject({ ok: true, measured: true });
    expect([C.penJudge(most, 5, 5).code, C.penJudge(most, 5, 5).v.n]).toEqual(['pen_left_over', 4]);
    expect(C.penJudge(most, 8, 6).code).toBe('pen_too_much');
    const least = seedOf(3, (p) => p.area === 24);
    expect([C.penJudge(least, 8, 4).code, C.penJudge(least, 12, 2, true).code, C.penJudge(least, 8, 3, true).code]).toEqual(['pen_fence_as_area', 'pen_not_least', 'pen_not_least'].map((c, i) => (i ? c : 2 * (8 + 4) === 24 ? c : 'pen_wrong_area')));
    const wall = seedOf(4, (p) => p.fence === 24);
    expect([C.penJudge(wall, 6, 6).code, C.penJudge(wall, 12, 12).code, C.penJudge(wall, 8, 8, true).code, C.penJudge(wall, 20, 2, true).code]).toEqual(['pen_wall_four', 'pen_wall_two', 'pen_wall_square', 'pen_not_most']);
  });
});

describe('the Pen Builder tab', () => {
  it('level 1: measuring logs each pen, explains a miss, and a match earns credit once', async () => {
    const p = seedOf(1, (x) => x.fence === 20 && x.area === 24), out = await mount({ pen: { level: 1, num: p.num } });
    expect(q('[data-pen-goal]').textContent).toBe('Make a pen with exactly 20 m of fence around it and 24 m² of grass inside.');
    await build(5, 5);
    expect(document.body.textContent).not.toMatch(/25 m²/); // nothing is measured for the student
    await click(q('[data-pen-measure]'));
    expect(code()).toBe('pen_area_off');
    expect(q('[data-pen-code]').textContent).toMatch(/fence is right.*25 m² of grass, not 24/);
    expect(q('[data-pen-row="5x5"]').textContent).toContain('No');
    await build(6, 4);
    expect(q('[data-pen-code]')).toBe(null);
    await click(q('[data-pen-measure]'));
    expect(q('[data-pen-done]').textContent).toMatch(/6 by 4: 20 m of fence and 24 m² of grass.*Many pens use 20 m of fence/s);
    expect(out.latest.penSolved).toBe(1);
    expect(out.award).toHaveBeenCalledTimes(1);
    const again = await mount({ pen: { level: 1, num: p.num, key: p.key, w: 6, d: 4 }, creditKeys: out.latest.creditKeys, penSolved: 1 });
    await click(q('[data-pen-measure]'));
    expect(again.award).not.toHaveBeenCalled();
    expect(again.latest.penSolved).toBe(1);
    expect(errors).toEqual([]);
  });
  it('level 2: guess, build, claim, then conclude from the notebook', async () => {
    const p = seedOf(2, (x) => x.fence === 24), out = await mount({ pen: { level: 2, num: p.num } });
    expect(q('[data-pen-svg]')).toBe(null);
    await click(q('[data-pen-idea="same"]'));
    await build(10, 2); await click(q('[data-pen-measure]'));
    expect(q('[data-pen-note]').textContent).toContain('10 by 2: 24 m of fence and 20 m² of grass.');
    expect(q('[data-pen-graph]')).toBe(null);
    await build(8, 4); await click(q('[data-pen-claim]'));
    expect(code()).toBe('pen_not_most');
    expect(q('[data-pen-code]').textContent).not.toContain('36'); // the best area stays secret
    expect(q('[data-pen-graph]').getAttribute('data-pen-graph')).toBe('2'); // only the pens that were measured
    expect(q('[data-pen-graph] svg').getAttribute('aria-label')).not.toContain('36 m²');
    await build(6, 6); await click(q('[data-pen-claim]'));
    expect(out.latest.penSolved).toBeFalsy(); // one question is left
    await click(q('[data-pen-conclude] [data-pen-idea="thin"]'));
    expect(q('[data-pen-counter]').textContent).toBe('Compare two pens that each use 24 m of fence: 11 by 1 holds 11 m² of grass, but 6 by 6 holds 36 m².');
    await click(q('[data-pen-conclude] [data-pen-idea="square"]'));
    expect(q('[data-pen-done]').textContent).toMatch(/9 by 3 holds 27 m², 8 by 4 holds 32 m², 7 by 5 holds 35 m², 6 by 6 holds 36 m²/);
    expect(q('[data-pen-guess-back]').getAttribute('data-pen-guess-back')).toBe('false');
    expect(q('[data-pen-graph]').getAttribute('data-pen-graph')).toBe('11');
    expect(out.latest.penSolved).toBe(1);
    expect(errors).toEqual([]);
  });
  it('level 4: the free side beats the square', async () => {
    const p = seedOf(4, (x) => x.fence === 24), out = await mount({ pen: { level: 4, num: p.num, key: p.key, guess: 'square', w: 8, d: 8 } });
    expect(q('[data-pen-wall]')).toBeTruthy();
    expect(document.querySelectorAll('[data-pen-rail]').length).toBe(24); // one rail per meter, none on the wall
    await click(q('[data-pen-claim]'));
    expect(code()).toBe('pen_wall_square');
    await build(12, 6); await click(q('[data-pen-claim]')); await click(q('[data-pen-conclude] [data-pen-idea="wide"]'));
    expect(q('[data-pen-done]').textContent).toContain('12 = 6 + 6');
    expect(out.latest.penSolved).toBe(1);
  });
  it('honors host AI restrictions and still offers a built-in hint', async () => {
    const p = C.penGen(1, 3);
    const seed = { pen: { level: 1, num: 3, key: p.key, tries: 2, w: 3, d: 2 } };
    const getHint = vi.fn();
    for (const [key, value] of [
      ['__alloStudentAiDisabled', true], ['__alloAiSecretsLocked', true],
      ['__alloAiUsable', () => false], ['__alloAiUsable', () => { throw new Error('Unavailable'); }],
    ]) {
      vi.stubGlobal(key, value);
      try {
        await mount(seed, { getHint, aiHintsEnabled: true });
        expect(q('[data-ai-hint-button]')).toBeNull();
        expect(q('[data-pen-hint]').disabled).toBe(false);
      } finally {
        vi.unstubAllGlobals();
      }
    }
    const blocked = Object.assign(vi.fn(), { _alloQrBlocked: true });
    await mount(seed, { getHint: blocked, aiHintsEnabled: true });
    expect(q('[data-ai-hint-button]')).toBeNull();
    await click(q('[data-pen-hint]'));
    expect(q('[data-pen-hints]')).not.toBeNull();
    expect(blocked).not.toHaveBeenCalled();
    expect(getHint).not.toHaveBeenCalled();
  });

  it('only asks when clicked and limits the request to the generated task and dimensions', async () => {
    const p = C.penGen(1, 3), best = C.penBest(p);
    const seed = { pen: { level: 1, num: 3, key: p.key, tries: 2, w: 3, d: 2, draft: 'PRIVATE_NOTE' } };
    const getHint = vi.fn((tool, question, wrong, correct, tries, done) => done('Look at the length of each side.'));
    await mount(seed, { getHint, aiHintsEnabled: true });
    expect(getHint).not.toHaveBeenCalled();
    await click(q('[data-ai-hint-button]'));
    expect(getHint).toHaveBeenCalledOnce();
    expect(getHint).toHaveBeenCalledWith('areamodel', expect.any(String), '3 by 2', best.w + ' by ' + best.d, 2, expect.any(Function));
    expect(JSON.stringify(getHint.mock.calls)).not.toContain('PRIVATE_NOTE');
    expect(q('[data-ai-hint="ai"]').textContent).toContain('length of each side');
    expect(q('[data-ai-hint-button]')).toBeNull();
    await mount(seed, { getHint: () => { throw new Error('offline'); }, aiHintsEnabled: true });
    await click(q('[data-ai-hint-button]'));
    expect(q('[data-ai-hint="fallback"]').textContent).toContain('built-in hint');
  });

  it('has three hints per level with every number filled in, and never the finished pen', async () => {
    for (let level = 1; level <= 4; level++) {
      const p = C.penGen(level, 5), b = C.penBest(p);
      await mount({ pen: { level, num: 5, key: p.key, guess: C.penIdeas(p)[0], hints: 3 } });
      const text = q('[data-pen-hints]').textContent;
      expect(text).not.toMatch(/\{\w+\}|undefined|NaN|null/);
      expect(text).not.toContain(`${b.w} by ${b.d}`);
      expect(q('[data-pen-hint]').disabled).toBe(true);
    }
  });
  it('shows the answer only after two tries, for no points, and never when the teacher turned that off', async () => {
    const p = seedOf(1, (x) => x.fence === 20 && x.area === 24), save = { level: 1, num: p.num, key: p.key, tries: 2 };
    await mount({ pen: { ...save, tries: 1 } });
    expect(q('[data-pen-show]')).toBe(null);
    const out = await mount({ pen: save });
    await click(q('[data-pen-show]'));
    expect(q('[data-pen-done]').getAttribute('data-pen-done')).toBe('shown');
    expect(out.award).not.toHaveBeenCalled();
    expect(out.latest.penSolved).toBeFalsy();
    await mount({ pen: save, teacher: { noReveal: true } });
    expect(q('[data-pen-show]')).toBe(null);
  });
  it('survives damaged saves and every theme', async () => {
    const bad = [null, 7, 'x', [], { level: 'z' }, { level: 2, key: 'other', done: true }, { level: 1, log: 'no', w: 1e9, d: -4, hints: 99 }, { level: 1, num: 5, key: C.penGen(1, 5).key, code: 'pen_half', v: 3, log: [[1], ['a', 2], null, [3, 4]], said: 'zzz' }];
    for (const pen of bad) for (const theme of [{}, { isDark: true, theme: 'dark' }, { isContrast: true, theme: 'contrast' }]) {
      await mount({ pen }, theme);
      expect(q('[data-pen]'), JSON.stringify(pen)).toBeTruthy();
      expect(q('[data-pen]').textContent).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(errors).toEqual([]);
  });
});
