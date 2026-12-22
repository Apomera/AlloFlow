// Logic Lab visuals pass (2026-11-29): the evaluation tree (parse tree worked out
// bottom-up for one table row), the formula circuit with input switches and a lamp,
// the equivalence match strip, the proof map, the "check every case" argument table,
// the probability area model, and the hero fixes (predict-lock leak, gate labels).
// Every picture is checked against the tool's own evaluator (LOGICLAB_ENGINE):
// a picture that disagrees with the truth table fails here.
// LOGICLAB_VISUALS_SRC points the suite at another copy (the start copy) to confirm
// the render gates fail on the old behaviour.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.LOGICLAB_VISUALS_SRC || 'stem_lab/stem_tool_logiclab.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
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

// The formulas a student meets: Truth Table presets, quick-fire cards, tutor pairs.
function sourceFormulas() {
  const out = new Set();
  const grab = (start, re) => {
    const a = SRC.indexOf(start); // allow-raw-slice: returns early when a < 0
    if (a < 0) return;
    const b = SRC.indexOf('];', a);
    let m;
    const body = SRC.slice(a, b);
    while ((m = re.exec(body))) out.add(m[1].replace(/\\u2227/g, '∧').replace(/\\u2228/g, '∨').replace(/\\u00AC/g, '¬').replace(/\\u2192/g, '→'));
  };
  grab('var PRESETS = [', /expr: '([^']+)'/g);
  grab('var TT_CHALLENGES = [', /expr: '([^']+)'/g);
  grab('var quickPairs = [', /[ab]: '([^']+)'/g);
  return [...out];
}

// Seeded random formulas over P..S with every connective.
function randomFormulas(n) {
  let s = 12345;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const ops = ['∧', '∨', '→', '↔', '⊕'];
  const gen = (d) => {
    const r = rnd();
    if (d <= 0 || r < 0.25) return 'PQRS'[Math.floor(rnd() * 4)];
    if (r < 0.4) return '¬' + gen(d - 1);
    return '(' + gen(d - 1) + ' ' + ops[Math.floor(rnd() * ops.length)] + ' ' + gen(d - 1) + ')';
  };
  return Array.from({ length: n }, () => gen(4));
}

async function mount(seed, overrides = {}) {
  const out = { latest: null, xp: [], said: [] };
  const extra = Object.assign({ awardXP: (id, pts, reason) => out.xp.push({ id, pts, reason }), announceToSR: (m) => out.said.push(m), addToast: () => {} }, overrides);
  function App() {
    const [state, setState] = React.useState(seed);
    out.latest = state.logicLab || {};
    return window.StemLab._registry.logicLab.render(makeCtx(Object.assign({ toolData: state, setToolData: setState }, extra)));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  return out;
}
const btn = (label) => [...document.querySelectorAll('button')].find((b) => ((b.getAttribute('aria-label') || '') + ' ' + b.textContent).toLowerCase().includes(label.toLowerCase()));
async function click(label) {
  const b = btn(label);
  if (!b) throw new Error('no button: ' + label);
  await React.act(async () => { b.click(); });
}

describe('pure model: every picture agrees with the evaluator', () => {
  it('has the formulas to test (presets, quick-fire, tutor pairs)', () => {
    if (!V) return; // start copy has no visuals module
    expect(sourceFormulas().length).toBeGreaterThanOrEqual(15);
  });

  it('circuit lamp equals the truth table on every row of every formula', () => {
    expect(V, 'visuals module').toBeTruthy();
    const forms = sourceFormulas().concat(randomFormulas(250));
    let rows = 0;
    for (const f of forms) {
      const tb = E.genTable(f);
      if (!tb) continue;
      const c = V.circuitFor(f);
      expect(c && !c.tooBig, f).toBe(true);
      for (const r of tb.rows) {
        const sim = V.simulateCircuit(c, r.env);
        expect(sim.output, f).toBe(r.result);
        // every gate's output equals the evaluator on that gate's own subtree
        for (const g of c.gates) expect(sim.gateVals[g.id], f + ' gate ' + g.name).toBe(E.evalNode(g.node, r.env));
        rows++;
      }
    }
    expect(rows).toBeGreaterThan(1000);
  });

  it('circuit gates use standard gate models (IF = OR with NOT on input 1, IFF = XNOR)', () => {
    for (const a of [false, true]) for (const b of [false, true]) {
      expect(V.gateValue('→', a, b)).toBe(!a || b);
      expect(V.gateValue('↔', a, b)).toBe(a === b);
      expect(V.gateValue('⊕', a, b)).toBe(a !== b);
      expect(V.gateValue('∧', a, b)).toBe(a && b);
      expect(V.gateValue('∨', a, b)).toBe(a || b);
      expect(V.gateValue('¬', a, b)).toBe(!a);
    }
  });

  it('circuit layout: gates sit right of their inputs, everything inside the picture', () => {
    for (const f of sourceFormulas()) {
      const c = V.circuitFor(f);
      for (const g of c.gates) {
        for (const s of g.inputs) {
          if (s.kind === 'gate') expect(s.outX, f).toBeLessThan(g.x);
          else expect(c.railX[s.name], f).toBeLessThan(g.x);
        }
        expect(g.outX).toBeLessThan(c.lamp.x);
        expect(g.y - c.gateH / 2).toBeGreaterThan(c.top - 1);
      }
      expect(c.lamp.x + c.lamp.r).toBeLessThan(c.width);
      expect(c.lamp.y + 40).toBeLessThan(c.height);
    }
  });

  it('evaluation tree: each node value is the evaluator on its subtree, worked bottom-up', () => {
    for (const f of sourceFormulas().concat(randomFormulas(120))) {
      const tb = E.genTable(f);
      if (!tb) continue;
      tb.rows.forEach((r, ri) => {
        const tr = V.treeForRow(f, ri);
        if (tr.tooBig) return;
        expect(tr.rootValue, f + ' row ' + ri).toBe(r.result);
        for (const nd of tr.nodes) {
          expect(nd.value).toBe(E.evalNode(nd.node, r.env));
          for (const c of nd.children) expect(tr.nodes[c].post, 'child before parent').toBeLessThan(nd.post);
          if (nd.kind === 'bin') expect(nd.value).toBe(!!E.CONN[nd.label].fn(tr.nodes[nd.children[0]].value, tr.nodes[nd.children[1]].value));
          if (nd.kind === 'not') expect(nd.value).toBe(!tr.nodes[nd.children[0]].value);
          expect(nd.x).toBeGreaterThanOrEqual(18);
          expect(nd.x).toBeLessThanOrEqual(tr.width - 18);
        }
        // nodes on one level never overlap (r = 18)
        const byDepth = {};
        for (const nd of tr.nodes) (byDepth[nd.depth] = byDepth[nd.depth] || []).push(nd.x);
        for (const xs of Object.values(byDepth)) {
          xs.sort((a, b) => a - b);
          for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1], f).toBeGreaterThanOrEqual(36);
        }
      });
    }
  });

  it('the old tree dropped nodes below depth 5; the new one draws them all', () => {
    const f = '¬¬¬¬¬¬P ∧ Q';
    const tr = V.treeForRow(f, 0);
    expect(tr.nodes.length).toBe(9);
    expect(Math.max(...tr.nodes.map((n) => n.depth))).toBe(7);
  });

  it('hostile rows and huge formulas never throw', () => {
    for (const row of [-1, 'abc', 1e9, NaN, null, undefined, 2.5, {}]) {
      const tr = V.treeForRow('P → Q', row);
      expect(tr.row).toBe(row === 2.5 ? 2 : 0);
    }
    expect(V.treeForRow('P ∧ '.repeat(80) + 'P', 0).tooBig).toBe(true); // one letter, 161 nodes
  });

  it('too-long formulas report tooBig instead of drawing a wrong picture', () => {
    const long = Array.from({ length: 20 }, (_, i) => 'PQRS'[i % 4]).join(' ∧ ');
    expect(V.treeForRow(long, 0).tooBig).toBe(true);
    expect(V.circuitFor(long).tooBig).toBe(true);
    expect(V.circuitFor('((((')).toBeNull();
    expect(V.circuitFor(42)).toBeNull();
  });

  it('match strip agrees with the engine on equivalence and the first counterexample', () => {
    const pairs = [['¬(P ∧ Q)', '¬P ∧ ¬Q'], ['¬(P ∧ Q)', '¬P ∨ ¬Q'], ['P → Q', '¬Q → ¬P'], ['P → Q', 'Q → P'], ['P ∧ (Q ∨ R)', '(P ∧ Q) ∨ (P ∧ R)'], ['P ⊕ Q', 'S']];
    for (const [a, b] of pairs) {
      const mr = V.matchRows(a, b);
      const cmp = E.compareExpressionsOffline(a, b);
      expect(mr.equivalent, a + ' vs ' + b).toBe(E.areEquivalent(a, b));
      expect(mr.firstMismatch).toBe(cmp.counterexample ? cmp.counterexample.rowIndex : -1);
      mr.rows.forEach((r) => expect(r.same).toBe(r.a === r.b));
    }
    expect(V.matchRows('P ∧', 'Q').valid).toBe(false);
  });

  it('"check every case" agrees with every built-in and offline argument verdict', () => {
    const cases = [];
    const re = /valid: (true|false), name: [^\n]*?formal: '([^']+)'/g;
    let m;
    while ((m = re.exec(SRC))) cases.push({ valid: m[1] === 'true', formal: m[2].replace(/\\u2192/g, '→').replace(/\\u00AC/g, '¬').replace(/\\u2234/g, '∴').replace(/\\u2717/g, '✗').replace(/\\u2713/g, '✓').replace(/\\u2228/g, '∨').replace(/\\u2227/g, '∧') });
    for (let s = 0; s < 12; s++) { const o = E.generateOfflineFallacy(s, ''); cases.push({ valid: o.valid, formal: o.formal }); }
    let checked = 0;
    for (const c of cases) {
      const ac = V.argumentCheck(c.formal);
      if (!ac) continue;
      expect(ac.valid, c.formal).toBe(c.valid);
      ac.rows.forEach((r) => expect(r.counter).toBe(r.allPremises && !r.conclusion));
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(25);
    expect(V.argumentCheck('∀x(Dog(x)→Mammal(x)), Dog(Fido) ∴ Mammal(Fido) ✓')).toBeNull();
    for (const bad of [null, 7, '', 'P', '∴', 'P ∴ Q ∴ R', 'x'.repeat(500), 'P, Q, R, S, P ∴ Q']) expect(V.argumentCheck(bad)).toBeNull();
  });

  it('proof map keeps only real sources and puts each step below them', () => {
    const steps = [null, { result: 5 }, { result: 'P → R', rule: 'HS', from: ['P0', 'P1', '__proto__', 'S9', 7] }, { result: 'R', rule: 'MP', from: 'P2' }, { result: 'R', rule: 'MP', from: ['S0', 'P2'] }];
    const pm = V.proofMap(['P → Q', 'Q → R', 'P', 12], steps, 1);
    expect(pm.nodes.filter((n) => n.kind === 'premise').length).toBe(3);
    expect(pm.nodes.filter((n) => n.kind === 'step').length).toBe(3);
    for (const e of pm.edges) {
      expect(pm.byKey[e.from]).toBeTruthy();
      expect(pm.byKey[e.to].level).toBeGreaterThan(pm.byKey[e.from].level);
    }
    for (const n of pm.nodes) { expect(n.x).toBeGreaterThanOrEqual(0); expect(n.x + n.w).toBeLessThanOrEqual(pm.width + 0.01); }
    expect(V.proofMap(null, 'junk', -1).nodes).toEqual([]);
  });
});

describe('render: nothing is revealed before the student commits', () => {
  const lockedPredict = { expression: 'P → Q', predictMode: true, predictExpr: 'P → Q' };

  it('predict-first hides the hero classification, true count and density bar', () => {
    const html = renderTool('logicLab', { logicLab: lockedPredict });
    expect(html).not.toMatch(/>contingency</);
    expect(html).not.toMatch(/>3 true</);
    expect(html).not.toMatch(/3 true \/ 1 false/);
    expect(html).toContain('data-ll-density="hidden"');
  });

  it('predict-first hides tree values and the formula circuit', () => {
    const html = renderTool('logicLab', { logicLab: lockedPredict });
    expect(html).toContain('Values stay hidden until you check your prediction.');
    expect(html).not.toContain('Evaluation tree for');
    const gates = renderTool('logicLab', { logicLab: Object.assign({ mode: 'gates', gatesSubMode: 'circuit' }, lockedPredict) });
    expect(gates).toContain('data-ll-circuit="locked"');
    expect(gates).not.toContain('data-ll-fig="circuit"');
  });

  it('after the prediction is checked, tree and density come back and agree with the table', () => {
    const html = renderTool('logicLab', { logicLab: { expression: 'P → Q', evalRow: 2 } });
    expect(html).toContain('data-ll-density="3/4"');
    expect(html).toMatch(/width:75%/);
    expect(html).toContain('Result for row 3: P → Q is F (false).');
  });

  it('the argument table appears only after the student answers', () => {
    const before = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'fallacy', challengeIdx: 0 } });
    expect(before).not.toContain('data-ll-fig="argcheck"');
    const after = renderTool('logicLab', { logicLab: { mode: 'challenges', challengeMode: 'fallacy', challengeIdx: 0, challengeAnswer: 'wrong', challengeChosen: true } });
    expect(after).toContain('data-ll-fig="argcheck"');
    expect(after).toContain('Row 2: every premise is T but the conclusion is F.');
  });

  it('the proof map shows only steps the student made (no next step, goal not reached)', () => {
    const html = renderTool('logicLab', { logicLab: { mode: 'proof', proofSubMode: 'builder', currentChallenge: 2 } });
    expect(html).toContain('data-ll-proofmap="0"');
    expect(html).toContain('not reached yet');
    expect(html).not.toContain('Hypothetical Syllogism</text>');
    const done = renderTool('logicLab', { logicLab: { mode: 'proof', proofSubMode: 'builder', currentChallenge: 2, proofComplete: true, proofSteps: [{ result: 'P → R', rule: 'Hypothetical Syllogism', from: ['P0', 'P1'] }, { result: 'R', rule: 'Modus Ponens', from: ['S0', 'P2'] }] } });
    expect(done).toContain('data-ll-proofmap="reached"');
    expect(done).toContain('reached at step 2');
  });

  it('the hero gate is labelled as the Logic Gates gate (A, B), not the formula', () => {
    const html = renderTool('logicLab', { logicLab: {} });
    expect(html).toContain('Logic Gates mode gate: AND with A = 0 and B = 0 gives 0 (false).');
    expect(html).not.toContain('Formula: P → Q');
  });

  it('probability area model uses the same numbers as the bars', () => {
    const html = renderTool('logicLab', { logicLab: { mode: 'simLogic', _simLogic: { pTrue: 30, qTrue: 60, threshold: 80 } } });
    expect(html).toContain('data-ll-area="30x60"');
    expect(html).toContain('The crosshatched overlap is P and Q: 18 percent');
  });

  it('hostile saved state renders without throwing', () => {
    const states = [
      { evalRow: 'x', circuitIn: 'junk', cmpPick: { key: 5 }, expression: '((((' },
      { evalRow: -5, expression: '¬'.repeat(400) + 'P' },
      { evalRow: 1e9, expression: Array.from({ length: 30 }, (_, i) => 'PQRS'[i % 4]).join(' ∧ ') },
      { mode: 'gates', gatesSubMode: 'circuit', expression: 'P ⊕', circuitIn: [] },
      { mode: 'gates', gatesSubMode: 'circuit', expression: 'P ∧ (Q ∨ R)', circuitIn: { P: 'yes', Q: 1, __proto__: { R: true } } },
      { showTutor: true, compareExpr: 12, cmpPick: { key: 'P → Q||¬P ∨ ¬Q', row: 99 } },
      { mode: 'proof', proofSubMode: 'builder', proofSteps: [null, { result: 5 }, { result: 'P', from: 'P0' }, { result: 'Q', from: [{}, 'S7'] }] },
      { mode: 'challenges', challengeMode: 'fallacy', challengeIdx: 2, challengeAnswer: 'correct' },
      { mode: 'simLogic', _simLogic: { pTrue: 'x', qTrue: -50, threshold: 1e9 } },
    ];
    for (const s of states) {
      const html = renderTool('logicLab', { logicLab: s });
      expect(html.length).toBeGreaterThan(1000);
    }
  });
});

describe('interaction: playback is driven by the model, cleans up, and pays no XP', () => {
  it('"Work it out" reveals the tree bottom-up and ends on the table value', async () => {
    vi.useFakeTimers();
    const out = await mount({ logicLab: { expression: '(P ∧ (P → Q)) → Q', evalRow: 2 } });
    await click('Work out this row');
    expect(document.querySelector('[data-ll-eval-tree] [role=status]').textContent).toContain('Step 1 of 7: P is T.');
    await React.act(async () => { vi.advanceTimersByTime(800 * 3); });
    expect(document.querySelector('[data-ll-eval-tree] [role=status]').textContent).toContain('Step 4 of 7');
    await React.act(async () => { vi.advanceTimersByTime(800 * 10); });
    expect(document.querySelector('[data-ll-eval-tree] [role=status]').textContent).toContain('Result for row 3: (P ∧ (P → Q)) → Q is T (true).');
    expect(vi.getTimerCount()).toBe(0);
    expect(out.said.join(' | ')).toContain('is true on this row');
    expect(out.xp).toEqual([]);
  });

  it('reduced motion shows the finished tree at once', async () => {
    window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
    vi.useFakeTimers();
    await mount({ logicLab: { expression: 'P → Q', evalRow: 2 } });
    await click('Work out this row');
    expect(document.querySelector('[data-ll-eval-tree] [role=status]').textContent).toContain('Result for row 3: P → Q is F (false).');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('"Run every input" fills the lamp strip; its final frame equals the truth table', async () => {
    vi.useFakeTimers();
    const out = await mount({ logicLab: { mode: 'gates', gatesSubMode: 'circuit', expression: 'P ∧ (Q ∨ R)' } });
    await click('Run every input through');
    expect(document.querySelector('[data-ll-run-strip]').getAttribute('data-ll-run-strip')).toBe('1');
    await React.act(async () => { vi.advanceTimersByTime(700 * 10); });
    const strip = document.querySelector('[data-ll-run-strip]');
    expect(strip.getAttribute('data-ll-run-strip')).toBe('8');
    const cells = [...strip.querySelectorAll('.font-mono')].map((c) => c.textContent);
    const tb = E.genTable('P ∧ (Q ∨ R)');
    expect(cells).toEqual(tb.rows.map((r) => ['P', 'Q', 'R'].map((v) => (r.env[v] ? '1' : '0')).join('') + ' → ' + (r.result ? '1' : '0')));
    expect(strip.textContent).toContain('The lamp was on for 3 of 8 input rows. The truth table has 3 T rows.');
    expect(vi.getTimerCount()).toBe(0);
    expect(out.xp).toEqual([]);
  });

  it('leaving the mode mid-run stops the timer; coming back shows the settled circuit', async () => {
    vi.useFakeTimers();
    await mount({ logicLab: { mode: 'gates', gatesSubMode: 'circuit', expression: 'P ∧ (Q ∨ R)' } });
    await click('Run every input through');
    expect(vi.getTimerCount()).toBe(1);
    await click('Truth Tables — switch mode');
    expect(vi.getTimerCount()).toBe(0);
    await click('Logic Gates — switch mode');
    expect(document.querySelector('[data-ll-run-strip]')).toBeNull();
    expect(document.querySelector('[data-ll-fig=circuit]')).toBeTruthy();
  });

  it('flipping a switch changes the lamp exactly as the table says', async () => {
    const out = await mount({ logicLab: { mode: 'gates', gatesSubMode: 'circuit', expression: 'P → Q', circuitIn: { P: true, Q: false } } });
    const status = () => document.querySelector('[data-ll-circuit] [role=status]').textContent;
    expect(status()).toContain('Lamp OFF (0, false). Truth table row 3 says F.');
    await click('Input Q is 0');
    expect(out.latest.circuitIn).toEqual({ P: true, Q: true });
    expect(status()).toContain('Lamp ON (1, true). Truth table row 4 says T.');
    expect(out.xp).toEqual([]);
  });

  it('unmounting mid-playback leaves no timer behind', async () => {
    vi.useFakeTimers();
    await mount({ logicLab: { expression: '(P ∧ (P → Q)) → Q' } });
    await click('Work out this row');
    expect(vi.getTimerCount()).toBe(1);
    await React.act(() => root.unmount());
    root = null;
    expect(vi.getTimerCount()).toBe(0);
  });
});
