// Ratios lab: the head start race (missions). A faster racer chases one with a
// head start: two unit rates, a closing gap, a catch-up time, and a line
// through (0, 0) next to one that starts higher.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let tool, root = null;
const realMatchMedia = window.matchMedia;
beforeEach(() => { resetStemLab(); tool = loadTool('stem_lab/stem_tool_ratios.js', 'ratioLab'); });
afterEach(async () => { if (root) await React.act(async () => root.unmount()); root = null; document.body.innerHTML = ''; window.matchMedia = realMatchMedia; vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const P = () => window.RatioLabPure;
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const click = (el) => React.act(async () => { expect(el).toBeTruthy(); expect(el.disabled).toBeFalsy(); el.click(); });
const type = (el, value) => React.act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); });
const motion = (reduced) => { window.matchMedia = (q) => ({ matches: reduced && /reduce/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); };

async function mount(race, overrides, more) {
  const out = { xp: [], said: [], errors: [], state: null };
  vi.spyOn(console, 'error').mockImplementation((...a) => out.errors.push(a.map(String).join(' ').slice(0, 300)));
  function App() {
    const [data, setData] = React.useState({ _ratioLab: Object.assign({ labView: 'missions', missionTab: 'race', missions: { race } }, more) });
    out.state = data._ratioLab;
    return tool.render(makeCtx(Object.assign({ toolData: data, setToolData: setData, awardXP: (...a) => out.xp.push(a), addToast: () => {}, announceToSR: (m) => out.said.push(String(m)), gradeLevel: '8th Grade' }, overrides)));
  }
  if (root) await React.act(async () => root.unmount());
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return out;
}
const answer = async (id, value) => { await type(document.getElementById(`ratio-ms-race-${id}-input`), value); await click($(`[data-ratio-mission-check="${id}"]`)); };
const pick = async (id, value) => { await click($(`[data-ratio-mission-choice="${id}"] input[value="${value}"]`)); await click($(`[data-ratio-mission-check="${id}"]`)); };
const said = (id) => ($(`[data-ratio-mission-feedback="${id}"]`) || { textContent: '' }).textContent;
const seedWhere = (test) => { for (let s = 1; s < 4000; s++) if (test(P().raceParams(s))) return s; throw new Error('no such race'); };

describe('generated races', () => {
  it('match a step-by-step simulation, with whole numbers and a real prediction', () => {
    const wins = { a: 0, b: 0, same: 0 };
    for (let s = 1; s <= 1500; s++) {
      const M = P().buildMission('race', s), p = M.params, by = Object.fromEntries(M.steps.map((x) => [x.id, x.problem]));
      let t = 0, a = 0, b = p.H, met = null, aDone = null;
      while (met == null || aDone == null) { if (met == null && a >= b) { expect(a, `seed ${s}`).toBe(b); met = t; } if (aDone == null && a >= p.L) { expect(a).toBe(p.L); aDone = t; } t++; a += by.rateA.answer; b += by.rateB.answer; }
      const bDone = (p.L - p.H) / by.rateB.answer;
      expect(by.catch.answer).toBe(met);
      expect(by.gap.answer).toBe(p.H / met);
      expect(M.predict.correct).toBe(aDone < bDone ? 'a' : bDone < aDone ? 'b' : 'same');
      expect(p.end).toBe(Math.max(met, aDone)); // the picture always shows the catch-up and the finish
      expect(met).toBeGreaterThan(3); // the 3 second test run never reaches it
      expect([p.va, p.vb, p.H, p.L, met].every(Number.isInteger)).toBe(true);
      wins[M.predict.correct]++;
      expect(JSON.stringify(M)).not.toMatch(/\{\w+\}|undefined|NaN|null/);
      if (s % 50 === 0) expect(P().buildMission('race', s)).toEqual(M);
    }
    for (const w of Object.keys(wins)) expect(wins[w], w).toBeGreaterThan(150);
  });
  it('name each planned mistake, and never call one right', () => {
    const labels = new Set();
    for (let s = 1; s <= 400; s++) for (const st of P().buildMission('race', s).steps) for (const trap of st.problem.traps || []) {
      expect(P().challengeIsCorrect(st.problem, String(trap.value))).toBe(false);
      const d = P().diagnoseRatioAnswer(st.problem, String(Math.round(trap.value * 1000) / 1000));
      expect(d, `${s} ${st.id} ${trap.value}`).toBeTruthy();
      expect(P().misconceptionLabel(trap.kind)).not.toBe(P().misconceptionLabel('other'));
      labels.add(trap.kind);
    }
    expect([...labels]).toEqual(expect.arrayContaining(['headStart', 'movingTarget', 'wrongDirection', 'inverted']));
    const head = P().buildKindProblem('raceSpeed', { ctx: 'run', who: 'b', n: 3, pos: 30, H: 15 });
    expect(P().diagnoseRatioAnswer(head, '10')).toMatchObject({ kind: 'headStart' }); // 30 ÷ 3
    const chase = P().buildKindProblem('raceCatch', { ctx: 'run', va: 8, vb: 5, H: 16 });
    expect(P().diagnoseRatioAnswer(chase, '2')).toMatchObject({ kind: 'movingTarget' }); // 16 ÷ 8
  });
});

describe('the race mission', () => {
  it('opens the pictures only as far as the student has got, and pays once at the end', async () => {
    motion(true);
    const seed = 2, M = P().buildMission('race', seed), p = M.params, out = await mount({ seed });
    expect($('[data-ratio-race]').getAttribute('data-ratio-race')).toBe('waiting');
    expect($('[data-ratio-race-play]')).toBeNull();
    expect($('[data-ratio-race-graph]')).toBeNull();
    await answer('rateA', p.va);
    expect(said('rateA')).toContain('prediction');
    await click($(`[data-ratio-mission-predict="race"] input[value="${p.win}"]`));
    await answer('rateA', p.va);
    // Later steps print both speeds, so they wait for them.
    await answer('gap', p.va - p.vb);
    expect(said('gap')).toBe('Find both speeds in steps 1 and 2 first.');
    await pick('prop', 'a');
    expect(said('prop')).toBe('Find both speeds in steps 1 and 2 first.');
    await answer('rateB', p.vb);
    expect($('[data-ratio-race]').getAttribute('data-ratio-race')).toBe('test');
    expect($$('[data-race-row]')).toHaveLength(4); // 0 to 3 seconds
    expect($$('[data-ratio-race-table] thead th')).toHaveLength(3); // no gap column yet
    await click($('[data-ratio-race-play]'));
    expect($('[data-ratio-race-track]').getAttribute('data-ratio-race-track')).toBe('3');
    expect(out.said.at(-1)).toContain('After 3 seconds');
    expect($('[data-ratio-race-next]').disabled).toBe(true);
    await answer('gap', p.va - p.vb);
    expect($$('[data-ratio-race-table] thead th')).toHaveLength(4);
    await answer('catch', p.T);
    expect($('[data-ratio-mission-predict-verdict]').textContent).toContain('Your prediction was right.');
    expect($('[data-ratio-race]').getAttribute('data-ratio-race')).toBe('full');
    expect($(`[data-race-row="${p.T}"]`).textContent).toContain('0 ✓');
    await click($('[data-ratio-race-play]'));
    expect($('[data-ratio-race-graph]').getAttribute('data-ratio-race-graph')).toBe('meet');
    expect($('[data-ratio-race-equations]')).toBeNull();
    expect(out.xp).toEqual([]);
    await pick('prop', 'a');
    expect($('[data-ratio-race-equations]').textContent).toContain(`y = ${p.va}x and Leo is y = ${p.vb}x + ${p.H}`);
    expect($('[data-ratio-mission-complete="race"]')).toBeTruthy();
    expect(out.xp).toHaveLength(1);
    expect(out.state.missionsDone).toEqual({ 'race:2': true });
    expect(document.body.textContent).not.toMatch(/\{\w+\}|undefined|NaN/);
    expect(out.errors).toEqual([]);
  });

  it('shows what a wrong catch-up time looks like without drawing the crossing', async () => {
    motion(true);
    const seed = seedWhere((p) => p.win === 'a' && p.T + 1 < p.F), p = P().raceParams(seed);
    await mount({ seed, predict: 'a', solved: { rateA: true, rateB: true } });
    for (const [t, word] of [[p.T + 1, 'already'], [2, 'still']]) {
      await answer('catch', t);
      expect($('[data-ratio-race-tested]').textContent).toContain(`${word} ${p.va - p.vb === Math.abs(p.va * t - p.H - p.vb * t) ? p.va - p.vb : Math.abs(p.va * t - p.H - p.vb * t)} `);
      await click($('[data-ratio-race-test]'));
      expect($('[data-ratio-race-track]').getAttribute('data-ratio-race-track')).toBe(String(t));
      const line = $('[data-race-line="a"] line'), dots = $$('[data-race-line="a"] circle').map((c) => Number(c.getAttribute('cx')));
      expect(Number(line.getAttribute('x2'))).toBeLessThanOrEqual(dots[Math.min(3, dots.length - 1)] + 1e-6); // the line stops by 3 seconds
      expect($('[data-ratio-race-graph]').getAttribute('data-ratio-race-graph')).toBe('open');
      expect($$('[data-race-row]')).toHaveLength(4);
    }
    // Stepping back from a tested time returns inside the first 3 seconds.
    await answer('catch', p.T + 1);
    await click($('[data-ratio-race-test]'));
    await click($('[data-ratio-race-back]'));
    expect($('[data-ratio-race-track]').getAttribute('data-ratio-race-track')).toBe('3');
    await answer('catch', 5000);
    expect($('[data-ratio-race-test]')).toBeNull();
  });

  it('keeps both racers going past the finish when the leader wins', async () => {
    motion(true);
    const seed = seedWhere((p) => p.win === 'b'), p = P().raceParams(seed);
    await mount({ seed, predict: 'a', solved: { rateA: true, rateB: true, catch: true } });
    await click($('[data-ratio-race-play]'));
    expect($('[data-ratio-race-graph]').getAttribute('data-ratio-race-graph')).toBe('meet');
    const y = Number($('[data-race-finish]').getAttribute('y1')), lastA = $$('[data-race-line="a"] circle').at(-1);
    expect(Number(lastA.getAttribute('cy'))).toBeLessThan(y); // they meet above the finish line
    expect($('[data-ratio-mission-predict-verdict]').textContent).toContain('did not match');
    expect($(`[data-race-row="${p.T}"]`)).toBeTruthy();
  });

  it('explains "both are proportional", and a guess after a miss does not finish the mission', async () => {
    const out = await mount({ seed: 2, predict: 'a', solved: { rateA: true, rateB: true, gap: true, catch: true } });
    await pick('prop', 'ab');
    expect(said('prop')).toContain('Look at 0 seconds: Leo is already 15 meters');
    await pick('prop', 'a');
    expect($('[data-ratio-mission-guessed="race"]')).toBeTruthy();
    expect(out.xp).toEqual([]);
    expect(out.state.missLog.at(-1)).toMatchObject({ misconception: 'constantDifference', kind: 'mission:race', typed: 'Both' });
  });

  it('names the choice, not its letter, in the worked solution', async () => {
    await mount({ seed: 2, predict: 'a', solved: { rateA: true, rateB: true }, tries: { prop: 2 }, revealed: { prop: true } });
    expect($('[data-ratio-mission-solution="prop"]').textContent).toContain('Answer: Only Mia');
  });

  it('animates with frames, can pause, and stops when it leaves the page', async () => {
    motion(false);
    let frames = new Map(), id = 0;
    vi.stubGlobal('requestAnimationFrame', (fn) => { frames.set(++id, fn); return id; });
    vi.stubGlobal('cancelAnimationFrame', (n) => { frames.delete(n); });
    const step = (stamp) => React.act(async () => { const now = [...frames.values()]; frames.clear(); now.forEach((fn) => fn(stamp)); });
    const at = () => Number($('[data-ratio-race-track]').getAttribute('data-ratio-race-track'));
    await mount({ seed: 2, predict: 'a', solved: { rateA: true, rateB: true } });
    await click($('[data-ratio-race-play]'));
    await step(1000); await step(2000);
    expect(at()).toBeCloseTo(1, 5);
    expect($('[data-ratio-race-next]').disabled).toBe(true);
    await click($('[data-ratio-race-play]')); // pause
    expect(frames.size).toBe(0);
    await click($('[data-ratio-race-next]'));
    expect(at()).toBe(2);
    await click($('[data-ratio-race-play]'));
    await step(5000); await step(9000);
    expect(at()).toBe(3);
    await click($('[data-ratio-race-play]')); // plays again from the start
    await step(10000); await step(10500);
    expect(at()).toBeCloseTo(0.5, 5);
    await React.act(async () => root.unmount()); root = null;
    expect(frames.size).toBe(0);
  });

  it('survives damaged saves in every theme, and starts fresh with a new mission', async () => {
    const saves = [null, 3, 'x', [], { seed: 'no' }, { seed: 2, solved: 'y', fb: { catch: { correct: false, wrong: '1/0' } } }, { seed: 2, solved: { rateA: true, rateB: true }, fb: { catch: { correct: false, wrong: { a: 1 } } } }];
    for (const theme of [{}, { isDark: true }, { isContrast: true }]) for (const save of saves) {
      const out = await mount(save, theme);
      expect($('[data-ratio-race-scene]').textContent.length).toBeGreaterThan(40);
      for (const svg of $$('#ratio-mission-panel svg')) expect(svg.getAttribute('aria-labelledby').split(' ').every((id) => document.getElementById(id))).toBe(true);
      expect(out.errors).toEqual([]);
    }
    const out = await mount({ seed: 2, predict: 'a', solved: { rateA: true, rateB: true, gap: true, catch: true, prop: true } });
    await click($('[data-ratio-new-mission="race"]'));
    expect(out.state.missions.race.seed).not.toBe(2);
    expect($('[data-ratio-race]').getAttribute('data-ratio-race')).toBe('waiting');
  });
});

describe('dollars', () => {
  it('writes unit prices with two decimal places, and leaves longer decimals alone', async () => {
    const prices = async (amountA, costA, amountB, costB) => {
      await mount({}, { gradeLevel: '6th Grade' }, { labView: 'practice', mode: 'unitRates', amountA, costA, amountB, costB, unitCompareQuantity: 10 });
      return $('[data-unit-comparison]').textContent.match(/\$\d+(\.\d+)?/g);
    };
    const shown = await prices(10, 4, 16, 5.6);
    expect(shown).toEqual(expect.arrayContaining(['$0.40', '$0.35', '$5.60', '$3.50', '$4']));
    for (const m of shown) expect(m).not.toMatch(/\.\d$/);
    expect(await prices(3, 1, 8, 5)).toEqual(expect.arrayContaining(['$0.333', '$0.625']));
  });
});
