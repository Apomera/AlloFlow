import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Names placed around the body without touching each other, and practice questions that teach instead of giving the answer away.
vi.setConfig({ testTimeout: 300000, hookTimeout: 300000 });
const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const source = readFileSync('stem_lab/stem_tool_dissection.js', 'utf8').replace(/\r\n/g, '\n');
const cut = (from, to) => { const a = source.indexOf(from), b = source.indexOf(to, a); if (a < 0 || b < 0) throw new Error('not found: ' + from); return source.slice(a, b); };
const { names, FRAMES } = new Function(cut('  function dissectionMarginLabels(', '  var DISSECTION_PLAN_WORDS = {') + '; return { names: dissectionMarginLabels, FRAMES: DISSECTION_MARGIN_FRAMES };')();
const quiz = new Function(cut('  var DISSECTION_GUIDE = ', '  function dissectionGuideOrder(') + cut('  function dissectionSentenceExcerpt(', '\n  }\n') + '\n  }\n' + cut('  function dissectionStructureCue(', '  function dissectionInquiryMetrics(') + '; return { clue: dissectionQuizClue, choices: dissectionQuizChoices, guide: DISSECTION_GUIDE };')();

const lineOf = (item, card) => { // the line runs from the part to the nearest edge of its card
  const x = Math.max(card.x, Math.min(card.x + item.w, item.px)), y = Math.max(card.y, Math.min(card.y + item.h, item.py)); return [item.px, item.py, x, y];
};
const side = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
const crossing = (a, b) => side(...a, b[0], b[1]) * side(...a, b[2], b[3]) < -1 && side(...b, a[0], a[1]) * side(...b, a[2], a[3]) < -1;
const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('names around the body', () => {
  it.each(Object.keys(FRAMES))('never overlap, cross or leave the field: %s', shape => {
    const frame = FRAMES[shape]; let shown = 0, asked = 0;
    for (let run = 1; run <= 25; run++) {
      const next = random(run * 97), count = 2 + Math.floor(next() * 11), box = { x0: frame.x0 * 500, x1: frame.x1 * 500, y0: frame.y0 * 600, y1: frame.y1 * 600 };
      const items = Array.from({ length: count }, (_, i) => ({ id: 'p' + i, px: box.x0 + 10 + next() * (box.x1 - box.x0 - 20), py: box.y0 + 10 + next() * (box.y1 - box.y0 - 20), w: 50 + next() * 70, h: next() > 0.8 ? 41 : 26 }));
      const field = { left: 10, right: 490, top: 14, bottom: 552, gap: 5, upright: !!frame.upright, box, blocks: [{ x: 0, y: 0, width: 250, height: 50 }, { x: 310, y: 522, width: 500, height: 600 }] };
      const places = names(items, field), placed = items.filter(item => places[item.id]); asked += count; shown += placed.length;
      placed.forEach((a, i) => {
        const p = places[a.id]; expect(p.x).toBeGreaterThanOrEqual(9.9); expect(p.x + a.w).toBeLessThanOrEqual(490.1); expect(p.y).toBeGreaterThanOrEqual(13.9); expect(p.y + a.h).toBeLessThanOrEqual(552.1);
        placed.slice(i + 1).forEach(b => {
          const q = places[b.id], apart = p.x + a.w <= q.x || q.x + b.w <= p.x || p.y + a.h <= q.y || q.y + b.h <= p.y;
          expect(apart, shape + ' run ' + run + ': ' + a.id + ' on ' + b.id).toBe(true);
          expect(crossing(lineOf(a, p), lineOf(b, q)), shape + ' run ' + run + ': lines of ' + a.id + ' and ' + b.id).toBe(false);
        });
      });
    }
    expect(shown / asked).toBeGreaterThan(0.6); // random points are harder than real anatomy
  });
  it('gives the same places every time, and copes with nothing to place', () => {
    const items = [{ id: 'a', px: 250, py: 200, w: 60, h: 26 }, { id: 'b', px: 260, py: 230, w: 80, h: 26 }], field = { left: 10, right: 490, top: 14, bottom: 552, gap: 5, upright: true, box: { x0: 160, x1: 340, y0: 50, y1: 430 }, blocks: [] };
    expect(names(items, field)).toEqual(names(items, field)); expect(Object.keys(names(items, field))).toHaveLength(2); expect(names([], field)).toEqual({});
  });
});

let root, host, current;
const flush = async run => { await act(async () => run()); await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); }); };
const $ = selector => host.querySelector(selector), all = selector => [...host.querySelectorAll(selector)], wide = window.innerWidth;
async function mount(patch = {}, width = 1366) {
  window.innerWidth = width;
  const config = loadTool('stem_lab/stem_tool_dissection.js', 'dissection'), token = {};
  function Lab() {
    const [data, setter] = React.useState({ dissection: { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'organs', anatomicalView: 'ventral', reducedMotion: true, quizMode: true, quizSeed: 7, quizAnswerMode: 'choices', ...patch } });
    current = data.dissection; return config.render(makeCtx({ toolData: data, setToolData: setter, pluginInstanceToken: token }));
  }
  host = document.createElement('div'); document.body.append(host); root = ReactDOMClient.createRoot(host); await flush(() => root.render(React.createElement(Lab)));
}
beforeEach(() => { resetStemLab(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(async () => { if (root) await flush(() => root.unmount()); root = null; host?.remove(); window.innerWidth = wide; vi.restoreAllMocks(); });

describe('practice questions', () => {
  it('covers a name that the clue would give away, but not words other answers share', () => {
    const guide = quiz.guide.frog.parts, id = Object.keys(guide)[0], kept = guide[id][2];
    guide[id][2] = 'The gizzard grinds food, and a nerve controls it.';
    try {
      expect(quiz.clue('frog', { id, name: 'Gizzard' }, [])).toBe('The [?] grinds food, and a nerve controls it.');
      expect(quiz.clue('frog', { id, name: 'Gizzard Nerve' }, [])).toContain('a nerve controls it');
      expect(quiz.clue('frog', { id, name: 'Gizzard' }, [{ id: 'other', name: 'Gizzard Wall' }])).toContain('The gizzard grinds');
    } finally { guide[id][2] = kept; }
    expect(quiz.clue('frog', { id, name: 'Gizzard', functionClue: 'A written gizzard clue.' }, [])).toBe('A written gizzard clue.');
  });
  it('takes the wrong choices from the same layer before any other', () => {
    const part = id => ({ id }), layers = { skin: ['s1', 's2', 's3', 's4', 's5'].map(part), organs: ['o1', 'o2'].map(part) }, pool = [...layers.skin, ...layers.organs], keep = list => list;
    expect(quiz.choices(part('s2'), pool, layers, keep).map(x => x.id)).toEqual(['s1', 's3', 's4', 's2']);
    expect(quiz.choices(part('o1'), pool, layers, keep).map(x => x.id)).toEqual(['o2', 's1', 's2', 'o1']);
    expect(quiz.choices(null, pool, layers, keep)).toEqual([]);
  });
  it('shows one question card: first in the column on a wide screen, right under the specimen on a phone', async () => {
    await mount(); expect(all('#diss-quiz-panel')).toHaveLength(1); expect($('.diss-next-action')).toBeNull();
    expect($('.diss-sidebar #diss-quiz-panel')).not.toBeNull();
    await flush(() => root.unmount()); host.remove(); resetStemLab();
    await mount({}, 390); expect(all('#diss-quiz-panel')).toHaveLength(1); expect($('.diss-next-action')).toBeNull();
    expect($('.diss-sidebar #diss-quiz-panel')).toBeNull(); expect($('#diss-canvas').compareDocumentPosition($('#diss-quiz-panel')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('explains the wrong pick, then says how to find the right part', async () => {
    await mount({ revealedLayers: { skin: true, muscle: true, organs: true } }); const text = $('[id^="diss-quiz-prompt"]').textContent; expect(text).toMatch(/^(Function clue|Diagram location clue)/);
    const total = all('.diss-quiz-option').length; expect(total).toBe(4);
    for (let i = 0; i < total && !$('[data-quiz-picked]') && !$('#diss-quiz-continue'); i++) await flush(() => all('.diss-quiz-option')[i].click());
    if (!$('#diss-quiz-continue')) {
      const picked = $('[data-quiz-picked]'); expect(picked.textContent).toContain('You chose '); expect(picked.textContent).toContain(quiz.guide.frog.parts[picked.dataset.quizPicked][2]);
      await flush(() => all('#diss-quiz-panel button').find(button => button.textContent.startsWith('Show answer')).click());
    }
    const where = $('[data-quiz-where]'), part = quiz.guide.frog.parts[where.dataset.quizWhere]; expect(where.textContent).toBe('How to find it: ' + part[0] + ' ' + part[1]);
    expect($('#diss-canvas')._quizAnswerPart.id).toBe(where.dataset.quizWhere); expect($('#diss-canvas-status').textContent).toMatch(/the answer is (marked on the specimen\.|hidden right now; a dashed ring shows where it lies\.) Go on in the assessment panel\./);
    await flush(() => $('#diss-quiz-continue').click()); expect($('#diss-canvas')._quizAnswerPart).toBeNull();
  });
  it('gives a flash card a short reason, a place to look and a ring on the specimen, without giving the answer away first', async () => {
    await mount({ quizMode: false, flashcardMode: true, revealedLayers: { skin: true, muscle: true, organs: true } });
    const card = $('[data-flashcard-id]'); expect(card).not.toBeNull(); const id = card.dataset.flashcardId, part = quiz.guide.frog.parts[id]; expect(part).toBeTruthy();
    expect($('[data-recall-guide]')).toBeNull(); expect($('#diss-canvas')._cardPart).toBe(id);
    await flush(() => $('.diss-flashcard').click());
    const guide = $('[data-recall-guide]'); expect(guide.dataset.recallGuide).toBe(id);
    expect(guide.textContent).toBe('In short: ' + part[2] + 'How to find it: ' + part[0] + ' ' + part[1]);
  });
  it('keeps answers and hints hidden in a timed practical', async () => {
    await mount({ workspaceMode: 'advanced', practicalMode: true, practicalTimer: 300, practicalEndsAt: Date.now() + 300000, practicalTargetIds: ['heart', 'liver'] });
    await flush(() => all('.diss-quiz-option')[0].click());
    expect(current.quizFeedback).toBeTruthy(); expect($('[data-quiz-where]')).toBeNull(); expect($('[data-quiz-picked]')).toBeNull(); expect($('#diss-canvas')._quizAnswerPart).toBeNull();
    expect($('#diss-canvas-status').textContent).not.toContain('marked');
  });
  it('counts the parts seen on every layer', async () => {
    await mount({ quizMode: false, exploredOrgans: { 'frog|heart': true, 'frog|liver': true, 'pig|heart': true } });
    const counts = Object.fromEntries(all('[data-layer-count]').map(node => [node.dataset.layerCount, node.textContent])); expect(counts.organs).toBe('2 of 12 parts'); expect(counts.skin).toBe('0 of 4 parts');
  });
});
