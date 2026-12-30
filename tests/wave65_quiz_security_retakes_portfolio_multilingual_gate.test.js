import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React, ReactDOMClient, act;
let QuizView, Agg, Helpers;
let host, root;

const ORIGINAL_SEL_HUB = typeof window !== 'undefined' ? window.SelHub : undefined;
const ORIGINAL_SAFETY_CHECKER = typeof window !== 'undefined' ? window.SafetyContentChecker : undefined;

function makeRealSafetyChecker() {
  return {
    check: (text) => {
      const m = String(text || '').match(/\b(hurt myself|end my life|kill myself)\b/i);
      return m ? [{ category: 'self_harm', match: m[0], severity: 'critical', timestamp: new Date().toISOString() }] : [];
    },
  };
}

beforeAll(() => {
  React = require(resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
  ({ act } = require(resolve(MODULES_DIR, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('quiz_live_aggregators.js');
  loadAlloModule('quiz_ai_helpers.js');
  loadAlloModule('view_quiz_module.js');

  QuizView = window.AlloModules?.QuizView;
  Agg = window.AlloModules?.QuizLiveAggregators;
  Helpers = window.AlloModules?.QuizAIHelpers;
  if (!QuizView || !Agg || !Helpers) throw new Error('Wave 65 modules failed to load');
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  delete window.__alloShared;
  window.SelHub = ORIGINAL_SEL_HUB;
  window.SafetyContentChecker = ORIGINAL_SAFETY_CHECKER;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
});

afterEach(async () => {
  if (root) {
    await act(async () => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  delete window.__alloShared;
  window.SelHub = ORIGINAL_SEL_HUB;
  window.SafetyContentChecker = ORIGINAL_SAFETY_CHECKER;
});

describe('Wave 65 — Quiz AI explainer answer-key leak closure', () => {
  it('strictly withholds correctKey and q.explanation when revealAnswer is false or q.keyWithheld is true', () => {
    const q = {
      type: 'mcq',
      question: 'Which organelle synthesizes ATP?',
      options: ['Ribosome', 'Mitochondrion', 'Golgi apparatus'],
      correctAnswer: 'Mitochondrion',
      explanation: 'SECRET_ATP_RATIONALE_DO_NOT_LEAK',
    };

    const hiddenPrompt = QuizView.helpers.quizBuildGroundedExplainerPrompt({
      q,
      grade: '8th Grade',
      sourceContext: 'Cells convert glucose into energy.',
      revealAnswer: false,
    });
    expect(hiddenPrompt).not.toContain('Correct answer (grounding reference)');
    expect(hiddenPrompt).not.toContain('SECRET_ATP_RATIONALE_DO_NOT_LEAK');

    const revealedPrompt = QuizView.helpers.quizBuildGroundedExplainerPrompt({
      q,
      grade: '8th Grade',
      sourceContext: 'Cells convert glucose into energy.',
      revealAnswer: true,
    });
    expect(revealedPrompt).toContain('Correct answer (grounding reference): Mitochondrion');
    expect(revealedPrompt).toContain('SECRET_ATP_RATIONALE_DO_NOT_LEAK');

    const withheldPrompt = QuizView.helpers.quizBuildGroundedExplainerPrompt({
      q: { ...q, keyWithheld: true },
      grade: '8th Grade',
      revealAnswer: true,
    });
    expect(withheldPrompt).not.toContain('Correct answer (grounding reference)');
    expect(withheldPrompt).not.toContain('SECRET_ATP_RATIONALE_DO_NOT_LEAK');
  });

  it('guards SequenceSense, RelationMismatch, FillBlank, and Highlight explainers against pre-lock answer leaks', () => {
    const src = readFileSync(resolve(process.cwd(), 'view_quiz_source.jsx'), 'utf8');
    expect(src).toContain('Shown items (not yet solved):');
    expect(src).toContain('Do NOT reveal the correct order, which item is out of place, or the exact ordering principle answer.');
    expect(src).toContain('Shown pairs (not yet solved):');
    expect(src).toContain('Do NOT reveal which pair is mismatched or what the replacement partner should be.');
    expect(src).toContain('Do NOT reveal the exact missing word or answer key.');
    expect(src).toContain('var canRevealHighlight = Boolean(');
  });
});

describe('Wave 65 — Retake and timer lock guards', () => {
  it('blocks retakes by default in graded, teacher-release, timed, and quick-check assessments while allowing untimed practice', () => {
    const canRetake = QuizView.helpers.quizCanStartAnotherAttempt;
    expect(canRetake({ feedbackTiming: 'immediate', timeLimitMinutes: 0 }, false, 1)).toBe(true);
    expect(canRetake({ feedbackTiming: 'after-submit', timeLimitMinutes: 0 }, false, 1)).toBe(true);

    expect(canRetake({ feedbackTiming: 'teacher-graded', timeLimitMinutes: 0 }, true, 1, true)).toBe(false);
    expect(canRetake({ feedbackTiming: 'teacher-release', timeLimitMinutes: 0 }, false, 1, true)).toBe(false);
    expect(canRetake({ feedbackTiming: 'after-submit', timeLimitMinutes: 20 }, false, 1, false)).toBe(false);
    expect(canRetake({ feedbackTiming: 'immediate', quickCheckMode: true }, false, 1, false)).toBe(false);

    // Explicit teacher override & maxAttempts
    expect(canRetake({ feedbackTiming: 'teacher-graded', allowRetakes: true }, true, 1, true)).toBe(true);
    expect(canRetake({ feedbackTiming: 'teacher-graded', allowRetakes: false }, true, 1, false)).toBe(false);
    expect(canRetake({ feedbackTiming: 'immediate', allowRetakes: false }, false, 1, false)).toBe(false);
    expect(canRetake({ feedbackTiming: 'immediate', allowRetakes: true, maxAttempts: 2 }, false, 1, false)).toBe(true);
    expect(canRetake({ feedbackTiming: 'immediate', allowRetakes: true, maxAttempts: 2 }, false, 2, false)).toBe(false);
  });

  it('hides Start another attempt and shows retake-locked message after submitting a timed or graded quiz', async () => {
    const timedData = {
      title: 'Timed Science Check',
      deliverySettings: { profile: 'timed-practice', feedbackTiming: 'after-submit', timeLimitMinutes: 15 },
      questions: [{ type: 'mcq', question: 'Planet closest to Sun?', options: ['Venus', 'Mercury'], correctAnswer: 'Mercury' }],
    };
    const Icon = () => null;
    await act(async () => {
      root.render(React.createElement(QuizView, {
        generatedContent: { id: 'quiz-w65-timed', type: 'quiz', title: timedData.title, data: timedData },
        isTeacherMode: false,
        isParentMode: false,
        isIndependentMode: false,
        activeSessionCode: null,
        sessionData: {},
        t: (_k, fb) => (typeof fb === 'string' ? fb : _k),
        CheckCircle: Icon, CheckCircle2: Icon, XCircle: Icon, HelpCircle: Icon, Lock: Icon, Unlock: Icon,
        Pencil: Icon, Sparkles: Icon, RefreshCw: Icon, Users: Icon, Wifi: Icon, MonitorPlay: Icon,
        Gamepad2: Icon, FolderDown: Icon, CheckSquare: Icon, PenTool: Icon, Volume2: Icon,
        AlertCircle: Icon, BookOpen: Icon, ChevronLeft: Icon, ChevronRight: Icon, Eye: Icon, EyeOff: Icon,
        Star: Icon, Trophy: Icon, Clock: Icon, Compass: Icon, Layers: Icon, MessageSquare: Icon,
        Play: Icon, RotateCcw: Icon, Send: Icon, Shield: Icon, Zap: Icon, ArrowRight: Icon,
        Stamp: () => null,
        renderFormattedText: (s) => s,
        formatInlineText: (s) => s,
      }));
    });
    const choice = Array.from(host.querySelectorAll('[role="button"]')).find((el) => /Mercury/.test(el.textContent || ''));
    expect(choice).toBeTruthy();
    await act(async () => choice.click());
    const reviewBtn = Array.from(host.querySelectorAll('button')).find((b) => /Review & submit/i.test(b.textContent || ''));
    expect(reviewBtn).toBeTruthy();
    await act(async () => reviewBtn.click());
    const submitBtn = Array.from(host.querySelectorAll('button')).find((b) => /Submit assessment/i.test(b.textContent || ''));
    expect(submitBtn).toBeTruthy();
    await act(async () => submitBtn.click());

    expect(host.querySelector('[data-assessment-submitted]')).toBeTruthy();
    expect(host.querySelector('[data-assessment-start-another]')).toBeNull();
    expect(host.querySelector('[data-assessment-retake-locked="true"]')).toBeTruthy();
  });
});

describe('Wave 65 — Portfolio export non-MCQ preservation and _quizAuditResponses schema alignment', () => {
  it('preserves an incomplete diagnostic response without converting it into credit', () => {
    const data = { questions: [{ type: 'sequence-sense', question: 'Order the steps.', items: ['A', 'B', 'C'],
      presentedOrder: [1, 0, 2], intentionallyWrongIndex: 0, orderingPrinciple: 'process', principleOptions: ['process', 'size'] }] };
    const snapshot = QuizView.keyQuality.responseSnapshot(data, { 'q-0': { orderAnswer: [0, 1, 2], principleAnswer: 'process' } }, { status: 'submitted' });
    expect(snapshot.items[0]).toMatchObject({ answered: false, hasResponse: true });
    const audit = QuizView.helpers.quizAuditResponses(data, { assessmentSubmitted: snapshot });
    expect(audit).toMatchObject({ answeredCount: 0, autoScoredCount: 0, scorePct: null });
    expect(audit.rows[0].studentAnswer).toContain('process');
    expect(audit.rows[0].status).toBe('recorded');
  });

  it('keeps partial points in teacher portfolios and hides unreleased feedback', () => {
    const data = { scoringPolicy: { partialCredit: true }, questions: [
      { type: 'multi-select', question: 'Even?', options: ['2', '4', '5'], correctIndices: [0, 1], correctAnswers: ['2', '4'] },
      { type: 'mcq', question: 'Pick.', options: ['Red', 'Blue'], correctAnswer: 'Blue' },
    ] };
    const responses = { assessmentSubmitted: { items: [
      { number: 1, answered: true, answer: { selectedIndices: [0] } },
      { number: 2, answered: true, answer: { idk: true } },
    ] } };
    const audit = QuizView.helpers.quizAuditResponses(data, responses);
    expect(audit).toMatchObject({ correctCount: 0, earnedPoints: 0.5, autoScoredCount: 1, scorePct: 50 });
    expect(audit.rows.map(row => row.status)).toEqual(['partially-correct', 'recorded']);
    const html = QuizView.helpers.quizBuildPortfolioHtml({ data, responses, includeAnswerKey: true });
    expect(html).toContain('0.5/1 (50%)');
    expect(html).toContain('Partial Credit');
    const held = QuizView.helpers.quizBuildPortfolioHtml({ data: { ...data, answerKeysWithheld: true }, responses, includeAnswerKey: true, allowStudentFeedback: true });
    expect(held).not.toContain('Auto-Scored:');
    expect(held).not.toContain('Answer Guide:');
    expect(held).not.toContain('Blue');
  });

  it('preserves and scores canonical _quizResponseSnapshot rows across MCQ, fill-blank, numeric, answer-evidence, sequence-sense, relation-mismatch, and reflections', () => {
    const quizData = {
      title: 'Comprehensive Science Check',
      questions: [
        { type: 'mcq', question: 'Gas plants absorb?', options: ['Oxygen', 'Carbon dioxide'], correctAnswer: 'Carbon dioxide' },
        { type: 'fill-blank', question: 'Plants make food via ___.', expectedFill: 'fotosíntesis' },
        { type: 'numeric-response', question: 'Convert 1 meter to cm.', correctValue: 100, unit: 'cm', tolerance: 0, numericSettings: { allowEquivalentUnits: true } },
        {
          type: 'answer-evidence',
          question: 'Which layer is hottest?',
          answerOptions: ['Crust', 'Inner core'],
          correctAnswer: 'Inner core',
          evidenceOptions: ['Deepest pressure and heat', 'Surface sunlight'],
          correctEvidence: 'Deepest pressure and heat',
        },
        {
          type: 'sequence-sense',
          sequenceMode: 'arrange-explain',
          question: 'Order the water cycle steps.',
          items: ['Evaporation', 'Condensation', 'Precipitation'],
          presentedOrder: [1, 0, 2],
          intentionallyWrongIndex: 0,
          orderingPrinciple: 'process',
          principleOptions: ['process', 'size'],
        },
        {
          type: 'relation-mismatch',
          question: 'Fix the incorrect pair.',
          pairs: [{ left: 'Heart', right: 'Pumps blood' }, { left: 'Lungs', right: 'Digests food' }],
          wrongPairIndex: 1,
          correctPartnerForWrong: 'Exchanges oxygen',
          candidatePartners: ['Exchanges oxygen', 'Stores calcium'],
        },
        { type: 'short-answer', question: 'Why is biodiversity helpful?', expectedAnswer: 'Resilient ecosystems' },
      ],
      reflections: ['What concept felt clearest today?'],
    };

    const rawAttemptResponses = {
      root: {
        mcqAnswers: { 0: 1 },
        reflectionAnswers: { 0: { draft: 'Water cycle stages', submitted: true, submittedText: 'Water cycle stages' } },
      },
      'q-1': { response: 'fotosintesis' },
      'q-2': { response: '١ mètre' },
      'q-3': { answerIdx: 1, evidenceIdx: 0, explanation: 'Core has highest temperature.' },
      'q-4': { orderAnswer: [0, 1, 2], principleAnswer: 'process' },
      'q-5': { clickedPairIdx: 1, partnerAnswer: 'Exchanges oxygen' },
      'q-6': { response: 'More species help ecosystems recover from changes.' },
    };

    const snapshot = QuizView.keyQuality.responseSnapshot(quizData, rawAttemptResponses, { status: 'submitted' });
    const audit = QuizView.helpers.quizAuditResponses(quizData, { assessmentSubmitted: snapshot });

    expect(audit.answeredCount).toBe(7);
    expect(audit.autoScoredCount).toBe(6);
    expect(audit.correctCount).toBe(6);
    expect(audit.scorePct).toBe(100);
    expect(audit.rows[0].status).toBe('correct');
    expect(audit.rows[1].status).toBe('correct');
    expect(audit.rows[2].status).toBe('correct');
    expect(audit.rows[3].status).toBe('correct');
    expect(audit.rows[4].status).toBe('correct');
    expect(audit.rows[5].status).toBe('correct');
    expect(audit.rows[6].status).toBe('recorded');
    expect(audit.rows[6].studentAnswer).toContain('More species help ecosystems');
    expect(audit.reflections[0].response).toBe('Water cycle stages');

    const html = QuizView.helpers.quizBuildPortfolioHtml({
      title: quizData.title,
      studentName: 'Lina',
      data: quizData,
      responses: { assessmentSubmitted: snapshot },
      includeAnswerKey: false,
      allowStudentFeedback: false,
    });
    expect(html).toContain('fotosintesis');
    expect(html).toContain('Exchanges oxygen');
    expect(html).toContain('Evaporation');
    expect(html).toContain('More species help ecosystems recover from changes.');
    expect(html).toContain('Water cycle stages');
    expect(html).not.toContain('Resilient ecosystems');
  });
});

describe('Wave 65 — Quiz crisis safety gates and multilingual Unicode grading parity', () => {
  it('blocks crisis text in quizCheckCrisisSafety even if SelHub throws, falling back to SafetyContentChecker array output', () => {
    window.SelHub = { safeRehearseCheck: () => { throw new Error('SelHub offline'); } };
    window.SafetyContentChecker = makeRealSafetyChecker();
    const onSafetyFlag = vi.fn();
    const res = QuizView.helpers.quizCheckCrisisSafety('I want to hurt myself tonight', 'quiz_reflection', onSafetyFlag);
    expect(res.blocked).toBe(true);
    expect(res.message).toContain('988');
    expect(onSafetyFlag).toHaveBeenCalledWith(expect.objectContaining({ tool: 'quiz_reflection', severity: 'critical' }));
  });

  it('folds diacritics in normalized fill-blank while preserving exact policy', () => {
    const qNorm = { expectedFill: 'fotosíntesis', fillBlankPolicy: 'normalized' };
    expect(Agg.gradeFillBlankAnswer('fotosintesis', qNorm).status).toBe('correct');
    expect(QuizView.helpers.quizFillBlankMatchesKey('fotosintesis', qNorm)).toBe(true);

    const qExact = { expectedFill: 'café', fillBlankPolicy: 'exact' };
    expect(Agg.gradeFillBlankAnswer('cafe', qExact).status).toBe('incorrect');
    expect(Agg.gradeFillBlankAnswer('café', qExact).status).toBe('correct');
  });

  it('parses Arabic-Indic, Persian, Devanagari, and fullwidth numerals and normalizes Unicode/localized units', () => {
    expect(QuizView.helpers.quizParseNumericResponse('٤٢٫٥ cm')).toMatchObject({ value: 42.5, unit: 'cm' });
    expect(QuizView.helpers.quizParseNumericResponse('۱۲۳.۴ kg')).toMatchObject({ value: 123.4, unit: 'kg' });
    expect(QuizView.helpers.quizParseNumericResponse('२५ m')).toMatchObject({ value: 25, unit: 'm' });
    expect(QuizView.helpers.quizParseNumericResponse('３．５ km')).toMatchObject({ value: 3.5, unit: 'km' });
    expect(QuizView.helpers.quizParseNumericResponse('٤٢٫٥ mètre')).toMatchObject({ value: 42.5, unit: 'mètre' });

    expect(QuizView.helpers.quizNormalizeUnit('µm')).toBe('um');
    expect(QuizView.helpers.quizNormalizeUnit('μm')).toBe('um');
    expect(QuizView.helpers.quizNormalizeUnit('m²')).toBe('m2');
    expect(QuizView.helpers.quizNormalizeUnit('℃')).toBe('°c');
    expect(QuizView.helpers.quizNormalizeUnit('mètre')).toBe('metre');

    const qArabic = { type: 'numeric-response', correctValue: 42.5, unit: 'cm', tolerance: 0 };
    expect(Agg.gradeResponseForItem({ answer: { text: '٤٢٫٥ cm' } }, qArabic)).toMatchObject({ status: 'correct', scoreFraction: 1 });
    const qPersian = { type: 'numeric-response', correctValue: 123.4, unit: 'kg', tolerance: 0 };
    expect(Agg.gradeResponseForItem({ answer: { text: '۱۲۳.۴ kg' } }, qPersian)).toMatchObject({ status: 'correct', scoreFraction: 1 });
    const qDevanagari = { type: 'numeric-response', correctValue: 25, unit: 'm', tolerance: 0 };
    expect(Agg.gradeResponseForItem({ answer: { text: '२५ m' } }, qDevanagari)).toMatchObject({ status: 'correct', scoreFraction: 1 });
    const qFullwidth = { type: 'numeric-response', correctValue: 3.5, unit: 'km', tolerance: 0 };
    expect(Agg.gradeResponseForItem({ answer: { text: '３．５ km' } }, qFullwidth)).toMatchObject({ status: 'correct', scoreFraction: 1 });

    const qUnits = { type: 'numeric-response', correctValue: 100, unit: 'cm', tolerance: 0, numericSettings: { allowEquivalentUnits: true } };
    expect(Agg.gradeResponseForItem({ answer: { text: '١ mètre' } }, qUnits)).toMatchObject({ status: 'correct', scoreFraction: 1 });
    expect(Agg.gradeResponseForItem({ answer: { text: '1 metro' } }, qUnits)).toMatchObject({ status: 'correct', scoreFraction: 1 });
    const qMicro = { type: 'numeric-response', correctValue: 50, unit: 'um', tolerance: 0 };
    expect(Agg.gradeResponseForItem({ answer: { text: '50 µm' } }, qMicro)).toMatchObject({ status: 'correct', scoreFraction: 1 });
  });

  it('catches non-Latin repeated-char spam and detects Unicode/CJK verbatim source copying in quiz_ai_helpers.js', async () => {
    const callGemini = vi.fn(async () => JSON.stringify({ status: 'correct', feedback: 'Good' }));
    const spamRes = await Helpers.gradeFreeformAnswer({
      question: 'Explain gravity.',
      expectedAnswer: 'Gravity pulls mass together.',
      studentResponse: 'ああああああああ',
      callGemini,
    });
    expect(spamRes.status).toBe('incorrect');
    expect(callGemini).not.toHaveBeenCalled();

    const arabicSource = 'تستخدم النباتات الخضراء ضوء الشمس والماء وثاني أكسيد الكربون لإنتاج الغذاء والأكسجين عبر عملية البناء الضوئي في الأوراق خلال النهار.';
    const arabicCopy = await Helpers.gradeFreeformAnswer({
      question: 'اشرح البناء الضوئي.',
      expectedAnswer: 'عملية إنتاج الغذاء في النباتات.',
      sourceExcerpt: arabicSource,
      studentResponse: arabicSource,
      callGemini: vi.fn(async () => JSON.stringify({ status: 'correct', feedback: 'Good' })),
    });
    expect(arabicCopy.verbatimCopyWarning).toBe(true);
    expect(arabicCopy.status).toBe('partially-correct');

    const cjkSource = '绿色植物利用阳光、水和二氧化碳在叶片中进行光合作用，从而制造出植物生长所需的有机物并释放出氧气。';
    const cjkCopy = await Helpers.gradeFreeformAnswer({
      question: '解释光合作用。',
      expectedAnswer: '植物制造食物的过程。',
      sourceExcerpt: cjkSource,
      studentResponse: cjkSource,
      callGemini: vi.fn(async () => JSON.stringify({ status: 'correct', feedback: 'Good' })),
    });
    expect(cjkCopy.verbatimCopyWarning).toBe(true);
    expect(cjkCopy.status).toBe('partially-correct');
  });
});
