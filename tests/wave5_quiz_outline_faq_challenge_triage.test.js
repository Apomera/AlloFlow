import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let QuizView;
let OutlineView;
let FaqView;
let AppliedChallengeView;
let TeacherDashboard;
let QuizReviewCard;
let OutlineReviewCard;
let AppliedChallengeReviewCard;
let TeacherInternals;

const mountedRoots = [];

function mountEl(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  mountedRoots.push({ root, container });
  act(() => root.render(element));
  return container;
}

function captureDownloads() {
  const blobs = [];
  const downloads = [];
  const RealBlob = window.Blob;
  vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
    blobs.push({ content: Array.isArray(parts) ? parts.join('') : String(parts), type: opts?.type || '' });
    return new RealBlob(parts, opts);
  });
  const realCreate = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag) => {
    const el = realCreate(tag);
    if (String(tag).toLowerCase() === 'a') {
      Object.defineProperty(el, 'click', {
        value: () => downloads.push({ download: el.getAttribute('download'), href: el.getAttribute('href') }),
        writable: true,
      });
    }
    return el;
  });
  return { blobs, downloads };
}

beforeAll(() => {
  window.React = React;
  globalThis.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.__alloT = (k) => k;
  window.AlloIcons = window.AlloIcons || {};
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:wave5-test';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  const loadMod = (relPath) => {
    // eslint-disable-next-line no-new-func
    new Function(readFileSync(resolve(process.cwd(), relPath), 'utf8'))();
  };

  loadMod('view_quiz_module.js');
  QuizView = window.AlloModules.QuizView;

  loadMod('view_outline_module.js');
  OutlineView = window.AlloModules.OutlineView;

  loadMod('view_faq_module.js');
  FaqView = window.AlloModules.FaqView;

  loadMod('applied_challenge_module.js');
  AppliedChallengeView = window.AlloModules.AppliedChallengeView;

  loadMod('teacher_module.js');
  TeacherDashboard = window.AlloModules.TeacherDashboard;
  QuizReviewCard = window.AlloModules.QuizReviewCard;
  OutlineReviewCard = window.AlloModules.OutlineReviewCard;
  AppliedChallengeReviewCard = window.AlloModules.AppliedChallengeReviewCard;
  TeacherInternals = window.AlloModules.TeacherAdventureWritingInternals;
});

afterEach(async () => {
  vi.restoreAllMocks();
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    await act(async () => root.unmount());
    container.remove();
  }
});

describe('Wave 5A: Quiz Spoiler-Free Portfolio HTML', () => {
  it.each([true, false])('shows fractional scores and the correct saved reflection with the quiz editor loaded=%s', loaded => {
    const previous = window.AlloModules.QuizLiveAggregators;
    try {
      new Function(readFileSync(resolve(process.cwd(), 'quiz_live_aggregators.js'), 'utf8'))();
      if (!loaded) delete window.AlloModules.QuizView;
      const item = { type: 'quiz', id: 'numbers', title: 'Even numbers', data: {
        scoringPolicy: { partialCredit: true },
        questions: [{ type: 'multi-select', question: 'Even?', options: ['2', '4', '5'], correctIndices: [0, 1], correctAnswers: ['2', '4'] }],
        reflections: [null, { text: 'What helped?' }]
      } };
      const studentResponses = { numbers: { assessmentSubmitted: {
        items: [{ number: 1, answered: true, answer: { selectedIndices: [0] } }],
        reflections: [{ response: 'Removed question' }, { response: 'Pairs <and> groups' }]
      } } };
      const card = mountEl(React.createElement(QuizReviewCard, { item, studentResponses, studentId: 'u1', studentName: 'Otter' }));
      expect(card.textContent).toContain('Auto-Scored: 0.5/1 (50%)');
      expect(card.textContent).toContain('Pairs <and> groups');
      const { blobs } = captureDownloads();
      act(() => card.querySelector('[data-testid="teacher-quiz-export-portfolio"]').click());
      const html = blobs[0].content;
      expect(html).toContain('0.5/1 (50%)');
      expect(html).toContain('Partial Credit');
      expect(html).toContain('What helped?');
      expect(html).toContain('Pairs &lt;and&gt; groups');
      expect(html).not.toContain('Removed question');
    } finally {
      window.AlloModules.QuizView = QuizView;
      if (previous) window.AlloModules.QuizLiveAggregators = previous;
      else delete window.AlloModules.QuizLiveAggregators;
    }
  });

  const QUIZ_DATA = {
    title: 'Ecosystem Energy Quiz',
    questions: [
      {
        type: 'mcq',
        question: 'Which organism converts sunlight into glucose?',
        options: ['Mushroom', 'Oak tree', 'Hawk'],
        correctAnswer: 'Oak tree',
        explanation: 'SECRET_EXPLANATION_PRODUCERS make glucose via photosynthesis.',
      },
      {
        type: 'short-answer',
        question: 'Explain why decomposers matter in a forest.',
        expectedAnswer: 'SECRET_EXPECTED_RECYCLE_NUTRIENTS',
      },
    ],
  };

  it('audits quiz responses and strictly withholds answer keys in unsubmitted student exports', () => {
    const responses = {
      assessmentSubmitted: {
        items: [
          { questionIndex: 0, answered: true, answer: { optionIndex: 1, optionText: 'Oak tree' } },
          { questionIndex: 1, answered: true, answer: { text: 'They recycle dead leaves <script>xss()</script> into soil.' } },
        ],
      },
    };
    const audit = QuizView.helpers.quizAuditResponses(QUIZ_DATA, responses);
    expect(audit.answeredCount).toBe(2);
    expect(audit.correctCount).toBe(1);
    expect(audit.scorePct).toBe(100);

    const spoilerFree = QuizView.helpers.quizBuildPortfolioHtml({
      title: QUIZ_DATA.title,
      studentName: '<img src=x>Maya',
      data: QUIZ_DATA,
      responses,
      includeAnswerKey: false,
      allowStudentFeedback: false,
    });
    expect(spoilerFree).toContain('Content-Security-Policy');
    expect(spoilerFree).toContain("default-src 'none'");
    expect(spoilerFree).not.toContain('<script>xss()');
    expect(spoilerFree).not.toContain('<img src=x>');
    expect(spoilerFree).not.toContain('SECRET_EXPLANATION_PRODUCERS');
    expect(spoilerFree).not.toContain('SECRET_EXPECTED_RECYCLE_NUTRIENTS');
    expect(spoilerFree).toContain('0% spelling/mechanics penalty');

    const teacherHtml = QuizView.helpers.quizBuildPortfolioHtml({
      title: QUIZ_DATA.title,
      studentName: 'Maya',
      data: QUIZ_DATA,
      responses,
      includeAnswerKey: true,
      teacherOverride: { score: '95%', note: 'Great synthesis.' },
    });
    expect(teacherHtml).toContain('SECRET_EXPLANATION_PRODUCERS');
    expect(teacherHtml).toContain('SECRET_EXPECTED_RECYCLE_NUTRIENTS');
    expect(teacherHtml).toContain('95%');
  });
});

describe('Wave 5B: Outline, FAQ & Applied Challenge CSP HTML Study Exports', () => {
  it('audits Concept Outlines, builds CSP HTML, and downloads from mounted OutlineView', () => {
    const data = {
      main: 'Water Cycle',
      structureType: 'Concept Map',
      branches: [
        { title: 'Evaporation', items: ['Sun heats liquid water', 'Water vapor rises'], connectsTo: [1] },
        { title: 'Condensation', items: ['Vapor cools into droplets'] },
      ],
    };
    const audit = OutlineView.helpers.outlineAuditStructure(data);
    expect(audit.branchCount).toBe(2);
    expect(audit.itemCount).toBe(3);
    expect(audit.crossLinkCount).toBe(1);

    const html = OutlineView.helpers.outlineBuildStudyHtml({
      title: 'Water Cycle <script>bad()</script>',
      studentName: 'Leo',
      data,
    });
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script>bad()');
    expect(html).toContain('Evaporation');
    expect(html).toContain('Water vapor rises');

    const container = mountEl(
      React.createElement(OutlineView, {
        generatedContent: { id: 'out-1', type: 'outline', title: 'Water Cycle', data },
        isTeacherMode: false,
        t: (k) => k,
        addToast: vi.fn(),
        renderOutlineContent: () => React.createElement('div', null, 'Outline body'),
      })
    );
    const btn = container.querySelector('[data-outline-download-study="true"]');
    expect(btn).toBeTruthy();
    const { blobs, downloads } = captureDownloads();
    act(() => btn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(downloads.length).toBe(1);
    expect(blobs[0].content).toContain("default-src 'none'");
  });

  it('builds spoiler-free Self-Check FAQ study HTML and downloads from mounted FaqView', () => {
    const items = [
      { question: 'What causes seasons?', answer: 'SECRET_AXIAL_TILT_ANSWER', evidence: 'Paragraph 2' },
      { question: 'What is an equinox?', answer: 'VISIBLE_EQUAL_DAY_NIGHT' },
    ];
    const selfCheckHtml = FaqView.helpers.faqBuildStudyHtml({
      title: 'Earth & Seasons FAQ',
      items,
      studyMarks: { 0: 'review', 1: 'got-it' },
      tryDrafts: { 0: 'Maybe Earth tilts <script>x()</script>' },
      studyMode: true,
      includeAnswers: false,
    });
    expect(selfCheckHtml).toContain("default-src 'none'");
    expect(selfCheckHtml).not.toContain('<script>x()');
    expect(selfCheckHtml).not.toContain('SECRET_AXIAL_TILT_ANSWER');
    expect(selfCheckHtml).toContain('VISIBLE_EQUAL_DAY_NIGHT');
    expect(selfCheckHtml).toContain('Spoiler-Free Self-Check');

    const fullHtml = FaqView.helpers.faqBuildStudyHtml({
      title: 'Earth & Seasons FAQ',
      items,
      studyMode: false,
      includeAnswers: true,
    });
    expect(fullHtml).toContain('SECRET_AXIAL_TILT_ANSWER');
    expect(fullHtml).toContain('Paragraph 2');

    const container = mountEl(
      React.createElement(FaqView, {
        generatedContent: { id: 'faq-1', type: 'faq', title: 'Earth & Seasons FAQ', data: items },
        isTeacherMode: false,
        t: (k) => k,
        splitTextToSentences: (s) => [String(s || '')],
      })
    );
    const btn = container.querySelector('[data-faq-download-study="true"]');
    expect(btn).toBeTruthy();
    const { blobs, downloads } = captureDownloads();
    act(() => btn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(downloads.length).toBe(1);
    expect(blobs[0].content).toContain("default-src 'none'");
  });

  it('audits Applied Challenge work, exports CSP HTML portfolio, and renders download button', () => {
    const acData = {
      title: 'School Rain Garden Design',
      brief: { deliverable: 'Propose a flood-reducing garden plan.' },
      workspace: {
        workingQuestion: 'How can native plants reduce runoff?',
        response: 'Deep-rooted sedges absorb storm water <script>xss()</script> before it reaches the parking lot.',
        revision: 'Added slope measurements after checking drainage.',
        transferReflection: 'This same runoff strategy helps neighborhood sidewalks.',
      },
      evidenceLedger: [{ id: 'e1', claim: 'Deep roots slow runoff', evidence: 'Lab soil test showed 2x absorption.' }],
      validationCycles: [{ id: 'v1', source: 'self', plan: { testQuestion: 'Does mulch hold water?' } }],
    };
    const audit = AppliedChallengeView.helpers.auditAppliedChallengeWork(acData);
    expect(audit.hasResponse).toBe(true);
    expect(audit.evidenceLedgerCount).toBe(1);
    expect(audit.validationChecksCount).toBe(1);

    const html = AppliedChallengeView.helpers.buildAppliedChallengePortfolioHtml(acData, {
      preset: 'response',
      studentName: 'Sam',
      teacherOverride: { score: 'Exemplary', note: 'Thorough runoff evidence.' },
    });
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script>xss()');
    expect(html).toContain('Exemplary');

    const container = mountEl(
      React.createElement(AppliedChallengeView, {
        generatedContent: { id: 'ac-1', type: 'applied-challenge', title: acData.title, data: acData },
        isTeacherMode: false,
        t: (k) => k,
        addToast: vi.fn(),
        onUpdateResource: vi.fn(),
      })
    );
    const btn = container.querySelector('[data-applied-download-html="true"]');
    expect(btn).toBeTruthy();
    const { blobs, downloads } = captureDownloads();
    act(() => btn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(downloads.length).toBe(1);
    expect(blobs[0].content).toContain("default-src 'none'");
  });
});

describe('Wave 5C: Teacher Dashboard Review Cards, Cross-Tool Support Triage & CSV Flags', () => {
  const STUDENT_NEEDS_SUPPORT = {
    id: 'stu-support',
    studentNickname: 'Steady Heron',
    timestamp: '2026-12-03T01:00:00.000Z',
    history: [
      {
        id: 'q-1',
        type: 'quiz',
        title: 'Cells Check-In',
        data: {
          questions: [
            { type: 'mcq', question: 'Powerhouse of the cell?', options: ['Nucleus', 'Mitochondria'], correctAnswer: 'Mitochondria' },
            { type: 'mcq', question: 'Stores DNA?', options: ['Nucleus', 'Vacuole'], correctAnswer: 'Nucleus' },
          ],
        },
      },
      {
        id: 'out-1',
        type: 'outline',
        title: 'Cell Organelles Map',
        data: {
          main: 'Cell Organelles',
          structureType: 'Concept Map',
          branches: [{ title: 'Energy', items: ['Mitochondria', 'Chloroplast'] }],
        },
      },
      {
        id: 'ac-1',
        type: 'applied-challenge',
        title: 'Microscope Lab Investigation',
        data: {
          title: 'Microscope Lab Investigation',
          workspace: {
            workingQuestion: 'How do plant and animal cells differ?',
            response: 'Plant cells have rigid cell walls and chloroplasts.',
          },
          evidenceLedger: [{ id: 'e1', claim: 'Cell wall present', evidence: 'Observed boxy outline at 400x.' }],
        },
      },
      {
        id: 'math-1',
        type: 'math',
        title: 'Ratios Practice',
        data: { problems: [{ id: 'p1', question: 'Solve 2x = 10', answer: '5' }] },
      },
      {
        id: 'sf-1',
        type: 'sentence-frames',
        title: 'Lab Claim Frames',
        data: { mode: 'list', items: [{ text: 'First ___' }, { text: 'Second ___' }, { text: 'Third ___' }] },
      },
    ],
    responses: {
      'q-1': { 0: 0, 1: 0 }, // 1/2 = 50% (<70% -> flagged!)
      'math-1': { p1: '4' },
      'sf-1': { 0: 'Only one answered', 1: '', 2: '' }, // 1/3 = 33% (<50% -> flagged!)
    },
    mathCheckResults: {
      'math-1': { p1: { checked: true, verdict: 'incorrect', score: 40 } }, // <70% -> flagged!
    },
  };

  it('shows an old unlinked grade separately on a retake and keeps it on the legacy file', () => {
    const key = 'allo_teacher_adv_overrides_v1';
    const original = localStorage.getItem(key);
    const quiz = STUDENT_NEEDS_SUPPORT.history[0];
    const student = { ...STUDENT_NEEDS_SUPPORT, studentFileId: 'grade-history-1', history: [quiz] };
    const grade = ['sf:grade-history-1:q-1', { score: 0, note: 'Earlier private rationale' }];
    try {
      localStorage.setItem(key, JSON.stringify([grade]));
      const mount = responses => mountEl(React.createElement(TeacherDashboard, {
        dashboardData: [{ ...student, responses }], selectedStudentId: student.id,
        dashboardView: 'detail', onClose: vi.fn(), addToast: vi.fn(),
      }));
      const old = mount(student.responses);
      expect(old.querySelector('[data-testid="teacher-quiz-override-banner"]').textContent).toContain('Earlier private rationale');
      const current = mount({ 'q-1': { assessmentSubmitted: {
        attemptId: 'new', status: 'submitted', items: [{ number: 1 }, { number: 2 }],
      } } });
      expect(current.querySelector('[data-testid="teacher-quiz-override-banner"]')).toBeNull();
      expect(current.querySelector('[data-testid="teacher-quiz-unlinked-grade"]').textContent).toContain('0 Earlier private rationale');
      const { blobs } = captureDownloads();
      for (const action of ['quiz-export-portfolio', 'student-export-full-portfolio']) {
        act(() => current.querySelector('[data-testid="teacher-' + action + '"]').click());
        expect(blobs.at(-1).content).not.toContain('Earlier private rationale');
      }
      expect(JSON.parse(localStorage.getItem(key))).toEqual([grade]);
    } finally {
      if (original == null) localStorage.removeItem(key);
      else localStorage.setItem(key, original);
    }
  });

  it('keeps teacher grades with each saved quiz attempt across navigation, reimport, exports and clearing', () => {
    const key = 'allo_teacher_adv_overrides_v1';
    const original = localStorage.getItem(key);
    const previous = window.AlloModules.QuizLiveAggregators;
    localStorage.removeItem(key);
    try {
      new Function(readFileSync('quiz_live_aggregators.js', 'utf8'))();
      const quiz = STUDENT_NEEDS_SUPPORT.history[0];
      const upload = (attemptId, id, chosen) => ({
        id, studentNickname: 'Green Fox', studentFileId: 'file-green-fox', history: [quiz],
        timestamp: STUDENT_NEEDS_SUPPORT.timestamp,
        responses: { [quiz.id]: { assessmentSubmitted: {
          status: 'submitted', attemptId, startedAt: chosen ? 200 : 100,
          items: quiz.data.questions.map((q, i) => ({
            number: i + 1, type: q.type, answered: true,
            answer: { optionIdx: i ? 0 : chosen, optionText: q.options[i ? 0 : chosen] },
          })),
        } } },
      });
      const roster = [upload('first', 'row-1', 0), upload('second', 'row-2', 1), upload('first', 'row-3', 0)];
      let setView;
      function Classroom() {
        const [selectedStudentId, setSelectedStudentId] = React.useState(roster[0].id);
        const [dashboardView, setDashboardView] = React.useState('detail');
        setView = setDashboardView;
        return React.createElement(TeacherDashboard, {
          onClose: vi.fn(), dashboardData: roster, setDashboardData: vi.fn(), addToast: vi.fn(),
          selectedStudentId, setSelectedStudentId, dashboardView, setDashboardView,
        });
      }
      const el = mountEl(React.createElement(Classroom));
      const { blobs } = captureDownloads();
      const find = id => el.querySelector('[data-testid="teacher-' + id + '"]');
      const click = id => act(() => find(id).click());
      const banner = () => find('quiz-override-banner')?.textContent ?? '';
      const grade = (score, note) => {
        click('quiz-override-toggle');
        const form = find('quiz-override-form');
        act(() => {
          [...form.querySelectorAll('input')].forEach((input, i) => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, i ? note : score);
            input.dispatchEvent(new Event('input', { bubbles: true }));
          });
        });
        act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
      };
      grade('Grade-A', 'First work only');
      expect(banner()).toContain('First work only');
      click('detail-next-student');
      expect.soft(banner()).toBe('');
      click('student-export-full-portfolio');
      expect.soft(blobs.at(-1).content.includes('First work only')).toBe(false);
      grade('Grade-B', 'Revised work only');
      click('quiz-export-portfolio');
      expect(blobs.at(-1).content).toContain('Grade-B');
      click('detail-next-student');
      expect.soft(banner()).toContain('First work only');
      act(() => setView('list'));
      act(() => el.querySelector('[data-help-key="dashboard_export_csv_btn"]').click());
      expect.soft(blobs.at(-1).content.match(/Grade-[AB]/g)).toEqual(['Grade-A', 'Grade-B', 'Grade-A']);
      click('bulk-export-master-portfolios');
      expect.soft(blobs.at(-1).content.match(/Grade-[AB]/g)).toEqual(['Grade-A', 'Grade-B', 'Grade-A']);
      act(() => setView('detail'));
      click('detail-prev-student');
      click('quiz-override-toggle');
      act(() => find('quiz-override-form').querySelector('[data-help-key="review_card_clear_override"]').click());
      expect(banner()).toBe('');
      click('detail-prev-student');
      expect(banner()).toContain('First work only');
    } finally {
      if (previous) window.AlloModules.QuizLiveAggregators = previous;
      else delete window.AlloModules.QuizLiveAggregators;
      if (original == null) localStorage.removeItem(key);
      else localStorage.setItem(key, original);
    }
  });

  it('renders QuizReviewCard, OutlineReviewCard, and AppliedChallengeReviewCard in Student Detail with overrides and exports', () => {
    const container = mountEl(
      React.createElement(TeacherDashboard, {
        onClose: vi.fn(),
        dashboardData: [STUDENT_NEEDS_SUPPORT],
        setDashboardData: vi.fn(),
        addToast: vi.fn(),
        setSelectedStudentId: vi.fn(),
        selectedStudentId: 'stu-support',
        setDashboardView: vi.fn(),
        dashboardView: 'detail',
        generateResourceHTML: () => '',
        onOpenBehaviorLens: vi.fn(),
        callGemini: async () => '',
      })
    );

    expect(container.querySelector('[data-testid="teacher-quiz-review"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="teacher-outline-review"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="teacher-applied-challenge-review"]')).toBeTruthy();
    expect(container.textContent).toContain('Auto-Scored: 1/2 (50%)');

    const { blobs, downloads } = captureDownloads();
    ['teacher-quiz-export-portfolio', 'teacher-outline-export-portfolio', 'teacher-applied-challenge-export-portfolio'].forEach((tid) => {
      const btn = container.querySelector(`[data-testid="${tid}"]`);
      expect(btn).toBeTruthy();
      act(() => btn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    });
    expect(downloads.length).toBe(3);
    blobs.forEach((b) => expect(b.content).toContain("default-src 'none'"));

    const onSave = vi.fn();
    [
      { Comp: QuizReviewCard, item: STUDENT_NEEDS_SUPPORT.history[0], prefix: 'quiz', extra: { studentResponses: STUDENT_NEEDS_SUPPORT.responses } },
      { Comp: OutlineReviewCard, item: STUDENT_NEEDS_SUPPORT.history[1], prefix: 'outline', extra: {} },
      { Comp: AppliedChallengeReviewCard, item: STUDENT_NEEDS_SUPPORT.history[2], prefix: 'applied-challenge', extra: {} },
    ].forEach(({ Comp, item, prefix, extra }) => {
      const cardHost = mountEl(
        React.createElement(Comp, {
          item,
          studentName: STUDENT_NEEDS_SUPPORT.studentNickname,
          studentId: STUDENT_NEEDS_SUPPORT.id,
          teacherOverride: { score: '88%', note: 'Reviewed in conference' },
          onSaveOverride: onSave,
          addToast: vi.fn(),
          ...extra,
        })
      );
      expect(cardHost.querySelector(`[data-testid="teacher-${prefix}-override-banner"]`)?.textContent).toContain('88%');
      act(() => cardHost.querySelector(`[data-testid="teacher-${prefix}-override-toggle"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })));
      act(() => cardHost.querySelector(`[data-testid="teacher-${prefix}-override-form"]`).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    });
    expect(onSave).toHaveBeenCalledTimes(3);
  });

  it('surfaces learners in Cross-Tool Support Triage strip, jumps to Detail on click, and exports Cross-Tool Support Flags CSV column', () => {
    const triage = TeacherInternals.buildSupportTriage([STUDENT_NEEDS_SUPPORT]);
    expect(triage.flagged.length).toBe(1);
    expect(triage.flagged[0].reasons).toEqual(expect.arrayContaining(['Quiz 50%', 'Math 40%', 'Scaffolds 33%']));

    const setSelectedStudentId = vi.fn();
    const setDashboardView = vi.fn();
    const container = mountEl(
      React.createElement(TeacherDashboard, {
        onClose: vi.fn(),
        dashboardData: [STUDENT_NEEDS_SUPPORT],
        setDashboardData: vi.fn(),
        addToast: vi.fn(),
        setSelectedStudentId,
        selectedStudentId: null,
        setDashboardView,
        dashboardView: 'list',
        generateResourceHTML: () => '',
        onOpenBehaviorLens: vi.fn(),
        callGemini: async () => '',
      })
    );

    const triageStrip = container.querySelector('[data-testid="teacher-cross-tool-triage"]');
    expect(triageStrip).toBeTruthy();
    const jumpBtn = container.querySelector('[data-testid="triage-student-stu-support"]');
    expect(jumpBtn).toBeTruthy();
    act(() => jumpBtn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(setSelectedStudentId).toHaveBeenCalledWith('stu-support');
    expect(setDashboardView).toHaveBeenCalledWith('detail');

    const csvBtn = container.querySelector('[data-help-key="dashboard_export_csv_btn"]');
    const { blobs } = captureDownloads();
    act(() => csvBtn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    const csv = blobs[blobs.length - 1].content;
    const [headerLine, dataLine] = csv.split(/\r?\n/);
    const parseRow = (line) => (line.match(/"(?:[^"]|"")*"|[^,]+/g) || []).map((c) => c.replace(/^"|"$/g, '').replace(/""/g, '"'));
    const headers = parseRow(headerLine);
    const cells = parseRow(dataLine);
    expect(headers).toContain('Cross-Tool Support Flags');
    expect(cells[headers.indexOf('Cross-Tool Support Flags')]).toContain('Quiz 50%');
    expect(cells[headers.indexOf('Cross-Tool Support Flags')]).toContain('Math 40%');
    expect(cells[headers.indexOf('Cross-Tool Support Flags')]).toContain('Scaffolds 33%');
  });
});
