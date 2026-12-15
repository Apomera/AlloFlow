import { describe, it, expect, beforeAll, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const React = require(path.resolve('desktop/web-app/node_modules/react'));
const MIRROR_DIRS = presentCopies([
  ROOT,
  path.join(ROOT, 'desktop', 'web-app', 'public'),
  path.join(ROOT, 'desktop', 'web-app', 'build'),
  path.join(ROOT, 'desktop', 'app-build'),
]);
const DELIVERABLES = ['generate_dispatcher_module.js', 'host_handlers_module.js'];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function makeTranscriptOfWords(wordCount, anchorSentence) {
  const filler = 'In this part of the discussion the hosts examine compute clusters, benchmark results, safety evaluations, and public policy trade-offs across modern frontier labs. ';
  const chunks = [];
  let words = 0;
  chunks.push('OPENING_MARKER: Welcome to today\'s deep dive on frontier AI safety scaling policies.\n\n');
  words += 13;
  const targetHalf = Math.floor(wordCount / 2);
  while (words < targetHalf) {
    chunks.push(filler + '\n\n');
    words += 23;
  }
  chunks.push(anchorSentence + '\n\n');
  words += anchorSentence.split(/\s+/).length;
  while (words < wordCount) {
    chunks.push(filler + '\n\n');
    words += 23;
  }
  chunks.push('CLOSING_MARKER: Thanks for watching this technical breakdown.');
  return chunks.join('');
}

let Dispatcher;
let createHostHandlers;

beforeAll(() => {
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('generation_matrix_module.js');
  if (!window.AlloModules.GenDispatcher) {
    (0, eval)(fs.readFileSync(path.join(ROOT, 'generate_dispatcher_module.js'), 'utf8'));
  }
  if (!window.AlloModules.HostHandlers) {
    (0, eval)(fs.readFileSync(path.join(ROOT, 'host_handlers_module.js'), 'utf8'));
  }
  Dispatcher = window.AlloModules.GenDispatcher;
  createHostHandlers = window.AlloModules.createHostHandlers;
});

function makeQuizDeps(sourceText, callGemini, overrides = {}) {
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
    calculateReadability: () => ({ words: 3400, score: '10.0' }),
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

const SAMPLE_QUIZ_JSON = JSON.stringify({
  title: 'AI Safety Thresholds Check',
  questions: [
    {
      type: 'mcq',
      question: 'According to the transcript, what is "Model 7"?',
      options: [
        'A consumer-grade chatbot built for traditional software engineering',
        'A safety-trained model designed exclusively for government surveillance',
        'A publicly released open-source model available on Hugging Face',
        'An internal, unreleased model that crosses thresholds for automated R&D',
      ],
      correctAnswer: 'An internal, unreleased model that crosses thresholds for automated R&D',
      sourceEvidence: 'Model 7 is described as an internal, unreleased model that crosses thresholds for automated R&D.',
      explanation: 'The transcript explicitly defines Model 7 this way.',
    },
  ],
});

describe('Assessment verification source grounding (3,400+ word transcripts & >60,000-char books)', () => {
  it('passes a full 3,450-word transcript and sourceEvidence into automatic post-generation quiz verification without truncation', async () => {
    const anchor = 'Specifically, the report defines "Model 7" as an internal, unreleased model that crosses thresholds for automated R&D and requires heightened containment.';
    const transcript = makeTranscriptOfWords(3450, anchor);
    expect(transcript.split(/\s+/).length).toBeGreaterThan(3400);
    expect(transcript.length).toBeLessThan(60000);

    const prompts = [];
    const callGemini = vi.fn(async (prompt) => {
      prompts.push(prompt);
      if (prompts.length === 1) return SAMPLE_QUIZ_JSON;
      return '[[KEY:CONFIRMED]]\n**Verified Correct Answer:** An internal, unreleased model that crosses thresholds for automated R&D\nSupported directly by the transcript.';
    });

    const deps = makeQuizDeps(transcript, callGemini);
    const item = await Dispatcher.handleGenerate('quiz', null, false, null, { rethrowErrors: true, quizMcqCount: 1 }, true, deps);

    expect(prompts.length).toBeGreaterThanOrEqual(2);
    const verifyPrompt = prompts[1];
    expect(verifyPrompt).toContain('SECURITY BOUNDARY');
    expect(verifyPrompt).toContain('Source Text:');
    expect(verifyPrompt).not.toContain('relevant excerpts from a longer source');
    expect(verifyPrompt).toContain('OPENING_MARKER');
    expect(verifyPrompt).toContain(anchor);
    expect(verifyPrompt).toContain('CLOSING_MARKER');
    expect(verifyPrompt).toContain('Cited Source Evidence:');
    expect(verifyPrompt).toContain('do NOT dispute a question solely because its details come from the provided Source Text');
    expect(item.data.questions[0].factCheck).toContain('[[KEY:CONFIRMED]]');
  });

  it('extracts relevant evidence and keyword windows when automatic verification receives a >60,000-char book-length source', async () => {
    const anchor = 'UNIQUE_DEEP_ANCHOR: Under the scaling policy, "Model 7" is an internal, unreleased model that crosses thresholds for automated R&D.';
    const hugeDoc = makeTranscriptOfWords(12500, anchor);
    expect(hugeDoc.length).toBeGreaterThan(75000);

    const prompts = [];
    const callGemini = vi.fn(async (prompt) => {
      prompts.push(prompt);
      if (prompts.length === 1) return SAMPLE_QUIZ_JSON;
      return '[[KEY:CONFIRMED]]\n**Verified Correct Answer:** An internal, unreleased model that crosses thresholds for automated R&D';
    });

    const deps = makeQuizDeps(hugeDoc, callGemini);
    await Dispatcher.handleGenerate('quiz', null, false, null, { rethrowErrors: true, quizMcqCount: 1 }, true, deps);

    const verifyPrompt = prompts[1];
    expect(verifyPrompt).toContain('Source Text (relevant excerpts from a longer source):');
    expect(verifyPrompt).toContain('OPENING_MARKER');
    expect(verifyPrompt).toContain('UNIQUE_DEEP_ANCHOR');
    expect(verifyPrompt).toContain('CLOSING_MARKER');
    expect(verifyPrompt.length).toBeLessThan(65000);
  });

  it('passes resolved bound source text into manual handleFactCheck (snapshot, linked history, and huge-source excerpting) without leaking inputText into topic-only quizzes', async () => {
    const anchor = 'Model 7 is an internal, unreleased model that crosses thresholds for automated R&D.';
    const transcript = makeTranscriptOfWords(3450, anchor);
    const questionObj = JSON.parse(SAMPLE_QUIZ_JSON).questions[0];

    const runManualCheck = async (quizResource, extraDeps = {}) => {
      let sentPrompt = '';
      let updated = quizResource;
      const deps = {
        generatedContent: quizResource,
        history: extraDeps.history || [quizResource],
        inputText: extraDeps.inputText || '',
        gradeLevel: '9th Grade',
        leveledTextLanguage: 'English',
        currentUiLanguage: 'English',
        selectedLanguages: [],
        translationMode: 'off',
        resolveTranslationPolicy: () => ({ enabled: false }),
        translationTargetChoices: () => [],
        setIsFactChecking: vi.fn(),
        setGeneratedContent: (fn) => { updated = typeof fn === 'function' ? fn(updated) : fn; },
        setHistory: vi.fn(),
        warnLog: vi.fn(),
        t: (k) => k,
        callGemini: vi.fn(async (p) => {
          sentPrompt = p;
          return '[[KEY:CONFIRMED]]\n**Verified Correct Answer:** ' + questionObj.correctAnswer;
        }),
      };
      const handlers = createHostHandlers(deps);
      await handlers.handleFactCheck(0);
      return { sentPrompt, updated };
    };

    // 1. Source resolved from quiz.config.sourceSnapshot.text (full 3,450-word transcript)
    const snapQuiz = {
      id: 'quiz-snap-1',
      type: 'quiz',
      config: { sourceSnapshot: { text: transcript } },
      data: { questions: [questionObj] },
    };
    const r1 = await runManualCheck(snapQuiz);
    expect(r1.sentPrompt).toContain('OPENING_MARKER');
    expect(r1.sentPrompt).toContain(anchor);
    expect(r1.sentPrompt).toContain('CLOSING_MARKER');
    expect(r1.sentPrompt).toContain('do NOT dispute a question solely because its details come from the provided Source Text');

    // 2. Source resolved from linked analysis item in history via sourceFamilyId when config.sourceSnapshot is absent
    const linkedQuiz = {
      id: 'quiz-link-1',
      type: 'quiz',
      sourceFamilyId: 'fam-yt-1',
      data: { questions: [questionObj] },
    };
    const analysisPeer = {
      id: 'analysis-yt-1',
      type: 'analysis',
      sourceFamilyId: 'fam-yt-1',
      data: { originalText: 'LINKED_ANALYSIS_SOURCE: ' + anchor },
    };
    const r2 = await runManualCheck(linkedQuiz, { history: [analysisPeer, linkedQuiz], inputText: 'UNRELATED_INPUT' });
    expect(r2.sentPrompt).toContain('LINKED_ANALYSIS_SOURCE');
    expect(r2.sentPrompt).not.toContain('UNRELATED_INPUT');

    // 3. Topic-only quiz must NOT attach unrelated inputText
    const topicQuiz = {
      id: 'quiz-topic-1',
      type: 'quiz',
      lessonPath: { seed: { topic: 'Photosynthesis' } },
      config: { isolatedContext: true },
      data: { questions: [questionObj] },
    };
    const r3 = await runManualCheck(topicQuiz, { inputText: 'UNRELATED_PASSAGE_MUST_NOT_LEAK' });
    expect(r3.sentPrompt).not.toContain('UNRELATED_PASSAGE_MUST_NOT_LEAK');
    expect(r3.sentPrompt).not.toContain('Source Text:');

    // 4. Huge >60,000-char source extracts deep evidence window
    const hugeDoc = makeTranscriptOfWords(12500, 'DEEP_MANUAL_ANCHOR: ' + anchor);
    const hugeQuiz = {
      id: 'quiz-huge-1',
      type: 'quiz',
      config: { sourceSnapshot: { text: hugeDoc } },
      data: { questions: [questionObj] },
    };
    const r4 = await runManualCheck(hugeQuiz);
    expect(r4.sentPrompt).toContain('Source Text (relevant excerpts from a longer source):');
    expect(r4.sentPrompt).toContain('DEEP_MANUAL_ANCHOR');
    expect(r4.sentPrompt.length).toBeLessThan(65000);
  });

  it('maintains 4-copy SHA-256 mirror parity and current AlloFlowANTI.txt pin for host_handlers_module.js', () => {
    for (const file of DELIVERABLES) {
      const rootHash = sha256(path.join(MIRROR_DIRS[0], file));
      for (let i = 1; i < MIRROR_DIRS.length; i++) {
        const dest = path.join(MIRROR_DIRS[i], file);
        expect(fs.existsSync(dest), `Missing mirror ${dest}`).toBe(true);
        expect(sha256(dest), `SHA-256 mismatch for ${file} in ${MIRROR_DIRS[i]}`).toBe(rootHash);
      }
    }
    const hostSha8 = sha256(path.join(ROOT, 'host_handlers_module.js')).slice(0, 8);
    const anti = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    expect(anti).toContain(`host_handlers_module.js?v=${hostSha8}`);
  });
});
