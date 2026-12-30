// Ratios lab: the gears mission. Teeth pass one for one between two gears, so turns and
// teeth are in opposite ratios. Every mission is checked by pushing teeth past one at a time.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let tool, root = null;
const realMatchMedia = window.matchMedia;
beforeEach(() => { resetStemLab(); tool = loadTool('stem_lab/stem_tool_ratios.js', 'ratioLab'); });
afterEach(async () => { if (root) await React.act(async () => root.unmount()); root = null; document.body.innerHTML = ''; window.matchMedia = realMatchMedia; vi.restoreAllMocks(); });
const P = () => window.RatioLabPure;
const $ = (sel) => document.querySelector(sel);
const click = (el) => React.act(async () => { expect(el).toBeTruthy(); expect(el.disabled).toBeFalsy(); el.click(); });
const type = (el, value) => React.act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); });
const still = () => { window.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); };

async function mount(gears, overrides, more) {
  const out = { xp: [], said: [], errors: [], state: null };
  vi.spyOn(console, 'error').mockImplementation((...a) => out.errors.push(a.map(String).join(' ').slice(0, 300)));
  function App() {
    const [data, setData] = React.useState({ _ratioLab: Object.assign({ labView: 'missions', missionTab: 'gears', missions: { gears } }, more) });
    out.state = data._ratioLab;
    return tool.render(makeCtx(Object.assign({ toolData: data, setToolData: setData, awardXP: (...a) => out.xp.push(a), addToast: () => {}, announceToSR: (m) => out.said.push(String(m)), gradeLevel: '7th Grade' }, overrides)));
  }
  if (root) await React.act(async () => root.unmount());
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return out;
}
const answer = async (id, value) => { await type(document.getElementById(`ratio-ms-gears-${id}-input`), value); await click($(`[data-ratio-mission-check="${id}"]`)); };
const pick = async (id, value) => { await click($(`[data-ratio-mission-choice="${id}"] input[value="${value}"]`)); await click($(`[data-ratio-mission-check="${id}"]`)); };
const said = (id) => ($(`[data-ratio-mission-feedback="${id}"]`) || { textContent: '' }).textContent;
const seedWhere = (test) => { for (let s = 1; s < 4000; s++) if (test(P().gearParams(s))) return s; throw new Error('no such gears'); };

describe('generated gears', () => {
  it('match a simulation that pushes one tooth at a time', () => {
    const seen = { less: 0, more: 0 };
    for (let s = 1; s <= 1200; s++) {
      const M = P().buildMission('gears', s), p = M.params, by = Object.fromEntries(M.steps.map((x) => [x.id, x.problem]));
      let teeth = 0, turnsA = 0, turnsB = 0, a = 0, b = 0, meet = null;
      while (turnsA < p.n) { teeth++; if (++a === p.ta) { a = 0; turnsA++; } if (++b === p.tb) { b = 0; turnsB++; } if (meet == null && a === 0 && b === 0) meet = turnsA; }
      expect(b, `seed ${s}`).toBe(0); // B ends on a whole turn
      expect(by.teeth.answer).toBe(teeth);
      expect(by.turns.answer).toBe(turnsB);
      expect(by.marks.answer).toBe(meet);
      expect(meet).toBeGreaterThan(1); // one free turn never shows the answer
      expect(by.pick.answer * p.y).toBe(p.ta * p.x);
      expect([by.pick.answer, p.ta, p.tb].every((x) => Number.isInteger(x) && x >= 8)).toBe(true);
      expect(by.pick.answer).not.toBe(p.tb);
      expect(p.tc % 2).toBe(0); // so that three gears mesh
      expect(M.predict.correct).toBe(p.ta < p.tb ? 'less' : 'more');
      seen[M.predict.correct]++;
      expect(JSON.stringify(M)).not.toMatch(/\{\w+\}|undefined|NaN|null/);
      expect(M.steps.map((x) => x.problem.prompt + ' ' + x.problem.explain).join(' ')).not.toMatch(/\b1 (times|teeth|turns)\b/);
    }
    expect(Math.min(seen.less, seen.more)).toBeGreaterThan(300);
    expect(P().buildMission('gears', 7)).toEqual(P().buildMission('gears', 7));
  });
  it('name each planned mistake, and never call one right', () => {
    const kinds = new Set();
    for (let s = 1; s <= 300; s++) for (const st of P().buildMission('gears', s).steps) for (const trap of st.problem.traps || []) {
      expect(P().challengeIsCorrect(st.problem, String(trap.value)), `${s} ${st.id} ${trap.value}`).toBe(false);
      expect(P().diagnoseRatioAnswer(st.problem, String(Math.round(trap.value * 1000) / 1000)), `${s} ${st.id} ${trap.value}`).toBeTruthy();
      expect(P().misconceptionLabel(trap.kind)).not.toBe(P().misconceptionLabel('other'));
      kinds.add(trap.kind);
    }
    expect([...kinds]).toEqual(expect.arrayContaining(['inverted', 'additive', 'stoppedEarly', 'notSimplified', 'absoluteAmount']));
    const turns = P().buildKindProblem('gearTurns', { ta: 12, tb: 18, n: 6 });
    expect(turns.answer).toBe(4);
    expect(P().diagnoseRatioAnswer(turns, '9')).toMatchObject({ kind: 'inverted' });
    expect(P().diagnoseRatioAnswer(turns, '6')).toMatchObject({ kind: 'absoluteAmount' });
    expect(P().diagnoseRatioAnswer(P().buildKindProblem('gearMarks', { ta: 12, tb: 18 }), '18')).toMatchObject({ kind: 'notSimplified' });
  });
});

describe('the gears mission', () => {
  it('plays from prediction to rule, opening the picture as steps are solved', async () => {
    still();
    const seed = seedWhere((p) => p.ta === 12 && p.tb === 20), M = P().buildMission('gears', seed), p = M.params, ans = Object.fromEntries(M.steps.map((x) => [x.id, x.problem.answer]));
    const out = await mount({ seed });
    expect($('[data-ratio-gears]').getAttribute('data-ratio-gears')).toBe('waiting');
    expect($('[data-ratio-gears-play]')).toBe(null);
    await click($(`[data-ratio-mission-predict="gears"] input[value="less"]`));
    await answer('turns', ans.turns); // too early
    expect(said('turns')).toContain('Find how many teeth pass in step 1 first.');
    await answer('teeth', ans.teeth);
    await answer('turns', p.n * p.tb / p.ta);
    expect(said('turns')).toMatch(/upside down/);
    await answer('turns', ans.turns);
    expect($('[data-ratio-mission-predict-verdict="gears"]').textContent).toContain('Your prediction was right.');
    // One free turn: no dots, no table.
    await click($('[data-ratio-gears-play]'));
    expect($('[data-ratio-gears-svg]').getAttribute('data-ratio-gears-svg')).toBe('1');
    expect($('[data-ratio-gears-svg]').getAttribute('data-gears-dots')).toBe('hidden');
    expect($('[data-ratio-gears-readout]').textContent).toBe('Turns of A: 1. Teeth that have passed: 12. Turns of B: 3/5.');
    expect($('[data-ratio-gears-table]')).toBe(null);
    await answer('marks', 20);
    expect(said('marks')).toMatch(/not for the first time/);
    await click($('[data-ratio-gears-test]'));
    expect($('[data-ratio-gears-svg]').getAttribute('data-gears-dots')).toBe('shown');
    expect($('[data-ratio-gears-tested]').textContent).toContain('did they meet sooner');
    await answer('marks', ans.marks);
    expect(ans.marks).toBe(5);
    expect([...document.querySelectorAll('[data-gears-meet]')].map((r) => r.getAttribute('data-gears-row'))).toEqual(['5', '10']);
    await pick('idler', 'nothing');
    expect(said('idler')).toMatch(/look at the direction/);
    await pick('idler', 'flip');
    await answer('pick', ans.pick);
    expect($('[data-ratio-gears-rule]').textContent).toContain(`12 × ${p.n} = 20 × ${p.nb}`);
    expect(out.errors).toEqual([]);
  });
  it('the gears mesh: a tooth always meets a gap, and gear C flips the way B turns', async () => {
    still();
    for (const seed of [1, 2, 3, 8, 13]) {
      const p = P().gearParams(seed), done = { seed, predict: 'less', solved: { teeth: true, turns: true, marks: true, idler: true } };
      for (const withC of [false, true]) {
        await mount({ ...done, withC });
        await click($('[data-ratio-gears-next]'));
        const gear = (id) => { const g = $(`[data-gear="${id}"]`), at = g.getAttribute('transform').match(/[-\d.]+/g).map(Number), rot = Number(g.querySelector('g').getAttribute('transform').match(/[-\d.]+/)[0]) * Math.PI / 180;
          const pts = g.querySelector('path').getAttribute('d').slice(1, -1).split('L').map((s) => s.split(' ').map(Number)); return { at, rot, pts, turn: Number(g.getAttribute('data-gear-turn')) }; };
        // How far a gear reaches along the line through the centres: a tooth reaches past the pitch circle, a gap does not.
        const reach = (g, dir) => { let best = 0, edge = -1; g.pts.forEach(([x, y]) => { const ang = Math.atan2(y, x) + g.rot, off = Math.cos(ang - dir); if (off > edge) { edge = off; best = Math.hypot(x, y); } }); return best; };
        const order = withC ? ['a', 'c', 'b'] : ['a', 'b'];
        for (let i = 0; i + 1 < order.length; i++) {
          const L = gear(order[i]), R = gear(order[i + 1]), apart = R.at[0] - L.at[0];
          const l = reach(L, 0), r = reach(R, Math.PI);
          if (p.ta % 1 === 0 && Math.abs(L.turn * 1) % 1 === 0) expect(l + r, `${seed} ${order[i]}`).toBeLessThan(apart + 1); // never two teeth in the same place
        }
        expect(Math.sign(gear('b').turn)).toBe(withC ? 1 : -1);
        expect(Math.abs(gear('b').turn)).toBeCloseTo(p.ta / p.tb, 3);
      }
    }
  });
  it('a finished mission counts once; a shown answer does not count', async () => {
    still();
    const seed = 11, M = P().buildMission('gears', seed), solved = { teeth: true, turns: true, marks: true, idler: true };
    const out = await mount({ seed, predict: M.predict.correct, solved });
    await answer('pick', M.steps[4].problem.answer);
    expect($('[data-ratio-mission-complete="gears"]')).toBeTruthy();
    expect(out.state.missionsDone).toEqual({ 'gears:11': true });
    expect(out.xp.length).toBe(1);
    const shown = await mount({ seed, predict: 'one', solved: { ...solved, pick: true }, revealed: { marks: true } });
    expect(shown.state.missionsDone).toBeFalsy();
  });
  it('survives damaged saves in every theme', async () => {
    for (const bad of [null, 4, [], { seed: 'x' }, { seed: 3, solved: 'yes', fb: 7, withC: 'on' }, { seed: 3, solved: { teeth: true, turns: true }, fb: { marks: { correct: false, wrong: {} } } }, { seed: 3, solved: { teeth: true, turns: true }, fb: { marks: { correct: false, wrong: '1e9' } } }])
      for (const theme of [{}, { isDark: true, theme: 'dark' }, { isContrast: true, theme: 'contrast' }]) {
        const out = await mount(bad, theme);
        expect($('[data-ratio-gears-svg]'), JSON.stringify(bad)).toBeTruthy();
        expect($('[data-ratio-mission-body="gears"]').textContent).not.toMatch(/undefined|NaN|\[object/);
        expect(out.errors).toEqual([]);
      }
  });
});
