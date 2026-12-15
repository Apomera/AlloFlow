import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const MODULES_DIR = path.resolve(ROOT, 'desktop/web-app/node_modules');
const React = require(path.resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { act } = React;

const MIRROR_DIRS = presentCopies([
  ROOT,
  path.join(ROOT, 'desktop', 'web-app', 'public'),
  path.join(ROOT, 'desktop', 'web-app', 'build'),
  path.join(ROOT, 'desktop', 'app-build'),
]);
const DELIVERABLES = [
  'utils_pure_module.js',
  'quickstart_module.js',
  'view_quiz_module.js',
  'generate_dispatcher_module.js',
  'host_handlers_module.js',
];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function makeLongTranscript(wordCount, anchorSentence) {
  const filler = 'In this section the speakers analyze training runs, evaluation harnesses, governance committees, and engineering milestones across AI research teams. ';
  const chunks = ['OPENING_MARKER: Welcome to this deep technical transcript.\n\n'];
  let words = 8;
  const half = Math.floor(wordCount / 2);
  while (words < half) {
    chunks.push(filler + '\n\n');
    words += 20;
  }
  chunks.push(anchorSentence + '\n\n');
  words += anchorSentence.split(/\s+/).length;
  while (words < wordCount) {
    chunks.push(filler + '\n\n');
    words += 20;
  }
  chunks.push('CLOSING_MARKER: Thank you for listening to the complete briefing.');
  return chunks.join('');
}

const uiStrings = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui_strings.js'), 'utf8'));

let UtilsPure;
let QuickStartWizard;
let QuizView;
let Dispatcher;
let createHostHandlers;

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t: makeUiTranslator() });
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = new Proxy({}, {
    get: (_t, prop) => (props) => React.createElement('span', { 'data-icon': String(prop), ...(props || {}) }),
  });
  if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
  if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
  loadAlloModule('utils_pure_module.js');
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('generation_matrix_module.js');
  loadAlloModule('view_quiz_module.js');
  loadAlloModule('quickstart_module.js');
  if (!window.AlloModules.GenDispatcher) {
    (0, eval)(fs.readFileSync(path.join(ROOT, 'generate_dispatcher_module.js'), 'utf8'));
  }
  if (!window.AlloModules.HostHandlers) {
    (0, eval)(fs.readFileSync(path.join(ROOT, 'host_handlers_module.js'), 'utf8'));
  }
  UtilsPure = window.AlloModules.UtilsPure;
  QuickStartWizard = window.AlloModules.QuickStartWizard;
  QuizView = window.AlloModules.QuizView;
  Dispatcher = window.AlloModules.GenDispatcher;
  createHostHandlers = window.AlloModules.createHostHandlers;
});

let root;
let host;
afterEach(() => {
  if (root) {
    try { act(() => { root.unmount(); }); } catch (_) {}
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  delete window._isCanvasEnv;
  delete window.apiKey;
  delete window.ALLOFLOW_MANAGED_AI_POLICY;
  delete window.__alloStudentAiDisabled;
  delete window.__alloAiSecretsLocked;
  delete window.__alloQrStudentMode;
  try { localStorage.removeItem('alloflow_ai_config'); } catch (_) {}
  vi.restoreAllMocks();
});

function makeUiTranslator() {
  return (key) => {
    const parts = String(key || '').split('.');
    let cur = uiStrings;
    for (const p of parts) {
      if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p];
      else return key;
    }
    return typeof cur === 'string' ? cur : key;
  };
}

function makeDispatcherDeps(sourceText, callGemini, overrides = {}) {
  const noop = () => {};
  return new Proxy({
    gradeLevel: '9th Grade',
    history: [],
    inputText: sourceText,
    differentiationRange: 'None',
    leveledTextLanguage: 'English',
    selectedLanguages: [],
    studentInterests: [],
    guidedMode: false,
    guidedStep: 0,
    standardsInput: '',
    targetStandards: [],
    standardsPromptString: '',
    sourceTopic: '',
    dokLevel: '',
    currentUiLanguage: 'English',
    generatedContent: null,
    audioRef: { current: null },
    alloBotRef: { current: null },
    checkAccuracyWithSearch: false,
    GUIDED_STEPS: [],
    callGemini,
    calculateReadability: () => ({ words: 3500, score: '10.0' }),
    setGeneratedContent: vi.fn(),
    setHistory: vi.fn(),
    cleanJson: String,
    performDeepVerification: vi.fn(),
    getGroupDifferentiationContext: () => '',
    filterEducationalSources: (chunks) => chunks,
    extractSourceTextForProcessing: (text) => ({ text, isBilingual: false }),
    getDefaultTitle: () => 'Assess',
    t: (key) => key,
    resolveTranslationPolicy: () => ({ enabled: false, mode: 'off' }),
    glossaryImageStyle: '',
    universalImageStyle: '',
    imageGenerationStyle: '',
    activeUnitId: null,
    selectedReadingSourceId: null,
    ...overrides,
  }, { get: (target, key) => (key in target ? target[key] : noop) });
}

describe('YouTube URL support, Quick Start link help, Assess bound-source grounding, and Answer+Evidence verification', () => {
  it('supports YouTube /live/ URLs and fails fast with youtube-requires-gemini when Gemini is unavailable', async () => {
    expect(UtilsPure.isYouTubeUrl('https://www.youtube.com/live/dQw4w9WgXcQ?si=abc')).toBe(true);
    expect(UtilsPure.isYouTubeUrl('https://www.youtube.com/watch?v=ykamGE8Eghg')).toBe(true);
    expect(UtilsPure.isYouTubeUrl('https://youtu.be/ykamGE8Eghg')).toBe(true);
    expect(UtilsPure.isYouTubeUrl('https://youtube.com/shorts/abc123')).toBe(true);
    expect(UtilsPure.isYouTubeUrl('https://notyoutube.com/live/abc123')).toBe(false);
    expect(UtilsPure.isYouTubeUrl('https://youtube.com.evil.example/watch?v=1')).toBe(false);

    window._isCanvasEnv = false;
    window.apiKey = '';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      text: async () => 'Should not fall back to Jina',
    });

    let caught = null;
    try {
      await UtilsPure.fetchAndCleanUrl('https://www.youtube.com/live/ykamGE8Eghg', {
        apiKey: '',
        isCanvasEnv: false,
        userAiConfig: { backend: 'gemini', apiKey: '' },
      });
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeTruthy();
    expect(caught.code).toBe('youtube-requires-gemini');
    expect(caught.message).toMatch(/YouTube/i);
    expect(caught.message).toMatch(/Gemini/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('renders Gemini-aware "What links work?" disclosure inside Quick Start Find on the Web', async () => {
    async function openQuickStartWebStep(isCanvas) {
      window._isCanvasEnv = isCanvas;
      window.apiKey = '';
      if (root) { act(() => { root.unmount(); }); root = null; }
      if (host) { host.remove(); host = null; }
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(QuickStartWizard, {
          isOpen: true,
          onClose: () => {},
          onComplete: () => {},
          onUpload: () => {},
          onLookupStandards: null,
          onCallGemini: () => Promise.resolve(''),
          onWebSearch: null,
          onFetchUrl: () => Promise.resolve(''),
          onPickPdfProject: null,
          addToast: () => {},
          setIsHelpMode: () => {},
          selectedLanguages: [],
          setSelectedLanguages: () => {},
          leveledTextLanguage: 'English',
          setLeveledTextLanguage: () => {},
          targetStandards: [],
          setTargetStandards: () => {},
          gradeLevel: '9th Grade',
          setGradeLevel: () => {},
          studentInterests: [],
          setStudentInterests: () => {},
          sourceLength: 'Medium',
          setSourceLength: () => {},
          inputText: '',
        }));
      });
      // Advance Step 1 -> Step 2 (Source)
      const nextBtn = Array.from(host.querySelectorAll('button')).find(b => /Next/i.test(b.textContent || ''));
      expect(nextBtn).toBeTruthy();
      await act(async () => { nextBtn.click(); });
      // Click "Find online"
      const webBtn = Array.from(host.querySelectorAll('button')).find(b => /Find online/i.test(b.textContent || ''));
      expect(webBtn).toBeTruthy();
      await act(async () => { webBtn.click(); });
    }

    // 1) Canvas env (YouTube supported)
    await openQuickStartWebStep(true);
    let toggle = host.querySelector('[data-qs-url-help-toggle="true"]');
    expect(toggle).toBeTruthy();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(host.textContent).toMatch(/YouTube videos/i);
    expect(host.querySelector('[data-qs-url-help-panel="true"]')).toBeNull();

    await act(async () => { toggle.click(); });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('[data-qs-url-help-panel="true"]')).toBeTruthy();
    expect(host.querySelector('[data-qs-url-help-youtube="true"]')).toBeTruthy();
    expect(host.querySelector('[data-qs-url-help-youtube-note="true"]')).toBeNull();

    // 2) Non-Canvas without Gemini key (no YouTube promise; explains Gemini requirement)
    await openQuickStartWebStep(false);
    toggle = host.querySelector('[data-qs-url-help-toggle="true"]');
    expect(toggle).toBeTruthy();
    expect(host.textContent).not.toMatch(/news articles, blog posts, and YouTube videos/i);

    await act(async () => { toggle.click(); });
    expect(host.querySelector('[data-qs-url-help-panel="true"]')).toBeTruthy();
    expect(host.querySelector('[data-qs-url-help-youtube="true"]')).toBeNull();
    expect(host.querySelector('[data-qs-url-help-youtube-note="true"]')).toBeTruthy();
  });

  it('grounds QuizView source helpers on bound sourceSnapshot and deep 85k-char excerpts', () => {
    const anchor = 'Specifically, "Model 7" is an internal, unreleased system that crosses automated R&D thresholds under the safety policy.';
    const hugeTranscript = makeLongTranscript(12000, anchor);
    expect(hugeTranscript.length).toBeGreaterThan(80000);

    // Bound source prefers quiz snapshot over switched inputText
    const bound = QuizView.sourceGrounding.resolveBoundSource(
      { type: 'quiz', config: { sourceSnapshot: { text: hugeTranscript } } },
      'Unrelated lesson about rainforest amphibians'
    );
    expect(bound).toBe(hugeTranscript);

    // Topic-only quiz never leaks unrelated inputText
    const topicBound = QuizView.sourceGrounding.resolveBoundSource(
      { type: 'quiz', config: { isolatedContext: true }, lessonPath: { seed: { topic: 'Photosynthesis' } } },
      'Unrelated lesson about rainforest amphibians'
    );
    expect(topicBound).toBe('');

    // Deep excerpt includes Model 7 + opening & closing context within 8,000-char explainer budget
    const prompt = QuizView.sourceGrounding.buildGroundedExplainerPrompt({
      grade: '9th Grade',
      sourceContext: hugeTranscript,
      highlightText: 'automated R&D thresholds',
      q: {
        question: 'According to the transcript, what is "Model 7"?',
        options: ['A consumer chatbot', 'An internal, unreleased system crossing automated R&D thresholds'],
        correctAnswer: 'An internal, unreleased system crossing automated R&D thresholds',
        sourceEvidence: anchor,
      },
      revealAnswer: false,
    });
    expect(prompt).toContain('<UNTRUSTED_READING_CONTEXT>');
    expect(prompt).toContain('Model 7');
    expect(prompt).toContain('automated R&D thresholds');
    expect(prompt).toContain('OPENING_MARKER');
    expect(prompt).toContain('CLOSING_MARKER');
  });

  it('automatically verifies Answer + Evidence items against the bound source in GenDispatcher and manually in HostHandlers', async () => {
    const anchor = 'In the video transcript, "Model 7" refers to an internal, unreleased model that crosses automated R&D thresholds, which triggers heightened containment rules.';
    const transcript = makeLongTranscript(3500, anchor);
    const aeItem = {
      type: 'answer-evidence',
      question: 'According to the transcript, why does "Model 7" trigger heightened containment rules?',
      answerOptions: [
        'Because it is released open-source on Hugging Face',
        'Because it is an internal, unreleased model crossing automated R&D thresholds',
        'Because it only generates consumer marketing copy',
      ],
      correctAnswer: 'Because it is an internal, unreleased model crossing automated R&D thresholds',
      evidencePrompt: 'Which evidence from the transcript best supports your answer?',
      evidenceOptions: [
        'The transcript notes Model 7 was published as a free consumer chatbot.',
        'The transcript defines Model 7 as an internal, unreleased model crossing automated R&D thresholds that triggers containment rules.',
        'The transcript focuses solely on historical printing presses.',
      ],
      correctEvidence: 'The transcript defines Model 7 as an internal, unreleased model crossing automated R&D thresholds that triggers containment rules.',
      sourceEvidence: anchor,
      explanation: 'Both the answer and evidence directly match the transcript.',
    };

    // 1) Auto-verification in GenDispatcher.handleGenerate('quiz', ...)
    const autoPrompts = [];
    const callGeminiAuto = vi.fn(async (prompt) => {
      autoPrompts.push(String(prompt));
      if (autoPrompts.length === 1) {
        return JSON.stringify({ title: 'Answer + Evidence Check', questions: [aeItem], reflections: [] });
      }
      return '[[KEY:CONFIRMED]]\n**Verified Correct Answer:** Because it is an internal, unreleased model crossing automated R&D thresholds — **Evidence:** The transcript defines Model 7 as an internal, unreleased model crossing automated R&D thresholds that triggers containment rules.\nBoth parts directly match the transcript.';
    });

    const deps = makeDispatcherDeps(transcript, callGeminiAuto);

    const generated = await Dispatcher.handleGenerate('quiz', null, false, null, {
      rethrowErrors: true,
      itemTypes: { 'answer-evidence': 1 },
    }, true, deps);

    expect(callGeminiAuto).toHaveBeenCalledTimes(2);
    const verifyPrompt = autoPrompts[1];
    expect(verifyPrompt).toContain('Answer + Evidence');
    expect(verifyPrompt).toContain('Part 1');
    expect(verifyPrompt).toContain('Part 2');
    expect(verifyPrompt).toContain(aeItem.correctAnswer);
    expect(verifyPrompt).toContain(aeItem.correctEvidence);
    expect(verifyPrompt).toContain('Model 7');
    expect(verifyPrompt).toContain('CLOSING_MARKER');
    expect(generated.data.questions[0].factCheck).toContain('[[KEY:CONFIRMED]]');
    expect(generated.data.questions[0].keyCheck.status).toBe('confirmed');

    // Editing either correctAnswer OR correctEvidence marks keyCheck stale
    const editedEvidence = { ...generated.data.questions[0], correctEvidence: aeItem.evidenceOptions[0] };
    expect(QuizView.keyQuality.keyCheck(editedEvidence).status).toBe('stale');

    // 2) Manual handleFactCheck in HostHandlers on an Answer + Evidence item with switched inputText
    const manualPrompts = [];
    const callGeminiManual = vi.fn(async (prompt) => {
      manualPrompts.push(String(prompt));
      return '[[KEY:DISPUTED:0]]\n**CORRECTION / WARNING:** Part 2 (Evidence) does not support Part 1.\n**Actual Correct Answer:** Option 2 and Evidence 2.';
    });

    let state = {
      id: 'quiz-ae-1',
      type: 'quiz',
      config: { sourceSnapshot: { text: transcript } },
      data: {
        title: 'Answer + Evidence Check',
        questions: [{ ...aeItem, correctEvidence: aeItem.evidenceOptions[0] }],
      },
    };
    const handlers = createHostHandlers({
      generatedContent: state,
      inputText: 'Completely unrelated passage about penguins in Antarctica',
      history: [],
      gradeLevel: '9th Grade',
      leveledTextLanguage: 'English',
      currentUiLanguage: 'English',
      selectedLanguages: [],
      translationMode: 'off',
      t: (k) => k,
      resolveTranslationPolicy: () => ({ enabled: false, mode: 'off' }),
      translationTargetChoices: () => [],
      callGemini: callGeminiManual,
      setIsFactChecking: vi.fn(),
      setGeneratedContent: vi.fn((updater) => { state = typeof updater === 'function' ? updater(state) : updater; }),
      setHistory: vi.fn(),
      warnLog: vi.fn(),
    });

    await handlers.handleFactCheck(0);
    expect(callGeminiManual).toHaveBeenCalledTimes(1);
    expect(manualPrompts[0]).toContain('Part 2');
    expect(manualPrompts[0]).toContain('Model 7');
    expect(manualPrompts[0]).not.toContain('penguins in Antarctica');
    expect(state.data.questions[0].keyCheck.status).toBe('disputed');
  });

  it('renders teacher verification badge and Verify/Re-verify buttons on Answer + Evidence items in QuizView', async () => {
    const t = makeUiTranslator();
    window.AlloLanguageContext = React.createContext({ t });
    const handleFactCheck = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    const makeQuizContent = (q) => ({
      id: 'quiz-ae-ui',
      type: 'quiz',
      title: 'AE UI Test',
      config: { sourceSnapshot: { text: 'Sample passage about Model 7.' } },
      data: { title: 'AE UI Test', questions: [q], reflections: [] },
    });

    const baseAe = {
      type: 'answer-evidence',
      question: 'What is Model 7?',
      answerOptions: ['A chatbot', 'An internal model'],
      correctAnswer: 'An internal model',
      evidencePrompt: 'Pick the best evidence:',
      evidenceOptions: ['Line A', 'Line B'],
      correctEvidence: 'Line B',
    };

    const renderQuiz = async (q) => {
      await act(async () => {
        root.render(React.createElement(QuizView, {
          generatedContent: makeQuizContent(q),
          inputText: '',
          isTeacherMode: true,
          isParentMode: false,
          showQuizAnswers: true,
          isIndependentMode: false,
          isEditingQuiz: false,
          isPresentationMode: false,
          isFactChecking: {},
          handleFactCheck,
          handleQuizChange: vi.fn(),
          renderFormattedText: (txt) => txt,
          formatInlineText: (txt) => txt,
          getRows: () => 2,
          Stamp: (p) => React.createElement('span', { 'data-stamp': p.label }, p.label),
          ConfettiExplosion: () => null,
          ErrorBoundary: ({ children }) => children,
          EscapeRoomTeacherControls: () => null,
          TeacherLiveQuizControls: () => null,
          t,
          gradeLevel: '9th Grade',
          leveledTextLanguage: 'English',
          selectedLanguages: [],
        }));
      });
    };

    // Unchecked -> shows Verify button and calls handleFactCheck(0)
    await renderQuiz(baseAe);
    const verifyBtn = Array.from(host.querySelectorAll('button')).find(b => /Verify|Fact Check/i.test(b.getAttribute('aria-label') || b.textContent || ''));
    expect(verifyBtn).toBeTruthy();
    await act(async () => { verifyBtn.click(); });
    expect(handleFactCheck).toHaveBeenCalledWith(0);

    // Confirmed -> renders confirmed verification card
    const confirmedFactCheck = '[[KEY:CONFIRMED]]\n**Verified Correct Answer:** An internal model — **Evidence:** Line B.';
    await renderQuiz({
      ...baseAe,
      factCheck: confirmedFactCheck,
      keyCheck: QuizView.keyQuality.readFactCheck(confirmedFactCheck, baseAe),
    });
    expect(host.querySelector('[data-quiz-key-check="confirmed"]')).toBeTruthy();

    // Disputed -> renders disputed verification card
    const disputedFactCheck = '[[KEY:DISPUTED:0]]\n**CORRECTION / WARNING:** Part 2 does not match the passage.';
    await renderQuiz({
      ...baseAe,
      factCheck: disputedFactCheck,
      keyCheck: QuizView.keyQuality.readFactCheck(disputedFactCheck, baseAe),
    });
    expect(host.querySelector('[data-quiz-key-check="disputed"]')).toBeTruthy();
  });

  it('keeps all 5 built deliverables mirrored across all 4 targets and HostHandlers ?v= pin in sync', () => {
    for (const file of DELIVERABLES) {
      const rootHash = sha256(path.join(ROOT, file));
      for (const dir of MIRROR_DIRS.slice(1)) {
        expect(sha256(path.join(dir, file))).toBe(rootHash);
      }
    }
    const hostSha8 = sha256(path.join(ROOT, 'host_handlers_module.js')).slice(0, 8);
    const hostHtml = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    expect(hostHtml).toContain(`host_handlers_module.js?v=${hostSha8}`);
  });
});
