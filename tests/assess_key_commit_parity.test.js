import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('host_handlers_source.jsx', 'utf8');
function section(start, end) {
  const a = source.indexOf('const ' + start + ' =');
  const b = source.indexOf('const ' + end + ' =', a);
  if (a < 0 || b <= a) throw new Error('Missing quiz handler boundary for ' + start);
  return source.slice(a, b);
}
const create = new Function('__d', 'window', [
  section('_writeHistoryCopy', '_revisionLive'),
  section('handleQuizChange', 'restoreIntentSnapshot'),
  section('handleQuizBulkOptionChange', 'handleQuizImageRefine'),
  'return { handleQuizChange, handleQuizQuestionAction, handleQuizBulkOptionChange, handleFactCheck };',
].join('\n'));

function fixture(overrides = {}) {
  const first = {
    id: 'a', type: 'mcq', question: 'Which is nonliving?', options: ['Tree', 'Rock'],
    correctAnswer: 'Tree', correctIndex: 0, answer: 'Tree', answerKey: 'Tree', correct: 0,
    optionFeedback: ['Prior first', 'Prior second'], explanation: 'Prior explanation',
    answerExplanation: 'Prior answer explanation', rationale: 'Prior rationale', feedback: 'Prior feedback',
    keyCheck: { status: 'disputed', checkedKey: 'Tree', suggestedAnswer: 'Rock' }, factCheck: 'Prior review',
    question_en: 'Original', optionImageUrls: ['first.png', 'second.png'], sourceEvidence: 'A rock has no cells.',
    transferPrompt: 'Name another example.', ...overrides,
  };
  const second = { id: 'b', type: 'short-answer', question: 'Why?', explanation: 'Leave this alone.' };
  const initial = {
    type: 'quiz', id: 'quiz', _artifactInstanceId: 'session-1', title: 'Living things',
    data: { questions: [first, second], requestedItemTypeMix: { [first.type]: 1, 'short-answer': 1 },
      deliverySettings: { feedbackTiming: 'teacher-graded' }, other: { unit: 'science' } },
  };
  const clone = x => JSON.parse(JSON.stringify(x));
  const state = { current: initial, history: [clone(initial), { ...initial, _artifactInstanceId: 'another' }] };
  const pending = [];
  const deps = {
    get generatedContent() { return state.current; },
    t: key => key, setIsFactChecking() {}, translationTargetChoices: () => [],
    resolveTranslationPolicy: () => ({ enabled: false }), warnLog(_description, cause) { throw cause; },
    setGeneratedContent(updater) { pending.push(() => { state.current = updater(state.current); }); },
    setHistory(updater) { pending.push(() => { state.history = updater(state.history); }); },
  };
  const { handleQuizQuestionAction: action, handleQuizChange: change, handleQuizBulkOptionChange: bulk, handleFactCheck } = create(deps, {});
  const guard = () => {
    const question = state.current.data.questions[0];
    return { resourceId: state.current.id, questionIndex: 0, question, questionSignature: JSON.stringify(question), retargetMix: false };
  };
  const allGuard = () => ({ resourceId: state.current.id, questionsSignature: JSON.stringify(state.current.data.questions),
    requestedMixSignature: JSON.stringify(state.current.data.requestedItemTypeMix || null) });
  const preview = (name, value, g = guard()) => action(0, 'preview-change', { action: name, value }, { ...g, previewOnly: true });
  const flush = () => { while (pending.length) pending.shift()(); };
  const both = () => [state.current, state.history[0]];
  const editBoth = edit => { state.current = edit(state.current); state.history[0] = edit(state.history[0]); };
  return { first, initial, state, pending, action, change, bulk, guard, allGuard, preview, flush, both, editBoth, deps, handleFactCheck };
}

describe('Assess answer review, save and undo', () => {
  it('previews the precise correction without leaking previous teacher feedback to the current question', async () => {
    const h = fixture();
    const patch = { correctAnswer: '  rOcK  ' };
    const preview = await h.preview('patch', patch);
    expect(preview.status).toBe('preview');
    expect(preview.question).toMatchObject({ correctAnswer: 'Rock', correctIndex: 1, correct: 1, answer: 'Rock', answerKey: 'Rock',
      keyCheck: null, factCheck: null, optionFeedback: [], sourceEvidence: h.first.sourceEvidence, transferPrompt: h.first.transferPrompt,
      question_en: h.first.question_en, optionImageUrls: h.first.optionImageUrls });
    expect(JSON.stringify(preview.question)).not.toContain('Prior');
    expect(h.pending).toHaveLength(0);
    expect(await h.action(0, 'patch', patch, h.guard())).toEqual({ status: 'queued' });
    h.editBoth(item => ({ ...item, data: { ...item.data, deliverySettings: { attempts: 3 },
      questions: [item.data.questions[0], { ...item.data.questions[1], rubric: 'Later edit' }] } }));
    h.flush();
    for (const item of h.both()) {
      expect(item.data.questions[0]).toEqual(preview.question);
      expect(item.data.questions[1].rubric).toBe('Later edit');
      expect(item.data.deliverySettings).toEqual({ attempts: 3 });
    }
    expect(h.first.explanation).toBe('Prior explanation');
    expect(h.state.history[1].data.questions[0]).toBe(h.first);
    expect(await h.preview('restore-question', h.first)).toEqual({ status: 'preview', question: h.first });
    await h.action(0, 'restore-question', h.first, h.guard());
    h.flush();
    for (const item of h.both()) {
      expect(item.data.questions[0]).toEqual(h.first);
      expect(item.data.questions[1].rubric).toBe('Later edit');
      expect(item.data.deliverySettings.attempts).toBe(3);
    }
  });

  it('retains explicitly reviewed explanations, rationale and aligned per-choice feedback', async () => {
    const h = fixture();
    const patch = { correctAnswer: 'Rock', explanation: 'No cells.', answerExplanation: 'Nonliving.',
      rationale: h.first.rationale, feedback: 'Try another pair.', optionFeedback: ['A tree grows.', 'Correct.'] };
    const { question } = await h.preview('patch', patch);
    expect(question).toMatchObject(patch);
    await h.action(0, 'patch', patch, h.guard());
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toEqual(question);
  });

  it('refuses malformed previews and unguarded restores without scheduling a write', async () => {
    const h = fixture();
    const patch = { correctAnswer: 'Rock' };
    expect(await h.action(0, 'preview-change', { action: 'patch', value: patch }, h.guard())).toBe(false);
    expect(await h.action(0, 'patch', patch, { ...h.guard(), previewOnly: true })).toBe(false);
    expect(await h.preview('delete', null)).toBe(false);
    expect(await h.action(0, 'restore-question', h.first)).toBe(false);
    expect(await h.preview('patch', patch, { ...h.guard(), question: { ...h.first } })).toBe(false);
    expect(h.pending).toHaveLength(0);
  });

  it.each(['unknown', 'duplicate'])('rejects an %s suggested option', async reason => {
    const h = fixture(reason === 'duplicate' ? { options: ['Tree', 'rock', ' ROCK '] } : {});
    const patch = { correctAnswer: reason === 'duplicate' ? 'rock' : 'Dirt' };
    expect(await h.preview('patch', patch)).toBe(false);
    expect(await h.action(0, 'patch', patch, h.guard())).toBe(false);
    expect(h.pending).toHaveLength(0);
  });

  it('rejects an outdated undo at submission and again in both deferred updates', async () => {
    const h = fixture();
    const replacement = { question: 'New prompt', options: ['A', 'B'], correctAnswer: 'B' };
    const { question } = await h.preview('replace', replacement);
    expect(question).toMatchObject({ type: 'mcq', keyCheck: null, factCheck: null });
    await h.action(0, 'replace', replacement, h.guard());
    h.flush();
    expect(h.state.current.data.questions[0]).toEqual(question);
    const stale = h.guard();
    await h.action(0, 'restore-question', h.first, stale);
    h.editBoth(item => ({ ...item, data: { ...item.data, questions: [{ ...question, explanation: 'New edit' }, item.data.questions[1]] } }));
    h.flush();
    expect(await h.action(0, 'restore-question', h.first, stale)).toBe(false);
    for (const item of h.both()) expect(item.data.questions[0].explanation).toBe('New edit');
  });

  it('keeps manual keys and aliases aligned through edits, blanking and retyping', async () => {
    const h = fixture();
    h.change(0, 'correctAnswer', 'rock');
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswer: 'Rock', correctIndex: 1,
      keyCheck: null, factCheck: null, optionFeedback: [], explanation: h.first.explanation, feedback: h.first.feedback,
      answerExplanation: h.first.answerExplanation, rationale: h.first.rationale });
    h.bulk([{ qIdx: 0, optIdx: 1, newText: 'Quartz' }]);
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswer: 'Quartz', answer: 'Quartz', correctIndex: 1, correct: 1 });
    h.change(0, 'option', '', 1);
    h.flush();
    h.change(0, 'option', 'Granite', 1);
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswer: '', answer: null, correctIndex: null });
    await h.action(0, 'patch', { correctIndex: 1 });
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswer: 'Granite', correctIndex: 1, answer: 'Granite' });
  });

  it('follows an imported index when the stored answer text is empty until the teacher explicitly clears it', async () => {
    const h = fixture({ correctAnswer: '', correctIndex: 0 });
    h.change(0, 'option', 'Oak', 0);
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswer: 'Oak', correctIndex: 0 });
    await h.action(0, 'patch', { correctAnswer: '' });
    h.flush();
    h.change(0, 'option', 'Elm', 0);
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswer: '', correctIndex: null });
  });

  it.each([undefined, null, '', '   ', '\n[[KEY:CONFIRMED]]  ', '[[KEY:DISPUTED:2]]\n', { text: 'an invalid result' }])('keeps the previous key check when a recheck has no explanation (%j)', async result => {
    const h = fixture({ explanation: '', rationale: '', answerExplanation: '' });
    const notices = [];
    h.deps.callGemini = async () => result;
    h.deps.addToast = (...parts) => notices.push(parts);
    await h.handleFactCheck(0);
    h.flush();
    for (const item of h.both()) expect(item.data.questions).toEqual(h.initial.data.questions);
    expect(notices.length).toBe(1);
  });
  it('preserves a newer check with the same key when an older verification finishes late', async () => {
    const h = fixture();
    let finish;
    h.deps.callGemini = () => new Promise(resolve => { finish = resolve; });
    const running = h.handleFactCheck(0);
    const check = '[[KEY:DISPUTED:2]]\nOnly the tree is alive. A rock is nonliving.';
    h.editBoth(item => ({ ...item, data: { ...item.data, questions: [{ ...item.data.questions[0], factCheck: check }, item.data.questions[1]] } }));
    finish('[[KEY:CONFIRMED]]\nOld result for this key');
    await running;
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0].factCheck).toBe(check);
  });
  it('keeps a valid recheck separate from teacher explanations, options and other items', async () => {
    const h = fixture();
    const check = '[[KEY:DISPUTED:2]]\nA rock, unlike a tree, is nonliving.';
    h.deps.callGemini = async () => check;
    await h.handleFactCheck(0);
    h.flush();
    for (const item of h.both()) {
      const [first, second] = item.data.questions;
      expect(first.factCheck).toBe(check);
      expect(first.explanation).toBe(h.first.explanation);
      expect(first.rationale).toBe(h.first.rationale);
      expect(first.optionFeedback).toEqual(h.first.optionFeedback);
      expect(first.correctAnswer).toBe('Tree');
      expect(second).toEqual(h.initial.data.questions[1]);
    }
    expect(h.state.history[1].data.questions[0].factCheck).toBe('Prior review');
  });

  it('checks the actual indexed option and ignores a late verification after an index-only change', async () => {
    const h = fixture({ correctAnswer: '', correctIndex: 1 });
    let requested, finish;
    h.deps.callGemini = prompt => { requested = prompt; return new Promise(resolve => { finish = resolve; }); };
    const running = h.handleFactCheck(0);
    expect(requested).toContain('Indicated Correct Answer: "Rock"');
    h.editBoth(item => ({ ...item, data: { ...item.data, questions: [{ ...item.data.questions[0], correctIndex: 0 }, item.data.questions[1]] } }));
    finish('Late review');
    await running;
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0].factCheck).toBe('Prior review');
    expect(h.state.history[1].data.questions[0].factCheck).toBe('Prior review');
  });

  it('restores the exact earlier type recipe, with a guard against intervening recipe changes', async () => {
    const h = fixture();
    // A recipe can already have missing questions before the conversion.
    const earlier = { mcq: 3, 'short-answer': 1 };
    h.editBoth(item => ({ ...item, data: { ...item.data, requestedItemTypeMix: earlier } }));
    const converted = { type: 'short-answer', id: 'a', question: 'Explain.' };
    await h.action(0, 'replace', converted, { ...h.guard(), retargetMix: true, requestedMixSignature: JSON.stringify(earlier) });
    h.flush();
    const convertedRecipe = { 'short-answer': 2 };
    for (const item of h.both()) expect(item.data.requestedItemTypeMix).toEqual(convertedRecipe);
    const undo = { ...h.guard(), restoreRequestedMix: earlier, requestedMixSignature: JSON.stringify(convertedRecipe) };
    expect(await h.preview('restore-question', h.first, { ...undo, requestedMixSignature: JSON.stringify(earlier) })).toBe(false);
    expect(await h.action(0, 'restore-question', h.first, { ...undo, requestedMixSignature: undefined })).toBe(false);
    expect(await h.preview('restore-question', h.first, undo)).toEqual({ status: 'preview', question: h.first });
    await h.action(0, 'restore-question', h.first, undo);
    h.flush();
    for (const item of h.both()) {
      expect(item.data.questions[0]).toEqual(h.first);
      expect(item.data).toMatchObject({ requestedItemTypeMix: earlier, itemCountMismatch: true });
    }
  });

  it('preserves review metadata for an unrelated edit and updates both answer and evidence indices', async () => {
    const h = fixture({ type: 'answer-evidence', answerOptions: ['Tree', 'Rock'], evidenceOptions: ['Grows', 'No cells'], correctEvidence: 'Grows', correctEvidenceIndex: 0 });
    await h.action(0, 'patch', { transferPrompt: 'New practice' });
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ ...h.first, transferPrompt: 'New practice' });
    await h.action(0, 'patch', { correctAnswer: 'rock', correctEvidence: 'no  cells' }, h.guard());
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswer: 'Rock', correctIndex: 1,
      correctEvidence: 'No cells', correctEvidenceIndex: 1, keyCheck: null, factCheck: null });
  });

  it('syncs multi-select aliases without accepting two versions of a single choice', async () => {
    const h = fixture({ type: 'multi-select', correctAnswers: ['Tree'], correctIndices: [0] });
    expect(await h.preview('patch', { correctAnswers: ['Rock', 'rock'] })).toBe(false);
    await h.action(0, 'patch', { correctAnswers: ['rock'] }, h.guard());
    h.flush();
    for (const item of h.both()) expect(item.data.questions[0]).toMatchObject({ correctAnswers: ['Rock'], correctIndices: [1] });
  });
});

describe('Assess whole-assessment preview and guarded revert', () => {
  const revised = { questions: [{ id: 'new', question: 'Explain.', type: 'short-answer', rubric: 'Describe.' }] };
  it('reverts the exact original list and keeps independent settings and metadata', async () => {
    const h = fixture();
    expect(await h.preview('replace-all', revised, h.allGuard())).toEqual({ status: 'preview', ...revised });
    expect(h.pending).toHaveLength(0);
    await h.action(0, 'replace-all', revised, h.allGuard());
    h.flush();
    for (const item of h.both()) expect(item.data).toMatchObject({ ...revised, itemCountMismatch: true });
    await h.action(0, 'replace-all', { questions: h.initial.data.questions }, h.allGuard());
    h.editBoth(item => ({ ...item, title: 'Later title', data: { ...item.data, deliverySettings: { attempts: 2 } } }));
    h.flush();
    for (const item of h.both()) {
      expect(item.title).toBe('Later title');
      expect(item.data.questions).toEqual(h.initial.data.questions);
      expect(item.data).toMatchObject({ other: { unit: 'science' }, itemCountMismatch: false, deliverySettings: { attempts: 2 } });
    }
  });

  it.each(['questions', 'requested mix'])('rejects a change in %s before or during a queued whole-list save', async field => {
    const h = fixture();
    const stale = h.allGuard();
    await h.action(0, 'replace-all', revised, stale);
    h.editBoth(item => ({ ...item, data: { ...item.data, ...(field === 'questions'
      ? { questions: [item.data.questions[0], { ...item.data.questions[1], explanation: 'New' }] }
      : { requestedItemTypeMix: { mcq: 2 } }) } }));
    const before = h.both();
    h.flush();
    expect(h.both()).toEqual(before);
    expect(await h.action(0, 'replace-all', revised, stale)).toBe(false);
    expect(h.pending).toHaveLength(0);
  });
});
