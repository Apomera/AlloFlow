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

let QuizAIHelpers;
let DbqView;
let SocraticRigor;
let TeacherDashboard;
let DbqReviewCard;
let quizAnswerCueIssuesFn;

const mountedRoots = [];

function mountEl(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  mountedRoots.push({ root, container });
  act(() => root.render(element));
  return container;
}

beforeAll(() => {
  window.React = React;
  globalThis.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.__alloT = (k) => k;
  window.AlloIcons = window.AlloIcons || {};
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:test-url';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  // 1. Load QuizAIHelpers
  new Function(readFileSync(resolve(process.cwd(), 'quiz_ai_helpers.js'), 'utf8'))();
  QuizAIHelpers = window.AlloModules.QuizAIHelpers;

  // 2. Load SocraticRigor
  new Function(readFileSync(resolve(process.cwd(), 'socratic_rigor_module.js'), 'utf8'))();
  SocraticRigor = window.AlloModules.SocraticRigor;

  // 3. Load DbqView
  new Function(readFileSync(resolve(process.cwd(), 'view_dbq_module.js'), 'utf8'))();
  DbqView = window.AlloModules.DbqView;

  // 4. Load TeacherDashboard & DbqReviewCard
  new Function(readFileSync(resolve(process.cwd(), 'teacher_module.js'), 'utf8'))();
  TeacherDashboard = window.AlloModules.TeacherDashboard;
  DbqReviewCard = window.AlloModules.DbqReviewCard;

  // 5. Load compiled view_quiz_module.js and grab real QuizView.keyQuality.answerCueIssues
  new Function(readFileSync(resolve(process.cwd(), 'view_quiz_module.js'), 'utf8'))();
  const QuizView = window.AlloModules.QuizView;
  if (!QuizView || !QuizView.keyQuality || typeof QuizView.keyQuality.answerCueIssues !== 'function') {
    throw new Error('QuizView.keyQuality.answerCueIssues not exported on view_quiz_module.js');
  }
  quizAnswerCueIssuesFn = (q) => QuizView.keyQuality.answerCueIssues([q]).map(item => item.code);
});

afterEach(async () => {
  vi.restoreAllMocks();
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    await act(async () => root.unmount());
    container.remove();
  }
});

describe('Quiz Haladyna anti-giveaway audit & misconception expansion', () => {
  it('flags duplicate-distractor, hedge-key-cue, stem-key-echo, and tighter 1.75x option-length-outlier', () => {
    const dupIssues = quizAnswerCueIssuesFn({
      question: 'Which gas do plants absorb during photosynthesis?',
      options: ['Carbon dioxide', 'Oxygen', 'oxygen', 'Nitrogen'],
      correctAnswer: 'Carbon dioxide'
    });
    expect(dupIssues).toContain('duplicate-distractor');

    const hedgeIssues = quizAnswerCueIssuesFn({
      question: 'How does insulation affect heat transfer in a house?',
      options: [
        'It usually reduces thermal loss during cold seasons',
        'It creates electric current inside walls',
        'It dissolves solid bricks over time',
        'It reverses magnetic polarity'
      ],
      correctAnswer: 'It usually reduces thermal loss during cold seasons'
    });
    expect(hedgeIssues).toContain('hedge-key-cue');

    const echoIssues = quizAnswerCueIssuesFn({
      question: 'Why did cellular respiration accelerate during vigorous mountain climbing?',
      options: [
        'Cellular respiration accelerated because muscles demanded extra ATP',
        'Skin pigments darkened under cloud cover',
        'Bones softened in cool evening air',
        'Nails grew rapidly overnight'
      ],
      correctAnswer: 'Cellular respiration accelerated because muscles demanded extra ATP'
    });
    expect(echoIssues).toContain('stem-key-echo');

    // 1.85x length ratio (> 1.75x threshold, < old 2.2x threshold)
    const lengthIssues = quizAnswerCueIssuesFn({
      question: 'What causes ocean tides on Earth?',
      options: [
        'Gravitational pull from the Moon and Sun acting on ocean water',
        'Strong coastal winds pushing waves',
        'Underwater volcanoes heating reefs',
        'Large ships moving near harbors'
      ],
      correctAnswer: 'Gravitational pull from the Moon and Sun acting on ocean water'
    });
    expect(lengthIssues).toContain('option-length-outlier');
  });

  it('enables misconception-targeted distractors across all 5 quiz modes in generate_dispatcher_source.jsx', () => {
    const src = readFileSync(resolve(process.cwd(), 'generate_dispatcher_source.jsx'), 'utf8');
    expect(src).toMatch(/\['pre-check',\s*'formative',\s*'exit-ticket',\s*'summative',\s*'review'\]\.includes\(_quizMode\)/);
  });
});

describe('QuizAIHelpers Pass-0 filler guard, UDL 0% conventions & coaching nextStep', () => {
  it('catches non-effort filler with 0 LLM calls without blocking short valid or non-Latin ELL answers', async () => {
    const callGemini = vi.fn().mockResolvedValue('{"status":"correct","feedback":"Great thinking!","nextStep":"Try a two-step problem next."}');

    for (const filler of ['idk', "I don't know", 'asdfasdf', '???']) {
      const res = await QuizAIHelpers.gradeFreeformAnswer({
        question: 'Explain evaporation.',
        expectedAnswer: 'Liquid water turns into water vapor when heated.',
        studentResponse: filler,
        callGemini
      });
      expect(res.status).toBe('incorrect');
      expect(res.canRevise).toBe(true);
      expect(res.nextStep.length).toBeGreaterThan(5);
    }
    expect(callGemini).not.toHaveBeenCalled();

    // Short valid answer & non-Latin ELL answer must reach callGemini
    const shortRes = await QuizAIHelpers.gradeFreeformAnswer({
      question: 'What is 2 + 2?',
      expectedAnswer: '4',
      studentResponse: '4',
      callGemini
    });
    expect(shortRes.status).toBe('correct');
    expect(shortRes.nextStep).toBe('Try a two-step problem next.');

    const ellRes = await QuizAIHelpers.gradeFreeformAnswer({
      question: 'How do plants make food?',
      expectedAnswer: 'Photosynthesis',
      studentResponse: '光合作用',
      callGemini
    });
    expect(ellRes.status).toBe('correct');
    expect(callGemini).toHaveBeenCalledTimes(2);
    const promptUsed = String(callGemini.mock.calls[0][0]);
    expect(promptUsed).toMatch(/UDL CONVENTIONS (?:RULE|POLICY)/i);
    expect(promptUsed).toMatch(/0%\s+(?:weight or )?penalty/i);
  });
});

describe('DBQ quote verification, UDL 0% conventions, revision delta & CSP portfolio', () => {
  const DOCS = [
    { id: 'A', title: 'Mill Worker Letter', excerpt: 'We worked twelve hours each day beside the spinning looms while dust filled the air.' },
    { id: 'B', title: 'Factory Inspector Report', excerpt: 'Ventilation in the upper floors remains poor and children under twelve operate heavy machinery.' }
  ];
  const RUBRIC = [
    { criteria: 'Thesis', '1': 'Unclear', '2': 'Basic', '3': 'Clear', '4': 'Nuanced' },
    { criteria: 'Evidence', '1': 'None', '2': '1 doc', '3': '2 docs', '4': 'Synthesized' }
  ];

  it('deterministically verifies verbatim and ellipsis-shortened quotes and flags unmatched quotes', () => {
    const essay = 'According to Document A, workers said "We worked twelve hours each day" and later wrote "beside the spinning looms ... dust filled the air." Document B mentions "totally invented quote that is not there."';
    const audit = DbqView.helpers.dbqVerifyEssayQuotes(essay, DOCS);
    expect(audit.citedDocIds).toEqual(['A', 'B']);
    expect(audit.matchedQuotes.length).toBe(2);
    expect(audit.matchedQuotes[0].docId).toBe('A');
    expect(audit.unverifiedQuotes).toEqual(['totally invented quote that is not there.']);
  });

  it('builds a CSP-hardened, XSS-escaped DBQ portfolio HTML both offline and with AI feedback + override', () => {
    const html = DbqView.helpers.dbqBuildPortfolioHtml({
      studentName: '<script>alert("xss")</script>Ada',
      title: 'Industrial Reform DBQ',
      synthesisPrompt: 'Evaluate working conditions.',
      essayText: 'Document A states "We worked twelve hours each day". <img src=x onerror=alert(1)>',
      docs: DOCS,
      rubric: RUBRIC,
      selfScores: { Thesis: '3', Evidence: '4' },
      aiFeedback: { overallScore: 4, revisionCount: 1, revisionDelta: 1, rubricScores: { Thesis: 4, Evidence: 4 }, nextSteps: 'Add counterargument.' },
      teacherOverride: { grade: '4/4 Mastery', note: '<b>Strong sourcing</b>' }
    });
    expect(html).toContain("Content-Security-Policy");
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;alert');
    expect(html).toContain('Revised &times;1 (+1 level)');
    expect(html).toContain('4/4 Mastery');
    expect(html).toContain('0% penalty for spelling, grammar, or mechanics');
  });

  it('renders verified quotes pill, offline portfolio download, UDL prompt, and revision delta in mounted DbqView', async () => {
    const promptsSeen = [];
    let callCount = 0;
    const callGemini = vi.fn(async (prompt) => {
      promptsSeen.push(prompt);
      callCount += 1;
      return JSON.stringify({
        overallScore: callCount === 1 ? 2 : 3,
        rubricScores: { Thesis: callCount === 1 ? 2 : 3, Evidence: 3 },
        strengths: ['Used Document A directly'],
        improvements: ['Connect Document B too'],
        thesisFeedback: 'Clear claim.',
        evidenceFeedback: 'Accurate quote.',
        evidenceChecks: [{ doc: 'A', status: 'accurate', note: 'Verbatim match.' }],
        missingDocs: callCount === 1 ? ['B'] : [],
        nextSteps: 'Add Document B.'
      });
    });

    const store = { current: { 'dbq-r1': { _dbqTab: 'essay', _essayText: 'According to Document A, "We worked twelve hours each day" shows tough conditions.' } } };
    function Harness({ gemini }) {
      const [, tick] = React.useState(0);
      return React.createElement(DbqView, {
        generatedContent: { id: 'dbq-r1', data: { title: 'Factory Conditions', synthesisPrompt: 'How did factory work affect families?', documents: DOCS, rubric: RUBRIC, corroborationClaims: [] } },
        studentResponses: store.current,
        handleStudentInput: (resId, key, value) => {
          store.current = { ...store.current, [resId]: { ...(store.current[resId] || {}), [key]: value } };
          tick(n => n + 1);
        },
        callGemini: gemini,
        cleanJson: s => s,
        addToast: () => {},
        handleScoreUpdate: () => {},
        gradeLevel: '8th Grade',
        t: () => undefined,
        isTeacherMode: false
      });
    }

    const container = mountEl(React.createElement(Harness, { gemini: callGemini }));
    expect(container.querySelector('[data-dbq-verified-quotes]')?.textContent).toContain('1 verbatim quote(s) verified');
    expect(container.querySelector('[data-dbq-download-portfolio]')?.disabled).toBe(false);

    // First AI scoring pass
    const getFbBtn = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('Get AI Feedback'));
    await act(async () => { getFbBtn.click(); });
    expect(promptsSeen[0]).toContain('UDL CONVENTIONS POLICY');
    expect(promptsSeen[0]).toContain('<<<STUDENT_ESSAY_BOUNDARY_v7Qz9p>>>');
    expect(container.querySelector('[data-dbq-revision-delta]')).toBeNull();

    // Revise essay and re-score -> should compute revisionCount=1 & revisionDelta=+1
    const textarea = container.querySelector('textarea');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(textarea, 'According to Document A, "We worked twelve hours each day", and Document B confirms "children under twelve operate heavy machinery".');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { getFbBtn.click(); });
    const revBadge = container.querySelector('[data-dbq-revision-delta]');
    expect(revBadge).not.toBeNull();
    expect(revBadge.textContent).toContain('Revised ×1');
    expect(revBadge.textContent).toContain('+1 level');
  });
});

describe('Socratic Wave 2 bulk export & Teacher Dashboard DBQ Review + Insights + CSV', () => {
  const DBQ_ITEM = {
    id: 'dbq-1',
    type: 'dbq',
    title: 'Industrial Reform DBQ',
    timestamp: Date.now(),
    data: {
      title: 'Industrial Reform DBQ',
      synthesisPrompt: 'Evaluate factory working conditions.',
      documents: [
        { id: 'A', title: 'Mill Letter', excerpt: 'We worked twelve hours each day beside the looms.' },
        { id: 'B', title: 'Inspector Note', excerpt: 'Ventilation in the upper floors remains poor.' }
      ],
      rubric: [{ criteria: 'Thesis', '1': '1', '2': '2', '3': '3', '4': '4' }]
    }
  };
  const SOCRATIC_ITEM = {
    id: 'soc-1',
    type: 'socratic-checkin',
    title: 'Socratic Check-In: Photosynthesis',
    timestamp: Date.now(),
    config: {
      kind: 'teach-back',
      topic: 'Photosynthesis',
      explanation: 'In [¶1] chlorophyll absorbs sunlight to turn water and CO2 into glucose.',
      score: 92,
      proficiencyBand: 'Proficient',
      evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1] }
    }
  };
  const STUDENT = {
    id: 'stu-1',
    studentNickname: 'Clever Lynx',
    timestamp: '2026-12-02T12:00:00.000Z',
    history: [DBQ_ITEM, SOCRATIC_ITEM],
    responses: {
      'dbq-1': {
        _essayText: 'According to Document A, "We worked twelve hours each day" while Document B notes poor air.',
        _selfScores: { Thesis: '3' },
        _aiFeedback: {
          overallScore: 4,
          revisionCount: 1,
          revisionDelta: 1,
          rubricScores: { Thesis: 4 },
          evidenceChecks: [{ doc: 'A', status: 'accurate', note: 'Matches excerpt.' }],
          thesisFeedback: 'Strong thesis.',
          nextSteps: 'Add counterargument.'
        }
      }
    },
    socraticChatHistory: { messageCount: 6, messages: [{ role: 'user', text: 'PRIVATE_SCRATCHPAD_SECRET' }] }
  };

  it('builds CSP-hardened classroom Socratic study sheets packet without leaking scratchpad chat', () => {
    const html = SocraticRigor.buildClassroomStudySheetsHtml([
      {
        studentName: 'Clever <script>x</script> Lynx',
        topic: 'Photosynthesis',
        kind: 'teach-back',
        explanation: 'Chlorophyll captures sunlight in [¶1].',
        score: 92,
        proficiencyBand: 'Proficient',
        teacherOverride: { score: '95/100', note: 'Great evidence!' }
      },
      {
        studentName: 'Quiet Owl',
        topic: 'Cells',
        kind: 'offline-study-note',
        explanation: 'Mitochondria release energy for the cell.'
      }
    ], { classLabel: 'Period 2 Socratic Sheets' });
    expect(html).toContain("Content-Security-Policy");
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('sheet-break');
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('Teacher Grade: 95/100');
    expect(html).toContain('Offline Study Note');
    expect(html).not.toContain('PRIVATE_SCRATCHPAD_SECRET');
  });

  it('renders DbqReviewCard with verified quotes, revision delta, override save, and portfolio export', () => {
    const onSaveOverride = vi.fn();
    const container = mountEl(React.createElement(DbqReviewCard, {
      item: DBQ_ITEM,
      studentName: STUDENT.studentNickname,
      studentId: STUDENT.id,
      studentResponses: STUDENT.responses,
      teacherOverride: null,
      onSaveOverride,
      addToast: () => {}
    }));
    const card = container.querySelector('[data-testid="teacher-dbq-review"]');
    expect(card).not.toBeNull();
    expect(card.textContent).toContain('Docs Cited: 2/2');
    expect(card.textContent).toContain('1 verified quote');
    expect(card.textContent).toContain('AI Score: 4/4');
    expect(card.textContent).toContain('Revised ×1 (+1 level)');
    expect(card.textContent).toContain('AI 4/4 · Self 3/4');

    // Open override form and submit
    act(() => { container.querySelector('[data-testid="teacher-dbq-override-toggle"]').click(); });
    const scoreInput = container.querySelector('input[aria-label="Teacher DBQ grade override"]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(scoreInput, '4/4 Exemplary');
      scoreInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const form = container.querySelector('[data-testid="teacher-dbq-override-form"]');
    act(() => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(onSaveOverride).toHaveBeenCalledWith('stu-1', 'dbq-1', { score: '4/4 Exemplary', note: '' });
  });

  it('renders Socratic roster badge, bulk export Socratic sheets button, Class DBQ Insights, and DBQ CSV columns in TeacherDashboard', () => {
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });

    const container = mountEl(React.createElement(TeacherDashboard, {
      onClose: () => {},
      dashboardData: [STUDENT],
      setDashboardData: () => {},
      addToast: () => {},
      setSelectedStudentId: () => {},
      selectedStudentId: null,
      setDashboardView: () => {},
      dashboardView: 'list',
      generateResourceHTML: () => '',
      onOpenBehaviorLens: () => {},
      callGemini: async () => ''
    }));

    // Roster Socratic badge & Bulk Socratic export button
    const socraticBadge = container.querySelector('[data-testid="teacher-roster-socratic-badge"]');
    expect(socraticBadge).not.toBeNull();
    expect(socraticBadge.textContent).toContain('92/100');

    const bulkSocraticBtn = container.querySelector('[data-testid="teacher-bulk-export-socratic-sheets"]');
    expect(bulkSocraticBtn).not.toBeNull();
    expect(bulkSocraticBtn.disabled).toBe(false);
    act(() => { bulkSocraticBtn.click(); });
    expect(blobs.some(b => b.includes('Class Socratic Study Sheets') && !b.includes('PRIVATE_SCRATCHPAD_SECRET'))).toBe(true);

    // Export CSV -> DBQ columns present & populated
    const csvBtn = container.querySelector('[data-help-key="dashboard_export_csv_btn"]');
    act(() => { csvBtn.click(); });
    const csv = blobs.find(b => b.includes('DBQ Essay Avg'));
    expect(csv).toBeTruthy();
    const [headerLine, rowLine] = csv.split(/\r?\n/);
    const headers = headerLine.split(',').map(h => h.replace(/^"|"$/g, '').trim());
    const cells = (rowLine.match(/"[^"]*"|[^,]+/g) || []).map(c => c.replace(/^"|"$/g, ''));
    expect(cells[headers.indexOf('DBQ Essay Avg')]).toBe('4.0/4');
    expect(cells[headers.indexOf('DBQ Docs Cited')]).toBe('2/2');

    // Insights tab -> Class DBQ Insights card rendered
    const insightsTab = container.querySelector('#teacher-dashboard-tab-insights');
    act(() => { insightsTab.click(); });
    const dbqInsights = container.querySelector('[data-testid="teacher-class-dbq-insights"]');
    expect(dbqInsights).not.toBeNull();
    expect(dbqInsights.textContent).toContain('4.0/4');
    expect(dbqInsights.textContent).toContain('1 quotes');
    expect(dbqInsights.textContent).toContain('Accurate Checks');
  });
});
