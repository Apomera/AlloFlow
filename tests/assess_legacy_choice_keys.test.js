import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(resolve('package.json'));
const React = require('./desktop/web-app/node_modules/react');
const clone = value => JSON.parse(JSON.stringify(value));
let quality, live, createHandlers;

beforeAll(() => {
  global.React = window.React = React;
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.AlloIcons = {};
  window.AlloModules = window.AlloModules || {};
  for (const file of ['quiz_live_aggregators.js', process.env.FIX0927_QUIZ_MODULE || 'view_quiz_module.js',
    process.env.FIX0927_HOST_MODULE || 'host_handlers_module.js']) {
    new Function('window', readFileSync(file, 'utf8'))(window);
  }
  quality = window.AlloModules.QuizView.keyQuality;
  live = window.AlloModules.QuizLiveAggregators;
  createHandlers = window.AlloModules.createHostHandlers;
});

describe('Assess imported keys after choice edits and balancing', () => {
  it.each([{ answer: 'Tree' }, { correct: 0 }, { correctAnswer: 0 }, { answerKey: 'Tree' }])('retains a legacy-only key %j in the open and saved copies', legacy => {
    const original = { id: 'legacy', type: 'mcq', question: 'Which grows?', options: ['Tree', 'Rock'], ...legacy };
    const initial = { id: 'science', type: 'quiz', data: { questions: [original] } };
    const state = { current: initial, history: [clone(initial)] };
    const deps = {
      get generatedContent() { return state.current; },
      setGeneratedContent(update) { state.current = typeof update === 'function' ? update(state.current) : update; },
      setHistory(update) { state.history = typeof update === 'function' ? update(state.history) : update; },
    };
    const reveal = q => live.describePresentationCorrectAnswer(q);
    expect(reveal(original)).toContain('Tree');
    for (const [index, value, expected] of [[1, 'Stone', 'Tree'], [0, 'Oak', 'Oak']]) {
      createHandlers(deps).handleQuizChange(0, 'option', value, index);
      for (const resource of [state.current, state.history[0]]) {
        const row = resource.data.questions[0];
        expect(row.options[index]).toBe(value);
        expect(reveal(row)).toContain(expected);
      }
    }
    expect(original.options).toEqual(['Tree', 'Rock']);
  });

  it.each([
    [['Rock', 'Tree'], { correctAnswer: 'B' }, 'Tree'],
    [['Rock', 'Tree'], { correctAnswer: '1' }, 'Tree'],
    [['1', '2'], { correctAnswer: '1' }, '1'],
    [['B', 'A'], { correctAnswer: 'B' }, 'B'],
    [['No', 'Yes'], { correctAnswer: false }, 'No'],
    [['Rock', 'Tree'], { correctAnswer: '', correctIndex: 1 }, 'Tree'],
    [['Rock', 'Tree'], { answerKey: 'B' }, 'Tree'],
  ])('opens %j with %j consistently before and after live helpers load', (options, fields, expected) => {
    const row = { type: 'mcq', question: 'Choose one.', options, ...fields,
      keyCheck: { status: 'disputed', checkedKey: expected } };
    const snapshot = clone(row);
    try {
      for (const api of [undefined, live]) {
        window.AlloModules.QuizLiveAggregators = api;
        expect(quality.storedChoice(row)).toBe(expected);
        expect(quality.keyCheck(row)?.status).toBe('disputed');
        if (fields.correctAnswer != null && String(fields.correctAnswer).trim()) {
          const imported = { ...row, keyCheck: { status: 'disputed', checkedKey: fields.correctAnswer } };
          expect(quality.keyCheck(imported)?.status).toBe('disputed');
          expect(live.isAnswerKeyDisputed(imported)).toBe(true);
        }
      }
      expect(row).toEqual(snapshot);
    } finally { window.AlloModules.QuizLiveAggregators = live; }
  });

  it('accepts legacy positions but still reports authored text drift and conflicting saved choices', () => {
    const issues = fields => {
      const row = Object.freeze({ type: 'mcq', question: 'Which grows?', options: ['Rock', 'Tree'], ...fields });
      return quality.auditAssessment({ questions: [row] }).issues.map(issue => issue.code);
    };
    expect(issues({ correctAnswer: 'tree' })).toContain('mcq-key');
    expect(issues({ correctAnswer: 'Tree ' })).toContain('mcq-key');
    expect(issues({ correctAnswer: 'Tre' })).toContain('mcq-key');
    expect(issues({ correctAnswer: 'B', correctIndex: 1 })).not.toContain('key-index-conflict');
    expect(issues({ correctAnswer: 0, correctIndex: 1 })).toContain('key-index-conflict');
    expect(issues({ correctAnswer: 'Rock', correctIndex: 1 })).toContain('key-index-conflict');
    expect(issues({ correctAnswer: '', correctIndex: 1 })).not.toContain('mcq-key');
  });

  it('does not grade or expose a disputed choice when only the index is populated', () => {
    const question = { type: 'mcq', question: 'Which grows?', options: ['Rock', 'Tree'], correctAnswer: '', correctIndex: 1,
      keyCheck: { status: 'disputed', checkedKey: 'Tree' } };
    expect(live.isAnswerKeyDisputed(question)).toBe(true);
    expect(live.describePresentationCorrectAnswer(question)).toBe('');
    expect(live.gradePresentationResponse({ answer: 1 }, question)).toMatchObject({ status: 'submitted', evaluable: false });
    expect(quality.auditAssessment({ questions: [question] }).issues.map(issue => issue.code)).toContain('key-disputed');
  });

  it('keeps saved option numbers and per-choice feedback aligned when a repaired MCQ is balanced', () => {
    // One full cycle forces a position change if indexed items are shuffled.
    const rows = Array.from({ length: 4 }, (_, i) => ({
      type: 'mcq', question: 'Which is nonliving? ' + i, conceptLabel: 'living things',
      options: ['Tree', 'Rock', 'Fern', 'Moss'], correctAnswer: 'Rock', correctIndex: 1,
      correct: 1, answer: 1, answerKey: 1, optionFeedback: ['Tree grows', 'Rock does not grow', 'Fern grows', 'Moss grows'],
    }));
    const before = clone(rows);
    const questions = quality.balanceChoiceKeys(rows, 'legacy positions');
    expect(quality.auditAssessment({ questions }).issues.map(issue => issue.code)).not.toContain('key-index-conflict');
    for (const row of questions) {
      for (const field of ['correctIndex', 'correct', 'answer', 'answerKey']) {
        expect(row.options[row[field]], field).toBe(row.correctAnswer);
      }
      expect(row.optionFeedback[row.correctIndex]).toBe('Rock does not grow');
    }
    expect(rows).toEqual(before);
  });

  it('keeps the two independent indices of an answer-and-evidence item aligned', () => {
    const rows = Array.from({ length: 3 }, (_, i) => ({
      type: 'answer-evidence', question: 'Which grows? ' + i, conceptLabel: 'growth',
      answerOptions: ['Tree', 'Rock', 'Glass'], correctAnswer: 'Tree', correctIndex: 0,
      evidencePrompt: 'Which observation supports this?', evidenceOptions: ['It is large', 'It sprouted leaves', 'It is green'],
      correctEvidence: 'It sprouted leaves', correctEvidenceIndex: 1,
    }));
    const questions = quality.balanceChoiceKeys(rows, 'evidence positions');
    for (const row of questions) {
      expect(row.answerOptions[row.correctIndex]).toBe(row.correctAnswer);
      expect(row.evidenceOptions[row.correctEvidenceIndex]).toBe(row.correctEvidence);
    }
  });
});
