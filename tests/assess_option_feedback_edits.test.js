import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('host_handlers_source.jsx', 'utf8');
const helperStart = source.indexOf('const _writeHistoryCopy =');
const helperEnd = source.indexOf('const _revisionLive =', helperStart);
const start = source.indexOf('const handleQuizChange =');
const end = source.indexOf('const handleFactCheck =', start);
if (helperStart < 0 || helperEnd <= helperStart || start < 0 || end <= start) throw new Error('Quiz edit handler boundaries are missing.');
const bulkStart = source.indexOf('const handleQuizBulkOptionChange =');
const bulkEnd = source.indexOf('const handleQuizImageRefine =', bulkStart);
if (bulkStart < 0 || bulkEnd <= bulkStart) throw new Error('Bulk quiz edit handler boundaries are missing.');
const create = new Function('__d', source.slice(helperStart, helperEnd) + '\n' + source.slice(start, end) + '\n' +
  source.slice(bulkStart, bulkEnd) + '\nreturn { handleQuizChange, handleQuizQuestionAction, handleQuizBulkOptionChange };');

function harness() {
  const original = { type: 'mcq', question: 'Which is living?', options: ['Tree', 'Rock'], correctAnswer: 'Tree', optionFeedback: ['A tree grows.', 'A rock is nonliving.'] };
  const deps = { generatedContent: { id: 'quiz', type: 'quiz', data: { questions: [original] } } };
  let history = [deps.generatedContent];
  deps.setGeneratedContent = value => { deps.generatedContent = typeof value === 'function' ? value(deps.generatedContent) : value; };
  deps.setHistory = value => { history = typeof value === 'function' ? value(history) : value; };
  return { ...create(deps), original, question: () => deps.generatedContent.data.questions[0], saved: () => history[0].data.questions[0] };
}

describe('Blank multiple choice answer keys', () => {
  it('clears a stored answer index if the keyed option becomes blank', async () => {
    const h = harness();
    await h.handleQuizQuestionAction(0, 'patch', { correctIndex: 0 });
    h.handleQuizChange(0, 'option', '   ', 0);
    h.handleQuizChange(0, 'option', 'Moss', 0);
    expect(h.question()).toMatchObject({ correctAnswer: '', correctIndex: null });
    expect(h.saved()).toEqual(h.question());
  });

  it('keeps a bulk choice edit from filling in an unselected key', async () => {
    const h = harness();
    await h.handleQuizQuestionAction(0, 'patch', { options: ['', 'Rock'], correctAnswer: '' });
    h.handleQuizBulkOptionChange([{ qIdx: 0, optIdx: 0, newText: 'Tree' }]);
    expect(h.question().correctAnswer).toBe('');
    expect(h.saved()).toMatchObject({ options: ['Tree', 'Rock'], correctAnswer: '' });
  });

  it('keeps the chosen key but clears old feedback when bulk editing its text', () => {
    const h = harness();
    h.handleQuizBulkOptionChange([{ qIdx: 0, optIdx: 0, newText: 'Oak' }]);
    expect(h.question()).toMatchObject({ correctAnswer: 'Oak', optionFeedback: [] });
    expect(h.saved()).toEqual(h.question());
    expect(h.original.correctAnswer).toBe('Tree');
  });

  it.each([0, 2])('leaves the key unset when the first typed choice is at index %i', async first => {
    const h = harness();
    await h.handleQuizQuestionAction(0, 'patch', { options: ['', '', '', ''], correctAnswer: '' });
    const choices = ['Soil', 'Chlorophyll', 'Water', 'Oxygen'];
    for (const index of [first, ...[0, 1, 2, 3].filter(i => i !== first)]) {
      h.handleQuizChange(0, 'option', choices[index], index);
      expect(h.question().correctAnswer).toBe('');
      expect(h.saved().correctAnswer).toBe('');
    }
    expect(h.saved().options).toEqual(choices);
    await h.handleQuizQuestionAction(0, 'patch', { correctAnswer: choices[1] });
    h.handleQuizChange(0, 'option', 'Chlorophyll a', 1);
    h.handleQuizChange(0, 'option', 'Water vapor', 2);
    expect(h.question().correctAnswer).toBe('Chlorophyll a');
    expect(h.saved().correctAnswer).toBe('Chlorophyll a');
    h.handleQuizChange(0, 'option', '', 1);
    h.handleQuizChange(0, 'option', 'Carbon dioxide', 1);
    expect(h.question().correctAnswer).toBe('');
    expect(h.saved().correctAnswer).toBe('');
  });
});

describe('Practice changes alongside a reviewed answer key', () => {
  it.each([
    { transferPrompt: 'Describe another living thing.' },
    { transferCriteria: ['Identify a sign of life.'] },
    { transferCriteria: [], transferPrompt: '' },
  ])('retains a disputed key and its review for practice-only patch %j', async patch => {
    const h = harness();
    const review = { status: 'disputed', checkedKey: 'Tree', reason: 'Check the example.' };
    Object.assign(h.original, { keyCheck: review, factCheck: 'A teacher should review this key.' });
    await h.handleQuizQuestionAction(0, 'patch', patch);
    expect(h.question()).toMatchObject({ ...patch, keyCheck: review, factCheck: h.original.factCheck,
      correctAnswer: 'Tree', optionFeedback: h.original.optionFeedback });
    expect(h.saved()).toEqual(h.question());
    expect(h.original).not.toHaveProperty('transferCriteria');
    expect(h.original).not.toHaveProperty('transferPrompt');
  });

  it('still invalidates answer review and feedback when a practice edit also changes the question', async () => {
    const h = harness();
    Object.assign(h.original, { keyCheck: { status: 'confirmed', checkedKey: 'Tree' }, factCheck: 'Verified' });
    await h.handleQuizQuestionAction(0, 'patch', { transferCriteria: ['Name a change.'], question: 'Which grows?' });
    expect(h.saved()).toMatchObject({ keyCheck: null, factCheck: null, optionFeedback: [],
      question: 'Which grows?', transferCriteria: ['Name a change.'] });
    expect(h.question()).toEqual(h.saved());
    expect(h.original.keyCheck.status).toBe('confirmed');
  });
});

describe('Assess edited option feedback', () => {
  it.each([['question', 'Which is nonliving?', null], ['option', 'Flower', 0], ['correctAnswer', 'Rock', null]])('clears stale feedback for a nontranslation %s edit in selected and saved copies', (field, value, option) => {
    const h = harness();
    h.handleQuizChange(0, field, value, option);
    expect(h.question().optionFeedback).toEqual([]);
    expect(h.saved().optionFeedback).toEqual([]);
    expect(h.original.optionFeedback).toEqual(['A tree grows.', 'A rock is nonliving.']);
  });
  it.each([['question', 'Translated question', null], ['option', 'Translated option', 0]])('preserves feedback when only the %s translation changes', (field, value, option) => {
    const h = harness(); h.handleQuizChange(0, field, value, option, true);
    expect(h.question().optionFeedback).toEqual(h.original.optionFeedback);
  });
  it.each([{ question: 'A different question' }, { options: ['Rock', 'Tree'] }, { options: ['Tree'] }, { correctAnswer: 'Rock' }, { correctAnswers: ['Rock'] }])('clears stale feedback for a semantic patch %j', async patch => {
    const h = harness(); await h.handleQuizQuestionAction(0, 'patch', patch);
    expect(h.question().optionFeedback).toEqual([]);
    expect(h.saved().optionFeedback).toEqual([]);
  });
  it('keeps explicitly supplied replacement feedback when aligned to the new choices', async () => {
    const h = harness(), fresh = ['A rock is nonliving.', 'A tree grows.'];
    await h.handleQuizQuestionAction(0, 'patch', { options: ['Rock', 'Tree'], optionFeedback: fresh });
    expect(h.question().optionFeedback).toEqual(fresh);
    expect(h.saved().optionFeedback).toEqual(fresh);
  });
  it('rejects mismatched replacement feedback after a choice edit', async () => {
    const h = harness(); await h.handleQuizQuestionAction(0, 'patch', { options: ['Tree'], optionFeedback: ['One', 'Two'] });
    expect(h.question().optionFeedback).toEqual([]);
  });
  it('preserves feedback across metadata, unchanged values, and translation patches', async () => {
    const h = harness(); await h.handleQuizQuestionAction(0, 'patch', { conceptLabel: 'living things', question: h.original.question, options: [...h.original.options], question_en: 'Translated' });
    expect(h.question().optionFeedback).toEqual(h.original.optionFeedback);
  });
  it('allows a teacher to edit feedback by itself', async () => {
    const h = harness(), edited = ['Revised explanation.', 'Another explanation.'];
    await h.handleQuizQuestionAction(0, 'patch', { optionFeedback: edited });
    expect(h.question().optionFeedback).toEqual(edited);
  });
});
