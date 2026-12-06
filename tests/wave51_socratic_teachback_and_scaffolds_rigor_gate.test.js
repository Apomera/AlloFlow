// Wave 51 regression gate:
// 1. Socratic Teach-Back rigor parity (Pass-0 non-effort, fail-closed missing criteria &
//    broken JSON, out-of-range [¶99] citation cap, unquoted verbatim source-copy cap,
//    0 XP below Proficient, revision XP gated at >= 72, UI callouts).
// 2. Writing Scaffolds Mastery Grading & Rubric Auto-Grader parity (no 40% floor,
//    breakdown-to-rawScore consistency lock, scores[]-to-totalScore reconciliation,
//    gradeLevel/standards/sourceText injection, unquoted verbatim copy cap, opt-in
//    conventions weight selector, and Zero-AI manual rubric editing on blank scaffolds).
// 3. Expanded 36-item Teacher Calibration Benchmark dataset contract.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';

const WETLANDS_SOURCE = 'Wetlands act like natural sponges that absorb excess stormwater during spring floods and filter agricultural nitrates before runoff enters drinking aquifers, protecting coastal fish nurseries from toxic algal blooms.\n\nRestoring tidal marshes also stores coastal carbon and buffers storm surge.';
const DummyIcon = (props) => React.createElement('span', { 'aria-hidden': 'true', className: props?.className || '' });

let SocraticRigor;
let PhaseKHelpers;
let PhaseNHelpers;
let SocraticChat;
let SentenceFramesView;
let DraftFeedbackInterface;
let createHostHandlers;
const mounts = [];

function mountComp(Comp, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(Comp, props)); });
  mounts.push({ root, host });
  return { host, root };
}

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloIcons = new Proxy({}, { get: () => DummyIcon, has: () => true });
  window.AlloLanguageContext = React.createContext({ t: () => '' });
  window.AlloModules = window.AlloModules || {};
  delete window.__studentInteractionModuleLoaded;

  loadAlloModule('socratic_rigor_module.js');
  loadAlloModule('phase_k_helpers_module.js');
  loadAlloModule('phase_n_misc_helpers_module.js');
  loadAlloModule('view_socratic_chat_module.js');
  loadAlloModule('view_sentence_frames_module.js');
  loadAlloModule('student_interaction_module.js');
  loadAlloModule('host_handlers_module.js');

  SocraticRigor = window.AlloModules.SocraticRigor;
  PhaseKHelpers = window.AlloModules.PhaseKHelpers;
  PhaseNHelpers = window.AlloModules.PhaseNHelpers;
  SocraticChat = window.AlloModules.SocraticChat.SocraticChat;
  SentenceFramesView = window.AlloModules.SentenceFramesView;
  DraftFeedbackInterface = window.AlloModules.DraftFeedbackInterface;
  createHostHandlers = window.AlloModules.HostHandlers;
});

afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  delete window.__alloAiUsable;
  delete window.callGemini;
});

describe('Wave 51 Component A1: Socratic Teach-Back deterministic rigor & runtime gates', () => {
  it('catches non-effort inputs, validates [¶N] bounds, detects unquoted verbatim copies, and enforces 0 XP below Proficient', () => {
    for (const bad of ['', '   ', 'idk', "I don't know", 'asdfasdf', 'no idea', '???']) {
      expect(SocraticRigor.isNonEffortTeachBack(bad), JSON.stringify(bad)).toBe(true);
    }
    expect(SocraticRigor.isNonEffortTeachBack('Wetlands slow floodwater and filter nitrates.')).toBe(false);
    expect(SocraticRigor.isNonEffortTeachBack('湿地能吸收洪水并过滤硝酸盐。')).toBe(false);

    // Out-of-range [¶99] citation is rejected (NOT credited as grounded!)
    const badCite = SocraticRigor.normalizeTeachBackResult({
      criteria: { accuracy: { score: 2 }, evidence: { score: 4 }, clarity: { score: 2 } },
    }, {
      explanationText: 'In [¶99], wizards cast bright spells with crystal wands.',
      sourceText: WETLANDS_SOURCE,
    });
    expect(badCite.evidenceCheck.outOfRangeParagraphs).toEqual([99]);
    expect(badCite.evidenceCheck.citedParagraphs).toEqual([]);
    expect(badCite.evidenceCheck.hasGroundedEvidence).toBe(false);
    expect(badCite.criteria.evidence.score).toBe(1);
    expect(badCite.capsApplied).toContain('out_of_range_citation_cap');
    expect(badCite.xpEarned).toBe(0);

    // Missing criteria fail closed to 0 (not 2) and 0 XP
    const emptyRes = SocraticRigor.normalizeTeachBackResult({}, {
      explanationText: 'Plants grow.',
      sourceText: WETLANDS_SOURCE,
    });
    expect(emptyRes.score).toBe(0);
    expect(emptyRes.proficiencyBand).toBe('Beginning');
    expect(emptyRes.xpEarned).toBe(0);

    // Unquoted verbatim copy capped at <= 68 (Developing, 0 XP)
    const copied = 'Wetlands act like natural sponges that absorb excess stormwater during spring floods and filter agricultural nitrates before runoff enters drinking aquifers, protecting coastal fish nurseries from toxic algal blooms.';
    const copyRes = SocraticRigor.normalizeTeachBackResult({
      criteria: { accuracy: { score: 4 }, evidence: { score: 4 }, clarity: { score: 4 } },
    }, {
      explanationText: copied,
      sourceText: WETLANDS_SOURCE,
    });
    expect(copyRes.verbatimCopyWarning).toBe(true);
    expect(copyRes.criteria.clarity.score).toBe(1);
    expect(copyRes.score).toBeLessThanOrEqual(68);
    expect(copyRes.xpEarned).toBe(0);
    expect(copyRes.capsApplied).toContain('verbatim_source_copy_cap');

    // Grounded own words + quoted phrase -> full Exemplary + 25 XP
    const good = 'In [¶1], marshes help towns because they act like "natural sponges" that slow spring floods and filter nitrates before water enters aquifers and fish habitats.';
    const goodRes = SocraticRigor.normalizeTeachBackResult({
      criteria: { accuracy: { score: 4 }, evidence: { score: 4 }, clarity: { score: 4 } },
    }, {
      explanationText: good,
      sourceText: WETLANDS_SOURCE,
    });
    expect(goodRes.verbatimCopyWarning).toBe(false);
    expect(goodRes.score).toBe(100);
    expect(goodRes.proficiencyBand).toBe('Exemplary');
    expect(goodRes.xpEarned).toBe(25);

    const prompt = SocraticRigor.buildTeachBackGradingPrompt({
      gradeLevel: '8th Grade',
      sourceTopic: 'Wetlands',
      sourceText: WETLANDS_SOURCE,
      explanationText: good,
    });
    expect(prompt).toContain('SEPARATE SCORE FROM TONE');
    expect(prompt).toContain('0% weight');
  });

  it('PhaseKHelpers Teach-Back blocks non-effort (0 LLM calls), fails closed on broken JSON, and gates XP at Proficient (>=72)', async () => {
    window.__alloAiUsable = () => true;
    const callGemini = vi.fn();
    const handleScoreUpdate = vi.fn();
    const baseDeps = {
      gradeLevel: '8th Grade',
      sourceTopic: 'Wetlands',
      targetStandards: ['NGSS MS-LS2-5'],
      history: [{ id: 'a1', type: 'analysis', data: { originalText: WETLANDS_SOURCE } }],
      socraticMessages: [],
      setHistory: vi.fn(),
      handleScoreUpdate,
      addToast: vi.fn(),
      playSound: vi.fn(),
      warnLog: vi.fn(),
      callGemini,
      cleanJson: (s) => s,
    };

    // 1. Pass-0 non-effort -> 0 LLM calls, 0 XP
    const nonEff = await PhaseKHelpers.handleSocraticTeachBackCheck("I don't know", baseDeps);
    expect(nonEff.error).toBeTruthy();
    expect(nonEff.nonEffort).toBe(true);
    expect(callGemini).not.toHaveBeenCalled();
    expect(handleScoreUpdate).not.toHaveBeenCalled();

    // 2. Broken / malformed AI JSON -> retryable error, NOT 46/100 + 15 XP!
    callGemini.mockResolvedValueOnce('not valid json');
    const broken = await PhaseKHelpers.handleSocraticTeachBackCheck('Wetlands help stop floods during rain.', baseDeps);
    expect(broken.error).toContain('valid mastery check score');
    expect(handleScoreUpdate).not.toHaveBeenCalled();

    // 3. Low first score (Developing 56) -> 0 XP
    callGemini.mockResolvedValueOnce(JSON.stringify({
      criteria: { accuracy: { score: 2 }, evidence: { score: 2 }, clarity: { score: 3 } },
      feedback: 'Good start.',
      nextStep: 'Cite ¶1.',
    }));
    const devRes = await PhaseKHelpers.handleSocraticTeachBackCheck('Wetlands hold extra water.', baseDeps);
    expect(devRes.score).toBe(55);
    expect(devRes.xpEarned).toBe(0);
    expect(handleScoreUpdate).not.toHaveBeenCalled();

    // 4. Revision improving 55 -> 65 (still < 72) -> still 0 XP
    callGemini.mockResolvedValueOnce(JSON.stringify({
      criteria: { accuracy: { score: 3 }, evidence: { score: 2 }, clarity: { score: 3 } },
      feedback: 'Getting closer.',
      nextStep: 'Add a specific ¶1 detail.',
    }));
    await PhaseKHelpers.handleSocraticTeachBackCheck('Wetlands absorb water when it floods.', baseDeps, {
      itemId: devRes.itemId,
      priorScore: 55,
      revisionCount: 1,
    });
    expect(handleScoreUpdate).not.toHaveBeenCalled();

    // 5. Revision reaching Proficient (80 >= 72) -> awards +10 revision growth XP!
    callGemini.mockResolvedValueOnce(JSON.stringify({
      criteria: { accuracy: { score: 3 }, evidence: { score: 3 }, clarity: { score: 4 } },
      feedback: 'Strong grounded explanation!',
      nextStep: '',
    }));
    await PhaseKHelpers.handleSocraticTeachBackCheck('In [¶1], wetlands absorb spring floodwater and filter farm nitrates.', baseDeps, {
      itemId: devRes.itemId,
      priorScore: 65,
      revisionCount: 2,
    });
    expect(handleScoreUpdate).toHaveBeenCalledWith(10, 'Socratic Teach-Back Revision Growth', `${devRes.itemId}-rev-2`);
  });

  it('SocraticChat UI renders originality, out-of-range citation, and revise-for-XP callouts on capped Teach-Back results', async () => {
    window.__alloAiUsable = () => true;
    window.callGemini = vi.fn();
    const handleSocraticTeachBackCheck = vi.fn(async () => ({
      itemId: 'tb-warn',
      topic: 'Wetlands',
      explanation: 'Copied text [¶99]',
      score: 52,
      proficiencyBand: 'Developing',
      criteria: { accuracy: { score: 3 }, evidence: { score: 1 }, clarity: { score: 1 } },
      evidenceCheck: { hasGroundedEvidence: false, citedParagraphs: [], outOfRangeParagraphs: [99] },
      verbatimCopyWarning: true,
      feedback: 'Put this in your own words.',
      nextStep: 'Cite ¶1 and explain it yourself.',
      canRevise: true,
      revisionCount: 0,
    }));

    const { host } = mountComp(SocraticChat, {
      handleSetShowSocraticChatToFalse: vi.fn(),
      handleSocraticSubmit: vi.fn(),
      handleSocraticTeachBackCheck,
      handleSaveOfflineSocraticTakeaway: vi.fn(),
      handleToggleIsSocraticExpanded: vi.fn(),
      handleToggleSocraticAutoRead: vi.fn(),
      handleToggleSocraticAutoSend: vi.fn(),
      isSocraticDictating: false,
      isSocraticDragging: false,
      isSocraticExpanded: false,
      isSocraticThinking: false,
      recognitionRef: { current: null },
      renderFormattedText: (x) => x,
      setIsSocraticDictating: vi.fn(),
      setIsSocraticDragging: vi.fn(),
      setSocraticInput: vi.fn(),
      socraticAutoRead: false,
      socraticAutoSend: false,
      socraticChatRef: React.createRef(),
      socraticDragOffset: React.createRef(),
      socraticInput: '',
      socraticLivePos: React.createRef(),
      socraticMessages: [{ role: 'model', text: 'Ready!', isWelcome: true }],
      socraticPosition: { x: null, y: null },
      socraticScrollRef: React.createRef(),
      socraticSourceText: WETLANDS_SOURCE,
      socraticTopic: 'Wetlands',
      t: () => '',
    });

    const openBtn = [...host.querySelectorAll('button')].find(b => /Explain It Back/i.test(b.textContent || ''));
    act(() => openBtn.click());
    const ta = host.querySelector('[data-socratic-teachback-input]');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, 'Wetlands act like sponges [¶99].');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const checkBtn = host.querySelector('[data-socratic-teachback-submit]');
    await act(async () => { checkBtn.click(); });

    expect(host.querySelector('[data-socratic-verbatim-warning="true"]')).toBeTruthy();
    expect(host.querySelector('[data-socratic-out-of-range-citation="true"]').textContent).toContain('[¶99]');
    expect(host.querySelector('[data-socratic-revise-for-xp="true"]')).toBeTruthy();
  });
});

describe('Wave 51 Component A2: Writing Scaffolds Mastery, Auto-Grader & Zero-AI Blank Rubric', () => {
  it('handleMasteryGrading blocks non-effort, removes 40% floor, locks breakdown vs rawScore, caps verbatim copies, and injects grade/standards/source/conventions', async () => {
    window.__alloAiUsable = () => true;
    let capturedPrompt = '';
    const callGemini = vi.fn(async (prompt) => {
      if (prompt.includes('RELEVANCE_GATE')) return JSON.stringify({ isRelevant: true });
      capturedPrompt = prompt;
      return JSON.stringify({
        rawScore: 90,
        breakdown: [
          { criterion: 'Claim', score: 1, max: 5, reason: 'Vague.' },
          { criterion: 'Evidence', score: 0, max: 5, reason: 'None.' },
          { criterion: 'Reasoning', score: 1, max: 5, reason: 'Weak.' },
        ],
        feedback: { strength: 'Stayed on topic.', improvement: 'Cite specific evidence.' },
      });
    });

    const deps = {
      gradeLevel: '9th Grade',
      standardsInput: 'CCSS W.9-10.1; NGSS HS-LS2-7',
      history: [{ id: 'a1', type: 'analysis', data: { originalText: WETLANDS_SOURCE } }],
      generatedContent: { id: 'sf-1', type: 'sentence-frames', data: { conventionsPolicy: 'strict_35' } },
      callGemini,
      cleanJson: (s) => s,
      validateDraftQuality: () => ({ isValid: true }),
      RELEVANCE_GATE_PROMPT: 'RELEVANCE_GATE',
    };

    // 1. Pass-0 non-effort -> throws before calling Gemini
    await expect(PhaseNHelpers.handleMasteryGrading('idk', 'Rubric', 'Wetlands', 1, deps)).rejects.toThrow(/own words/i);
    expect(callGemini).not.toHaveBeenCalled();

    // 2. Breakdown inflation (2/15 = 13%) caps rawScore=90 -> 18, and NO 40% floor!
    const inflated = await PhaseNHelpers.handleMasteryGrading(
      'Wetlands are cool and helpful places for nature and people everywhere.',
      'Claim (5), Evidence (5), Reasoning (5)',
      'Wetlands',
      { draftCount: 1, previousDraft: '' },
      deps
    );
    expect(capturedPrompt).toContain('9th Grade');
    expect(capturedPrompt).toContain('CCSS W.9-10.1');
    expect(capturedPrompt).toContain('SEPARATE SCORE FROM TONE');
    expect(capturedPrompt).toContain('STRICT GRAMMAR & MECHANICS — 35% WEIGHT');
    expect(capturedPrompt).toContain('natural sponges');
    expect(inflated.status).toBe('revision');
    expect(inflated.rawScore).toBe(18);
    expect(inflated.score).toBe(18); // Artificial 40% floor is GONE!
    expect(inflated.capsApplied).toContain('breakdown_consistency_cap');

    // 3. Unquoted verbatim copy capped at 65 (revision, verbatimCopyWarning = true)
    const copied = 'Wetlands act like natural sponges that absorb excess stormwater during spring floods and filter agricultural nitrates before runoff enters drinking aquifers, protecting coastal fish nurseries from toxic algal blooms.';
    const lockedCopy = PhaseNHelpers.masteryLockScoreAndBreakdown(
      { rawScore: 95, breakdown: [{ criterion: 'Ideas', score: 5, max: 5 }] },
      { draftText: copied, sourceText: WETLANDS_SOURCE }
    );
    expect(lockedCopy.status).toBe('revision');
    expect(lockedCopy.rawScore).toBe(65);
    expect(lockedCopy.gradingDetails.verbatimCopyWarning).toBe(true);
    expect(lockedCopy.capsApplied).toContain('verbatim_source_copy_cap');
  });

  it('handleAutoGrade blocks non-effort, injects standards/source/conventions, reconciles hallucinated totalScore, and flags verbatim copies', async () => {
    let capturedPrompt = '';
    const setGradingResult = vi.fn();
    const callGemini = vi.fn(async (prompt) => {
      capturedPrompt = prompt;
      return JSON.stringify({
        scores: [
          { criteria: 'Claim', score: '2/5', comment: 'Needs precision.' },
          { criteria: 'Evidence', score: '1/5', comment: 'Copied without quoting.' },
          { criteria: 'Reasoning', score: '2/5', comment: 'Add explanation.' },
        ],
        totalScore: '14/15',
        feedback: { glow: 'Relevant topic.', grow: 'Use your own words.' },
      });
    });

    const makeScope = (studentWorkInput) => ({
      studentWorkInput,
      generatedContent: { id: 'sf-2', type: 'sentence-frames', data: { rubric: 'Claim 5, Evidence 5, Reasoning 5', conventionsPolicy: 'balanced_15' } },
      gradeLevel: '10th Grade',
      sourceTopic: 'Wetlands',
      standardsInput: 'CCSS RH.9-10.1',
      history: [{ id: 'a1', type: 'analysis', data: { originalText: WETLANDS_SOURCE } }],
      validateDraftQuality: () => ({ isValid: true }),
      setIsGrading: vi.fn(),
      setGenerationStep: vi.fn(),
      setGradingResult,
      setError: vi.fn(),
      addToast: vi.fn(),
      warnLog: vi.fn(),
      t: (k) => k,
      cleanJson: (s) => s,
      callGemini,
    });

    // 1. Non-effort short-circuits with 0 LLM calls
    await createHostHandlers(makeScope('asdfasdf')).handleAutoGrade();
    expect(callGemini).not.toHaveBeenCalled();

    // 2. Reconciles hallucinated totalScore 14/15 -> 5/15 and flags verbatim copy
    const copied = 'Wetlands act like natural sponges that absorb excess stormwater during spring floods and filter agricultural nitrates before runoff enters drinking aquifers, protecting coastal fish nurseries from toxic algal blooms.';
    await createHostHandlers(makeScope(copied)).handleAutoGrade();
    expect(callGemini).toHaveBeenCalledTimes(1);
    expect(capturedPrompt).toContain('CCSS RH.9-10.1');
    expect(capturedPrompt).toContain('SEPARATE SCORE FROM TONE');
    expect(capturedPrompt).toContain('BALANCED — 15% WEIGHT');
    expect(capturedPrompt).toContain('natural sponges');
    expect(setGradingResult).toHaveBeenLastCalledWith(expect.objectContaining({
      totalScore: '5/15',
      totalReconciled: true,
      verbatimCopyWarning: true,
    }));
  });

  it('SentenceFramesView enables Zero-AI blank rubric editing, teacher conventions selector, and originality notices (plus DraftFeedbackInterface)', () => {
    window.__alloAiUsable = () => false;
    const handleScaffoldTextChange = vi.fn();
    const { host } = mountComp(SentenceFramesView, {
      t: () => '',
      generatedContent: { id: 'sf-blank', type: 'sentence-frames', data: { mode: 'list', frameType: 'Sentence Starters', items: [], wordBank: [], rubric: '' } },
      isTeacherMode: true,
      isParentMode: false,
      isEditingScaffolds: true,
      gradingSession: { isOpen: false },
      studentResponses: {},
      setGradingSession: vi.fn(), setStudentWorkInput: vi.fn(),
      handleResetScaffolds: vi.fn(), launchGradingSession: vi.fn(), handleToggleIsEditingScaffolds: vi.fn(),
      submitGradingSession: vi.fn(), handleScaffoldChange: vi.fn(), handleStudentInput: vi.fn(),
      handleScaffoldTextChange, handleGenerateRubric: vi.fn(), handleToggleRubricZoom: vi.fn(),
      handleAutoGrade: vi.fn(), handleSetGradingResultToNull: vi.fn(),
      getRows: () => 4, renderFormattedText: (s) => s, copyToClipboard: vi.fn(),
      DraftFeedbackInterface: () => null,
      ErrorBoundary: ({ children }) => children,
    });

    // Zero-AI blank rubric editor renders even when rubric === '' and AI is off!
    const rubricEditor = host.querySelector('[data-scaffolds-rubric-editor="true"]');
    expect(rubricEditor).toBeTruthy();
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(rubricEditor, 'Claim (5 pts), Evidence (5 pts)');
      rubricEditor.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('rubric', 'Claim (5 pts), Evidence (5 pts)');

    // Teacher conventions weight selector renders with min-h-11 and persists via handleScaffoldTextChange
    const convSel = host.querySelector('[data-scaffolds-conventions-select="true"]');
    expect(convSel).toBeTruthy();
    expect(convSel.className).toContain('min-h-11');
    expect(convSel.value).toBe('coaching_0');
    act(() => {
      convSel.value = 'strict_35';
      convSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('conventionsPolicy', 'strict_35');

    // DraftFeedbackInterface displays originality warning on revision drafts
    const { host: dfHost } = mountComp(DraftFeedbackInterface, {
      status: 'revision',
      gradingDetails: { rawScore: 65, verbatimCopyWarning: true, breakdown: [], feedback: {} },
      draftText: 'Revised draft',
      previousDraft: 'Copied draft',
      setDraftText: vi.fn(),
      onSubmit: vi.fn(),
      onCancel: vi.fn(),
      draftCount: 1,
    });
    expect(dfHost.querySelector('[data-draft-verbatim-copy-warning="true"]')).toBeTruthy();
  });

  it('maintains the expanded 36-item calibration benchmark fixture', () => {
    const sample = JSON.parse(readFileSync('tests/fixtures/grading_calibration_sample.json', 'utf8'));
    expect(sample.items.length).toBeGreaterThanOrEqual(36);
    expect(sample.items.filter(x => x.surface === 'socratic_teachback').length).toBe(3);
    expect(sample.items.filter(x => x.surface === 'scaffolds_mastery').length).toBe(2);
    expect(sample.items.filter(x => x.surface === 'scaffolds_autograde').length).toBe(1);
  });
});
