// AI Literacy Lab visuals pass (2026-11-29): the "watch it write" sampling stage, the chance strip,
// the draw-many tally, grouped token chips, the three-temperature panels, the spotter passage map and
// the prompt-anatomy board. These tests pin that every picture is a replay of what the lab's own
// engine produced (pseudoTokenize, softmaxAtTemperature, sampleNextToken, scoreSpotterAttempt), that
// the animation only reveals a pick that was already made, and that answer-carrying pictures stay
// hidden until the student commits.
//
// Fail-first: LLM_VISUALS_SOURCE=<path to the pre-pass copy> runs this file against the old source,
// where every test fails (no LlmLiteracyVis, no stages).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, resetStemLab, makeCtx } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const SOURCE_PATH = process.env.LLM_VISUALS_SOURCE || 'stem_lab/stem_tool_llm_literacy.js';
const source = readFileSync(SOURCE_PATH, 'utf8');
const TEMPS = [0, 0.05, 0.2, 0.7, 1, 1.2, 2];
let V, E;

function load() {
  delete window.LlmLiteracyVis;
  delete window.LlmLiteracyPure;
  resetStemLab();
  new Function(source)();
  V = window.LlmLiteracyVis;
  E = window.LlmLiteracyPure;
}
const sum = (list) => list.reduce((a, b) => a + b, 0);

describe('chance strip and one pick', () => {
  beforeEach(load);

  it('gives every candidate a slice exactly as wide as its chance, end to end from 0 to 1', () => {
    for (const c of V.writerContexts()) for (let s = 0; s < c.slots.length; s++) for (const T of TEMPS) {
      const dist = V.writerDistribution(c.id, s, T);
      const engine = E.softmaxAtTemperature(c.slots[s].map((x) => x.logit), T);
      expect(dist.rows).toHaveLength(c.slots[s].length);
      dist.rows.forEach((row, i) => {
        expect(row.prob).toBeCloseTo(engine.probs[i], 12);
        expect(row.x1 - row.x0).toBeCloseTo(engine.probs[i], 9);
        expect(row.x0).toBeCloseTo(i === 0 ? 0 : dist.rows[i - 1].x1, 12);
        expect(row.label).toBe(c.slots[s][i].tok.trim());
      });
      expect(dist.rows[dist.rows.length - 1].x1).toBe(1);
    }
  });

  it('shows the pick the engine made: same index, and the random spot sits inside the picked slice', () => {
    for (const c of V.writerContexts()) for (let s = 0; s < c.slots.length; s++) for (const T of TEMPS) for (let run = 1; run <= 60; run++) {
      const tr = V.writerStep(c.id, s, T, run);
      const engine = E.sampleNextToken(c.slots[s], T, V.writerSeed(c.id, T, run, s));
      expect(tr.chosenIndex).toBe(engine.chosenIndex);
      expect(tr.chosen.tok).toBe(engine.chosen.tok);
      expect(V.pickIndex(tr.metrics.probs, tr.r)).toBe(tr.chosenIndex);
      const slice = tr.rows[tr.chosenIndex];
      expect(tr.r).toBeGreaterThanOrEqual(slice.x0 - 1e-9);
      expect(tr.r).toBeLessThanOrEqual(slice.x1 + 1e-9);
    }
  });

  it('reshapes with temperature: near 0 one bar takes everything, higher is flatter, order never changes', () => {
    for (const c of V.writerContexts()) {
      const tops = [0.05, 0.2, 0.7, 1.2, 2].map((T) => V.writerDistribution(c.id, 0, T).rows.map((r) => r.prob));
      expect(tops[0][0]).toBeGreaterThan(0.999);
      for (let k = 1; k < tops.length; k++) expect(tops[k][0]).toBeLessThan(tops[k - 1][0]);
      tops.forEach((probs) => { for (let i = 1; i < probs.length; i++) expect(probs[i]).toBeLessThanOrEqual(probs[i - 1]); });
      expect(V.writerDistribution(c.id, 0, 0).rows.map((r) => r.prob)).toEqual([1, 0, 0, 0, 0, 0]);
    }
  });

  it('over many picks, each candidate is picked about as often as its bar says', () => {
    for (const T of [0.2, 0.7, 1.5]) {
      const dist = V.writerDistribution('winter', 0, T);
      const counts = dist.rows.map(() => 0);
      const N = 6000;
      for (let run = 1; run <= N; run++) counts[V.writerStep('winter', 0, T, run).chosenIndex]++;
      dist.rows.forEach((row, i) => expect(Math.abs(counts[i] / N - row.prob), 'T ' + T + ' choice ' + i).toBeLessThan(0.025));
    }
  });

  it('marker path ends exactly on the drawn spot and stays on the strip', () => {
    for (const r of [0, 0.004, 0.37, 0.5, 0.92, 1]) {
      expect(V.markerFrame(r, 1)).toBe(r);
      expect(V.markerFrame(r, 0)).toBe(0);
      for (let p = 0; p <= 1; p += 0.05) { const x = V.markerFrame(r, p); expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(1); }
    }
  });
});

describe('a whole sentence, one pick at a time', () => {
  beforeEach(load);

  it('finished sentence = starter + the drawn pieces, and every earlier frame is a prefix of it', () => {
    for (const c of V.writerContexts()) for (const T of [0, 0.7, 1.6]) for (let run = 1; run <= 25; run++) {
      const full = V.writerRun(c.id, T, run);
      expect(full.steps).toHaveLength(c.slots.length);
      expect(full.text).toBe(c.prefix + full.steps.map((s) => s.chosen.tok).join(''));
      for (let k = 0; k <= full.steps.length; k++) {
        const frame = V.writerText(c.id, full.steps.slice(0, k));
        expect(full.text.startsWith(frame)).toBe(true);
        if (k === full.steps.length) expect(frame).toBe(full.text);
      }
      full.steps.forEach((s, i) => expect(s).toEqual(V.writerStep(c.id, i, T, run)));
    }
  });

  it('is repeatable for the same run, always picks the top piece at temperature 0, and varies when hot', () => {
    expect(V.writerRun('sky', 0.7, 3)).toEqual(V.writerRun('sky', 0.7, 3));
    for (let run = 1; run <= 20; run++) expect(V.writerRun('sky', 0, run).steps.map((s) => s.chosenIndex)).toEqual([0, 0, 0]);
    const hot = new Set(); for (let run = 1; run <= 40; run++) hot.add(V.writerRun('sky', 1.6, run).text);
    expect(hot.size).toBeGreaterThan(10);
  });

  it('offers the four curated starters and falls back to the first for an unknown id', () => {
    expect(V.writerContexts().map((c) => c.id)).toEqual(['rainy', 'sky', 'news', 'winter']);
    expect(V.writerContext('nope').id).toBe('rainy');
    expect(V.writerContext('__proto__').id).toBe('rainy');
  });
});

describe('next-token examples: listed chances plus "all others"', () => {
  beforeEach(load);
  const EX = [
    { predictions: [{ tok: ' Paris', pct: 94 }, { tok: ' a', pct: 2 }, { tok: ' the', pct: 2 }, { tok: ' Lyon', pct: 1 }, { tok: ' located', pct: 1 }] },
    { predictions: [{ tok: ' the', pct: 22 }, { tok: ' a', pct: 14 }, { tok: ' certain', pct: 6 }, { tok: ' dark', pct: 4 }, { tok: ' human', pct: 3 }] },
  ];

  it('adds an "all others" slice only when the listed chances stop short of 100', () => {
    const full = V.chanceParts(EX[0]);
    expect(full.some((p) => p.isTail)).toBe(false);
    const part = V.chanceParts(EX[1]);
    expect(part[part.length - 1]).toMatchObject({ isTail: true, pct: 51 });
    for (const parts of [full, part]) {
      expect(sum(parts.map((p) => p.pct))).toBe(100);
      expect(parts[parts.length - 1].x1).toBe(1);
      parts.forEach((p) => expect(p.x1 - p.x0).toBeCloseTo(p.pct / 100, 9));
    }
  });

  it('a single draw is the same draw the tally counts, and many draws follow the chances', () => {
    for (const ex of EX) {
      const parts = V.chanceParts(ex);
      for (let n = 0; n < 30; n++) {
        const one = V.drawPart(parts, 'nexttok|x', n);
        expect(V.tallyParts(parts, 'nexttok|x', n, 1)[one.index]).toBe(1);
        expect(one.r).toBeGreaterThanOrEqual(parts[one.index].x0 - 1e-9);
        expect(one.r).toBeLessThanOrEqual(parts[one.index].x1 + 1e-9);
      }
      const counts = V.tallyParts(parts, 'nexttok|x', 0, 5000);
      expect(sum(counts)).toBe(5000);
      parts.forEach((p, i) => expect(Math.abs(counts[i] / 5000 - p.prob)).toBeLessThan(0.025));
    }
  });
});

describe('tokens, temperature panels, spotter map, anatomy board', () => {
  beforeEach(load);

  it('groups the lab’s own token chips by typed word without changing them', () => {
    const samples = ['The dog was running quickly because it was unhappy.', 'function hello(name) {\n  return "Hi, " + name + "!";\n}',
      'https://www.example.com/path/to/resource?id=42&view=full', 'I had pizza 🍕 and ice cream 🍨 at the park 🏞️ today!',
      'The paleontologist misidentified the pseudoscorpion as an arthropod.', '', '   ', "don't re-do  ️ x", 'Zoë naïve 你好 𝐀bc', 'Emily Christopher Nguyen'];
    for (const s of samples) {
      const groups = V.tokenGroups(s);
      expect([].concat(...groups.map((g) => g.toks)), JSON.stringify(s)).toEqual(E.pseudoTokenize(s));
      expect(groups.map((g) => g.src).join('')).toBe(s);
    }
    expect(V.tokenCounts(samples[0])).toEqual({ words: 9, splitWords: 3, tokens: 13 });
    expect(V.tokenCounts(samples[0]).tokens).toBe(E.pseudoTokenize(samples[0]).filter((t) => t.kind !== 'space').length);
    expect(V.tokenGroups(samples[0]).filter((g) => g.toks.length > 1).map((g) => g.src)).toEqual(['running', 'quickly', 'unhappy']);
    expect(V.tokenCounts('Emily Christopher Nguyen').splitWords).toBe(0);
  });

  it('temperature panels are the engine’s own distribution for that prompt', () => {
    const prompt = 'Write a one-sentence explanation of why the sky is blue, for a 7th grader.';
    const panels = V.tempPanels(prompt, [0.2, 0.7, 1.2]);
    panels.forEach((pn, i) => {
      const engine = E.computePlaygroundDistribution(prompt, [0.2, 0.7, 1.2][i]);
      expect(pn.contextId).toBe('sky');
      expect(pn.rows.map((r) => r.prob)).toEqual(engine.candidates.map((c) => c.prob));
      expect(pn.rows.map((r) => r.pct)).toEqual(engine.candidates.map((c) => c.pct));
      expect(pn.top1Pct).toBe(Math.round(engine.metrics.top1Prob * 100));
    });
    expect(panels[0].top1Pct).toBeGreaterThan(panels[1].top1Pct);
    expect(panels[1].top1Pct).toBeGreaterThan(panels[2].top1Pct);
  });

  it('spotter map agrees with the engine’s score for any set of flags', () => {
    const rng = E.mulberry32(77);
    for (let trial = 0; trial < 200; trial++) {
      const passage = { segments: Array.from({ length: 3 + Math.floor(rng() * 8) }, (_, i) => ({ text: 'x'.repeat(1 + Math.floor(rng() * 40)), error: rng() < 0.3 })) };
      const picks = {}; passage.segments.forEach((_, i) => { if (rng() < 0.4) picks[i] = true; });
      const map = V.spotterStrip(passage, picks);
      const score = E.scoreSpotterAttempt(passage, picks, 0);
      expect(map.counts.caught).toBe(score.hits);
      expect(map.counts.missed).toBe(score.misses);
      expect(map.counts.falseAlarm).toBe(score.falsePos);
      expect(map.errors).toBe(score.errors);
      expect(sum(map.cells.map((c) => c.share))).toBeCloseTo(1, 9);
      map.cells.forEach((c, i) => expect(c.error).toBe(passage.segments[i].error));
    }
    expect(V.spotterStrip(null, null)).toEqual({ cells: [], counts: { caught: 0, missed: 0, falseAlarm: 0, fine: 0 }, errors: 0 });
  });

  it('anatomy board files answered phrases under their real part and never the phrase still on screen', () => {
    const roles = [{ id: 'role' }, { id: 'task' }, { id: 'context' }];
    const phrases = [{ text: 'A', correct: 'role' }, { text: 'B', correct: 'task' }, { text: 'C', correct: 'context' }, { text: 'D', correct: 'task' }];
    const open = V.anatomyBoard(phrases, roles, [1, 3], 3, false);
    expect(open.placedCount).toBe(1);
    expect(JSON.stringify(open)).not.toContain('"D"');
    expect(open.slots.find((s) => s.id === 'task').phrases.map((p) => p.text)).toEqual(['B']);
    const done = V.anatomyBoard(phrases, roles, [1, 3], 3, true);
    expect(done.slots.find((s) => s.id === 'task').phrases).toEqual([{ index: 1, text: 'B', isNew: false }, { index: 3, text: 'D', isNew: true }]);
    expect(V.anatomyBoard(phrases, roles, [9, -1, 'x', 1, 1], -1, false).placedCount).toBe(1);
    expect(V.anatomyBoard(phrases, roles, null, -1, false).placedCount).toBe(0);
  });
});

describe('the stages, mounted', () => {
  let root, container, state, said, xp;

  function mount(initial, ctxExtra) {
    state = { llmLiteracy: initial || {} };
    said = []; xp = [];
    function Host() {
      const [data, setData] = React.useState(state);
      state = data;
      return window.StemLab._registry.llmLiteracy.render(makeCtx({ toolData: data, setToolData: setData, announceToSR: (m) => said.push(String(m)), awardXP: (...a) => xp.push(a), ...(ctxExtra || {}) }));
    }
    container = document.createElement('div'); document.body.append(container);
    root = ReactDOMClient.createRoot(container);
    act(() => root.render(React.createElement(Host)));
  }
  const tick = (ms) => act(() => { vi.advanceTimersByTime(ms); });
  const ticks = (k, ms) => { for (let i = 0; i < k; i++) tick(ms); };
  const btn = (scope, text) => [...scope.querySelectorAll('button')].find((el) => el.textContent.includes(text));
  const click = (el) => { expect(el).toBeTruthy(); act(() => el.click()); };
  const enter = (tile) => click(btn(container, tile));
  const fig = (name) => container.querySelector('[data-ll-fig="' + name + '"]');

  beforeEach(() => { vi.useFakeTimers(); delete window.matchMedia; localStorage.setItem('alloLlmLitSeenWelcome', '1'); load(); });
  afterEach(() => { if (root) act(() => root.unmount()); container?.remove(); root = null; vi.clearAllTimers(); vi.useRealTimers(); delete window.matchMedia; });

  it('writer: the pick stays hidden while the marker moves, then the sentence grows by exactly that piece', () => {
    mount();
    enter('How LLMs Work');
    const stage = fig('writer');
    expect(stage).toBeTruthy();
    const first = V.writerStep('rainy', 0, 0.7, 1);
    const prefix = V.writerContext('rainy').prefix;
    expect(stage.querySelector('[data-ll-sentence]').getAttribute('data-ll-sentence')).toBe(prefix);
    expect(stage.querySelector('[data-ll-marker]')).toBeNull();
    // the bars are the engine's chances for piece 1
    const fills = [...stage.querySelectorAll('[data-ll-bars="writer"] [data-ll-fill]')].map((el) => parseFloat(el.style.width));
    V.writerDistribution('rainy', 0, 0.7).rows.forEach((row, i) => expect(fills[i]).toBeCloseTo(row.prob * 100, 1));
    click(stage.querySelector('[data-ll-main="writer"]'));
    expect(fig('writer').getAttribute('data-ll-phase')).toBe('rolling');
    expect(fig('writer').querySelector('[data-ll-picked]')).toBeNull();
    expect(fig('writer').querySelector('[data-ll-sentence]').getAttribute('data-ll-sentence')).toBe(prefix);
    expect(fig('writer').querySelector('[data-ll-marker]').className).toContain('is-rolling');
    tick(1200);
    expect(fig('writer').getAttribute('data-ll-phase')).toBe('landed');
    expect(fig('writer').querySelector('[data-ll-sentence]').getAttribute('data-ll-sentence')).toBe(prefix + first.chosen.tok);
    expect(fig('writer').querySelector('[data-ll-picked]').getAttribute('data-ll-row')).toBe(String(first.chosenIndex));
    expect(Number(fig('writer').querySelector('[data-ll-marker]').getAttribute('data-ll-marker'))).toBeCloseTo(first.r * 100, 1);
    expect(fig('writer').querySelector('[data-ll-marker]').className).not.toContain('is-rolling');
    expect(said[said.length - 1]).toContain(first.chosen.label);
    expect(xp).toEqual([]);
  });

  it('writer: "Finish the sentence" ends on the sentence the engine drew, and a new sentence uses a new run', () => {
    mount();
    enter('How LLMs Work');
    click(fig('writer').querySelector('[data-ll-auto="writer"]'));
    ticks(40, 300);
    const run1 = V.writerRun('rainy', 0.7, 1);
    expect(fig('writer').querySelector('[data-ll-sentence]').getAttribute('data-ll-sentence')).toBe(run1.text);
    expect(fig('writer').querySelector('[data-ll-picked]').getAttribute('data-ll-row')).toBe(String(run1.steps[2].chosenIndex));
    expect(said.join(' ')).toContain('The sentence is finished.');
    click(fig('writer').querySelector('[data-ll-main="writer"]')); // "Write a new sentence"
    expect(fig('writer').querySelector('[data-ll-sentence]').getAttribute('data-ll-sentence')).toBe(run1.prefix);
    click(fig('writer').querySelector('[data-ll-auto="writer"]'));
    ticks(40, 300);
    expect(fig('writer').querySelector('[data-ll-sentence]').getAttribute('data-ll-sentence')).toBe(V.writerRun('rainy', 0.7, 2).text);
    expect(xp).toEqual([]);
  });

  it('writer: with reduced motion the finished sentence appears at once and is complete', () => {
    window.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {} });
    mount();
    enter('How LLMs Work');
    click(fig('writer').querySelector('[data-ll-auto="writer"]'));
    ticks(12, 1);
    expect(fig('writer').querySelector('[data-ll-sentence]').getAttribute('data-ll-sentence')).toBe(V.writerRun('rainy', 0.7, 1).text);
    expect(fig('writer').getAttribute('data-ll-phase')).toBe('landed');
  });

  it('writer: leaving mid-pick clears its timers', () => {
    mount();
    enter('How LLMs Work');
    click(fig('writer').querySelector('[data-ll-auto="writer"]'));
    tick(400);
    expect(fig('writer').getAttribute('data-ll-phase')).toBe('rolling');
    act(() => root.unmount()); root = null;
    expect(vi.getTimerCount()).toBe(0);
  });

  it('draws: one draw lands on the engine’s pick; 100 more give the tally the helper gives', () => {
    mount();
    enter('How LLMs Work');
    const parts = V.chanceParts({ predictions: [{ pct: 94, tok: ' Paris' }, { pct: 2, tok: ' a' }, { pct: 2, tok: ' the' }, { pct: 1, tok: ' Lyon' }, { pct: 1, tok: ' located' }] });
    const one = V.drawPart(parts, 'nexttok|0', 0);
    click(fig('draw').querySelector('[data-ll-main="draw"]'));
    expect(fig('draw').querySelector('[data-ll-picked]')).toBeNull();
    tick(1200);
    expect(fig('draw').getAttribute('data-ll-draws')).toBe('1');
    expect(fig('draw').querySelector('[data-ll-picked]').getAttribute('data-ll-row')).toBe(String(one.index));
    click(fig('draw').querySelector('[data-ll-many="draw"]'));
    expect(fig('draw').getAttribute('data-ll-draws')).toBe('101');
    const expected = V.tallyParts(parts, 'nexttok|0', 0, 101);
    const shown = [...fig('draw').querySelectorAll('[data-ll-tally]')].map((el) => parseFloat(el.style.width));
    expected.forEach((c, i) => expect(shown[i]).toBeCloseTo((c / 101) * 100, 1));
    expect(xp).toEqual([]);
  });

  it('every new figure in section 1 keeps its text at 12px or larger', () => {
    mount();
    enter('How LLMs Work');
    click(fig('draw').querySelector('[data-ll-many="draw"]'));
    for (const name of ['writer', 'draw', 'tokens', 'temp-panels', 'playground-bars', 'sandbox-bars']) {
      const root2 = fig(name);
      expect(root2, name).toBeTruthy();
      [root2, ...root2.querySelectorAll('*')].forEach((el) => { const fs = parseFloat(el.style.fontSize); if (fs) expect(fs, name + ' ' + el.textContent.slice(0, 30)).toBeGreaterThanOrEqual(12); });
    }
    expect(container.querySelectorAll('svg text').length).toBe(0);
  });

  it('tokens: chips are grouped, and a split word says how many tokens it became', () => {
    mount();
    enter('How LLMs Work');
    const figure = fig('tokens');
    expect(figure.querySelectorAll('[data-ll-tok]').length).toBe(E.pseudoTokenize('The dog was running quickly because it was unhappy.').length);
    expect(figure.querySelectorAll('[data-ll-group="split"]').length).toBe(3);
    expect(figure.textContent).toContain('1 word, 2 tokens');
    expect(figure.querySelector('[data-ll-tokcount]').getAttribute('data-ll-tokcount')).toBe('13');
  });

  it('dark and contrast: the loop card and the token chips do not put light text on white', () => {
    mount(null, { isDark: true, theme: 'dark' });
    enter('How LLMs Work');
    expect(container.querySelector('#llm-lit-s1-loop').style.background).toMatch(/15, 23, 42|#0f172a/i);
    act(() => root.unmount()); container.remove(); root = null;
    mount(null, { isContrast: true, theme: 'contrast' });
    enter('How LLMs Work');
    expect(container.querySelector('#llm-lit-s1-loop').style.background).toMatch(/rgb\(0, 0, 0\)|#000/i);
    const chips = [...fig('tokens').querySelectorAll('[data-ll-tok]')];
    chips.forEach((el) => { expect(el.style.background).toMatch(/rgb\(0, 0, 0\)|#000/i); expect(el.style.color).toMatch(/255, 255, 255|#fff/i); });
    // kind is still told apart without color: by the edge style
    expect(new Set(chips.map((el) => el.getAttribute('data-ll-tok') + ':' + el.style.borderStyle)).size).toBe(4);
    expect(new Set(chips.map((el) => el.style.borderStyle)).size).toBeGreaterThanOrEqual(3);
  });

  it('spotter: the passage map does not exist until the student checks', () => {
    mount();
    enter('Hallucination Spotter');
    expect(fig('spotter-map')).toBeNull();
    expect(container.querySelector('[data-ll-cell]')).toBeNull();
    const phrase = (text) => [...container.querySelectorAll('span[role="button"]')].find((el) => el.textContent === text);
    click(phrase('nitrogen dioxide')); // wrong
    click(phrase('chloroplasts')); // true
    expect(fig('spotter-map')).toBeNull();
    click(btn(container, 'Check my answers'));
    const cells = [...fig('spotter-map').querySelectorAll('[data-ll-cell]')].map((el) => el.getAttribute('data-ll-cell'));
    expect(cells).toEqual(['fine', 'caught', 'fine', 'falseAlarm', 'fine', 'missed', 'fine']);
    click(btn(container, 'Try again'));
    expect(fig('spotter-map')).toBeNull();
  });

  it('anatomy: the phrase on screen is not on the board until it is answered', () => {
    mount({ paIdx: 2, paShown: [0, 2], paAnswered: false, paSeed: 5 });
    enter('Prompt Anatomy');
    const board = () => fig('anatomy-board');
    expect(board().getAttribute('data-ll-placed')).toBe('1');
    expect(board().textContent).not.toContain('The audience is parents');
    expect(board().querySelector('[data-ll-slot="role"]').textContent).toContain('You are a 7th-grade life science teacher');
    click([...container.querySelectorAll('button[role="radio"]')].find((el) => el.textContent.includes('Task')));
    expect(board().getAttribute('data-ll-placed')).toBe('2');
    expect(board().querySelector('[data-ll-slot="context"]').textContent).toContain('The audience is parents');
    expect(board().querySelector('[data-ll-slot="task"]').textContent).not.toContain('The audience is parents');
  });
});
