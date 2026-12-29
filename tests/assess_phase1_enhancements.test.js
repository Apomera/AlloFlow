import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

const copy = {
  'common.start_game': 'Games',
  'common.listen': 'Listen',
  'common.reset': 'Reset',
  'a11y.read_aloud': 'Listen to question',
  'quiz.review_game': 'Review Game',
  'escape_room.title': 'Puzzle Challenge',
  'escape_room.launch_live_btn': 'Launch Puzzle Challenge',
};
const t = (key, opts) => (opts && opts.defaultValue) || copy[key] || '';

const allNineQuestions = () => [
  { type: 'mcq', question: 'Which gas do plants absorb?', options: ['Carbon dioxide', 'Helium'], correctAnswer: 'Carbon dioxide', explanation: 'Plants use carbon dioxide during photosynthesis.' },
  { type: 'multi-select', question: 'Select living things.', options: ['Tree', 'Rock', 'Flower'], correctAnswers: ['Tree', 'Flower'] },
  { type: 'fill-blank', question: 'Plants make food via ___.', expectedFill: 'photosynthesis' },
  { type: 'short-answer', question: 'Why do roots grow downward?', expectedAnswer: 'To anchor and absorb water.' },
  { type: 'self-explanation', question: 'Explain transpiration.', rubric: 'Water moves from roots through leaves.' },
  { type: 'numeric-response', question: 'How many petals?', correctValue: 5, unit: 'petals' },
  { type: 'sequence-sense', question: 'Check the life cycle order.', items: ['Seed', 'Sprout', 'Tree'], presentedOrder: [1, 0, 2], orderingPrinciple: 'growth', principleOptions: ['growth', 'size'] },
  { type: 'relation-mismatch', question: 'Fix the wrong pair.', pairs: [{ left: 'Root', right: 'Light' }, { left: 'Leaf', right: 'Sunlight' }], wrongPairIndex: 0, correctPartnerForWrong: 'Water', candidatePartners: ['Water', 'Stone'] },
  { type: 'answer-evidence', question: 'What helps seeds sprout?', answerOptions: ['Water', 'Plastic'], correctAnswer: 'Water', evidencePrompt: 'Choose supporting evidence.', evidenceOptions: ['Moist seeds germinated first', 'Dry plastic stayed solid'], correctEvidence: 'Moist seeds germinated first' },
];

function quizProps(extra = {}) {
  return {
    t,
    isTeacherMode: false,
    isParentMode: false,
    isIndependentMode: false,
    studentProjectSettings: {},
    activeSessionCode: null,
    sessionData: {},
    isPresentationMode: false,
    isReviewGame: false,
    isEditingQuiz: false,
    escapeRoomState: { isActive: false },
    presentationState: {},
    reviewGameState: {},
    isFactChecking: {},
    showQuizAnswers: false,
    leveledTextLanguage: 'English',
    generatedContent: {
      id: 'phase1-test-' + Math.random().toString(36).slice(2),
      type: 'quiz',
      data: {
        title: 'Plant Science Check',
        mode: 'exit-ticket',
        questions: allNineQuestions(),
        deliverySettings: { feedbackTiming: 'immediate', allowFlagging: true, showProgress: true },
      },
    },
    formatInlineText: v => v,
    renderFormattedText: v => v,
    getReviewCategories: () => [],
    getRows: () => 2,
    playSound: vi.fn(),
    addToast: vi.fn(),
    callTTS: vi.fn(),
    handleToggleIsPresentationMode: vi.fn(),
    handleToggleIsReviewGame: vi.fn(),
    handleToggleIsEditingQuiz: vi.fn(),
    handleToggleShowQuizAnswers: vi.fn(),
    ErrorBoundary: ({ children }) => children,
    TeacherLiveQuizControls: () => null,
    ConfettiExplosion: () => null,
    Stamp: () => null,
    ...extra,
  };
}

let root;
let host;

async function mount(element) {
  if (!root) {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  }
  await act(async () => {
    root.render(element);
  });
}

async function click(el) {
  expect(el).toBeTruthy();
  await act(async () => {
    el.click();
  });
}

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  window.AlloIcons = {};
  loadAlloModule('quiz_mode_strategies.js');
  loadAlloModule('quiz_live_aggregators.js');
  loadAlloModule('quiz_ai_helpers.js');
  loadAlloModule('view_quiz_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
  loadAlloModule('view_sidebar_practice_module.js');
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = null;
  host = null;
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('Phase 1 Assessment Enhancements', () => {
  const pilotPacks = [
    'photosynthesis_grade7', 'decimal_place_value_grade5', 'point_of_view_grade4',
    'scarcity_choice_grade7', 'rhetorical_analysis_grade9_10',
  ];
  function pilotQuiz(name) {
    const pack = JSON.parse(readFileSync('allopacks/current/' + name + '.allopack.json', 'utf8'));
    return pack.history.find(item => item.type === 'quiz');
  }

  it('keeps one distinct clue per wrong choice, a rationale and a new task on all five pilots', () => {
    const questions = pilotPacks.flatMap(name => pilotQuiz(name).data.questions).filter(q => q.type === 'mcq');
    expect(questions).toHaveLength(26);
    const followUps = new Set();
    for (const q of questions) {
      expect(q.options.filter(option => option === q.correctAnswer)).toHaveLength(1);
      expect(q.optionFeedback).toHaveLength(q.options.length);
      expect(new Set(q.optionFeedback).size).toBe(q.options.length);
      q.optionFeedback.forEach((text, i) => {
        expect(typeof text).toBe('string');
        expect(text.trim().length).toBeGreaterThan(20);
        expect(text).not.toMatch(/correct answer is|option [a-d]\b|choice [a-d]\b/i);
        if (q.options[i] === q.correctAnswer) expect(text).not.toContain('?');
      });
      expect(q.transferPrompt.length).toBeGreaterThan(30);
      expect(q.transferPrompt).not.toBe(q.question);
      followUps.add(q.transferPrompt);
    }
    expect(followUps.size).toBe(questions.length);
  });

  it('shows only the selected clue, preserves the first answer on retry, and reopens the unscored example', async () => {
    const generatedContent = pilotQuiz(pilotPacks[0]);
    const q = generatedContent.data.questions[0];
    const data = { ...generatedContent.data, questions: [q], deliverySettings: { feedbackTiming: 'immediate' } };
    const link = { image: { type: 'image' }, writing: { type: 'sentence-frames' } };
    const lessonStudy = { forItem: () => link, travel: vi.fn() };
    const p = quizProps({ generatedContent: { ...generatedContent, data }, lessonStudy });
    const Quiz = window.AlloModules.QuizView;
    await mount(React.createElement(Quiz, p));
    const item = () => host.querySelector('#assessment-question-0');
    const choices = () => item().querySelectorAll('[role="button"]');
    const practice = () => item().querySelector('[data-assessment-transfer]');
    expect(item().textContent).not.toContain(q.optionFeedback[0]);
    expect(item().querySelector('[data-assessment-study]')).toBeNull();
    await click(choices()[1]);
    await click(item().querySelector('[data-assessment-study="image"]'));
    expect(lessonStudy.travel).toHaveBeenCalledWith(link, link.image);
    expect(item().querySelector('[data-assessment-study="sentence-frames"]')).toBeNull();
    expect(item().textContent).toContain(q.optionFeedback[1]);
    expect(item().textContent).not.toContain('review the question and try another choice');
    expect(item().textContent).not.toContain(q.optionFeedback[0]);
    expect(practice()).toBeNull();
    await click(item().querySelector('[aria-label="Listen to feedback"]'));
    expect(p.callTTS).toHaveBeenCalledWith(q.optionFeedback[1]);
    await click(choices()[0]);
    expect(item().textContent).toContain(q.optionFeedback[0]);
    expect(item().textContent).not.toContain(q.optionFeedback[1]);
    expect(practice().textContent).toContain(q.transferPrompt);
    expect(item().querySelector('[data-assessment-study="image"]')).toBeNull();
    await click(item().querySelector('[data-assessment-study="sentence-frames"]'));
    expect(lessonStudy.travel).toHaveBeenCalledWith(link, link.writing);
    await click(practice().querySelector('summary'));
    await click(practice().querySelector('[aria-label="Listen to the new example"]'));
    expect(p.callTTS).toHaveBeenCalledWith(q.transferPrompt);
    const field = practice().querySelector('textarea');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, 'From the air through the leaves.');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    // Navigate immediately, before the autosave timer normally fires.
    await act(async () => { window.dispatchEvent(new Event('pagehide')); });
    const saved = Object.keys(localStorage).filter(k => k.startsWith('alloflow_assess_draft_v1:'))
      .map(k => JSON.parse(localStorage.getItem(k))).find(d => d.items?.['q-0']?.practiceAttempts);
    expect(saved.items['q-0'].practiceAttempts.map(a => a.response)).toEqual([q.options[1], q.options[0]]);
    expect(saved.items['q-0'].practiceAttempts[0].feedbackOffered).toBe(true);
    const evidence = Quiz.keyQuality.responseSnapshot(data, saved.items, {});
    expect(evidence.answered).toBe(1);
    expect(evidence.items[0]).toMatchObject({
      answer: { optionText: q.correctAnswer }, transferScored: false,
      transferPrompt: q.transferPrompt, transferResponse: 'From the air through the leaves.',
    });
    expect(JSON.stringify(evidence)).not.toContain(q.optionFeedback[0]);
    await mount(null);
    await mount(React.createElement(Quiz, p));
    expect(practice().querySelector('textarea').value).toBe('From the air through the leaves.');
    expect(host.querySelector('[data-assessment-answered-count]').textContent).toBe('1 / 1');
  });

  it('keeps voluntary learner reflections with their actual choices, including a project round trip',async()=>{
    const generatedContent = pilotQuiz(pilotPacks[0]);
    const q = generatedContent.data.questions[0];
    const data = { ...generatedContent.data, questions:[q], deliverySettings:{feedbackTiming:'immediate'} };
    const image = { resourceRef:'phx-visual-1', panelId:'phx-lesson-1', pointId:'air' };
    const air = { image, label:'Air', description:'Leaves take in carbon dioxide.', imageHash:'img-test' };
    const lessonStudy = { forItem:()=>air, travel:vi.fn(), fromPicture:()=>air, picturesFor:()=>[air] };
    const record = vi.fn();
    const props = quizProps({ generatedContent:{ ...generatedContent,id:'practice-reflection',data },lessonStudy,onRecordQuizResponses:record });
    const Quiz = window.AlloModules.QuizView;
    const get = selector => host.querySelector('#assessment-question-0 ' + selector);
    const choice = i => host.querySelectorAll('#assessment-question-0 [data-assessment-choice]')[i];
    const explain = async text => act(async()=>{
      const field = get('[data-thinking-reason]');
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(field,text);
      field.dispatchEvent(new Event('input',{bubbles:true}));
    });
    const draft = () => record.mock.calls.filter(([,key])=>key==='assessmentDraft').at(-1)?.[2];
    await mount(React.createElement(Quiz,props));
    expect(get('[data-assessment-thinking]')).toBeNull();
    await click(choice(1));
    expect(get('[data-thinking-picture]').checked).toBe(false);
    expect(draft().items[0].practice[0]).not.toHaveProperty('note');
    await click(get('[data-thinking-picture]'));
    await click(get('[data-thinking-feedback]'));
    await click(get('[data-thinking-feedback]'));
    expect(draft().items[0].practice[0].note).not.toHaveProperty('feedback');
    await click(get('[data-thinking-feedback]'));
    await explain('I was thinking about roots.');
    await click(get('[data-thinking-authorship="help"]'));
    await click(choice(0));
    expect(get('[data-thinking-reason]').value).toBe('');
    await explain('Leaves take in air.');
    await click(get('[data-thinking-authorship="own"]'));
    await explain('Carbon in the gas becomes part of the wood.');
    expect(get('[data-thinking-authorship="own"]').getAttribute('aria-pressed')).toBe('false');
    await click(get('[data-thinking-authorship="own"]'));
    const submitted = draft(), row = submitted.items[0];
    expect(submitted.answered).toBe(1);
    expect(row.practice).toHaveLength(2);
    expect(row.practice[0].note).toMatchObject({choice:1,reason:'I was thinking about roots.',authorship:'help',
      feedback:expect.stringMatching(/^assess-item-v1:/),picture:expect.stringMatching(/^assess-item-v1:/)});
    expect(row.practice[1].note).toMatchObject({choice:0,reason:'Carbon in the gas becomes part of the wood.',authorship:'own'});
    expect(row.practice[1].note).not.toHaveProperty('picture');
    expect(JSON.stringify(row)).not.toContain(air.description);
    expect(JSON.stringify(row)).not.toContain(q.optionFeedback[1]);
    expect(row.answer).toMatchObject({optionText:q.correctAnswer});
    const memory = {'q-0':{practiceAttempts:row.practice}};
    for (const other of [{...data,answerKeysWithheld:true},{...data,questions:[{...q,question:'New question'}]},
      ...[{timeLimitMinutes:1},{pacing:'one-at-a-time'},{feedbackTiming:'teacher-graded'},{quickCheckMode:true}]
        .map(deliverySettings=>({...data,deliverySettings}))]) {
      const sanitized = Quiz.keyQuality.responseSnapshot(other,memory,{}).items[0];
      expect(sanitized.practice.some(x=>x.note)).toBe(false);
    }
    const edited = {...data,questions:[{...q,optionFeedback:q.optionFeedback.map(s=>s+' changed')}]};
    expect(Quiz.keyQuality.responseSnapshot(edited,memory,{}).items[0].practice[0].note).not.toHaveProperty('feedback');
    await mount(null);
    localStorage.clear();
    await mount(React.createElement(Quiz,{...props, learnerResponses:{assessmentDraft:submitted}}));
    await act(async()=>{await new Promise(resolve=>setTimeout(resolve,30));});
    expect(get('[data-thinking-picture]').checked).toBe(true);
    expect(get('[data-thinking-feedback]').checked).toBe(true);
    expect(get('[data-thinking-reason]').value).toBe(row.practice[1].note.reason);
    expect(get('[data-thinking-authorship="own"]').getAttribute('aria-pressed')).toBe('true');
  });

  it('checks the visible example locally and keeps earlier writing separate when a practice task changes', async () => {
    const generatedContent = pilotQuiz(pilotPacks[0]);
    const q = { ...generatedContent.data.questions[0], transferCriteria: [
      'Name the source', ' ', null, { text: 'Private scoring note' }, 'Explain the change.',
    ] };
    const data = { ...generatedContent.data, questions: [q], deliverySettings: { feedbackTiming: 'immediate' } };
    const p = quizProps({ generatedContent: { ...generatedContent, id: 'practice-edit-1', data } });
    const Quiz = window.AlloModules.QuizView;
    const practice = () => host.querySelector('[data-assessment-transfer]');
    const boxes = () => [...practice().querySelectorAll('input[type="checkbox"]')];
    const write = async value => act(async () => {
      const field = practice().querySelector('textarea');
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, value);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const flush = async () => {
      await act(async () => { window.dispatchEvent(new Event('pagehide')); });
      return Object.keys(localStorage).filter(k => k.startsWith('alloflow_assess_draft_v1:'))
        .map(k => JSON.parse(localStorage.getItem(k))).find(d => d.items?.['q-0']?.practiceAttempts);
    };
    await mount(React.createElement(Quiz, p));
    expect(host.textContent).not.toContain('Name the source');
    await click(host.querySelectorAll('#assessment-question-0 [role="button"]')[0]);
    await click(practice().querySelector('summary'));
    expect(boxes().map(el => el.labels[0].textContent)).toEqual(['Name the source', 'Explain the change.']);
    expect(host.textContent).not.toContain('Private scoring note');
    await click(practice().querySelector('[aria-label="Listen to the checklist"]'));
    expect(p.callTTS).toHaveBeenCalledWith('Name the source. Explain the change.');
    await write('From the air.');
    const before = await flush();
    await click(boxes()[0]);
    expect(practice().textContent).toContain('1 of 2 checked');
    expect((await flush()).items).toEqual(before.items);
    await write('Carbon from the air.');
    expect(boxes().every(el => !el.checked)).toBe(true);
    const saved = await flush();
    const revised = { ...data, questions: [{ ...q, transferPrompt: 'Now describe the water source.' }] };
    const newChecklist = { ...data, questions: [{ ...q, transferCriteria: ['Compare two cases.'] }] };
    for (const changed of [revised, newChecklist, { ...data, answerKeysWithheld: true },
      { ...data, questions: [{ ...q, keyWithheld: true }] },
      { ...data, deliverySettings: { feedbackTiming: 'teacher-release' } },
      { ...data, deliverySettings: { feedbackTiming: 'immediate', quickCheckMode: true } }]) {
      const record = Quiz.keyQuality.responseSnapshot(changed, saved.items, {}).items[0];
      expect(record.answer.optionText).toBe(q.correctAnswer);
      expect(record).not.toHaveProperty('transferPrompt');
      expect(record).not.toHaveProperty('transferResponse');
    }
    await mount(null);
    await mount(React.createElement(Quiz, { ...p, generatedContent: { ...p.generatedContent, data: revised } }));
    expect(host.querySelector('[data-assessment-answered-count]').textContent).toBe('1 / 1');
    expect(practice().querySelector('[data-assessment-earlier-example]').textContent).toContain('Carbon from the air.');
    expect(practice().querySelector('textarea').value).toBe('');
    await write('The roots absorb water.');
    expect(practice().querySelector('[data-assessment-earlier-example]').textContent).toContain('Carbon from the air.');
    const next = Quiz.keyQuality.responseSnapshot(revised, (await flush()).items, {}).items[0];
    expect(next).toMatchObject({ transferPrompt: revised.questions[0].transferPrompt,
      transferResponse: 'The roots absorb water.', transferScored: false });
    expect(JSON.stringify(next)).not.toContain('Carbon from the air.');
  });

  it('lets the teacher edit the new example independently from its choices and key', async () => {
    const generatedContent = pilotQuiz(pilotPacks[0]);
    const q = { ...generatedContent.data.questions[0], transferCriteria: ['Find the source.', 'Explain the change.'] };
    const patch = vi.fn();
    await mount(React.createElement(window.AlloModules.QuizView, quizProps({
      generatedContent: { ...generatedContent, data: { ...generatedContent.data, questions: [q] } },
      isTeacherMode: true, isEditingQuiz: true, handleQuizQuestionAction: patch,
    })));
    const field = host.querySelector('[data-quiz-transfer-input]');
    expect(field.value).toBe(q.transferPrompt);
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, 'A floating fern doubles in mass. Explain its carbon source.');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(patch).toHaveBeenCalledWith(0, 'patch', { transferPrompt: 'A floating fern doubles in mass. Explain its carbon source.' });
    const criteria = host.querySelector('[data-quiz-transfer-criteria]');
    expect(criteria.labels[0].textContent).toContain('Student self-check');
    expect(criteria.value).toBe('Find the source.\nExplain the change.');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(criteria, 'Name the source.\nShow how it enters.');
      criteria.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(patch).toHaveBeenLastCalledWith(0, 'patch', { transferCriteria: ['Name the source.', 'Show how it enters.'] });
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(criteria, '');
      criteria.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(patch).toHaveBeenLastCalledWith(0, 'patch', { transferCriteria: [] });
  });
  it('places MCQ confidence above choices and shows immediate correctness + explanation on tap', async () => {
    const p = quizProps({
      generatedContent: {
        id: 'mcq-immediate',
        type: 'quiz',
        data: {
          mode: 'exit-ticket',
          questions: [allNineQuestions()[0]],
          deliverySettings: { feedbackTiming: 'immediate', allowFlagging: true, showProgress: true },
        },
      },
    });
    await mount(React.createElement(window.AlloModules.QuizView, p));

    const confidenceTop = host.querySelector('[data-assessment-mcq-confidence-top]');
    expect(confidenceTop).toBeTruthy();
    const unsureBtn = [...confidenceTop.querySelectorAll('button')].find(b => b.textContent.includes('I am unsure'));
    expect(unsureBtn.disabled).toBe(false);
    await click(unsureBtn);
    expect(unsureBtn.getAttribute('aria-pressed')).toBe('true');

    // A practice retry moves focus back to the choices without revealing the answer key.
    const heliumOpt = [...host.querySelectorAll('[id="assessment-question-0"] [role="button"]')].find(el => el.textContent.includes('Helium'));
    await click(heliumOpt);
    const resultEl = host.querySelector('[data-assessment-mcq-result]');
    expect(resultEl).toBeTruthy();
    expect(resultEl.textContent).toContain('Not yet');
    expect(resultEl.textContent).not.toContain('Plants use carbon dioxide');
    const retry = host.querySelector('[data-assessment-try-choice]');
    expect(retry?.textContent).toContain('Try again');
    await click(retry);
    expect(document.activeElement).toBe(host.querySelector('[data-assessment-choice="0"]'));
    expect(heliumOpt.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-assessment-mcq-result]').textContent).toContain('Not yet');

    // Right choice shows Correct + authored explanation
    const co2Opt = [...host.querySelectorAll('[id="assessment-question-0"] [role="button"]')].find(el => el.textContent.includes('Carbon dioxide'));
    await click(co2Opt);
    expect(host.querySelector('[data-assessment-mcq-result]').textContent).toContain('Correct');
    expect(host.querySelector('[data-assessment-mcq-result]').textContent).toContain('Plants use carbon dioxide during photosynthesis.');
    expect(host.querySelector('[data-assessment-try-choice]')).toBeNull();
    expect(host.querySelector('[data-assessment-feedback-actions] button')?.getAttribute('aria-label')).toContain('Listen to feedback');
  });

  it.each(['after-submit', 'teacher-release', 'teacher-graded', 'quick', 'live', 'withheld'])('keeps the retry and jump controls out of %s delivery', async (mode) => {
    const p = quizProps({ activeSessionCode: mode === 'live' ? 'ROOM' : null });
    p.lessonStudy = { forItem: () => ({ image: { type:'image' } }), travel: vi.fn() };
    p.generatedContent.data.questions = [{ ...allNineQuestions()[0], keyWithheld: mode === 'withheld' }];
    p.generatedContent.data.deliverySettings = {
      feedbackTiming: ['after-submit', 'teacher-release', 'teacher-graded'].includes(mode) ? mode : 'immediate',
      quickCheckMode: mode === 'quick',
    };
    await mount(React.createElement(window.AlloModules.QuizView, p));
    const option = [...host.querySelectorAll('[data-assessment-choice]')].find(el => el.textContent.includes('Helium'));
    expect(option).toBeTruthy();
    await click(option);
    expect(host.querySelector('[data-assessment-try-choice],[data-assessment-open-feedback],[data-assessment-study]')).toBeNull();
    if (mode !== 'live') expect(host.querySelector('[data-assessment-mcq-result]')).toBeNull();
  });

  it('provides Listen (TTS) and inside-card Flag buttons across all 9 item types in immediate and deferred modes', async () => {
    for (const timing of ['immediate', 'after-submit']) {
      const callTTS = vi.fn();
      const p = quizProps({ callTTS });
      p.generatedContent.data.deliverySettings.feedbackTiming = timing;
      await mount(React.createElement(window.AlloModules.QuizView, p));

      expect(host.querySelectorAll('[data-quiz-listen]')).toHaveLength(9);
      const cards = [...host.querySelectorAll('[id^="assessment-question-"]')];
      expect(cards).toHaveLength(9);
      cards.forEach((card, idx) => {
        expect(card.querySelector(`[data-quiz-listen="${idx}"]`)).toBeTruthy();
        const flagBtn = [...card.querySelectorAll('button')].find(b => b.textContent.includes('Flag for review'));
        expect(flagBtn).toBeTruthy();
        // Flag button lives inside the white question card rather than floating outside
        expect(flagBtn.closest('.bg-white')).toBeTruthy();
      });

      // Click Listen on multi-select (index 1) and verify TTS speaks prompt without private keys
      await click(host.querySelector('[data-quiz-listen="1"]'));
      expect(callTTS).toHaveBeenCalledWith(expect.stringContaining('Select living things.'));
    }
  });

  it('keeps progress and the question stepper in the normal scroll flow', async () => {
    const p = quizProps();
    await mount(React.createElement(window.AlloModules.QuizView, p));

    const stickyBar = host.querySelector('[data-assessment-student-view]');
    expect(stickyBar).toBeTruthy();
    expect(stickyBar.classList.contains('sticky')).toBe(false);
    expect(stickyBar.querySelector('[data-assessment-feedback-note]')).toBeTruthy();
    expect(stickyBar.querySelector('[data-assessment-draft-status]')).toBeTruthy();
    expect(stickyBar.querySelector('[data-assessment-answered-count]').textContent).toBe('0 / 9');
    expect(stickyBar.querySelector('[data-assessment-answered-count] bdi').dir).toBe('ltr');
    expect(stickyBar.querySelector('[data-assessment-answered-count]').getAttribute('aria-label')).toBe('0 of 9 questions answered');

    const stepperButtons = stickyBar.querySelectorAll('[data-assessment-stepper] button');
    expect(stepperButtons).toHaveLength(9);
    const jump = stickyBar.querySelector('details[data-assessment-jump]');
    expect(jump.open).toBe(false);
    expect(jump.contains(stepperButtons[0])).toBe(true);
    expect(jump.contains(stickyBar.querySelector('[data-assessment-draft-status]'))).toBe(false);
    expect(jump.contains(stickyBar.querySelector('[aria-haspopup="dialog"]'))).toBe(false);
    await click(jump.querySelector('summary'));
    expect(jump.open).toBe(true);

    // Answer Q1 and check live answered counter + stepper checkmark update
    const co2Opt = [...host.querySelectorAll('[id="assessment-question-0"] [role="button"]')].find(el => el.textContent.includes('Carbon dioxide'));
    await click(co2Opt);
    expect(stickyBar.querySelector('[data-assessment-answered-count]').textContent).toBe('1 / 9');
    expect(host.querySelector('[data-assessment-progress-line]').value).toBe(1);
    expect(stickyBar.querySelectorAll('[data-assessment-stepper] button')[0].getAttribute('aria-label')).toContain('answered');
  });

  it('consolidates the Games drawer into 6 clear archetype cards while preserving all launch controls', async () => {
    const p = quizProps({
      isTeacherMode: true,
      activeSessionCode: 'ROOM1',
      sessionData: { quizState: { isActive: false }, roster: {} },
      launchConceptQuest: vi.fn(),
      launchCollaborativeEscapeRoom: vi.fn(),
    });
    await mount(React.createElement(window.AlloModules.QuizView, p));

    await click(host.querySelector('[data-quiz-games-toggle]'));
    const drawer = host.querySelector('#quiz-games-tools');
    expect(drawer).toBeTruthy();
    const cards = drawer.querySelectorAll('.grid > div');
    // 1f75aef80a added the RPG adventure card beside board, escape room, puzzle and exploration.
    // Fix-It Desk is the sixth.
    expect(cards).toHaveLength(6);
    expect(drawer.querySelector('[data-open-fix-it-desk]')).toBeTruthy();
    expect(drawer.querySelector('[data-quiz-game="review"]')).toBeTruthy();
    expect(drawer.querySelector('[data-open-connected-room]')).toBeTruthy();
    expect(drawer.querySelector('[data-open-lesson-board]')).toBeTruthy();
    expect(drawer.querySelector('[data-open-concept-quest-solo]')).toBeTruthy();
    expect(drawer.querySelector('[data-open-concept-quest]')).toBeTruthy();
  });

  it('renders context-aware format rules and steppers in QuizPanel', async () => {
    function Harness() {
      const [quizMode, setQuizMode] = React.useState('exit-ticket');
      const [quizMcqCount, setQuizMcqCount] = React.useState(3);
      const [quizReflectionCount, setQuizReflectionCount] = React.useState(1);
      const [quizItemTypeMix, setQuizItemTypeMix] = React.useState({ mcq: 3 });
      const [mcqVisualMode, setMcqVisualMode] = React.useState('none');
      const [quizCustomInstructions, setQuizCustomInstructions] = React.useState('');
      return React.createElement(window.AlloModules.QuizPanel, {
        InfoTooltip: () => null,
        dokLevel: '',
        expandedTools: ['quiz'],
        generatedContent: null,
        handleGenerate: vi.fn(),
        hasSourceOrAnalysis: true,
        history: [],
        imageStyle: '',
        isProcessing: false,
        mcqVisualMode,
        quizCustomInstructions,
        quizMcqCount,
        quizMode,
        quizReflectionCount,
        quizItemTypeMix,
        setDokLevel: vi.fn(),
        setImageStyle: vi.fn(),
        setMcqVisualMode,
        setQuizCustomInstructions,
        setQuizMcqCount,
        setQuizMode,
        setQuizReflectionCount,
        setQuizItemTypeMix,
        t,
      });
    }

    await mount(React.createElement(Harness));
    // Active mix chips visible immediately without expanding Customize
    const chips = host.querySelector('[data-quiz-active-mix-chips]');
    expect(chips).toBeTruthy();
    expect(chips.textContent).toContain('3 Multiple Choice');

    // Open Customize questions
    await click(host.querySelector('[data-help-key="quiz_item_mix_toggle"]'));
    // With only MCQ > 0, no format-specific options block renders
    expect(host.querySelector('[data-quiz-context-format-options]')).toBeNull();

    // Increment Numeric Response using the + stepper button -> numeric options appear immediately
    const incNumeric = host.querySelector('button[aria-label="Increase Numeric Response"]');
    await click(incNumeric);
    const contextOpts = host.querySelector('[data-quiz-context-format-options]');
    expect(contextOpts).toBeTruthy();
    expect(contextOpts.textContent).toContain('Numeric partial credit');
    expect(contextOpts.textContent).not.toContain('Fill-in-the-blank');
    expect(contextOpts.textContent).not.toContain('Sequence activity');

    // Decrement back to 0 -> options cleanly hide again
    await click(host.querySelector('button[aria-label="Decrease Numeric Response"]'));
    expect(host.querySelector('[data-quiz-context-format-options]')).toBeNull();
  });
});
