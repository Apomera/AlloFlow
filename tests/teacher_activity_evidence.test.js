// Synthetic hand-ins. A file can include activities with no student response.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMServer } from './helpers/stem_widgets_smoke_harness.js';

const modules = window.AlloModules = window.AlloModules || {};
let teacher, math, writing;
beforeAll(() => {
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.AlloIcons = window.AlloIcons || {};
  for (const name of ['teacher', 'view_math', 'view_sentence_frames']) {
    new Function(readFileSync(name + '_module.js', 'utf8'))();
  }
  teacher = modules.TeacherAdventureWritingInternals;
  math = modules.MathView;
  writing = modules.SentenceFramesView;
});
afterEach(() => {
  modules.MathView = math;
  modules.SentenceFramesView = writing;
});
const list = { id: 'trail:writing', type: 'sentence-frames', title: 'At the trail', data: {
  mode: 'list', items: [{ text: 'I see...' }, { text: 'I think...' },
    { text: 'Optional', isSelected: false }, { text: 'I know because...' }]
} };
const paragraph = { id: 'water', type: 'sentence-frames', data: {
  mode: 'paragraph', text: 'I put [point] before [point]. See [1].'
} };
const worksheet = { id: 'math', type: 'math', data: {
  problems: [{ id: 'place', question: 'Place a marker.' }, { id: 'gap', question: 'Find the gap.' }]
} };
const learner = (work, id = 'a') => ({
  id: 'upload:' + id, studentFileId: 'learner-' + id, studentNickname: 'Fox',
  history: [list, paragraph], responses: { [list.id]: work }
});
const practiceFile = () => ({
  ...learner({}), history: [worksheet, list], responses: { math: { place: '3/8', gap: '0.025' } },
  mathCheckResults: { math: {
    place: { marker: { parts: 8, position: 3, first: 4, checked: true } },
    gap: { practice: { checks: 2, checked: true, revised: true }, hintsUsed: 1, solutionViewed: true }
  } }
});
const doc = student => teacher.buildStudentMasterPortfolioHtml(student);
const markup = (comp, props) => ReactDOMServer.renderToStaticMarkup(React.createElement(comp, props));
const signals = files => modules.TeacherMetricRegistry.find(e => e.id === 'sentence-frames').misconceptions(files);

describe.each([false, true])('Student work before and after loading the activity views (loaded %s)', loaded => {
  function setup() {
    if (!loaded) {
      modules.MathView = undefined;
      modules.SentenceFramesView = undefined;
    }
  }
  it('does not label untouched activities as either difficulty or success', () => {
    setup();
    const student = learner({ 0: '  ', 1: { note: 'ignored' }, 2: 'Hidden', 9: 'Old version', __masteryDraft: { finalScore: 82 } });
    student.responses.water = { 'paragraph-2': 'not a blank', _writingReview: true };
    const summary = teacher.summarizeMathAndScaffolds(student);
    expect(summary).toMatchObject({ scaffoldTotal: 0, scaffoldSetsWithoutResponse: 2, scaffoldCompletionPct: null });
    expect(teacher.buildSupportTriage([student]).flagged).toHaveLength(0);
    expect(teacher.aggregateClassCrossTool([student])).toMatchObject({ avgScaffoldPct: null, scaffoldStudentCount: 0 });
    const html = doc(student);
    expect(html).toContain('No response in this file');
    expect(html).not.toMatch(/On Track|Completed 0\/|Mastery draft 82/);
    const card = markup(modules.SentenceFramesReviewCard, { item: list, studentResponses: student.responses });
    expect(card).toContain('No response in this file');
    expect(card).not.toMatch(/Completed:|Mastery Draft|0 words|0%/);
  });
  it('uses selected prompts in started sets and includes actual zero values', () => {
    setup();
    const partial = learner({ 0: 0, 2: 'Not selected' });
    const finished = learner({ 0: 'Pond', 1: 'A bridge', 3: 'I see a railing.' }, 'b');
    const none = learner({}, 'c');
    expect(teacher.summarizeMathAndScaffolds(partial)).toMatchObject({
      scaffoldAnswered: 1, scaffoldTotal: 3, scaffoldCompletionPct: 33, scaffoldSetsWithoutResponse: 1
    });
    expect(teacher.summarizeMathAndScaffolds(finished).scaffoldCompletionPct).toBe(100);
    const students = [none, partial, finished];
    expect(teacher.aggregateClassCrossTool(students)).toMatchObject({ avgScaffoldPct: 67, scaffoldStudentCount: 2 });
    expect(teacher.buildSupportTriage(students).flagged.map(f => f.reasons)).toEqual([['Scaffolds 33%']]);
    partial.responses.water = { 'paragraph-1': 0, 'paragraph-3': '1' };
    expect(teacher.summarizeMathAndScaffolds(partial)).toMatchObject({ scaffoldTotal: 5, scaffoldAnswered: 3 });
    expect(teacher.buildSupportTriage([learner({ 0: 'idk' })]).flagged).toHaveLength(1);
  });
  it('distinguishes answers, checks on the current answer, supported revisions and assessed scores', () => {
    setup();
    const s = practiceFile();
    const counts = teacher.summarizeMathAndScaffolds(s);
    expect(counts).toMatchObject({ mathAvgScore: null, mathProblemsChecked: 0, mathPracticeChecked: 2, mathAttempted: 2 });
    expect(teacher.buildSupportTriage([s]).flagged).toHaveLength(0);
    expect(doc(s)).toContain('Answered 2/2');
    expect(doc(s)).toContain('Checked in practice 2');
    expect(doc(s)).toContain('Hints recorded 1');
    expect(doc(s)).toContain('Worked solutions opened 1');
    expect(doc(s)).not.toMatch(/Checked 0\/2|Avg 0%/);
    const gap = s.mathCheckResults.math.gap;
    gap.practice.checked = false;
    gap.verdict = 'correct'; gap.checked = true; gap.score = 100;
    expect(doc(s)).toContain('Checked in practice 1');
    expect(doc(s)).toContain('Needs another check 1');
    expect(teacher.summarizeMathAndScaffolds(s).mathAvgScore).toBeNull();
    delete s.responses.math.gap;
    expect(doc(s)).not.toMatch(/Hints recorded 1|Needs another check 1/);
  });
  it('keeps an explicit teacher zero visible in both reviews without awarding a practice score', () => {
    setup();
    const s = practiceFile();
    const props = { studentResponses: s.responses, mathCheckResults: s.mathCheckResults, teacherOverride: { score: 0 } };
    for (const [Component, item] of [[modules.MathWorkReviewCard, worksheet], [modules.SentenceFramesReviewCard, list]]) {
      const html = markup(Component, { ...props, item });
      expect(html).toContain('Teacher Final Grade');
      expect(html).toContain('Teacher Grade: 0');
      expect(html).not.toMatch(/Checked Avg|Completed: 0/);
    }
    const bound = math.helpers.mathBuildPortfolioHtml({ ...props, problems: worksheet.data.problems, resourceId: 'math' });
    expect(bound).toContain('Final Grade:</strong> 0');
  });
  it('leaves unscored verdicts out of every average while retaining a score of zero', () => {
    setup();
    const s = practiceFile();
    const checks = s.mathCheckResults.math = {
      place: { checked: true, verdict: 'correct', score: 100 },
      gap: { checked: true, verdict: 'partial' }
    };
    for (const value of [undefined, null, false, '', ' ', [], {}, 'unknown']) {
      checks.gap.score = value;
      expect(teacher.summarizeMathAndScaffolds(s).mathAvgScore).toBe(100);
      expect(doc(s)).toContain('Avg 100%');
      expect(teacher.buildSupportTriage([s]).flagged).toHaveLength(0);
    }
    for (const value of [0, '0']) {
      checks.gap.score = value;
      expect(teacher.summarizeMathAndScaffolds(s).mathAvgScore).toBe(50);
      expect(doc(s)).toContain('Avg 50%');
      expect(teacher.buildSupportTriage([s]).flagged[0].reasons).toEqual(['Math 50%']);
    }
    delete checks.gap.score; delete checks.place.score;
    expect(doc(s)).not.toContain('Avg 0%');
  });
});

describe('Writing gaps across the class', () => {
  it('counts actual learners and started sets even with delimiters in IDs', () => {
    const first = learner({ 0: 'Trail' });
    const other = learner({ 0: 'River', 1: 'Bridge' }, 'b');
    const extra = learner({}, 'c');
    const repeated = { ...first, id: 'upload:again' };
    expect(signals([first, extra, repeated])).toEqual([]);
    expect(signals([first, extra, repeated, other])).toMatchObject([{ studentsAttempted: 2, frameCount: 3, missingPct: 50 }]);
    expect(signals([learner({ 0: 'Lake', 1: 'Sand', 3: 'Pond' }), other, extra])).toEqual([]);
  });
  it('recognizes the newest dated work when an older file is uploaded later', () => {
    const current = { ...learner({ 0: 'Pond', 1: 'Bank', 3: 'Plants' }), timestamp: '2026-06-02T12:00:00Z' };
    const earlier = { ...learner({ 0: 'Pond' }), timestamp: '2026-06-01T12:00:00Z' };
    const other = learner({ 0: 'Garden', 1: 'Path' }, 'b');
    expect(signals([current, earlier, other])).toEqual([]);
    expect(signals([earlier, current, other])).toEqual([]);
  });
  it('keeps changed prompts separate even with the same imported ID', () => {
    const second = learner({ 0: 'Text' }, 'b');
    second.history = [{ ...list, data: { items: [{ text: 'New prompt' }, ...list.data.items] } }];
    expect(signals([learner({ 0: 'Work' }), second])).toEqual([]);
  });
  it('handles list and paragraph hand-ins with the same criteria for blank and hidden responses', () => {
    const a = learner({ 2: 'Hidden' }), b = learner({ 2: true }, 'b');
    a.responses.water = { 'paragraph-1': 0 };
    b.responses.water = { 'paragraph-3': 'zero' };
    expect(signals([a, b])).toMatchObject([{ studentsAttempted: 2, frameCount: 2, missingPct: 50 }]);
    const html = writing.helpers.scaffoldBuildPortfolioHtml({ data: paragraph.data, responses: {}, teacherOverride: { score: 0 } });
    expect(html).toContain('No response');
    expect(html).not.toMatch(/Completed:<\/strong> 0|Add reasoning or text evidence/);
    expect(html).toContain('Final Grade:</strong> 0');
  });
});
