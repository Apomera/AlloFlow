import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const { createRoot } = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ROOT = resolve(process.cwd());

function ensureLoaded(globalCheck, relPath) {
  if (!globalCheck()) {
    const code = readFileSync(resolve(ROOT, relPath), 'utf8');
    new Function(code)();
  }
}

describe('Wave 60 — Submission Inbox Rigor & Override Protection, Assessment Export Security, Config Parity & Assignment Center Guard', () => {
  let host = null;
  let root = null;

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (host && host.parentNode) host.remove();
    root = null;
    host = null;
    try { localStorage.clear(); } catch (_) {}
  });

  it('QuizAIHelpers catches expanded non-effort, caps unquoted verbatim source copy, preserves quoted/multilingual/numeric answers, and clamps contradictory score/status pairs', async () => {
    ensureLoaded(() => window.AlloModules?.QuizAIHelpers, 'quiz_ai_helpers.js');
    const QH = window.AlloModules.QuizAIHelpers;
    const callGemini = vi.fn(async () => JSON.stringify({
      status: 'correct',
      score: 96,
      feedback: 'Accurate summary.',
      nextStep: '',
      criteriaFeedback: [],
    }));

    // 1. Expanded non-effort responses short-circuit with 0 AI calls + rigor flags
    for (const ne of ['none', 'nothing', 'skip', 'whatever', 'aaaaaaa', 'sdfghjkl']) {
      const r1 = await QH.gradeFreeformAnswer({
        question: 'Explain photosynthesis.',
        expectedAnswer: 'Plants convert sunlight into glucose.',
        studentResponse: ne,
        callGemini,
      });
      expect(r1.status, ne).toBe('incorrect');
      expect(r1.nonEffort, ne).toBe(true);
      expect(r1.capsApplied, ne).toContain('non_effort_fast_path');

      const r2 = await QH.gradeFreeformAnswerWithCalibration({
        rubric: 'Explain photosynthesis clearly.',
        studentResponse: ne,
        callGemini,
      });
      expect(r2.score, ne).toBe(0);
      expect(r2.nonEffort, ne).toBe(true);
      expect(r2.capsApplied, ne).toContain('non_effort_fast_path');
    }
    expect(callGemini).not.toHaveBeenCalled();

    // Numeric & non-Latin multilingual answers are NOT blocked as non-effort
    expect(QH.isNonEffortResponse('42')).toBe(false);
    expect(QH.isNonEffortResponse('3/4')).toBe(false);
    expect(QH.isNonEffortResponse('التمثيل الضوئي يحول ضوء الشمس')).toBe(false);

    // 2. Unquoted verbatim source copy caps both freeform and calibrated graders
    const sourceExcerpt = 'Chloroplasts inside plant leaves capture sunlight energy to convert carbon dioxide and water into glucose molecules and oxygen gas during photosynthesis.';
    const freeformCopy = await QH.gradeFreeformAnswer({
      question: 'How do plants make food?',
      expectedAnswer: 'Chloroplasts use sunlight to turn water and carbon dioxide into sugar.',
      studentResponse: sourceExcerpt,
      sourceExcerpt,
      callGemini,
    });
    expect(freeformCopy.status).toBe('partially-correct');
    expect(freeformCopy.verbatimCopyWarning).toBe(true);
    expect(freeformCopy.capsApplied).toContain('verbatim_source_copy_cap');

    const calCopy = await QH.gradeFreeformAnswerWithCalibration({
      rubric: 'Explain how plants make glucose.',
      studentResponse: sourceExcerpt,
      sourceExcerpt,
      callGemini,
    });
    expect(calCopy.score).toBeLessThanOrEqual(55);
    expect(calCopy.status).toBe('partially-correct');
    expect(calCopy.verbatimCopyWarning).toBe(true);
    expect(calCopy.capsApplied).toContain('verbatim_source_copy_cap');

    // Intentional quoted citation + own-words explanation stays uncapped
    const quotedOwnWords = await QH.gradeFreeformAnswerWithCalibration({
      rubric: 'Explain how plants make glucose.',
      studentResponse: 'The reading states "Chloroplasts inside plant leaves capture sunlight energy to convert carbon dioxide and water into glucose molecules", which means solar power drives sugar creation.',
      sourceExcerpt,
      callGemini,
    });
    expect(quotedOwnWords.verbatimCopyWarning).toBeUndefined();
    expect(quotedOwnWords.score).toBe(96);

    // 3. Status/score contradictions are clamped even when calibration anchors are supplied
    const badCalGemini = vi.fn(async () => JSON.stringify({
      status: 'incorrect',
      score: 88,
      feedback: 'Missed core concept.',
      nextStep: 'Review the cycle.',
      criteriaFeedback: [],
    }));
    const clamped = await QH.gradeFreeformAnswerWithCalibration({
      rubric: 'Explain mitosis.',
      studentResponse: 'Cells shrink during cold weather and stop growing.',
      calibrationSamples: [{ studentResponse: 'Mitosis copies DNA.', teacherScore: 90, teacherFeedback: 'Strong.' }],
      callGemini: badCalGemini,
    });
    expect(clamped.score).toBeLessThanOrEqual(45);
    expect(clamped.capsApplied).toContain('status_score_consistency_cap');
  });

  it('Submission Inbox protects manual teacher-edit overrides from AI overwrite, renders rigor/Persona/StoryForge/Socratic badges, and includes Persona reflections in summary/CSV', () => {
    const src = readFileSync(resolve(ROOT, 'view_submission_inbox_source.jsx'), 'utf8');
    expect(src).toContain("existingRowGrades[entry.key].origin === 'teacher-edit'");
    expect(src).toContain('!teacherEditedKeys.has(entry.key)');
    expect(src).toContain('preservedTeacherEdits: teacherEditedKeys.size');
    expect(src).toContain("'data-si-rigor-badge': 'verbatim-copy'");
    expect(src).toContain("'data-si-rigor-badge': 'non-effort'");
    expect(src).toContain("'data-si-persona-flag': 'verbatim-copy'");
    expect(src).toContain("'data-si-persona-flag': 'out-of-range-cite'");
    expect(src).toContain('siPersonaReflectionItems(payload, teacherHistory)');
    expect(src).toContain('siStoryForgeSubmissionItems(payload)');
    expect(src).toContain('siSocraticCheckinItems(payload)');
    expect(src).toContain("'data-si-storyforge-list'");
    expect(src).toContain("'data-si-socratic-list'");
  });

  it('Slides and NotebookLM Assessment-Mode exports seal Brainstorm, Guided Notes, Q&A, Timeline, and Memory Aid leaks', () => {
    const expSrc = readFileSync(resolve(ROOT, 'export_source.jsx'), 'utf8');
    expect(expSrc).toContain('_scrubBrainstormEntry');
    expect(expSrc).toContain('delete clean.facilitationNotes');
    expect(expSrc).toContain('delete copy.answer');
    expect(expSrc).toContain("isAssessmentSlides ? '' : clip(b.studentAnswer, 120)");
    expect(expSrc).toContain("isAssessmentSlides ? '' : clip(p.studentAnswer, 400)");
    expect(expSrc).toContain('if (extra && (!isAssessmentSlides || showSlideAnswerKey))');

    const prevSrc = readFileSync(resolve(ROOT, 'view_export_preview_source.jsx'), 'utf8');
    expect(prevSrc).toContain('const maskTlDates = exportConfig?.assessmentMode === true && !_showKey');
    expect(prevSrc).toContain('Date: ________');
    expect(prevSrc).toContain('const hideMaAssessment = exportConfig?.assessmentMode === true && !_showKey');
    expect(prevSrc).toContain('Recall cues and facts hidden in Assessment Mode.');
  });

  it('Dispatcher, Lesson Map, Sidebar, Math, and Lesson Plan handlers preserve explicit itemTypes, reflection counts up to 5, and Universal Settings', async () => {
    const dispSrc = readFileSync(resolve(ROOT, 'generate_dispatcher_source.jsx'), 'utf8');
    expect(dispSrc).toContain('if (!_hasExplicitItemTypes && _explicitMcqCount !== null)');
    expect(dispSrc).toContain("'quizMcqCount', 'quizReflectionCount', 'glossaryTier2Count', 'glossaryTier3Count'");
    expect(dispSrc).toContain("type === 'applied-challenge' ? appliedChallengeCustomInstructions :");
    expect(dispSrc).toMatch(/const _reflectionCount = _clampQuizCount\(\s*_hasOwnConfig\('quizReflectionCount'\) \? configOverride\.quizReflectionCount : quizReflectionCount,\s*5\s*\)/);

    const lmSrc = readFileSync(resolve(ROOT, 'view_lesson_map_source.jsx'), 'utf8');
    expect(lmSrc).toContain('out.quizMcqCount = Number(out.itemTypes.mcq || 0)');

    // Runtime check: handleGenerateMath forwards dokLevel, targetStandards, useEmojis=false, and selectedReadingSourceId
    ensureLoaded(() => window.AlloModules?.GenerationHelpers?.handleGenerateMath, 'generation_helpers_module.js');
    let mathPromptSeen = '';
    await window.AlloModules.GenerationHelpers.handleGenerateMath('Create 2 ratio word problems', false, 'Problem Set Generator', {
      mathInput: '',
      history: [{ id: 'reading-2', type: 'simplified', data: 'Solar farms generate 450 kilowatts per acre in Arizona.' }],
      inputText: 'Fallback text',
      selectedReadingSourceId: 'reading-2',
      useMathSourceContext: true,
      studentInterests: ['robotics'],
      gradeLevel: '6th Grade',
      dokLevel: 'DOK 3 (Strategic Thinking)',
      targetStandards: [{ code: '6.RP.A.3', text: 'Use ratio reasoning to solve real-world problems.' }],
      useEmojis: false,
      mathMode: 'Problem Set Generator',
      mathSubject: 'Ratios',
      mathQuantity: 2,
      autoAttachManipulatives: false,
      leveledTextLanguage: 'English',
      currentUiLanguage: 'English',
      setIsProcessing: vi.fn(),
      setGenerationStep: vi.fn(),
      setError: vi.fn(),
      setGeneratedContent: vi.fn(),
      setActiveView: vi.fn(),
      setShowMathAnswers: vi.fn(),
      setHistory: vi.fn(),
      addToast: vi.fn(),
      t: (k) => k,
      callGemini: vi.fn(async (p) => { mathPromptSeen = p; return JSON.stringify({ title: 'Ratios', problems: [{ question: 'Q1', answer: '450' }] }); }),
      cleanJson: (s) => s,
      safeJsonParse: (s) => JSON.parse(s),
    });
    expect(mathPromptSeen).toContain('Solar farms generate 450 kilowatts');
    expect(mathPromptSeen).toContain('DOK 3 (Strategic Thinking)');
    expect(mathPromptSeen).toContain('6.RP.A.3');
    expect(mathPromptSeen).toContain('Do NOT include emojis');

    // Runtime check: handleGenerateLessonPlan forwards _planPromptOverrides, Unit Path block, and normalizes successCriteria
    ensureLoaded(() => window.AlloModules?.CmapHandlers?.handleGenerateLessonPlan, 'concept_map_handlers_module.js');
    let lpPromptArgs = null;
    window.AlloModules.UtilsPure = Object.assign({}, window.AlloModules.UtilsPure || {}, {
      consumePendingUnitPathNode: () => ({ index: 2, count: 4, title: 'Energy Unit', label: 'Solar Transfer' }),
      normalizeSuccessCriteria: vi.fn((sc) => [{ id: 'energy', statement: 'I can explain energy transfer.', source: 'quiz' }]),
      getQuizConceptLabels: () => ['energy'],
    });
    const savedHistory = [];
    await window.AlloModules.CmapHandlers.handleGenerateLessonPlan(false, {
      inputText: 'Solar panels convert light into electricity.',
      gradeLevel: '7th Grade',
      dokLevel: 'DOK 3',
      targetStandards: [{ code: 'MS-PS3-5', text: 'Construct arguments about energy transfer.' }],
      selectedReadingSourceId: '__input__',
      activeUnitId: 'unit-1',
      isIndependentMode: false,
      isParentMode: false,
      currentUiLanguage: 'English',
      leveledTextLanguage: 'English',
      lessonCustomAdditions: 'Include partner talk.',
      history: [{ id: 'q1', type: 'quiz', data: { questions: [{ concept: 'energy', question: 'Q?' }] } }],
      setIsProcessing: vi.fn(),
      setGenerationStep: vi.fn(),
      setGeneratedContent: vi.fn(),
      setActiveView: vi.fn(),
      setHistory: (fn) => { const next = typeof fn === 'function' ? fn([]) : fn; savedHistory.push(...next); },
      setError: vi.fn(),
      addToast: vi.fn(),
      t: (k) => k,
      callGemini: vi.fn(async () => JSON.stringify({ essentialQuestion: 'How does energy transfer?', objectives: ['Explain energy'] })),
      cleanJson: (s) => s,
      safeJsonParse: (s) => JSON.parse(s),
      getLessonContext: vi.fn(() => 'Context body'),
      getAssetManifest: vi.fn(() => 'Manifest'),
      buildLessonPlanPrompt: vi.fn((ctx, manifest, lang, custom, overrides) => {
        lpPromptArgs = { ctx, overrides };
        return 'PROMPT';
      }),
      buildStudyGuidePrompt: vi.fn(),
      buildParentGuidePrompt: vi.fn(),
    });
    expect(lpPromptArgs.ctx).toContain('UNIT PATH CONTEXT');
    expect(lpPromptArgs.ctx).toContain('Solar Transfer');
    expect(lpPromptArgs.overrides).toMatchObject({ gradeLevel: '7th Grade', dokLevel: 'DOK 3' });
    expect(lpPromptArgs.overrides.standardsPromptString).toContain('MS-PS3-5');
    expect(savedHistory[0].data.successCriteriaQuizId).toBe('q1');
    expect(savedHistory[0].data.unitPath?.label).toBe('Solar Transfer');
  });

  it('Assignment Center requires 2-step confirmation before revoking and shows Responses stat label', () => {
    window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    ensureLoaded(() => window.AlloModules?.AssignmentCenter?.AssignmentCenterModal, 'view_assignment_center_module.js');
    const { AssignmentCenterModal } = window.AlloModules.AssignmentCenter;

    const onRevoke = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rowList = [{
      viewKey: 'row-1',
      lifecycle: 'active',
      lifecycleLabel: 'Active',
      title: 'Exit Ticket',
      resourceCount: 1,
      hasSharedActivity: true,
      activityType: 'survey',
      activityState: 'ready',
      participantCount: 4,
      pendingCount: 0,
      approvedCount: 4,
      hiddenCount: 0,
      expiresLabel: 'Tomorrow',
      linkLabel: 'Private assignment link',
      canRevoke: true,
      onManage: vi.fn(),
      onCopyLink: vi.fn(),
      onRevoke,
      onRemoveRecord: vi.fn(),
    }];
    act(() => {
      root.render(React.createElement(AssignmentCenterModal, {
        isOpen: true,
        onClose: vi.fn(),
        hostedMutationAvailable: true,
        rowViews: rowList,
        visibleRowViews: rowList,
        activeCount: 1,
        awaitingCount: 0,
        responseCount: 4,
        closedCount: 0,
        filter: 'all',
        onFilterChange: vi.fn(),
        t: () => '',
      }));
    });

    expect(host.textContent).toContain('Responses');
    expect(host.textContent).not.toContain('Anonymous responses');

    // First click on "Revoke now" must NOT call onRevoke immediately
    const revokeBtn = Array.from(host.querySelectorAll('button')).find(b => /Revoke now/i.test(b.textContent));
    expect(revokeBtn).toBeTruthy();
    act(() => { revokeBtn.click(); });
    expect(onRevoke).not.toHaveBeenCalled();

    // Cancel aborts without calling onRevoke
    const confirmBtn1 = host.querySelector('[data-assignment-confirm-revoke="true"]');
    expect(confirmBtn1).toBeTruthy();
    const cancelBtn = Array.from(host.querySelectorAll('button')).find(b => /^Cancel$/i.test(b.textContent.trim()));
    act(() => { cancelBtn.click(); });
    expect(onRevoke).not.toHaveBeenCalled();
    expect(host.querySelector('[data-assignment-confirm-revoke="true"]')).toBeNull();

    // Second flow: Revoke now -> Confirm revoke calls onRevoke once
    const revokeBtn2 = Array.from(host.querySelectorAll('button')).find(b => /Revoke now/i.test(b.textContent));
    act(() => { revokeBtn2.click(); });
    const confirmBtn2 = host.querySelector('[data-assignment-confirm-revoke="true"]');
    act(() => { confirmBtn2.click(); });
    expect(onRevoke).toHaveBeenCalledOnce();
  });
});
