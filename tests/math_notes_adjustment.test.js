import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

let api, Panel, root, container;
beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  for (const file of ['math_helpers','view_math','view_outline','note_taking_templates','phase_k_helpers','view_resource_context','doc_pipeline']) loadAlloModule(file + '_module.js');
  pipeline = window.AlloModules.createDocPipeline({ addToast() {}, t: key => key, isRtlLang: () => false, updateExportPreview() {}, getDefaultTitle: () => 'Resource', state: {} });
  api = window.AlloModules.ResourceContext.adjustments;
  Panel = window.AlloModules.ResourceContext.ResourceAdjustment;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  root = container = null;
  vi.unstubAllGlobals();
});

const resource = (type, data) => ({
  type, data, title: 'River study', id: 'river-study', _artifactInstanceId: 'artifact-source1234',
  unitId: 'earth', config: { language: 'English', grade: '6th Grade', translationPolicy: { target: 'Spanish' },
    studentName: 'private-name', objective: 'Explain how water changes landscapes.' },
  _learnerResponseId: 'private-response-link', studentResponses: { q: 'private-response' }, assignmentId: 'private-assignment',
  sourceArtifactId: 'source-1', sourceSnapshot: { text: 'The current moved the stones.', language: 'English' }
});
const math = () => resource('math', {
  title: 'Building a garden', graphData: '<svg/>', graphAlt: 'A rectangular bed',
  problems: [
    { id: 'yard', question: 'A garden is 8 feet long and 5 feet wide. What is its area?', answer: '40 square feet',
      expression: '8 * 5', taskType: 'word_problem', steps: [{ explanation: 'Multiply length and width.', latex: '8 × 5', hint: 'Draw a grid.' }],
      _verification: { verified: false, teacherReviewed: true }, studentAnswer: 'private', hintData: 'private' },
    { id: 'sum', question: '8 + 5', taskType: 'compute', answer: '13', _verification: { verified: true }, steps: ['Add them.'],
      manipulativeResponse: { tool: 'base10', target: 13 } }
  ]
});
const outline = () => resource('outline', { structureType: 'Structured Outline', main: 'A changing river',
  branches: [
    { title: 'Erosion', items: ['A current moves rocks.', 'Fast water carries sediment.'] },
    { title: 'Deposition', items: ['Slow water drops sand.', 'River deltas form at the coast.'] }
  ]
});
const notes = () => resource('note-taking', {
  templateType: 'guided-notes', title: 'A changing river', notesExtra: 'private notes', feedback: { text: 'private feedback' },
  lessonRef: { generatedAt: '2025-01-01', language: 'English', gradeLevel: '6th Grade', studentId: 'private' },
  blanks: [
    { id: 'b0', before: 'Water carries ', answer: 'sediment', after: '.', studentAnswer: 'private work' },
    { id: 'b1', before: 'Rocks become ', answer: 'sand', after: '.', studentAnswer: 'more private work' },
    { id: 'b2', before: 'The current flows ', answer: 'downstream', after: '.', studentAnswer: '' }
  ]
});
const context = ask => ({ ask, language: 'English', isCurrent: () => true });
const copy = (source, changes, settings = {}) => api.makeCopy(source, changes, 'New resource', 'new-id', settings);
const local = (source, settings, indexes = api.available(source).map(e => e.index)) =>
  api.prepare(source, settings, indexes, { ...context(vi.fn()), disabledAI: true });
const reply = question => vi.fn(async () => JSON.stringify({ items: [{ index: 0, question }] }));
let pipeline;
const print = (record, teacher = false, settings = {}) => {
  const html = pipeline.generateResourceHTML(record, teacher, {}, { isWorksheet: true, ...settings });
  return new DOMParser().parseFromString(html, 'text/html');
};

describe('Differentiating math practice', () => {
  it('lets students reason about the original calculation without changing grading, diagrams, steps or answers', async () => {
    const original = math(), before = structuredClone(original), ask = vi.fn();
    const changes = await api.prepare(original, { mathTask: 'explain', mathSupport: 'plan' }, [0, 1], context(ask));
    expect(ask).not.toHaveBeenCalled();
    const next = copy(original, changes.slice(0, 1));
    const [a, b] = next.data.problems;
    expect(a.practiceTask).toContain('Explain');
    expect(a.practiceCues).toHaveLength(3);
    expect(a.practiceCues[0]).toContain('shape');
    expect(JSON.stringify(a.practiceCues)).not.toContain('40');
    expect(a).toMatchObject({ question: before.data.problems[0].question, answer: '40 square feet', expression: '8 * 5',
      _verification: { teacherReviewed: true }, steps: before.data.problems[0].steps });
    expect(b).toEqual(before.data.problems[1]);
    expect(next.data.graphAlt).toBe(before.data.graphAlt);
    expect(next.data.graphData).toBe(before.data.graphData);
    expect(next.sourceArtifactId).toBe(original.sourceArtifactId);
    expect(JSON.stringify(next)).not.toContain('private');
    expect(window.AlloModules.MathHelpers.gradeMathSelfAssessment([b], { sum: '13' }).results[0].correct).toBe(true);
    next.data.problems[0].steps[0].latex = 'edited';
    expect(original).toEqual(before);
  });
  it('can fade both the extra reasoning task and the upfront plan without removing original hints', async () => {
    const original = math();
    const v2 = copy(original, await local(original, { mathTask: 'another', mathSupport: 'start' }, [0]));
    const changes = await local(v2, { mathTask: 'none', mathSupport: 'none' }, [0]);
    expect(changes[0].after).not.toHaveProperty('practiceTask');
    expect(changes[0].after).not.toHaveProperty('practiceCues');
    expect(changes[0].after.steps[0].hint).toBe('Draw a grid.');
  });
  it('projects only prose, keeps the math grade and requires review of a changed problem even if the old one was reviewed', async () => {
    const original = math(), before = structuredClone(original);
    const ask = reply('The garden is 8 feet long. It is 5 feet wide. Find its area.');
    const settings = { grade: '2nd Grade', mathTask: 'split' };
    const edits = await api.prepare(original, settings, [0, 1], context(ask));
    expect(ask).toHaveBeenCalledOnce();
    const prompt = ask.mock.calls[0][0];
    expect(prompt).toContain('2nd Grade');
    expect(prompt).not.toMatch(/private|8 \+ 5|40 square feet|Draw a grid/);
    const next = copy(original, edits, settings);
    expect(next.config).toMatchObject({ grade: '6th Grade', mathReadingGrade: '2nd Grade' });
    const [word, equation] = next.data.problems;
    expect(word.question).toContain('Find its area');
    expect(word._verification).toMatchObject({ reviewRequired: true, verified: false, reason: 'answer_needs_review' });
    expect(word._verification.teacherReviewed).toBeUndefined();
    expect(equation._verification.verified).toBe(true);
    expect(equation.practiceTask).toContain('Work in parts');
    expect(original).toEqual(before);
  });
  it.each([
    'The garden is 5 feet long and 8 feet wide. Find its area.',
    'The garden is 8 yards long and 5 feet wide. Find its area.',
    'The garden is 8 feet long and 5 feet wide. Find its perimeter.',
    'It is -8 feet long and 5 feet wide. Find its area.',
    'The area is 40 square feet. It is 8 feet long and 5 feet wide.',
    '8 feet ÷ 5 feet. What is the area?'
  ])('blocks a material change in %s', async question => {
    await expect(api.prepare(math(), { level: 2 }, [0], context(reply(question)))).rejects.toMatchObject({ code: 'math', index: 0 });
  });
  it('does not ask for a rewrite of plain arithmetic and forbids changes to a key', async () => {
    const source = math(), ask = vi.fn();
    await expect(api.prepare(source, { level: 2 }, [1], context(ask))).rejects.toMatchObject({ code: 'equation' });
    expect(ask).not.toHaveBeenCalled();
    const changes = await local(source, { mathTask: 'explain' }, [1]);
    changes[0].after.answer = '2';
    expect(() => copy(source, changes)).toThrow('math');
  });
  it.each([
    ['A rectangular garden is 6 meters long.', 'A garden is 6 meters long.'],
    ['Mira has 12 apples.', 'Mira has 12 oranges.'],
    ['Evaluate (x + 2) × 3.', 'Evaluate x + 2 × 3.'],
    ['Solve x-y = 3.', 'Solve xy = 3.'],
    ['Solve 5x + 2 = 12.', 'Solve 5y + 2 = 12.'],
    ['Los niños reciben 3 libros cada uno.', 'Los niños reciben 3 libros.']
  ])('keeps the math constraints for %s', async (question, changed) => {
    const source = resource('math', { problems: [{ question, answer: '42' }] });
    await expect(api.prepare(source, { level: 3 }, [0], context(reply(changed)))).rejects.toMatchObject({ code: 'math' });
  });
  it('normalizes a one-problem legacy resource and accepts numeric zero', async () => {
    const source = resource('math', { title: 'Subtract', problem: '4 − 4', answer: 0, steps: ['Subtract.'], studentWork: 'private' });
    const next = copy(source, await local(source, { mathSupport: 'start' }));
    expect(next.data.problems[0]).toMatchObject({ problem: '4 − 4', answer: 0 });
    expect(JSON.stringify(next)).not.toContain('private');
  });
  it('renders guidance on worksheets, keeps assessment mode and answer sheets separate and escapes imported text', async () => {
    const source = math(), next = copy(source, await local(source, { mathSupport: 'plan', mathTask: 'another' }));
    next.data.problems[0].practiceCues[0] = '<button>Draw a diagram</button>';
    const doc = print(next);
    expect(doc.querySelector('.alloflow-math-practice')?.textContent).toContain('Draw a diagram');
    expect(doc.querySelector('.alloflow-math-practice button')).toBeNull();
    expect(doc.body.textContent).not.toContain('40 square feet');
    expect(print(next, false, { assessmentMode: true }).querySelector('.alloflow-math-practice')).toBeNull();
  });
});

describe('Guided notes and completed outlines', () => {
  it('prefers terms from the same lesson, using only literal spans with whole words', async () => {
    const source = outline();
    source.data.branches[1].items[1] = 'A delta forms where a river enters a lake.';
    const history = [source, resource('glossary', [{ term: 'moving water' }, { term: 'fast water' }])];
    const picked = await api.prepare(source, { blanks: 4 }, [0, 1, 2, 3], { ...context(), history });
    expect(picked[1].term).toBe('Fast water');
    expect(picked[3].term).toBe('delta');
    expect(api.noteParts(picked[1].row, 'dimen')).toBeNull();
    history[1].unitId = 'unrelated';
    expect((await api.prepare(source, { blanks: 1 }, [1], { ...context(), history }))[0].term).toBe('sediment');
  });
  it('changes density locally without making a completed example count as student work', async () => {
    const source = notes(), before = structuredClone(source);
    const next = copy(source, await local(source, { blanks: 1 }));
    expect(next.type).toBe('note-taking');
    expect(next.data.blanks).toHaveLength(1);
    expect(next.data.blanks[0]).toMatchObject({ before: 'The current flows ', answer: 'downstream', after: '.', studentAnswer: '' });
    expect(next.data.guidedExamples.map(x => x.text)).toEqual(['Water carries sediment.', 'Rocks become sand.']);
    expect(next.data.notesExtra).toBe('');
    expect(JSON.stringify(next)).not.toContain('private');
    expect(next.data.lessonRef).toMatchObject({ language: 'English', gradeLevel: '6th Grade' });
    expect(next.data.lessonRef.generatedAt).not.toEqual(source.data.lessonRef.generatedAt);
    expect(source).toEqual(before);
    const all = await local(next, { blanks: 3 });
    const restored = api.makeCopy(next, all, 'All blanks', 'restored');
    expect(restored.data.blanks.map(b => b.answer)).toEqual(source.data.blanks.map(b => b.answer));
  });
  it('round trips selected details, section headings and multi-word keys without changing the authored text', async () => {
    const source = outline(), before = structuredClone(source);
    const changes = await local(source, { blanks: 2 }, [0, 1, 3]);
    changes[1].term = 'Fast water';
    const result = copy(source, changes, { bank: true });
    expect(result.config.templateType).toBe('guided-notes');
    expect(result.data.blanks[0]).toMatchObject({ before: '', answer: 'Fast water', after: ' carries sediment.', heading: 'Erosion' });
    expect(result.data.showWordBank).toBe(true);
    const completed = api.makeCopy(result, await local(result, { blanks: 0 }), 'Lesson', 'completed');
    expect(completed.type).toBe('outline');
    expect(completed.data).toMatchObject({ main: source.data.main, structureType: 'Structured Outline',
      branches: [source.data.branches[0], { title: 'Deposition', items: ['River deltas form at the coast.'] }] });
    expect(completed.data.branches[0].focusTerms[1]).toBe('Fast water');
    expect((await local(completed, { blanks: 3 }))[1].term).toBe('Fast water');
    expect(completed.config.outlineType).toBe('Structured Outline');
    expect(completed.data).not.toHaveProperty('blanks');
    expect(source).toEqual(before);
  });
  it('keeps the position of an existing answer even when it occurs twice and accepts non-English text', async () => {
    const source = notes();
    source.data.blanks = [{ before: '水来自', answer: '水', after: '蒸气。' }, { before: 'الماء يتحول إلى ', answer: 'بخار', after: '.' }];
    const next = copy(source, await local(source, { blanks: 2 }));
    expect(next.data.blanks[0]).toMatchObject(source.data.blanks[0]);
    expect(next.data.blanks[1]).toMatchObject(source.data.blanks[1]);
  });
  it('requires a real answer span and invalidates mismatched or stale copies', async () => {
    const source = outline(), changes = await local(source, { blanks: 4 });
    changes[1].term = 'volcano';
    expect(() => copy(source, changes)).toThrow('term');
    source.data.branches[0].items[0] = 'A different point';
    expect(() => copy(source, changes)).toThrow('stale');
    await expect(local(notes(), { blanks: 5 })).rejects.toMatchObject({ code: 'selection' });
  });
  it('does not expose profiles, withheld keys, other note types or interactive organizers', () => {
    for (const source of [notes(), math(), outline()]) {
      expect(api.available({ ...source, isStudentWork: true })).toEqual([]);
      expect(api.available({ ...source, data: { ...source.data, answerKeysWithheld: true } })).toEqual([]);
    }
    const note = notes(), problems = math();
    note.data.blanks[1].keyWithheld = true;
    problems.data.problems[1].answer = '';
    expect(api.available(note)).toEqual([]);
    expect(api.available(problems)).toEqual([]);
    expect(api.available(resource('note-taking', { ...notes().data, templateType: 'lab-report' }))).toEqual([]);
    expect(api.available(resource('outline', { ...outline().data, structureType: 'Venn Diagram' }))).toEqual([]);
  });
  it('reads and prints shown examples, respects a hidden key, and includes only the requested word bank', async () => {
    const source = notes(), next = copy(source, await local(source, { blanks: 1 }));
    const spoken = JSON.stringify(window.AlloModules.KaraokeResourceReadAloud.collectParts(next, { maskBlanks: true }));
    const sheet = print(next);
    expect(spoken).toContain('Water carries sediment');
    expect(spoken).not.toMatch(/private|downstream/);
    expect(sheet.querySelectorAll('.alloflow-gn-example')).toHaveLength(2);
    expect(sheet.body.textContent).not.toMatch(/private|downstream/);
    expect(print(next, true, { includeTeacherKey: true }).body.textContent).toContain('downstream');
    next.data.showWordBank = true;
    next.data.guidedExamples[0].text = '<b>example</b>';
    const printable = print(next);
    expect(printable.querySelector('.alloflow-gn-bank')?.textContent).toContain('downstream');
    expect(printable.querySelector('.alloflow-gn-example b')).toBeNull();
    expect(print(next, false, { assessmentMode: true }).body.textContent).not.toContain('downstream');
    next.data.answerKeysWithheld = true;
    expect(print(next).querySelector('.alloflow-gn-bank')).toBeNull();
  });
});

const find = key => container.querySelector('[data-adjust-' + key + ']');
const click = async key => { await act(async () => find(key).click()); };
async function input(key, value) {
  const el = find(key);
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, String(value));
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
function mount(source, ask, overrides = {}) {
  const live = { isTeacherMode: true, generatedContent: source, history: [source], revisionContext: { workspaceGeneration: 1 } };
  const onOpen = vi.fn();
  const setHistory = vi.fn(update => { live.history = update(live.history); render(); });
  const render = () => root.render(React.createElement(Panel, {
    resource: live.generatedContent, history: live.history, teacher: live.isTeacherMode, t: key => key,
    getCurrent: () => live, gradeLevel: '8th Grade', setHistory, ask, onOpen, ...overrides
  }));
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  act(render);
  return { live, render, setHistory, onOpen };
}
describe('Teacher adjustment controls', () => {
  it('offers a second practice version without losing the selected terms, then preserves its exact pattern', async () => {
    const source = outline();
    const { live } = mount(source, null);
    await click('toggle');
    await click('preview');
    await input('term="1"', 'Fast water');
    await click('rotate');
    expect(find('include="0"').checked).toBe(true);
    expect(find('include="1"').checked).toBe(false);
    expect(find('slider').value).toBe('2');
    expect(document.activeElement).toBe(find('review').querySelector('h2'));
    await click('save');
    const next = live.history.at(-1);
    const changes = await local(next, { blanks: 2 });
    expect(changes.map(c => c.blank)).toEqual([true, false, true, false]);
    expect(changes[1].term).toBe('Fast water');
  });
  it('works offline and lets the teacher accept only one practice change', async () => {
    const source = math(), ask = vi.fn();
    const { live, onOpen } = mount(source, ask, { disabledAI: true });
    await click('toggle');
    expect(find('slider').value).toBe('5');
    await click('grade-mode');
    expect(find('preview').disabled).toBe(true);
    await click('grade-mode');
    await input('task', 'explain');
    await input('guidance', 'plan');
    await click('preview');
    expect(find('side="adjusted"').textContent).toContain('40 square feet');
    await click('include="1"');
    await click('save');
    expect(ask).not.toHaveBeenCalled();
    expect(live.history).toHaveLength(2);
    expect(live.history[1].data.problems[0].practiceTask).toContain('Explain');
    expect(live.history[1].data.problems[1]).not.toHaveProperty('practiceTask');
    expect(live.generatedContent).toBe(source);
    await click('open');
    expect(onOpen).toHaveBeenCalledWith(live.history[1]);
  });
  it('updates the answer key and word bank together, only allows real terms and opens a new resource type', async () => {
    const source = outline(), ask = vi.fn();
    const { live, onOpen } = mount(source, ask, { disabledAI: true });
    await click('toggle');
    expect(find('grade-mode')).toBeNull();
    expect(find('slider').value).toBe('2');
    await click('option="bank"');
    await click('preview');
    await click('mode="both"');
    expect(container.querySelectorAll('[data-adjust-side]')).toHaveLength(8);
    await input('term="1"', 'invalid');
    expect(find('save').disabled).toBe(true);
    await input('term="1"', 'Fast water');
    expect(find('bank').textContent).toContain('Fast water');
    await click('option="bank"');
    expect(find('bank')).toBeNull();
    expect(find('term="1"').value).toBe('Fast water');
    await click('option="bank"');
    await click('include="3"');
    expect(find('slider').value).toBe('1');
    await click('save');
    expect(live.history).toHaveLength(2);
    expect(live.history[1].data.blanks.map(b => b.answer)).toEqual(['Fast water']);
    expect(live.history[1].type).toBe('note-taking');
    expect(live.history[1].data.guidedExamples).toHaveLength(3);
    await click('open');
    expect(onOpen).toHaveBeenCalledWith(live.history[1]);
    expect(ask).not.toHaveBeenCalled();
  });
  it('turns only the chosen points into a completed outline and cancels a stale preview', async () => {
    const source = notes();
    const { live, render } = mount(source, null);
    await click('toggle');
    await click('index="1"');
    await input('slider', 0);
    await click('preview');
    expect(find('option="bank"')).toBeNull();
    live.generatedContent = structuredClone(source);
    live.generatedContent.data.title = 'Edited';
    act(render);
    expect(find('save')).toBeNull();
    expect(live.history).toHaveLength(1);
  });
  it('keeps examples in their sections when a teacher removes an earlier or final blank', async () => {
    const source = outline();
    const next = copy(source, await local(source, { blanks: 2 }), { bank: true });
    const remaining = next.data.blanks[1].id;
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
    const update = (key, value) => { next.data = { ...next.data, [key]: value }; };
    const render = () => act(() => root.render(React.createElement(window.AlloModules.NoteTakingView, {
      generatedContent: { ...next }, handleNoteUpdate: update, isTeacherMode: true, t: k => k
    })));
    const removeFirst = async () => {
      const click = sel => act(async () => container.querySelector(sel).click());
      await click('[data-guided-notes-edit-toggle]');
      await click('[data-guided-blank-remove="0"]');
      render();
      await click('[data-guided-notes-edit-toggle]');
    };
    render();
    await removeFirst();
    expect(next.data.blanks.map(b => b.id)).toEqual([remaining]);
    expect(next.data.guidedExamples.map(x => x.at)).toEqual([0, 1]);
    const rows = api.available(next).map(r => r.row.text);
    expect(rows).toEqual(['A current moves rocks.', 'Slow water drops sand.', 'River deltas form at the coast.']);
    expect(container.querySelector('[data-guided-notes-progress]').textContent).toContain('0/1');
    await removeFirst();
    expect(container.querySelectorAll('[data-guided-example]')).toHaveLength(2);
    expect(container.querySelector('[data-guided-notes-progress]')).toBeNull();
    expect(container.querySelector('[data-help-key="guided_notes_check_button"]')).toBeNull();
    expect(container.querySelector('[data-guided-bank]')).toBeNull();
    const sheet = print(next);
    expect(sheet.querySelectorAll('.alloflow-gn-example')).toHaveLength(2);
    expect(sheet.body.textContent).toContain('Slow water drops sand.');
    expect(sheet.querySelector('.alloflow-gn-bank')).toBeNull();
    expect(api.available(next)).toHaveLength(2);
    const restored = api.makeCopy(next, await local(next, { blanks: 1 }), 'Practice again', 'again', { blanks: 1 });
    expect(restored.data.blanks).toHaveLength(1);
    expect(restored.data.guidedExamples).toHaveLength(1);
  });
  it('counts, grades and edits only actual blanks, with the preview control absent in student mode', async () => {
    const source = notes(), next = copy(source, await local(source, { blanks: 1 }));
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
    const update = vi.fn();
    const show = extra => act(() => root.render(React.createElement(window.AlloModules.NoteTakingView, {
      generatedContent: next, handleNoteUpdate: update, t: k => k, adjustmentPanel: React.createElement('span', { id: 'teacher-adjust' }), ...extra
    })));
    show({ isTeacherMode: true, learnerReadOnly: true });
    const title = container.querySelector('[data-help-key="guided_notes_title_field"]');
    expect(title.tagName).toBe('TEXTAREA');
    expect(title.readOnly).toBe(false);
    expect(title.value).toBe('A changing river');
    expect(container.querySelector('#teacher-adjust')).toBeTruthy();
    await act(async () => container.querySelector('[data-guided-notes-edit-toggle]').click());
    expect(container.querySelector('#teacher-adjust')).toBeNull();
    show({ isTeacherMode: true, previewMode: true });
    expect(container.querySelector('#teacher-adjust')).toBeNull();
    show({ isTeacherMode: false });
    expect(container.querySelector('#teacher-adjust')).toBeNull();
    expect(container.querySelectorAll('[data-guided-example]')).toHaveLength(2);
    expect(container.querySelector('[data-guided-notes-progress]').textContent).toContain('0/1');
    expect(container.textContent).not.toContain('downstream');
    const field = container.querySelector('input[placeholder="________"]');
    await act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, 'downstream');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(update).toHaveBeenCalledWith('blanks', [expect.objectContaining({ studentAnswer: 'downstream' })]);
    next.data.blanks = update.mock.calls.at(-1)[1];
    show({ isTeacherMode: false });
    await act(async () => container.querySelector('[data-help-key="guided_notes_check_button"]').click());
    expect(container.textContent).toContain('1/1 correct');
  });
});
