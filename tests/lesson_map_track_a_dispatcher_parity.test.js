import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(process.cwd());

function loadCompiledDispatcher() {
  if (!window.AlloModules?.GenDispatcher?.handleGenerate) {
    const code = readFileSync(resolve(ROOT, 'generate_dispatcher_module.js'), 'utf8');
    new Function(code)();
  }
  return window.AlloModules.GenDispatcher;
}

function makeBaseDeps(overrides = {}) {
  const history = [];
  let latestGenerated = null;
  let adventureState = {};
  let personaState = {};
  const callGemini = vi.fn(async () => '{}');
  const setHistory = vi.fn((updater) => {
    const next = typeof updater === 'function' ? updater(history) : updater;
    history.length = 0;
    if (Array.isArray(next)) history.push(...next);
  });
  const setGeneratedContent = vi.fn((val) => { latestGenerated = val; });
  const setAdventureState = vi.fn((updater) => {
    adventureState = typeof updater === 'function' ? updater(adventureState) : updater;
  });
  const setPersonaState = vi.fn((updater) => {
    personaState = typeof updater === 'function' ? updater(personaState) : updater;
  });

  const deps = {
    gradeLevel: '6th Grade',
    sourceTopic: 'Photosynthesis',
    inputText: 'Photosynthesis converts sunlight, water, and carbon dioxide into glucose and oxygen inside plant chloroplasts.',
    history,
    leveledTextLanguage: 'English',
    selectedLanguages: ['English'],
    studentInterests: ['Gardening'],
    standardsInput: '',
    standardsPromptString: '',
    targetStandards: [],
    dokLevel: '',
    textFormat: 'Keep Source Format and Tone',
    useEmojis: false,
    currentUiLanguage: 'English',
    translationMode: 'auto',
    mathSubject: 'General Math',
    mathMode: 'Problem Set Generator',
    mathInput: 'fractions',
    mathQuantity: 3,
    autoAttachManipulatives: true,
    useMathSourceContext: true,
    isMathGraphEnabled: false,
    isAdventureStoryMode: false,
    isSocialStoryMode: false,
    adventureDifficulty: 'Normal',
    adventureArtStyle: 'auto',
    adventureCustomArtStyle: '',
    adventureChanceMode: false,
    adventureConsistentCharacters: false,
    adventureFreeResponseEnabled: false,
    adventureInputMode: 'choice',
    adventureLanguageMode: 'English',
    enableFactionResources: true,
    factionResourceMode: 'ai',
    isPersonaFreeResponse: true,
    personaRigorLevel: 'standard',
    personaConventionsPolicy: 'content_only',
    personaChoiceCoachingMode: 'summary_only',
    bridgeSimType: 'react',
    bridgeStepCount: 4,
    universalImageStyle: '',
    timelineImageStyle: '',
    conceptSortImageStyle: '',
    differentiationRange: 'None',
    isParentMode: false,
    isIndependentMode: false,
    isTeacherMode: true,
    generatedContent: null,
    alloBotRef: { current: null },
    audioRef: { current: null },
    setIsMapLocked: vi.fn(),
    setIsProcessing: vi.fn(),
    setGenerationStep: vi.fn(),
    setGenerationStage: vi.fn(),
    setInteractionMode: vi.fn(),
    setDefinitionData: vi.fn(),
    setSelectionMenu: vi.fn(),
    setRevisionData: vi.fn(),
    setIsReviewGame: vi.fn(),
    setReviewGameState: vi.fn(),
    setGuidedStep: vi.fn(),
    setGeneratedContent,
    setActiveView: vi.fn(),
    setHistory,
    setError: vi.fn(),
    setShowKokoroOfferModal: vi.fn(),
    setAdventureState,
    setPersonaState,
    setIsGeneratingPersona: vi.fn(),
    setProcessingProgress: vi.fn(),
    setStickers: vi.fn(),
    setGameMode: vi.fn(),
    setGlossarySearchTerm: vi.fn(),
    setIsConceptMapReady: vi.fn(),
    setIsEditingAnalysis: vi.fn(),
    setIsEditingBrainstorm: vi.fn(),
    setIsEditingFaq: vi.fn(),
    setIsEditingGlossary: vi.fn(),
    setIsEditingLeveledText: vi.fn(),
    setIsEditingOutline: vi.fn(),
    setIsEditingQuiz: vi.fn(),
    setIsEditingScaffolds: vi.fn(),
    setIsInteractiveVenn: vi.fn(),
    setIsMatchingGame: vi.fn(),
    setIsMemoryGame: vi.fn(),
    setIsPlaying: vi.fn(),
    setIsPresentationMode: vi.fn(),
    setIsSideBySide: vi.fn(),
    setIsStudentBingoGame: vi.fn(),
    setIsVennPlaying: vi.fn(),
    setPresentationState: vi.fn(),
    setShowQuizAnswers: vi.fn(),
    addToast: vi.fn(),
    t: (k) => k,
    warnLog: vi.fn(),
    debugLog: vi.fn(),
    callGemini,
    cleanJson: (s) => String(s || '').replace(/^```json\s*|\s*```$/g, '').trim(),
    safeJsonParse: (s) => JSON.parse(String(s || '').replace(/^```json\s*|\s*```$/g, '').trim()),
    callImagen: vi.fn(async () => 'data:image/png;base64,AAA'),
    callGeminiVision: vi.fn(),
    resolveTranslationPolicy: () => ({ enabled: false, target: 'English', mode: 'auto' }),
    formatLessonDNA: () => '',
    getDifferentiationGrades: () => [],
    getGroupDifferentiationContext: () => '',
    flyToElement: vi.fn(),
    fisherYatesShuffle: (a) => a,
    sanitizeTruncatedCitations: (s) => s,
    normalizeCitationPlacement: (s) => s,
    fixCitationPlacement: (s) => s,
    generateBibliographyString: () => '',
    processGrounding: (r) => r,
    parseFlowChartData: (r) => r,
    verifyMathProblems: (p) => p,
    normalizeResourceLinks: (s) => s,
    detectClimaxArchetype: vi.fn(async () => 'Discovery'),
    getAssetManifest: () => '[]',
    getLessonContext: vi.fn(() => 'Lesson context body'),
    buildLessonPlanPrompt: vi.fn(() => 'LP prompt'),
    buildStudyGuidePrompt: vi.fn(() => 'SG prompt'),
    buildParentGuidePrompt: vi.fn(() => 'PG prompt'),
    getDefaultTitle: (type) => type,
    resetPersonaInterviewState: vi.fn(),
    validateSequenceStructure: () => ({ ok: true, issues: [] }),
    calculateReadability: () => ({ grade: 6, words: 20 }),
    callGeminiImageEdit: vi.fn(async () => 'data:image/png;base64,BBB'),
    checkAccuracyWithSearch: true,
    chunkText: (s) => [s],
    countWords: (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length,
    executeVisualPlan: vi.fn(),
    filterEducationalSources: (a) => a,
    formatMathQuestion: (q) => q,
    generateHelpfulHint: vi.fn(async () => 'Hint'),
    generateVisualPlan: vi.fn(),
    performDeepVerification: vi.fn(),
    repairGeneratedText: (s) => s,
    ...overrides,
  };
  return {
    deps,
    history,
    getLatestGenerated: () => latestGenerated,
    getAdventureState: () => adventureState,
    getPersonaState: () => personaState,
  };
}

describe('Track A — GenDispatcher runtime parity & host sync contracts', () => {
  const origBackend = window.__alloActiveAIBackend;
  const origResolveCap = window.__alloResolveAiCapability;

  beforeEach(() => {
    window.__alloActiveAIBackend = { backend: 'gemini' };
    window.__alloResolveAiCapability = () => ({ text: true, image: true });
  });

  afterEach(() => {
    window.__alloActiveAIBackend = origBackend;
    window.__alloResolveAiCapability = origResolveCap;
  });

  it('builds a restorable Adventure snapshot, hydrates adventureState, and honors all 7 Adventure settings', async () => {
    const { handleGenerate } = loadCompiledDispatcher();
    const callGemini = vi.fn(async () => JSON.stringify({
      text: 'You stand before the Botanical Council debating sunlight energy.',
      options: ['Cite chloroplast evidence', 'Propose a controlled test'],
      characters: [{ name: 'Dr. Lin', role: 'Mentor', appearance: 'White lab coat and glasses' }],
      voices: { 'Dr. Lin': 'Kore' },
      soundParams: { atmosphere: 'Calm', element: 'Nature' },
    }));
    const { deps, history, getAdventureState } = makeBaseDeps({ callGemini });

    await handleGenerate('adventure', null, false, null, {
      adventureInputMode: 'debate',
      adventureFreeResponseEnabled: true,
      adventureChanceMode: true,
      adventureConsistentCharacters: true,
      adventureArtStyle: 'Watercolor botanical',
      adventureLanguageMode: 'Spanish',
      adventureDifficulty: 'Hard',
    }, true, deps);

    const prompt = callGemini.mock.calls[0][0];
    expect(prompt).toContain('Classroom Debate (Free-Response)');
    expect(prompt).toContain('CHANCE / DICE MECHANIC');
    expect(prompt).toContain('Watercolor botanical');
    expect(prompt).toContain('Language: Spanish');
    expect(prompt).toContain('CHARACTERS: Return a "characters" array');
    expect(prompt).toContain('Difficulty: Hard');

    // Saved history item carries canonical data.snapshot (required by handleRestoreView) AND legacy top-level text/options
    expect(history).toHaveLength(1);
    expect(history[0].type).toBe('adventure');
    expect(history[0].data.text).toContain('Botanical Council');
    expect(history[0].data.snapshot).toBeTruthy();
    expect(history[0].data.snapshot.currentScene.text).toContain('Botanical Council');
    expect(history[0].data.snapshot.characters).toHaveLength(1);
    expect(history[0].data.snapshot.inputMode).toBe('debate');
    expect(history[0].data.snapshot.freeResponseEnabled).toBe(true);

    // Live adventureState is hydrated so <AdventureView> opens straight into the scene
    expect(getAdventureState().currentScene.text).toContain('Botanical Council');
    expect(getAdventureState().turnCount).toBe(1);
  });

  it('honors mathQuantity, useMathSourceContext=false, autoAttachManipulatives, isMathGraphEnabled, and Freeform Builder', async () => {
    const { handleGenerate } = loadCompiledDispatcher();
    const callGemini = vi.fn(async () => JSON.stringify({
      title: 'Custom Fraction Lab',
      problems: [{ question: '1/2 + 1/4', answer: '3/4', steps: [{ explanation: 'Find common denominator', latex: '2/4+1/4=3/4' }], realWorld: 'Baking' }],
      graphData: null,
    }));
    const { deps } = makeBaseDeps({ callGemini });

    await handleGenerate('math', null, false, null, {
      mathMode: 'Freeform Builder',
      mathQuantity: 7,
      useMathSourceContext: false,
      autoAttachManipulatives: true,
      isMathGraphEnabled: true,
      customInstructions: 'Include fraction bars',
    }, true, deps);

    const prompt = callGemini.mock.calls[0][0];
    expect(prompt).toContain('Create EXACTLY 7 problems');
    expect(prompt).toContain('MANIPULATIVE INTEGRATION');
    expect(prompt).toContain('VISUALS REQUIRED');
    expect(prompt).toContain('Include fraction bars');
    expect(prompt).not.toContain('Source Context:');
  });

  it('generates 6 rigor-calibrated Persona candidates and persists personaRigor metadata', async () => {
    const { handleGenerate } = loadCompiledDispatcher();
    const origRigor = window.AlloModules?.PersonaRigor;
    window.AlloModules.PersonaRigor = {
      buildPersonaRigorPromptOverlay: vi.fn(({ rigorLevel }) => `RIGOR_OVERLAY_${rigorLevel.toUpperCase()}`),
    };
    try {
      const callGemini = vi.fn(async () => JSON.stringify([
        { name: 'Jan Ingenhousz', role: 'Physiologist', year: '1779', context: 'Discovered light role in photosynthesis', greeting: 'Welcome!', quests: [], suggestedQuestions: [] },
      ]));
      const { deps, history, getPersonaState } = makeBaseDeps({ callGemini });

      await handleGenerate('persona', null, false, null, {
        personaRigorLevel: 'honors',
        personaConventionsPolicy: 'rubric_10',
        personaChoiceCoachingMode: 'inline',
        isPersonaFreeResponse: false,
        dokLevel: 'Level 3: Strategic Thinking',
        standardsPromptString: 'NGSS MS-LS1-6',
      }, true, deps);

      const prompt = callGemini.mock.calls[0][0];
      expect(prompt).toContain('Identify 6 specific historical figures');
      expect(prompt).toContain('RIGOR_OVERLAY_HONORS');
      expect(prompt).toContain('NGSS MS-LS1-6');
      expect(prompt).toContain('Level 3: Strategic Thinking');

      expect(history[0].config.personaRigor).toMatchObject({
        rigorLevel: 'honors',
        conventionsPolicy: 'rubric_10',
        choiceCoachingMode: 'inline',
        isFreeResponse: false,
      });
      expect(history[0].config.isPersonaFreeResponse).toBe(false);
      expect(getPersonaState().rigor.rigorLevel).toBe('honors');
    } finally {
      window.AlloModules.PersonaRigor = origRigor;
    }
  });

  it('passes Quick Differentiate grade & DOK overrides to cloud buildLessonPlanPrompt, interpolates directives in gemini-bridge, and applies _dbqModeInstructions on local LLM', async () => {
    const { handleGenerate } = loadCompiledDispatcher();
    const buildLessonPlanPrompt = vi.fn(() => 'CLOUD LP PROMPT');
    const callGemini = vi.fn(async () => JSON.stringify({
      essentialQuestion: 'How do plants make food?',
      objectives: ['Explain photosynthesis'],
      hook: 'Leaf demo',
      directInstruction: 'Model inputs/outputs',
      guidedPractice: 'Diagram label',
      independentPractice: 'Short response',
      closure: 'Exit ticket',
      extensions: ['Lab'],
    }));
    const { deps } = makeBaseDeps({ callGemini, buildLessonPlanPrompt });

    await handleGenerate('lesson-plan', null, false, null, {
      grade: '3rd Grade',
      dokLevel: 'Level 3: Strategic Thinking',
      standardsPromptString: 'NGSS 5-LS1-1',
    }, true, deps);

    expect(buildLessonPlanPrompt).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      'English',
      expect.any(String),
      expect.objectContaining({ gradeLevel: '3rd Grade', dokLevel: 'Level 3: Strategic Thinking', standardsPromptString: 'NGSS 5-LS1-1' })
    );

    // gemini-bridge interpolates standards, DOK, interests, and customInstructions
    callGemini.mockResolvedValueOnce(JSON.stringify(['Step 1', 'Step 2', 'Step 3', 'Step 4']));
    await handleGenerate('gemini-bridge', null, false, null, {
      dokLevel: 'Level 3: Strategic Thinking',
      standardsPromptString: 'NGSS MS-LS1-6',
      customInstructions: 'Make sliders accessible',
    }, true, deps);
    const bridgePrompt = callGemini.mock.calls[1][0];
    expect(bridgePrompt).toContain('NGSS MS-LS1-6');
    expect(bridgePrompt).toContain('Level 3: Strategic Thinking');
    expect(bridgePrompt).toContain('Gardening');
    expect(bridgePrompt).toContain('Make sliders accessible');

    // Local LLM DBQ interpolates _dbqModeInstructions (perspectives mode)
    window.__alloActiveAIBackend = { backend: 'ollama' };
    callGemini.mockResolvedValueOnce(JSON.stringify({
      title: 'Debate DBQ',
      historicalContext: 'Context',
      documents: [{ id: 'A', title: 'Doc A', documentType: 'primary', source: 'Src', excerpt: 'Text' }],
      corroborationClaims: [],
      synthesisPrompt: 'Write an argument',
      rubric: [],
    }));
    await handleGenerate('dbq', null, false, null, {
      dbqMode: 'perspectives',
      dbqFocusTopic: 'Solar vs Hydro',
      dbqCustomEssayFocus: 'Weigh ecological tradeoffs',
    }, true, deps);
    const localDbqPrompt = callGemini.mock.calls[2][0];
    expect(localDbqPrompt).toContain('SPECIAL MODE — COMPETING PERSPECTIVES');
    expect(localDbqPrompt).toContain('Solar vs Hydro');
    expect(localDbqPrompt).toContain('Weigh ecological tradeoffs');
  });

  it('verifies AlloFlowANTI.txt host sync contracts (two-way standards sync, lessonMapGenerateRef, and _alloRunGenerate deps)', () => {
    const hostSrc = readFileSync(resolve(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    expect(hostSrc).toContain('const [standardsDraftText, setStandardsDraftText] = useState(\'\');');
    expect(hostSrc).toContain('setTargetStandards(_parseStandardsCodes(raw));');
    expect(hostSrc).toContain('const lessonMapGenerateRef = useRef(null);');
    expect(hostSrc).toContain('lessonMapGenerateRef.current(type)');
    expect(hostSrc).toContain('selectedReadingSourceId,');
    expect(hostSrc).toContain('differentiationRange,');
    expect(hostSrc).toContain('autoAttachManipulatives,');
    expect(hostSrc).toContain('useMathSourceContext,');
    expect(hostSrc).toContain('personaRigorLevel,');
    expect(hostSrc).toContain('setAdventureState,');
  });
});
