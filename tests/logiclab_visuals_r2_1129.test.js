// Logic Lab visuals, round 2 (2026-11-29): the Logic Gates simulator picture and timing
// diagram (solid wire = 1, dashed = 0, readable labels), the Guided Proof Stepper's rule
// picture (lines above the bar, new line below), "Check every case" for Detective forms
// (names such as R4, "⊬" forms, only the cases that fit the clues), the Quick-fire
// evaluation tree for a missed row, and the bottom "Open visual" canvas (12 px text,
// phone layout, reduced motion read live). Every value drawn is checked against the
// tool's own evaluator (evalGate / evalNode) or its own rule cards (RULES.check).
// LOGICLAB_R2_SRC points the suite at another copy (start_r2.js) to show fail-first.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const FILE = process.env.LOGICLAB_R2_SRC || 'stem_lab/stem_tool_logiclab.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const tFn = (k, fb) => fb;
let root = null;
let cfg, V, E;

beforeEach(() => {
  resetStemLab();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
  cfg = loadTool(FILE, 'logicLab');
  V = cfg._visuals;
  E = cfg._engine;
  document.body.innerHTML = '<div id="root"></div>';
});
afterEach(async () => {
  if (root) await React.act(() => root.unmount());
  root = null;
  delete window.matchMedia;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// The render-scope engine and rule cards (same slice the soundness suite runs).
function renderEngine() {
  const engineSrc = sliceBetween(SRC, 'var CONN = {', '// ── Proof Challenges', { file: 'stem_lab/stem_tool_logiclab.js' });
  // eslint-disable-next-line no-new-func
  return new Function('t', engineSrc + '\nreturn { genTable, RULES, propCanon };')(tFn);
}
function sliceArray(name) {
  const arrSrc = sliceBetween(SRC, 'var ' + name + ' = [', '];', { file: 'stem_lab/stem_tool_logiclab.js', includeEnd: true });
  // eslint-disable-next-line no-new-func
  return new Function('t', arrSrc + '\nreturn ' + name + ';')(tFn);
}
const GATES = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];
const fig = (html, sel) => { const div = document.createElement('div'); div.innerHTML = html; return div.querySelector(sel); };
const fontSizes = (el) => [...el.querySelectorAll('text')].map((x) => Number(x.getAttribute('font-size')));

describe('Logic Gates simulator: the picture is evalGate', () => {
  it('gate picture output and every input equal evalGate for all 7 gates and inputs', () => {
    expect(V && V.gateFigure, 'gateFigure').toBeTruthy();
    for (const g of GATES) for (const a of [false, true]) for (const b of [false, true]) {
      const f = V.gateFigure(g, a, b);
      expect(f.out, g + a + b).toBe(E.evalGate(g, a, g === 'NOT' ? false : b));
      expect(f.inputs.map((i) => i.value)).toEqual(g === 'NOT' ? [a] : [a, b]);
      expect(f.inverting).toBe(['NOT', 'NAND', 'NOR', 'XNOR'].includes(g));
      // everything inside the picture, wires run left to right into the gate and out to the lamp
      for (const i of f.inputs) { expect(i.x1).toBeLessThan(i.x2); expect(i.x2).toBeLessThanOrEqual(f.gate.x + f.gate.w); }
      expect(f.outWire.x1).toBeGreaterThanOrEqual(f.gate.x + f.gate.w);
      expect(f.lamp.x + f.lamp.r).toBeLessThan(f.width);
      expect(f.gate.y + f.gate.h / 2).toBeLessThan(f.height);
    }
    for (const bad of ['FOO', '', null, 7, '__proto__', 'constructor']) expect(V.gateFigure(bad, true, true)).toBeNull();
  });

  it('timing diagram: OUT trace equals evalGate on every input row; steps sit high for 1 and low for 0', () => {
    for (const g of GATES) {
      const w = V.gateWave(g);
      const rows = g === 'NOT' ? [[false, false], [true, false]] : [[false, false], [false, true], [true, false], [true, true]];
      expect(w.cols.map((c) => c.out)).toEqual(rows.map(([a, b]) => E.evalGate(g, a, b)));
      expect(w.traces.map((t) => t.key)).toEqual(g === 'NOT' ? ['A', 'OUT'] : ['A', 'B', 'OUT']);
      for (const tr of w.traces) {
        tr.segs.forEach((s, k) => { expect(s.y).toBe(tr.vals[k] ? tr.hi : tr.lo); expect(s.x2).toBeLessThanOrEqual(w.width); });
        const changes = tr.vals.filter((v, k) => k > 0 && v !== tr.vals[k - 1]).length;
        expect(tr.edges.length).toBe(changes);
      }
      expect(w.labelY).toBeLessThan(w.height);
    }
  });

  it('renders the new picture: lamp = evalGate, dashed wires for 0, no text under 14 viewBox px', () => {
    for (const g of GATES) {
      const html = renderTool('logicLab', { logicLab: { mode: 'gates', gatesSubMode: 'sim', gateType: g, gateInputs: { A: true, B: false } } });
      const svg = fig(html, '[data-ll-fig=gatesim]');
      expect(svg, g).toBeTruthy();
      const out = E.evalGate(g, true, false);
      expect(svg.getAttribute('data-ll-gate-out')).toBe(out ? '1' : '0');
      expect(svg.getAttribute('aria-label')).toContain(g + ' gate: A = 1');
      expect(svg.getAttribute('aria-label')).toContain('so the output is ' + (out ? '1 (true)' : '0 (false)'));
      if (g !== 'NOT') expect(svg.innerHTML).toContain('stroke-dasharray="7 6"'); // B = 0 wire is dashed
      expect(Math.min(...fontSizes(svg))).toBeGreaterThanOrEqual(16);
      const wave = fig(html, '[data-ll-fig=wave]');
      expect(Math.min(...fontSizes(wave))).toBeGreaterThanOrEqual(15);
      expect(fig(html, '[data-ll-wave]').getAttribute('data-ll-wave')).toBe(V.gateWave(g).cols.map((c) => (c.out ? '1' : '0')).join(''));
      expect(wave.innerHTML).toContain('stroke-dasharray="6 5"');
    }
  });

  it('hostile gate state renders without the picture and without throwing', () => {
    for (const s of [{ gateType: 'BOGUS' }, { gateType: 5, gateInputs: 'x' }, { gateType: 'NOT', gateInputs: { A: 'yes', B: null } }]) {
      const html = renderTool('logicLab', { logicLab: Object.assign({ mode: 'gates', gatesSubMode: 'sim' }, s) });
      expect(html.length).toBeGreaterThan(1000);
    }
  });
});

describe('Check every case: names such as R4 and "⊬" forms', () => {
  it('a renamed form gives the same table as the one-letter form (aliasing is invisible)', () => {
    const pairs = [['P→Q, Q ∴ P', 'P1→Q2, Q2 ∴ P1'], ['P∨Q, ¬P ∴ Q', 'R4∨R7, ¬R4 ∴ R7'], ['(U∧R)→S, U, R ∴ S', '(U1∧R2)→S3, U1, R2 ∴ S3']];
    for (const [plain, named] of pairs) {
      const a = V.argumentCheck(plain), b = V.argumentCheck(named);
      expect(b, named).toBeTruthy();
      expect(b.valid).toBe(a.valid);
      expect(b.rows.map((r) => [r.premises, r.conclusion])).toEqual(a.rows.map((r) => [r.premises, r.conclusion]));
    }
    const r = V.argumentCheck('R4∨R7, ¬R4 ∴ R7');
    expect(r.vars).toEqual(['R4', 'R7']);
    expect(r.premises).toEqual(['R4∨R7', '¬R4']);
    expect(r.conclusion).toBe('R7');
    expect(Object.keys(r.rows[0].env)).toEqual(['R4', 'R7']);
    // still refuses what it cannot read
    expect(V.argumentCheck('∀x(Dog(x)→Mammal(x)), Dog(Fido) ∴ Mammal(Fido) ✓')).toBeNull();
    expect(V.argumentCheck('ABCDEFGHIJKLMNOPQRSTUVWXYZ, R4 ∴ R4')).toBeNull();
  });

  it('every offline and built-in detective case: the cases agree with the card answer and the engine', () => {
    const cases = [];
    for (let s = 0; s < 9; s++) { const o = E.generateOfflineDetective(s, ''); cases.push({ formal: o.formal, answer: o.answer }); }
    const DET = sliceArray('DETECTIVE');
    for (const c of DET) cases.push({ formal: c.formal, answer: c.answer });
    expect(cases.filter((c) => typeof c.formal === 'string').length, 'every case has a form').toBe(15);
    const eng = renderEngine();
    for (const c of cases) {
      const cc = V.clueCases(c.formal);
      expect(cc, c.formal).toBeTruthy();
      expect(cc.consistent, c.formal).toBe(true);
      expect(cc.verdict === 'mixed', c.formal).toBe(c.answer === 'unknown');
      // independent check with the render engine: "always" means premises → claim is a tautology
      const ac = cc.ac;
      const prem = ac.premises.map((p) => '(' + p + ')').join(' ∧ ');
      if (!/[0-9]/.test(c.formal)) {
        const tb = eng.genTable('(' + prem + ') → (' + ac.conclusion + ')');
        expect(tb.type === 'tautology', c.formal).toBe(cc.verdict === 'always');
      }
      cc.fit.forEach((r) => expect(r.allPremises).toBe(true));
    }
  });

  it('detective table appears only after an answer, and only the cases that fit the clues', () => {
    const before = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'detective', challengeIdx: 0 } });
    expect(before).not.toContain('data-ll-fig="cluecheck"');
    const after = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'detective', challengeIdx: 0, challengeAnswer: 'wrong', challengeChosen: true } });
    const box = fig(after, '[data-ll-fig=cluecheck]');
    expect(box).toBeTruthy();
    expect(box.getAttribute('data-ll-clue-verdict')).toBe('always');
    expect(box.textContent).toContain('Cases that fit every clue: 3 of 16.');
    expect(box.textContent).toContain('¬B is T in every case that fits the clues');
    expect(box.querySelectorAll('tbody tr').length).toBe(3);
    const volcano = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'detective', challengeIdx: 1, challengeAnswer: 'correct', challengeChosen: 'unknown' } });
    expect(fig(volcano, '[data-ll-fig=cluecheck]').getAttribute('data-ll-clue-verdict')).toBe('mixed');
  });

  it('offline R4 / R7 card gets the table with R4 and R7 columns after the answer', () => {
    const card = E.generateOfflineDetective(1, '');
    expect(card.formal).toContain('R4');
    const html = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'detective', challengeIdx: 0, aiDetective: Object.assign({}, card), aiChallengeAnswer: 'correct', aiChallengeChosen: true } });
    const boxes = [...(() => { const d = document.createElement('div'); d.innerHTML = html; return d.querySelectorAll('[data-ll-fig=cluecheck]'); })()];
    const r4 = boxes.find((b) => b.textContent.includes('R4'));
    expect(r4, 'R4 table').toBeTruthy();
    expect([...r4.querySelectorAll('thead th')].map((th) => th.textContent)).toEqual(['R4', 'R7', 'R7 ?']);
    const unanswered = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'detective', challengeIdx: 0, aiDetective: Object.assign({}, card), aiChallengeAnswer: null } });
    expect(unanswered).not.toContain('data-ll-fig="cluecheck"');
  });

  it('a card whose form disagrees with its answer draws nothing', () => {
    const lie = { scenario: 'x', question: 'y?', answer: true, rule: 'r', formal: 'S→M, M ⊬ S', explain: 'e', source: 'offline' };
    const html = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'detective', challengeIdx: 0, aiDetective: lie, aiChallengeAnswer: 'correct', aiChallengeChosen: true } });
    expect(html).not.toContain('data-ll-clue-verdict');
  });
});

describe('Guided Proof Stepper: rule picture from the rule cards', () => {
  it('every mapped step is reproduced by its rule card; unmapped laws get no picture', () => {
    const eng = renderEngine();
    let drawn = 0, none = 0;
    for (const m of E.PROOF_STEPPER_MISSIONS) {
      const known = m.premises.slice();
      for (const st of m.steps) {
        const ok = st.options.find((o) => o.id === st.correctId);
        const tr = V.stepRuleTrace(known, ok.derived, ok.ruleName, eng.RULES, eng.propCanon);
        if (Object.prototype.hasOwnProperty.call(V.STEPPER_RULE_IDS, ok.ruleName)) {
          expect(tr, m.id + ' ' + ok.ruleName).toBeTruthy();
          let lines = known.slice();
          for (const sg of tr.stages) {
            for (const f of sg.from) expect(lines, m.id + ' source ' + f).toContain(f);
            const rule = eng.RULES.find((r) => r.id === sg.id);
            expect(eng.propCanon(rule.check(lines, sg.from))).toBe(eng.propCanon(sg.to));
            lines = lines.concat([sg.to]);
          }
          expect(eng.propCanon(tr.stages[tr.stages.length - 1].to)).toBe(eng.propCanon(ok.derived));
          drawn++;
        } else { expect(tr).toBeNull(); none++; }
        known.push(ok.derived);
      }
    }
    expect(drawn).toBe(12);
    expect(none).toBe(4);
    // a wrong conclusion is never drawn
    expect(V.stepRuleTrace(['P → Q', 'P'], '¬Q', 'Modus Ponens', eng.RULES, eng.propCanon)).toBeNull();
    for (const bad of [null, 'x', 5]) expect(V.stepRuleTrace(bad, 'Q', 'Modus Ponens', eng.RULES, eng.propCanon)).toBeNull();
  });

  it('before the pick the new line is "?"; after it the move is drawn', () => {
    const pick = (html) => fig(html, '[data-ll-fig=rulestep]');
    const s0 = renderTool('logicLab', { logicLab: { mode: 'proof', proofSubMode: 'stepper', stepperMissionIdx: 0, stepperStep: 0 } });
    const f0 = pick(s0);
    expect(f0.getAttribute('data-ll-rulestep')).toBe('now');
    expect(f0.textContent).toContain('¬(P ∨ Q)');
    expect(f0.textContent).toContain('?');
    expect(f0.textContent).not.toContain('¬P ∧ ¬Q');
    const s1 = renderTool('logicLab', { logicLab: { mode: 'proof', proofSubMode: 'stepper', stepperMissionIdx: 0, stepperStep: 1 } });
    const f1 = pick(s1);
    expect(f1.getAttribute('data-ll-rulestep')).toBe('last,now');
    expect(f1.querySelector('[role=group]').textContent).toContain('¬P ∧ ¬Q');
    expect(f1.querySelector('[role=group]').getAttribute('aria-label')).toContain("from ¬(P ∨ Q), De Morgan's gives ¬P ∧ ¬Q");
    // the law-of-equivalence mission has no rule card, so no picture
    const abs = renderTool('logicLab', { logicLab: { mode: 'proof', proofSubMode: 'stepper', stepperMissionIdx: 3, stepperStep: 0 } });
    expect(abs).not.toContain('data-ll-fig="rulestep"');
    // the two-rule step: Double Negation first, then Disjunctive Syllogism
    const dn = renderTool('logicLab', { logicLab: { mode: 'proof', proofSubMode: 'stepper', stepperMissionIdx: 5, stepperStep: 2 } });
    expect(pick(dn).textContent).toContain('¬¬P');
  });
});

describe('Quick-fire: the evaluation tree for a missed row, after the whole column', () => {
  it('render-scope truth table and the tree agree on every quick-fire row', () => {
    const eng = renderEngine();
    for (const ch of sliceArray('TT_CHALLENGES')) {
      const tb = eng.genTable(ch.expr);
      tb.rows.forEach((r, ri) => expect(V.treeForRow(ch.expr, ri).rootValue, ch.expr + ' row ' + ri).toBe(r.result));
    }
  });

  it('shows only after every row is answered, and only for a missed row', () => {
    const base = { mode: 'challenges', challengeMode: 'quickfire', challengeIdx: 0 };
    expect(renderTool('logicLab', { logicLab: Object.assign({ qfAnswers: { 0: true } }, base) })).not.toContain('data-ll-qf-why');
    expect(renderTool('logicLab', { logicLab: Object.assign({ qfAnswers: { 0: false, 1: false, 2: false, 3: true } }, base) })).not.toContain('data-ll-qf-why');
    const html = renderTool('logicLab', { logicLab: Object.assign({ qfAnswers: { 0: false, 1: true, 2: false, 3: false } }, base) });
    const box = fig(html, '[data-ll-qf-why]');
    expect(box.getAttribute('data-ll-qf-why')).toBe('1');
    expect(box.textContent).toContain('Why row 2 is F');
    expect(box.querySelectorAll('button').length).toBe(2); // rows 2 and 4 were missed
    const picked = renderTool('logicLab', { logicLab: Object.assign({ qfAnswers: { 0: false, 1: true, 2: false, 3: false }, qfWhyRow: 3 }, base) });
    expect(fig(picked, '[data-ll-qf-why]').getAttribute('data-ll-qf-why')).toBe('3');
    const hostile = renderTool('logicLab', { logicLab: Object.assign({ qfAnswers: { 0: false, 1: true, 2: false, 3: false }, qfWhyRow: '__proto__' }, base) });
    expect(fig(hostile, '[data-ll-qf-why]').getAttribute('data-ll-qf-why')).toBe('1');
  });
});

describe('"Open visual" canvas: readable at 390 and reduced motion read live', () => {
  function recordingCanvas(w, h) {
    const calls = { text: [], raf: 0 };
    const state = { font: '10px sans-serif', textAlign: 'start' };
    const ctx2d = new Proxy({}, {
      get: (_t, p) => {
        if (p === 'measureText') return (s) => ({ width: String(s).length * (parseFloat(state.font.replace(/^bold /, '')) || 10) * 0.6 });
        if (p === 'fillText') return (s, x, y) => calls.text.push({ s: String(s), x, y, font: state.font, align: state.textAlign });
        if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop: () => {} });
        if (p in state) return state[p];
        return () => {};
      },
      set: (_t, p, v) => { state[p] = v; return true; },
    });
    HTMLCanvasElement.prototype.getContext.mockImplementation(() => ctx2d);
    Object.defineProperty(HTMLCanvasElement.prototype, 'offsetWidth', { configurable: true, get: () => w });
    Object.defineProperty(HTMLCanvasElement.prototype, 'offsetHeight', { configurable: true, get: () => h });
    return calls;
  }
  function mq(matches) {
    const ls = new Set();
    const m = { matches, addEventListener: (_e, f) => ls.add(f), removeEventListener: (_e, f) => ls.delete(f), fire(v) { m.matches = v; [...ls].forEach((f) => f({ matches: v })); }, ls };
    window.matchMedia = () => m;
    return m;
  }
  async function mountCanvas() {
    window.ResizeObserver = window.ResizeObserver || class { observe() {} disconnect() {} };
    function App() {
      const [state, setState] = React.useState({ logicLab: { showTruthLab: true } });
      return cfg.render(makeCtx({ toolData: state, setToolData: setState, addToast: () => {} }));
    }
    root = ReactDOMClient.createRoot(document.getElementById('root'));
    await React.act(() => root.render(React.createElement(App)));
  }
  afterEach(() => { delete HTMLCanvasElement.prototype.offsetWidth; delete HTMLCanvasElement.prototype.offsetHeight; });

  it('phone width: every canvas text is 12 px or more and stays inside the frame', async () => {
    const m = mq(true); // reduced motion: one complete static frame
    const calls = recordingCanvas(330, 250);
    await mountCanvas();
    expect(calls.text.length).toBeGreaterThan(15);
    for (const c of calls.text) {
      const px = parseFloat(c.font.replace(/^bold /, ''));
      expect(px, c.s + ' ' + c.font).toBeGreaterThanOrEqual(12);
      const wdt = c.s.length * px * 0.6;
      const left = c.align === 'center' ? c.x - wdt / 2 : (c.align === 'right' ? c.x - wdt : c.x);
      expect(left, c.s).toBeGreaterThanOrEqual(0);
      expect(left + wdt, c.s).toBeLessThanOrEqual(330);
      expect(c.y).toBeLessThanOrEqual(250);
    }
    expect(calls.text.map((c) => c.s).join(' ')).toContain('Boole 1854.'); // the note is kept, word for word
    expect(m.ls.size).toBe(1);
  });

  it('turning reduced motion on stops the loop; turning it off restarts it; unmount removes the listener', async () => {
    const m = mq(false);
    recordingCanvas(600, 250);
    let rafId = 0;
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => ++rafId);
    const caf = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    await mountCanvas();
    expect(raf).toHaveBeenCalledTimes(1);
    m.fire(true);
    expect(caf).toHaveBeenCalled();
    expect(raf).toHaveBeenCalledTimes(1); // no new frame scheduled while reduced
    m.fire(false);
    expect(raf).toHaveBeenCalledTimes(2);
    expect(m.ls.size).toBe(1);
    await React.act(() => root.unmount());
    root = null;
    expect(m.ls.size).toBe(0);
  });
});

describe('no XP for looking', () => {
  it('opening the pictures pays nothing', async () => {
    const xp = [];
    function App() {
      const [state, setState] = React.useState({ logicLab: { mode: 'proof', proofSubMode: 'stepper', stepperMissionIdx: 0, stepperStep: 1 } });
      return cfg.render(makeCtx({ toolData: state, setToolData: setState, awardXP: (...a) => xp.push(a), addToast: () => {} }));
    }
    root = ReactDOMClient.createRoot(document.getElementById('root'));
    await React.act(() => root.render(React.createElement(App)));
    expect(document.querySelector('[data-ll-fig=rulestep]')).toBeTruthy();
    expect(xp).toEqual([]);
  });
});
